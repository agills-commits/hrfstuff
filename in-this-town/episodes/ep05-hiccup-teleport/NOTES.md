# ep05-hiccup-teleport: build notes

END = 68.6 (last line ends 67.85, plus a 0.75 s loop tail). Render: `engine/make.sh ep05-hiccup-teleport 68.6`.
Narrator: Nia (voiceover_kid.wav). Audio: `python3 audio.py` writes sfx.wav and music.wav. The music bed is the channel theme (Track.theme), with tense() under "Nobody wanted to laugh".

## Sets (episode-only, in shots.js)
- Barber shop (x 300, z 0), stranger's bathroom A with the dry tub (x 330, z 0), pink bathroom B (x 360, z 0), dining room with a front wall for reverse shots (x 300, z 32 to 53), principal's office (x 340, z 40). All of them are built with room() and registered with makeInterior, so the grass is hidden indoors.
- Moon: a grey sphere of radius 400 at (900, -400, 900). It is registered as an interior so the town ground is hidden there. Town and clouds are hidden in moon shots, the core moon disk is hidden, and Earth is placed relative to the camera in afterShot. The town moon and sun disk are also placed relative to the camera in afterShot.
- Plaza wedding (arch, chairs, NO SODA easel with a crossed-out can), mailbox on main street, fountain fill light for the sunset shots.
- Teleport FX: tele() = flash sphere + lilac puff + two rings + yellow sparks. vanish() does the hiccup jolt, then stretches thin and pops. appear() pops in with easeOutBack, drops slightly, then squash(). Held props are hidden while the character is less than 35% scale, which keeps the prop check honest.

## Shots
| time | shows |
|---|---|
| 0-1.5 | HOOK: bathtub guy at the barber with half a haircut. Hiccup jolt at 0.13, POP at 0.45, lands in the dry tub at 0.85 |
| 1.5-3.17 | plaza wide: three townsfolk pop onto lamp posts and the fountain |
| 3.17-3.76 | "See this guy?": tub guy, push in |
| 3.76-5.1 | "Hiccupped at the barber": empty chair, hair on the floor, puzzled barber with clippers |
| 5.1-6.3 | "Half a haircut": high close-up, head turning to show both halves |
| 6.3-8.15 | "stranger's bathtub": stranger (bathrobe, shower cap, towel) walks in shocked; he waves awkwardly. He stays dressed and caped, tub dry |
| 8.15-9.96 | wedding at the plaza with the NO SODA sign |
| 9.96-10.95 | groom sneaks a soda sip, hiccup, pop (bride shocked) |
| 10.95-13.02 | groom pops onto the clock tower roof, arm up for "I do"; camera pulls back to the clock face |
| 13.02-14.62 | man stuck on a plaza lamp post; wide as his wife yells BOO; pop |
| 14.62-15.22 | he lands at his own front door, relieved |
| 15.22-17.55 | mailman walks up the road; reverse angle reveals the gorilla mask; man on the mailbox screams and pops |
| 17.55-21.96 | Grandpa's rule (arm up); jazz-hands joke with two straight-faced relatives; a relative cracks up, hiccups, pops |
| 21.96-25.27 | Nia waves "My name is Nia"; deadpan with Grandpa joking behind her; arms cross on "Not once" |
| 25.27-29.57 | Mom carries in the turkey; whole family (12 at a long table); glide down the table; close on the small turkey |
| 29.57-32.89 | Grandpa stands up (easeInOutBack) and asks the turkey joke |
| 32.89-34.38 | track along straining faces (tense music) |
| 34.38-36.86 | Uncle Ray sips milk, then snorts it out of his nose (spray + puff) |
| 36.86-38.43 | everyone laughs; Nia deadpan |
| 38.43-43.12 | Mom pops into the fountain (sunset, splash); Dad pops into the principal's office (tiny chair, napkin, drumstick; nameplate PRINCIPAL) |
| 43.12-46.32 | Ray pops onto the moon, still holding his milk, Earth in the sky |
| 46.32-49.66 | only Grandpa and Nia left; Nia chugs a soda, hiccup, pop |
| 49.66-51.86 | bathroom A (meets bathtub guy, who waves); pink bathroom B |
| 51.86-55.69 | fountain: Nia yells BOO, Mom pops home; office: BOO, Dad pops home |
| 55.69-59.35 | moon: Nia arrives, yells boo, Ray screams with a slow moon jump and floating milk, both scream |
| 59.35-60.7 | both pop off the moon and land at home |
| 60.7-64.23 | group hug; Grandpa offers the punchline; family recoils |
| 64.23-66.55 | Nia close: deadpan, then she laughs (first time ever), hiccup, pop |
| 66.55-67.85 | bathroom A: "Hi again, bathtub guy", both wave |
| 67.85-68.6 | loop: camera rises, white flash (0.25 up, 0.25 down), lands on hook(t - END), the barber frame 0 |

## Checks
- PROPS OK (render.js check 68.6).
- Stills checked at every 0.75 s and at the joke beats. Signs (BARBER, NO SODA, PRINCIPAL) are fully in frame whenever they show, including during punch zooms. The punch at 4.46 was removed because it clipped BARBER.

## Unresolved / for review
- The table hiccup shots (38.43, 40.85, 43.12) are fast (0.4-0.5 s each). Check in motion that each pop reads.
- The relative's vanish at 21.5 and the Nia close-ups (64-66.5) are tight. Mom's shoulder edges into the left of the Nia close-up.
- In the groom sip shot (10-10.9) the bride sits at the left edge.
- The hiccup and pop SFX positions are hand-timed to the pop moments in shots.js. If a pop time changes, update audio.py too.

## New lessons
- A held prop on a character that is scaling to zero (teleport or pop effects) trips the floating-prop check, because the distance is divided by the character's scale. Hide held props while the scale is below about 35%, and reset prop visibility in frameReset.
- A room with an open front cannot take a reverse shot (the void shows behind the subject). Give any room you will shoot both ways a front wall, and keep every camera inside it.
- A sphere's texture pinches into radial streaks at its poles. For big ground spheres (moon, planet), rotate the sphere so the pole is not under the camera.
- The footer resets ground.visible from INTERIORS after afterShot, so hiding the ground yourself does not stick. Register off-town sets (moon, space) with makeInterior.
- Before placing anyone near a Kenney asset, measure it with a Box3 or a raycast. The plaza fountain has a solid 2.7 m centre jet; the basin water ring is at r 1.25-1.85, surface y about 1.0.
- To frame two people at very different heights (one on a lamp post, one on the ground) without a face in the caption band, keep the camera level at the lower face height and pull back to about 10 m.
- Check the sightline to every camera position against street houses (x = +-11, about 6.5 wide). A camera at x 8.6 sits inside a house and renders a solid wall.
- Keep the camera from moving sideways during a shot that holds a sign near the frame edge: the move pans the sign out of frame by the shot's end.

## Review round 1 fixes
- 41.22-43.12 office: Dad's chair moved 0.25 m toward the desk. The camera is fixed (HANDHELD = 0 for this shot, reset in frameReset) and aimed between Dad and the desk. FOCUS is set between Dad and the nameplate. Dad holds the drumstick in his far hand so it no longer covers PRINCIPAL. Dad's face and the nameplate stay in frame from 41.3 to 42.9 s, including the punch at 42.46 s.
- 54.08-54.86 office BOO: reframed on Nia and Dad so the nameplate is fully out of frame (it had been clipped at the edge).
- 9.96-10.95 groom sip: pulled back and looked left, so the shocked bride's head is in frame.
- 46.32-48.0 "Only Grandpa and I were left": closer two-shot from the empty side of the table, pushing in, raised above the chair backs.
- 21.96-25.27 Nia intro: look point shifted so Nia is centred.
- New lesson: HANDHELD is not reset by the engine each frame. If a shot sets HANDHELD = 0, set it back to 1 in frameReset.
