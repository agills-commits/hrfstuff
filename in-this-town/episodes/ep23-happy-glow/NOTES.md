# Ep 23 Happy Glow (builder notes)
END = 56.64. Status: built, `render.js check 56.64` prints PROPS OK and FACES OK. No full render / make.sh run, nothing committed.
Files: shots.js, audio.py (sfx.wav + music.wav written; theme bed, tense() 28.5-36.5 for the blackout).

## Shots (all timed to line_timings.txt / words.json)
Set: twilight plaza (setTOD night, hemi raised); stage at x 16.2 on the east side of the plaza (audience faces +x, performers face -x); banners SPELLING BEE and TOWN PARTY on the stage frame; string lights; blackout = lamps/windows off + moon.
1 hook 0-1.5 glowing line-up (baker, mailman, Grandma disco, dark Noah, dog) | 2 glowing crowd | 3 baker orange | 4 mailman blue | 5 Grandma disco (hue-cycling aura, sparkles) | 6 dog glows on "walk" (9.08) | 7 Noah dark among glowing crowd | 8a/b Noah strains, nothing | 9a/b pizza slice, "flicker" fizzle | 10a/b trampoline, dizzy (stars) | 11a/b SPELLING BEE stage wide + trophy close | 12a whisperers | 12b Noah beside a broken lamp (ZZT) | 13 TOWN PARTY wide, confetti | 14a CLICK at 27.30 + flickers | 14b blackout 28.5 | 15a-c panic, worried faces, dark wide (nobody glows) | 16a/b Grandma on stage, glasses drop (34.34) | 17 groping | 18a crawl | 18b found them | 18c glasses on her face (39.28) | 19a laugh | 19b hug | 20a/b Noah glows gold (42.18, screen flash) | 21a baker / 21b mailman lit by gold, not glowing | 21c Noah gold hero | 22 whole town flooded gold | 23a lights back 47.54 | 23b cheer + confetti | 24 Grandma disco again | 25a/b Noah happy, plain | 26 Noah gives kid a cookie, both glow | 27 loop rise/white flash onto hook.
Glow system lives in shots.js: outline shells (back-face additive) + faint body tint + halo sprite + up to 3 coloured point lights per frame; Noah's finale adds a solid gold body tint so the green shirt reads gold. No gas clouds for sounds (fx.sound / fx.pop only).

## Unresolved / watch in review
- Hook is a bit small and soft (wide line-up); baker glow is toned down there so it does not blow out the white shirt.
- Wide party/stage shots have a few glowing crowd backs in the foreground (intended, no named faces).
- 46-47 s "whole town" flood is very bright by design; faces are washed there.
- Crawl (37-38 s) is a hunched plank-style crawl (no knees on the rig).
- Dog gag is only the "walk" line (dog glows yellow, tail wag, jump); dog does not appear later.

## New lessons
- Shared cloth materials (cloth cache) mean you cannot tint one character's body with emissive: add per-character additive shell meshes (back-face outline + 1.02 scale tint) instead, skipping cone/torus/plane parts and keeping the head front untinted.
- Additive gold on a green shirt turns lime: use a solid (normal-blend) tint overlay on the body for a true gold glow.
- Glow halos and lights must be placed in afterShot (after the final camera), and everything glow-related reset every frame.
- Additive glow + Look v2 bloom whites out fast: keep halo opacity ~0.2, point-light intensity ~7 per char, BLOOM ~0.5, and gold flood lights <=100 for close-ups.
- With the camera looking down -x, screen-right is -z (down +x: screen-right is +z); aim at the subject centre or it lands at the frame edge. Characters face +z at ry 0: facing +x is ry PI/2, -x is -PI/2.
- Put the stage so a camera can stand 9-13 m back (stage beyond the plaza edge, camera between fountain and stage) and raise the stage cameras to ~3 m so heads of the stage cast sit near 45-50%, not in the caption band.
- Hug/handover scenes read best from a side-on camera perpendicular to the line between the two characters; a camera along the line makes them overlap.
- Keep podiums and props out of crawl paths and out of the side-camera sightline (a podium at the camera side blocked Grandma).

## Fix round 1 (done)
Grandma's face glasses hidden 34.34-39.28 (set in afterShot) and the fall starts at her face; whiteout 45.7-47.9 toned (goldL 70-120, hemi 0.45, flash 0.05, aimed at Noah, front crowd hidden); crawl camera tracks Noah and glasses show; 18b banner hidden; cookie handoff at 55.12 from a profile camera; dog barks moved to 9.45/9.68 (gain 0.5), sparkle 9.4, dog glow lowered; blackout darker (hemi 0.36, sun 1.2, lit 7); 15b both faces in frame; 19a is a 3/4 close-up of Grandma with a big HA HA!; hook pushed in 2 m with softer baker/Grandma glow; power-down and zap sfx -25%; confetti capped below the banner (top 3.6). Check: PROPS OK, FACES OK. Skipped nice-to-haves: warm rim on baker/mailman, bigger fizzle.
Extra lesson: afterShot gets the time argument only if declared `afterShot(t)`; a podium beside the action ends up in side-camera sightlines, put it on the far side of the stage.

## Fix round 2 (done)
- 2.25 s white blob: caused by crowd[5], an edge-of-frame extra in shot 2 whose glow shells bloomed (BLOOM on) into a one-frame blob (found by toggling halos/lights/sparkles/bloom/each crowd member). crowd[5] is now hidden in shot 2; afterShot also drops glow from crowd members off-screen (|ndc x| > 1.12) and keeps edge-of-frame ones (|x| > 0.8) from getting a point light. Stills 2.17 to 2.33 clean.
- Cookie handover (shot 26, 54.06 to 55.94): 54.7 to 55.0 Noah steps in and reaches (right arm forward + slight inward z) while the kid's left arm rises from low; hands are 0.11 apart at 55.0, cookie swaps at 55.12 (0.07 from Noah's hand, about 0.12 from the kid's), then Noah's arm lowers over 0.2 s (eased).
- Payoff/loop: shot 26 now ends at 55.94 (glow holds ~0.7 s, "happy" 55.36 to 55.84 lands on glowing Noah). Tail (55.94 to 56.64, 0.70 s) starts the flash on its first frame (0.25 up to 1 over 0.22 s, down over 0.25 s), camera rises and lands on the hook camera at lt 0.47 and holds 0.23 s. Last frame vs frame 0: mean abs diff 4.6 (one frame of motion is 8.3). Loop whoosh moved to 55.94.
- "walk" (9.06): audio.py ducks music -18 dB and sfx -12 dB from 9.0 to 9.5 (50 ms ramps), sparkle moved 9.4 to 9.5. faster_whisper small.en on voice + 0.2 music + 0.85 sfx (7.5 to 10.5 s): "walk," p = 0.65 (word 9.06 to 9.40), the other words 0.97 to 1.0. Voice untouched.
- Extras: falling glasses scaled to 0.9 (was 1.5, about 1/1.7); shot 13 confetti top 3.6 to 3.0 (below the camera) so it stays off TOWN PARTY at 25.67 to 25.83; shot 22 sparkles lowered (y 2.2, size 1.1) so they stay off the banner at 47.0 (banner still pale under the gold flood, readable); Grandma close-up 35.5 to 36.3 widened (fov 38 to 44, camera 0.8 m back) so the hat is whole.
- New lessons: a one-frame white blob under BLOOM is usually an off-screen additive shell/halo/light on an edge extra: toggle each source at that frame, and hide edge extras. Hold the loop camera still for the last ~0.25 s and measure last frame vs frame 0 with stills.
