# Ep 7 Squeaky Shoes (opus build): notes

END = 66.5 (last VO line ends at 65.75).
Status: built and self-checked (stills passes, `render.js check 66.5` gives PROPS OK). Not rendered. sfx.wav and music.wav are generated (music uses the channel `theme()`, with `tense()` under the silent stretch, the gasp and the confession).

## Shots
- 0 to 1.5 HOOK: Kai, arms crossed, gives a jealous side-eye (custom green-cheek face decal). His lime sneakers stomp twice with big "SQUEAK!" bursts (the first is already on screen at frame 0). Behind him, Biscuit rides the golden scooter far down the road with its lights flashing.
- 1.5 to 2.46: crane up over the street. Three passers-by squeak.
- 2.46 to 5.95 Baker: the baker under his BAKERY sign, tapping a rolling pin. The camera whips across the road to NEW BAKERY / GRAND OPENING (balloons, a queue, the rival baker waving a tray). Back on the baker for his squeak at 5.16.
- 5.95 to 9.22 Mailman: his dog sits at his feet, then trots to the neighbor, who holds a bone and pets it (hearts). The mailman squeaks twice (8.12, 8.38); the two pops stack above and below the caption band.
- 9.22 to 14.63 Bingo hall: BINGO sign. Grandma and her lookalike sister; the sister hoists the trophy (easeInOutBack) with confetti. A close two-shot shows the identical faces. Then low on Grandma's pink pom-pom slippers stomping a squeak every 0.45 s, craning up to her jealous face under the "DECEMBER / TUESDAY" calendar.
- 14.63 to 18.52 Mayor: medium shot next to our tree, squeak at 14.92. Then the camera pulls back to show two trees over a hill: the next town's tree grows twice (easeOutBack) and dwarfs ours. Squeaks at 16.35 and 17.08, then the mayor shakes his fist.
- 18.52 to 19.45 "Everybody squeaks": wide street, eight squeak pops.
- 19.45 to 24.63 Leo: "Except me" (smug, hand to chest), a wave on "I'm Leo", Biscuit with tongue out and a head tilt, then a low shot of his red sneakers. He hops twice; there is only a dust puff and no pop.
- 24.63 to 30.08 Kai rolls in on the golden scooter: hero close-up with sparkles, lights on (rainbow underglow, headlight, glow light), Kai's HONK at 27.74, then Biscuit rears up and paws the bulb horn four times (HONK pops, the bulb squashes).
- 30.08 to 33.25: every head on the street turns to Leo (staggered easeInOutBack). Then a high angle on a horseshoe of faces bent over his shoes.
- 33.25 to 36.8: shoes close-up as a tumbleweed rolls past ("Nothing. Total silence"). Leo's forced grin. A thought bubble pops up with a tiny screaming Leo inside.
- 36.8 to 39.65: Leo rides the scooter, Kai jogs beside him, one-handed shrug on "It's okay, I guess".
- 39.65 to 40.3: tiny foot lift and a tiny lowercase "squeak" (the first squeak is tiny). The music drops out.
- 40.3 to 42.78: Leo's nervous face. The street gasps (hands up, shock faces). A whip-pan with motion smear from the crowd to his feet.
- 42.78 to 46.63: Leo tiptoes home. The whole street (Kai, baker, Grandma, the sister, mayor, mailman, neighbor and 14 extras) tiptoes behind him. On each of the three squeaks the crowd freezes.
- 46.63 to 50.73 Bedroom: socks (white feet, squeak at 47.74), then bare feet with toes that wiggle, squeaks at 49.62 and 49.95. Biscuit sits on the bed (off frame in most framings).
- 50.73 to 53.81: Leo walks shakily to Kai while the screen dims ("scariest thing"). Two-shot with the scooter between them.
- 53.81 to 58.83: "I'm jealous" (Leo's squeezed-eye face), arms wide at the gleaming scooter, then Kai grins and pushes the scooter toward him.
- 58.83 to 63.17: Leo's quiet shoes with sparkles. Biscuit hops onto the deck (wind-up, arc, squash) and zooms off with lights flashing and three HONKs. Leo and Kai gasp.
- 63.17 to 65.75: Kai's jealous squeaks (big). The mayor behind him gives one small squeak, then throws his arms up at Kai's huge one. Push-in to the hook framing.
- 65.75 to 66.5 loop: rise, white flash, land on `hookKai(t - END)`, the same camera and pose as frame 0.

## Unresolved / for review
- Biscuit in the bedroom sits at a guessed bed height (y 0.62). He is mostly out of frame, but check it in the video.
- The "Want to share it?" shot keeps Kai centred, so the scooter only shows at the bottom-right edge as he pushes it.
- Background extras sometimes sit part-way off the frame edge in wide crowd shots (gasp, bingo crane end). The named subjects are fully in frame.
- The street two-shots at 52 to 57 s are wide-ish. Under Look v2 they could become medium close-ups if the reviewer wants more of those.
- The "NEXT TOWN" sign was dropped because it could not be made readable at hill distance. The hill and the giant tree carry the joke.

## New lessons
- An inline `//` comment added in the middle of a one-line statement chain swallows the rest of the line (it hid the whole bingo hall). Use `/* */`, or put the comment on its own line.
- Overlay pop-ups (SQUEAK/HONK): project the anchor in postDraw (the camera is final there), clamp the whole burst inside the frame, and push it out of the caption band (56.5% to 73.5%).
- Repeated pops from one source must never overlap. Cap each pop's life at the gap to the next pop in the same slot, and stack alternating pops above and below the caption band, or a later burst hides letters of an earlier one ("-QUEAK!").
- Keep stacked pops off faces: use `stack: false` for a character whose face sits just above the band.
- Custom expressions under Look v2 must be transparent decals (no skin fill, no repeat/offset). The face is now a 0.4 plane, not a wrapped cylinder texture.
- Close-ups were consistently too tight on the first pass. In 9:16 at fov 50, a full kid body needs about 3.5 m of distance and a medium shot about 2.5 m. Work these out before placing cameras.
- When a character's feet must read, aim the look point at or below the feet so they land around 45% down the frame; looking at the knees puts the shoes in the caption band.
- Sign shots with Look v2: lower DOF (0.3 to 0.35) on the scene, not only the shot, so a sign on the back wall stays sharp behind a close two-shot.
- Signs on a back wall get covered by the head of whoever stands in front of them from low camera angles. Hang them about 1.2 m above head height.
- Background walkers (crowdStreet) drift into staged scenes. Call clearNear around the action after crowdStreet in every staged shot.
- Wireframe props (a tumbleweed) vanish on dark ground at 720p. Build them from thin solid tori instead.

## Review round 1 fixes
- `sq` and `honk` take `until` (a hard end time for a pop): the hook pops end at the 1.5 s cut and Biscuit's HONKs at 63.17.
- The bingo wide drops the BINGO sign group 0.7 m so the grandmas' heads sit at about 40%. The tree shot is reframed around the mayor (head about 45%).
- Leo's Street B mark is now `LX = 0.2`. In the confession both kids are cheated 0.5 rad toward the camera, and the scooter is parked facing +z between them so it reads in the two-shot.
- There is a new 25.4 hero tracking shot on "Kai". Biscuit is on the bed in frame in 14a/14c and hidden in 14b.
- `render.js check`: PROPS OK, FACES OK.

## Review round 2 fixes
- 13b tiptoe wide: Biscuit now walks 0.75 m behind Leo (not 0.3 in front), and the look point drops to y 0.1. His head is at about 50%, clear of the caption.
- Bedroom: the bed moved to room x 0.9 (world x 400.9 to 403.0). Biscuit sits on the mattress top at y 0.57 (found by raycast) at (401.45, 37.3), so he is no longer floating. He is still hidden in 14b.
- 9a tumbleweed: it now rolls slowly across the whole 1.1 s shot (a ±0.5 m path, DOF 0.45). The camera is pulled back so the shoes sit at about 50%.
- 9c thought bubble: it now sits over Leo's head instead of to the right. In this shot only, Kai and the mayor step 0.6 m out so their hair and hat stay off the bubble.
- HONKs are now at 61.98 (soft, gain 0.22), 62.55 and 62.9, so the loud ones come after the word "honking" (62.1 to 62.52). The visuals match, and audio.py was re-run.
- Gotcha: a `//` comment added mid-line swallows the rest of that line. Use `/* */` for inline notes.
- `render.js check`: PROPS OK, FACES OK.
