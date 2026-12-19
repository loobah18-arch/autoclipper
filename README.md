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

## Run it in GitHub Actions

Actions → **Render In This Town Never Blink** → Run workflow → choose `mode`:

| Mode | What it does | Artifact |
|---|---|---|
| `stills` (default, also runs on push) | 24 check stills + contact sheet | `check-stills` |
| `test` | stills + soundtrack + first 5 s rendered as a clip with audio | `esha-test-5s` |
| `full` | stills + soundtrack → 6 parallel shards × 150 frames → concat + audio + grade | `esha-30s` (`out_final.mp4`, `contact.jpg`, `stats.txt`, `narration.json`) |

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
index.html                 canvas + overlay elements + import map
src/main.js                renderer, per-time state application, overlays, __setTime
src/timeline.js            shots, cameras, captions, narration, character state
src/world.js               plaza, pedestal, clock gate, houses, moon, lights
src/mika.js  src/statue.js blocky rigs, poses, faces, boots, sack
src/tex.js                 procedural canvas textures + sprite helpers
src/style.css              title/caption/end-card/HEY! styling
capture.mjs                stills or frame-range capture via local HTTP + puppeteer
tools/make_audio.py        Kokoro narration + numpy score/SFX -> audio.wav
tools/ci-setup.sh          CI apt libs + npm ci
.github/workflows/render.yml  stills / voice / testclip / render matrix / stitch
assets/                    Playfair Display woff2 (SIL Open Font License)
```
