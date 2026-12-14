function gLabel(t, k, gs = 0.82, dy = 0.7, dz = 0) { /* the giant SORRY hangs on the side of the ball that faces the camera */ gBall.getWorldPosition(_wp); _cp.copy(camera.position).sub(_wp); _cp.y = 0; _cp.normalize(); const x = _wp.x - OX + _cp.x * (GR + 0.15), z = _wp.z + _cp.z * (GR + 0.15) + dz; lbl('GSORRY', 0, x, _wp.y + dy, z, gs, k); }
const SHOTS4 = [
  /* 18. Then I built the biggest snowball ever 33.1-34.95 */
  { s: 33.1, e: 34.95, f(lt, u, t) { const fz = lerp(80.0, 84.6, ease(LT(t, 33.1, 34.9))); snowDay([0, 9, fz]); wind(); const r = 0.45 + 1.95 * ease(LT(t, 33.2, 34.8)); const bz = fz + 0.55 + r;
      place(finn, 0, 9, fz, 0.55, KID); walk(finn, (t - 33.1) * 4.2, 0.5); finn.armL.rotation.x = -1.35; finn.armR.rotation.x = -1.35; finn.armL.rotation.z = 0; finn.hips.rotation.x = 0.3; finn.setExpr('strain'); finn.hips.position.y -= 0.05; finn.headG.rotation.y = 0.3;
      gBall.visible = true; gBall.scale.setScalar(r); gBall.position.set(OX, 9 + r, bz); gBall.rotation.set(bz / r, 0, 0); CM([8.0, 10.9, fz + 1.4], [8.0, 10.9, fz + 1.4], [0, 10.4, fz + 1.4], [0, 10.4, fz + 1.4], 0, 50); } },
  /* 19. taller than my house 34.95-36.19 */
  { s: 34.95, e: 36.19, f(lt, u, t) { snowDay([0, 9, 86]); wind(); gBall.visible = true; gBall.scale.setScalar(GR); gBall.position.set(OX, 9 + GR, 88); gBall.rotation.set(0.5, 0, 0);
      place(finn, -4.4, 9, 84.0, Math.PI, KID); armsUp(finn, t, 0.5); finn.setExpr('grin'); finn.g.position.y += Math.abs(Math.sin(t * 6)) * 0.08;
      CM([-4, 12.2, 59.5], [-4, 12.2, 60.5], [-4, 11.6, 88], [-4, 11.6, 88], u, 60); } },
  /* 20. I rolled it down the hill 36.19-37.5 */
  { s: 36.19, e: 37.5, f(lt, u, t) { const z = giantAt(t); snowDay([0, hillY(z), z]); wind(); place(finn, 0, 9, 93.2, Math.PI, KID);
      const gone = ease(LT(t, 36.45, 37.2)); finn.hips.rotation.x = 0.35 * (1 - gone) + 0.5 * gone; finn.armL.rotation.x = -1.4 * (1 - gone * 0.6); finn.armR.rotation.x = -1.4 * (1 - gone * 0.6); finn.setExpr('yell');
      const zc = z + 2.0 - 6.5 * ease(LT(t, 36.45, 37.3)), yb = hillY(z) + GR; CM([32, yb + 3, zc], [32, yb + 3, zc], [0, yb - 1.4, zc], [0, yb - 1.4, zc], 0, 50); } },
  /* 21. right to Kai's front door 37.5-39.04 */
  { s: 37.5, e: 39.04, f(lt, u, t) { giantAt(t); snowDay([0, 0, 24]); wind(); porchAt(0); HSE[0].visible = HSE[1].visible = false; CM([5, 17, 58], [3, 12, 34], [0, 2, -2], [0, 2, -2], u, 36); } },
  /* 22. The whole street came out to watch 39.04-40.55 */
  { s: 39.04, e: 40.55, f(lt, u, t) { snowDay([6, 0, 20]); wind(); HSE[0].visible = false;
      for (let i = 0; i < 13; i++) { const c = crowd[i]; const z = 16.6 + i * 0.62 + (i % 2) * 0.1, x = 5.4 + (i % 3) * 0.7; place(c, x, 0, z, -Math.PI / 2 + (i % 3 - 1) * 0.3 - 0.35, 0.9); cheerP(c, t, i); }
      CM([-6.5, 1.6, 20], [-6.0, 1.6, 20.5], [6, 0.7, 20.2], [6, 0.7, 20.5], u, 50); } },
];
function cheerP(c, t, i) { c.setExpr(['happy', 'grin', 'shock'][i % 3]); c.armL.rotation.z = -2.5 + Math.sin(t * 9 + i) * 0.3; c.armR.rotation.z = (i % 2 ? 2.5 : 0.3) + Math.sin(t * 9 + i * 2) * 0.3; c.g.position.y += Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.1; c.headG.rotation.z = Math.sin(t * 3 + i) * 0.1; }
