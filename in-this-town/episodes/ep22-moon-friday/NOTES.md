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
