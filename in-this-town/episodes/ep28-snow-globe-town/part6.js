// ===================== part 3: dark sky, the glass, outside =====================
const NIGHTK = t => 0.55 * sm(43.9, 45.9, t) + 0.45 * sm(46.0, 47.4, t);
const SHOTS3 = [
  /* 17. the night before Christmas Eve 43.07-45.8 */
  { s: 43.07, e: 45.8, f(lt, u, t) { const k = NIGHTK(t); snowTown(k, [0, 0, 0]); placeG(nora, 0, 0, -0.8, Math.PI / 2, KID); placeG(sam, 0, 0, 0.7, Math.PI / 2, SAMK); for (const c of [nora, sam]) { c.headG.rotation.x = -0.35 * sm(43.8, 44.6, t); idle(c, t, 0.5, c === sam ? 2 : 0); } nora.setExpr('smile'); sam.setExpr('smile');
      CM([-5.2, 1.3, 0.2], [-4.4, 1.35, 0.2], [3, 3.0, 0], [3, 3.2, 0], u, 52); } },
  /* 18. the whole sky went dark 45.8-47.87 */
  { s: 45.8, e: 47.87, f(lt, u, t) { const k = NIGHTK(t); snowTown(k, [0, 0, 0]); placeG(nora, 0, 0, -0.62, Math.PI / 2, KID); placeG(sam, 0, 0, 0.58, Math.PI / 2, SAMK); nora.headG.rotation.x = -0.45; sam.headG.rotation.x = -0.45; nora.setExpr(t > 46.9 ? 'shock' : 'nervous'); sam.setExpr(t > 46.9 ? 'shock' : 'nervous'); idle(nora, t, 0.4); idle(sam, t, 0.4, 2);
      CM([4.2, 1.15, 0.0], [3.5, 1.2, 0.0], [0, 1.3, 0], [0, 1.3, 0], u, 46); } },
  /* 19. Sam and I took a flashlight to the wall 47.87-50.77 */
  { s: 47.87, e: 50.77, f(lt, u, t) { snowTown(1, [0, 3, 36]); const z = lerp(28.5, 40.5, ease(LT(t, 47.9, 50.6))); const ph = (z - 28.5) / STRIDE * Math.PI * 2 * 1.3;
      place(nora, 0.7, hillY(z), z, 0, KID); walk(nora, ph, 0.5); const f = holdFlash(nora, 'R'); nora.armR.rotation.x = -1.1; f.rotation.x = 1.1; nora.armL.rotation.x = Math.sin(ph) * 0.3; nora.setExpr('smile');
      place(sam, -0.3, hillY(z - 1.1), z - 1.1, 0, SAMK); walk(sam, ph + 1, 0.5); sam.setExpr('smile');
      fillL.intensity = 22; fillL.position.set(OX + 1.0, hillY(z) + 2.2, z + 3.2);
      CM([-6.2, hillY(z) + 1.4, z - 0.2], [-6.2, hillY(z) + 1.4, z - 0.2], [0.2, hillY(z) + 0.85, z - 0.3], [0.2, hillY(z) + 0.85, z - 0.3], 0, 46); } },
  /* 20. cold and smooth, like glass 50.77-54.18 */
  { s: 50.77, e: 54.18, f(lt, u, t) { snowTown(1, [0, 6, 43]); wallOn(); frostPane.visible = true; drawFrost(0); standNora(nora, 0, 44.15, 0, KID); nora.armR.rotation.set(-1.5, 0, -0.12); nora.setExpr(t > 52.6 ? 'happy' : 'nervous'); nora.headG.rotation.y = 0.1; idle(nora, t, 0.25); nora.armR.rotation.x = -1.5; nora.armR.rotation.z = -0.12;
      standNora(sam, -1.5, 43.7, 0.25, SAMK); sam.setExpr('smile'); sam.headG.rotation.y = -0.1; idle(sam, t, 0.4, 2); BLOOM = 0.4;
      fillL.intensity = 12; fillL.position.set(OX + 2.5, 10, 41.5); fx.puff(51.4, Wv(0.3, 8.1, 44.0), { size: 0.3, colors: ['#ffffff', '#dfeeff'], n: 8, life: 1.2 }); fx.puff(53.0, Wv(0.3, 8.1, 44.0), { size: 0.3, colors: ['#ffffff', '#dfeeff'], n: 8, life: 1.2 });
      CM([3.4, 8.3, 41.6], [3.0, 8.3, 41.9], [0.2, 7.9, 44.5], [0.2, 7.9, 44.5], u, 40); } },
  /* 21. Sam wiped away the frost 54.18-57.1 */
  { s: 54.18, e: 57.1, f(lt, u, t) { snowTown(1, [0, 6, 43]); wallOn(); roomG.visible = true; frostPane.visible = true; const k = ease(LT(t, 54.5, 56.5)); drawFrost(k);
      standNora(sam, 0.2, 43.9, 0, SAMK); sam.setExpr('smile'); const wp = wipeWorld(k); sam.armR.rotation.x = 0; sam.g.updateMatrixWorld(true); aimArm(sam, sam.armR, wp); sam.headG.rotation.y = -0.9; sam.headG.rotation.x = 0.05; BLOOM = 0.4;
      standNora(nora, 1.9, 43.5, -0.2, KID); nora.setExpr('shock'); nora.headG.rotation.y = -0.2; idle(nora, t, 0.4);
      fillL.intensity = 12; fillL.position.set(OX - 2.0, 10, 41.0); lampL.intensity = 40 * sm(55.0, 56.6, t); lampL.position.set(OX + 0.2, 8.6, 47.0);
      CM([-3.4, 8.1, 41.6], [-3.0, 8.1, 42.0], [0.3, 7.65, 44.4], [0.3, 7.65, 44.4], u, 38); } },
  /* 22. a giant bedroom 57.1-59.28 */
  { s: 57.1, e: 59.28, f(lt, u, t) { roomMood(); roomG.visible = true; fx.weather('snow', { density: 0.5 }); POV = 1; POVR = 0.9 + 0.12 * sm(57.1, 58.4, t); DOF = 0.5;
      CM([0.5, 8.4, 40.0], [0.2, 8.6, 41.5], [-40, 20, 700], [-130, 60, 700], u, 56); } },
  /* 23. a Christmas tree as tall as a mountain 59.28-62.22 */
  { s: 59.28, e: 62.22, f(lt, u, t) { roomMood(); roomG.visible = true; POV = 1; POVR = 1.0; DOF = 0.4;
      CM([-2, 8.5, 38], [3, 8.5, 40], [300, 20, 560], [330, 800, 580], u, 62); } },
  /* 24. our sun was a giant bedside lamp 62.22-64.67 */
  { s: 62.22, e: 64.67, f(lt, u, t) { roomMood(); roomG.visible = true; POV = 1; POVR = 1.0; DOF = 0.4; lampL.intensity = 0;
      CM([22, 9, 6], [28, 9.5, 10], [190, 30, 38], [190, 66, 40], u, 54); } },
  /* 25. more tiny towns on a shelf 64.67-69.2 */
  { s: 64.67, e: 69.2, f(lt, u, t) { roomMood(); roomG.visible = true; POV = 1; POVR = 1.0; DOF = 0.4;
      CM([-4, 9, 40], [-8, 9, 41], [-330, 70, 790], [-30, 70, 790], u, 40); } },
  /* 26a. the gold letter 69.2-70.9 */
  { s: 69.2, e: 70.9, f(lt, u, t) { snowTown(1, [12, 2, 32]); letterA.visible = true; placeG(nora, 10.0, 0, 30.2, yawTo(10, 30.2, 14, 33), KID); placeG(sam, 11.3, 0, 29.4, yawTo(11.3, 29.4, 14, 33), SAMK); nora.setExpr('smile'); sam.setExpr('smile');
      nora.position; const f = holdFlash(nora, 'R'); nora.armR.rotation.x = -1.2; f.rotation.x = 1.2; f.rotation.y = 0.35; fillL.intensity = 35; fillL.position.set(OX + 11, hillY(31) + 2.8, 29.8);
      place(nora, 10.0, hillY(30.2), 30.2, yawTo(10, 30.2, 14, 33), KID); place(sam, 11.3, hillY(29.4), 29.4, yawTo(11.3, 29.4, 14, 33), SAMK);
      CM([4.5, hillY(26) + 1.7, 24.5], [5.5, hillY(26) + 1.9, 25.0], [12.3, hillY(32) + 1.4, 32], [12.6, hillY(32) + 1.6, 32.3], u, 48); } },
  /* 26b. the name painted on the bottom of our world 70.9-73.28 */
  { s: 70.9, e: 73.28, f(lt, u, t) { roomMood(); roomG.visible = true; DOF = 0.7; BLOOM = 0.5; glints.visible = false; sunHalo.visible = false;
      CM([0, -4.5, -128], [0, -4.8, -112], [0, -6.5, -54], [0, -6.5, -54], u, 42); fillL.intensity = 0; } },
];
