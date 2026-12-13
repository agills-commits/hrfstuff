# ep03-honest-shadows-sonnet: build notes (Sonnet remake)

END = 67.8 (last word ends 67.0; loop shot 67.0 to 67.8 rises, flashes white, lands on the hook frame).
Render: `engine/make.sh ep03-honest-shadows-sonnet 67.8`
Check: `render.js check 67.8` prints PROPS OK and FACES OK (no CLIP lines).
script.txt, voiceover_kid.wav, line_timings.txt, words.json untouched. audio.py re-timed to the new effects; sfx.wav and music.wav are 67.8 s.

Reused from the original: gym / living room / cafe / sign sets, the flattened-copy shadow puppet technique and pose helpers. New in the remake: every camera, staging, effects, the gym window and DJ position, banner and sign sizes, audio timing.

## Shots
| # | Time | What it shows |
|---|---|---|
| 1 | 0-1.5 | Hook. Straight-on view: DJ grins at the booth, his shadow stands arms-up under the window (WHOOSH!). |
| 2 | 1.5-3.06 | Low diagonal view down the garden wall: man waves, his shadow shakes a fist (GRRR! + stars). |
| 3 | 3.06-8.02 | DJ face close-up (face 35%), swing out to the climb; shadow exits the window (WHOOSH! + rings + sparkles at 6.76). |
| 4 | 8.02-12.36 | Grandma (right, profile) offers the cake to a smiling family; three wall shadows gag (BLEH! + splat decal at 10.85/11.05). |
| 5 | 12.36-16.08 | Wide room with door, slow push to the couch: shadows jump early (BOING! + sparkles + dust 14.3), guests pop up late (TA-DA! + confetti 15.55). |
| 6 | 16.08-18.35 | Cafe date, pulled-back two-shot: his shadow throws up arms, hers bolts (ZOOM! + speed lines 16.8). |
| 7 | 18.35-22.73 | Rising street camera: cloud covers the sun, shadows vanish (POOF! + puff 20.75), neighbours cheer (YAY! + confetti 21.9). |
| 8 | 22.73-25.37 | Push-in on NO DISCO BALLS. EVER.; rings, sparkles and shake on the icon at 24.8 (kept off the text). |
| 9 | 25.37-28.19 | June close-up, then over-the-shoulder to Theo dribbling (pink sparkles 27.35). |
| 10 | 28.19-31.0 | June steps out of the shade; high camera sees her ground shadow throw a heart (pink rings and sparkles on the heart 29.65). |
| 11 | 31.0-34.72 | Coach centred under the WINTER DANCE banner (TWEET! 31.5); ball drops (flash, sparkles, rings, shake 34.0). |
| 12 | 34.72-37.59 | From the floor up at the ball, then down to dancers; sparkle bursts 34.85/35.5/36.0. |
| 13 | 37.59-40.03 | Wide two-shot as Theo walks up, push to June's nervous face for "Hi". |
| 14 | 40.03-45.13 | Top-down: robot (BEEP! x3), cartwheels (rings + WHEE!), giant heart (sparkles, rings, flash, shake 44.5). |
| 15 | 45.13-49.22 | Crowd turns; three wall shadows slow-clap in profile (CLAP. pop + ripples at 46.9/47.9/48.9). |
| 16 | 49.22-54.01 | June melts (SPLORP + puff), hides behind snack table; her shadows pop up (POP! + sparkles + rings 52.65). |
| 17 | 54.01-55.79 | Tilt down to Theo's feet and shadows. |
| 18 | 55.79-57.61 | Top-down: Theo's shadows make the same heart (sparkles, rings 56.15). |
| 19 | 57.61-59.99 | Couple sways; their wall shadows lift and flip (WHOOSH! + sparkles + ripples). |
| 20 | 59.99-63.39 | Principal smiles by the hoop; his bigger wall shadow does the worm (dust + SQUIRM!). |
| 21 | 63.39-65.83 | Theo close-up: "really good dancer" (sparkle). |
| 22 | 65.83-67.0 | Pull back: Theo's shadow covers its eyes (EEK! + stars + sparkles, record scratch 66.36). |
| 23 | 67.0-67.8 | Rise, white flash, land on the hook camera and pose (same hookDJ function, same fov 52). |

## Checks
- PROPS OK, FACES OK. Held props: cake (grandma R hand), clipboard (coach L hand), basketball flagged free.
- Signs checked in stills: WINTER DANCE (3.0 wide, centred behind the coach), NO DISCO BALLS. / EVER., SURPRISE! (2.6 wide, fits at the push-in end), DJ, CAFE. All spelled right and fully in frame.
- HANDHELD ramps to 0 at t = 0 and END so the loop frame matches the hook.

## Weak spots
- Shot 5 opens sparse (couch + door) until the shadows pop at 14.3; the wide start is for the door and uncle.
- Shot 20: the worm shadow is low and dark next to the principal; reads but is the least punchy beat.
- Shot 13 start: Theo is small among blurred dancers for about a second.
- Wall shadow arms are single straight segments (no hands), so clap and cover-eyes read through arm placement.
- Gym window lowered to y 2.7 to 4.9 and DJ moved left (x -5.2) so the hook can frame DJ, shadow and window without his face landing in the caption band; the DJ close-up is the only shot with the face under 40%.

## New lessons
- A tall set piece (window) plus a standing face forces the face into the caption band at 9:16: lower the set piece or move the subject, do not widen the lens.
- Change set dimensions (window height, DJ position) rather than fighting the framing; cams in the shot reference the constants.
- A wall banner behind a close-up character needs its own width/height and x matched to that shot's camera, or the head covers it and the edges clip it.
- Impact stars and big flashes aimed at a sign cover its text: aim rings and sparkles at the icon above it.
- Kid-height characters sit 3 to 6% lower in frame than adults in the same shot: check faces with `render.js check`, lower the look point.
- fx effects anchored on a moving character need the position computed at t0 (easing at t0), not the end position.

## Review round 1 fixes
- Shot 11: TWEET! pop now sits beside the coach's head (right of and below the banner) so WINTER DANCE stays readable; ripples stay on the mouth; the whistle moves to his mouth for 31.4 to 32.1.
- Shot 2: neighbour turned to camera, waves her right arm.
- Shot 14: BEEP! pops size 0.9, moved off June (they land beside Theo's shadows). Robot shadows still read as blobs from above.
- Shot 17: extra fill light on Theo (gymFill 40 near him); face is lighter but still a bit warm-dark.
- Audio: fruitcake burp gain 0.4.
- Hair: no per-episode workaround existed; June at 58.0 and 66.25, neighbour at 2.0, Theo at 64.0 look clean in stills.
