# Style + assets research — "In This Town / Aura" vertical Roblox shorts

Researched 2026-12-21 from the 3 attached reference reels + web/GitHub search.
Your original reel files were only read/probed — never modified.

## What the reference style actually is (measured from your 3 reels)

| Reel | Length | Spec |
|---|---|---|
| Aura Part 2 — giants kneel | 40.1 s | 1080×1920, 30 fps, −14.1 LUFS, TP −2.4 dB |
| Aura Part 6 — ocean crossing | 35.8 s | 1080×1920, 30 fps, −14.1 LUFS |
| King of the Giants — stay in the circle | 33.5 s | 1080×1920, 30 fps, −14.1 LUFS |

- **Look:** real Roblox-style blocky characters, but *textured*: knitted sweaters, detailed hair meshes, accessories (scarves, phones, crowns, glasses). Faces are simple but worn on 3D heads; mouths open when speaking.
- **Worlds:** built places with props and depth — ships, lighthouse, ocean, giant stone kings, rune circles, portals/galaxies, lightning. Big scale swings (tiny people vs giant faces filling the frame).
- **Camera:** fast variety — close-up dialogue, reaction shots, top-down (circle rule), worm's-eye at giant feet, flying wide over ocean, phone-style handheld CU. Roughly one shot every 1–3 seconds.
- **Words:** dialogue-first, word-fragment captions synced to speech ("I SAID / KNEEL.", "Bro, I'm good.", "How long have I got?"), gold/white serif emphasis, narrator rarely (mostly characters talking). Hook in first ~1.5 s, twist/reveal near the end, final line often a question ("Can I move now?" / "I got you, bro.").
- **Sound:** very consistent loudness (−14.1 LUFS, tiny loudness range ~2.5 LU), voices close and dry-ish, music/SFX under dialogue.

## Public skills / tools / asset sources found

### 1. `laSenu/roblox-in-this-town` — free Claude skill (MIT) ⭐ most useful
- https://github.com/laSenu/roblox-in-this-town (379★, 82 forks)
- A `SKILL.md` + 11 reference docs: measured viral patterns, story structure, directing, camera/shot rules, world+light, characters+faces, animation+effects (incl. Roblox R6 animation IDs, pose timing: reactions start 6–8 frames after the event, head snaps before body), pipeline, troubleshooting (~75 solved pitfalls), film craft.
- Route: Claude Code drives **Roblox Studio** (MCP), renders frame-by-frame. Needs a PC with Studio visible while rendering — **cannot run in GitHub Actions**, but the *knowledge* (story rules, camera rules, acting timing, caption sync) ports directly into autoclipper's writer prompt + v2 director.

### 2. `rajaiblis/animated-shorts-render` — GitHub, our exact stack
- https://github.com/rajaiblis/animated-shorts-render
- "Animated Shorts Kit Roblox render studio (Remotion + Three.js) — GitHub Actions rendering." Same idea as autoclipper (code-built blocky scenes rendered in CI). Worth diffing for shot/camera helpers and caption timing tricks. New/unknown license — check before copying code.

### 3. Blox Dev Guides — full published skill prompt
- https://bloxdevguides.com/guides/claude-in-this-town-roblox-animation/
- Complete paste-in prompt for the format (rule → script JSON with roles → ElevenLabs voices → timeline from real audio lengths → **one AI keyframe image per shot** → build 3D → mix −14 LUFS). The keyframe-per-shot step is their big quality lesson: visuals drifted until every shot had a target picture to match. Paid parts: ElevenLabs voices, Higgsfield keyframes.

### 4. Animated Shorts Kit (v6, Roblox + Ricks Clips styles) — Google Drive / YouTube tutorial
- Kit folder: https://drive.google.com/drive/folders/1RRZIWF1D-xCFyvtrCZBPzAjz7JqPygCM (linked from the "How to Make Roblox In This Town Viral Shorts" tutorial, ~YouTube PJjXT9aQk3c)
- Claude skill + master prompt: 400 m town, enterable house, shops, 10–20 characters, 12 expressions, day/night light, voice trick + lip sync, version-by-version build (v1→v6) with preview-PNG checks after every step. Render on your own PC (Remotion/Three.js route).

### 5. Roblox Studio + Blender + Kokoro + Remotion tutorial (free voices)
- https://www.youtube.com/watch?v=Ot3xBhkB9rg — town exported from Roblox Studio to Blender, Kokoro voices (free), Remotion captions. Best free-toolchain tutorial; the copy-paste prompt in the description mirrors our current pipeline (faces drawn in code, mouth shapes, preview PNG gate — which we also use).

### 6. `ViewGum/in-this-town-story-skill` (CC BY 4.0)
- Script-only skill (narration/story shape), mentioned in the inthistown.io comparison. Useful as a second opinion on story structure; produces no video.

### 7. Commercial one-click tools (skip unless paying)
- inthistown.io, townrule.com Studio, oVideo (~$30–40/mo) — browser/skill products that do the same job with hosted rendering. Not needed: autoclipper already does this free in GitHub Actions.

### 8. Roblox Studio route itself (the "real Roblox" look)
- Free on PC (Windows; also Mac). Creator Store kits for places/hair/faces, Moon Animator 2 / Animation Editor, screen-record shots or render via MCP (laSenu skill). Highest visual fidelity to the references, but needs a visible Studio window for 15–35 min per render — incompatible with free GitHub Actions. Best treated as an optional local "pro" backend, not the automation core.

## Gap analysis: references vs autoclipper today

| Area | References | autoclipper now | Upgrade path |
|---|---|---|---|
| Characters | Textured outfits/hair, props in hands | Flat-color primitives, good silhouettes | Canvas knit/weave textures per outfit color (cheap, big gain) |
| Faces/mouths | Mouth shapes while speaking | Static face texture + head bob | Cycle 3 mouth shapes while `talking` (laSenu rule) |
| Acting | Anticipation/overshoot/settle, reactions delayed 6–8 frames | Pose snaps per shot | Add anticipation + delayed listener reactions in timeline2 |
| Cameras | Top-down, worm's-eye, crash zooms, selfie CU | Wide/CU/two/reaction/action, gentle drift | Add `topdown` + `lowangle` shot types; bigger FOV swings on reveals |
| VFX | Portals, particles, lightning, rune circles | Glows + flash only | Particle bursts (points), rune ring decals, lightning flicker in world2 |
| Captions | Word-fragment sync to real audio | Line-level timing estimated, then voice-fit | Keep line fit; optionally word-time via Kokoro audio lengths per line |
| Story | One rule + kid breaks it + reveal reason; end question | Free-form dialogue, twist near 70% | Borrow laSenu measured rules into writer prompt (hook ≤1.5 s, shot every ~2 s, end on question) |
| Length | 33–40 s here; others 53–137 s | Fixed 30 s | Optional 45/60 s modes later (more shards) |
| Voices | Human-ish TTS, distinct per role | Kokoro per character + pitch (already) | Keep; ElevenLabs only if budget appears |

## Recommended adoption order (quality per effort)

1. **Writer prompt upgrade** from laSenu's measured rules (hook timing, shot density, end-question, one-rule story shape) — free, immediate.
2. **Talking mouth shapes + delayed reactions** in `character.js`/`timeline2.js` — cheap, viewers feel it instantly.
3. **Textured outfits** (canvas knit/stripes) + a few hand props (phone, cup, book) attachable per character spec.
4. **Two new shot types** (`topdown`, `lowangle/giant`) + reveal FOV punch-in.
5. **VFX kit in world2**: particle burst, rune circle, lightning flash — reused across themes.
6. Optional later: 45 s episode mode; keyframe-target-image comparison step (from Blox Dev Guides) before full render.
