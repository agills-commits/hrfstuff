# ep28 Snow Globe Town (END 89.0)
Music: mystery.pulse(T, 0, END, reveal=73.3). Build: ./build.sh (cat part1..part7 > shots.js).
Check: PROPS OK, FACES OK.

## Shots (34)
1 hook 0-2.4 | 2 quake 2.4-5.96 | 3 houses tilt 5.96-7.1 | 4 snow up 7.1-8.9 | 5 bedroom Grandpa 8.9-11.22 | 6 baker+mayor 11.22-14.34 | 7 Nora CU 14.34-17.47 | 8 hill climb 17.47-20.66 | 9 snow stops 20.66-24.29 | 10 hand on glass 24.29-27.0 | 11 cant walk through 27.0-29.41 | 12 Grandpa 29.41-31.96 | 13 three strange things 31.96-35.58 | 14 sun 35.58-38.04 | 15 gold letter 38.04-40.4 | 16 taller than me 40.4-43.07 | 17 dusk 43.07-45.8 | 18 dark sky 45.8-47.87 | 19 flashlight 47.87-50.77 | 20 cold glass 50.77-54.18 | 21 Sam wipes 54.18-57.1 | 22 bedroom POV 57.1-59.28 | 23 tree 59.28-62.22 | 24 lamp=sun 62.22-64.67 | 25 shelf 64.67-69.2 | 26a letter 69.2-70.9 | 26b MAYA plate 70.9-73.28 | 27 hand reaches 73.28-76.05 | 28 lift 76.05-77.4 | 29 pull-out 77.4-78.5 | 30 REVEAL 78.5-80.6 | 31 Maya face 80.6-82.63 | 32 Grandpa winks 82.63-86.37 | 33 just weather 86.37-88.2 | 34 loop tail 88.2-89.

## Unsure
Invisible glass wall only weakly legible in shots 9-11. Characters small in shots 2/8. Snow particles are time-driven so tail snow differs slightly from frame 0.

## New lessons
- standNora(c, x, z, ry, s): z comes before ry.
- Cylinder cap at y=0 z-fights ground; sink base centre.
- Outside giant room: build far away in x offset world, hide except for outside shots.
- Aim arms with quaternion plus palm twist; flashlight/ruler props must counter-rotate arm pitch.
- Lowering camera look-at y moves faces up out of the caption band.
