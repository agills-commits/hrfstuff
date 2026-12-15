const RIN = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ARR(i));
function revealLight(k = 1) { nightTown([0, 4, 14]); lamp(lampA, 'S', 0, 3.2, 9.5, 14 * k, 0xffd890, 30); tLamp(110 * k, 15.0, 2.5); haloAt(0, 15.6, -2.5, 14, 0.4 * k); glowFloor(0, 9, 15, 0.5 * k); }
const SHOTS_C = [
  /* 27. at eight o'clock: the clock 61.38-62.7 */
  { s: 61.38, e: 62.7, f(lt, u, t) { towerNight(t, [61.52], 90, 0.8); wind(1); if (t > 61.5) fx.ripples(61.52, [OX, 10.2, 2.9], { source: 'center', size: 2.2, color: '#ffe9a8', n: 3, life: 0.9 }); CM('S', [3.4, 1.8, 11.5], [2.4, 2.4, 10.0], [0, 9.3, 2.5], [0, 10.0, 2.5], u, 46); } },
  /* 28. the snowmen moved 62.7-63.9 */
  { s: 62.7, e: 63.9, f(lt, u, t) { nightTown([0, 2, 16]); tLamp(95, 15, 3); haloAt(0, 15.6, -2.5, 18, 0.6); glowFloor(0, 9, 15, 0.6); wind(1); CM('S', [-2.6, 1.15, 5.0], [-2.9, 1.15, 5.4], [-4.3, 1.55, 8.7], [-3.3, 1.6, 7.6], u, 42); for (let i = 0; i < 8; i++) snowMove(i, t, { look: false }); } },
  /* 29. the reveal 63.9-69.53: the line under the glowing tower */
  { s: 63.9, e: 69.53, f(lt, u, t) { revealLight(1); HANDHELD = 0.6; const rings = RIN; const sw = bellSwing(t, rings, 0.55, 2.4, 8.5); const k = sm(67.3, 67.9, t) * 0.0; wind(0.7);
      DOF = 0.15; CM('S', [-0.9, 1.0, 20.5], [-0.7, 1.05, 19.0], [0.0, 6.6, 4.0], [0.0, 7.0, 4.0], u, 54); for (let i = 0; i < 8; i++) snowMove(i, t, { look: true });
      for (let i = 0; i < 8; i++) { ringFx(RIN[i], 1.8 + 0.0, i === 0); } for (let r = 67.5; r < 69.2; r += 0.2) bellPiv.rotation.x += 0; } },
  /* 30. the bell wasn't broken 69.53-71.3 */
  { s: 69.53, e: 71.3, f(lt, u, t) { revealLight(1); const R = [69.7, 70.4]; bellSwing(t, R, 0.55, 2.4, 8.5); wind(0.6); for (const r of R) if (t > r) ringFx(r, 1.4); CM('S', [3.6, 12.2, 11.0], [2.6, 13.4, 9.0], [0, 15.0, 0], [0, 15.4, 0], u, 42); for (let i = 0; i < 8; i++) snowMove(i, t, { look: true }); } },
  /* 31. they were home too: friendly faces 71.3-72.64 */
  { s: 71.3, e: 72.64, f(lt, u, t) { revealLight(0.8); wind(0.8); DOF = 0.15; CM('S', [0.9, 1.0, 21.0], [0.4, 1.05, 19.6], [0.0, 1.55, 10.5], [0.0, 1.55, 10.5], u, 46); for (let i = 0; i < 8; i++) { const r = snowMove(i, t, { look: true }); } for (let i = 0; i < 4; i++) { const r = snowmen[i], d = r.userData; d.arms[0].rotation.z = 0.4 + 0.25 * Math.sin(t * 6 + i); d.arms[1].rotation.z = -0.4 - 0.25 * Math.sin(t * 6 + i + 1); } } },
  /* 32. June looked at me 72.64-74.14 */
  { s: 72.64, e: 74.14, f(lt, u, t) { duskNight(); kidsCorner(t, { book: true, oe: 'smile', je: 'happy' }); june.headG.rotation.y = 0.9 * ease(LT(t, 72.7, 73.3)); june.headG.rotation.x = 0.0; owen.headG.rotation.y = 0.1; CM('S', [-4.8, 1.35, 23.9], [-5.4, 1.3, 23.9], [-12.45, 1.1, 23.65], [-12.45, 1.1, 23.65], u, 34); } },
  /* 33. I looked at the book 74.14-75.4 */
  { s: 74.14, e: 75.4, f(lt, u, t) { duskNight(); kidsCorner(t, { book: true, oe: 'happy', je: 'happy' }); owen.headG.rotation.x = 0.55 * ease(LT(t, 74.2, 74.7)); owen.headG.rotation.y = 0.0; june.headG.rotation.y = 0.7; CM('S', [-5.2, 1.4, 23.6], [-5.8, 1.35, 23.7], [-12.4, 1.0, 23.65], [-12.4, 1.0, 23.65], u, 34); } },
  /* 34. then I picked up my pencil 75.4-77.66 */
  { s: 75.4, e: 77.66, f(lt, u, t) { duskNight(); kidsCorner(t, { book: true, oe: 'smile', je: 'happy' }); owen.headG.rotation.x = 0.4; june.headG.rotation.y = 0.7;
      /* the pencil leaves the ear at 75.8 and goes to the right hand */
      if (t < 75.8) { owen.armR.rotation.set(-0.3 - 1.6 * ease(LT(t, 75.45, 75.78)), 0, -0.15 - 0.5 * ease(LT(t, 75.45, 75.78))); } else { earPencil.visible = false; const hp = handPos(owen, 'R'); showAt(heldPencil, hp.clone().add(new THREE.Vector3(0, 0.08, 0.1)), 2.2, [-0.5, owen.g.rotation.y, 0], 'YXZ'); }
      CM('S', [-5.0, 1.5, 23.4], [-5.6, 1.45, 23.4], [-12.4, 0.95, 23.55], [-12.4, 0.95, 23.55], u, 34); } },
  /* 35. the new number, back at the desk 77.66-81.3 (page held at least 1.8 s) */
  { s: 77.66, e: 81.3, f(lt, u, t) { deskEnd(t); BOOKCAM(u); } },
];
function duskNight() { nightTown([-8, 0, 20]); lamp(lampA, 'S', -9.4, 2.4, 21.0, 24, 0xffd9a0, 12); wind(1); }
function deskEnd(t) { roomScene(t, { write: true, day: 'XMAS EVE', num: '252', frac: LT(t, 77.9, 79.5) }); owen.setExpr('smile'); owen.armL.rotation.z = -0.55 + 0.04 * Math.sin(t * 9); pencilToHand(owen, 'L'); }
/* 36. loop tail: rise on the page, white-out, land on the hook 81.3-END */
const TAILH = END - 1 / 24;
SHOTS_C.push({ s: 81.3, e: END + 0.001, f(lt, u, t) {
  if (t < 81.64) { const k = ease(LT(t, 81.3, 81.64)); HANDHELD = 1 - ease(LT(t, 81.3, 81.4)); deskEnd(t); (DOF = 0, CM('R', [-0.6, 2.9, 1.7], [-0.6, 3.2, 2.1], [-0.6, 0.85, -1.2], [-0.6, 1.0, -1.2], k, 37)); FLASH = ease(LT(t, 81.4, 81.64)); }
  else { HANDHELD = 0; const h = t - TAILH; hookScene(h); cmHook(h, t); FLASH = 1 - ease(LT(t, 81.64, 81.95)); } } });
const PUNCH = [];
const SHOTS = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C];
