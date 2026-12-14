const SHOTS2 = [
  /* 6. I'm Finn 9.79-11.4 */
  { s: 9.79, e: 11.4, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(finn, 0, 0, 16.9, face2(0, 16.9, 0, 16.9, -4.0, 15.6, 1), KID); finn.setExpr(t < 10.5 ? 'happy' : 'nervous');
      if (t < 10.5) { finn.armR.rotation.z = 2.3 + Math.sin(t * 11) * 0.3; finn.armR.rotation.x = -0.2; } else { finn.headG.rotation.y = 0.5 * ease(LT(t, 10.5, 10.9)); finn.headG.rotation.x = -0.1 * ease(LT(t, 10.5, 10.9)); }
      idle(finn, t, 1); CM([-3.9, 1.45, 15.5], [-3.5, 1.45, 15.6], [0, 1.3, 16.9], [0, 1.3, 16.9], u, 40); } },
  /* 7a. said something mean to my best friend Kai 11.4-13.1 */
  { s: 11.4, e: 13.1, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(finn, 0, 0, 16.1, face2(0, 16.1, 0, 17.9, -6.8, 17.0, 0.5), KID); place(kai, 0, 0, 17.9, face2(0, 17.9, 0, 16.1, -6.8, 17.0, 0.7), KID);
      const m = LT(t, 11.9, 12.3); finn.setExpr(t > 11.8 ? 'yell' : 'smug'); finn.armR.rotation.z = 1.0 * ease(m) + Math.sin(t * 12) * 0.1 * m; finn.armL.rotation.z = -1.0 * ease(m); finn.hips.rotation.x = 0.12 * ease(m);
      kai.setExpr('nervous'); kai.hips.rotation.x = 0.1 + 0.1 * ease(LT(t, 12.0, 12.6)); kai.headG.rotation.x = 0.25 * ease(LT(t, 12.0, 12.6)); idle(kai, t, 0.6, 2); idle(finn, t, 0.4);
      CM([-6.8, 1.45, 17.0], [-6.3, 1.45, 17.0], [0, 0.95, 17.0], [0, 0.95, 17.0], u, 44); } },
  /* 7b. Kai 13.1-13.84 */
  { s: 13.1, e: 13.84, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(kai, 0, 0, 17.6, face2(0, 17.6, 0, 16.0, -4.0, 16.8, 0.75), KID); kai.setExpr('nervous'); kai.headG.rotation.x = 0.28; kai.hips.rotation.x = 0.12; idle(kai, t, 0.6, 1);
      CM([-3.9, 1.45, 16.5], [-3.7, 1.45, 16.6], [0, 1.2, 17.6], [0, 1.2, 17.6], u, 38); } },
  /* 8. Today, I made a snowball that said SORRY 13.84-16.12 */
  { s: 13.84, e: 16.12, f(lt, u, t) { snowDay([0, 0, 16]); wind(); place(finn, 0, 0, 15.6, face2(0, 15.6, 0, 18, -4.2, 14.9, 0.8), KID); const sc = ease(LT(t, 13.9, 14.2)) * (1 - ease(LT(t, 14.6, 14.9))); const raise = ease(LT(t, 14.6, 15.0));
      finn.hips.rotation.x = 0.55 * sc; finn.hips.position.y -= 0.14 * sc; finn.legL.rotation.x = -0.4 * sc; finn.legR.rotation.x = -0.5 * sc; finn.armL.rotation.x = -0.6 * sc; finn.armR.rotation.x = -0.7 * sc + (-1.5) * raise; finn.armR.rotation.z = -0.15 * raise;
      finn.setExpr(t < 14.6 ? 'strain' : 'grin'); idle(finn, t, 0.6);
      if (t > 14.3) ballHeld(finn, 'R', t < 14.6 ? lerp(0.06, 0.15, LT(t, 14.3, 14.6)) : 0.15);
      lbl('SORRY', 0, 0, 2.2, 15.6, 0.7, LT(t, 15.0, 15.4)); CM([-4.2, 1.5, 14.6], [-3.8, 1.5, 14.7], [0, 1.25, 15.7], [0, 1.25, 15.7], u, 40); } },
  /* 9. I threw it as hard as I could 16.12-17.77 */
  { s: 16.12, e: 17.77, f(lt, u, t) { snowDay([0, 0, 16]); wind(); const TR = 17.4; place(finn, 0, 0, 14.8, face2(0, 14.8, 0, 19.5, -6.5, 15.2, 0.45), KID); finn.setExpr(t < TR - 0.2 ? 'strain' : 'yell');
      if (t < 16.5) { finn.armR.rotation.x = -1.5 + 0.8 * ease(LT(t, 16.2, 16.5)); } else throwArm(finn, t, 16.5, TR); finn.armL.rotation.x = -0.4;
      const S = releasePos(finn, t, 16.5, TR); const T = [0, 1.25, 19.1];
      if (t < TR) ballHeld(finn, 'R'); else flyBall(S, T, (t - TR) / 0.44, 0.3);
      lbl('SORRY', 1, 0, 2.5, 14.8, 0.8 * (1 - ease(LT(t, 16.2, 16.4))), 1);
      fx.sound(17.42, 'WHOOSH!', Wv(0.0, 1.9, 15.9), { size: 0.8 });
      CM([-7.0, 1.55, 15.1], [-6.6, 1.55, 15.2], [0, 1.3, 15.5], [0, 1.3, 15.5], u, 44); } },
  /* 10. it hit the mailman 17.77-19.0 */
  { s: 17.77, e: 19.0, f(lt, u, t) { snowDay([0, 0, 19]); wind(); const HIT = 17.84; place(mailman, 0, 0, 19.6, face2(0, 19.6, 0, 15, -5.4, 19.2, 0.55), 1); place(finn, 0, 0, 14.8, 0, KID); const S = [0.0, 1.55, 15.5], T = [0, 1.25, 19.1];
      if (t < HIT) flyBall(S, T, (t - 17.4) / 0.44, 0.3); const a = t - HIT; if (a > 0) { snowOn(mailman, false, 1); mailman.hips.rotation.x = -0.3 * Math.sin(Math.min(1, a / 0.25) * Math.PI) - 0.04; mailman.g.position.z += 0.1 * ease(a / 0.2); mailman.headG.rotation.x = -0.25 * Math.exp(-a * 3); }
      mailman.setExpr(a < 0 ? 'smile' : a < 0.6 ? 'shock' : 'nervous'); idle(mailman, t, 0.6);
      fx.sound(HIT, 'SPLAT!', mailman, { size: 0.75, source: 'center' }); lbl('SORRY', 0, 0, 2.55, 19.7, 0.7, LT(t, 18.75, 19.0));
      CM([-5.4, 1.75, 19.0], [-5.1, 1.75, 19.1], [0, 1.55, 19.6], [0, 1.55, 19.6], u, 40); } },
  /* 11. He read it, and said, "Apology accepted?" 19.0-21.86 */
  { s: 19.0, e: 21.86, f(lt, u, t) { snowDay([0, 0, 19]); wind(); place(mailman, 0, 0, 19.7, face2(0, 19.7, 0, 15, -4.3, 19.2, 0.6), 1); snowOn(mailman, false, 1); const sh = ease(LT(t, 20.3, 20.7));
      mailman.setExpr(t < 20.3 ? 'nervous' : 'smile'); mailman.armL.rotation.z = -0.9 * sh; mailman.armR.rotation.z = 0.9 * sh; mailman.armL.rotation.x = -0.4 * sh; mailman.armR.rotation.x = -0.4 * sh; mailman.headG.rotation.z = 0.2 * sh; mailman.headG.rotation.x = -0.12 * ease(LT(t, 19.0, 19.5)); idle(mailman, t, 0.8);
      lbl('SORRY', 0, 0, 2.55, 19.7, 0.7, 1); CM([-4.3, 1.7, 19.0], [-4.0, 1.7, 19.1], [0, 1.52, 19.7], [0, 1.52, 19.7], u, 40); } },
  /* 12. I threw another 21.86-22.9 */
  { s: 21.86, e: 22.9, f(lt, u, t) { snowDay([0, 0, 16]); wind(); const TR = 22.55; place(finn, 0, 0, 14.8, face2(0, 14.8, 0, 19.5, -6.5, 15.2, 0.45), KID); finn.setExpr(t < TR - 0.2 ? 'strain' : 'grin');
      if (t < 22.0) { finn.armR.rotation.x = -1.2 + 0.4 * ease(LT(t, 21.86, 22.0)); } else throwArm(finn, t, 22.0, TR); finn.armL.rotation.x = -0.4;
      const S = releasePos(finn, t, 22.0, TR); const T = [0, 2.3, 19.2]; if (t < TR) ballHeld(finn, 'R'); else flyBall(S, T, (t - TR) / 0.45, 0.3);
      CM([-7.0, 1.55, 15.1], [-6.6, 1.55, 15.2], [0, 1.3, 15.5], [0, 1.3, 15.5], u, 44); } },
  /* 13. it knocked off the mayor's hat 22.9-24.44 */
  { s: 22.9, e: 24.44, f(lt, u, t) { snowDay([0, 0, 19]); wind(); const HIT = 23.0; place(mayor, 0, 0, 19.5, face2(0, 19.5, 0, 15, -6.4, 19.2, 0.55), 1); const a = t - HIT;
      if (a < 0) { flyBall([0, 1.5, 15.5], [0, 2.3, 19.2], (t - 22.55) / 0.45, 0.3); hatOn(); mayor.setExpr('smug'); }
      else { mayor.setExpr(a < 0.9 ? 'shock' : 'nervous'); mayor.headG.rotation.x = -0.3 * Math.exp(-a * 3); mayor.headG.rotation.z = 0.15 * Math.exp(-a * 2); mayor.hips.rotation.x = -0.1 * Math.exp(-a * 3);
        mHat.visible = true; const y0 = 2.2, tl = 0.872; const tau = Math.min(a, tl); const z = 19.5 + 0.9 * tau, y = a < tl ? y0 + 4.5 * tau - 7.5 * tau * tau : 0.42; mHat.position.set(OX, y, z); mHat.rotation.set(lerp(0, 2.5 * Math.PI, ease(tau / tl)), 0, 0); mHat.scale.setScalar(1); }
      mayor.armL.rotation.z = a > 0 ? -0.5 * Math.exp(-a * 2) : 0; idle(mayor, t, 0.5);
      fx.sound(HIT, 'BONK!', Wv(0, 1.9, 18.6), { size: 0.75, side: -1 }); CM([-6.4, 1.8, 19.3], [-6.0, 1.8, 19.4], [0, 1.6, 20.0], [0, 1.6, 20.0], u, 42); } },
  /* 14. He read it, and said, "Vote for me anyway." 24.44-27.21 */
  { s: 24.44, e: 27.21, f(lt, u, t) { snowDay([0, 0, 19]); wind(); place(mayor, 0, 0, 19.5, face2(0, 19.5, 0, 15, -5.2, 19.3, 0.6), 1); mHat.visible = true; mHat.position.set(OX, 0.42, 20.28); mHat.rotation.set(2.5 * Math.PI, 0, 0);
      const v = ease(LT(t, 25.9, 26.2)); mayor.setExpr(t < 25.9 ? 'nervous' : 'smug'); mayor.armR.rotation.x = -0.9 * v; mayor.armR.rotation.z = 0.5 * v; mayor.headG.rotation.x = -0.1 * ease(LT(t, 24.5, 25.0)); snowOn(mayor, false, 1); idle(mayor, t, 0.7);
      lbl('SORRY', 0, 0, 2.55, 19.5, 0.7, t < 25.9 ? LT(t, 24.9, 25.2) : 0); lbl('VOTE', 1, 0, 2.55, 19.5, 0.7, LT(t, 25.9, 26.3));
      CM([-5.2, 1.7, 19.1], [-4.9, 1.7, 19.2], [0, 1.45, 19.95], [0, 1.45, 19.95], u, 40); } },
];
