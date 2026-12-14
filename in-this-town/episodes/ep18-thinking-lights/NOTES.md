# ep18-thinking-lights: build notes

END = 60.87 (last line ends 60.07 plus 0.8 loop tail). Check: `EP=ep18-thinking-lights node engine/render.js check 60.87` prints PROPS OK and FACES OK.
audio.py has been run (sfx.wav, music.wav at 60.87 s). No full render, no make.sh, nothing committed.

World: snowy winter night, Main Street. Left side (x -11) is Owen's house (door at z about 86.7, big light panel centre y 4.3). Right side (x +11): Grandma Park z 63 (COOKIES), Mister Grant z 74 (NAP TIME), dentist z 85 (EAT MORE / CANDY). Driveway pad and Mom's car at x -3.9, z 89.9.
Light signs: glowing bulb letters on a dark board (emissive map + soft halo, built by `bulbSign`), mounted flush on the facade. Owen's panel has one sign per state (idle, off, snow globe, pizza, dinosaurs, socks, homework, hi, hi mom, puppy) switched by `ownerState(t)`. Mom's roof sign has three states (string, PUPPY, PUPPY inside an arrow pointing at Owen).

## Shots
| time | shows | fx (t0 = sfx time) |
|---|---|---|
| 0-1.5 | HOOK: Grandma Park with her cookie plate under her glowing COOKIES sign | sparkles 0.2 |
| 1.5-3.56 | rise over the street: NAP TIME and EAT MORE CANDY lit | none |
| 3.56-4.28 | Grandma close-up | none |
| 4.28-5.0 | COOKIES sign, full frame | sparkles 4.3 |
| 5.0-5.98 / 5.98-7.34 | Mister Grant asleep, then NAP TIME sign | pop ZZZ 5.5, sparkles 6.1 |
| 7.34-8.28 / 8.28-9.41 | dentist close-up, then EAT MORE CANDY sign | sparkles 8.3 |
| 9.41-12.71 | Owen intro, then proud of the "perfect present" | none |
| 12.71-15.36 | closet set: golden snow globe glints, then Owen beside the shelf | sparkles 13.0, 13.7 |
| 15.36-16.26 / 16.26-18.77 | Owen worried; wide on his house, bulb curtain "biggest lights" | none |
| 18.77-20.08 | Owen walks home | sound CLICK! 18.85 |
| 20.08-21.9 | panel lights up SNOW GLOBE | sparkles + flash 20.1 |
| 21.9-23.38 | whole street frozen, staring | pop GASP! 22.15 |
| 23.38-25.08 | Grandma drops the cookie plate | impact land + pop CLINK! 24.58 |
| 25.08-26.95 / 26.95-28.62 | Owen panics, pizza thought bubble; panel PIZZA | sparkles 26.75 |
| 28.62-31.6 | Owen strains (dinosaur bubble at 29.14); panel cycles DINOSAURS, SOCKS, HOMEWORK | none |
| 31.6-32.85 | "anything but the globe" close-up | none |
| 32.85-35.06 | Mom's car arrives and turns into the driveway, Owen frozen | none |
| 35.06-38.36 | Owen strains, brain blank (empty bubble) | none |
| 38.36-41.07 | panel blinks, then HI (39.72), HI MOM (40.41); Mom beside the car | sparkles 39.72, 40.41 |
| 41.07-43.14 | Mom smiles close-up, then walks to the door and goes in | none |
| 43.14-45.44 | Owen relief, glances, car end-on | sound PHEW! 43.2 |
| 45.44-47.92 | tiny bulb string lights on the car roof | sparkles 45.55 |
| 47.92-51.31 | PUPPY forms on the roof sign (48.3), arrow appears (49.4), Owen's gulp | sparkles 48.3, 49.45 |
| 51.31-53.17 | Owen strains "not to think" | none |
| 53.17-56.59 | "Too late": Owen shocked, panel flickers then PUPPY, tilt up | sparkles + flash 54.86, pop WOOF! 55.0 |
| 56.59-60.52 | closing line at Owen; puppy thought bubble | none |
| 60.52-60.87 | loop rise, white flash, lands on the hook | none |

Sound words in [brackets] ([Click.] [Phew.]) are sfx only (click 18.85, phew 43.2); their pop-ups are fx.sound words. Owen's close-ups hide his big panel on purpose (it would be cropped by the frame); every shot that shows the panel shows all of it. All sign text verified spelled correctly (SIGN_TEXT). Optional DINOSAURS / SOCKS / HOMEWORK are included.

## Unresolved / notes
- Crowd stopped shot (21.9) is a distant wide; people are small.
- Mom getting out of the car is never shown (cut away to Owen); she is standing beside it at 38.36.
- Snow flakes are big near the lens at night; density set to 0.6.

## New lessons
- Wide shots of a wall sign: camera at eye height looking level, so heads sit near 50% and the sign above stays in frame; tilting up puts heads in the caption band.
- A close-up of a character in front of a tall wall sign will crop the sign: hide that sign in close-ups (or frame it fully).
- Sparkles and flashes anchored at a sign's centre cover the letters and make words unreadable (PUPPY read as PURPY): anchor them above the sign.
- Lit text at night: use bulb dots on a dark board, a gold/orange colour, glow 1.5 and halo under 0.5; pure white or glow 2.4 blooms into an unreadable blob.
- Thought bubbles and similar camera-facing props must be positioned after the final camera (do it in afterShot), and narrow 9:16 frames only fit a bubble above the head, not far beside it.
- Narrow horizontal view: at fov 46 only about 0.5 x distance metres fit across the frame, so a 6 m panel needs 12+ m of distance; check Owen-and-sign wide shots by numbers before rendering.
- Interior sets built off-town need a floor, ceiling and the makeInterior rectangle at least as big as the camera's position range (the camera outside the rectangle shows the town ground).

## Fix round 1 (Opus review)
- HI at 39.74 and MOM at 40.26 (new words.json); sparkles and audio moved to match. Last line now ends 60.12, END stays 60.87.
- Car roof sign: posts are measured onto the roof (Box/raycast under each post), arrow board tilted 25 degrees tip-down at Owen, the bulb string lies on the roof.
- 49.4 camera moved to x -3.6 aiming x -5.2 (Owen's arm no longer cut). 21b tilt capped at look y 2.0 (face stays above the caption).
- Loop: last shot starts at END - 0.7; 22b ramps FLASH over its last 0.15 s, so the cut lands under white and fades into the hook.
- Mom walks to x -8.0 and vanishes at -7.8 inside the dark doorway.
- 21.9 "street stopped": medium shot from Owen's side across to five frozen neighbours (Grandma, Grant, dentist, two walkers) staring up, GASP! above them.
- PIZZA shot: camera locked, HANDHELD off; Owen's panels use coarser bulbs (gs 14).
- CLICK! moved to 20.08 above the panel (audio click 20.05); Owen hidden in the 16.26 wide and the car-arrival shot (camera moved 1 m); Owen's house tinted blue.
- New lessons: a sign longer than a car's flat roof needs posts at the flat part and an overhang; measure the roof, don't guess a height. Run stills and `check` one at a time (parallel runs get killed for memory).

## Fix round 2
- 19b (49.4-50.5): camera locked (cam [-3.6,1.2,77] both ends, look [-5.0,1.7,89.9]), HANDHELD 0; PUPPY arrow fully in frame at 49.5/50.0/50.45, Owen in frame. Headlight glow dimmed (opacity 0.55 -> 0.15, helper dimHL) from 46.7 to 50.5.
- 16b: Mom's path now ends at x -8.4, z 86.1 (doorway centre from this camera), hidden only at x < -8.3 (about 42.9, inside the dark doorway).
- Loop: HANDHELD 0 in the hook and last shot; also fixed the last shot's look point (z was grandma, hook uses grandma + 0.2, a 24 px sideways jump). Last frame vs frame 0 mean abs diff 23.3 -> 13.6 (rest is random snowflakes).
- MOM panel state, caption sparkle and sparkle sfx moved 40.26 -> 40.06 (words.json untouched); socks/dino sparkle sfx 30.12 -> 30.46. audio.py re-run.
- New lesson: when a loop tail passes u = 0 to cam(), its p0/l0 must equal the hook's values at u = 0 (the hook's look point differed by 0.2 m); measure last vs first frame.
