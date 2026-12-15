# Lessons (read before building any episode)

Every review finding that could happen again becomes a rule here. Builders read this first; the loop adds to it after each episode.

## Voice and sound words
- Voice: from Dec 14, 2026 every NEW episode uses the B2 channel voice: engine/get_voice.sh once, then engine/tts2.py with defaults (one *stressed* word per sentence in script.txt), even when the narrator is a girl. Episodes made before keep the old am_puck voice. To re-voice a built episode without moving it, run tts2.py with TTS_KEEP_STARTS=<copy of its old line_timings.txt>.
- Script words in capitals (HI MOM, PUPPY) are spoken as words and captioned in capitals. Avoid sibilant pile-ups across a word gap ("sheets sprint", "lists just"): the voice swallows the plural s.
- Sound words (Hic, Achoo, Squeak, Splat, Pop, Burp, Boo-as-a-sound) are never narrated or captioned. Write them in script.txt in brackets, [Achoo.], so tts.py and words.py skip them, and place a real sound in audio.py at that beat. engine/sfxwords.py converts an already-voiced episode.
- A pop-up word on screen (ACHOO!, SQUEAK!) is fine; it is the voice reading it that sounds wrong.

## Text and captions
- Captions sit at 64% down the frame (band 57.5% to 71%). Keep faces and key action out of that band: aim cameras so heads sit around 35% to 50% down.
- Every sign in the world must be fully in frame and readable whenever it is on screen: not clipped by the edge, not covered by props, clouds, snow or characters. sign() auto-fits text to the board; check it in stills anyway.
- Caption words come from script.txt (words.json); never retype them.

## Props and sets
- Held props go in a hand: `c.hold(prop, 'R' | 'L')`. If a prop must be placed by math, put its origin at the hand. `node engine/render.js check <dur>` fails the build on any floating prop.
- Rooms inside the town scene: register them with `makeInterior(x, z, w, d)` so the town grass is hidden while the camera is inside, and keep floors at y >= 0.02.
- The moon and sun disk are not placed by core: position them relative to the camera in afterShot (see ep02 afterShot), or they sit at the town centre as giant balls.
- Lamp-post road tiles and crowd walkers block close shots: swap tiles near the action and call clearNear(x, z, r).
- Hide held props while a character's scale is below about 35% (teleport or pop effects), or the prop check flags them; reset prop visibility in frameReset. (Ep 5)
- A room you shoot both ways needs a front wall; an open front shows the void on a reverse shot. (Ep 5)
- Rotate big spheres (moon, planet) so the texture pole is not under the camera; poles pinch into streaks. (Ep 5)
- Register off-town sets (moon, space) with makeInterior; the footer resets ground.visible after afterShot. (Ep 5)
- Measure Kenney assets (Box3 or raycast) before placing people near them. Plaza fountain: solid 2.7 m centre jet, water ring r 1.25 to 1.85, surface y about 1.0. (Ep 5)
- A stem prop (flower) held in a hand needs about PI rotation on x, or it points back up the arm. (Ep 6)
- Turn off default decor that contradicts the episode rule (no flowers in a no-flower town). Index seed arrays with ((i % N) + N) % N. (Ep 6)
- Plaza lamp posts sit at r = 15.6 (keep cameras away from r 14 to 17); street gardens reach x = +-7.75; distant building signs clip at frame edges, so show them only when needed. (Ep 4)
- A sign that slides off-frame in one fast shot can simply be hidden for that shot. (Ep 4)
- Real magnifying glass: a scaled copy behind the lens with clippingPlanes in a cone from the camera through the rim (renderer.localClippingEnabled, update in afterShot). Stepped growth helper sizeAt() for size gags. (Ep 4)

## Camera
- 9:16 is narrow: at fov 50 the horizontal view is only about 29 degrees. Two subjects fit only if they are within about 12 degrees of each other from the camera: pull the camera back rather than widening fov.
- Looking down +z, +x is screen-LEFT. Check which side things land on.
- Never put the camera inside a character, counter, booth, post or roof; check the sightline from camera to subject for anything in between (counters, awnings, other characters' heads).
- PUNCH zooms (now easing back out) still crop the edges for about a second: keep signs and faces away from the frame edges at punch times.
- Night and dusk shots need fill light (a point light near the action) and slightly emissive snow or ground, or subjects go muddy.
- Two people at very different heights: keep the camera level with the lower face and pull back to about 10 m. (Ep 5)
- Check camera sightlines against street houses (x = +-11, about 6.5 wide); a camera at x 8.6 is inside a house. (Ep 5)
- No sideways camera move in a shot that holds a sign near the frame edge. (Ep 5)
- Upside-down characters: aim the camera about 0.4 to 0.5 m below the face so it sits at 40 to 50%. Camera roll goes in afterShot (handheld lookAt wipes a roll set in the shot). (Ep 6)
- Ramp HANDHELD to 0 at t = 0 and t = END so the loop frame matches. (Ep 6)
- No PUNCH zoom in shots whose subject is a sign. Signs off the look point need FOCUS on them. (Ep 6)
- Before a close-up from a 'who + forward * d' formula, check nobody stands in front of the subject; pick front-row subjects. (Ep 6)
- Filter instanced particles by distance to the final camera in afterShot so nothing passes through the lens. (Ep 6)
- Horizontal half-width at a distance: tan(vfov/2) * 0.5625 * d (about 0.24 * d at fov 46). Check every subject and sign against it. (Ep 4)
- A sign or readout beside a character: frame from the far arm to the far edge of the plate. (Ep 4)
- Tiny or low-angle subjects: aim the look point at them so they sit above the caption band. (Ep 4)
- Hide crowd members within about 1.3 units of the final camera in afterShot. (Ep 4)

## Story on screen
- At every line, whoever or whatever the narration names must be on screen and readable at that moment (Ruby when "Ruby", the cocoa when "cocoa", the plow when "plows honk").
- A joke line needs its visual payoff on that line, not after it ("the whole sky" = snow over the whole square, visibly).
- Hook: the first 1.5 s shows the rule's payoff instantly, readable from frame 0.
- Loop: the last ~1 s rises, flashes white briefly (0.25 s up, 0.25 s down) and lands exactly on the hook camera and pose, using the same hook function with t - END.

## Motion
- No linear snaps: use easeInOutBack (wind-up + overshoot) for big actions, easeOutBack for pops and landings, settle() for wobble after impacts, squash() on landings, act(c, poseA, poseB, k) to blend poses.
- Characters that stand still for more than ~1.5 s need some motion (head tilt, arm shift, expression change).
- Flip a character between floor and ceiling by rotating about the body centre, not the feet. (Ep 6)
- In close-ups with raised or hugging arms, check no hand crosses the face from the camera side. (Ep 6)

## Music
- Every episode uses the channel theme: `t.theme(t0, t1)` from audiolib as the main bed. `tense()` only for scary or suspense beats. Never copy other creators' audio.

## Effects (engine/fx.js)
- Always use engine/fx.js for effects (pop-up words, sounds, magic, impacts, weather). Never hand-roll particles, puffs, rings or text pop-ups in shots.js; the library is deterministic, cheap, laid out and tuned for Look v2.
- A sound is shown as sound: `fx.sound(t0, 'SQUEAK!', char)` (ripples + pop-up word). Never a coloured gas cloud for a sound (Ep 7's green squeak cloud read as a smell). Gas clouds are only for smells, steam and smoke.
- t0 is the moment of the sound or hit: put the sfx at the same time in audio.py.
- Call character effects (teleport, vanish, appear, transform) inside the shot that shows them, and keep placing the character there as usual; fx handles scale, visibility and held props.
- Pop-ups avoid captions, faces, each other and the frame edges automatically. Don't add your own pop text on top, and keep a pop's anchor on screen (a pop for an off-screen thing gets pushed to the frame edge).
- Effect sizes: size 1 suits a character 4 to 7 m from the camera. In a close-up use size 0.6 to 0.8; a huge flash or ring in a close-up whites out the frame at night (bloom).

## Look v2 (cinematic post, Roblox-style characters)
- Hair must fit the head (fixed in core.js Dec 13): the cap no longer overhangs the face, crown tufts stay off the forehead, and the fringe hugs the forehead and ends above the eyes. Don't add hair pieces that jut out in front of the face plane (z > 0.28 in head space); the owner sees it as hair clipping into the face, especially from high cameras.
- Never put a // comment in the middle of a long one-line statement: everything after it on that line is lost. Use /* */.
- Depth of field is on by default and focuses on the camera's look point. Close-ups get a soft blurred background for free; wide shots stay sharp.
- Shoot more medium close-ups: camera 2.5 to 4 m from the face, fov 35 to 45, face filling about a third of the frame width and above the caption band. Aim for at least 4 in 10 shots like this. Wide shots are for reveals and geography.
- A sign that must be read has to be in focus: look at it, or set `FOCUS = V([x, y, z])` on it, or lower `DOF` (0 = off) for that shot. All three reset every frame.
- Faces have a soft key light that rides with the camera (stronger at night), so night close-ups no longer go dark.
- Bloom glows lamps and windows at night and sunset only. Force it with `BLOOM = 1` in a shot if a day shot needs a glow.
- Heads are Roblox-style rounded blocks with a face decal; expressions still switch with `c.setExpr()`. Clothes have a fabric texture and hair has clumps; use `hairStyle: 'neat'` for slick hair with no tufts.
- Low angles (camera at chest height looking slightly up) make hero and reaction moments land; use them on the punchline beats.

## Shadows and silhouettes (Ep 3)
- Living shadows: flattened character copies (one axis 0.02) with one flat material; turn off real shadow casting for those characters. Fewer, longer shadows beat many overlapping ones.
- In 9:16, wall shadows read far better than ground shadows. Raise wall shadows above a group's heads. Point a ground shadow up-frame.
- Flattening hides motion in the squashed axis: claps in profile, hands over face from the front. Add a flat prop shape (heart) for symbols.
- Shade patches exactly the shadow colour make a shadow vanish in the shade. Window panes in front of the shadow layer let a shadow climb out.
- Disco or light spots: additive blending, plus renderOrder on stacked transparent floor layers.
- Keep interior cameras below the ceiling; put a wall banner only where its own shot faces it.
- Kokoro pronounces a line-opening "So" close to "Though"; avoid starting a line with "So" when it matters.

### Hair hairline (Dec 13, user feedback)
- No cone tufts on the front of the head at all: the jagged dark spikes over the forehead read as broken. The hairline is one smooth band (bottom edge just above the face decal); spiky tufts only on top and at the back.
- Hair in profile (Dec 13, the user's original "hair clipping into the face" report): the old back-hair half-cylinder (r 0.32) sat INSIDE the head's rounded corners (they reach about 0.35 out), so skin poked through the hair in side views with a hair strip down the cheek. The back hair is now a rounded shell (RoundedBox 0.64 x 0.46 x 0.5, z -0.1) just outside the head. Any new hair or hat piece must be checked in a pure side view (hairtest shots 5 to 8).
- Hairline "cat ears" (Dec 14 review): the cylinder fringe (r 0.305) let the face's rounded top corners (they reach about 0.33 at the diagonal) poke through the hair from the front. The fringe is now a rounded box band (0.64 x 0.1 x 0.6, edge r 0.045). Rule: every hair piece that wraps the head is a rounded box at least 0.02 outside the head's box, never a cylinder or sphere sized to the head's half-width.

### Batch ep18 to ep27 reviews (Dec 14)
- Caption band is 57.5 to 71% down the frame. Named subjects sit 35 to 50% down AT the moment their word is spoken; check stills at that exact time.
- Pop-up words go beside a small moving subject, never on it.
- Loop tail: at least 0.7 s, ends exactly on the hook camera (position, look point AND fov), HANDHELD ramps to 0 at both ends, and no time-driven particles or pops in the tail or the first 0.3 s.
- A medal ribbon ends at the neck. To place a prop at a set world pose in a posed hand, compute it from the hand's world matrix instead of guessing local angles.
- No camera inside a house footprint or furniture; a glowing object (moon, sign) needs its emissive and halo cut by camera distance or it blows out at close range.
- Sfx under a narration line: compare word confidences on the mix vs voiceover_kid.wav with faster_whisper; if a word drops, duck the whole sfx track about 12 dB under that line (ep20 audio.py end shows how).
- After a re-voice, keep shot code in the old times and shift it with a per-shot wrapper plus an fx time proxy.
- A PUNCH must end at least 1.1 s before its shot's cut. The footer drops a punch at the cut, so one still easing out snaps in one frame (ep24 at 54.9).
- Sign planes sit 0.02 to 0.03 m off their backing, or they z-fight (ep26 EXIT).
- If music masks a word, duck T.music the same way as the sfx duck above.
- Edge-on turns (a flat sign or a character spinning to face the camera) blend over 3 or more frames, never one.
- Snow and particles: cull them within min(8, look distance + 0.5) m of the camera and cap them at 16 px, so no blob crosses a face or the lens (ep27).
- A held-up sign sized from the gap between the hands balloons as the arms pass horizontal. Use a fixed scale and show the sign only once the hands are above the head (ep26).
- Set a character's pose (head rotation and so on) BEFORE you read a world position off it with localToWorld in the same frame, or the prop aims at last frame's pose and snaps (ep27 dog ball).
- Crowds placed around a giant character: keep their heads clear of its paws and limbs at the key word; check stills at the start, middle and end of the shot (ep25).
- faster_whisper can fail to decode files here (PyAV mismatch, "metadata_errors"): convert to a 16 kHz wav with ffmpeg, read it with the wave module, and pass the numpy array to transcribe().
- Mystery reveals: chimes and music swells must start after the reveal line's words, or duck the music about 8 dB under them; a reveal line masked by its own sting was the top audio fix on Dec 15.
- Never run two Chromium jobs at once (a render plus render.js check or stills): the render's browser can be closed mid-chunk and the whole render fails. Builders check and take stills only while no make.sh is running.

## From the Dec 14 mystery run (ep28 to ep32)
- Reveals: the biggest shot needs the secret at scale AND faces; a far camera with tiny figures scored low every time. Fill about half the frame height and keep faces above the caption band by lowering the look-at y.
- Crowds in 9:16: line them up in depth toward the landmark and let each member turn to face camera on arrival; a row across the frame is too wide.
- A horizontal bar at hand height (crank, rail) crosses the face in front cameras: raise the camera above it or go 3/4 side.
- Translucent beam cylinders wash the frame milky when the camera is inside or close: turn them off in close shots and let a lamp plus sparkles carry the moment.
- DOF blurs close faces into dots: DOF 0 to 0.15 when the face is the point.
- A wiping or reaching arm must be on the camera side; if you mirror the camera, keep the same arm (mirroring and switching arms cancel out).
- PointLight 50+ blows out stone and kids; for towers and lanterns use 5 to 15 plus a flat additive halo behind the object.
- Partly cropped background signs break the on-screen text rule: hide the sign for that shot or frame it fully.
- Mirror text: draw the word on a canvas with translate(w,0) scale(-1,1); a reflection is a second char with scale.y = -s at y = 2*waterY - feetY.
- Pose props by a hand's world position (handPos plus showAt facing camera) for flat items; a prop whose origin is already at the hand needs local position (0,0,0).
- Two identical places far apart with one builder function and a flag (mirror, lit) keeps "same town" exact and cheap; hide the far one except in its shots.
