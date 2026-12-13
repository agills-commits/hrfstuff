# Lessons (read before building any episode)

Every review finding that could happen again becomes a rule here. Builders read this first; the loop adds to it after each episode.

## Text and captions
- Captions sit at 64% down the frame (band about 58% to 72%). Keep faces and key action out of that band: aim cameras so heads sit around 35% to 50% down.
- Every sign in the world must be fully in frame and readable whenever it is on screen: not clipped by the edge, not covered by props, clouds, snow or characters. sign() auto-fits text to the board; check it in stills anyway.
- Caption words come from script.txt (words.json); never retype them.

## Props and sets
- Held props go in a hand: `c.hold(prop, 'R' | 'L')`. If a prop must be placed by math, put its origin at the hand. `node engine/render.js check <dur>` fails the build on any floating prop.
- Rooms inside the town scene: register them with `makeInterior(x, z, w, d)` so the town grass is hidden while the camera is inside, and keep floors at y >= 0.02.
- The moon and sun disk are not placed by core: position them relative to the camera in afterShot (see ep02 afterShot), or they sit at the town centre as giant balls.
- Lamp-post road tiles and crowd walkers block close shots: swap tiles near the action and call clearNear(x, z, r).

## Camera
- 9:16 is narrow: at fov 50 the horizontal view is only about 29 degrees. Two subjects fit only if they are within about 12 degrees of each other from the camera: pull the camera back rather than widening fov.
- Looking down +z, +x is screen-LEFT. Check which side things land on.
- Never put the camera inside a character, counter, booth, post or roof; check the sightline from camera to subject for anything in between (counters, awnings, other characters' heads).
- PUNCH zooms (now easing back out) still crop the edges for about a second: keep signs and faces away from the frame edges at punch times.
- Night and dusk shots need fill light (a point light near the action) and slightly emissive snow or ground, or subjects go muddy.

## Story on screen
- At every line, whoever or whatever the narration names must be on screen and readable at that moment (Ruby when "Ruby", the cocoa when "cocoa", the plow when "plows honk").
- A joke line needs its visual payoff on that line, not after it ("the whole sky" = snow over the whole square, visibly).
- Hook: the first 1.5 s shows the rule's payoff instantly, readable from frame 0.
- Loop: the last ~1 s rises, flashes white briefly (0.25 s up, 0.25 s down) and lands exactly on the hook camera and pose, using the same hook function with t - END.

## Motion
- No linear snaps: use easeInOutBack (wind-up + overshoot) for big actions, easeOutBack for pops and landings, settle() for wobble after impacts, squash() on landings, act(c, poseA, poseB, k) to blend poses.
- Characters that stand still for more than ~1.5 s need some motion (head tilt, arm shift, expression change).

## Music
- Every episode uses the channel theme: `t.theme(t0, t1)` from audiolib as the main bed. `tense()` only for scary or suspense beats. Never copy other creators' audio.
