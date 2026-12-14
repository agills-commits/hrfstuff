const SHOTS5 = [
  /* 23. It knocked his whole porch over 40.55-42.55 */
  { s: 40.55, e: 42.55, f(lt, u, t) { giantAt(t); snowDay([0, 0, 3]); wind(); porchAt(t); const kd = t >= TC + 0.5; kaiDoor.visible = true;
      fx.impact(TC, Wv(0.0, 1.2, -0.3), { kind: 'crash', size: 2.2, shake: 0.35, colors: ['#9a6a3e', '#6d4a2a', '#ffffff', '#f4f8ff', '#b5543a'], dustColor: '#f4f8ff' });
      fx.sound(TC + 0.02, 'BOOM!', Wv(0, 7.6, 1.5), { size: 1.7, source: 'center' });
      CM([-16, 3.5, 1.0], [-16, 3.5, 1.0], [0, 1.0, -1.8], [0, 1.0, -1.8], u, 54); } },
  /* 24. Kai came out, covered in snow 42.55-44.5 */
  { s: 42.55, e: 44.5, f(lt, u, t) { giantAt(t); snowDay([-4, 0, 2]); wind(); porchAt(t); const w = ease(LT(t, 42.55, 44.1)); const kx = lerp(-4.6, -5.6, w), kz = lerp(0.6, 2.4, w);
      place(kai, kx, 0, kz, Math.atan2(-1.0, 1.8), KID); walk(kai, (t - 42.55) * 4.3 * (1 - ease(LT(t, 43.9, 44.3))), 0.5); kai.setExpr('deadpan'); snowOn(kai, true, 5); kai.headG.rotation.y = -0.85; kai.armR.rotation.z += 0.15; idle(kai, t, 0.5);
      CM([-9.2, 1.5, kz + 0.4], [-9.0, 1.5, kz + 0.5], [kx, 1.36, kz], [kx, 1.36, kz], u, 40); } },
  /* 25. and read the giant sorry 44.5-46.03 */
  { s: 44.5, e: 46.03, f(lt, u, t) { giantAt(t); snowDay([-3, 0, 4]); wind(); porchAt(t); place(kai, -6.3, 0, 3.6, face2(-6.3, 3.6, -2.5, 2.2, -16, 8, 0.55), KID); kai.setExpr('deadpan'); snowOn(kai, true, 5); kai.headG.rotation.x = -0.3 * ease(LT(t, 44.5, 44.9)); idle(kai, t, 0.4);
      place(finn, -5.0, 0, 9.6, face2(-5.0, 9.6, -6.3, 3.6, -16, 8, 0.4), KID); finn.setExpr('nervous'); idle(finn, t, 0.6, 3);
      CM([-12.5, 1.2, 7.5], [-12.5, 1.2, 7.5], [-4.5, 1.55, 3.6], [-4.5, 1.55, 3.6], u, 46); gLabel(t, LT(t, 44.45, 44.8), 0.56, 0.3, -0.3); } },
  /* 26. He didn't say a word. He just made a tiny snowball 46.03-49.1 */
  { s: 46.03, e: 49.1, f(lt, u, t) { giantAt(t); snowDay([-4.5, 0, 6]); wind(); const up = ease(LT(t, 47.5, 48.1)); place(kai, -4.5, 0, 6.4, face2(-4.5, 6.4, -4.5, 8.4, -9, 5.5, 0.62), KID); kai.setExpr('deadpan'); snowOn(kai, true, 4);
      kai.armL.rotation.x = -0.55 * Math.sin(Math.min(1, LT(t, 47.2, 47.8)) * Math.PI) - 0.3 * up; kai.armR.rotation.x = -0.5 * Math.sin(Math.min(1, LT(t, 47.2, 47.8)) * Math.PI) - 1.6 * up; kai.armR.rotation.z = -0.15 * up; kai.hips.rotation.x = 0.2 * Math.sin(Math.min(1, LT(t, 47.2, 47.8)) * Math.PI); idle(kai, t, 0.4);
      if (t > 47.7) ballHeld(kai, 'R', t < 48.0 ? lerp(0.03, 0.09, LT(t, 47.7, 48.0)) : 0.09);
      place(finn, -4.5, 0, 8.4, face2(-4.5, 8.4, -4.5, 6.4, -9, 5.5, 0.5), KID); finn.setExpr('nervous'); idle(finn, t, 0.6, 3);
      CM([-9.0, 1.5, 5.4], [-8.2, 1.5, 5.6], [-4.5, 1.25, 6.4], [-4.5, 1.25, 6.4], u, 40); } },
  /* 27. It hit me right in the face 49.1-50.62 */
  { s: 49.1, e: 50.62, f(lt, u, t) { giantAt(t); snowDay([-4.5, 0, 7.4]); wind(); const TR = 49.3, HIT = 50.0, a = t - HIT;
      place(kai, -4.5, 0, 6.4, face2(-4.5, 6.4, -4.5, 8.4, -14, 7.4, 0.5), KID); kai.setExpr('deadpan'); snowOn(kai, true, 4); throwArm(kai, t, 49.12, TR); kai.armL.rotation.x = -0.3;
      place(finn, -4.5, 0, 8.4, face2(-4.5, 8.4, -4.5, 6.4, -14, 7.4, 0.5), KID);
      if (a < 0) { finn.setExpr('smile'); if (t < TR) ballHeld(kai, 'R', 0.09); else { const S = releasePos(kai, t, 49.12, TR); flyBall(S, [-4.55, 1.5, 8.2], (t - TR) / (HIT - TR), 0.3, 0.09); } }
      else { finn.setExpr(a < 0.35 ? 'shock' : 'nervous'); snowOn(finn, false, 0, true); finn.headG.rotation.x = -0.35 * Math.exp(-a * 5) * Math.cos(a * 10); finn.headG.rotation.y = -0.4 * Math.exp(-a * 6); finn.g.position.z += 0.12 * ease(a / 0.15); finn.hips.rotation.x = -0.12 * Math.exp(-a * 4); }
      fx.sound(HIT, 'SPLAT!', Wv(-4.5, 1.9, 9.3), { size: 0.55, side: 1 });
      CM([-15, 1.6, 7.6], [-14.5, 1.6, 7.7], [-4.5, 1.2, 7.6], [-4.5, 1.2, 7.6], u, 44); } },
  /* 28. It said, ME TOO 50.62-52.12 */
  { s: 50.62, e: 52.12, f(lt, u, t) { giantAt(t); snowDay([-4.5, 0, 8]); wind(); place(finn, -4.5, 0, 8.4, face2(-4.5, 8.4, -4.5, 6.4, -10, 7.8, 0.72), KID); snowOn(finn, false, 0, true); const h = LT(t, 51.0, 51.5);
      finn.setExpr(t < 51.05 ? 'nervous' : 'happy'); finn.headG.rotation.z = 0.12 * ease(h); finn.headG.rotation.x = -0.1 * ease(h); idle(finn, t, 0.6);
      lbl('METOO', 0, -4.5, 2.3, 8.4, 0.8, LT(t, 50.9, 51.25)); CM([-10, 1.5, 7.7], [-9.6, 1.5, 7.9], [-4.5, 1.15, 8.4], [-4.5, 1.15, 8.4], u, 40); } },
];

const SHOTS6 = [
  /* 29. In this town, every snowball carries a message, and that one was the best 52.12-55.76 */
  { s: 52.12, e: 55.76, f(lt, u, t) { endScene(t); CM([-12.0, 1.5, 8.4], [-11.0, 1.5, 8.5], [-4.5, 1.12, 8.55], [-4.5, 1.12, 8.55], u, 42); } },
  /* 30. loop tail: up, white-out, land on the hook 55.76-END */
  { s: 55.76, e: END, f(lt, u, t) { const T0 = END - 0.04;
      if (lt < 0.45) { HANDHELD = 1 - ease(LT(lt, 0, 0.3)); endScene(t); const k = ease(lt / 0.45); CM([-11.0, 1.5, 8.5], [-9.8, 3.4, 9.2], [-4.5, 1.12, 8.55], [-4.5, 1.12, 8.55], k, 42); FLASH = ease(LT(lt, 0.2, 0.45)); }
      else { HANDHELD = 0; snowDay([0, 0, 15]); wind(); hookScene(t - T0, T0); hookCam(0, t); FLASH = 1 - ease(LT(lt, 0.45, 0.7)); } } },
];
function endScene(t) { giantAt(t); snowDay([-4.5, 0, 8]); wind(); porchAt(t); place(finn, -4.5, 0, 8.05, face2(-4.5, 8.05, -4.5, 9.05, -11.5, 8.55, 0.8), KID); place(kai, -4.5, 0, 9.05, face2(-4.5, 9.05, -4.5, 8.05, -11.5, 8.55, 0.8), KID);
  finn.setExpr('happy'); kai.setExpr('smile'); snowOn(finn, false, 0, true); snowOn(kai, true, 2); finn.headG.rotation.z = 0.08 * Math.sin(t * 2.4); kai.headG.rotation.z = -0.08 * Math.sin(t * 2.2 + 1); finn.armL.rotation.z = -0.2 + Math.sin(t * 3) * 0.05; idle(finn, t, 0.8); idle(kai, t, 0.8, 2);
  const pop = 1 + 0.18 * Math.exp(-Math.max(0, t - 55.4) * 8) * (t > 55.4 ? 1 : 0); lbl('METOO', 0, -4.5, 2.4, 8.55, 0.8 * pop, LT(t, 52.12, 52.4)); fx.sparkles(55.4, Wv(-4.5, 1.9, 7.3), { size: 0.7 }); fx.sparkles(55.42, Wv(-4.5, 1.9, 9.8), { size: 0.7 }); }
