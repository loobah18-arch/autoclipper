# In This Town: Never Blink

A 30-second vertical (1080×1920, 30 fps) blocky 3D short, built from scratch in Three.js and rendered entirely on free GitHub Actions CPU runners — no GPU, no local footage, no stock assets.

> In this town, nobody blinks after dark. Because the statue moves whenever you do.
> Mika didn't believe it. So she stared it down. One minute… two… three. The statue's eyes went gold. Then it was gone. Mika laughed. "Coward." Then she looked down. And then up. It never wanted her soul. It wanted her sneakers.
> **Every night… new shoes.**

Narrated, scored, captioned and graded in the pipeline: Three.js scene → headless Chrome (SwiftShader) frames → ffmpeg (grain, loudness, AAC) → `out_final.mp4`.

## The film

| | |
|---|---|
| Runtime | 30.0 s |
| Picture | 1080×1920 (9:16), 30 fps, H.264 High, CRF 18, light film grain |
| Audio | 44.1 kHz stereo AAC 192k, −14 LUFS integrated, ≈ −1.5 dBTP |
| Narration | 13 lines, Kokoro `am_onyx` (CPU), timed to `NARRATION` in `src/timeline.js` |
| Score + SFX | Synthesized from scratch with numpy (`tools/make_audio.py`) |
| Cast | Mika (blocky heroine, teal rain jacket, yellow scarf, red boots → white socks) and the mossy stone statue (gold eyes, later wearing the red boots and carrying a sack of glowing shoes) |

## How it works

- **Every frame is a pure function of time.** `src/timeline.js` defines 24 camera shots, captions, narration lines and character/overlay state. `window.__setTime(t)` in `src/main.js` poses the rigs, updates the DOM captions and renders one frame; `capture.mjs` drives it in headless Chrome and saves PNGs.
- **Scene** (`src/world.js`, `src/mika.js`, `src/statue.js`, `src/tex.js`): procedural textures, a rune-ringed pedestal, a clock gate, leaning houses, rooftop silhouettes, string lights, a moon, and two hand-built blocky rigs with pose sets (`idle/stare/strain/crossed/laugh/shock/point/lookDown` for Mika; `stand/twitch/flare/sit/tap/run` for the statue).
- **Overlays**: title card, captions (white serif with black outline + gold CAPS), `HEY!`, end card and flash are HTML/CSS on top of the canvas, using the bundled Playfair Display fonts (`assets/`, SIL OFL).
- **Soundtrack** (`tools/make_audio.py`): parses `NARRATION` from `src/timeline.js`, voices each line with Kokoro, fits each line inside its slot, then adds an original synthesized score (indigo pads, music-box bells, heartbeat build, pizzicato relief, driving bass ostinato, running steps) and hits synced to the cuts (blink boom at 14.9 s, reveal at 21.0 s, `HEY!` at 26.9 s, finale at 27.9 s). `--no-voice` builds the score/SFX alone with numpy for local checks.

## Episode formats

- **v2 (current):** every episode invents a **new world** (plaza/beach/forest/space/school/city/desert/snow × night/dusk/day) and **new characters** (skin/hair/outfit/accessory spec → parametric rig). A narrator opens and closes; characters speak the middle lines, each with their own Kokoro voice + pitch. Shots (wide/CU/two-shot/reaction/action) are generated from the script's speakers and emotions. The committed `episode.json` is the beach episode "Last Ice Cream".
- **v1 (legacy):** the original statue films ("Never Blink", "The Stolen Scarf", "The Stare Down") still render from their `episode.json` in git history — keeper of the old fixed-template runtime.

## Make a new episode automatically (auto mode)

One-time writer setup — pick one (the writer tries Groq first, then OpenCode):
- **OpenCode** (recommended, no static secret): create the key at opencode.ai/console — for the GitHub Actions form use repository `loobah18-arch/autoclipper`, branch `main`, **Models only** permission, and leave Allowed IP addresses **blank** (GitHub runner IPs change every run). The workflow then signs in per-run via GitHub OIDC token exchange (`id-token: write` in the episode job) — nothing to paste into repo secrets. ⚠️ OpenCode free-tier models only work inside the OpenCode app (HTTP 403 from scripts); from GitHub use a cheap paid model (default `deepseek-v4.1-flash`, a fraction of a cent per episode) or a Go plan. A static `OPENCODE_API_KEY` secret also works as a fallback.
- **Groq** (`GROQ_API_KEY`, **free — recommended for full automation**): free key from console.groq.com; an episode is ~1k tokens, far inside free limits. Zero cost, zero chat needed: GitHub form alone makes the film.

Then: Actions → **Render In This Town Never Blink** → Run workflow → `mode` = **auto**, type your idea ("the statue steals her scarf to stay warm"), pick an item (auto/boots/scarf), Run.

What happens, with no human in the loop:
1. `tools/make_episode.py` asks your configured writer (free Groq first — models auto-discovered live from the catalog, best available first — else OpenCode) to invent a new world + cast and a dialogue script (narrator opens/closes, characters speak the middle). Hard validation rejects bad worlds/casts/voices/lines; one automatic repair retry happens before giving up.
2. `tools/build_timeline.py` generates shots from the script (speakers, emotions, hints), allocates timings to exactly 30 s, assigns each character their voice/pitch, and writes `src/episode.js`.
3. The normal pipeline takes over: stills gate → Kokoro voice + score → 6 render shards → stitch → loudness/grain. The `autoclipper-30s` artifact includes `episode.json` so every film carries its own script.

Quality rules baked in: validated specs only (known themes/voices/colors), same −14 LUFS grade, stills gate before rendering.

Prefer chat? Just tell the agent your one-line idea in chat — it dispatches the same `auto` run for you.

## Run it in GitHub Actions

Actions → **Render In This Town Never Blink** → Run workflow → choose `mode`:

| Mode | What it does | Artifact |
|---|---|---|
| `auto` | Groq writes a new episode from your idea → stills + soundtrack → 6 shards × 150 frames → concat + audio + grade | `autoclipper-30s` (film + `episode.json` + `narration.json`) |
| `stills` (default, also runs on push) | 24 check stills + contact sheet (committed `episode.json`) | `check-stills` |
| `test` | stills + soundtrack + first 5 s rendered as a clip with audio | `autoclipper-test-5s` |
| `full` | stills + soundtrack → 6 parallel shards × 150 frames → concat + audio + grade (committed episode) | `autoclipper-30s` (`out_final.mp4`, `contact.jpg`, `stats.txt`, `narration.json`) |

`full` takes roughly 10–20 minutes on free runners. The `stills` job gates the other jobs: if a frame fails to render, nothing heavy runs.

## Run it locally

```bash
npm ci                       # three 0.180.0 + puppeteer (downloads Chrome)
npm run stills               # 24 stills -> stills/
ffmpeg -y -i stills/still_%02d.png -vf "scale=360:640,tile=4x6:padding=4:margin=4" -frames:v 1 stills/contact.jpg
python3 tools/make_audio.py --out audio.wav --no-voice --selftest   # score/SFX only, no torch
npm run frames               # all 900 PNGs -> frames/ (needs a software-GL Chrome)
```

Local notes:
- On Alpine/Android-proot Chromium, SwiftShader crashes — use Mesa llvmpipe instead: `GL_BACKEND=mesa CHROME_PATH=/path/to/chromium-browser npm run stills`.
- On regular Linux/macOS, run `npx puppeteer browsers install chrome` once and leave `GL_BACKEND` unset (uses SwiftShader flags, same as CI).
- Build the full mix locally with `npm run audio` after `pip install 'torch==2.6.0' --index-url https://download.pytorch.org/whl/cpu 'kokoro>=0.9.4,<1.0' 'transformers>=4.48,<5.0' soundfile numpy`.

## Layout

```
episode.json               this episode's story words (title, item, 13 lines) — the only file that changes per episode
index.html                 canvas + overlay elements + import map
src/main.js                renderer, per-time state application, overlays, __setTime
src/timeline.js            shots, cameras, captions, narration, character state
src/world.js               plaza, pedestal, clock gate, houses, moon, lights
src/mika.js  src/statue.js blocky rigs, poses, faces, boots, sack
src/tex.js                 procedural canvas textures + sprite helpers
src/style.css              title/caption/end-card/HEY! styling
capture.mjs                stills or frame-range capture via local HTTP + puppeteer
tools/make_episode.py      Groq story writer + hard validation -> episode.json (--from-file for offline drafts)
tools/build_timeline.py    episode.json -> src/episode.js (captions/narration on fixed proven timings)
tools/make_audio.py        Kokoro narration + numpy score/SFX -> audio.wav
tools/ci-setup.sh          CI apt libs + npm ci
.github/workflows/render.yml  stills / voice / testclip / render matrix / stitch
assets/                    Playfair Display woff2 (SIL Open Font License)
```
