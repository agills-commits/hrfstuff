# Ep 7 Squeaky Shoes (sonnet build)
END = 66.5. Status: shots.js + audio.py done, sfx.wav and music.wav generated (music uses Track.theme), PROPS OK, stills reviewed over 3 rounds.

Shots: 1 hook Kai + mayor squeaking on Main Street (same hookScene as the loop tail) / 2 pull-back, street squeaks / 3 baker by old BAKERY sign, pan to NEW BAKERY (balloons, queue) / 4 baker squeak / 5 mailman, Rex prefers neighbor (hearts) / 6 mailman squeak x2 / 7 bingo: Grandma vs lookalike sister with trophy / 8 slippers squeaking since Tuesday (day-dusk-night-morning time-lapse) / 9-10 mayor + our small tree, big tree grows over a hill (NEXT TOWN sign), mayor squeaks / 11-14 everybody squeaks, Except me, Leo + Biscuit, silent shoes / 15-18 Kai arrives, golden scooter pops in with Biscuit already pawing the horn, horn close-up, honk honk / 19-23 street quiet, everyone stares at feet, silence, forced smile, inner scream (red tint) / 24-25 Leo rides / 26 tiny squeak (tiny hop + small pop) / 27 crowd gasps then whip-pan to feet / 28-29 tiptoe home, crowd follows, squeak x3 / 30-31 socks, bare toes squeak (bench, feet toward camera) / 32-36 scary truth, jealous squeak, Kai grins / 37 quiet, sparkle ring / 38-39 Biscuit hops on, zooms off, lights + honks / 40 Kai squeaks louder than mayor / 41 rise, white flash, lands on hook.

Squeak/honk times live in shots.js JSON blocks (SQT, HONK, HK); audio.py reads them, so sound = picture.
SQUEAK pop-ups are a 2D overlay projected from the world and clamped inside the frame (above the caption band).

Unresolved: full-video review not done (only stills). Some wide shots (tiptoe 43.5, Kai approach 25.5) have small subjects. Crowd pop pile-ups capped at 5. Handheld drift may cause a tiny pop at the loop point. Scooter hero shot is a bit tight; Biscuit paw-to-horn contact is approximate.

New lessons:
- Make every sound-synced event (squeaks, honks) a JSON list in shots.js between markers and have audio.py parse it; picture and audio can't drift.
- Draw pop-up words as a 2D overlay projected from a world position and clamped to the safe frame area (above the 58% caption band); guarantees spelling and full visibility.
- For full-body shots with feet that matter, aim so feet land near 55% (camera ~7 units away, look y ~0.5); close-ups put faces behind the caption band otherwise.
- Face/character facing: use atan2(dx, dz) toward the camera; check stills, a back-of-head close-up is easy to produce.
- Signs facing away from the camera are invisible (single-sided plane): rotate them to face the camera.
- Call cam() before ring()/pops in a shot function (ring billboards use the camera position).
- Loop hook scene: drive it with a hook time hk (t in shot 1, t-END in the tail) and a periodic squeak list so frame 0 and END match.

## Review round 2 fixes (reviewer 7/10)
- SQUEAK pop overlaps: drawPop now pads each overlap box by 0.3*fs vertically (+ mw*|sin(rot)| when rotated), never rotates when more than one pop is live, sorts pops oldest first, and picks its dy/dx slot once (keyed by character + spawn time in a SLOTS map), then keeps it, so pops no longer jump or stack. Checked stills at 0, 2.3, 13.5, 14.5, 45.5, 45.8 and 66.46 (loop frame matches frame 0).
- 60.4 to 61.4 hop: Kai moved behind the hop (-1.0, 104.8) and Leo to (-2.3, 103.0), both inside the frame; Biscuit's hop is clear.
- 17.6 to 18.5 mayor: end look-at lowered 6.5 -> 3.0 and fov widened 54 -> 60 so his face sits near 51% down, above the TREE caption; tree still fits.
- 36.8 to 37.7: camera pulled back and re-aimed so Kai, scooter and Leo are all in frame (Kai left, Leo right, both fully visible).
- 59.3 "went quiet": Leo now faces the camera and the camera look is lower, so his face is above the caption band.
- 26 to 29: Biscuit's fur is now chocolate brown (was gold, blended into the scooter); Kai moved to (0.0, 104.2) so he is not cut at 26.6.
- No squeak or honk times changed; audio.py not re-run.

Still weak: 60.4 Kai is mostly hidden behind the scooter/Biscuit (only a sliver of blue); the 18.0 SQUEAK pop clips the corner of the NEXT TOWN sign; crowd pops at 2.3 sit tight (padded, not overlapping); slots are chosen per frame sighting, so a chunked render that starts mid-pop could pick a different slot than a sequential one.

New lessons:
- Overlay pops: keep a per-pop slot chosen once (key by owner + spawn time), pad overlap boxes vertically by about 0.3 of the font size, and don't rotate stacked pops.
- The 9:16 view is only about +-16 degrees wide: compute the angle from the camera to each person (atan2(dx, dz)) before placing them; anyone beyond about 13 degrees off the look direction is cut by the edge or a punch zoom.
- A hero character's colour must differ from the hero prop (gold dog vs gold scooter blended together).

## Review round 3 fixes (reviewer 7.5/10)
- Pop layout is now fully deterministic: at load, every pop from SQT (crowd members individually) and HK is sorted by spawn time and given the first slot index not used by any pop live at its spawn (SLOTIDX/SLOTRANK). drawPop maps the slot to an offset, and sizes and tests every box at FULL size (scale 1) plus padding, so growing pops already reserve their final box; a pop that would still hit an earlier one is skipped. No memory between frames: layout depends only on t, and frame 0 / 66.46 show the same pops in the same places. Stills checked at 0, 2.0, 2.3, 2.6, 13.5, 45.5, 64.0, 66.25, 66.46.
- Kai moved to (-1.7, 104.2) at 60.5 to 61.4 so he is visible beside the hopping Biscuit and Leo.
- Mayor turns to face the camera on his 17.6 squeak (his back was to us).
- Not done: blurry Kai on the left at 62.0 to 62.5 (follow-cam shot).
Lesson: sizing overlay layout from the animated (growing) size lets new pops pick slots that later collide; always lay out at final size, and derive slots from spawn data, not from drawn history.

## FX pass (Dec 13)
- Replaced the hand-rolled green puff/ring/POPS overlay (sqk, drawPop, SLOT code) with engine/fx.js: fx.sound(t0, 'SQUEAK!', char, { size }) for squeaks (size from k via fxSize), fx.ripples for wordless squeaks (crowds: ripples on everyone, word on member 0; grandma's run: word on every third; Leo x3: no word on the middle one), fx.sound 'HONK!' / fx.ripples on the horn for honks (words on 6 of 11), hook pair sized 0.7 and keyed by absolute time (hookScene(hk, off), off = 0 or END) so the loop frame still matches. SQT/HONK/HK blocks unchanged, audio.py not re-run. Bench close-ups (47.8, 49.72) use size x0.65 to stay off the face.
