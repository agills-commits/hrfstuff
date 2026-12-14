# ep05-hiccup-teleport-sonnet: build notes (fresh Sonnet remake of the talent-show episode)

Rule: "In this town, every hiccup teleports you somewhere random."
Story (script.txt, voice, line_timings and words.json are the FINAL files from the Opus build, untouched): Max has five minutes before his first solo at the school talent show, gets hiccups, and each cure sends him somewhere worse (lion's den, a rocket mid-countdown, the principal's shower). A big scare finally "cures" them, but the hiccups return on stage and every pop lands on the beat, so the crowd thinks it is the act. He wins, bows, hiccups, and pops onto the moon: that is frame 0, so the video loops.

END = 63.08 (VO 62.54 s, last word ends 62.04; last hiccup 62.20, pop 62.48, white ramp from 62.78 to END, the hook starts white).
Render: `engine/make.sh ep05-hiccup-teleport-sonnet 63.08`
Audio: `python3 audio.py` (done: sfx.wav and music.wav, 63.08 s). All hiccup, pop and event times live in the `/*SFX-JSON*/` block at the top of shots.js; audio.py reads it.

## What is new compared with the Opus build
- Every effect is fx.js: `fx.sound(h, 'HIC!', char)` for each hiccup, `fx.teleport` out then `in` for each pop (cut LAND = 0.14 s after the pop so the vanish burst plays, the next shot starts with the arrival), `fx.pop` for AAAAH!, WHOOSH!, SLURP!, GRRR!, GLUG!, PFFFT!, BLORP!, PLINK!, TICK!, TA-DA!, YAAAY!, `fx.impact` (dust at ignition and landings, splat for the coffee spit), `fx.weather` (lava, embers, confetti, steam), `fx.shake`, `fx.speedLines`, `fx.sparkles` (sequins, beat sparks on each kick, trophy), `fx.screenFlash` for the loop. Hand-rolled sparks, tele(), postDraw pop word, the old puff gags and the barber/customer cast are gone.
- New staging, cameras and acting in all 46 shots (shot table below). Extra beats: clock inserts (TICK! TOCK!) for "five minutes" and "two minutes", a lion POV close-up for "At lunchtime", a second mission-control tech who gets the coffee spit-take (splat decal on his shirt), a host who searches the hall with an empty spotlight beside him, a countdown-board close-up that runs T-MINUS 2, 1, 0 into ignition, the principal singing into a back brush with her eyes shut, an awkward silent beat after "the hiccups stopped" (she waves the brush).
- The bathroom has no curtain gag at all (no hand near cloth): the curtain stays bunched at the rod end, the camera pans from Max to the singing principal. Nobody stands behind Max on any camera line in the dance: the host is never in a dance shot; each landing is its own cut with its own angle (low, high, piano).
- Trophy: the host holds it (right hand) until `EV.trophy`, then Max holds it (right hand), switched in one frame while both hands are at the same spot. The hook and the bow hold it only in Max's hand.
- Ignition: the rocket lifts 6 m in 0.85 s, the flame cones are 9 m (clipped at the ground so the pad cannot hide them), pad dust is fx.impact, embers are fx.weather, plus shake, speed lines, WHOOSH! and AAAAH!. The sfx rumble and whistle fade out 0.1 s before the scare hiccup.
- Hiccups: each scripted [Hic.] sits in a voice gap and measures about 20 dB above the voice in the window (sfx -19 to -20 dB vs voice -34 to -52 dB). The two unscripted plaza hiccups in line 1 sit under the narration at the same level as the voice (-19 dB vs -21 dB), pitched high (520 Hz). There are no unscripted hiccups in the dance (Opus had three buried ones): three pops, "Left", "Right", "On top of the piano", and a sparkle ting on every later kick.

## Shot table (cuts at LAND = pop + 0.14 where a hiccup ends a shot)
| time | shows |
|---|---|
| 0-1.5 | HOOK: white flash fades, Max pops onto the moon mid-bow, raises the trophy, Earth behind |
| 1.5-3.19 | plaza: a man with a mug hiccups onto a lamp post, hiccups again and is gone; a passer-by looks up |
| 3.19-5.42 | weather lady at the sunny map (LIVE + WEATHER signs in frame); HIC! then pop |
| 5.42-7.5 | she lands on the volcano rim (lava spurts, embers), wide push-in |
| 7.5-9.52 | "Hot, with a chance of lava": 3/4 close-up, BLORP! lava bubble behind her |
| 9.52-10.12 | "I'm Max": wave, sequin sparkle |
| 10.12-10.9 | clock insert, TICK! TOCK! |
| 10.9-12.0 | hall fills, wide, banner readable |
| 12.0-13.44 | Max dances in the spotlight (stage-level camera) |
| 13.44-14.72 | "Six weeks of practice": spin in the wings |
| 14.72-16.92 | "Four hundred sequins": chest close-up, sparkles |
| 16.92-18.26 | "I felt it": smile freezes |
| 18.26-19.5 | "A hiccup was coming": face close-up, twitch |
| 19.5-21.40 | "hold my breath": finger up, cheeks puff and redden, HIC!, pop |
| 21.40-22.16 | lion's den wide, GRRR! |
| 22.16-22.68 | Max's POV: lion with bib licks its lips, SLURP! |
| 22.68-23.17 | Max sweats |
| 23.17-24.64 | host: "You're on in two minutes!" |
| 24.64-25.66 | clock insert |
| 25.66-28.04 | headstand drink (bottle + straw), lions tilt heads, GLUG!, HIC!, pop |
| 28.04-28.38 | Max lands on the rocket nose |
| 28.38-29.55 | wide, T-MINUS 10 board |
| 29.55-31.1 | mission control wide (sign in frame), two techs |
| 31.1-32.3 | spit-take: PFFFT!, brown splat on the second tech |
| 32.3-33.52 | host sweating, close |
| 33.52-35.46 | host scans the hall; the spotlight is empty |
| 35.46-36.14 | rocket wide, T-MINUS 3 |
| 36.14-37.04 | Max works out "a big scare" |
| 37.04-38.63 | board close-up T-MINUS 2, 1, 0 |
| 38.63-39.4 | ignition wide: lift-off, flames, dust, shake, WHOOSH!, AAAAH! |
| 39.4-40.12 | scream close-up on the lifting nose; HIC! at 39.70, pop 39.98 |
| 40.12-41.02 | bathroom: lands on the mat, steam |
| 41.02-42.36 | pan to the principal singing into a back brush; eyes open |
| 42.36-43.04 | both scream (AAAAH! x2, shake, speed lines) |
| 43.04-44.88 | silent awkward beat, she waves the brush |
| 44.88-46.16 | "one whole second": relief, twitch, HIC!, pop |
| 46.16-48.72 | center stage under the spotlight, nervous; music starts |
| 48.72-49.49 | "Left": low angle |
| 49.49-50.26 | "Right": high angle |
| 50.26-51.9 | on the piano; PLINK!; beat sparkles |
| 51.9-53.59 | piano from the audience side, confetti |
| 53.59-55.9 | crowd on its feet, confetti, YAAAY! |
| 55.9-57.38 | host hands Max the trophy, TA-DA! |
| 57.38-58.54 | principal claps |
| 58.54-60.98 | close on the shower cap |
| 60.98-END | bow, HIC!, pop, white flash, loop to the moon |

## Checks
- `EP=ep05-hiccup-teleport-sonnet node engine/render.js check 63.08`: prints `PROPS OK: every held prop is in a hand` and `FACES OK: no named face behind a caption`, and no CLIP lines (final run after the last edit). The loop frames (t = 0 and the last frame) are both full white and the hook fades out of it.
- Stills of every shot reviewed in scratch (ep05s/b1 to c5); signs checked fully in frame when visible: WEATHER and LIVE, LIONS (not shown), T-MINUS n, MISSION CONTROL (hidden in the spit close-up on purpose), SCHOOL TALENT SHOW (only in the two wide hall shots).

## Weak spots
- Max is small in the wide hall shot (10.9-12.0) and on the rocket nose in the wide shots; the lion's den wide is also small.
- The flames are flat orange cones (no particle flame exists in fx.js); they read, but are not pretty.
- The crowd reverse (53.59-55.9) is still busy: confetti plus 30 people.
- The bathroom shower has steam but no falling water.
- The plaza shot is small: man and lamp are 7 m from the camera.
- Two unscripted hiccups in line 1 play under the voice.

## New lessons
- A character that should react to a spit-take must face the camera or be in profile with the target beside them; if the target (a screen) is behind the actor, the camera only sees the back of his head. Stage the gag across two people in profile instead.
- `cullCrowd()`: hide crowd members within 1.9 m of the camera in afterShot for hall shots; a pink hair dome filled a frame from a camera standing in the aisle.
- A stage camera that looks up even slightly shows the high banner: keep stage cameras at face height or above and level or tilted down.
- A flame cone under a rocket on a pad is hidden by the pad: lift the rocket 5+ m, make the flame longer, clip it at the ground (renderer.localClippingEnabled), and keep fx dust small.
- Draw a bottle-and-straw prop only while its character is visible (fx hides the character after the pop, props do not follow).
- Gaps in the voice are 0.4 to 0.7 s between lines but only 0.1 s inside a line: put the HIC at gap start + 0.1, the pop 0.28 s later and cut 0.14 s after that.
- Face decals exist on the front plane only: two people handing over a prop in pure profile show no faces; turn them to 3/4.

## Review round 1 fixes
- Headstand (25.66-27.9): lions use LIONPOS_FAR so none sits on the camera line behind Max or the bottle (the lions are now off-frame; the head-tilt gag is lost, the shot is cleaner).
- Trophy (55.9-57.38): Max and host turn 3/4 to camera, 1.9 m apart; the trophy passes in the gap with the host's inner arm and Max's inner arm (arm R is on the screen-right side for a character facing the camera), the host drops that arm and waves the other; TA-DA! sits above the trophy. Camera pulled to fov 56.
- Close-ups at 21.0 and 45.75: cameras aimed lower so the face stays above the caption band through the squash.
- Plaza (1.5-3.19): man faces camera, headroom (fov 60), passer-by faces camera looking up. Second hiccup moved into the gap after "random." (h 2.72, pop 3.00), so the man sits on the post about 0.9 s. Weak: the man's face is in the caption band 1.5-1.9 (not a named face, so check passes).
- Spit-take: coffee-coloured splat, size 0.45, on tech2's shirt.
- Bathroom: principal moved 0.4 m right (TUB[0] + 0.25 in principalInTub).
- Ignition: lift 14 m over 0.8 s, flames 18 m x 3.0 wide, camera pulled back (z+32, fov 56) with the T-MINUS 0 board above the caption band.
- "Right" hiccup h 49.07 -> 49.12 (pop unchanged on the kick).
- Final check (END 63.08): PROPS OK, FACES OK, no CLIP lines. audio.py re-run.
