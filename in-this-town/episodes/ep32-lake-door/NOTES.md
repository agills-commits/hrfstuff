# ep32 The Lake Door (mystery)

END = 81.1. Music: mystery.pulse(T, 0, END, reveal=79.4). audio.py run (sfx.wav + music.wav written). make.sh / full render NOT run.
check 81.1: PROPS OK, FACES OK. shots.js = cat part1 part2 part3 part4 (parts kept as sources). 40 shots.

## World
Two copies of one town far apart: A at x=1000 (shop signs MIRRORED text, door at the lake bottom, dock) and B at x=1700 (signs right way round, clouds, no dock). Round lake r=22, rope with red floats at z=3, door at (0,-6,-1.5), shops on the north shore (z=30), boardwalk, houses, trees. Characters: Elsie (ponytail, striped swimsuit), Ben (goggles), Grandma, Twin (same build as Elsie), refl (Elsie flipped under the water).

## Shots
0-3.32 hook: lake from above, door, rope, Elsie at the rope (also the loop tail). 3.32-5.4 door close. 5.4-7.56 handle glint. 7.56-9.9 Elsie on dock, rule. 9.9-11.37 rope floats. 11.37-14.41 Elsie intro. 14.41-16.6 swims out. 16.6-17.94 looks down. 17.94-20.3 stone and silver handle. 20.3-22.7 night wide. 22.7-25 overhead glow (ramps 22.3-24.0). 25-27.36 Elsie "strange". 27.36-31.67 three mirrored signs (BAKERY, BOOKS, CAFE). 31.67-33.8 Grandma reads. 33.8-35.72 Grandma "other side". 35.72-40.52 reflection waves late (0.5 s lag, wave starts 38.7). 40.52-43.98 night swim over the rope. 43.98-45.7 glowed (overhead). 45.7-47.21 underwater, dive to warm handle. 47.21-49.1 knocks (48.4, 48.9, 49.4) wide. 49.1-50.6 Elsie shock. 50.6-52.2 Ben grabs hand. 52.2-53.74 handle. 53.74-55.55 door opens up (carries them), white-out. 55.55-58.14 fall in town B sky, camera upside down (ROLL PI, rights itself 57.3-58.1). 58.14-60.1 splash 58.38. 60.1-61.51 town like ours. 61.51-66.22 B signs BAKERY, CAFE, TOYS right way round. 66.22-72.5 twin on shore (wide, face, swimsuit). 72.5-74.1 she waves. 74.1-75.83 Elsie waves late (74.25). 75.83-77.9 Elsie understands. 77.9-80.3 REVEAL (2.4 s hold, slow push): both Elsies mirror-symmetric across the water line z=22, hit at 79.4. 80.3-END tail: rise, white flash, lands on hook (first and last frame differ by mean 0.16/255).

## Unsure / weak spots
- Reveal is a medium-wide (figures about 25% of frame height); the symmetric pair, water line and sand path carry it. No giant-scale element.
- Underwater dive shots (45.7-47.2, 52.2-55.5) are cartoonish: Elsie is upside-down head-first with her hand on the handle; face is upside-down.
- Water is one translucent plane; the door reads best from above. Reflection is faint (boosted with a point light).
- B has no dock (the dock stood where the two Elsies meet); everything else is identical.
- Pop-up KNOCK! words are not in the script; kept small.

## New lessons
- Two identical towns far apart (offset x) with one builder function and a flag (mirror text) is cheap and keeps "same houses" exact.
- Mirror text: draw the real word on a canvas with translate(w,0) scale(-1,1); it stays legible.
- Water as one translucent plane with renderOrder 10 (after face decals) tints everything under it; chars at y = -1.15 read as chest-deep swimmers.
- A reflection is a second char with scale.y = -KID placed at y = 2*waterY - feetY, posed with t - lag; give it the same name length (hair tufts are seeded by name) then clear name.
- grip(char, 'R', worldPoint) shifts a posed char so a hand lands exactly on a point: handy for hands on a moving door handle and for two characters holding hands.
- Upside-down camera: set the look point ABOVE the subjects in world (they then sit above centre on screen); blend the offset with the roll.
- Keep named faces out of the band at 55-65% in tall shots: aim the camera at head height, not at the horizon.
