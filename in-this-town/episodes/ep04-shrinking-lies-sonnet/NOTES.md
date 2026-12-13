# ep04-shrinking-lies-sonnet (Sonnet remake)

END = 65.7 (last word ends 64.78). Render: `engine/make.sh ep04-shrinking-lies-sonnet 65.7`.
check 65.7: PROPS OK, FACES OK except two single-frame flags (mayor 45.25 "contest", sam 57.5 "Taller than" at the growth overshoot). No clip lines.
Props, gauge, cat, magnifier-lens, sets are adapted from the original; all staging, cameras, acting and effects are new. All effects are fx.js (no puff/ring/hand-rolled particles).

## Shots
| time | shot |
|---|---|
| 0-1.5 | HOOK low hero angle, Sam + gauge, lie on "lie", SHRINK! pop + ripples, 4 FT 6 IN to 4 FT 5 IN |
| 1.5-2.76 | crane up/back, tiny walkers on the street |
| 2.76-5 | Monday guy tiny by hydrant, COUGH! x2, low cam |
| 5-7.4 | bus: HONK!, track along bus and push in to the shoebox |
| 7.4-9.61 | USED CARS lot, then ground-level mice salesmen, HEY MISTER!, SQUEAK! on "mice" |
| 9.61-13.4 | mayor on stage, mic SCREEE!, lens flash + sparkles reveal the magnified mayor |
| 13.4-17.25 | boss-side low cam, Monday guy grows twice, GROW! + sparkles |
| 17.25-20.7 | low hero pumpkin, mayor wags finger (NO!), full sign |
| 20.7-23.3 | Sam intro, finger guns, sparkles on "liar" |
| 23.3-27.8 | classroom, 3 cuts, shrinks at 24.58 / 25.72 / 27.02 (after each quote), SHRINK! each, plates 4 FT 5/4/3 IN |
| 27.8-30.25 | Sam rides the cat (MEOW!), SCHOOL board |
| 30.25-31.25 | cat crouches, bird, COO! |
| 31.25-34.1 | side-on tracking chase, CRASH on "pumpkin" (33.3): fx.impact crash + CRASH! pop + speed lines + shake, Sam flung |
| 34.1-35.1 | SPLAT! decal + pop, Sam in goo hat |
| 35.1-38.9 | blame Dev, Dev close-up |
| 38.9-43.7 | Dev and gauge, halo sparkles, "11" balloon |
| 43.7-46.65 | BANNED FOREVER sign, stars + shake |
| 46.65-49.72 | shoe climb, IT WAS ME! pop + speed lines + screen flash on 48.74 |
| 49.72-50.92 | shot up a foot (9 IN to 1 FT 9 IN), WHOOSH! |
| 50.92-55.2 | five confessions, growth sparkles/rings per beat timed to each word |
| 55.2-57.1 | taller than Dev, TALLER! |
| 57.1-59.9 | school (shake), clock tower (shake + screen flash) |
| 59.9-63.9 | Dev looks up, "not even mad" with sparkles |
| 63.9-64.95 | Dev 6 FT 0 IN to 5 FT 11 IN, SHRINK! at 64.3 |
| 64.95-65.7 | rise, white flash, lands on hook camera |

## Effects used
fx.sound (SHRINK!, COUGH!, HONK!, SQUEAK!, SCREEE!, MEOW!, COO!), fx.pop (HEY MISTER!, NO!, SPLAT!, IT WAS ME!, TALLER!, GROW!, WHOOSH!), fx.impact crash, fx.splat, fx.sparkles, fx.rings, fx.flash, fx.stars, fx.speedLines, fx.shake, fx.screenFlash. audio.py sfx are on each t0.

## Weak spots
- Bus shoebox man is tiny (about 20 px head); reads through the shoebox and the HONK.
- Classroom shots do not show the teacher.
- "homework" bubble (52 s) sits at the frame edge.
- Giant Sam moves between the school and tower shots (as in the original).
- Plaza lamp posts hidden all episode. Flicker check not run (make.sh does it).

## New lessons
- fx anchors given as arrays are part of the effect seed: never pass a moving array (it re-seeds every frame); use a char/object anchor for anything that moves.
- Houses sit at x beyond -7.75: a camera at x -8.6 on the bus street is inside a house (black frame).
- Cameras on a tiny character should look from the side the character faces; behind-the-back shots hide the acting.
- Rings from fx.growFx-style calls need size about 0.45x of the char scale in close-ups or they white out the frame.
