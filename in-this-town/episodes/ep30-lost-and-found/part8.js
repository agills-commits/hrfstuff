// ===================== shots 14 to 24: the shop, the sneak, the back room =====================
function inShop(fx_ = [0, 1, 0], i = 35) { shopLight(fx_); lamp(lampA, 'I', 0, 3.0, -0.5, i); lamp(lampB, 'I', -2.5, 2.2, 1.0, i * 0.4); }
const PIMBEHIND = [-1.0, -2.4];
const SHOTS_B = [
  /* 14. Mittens 25.4-26.2 */
  { s: 25.4, e: 26.2, f(lt, u, t) { inShop(); CM('I', [-3.7, 1.7, 0.4], [-2.5, 1.7, 0.4], [-3.4, 1.9, -3.7], [-2.2, 1.9, -3.7], u, 44); } },
  /* 15. marbles 26.2-27.2 */
  { s: 26.2, e: 27.2, f(lt, u, t) { inShop(); CM('I', [-2.4, 2.0, -0.1], [-0.9, 2.0, -0.1], [-2.1, 2.25, -3.6], [-0.6, 2.25, -3.6], u, 42); } },
  /* 16. a whole bicycle 27.2-28.26 */
  { s: 27.2, e: 28.26, f(lt, u, t) { inShop(); place(lily, 'I', -3.0, 0, 2.2, faceTo(-3.0, 2.2, -4.3, 0.3) + 0.3, KID); lily.setExpr('shock'); lookUp(lily, 0.15); idle(lily, t, 0.6); ponySwing(lily, t);
      CM('I', [-0.1, 1.3, 3.6], [-0.5, 1.3, 3.4], [-4.0, 0.8, 0.5], [-4.0, 0.8, 0.5], u, 54); } },
  /* 17. But no ring. 28.26-29.24 */
  { s: 28.26, e: 29.24, f(lt, u, t) { inShop(); place(lily, 'I', -2.3, 0, -0.1, Math.PI + 0.1, KID); lily.setExpr(t < 28.7 ? 'shock' : 'nervous'); lily.headG.rotation.x = 0.35 * ease(SPOT(t, 28.3, 28.6)); lily.armL.rotation.x = -0.4; lily.armR.rotation.x = -0.4; idle(lily, t, 0.6); ponySwing(lily, t);
      CM('I', [-1.5, 2.15, -3.45], [-1.8, 2.05, -3.3], [-2.3, 1.25, -0.8], [-2.3, 1.25, -0.8], u, 44); } },
  /* 18. Come back tomorrow 29.24-31.2 */
  { s: 29.24, e: 31.2, f(lt, u, t) { inShop(); place(pim, 'I', PIMBEHIND[0], 0, PIMBEHIND[1], 0.1, PIMS); pim.setExpr('smile'); TALK(pim, t, 1); idle(pim, t, 0.8); pim.armR.rotation.x = -0.9; pim.armR.rotation.z = -0.1; pim.hips.rotation.x = 0.03;
      CM('I', [0.5, 1.6, 1.6], [0.2, 1.6, 1.4], [-1.0, 1.5, -2.4], [-1.0, 1.5, -2.4], u, 36); } },
  /* 19. Miss Pim said, like she always does 31.2-33.85 */
  { s: 31.2, e: 33.85, f(lt, u, t) { inShop(); place(pim, 'I', PIMBEHIND[0], 0, PIMBEHIND[1], 0.55, PIMS); pim.setExpr(t < 32.9 ? 'smile' : 'happy'); idle(pim, t, 0.8); pim.headG.rotation.z = 0.08; pim.armR.rotation.x = -0.9 + Math.sin(t * 2) * 0.05; pim.armR.rotation.z = -0.1;
      place(lily, 'I', -1.8, 0, -0.35, Math.PI - 0.6, KID); lily.setExpr('nervous'); lily.headG.rotation.x = 0.1; idle(lily, t, 0.6, 2); ponySwing(lily, t);
      CM('I', [3.7, 1.7, 0.7], [3.4, 1.7, 0.3], [-1.35, 1.5, -1.35], [-1.35, 1.5, -1.35], u, 44); } },
  /* 20. The next day, my friend Max and I 33.85-35.5 */
  { s: 33.85, e: 35.5, f(lt, u, t) { streetDay([0, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -0.6, 0, 2.5, faceTo(-0.6, 2.5, 0.2, 5.8) - 0.15, KID); place(max, 'S', 0.7, 0, 2.5, faceTo(0.7, 2.5, 0.2, 5.8) + 0.15, KID);
      lily.setExpr('smile'); max.setExpr(t > 35.0 ? 'grin' : 'smile'); max.armL.rotation.z = t > 35.1 ? -2.4 + Math.sin(t * 9) * 0.3 : 0; idle(lily, t, 0.7); idle(max, t, 0.7, 1); ponySwing(lily, t);
      CM('S', [0.2, 1.5, 8.4], [0.1, 1.5, 7.8], [0.05, 1.25, 2.5], [0.05, 1.25, 2.5], u, 40); } },
  /* 21. snuck into the back room 35.5-37.43 */
  { s: 35.5, e: 37.43, f(lt, u, t) { inShop([0, 1, 0], 18); const d = Math.min(1, (t - 35.5) / 1.55);
      walkZ(lily, 'I', [[2.3, 0.2], [3.1, -1.4], [3.85, -3.2]], d * 3.4, 0, KID); walkZ(max, 'I', [[1.5, 0.9], [2.4, -0.8], [3.0, -2.2]], d * 3.0, 0, KID);
      for (const c of [lily, max]) { c.hips.rotation.x = 0.22; c.hips.position.y -= 0.1; c.headG.rotation.y = Math.sin(t * 2.4) * 0.7; c.headG.rotation.x = -0.1; c.setExpr('nervous'); }
      if (d >= 1) { lily.legL.rotation.x = lily.legR.rotation.x = 0; lily.armL.rotation.x = lily.armR.rotation.x = 0; }
      IR.userData.door.rotation.y = 1.4 * ease(SPOT(t, 36.85, 37.3)); ponySwing(lily, t);
      CM('I', [-0.9, 1.75, 3.7], [0.0, 1.65, 3.2], [2.4, 1.2, -1.2], [3.0, 1.2, -1.6], u, 48); } },
];
