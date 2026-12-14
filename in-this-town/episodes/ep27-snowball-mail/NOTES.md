# ep27 Snowball Mail

END = 56.66. Status: built (shots.js = concatenation of part1..8 .js, kept as sources; audio.py run, sfx.wav + music.wav written). make.sh / full render NOT run. See check result below.

## Shots
- 0-1.5 hook: Grandpa's snowball (WEAR A HAT tag) flies sideways to Finn. 1.5-4.24 Finn reads it. 4.24-6.15 Grandpa holds ball + WEAR A HAT, throws. 6.15-7.88 Mayor, VOTE FOR ME. 7.88-9.79 Sister, HI.
- 9.79-13.84 Finn intro, mean to Kai (two-shot, Kai close-up). 13.84-16.12 Finn makes ball, SORRY tag. 16.12-17.77 throw (WHOOSH 17.42). 17.77-19 mailman hit (SPLAT 17.84). 19-21.86 mailman reads, shrugs.
- 21.86-22.9 second throw. 22.9-24.44 hat knocked off (BONK 23.0, hat lands 23.87). 24.44-27.21 mayor reads SORRY then VOTE FOR ME. 27.21-29.3 dog eats ball. 29.3-31.8 town with SORRY tags. 31.8-33.1 Kai alone, crossed arms.
- 33.1-34.95 Finn rolls ball (grows). 34.95-36.19 ball taller than Finn's house. 36.19-37.5 roll down hill. 37.5-39.04 wide, ball to Kai's door. 39.04-40.55 street crowd. 40.55-42.55 BOOM 40.78, porch wrecked. 42.55-44.5 Kai emerges covered in snow. 44.5-46.03 giant SORRY. 46.03-49.1 Kai makes tiny snowball. 49.1-50.62 ball hits Finn's face (side view, SPLAT 50.0). 50.62-52.12 ME TOO tag. 52.12-55.76 two-shot, ME TOO. 55.76-END loop tail: rise, white flash, lands on hook camera (h = t - (END-0.04)).
- Set is built at x offset 900 (OX) away from the old town; own snow ground with hill (z 28 to 68), Kai's house at the end of the street, Finn's house on the plateau.

## Unresolved
- Crowd shot 39 and street-wide shot 37.5 are small; dog face about 35% down.
- Hat prop check and FACES: see check output; tail rise keeps look point fixed so faces stay out of the caption band.

## New lessons
- A label that hangs above a head must be centred in the frame: its width (0.7 to 0.8 x 2 m) must fit inside 2 x 0.22 x distance, and camera look z must equal the character's z.
- Camera-dependent things (billboards, label on a sphere facing the camera) must be placed after cam() / in afterShot, not before it.
- PUNCH zoom (fov x 0.78) pushes two-person framings to the edges; keep +-1 m subjects at 9 m+ or leave PUNCH out of two-shots.
- Camera-side props: scatter trees away from camera corridors (|x| 19 to 42) or the lens ends up inside a pine.
- Side views hide faces: turn the body 3/4 to the camera (face2 helper) and the head with headG.rotation.y toward the lens; head turn sign is opposite to the body turn.
- Pop-up words anchored on a character sit over the head where a flying hat / face joke is: anchor them at a point beside it with side = -1.
- Loop tail: keep HANDHELD 0 in the hook half and map hook time to t - (END - 1 frame) so the last frame equals frame 0.
