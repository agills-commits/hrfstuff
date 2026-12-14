
// ---------- motion helpers ----------
const easeIn = u => { u = clamp(u); return u * u; };
/* overhand throw: arm winds back from tw, whips forward and releases at tr, then follows through */
function throwArm(c, t, tw, tr) {
  const a = t < tw ? 0 : t < tr - 0.2 ? lerp(0, 1.15, easeInOutBack(LT(t, tw, tr - 0.2), 1.0)) : t < tr ? lerp(1.15, -2.2, easeIn(LT(t, tr - 0.2, tr))) : lerp(-2.2, -1.6, ease(LT(t, tr, tr + 0.5)));
  c.armR.rotation.x = a; c.hips.rotation.y += (t < tr - 0.2 ? 0.35 * ease(LT(t, tw, tr - 0.2)) : 0.35 * (1 - ease(LT(t, tr - 0.2, tr + 0.15)))) * 0.8; c.hips.rotation.x += (a < 0 ? -0.1 : 0.05); c.legL.rotation.x = 0.15; c.legR.rotation.x = -0.25; return a; }
function releasePos(c, t, tw, tr) { const sv = [c.armR.rotation.x, c.hips.rotation.y, c.hips.rotation.x]; const hy = c.hips.rotation.y, hx = c.hips.rotation.x; c.hips.rotation.y = 0; c.hips.rotation.x = 0; throwArm(c, tr, tw, tr); c.g.updateMatrixWorld(true); const p = new THREE.Vector3(); c.handR.getWorldPosition(p); c.armR.rotation.x = sv[0]; c.hips.rotation.y = hy; c.hips.rotation.x = hx; return [p.x - OX, p.y, p.z]; }
function flyBall(S, T, u, arc = 0.4, r = 0.15) { const p = LERP3(S, T, u); p[1] += arc * Math.sin(Math.PI * u); const b = ballFree(p[0], p[1], p[2], r); b.rotation.set(u * 9, 0, u * 5); return b; }
/* catmull-rom through [t, v] keys (smooth rolling speed) */
function catmull(keys, t) { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[keys.length - 1][0]) return keys[keys.length - 1][1]; let i = 0; while (t > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)]; const u = (t - k1[0]) / (k2[0] - k1[0]);
  const m1 = (k2[1] - k0[1]) / (k2[0] - k0[0]) * (k2[0] - k1[0]), m2 = (k3[1] - k1[1]) / (k3[0] - k1[0]) * (k2[0] - k1[0]);
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * k1[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * k2[1] + (u3 - u2) * m2; }
const GZ = [[36.2, 88], [36.8, 77], [37.3, 59], [37.75, 42], [38.3, 27], [38.9, 14], [39.8, 7.5], [40.78, 3.5], [41.35, 2.2], [42.0, 2.0], [60, 2.0]];
const gz = t => catmull(GZ, t);
function giantAt(t, x = 0) { const z = gz(t); gBall.visible = true; gBall.scale.setScalar(GR); gBall.position.set(x + OX, hillY(z) + GR * (z > 28 ? 1.04 : 1), z); gBall.rotation.set(-z / GR, 0, 0); return z; }

// ---------- Kai's porch (broken apart when the giant snowball arrives, 40.72) ----------
const TC = 40.78;
const porch = { deck: new THREE.Group(), roof: new THREE.Group(), pl: new THREE.Group(), pr: new THREE.Group(), steps: new THREE.Group() };
{ const wood = '#9a6a3e', dark = '#6d4a2a';
  box(5.0, 0.3, 2.6, wood, 0, 0.15, 0, porch.deck); box(5.1, 0.06, 2.7, '#f4f8ff', 0, 0.33, 0, porch.deck); box(4.8, 0.25, 0.1, dark, 0, 0.45, 1.25, porch.deck);
  box(5.6, 0.22, 3.1, '#b5543a', 0, 0, 0, porch.roof); box(5.7, 0.16, 3.2, '#f4f8ff', 0, 0.19, 0, porch.roof);
  box(0.25, 2.3, 0.25, dark, 0, 1.15, 0, porch.pl); box(0.25, 2.3, 0.25, dark, 0, 1.15, 0, porch.pr);
  box(2.0, 0.16, 0.6, wood, 0, 0.08, 0, porch.steps); box(2.0, 0.16, 0.6, wood, 0, 0.24, -0.5, porch.steps); }
const porchParts = Object.values(porch); for (const p of porchParts) { scene.add(p); p.visible = false; specials.push(p); p.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
const KZ = -2.75; /* Kai's house front wall */
const kaiDoor = new THREE.Group(); box(1.5, 2.4, 0.1, '#2f6fb5', 0, 1.2, 0, kaiDoor); box(0.14, 0.14, 0.14, '#ffd23f', 0.5, 1.2, 0.1, kaiDoor); box(1.8, 0.2, 0.14, '#f4f8ff', 0, 2.5, 0, kaiDoor); kaiDoor.position.set(OX, 0.1, KZ + 0.05); scene.add(kaiDoor);
function porchAt(t) { const tau = t - TC; for (const p of porchParts) { p.visible = true; p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); }
  porch.deck.position.set(OX, 0.1, KZ + 1.35); porch.roof.position.set(OX, 2.75, KZ + 1.5); porch.pl.position.set(OX - 2.3, 0.4, KZ + 2.2); porch.pr.position.set(OX + 2.3, 0.4, KZ + 2.2); porch.steps.position.set(OX, 0.0, KZ + 3.0);
  if (tau <= 0) return;
  const e = ease(tau / 0.5), er = easeOutBack(tau / 0.9, 1.1);
  /* roof: blasted up and over to the left, lands on its side */
  { const tt = Math.min(tau, 1.15); const x = 8.6 * (1 - Math.exp(-tt * 2.2)); const y0 = 2.75 + 7.0 * tt - 0.5 * 20 * tt * tt; const y = Math.max(y0, 0.55 + 0.35 * Math.abs(Math.cos(tt * 4)) * Math.max(0, 1.15 - tt));
    porch.roof.position.set(OX + x * 0.78, tau < 1.15 ? y : 0.55, KZ + 1.5 - 2.4 * e); porch.roof.rotation.z = 0.5 * Math.min(1, tau / 1.1) + (tau < 1.1 ? 2.4 * tau : 0); porch.roof.rotation.z = tau < 1.1 ? 2.6 * tau * (1 - tau / 1.6) : 0.52 * 0.2; }
  /* posts topple outward */
  porch.pl.rotation.z = 1.5 * easeIn(tau / 0.8) * (tau < 0.8 ? 1 : 1) + (tau > 0.8 ? 0.04 * settle(tau - 0.8, 14, 6) : 0); porch.pr.rotation.z = -1.5 * easeIn((tau - 0.1) / 0.8) + (tau > 0.9 ? 0.04 * settle(tau - 0.9, 14, 6) : 0);
  porch.pl.position.x -= 0.5 * e; porch.pr.position.x += 0.5 * e;
  /* deck cracks and tips, steps hop away */
  porch.deck.rotation.z = -0.22 * e; porch.deck.rotation.x = 0.1 * e + 0.02 * settle(tau, 12, 5); porch.deck.position.y = 0.1 - 0.1 * e; porch.deck.position.x += 0.4 * e;
  { const h = Math.max(0, Math.sin(Math.min(1, tau / 0.7) * Math.PI)) * 1.2; porch.steps.position.set(OX + 4.2 * e, h * 0.8, KZ + 3.0 - 1.0 * e); porch.steps.rotation.set(0.4 * e, 0.6 * e, 0.3 * e); } }

// ---------- per-frame reset and post ----------
const _cp = new THREE.Vector3(), _wp = new THREE.Vector3();
function frameReset(t) {
  ACTL.length = 0; ballI = 0; dogReset(dog); mHat.visible = false;
  for (const c of chars) { if (c.snowBody) { for (const m of c.snowBody) m.visible = false; for (const m of c.snowHead) m.visible = false; c.snowFace.visible = false; } }
  for (const m of balls) { m.userData.free = true; }
  kaiDoor.visible = true; HSE[0].visible = HSE[1].visible = true;
}
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld();
  for (const m of ACTL) { m.lookAt(camera.position); m.renderOrder = 999; m.material.depthTest = false; m.material.transparent = true; }
  /* nothing comes within 1.3 m of the lens */
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.3) c.g.visible = false; }
  for (const m of [...balls, ...ACTL]) { if (!m.visible) continue; m.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.3) m.visible = false; }
}
/* snow near the lens crosses faces and tags: after fx.update fills the instance pools, zero every dot within 3 m of the camera */
{ const _fu = fx.update, _m = new THREE.Matrix4(), _q = new THREE.Vector3(); let DOTM = null;
  fx.update = function (t) { _fu.call(fx, t);
    if (!DOTM) DOTM = scene.children.filter((o) => o.isInstancedMesh && o.material && o.material.alphaTest === 0.4 && o.geometry.type === 'PlaneGeometry');
    camera.updateMatrixWorld(); const cp = camera.position; const cull = Math.min(8, cp.distanceTo(look) + 0.5), c2 = cull * cull, foc = (H / 2) / Math.tan(camera.fov * Math.PI / 360);
    for (const m of DOTM) { if (!m.visible) continue; let ch = false; const a = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) { const o = i * 16; const dx = a[o + 12] - cp.x, dy = a[o + 13] - cp.y, dz = a[o + 14] - cp.z; const d2 = dx * dx + dy * dy + dz * dz; if (d2 < c2) { for (let k = 0; k < 12; k++) a[o + k] = 0; ch = true; } else { const sx = Math.hypot(a[o], a[o + 1], a[o + 2]), px = sx * foc / Math.sqrt(d2); if (px > 16) { const f = 16 / px; for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) a[o + k] *= f; ch = true; } } }
      if (ch) m.instanceMatrix.needsUpdate = true; } }; }
