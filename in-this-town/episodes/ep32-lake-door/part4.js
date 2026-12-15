// ===================== the shots (part 2: night swim, the door, the other side) =====================
function swimPair(t, z, y = -1.15, face = [0, -20]) { P(ben, -0.8, y, z, face[0] - 0.8, face[1]); P(elsie, 0.8, y, z, face[0] + 0.8, face[1]); tread(ben, t, 1.3); tread(elsie, t, 0); }
const bumpAt = t => { let b = 0; for (const k of [48.4, 48.9, 49.4]) { const a = t - k; if (a > 0 && a < 0.35) b += 0.05 * Math.sin(a / 0.35 * Math.PI); } return b; };
/* Elsie diving head-first to the handle, hand on the bar; Ben floats above */
function diveElsie(t, side = 'R') {
  elsie.g.visible = true; elsie.g.position.set(OA, -3.5, -0.6); elsie.g.rotation.set(Math.PI * 0.82, Math.PI, 0); elsie.g.scale.setScalar(KID); elsie.sc = KID;
  (side === 'R' ? elsie.armR : elsie.armL).rotation.z = (side === 'R' ? 1 : -1) * 2.7; elsie.armL.rotation.z = side === 'R' ? -0.5 : elsie.armL.rotation.z; elsie.legL.rotation.x = 0.3; elsie.legR.rotation.x = -0.3;
  const hp = handlePos(new THREE.Vector3()); grip(elsie, side, hp);
}
const SHOTS2 = [
  /* 17. Last night, my friend Ben and I swam out past the rope 40.52-43.98 */
  { s: 40.52, e: 43.98, f(lt, u, t) { night(); MOON = [0.4, 0.28, -1]; const z = lerp(8.0, 0.2, ease(u)); swimPair(t, z); ben.setExpr('happy'); ripples(-0.8, z, 40.3, 44, 0.9); ripples(0.8, z, 40.55, 44, 0.9); ben.headG.rotation.y = -0.4; elsie.headG.rotation.y = -0.4; CM([-8.5, 1.9, 10.5], [-6.8, 1.7, 7.0], [0, 0.2, 5.0], [0, 0.2, 2.2], u, 44); } },
  /* 18. The water glowed 43.98-45.7 */
  { s: 43.98, e: 45.7, f(lt, u, t) { night(); GLOW = 1; swimPair(t, -0.9, -1.15, [0, 20]); ben.setExpr('shock'); elsie.setExpr('shock'); ben.headG.rotation.x = 0.5; elsie.headG.rotation.x = 0.5; ripples(-0.8, -0.9, 43.8, 45.7, 0.8); ripples(0.8, -0.9, 44.0, 45.7, 0.8); CM([0, 7.5, 5.0], [0, 6.6, 3.2], [0, -1.0, -1.0], [0, -1.0, -1.2], u, 44); } },
  /* 19. The door was warm 45.7-47.21 */
  { s: 45.7, e: 47.21, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0); warmLight.intensity = 14 * ease(LT(t, 46.1, 46.6)); silverMat.emissive.set(0xff8a2a);
      diveElsie(t); elsie.setExpr('happy'); P(ben, -0.9, -2.8, 0.2, 0, -1.5); floaty(ben, t, 0.3); ben.setExpr('nervous');
      CM([4.2, -3.3, 2.6], [3.4, -3.8, 1.8], [0, -4.7, -1.2], [0, -4.8, -1.4], u, 44); } },
  /* 20a. And then, someone knocked 47.21-49.1 */
  { s: 47.21, e: 49.1, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, bumpAt(t));
      const back = ease(LT(t, 48.4, 49.0)); P(elsie, 0.3 - 0.6 * back, -3.6 + 0.4 * back, 1.6 + 1.2 * back, 0, -1.5); floaty(elsie, t, 0.4); elsie.setExpr('shock'); P(ben, 1.0 - 0.3 * back, -3.5 + 0.4 * back, 1.2 + 1.6 * back, 0, -1.5); floaty(ben, t, 0.4); ben.setExpr('shock');
      for (const k of [48.4, 48.9]) fx.pop(k, 'KNOCK!', Wv(0, -4.2, -1.5), { size: 0.7 }); fx.shake(48.4, 0.05, 0.2); fx.shake(48.9, 0.05, 0.2);
      CM([7.2, -3.0, 8.2], [6.6, -3.1, 7.6], [0, -3.9, 0.6], [0, -3.9, 0.6], u, 44); } },
  /* 20b. From the other side 49.1-50.6 */
  { s: 49.1, e: 50.6, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, bumpAt(t));
      P(elsie, -0.3, -3.3, 2.8, -1.0, 8); floaty(elsie, t, 0.3); elsie.setExpr('shock'); P(ben, 0.9, -3.3, 2.9, 0, 8); floaty(ben, t, 0.3); ben.setExpr('nervous'); fx.pop(49.4, 'KNOCK!', Wv(0.2, -4.0, -1.0), { size: 0.5 }); fx.shake(49.4, 0.05, 0.2);
      CM([-1.4, -1.8, 7.0], [-0.8, -1.8, 6.4], [-0.3, -1.95, 2.8], [-0.3, -1.95, 2.8], u, 36); } },
  /* 21. Ben grabbed my hand 50.6-52.2 */
  { s: 50.6, e: 52.2, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, 0);
      P(elsie, -0.5, -3.3, 2.0, 0, 8); floaty(elsie, t, 0.2); elsie.armR.rotation.set(-0.3, 0, 0.45); elsie.setExpr('nervous'); P(ben, 0.6, -3.3, 2.0, 0, 8); floaty(ben, t, 0.2); const g = ease(LT(t, 51.0, 51.5)); ben.armL.rotation.set(-0.2, 0, -0.5 - 0.0 * g); ben.setExpr('nervous');
      grip(ben, 'L', elsie.handR.getWorldPosition(new THREE.Vector3()));
      CM([0, -2.3, 9.0], [0, -2.4, 8.2], [0, -2.5, 2.0], [0, -2.5, 2.0], u, 38); } },
  /* 22. I grabbed the handle 52.2-53.74 */
  { s: 52.2, e: 53.74, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, 0); silverMat.emissive.set(0xff8a2a); warmLight.intensity = 14; diveElsie(t); elsie.setExpr('strain');
      P(ben, -0.1, -2.2, 1.6, 0, -1.5); ben.setExpr('nervous'); floaty(ben, t, 0.3); grip(ben, 'L', elsie.handL.getWorldPosition(new THREE.Vector3()));
      CM([3.6, -3.3, 2.8], [3.0, -3.5, 2.4], [0, -4.5, -1.4], [0, -4.5, -1.4], u, 34); } },
  /* 23. The door opened up, not down 53.74-55.55 */
  { s: 53.74, e: 55.55, f(lt, u, t) { night(); UNDER = true; GLOW = 1; const a = ease(LT(t, 54.0, 55.3)); setDoor(a); silverMat.emissive.set(0xff8a2a); diveElsie(t); elsie.setExpr('shock');
      P(ben, -0.1, -2.2, 1.6, 0, -1.5); floaty(ben, t, 0.5); ben.setExpr('shock'); grip(ben, 'L', elsie.handL.getWorldPosition(new THREE.Vector3()));
      if (t > 55.2) FLASH = ease(LT(t, 55.2, 55.5)); fx.shake(54.05, 0.06, 0.5);
      CM([4.6, -3.4, 3.8], [5.6, -2.5, 4.2], [0, -4.6, -1.5], [0, -3.2, -3.8], u, 46); } },
  /* 24. we fell into the sky 55.55-58.14 (camera upside down) */
  { s: 55.55, e: 58.14, f(lt, u, t) { dayB(); ROLL = Math.PI * (1 - ease(LT(t, 57.3, 58.1))); FLASH = 1 - ease(LT(t, 55.55, 55.9)); fallScene(t); } },
];
/* falling through the sky above town B: chars fall at 25 m/s toward the lake, the camera falls with them */
const fallY = t => 70 - 25 * (t - 55.55);
function fallScene(t) {
  const y = fallY(t); P(elsie, 0.7, y, 10, 0.7, 0); P(ben, -0.7, y + 0.4, 10, -0.7, 0); floaty(elsie, t, 1.3); floaty(ben, t + 1, 1.3); elsie.setExpr(t < 56.8 ? 'yell' : 'shock'); ben.setExpr(t < 56.8 ? 'yell' : 'shock');
  elsie.hips.rotation.z = 0.2 * Math.sin(t * 3); ben.hips.rotation.z = -0.2 * Math.sin(t * 3.3);
  const lo = lerp(1.0, 2.2, ROLL / Math.PI); CM([0.2, y + 1.6, 3.2], [0.2, y + 1.6, 3.2], [0, y + lo, 10], [0, y + lo, 10], 0, 46);
}
const SHOTS3 = [
  /* 25. We landed in a lake 58.14-60.1 */
  { s: 58.14, e: 60.1, f(lt, u, t) { dayB(); const a = t - 58.14; const y0 = fallY(58.14); const yy = Math.max(-1.15 - 1.0 * Math.sin(clamp((t - 58.4) / 0.5) * Math.PI) * 0 , y0 - 25 * a);
      const sink = t < 58.4 ? 0 : (1 - ease(LT(t, 58.45, 59.1))) * 1.2 * Math.sin(clamp((t - 58.4) / 0.35) * Math.PI / 2); const Y = t < 58.4 ? y0 - 25 * a : -1.15 - sink;
      P(elsie, 0.9, Y, 10, 0.9, 0); P(ben, -0.9, Y + (t < 58.4 ? 0.3 : 0), 10, -0.9, 0); if (t < 58.4) { floaty(elsie, t, 1.1); floaty(ben, t, 1.1); } else { tread(elsie, t, 0); tread(ben, t, 1.3); }
      elsie.setExpr(t < 58.9 ? 'shock' : 'happy'); ben.setExpr(t < 58.9 ? 'shock' : 'happy'); elsie.headG.rotation.z = 0.1 * Math.sin(t * 2); ben.headG.rotation.z = -0.1 * Math.sin(t * 2.4);
      fx.rings(58.38, Wv(0.9, WL + 0.03, 10), { flat: true, size: 1.6, color: '#ffffff', n: 3 }); fx.rings(58.4, Wv(-0.9, WL + 0.03, 10), { flat: true, size: 1.6, color: '#ffffff', n: 3 });
      fx.impact(58.38, Wv(0.9, WL, 10), { kind: 'splat', color: '#cfeeff', size: 1.1 }); fx.impact(58.4, Wv(-0.9, WL, 10), { kind: 'splat', color: '#cfeeff', size: 1.1 }); fx.shake(58.4, 0.12, 0.4);
      ripples(0.9, 10, 58.9, 60.1, 0.9); ripples(-0.9, 10, 59.0, 60.1, 0.9);
      CM([0, 0.9, 3.0], [0, 1.0, 3.7], [0, -0.1, 10], [0, 0.1, 10], u, 42); } },
  /* 26. a town just like ours 60.1-61.51 */
  { s: 60.1, e: 61.51, f(lt, u, t) { dayB(); const k = ease(LT(t, 60.1, 60.7)); P(elsie, 0.9, -1.15, 6.5, 0.9, lerp(0, 30, k)); P(ben, -0.9, -1.15, 6.5, -0.9, lerp(0, 30, k)); tread(elsie, t, 0); tread(ben, t, 1.3); elsie.setExpr('smile'); ben.setExpr('smile');
      ripples(0.9, 6.5, 60.1, 61.5, 0.9); ripples(-0.9, 6.5, 60.2, 61.5, 0.9);
      CM([0, 0.6, -1.0], [0, 0.8, -3.0], [0, 0.1, 30], [0, 0.1, 30], u, 54); } },
  /* 27. Same houses, same bakery 61.51-63.5 */
  { s: 61.51, e: 63.5, f(lt, u, t) { dayB(); signShot(0, u); } },
  /* 28. But every sign was the right way round: CAFE 63.5-64.9 */
  { s: 63.5, e: 64.9, f(lt, u, t) { dayB(); signShot(2, u); } },
  /* 29. TOYS 64.9-66.22 */
  { s: 64.9, e: 66.22, f(lt, u, t) { dayB(); signShot(3, u); } },
  /* 30. And on the shore stood a girl, dripping wet 66.22-68.7 */
  { s: 66.22, e: 68.7, f(lt, u, t) { dayB(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); dripOn(twin, t); CM([0.3, 1.3, 15.2], [0.2, 1.4, 16.6], [0, 1.4, 23.1], [0, 1.4, 23.1], u, 38); } },
  /* 31. with my face, my hair 68.7-70.6 */
  { s: 68.7, e: 70.6, f(lt, u, t) { dayB(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); dripOn(twin, t); CM([0.5, 1.7, 19.0], [0.3, 1.65, 19.8], [0, 1.5, 23.1], [0, 1.5, 23.1], u, 28); } },
  /* 32. my swimsuit 70.6-72.5 */
  { s: 70.6, e: 72.5, f(lt, u, t) { dayB(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); dripOn(twin, t); CM([-1.4, 0.9, 18.6], [-0.8, 1.0, 19.6], [0, 0.95, 23.1], [0, 0.95, 23.1], u, 36); } },
  /* 33. She waved 72.5-74.1 */
  { s: 72.5, e: 74.1, f(lt, u, t) { dayB(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); wave(twin, t, 72.7, 'L'); dripOn(twin, t); CM([0.3, 1.2, 16.2], [0.3, 1.3, 17.4], [0, 1.4, 23.1], [0, 1.4, 23.1], u, 34); } },
  /* 34. And I waved back, a little late 74.1-75.83 */
  { s: 74.1, e: 75.83, f(lt, u, t) { dayB(); meetScene(t); elsie.setExpr('smile'); wave(twin, t, 72.7, 'L'); wave(elsie, t, 74.25, 'R'); CM([-7.4, 1.4, 22.0], [-6.6, 1.4, 22.0], [0, 1.2, 22.0], [0, 1.2, 22.0], u, 36); } },
  /* 35. That's when I understood 75.83-77.9 */
  { s: 75.83, e: 77.9, f(lt, u, t) { dayB(); meetScene(t); P(elsie, 0, -0.14, 21.25, -2.2, 19.2); elsie.setExpr('shock'); elsie.headG.rotation.x = -0.05; wave(twin, t, 72.7, 'L'); CM([-2.9, 1.5, 18.4], [-2.5, 1.5, 19.0], [0, 1.3, 21.25], [0, 1.3, 21.25], u, 34); } },
  /* 36. REVEAL: She isn't my reflection. I'm hers. 77.9-80.3 */
  { s: 77.9, e: 80.3, f(lt, u, t) { dayB(); revealScene(t); CM([-9.4, 1.3, 22], [-8.2, 1.25, 22], [0, 1.25, 22], [0, 1.25, 22], u, 38); } },
  /* 37. loop tail: rise, white-out, land on the hook 80.3-END */
  { s: 80.3, e: END, f(lt, u, t) { const T0 = END - 1 / 24;
      if (t < 80.75) { dayB(); revealScene(t); const k = ease(LT(t, 80.3, 80.75)); CM([-8.2, 1.25, 22], [-6.5, 6.5, 22], [0, 1.25, 22], [0, 2.5, 22], k, 38); FLASH = ease(LT(t, 80.5, 80.75)); }
      else { hookScene(t - T0); hookCam(t - T0); FLASH = 1 - ease(LT(t, 80.75, 81.0)); } } },
];
function twinPose(t) { twin.setExpr('smile'); twin.headG.rotation.z = 0.05 * Math.sin(t * 1.4); twin.hips.position.y += 0.01 * Math.sin(t * 2); }
function meetScene(t) { P(elsie, 0, -0.14, 21.25, -1.5, 22.75); P(twin, 0, 0.02, 22.75, -1.5, 21.25); twinPose(t); dripOn(twin, t); elsie.hips.position.y += 0.01 * Math.sin(t * 2.2); }
function revealScene(t) {
  P(elsie, 0, -0.14, 21.25, -1.5, 22.75); P(twin, 0, 0.02, 22.75, -1.5, 21.25); elsie.setExpr('shock'); twin.setExpr('shock'); elsie.headG.rotation.y = -0.35; twin.headG.rotation.y = 0.35;
  wave(elsie, t, 77.6, 'R'); wave(twin, t - 0.3, 77.6, 'L'); dripOn(twin, t);
  if (t > 79.4) { fx.rings(79.4, Wv(0, 0.08, 22), { flat: true, size: 2.0, color: '#bff3ff', n: 2 }); fx.sparkles(79.4, Wv(0, 1.2, 22), { size: 1.6 }); }
  fx.shake(79.4, 0.06, 0.4);
}
SHOTS.push(...SHOTS2, ...SHOTS3);
