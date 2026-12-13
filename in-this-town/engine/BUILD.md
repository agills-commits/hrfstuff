# Building an episode (builder agent guide)

Repo root: /home/user/hrfstuff/in-this-town . Episode dir: episodes/<ep>/ . Already there: script.txt (locked), voiceover_kid.wav, line_timings.txt (start, length, line), words.json (caption timings).

## Read first
1. engine/LESSONS.md (rules from past reviews; follow all of them) and engine/REVIEW.md (what reviewers check).
2. The reference episode: episodes/ep02-naughty-snow/shots.js and audio.py. Copy its structure.
3. engine/core.js for the API: makeChar (o.name, shirt, pants, hair, hairStyle, expr, skin...), c.at/place, c.setExpr, c.hold, poses (walk, walkPath, walkLine, floaty, armsUp, sit, eat, lookUp, crossArms, fist), motion helpers (easeOutBack, easeInOutBack, settle, act, squash), puff, ring, confetti, pigeons, town layout (plaza r15 at origin, main street z 22.5 to 140, houses at x = +-11), cam(p0, p1, l0, l1, u, fov, shake, t), crowdIdle, crowdStreet, setTOD('day'|'sunset'|'night'|'morning'|'interior'), makeInterior, HANDHELD, sign().

## Write
- episodes/<ep>/shots.js: globals SHOTS ([{s, e, f(lt, u, t)}] timed to line_timings.txt so the picture matches each line), PUNCH (beat times for snap zooms), specials (episode-only objects hidden each frame), KEY (caption words to highlight), optional frameReset/afterShot/postDraw. END = last line end + about 0.8 s. Shots cover 0 to END with a hook (first 1.5 s) and a loop tail landing on the hook.
- episodes/<ep>/audio.py: same structure as ep02 (engine/audiolib.py Track: groove, tense, place sfx at beats), run it to write sfx.wav and music.wav. Match the episode's mood.

## Self-check loop (up to 3 rounds)
- Stills: `EP=<ep> node engine/render.js stills <scratch_dir> <t1> <t2> ...` (every ~1.5 s plus every joke beat), then `python3 engine/sheet.py <scratch_dir> <sheet.jpg> 6 220` and LOOK at the sheet; zoom into frames that look off.
- Props: `EP=<ep> node engine/render.js check <END>` must print PROPS OK.
- Fix what you find against LESSONS.md and REVIEW.md, re-render those stills, repeat.
- Use your own scratch dir under /tmp/claude-0/s/244224449225/scratchpad/<ep>/ . Other builders render at the same time: keep still batches modest.

## Do not
- Do not run the full video render or make.sh (the coordinator renders), do not commit or push, do not edit engine/ files or other episodes. If you need a helper, define it in your shots.js.

## Hand back
Write episodes/<ep>/NOTES.md: END value, what each shot shows, anything unresolved, and a "New lessons" list (general rules you learned that other episodes should follow; one line each). Then report END, status and the new lessons.

## Faces behind captions (automatic)
`render.js check` now also prints `FACE UNDER CAPTION: <name> <t0>s to <t1>s` for any named character whose face sits behind the caption word. This was the most common review failure on Eps 4 to 6. Clear every line that lasts more than a few frames, or that falls on the line where that character is the subject. A one-frame flag in a chaotic crowd shot is fine. Name every character who matters with `makeChar({ name })`, or the check can't see them.
