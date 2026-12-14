# ep22 Moon Friday

END = 59.46. Status: built; `render.js check 59.46` printed PROPS OK and FACES OK. make.sh / full render NOT run.

## Shots (times from line_timings.txt)
- 0-1.5 hook: moon bounces after Ava, dog, kids (hookScene).
- 1.5-3.8 moon drops into plaza (BOING 2.45). 3.8-5.4 fetch with dogs. 5.4-6.3 bowling strike. 6.3-7.2 Grandpa cheers. 7.2-9.2 checkers (CLACK 8.0).
- 9.2-14.3 Ava intro, tag (TAG! 10.95), "nobody caught me" (OOF 13.7). 14.3-16.2 moon picks Ava.
- 16.2-23.4 hill roll, bouncing, BAKERY sign, SCHOOL sign, bridge. 23.4-27.7 fast / faster / crowd confetti.
- 27.7-30.8 Grandpa scoreboard, zig-zag. 30.8-35.8 park, CRACK 32.0, silence, moon stuck in oak.
- 35.8-38.6 moon dims, town goes dark (CLICK 37.1), flashlights on, beams on moon.
- 38.6-45 pulling, rope, pushing, mayor sings (LA LA 41.55), slump, idea. 45-48.2 climb, TAP 46.35, "You're it".
- 48.2-50.8 burst free (POP 48.3), chase home. 50.8-52 BONK at door 51.14.
- 52-58.7 Saturday morning: glowing shadow, pale-sky moon winks, "Now I'm it".
- 58.7-END loop tail: flash into hook scene.

## Unresolved / soft spots
- Dark flashlight shots (38-43) are readable but moody; people small and dim.
- Ground shadow reads partly as patches (acceptable).
- Moon can look hot when close under bloom.
- Sign spelling checked only by stills (BAKERY, SCHOOL fully in frame).

## New lessons
- Check street house footprints (x=+-11, front at +-7.75) before placing set pieces, camera or crowd; clearLot()/hide houses that land in a set.
- Scale the moon halo by camera distance and keep emissive about 0.6 max under bloom.
- Flashlight beams near the camera whiteout the frame: hide a beam when the camera is inside it; use dim off-screen spotLights for close-ups.
- A flat ground-lying glow shadow needs a dark surface (asphalt) and a high camera to read.
- In dark scenes raise hemi/camKey so faces stay readable.
- Frame width at fov 46 is about 0.48*d, so ring/crowd shots need 12 m+.
- Rotate sphere textures so poles face away from the camera.
- audiolib env() fails if a sound is shorter than attack+release.
- Hidden holder characters within 1.3 m of camera still leave their props visible; use a spotLight instead.

## Fix round 1 (review FIX 5/10)
Changed (shots.js): moon3 now scales emissive (cap 0.6), halo and moonLight by camera distance; close shots pass light 10-16. Dogs shot tracked from ahead (two dogs flank moon); checkers camera (7.9,3.2,-0.8) look y 0.75, mayor turned 0.6 rad, CLACK at board edge; tag shot static (0.3,1.5,31.5) fov 40 with kids 3/4 and TAG at (0,2,24); Ava runs facing 0 in shots 10/14/15/18 and the camera is closer; Ava kept in frame at BAKERY/SCHOOL (slowed to 4.2 m/s, look y 1.3); shot 17 moon routed z 115 to 124 at x -1.5; flashlight shots 24/25 use a side camera, Grandpa and Ava 3/4 (head turned toward lens), faceLight lit from 38.18, beams point away; pushed shot low at (-2.6,1.0,119); shot 28 camera moved off the house (x -5), kids pulled in; idea sparkles 0.6 above her head; tap/you're-it shots use a side camera (-3.2,8.2,117.2) with beams hidden and arms splayed; burst rises up and in front of the canopy (never within 9 m of lens), camera tilts up, shot 33 ends 49.45, HA HA at 49.18; BONK camera re-aimed, glow cut; night window panes (WINP) hidden in morningEnv; glowing shadow colour < 0.95 with +-8% pulse, flipped up-frame, dark pool under it, cameras raised to y 6 so it reads on the sidewalk at 30-45%; afterShot hides crowd and flashlight props within 1.6 m.
Audio: chime/bells 15.55 to 16.05, POP 48.12, laugh 49.2, many sfx on words lowered; audio.py re-run.
Check: PROPS OK, FACES OK. Not rendered in full.
Unresolved: shadow reads as a gold silhouette but is foreshortened; moon hidden by canopy if it rises behind the tree.

## New lessons (round 1)
- Never use a camera inside a house footprint (x beyond +-7.75 on the street): blurred wall slabs appear at the lens.
- Foliage blobs hide a moon that rises "behind the tree"; send it up in front of the canopy.
- Light-coloured ground kills a gold glow: add a dark pool under it and raise the camera.
- Head turn sign: when the body is turned away from the camera, turn headG.y toward it (check on a still).
- moon3 reads camera.position: set the camera before calling it.

## Fix round 2
- Ava's meshes stop casting shadows while groundShadow runs (shots 36-39); frameReset restores castShadow, so the loop and hook are unchanged. At 57.0 only the gold shadow remains.
- Shot 30 now ends 45.85 and shot 31 starts there, so "tapped" lands on the side angle. The climb is retimed (lt/0.81) and the three flashlights aim at the ladder below Ava (y-0.8), not the moon.
- Extras: bakery camera fov 52 (sign border has margin); POP/HA HA pops anchored beside the moon (x+3.4/3.8); sky-moon shot looks lower (y 12.6) so the moon sits near 40%.
- check 59.46: PROPS OK, FACES OK.
- Lesson: when a character has a stylised replacement shadow, turn its real castShadow off in those shots and restore it in frameReset.
