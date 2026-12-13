# ep06-sneeze-gravity-sonnet: build notes (Sonnet remake)

END = 66.8 (last word ends 65.94, plus 0.86 s loop tail). Render: `engine/make.sh ep06-sneeze-gravity-sonnet 66.8`
Check: `EP=ep06-sneeze-gravity-sonnet node engine/render.js check 66.8` prints PROPS OK and FACES OK (no CLIP lines). audio.py run: sfx.wav and music.wav at 66.8 s.
Props/sets (kitchen, studio, signs, cast, gravity function townH) are adapted from the original; every shot is re-staged with new cameras, acting and fx.

## Shots
| time | shows | fx (t0 = sfx time in audio.py) |
|---|---|---|
| 0-1.5 | HOOK: low three-quarter view of the cereal guy standing on the kitchen ceiling, milk pouring up, cereal bits floating | pop WHOA 0.45 |
| 1.5-3.44 | street-level medium shot facing the sneezer; she sneezes, she and two passers-by rise, camera tilts up | sound ACHOO 2.0, speedLines 2.35, pop FLIP 2.7 |
| 3.44-4.6 | "See this guy?": push-in from the right on the ceiling guy | none |
| 4.6-5.86 | flashback: pours at the table, sneezes, flips up to the ceiling, bowl and cereal follow | sound ACHOO 4.95, speedLines, dust on the ceiling 5.65 |
| 5.86-8.51 | low angle tilting up the milk stream; the splat spreads over the ceiling | splat 6.8 + pop SPLAT |
| 8.51-10.5 | dolly along the family hanging from ceiling handles (faces visible) | sparkles on handles 9.18 |
| 10.5-12.45 | dog buckled in his seat, eye level | sound CLICK 11.56 |
| 12.45-13.95 | officer with the shaker under NO PEPPER | sound TWEET 13.35 |
| 13.95-15.72 | CAT TOWN sign and cats | sound MEOW 14.4, 15.0 |
| 15.72-18.3 | weather studio, POLLEN COUNT: 0, yellow pollen drifting | weather snow (yellow), sparkles 17.3 |
| 18.3-21.5 | NO FLOWERS sign, slow push-in | rings + pop NO 20.12 |
| 21.5-24.4 | Omar medium shot: wave, then a cat and a pepper shaker orbit him | pop EEK 22.95, stars |
| 24.4-26.6 | Omar close-up, smug knock on the dome | pop KNOCK 25.29, 25.92 |
| 26.6-29.0 | Omar walks, sidewalk empties | speedLines + pop WHOOSH 26.9 |
| 29.0-31.4 | mayor walks to the NO FLOWERS sign, turns to camera and waves | sparkles 30.5 |
| 31.4-34.7 | parade, low start then crane up over the flower-covered street | weather petals, pop WOW 33.45 |
| 34.7-35.7 | wind: petals stream across, crowd sways | weather petals (wind), pop WHOOSH 35.0 |
| 35.7-37.95 | three close-ups of twitching noses | pop SNIFF 35.82, 36.57, 37.32 |
| 37.95-38.3 | trumpeter sneezes | sound ACHOO 38.14, shake |
| 38.3-41.5 | parade falls into the sky, second sneeze, falls back and crashes | speedLines 38.45, sound ACHOO 39.72, crash + pop BOOM + flash 40.7 |
| 41.5-44.3 | yo-yo: low camera near the street, town bounces | pops UP/DOWN on 41.62, 41.84, 42.08, 42.3; land dust 42.04, 42.5, 42.96, 43.42 |
| 44.3-46.55 | "odd number": camera rolls 180, town upside down | pop ODD 45.7, speedLines 45.4 |
| 46.55-48.6 | town falls toward the clouds, upside down, petals falling | weather petals |
| 48.6-51.05 | Omar hugs the lamppost upside down | pop EEEK 49.0 |
| 51.05-53.7 | dome pops off and floats up | pop POP + rings + sparkles 52.6 |
| 53.7-55.0 | a flower drifts to his nose | pop SNIFF + pink sparkles 54.3 |
| 55.0-56.35 | biggest sneeze: wind-up, snap, flash, rings, kick-back | sound ACHOO 55.42 (big ripples), screenFlash, shake, speedLines, rings |
| 56.35-58.1 | everything slams down, camera whips down | crash 56.96 + 2 dust, pop BOOM, flash |
| 58.1-59.95 | camera down a line of flower piles: happy sitters, one guy lands flat | dust 58.25/58.45/58.65, pop FLUMP, land + pop OOF + stars 59.17 |
| 59.95-63.05 | medal pops on, tissue tower grows, pull-back | sparkles 60.55, pop TA-DA, weather confetti |
| 63.05-65.25 | mayor pins the flower, Omar goes nervous | sparkles + pop PIN 64.1 |
| 65.25-65.8 | Achoo: mayor and crowd rise | sound ACHOO 65.30, shake, speedLines |
| 65.8-66.8 | loop: rise, white flash, lands on the hook frame (hook(t-END), HANDHELD 0 at both ends) | none |

## Better than the original
- Cameras: yo-yo is now a low, close street view with a pop per spoken word; mayor turns and waves face-on; family handles shot is a dolly with visible faces; soft-landing shot looks down the line of piles so the sitters face camera and the miss is visible; milk shot tilts up with the splat on the ceiling.
- Every sound word ([Achoo.] x5 plus the street/kitchen sneezes) is shown with fx.sound and has a matching sfx (ach() in audio.py puts the "choo" burst on the fx t0). Old puff() clouds are removed; the hand-made wind petals are replaced by fx.weather.
- fx used generously: sound, pop, impact (crash, dust, land, splat), speedLines, shake, screenFlash, rings, sparkles, stars, weather (petals, confetti, yellow pollen).

## Weak spots
- Hook: the ceiling itself is only a cream gradient at the top; upside-down reads from the hanging milk stream, cereal bits and the table below. Could use a ceiling lamp.
- 44.0 s yo-yo: the town sits low in frame near the caption band at the bounce bottom (no named face is flagged).
- Sitters in flower piles hover slightly above the mound tops.
- Omar's orbit gag (cat + pepper) is brief; the cat is small.
- Pop words overlap occasionally in the yo-yo (kept apart with side and short life).

## New lessons
- Use ach(t0) style helpers in audio.py: the sneeze "choo" burst should land on the fx.sound t0, so place the sound at t0 minus its lead-in.
- clearNear() after place() hides the characters you just placed; call it before placing.
- Facing: a camera looking toward -z sees +x on the screen-right (the opposite of looking down +z); fit signs by shifting look x toward the sign.
- A character who walks away from camera shows only his back: let him stop and turn to camera for the line's payoff.
- For a "face under caption" in a rolling or rising shot, lag the look point (factor 0.5 of the rise) instead of following it, and check with the engine check, which samples every 0.25 s.
