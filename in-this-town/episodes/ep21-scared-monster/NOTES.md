# ep21-scared-monster: build notes

END = 58.63 (last word ends 57.83 + 0.8 s loop tail). Status: built. `EP=ep21-scared-monster node engine/render.js check 58.63` prints PROPS OK and FACES OK. audio.py run: sfx.wav and music.wav written (reads the /*SFX*/ block in shots.js). No full render, make.sh, or commit.

Sets: Tess's night bedroom at x 400 (tall open-underneath bed, nightstand lamp, moon window, door with hallway, rug); the other kids' room at x 460 (low bed, desk). Cast: Gus (purple monster), Judge (giant green, scale 1.45), Tess, Lily (sister), Mia + Pip (broccoli), Bo (homework). On-screen text: SCARE EXAM (clipboard, wall poster in the 16.3 shot only), PASS (card). All spelled and framed in full in the stills.

## Shots
| time | shows |
|---|---|
| 0-1.5 | HOOK: Gus peeking out from under the bed |
| 1.5-2.91 | low pull-back, Tess swinging her legs, Gus under the bed |
| 2.91-5.2 / 5.2-7.26 | Mia + Pip eating a giant broccoli / Bo doing homework |
| 7.26-9.77 | Tess intro, then Gus waves from under the bed |
| 9.77-12.49 | Gus stands huge next to Tess, trembles |
| 12.49-16.31 | ACHOO, Gus curls up / HA HA, Gus covers his eyes under the bed |
| 16.31-18.17 | SCARE EXAM poster, Gus gulps |
| 18.17-20.78 | sad Tess, Gus trudges to the door with a bundle |
| 20.78-26.09 | practice, MEW roar, claws stuck in blanket |
| 26.09-28.45 | scary face, Lily giggles in the doorway |
| 28.45-32.24 | judge stomps in (thud), reaction, low angle with clipboard |
| 32.24-37.02 | Gus shaking, first try, judge yawns, pencil |
| 37.02-42.33 | whisper, Tess jumps off the bed, scary face |
| 42.33-44.88 | double roar, window rattles |
| 44.88-48.12 | judge falls over, dazed with stars, gets up |
| 48.12-50.51 | PASS card, confetti, Gus cheers |
| 50.51-54.51 | Gus asleep with gold medal, Tess peeks, Gus squeaks |
| 54.51-57.78 | Mia + Pip, then Tess's roar pose with Gus + medal |
| 57.78-58.63 | white-out landing on the hook |

fx: sound (ACHOO, HA HA, MEW, GIGGLE, RAWR, YAWN, ROAR x2, EEK), pop RATTLE/THUD, impact land (thud, jump landing, fall), stars, sparkles, confetti weather, fx.shake. Music: theme, tense for the exit/judge/roar beats.

## Unresolved
- Gus asleep on his side (50.5-53) is small and a little hard to read; the under-bed pose was tuned for clearance, not looks.
- Under-bed shots put his face low in the frame; cameras look at floor level to keep it out of the caption band.

## New lessons
- A character lying under a bed: prone (hips.rotation.x = PI/2, headG.rotation.x = -PI/2) fits a 0.95 m clearance; rolled on his side needs about 0.7 scale.
- Two big characters in 9:16 need 5.5 to 6.5 m of camera distance (fov 50 to 62): put the stage near z = -1 and the camera at z 4.5.
- A held sign must have its face turned to the camera by the hand rotation (prop.rotation.x = -PI/2 - armAngle) and the camera must include the prop's far edge; check the holder's side of the frame.
- Fall-over for a big character: g.rotation.order = 'YXZ', tilt x about the feet and raise y by half the body depth.
- Faces at floor level (under a bed) land in the caption band: aim the look point near the floor so they sit at 45 to 50%.

## Fix round 1 (Opus review)
Judge now faces camera and topples backward (camera [4.4,3.8,4.7] high); blanket is one sheet between his claws; clipboard held low at the entrance, judge shown from 29.58 and walking in (thud moved to 29.0, audio re-run); Lily cut at 27.30; pencil shot recentred; new Tess close-up 41.1 to 42.33; EEK shot reframed (Tess leans further, ripples from his head); medal ribbon ends at the neck, Tess's fist lowered, moon moved to the right of the pane, Gus on "screamed" keeps a shocked face; Tess whispers from the bed; Bo's desk pulled back. New lesson: a big prop held up to the camera (PASS card) needs a smaller scale (0.8) or the stage far back, or it clips at the frame edge.

## Fix round 2 (last)
Shot 29: Tess's lean capped (hips.x 0.7) with head tilted back (headG.x -0.4) so her grin shows over Gus; THUD pop moved to the floor beside the judge; PUNCH at 48.2 removed (PASS card no longer cropped); shot 2 look point raised to y 0.5/0.6 (Tess's head in frame; higher pushes Gus's face under the caption); finalPose near arm swung outward (armR z 2.2) so the medal is clear, shared with the loop tail so the last frame still matches frame 0. check prints PROPS OK and FACES OK.
