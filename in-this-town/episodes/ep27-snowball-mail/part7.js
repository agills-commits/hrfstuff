const SHOTS3 = [
  /* 15. Another one hit a dog, who ate it 27.21-29.3 */
  { s: 27.21, e: 29.3, f(lt, u, t) { snowDay([0, 0, 16.6]); wind(); const dz = 16.6, ry = -1.7; dogAt(dog, 0, 0, dz, ry, 1); const du = dog.userData; dogIdle(dog, t, 1);
      const dir = [Math.sin(ry), Math.cos(ry)], HIT = 27.82; const F = [dir[0] * 0.85, 0.14, dz + dir[1] * 0.85];
      if (t < HIT) { flyBall([-0.3, 1.5, 12.8], [0, 0.65, 16.3], (t - 27.45) / (HIT - 27.45), 0.3); du.head.rotation.x = -0.1 * Math.sin(t * 3); }
      else if (t < 28.65) { du.head.rotation.x = 0.55 * ease(LT(t, 28.0, 28.4)) + 0.3 * Math.sin(clamp(LT(t, 28.35, 28.65)) * Math.PI); du.head.rotation.y = 0.0; const a = t - HIT; const k = clamp(a / 0.3); const p = [lerp(0, F[0], k), 0.65 * (1 - k) + 0.14 * k + 0.25 * Math.sin(k * Math.PI), lerp(16.3, F[2], k)]; if (t >= 28.4) { dog.updateMatrixWorld(true); const q = du.head.localToWorld(new THREE.Vector3(0, 0.02, 0.42)); const w = ease(LT(t, 28.4, 28.65)); p[0] = lerp(F[0], q.x - OX, w); p[1] = lerp(F[1], q.y, w); p[2] = lerp(F[2], q.z, w); } flyBall(p, p, 0, 0, 0.15);
        du.head.rotation.x = 0.55 * ease(LT(t, 28.0, 28.4)) + 0.3 * Math.sin(clamp(LT(t, 28.35, 28.65)) * Math.PI); du.head.rotation.y = 0.0; }
      else { const a = t - 28.62; du.head.rotation.x = 0.55 + 0.1 * Math.sin(a * 24); du.tongue.visible = a > 0.5; if (a > 0.4) du.head.rotation.x = 0.1 + 0.08 * Math.sin(a * 16); du.piv.rotation.x = 0; const e = clamp(a / 0.3); du.tongue.visible = a > 0.45 && Math.sin(a * 22) > -0.2;
        if (a < 0.4) { dog.updateMatrixWorld(true); const q = du.head.localToWorld(new THREE.Vector3(0, 0.02, 0.42)); const b = ballFree(q.x - OX, q.y, q.z, 0.15 * (1 - ease(a / 0.35))); } }
      du.tail.rotation.y = Math.sin(t * 16) * 0.8; if (t > 27.85 && t < 28.0) du.head.rotation.x = 0.2;
      const lk = LT(t, 27.95, 28.25) * (1 - LT(t, 28.55, 28.8)); lbl('SORRY', 0, 0, 1.3, dz, 0.5, lk);
      fx.sound(HIT, 'SPLAT!', Wv(0, 0.6, 16.0), { size: 0.55 });
      CM([-3.5, 0.8, 16.5], [-3.2, 0.8, 16.55], [0, 0.5, 16.6], [0, 0.5, 16.6], u, 42); } },
  /* 16. the whole town had my sorry 29.3-31.8 */
  { s: 29.3, e: 31.8, f(lt, u, t) { snowDay([2, 0, 16]); wind(); const P = [[-0.4, 15.5], [0.0, 16.7], [-0.3, 17.9], [1.5, 14.8], [1.6, 16.1], [1.4, 17.3], [1.6, 18.5], [3.0, 15.4], [3.1, 16.9], [3.0, 18.3]];
      P.forEach(([x, z], i) => { const c = crowd[i]; place(c, x, 0, z, face2(x, z, x, z, -6.5, 16.3, 1) + (i % 3 - 1) * 0.15, 0.85); const th = 29.4 + 0.2 * i; c.setExpr(t > th ? 'happy' : 'smile');
        if (t > th) { snowOn(c, i % 2 === 0, 2 + (i % 3)); c.hips.rotation.x = -0.15 * Math.exp(-(t - th) * 5); } if (t > th - 0.25 && t < th) flyBall([-0.2, 1.5, 12.2], [x, 1.2, z - 0.35], (t - th + 0.25) / 0.25, 0.25, 0.14); idle(c, t, 0.6, i); });
      [[0, 29.7], [1, 30.4], [2, 31.0]].forEach(([i, tl]) => lbl('SORRY', 2 + i, P[i][0], 2.24, P[i][1], 0.56, LT(t, tl, tl + 0.35)));
      CM([-6.5, 2.0, 12.6], [-6.0, 2.0, 12.9], [0, 1.2, 16.7], [0, 1.2, 16.7], u, 46); } },
  /* 17. Everyone except Kai 31.8-33.1 */
  { s: 31.8, e: 33.1, f(lt, u, t) { snowDay([2, 0, 17]); wind(); place(kai, 0, 0, 17.0, face2(0, 17.0, 0, 20, -4.4, 16.2, 0.75), KID); crossArms(kai); kai.setExpr('deadpan'); kai.headG.rotation.y = 0.35; idle(kai, t, 0.4);
      [[3.0, 15.6], [3.6, 17.6], [4.3, 16.6], [3.3, 14.6], [5.0, 18.4], [4.6, 15.2]].forEach(([x, z], i) => { const c = crowd[12 + i]; place(c, x, 0, z, face2(x, z, x, z, -4.4, 16.2, 1), 0.85); c.setExpr(i % 2 ? 'grin' : 'happy'); snowOn(c, i % 2 === 0, 3); c.armR.rotation.z = 0.4 + Math.sin(t * 5 + i) * 0.2; idle(c, t, 0.8, i); });
      CM([-4.4, 1.45, 16.0], [-4.1, 1.45, 16.1], [0, 1.2, 17.0], [0, 1.2, 17.0], u, 40); } },
];
