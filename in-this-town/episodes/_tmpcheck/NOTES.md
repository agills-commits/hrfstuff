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

## Unresolved / weaker spots
- Gag shadows (shot 4) are readable but not crisp; bent-over silhouettes merge a little with the heads.
- Slow-clap wall shadows (shot 15) are a dense row. The clap motion reads; individual figures less so.
- Cover-eyes (shot 22) is a profile silhouette. It reads, but a front-facing shadow could be clearer.
- The fruitcake push-in briefly puts faces near the caption band around 11.2 s.
- The disco ball close-up (shot 11b) has a plain grey ceiling background.
- Shot 10 shows real sun shadows going a different direction than in shot 9 (sun moved so the heart shadow runs up-frame). The two shots are separate, but a sharp-eyed viewer might notice.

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
