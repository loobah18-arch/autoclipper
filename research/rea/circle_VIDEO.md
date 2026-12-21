# VIDEO.md — King of the Giants: "Stay in the circle for ten seconds"

- **Verdict:** 3D render (engine-rendered blocky characters) for ~95% of shots; two deliberate 2D manga-panel inserts (halftone B&W stills) as editing punctuation. AI video generation ruled out by asset consistency across extreme angle changes.
- **Exact engine:** *to confirm* (Roblox Studio vs Blender w/ Roblox-style assets).
- **Specs:** 33.5 s · 1080×1920 · 30 fps · −14.1 LUFS · encoder Lavf62 (platform re-encode, no AIGC tags).
- **Shots detected:** 37 cuts, avg 0.9 s — fastest cutting of the three refs. Hook lands in the first 2 seconds (king + crown + circle).

## Story skeleton
Giant King bets hero (Renn, red scarf): stay in the glowing circle 10 seconds, win the crown. Mira (teal scarf, glowing hands) counts down ("Seven!"). King can't believe he's still standing. Countdown hits ONE — "YOU WON!" Hero: "Mira, cover your ears… Can I move now?" King: "Go ahead." Hero steps — sits on the crown: "MY FOOTSTEP." (manga panel). Twist: winning was never about the circle.

## Timeline (detected cuts, midpoint-frame review)

| # | Start | Dur | Content | Camera | Caption fragment | Verdict |
|---|---|---|---|---|---|---|
| 1 | 0.00 | 1.23 | Giant King face/crown, hero tiny below | Low wide | "IN THIS TOWN · The king of the GIANTS" | 3D render |
| 2 | 1.23 | 0.67 | Hero CU smirking | CU | "bet ME" | 3D render |
| 3 | 1.90 | 1.00 | King CU | CU | "his CROWN." | 3D render |
| 4 | 2.90 | 1.27 | Top-down hero in glowing circle | Top-down | "for TEN SECONDS," | 3D render |
| 5 | 4.17 | 0.53 | King face fills frame | Extreme CU | "for TEN SECONDS," | 3D render |
| 6 | 4.70 | 0.73 | Wide: hero in circle, king behind | Wide | "and it's yours." | 3D render |
| 7 | 5.43 | 0.60 | Hero in ring effect | Medium | — | 3D render + VFX |
| 8 | 6.03 | 0.47 | Mira CU shouting | CU | "RENN!" | 3D render |
| 9 | 6.50 | 0.50 | Giant feet low angle | Worm's-eye | — | 3D render |
| 10 | 7.00 | 0.87 | Hero CU | CU | "How many LEFT?" | 3D render |
| 11 | 7.87 | 0.33 | Mira CU | CU | "Seven!" | 3D render |
| 12 | 8.20 | 0.67 | Hero on pedestal, wind swirl | Medium | — | 3D render + VFX |
| 13 | 8.87 | 1.67 | King CU | CU | "How are you still standing?!" | 3D render |
| 14 | 10.53 | 0.73 | Mira CU | CU | "He hasn't even MOVED!" | 3D render |
| 15 | 11.27 | 2.17 | King wide, debris arena | Wide | — | 3D render |
| 16 | 13.43 | 0.67 | King crown CU | CU | — | 3D render |
| 17 | 14.10 | 2.37 | Explosion arena, hero center | Wide | "ONE!" | 3D render + VFX |
| 18 | 16.47 | 0.53 | King eyes CU | Extreme CU | "TWO!" (count continues) | 3D render |
| 19 | 17.00 | 0.27 | Hero legs in circle | Low CU | "YOU WON!" | 3D render |
| 20 | 17.27 | 0.90 | Mira arms out | Medium | "YOU WON!" | 3D render |
| 21 | 18.17 | 1.60 | Hero hand on head | CU | "Mira. Cover your ears." | 3D render |
| 22 | 19.77 | 1.13 | Mira | CU | "Why? He's done." | 3D render |
| 23 | 20.90 | 0.60 | Hero | CU | "I know." | 3D render |
| 24 | 21.50 | 0.40 | Mira | CU | "Can I move now?" | 3D render |
| 25 | 21.90 | 0.93 | Hero repeats | CU | "Can I move now?" | 3D render |
| 26 | 22.83 | 1.13 | Wide: hero in circle, king | Wide | "Go ahead." | 3D render |
| 27 | 23.97 | 0.30 | **Manga B&W panel insert** (hero running) | 2D still | — | 2D animation insert |
| 28 | 24.27 | 1.47 | Empty circle, debris | Wide | — | 3D render |
| 29 | 25.73 | 0.93 | King eyes | Extreme CU | "WHERE ARE YOU?!" | 3D render |
| 30 | 26.67 | 0.53 | Empty circle top-down | Top-down | — | 3D render |
| 31 | 27.20 | 0.53 | King eyes | Extreme CU | "On" | 3D render |
| 32 | 27.73 | 1.13 | Hero sitting on crown flames | Medium | "On MY crown." | 3D render + VFX |
| 33 | 28.87 | 0.73 | Footstep fire ring close | Extreme CU | — | 3D render + VFX |
| 34 | 29.60 | 0.57 | Arena wide debris | Extreme wide | — | 3D render |
| 35 | 30.17 | 0.83 | King face | CU | "What was THAT?!" | 3D render |
| 36 | 31.00 | 1.23 | **Manga end panel** "MY FOOTSTEP." | 2D still | "MY FOOTSTEP." | 2D animation insert |
| 37 | 32.23 | 1.23 | Hold/tail | — | — | 3D render |

## Packaging
- Serif captions with gold CAPS keywords, fragment-timed to dialogue ("How many LEFT?", "Can I move now?").
- Two B&W halftone manga inserts (shots 27, 36) as punchline punctuation — an editing device we can copy cheaply (freeze frame + grayscale + speed lines overlay).
- In-scene VFX: glowing rune circle, wind swirl, explosion debris, crown flames, fire footstep ring.

## Audio
- −14.1 LUFS integrated. Three distinct voices: hero (young male), Mira (female), King (deep, processed). Music bed low under dialogue; countdown energy built from cuts, not music swells. Voice source *to confirm by ear*.

## Remake recipe (autoclipper mapping)
- Borrow: countdown structure, top-down circle shot, extreme eye CUs, manga-freeze punchline inserts, "cover your ears" beat before the twist.
- Missing today: giant-scale characters, top-down shot type, particle debris/flames, manga freeze-frame overlay.

## Evidence notes
- Fastest cutting (0.9 s avg) — detector likely near-complete here; ±1–2 cuts overall across all three refs.
- Engine attribution *to confirm* as before.
