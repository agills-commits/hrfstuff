# ep05-hiccup-teleport: build notes (v2, talent show)

Rule: "In this town, every hiccup teleports you somewhere random."
Story: Max (narrator, sequin jacket) has his first big solo at the school talent show in five minutes and gets hiccups backstage. Each cure sends him somewhere worse: holding his breath puts him in a lion's den at lunchtime, drinking water upside down puts him on a rocket mid-countdown, and the big scare lands him in the principal's shower while she is in it. Between cures the host calls for him more and more urgently. Max lands on stage still hiccupping and pops around in time with the music (left, right, on top of the piano). The crowd thinks it is the act. He wins, takes his bow, hiccups, and pops onto the moon. That is the opening image, so the video loops.
Town gag before the story starts: the weather lady hiccups on live TV and finishes the forecast from a volcano. (The barber-chair gag was cut in review round 1 to get Max on screen sooner.)

END = 63.08 (VO 62.54 s; the last word ends 62.04; the final hiccup is at 62.23 and the pop at 62.51, then a white flash).
Render: `engine/make.sh ep05-hiccup-teleport 63.08`.
Voice: `python3 engine/tts.py episodes/ep05-hiccup-teleport` with defaults (am_puck, pitch 1.19), then words.py. Script: 189 words, 23 lines, 9 [Hic.] tags. Line 6 was re-voiced on its own in round 2 (see below).
Audio: `python3 audio.py` writes sfx.wav and music.wav.

## One timing source
All hiccup and event times live in the `/*SFX-JSON*/ ... /*END-SFX-JSON*/` block at the top of shots.js (strict JSON). audio.py reads it with a regex. Each hiccup has `h` (the hiccup sound and jolt), `pop` (the teleport, 0.28 s later) and `said` (whether it is a [Hic.] in the script). If you move a pop, change only the JSON. The dance pops (47.90 to 52.52) sit on the kick of the 156 bpm theme that starts at `music_start` 47.13 (a kick every 0.77 s). The pop for "Right" (48.67) lands 0.05 s ahead of the word, so its hiccup sound fits in the gap after "Left".

## Sets (episode-only, in shots.js)
- Barber (300, 0), still built but unused since review round 1. It has a movable chair group `bchair` (seatbelt harness, buckle). Van roof found in town.children (roof flat at y 2.16, local z -1.4 to 0.6).
- News studio (330, 0): map, WEATHER and LIVE signs, studio camera. Volcano (-600, 0): rim at y 20, lava disc, bubbles, smoke. Registered as interior so the town ground is hidden.
- School auditorium (420, 0): stage 1.0 high, red curtains, SCHOOL TALENT SHOW banner at y 6.3, stars, upright piano (top 2.5), 4x9 audience chairs, wall clock (`setClock(minutes)`), spotlight `spot(x, z)`.
- Lion den (600, 300): three blocky lions with bibs, plates and cutlery; LIONS sign. Rocket pad (600, -300): rocket, gantry, countdown board with T-MINUS 10 to 0 textures (`countdown(t)`), flames. Mission control (330, 40). Principal's bathroom (360, 0): tub, shower, rubber-duck curtain, bath mat. Moon (900, 900) with Earth placed in afterShot.
- Clip check: `solid(name, mesh)` registers individual meshes. When CHECKING, afterShot samples 5x5x5 points inside every visible mesh of each named character against the solid boxes (shrunk 0.025 m) and logs `CLIP <char> into <solid> at <t>`. Capes, harness straps and the lap belt are `userData.noclip`.

## Shots
| time | shows |
|---|---|
| 0-1.5 | HOOK: Max pops onto the moon mid-bow, straightens up and raises the trophy against the black sky, Earth behind |
| 1.5-3.19 | plaza: a man hiccups onto a lamp post, then hiccups away again |
| 3.19-5.39 | weather lady on live TV; hiccup, pop |
| 5.39-9.5 | volcano rim: wide push-in, then a close-up for "Hot, with a chance of lava" |
| 9.5-16.2 | Max in the wings ("I'm Max" at 9.5); wide of the filling hall (banner, clock); spin; close-up on the sequins |
| 16.2-20.67 | he feels a hiccup coming; holds his breath; hiccup, pop |
| 20.67-22.45 | lion's den wide; Max's view of the lions licking their lips |
| 22.45-24.92 | host: "two minutes" |
| 24.92-27.26 | headstand in the den with a big blue water bottle; the lions tilt their heads; hiccup, pop |
| 27.26-28.85 | Max on the rocket nose; wide shot with T-MINUS 10 |
| 28.85-31.6 | mission control spit-take |
| 31.6-34.75 | host sweating, push in (tense music, faster ticks) |
| 34.75-36.25 | rocket wide, T-MINUS 3 |
| 36.25-37.9 | close: Max looks down at the rocket and works out what "a big scare" means |
| 37.9-39.40 | "Then the engines started": ignition (T-MINUS 0), comic AAAAH! burst over the shot; Max screams; hiccup, pop |
| 39.40-45.45 | principal's bathroom: the curtain whips open, both scream, one second of calm, hiccup, pop |
| 45.45-47.96 | center stage under the spotlight; music starts 47.13 |
| 47.96-52.9 | dance: left, right, on the piano, then three more pops. Each landing gets its own angle (low, high, wide, side, front, hero), and the camera whips to it in 0.2 s |
| 52.9-55.2 | crowd on its feet with confetti |
| 55.2-56.65 | host hands Max the trophy |
| 56.65-60.3 | the principal claps in her robe and shower cap; close-up on the cap |
| 60.3-62.4 | bow; hiccup at 61.55, pop at 61.83, white flash. Frame 0 is the moon pop |

## Checks done (after review round 1)
- (round 1) `render.js check 62.4`: PROPS OK, FACES OK, no CLIP lines. Hiccup band check (1-4 kHz) at the scare hiccup: the ignition is -40 dB just before it and silent in the 0.08 s before it; the hiccup is -23 dB.
- Stills of every shot reviewed (scratch r6 to r12). Signs fully in frame whenever they show: WEATHER, LIVE, LIONS, T-MINUS n, MISSION CONTROL, SCHOOL TALENT SHOW (the banner is now at y 7.5, so the level stage cameras never crop it).

## Known weak spots
- Word count is 187, under the 210-240 target. The review asked for a faster start, and this voice runs about 3 words a second.
- The volcano reads as an orange crater rim with lava; the cone itself is not seen.
- The ignition flames are mostly hidden by smoke in the wide shot.
- The crowd reverse (52.9-55.2) is busy.
- The three unscripted dance hiccups (50.70, 51.47, 52.24) play under narration at a low level (0.35).
- During each 0.2 s dance whip, Max is briefly at the frame edge. That is intended.
- The water bottle in the headstand is held out to the side, not at his mouth.

## New lessons
- 9:16 frame width is only about 0.43 x distance at fov 42 (0.48 x at fov 46). Plan cameras from that: to get a 2 m wide group in frame you need about 4.5 m distance, not 2.5.
- Kokoro gives only about 0.1 s of silence for a sentence break inside a line, but about 0.3-0.5 s between script lines. Put sound tags like [Hic.] at the start or end of a line so the SFX has a clean gap.
- For clip checks, register individual solid meshes, not groups. A group's Box3 covers its empty space too and gives false hits. Mark capes and straps noclip.
- In a hall with a high banner, put stage cameras between the front row and the stage, level with the performer's face. Cameras behind the audience see the backs of heads, and cameras below face height tilt up and clip the banner.
- For a run of pops to different spots, use one follow-camera that whips (easeOutBack, about 0.3 s) to each new spot, rather than cutting on every pop.
- A pop-in overshoot (easeOutBack scale over 1) on a seated character pushes them into the chair back. Clamp the sideways scale to 1 for seated arrivals.
- Keep sound and picture timing in one JSON block inside shots.js, and have audio.py read it, so the two never drift apart.
- For a run of pops on a beat, give each landing its own camera angle and whip between them in about 0.2 s, starting at the pop. A 0.3 s whip that starts early leaves frames with nobody in them, and can catch a banner half in frame.
- A sound effect under a key sound (a rumble under a hiccup) should end, or fade by about 12 dB, at least 0.1 s before the key sound. Cut the effect's buffer to length and add a short fade, rather than relying on the mix.
- A gold prop held in front of a gold sequin jacket disappears. Hold it out against the sky or a dark background.
- Don't run two render.js processes at once. They share the bundle, and one of them fails with "Unexpected end of input".

## Review round 1 fixes
- Pacing: cut the barber-chair gag (script lines 2-3) and tightened Max's intro ("I dance my first solo"; "A dance solo." removed). Max is now on screen at 9.5 s (was 13.0), and "Then, backstage, I felt it" comes at 16.9 s (was 21.5). TTS and words were re-run with defaults; END 65.5 became 62.4. Every shot, the SFX JSON, PUNCH and the audio plan were re-timed.
- Must-fixes 1 (chair floating over the van) and 3 (BARBER cropped) are gone, because the barber gag is cut.
- Must-fix 2: the ignition rumble and whoosh are now cut to end 0.1 s before the scare hiccup, with a 0.25 s squared fade. The new AAAAH! slide whistle ends 0.12 s before it.
- Must-fix 4: in the trophy shot the host moved 0.15 m in, and the camera is now higher (3.2), 0.7 m further back and wider (fov 52). Both people are fully in frame and the banner stays out.
- The scare reads on screen: a new line, "Then the engines started.", plus a close where Max looks down at the rocket and realises. At ignition a comic AAAAH! burst pops up in the top third (drawn in postDraw), over both the wide and the close shot.
- Hook: Max straightens up and lifts the trophy overhead against the black sky. The camera is wider and starts low, so his face stays out of the caption band during the bow.
- Headstand: a bigger, opaque blue bottle with a red label, held out to the side. The camera is lower and pulled back, so the whole body, the bottle and the face are in frame.
- Stage: the spotlight cone is half as bright and stage DOF is down to 0.25-0.4, so the pink haze is gone. Each dance landing has its own angle. The "Right" hiccup sits in the gap after "Left", and the "piano" hiccup in the gap after "Right".
- Effects:
  - Teleport FX rebuilt: a comic 8-point starburst flash, additive twinkle sparkles in six colours, one cyan and one pink ring, and three puff colours.
  - Vanish is now a squash, then a stretch tall and thin, plus a half-strength white flash frame at the pop.
  - Appear arrives as a thin tall streak, overshoots into a wide squash, then settles.
  - The pop sound gained a quick rising glitter.

## Review round 2 fixes (END 62.4 -> 63.08)
The shot table above uses round 1 times. Everything from 19.6 s onward is now 0.68 s later; the SFX JSON in shots.js holds the current times.
- Script line 6 is now "Cure number one: hold my breath." (it was "I held my breath."), so "Cure number two" has a cure one.
  - revoice.py re-speaks every line and stretches each one to its old length, which would have squeezed the new 1.62 s line into 0.94 s. So I spoke only that line with tts.py on defaults (am_puck, pitch 1.19) and spliced it in place of the old line (19.50 to 20.44).
  - Every other line's audio is untouched and moved 0.68 s later. I shifted line_timings.txt by hand, re-ran words.py, and shifted every time after 19.6 s in shots.js (shot bounds, SFX JSON, PUNCH, literal times) and in audio.py.
  - script.txt, voiceover_kid.wav, line_timings.txt and words.json are copied to ep05-hiccup-teleport-sonnet/.
  - The breath close-up: Max holds up one finger for "Cure number one", and his cheeks puff from "hold" (20.45).
- Host merged with Max in the dance (MUST-FIX 1): the host is no longer in the center-stage or dance shots. From the landing cameras he stood right behind Max. Every dance landing checked in stills: no other overlaps.
- Curtain (MUST-FIX 2): while the curtain whips open (41.08 to 41.40) the principal's right arm sweeps out sideways, behind the curtain plane. Her shocked forward arm comes up only after the curtain has bunched at the far end.
- Headstand (MUST-FIX 3):
  - Max holds the bottle in front of his chest with his gold sleeve visible, and a red-and-white straw runs from the bottle cap to his mouth.
  - The left lion moved back and aside (LX - 3.6, LZ - 3.0), so the bottle reads against the rocks.
  - The camera is low and looks down slightly, so his upside-down face sits at about 45%, out of the captions.
- Dance hiccups: the three unscripted ones are now gain 0.8 and pitched up to 520 Hz. In the 1-4 kHz band they are 10 to 25 dB over the voice (dance2: -23 dB vs -36 dB).
- Dance1 landing: a front three-quarter angle with the back curtain behind (the side angle showed the grey wing wall). The teleport puffs are shorter (life 0.85 -> 0.45) and smaller.
- Ignition:
  - The rocket now lifts off 2.6 m (eased over 0.9 s) and the flame cones are 1.5x wider and up to 6.5 m long, drawn over the smoke. The pad was hiding the flames.
  - There is orange fire billowing at the pad and an orange point light.
  - The wide camera tilts up with 35% of the lift. The AAAAH! word sits smaller (0.62) at the left in the wide shot, and at the top of the frame (y 0.1) in the close-up, so it never covers Max.
- Rocket nose: Max stands on the nose tip with a small wobble (seated, his legs read as white stubs). The close-up cameras moved up to keep his head at about 40%. The scream close-up follows the lift.
- Bathroom: all three cameras centre between Max and the tub (x PX - 0.5) at fov 50, so Max is fully in frame.
- Confetti in the principal shots is centred behind her (SZ + 3, spread 7), so no piece passes near the lens.
- Checks: `render.js check 63.08` gives PROPS OK, FACES OK, no CLIP lines. Stills of every changed shot: scratch q1 to q5.

## New lessons (round 2)
- revoice.py stretches each new line to the old line's length. Use it only when the words stay the same. For a changed line, speak that line alone with tts.py and splice it in, then shift every later time by the length difference.
- When you shift a whole timeline, shift the SFX JSON, the shot bounds, PUNCH and the literal times inside shots together. Grep for literal times afterwards (e.g. `t > 38.83`).
- A launch pad hides downward flame cones. Lift the rocket a little at ignition so the flame column shows, and draw the flames after the smoke (renderOrder).
- A pop-up word over a figure at the top of the frame covers the face. Shrink it and put it to the side in wide shots.
- A character standing behind the performer on the camera line reads as one merged body. Check every camera of a multi-angle sequence for anyone behind the subject, or leave that character out of the shot.
- To show an action like drinking that a straight blocky arm can't reach, add a prop that bridges the gap (a straw from the bottle to the mouth), placed every frame between the two world points.
- In a sed replacement inside a one-line function, use `/* */` comments, never `//`: a `//` comments out the rest of the line.
