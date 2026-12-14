# ep26 Monday Reflection - build notes
END = 56.85 (voice fixed; not re-run). check 56.85: PROPS OK, FACES OK. make.sh / full render NOT run.

## Shots (times per line_timings)
- 0-2.0 hook: Ruby waves by the home mirror, glassy twin waves back (hook cam, loop target)
- 2.0-3.6 street to SCHOOL facade; 3.6-4.7 classroom wide
- 4.7-5.9 Zed naps (ZZZ); 5.9-6.5 MATH board; 6.5-7.83 Pip doodles, doodled desk
- 7.83-10.44 MiaR writes chalk (SCRITCH!), board MATH / mirrored HTAM
- 10.44-12.99 Ruby intro at mirror, rubyR "perfect" (sparkles)
- 12.99-16.04 hand up, A+ test (STAMP!); 16.04-17.97 teacher + rubyR confetti
- 17.97-20.73 TUESDAY board, stare, Ruby close; 20.73-22.56 F paper (GULP!); 22.56-24.5 swap (SWAP!)
- 24.5-28.0 Ruby into school, reflection on bed, hand up; 28.0-30.81 slates 15 and 6 with red X (BZZT)
- 30.81-34.28 class stares (GASP), whisper, Ruby shock
- 34.28-38.48 alarm bell (RING!), panic wide, Ruby by EXIT door
- 38.48-41.9 Tuesday drill line (kids file out, fingers on lips), FIRE DRILL board, leaving
- 41.9-44.01 outside school, counting pops 1-6; 44.01-46.74 medal on neck, BRAVE close-up
- 46.74-51.98 home: reflection waits, looks at medal, turns green (puffs 51.16)
- 51.98-56.15 street, school door, TUESDAYS sign (flash 55.9); 56.15-56.85 loop tail onto hook cam
- audio.py run: sfx.wav + music.wav written (theme, tense 34.28-38.48).

## Unresolved
- Frame 0 vs 56.84 compared by still only (match visually); not diffed pixelwise.
- Panic wide (35.5-36.87) kids are small; kids within 4.2 m of the corner camera are hidden.
- Ruby near right edge in home shots 48-50 (face ~45% down, ok); Zed nap face reads mostly as hair.
- Sfx loudness vs narration not listened to; alarm bell placed low gain.

## New lessons
- onC with big d at az near PI puts the camera inside the chalkboard wall: check camera z against room walls.
- Off-town room paths (walkPath lanes) need the room offset added or kids land in the town.
- Lane/walk shots: put camera 6-8 m away with fov 40-46; close cameras give blurred kids inside 1.3 m.
- Hide kids within a radius of a corner camera when a crowd runs a circle.
- A held-up pop sign must sit clear above the head (rise 0.7, camera dy 0.7), not behind it.
- Fit 2x4 desk grid, not 3x3, for 9:16 classroom wides.

## Fix round 1 (Opus review 6.5/10)
check 56.85: PROPS OK, FACES OK after the last edit; stills viewed at each fixed time; audio.py re-run.
1. EXIT sign plane moved to x 8.43 (no z-fight); sign hidden in corner-camera wides (3.6-4.71, 30.83-32.1) and look start x 7.0 in 41.03 shot.
2. Whisper: whisperer 0.35 m further from Pip, lean 0.25 with legs counter-rotated, far-side hand cupped, hidden foreground seats, camera swung to the front (both faces ~40% down).
3. SCRITCH! anchored beside Mia below the board (size 0.5).
4. Counting pops anchored at pt(-5.4,1.75,lineZ(i)), size 0.55, life 0.35; look y 1.0 so SCHOOL is clear.
5. Panic wide replaced by a camera near the running kids (2-3 kids, confetti density 0.2, kids within 1.6 m of the camera hidden). Still only 2-3 kids fill the frame; Zed hidden for the first frame (face under caption).
6. Ruby x 0.35 (and walk end 0.55), FOCUS on her chest so BRAVE is sharp.
7. TUESDAYS sign positioned from rubyR hand world positions, scaled to the hand gap + 0.1, arms +-2.8.
Nice-to-haves done: alarm light ramps 0.15 s, RING! off the bell, both medal straps blue, buzzers 0.3 gain at 28.62/30.35 (BZZT pops moved too), stamp click/thud 0.5/0.3, thump 0.3. Not done: 3/4 camera on the medal hand-over.
New lessons: hide-by-radius around the real camera; decide a whisperer's facing from the camera side (seen from behind, only hair shows); compute held-up signs from hand matrices.

## Fix round 2
check 56.85: PROPS OK, FACES OK. Sign fixed scale 0.6, visible from k>0.85 (55.15) with TA-DA! pop + chime, bottom clamped above head; EXIT hidden 18.97-19.5; medal shot Ruby x 0.62, camera x 0.5 z 1.2, FOCUS between medal and reflection, DOF 0.4; SCRITCH! at pt(-0.5,0.55,-5.3); street SCHOOL sign hidden 52.9-53.5.
