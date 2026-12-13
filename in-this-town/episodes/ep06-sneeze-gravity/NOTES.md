# ep06-sneeze-gravity: build notes

END = 66.8 (the last line, "Achoo.", ends at 65.94, plus 0.86 s of loop tail).

Status: built and self-checked (3 rounds of stills, plus a final contact sheet sampled every 1.5 s). `render.js check 66.8` prints PROPS OK. audio.py writes sfx.wav and music.wav, with the channel theme as the music bed and tense() under the gravity chaos. The full render has not been run.

## Shots
| time | shows |
|---|---|
| 0-1.5 | HOOK: a cereal guy stands upside down on his kitchen ceiling, holding the cereal box and the milk, pouring milk "up" into a bowl on the ceiling. Cereal is scattered across the ceiling. |
| 1.5-3.44 | Main street: a lady winds up and sneezes. On "gravity flips" she and two passers-by fall up out of frame while the camera stays level. |
| 3.44-4.6 | "See this guy?": push-in on the cereal guy on the ceiling. |
| 4.6-5.86 | Flashback: he pours cereal at the table, sneezes, falls UP with a mid-air flip (easeIn), and lands on the ceiling with a squash. The bowl and cereal fall up after him. |
| 5.86-8.51 | "So is his milk": the milk stream pours up into the ceiling bowl, splashes, and a puddle spreads across the ceiling. |
| 8.51-10.5 | Living room: grandma, dad and a girl (on a stool) hold ceiling handles like subway riders. There are rows of handles across the ceiling. |
| 10.5-12.45 | A dog strapped into his own seat with a red seatbelt and buckle. |
| 12.45-13.95 | An officer holds a confiscated pepper shaker beside a NO PEPPER sign (with a no-pepper badge). |
| 13.95-15.72 | A CAT TOWN / NEXT TOWN OVER sign at the town line, with five cats sitting under it. |
| 15.72-18.3 | Weather studio: the presenter points at a WEATHER / POLLEN COUNT: 0 board. |
| 18.3-21.5 | A NO FLOWERS sign (with a crossed-out flower badge) at the town line, slow push-in. |
| 21.5-24.4 | Omar in his bubble suit (glass dome, collar, air tank) waves, then a cat and a pepper shaker orbit him while he hugs himself, nervous and sweating. |
| 24.4-26.6 | Close-up: Omar knocks on his dome, smug. |
| 26.6-29.0 | Omar walks down the sidewalk and people scramble out of his way (easeInOutBack). |
| 29.0-31.4 | The new mayor (top hat, sash, mustache) walks into town right past the NO FLOWERS sign, waving. |
| 31.4-34.7 | The parade: band, a flower float carrying the mayor, the BIG PARADE banner, flower piles along the street. On "a million flowers" the camera cranes up to reveal flowers everywhere. |
| 34.7-35.7 | The wind picks up: petals stream across the street and the crowd sways. |
| 35.7-37.95 | Three quick close-ups of twitching faces: a spectator, a second spectator, the mayor. |
| 37.95-38.3 | The trumpeter sneezes: ACHOO. |
| 38.3-41.5 | The parade falls into the sky (the camera tilts up after it). At the second Achoo it all falls back down and lands with squash and camera shake. |
| 41.5-44.3 | Yo-yo: the whole parade, the crowd, the float and the cars bounce up and down. |
| 44.3-46.55 | The sneezing stops at the top of a bounce. On "odd number" the camera rolls 180 degrees (easeInOutBack), so the town hangs upside down. |
| 46.55-48.6 | Still upside down: the whole town falls "down" toward the clouds. |
| 48.6-51.05 | Omar hugs the plaza lamppost upside down, his feet pointing at the sky, while the town drifts past. |
| 51.05-53.7 | He takes off his dome. It falls up into the sky. |
| 53.7-55.0 | A flower drifts up past his face and he sniffs it. |
| 55.0-56.35 | The biggest sneeze in history: wind-up, snap, puff, shock rings, flash, camera kick-back. |
| 56.35-58.1 | Everything slams back down (the camera whips down with it), with dust puffs and shake. |
| 58.1-59.95 | People sit happily in the flower piles. One guy misses and lands flat on the pavement (the "mostly"). |
| 59.95-63.05 | Ceremony stage on the plaza: the medal pops onto Omar, then a tower of tissue boxes stacks up box by box. |
| 63.05-65.25 | The mayor pins a flower on Omar's medal. Omar's face goes nervous, then into the sneeze wind-up. |
| 65.25-65.8 | "Achoo": Omar sneezes, and the mayor, the crowd and the tissue boxes start falling up. |
| 65.8-66.8 | Loop: everything rises and the camera tilts up. A white flash (0.25 s up, 0.25 s down) lands on the exact hook camera and pose (hook(t - END), HANDHELD ramped to 0 at both ends). |

## Unresolved / for the reviewer
- The sneezing lady's two passers-by (shot 2) leave frame quickly; the lady is the readable subject.
- In the falling-into-the-sky and slam wide shots the people are small, and the flowers read like confetti from far away.
- 64.5 s: the top of the mayor's hat is cut off at the top-left during the pin (his face is in frame).
- 66.0 s: the first half of the loop tail mostly shows the clock tower as the camera tilts up. The rising crowd is out of frame, but the flash covers it.
- The town's red garden flowers (core's flower_red in every front garden) are hidden in this episode, because flowers are banned in this town.

## New lessons
- Upside-down characters put their face near the bottom of their body: aim the camera BELOW the face (look y about 0.4-0.5 m under it) so the face sits at 40-50% and stays out of the caption band.
- Flip a character between floor and ceiling by rotating about the body centre, not the feet (bodyAt helper: set the centre position, then rotation.z = PI), or the body swings through the floor.
- The camera roll for an upside-down world goes in afterShot (camera.rotateZ), because the footer's handheld drift calls lookAt and would wipe out a roll set inside the shot.
- Use ((i % N) + N) % N when indexing seed arrays with values that can go negative (for example a seed made from a negative x). A plain % returns undefined and crashes the frame.
- Never place a close-up camera on a "who + forward * d" formula without checking for other characters in front of the subject (band rows, crowds). Pick front-row subjects for close-ups.
- Punch zooms crop signs: put no PUNCH beats in shots whose main subject is a sign or board.
- For the loop, ramp HANDHELD to 0 at t = 0 and at t = END. The drift depends on absolute t, so otherwise frame END does not match frame 0.
- A held prop whose origin is the bottom of a stem (a flower) points back up the arm unless you rotate it by about PI around x: the hand's local -y runs out past the fist.
- Kill the scene's default garden decor if it contradicts the episode's rule (here: no flowers in town).

## Review round 1 fixes
- 13.95-15.72 CAT TOWN: static camera centred on the sign and pulled back about 0.9 m, tilted down so the cats' faces sit at about 40%; `FOCUS` set on the sign so depth of field keeps it sharp.
- 59.95-63.05 tissue pull-back: the camera ends further back and the look point is lower, so Omar's face sits at about 45% with the tower top still in frame.
- 53.7-55.0 sniff: Omar turned 0.45 rad toward the camera; both arms moved off his face; the flower (0.7 scale) rises to his nose by about 54.3 and holds there through "flower."; `FOCUS` set on his head.
- 58.1-59.95 the guy who misses: higher camera looking down, so his landing sits at about 45%, above the captions.
- afterShot zeroes any flower or petal instance within 1.2 m of the camera, so nothing flies through the lens.

## New lessons (round 1)
- Look v2 depth of field focuses on the look point: any sign that is not the look point needs `FOCUS = V(...)` on it, or it renders soft.
- Under-face framing numbers from fov maths come out low in practice: check head height in a still and adjust; don't trust the calculation.
- Close-ups of a character with hugging or raised arms: check that a hand is not crossing the face from the camera's side; re-pose the arms for that shot.
- Filter instanced particles by distance to the final camera in afterShot (after handheld and punch), not in the shot, so nothing passes through the lens.
