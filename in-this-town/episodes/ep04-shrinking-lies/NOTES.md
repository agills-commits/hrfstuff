# ep04-shrinking-lies: builder notes

END = 65.9 (the last line ends at 65.08). Status: built and self-checked. PROPS OK. audio.py writes sfx.wav and music.wav using the new `Track.theme()` bed, with `tense()` under the crash and the blame. The full render has not been run (that is the coordinator's job).

## Device: Sam's height gauge
A world-space ruler (`makeGauge(ft)`: yellow and white foot bands, inch ticks, no numerals) with a red marker at head height and a readout plate. The plates use `textTex` and are all logged in SIGN_TEXT: 4 FT 6 IN, 4 FT 5 IN, 4 FT 4 IN, 4 FT 3 IN, 9 IN, 1 FT 9 IN, 2 FT 3 IN to 4 FT 3 IN, 6 FT 0 IN, 5 FT 11 IN. A scale-1 character is 72 in tall (HT = 2.3246 world units), so `sOf(inches)` gives `c.g.scale`. The marker tracks the real scale and the plate flips about 0.12 s after each shrink or growth starts.

## Shots
| time | shot |
|---|---|
| 0-1.5 | HOOK: close on Sam and the gauge (4 FT 6 IN). Fingers crossed, he lies, a puff, and he drops an inch with overshoot and squash (4 FT 5 IN) |
| 1.5-2.76 | pull back: tiny people walk past him on the sidewalk |
| 2.76-5.0 | Monday guy (scale 0.16) next to a hydrant, on a tiny phone, fake coughing |
| 5.0-7.4 | push in through a bus window: he rides in a shoebox on a seat, next to normal passengers |
| 7.4-9.61 | USED CARS lot, then a low shot of three mouse-sized salesmen hopping at a customer's shoe |
| 9.61-13.4 | tiny mayor at a stage mic. The aide holds a magnifying glass, and a clipped copy of the mayor shows magnified only inside the lens |
| 13.4-17.25 | Monday guy strains out the truth in front of his boss and grows twice (the second time on "hard one") |
| 17.25-20.7 | prize pumpkin wide, then the mayor wagging his finger ("Nobody"), then the full MAYOR'S / PRIZE PUMPKIN / DO NOT TOUCH sign |
| 20.7-23.3 | Sam intro with the gauge (4 FT 6 IN), finger guns on "liar" |
| 23.3-27.8 | classroom: three lies, three shrinks to 4 FT 3 IN (over the teacher's shoulder, a second angle, then high wide) |
| 27.8-30.25 | Sam riding the orange cat, waving, then passing a SCHOOL sign |
| 30.25-31.25 | a pigeon lands, and the cat crouches with its pupils dilating |
| 31.25-33.2 | chase behind the cat to the pumpkin, with a leap (the pumpkin sign is hidden in this shot) |
| 33.2-35.05 | pumpkin bursts into shards and splats. Sam arcs out and lands on "Splat" wearing a goo hat |
| 35.05-38.9 | the crowd (scale 0.5-0.7) and the mayor point at Dev; low angle on Dev for "big enough" |
| 38.9-43.7 | Dev beside the gauge (6 FT 0 IN): fails to lie, gets a halo, pull back to his "11" balloon |
| 43.7-46.65 | the aide pops up BANNED FOREVER beside the mayor; sad Dev close-up |
| 46.65-49.72 | Sam scrambles onto the mayor's shoe and yells "It was me!" |
| 49.72-50.92 | he grows a foot (short gauge, 9 IN to 1 FT 9 IN) |
| 50.92-55.2 | five confessions: picture bubbles (homework, dog, cookies, window, two windows), a growth step and gauge update for each |
| 55.2-57.1 | taller than Dev |
| 57.1-58.3 | taller than the school (giant Sam beside it; Sam is moved for this shot) |
| 58.3-59.9 | taller than the clock tower (low angle; Sam is moved for this shot) |
| 59.9-63.9 | Dev looks all the way up; high-angle close-up for "I'm not even mad" |
| 63.9-65.05 | Dev beside the gauge: 6 FT 0 IN to 5 FT 11 IN (mirrors the hook) |
| 65.05-65.9 | rise, white flash, land on the hook camera and pose (`hookSam(t - END)`) |

## Unresolved or worth a look in review
- 57.1-59.9: Sam is repositioned between cuts (next to the school, then next to the tower) so each comparison fits the 9:16 frame. The school also replaces the ring house at (-18.4, 18.4), and its SCHOOL sign is only shown in the school shot. Elsewhere it showed in plaza backgrounds, clipped at the frame edge.
- 31.25-33.2: the pumpkin sign is hidden for the chase. Otherwise it slides off the left frame edge for about 0.3 s.
- The plaza lamp posts are hidden for the whole episode, because they blocked close shots.
- Bus (5.0 s): the opening frame only shows the side of the bus, with windows, seats and passengers. There is no "BUS" text.
- One-inch shrinks are about 13-16 px on screen. They read through the marker, the readout flip, a puff and the squash. There are no punches on gauge shots, because a punch crops the plate.
- I did not run the flicker check (make.sh runs it). The pumpkin goo splats use polygonOffset over the plaza and might be worth a strip check around 33-38 s.

## New lessons
- Before placing a subject, compute the horizontal half-width: half = tan(vfov/2) * 0.5625 * distance (about 0.24 * d at fov 46). Most of the first-pass misses were subjects or plates sitting right on that edge.
- A readout or sign beside a character needs the camera to frame from the character's far arm to the far edge of the plate, not just the head; centre the look point on that span.
- In plaza shots, check the backgrounds for big signs on distant buildings: they clip at the frame edge. Show building signs only in the shot that needs them.
- Plaza lamp posts sit at r = 15.6. Cameras or characters near that ring get a pole through the frame, so hide the lamps or keep away from r 14-17.
- Street-house gardens reach x = +-7.75. A camera beyond that on a side street is inside a house.
- Low-angle or tiny-character shots: aim the look point at the tiny subject, so they sit above the caption band (64%) rather than under it.
- A sign that would slide off the frame edge during a fast moving shot can be hidden for that one shot. Nobody notices it missing, and it removes a clipped-text frame.
- A magnifying glass that really magnifies: put a scaled copy of the character behind the lens with cloned materials whose clippingPlanes form a cone from the camera through the lens rim. Set `renderer.localClippingEnabled = true` and update the planes in afterShot.
- Hide crowd members within about 1.3 units of the final camera position in afterShot. This stops random crowd heads blocking the foreground.
- Use a stepped growth helper (overshoot plus squash on each step) for size gags: `sizeAt(c, lt, [[t0, s1, dur], ...], s0)`.

## Review round 1 fixes
- 19b (61.3-63.9): Dev look point raised to y 1.7, so his head sits 39-45% down. The high angle is kept and FOCUS is on his face.
- 19a (59.9-61.3): Dev now stands in the foreground as an over-the-shoulder shot, with his head about 45% down. The camera is pulled back, so giant Sam's hair has headroom.
- 15/16 (48.6-50.9): cameras lowered. Sam's head is now 31-46% down and the 9 IN / 1 FT 9 IN plates are in frame.
- 18c clock tower: Sam starts at scale 7.5 and the look tilts up to y 18.5 during the growth, so the overshoot no longer cuts his hair.
- 13 halo close-up: gauge hidden. Splat: look lowered, so Sam sits higher in frame.
- These shots were fixed for FACE UNDER CAPTION: car lot opening (customer), shot 6 opening (mondayGuy, camera pulled back to his eye level) and shot 7 opening (mayor, look moved toward him). In shot 17 the camera height now follows Sam's face (s*HT*0.85), clearing the mayor and Sam.
- check 65.9: PROPS OK, FACES OK.
