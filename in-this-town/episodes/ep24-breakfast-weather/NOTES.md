# ep24 Breakfast Weather

END = 55.65. Status: shots.js + audio.py built, sfx.wav and music.wav generated (Track.theme bed). `render.js check 55.65` prints PROPS OK and FACES OK. Loop check: frame 0 and the last frame (55.608) are pixel-identical. make.sh / full render NOT run; no full-video review (stills only).

## Shots (times from line_timings.txt)
- 0-1.5 hook: snowed-in street, mayor eating beans at a table, Mia shivering, snow whipped by wind (snow starts at 0.3 and stops before the end so frame 0 = last frame).
- 1.5-3.5 mayor eats pancakes (day). 3.5-4.8 oatmeal bowl, fog rolls in (fx smoke + scene fog). 4.8-6.4 hot sauce, heat tint, sun, embers, Mia fans herself (SIZZLE). 6.4-8.1 pancakes, syrup rain (brown snow particles) + amber street. 8.1-9.5 syrup-coated car stuck in goo, strands stretch (SQUELCH). 9.5-10.8 beans, wind (petals, speed lines, WHOOSH).
- 10.8-12.4 Mia intro. 12.4-13.5 MATH TEST board. 13.5-14.8 snow day wish. 14.8-16.6 snow over the ice cream table. 16.6-17.6 VANILLA carton. 17.6-19.3 mayor hates it (BLECH). 19.3-20.5 letter handed over. 20.5-22.0 letter becomes a bib.
- 22.0-23.7 cone on the doorstep (kitchen house exterior built at 60,60). 23.7-24.9 dog eats it (CHOMP at 24.62, after the word). 24.9-26.6 dawn sneak. 26.6-27.6 kitchen. 27.6-29.5 swap oatmeal for VANILLA carton. 29.5-31.2 faces at the window, 31.2-32.0 wide of the window. 32.0-33.8 bite, frown. 33.8-35.8 sky turns gray (storm clouds). 35.8-37.95 second bite, smile. 
- 37.95-39.3 wall of snow over the crowd (WHOOSH in the gap before the voice, ducked). 39.3-40.7 whiteout, town vanishes. 40.7-41.4 snowmen. 41.4-41.9 sled. 41.9-43.5 snowball fight (balls fly sideways). 43.5-44.5 SCHOOL CLOSED. 44.5-45.3 MATH TEST paper rips to confetti (RIP at 44.95, after "test"). 45.3-47.4 mayor joyful with a cone. 47.4-48.6 cartons pile up. 48.6-50.0 Mia, snow piling on her head. 50.0-51.4 snowed in (drifts). 51.4-53.3 MATH TEST board in the snow. 53.3-54.9 beans (glides into the hook camera). 54.9-55.65 loop tail: flash and land on the hook.

## Unresolved
- Snow in the hook and tail is switched off for the first 0.3 s and last 0.3 s (fx.weather is time-driven, so particles could not match across the loop); frame 0 and the last frame are identical.
- Kitchen shots and the house are simple boxes. Heat is a tint + sun + embers (no distortion shimmer). Mayor sits at different spots in different shots.

## New lessons
- Subject plus a second object (face and bowl) both above the caption band need about 5 m of camera at fov 44 to 46 (face at 34%, table items at about 52%); 3.5 m puts the bowl under the caption.
- The `cf(p0, p1, face0, face1, u, fov, pct)` helper (look point = face minus (0.5 - pct) * frame height) makes "face at 35 to 45% down" exact; use it instead of guessing look points.
- A held prop that must face the camera when the arm is raised needs rotation.x = -armAngle (the hand frame rotates with the arm).
- fx.weather and other particles depend on absolute time, so loop hooks cannot contain them at frame 0 and the last frame: start them after about 0.3 s and end them before the tail end, and drive tail poses with a fixed hook time so the last frame equals frame 0 pixel for pixel (also ramp HANDHELD to 0 slightly before END).
- Snow ground raises every character: add the ground offset (0.34) to every face y used for framing.
- Linear scene fog needs near about 0.5 and far about 10 to read as fog at 5 m; sky and fog:false meshes are not fogged.
- Sit pose: seat top at ground + 0.5 when g.y = ground + 0.25 (thigh bottom = g.y + 0.2 * scale); a sled needs g.y = sled surface minus about 0.2.
- Bracketed [Whoosh.] still lands on the next word when the voice starts at the line start: swell the sfx in the gap before the line and duck it under the word.

## Fix round 1 (Opus review 5.5/10)
1 cone counter-rotated by the arm angle, gripped mid-cone (scoops up). 2 MATH TEST paper counter-rotated, scaled 1.8, upright. 3 shots 13-15 use the oatmeal bowl (mayor deadpan in 14). 4 napkin bib moved to the collar (y 0.62, z 0.27). 5 RIP/clap, paper hide, confetti and Mia's switch moved to 45.12 (audio.py re-run). 6 dog stops at sx-0.8, head down 0.9, cone attached to the snout from 24.16, shrinks on the chomps, CHOMP size 1.0. 7 gray-sky shot: low camera [0.4,0.7,13.5], storm clouds far behind the house (y 12.5+), faces near 50%. 8 sun at (8,9,0) offset, Mia moved in, mayor 'strain', low rising steam. 9 sled cut starts 41.12, x 1.4 to -1.4. 10 fight kids 3/4, Mia face visible, balls 2x, chest puffs with recoil; lawn lerps white 38 to 39, snow density 4. 11 oatmeal bowl tilted to the camera. 12 loop tail holds the hook camera under the flash (offset dropped; last frame still equals frame 0). Nice-to-haves: Mia bun camera +0.4, syrup patter from 7.40 and quieter, two more window faces.
New lesson: a prop held by a raised or flipped arm needs rotation counter to the arm angle (z for raised arms, x for forward arms) or it hangs upside down.

## Fix round 2
- Loop tail: holds the BEANS close-up (shot 38 at u=1, same camera as the hook) until the flash peak (55.15), then swaps to the hook scene under the white. No visible cut; last frame vs frame 0 mean diff 0.0.
- MATH TEST paper raised in the counter-rotated hand frame (y -0.32) so the fist no longer covers "TE" at 44.56.
- VANILLA carton origin moved to the hand (0, 0.06, 0.02); bottom sits inside the fist at 28.9 and 29.4.
- Mayor's cone origin at the hand (0, 0, 0.05); attached from the start of the shot (45.35, 45.5).
- Audio: rumble at 34.6 gain 0.22 -> 0.12; music ducked 6 dB over 53.29-53.9 with 80 ms ramps.
- Lesson: when a tail must hide a camera/pose change, keep the previous shot running until the flash peak instead of switching on the first flash frame.
