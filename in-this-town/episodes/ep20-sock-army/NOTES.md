# ep20-sock-army: build notes

END = 58.26 (last word ends 57.46 + 0.8 s loop tail). Status: built, `EP=ep20-sock-army node engine/render.js check 58.26` prints PROPS OK and FACES OK. sfx.wav and music.wav written by audio.py (reads the SFX block in shots.js). No full render, make.sh or commit done. No on-screen text/signs in this episode.

Sets: house interior at x 400 (stairs + landing + Jake's doorway, kitchen with top-loader washer and fridge, front door, living corner) and bedroom at x 460 (two beds with a gap underneath, empty hamper). Both registered with makeInterior, setTOD('interior'). Socks are blocky models with eyes and tiny legs (40-pool); pile of 40 under Jake's bed, 20 marchers (two rows on the stairs, single file queue to the washer).

## Shots
| time | shows | fx (t0 = sfx time) |
|---|---|---|
| 0-1.5 | HOOK: stinky sock marching at the lens | smell |
| 1.5-2.9 | column of socks marching toward the washer | smell |
| 2.9-4.31 | socks reach the tiny washer | smell |
| 4.31-5.9 | one plain sock slowly grows legs ("a week") | smell |
| 5.9-7.45 | Dad's gym socks spring legs, clock hands spin ("an hour") | smell, pop 6.15 |
| 7.45-10.36 | grandpa sock hobbles with cane, glasses, moustache | smell |
| 10.36-12.34 | Sam waves, Jake slouches on his bed | none |
| 12.34-13.69 | Jake close-up, stink | smell |
| 13.69-15.58 | empty hamper with cobweb, pan up to Jake | none |
| 15.58-17.92 | forty-sock pile under Jake's bed, Sam counting | smell, pile pops at 16.9 |
| 17.92-19.3 | Sam sits up in the dark | none |
| 19.3-20.34 | dark landing, first sock appears | sound SQUISH! 20.12 (audio squish) |
| 20.34-22.1 | looking up the stairs, two rows marching down | small smells |
| 22.1-23.93 | side tracking over the banister | smells |
| 23.93-25.3 | socks knock the lamp over | sound CRASH! + debris 24.55 |
| 25.3-26.64 | socks eat the treats from the cat bowl | sparkles |
| 26.64-28.45 | cat on top of the fridge | sound MEOW! 27.0 |
| 28.45-30.2 / 30.2-31.23 | socks line up at the washer, then the parade | confetti weather |
| 31.23-32.62 | the tiny washer | none |
| 32.62-34.65 | pan along the line to the front door | none |
| 34.65-36.5 / 36.5-37.92 | socks hop into the lid one by one, then ten at a time | hops (audio pops) |
| 37.92-39.72 | washer shakes and rumbles | sound RUMBLE! 38.45, shake |
| 39.72-41.24 | bubbles pour from the lid | puffs, sparkles |
| 41.24-43.1 | BOOM, foam fills the kitchen | sound BOOM! 41.24, shake, puffs |
| 43.1-45.26 | Mom freezes on the stairs | sparkles |
| 45.26-47.3 / 47.3-48.97 | Jake down the stairs, close-up of his one sock | sparkles |
| 48.97-50.3 / 50.3-51.26 | Jake carries the basket, pegs a clean sock on the line | sparkles |
| 51.26-52.4 | Sam to camera ("And me?") | none |
| 52.4-54.65 | tiny sock under Sam's bed | smell |
| 54.65-56.0 / 56.0-57.5 | Sam holds it; legs sprout and wiggle | smell |
| 57.5-58.26 | white-out, lands on the hook | flash |

Smell (fx.smell) is used for real stink only; squish/crash/boom/rumble/meow are fx.sound (ripples + pop-up word).

## Unresolved
- Washer reads as a plain grey box from some angles (no front detail); fine for a gag but could get a drum window.
- Foam shot at 41-43 hides the kitchen under foam by design.

## New lessons
- Hold props that are not meant to touch an object by the hand origin: raise a held sock/basket so its legs do not poke through the fist.
- fx.smell size 1 is a big cloud next to small objects (a sock); use about 0.35-0.45 for items under 1 m.
- Check a camera is inside the room's walls (bedroom front wall at z 5.15 hid a whole shot behind a flat grey wall).
- Models face +z at rotation.y = 0: a camera looking down -z sees faces at ry 0 and backs at ry PI; check before placing.
- A character sitting on a floor or bed needs hips.position.y lowered after sit() (0.2 on the floor, 0.45 on a bed edge with g.y = surface - 0.2).
- Stair walking: ease the y between steps with a short ramp (about 20% of the tread) so feet stay on the treads.

## Fix round 1 (Opus review)
- Loop tail look now ends exactly on the hook look [0.5,0.15,1.2]; r eases to 1 by lt 0.62.
- Clock now stands on a pole at (1.15, 2.1, 1.6) behind the gym socks, camera pulled back to z 6.9; 6.2 removed from PUNCH.
- Washer scaled to 75% for the whole episode (LID_L updated); "tiny" shot reframed low and wide with the queue beside it.
- Hamper shot holds high over the hamper until 14.96, then a 0.4 s pan to Jake's face; Jake shots 7 and 8 reframed.
- Saturday shot: clothesline moved behind Jake, sparkles on the sock in his hand.
- Ending: sock raised to y 0.29 over the fist (0.55 would fail the 0.3 prop check), camera pulled back; legs kick in clear air.
- Audio: MEOW at 27.35; BOOM ducked about 8 dB after 41.30. "Last night" got a blue fill; Jake-foot look shifted 0.15 toward the sock.

## Fix round 2
- Ending sock: new holdSockW/samSock helpers place the sock in world terms (face to the lens, lying across Sam's raised fist, legs out past the thumb into clear air, scale 0.72, legs kick from 56.9); smell removed from the ending; camera pulled back to about [5.6,1.5,4.2] so face, fist and sock are all above the caption band.
- Hamper rebuilt hollow (four walls, floor, darker inside, cobweb strands across one corner); the pan to Jake starts at 14.8.
- Shot 7 has FOCUS on Sam until 11.0; the clean sock hangs from Jake's fist at 50.3 to 51.26.
- New lesson: for a prop that must sit at a specific world orientation in a posed hand, set its position/quaternion from the hand's world matrix (hand.worldToLocal, inverse hand quaternion) instead of guessing local rotations.
