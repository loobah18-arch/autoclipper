# VIDEO.md — Aura Part 2: "Everyone kneels when the giants walk by"

- **Verdict:** 3D render (engine-rendered blocky characters), ~100% of shots. Video-model AI generation ruled out by cross-shot consistency (identical rigs, outfits, props from every angle; hard geometry, no morphing).
- **Exact engine:** *to confirm* — Roblox Studio vs Blender with Roblox-style assets cannot be fully separated from pixels alone. Textured knit clothing + R6 proportions lean Roblox Studio/Creator Store assets.
- **Specs:** 40.1 s · 1080×1920 · 30 fps constant · −14.1 LUFS, TP −2.4 dB, LRA ~2.5 LU · encoder Lavf62 (platform re-encode; no AIGC tags present).
- **Shots detected:** 19 cuts by scene detection (avg 2.1 s). Two long segments are whip-move sequences that likely hide extra cuts (detector recall limit, see notes).

## Story skeleton
Rule: everybody kneels when giants pass. Hero (green sweater, red scarf) refuses. Best friend (white chef outfit) starts to kneel — hero talks him through it ("Keep walking"). Giant notices, booms "I SAID KNEEL." — and the *giant* ends up kneeling to the hero's refusal ("You first."). Punchline reversal + end on defiance.

## Timeline (detected cuts, midpoint-frame review)

| # | Start | Dur | Content | Camera | On-screen caption (fragment) | Verdict |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 0.83 | Town square, two looming purple giants, crowd small | Wide, low | "In this town," | 3D render |
| 2 | 0.83 | 1.30 | Crowd kneeling, giant legs foreground | Low angle | "everybody KNEELS" | 3D render |
| 3 | 2.13 | 2.07 | Hero walks toward camera through crowd | Tracking CU→MS | "walk by." | 3D render |
| 4 | 4.20 | 3.73 | Hero walks bridge of debris away from camera (likely 2+ merged cuts) | Follow, wide | "Except [me]. My best friend…" | 3D render |
| 5 | 7.93 | 2.00 | Friend kneels beside standing hero | Two-shot | "started to kneel." | 3D render |
| 6 | 9.93 | 1.40 | Hero CU, straw in mouth | CU | "Keep" | 3D render |
| 7 | 11.33 | 1.43 | Friend kneeling, looking up | Medium | "walking." (implied) | 3D render |
| 8 | 12.77 | 5.70 | Pair from behind under galaxy-portal sky + lightning arcs (likely 2 shots merged) | Wide back shot, tilt up | — | 3D render + VFX layer |
| 9 | 18.47 | 2.53 | Both standing, arena arcs overhead | Low wide | — | 3D render |
| 10 | 21.00 | 2.47 | Giant foot/leg close, then hero reaction | Low CU pan | "I SAID" | 3D render |
| 11 | 23.47 | 1.07 | Hero calm CU | CU | (beat) | 3D render |
| 12 | 24.53 | 2.70 | Giant recoils/kneels, purple body | Wide | "KNEEL." (giant's line) | 3D render + VFX |
| 13 | 27.23 | 2.33 | Giant shocked face, glowing yellow eyes | Extreme CU | — | 3D render |
| 14 | 29.57 | 0.90 | Giant kneeling fully | Wide | — | 3D render |
| 15 | 30.47 | 0.67 | Giant kneeling closer | Medium | — | 3D render |
| 16 | 31.13 | 1.03 | Top-down: army of giants kneeling in lines | Top-down wide | — | 3D render |
| 17 | 32.17 | 1.27 | Top-down continues | Top-down wide | — | 3D render |
| 18 | 33.43 | 3.63 | Heroes walking side by side, calm | Two-shot tracking | "You first." | 3D render |
| 19 | 37.07 | 3.02 | Heroes continue (detector split of final walk) | Two-shot | — | 3D render |

## Packaging (overlay layer, burned in)
- Serif captions, white with gold CAPS keywords ("KNEELS", "I SAID"), bottom-third, word-fragment timing synced to speech.
- No stickers/PiP. VFX (portal galaxy, lightning arcs, glowing cracks on giant) are in-scene 3D/particles, not overlays.

## Audio
- −14.1 LUFS integrated, TP −2.4 dB, LRA ~2.5 LU (very smashed, consistent like the other refs).
- Voices: hero (young male, calm), friend (male), giant (deep processed boom). Source (TTS vs human): *to confirm by ear* — conversational delivery suggests quality TTS or masked human.
- Music bed under dialogue; booms timed to giant lines. Stem separation not run here (rea-video's UVR models unavailable on this device).

## Remake recipe (autoclipper mapping)
- Already have: blocky rigs, dialogue voices per character, caption system, −14 LUFS grade.
- Borrow: rule-first story shape, giant-scale shots (worm's-eye + top-down army), VFX beats (portal sky, glowing cracks), end reversal line.
- Missing today: textured outfits, walk cycles, particle VFX, `topdown`/`lowangle` shot types.

## Evidence notes / uncertainty
- Detector threshold scdet=10; shots 4 and 8 each likely contain 2 cuts (continuous whip moves). Shot count is a floor, not exact.
- Engine (Roblox Studio vs Blender+Roblox assets): *to confirm* — needs source project or creator statement.
