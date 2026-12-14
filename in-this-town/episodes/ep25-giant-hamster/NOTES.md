# ep25 Giant Hamster

END = 55.93. Status: built; `render.js check 55.93` prints PROPS OK and FACES OK. sfx.wav and music.wav written by audio.py. make.sh / full render NOT run, nothing committed.

## Shots
- 0-1.5 hook: giant Peanut hugs grown Eli at his door (SQUISH 0.55). 1.5-3.05 kid and puppy grow (hearts).
- 3.05-5.4 Miss Lee, goldfish tank beside a sedan (BLUB 4.5). 5.4-7.5 dalmatian vs bus at the fire station (WOOF 6.95).
- 7.5-10.3 Mister Fox, then the bean-size cat and a bean on his palms. 10.3-14.4 Eli, Peanut held, cheek to cheek.
- 14.4-18.6 day one (cat, stool), day two (pony). 18.6-21.2 day three stuck in the door (SQUEAK 18.66). 21.2-27.4 Mom, "I tried", "boring" (Peanut stuck in the door).
- 27.4-30 hug and grow (GROW 29.1). 30-32.9 mayor, tape, tall ladder. 32.9-34.2 sirens (WEE-OO 33.32). 34.2-35.8 truck in the flat river.
- 35.8-36.8 cutaway run, 36.8 CRASH through the wall, 38.3-40.8 scoop and nibble the truck (CRUNCH 40.55).
- 40.8-43.4 cheer and love, 43.4-45 grows (BOING 44.75), 45-46 barn, 46-47.6 field, 47.6-49.4 hill (THUD 47.7).
- 49.4-53 giant paw pats and cuddles Eli (hearts, he grows), 53-55.13 door shot = hook set-up, 55.13-END loop tail (flash, lands exactly on hook; last frame equals frame 0).

## Unresolved
- Hook and last shot: Peanut's face is cropped at the right edge on purpose (huge); Eli is clearly bigger than the door but not literally wedged.
- Pet shots show only the giant paw (pads and toes) above Eli; Peanut's face is out of frame.
- Hill shot: Peanut reads as a giant hamster behind the town, foreground kids partly cover his chin.
- Peanut is 8 to 6 m at the end shots, not hill size (frame width).

## New lessons
- Frame width at fov 50 is only about 0.52 x distance: plan two-character shots by numbers, and a 10 m creature needs 20 m of camera distance.
- A camera looking along a wall (cutaway) shows it edge-on: shoot a wall break from the street at about 45 degrees instead.
- A huge arm or paw aimed at a small character: compute with a reach helper (worldToLocal, YXZ euler) and keep the camera out of the arm's path.
- Pop-up and loop: a pop with t0 near END stays in the last frame; put them before the tail.
- Put fx t0 for hits in narration gaps (CRUNCH, BOING moved after the stressed word).
