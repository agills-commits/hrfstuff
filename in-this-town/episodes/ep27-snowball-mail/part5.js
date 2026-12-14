// ===================== the shots =====================
const PUNCH = [18.0, 41.0, 50.0];
const CAMS = {};
const SHOTS = [
  /* 1. hook 0-1.5 */
  { s: 0, e: 1.5, f(lt, u, t) { HANDHELD = sm(0, 0.9, t); snowDay([0, 0, 15]); wind(); hookScene(t, 0); hookCam(ease(u * 0.8), t); } },
  /* 2. Finn reads it 1.5-4.24 */
  { s: 1.5, e: 4.24, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(finn, 0, 0, 16.9, face2(0, 16.9, 0, 14.9, -5.6, 17.0, 0.7), KID); place(grandpa, 0, 0, 14.9, 0, 1);
      finn.setExpr(lt < 0.6 ? 'shock' : 'nervous'); snowOn(finn, false, 1); lookUp(finn, 0.38 * ease(LT(lt, 0.3, 0.8))); finn.hips.rotation.x = -0.05 + settle(lt, 9, 4) * 0.05; idle(finn, t, 0.7);
      const k = lt < 0.2 ? 0 : 1; lbl('HAT', 0, 0, 2.5, 16.9, 0.82, 1);
      CM([-5.6, 1.5, 17.1], [-5.1, 1.5, 17.1], [0, 1.15, 16.9], [0, 1.15, 16.9], u, 40); } },
  /* 3. Grandpa's snowballs say WEAR A HAT 4.24-6.15 */
  { s: 4.24, e: 6.15, f(lt, u, t) { snowDay([0, 0, 14]); wind(); const ry = lerp(-1.25, -0.25, ease(LT(t, 5.45, 5.72))); place(grandpa, 0, 0, 14.4, ry, 1); grandpa.setExpr(t < 5.4 ? 'smile' : 'smug');
      const tr = 5.98; if (t < 5.0) { grandpa.armL.rotation.x = -0.9; grandpa.armR.rotation.x = -0.9 + Math.sin(t * 9) * 0.12; grandpa.armR.rotation.z = -0.2; } else if (t < 5.55) { grandpa.armR.rotation.x = lerp(-0.9, -1.3, ease(LT(t, 5.0, 5.2))); grandpa.armR.rotation.z = -0.3; } else throwArm(grandpa, t, 5.55, tr);
      grandpa.headG.rotation.y = -(ry + 1.25) * 0.85; idle(grandpa, t, 0.5);
      if (t < tr) ballHeld(grandpa, 'R'); else { const S = releasePos(grandpa, t, 5.55, tr); flyBall(S, [S[0], S[1] - 0.3, S[2] + 7], (t - tr) / 0.3, 0.1); }
      lbl('HAT', 1, 0, 2.95, 14.4, 0.82 * (t < tr ? 1 : 1 - ease(LT(t, tr, tr + 0.12))), LT(t, 4.9, 5.3));
      CM([-5.3, 1.7, 13.4], [-4.9, 1.7, 13.6], [0, 1.6, 14.95], [0, 1.6, 14.95], u, 40); } },
  /* 4. the mayor's say VOTE FOR ME 6.15-7.88 */
  { s: 6.15, e: 7.88, f(lt, u, t) { snowDay([0, 0, 14]); wind(); const ry = lerp(1.35, 2.95, ease(LT(t, 7.2, 7.55))); place(mayor, 0, 0, 14.4, ry, 1); mayor.setExpr('smug');
      if (t < 7.1) { mayor.armR.rotation.x = -1.2; mayor.armR.rotation.z = -0.2; mayor.armL.rotation.x = -0.3; } else throwArm(mayor, t, 7.1, 7.62);
      mayor.headG.rotation.y = -(ry - 1.35) * 0.85; idle(mayor, t, 0.5); hatOn();
      if (t < 7.62) ballHeld(mayor, 'R'); else { const S = releasePos(mayor, t, 7.1, 7.62); flyBall(S, [S[0], S[1] - 0.3, S[2] - 7], (t - 7.62) / 0.3, 0.1); }
      lbl('VOTE', 0, 0, 3.5, 14.4, 0.82 * (t < 7.62 ? 1 : 1 - ease(LT(t, 7.62, 7.75))), LT(t, 6.3, 6.7));
      CM([6.0, 1.9, 13.2], [5.6, 1.9, 13.4], [0, 1.75, 14.4], [0, 1.75, 14.4], u, 44); } },
  /* 5. sister's just say HI 7.88-9.79 */
  { s: 7.88, e: 9.79, f(lt, u, t) { snowDay([0, 0, 14]); wind(); place(sister, 0, 0, 14.4, -1.0, SM); sister.setExpr(t < 8.9 ? 'happy' : 'grin'); ballHeld(sister, 'R', 0.13); sister.armR.rotation.x = -1.1; sister.armR.rotation.z = -0.15;
      sister.armL.rotation.z = t > 9.05 ? -2.4 + Math.sin(t * 14) * 0.35 : -0.15; idle(sister, t, 0.8); sister.g.position.y += Math.abs(Math.sin(t * 5)) * 0.03;
      lbl('HI', 0, 0, 1.85, 14.4, 0.7, LT(t, 8.0, 8.4));
      CM([-4.5, 1.0, 13.3], [-4.2, 1.0, 13.45], [0, 0.98, 14.55], [0, 0.98, 14.55], u, 42); } },
];
