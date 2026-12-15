// ---------- villagers (doorway extras), helpers, per-frame reset ----------
const vill = [['#3a7bd5', '#2c2f4a', '#3b2a20', 'short'], ['#e88a3a', '#4a4e69', '#1d1d1d', 'bun'], ['#6aa84f', '#2c3e63', '#5b3a1e', 'neat'], ['#d6403a', '#2c2f4a', '#8b4a2b', 'short']].map((a, i) => makeChar({ name: 'Neighbor' + i, shirt: a[0], sleeve: a[0], pants: a[1], hair: a[2], hairStyle: a[3], expr: 'smile', skin: ['#f1c27d', '#a8703c', '#f3c79f', '#e0ac69'][i], shoes: '#2a2a2a' }));
const _hp = new THREE.Vector3(), _wp = new THREE.Vector3();
function handPos(c, side = 'R') { c.g.updateMatrixWorld(true); (side === 'R' ? c.handR : c.handL).getWorldPosition(_hp); return _hp.clone(); }
function showAt(obj, p, s = 1, rot = [0, 0, 0], order = 'XYZ') { obj.visible = true; obj.position.copy(p); obj.rotation.set(rot[0], rot[1], rot[2], order); obj.scale.setScalar(s); }
const bookFlat = [new THREE.Group()]; /* unused spare */
{ const pl = box(1.75, 1.2, 0.06, '#6f5030', 0, 0, -0.11, deskBook); deskBook.userData.plank = pl; }
scene.add(handBook); specials.push(handBook); scene.add(heldPencil); specials.push(heldPencil);
function frameReset(t) {
  HALO_ON = false; earPencil.visible = true; for (const l of [lampA, lampB, towerLamp, fridgeLight]) l.intensity = 0;
  bellPiv.rotation.x = 0; HANDHELD = 1; FLASH = 0; groundM0.emissiveIntensity = 0.3; bakery.userData.sign.visible = true; window.__R.userData.rope.position.y = 0;
  for (const c of carrots) c.visible = false; window.__K.userData.door.rotation.y = -1.9; fridgeMat.color.set(0x9aa6b4);
}
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld();
  if (halo.visible) halo.lookAt(camera.position); if (baseGlow.visible) { /* flat on the floor */ }
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.0) c.g.visible = false; }
  for (const r of snowmen) { if (!r.visible) continue; r.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.2) r.visible = false; }
}
/* snow near the lens crosses faces and the book: after fx.update fills the instance pools, zero every dot within a few metres of the camera */
{ const _fu = fx.update; let DOTM = null;
  fx.update = function (t) { _fu.call(fx, t);
    if (!DOTM) DOTM = scene.children.filter((o) => o.isInstancedMesh && o.material && o.material.alphaTest === 0.4 && o.geometry.type === 'PlaneGeometry');
    camera.updateMatrixWorld(); const cp = camera.position; const cull = Math.min(8, cp.distanceTo(look) + 0.5), c2 = cull * cull;
    for (const m of DOTM) { if (!m.visible) continue; let ch = false; const a = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) { const o = i * 16; const dx = a[o + 12] - cp.x, dy = a[o + 13] - cp.y, dz = a[o + 14] - cp.z; if (dx * dx + dy * dy + dz * dz < c2) { for (let k = 0; k < 12; k++) a[o + k] = 0; ch = true; } }
      if (ch) m.instanceMatrix.needsUpdate = true; } }; }
const wind = (d = 1) => fx.weather('snow', { density: d });

// ---------- scene builders ----------
/* villagers stand at their lit doors */
const VDOOR = [[-6.4, 41.1, Math.PI / 2], [6.4, 44.9, -Math.PI / 2], [-6.4, 55.1, Math.PI / 2], [6.4, 59.0, -Math.PI / 2]];
function villagers(t, n = 4, wave = true) { for (let i = 0; i < n; i++) { const [x, z, ry] = VDOOR[i]; const v = vill[i]; place(v, 'S', x, 0, z, ry, 0.95); v.setExpr('happy'); idle(v, t, 0.8, i); if (wave && (i + Math.floor(t * 0.6)) % 2 === 0) { v.armR.rotation.z = 2.4 + Math.sin(t * 9 + i) * 0.3; } } }
/* the tower at night, bell ready */
function towerNight(h, rings = [], lampI = 70, haloOp = 0.55, fast = null) { haloOp *= 0.4;
  nightTown([0, 6, 12]); tLamp(lampI); haloAt(0, 15.6, -2.5, 12, haloOp); const a = bellSwing(h, rings); if (fast) bellPiv.rotation.x = fast; return a; }
const cmHook = (h, t) => { const k = sm(0, 3.4, Math.max(0, h)); CM('S', [3.2, 1.0, 19.5], [2.2, 1.3, 16.5], [0, 13.4, 0], [0, 13.8, 0], k, 46); };
function hookScene(h, T0 = 0) { towerNight(h, [-0.7, 2.82], 75, 0.6); if (h > 2.4) ringFx(2.82, 2.2, true); }
/* --- rope pull for Owen's room (the rope jiggles with the bell) --- */
function ropeJig(t, times) { let a = 0; for (const t0 of times) { const d = t - t0; if (d > 0 && d < 1.0) a += 0.22 * Math.exp(-4 * d) * Math.abs(Math.sin(9 * d)); } window.__R.userData.rope.position.y = -a; }
/* Owen at his desk in the room; mode sets the pose. */
const DESKP = { bookP: [-1.0, 1.3, -1.28], tilt: -0.78 };
function roomScene(t, o = {}) {
  roomLight('R', [0, 1.2, -1.5]); lamp(lampA, 'R', 1.0, 1.4, -1.35, 5, 0xffc27a, 9); lamp(lampB, 'R', -0.2, 2.8, 0.5, 3, 0xffe2b8, 10); BLOOM = 1;
  place(owen, 'R', o.x == null ? 0.25 : o.x, 0, o.z == null ? -2.2 : o.z, o.ry == null ? -0.25 : o.ry, KID); sit(owen); owen.hips.position.y = 0.45;
  showAt(deskBook, new THREE.Vector3(RX + DESKP.bookP[0], DESKP.bookP[1], DESKP.bookP[2]), 1, [DESKP.tilt, 0, 0]);
  bookPage(deskBook, o.day || 'TODAY', o.num || '212', o.frac == null ? 1 : o.frac);
  /* left arm reaches the book with the pencil; right arm rests */
  owen.armR.rotation.x = -1.0; owen.armR.rotation.z = -0.05;
  if (o.write) { owen.armL.rotation.x = -1.4; owen.armL.rotation.z = -0.55 + 0.05 * Math.sin(t * 9); owen.armL.rotation.y = 0; owen.headG.rotation.x = 0.25; } else { owen.armL.rotation.x = -1.0; owen.armL.rotation.z = 0.05; }
  idle(owen, t, 0.6);
}
function pencilToHand(c, side = 'L') { earPencil.visible = false; const hp = handPos(c, side); showAt(heldPencil, hp.clone().add(new THREE.Vector3(0, -0.02, 0.06)), 1.3, [0.9, 0.3, 0]); }
/* kitchen: carrots on the shelf; idx list = which exist; vt = vanish time per carrot (index into carrots) */
function fridgeShot(t, idx, vt) {
  roomLight('K', [0, 1.2, -1.7]); hemi.intensity = 0.7; sun.intensity = 0.4; fridgeLight.position.set(KX, 1.5, -1.0); fridgeLight.intensity = 1.2; BLOOM = 0; lamp(lampA, 'K', 0.0, 2.8, 0.8, 3, 0xffe2b8, 9);
  for (const i of idx) { const c = carrots[i]; const v = vt[i]; const k = 1 - clamp((t - v) / 0.18); if (k <= 0) continue; c.visible = true; c.scale.setScalar(Math.max(0.01, k * k)); if (t > v - 0.01 && t < v + 0.2 && !c.userData.fired) { } }
  for (const i of idx) { const v = vt[i]; if (v < 90 && t > v - 0.02) { const c = carrots[i]; const p = new THREE.Vector3(KX + c.position.x, 1.3, -1.7 + c.position.z); fx.sparkles(v, p, { size: 0.55, n: 10, life: 0.8 }); } }
}
/* clothesline: which line (z 0 or 3.2) and the vanish times of its four scarves */
function lineShot(t, zl, vt) {
  dayTown([-36, 0, 64], true); wind(0.6); const L = window.__L; L.visible = true; for (const s of lineScarves) s.visible = false;
  lineScarves.forEach(s => { if (s.userData.z !== zl) return; const k = s.userData.k; const v = vt[k]; const kk = 1 - clamp((t - v) / 0.16); s.visible = kk > 0; s.scale.setScalar(Math.max(0.01, kk)); s.rotation.z = 0.06 * Math.sin(t * 2 + k) + 0.0; });
  lineScarves.forEach(s => { if (s.userData.z !== zl) return; const k = s.userData.k; const v = vt[k]; if (t > v - 0.02) fx.sparkles(v, new THREE.Vector3(-36 + OX - 2.3 + 1.5 * k, 2.0, 62 + zl), { size: 0.6, n: 10, life: 0.8 }); });
}

const BOOKCAM = u => { DOF = 0; CM('R', [-0.6, 2.9, 1.7], [-0.62, 2.7, 1.35], [-0.6, 0.9, -1.2], [-0.62, 0.85, -1.2], u, 37); };

const ROOMF = u => CM('R', [1.7, 1.45, 1.0], [1.35, 1.4, 0.7], [0.3, 0.98, -2.2], [0.3, 1.0, -2.2], u, 36);
const ROOMW = u => CM('R', [2.0, 1.5, 2.3], [1.6, 1.45, 2.0], [0.2, 0.95, -2.0], [0.2, 1.0, -2.0], u, 40);
