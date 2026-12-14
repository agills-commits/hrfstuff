
// ===================== staging helpers =====================
const wind = () => fx.weather('snow', { density: 1 });
function hatOn() { mHat.visible = true; mayor.g.updateMatrixWorld(true); mayor.headG.localToWorld(mHat.position.set(0, 0.3, 0)); mayor.headG.getWorldQuaternion(mHat.quaternion); mHat.scale.setScalar(mayor.g.scale.x); mHat.rotation.order = 'XYZ'; }
function handOf(c) { c.g.updateMatrixWorld(true); const p = new THREE.Vector3(); c.handR.getWorldPosition(p); return [p.x - OX, p.y, p.z]; }

// ===================== the hook (also the loop tail): Grandpa's snowball flies to Finn, WEAR A HAT unrolled above it =====================
const HK = { p: [-7.2, 1.55, 15.85], l: [0, 0.95, 15.85], fov: 46 };
const HTR = -0.3, HTH = 0.45;
function hookScene(h, T0) {
  place(grandpa, 0, 0, 15.0, face2(0, 15.0, 0, 16.7, -7.2, 15.85, 0.55), 1); place(finn, 0, 0, 16.7, face2(0, 16.7, 0, 15.0, -7.2, 15.85, 0.55), KID);
  throwArm(grandpa, h, -0.85, HTR); grandpa.setExpr('smug'); finn.setExpr(h > HTH ? 'shock' : 'smile');
  const S = releasePos(grandpa, h, -0.85, HTR), T = [-0.25, 1.22, 16.4]; let bp;
  if (h < HTR) { ballHeld(grandpa, 'R', 0.2); bp = handOf(grandpa); } else if (h < HTH) { const b = flyBall(S, T, (h - HTR) / (HTH - HTR), 0.25, 0.2); bp = [b.position.x - OX, b.position.y, b.position.z]; } else bp = T;
  if (h > HTH) { snowOn(finn, false, 1); finn.hips.rotation.x = -0.18 * Math.sin(Math.min(1, (h - HTH) / 0.2) * Math.PI) * 0.8; finn.g.position.z += 0.12 * ease((h - HTH) / 0.15); }
  let L; if (h < HTH) L = [bp[0], bp[1] + 0.66, bp[2]]; else L = LERP3([T[0], T[1] + 0.66, T[2]], [0, 2.4, 16.5], ease(LT(h, HTH, HTH + 0.55)));
  lbl('HAT', 0, L[0], L[1], L[2], 0.72, LT(h, -0.5, -0.2));
  fx.sound(T0 + HTH, 'SPLAT!', Wv(-0.25, 1.1, 16.4), { size: 0.7 });
}
const hookCam = (u, t) => CM(HK.p, [HK.p[0] + 0.8, HK.p[1] - 0.05, HK.p[2] + 0.05], HK.l, HK.l, u, HK.fov);
