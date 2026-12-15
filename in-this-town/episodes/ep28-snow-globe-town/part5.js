// ===================== part 2: grown-ups, Nora, the wall, three clues =====================
const SHOTS2 = [
  /* 6. grown-ups shrug 11.22-14.34 */
  { s: 11.22, e: 14.34, f(lt, u, t) { snowTown(0, [-2, 0, 0]); quake(t, 0.35, 0.05 * Math.sin(t * 3)); const sh = sm(12.4, 13.0, t) * (1 - sm(14.0, 14.3, t)); const w = sm(13.2, 13.8, t);
      place(baker, -1.5, 0, 0.95, -1.45, 1); baker.setExpr(w > 0.5 ? 'smug' : 'smile'); baker.armL.rotation.set(-0.5 * sh, 0, -0.9 * sh); baker.armR.rotation.set(-0.5 * sh, 0, 0.9 * sh); baker.headG.rotation.z = 0.15 * sh; baker.hips.position.y += 0.05 * sh; idle(baker, t, 0.5);
      place(mayor, -1.9, 0, -0.95, -1.7, 1); mayor.setExpr(w > 0.5 ? 'smug' : 'smile'); mayor.armL.rotation.set(-0.5 * sh, 0, -0.9 * sh); mayor.armR.rotation.set(-0.5 * sh, 0, 0.9 * sh); mayor.headG.rotation.z = -0.15 * sh; mayor.hips.position.y += 0.05 * sh; idle(mayor, t, 0.5, 2);
      CM([-10.5, 1.6, 0.0], [-9.5, 1.65, 0.0], [-1.7, 1.28, 0.0], [-1.7, 1.28, 0.0], u, 40); } },
  /* 7. I'm Nora, the snow measurer 14.34-17.47 */
  { s: 14.34, e: 17.47, f(lt, u, t) { snowTown(0, [-3, 0, 0.3]); standNora(nora, -3, 0.3, -1.45); nora.setExpr(t > 16.6 ? 'happy' : 'smile'); ruler(nora, 0.25, 'R', 0.55); nora.armL.rotation.z = -0.2; idle(nora, t, 1); nora.headG.rotation.z += 0.08;
      CM([-6.6, 1.55, -0.4], [-6.1, 1.55, -0.3], [-3, 1.19, 0.3], [-3, 1.19, 0.3], u, 40); } },
  /* 8. climbing the north hill with my ruler 17.47-20.66 */
  { s: 17.47, e: 20.66, f(lt, u, t) { snowTown(0, [7, 0, 28]); const z = lerp(20.5, 33.5, ease(LT(t, 17.5, 20.5))); const ph = (z - 20.5) / STRIDE * Math.PI * 2 * 1.4;
      place(nora, 7, hillY(z), z, 0, KID); walk(nora, ph, 0.55); nora.hips.rotation.x = 0.12; nora.setExpr('smile'); ruler(nora, 0.2, 'R', 0.5); nora.armL.rotation.x = Math.sin(ph) * 0.4;
      CM([2.4, hillY(z - 2) + 1.5, z - 3.6], [2.4, hillY(z - 2) + 1.5, z - 3.6], [7, hillY(z) + 1.3, z + 0.3], [7, hillY(z) + 1.3, z + 0.3], 0, 46); } },
  /* 9. the snow stops at the same place 20.66-24.29 */
  { s: 20.66, e: 24.29, f(lt, u, t) { snowTown(0, [3, 6, 40]); wallOn(); const dig = sm(21.4, 22.2, t);
      standNora(nora, 3.6, 41.2, 0.25, KID); nora.hips.rotation.x = 0.42 * dig; nora.hips.position.y -= 0.12 * dig; nora.armR.rotation.x = -0.9 * dig - 0.3; nora.armL.rotation.x = -0.4 * dig; nora.headG.rotation.x = 0.35 * dig; nora.setExpr('smile'); idle(nora, t, 0.6);
      rulerStuck.visible = true; rulerStuck.position.set(OX + 4.9, hillY(43.6) + 0.35, 43.4); rulerStuck.rotation.set(0, 0.5, 0);
      CM([-5.5, 7.3, 38.0], [-4.5, 7.4, 38.6], [4.6, 7.3, 44.2], [5.6, 7.4, 44.6], u, 44); } },
  /* 10. an invisible wall, you can see the sky through it 24.29-27.0 */
  { s: 24.29, e: 27.0, f(lt, u, t) { snowTown(0, [0, 6, 44]); wallOn(); const reach = sm(25.4, 26.1, t);
      standNora(nora, 0, 43.9, 0, KID); nora.armR.rotation.x = -1.45 * reach; nora.armR.rotation.z = 0.05; nora.armL.rotation.x = -0.3; nora.setExpr(reach > 0.5 ? 'shock' : 'smile'); nora.headG.rotation.x = -0.12 * reach; idle(nora, t, 0.4);
      fx.rings(26.05, Wv(0.1, 7.55, 45.3), { size: 0.9, color: '#d8f0ff', n: 4 });
      CM([-4.4, 8.3, 43.0], [-3.8, 8.35, 43.2], [0.5, 7.5, 45.0], [0.9, 7.8, 46.0], u, 46); } },
  /* 11. can't walk through it 27.0-29.41 */
  { s: 27.0, e: 29.41, f(lt, u, t) { snowTown(0, [0, 6, 44]); wallOn(); const ph = t * 7.5;
      standNora(nora, 0, 43.9, 0, KID); walk(nora, ph, 0.5); nora.hips.rotation.x = 0.28; nora.armL.rotation.x = -1.2; nora.armR.rotation.x = -1.2; nora.setExpr(t > 28.0 ? 'strain' : 'nervous'); nora.g.position.z += 0.07 * Math.sin(ph * 1.2);
      fx.rings(27.6, Wv(0.2, 7.6, 45.3), { size: 0.7, color: '#d8f0ff', n: 3 }); fx.rings(28.9, Wv(-0.4, 7.4, 45.3), { size: 0.7, color: '#d8f0ff', n: 3 });
      CM([-4.6, 8.3, 41.5], [-4.3, 8.3, 41.8], [0.3, 7.5, 44.5], [0.3, 7.5, 44.5], u, 46); } },
  /* 12. Grandpa says never touch it 29.41-31.96 */
  { s: 29.41, e: 31.96, f(lt, u, t) { snowTown(0, [-3, 0, 0]); place(grandpa, -3, 0, 0, -1.5, 1); const w = sm(30.2, 30.6, t); grandpa.setExpr('deadpan'); grandpa.armR.rotation.set(-1.35 * w, 0, 0.15 + Math.sin(t * 10) * 0.22 * w); grandpa.armL.rotation.z = -0.1; idle(grandpa, t, 0.5);
      CM([-7.4, 1.8, 0.2], [-6.9, 1.8, 0.2], [-3, 1.58, 0], [-3, 1.58, 0], u, 40); } },
  /* 13. three strange things 31.96-35.58 */
  { s: 31.96, e: 35.58, f(lt, u, t) { snowTown(0, [-3, 0, 0.3]); standNora(nora, -3, 0.3, -1.5, KID); nora.setExpr(t > 33.3 ? 'nervous' : 'smile'); nora.headG.rotation.z = 0.12 * sm(32.5, 33.2, t); nora.armR.rotation.set(-0.9, 0, 0.3); idle(nora, t, 0.6);
      for (const [q, x] of [[33.15, -1], [33.75, 0], [34.35, 1]]) fx.pop(q, '?', Wv(-3, 2.2, 0.3 + x * 0.32), { size: 0.7, color: '#ffd23f', color2: '#ff8a3d', text: '#222', life: 1.0, lines: false });
      CM([-6.6, 1.55, -0.2], [-6.0, 1.55, -0.1], [-3, 1.19, 0.3], [-3, 1.19, 0.3], u, 40); } },
  /* 14. one, our sun never moves 35.58-38.04 */
  { s: 35.58, e: 38.04, f(lt, u, t) { snowTown(0, [8, 0, 0]); const p = sm(36.2, 36.8, t); standNora(nora, 8, 0, yawTo(8, 0, 1.5, -4) + 0.3, KID); nora.armR.rotation.set(-2.9 * p, 0, -0.35 * p); nora.setExpr('smile'); nora.headG.rotation.x = -0.3 * p; idle(nora, t, 0.4);
      CM([1.5, 0.8, -4.2], [1.9, 0.85, -4.2], [18.5, 4.6, 3.2], [19.5, 5.0, 3.6], u, 54); } },
  /* 15. a giant gold letter under the snow 38.04-40.4 */
  { s: 38.04, e: 40.4, f(lt, u, t) { snowTown(0, [12, 2, 32]); letterA.visible = true; const dg = Math.sin(t * 9); standNora(nora, 10.6, 31.6, yawTo(10.6, 31.6, 14, 33), KID); nora.hips.rotation.x = 0.55; nora.armL.rotation.x = -1.0 + 0.5 * dg; nora.armR.rotation.x = -1.0 - 0.5 * dg; nora.setExpr('smile'); nora.headG.rotation.x = 0.2;
      for (let k = 0; k < 5; k++) fx.dust(38.4 + k * 0.4, Wv(11.6, hillY(32) + 0.3, 32.2), { size: 0.35 });
      CM([5.5, hillY(26) + 2.4, 23.5], [6.5, hillY(26) + 2.6, 24.5], [12.3, hillY(32) + 1.7, 32.5], [12.8, hillY(32) + 1.9, 32.6], u, 48); } },
  /* 16. taller than me 40.4-43.07 */
  { s: 40.4, e: 43.07, f(lt, u, t) { snowTown(0, [12, 2, 32]); letterA.visible = true; standNora(nora, 9.7, 30.6, yawTo(9.7, 30.6, 12, 32), KID); const up = sm(41.9, 42.5, t); nora.armR.rotation.set(-3.0 * up, 0, -0.2); nora.setExpr(up > 0.5 ? 'shock' : 'smile'); nora.headG.rotation.x = -0.35 * sm(40.5, 41.3, t); idle(nora, t, 0.4);
      CM([4.3, hillY(27) + 0.5, 24.0], [5.3, hillY(27) + 0.7, 24.6], [11.6, hillY(31) + 2.0, 32.0], [11.9, hillY(31) + 2.4, 32.2], u, 50); } },
];
