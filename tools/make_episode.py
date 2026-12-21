#!/usr/bin/env python3
"""Story writer for automated episodes: idea -> episode.json (OpenCode or Groq), validated hard.

The film's shots/timings are fixed (see tools/build_timeline.py); the LLM only writes
new words for the same 13 beats, in the same town, with a stolen-item twist
(red boots or yellow scarf). Validation rejects anything that overruns its
narration slot, so a bad script can never reach the renderer.

Usage (CI, one secret set):
  OPENCODE_API_KEY=oc_sk_... python3 tools/make_episode.py --idea "the statue steals umbrellas" --out episode.json
  GROQ_API_KEY=...     python3 tools/make_episode.py --idea "..." --out episode.json   # free alternative
Offline / chat mode (a human or another model already wrote the JSON):
  python3 tools/make_episode.py --from-file draft.json --out episode.json
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_timeline as bt  # noqa: E402

# OpenAI-compatible chat-completions providers. OpenCode is tried first when its key exists.
# NOTE (OpenCode docs): free-tier models only work inside the OpenCode app (403 from scripts);
# from CI use a cheap paid model (defaults below cost a fraction of a cent per episode) or Go.
PROVIDERS = {
    "opencode": {
        "env": "OPENCODE_API_KEY",
        "url": "https://opencode.ai/inference/openai/v1/chat/completions",
        "models": ["deepseek-v4.1-flash", "glm-5.3-flash", "deepseek-v4.1-flash-free", "mimo-v2.6-flash-free"],
        "json_mode": False,
    },
    "groq": {
        "env": "GROQ_API_KEY",
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "models": ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
        "json_mode": True,
    },
}
AUTO_ITEMS = ("boots", "scarf")  # phone reads poorly in-her-hand; manual episodes only

# beat: (purpose, max words)
BEATS = [
    ("state the town's rule about the statue at night", 9),
    ("because the statue moves whenever you do (the rule's reason)", 8),
    ("Mika didn't believe it", 6),
    ("so she stared/faced it down", 6),
    ("counting one... two... three (keep a count to three)", 7),
    ("the statue's eyes went gold (or flared/ lit up)", 7),
    ("then it was gone", 5),
    ("Mika laughed and called it a coward (two short sentences)", 5),
    ("then she looked down", 5),
    ("and then up", 4),
    ("it never wanted her soul (or heart/money/fame)", 6),
    ("it wanted her <stolen item> (MUST contain item_word)", 6),
    ("final line for the end card, echoes the item (MUST contain item_word or its plural)", 6),
]

SYSTEM = """You write scripts for a 30-second vertical 3D cartoon called "In This Town".
Setting: a small night-time town square. Mika, a blocky girl in a teal rain jacket,
yellow scarf and red boots, faces a giant mossy stone statue with glowing gold eyes.
House rules that NEVER change:
- The statue moves whenever nobody looks at it. Staring freezes it.
- Twist: the statue doesn't want souls. It steals one small personal item.
Output ONLY JSON with this exact shape:
{
  "title_kicker": "In This Town",
  "title_main": "<2-3 words, e.g. Never Blink>",
  "title_sub": "<short italic tagline>",
  "item": "boots" or "scarf",
  "item_word": "<the word used for the item in line 12, e.g. sneakers / scarf>",
  "hey": "HEY!",
  "end_main": "<end card line, contains an ellipsis …>",
  "end_sub": "<uppercase title line>",
  "lines": [ {"text": "...", "caption": ["<line part 1>", "<line part 2>"], "emphasis": "<one word/phrase from the caption to color gold, or empty>"} x13 ]
}
Lines must be short, plain spoken English, in order, one per beat. Captions are the
same words broken into 2 short lines (last line: caption []). Keep each line within
its word limit. Do not add extra keys, explanations, or markdown."""

SYSTEM_V2 = """You write 30-second vertical 3D cartoon episodes for "Autoclipper".
EVERY episode invents a NEW world and NEW characters (never reuse prior worlds/casts).
Format: a narrator opens (line 1) and closes (last line). All middle lines are spoken
BY CHARACTERS, alternating naturally, each character with their own voice. Short spoken
lines, playful tone, a small twist or surprise near 70%, warm ending.
Output ONLY JSON, exact shape:
{
  "version": 2,
  "title_kicker": "<series line, e.g. In This Town>",
  "title_main": "<2-3 words>",
  "title_sub": "<short tagline>",
  "hey": "<one-word shout for the reveal beat, e.g. HEY!>",
  "end_main": "<end card line with an ellipsis …>",
  "end_sub": "<uppercase title line>",
  "world": {"theme": "plaza|beach|forest|space|school|city|desert|snow", "time": "night|dusk|day"},
  "cast": [
    {"id": "<lowercase name>", "name": "<Display Name>", "skin": "#rrggbb", "hairColor": "#rrggbb",
     "hairStyle": "bob|cap|long|bun|spiky|bald", "top": "#rrggbb", "bottom": "#rrggbb", "shoes": "#rrggbb",
     "accessory": "none|scarf|cap|glasses|headphones", "accessoryColor": "#rrggbb",
     "scale": 0.65, "voice": "<Kokoro voice id>", "pitch": 1.0}
  ],
  "lines": [
    {"speaker": "narrator|<cast id>", "text": "...", "caption": ["part 1", "part 2"],
     "emphasis": "<word in caption to color gold, or empty>", "emotion": "neutral|happy|angry|shock|smug|sad|laugh|determined|fear",
     "shot": "wide|cu|two|reaction|action"}
  ]
}
Rules:
- 1 to 3 cast members. Give each a DISTINCT voice from this Kokoro pool (never am_onyx, the narrator):
  af_heart af_bella af_nicole af_sarah af_river af_sky af_nova af_jessica am_adam am_michael am_fenrir am_liam am_puck am_echo am_eric
- pitch 0.8-1.15 (deeper characters lower). Match voices to characters sensibly (girls/women -> af_*, boys/men -> am_*).
- 9-15 lines total. Line 1 and last line speaker=narrator. Middle lines only cast speakers. Each line max 12 words.
- Captions: same words in 2 short lines (last line caption []). emphasis must appear in caption or text.
- shot: omit or pick: wide (establishing), cu (speaker close-up), two (both characters), reaction (listener), action (energetic wide).
No extra keys, no markdown, JSON only."""


def user_v2(idea):
    return (f"IDEA: {idea}\n"
            "Invent a NEW world (theme+time fitting the idea) and NEW cast (1-3 characters with distinct voices), "
            "then write the episode: narrator opens, characters speak the middle (alternate speakers, reactions), "
            "narrator closes. Include one surprise/reveal beat around 70% and give that line emotion shock or fear.")


def validate_episode(ep, item_arg="auto"):
    if ep.get("version") == 2:
        return bt.validate_v2(ep)
    errs = list(bt.validate(ep))
    if ep.get("item") not in AUTO_ITEMS:
        errs.append(f"item must be one of {AUTO_ITEMS} for automated episodes, got {ep.get('item')!r}")
    if item_arg != "auto" and ep.get("item") != item_arg:
        errs.append(f"item must be {item_arg!r} (requested), got {ep.get('item')!r}")
    lines = ep.get("lines") or []
    if len(lines) == 13:
        for i, (purpose, maxw) in enumerate(BEATS):
            text = (lines[i].get("text") or "").strip()
            words = len(text.split())
            if words > maxw:
                errs.append(f"line {i + 1} ({purpose}): {words} words > max {maxw}: {text!r}")
            em = (lines[i].get("emphasis") or "").strip()
            cap = " ".join(lines[i].get("caption") or [])
            if em and em not in cap and em not in text:
                errs.append(f"line {i + 1}: emphasis {em!r} not found in caption/text")
        if "three" not in lines[4].get("text", "").lower() and "3" not in lines[4].get("text", ""):
            errs.append("line 5 must count to three")
    return errs


def normalize(ep):
    if ep.get("version") == 2:
        out = {k: ep.get(k, "") for k in
               ("version", "title_kicker", "title_main", "title_sub", "hey", "end_main", "end_sub")}
        out["world"] = {"theme": (ep.get("world") or {}).get("theme", ""),
                        "time": (ep.get("world") or {}).get("time", "")}
        out["cast"] = []
        for c in ep.get("cast", []):
            out["cast"].append({
                "id": str(c.get("id", "")).strip(), "name": str(c.get("name", "")).strip(),
                "skin": c.get("skin", ""), "hairColor": c.get("hairColor", ""),
                "hairStyle": c.get("hairStyle", ""), "top": c.get("top", ""), "bottom": c.get("bottom", ""),
                "shoes": c.get("shoes", ""), "accessory": c.get("accessory", "none"),
                "accessoryColor": c.get("accessoryColor", c.get("top", "")),
                "scale": c.get("scale", 0.7), "voice": c.get("voice", ""), "pitch": c.get("pitch", 1.0),
            })
        out["lines"] = []
        for ln in ep.get("lines", []):
            out["lines"].append({
                "speaker": str(ln.get("speaker", "")).strip(),
                "text": str(ln.get("text", "")).strip(),
                "caption": [str(x).strip() for x in (ln.get("caption") or [])][:2],
                "emphasis": str(ln.get("emphasis", "")).strip(),
                "emotion": ln.get("emotion", "neutral"),
                "shot": ln.get("shot", ""),
            })
        return out
    keys = ("title_kicker", "title_main", "title_sub", "item", "item_word", "hey", "end_main", "end_sub")
    out = {k: str(ep.get(k, "")).strip() for k in keys}
    out["lines"] = []
    for ln in ep.get("lines", []):
        out["lines"].append({
            "text": str(ln.get("text", "")).strip(),
            "caption": [str(c).strip() for c in (ln.get("caption") or [])][:2],
            "emphasis": str(ln.get("emphasis", "")).strip(),
        })
    return out


def discover_opencode_models(limit=8):
    """Live-pick OpenCode chat models: OpenCode renames/retires models often, so ask the catalog.

    Ranking ("best" for short script JSON): chat-completions family + structured output first,
    then free models (newest first), then cheapest paid. Bounded attempts; failures fall through.
    """
    try:
        req = urllib.request.Request("https://opencode.ai/inference/v1/models", headers={
            "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
        })
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.loads(r.read())
    except Exception as e:
        print(f"model discovery failed ({e}); using static fallback list", file=sys.stderr)
        return []
    ranked = []
    for m in data.get("data", []):
        if m.get("type") != "chat":
            continue
        api = m.get("api") or {}
        if "chat-completions" not in api:
            continue
        caps = m.get("capabilities") or {}
        price = (((m.get("cost") or {}).get("text") or {}).get("input") or {}).get("price")
        price = float(price) if isinstance(price, (int, float)) else 999.0
        structured = bool(caps.get("structured_output"))
        ranked.append({
            "id": m["id"], "price": price, "structured": structured,
            "release": m.get("release_date") or "",
        })
    ranked.sort(key=lambda m: (0 if m["structured"] else 1, 0 if m["price"] == 0 else 1,
                               m["price"] if m["price"] > 0 else 0, [-ord(c) for c in m["release"]]))
    # newest-first within free tier: sort is stable; approximate by reversing free block order above via release desc
    return [m["id"] for m in ranked[:limit]]


GROQ_PREF = ["qwen3.8", "qwen", "gpt-oss-120b", "gpt-oss", "llama", "allam", "gemma", "mistral", "mixtral"]
GROQ_SKIP = ("whisper", "orpheus", "guard", "safeguard", "tts", "audio", "embedding", "vision", "moderation")


def discover_groq_models(limit=6):
    """Live-pick Groq chat models (ids retire often: llama-3.3-70b-versatile is gone in 2026)."""
    key = os.environ.get("GROQ_API_KEY")
    if not key:
        return []
    try:
        req = urllib.request.Request(PROVIDERS["groq"]["url"].rsplit("/chat/completions", 1)[0] + "/models", headers={
            "Authorization": f"Bearer {key}", "Accept": "application/json",
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
        })
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.loads(r.read())
    except Exception as e:
        print(f"groq model discovery failed ({e}); using static fallback list", file=sys.stderr)
        return []
    ids = [m.get("id", "") for m in data.get("data", [])]
    chat = [i for i in ids if i and not any(x in i.lower() for x in GROQ_SKIP)]
    def rank(i):
        low = i.lower()
        for n, pref in enumerate(GROQ_PREF):
            if pref in low:
                return (n, low)
        return (len(GROQ_PREF), low)
    return sorted(chat, key=rank)[:limit]


def providers_to_try(provider_arg, model_arg):
    """All configured writers, best first. Groq leads in auto mode: its free tier is the
    zero-cost fully-automated path. OpenCode follows (needs balance/Go from scripts)."""
    order = ["groq", "opencode"] if provider_arg == "auto" else [provider_arg]
    out = []
    for name in order:
        cfg = PROVIDERS[name]
        if not os.environ.get(cfg["env"]):
            continue
        pool = list(cfg["models"])
        if name == "groq":
            pool = discover_groq_models() + pool
        if name == "opencode":
            pool = discover_opencode_models() + pool
        seen, models = set(), []
        for m in ([model_arg] if model_arg else []) + pool:
            if m and m not in seen:
                seen.add(m)
                models.append(m)
        out.append((name, cfg, models[:10]))
    if not out:
        raise SystemExit("no LLM key set: add GROQ_API_KEY (free tier, console.groq.com) "
                         "or OPENCODE_API_KEY as a GitHub Actions secret, or use --from-file.")
    return out


def llm_chat(cfg, messages, model, timeout=90):
    payload = {"model": model, "messages": messages, "temperature": 0.75, "max_tokens": 4096}
    if cfg["json_mode"]:
        payload["response_format"] = {"type": "json_object"}
    req = urllib.request.Request(cfg["url"], data=json.dumps(payload).encode(), headers={
        "Authorization": f"Bearer {os.environ[cfg['env']]}",
        "Content-Type": "application/json",
        "Accept": "application/json",
        # python-urllib's default UA trips Cloudflare bot rules (HTTP 403, error 1010)
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    })
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = json.loads(r.read())
    choice = data["choices"][0]
    if choice.get("finish_reason") == "length":
        raise ValueError("output truncated (finish_reason=length)")
    return choice["message"]["content"]


def extract_json(raw):
    raw = raw.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        i, j = raw.find("{"), raw.rfind("}")
        if i < 0 or j <= i:
            raise
        return json.loads(raw[i:j + 1])


def try_provider(prov_name, cfg, models, user, item_arg):
    """One writer, up to 2 tries (script + one repair). Returns episode or None."""
    messages = [{"role": "system", "content": SYSTEM_V2}, {"role": "user", "content": user}]
    last_err = None
    for attempt in range(3):
        raw = None
        for model in models:
            try:
                raw = llm_chat(cfg, messages, model)
                print(f"{prov_name} model {model} ok (attempt {attempt + 1})")
                break
            except urllib.error.HTTPError as e:
                detail = ""
                try:
                    detail = e.read().decode("utf-8", "replace")[:300]
                except Exception:
                    pass
                last_err = f"HTTP {e.code} from {prov_name}/{model} {detail}".strip()
                print(last_err, file=sys.stderr)
                if e.code not in (400, 401, 402, 403, 404, 410, 429):
                    print(f"{prov_name} hard failure, moving to next writer", file=sys.stderr)
                    return None
            except ValueError as e:
                last_err = f"{prov_name}/{model}: {e}"
                print(last_err, file=sys.stderr)
                continue
            except urllib.error.URLError as e:
                last_err = f"cannot reach {prov_name} API: {e}"
                print(last_err, file=sys.stderr)
                return None
        if raw is None:
            print(f"no {prov_name} model answered ({last_err}); trying next writer", file=sys.stderr)
            return None
        try:
            ep = normalize(extract_json(raw))
        except json.JSONDecodeError as e:
            errs = [f"not valid JSON: {e}"]
        else:
            errs = validate_episode(ep, item_arg)
        if not errs:
            return ep
        print(f"script rejected by {prov_name}:", file=sys.stderr)
        for e in errs:
            print(" -", e, file=sys.stderr)
        messages.append({"role": "assistant", "content": raw})
        messages.append({"role": "user", "content":
                         "Fix these problems and output the corrected full JSON only:\n"
                         + "\n".join(f"- {e}" for e in errs)})
    return None


def write_episode(idea, item_arg, model_arg, provider_arg="auto"):
    if item_arg != "auto":
        print("note: --item is a v1 concept; v2 episodes invent their own cast/world (ignored)", file=sys.stderr)
    user = user_v2(idea)
    tried = []
    for prov_name, cfg, models in providers_to_try(provider_arg, model_arg):
        tried.append(prov_name)
        ep = try_provider(prov_name, cfg, models, user, item_arg)
        if ep is not None:
            return ep
        print(f"writer {prov_name} failed; trying next", file=sys.stderr)
    raise SystemExit(f"all writers failed ({', '.join(tried)}); not writing episode.json. "
                     "Free path: set GROQ_API_KEY (free tier). OpenCode path needs balance/Go.")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--idea", default="", help="one-line story idea (auto mode)")
    ap.add_argument("--item", default="auto", choices=["auto", "boots", "scarf"])
    ap.add_argument("--provider", default="auto", choices=["auto", "opencode", "groq"])
    ap.add_argument("--model", default=os.environ.get("LLM_MODEL", ""))
    ap.add_argument("--out", default="episode.json")
    ap.add_argument("--from-file", default="", help="validate an existing draft JSON instead of calling Groq")
    a = ap.parse_args()

    if a.from_file:
        ep = normalize(json.load(open(a.from_file, encoding="utf-8")))
        errs = validate_episode(ep, a.item)
        if errs:
            print("draft rejected:", file=sys.stderr)
            for e in errs:
                print(" -", e, file=sys.stderr)
            raise SystemExit(1)
    else:
        if not a.idea.strip():
            raise SystemExit("--idea is required (or use --from-file)")
        ep = write_episode(a.idea.strip(), a.item, a.model, a.provider)
    json.dump(ep, open(a.out, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    if ep.get("version") == 2:
        print(f"wrote {a.out} (v2): world={ep['world']} cast={[c['id'] for c in ep['cast']]} title={ep['title_main']!r}")
    else:
        print(f"wrote {a.out}: item={ep['item']} title={ep['title_main']!r}")
    for i, ln in enumerate(ep["lines"]):
        who = ln.get("speaker", "")
        print(f"  {i + 1:2d}. [{who}] {ln['text']}" if who else f"  {i + 1:2d}. {ln['text']}")


if __name__ == "__main__":
    main()
