# ep03-honest-shadows: build notes

END = 68.1 (the last line ends at 67.32; the loop shot runs 67.32 to END and lands on the hook frame).

Music is the channel theme (`Track.theme`), with `tense()` for the ball drop (33.3 to 34.7) and the melt/hide (49.2 to 54.0). `melody=False` is used under dense narration, and `drums=False` for the quiet crush, rule and sway beats. The dance section is transposed +2.

## Shots
| # | Time (s) | What it shows |
|---|---|---|
| 1 | 0–1.5 | Hook. The DJ grins on the stage and gives a thumbs-up while his wall shadow climbs out the gym window behind him. |
| 2 | 1.5–3.06 | A man waves to his neighbour. His shadow on the garden wall shakes its fist. |
| 3 | 3.06–8.02 | DJ close-up. His shadow slumps, then climbs out the window (easeOutBack jump, easeInOutBack hoist). |
| 4 | 8.02–12.36 | Grandma's fruitcake. The family smiles and gives thumbs-up. Their big wall shadows switch to gagging at 10.7 while the camera pushes in on them. |
| 5 | 12.36–16.08 | Surprise party. The door opens; the guests' wall shadows jump up early (14.25); the guests pop up late. |
| 6 | 16.08–18.35 | Café date. His shadow throws its arms up, her shadow bolts off frame, then she follows. |
| 7 | 18.35–22.73 | Three people at a wall with misbehaving shadows. A cloud covers the sun, the shadows fade, and everyone cheers. |
| 8 | 22.73–25.37 | Push-in on the town sign "NO DISCO BALLS. EVER." It settle-wobbles on the punch at 24.8. |
| 9 | 25.37–28.19 | June waves in a close-up, then an over-the-shoulder shot of Theo dribbling. |
| 10 | 28.19–31.0 | June stands in the tree shade, where her shadow is invisible. She steps into the sun; seen from a high camera, her ground shadow raises its arms around a heart. She scurries back into the shade. |
| 11 | 31.0–34.72 | The coach under the WINTER DANCE banner (front wall). Hard cut to the disco ball dropping in with easeOutBack plus a settle. |
| 12 | 34.72–37.59 | Wide disco shot with spinning light spots, tilting down to the dancers' little floor shadows. |
| 13 | 37.59–40.03 | Theo walks up and says hi. June's radiating floor shadows appear. |
| 14 | 40.03–45.13 | Top-down shot: June's five shadows do the robot, then cartwheels, then form a giant heart. |
| 15 | 45.13–49.22 | The kids turn around. Five shadows on the left wall slow-clap. |
| 16 | 49.22–54.01 | June melts and hides behind the snack table. Her four shadows dance on the wall above it. |
| 17 | 54.01–55.79 | Over June's head, looking down at Theo's floor shadows. |
| 18 | 55.79–57.61 | Theo's shadows form the same heart (top-down). |
| 19 | 57.61–59.99 | June and Theo sway. Their wall shadows do a lift and a flip. |
| 20 | 59.99–63.39 | The principal smiles with his arms crossed. His wall shadow does the worm at floor level. |
| 21 | 63.39–65.83 | Theo close-up: "You're a really good dancer." |
| 22 | 65.83–67.32 | Pull back: Theo's shadow covers its eyes (record scratch). |
| 23 | 67.32–68.1 | Rise, white flash, land on the hook frame (the DJ's shadow climbing out the window). |

## Checks
- `node engine/render.js check 68.1`: PROPS OK. The cake is in Grandma's hand and the clipboard is in the coach's hand; the basketball is free and placed under Theo's hand each frame.
- On-screen text checked in Look v2 stills: WINTER DANCE, NO DISCO BALLS. / EVER., SURPRISE!, CAFE and DJ are all spelled right, fully in frame and in focus. SIGN-FIT auto-shrank two signs (WINTER DANCE 140 to 118, NO DISCO BALLS. 118 to 88); both are readable.

## Review round 1 fixes
- Shot 3: the push-in is shorter and aims lower, so the booth's DJ label stays in frame; FOCUS sits between the DJ and the label.
- Shot 4: smaller push with a lower look point, so faces sit near 45%. Wall shadows are now three separated profile figures raised above the family. gag() bends deeper and clamps a hand over the mouth, and flat splash droplets in the shadow colour spray from each mouth.
- Shot 11: added a lighting truss with coloured can lights and strings of bulbs to the gym ceiling. The ball close-up looks lower, so the ball sits above the caption. DOF is lowered on the coach/banner half.
- Shot 15: three bigger slow-clappers in profile. New profileClap() brings the hands together at chest height.
- Shot 16: the melt cam looks lower, so June's face stays around 45-50%.
- Shot 19: the camera pulls back further and tilts down, so faces clear the caption band and the lift/flip stays fully in frame.
- Shots 22-23: Theo's shadow slides to GX+4.0, turns to face front and covers its eyes with both palms (new coverFront()). Both wall shadows are raised 0.6 so they clear the real kids' heads. The camera re-centres, and June's shadow also appears in the loop's first half.
- `render.js check 68.1`: PROPS OK, FACES OK.

## Review round 2 fixes
- 6.00 s camera pop: the second camera move in shot 3 now starts exactly where the first one ends (G(-4.45, 2.3, -5.75), aimed at G(-4.8, 2.1, -9.45), fov 46). No jump, and the DJ label stays in frame.
- Principal shot (shot 20):
  - Dropped the 62.78 punch.
  - New camera: G(-5.3, 0.95, 3.05) to G(-5.6, 0.95, 2.95), aimed at y 2.35, fov 54 (was 50). The principal is fully in frame with his face about 53% down, and the worm shadow sits below the caption.
  - A basketball hoop on the left wall fills the empty upper half. It shows only in this shot, so it never overlaps the slow-clap shadows.
- Optional fixes:
  - Robot/cartwheel section (40.0-43.9 s): 3 longer shadows 120 degrees apart instead of 5, so the figures no longer merge into a blob. The heart still uses 5.
  - Slow clap: shadows shifted to z -3.1/-0.7/1.7 and the aim moved toward the nearest one. All three are now in frame (the nearest's arms just touch the left edge at the very end).
- `render.js check 68.1`: PROPS OK, FACES OK.

## Unresolved / weaker spots
- Silhouette arms are single straight segments, so cover-eyes and clap poses read through arm placement, not hands.
- Shot 10 shows real sun shadows going a different direction than in shot 9.

## New lessons
- Make "living" shadows as flattened character copies (scale one axis to 0.02) with one flat material, so you can pose them separately from the real character; turn real shadow casting off for those characters.
- In 9:16, wall shadows read far better than ground shadows; ground shadows need a high, near-top-down camera.
- Point a ground shadow up-frame (away from the camera) so it reads as an upright figure and nothing hides it.
- A plain pose rarely reads as a symbol in silhouette; add a flat prop shape (heart, etc.) in the shadow colour.
- Make shade patches exactly the shadow colour so a shadow vanishes inside the shade.
- Fewer, longer shadows read better than many short overlapping ones.
- Keep interior cameras below the ceiling height or the frame renders blank.
- Put a banner on a wall only its own shot faces, or check every camera that can see it for clipping.
- Window panes drawn in front of a wall-shadow layer let a shadow "climb out" through the window.
- Use additive blending for disco or light spots (normal blending looks like confetti), and set renderOrder on stacked transparent floor layers.
- A low camera pitched up keeps floor-level action under the caption band while heads stay mid-frame.
- Flattening hides motion in the squashed axis: show claps and cover-ups with in-plane movement (profile view for claps, front view for hands over the face).
- Wall shadows behind a seated group should be raised above the heads, or the people hide them.
