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

## Fix round 1
check 56.66: PROPS OK, FACES OK after the last edit.
1. 37.5-39.04 approach: aerial chase CM([5,17,58]->[3,12,34], look [0,2,-2], fov 36); house and blue door stay centred while the ball rolls in.
2. 40.55-42.55 porch: camera [-16,3.5,1.0], look [0,1,-1.8], fov 54; roof now flies to +x (away from the lens). House front cannot show from the side, the porch collapse is above the caption band.
3. 49.1-50.62 face hit: pulled back to [-15,1.6,7.6], fov 44, no punch; SPLAT beside Finn's head on the far side from Kai.
4. Hook: SPLAT moved to the gap above Grandpa's fist and Finn (Wv(-0.25,1.6,16.0)); HK z shifted to 16.1 (tail reuses HK, last frame matches).
5. Dog: ball now lands 0.85 m ahead, head dips, ball glides into the mouth 28.40-28.65; SORRY tag lowered to y 1.3.
6. BONK moved up beside the flying hat (open side).
7. PUNCH is now [40.85] only (18.0 removed).
8. Snow: episode-side. fx.update is wrapped at the end of part3.js; after it fills the pools every dot within 3 m of the camera is zeroed. Labels use renderOrder 999 and depthTest off (drawn over snow). No engine/ edit.
9. Giant sorry: camera [-12.5,1.2,7.5], look [-4.5,1.55,3.6], fov 46; Kai head ~48% down; giant tag scaled 0.6 and lowered so it fits the top third (gLabel now takes size and y offset).
Nice-to-have done: ME TOO tag now shows from 52.12. Not done: 33.12 aim shift, Kai packing motion.
New lessons: wrapping fx.update in the episode is a legal way to post-process fx pools; with a side-on camera the house front never shows, plan the camera for the joke object, not the house.

## Fix round 2
check 56.66: PROPS OK, FACES OK after the last edit.
1. Snow wrapper (part3.js): dots nearer than min(8, look distance + 0.5) are zeroed; remaining dots are scaled so none exceeds 16 px on screen (focal from fov and H).
2. Giant SORRY: camera now static (no drift), tag scale 0.56, shifted 0.3 m toward centre (gLabel got a dz arg). Board spans about 96-648 px the whole shot; Kai's face stays about 48% down.
Extra: dog ball now travels a straight eased path from its landing spot to the mouth over 28.40-28.65.
Lesson: screen-right when looking along +x is +z; check the sign of a shift with a still before trusting it.
