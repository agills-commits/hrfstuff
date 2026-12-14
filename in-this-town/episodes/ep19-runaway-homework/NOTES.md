# Ep 19 Runaway Homework (Sonnet build)
END = 59.6 (fix round 1: re-timed to the re-voiced lines via RETIME table + FX time-shift proxy at the end/top of shots.js). Status: check prints PROPS OK; face-under-caption flags are single frames (fixed/cleared as reported below). Not full-rendered.

## Shots
1 hook: science report sprints at camera, Zoe chasing (loop lands on it) | 2 pull back, more papers bolt | 3 math sheets sprint | 4 book reports waddle | 5 spelling lists hop (landing dust) | 6 poem boards BEACH bus (sign in frame), HONK | 7 Zoe intro | 8-10 bedroom: report on desk, calendar with 3 X, legs pop | 11 jumps out window (RIP) | 12 exterior: lands, runs | 13-14 BAKERY sign, donut stolen | 15-16 park: PARK sign, ducks, paper hides | 17 FIRE STATION, slides down pole | 18-19 half town cheers (confetti) for Zoe / the report | 20-21 butterfly net, it ducks | 22-23 "Stop!" (mouth ripples), it runs faster (speed lines) | 24 LIBRARY exterior, paper runs in | 25 crumpled in corner | 26-27 apology, pencil, paper calms | 28 climbs into backpack | 29 Zoe writes at table | 30 big A held high (confetti) | 31-32 teacher gasps, stack sprouts legs | 33 [Stomp] 40 papers out the door | 34-35 teacher chases with net / Zoe smug | 36 wide street, all papers bolt | 37 loop tail.

## Unresolved
- Some shots are small/wide (park, bakery, fire station) because full signs must fit; baker and paper are small there.
- Shot 27 (promise) shows Zoe mostly in profile from behind; face not readable.
- Audio is synthetic and unreviewed by ear. voiceover_adult.wav was already in the folder, untouched.

## New lessons
- Looking down +z, an aim point offset from the subject shifts it to the far side of frame; aim cameras at the subject, not past it (shot 20 lost Zoe).
- Sign posts: keep them 2 m or more inside the visible half-width (0.26 x distance at fov 50) or they clip.
- Paper/flat characters: pivot about the body centre so lying/standing/leaning blends do not sink into the desk.
- A character sitting at a table needs table top about 0.95 m and the chair 1.8 m back; kid-scale arms (0.56 m) cannot reach a 0.8 m table from a seat.
- A held prop must have its origin at one hand; two-hand poses (raising a sheet) must use one hand.

## Fix round 1
- Re-timed shots 7.2-46.05 (+0.17/+0.15 s); audio.py shifts sfx the same way; END 59.6; HANDHELD ramps to 0 at both ends; loop ends exactly on HOOK_CAM; clouds white.
- Reworked: A shot (sheet held by corner, upright), stack shot, library door shot, ducked, cornered (Zoe blocks corner), promise, backpack (straps/pocket/flap), calendar X row 2, poem/bus, donut, legs. PUNCH removed from sign shots.
- New lesson: when lines are re-voiced, keep shot code in old times and shift with a per-shot wrapper plus an fx proxy rather than editing every t0.
- New lesson: check cameras against table/furniture footprints in set rooms (a camera inside the table or pack blocks the frame).
