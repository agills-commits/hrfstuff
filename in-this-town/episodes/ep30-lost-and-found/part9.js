// ===================== shots 22 to 45: the back room =====================
function inHall(fx_ = [0, 2, 8], i = 22) { beamOn(false); hallLight(fx_); lamp(lampA, 'H', 0, 3.2, Math.max(2, fx_[2]), i, 0xffc27a, 20); }
function beamOn(on = true) { heroBox.beam.visible = on; }
const LB = { x: -3.65, z: 13 }; /* the LILY box on the shelf */
function lilyBoxOnShelf(on) { const h = heroBox.lily; h.b.visible = h.lab.visible = h.tape.visible = on; }
const KZ = 11.8; /* where Lily and Max stand behind the opened box */
function openBoxScene(t, lilyX = -1.65, maxX = -2.45) { lilyBoxOnShelf(false); beamOn(false); floorBox.visible = true; floorBox.position.set(HX - 1.9, 0.05, 13.0); floorBox.rotation.y = 0;
  place(lily, 'H', lilyX, 0, KZ, 0.05, KID); place(max, 'H', maxX, 0, KZ + 0.2, -0.1, KID); lily.setExpr('happy'); max.setExpr('smile'); idle(max, t, 0.8, 1); idle(lily, t, 0.6); ponySwing(lily, t); lamp(lampB, 'H', -1.9, 1.6, 13.0, 18, 0xffe0a0, 8); }
function boxCam(u, zoom = 0) { CM('H', [-0.8, 1.5, 16.9 - zoom], [-0.8, 1.5, 16.4 - zoom], [-1.35, 1.35, 12.3], [-1.35, 1.35, 12.3], u, 54); }
const PIMD = [0, 0, 0.9];
const SHOTS_C = [
  /* 22. It was bigger than the shop 37.43-39.4 */
  { s: 37.43, e: 39.0, f(lt, u, t) { inHall([0, 2, 8]); lamp(lampB, 'H', 0, 2.4, 3, 20, 0xffc27a, 12); place(lily, 'H', 0.6, 0, 2.5, 0.05, KID); place(max, 'H', -0.6, 0, 2.7, -0.05, KID); lily.setExpr('shock'); max.setExpr('shock'); lookUp(lily, 0.35 * ease(SPOT(t, 37.7, 38.4))); lookUp(max, 0.4 * ease(SPOT(t, 37.8, 38.5))); ponySwing(lily, t);
      CM('H', [0.1, 1.45, -1.9], [0.1, 1.55, 0.0], [0, 3.4, 30], [0, 4.6, 36], u, 55); } },
  /* 23. Bigger than the whole town 39.4-41.17 (the big wide) */
  { s: 39.0, e: 41.17, f(lt, u, t) { inHall([0, 2, 12], 26); const dd = 0.5 + (t - 39.0) * 1.2; walkZ(lily, 'H', [[-0.95, 15.5], [-0.95, 40]], dd, 0, KID); walkZ(max, 'H', [[-0.05, 15.2], [-0.05, 40]], dd, 0, KID); lily.setExpr('shock'); max.setExpr('shock'); lily.headG.rotation.x = -0.3; max.headG.rotation.x = -0.3;
      CM('H', [0.2, 2.2, 1.2], [0.2, 5.0, 1.2], [0, 11.5, 90], [0, 15.5, 90], u, 62); } },
  /* 24. every box had a date on it 41.17-42.4 */
  { s: 41.17, e: 42.4, f(lt, u, t) { inHall([0, 2, 7], 28); CM('H', [-0.2, 1.45, 2.4], [-0.2, 1.45, 10.0], [-3.2, 1.25, 4.6], [-3.2, 1.25, 12.0], u, 46); } },
  /* 24b. kids look up at the boxes 42.4-43.49 */
  { s: 42.4, e: 43.49, f(lt, u, t) { inHall([-1, 2, 8], 24); place(lily, 'H', 0.45, 0, 9.0, -2.1, KID); place(max, 'H', -0.75, 0, 8.5, -2.1, KID); lily.setExpr('shock'); max.setExpr('happy'); lookUp(lily, 0.5); lookUp(max, 0.4); idle(lily, t, 0.5); idle(max, t, 0.5, 2); ponySwing(lily, t);
      CM('H', [-2.6, 1.55, 5.4], [-2.6, 1.55, 5.7], [-0.1, 1.5, 8.7], [-0.1, 1.5, 8.7], u, 44); } },
  /* 25. a hundred years ago 43.49-45.74 */
  { s: 43.49, e: 45.74, f(lt, u, t) { inHall([-1, 2, 7], 28); CM('H', [0.6, 1.35, 4.6], [-0.4, 1.3, 5.3], [-3.2, 1.15, 7.0], [-3.2, 1.15, 7.0], u, 44); } },
  /* 26. next year 45.74-47.28 */
  { s: 45.74, e: 47.28, f(lt, u, t) { inHall([1, 2, 7], 28); fx.sparkles(46.62, [3.1, 1.3, 7.0].map((v, i) => i === 0 ? v + HX : v), { size: 0.9, n: 14, life: 1.0 }); CM('H', [-0.6, 1.35, 4.6], [0.4, 1.3, 5.3], [3.2, 1.15, 7.0], [3.2, 1.15, 7.0], u, 44); } },
  /* 27. Max found a box 47.28-48.4 */
  { s: 47.28, e: 48.4, f(lt, u, t) { inHall([-1.5, 2, 11], 24); place(max, 'H', -2.0, 0, 11.5, 0.15, KID); place(lily, 'H', -0.8, 0, 11.2, -0.1, KID); const k = ease(SPOT(t, 47.5, 47.95)); max.armL.rotation.z = -1.5 * k; max.headG.rotation.y = 0.5 * k; max.setExpr('grin'); lily.setExpr('happy'); lily.headG.rotation.y = 0.5 * k; idle(lily, t, 0.5); ponySwing(lily, t); beamOn(true);
      CM('H', [0.6, 1.55, 16.0], [0.4, 1.55, 15.6], [-1.4, 1.4, 11.3], [-1.4, 1.4, 11.3], u, 54); } },
  /* 28. a box with my name on it 48.4-50.44 */
  { s: 48.4, e: 50.44, f(lt, u, t) { inHall([-2, 2, 12], 30); beamOn(false); lamp(lampB, 'H', -1.8, 2.8, 12.6, 28, 0xffe0a0, 8); fx.sparkles(49.0, [-3.0 + HX, 2.3, 13.6], { size: 0.45, n: 8, life: 0.9 }); CM('H', [-0.8, 1.4, 9.8], [-1.3, 1.35, 10.9], [-3.2, 1.05, 13], [-3.2, 1.05, 13], u, 44); } },
  /* 29. teddy bear 50.44-52.3 */
  { s: 50.44, e: 52.3, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t); lily.armR.rotation.z = 2.3 * easeOutBack(SPOT(t, 50.6, 51.1), 1.2); lily.armR.rotation.x = -0.2; lily.setExpr('happy'); boxCam(u);
      if (t > 50.6) { const hp = handPos(lily, 'R'); showAt(teddy, hp, 2.0, [0, 0.5, 0.0]); } } },
  /* 30. library card 52.3-54.08 */
  { s: 52.3, e: 54.08, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t); lily.armR.rotation.z = 2.3; lily.armR.rotation.x = -0.2; lily.setExpr('shock'); boxCam(u);
      const hp = handPos(lily, 'R'); const pop = easeOutBack(SPOT(t, 52.35, 52.75), 1.6); showAt(cardM, hp, 2.1 * pop, [0, 0.4, 0.0]); } },
  /* 31. a drawing I hadn't made yet 54.08-55.97 */
  { s: 54.08, e: 55.97, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t); lily.armR.rotation.z = 2.3; lily.armR.rotation.x = -0.2; lily.setExpr(t < 55.0 ? 'nervous' : 'shock'); boxCam(u);
      const hp = handPos(lily, 'R'); const pop = easeOutBack(SPOT(t, 54.1, 54.5), 1.6); showAt(drawingM, hp, 1.6 * pop, [0, 0.5, 0.0]); } },
  /* 32. photo of Grandma's ring, on a very old hand 55.97-59.76 */
  { s: 55.97, e: 59.76, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t, -1.75, -2.6); lily.armR.rotation.z = 2.3; lily.armR.rotation.x = -0.2; lily.setExpr(t < 58.0 ? 'nervous' : 'shock'); CM('H', [-0.7, 1.55, 16.9], [-0.9, 1.55, 15.6], [-1.35, 1.4, 12.3], [-1.3, 1.5, 12.2], u, 54);
      const hp = handPos(lily, 'R'); const pop = easeOutBack(SPOT(t, 56.0, 56.4), 1.6); showAt(photoM, hp, 1.8 * pop, [0, 0.55, 0.0]); fx.sparkles(57.32, [hp.x - HX + 0.0, hp.y + 0.55, hp.z], { size: 0.5, n: 8, life: 0.8 }); } },
  /* 33. Behind us, a voice said 59.76-61.5 */
  { s: 59.76, e: 61.5, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t, -1.75, -2.45); lily.setExpr('shock'); max.setExpr('shock'); lily.headG.rotation.y = 0.5 * ease(SPOT(t, 60.5, 60.9)); max.headG.rotation.y = -0.4 * ease(SPOT(t, 60.5, 60.9)); lily.armR.rotation.z = 0.3; lily.armR.rotation.x = -0.6; lily.armL.rotation.x = -0.4; lily.armL.rotation.z = -0.2;
      boxCam(u); } },
  /* 34. You found it early this time 61.5-63.43: they turn, Miss Pim far at the door */
  { s: 61.5, e: 63.43, f(lt, u, t) { hallBack.visible = true; inHall([-1, 2, 8]); openBoxScene(t, -1.75, -2.45); const k = ease(SPOT(t, 61.6, 62.4)); lily.g.rotation.y = Math.PI * k; max.g.rotation.y = Math.PI * k * 0.97; lily.setExpr('shock'); max.setExpr('shock'); lily.headG.rotation.y = 0; place(pim, 'H', 0, 0, 1.2, 0, PIMS); pim.setExpr('smile'); pim.armR.rotation.x = -0.15; lamp(lampB, 'H', 0.3, 2.6, 3.6, 36, 0xffd9a0, 14);
      CM('H', [-0.9, 1.6, 16.8], [-0.9, 1.6, 15.8], [-0.9, 1.45, 0.5], [-0.8, 1.5, 0.5], u, 40); } },
  /* 35. Miss Pim stood in the doorway 63.43-65.44 */
  { s: 63.43, e: 65.44, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 6]); lamp(lampB, 'H', 0.6, 2.3, 4.2, 34, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('smile'); idle(pim, t, 0.8); pim.armR.rotation.x = -0.1; pim.armL.rotation.x = -0.1;
      CM('H', [1.4, 1.6, 6.4], [0.9, 1.6, 5.6], [0, 1.4, 0.9], [0, 1.45, 0.9], u, 34); } },
  /* 36. She had my freckles 65.44-67.06 */
  { s: 65.44, e: 67.06, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 0.8, 2.3, 4.0, 30, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('happy'); idle(pim, t, 0.6); pim.headG.rotation.z = 0.06;
      CM('H', [0.7, 1.78, 3.6], [0.4, 1.78, 3.2], [0, 1.58, 0.9], [0, 1.6, 0.9], u, 30); } },
  /* 37. She had my laugh 67.06-68.36 */
  { s: 67.06, e: 68.36, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 2]); lamp(lampB, 'H', 1.4, 2.4, 3.2, 30, 0xffd9a0, 12); const b = Math.sin(t * 11); place(pim, 'H', 0, 0, 1.7, 0.55, PIMS); place(lily, 'H', 0.1, 0, 3.0, Math.PI - 0.55, KID);
      for (const [c, ph] of [[pim, 0], [lily, 1]]) { c.setExpr('happy'); c.headG.rotation.x = -0.25 + Math.sin(t * 11 + ph) * 0.08; c.hips.position.y += Math.abs(Math.sin(t * 11 + ph)) * 0.05; c.armL.rotation.x = -0.7; c.armR.rotation.x = -0.4; } ponySwing(lily, t * 2);
      CM('H', [2.9, 1.7, 2.35], [2.7, 1.7, 2.35], [0, 1.45, 2.35], [0, 1.45, 2.35], u, 54); } },
  /* 38. She opened her hand 68.36-70.0 */
  { s: 68.36, e: 70.0, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 2]); lamp(lampB, 'H', 0.9, 2.4, 3.0, 28, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('smile'); idle(pim, t, 0.5); const k = ease(SPOT(t, 68.4, 68.9)); pim.armR.rotation.x = -1.45 * k; pim.armR.rotation.z = -0.1;
      pimFist.visible = true; const op = ease(SPOT(t, 69.1, 69.45)); pimFist.scale.set(1, lerp(1, 0.2, op), 1 - 0.6 * op); pimFist.position.y = -0.62; pimFist.position.z = lerp(0.16, 0.0, op); pimFist.visible = op < 0.99;
      CM('H', [0.7, 1.45, 4.4], [0.55, 1.45, 4.2], [0.15, 1.45, 1.0], [0.15, 1.45, 1.1], u, 38); } },
  /* 39. The ring was there 70.0-71.2 */
  { s: 70.0, e: 71.2, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 2]); lamp(lampB, 'H', 0.9, 2.4, 3.0, 28, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('happy'); idle(pim, t, 0.5); pim.armR.rotation.x = -1.45; pim.armR.rotation.z = -0.1; pim.headG.rotation.x = 0.1;
      CM('H', [0.9, 1.7, 4.4], [0.7, 1.68, 4.0], [0.3, 1.55, 1.3], [0.3, 1.55, 1.3], u, 36); const hp = handPos(pim, 'R'); showAt(heldRing, hp, 1.7 * easeOutBack(SPOT(t, 70.0, 70.3), 1.6), [0, 0.12, 0.02]); fx.sparkles(70.14, [hp.x - HX, hp.y + 0.15, hp.z], { size: 0.6, n: 12, life: 1.0 }); } },
  /* 40. I lost this when I was ten 71.2-73.9 */
  { s: 71.2, e: 73.9, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 0.8, 2.4, 5.2, 28, 0xffd9a0, 12); place(pim, 'H', 0, 0, 3.0, 0.1, PIMS); pim.setExpr(t < 72.4 ? 'smile' : 'happy'); TALK(pim, t, 1.2); idle(pim, t, 0.5); pim.armR.rotation.x = -1.2; pim.armR.rotation.z = -0.25;
      CM('H', [-1.5, 1.65, 6.0], [-1.2, 1.65, 5.6], [0.6, 1.55, 3.0], [0.6, 1.55, 3.0], u, 42); const hp = handPos(pim, 'R'); showAt(heldRing, hp, 2.0, [0, 0.12, 0.02]); } },
  /* 41. It took me seventy years to find it 73.9-76.2 */
  { s: 73.9, e: 76.2, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 0.8, 2.4, 3.6, 28, 0xffd9a0, 12); place(pim, 'H', 0.0, 0, 3.0, 0.1, PIMS); place(lily, 'H', -0.1, 0, 5.2, Math.PI - 0.1, KID); lily.setExpr(t < 75.3 ? 'shock' : 'happy'); lily.headG.rotation.x = -0.1 + 0.05 * Math.sin(t * 3); lily.headG.rotation.z = 0.06 * ease(SPOT(t, 74.5, 75.5)); idle(lily, t, 0.5); ponySwing(lily, t);
      CM('H', [1.3, 1.6, 3.1], [1.2, 1.6, 3.4], [-0.1, 1.45, 5.2], [-0.1, 1.45, 5.2], u, 38); } },
  /* 42. Don't lose it again 76.2-77.69 */
  { s: 76.2, e: 77.69, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 1.2, 2.4, 4.4, 28, 0xffd9a0, 12); const p = ease(SPOT(t, 76.2, 76.8)); place(pim, 'H', 0, 0, 3.9, 0.5, PIMS); place(lily, 'H', 0, 0, 5.2, Math.PI - 0.5, KID); pim.setExpr('happy'); lily.setExpr(t < 77.0 ? 'nervous' : 'happy'); pim.armR.rotation.x = -1.4; pim.armR.rotation.z = -0.15; lily.armR.rotation.x = -1.3; lily.armR.rotation.z = 0.2; lily.headG.rotation.x = 0.3; idle(pim, t, 0.4); ponySwing(lily, t);
      CM('H', [2.9, 1.6, 4.6], [2.7, 1.6, 4.6], [0, 1.45, 4.55], [0, 1.45, 4.55], u, 56); const h = handPos(t < 76.95 ? pim : lily, 'R'); showAt(heldRing, h, 2.0, [0, 0.12, 0.02]); } },
  /* 43. I looked at her name tag 77.69-79.3 */
  { s: 77.69, e: 79.3, f(lt, u, t) { inHall([0, 2, 4]); lamp(lampB, 'H', 1.2, 2.4, 3.8, 26, 0xffd9a0, 12); place(lily, 'H', -0.2, 0, 5.4, Math.PI - 0.15, KID); lily.setExpr('nervous'); lily.headG.rotation.x = 0.5 * ease(SPOT(t, 77.9, 78.5)); lily.armR.rotation.x = -0.5; lily.armR.rotation.z = 0.2; idle(lily, t, 0.4); ponySwing(lily, t);
      place(pim, 'H', 0, 0, 3.9, 0.0, PIMS); pim.setExpr('smile'); CM('H', [-1.4, 1.45, 3.4], [-1.3, 1.45, 3.5], [0.0, 1.15, 5.4], [0.0, 1.15, 5.4], u, 38); const h = handPos(lily, 'R'); showAt(heldRing, h, 1.5, [0, 0.08, 0.02]); } },
];
/* 44-45. the name tag: back side first, then it swings round to LILY */
function tagScene(t) { hallBack.visible = true; inHall([0, 2, 4], 20); lamp(lampB, 'H', 0.6, 1.6, 5.4, 38, 0xfff0d0, 7); place(pim, 'H', 0, 0, 3.9, 0.0, PIMS); pim.setExpr('smile'); pim.armR.rotation.x = -0.1; pim.armL.rotation.x = -0.1; pim.hips.rotation.x = 0.02;
  const sp = ease(SPOT(t, 80.75, 81.25)); const pv = tagG.userData.pivot; pv.rotation.y = Math.PI * (1 - easeOutBack(SPOT(t, 80.75, 81.25), 1.7)); pv.rotation.z = 0.05 * Math.sin(t * 2.6) * (1 - sp * 0.6) + 0.12 * settle(t - 81.2, 9, 4); pv.rotation.x = 0.03 * Math.sin(t * 2.1); }
const SHOTS_D = [
  { s: 79.3, e: 83.3, f(lt, u, t) { tagScene(t); CM('H', [0.0, 1.0, 6.25], [0.0, 1.0, 5.9], [0.0, 1.0, 4.2], [0.0, 1.0, 4.2], u, 38); if (t > 81.05 && t < 81.5) fx.sparkles(81.1, [0.0 + HX, 1.0, 4.2], { size: 0.45, n: 10, life: 0.9 }); } },
  /* loop tail 82.1-END: slow rise on the tag, white-out, land on the hook */
  { s: 83.3, e: END, f(lt, u, t) { if (t < 83.65) { HANDHELD = 1 - ease(SPOT(t, 83.3, 83.45)); tagScene(t); const k = ease(SPOT(t, 83.3, 83.65)); CM('H', [0.0, 1.0, 5.95], [0.0, 1.2, 6.25], [0.0, 1.0, 4.2], [0.0, 1.1, 4.2], k, 38); FLASH = ease(SPOT(t, 83.42, 83.65)); }
      else { HANDHELD = 0; hookScene(0); hookCam(0, t); FLASH = 1 - ease(SPOT(t, 83.65, 84.0)); } } },
];
const PUNCH = [];
const SHOTS = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C, ...SHOTS_D];
console.log('OAKBB', JSON.stringify(oakBB.min), JSON.stringify(oakBB.max), 'BEAR', JSON.stringify(bearBB.min), JSON.stringify(bearBB.max));
