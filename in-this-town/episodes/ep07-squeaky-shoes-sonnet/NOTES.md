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
