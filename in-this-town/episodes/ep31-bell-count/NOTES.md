# ep31 The Bell Count (mystery)

END = 82.0. Music: `mystery.musicbox(T, 0, END, reveal=63.9)` in audio.py (audio.py run; sfx.wav + music.wav written). make.sh / full render NOT run. shots.js = `./build.sh` (cat of part1..part6.js).
Sfx: real bell strikes (inharmonic partial synth) at the visible rings; a fast blurred run of chimes stands for the 212 (6.5-8.4) and for the rest of the count after the line forms (67.9); 14 sparkle chimes for the vanishing carrots and scarves; footsteps; pencil scratch.

## World (x offsets)
Town OX=900 (snow ground, tower at the north end with a swinging bell, clock reading 8:00, belfry lit; square; bakery with the BAKERY sign on its square-facing wall; street of 12 blocky lit houses; lamp posts; pines; round footprints from the street to the square, an InstancedMesh). Owen's tower room RX=1000 (desk, lectern with the big ledger, lantern, stool, bell rope, window to the snowy night, tally board). Kitchen KX=1100 (hollow fridge with six carrots, tinted per shot). Clotheslines are in the town zone at (-36, 62).
Snowmen: 8 groups of shared sphere meshes (body, head, white-and-pupil eyes, carrot nose, cheeks, smile of coal dots, scarf, buttons, stick arms, hat variants). Snowmen walk from scattered spots to a queue under the tower (SP/QP/ARR in part2.js), turn to face the camera after each arrival.
The book is drawn per frame (pageTex: DAY + number, written left to right by a clip fraction): TODAY 212, MON 213, TUE 215, WED 232, XMAS EVE 252. Page text is only ever viewed in BOOKCAM shots (DOF off, upper half of frame, clear of the caption band).

## Shots (time: what)
0-3.4 hook: low look up at the glowing belfry, the clock, one ring at 2.82 (DONG!); 3.4 lit street, neighbour waves at her door; 5.1 bell rings x3; 6.33 fast blurred run of rings; 8.81 Owen at the desk counting; 10.78 Owen close (I'm Owen); 13.4 ledger insert, 212 written; 16.44 ledger 212; 18.64 Owen happy; 19.21 tower under snow; 21.1 Owen, one finger/extra ring, rope jiggles; 22.65 ledger MON 213 written; 25.6 Owen frowns; 26.83 TUE 215; 29.18 WED 232 (rope jiggles, many rings); 31.57 Owen thinks; 33.7 quiet street; 35.21 dawn mist street; 37.52 fridge one, three carrots vanish (sparkles); 38.9 fridge two, three more; 40.24 clothesline one, scarves vanish; 41.4 clothesline two; 42.61 round footprints, camera follows the trail to the tower; 46.23 Owen and June follow the prints (walking, faces to camera); 50.18 square of scattered snowmen; 52.5 snowman close-up, friendly face; 53.8 all of them facing the tower (side view); 57.19 dusk, BAKERY sign, in focus; 58.6 kids sneak to the corner (Owen carries the ledger); 59.4 peek, "waited"; 61.38 clock strikes eight (ripples); 62.7 snowman wakes, face close-up, begins to waddle; 63.9 REVEAL (held to 69.53, 5.6 s): low wide camera in the snow, queue of 8 under the glowing tower, one ring per arrival (65.0 + 0.38 i), snowmen turn and hop to face us; 69.53 bell close-up (not broken); 71.3 low shot of snowmen smiling; 72.64 June looks at Owen; 74.14 Owen looks at the book; 75.4 pencil leaves the ear; 77.66 desk ledger, XMAS EVE 252 written 77.9-79.5, held to 81.3 (about 1.8 s with the full number, legible); 81.3-82.0 loop tail: rise, white-out ramp up 81.4-81.64, hook at 81.64, flash fades to 0 at 81.95, last frame (t = END - 1/24) is the hook at h = 0 = frame 0 (HANDHELD 0, no particles in the hook or tail).

## Unsure / weak spots
- The reveal queue is seen from behind at first (they walk away), faces appear as each one turns after arriving; only the nearest 3 to 4 are big, the rest are small near the tower base. Heads are not named faces so the check ignores them.
- Cuts to the desk ledger after "wrote" (77.66) are a cutaway, not the bakery: the number is written at the lectern, which keeps it legible above the caption band.
- Owen's pencil in the 75.8-77.6 shots is a small prop at his hand (placed by hand world position, not parented), easy to miss.
- 36.5 dawn street is plain; 62.7 snowman wake-up shot is a single snowman close-up (others only at the edges).
- Owen's beanie rim and June's earmuff band are simple primitives on the head; seen in a pure side view they were not checked.
- Neighbour extras (Neighbor0..3) stand at their doors; only Neighbor0 is clearly seen.

## New lessons
- In 9:16 a row of 8 across the frame is too wide (hfov about 30 degrees): line a crowd up in DEPTH (a queue toward the landmark), camera behind the queue, and let each member turn to face the camera on arrival so faces read.
- Props placed by a hand's world position (book, pencil) need no hold(); a book carried against the chest hides the face unless scaled to about 0.55 and held low.
- DOF blurs a close snowman face into dots: set DOF to 0 to 0.15 when the faces are the point.
- A PointLight with decay 1.6 to 2 and intensity 50+ burns out a stone tower and blooms white; for a tower or lantern use 5 to 15 and a flat additive halo billboard placed BEHIND the lit object.
- Whole-room shots: a hollow fridge (back, sides, top, shelves, no front) is needed; a solid box shows its front face and blows out white.
- Camera across a pair standing side by side: the pair's separation axis must be across the view; two characters in line with the lens stack on each other.
- Screen-right is -z when looking down -x: check handedness before offsetting a camera.
