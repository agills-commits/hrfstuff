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

## Fix round 1
All 10 must-fixes addressed (check 55.93 re-run after the last edit; see status below).
1. Hook/ending door: camera HOOKP [9,2.7,43.6] -> HOOKL [-7.6,2.7,38.6] fov 68; Eli wedged in the doorway (x -7.25, scale 2.1, z-squash 1.75, arms out to the jambs); Peanut moved back to (-4.6,0,36.6) so both eyes and ears are in frame. Door frame thickened; clearLot(3) so the camera is not inside a house. Loop frame still matches frame 0.
2. Paw shots 49.44-53.05: Peanut cheated to s 11 at (6,0,-5.5), arms z-stretched 2x so arm 1 reaches Eli's head; camera (6,2,19) fov 60, Eli face ~50%, Peanut eyes ~15-20%.
3. Audio: rumble shortened to end by 0.7; sfx ducked -12 dB at 0.85-1.35 and 38.6-39.0 (50 ms ramps); audio.py re-run.
4. Scoop: truck placed in front of the snout (z 63.6, y 2.3) with both paws on it; SPLASH! moved to the upper-left sky at 38.35.
5. Seed: truck scale 0.5, sideways at mouth height held by both paws; camera lowered so eyes sit ~35%.
6/7-10. Cheer: truck hidden, paws up; camera pulled back to z 34, y 1.5, crowd spread 0.6 (kids' faces ~48%). "Everyone": camera z 36, fans wider. Run cutaway: camera moved to z 33.5 with a temporary floor/wall extension (`ext` set) so no grass shows; look point follows Peanut. Pony: Peanut x1.4, fov 60. "I tried"/"boring": camera moved 0.8 m back/aside. BOING! anchored lower-left, off his face.
Not done: SQUEAK!/WEE-OO!/THUD! placement tweaks, firefighter edge crop at 34.3, goldfish colour.

New lessons: in a camera looking -z, screen-right is +x (arms[0] is local -x, so on a yaw-0 hamster seen from the front it is on screen-LEFT). A cutaway that removes a wall needs a floor extension or the camera sees grass past the room. Peanut's face centre is ~0.55 of his height; chin ~0.32.

## Fix round 2
1. Door: bright white trim (posts + lintel, protruding) with dark opening; Eli narrowed (scale.x 1.5) so both posts show beside him; camera HOOKP [4.7,2.2,42] -> HOOKL [-7.6,1.5,40] fov 55 puts the door at ~38-59% down; Peanut s 3.4 at (-5.6,0,37.6), hugging paws moved off the doorway (z 39.5-39.7); clouds hidden in doorHook (restored in frameReset). Frame 0 and 55.93 match.
2. "pets": the cause was the music hit at ~1.0 s. audio.py now ducks T.music -24 dB over 0.75-1.20 (40 ms ramps), plus the earlier sfx ducks. Re-run.
3. "Everyone loved him": crowd spacing widened (x = side*(1.6 + pair*1.9)) so paws no longer clip heads; checked at 42.5.
4. Pat: new reachTip() stretches arm z until the pad tip lands at Eli's head top (+0.05, bobbing 0.15); PAT PAT anchored beside his head. Checked at 50.2, 51.0, 52.5.
Not done: turning Peanut toward the camera in the scoop.
New lessons: use a measured helper (getWorldPosition / localToWorld) to land a paw; the music, not sfx, can mask a word - duck T.music; thin dark door frames vanish against beige walls, use white trim.
