# ep30 Lost and Found (mystery)

END = 82.8. Music: `mystery.pulse(T, 0, END, reveal=80.7)` in audio.py (audio.py run; sfx.wav + music.wav written). make.sh / full render NOT run. shots.js = cat of part1..part9.js (sources kept; rebuild with `cat part1.js ... part9.js > shots.js`).

## World
Three zones far from the old town (x offsets): street OX=900 (shop front, clothesline of lost things, tree with kite, neighbour houses), shop interior IX=1000 (shelves of mittens and marble jars, a whole bicycle, counter with an empty RINGS tray, back door), back-room hall HX=1100 (ten levels of shelving 28 m tall, instanced boxes, red runner, hanging lamps, cross aisles; hand-built dated boxes by the door, the LILY box on the shelf and the same box open on the floor). Props: ring, teddy, library card, drawing, photo are posed at the hand's world position in the shot (not parented), the suitcase is a real held prop.

## Shots (time: what)
0-3.03 hook, Miss Pim's shop (sign + line of lost things + NO QUESTIONS board) with slow push; 3.03 glove falls; 4.03 tooth pops out; 5.08 kite stuck in the tree; 6.66 things appear on the line (sparkles); 8.3 sign hold; 10.08 Pim at the door (rule); 12.3 push in on Pim, door glow; 14.42 Lily intro; 17.0 Lily pats pockets; 19.71 ring in hand; 21.36 Grandma leaves with a suitcase; 23.64 Lily runs to the shop;
25.4 mittens shelf; 26.2 marble jars; 27.2 bicycle; 28.26 empty RINGS tray; 29.24 Pim "come back tomorrow"; 31.2 two-shot; 33.85 Lily and Max outside; 35.5 tiptoe to the back door;
37.43 peek through the doorway into the hall; 39.4 BIG WIDE (crane up, kids tiny on the runner, endless shelves); 41.17 dated boxes tracking; 42.4 kids look up; 43.49 dusty 1926 box; 45.74 shiny 2027 box; 47.28 Max points; 48.4 LILY box (beam + sparkles); 50.44 teddy; 52.3 library card; 54.08 drawing; 55.97 photo with the old hand (push in);
59.76 shock; 61.5 they turn, Miss Pim tiny in the lit doorway; 63.43 Pim in the doorway; 65.44 close on her freckles; 67.06 Pim and Lily laugh the same laugh; 68.36 she opens her hand; 70.0 the ring (sparkles); 71.2 "I lost this when I was ten"; 73.9 Lily's reaction; 76.2 ring changes hands; 77.69 Lily looks down; 79.3 close on the name tag (blank back, spins to LILY at 80.0-80.5, sparkles 80.35), held to 82.2;
82.1-82.8 loop tail: slow rise, white-out 82.22-82.45, lands on the hook camera and scene, flash fades 82.45-82.8 (HANDHELD 0).

## Unsure / weak spots
- Tag reveal: tag is readable from about 80.45 and fully visible until about 82.3 (about 1.9 s) plus the white-out ramp; the voice says "Lily" at 81.28 (reveal beat 80.7 given in the brief). The back (blank) of the tag shows in every Pim shot before the spin.
- Tail is 0.7 s (flash rise on the tag, then hook scene).
- Hall wide: kids are tiny (head under 16 px) so faces are not flagged; shelves fade into fog, not truly endless geometry.
- Teddy / photo are simple box art; Miss Pim's bun reads like a knit cap from the front (engine hair).
- Max walks behind Lily in the sneak shot and is hidden at times.
- Shop sign + NO QUESTIONS board are hidden (setSigns) in every street shot where they would be cropped.

## New lessons
- Sign and board visibility switch (setSigns): a sign that is only partly in a close street shot is hidden for that shot rather than re-framed.
- A prop posed by math at a hand's world position (handPos + showAt, facing the camera) avoids guessing local rotations for flat items (card, photo, drawing) and keeps them upright.
- Shelf uprights must not land on label positions: space uprights between box columns (z = 2 + 6k for boxes at odd z).
- Cameras for a side two-shot must stay inside the aisle: behind a shelf unit the shelf boxes fill the lens (ep30 laugh shot).
- A held prop with its origin already at the hand needs local position (0, 0, 0): the hand node already sits 0.74 down the arm (suitcase flagged 0.78 away).
- HANDHELD is a global that persists: set it in frameReset and override per shot (loop tail 0).
- Instanced shelving (one InstancedMesh per kind, ~9000 boxes) renders fine; skip casting shadows for it.
