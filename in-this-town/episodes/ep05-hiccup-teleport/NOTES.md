# ep05-hiccup-teleport: build notes (v2, talent show)

Rule: "In this town, every hiccup teleports you somewhere random."
Story: Max (narrator, sequin jacket) has his first big solo at the school talent show in five minutes and gets hiccups backstage. Each cure sends him somewhere worse: holding his breath puts him in a lion's den at lunchtime, drinking water upside down puts him on a rocket mid-countdown, and the big scare lands him in the principal's shower while she is in it. Between cures the host calls for him more and more urgently. Max lands on stage still hiccupping and pops around in time with the music (left, right, on top of the piano). The crowd thinks it is the act. He wins, takes his bow, hiccups, and pops onto the moon. That is the opening image, so the video loops.
Town gags before the story starts: barber chairs have seatbelts (the chair teleports with the customer onto a van roof), and the weather lady finishes her forecast from a volcano.

END = 65.5 (VO 65.03 s, last word ends 64.9; the final pop is at 65.40, then a white flash).
Render: `engine/make.sh ep05-hiccup-teleport 65.5`.
Voice: `python3 engine/tts.py episodes/ep05-hiccup-teleport` with defaults (am_puck, pitch 1.19), then words.py. Script: 199 words, 24 lines, 10 [Hic.] tags.
Audio: `python3 audio.py` writes sfx.wav and music.wav.

## One timing source
All hiccup and event times live in the `/*SFX-JSON*/ ... /*END-SFX-JSON*/` block at the top of shots.js (strict JSON). audio.py reads it with a regex. Each hiccup has `h` (the hiccup sound and jolt), `pop` (the teleport, 0.28 s later) and `said` (whether it is a [Hic.] in the script). If you move a pop, change only the JSON. The dance pops (50.76 to 55.26) sit on the kick of the 160 bpm theme that starts at `music_start` 50.29, every 0.75 s.

## Sets (episode-only, in shots.js)
- Barber (300, 0) with a movable chair group `bchair` (seatbelt harness, buckle). Van roof found in town.children (roof flat at y 2.16, local z -1.4 to 0.6).
- News studio (330, 0): map, WEATHER and LIVE signs, studio camera. Volcano (-600, 0): rim at y 20, lava disc, bubbles, smoke. Registered as interior so the town ground is hidden.
- School auditorium (420, 0): stage 1.0 high, red curtains, SCHOOL TALENT SHOW banner at y 6.3, stars, upright piano (top 2.5), 4x9 audience chairs, wall clock (`setClock(minutes)`), spotlight `spot(x, z)`.
- Lion den (600, 300): three blocky lions with bibs, plates and cutlery; LIONS sign. Rocket pad (600, -300): rocket, gantry, countdown board with T-MINUS 10 to 0 textures (`countdown(t)`), flames. Mission control (330, 40). Principal's bathroom (360, 0): tub, shower, rubber-duck curtain, bath mat. Moon (900, 900) with Earth placed in afterShot.
- Clip check: `solid(name, mesh)` registers individual meshes. When CHECKING, afterShot samples 5x5x5 points inside every visible mesh of each named character against the solid boxes (shrunk 0.025 m) and logs `CLIP <char> into <solid> at <t>`. Capes, harness straps and the lap belt are `userData.noclip`.

## Shots
| time | shows |
|---|---|
| 0-1.5 | HOOK: Max pops onto the moon mid-bow, trophy in hand, Earth behind him |
| 1.5-3.12 | plaza: a man hiccups onto a lamp post, then hiccups away again |
| 3.12-4.90 | barber, customer buckled in with a seatbelt; hiccup, pop, the chair goes too |
| 4.90-5.95 | chair and customer land on a van roof |
| 5.95-6.68 | the barber clips thin air |
| 6.68-8.84 | weather lady on live TV; hiccup, pop |
| 8.84-13.0 | volcano rim: wide push-in, then a close-up for "Hot, with a chance of lava" |
| 13.0-20.65 | Max in the wings ("I'm Max"); wide of the filling hall (banner, clock); pose, spin, close-up on the sequins |
| 20.65-25.32 | he feels a hiccup coming; holds his breath (cheeks puff, face reddens); hiccup, pop |
| 25.32-27.1 | lion's den wide; Max's view of the lions licking their lips |
| 27.1-29.45 | host: "two minutes" (clock at 2) |
| 29.45-31.90 | headstand in the den with a water bottle; the lions tilt their heads; hiccup, pop |
| 31.90-33.65 | Max on the rocket nose; wide shot with T-MINUS 9 |
| 33.65-36.3 | mission control: big screen shows a kid on the rocket; the tech does a spit-take |
| 36.3-39.42 | host sweating, push in, restless crowd (tense music, faster ticks) |
| 39.42-42.38 | rocket wide, T-MINUS 2, 1; ignition; Max screams; hiccup, pop |
| 42.38-48.56 | principal's bathroom: Max lands on the mat, the curtain whips open, both scream, one second of calm, hiccup, pop |
| 48.56-51.10 | center stage under the spotlight; music starts 50.29 |
| 51.10-56.0 | dance: left, right, on the piano, then three more pops; the camera whips after him on each beat |
| 56.0-58.2 | crowd on its feet with confetti (reverse from the stage) |
| 58.2-59.85 | host hands Max the trophy |
| 59.85-63.4 | the principal claps, in her robe and shower cap; close-up on the cap |
| 63.4-65.5 | bow; hiccup at 65.12, pop at 65.40, white flash. Frame 0 is the moon pop |

## Checks done
- `render.js check 65.5`: PROPS OK, FACES OK, no CLIP lines (after fixes; the check samples every 0.25 s).
- Stills of every shot reviewed over four rounds (scratch r1 to r4). Signs fully in frame and spelled right whenever they show: BARBER, WEATHER, LIVE, LIONS, T-MINUS n, MISSION CONTROL, SCHOOL TALENT SHOW.
- sfx.wav and music.wav are 65.5 s long. sfx peaks at 0.87, so it does not clip.

## Known weak spots
- Word count is 199, under the 210-240 target. With this voice, 210 words runs past 68 s once each [Hic.] gets a clean gap, so length and clean hiccup gaps came first. There are 24 lines, more than the ~20 target, because each [Hic.] needs to sit at a line boundary to get a 0.3-0.5 s gap.
- The volcano reads as an orange crater rim with lava. The cone itself is not seen.
- The ignition flames are mostly hidden by smoke in the wide shot (41.0-41.6).
- The crowd reverse (56-58.2) is busy. The principal's pink cap is visible, but she is not the focus.
- Max at ST_F (around 54.0-54.8) is close to the camera, so his feet are cut off.
- The barber-chair seatbelt is small on screen. The joke relies on the VO plus the chair travelling with him.
- In shot 1 Max holds the trophy before we know he won it. That is intentional: the loop explains it.

## New lessons
- 9:16 frame width is only about 0.43 x distance at fov 42 (0.48 x at fov 46). Plan cameras from that: to get a 2 m wide group in frame you need about 4.5 m distance, not 2.5.
- Kokoro gives only about 0.1 s of silence for a sentence break inside a line, but about 0.3-0.5 s between script lines. Put sound tags like [Hic.] at the start or end of a line so the SFX has a clean gap.
- For clip checks, register individual solid meshes, not groups. A group's Box3 covers its empty space too and gives false hits. Mark capes and straps noclip.
- In a hall with a high banner, put stage cameras between the front row and the stage, level with the performer's face. Cameras behind the audience see the backs of heads, and cameras below face height tilt up and clip the banner.
- For a run of pops to different spots, use one follow-camera that whips (easeOutBack, about 0.3 s) to each new spot, rather than cutting on every pop.
- A pop-in overshoot (easeOutBack scale over 1) on a seated character pushes them into the chair back. Clamp the sideways scale to 1 for seated arrivals.
- Keep sound and picture timing in one JSON block inside shots.js, and have audio.py read it, so the two never drift apart.
