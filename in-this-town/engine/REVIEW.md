# Review checklist (frame review and video review)

Give this list to every reviewer agent, together with the episode's script.txt, line_timings.txt and words.json.

## Automatic checks run first (engine/make.sh prints them)
- `PROPS OK` or `FLOATING PROP: <name> at <times>` from `node engine/render.js check <dur>`
  (every held prop must sit at a hand; set `prop.userData.free = true` only for props that are meant to fly).
- `FLICKER OK` or `FLICKER: <from>s to <to>s` from `engine/flicker.py`. Advisory: inspect each flagged moment in a strip.

## What reviewers look at
- Stills (contact sheet) for framing and text.
- Motion strips from `engine/strips.py <mp4> <dir>`: 8 consecutive frames every 2 s, plus strips at
  every flagged flicker time. Flicker, floating props and popping only show across consecutive frames.

## Checklist, in priority order
1. **On-screen text:** every caption word spelled exactly as in the script and fully visible; every sign
   in the world fully readable when on screen (not clipped by the frame edge, a prop or snow).
2. **Props really held:** a hand visibly grips every held object; nothing hovers or sticks to a head or body.
3. **No flicker or glitches:** floors, walls and shadows stay solid across consecutive frames; no grass
   showing through indoor floors; no giant objects in the sky (moon, sun disk) in the wrong place.
4. **Picture matches the line:** whoever or whatever the narration names is on screen and readable at that moment.
5. **Framing:** subjects not hidden or cut off, camera never inside a character or object, faces not
   covered by the caption band (64% down the frame).
6. **Motion quality:** moves ease in and out, big actions have a small wind-up, nothing snaps or stops dead.
7. **Hook and loop:** the first 1.5 s grabs; the last second lands cleanly back on frame 0.
