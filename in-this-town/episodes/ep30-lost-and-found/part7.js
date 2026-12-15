// ===================== shots 1 to 14: the street =====================
const SPOT = (t, a, b) => LT(t, a, b);
const sidewalkZ = 2.5;
const SHOTS_A = [
  /* 1. hook: In this town, nothing stays lost. 0-3.03 */
  { s: 0, e: 3.03, f(lt, u, t) { HANDHELD = sm(0, 0.9, t); hookScene(t); hookCam(ease(u * 0.8), t); } },
  /* 2. Drop a glove 3.03-4.03 */
  { s: 3.03, e: 4.03, f(lt, u, t) { streetDay([0, 0, 3]); lineItems(0); const wx = 1.7 - 1.7 * (t - 3.03); place(walker, 'S', wx, 0, sidewalkZ, -Math.PI / 2, 1); walk(walker, (t - 3.03) * 7, 0.55); walker.setExpr('smile'); walker.armR.rotation.z = 0.1;
      const tau = Math.max(0, t - 3.3); const gx = 1.7 - 1.7 * (3.3 - 3.03), y0 = 0.95; let y = tau <= 0 ? y0 : Math.max(0.12, y0 - 4.9 * tau * tau); if (tau > 0.43) y = 0.12 + 0.12 * Math.abs(Math.sin((tau - 0.43) * 9)) * Math.exp(-(tau - 0.43) * 6);
      if (tau > 0) { looseGlove.visible = true; looseGlove.position.set(gx - 0.08 * Math.min(1, tau * 3) + OX, y, sidewalkZ + 0.18); looseGlove.rotation.set(tau < 0.43 ? tau * 5 : 1.5, 0.3, tau < 0.43 ? tau * 6 : 0.8); }
      CM('S', [1.2, 1.3, 9.6], [0.4, 1.3, 9.2], [0.55, 0.95, 2.5], [-0.1, 0.9, 2.5], u, 44); } },
  /* 3. lose a tooth 4.03-5.08 */
  { s: 4.03, e: 5.08, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0); place(kid1, 'S', -0.6, 0, 2.6, faceTo(-0.6, 2.6, -1.8, 5.8), KID); const tau = t - 4.38; kid1.setExpr(tau < 0 ? 'grin' : 'shock'); kid1.headG.rotation.x = tau < 0 ? 0 : 0.2 * Math.min(1, tau * 5); kid1.armR.rotation.x = tau < 0 ? -1.3 : lerp(-1.3, 0, ease(tau / 0.4)); idle(kid1, t, 0.8);
      if (tau > 0) { looseTooth.visible = true; const px = -0.6 + 0.35 * tau * 1.2, py = 1.42 + 2.6 * tau - 4.9 * tau * tau * 1.1, pz = 2.85 + 1.6 * tau; looseTooth.position.set(px + OX, py, pz); looseTooth.rotation.set(tau * 9, tau * 5, tau * 7); }
      CM('S', [-1.6, 1.5, 7.2], [-1.9, 1.5, 6.8], [-0.7, 1.2, 2.7], [-0.9, 1.15, 2.9], u, 40); } },
  /* 4. leave a kite in a tree 5.08-6.66 */
  { s: 5.08, e: 6.66, f(lt, u, t) { streetDay([-6, 0, 3]); lineItems(0); place(kid2, 'S', -5.3, 0, 4.0, faceTo(-5.3, 4.0, -6.4, 3.0) + 0.6, KID); kid2.setExpr(t < 5.9 ? 'happy' : 'shock'); lookUp(kid2, 0.45); kid2.armR.rotation.x = -1.6; kid2.armR.rotation.z = -0.25; idle(kid2, t, 0.6); const hp = handPos(kid2, 'R');
      const k0 = new THREE.Vector3(-5.0 + OX, 3.0, 4.1), k1 = new THREE.Vector3(-6.4 + OX, 4.5, 5.2); const f = ease(SPOT(t, 5.1, 5.95)); const kp = k0.clone().lerp(k1, f); kp.y += Math.sin(f * Math.PI) * 1.4; if (t < 5.95) kp.x += Math.sin(t * 7) * 0.12 * (1 - f);
      treeKite.visible = true; treeKite.position.copy(kp); treeKite.scale.setScalar(1.0); treeKite.rotation.set(0, 0.2, -0.4 + Math.sin(t * 5) * 0.15 * (t < 5.95 ? 1 : 0.2)); strand(hp, kp.clone().add(new THREE.Vector3(0, -0.2, 0)));
      CM('S', [-3.4, 1.2, 8.4], [-3.6, 1.4, 8.1], [-6.0, 3.2, 2.8], [-6.0, 3.3, 2.8], u, 56); } },
  /* 5. By morning, it's waiting at 6.66-8.3 */
  { s: 6.66, e: 8.3, f(lt, u, t) { setSigns(true, true); streetDay([0, 0, 4]); const k = LINE.map((g, i) => SPOT(t, 6.7 + i * 0.16, 7.15 + i * 0.16)); lineItems(0, k, t);
      LINE.forEach((g, i) => { if (t > 6.7 + i * 0.16 && t < 7.0 + i * 0.16) fx.sparkles(6.7 + i * 0.16 + 0.05, [g.position.x - OX, 2.5, 1.9], { size: 0.5, n: 6, life: 0.6 }); });
      CM('S', [-1.2, 1.6, 12.6], [0.7, 2.3, 11.6], [0, 2.6, 0], [0, 2.9, 0], u, 52); } },
  /* 6. Miss Pim's Lost and Found 8.3-10.08 */
  { s: 8.3, e: 10.08, f(lt, u, t) { setSigns(true, true); streetDay([0, 0, 4]); lineItems(0, undefined, t); CM('S', [0, 2.7, 12.4], [0, 2.9, 10.9], [0, 3.2, 0], [0, 3.2, 0], u, 52); } },
  /* 7. There's only one rule. 10.08-12.3 */
  { s: 10.08, e: 12.3, f(lt, u, t) { setSigns(false, true); streetDay([1, 0, 1]); lineItems(0, undefined, t); place(pim, 'S', 0.55, 0.2, 0.75, 0.15, PIMS); pim.setExpr('smile'); pim.hips.rotation.x = 0.04; pim.armL.rotation.x = -0.3 + Math.sin(t * 1.4) * 0.05; pim.armR.rotation.x = -0.5; pim.armR.rotation.z = -0.1; TALK(pim, t, 0.2); idle(pim, t, 0.8);
      CM('S', [0.8, 1.75, 6.4], [0.9, 1.7, 5.9], [1.2, 1.55, 1.0], [1.2, 1.55, 1.0], u, 50); } },
  /* 8. Never ask Miss Pim where things come from. 12.3-14.42 */
  { s: 12.3, e: 14.42, f(lt, u, t) { streetDay([0, 0, 1]); lineItems(0, undefined, t); place(pim, 'S', 0.0, 0.2, 0.6, 0, PIMS); pim.setExpr(t < 13.2 ? 'smile' : 'smug'); pim.headG.rotation.z = 0.12 * ease(SPOT(t, 12.6, 13.2)); idle(pim, t, 0.8); pim.armL.rotation.x = -0.25; pim.armR.rotation.x = -0.25;
      if (t > 13.0 && t < 13.2) fx.sparkles(13.0, [0, 1.3, -0.3], { size: 0.8, n: 10, life: 0.9 });
      CM('S', [0.0, 1.0, 5.4], [0.0, 1.35, 3.6], [0, 1.65, 0.5], [0, 1.85, 0.5], u, 40); } },
  /* 9. I'm Lily 14.42-17.0 */
  { s: 14.42, e: 17.0, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -1.2, 0, 2.5, faceTo(-1.2, 2.5, -3.2, 5.4) + 0.2, KID); lily.setExpr(t < 16.6 ? 'smile' : 'nervous'); idle(lily, t, 1.0); ponySwing(lily, t); lily.armR.rotation.z = 0.12;
      CM('S', [-3.4, 1.45, 5.6], [-2.9, 1.45, 5.3], [-1.2, 1.18, 2.5], [-1.2, 1.2, 2.5], u, 40); } },
  /* 10. last week I lost the most important thing 17.0-19.71 */
  { s: 17.0, e: 19.71, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -1.0, 0, 2.5, faceTo(-1.0, 2.5, 2.8, 5.6), KID); lily.setExpr('nervous'); const pat = Math.sin(t * 6.5);
      lily.armL.rotation.x = -0.15 + pat * 0.2; lily.armL.rotation.z = -0.35; lily.armR.rotation.x = -0.15 - pat * 0.2; lily.armR.rotation.z = 0.35; lily.headG.rotation.y = Math.sin(t * 2.2) * 0.45; lily.headG.rotation.x = 0.12; ponySwing(lily, t);
      CM('S', [2.9, 1.5, 5.6], [2.4, 1.5, 5.2], [-1.0, 1.22, 2.5], [-1.0, 1.22, 2.5], u, 42); } },
  /* 11. Grandma's silver ring 19.71-21.36 */
  { s: 19.71, e: 21.36, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -1.2, 0, 2.5, faceTo(-1.2, 2.5, -0.5, 5.4), KID); lily.setExpr(t < 20.3 ? 'smile' : 'happy'); lily.armR.rotation.x = -2.0 * ease(SPOT(t, 19.74, 20.1)); lily.armR.rotation.z = -0.15; lily.headG.rotation.x = 0.25; idle(lily, t, 0.5); ponySwing(lily, t);
      CM('S', [-0.3, 1.5, 6.4], [-0.45, 1.45, 5.9], [-1.0, 1.28, 2.9], [-1.0, 1.25, 2.9], u, 38); const hp = handPos(lily, 'R'); showAt(heldRing, hp, 1.5, [0, 0.07, 0.02]); fx.sparkles(20.38, [hp.x - OX, hp.y + 0.1, hp.z], { size: 0.45, n: 8, life: 0.8 }); } },
  /* 12. She gave it to me the day she moved away 21.36-23.64 */
  { s: 21.36, e: 23.64, f(lt, u, t) { streetDay([1, 0, 3]); lineItems(0, undefined, t); walkZ(grandma, 'S', [[1.0, 2.6], [12, 2.6]], Math.max(0, t - 21.6) * 1.15, 0, 0.95);
      grandma.hold(suitcase, 'L'); suitcase.visible = true; suitcase.position.set(0, -0.05, 0.03); suitcase.rotation.set(0, Math.PI / 2, 0); suitcase.scale.setScalar(1 / 0.95); grandma.armR.rotation.x = Math.sin(t * 3) * 0.2 - 0.1; if (t >= 21.6) grandma.headG.rotation.y = -0.5 * ease(SPOT(t, 22.2, 22.6)); grandma.setExpr('smile');
      place(lily, 'S', -0.2, 0, 2.6, faceTo(-0.2, 2.6, 1.4, 5.2), KID); lily.setExpr(t < 22.6 ? 'happy' : 'nervous'); lily.armL.rotation.z = -2.3 + Math.sin(t * 7) * 0.3; lily.armR.rotation.x = -0.6; lily.armR.rotation.z = 0.1; idle(lily, t, 0.5); ponySwing(lily, t);
      CM('S', [-0.9, 1.5, 8.2], [-0.4, 1.5, 7.9], [0.6, 1.3, 2.6], [1.2, 1.3, 2.6], u, 50); } },
  /* 13. I ran to Miss Pim's 23.64-25.4 */
  { s: 23.64, e: 25.4, f(lt, u, t) { streetDay([-3, 0, 2]); lineItems(0, undefined, t); walkZ(lily, 'S', [[-9, 2.5], [-1.3, 2.5], [-0.3, 1.0]], (t - 23.64) * 5.4, 0, KID, true); lily.setExpr('happy'); ponySwing(lily, t * 3, 0.3);
      const lx = lily.g.position.x - OX, lz = lily.g.position.z; CM('S', [3.4, 1.35, 6.4], [2.8, 1.35, 5.8], [lx, 1.15, lz], [lx, 1.15, lz], u, 40); } },
];
