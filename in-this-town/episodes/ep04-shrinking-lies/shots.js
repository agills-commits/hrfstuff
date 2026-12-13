// ---------- Ep 4: Shrinking Lies (every shot is a pure function of t) ----------
KEY = new Set(['LIE', 'INCH', 'SHORTER', 'SHOEBOX', 'MICE', 'MAYOR', "MAYOR'S", 'MICROPHONE', 'MAGNIFYING', 'TRUTH', 'HARD', 'PUMPKIN', 'SAM', 'LIAR', 'SHRINK', 'CAT', 'BIRD', 'SPLAT', 'DEV', 'SIX', 'ELEVEN', 'BAN', 'FOREVER', 'SHOE', 'ME', 'FOOT', 'TALLER', 'MAD', 'SHRANK']);
const END = 65.9;
const WHITE = 0xffffff, ORANGE = 0xff8c1a;
const HT = 2.3246, INCH = HT / 72;          // a scale-1 character is 72 in (6 ft) tall
const sOf = n => n / 72;                    // character scale for a height in inches
const SIDE = -Math.PI / 2;                  // facing the road from the east sidewalk
const V3 = THREE.Vector3;
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
for (const o of town.children.filter(o => o.userData.lamp)) o.visible = false;
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const faceTo = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
const _v = new V3(), _v2 = new V3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new V3(0, 1, 0);
// give a held prop a world-space orientation and world scale (it stays parented to the hand)
function orientHeld(prop, qWorld, ws = 1) { const par = prop.parent; par.updateMatrixWorld(true); par.getWorldQuaternion(_q); prop.quaternion.copy(_q.invert().multiply(qWorld)); par.getWorldScale(_v); prop.scale.setScalar(ws / _v.x); }
function uprightFacing(ry) { return new THREE.Quaternion().setFromAxisAngle(UP, ry); }
// shrink / grow helper: scale from s0 to s1 starting at time t0 (local), with overshoot and a squash on arrival
function sizeAt(c, lt, steps, s0) { let s = s0, last = -1; for (const [t0, s1, dur = 0.38] of steps) { if (lt >= t0) { s = lerp(s, s1, easeOutBack(clamp((lt - t0) / dur), 2.2)); last = t0; } } c.g.scale.setScalar(s); if (last >= 0) squash(c, lt - last, 0.22); return s; }

// ---------- height gauge: a world-space ruler with a sliding marker and a readout plate ----------
const RPX = 12;
function rulerTex(ft) { const c = document.createElement('canvas'); c.width = 64; c.height = ft * 12 * RPX; const g = c.getContext('2d');
  for (let f = 0; f < ft; f++) { g.fillStyle = f % 2 ? '#ffffff' : '#ffd23f'; g.fillRect(0, c.height - (f + 1) * 12 * RPX, 64, 12 * RPX); }
  g.fillStyle = '#1d1d1d'; for (let i = 0; i <= ft * 12; i++) { const y = c.height - i * RPX, w = i % 12 === 0 ? 64 : i % 6 === 0 ? 40 : 22, h = i % 12 === 0 ? 5 : 2; g.fillRect(0, y - h / 2, w, h); }
  g.strokeStyle = '#1d1d1d'; g.lineWidth = 4; g.strokeRect(2, 2, 60, c.height - 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const labelCache = {};
function fmtIn(n) { const f = Math.floor(n / 12), r = n % 12; return f ? `${f} FT ${r} IN` : `${r} IN`; }
function labelTex(n) { return labelCache[n] || (labelCache[n] = textTex([fmtIn(n)], { w: 640, h: 220, bg: '#ffffff', fg: '#d62839', size: 118, border: '#1d1d1d' })); }
for (const n of [54, 53, 52, 51, 9, 21, 27, 33, 39, 45, 72, 71]) labelTex(n);
function makeGauge(ft) {
  const g = new THREE.Group(); scene.add(g); const Hh = ft * 12 * INCH;
  const r = new THREE.Mesh(new THREE.PlaneGeometry(0.16, Hh), new THREE.MeshStandardMaterial({ map: rulerTex(ft), roughness: 0.8 })); r.position.set(0, Hh / 2, 0.012); g.add(r);
  box(0.21, Hh + 0.05, 0.04, '#6b4a2b', 0, Hh / 2 + 0.01, -0.012, g, { sharp: true }); box(0.42, 0.05, 0.34, '#6b4a2b', 0, 0.025, -0.04, g);
  const mk = new THREE.Group(); g.add(mk);
  box(0.3, 0.024, 0.03, '#d62839', -0.08, 0, 0.035, mk, { sharp: true });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 10), mat('#d62839')); tip.rotation.z = Math.PI / 2; tip.position.set(-0.27, 0, 0.035); mk.add(tip);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.19), new THREE.MeshStandardMaterial({ map: labelTex(54), roughness: 0.7 })); plate.position.set(0.4, 0, 0.04); mk.add(plate);
  g.userData = { mk, plate, Hh, cur: 54 }; return g;
}
const gaugeA = makeGauge(7), gaugeB = makeGauge(3);
function gauge(g, x, y, z, ry, inches, label, ps = 1) { g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; const u = g.userData; u.mk.position.y = Math.min(inches * INCH, u.Hh); u.mk.scale.setScalar(ps);
  if (u.cur !== label) { u.cur = label; u.plate.material.map = labelTex(label); u.plate.material.needsUpdate = true; } }

// ---------- cast ----------
const sam = makeChar({ name: 'sam', shirt: '#f4a261', sleeve: '#f4a261', pants: '#3d5a80', hair: '#5b3a1e', expr: 'smug', skin: '#f3c79f', shoes: '#e63946' });
const dev = makeChar({ name: 'dev', shirt: '#2a9d8f', sleeve: '#2a9d8f', pants: '#264653', hair: '#1d1d1d', glasses: true, expr: 'smile', skin: '#8d5524', shoes: '#ffffff' });
const mGuy = makeChar({ name: 'mondayGuy', shirt: '#f1f1f1', sleeve: '#f1f1f1', pants: '#4a4e69', hair: '#7f7f7f', hairStyle: 'bald', expr: 'nervous', skin: '#e0ac69' });
const boss = makeChar({ name: 'boss', shirt: '#34495e', sleeve: '#34495e', pants: '#2c3e50', hair: '#1d1d1d', expr: 'deadpan', skin: '#c68642' });
const MAYOR_O = { shirt: '#1b1b22', sleeve: '#1b1b22', pants: '#1b1b22', sash: '#d62839', hat: 'tophat', hair: '#9b9b9b', faceExtra: { mustache: true }, expr: 'yell', skin: '#f1c7a0' };
const mayor = makeChar({ name: 'mayor', ...MAYOR_O });
const mayorImg = makeChar({ name: 'mayorImage', ...MAYOR_O });
const aide = makeChar({ name: 'aide', shirt: '#9b5de5', sleeve: '#9b5de5', pants: '#2c2f4a', hair: '#b5651d', hairStyle: 'bun', glasses: true, expr: 'deadpan', skin: '#ffdbac' });
const teacher = makeChar({ name: 'teacher', shirt: '#c0392b', sleeve: '#c0392b', pants: '#4a4e69', hair: '#4a2c1a', hairStyle: 'bun', glasses: true, expr: 'deadpan', skin: '#f1c27d' });
const passA = makeChar({ name: 'passengerA', shirt: '#ffd166', pants: '#3d5a80', hair: '#e6c27a', hairStyle: 'bun', expr: 'smile', skin: '#f3c79f' });
const passB = makeChar({ name: 'passengerB', shirt: '#8ac926', pants: '#4a4e69', hair: '#1d1d1d', hat: 'cap', hatColor: '#ef476f', expr: 'deadpan', skin: '#8d5524' });
const customer = makeChar({ name: 'customer', shirt: '#118ab2', pants: '#6c584c', hair: '#a52a2a', expr: 'shock', skin: '#ffdbac', shoes: '#ffffff' });
const sales = [0, 1, 2].map(i => makeChar({ name: 'salesman' + i, shirt: '#ffffff', sleeve: ['#2b3a67', '#6c584c', '#3d5a80'][i], pants: ['#2b3a67', '#6c584c', '#3d5a80'][i], hair: ['#1d1d1d', '#e6c27a', '#7f7f7f'][i], hairStyle: ['short', 'spiky', 'bald'][i], expr: 'grin', skin: ['#f1c27d', '#e0ac69', '#c68642'][i] }));
function tie(c, col) { box(0.12, 0.5, 0.03, col, 0, 0.52, 0.22, c.hips); }
tie(mGuy, '#d62839'); tie(boss, '#f2b705'); sales.forEach(c => tie(c, '#d62839'));
// Sam's pumpkin goo hat, Dev's halo
const goo = new THREE.Group(); sam.headG.add(goo);
{ const gm = mat('#ff9a2e', { roughness: 0.35 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), gm); b.scale.y = 0.55; b.position.y = 0.3; goo.add(b);
  for (const [x, z, l] of [[0.22, 0.2, 0.22], [-0.25, 0.12, 0.3], [0.05, 0.27, 0.16]]) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, l, 4, 8), gm); d.position.set(x, 0.3 - l / 2, z); goo.add(d); }
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat('#fff1c9')); s.scale.set(1, 0.5, 0.6); s.position.set(-0.2 + i * 0.1, 0.42, (i % 2) * 0.1 - 0.05); goo.add(s); } }
const halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 8, 30), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffc000, emissiveIntensity: 0.9 })); halo.rotation.x = Math.PI / 2; halo.position.y = 0.72; dev.headG.add(halo);

// the magnified mayor: a copy clipped to the lens cone, so it only shows through the glass
renderer.localClippingEnabled = true;
const lensPlanes = []; for (let i = 0; i < 18; i++) lensPlanes.push(new THREE.Plane());
mayorImg.g.traverse(m => { if (m.isMesh) { const cl = mm => { const n = mm.clone(); n.clippingPlanes = lensPlanes; return n; }; m.material = Array.isArray(m.material) ? m.material.map(cl) : cl(m.material); if (Array.isArray(m.material)) mayorImg.faceMat = m.material[0]; } });
let LENS = null;
function updateLens() {
  if (!LENS) return; const E = camera.position, { c, n, r } = LENS;
  const u = new V3().crossVectors(n, UP).normalize(), v = new V3().crossVectors(u, n).normalize(); const N = lensPlanes.length;
  for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
    const p0 = c.clone().addScaledVector(u, Math.cos(a0) * r).addScaledVector(v, Math.sin(a0) * r), p1 = c.clone().addScaledVector(u, Math.cos(a1) * r).addScaledVector(v, Math.sin(a1) * r);
    const nn = new V3().crossVectors(p0.sub(E), p1.sub(E)).normalize(); lensPlanes[i].setFromNormalAndCoplanarPoint(nn, E); if (lensPlanes[i].distanceToPoint(c) < 0) lensPlanes[i].negate(); }
}

// ---------- props ----------
const LR = 0.42, LH = 0.3;
const magnifier = new THREE.Group();
{ const h = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, LH + 0.12, 12), mat('#5b3a1e')); h.position.y = (LH - 0.12) / 2; magnifier.add(h);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(LR, 0.045, 10, 44), mat('#c9a227', { metalness: 0.6, roughness: 0.3 })); rim.position.y = LH + LR; magnifier.add(rim);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(LR, 44), new THREE.MeshStandardMaterial({ color: 0xd8f2ff, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false })); gl.position.y = LH + LR; gl.renderOrder = 2; magnifier.add(gl);
  const hl = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false })); hl.position.set(-0.2, LH + LR + 0.12, 0.01); hl.rotation.z = -0.6; hl.renderOrder = 2; magnifier.add(hl); }
const phone = new THREE.Group(); { box(0.14, 0.24, 0.04, '#1d1d1d', 0, 0.1, 0.04, phone); box(0.11, 0.19, 0.01, '#6fd3ff', 0, 0.1, 0.065, phone, { emissive: '#3aa0d0', emissiveIntensity: 0.5 }); }
const handMic = new THREE.Group(); { const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.32, 10), mat('#2a2a2a')); hd.position.y = 0.08; handMic.add(hd); const hb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), mat('#9aa2b0', { metalness: 0.6, roughness: 0.3 })); hb.position.y = 0.28; handMic.add(hb); }
const balloon = new THREE.Group();
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.95, 4), mat('#eeeeee')); st.position.y = 0.47; balloon.add(st);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), mat('#d62839', { roughness: 0.25 })); b.scale.y = 1.12; b.position.y = 1.25; balloon.add(b);
  const k = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.07, 8), mat('#d62839')); k.position.y = 0.93; balloon.add(k);
  const s = sign(['11'], 0.36, 0.3, { w: 256, h: 214, bg: '#d62839', fg: '#ffffff', size: 170 }); s.position.set(0, 1.25, 0.305); balloon.add(s); }
const bannedSign = new THREE.Group();
{ box(0.06, 1.0, 0.06, '#8a5a34', 0, 0.42, 0, bannedSign); box(1.24, 0.8, 0.05, '#8a5a34', 0, 1.25, -0.03, bannedSign);
  const s = sign(['BANNED', 'FOREVER'], 1.16, 0.72, { w: 580, h: 360, bg: '#ffffff', fg: '#d62839', size: [130, 104], border: '#d62839' }); s.position.set(0, 1.25, 0.0); bannedSign.add(s); }
const flagProp = new THREE.Group(); { box(0.04, 0.7, 0.04, '#8a5a34', 0, 0.3, 0, flagProp); const f = box(0.36, 0.24, 0.02, '#e63946', 0.18, 0.55, 0, flagProp); }

// ---------- sets ----------
// city bus parked on the west lane
const bus = new THREE.Group(); town.add(bus); bus.position.set(-2.0, 0.06, 48);
const BUS_ROWS = [-3.5, -2.1, -0.7, 0.7, 2.1, 3.5];
{ const B = '#2f6fe0', Wt = '#f4f1e8';
  box(2.6, 0.2, 10, '#5a606b', 0, 0.75, 0, bus, { sharp: true });
  for (const s of [-1, 1]) { box(0.1, 0.85, 10, B, s * 1.3, 0.92, 0, bus, { sharp: true }); box(0.1, 0.5, 10, B, s * 1.3, 2.85, 0, bus, { sharp: true }); box(0.12, 0.12, 10, Wt, s * 1.3, 1.31, 0, bus, { sharp: true });
    for (const z of [-4.93, -4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2, 4.93]) box(0.12, 1.3, 0.14, B, s * 1.3, 1.95, z, bus); }
  box(2.72, 0.16, 10.1, Wt, 0, 3.17, 0, bus, { sharp: true });
  box(2.6, 2.7, 0.1, B, 0, 1.75, -5, bus, { sharp: true }); box(2.2, 1.1, 0.04, '#9ecbff', 0, 2.2, -5.06, bus); box(2.6, 2.7, 0.1, B, 0, 1.75, 5, bus, { sharp: true });
  for (const [x, z] of [[-1.25, -3.4], [1.25, -3.4], [-1.25, 3.4], [1.25, 3.4]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 16), mat('#222')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.45, z); bus.add(w); }
  for (const z of BUS_ROWS) for (const sx of [-0.75, 0.75]) { box(0.9, 0.14, 0.72, '#c0392b', sx, 1.25, z, bus); box(0.9, 0.85, 0.12, '#c0392b', sx, 1.65, z + 0.4, bus); }
  }
const shoebox = new THREE.Group(); bus.add(shoebox); shoebox.position.set(-0.75, 1.32, 0.62);
{ const C = '#d98b4a'; box(0.64, 0.02, 0.36, C, 0, 0.01, 0, shoebox, { sharp: true }); for (const s of [-1, 1]) { box(0.64, 0.22, 0.02, C, 0, 0.11, s * 0.17, shoebox, { sharp: true }); box(0.02, 0.22, 0.36, C, s * 0.31, 0.11, 0, shoebox, { sharp: true }); }
  const lid = box(0.68, 0.03, 0.4, '#c4743a', 0.0, 0.2, 0.3, shoebox, { sharp: true }); lid.rotation.x = -1.2; box(0.66, 0.06, 0.02, '#ffffff', 0, 0.16, 0.181, shoebox, { sharp: true }); }
const busLight = new THREE.PointLight(0xfff1d6, 0, 8); busLight.position.set(-2.0, 2.7, 48.4); scene.add(busLight);
// used car lot on the far end of main street
const lot = new THREE.Group(); town.add(lot);
{ for (const [n, x, z, ry] of [['sedan', -1.5, 100.8, 0.35], ['taxi', 2.1, 99.6, -0.35], ['van', -4.6, 98.6, 0.5], ['hatchback_sports', 4.9, 98.2, -0.5]]) { const c = inst(n, 1.6); c.position.set(x, 0.06, z); c.rotation.y = ry; lot.add(c); }
  for (const x of [-1.9, 1.9]) box(0.14, 3.6, 0.14, '#d0d0d0', x, 1.8, 96.6, lot);
  const s = sign(['USED CARS'], 3.4, 0.9, { w: 900, h: 238, bg: '#ffd23f', fg: '#d62839', size: 150, border: '#d62839' }); s.position.set(0, 3.15, 96.7); lot.add(s);
  const cols = ['#e63946', '#ffd23f', '#118ab2', '#06d6a0']; for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 3), mat(cols[i % 4])); f.rotation.x = Math.PI; f.position.set(-5.6 + i * 0.86, 2.42 + Math.abs(i - 6.5) * 0.04, 96.7); lot.add(f); } }
// speech stage in the plaza
const stage = new THREE.Group(); town.add(stage); stage.position.set(6, 0.03, -6);
{ box(1.8, 0.9, 1.2, '#8a5a34', 0, 0.45, 0, stage); box(1.9, 0.06, 1.3, '#d62839', 0, 0.92, 0, stage);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), mat('#333')); pole.position.set(0, 1.2, 0.33); stage.add(pole);
  const mh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat('#9aa2b0', { metalness: 0.6, roughness: 0.3 })); mh.position.set(0, 1.47, 0.33); stage.add(mh);
  for (const x of [-0.6, 0.6]) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 12, 1, true), mat(x < 0 ? '#ffd23f' : '#118ab2')); b.position.set(x, 0.65, 0.62); b.rotation.x = Math.PI / 2; stage.add(b); } }
// the mayor's prize pumpkin
const PUMP = [0, 0.03, 9];
const stand = new THREE.Group(); town.add(stand); stand.position.set(...PUMP);
const pumpkin = new THREE.Group(), remains = new THREE.Group(), pSign = new THREE.Group();
const pm = mat('#ff8c1a', { roughness: 0.55 });
const shardGeo0 = new THREE.SphereGeometry(0.5, 6, 4, 0, 1.2, 0.5, 1.0), shardMat0 = new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.55, side: THREE.DoubleSide });
{ box(3.2, 0.36, 3.2, '#a0522d', 0, 0.18, 0, stand); box(3.26, 0.06, 3.26, '#2f6fe0', 0, 0.38, 0, stand, { sharp: true });
  stand.add(pumpkin); pumpkin.position.y = 0.4;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const s = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), pm); s.scale.set(0.62, 0.78, 0.62); s.position.set(Math.cos(a) * 0.55, 0.78, Math.sin(a) * 0.55); s.castShadow = true; pumpkin.add(s); }
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.4, 8), mat('#5b7a2a')); st.position.y = 1.65; st.rotation.z = 0.2; pumpkin.add(st);
  const ro = new THREE.Group(); ro.position.set(0.0, 0.95, 1.16); pumpkin.add(ro); const rc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), mat('#1f5fd0')); rc.rotation.x = Math.PI / 2; ro.add(rc); const rc2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), mat('#ffd23f')); rc2.rotation.x = Math.PI / 2; rc2.position.z = 0.01; ro.add(rc2); for (const s of [-1, 1]) { const t = box(0.09, 0.3, 0.02, '#1f5fd0', s * 0.07, -0.25, -0.01, ro); t.rotation.z = s * 0.25; }
  stand.add(remains); remains.position.y = 0.4;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const s = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pm); s.scale.set(0.62, 0.5, 0.62); s.position.set(Math.cos(a) * 0.55, 0.32, Math.sin(a) * 0.55); remains.add(s);
    const j = new THREE.Mesh(shardGeo0, shardMat0); j.scale.setScalar(1.1 + (i % 3) * 0.25); j.position.set(Math.cos(a) * 1.0, 0.35, Math.sin(a) * 1.0); j.rotation.set(0.3, -a + Math.PI / 2, 0.2 * (i % 2)); remains.add(j); }
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), mat('#ffb347', { roughness: 0.3 })); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.33; remains.add(inner);
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#fff1c9')); s.scale.set(1, 0.4, 0.6); s.position.set(Math.cos(i * 2.4) * 0.6 * (0.3 + (i % 4) * 0.2), 0.35, Math.sin(i * 2.4) * 0.6 * (0.3 + (i % 4) * 0.2)); remains.add(s); }
  for (const [x, z] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) { box(0.1, 0.9, 0.1, '#c9a227', x, 0.45, z, stand, { metalness: 0.5, roughness: 0.3 }); const k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat('#c9a227', { metalness: 0.5, roughness: 0.3 })); k.position.set(x, 0.93, z); stand.add(k); }
  for (const [x0, z0, x1, z1] of [[-1.9, 1.9, 1.9, 1.9], [-1.9, -1.9, -1.9, 1.9], [1.9, -1.9, 1.9, 1.9], [-1.9, -1.9, 1.9, -1.9]]) { const L = Math.hypot(x1 - x0, z1 - z0); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, L, 6), mat('#c0392b')); r.position.set((x0 + x1) / 2, 0.8, (z0 + z1) / 2); r.rotation.set(Math.PI / 2, 0, 0); r.rotation.order = 'YXZ'; r.rotation.y = Math.atan2(x1 - x0, z1 - z0); stand.add(r); }
  stand.add(pSign); pSign.position.set(-4.2, 0, 2.2);
  for (const x of [-0.7, 0.7]) box(0.08, 1.3, 0.08, '#6b4a2b', x, 0.65, -0.02, pSign);
  const s = sign(["MAYOR'S", 'PRIZE PUMPKIN', 'DO NOT TOUCH'], 1.6, 1.0, { w: 640, h: 400, bg: '#fff8e7', fg: '#b5321d', size: [84, 92, 62], border: '#b5321d' }); s.position.set(0, 1.2, 0.03); pSign.add(s); box(1.66, 1.06, 0.04, '#6b4a2b', 0, 1.2, 0.0, pSign); }
// flying pumpkin shards + goo splats
const T_CRASH = 33.06;
const shardGeo = new THREE.SphereGeometry(0.5, 6, 4, 0, 1.2, 0.5, 1.0);
const shardMat = new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.55, side: THREE.DoubleSide });
const shards = []; { const r = rng(44); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(shardGeo, shardMat); m.castShadow = true; scene.add(m); const a = r() * Math.PI * 2, sp = 2 + r() * 4.5; shards.push({ m, v: [Math.cos(a) * sp, 2.5 + r() * 5, Math.sin(a) * sp * 0.9 - 1.2], p: [PUMP[0] + Math.cos(a) * 0.5, 1.3 + r() * 0.6, PUMP[2] + Math.sin(a) * 0.5], s: 0.5 + r() * 0.9, spin: [r() * 9, r() * 9, r() * 9], rot: [r() * 6, r() * 6, r() * 6] }); } }
function shardsAt(t) {
  const dt = t - T_CRASH; for (const sh of shards) { sh.m.visible = dt > 0; if (dt <= 0) continue; const [vx, vy, vz] = sh.v, [x0, y0, z0] = sh.p, g = 9.8;
    let fl = 0.05; let tl = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - fl))) / g; const lx = x0 + vx * tl, lz = z0 + vz * tl; if (Math.abs(lx - PUMP[0]) < 1.55 && Math.abs(lz - PUMP[2]) < 1.55) { fl = 0.45; tl = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - fl))) / g; }
    const d = Math.min(dt, tl); sh.m.position.set(x0 + vx * d, y0 + vy * d - 0.5 * g * d * d, z0 + vz * d); sh.m.scale.setScalar(sh.s);
    sh.m.rotation.set(sh.rot[0] + sh.spin[0] * d, sh.rot[1] + sh.spin[1] * d, sh.rot[2] + sh.spin[2] * d); if (dt > tl) sh.m.rotation.x = Math.round(sh.m.rotation.x / Math.PI) * Math.PI; }
}
const splatGeo = new THREE.CircleGeometry(1, 20); const splatMat = new THREE.MeshStandardMaterial({ color: 0xff9a2e, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 });
const splats = []; { const r = rng(12); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(splatGeo, splatMat); m.rotation.x = -Math.PI / 2; scene.add(m); const a = r() * 6.28, d = 1.9 + r() * 1.8; splats.push({ m, x: PUMP[0] + Math.cos(a) * d, z: PUMP[2] + Math.sin(a) * d, s: 0.25 + r() * 0.35, t0: 0.15 + r() * 0.45 }); } }
function splatsAt(t) { const dt = t - T_CRASH; for (const s of splats) { const k = easeOutBack(clamp((dt - s.t0) / 0.3)); s.m.visible = k > 0.01; s.m.position.set(s.x, 0.045, s.z); s.m.scale.set(s.s * k, s.s * k * 0.8, 1); } }
// school (replaces the ring house beside main street, west side)
const SCHOOL = [-18.4, 0, 18.4];
for (const h of houses) if (Math.hypot(h.position.x - SCHOOL[0], h.position.z - SCHOOL[2]) < 2) h.visible = false;
const school = new THREE.Group(); town.add(school); school.position.set(...SCHOOL); school.lookAt(0, 0, 0);
{ box(8, 6.0, 6.5, '#b8452f', 0, 3.0, 0, school); box(8.4, 0.5, 6.9, '#e9e2d0', 0, 6.25, 0, school); box(3.4, 1.5, 6.6, '#e9e2d0', 0, 7.0, 0, school);
  for (const x of [-3, -1.8, 1.8, 3]) for (const y of [1.6, 4.1]) { box(1.1, 1.3, 0.1, '#9ecbff', x, y, 3.27, school); box(1.25, 0.12, 0.14, '#ffffff', x, y - 0.7, 3.29, school); }
  box(1.8, 2.4, 0.12, '#6b3e26', 0, 1.2, 3.28, school); box(0.12, 2.4, 0.13, '#3b2b20', 0, 1.2, 3.33, school);
  const s = sign(['SCHOOL'], 3.0, 0.9, { w: 800, h: 240, bg: '#ffffff', fg: '#1f3a93', size: 170, border: '#1f3a93' }); s.position.set(0, 7.05, 3.32); school.add(s); school.userData.sign = s;
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 8), mat('#d0d0d0')); fp.position.set(4.8, 3, 4.2); school.add(fp); box(1.1, 0.7, 0.03, '#e63946', 5.35, 5.55, 4.2, school); }
// SCHOOL sandwich board on the cat route
const aBoard = new THREE.Group(); town.add(aBoard); aBoard.position.set(-6.2, 0.16, 36.4); aBoard.rotation.y = Math.PI / 2;
{ box(0.06, 1.3, 0.06, '#9aa2b0', 0, 0.65, -0.03, aBoard); box(0.78, 0.36, 0.04, '#1d1d1d', 0, 1.08, -0.01, aBoard);
  const s = sign(['SCHOOL'], 0.72, 0.3, { w: 576, h: 240, bg: '#ffd23f', fg: '#1d1d1d', size: 130 }); s.position.set(0, 1.08, 0.015); aBoard.add(s); }
// classroom (far from town, its own room)
const RX = 400;
const room = new THREE.Group(); room.position.set(RX, 0, 0); scene.add(room); makeInterior(RX, 0, 12, 10);
{ box(12, 0.2, 10, '#c9a27a', 0, -0.08, 0, room, { sharp: true });
  box(12, 5, 0.3, '#f6e7c1', 0, 2.5, 4.9, room, { sharp: true }); box(12, 5, 0.3, '#f6e7c1', 0, 2.5, -4.9, room, { sharp: true }); box(0.3, 5, 10, '#efdcb0', -5.9, 2.5, 0, room, { sharp: true }); box(0.3, 5, 10, '#efdcb0', 5.9, 2.5, 0, room, { sharp: true });
  box(4.2, 1.7, 0.08, '#2f4f3a', 0.3, 2.45, 4.72, room); box(4.4, 0.12, 0.2, '#8a5a34', 0.3, 1.55, 4.68, room);
  for (const [x, y, w, r] of [[-1.0, 2.8, 0.9, 0.1], [-0.8, 2.4, 1.2, -0.05], [1.2, 2.9, 0.7, 0.3], [1.5, 2.3, 1.0, 0], [0.2, 2.0, 0.6, -0.2]]) { const l = box(w, 0.04, 0.01, '#e8f0e8', x, y, 4.67, room); l.rotation.z = r; }
  box(2.1, 0.08, 0.95, '#8a5a34', 0, 0.9, -2.2, room); for (const [x, z] of [[-0.95, -2.6], [0.95, -2.6], [-0.95, -1.8], [0.95, -1.8]]) box(0.08, 0.9, 0.08, '#6b4a2b', x, 0.45, z, room);
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat('#d62839')); ap.position.set(0.6, 1.03, -2.0); room.add(ap); box(0.5, 0.12, 0.35, '#ffffff', -0.5, 0.99, -2.1, room);
  for (const x of [-3.5, -1.8, 2.2, 3.9]) for (const z of [1.6, 3.2]) { box(1.1, 0.06, 0.7, '#d9b77e', x, 0.75, z, room); box(0.06, 0.75, 0.06, '#6b4a2b', x, 0.37, z, room); }
  for (const z of [-2, 1, 3.4]) { box(0.06, 1.5, 1.4, '#9ecbff', -5.74, 2.5, z, room); box(0.08, 1.62, 0.1, '#ffffff', -5.72, 2.5, z, room); } }
const roomLight = new THREE.PointLight(0xffe0b0, 0, 16); roomLight.position.set(RX, 3.8, -0.5); scene.add(roomLight);
// a fire hydrant for scale
const hydrant = new THREE.Group(); town.add(hydrant); hydrant.position.set(-6.1, 0.16, 57.4);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.62, 14), mat('#d62839')); b.position.y = 0.31; hydrant.add(b); const t = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 8, 0, 6.3, 0, 1.6), mat('#d62839')); t.position.y = 0.62; hydrant.add(t); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 10), mat('#d62839')); c.rotation.z = Math.PI / 2; c.position.y = 0.42; hydrant.add(c); }

// ---------- the cat ----------
function makeCat() {
  const g = new THREE.Group(); scene.add(g); const F = '#f0a04b', D = '#c8702a', Wc = '#fff4e0';
  const body = new THREE.Group(); body.position.y = 0.225; g.add(body);
  box(0.26, 0.2, 0.56, F, 0, 0, 0, body); for (const z of [-0.17, -0.05, 0.07]) box(0.27, 0.035, 0.06, D, 0, 0.088, z, body); box(0.2, 0.06, 0.3, Wc, 0, -0.085, 0.08, body);
  const head = new THREE.Group(); head.position.set(0, 0.12, 0.32); body.add(head);
  box(0.26, 0.22, 0.22, F, 0, 0, 0, head); box(0.15, 0.08, 0.06, Wc, 0, -0.055, 0.11, head); box(0.045, 0.03, 0.02, '#ff8fab', 0, -0.025, 0.145, head);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 4), mat(F)); e.position.set(s * 0.08, 0.15, -0.01); e.rotation.y = Math.PI / 4; head.add(e); for (const y of [-0.04, -0.06]) { const w = box(0.12, 0.006, 0.006, '#ffffff', s * 0.11, y, 0.13, head); w.rotation.z = s * (y + 0.05) * 3; } }
  const pupils = []; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), mat('#fffbe6')); e.scale.z = 0.5; e.position.set(s * 0.065, 0.035, 0.11); head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), mat('#111')); p.scale.set(0.6, 1.2, 0.5); p.position.set(s * 0.065, 0.035, 0.127); head.add(p); pupils.push(p); }
  const legs = []; for (const [x, z] of [[-0.08, 0.2], [0.08, 0.2], [-0.08, -0.2], [0.08, -0.2]]) { const l = new THREE.Group(); l.position.set(x, -0.07, z); body.add(l); box(0.07, 0.15, 0.07, F, 0, -0.07, 0, l); box(0.075, 0.03, 0.085, Wc, 0, -0.14, 0.01, l); legs.push(l); }
  const tail = []; let par = body, at = [0, 0.05, -0.28]; for (let i = 0; i < 3; i++) { const t = new THREE.Group(); t.position.set(...at); par.add(t); box(0.05, 0.05, 0.15, i === 2 ? D : F, 0, 0, -0.07, t); tail.push(t); par = t; at = [0, 0, -0.14]; }
  return { g, body, head, legs, tail, pupils };
}
const cat = makeCat();
function catPose(t, mode, k = 1) {
  const { body, head, legs, tail, pupils } = cat; body.position.y = 0.225; body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); for (const l of legs) l.rotation.set(0, 0, 0);
  tail[0].rotation.set(0.9 + Math.sin(t * 2) * 0.1, Math.sin(t * 1.7) * 0.4, 0); tail[1].rotation.set(0.4, Math.sin(t * 1.7 + 1) * 0.3, 0); tail[2].rotation.set(-0.3, Math.sin(t * 1.7 + 2) * 0.3, 0);
  for (const p of pupils) p.scale.set(0.6, 1.2, 0.5);
  if (mode === 'walk') { const ph = t * 9; legs[0].rotation.x = Math.sin(ph) * 0.6; legs[3].rotation.x = Math.sin(ph) * 0.6; legs[1].rotation.x = -Math.sin(ph) * 0.6; legs[2].rotation.x = -Math.sin(ph) * 0.6; body.position.y += Math.abs(Math.sin(ph)) * 0.012; head.rotation.x = Math.sin(ph * 2) * 0.03; }
  if (mode === 'run') { const ph = t * 19; legs[0].rotation.x = legs[1].rotation.x = Math.sin(ph) * 1.0; legs[2].rotation.x = legs[3].rotation.x = Math.sin(ph + 2.4) * 1.0; body.rotation.x = Math.sin(ph + 1.2) * 0.12; body.position.y += Math.abs(Math.sin(ph)) * 0.05; tail[0].rotation.x = 0.2; tail[1].rotation.x = 0.1; }
  if (mode === 'crouch') { body.position.y = 0.225 - 0.06 * k; body.rotation.x = 0.12 * k; body.rotation.y = Math.sin(t * 22) * 0.07 * k; for (const l of legs) l.rotation.x = 0; legs[2].rotation.x = legs[3].rotation.x = -0.3 * k; legs[0].rotation.x = legs[1].rotation.x = 0.5 * k; tail[0].rotation.x = 0.3; tail[0].rotation.y = Math.sin(t * 14) * 0.6 * k; for (const p of pupils) p.scale.set(0.6 + 0.9 * k, 1.2 + 0.3 * k, 0.5); }
}
function catAt(x, z, ry, y = 0.06) { cat.g.visible = true; cat.g.position.set(x, y, z); cat.g.rotation.set(0, ry, 0); }
// Sam sitting on the cat's back
function rideCat(s = sOf(9)) { cat.g.updateMatrixWorld(true); const p = cat.body.localToWorld(_v.set(0, 0.1, -0.04)); sam.at(p.x, p.y - 0.25 * s, p.z, cat.g.rotation.y); sam.g.scale.setScalar(s); sit(sam); sam.armL.rotation.x = -1.1; sam.armR.rotation.x = -1.1; }

// ---------- confession bubbles (no text: little drawings) ----------
function bubbleTex(draw) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1d1d1d'; g.lineWidth = 8; g.beginPath(); g.ellipse(128, 112, 110, 96, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(150, 200); g.lineTo(196, 248); g.lineTo(110, 204); g.fill(); g.stroke(); g.fillRect(112, 190, 46, 14);
  g.save(); g.translate(128, 112); draw(g); g.restore(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const crack = (g, x, y, s) => { g.strokeStyle = '#1d1d1d'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 * s, y + 10 * s); g.lineTo(x + 6 * s, y + 24 * s); g.lineTo(x + 22 * s, y + 38 * s); g.moveTo(x + 14 * s, y + 10 * s); g.lineTo(x + 32 * s, y + 4 * s); g.moveTo(x + 6 * s, y + 24 * s); g.lineTo(x - 14 * s, y + 30 * s); g.stroke(); };
const winIcon = (g, x, y, w) => { g.fillStyle = '#9ecbff'; g.fillRect(x - w / 2, y - w / 2, w, w); g.strokeStyle = '#8a5a34'; g.lineWidth = 9; g.strokeRect(x - w / 2, y - w / 2, w, w); g.beginPath(); g.moveTo(x, y - w / 2); g.lineTo(x, y + w / 2); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.stroke(); };
const BUBBLES = [
  bubbleTex(g => { g.rotate(-0.15); g.fillStyle = '#fffdf0'; g.fillRect(-50, -62, 100, 124); g.strokeStyle = '#1d1d1d'; g.lineWidth = 5; g.strokeRect(-50, -62, 100, 124); g.strokeStyle = '#6fa8dc'; g.lineWidth = 4; for (let y = -40; y < 60; y += 18) { g.beginPath(); g.moveTo(-40, y); g.lineTo(40, y); g.stroke(); } g.strokeStyle = '#d62839'; g.lineWidth = 9; g.beginPath(); g.moveTo(-30, -30); g.lineTo(30, 40); g.moveTo(30, -30); g.lineTo(-30, 40); g.stroke(); }),
  bubbleTex(g => { g.fillStyle = '#b5651d'; g.beginPath(); g.ellipse(0, 6, 54, 50, 0, 0, 7); g.fill(); g.fillStyle = '#6b3e26'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 54, 4, 18, 40, s * 0.3, 0, 7); g.fill(); } g.fillStyle = '#1d1d1d'; g.beginPath(); g.arc(-20, -6, 8, 0, 7); g.arc(20, -6, 8, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 20, 14, 10, 0, 0, 7); g.fill(); g.fillStyle = '#ff8fab'; g.beginPath(); g.ellipse(0, 40, 10, 12, 0, 0, Math.PI); g.fill(); }),
  bubbleTex(g => { for (const [x, y] of [[-34, 20], [34, 20], [0, -26]]) { g.fillStyle = '#d9a35b'; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill(); g.strokeStyle = '#8a5a34'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#4a2c1a'; for (const [a, b] of [[-12, -8], [10, -12], [0, 8], [14, 12], [-14, 14]]) { g.beginPath(); g.arc(x + a, y + b, 5, 0, 7); g.fill(); } } }),
  bubbleTex(g => { winIcon(g, 0, 0, 110); crack(g, -24, -40, 1.4); g.fillStyle = '#fff'; g.beginPath(); g.arc(30, 38, 16, 0, 7); g.fill(); g.strokeStyle = '#d62839'; g.lineWidth = 3; g.beginPath(); g.arc(30, 38, 16, 0.5, 2.6); g.stroke(); }),
  bubbleTex(g => { winIcon(g, -40, 0, 70); winIcon(g, 40, 0, 70); crack(g, -56, -26, 0.9); crack(g, 26, -26, 0.9); }),
];
const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: BUBBLES[0], depthTest: true })); bubble.renderOrder = 4; scene.add(bubble);

// ---------- crowd helpers ----------
const CROWD_PTS = [[-3.4, 15.6, 0.62], [-2.4, 17.0, 0.55], [-1.0, 17.6, 0.7], [0.4, 18.2, 0.5], [-4.2, 13.8, 0.66], [3.6, 17.6, 0.6], [4.6, 15.6, 0.52], [-3.0, 12.4, 0.58], [2.6, 18.6, 0.68], [4.9, 13.4, 0.6]];
const DEVP = [1.6, 0.03, 13.4], MAYP = [-1.0, 0.03, 12.6], AIDEP = [-2.1, 0.03, 13.3];
function blameCrowd(t, point = 1, target = DEVP) {
  CROWD_PTS.forEach(([x, z, s], i) => { const c = crowd[14 + i]; place(c, x, 0.03, z, faceTo(x, z, target[0], target[2]), s); c.setExpr(point ? 'yell' : 'shock');
    if (point) { c.armR.rotation.x = -1.5 + Math.sin(t * 9 + i) * 0.12; c.armL.rotation.z = -0.2; } else { c.armL.rotation.z = -0.3; c.headG.rotation.x = -0.3; } });
}

// ---------- pumpkin state over time ----------
function pumpkinAt(t) {
  const smashed = t >= T_CRASH && t < END - 1.2; pumpkin.visible = !smashed; remains.visible = smashed; shardsAt(smashed ? t : 0); splatsAt(smashed ? t : 0);
  const k = smashed ? easeOutBack(clamp((t - T_CRASH - 0.05) / 0.4), 1.2) : 0; pSign.rotation.x = k * Math.PI / 2 * 0.98; pSign.position.y = k * 0.05;
}

// ---------- hook: Sam beside his gauge tells a lie and drops an inch ----------
const SAMH = [5.4, 0.16, 74];
const HOOK_CAM = [[1.0, 1.45, 74.55], [1.05, 1.45, 74.55], [5.4, 1.34, 74.55], [5.4, 1.34, 74.55]];
const T_HOOK = 0.98;
function hookSam(lt) {
  place(sam, SAMH[0], SAMH[1], SAMH[2], SIDE + 0.12, sOf(54));
  const s = sizeAt(sam, lt, [[T_HOOK, sOf(53), 0.42]], sOf(54));
  sam.setExpr(lt < T_HOOK - 0.05 ? 'smug' : lt < 1.45 ? 'shock' : 'nervous');
  const wind = clamp((lt - 0.3) / 0.6); sam.armR.rotation.set(0.5 * ease(wind), 0, 0.15); sam.armL.rotation.set(0.5 * ease(wind), 0, -0.15); // fingers crossed behind his back
  sam.headG.rotation.z = lt < T_HOOK ? Math.sin(lt * 4) * 0.06 : settle(lt - T_HOOK, 12, 4) * 0.2;
  gauge(gaugeA, SAMH[0], SAMH[1], SAMH[2] + 0.45, SIDE, s * 72, lt < T_HOOK + 0.12 ? 54 : 53);
  if (lt > T_HOOK) puff(SAMH[0] - 0.1, SAMH[1] + 1.9, SAMH[2], lt - T_HOOK, 0.32, WHITE, 5, 0.6);
}

const PUNCH = [3.12, 6.32, 8.84, 11.9, 15.08, 18.36, 31.08, 33.06, 34.06, 36.9, 48.74, 56.82, 58.88, 63.06];
const SHOTS = [
  // 1. HOOK: Sam beside his height gauge; he lies and drops an inch (4 FT 6 IN -> 4 FT 5 IN)
  { s: 0, e: 1.5, f(lt, u, t) { setTOD('day', V(SAMH)); hookSam(lt); cam(...HOOK_CAM, u, 40); } },
  // 1b. pull back: tiny people walking past a normal-sized Sam on a normal-sized street
  { s: 1.5, e: 2.76, f(lt, u, t) { setTOD('day', V(SAMH)); hookSam(lt + 1.5);
    [[0, 72.0, 0.3], [1, 71.3, 0.36], [2, 70.6, 0.26]].forEach(([i, z0, sc]) => { const c = crowd[i], d = (lt + 1.0) * 0.8; walkLine(c, 4.25, z0, 4.25, z0 + 8, d, 0.16); walk(c, d / (STRIDE * sc) * Math.PI * 2, 0.6); c.g.scale.setScalar(sc); c.setExpr(i ? 'happy' : 'smile'); });
    const w = crowd[3]; walkLine(w, 4.4, 79.5, 4.4, 70, lt * 1.4 + 0.5, 0.16); w.setExpr('smile');
    cam(HOOK_CAM[0], [-2.4, 2.1, 77.2], HOOK_CAM[2], [5.0, 1.0, 74.2], ease(u * 1.1), 40); } },
  // 2. "See this guy? Calls in sick every Monday." tiny man on the phone, fake coughing, next to a hydrant
  { s: 2.76, e: 5.0, f(lt, u, t) { setTOD('day', V([-5, 0, 58])); hydrant.visible = true;
    place(mGuy, -5.25, 0.16, 58.05, faceTo(-5.25, 58.05, -3.2, 58.9), 0.16); const cough = (lt % 0.75) < 0.22; mGuy.setExpr(cough ? 'sleep' : 'nervous');
    mGuy.armR.rotation.set(-1.75, 0, 0.25); mGuy.hold(phone, 'R'); phone.position.set(0, -0.02, 0.05); phone.rotation.set(-1.45, 0, 0);
    mGuy.hips.rotation.x = cough ? 0.25 : 0; if (cough) puff(-5.1, 0.5, 58.2, (lt % 0.75), 0.12, WHITE, 3, 0.5);
    const w = crowd[30]; walkLine(w, -4.7, 63, -4.7, 52, lt * 1.6, 0.16); w.setExpr('smile');
    cam([-3.3, 0.55, 59.5], [-3.5, 0.5, 59.3], [-5.4, 0.42, 57.9], [-5.4, 0.4, 57.9], u, 44); } },
  // 3. "Now he rides the bus in a shoebox."
  { s: 5.0, e: 7.4, f(lt, u, t) { setTOD('day', V([-2, 0, 48])); bus.visible = true; busLight.intensity = 6;
    const sbx = -2.75, sby = 0.06 + 1.32 + 0.02; place(mGuy, sbx + 0.12, sby - 0.25 * 0.16, 48.62, -Math.PI / 2, 0.16); sit(mGuy); mGuy.setExpr('smile'); mGuy.armL.rotation.z = -2.4 + Math.sin(t * 9) * 0.3;
    mGuy.armR.rotation.x = -1.2; mGuy.hold(phone, 'R'); phone.position.set(0, -0.02, 0.05); phone.rotation.set(-1.2, 0, 0);
    place(passA, -2.75, 0.06 + 1.32 - 0.25 * 0.92, 47.3 - 0.1, Math.PI, 0.92); sit(passA); passA.headG.rotation.y = -0.6; passA.setExpr('smile');
    place(passB, -2.75, 0.06 + 1.32 - 0.25 * 0.92, 50.1 - 0.1, Math.PI, 0.92); sit(passB); passB.setExpr('deadpan'); passB.headG.rotation.y = -0.4 + Math.sin(t * 2) * 0.1;
    const k = ease(clamp(lt / 1.4)); cam([-6.9, 1.7, 42.0], [-4.6, 1.95, 48.7], [-2.3, 1.6, 47.6], [-2.72, 1.48, 48.64], k, 44); } },
  // 4. "Car salesmen here are the size of mice."
  { s: 7.4, e: 9.61, f(lt, u, t) { setTOD('day', V([0, 0, 100])); lot.visible = true;
    place(customer, 0.4, 0.06, 104.4, Math.PI + 0.1, 0.95); customer.setExpr(lt > 1.0 ? 'shock' : 'smile'); customer.headG.rotation.x = 0.35;
    sales.forEach((c, i) => { const x = 0.0 + i * 0.22, z = 103.5 - (i % 2) * 0.15; const hop = Math.abs(Math.sin(t * 8 + i * 1.3)) * 0.06; place(c, x, 0.06 + hop, z, faceTo(x, z, 0.4, 104.4), 0.075); c.setExpr(i === 1 ? 'happy' : 'grin'); armsUp(c, t + i, 1.2);
      if (i === 0) { c.armR.rotation.set(-2.6, 0, 0.3); c.hold(flagProp, 'R'); flagProp.rotation.set(0, 0, 0); } });
    if (lt < 1.0) cam([3.2, 2.05, 110.5], [2.6, 1.85, 108.5], [0, 2.15, 98], [0, 1.8, 99], lt / 1.0, 46);
    else cam([1.5, 0.3, 104.95], [1.4, 0.28, 104.85], [0.2, 0.2, 103.45], [0.2, 0.2, 103.45], (lt - 1.0) / 1.2, 44); } },
  // 5. "The mayor gives speeches with a microphone and a magnifying glass."
  { s: 9.61, e: 13.4, f(lt, u, t) { setTOD('day', V([6, 0, -6])); stage.visible = true;
    place(mayor, 6, 0.98, -5.95, 0, 0.3); mayor.setExpr(Math.floor(t * 7) % 2 ? 'yell' : 'smile'); mayor.armR.rotation.set(-0.4, 0, 0.9 + Math.sin(t * 5) * 0.4); mayor.armL.rotation.z = -0.4;
    place(aide, 6.95, 0.03, -4.72, Math.PI, 0.9); aide.setExpr('deadpan'); aide.armR.rotation.set(-1.0, 0, 0.12); aide.armL.rotation.z = -0.1;
    aide.hold(magnifier, 'R'); const lc = holdMagnifier(new V3(6.0, 1.52, -5.3), new V3(0, 0, 1));
    [[8.2, -2.6], [8.9, -3.9], [3.4, -6.8], [9.4, -5.2]].forEach(([x, z], i) => { const c = crowd[20 + i]; place(c, x, 0.03, z, faceTo(x, z, 6, -6), 0.85); c.setExpr(i % 2 ? 'smile' : 'happy'); });
    if (lt > 1.29) ring(6, 1.52, -5.6, lt - 1.29, 0.25);
    if (lt < 1.9) { LENS = null; cam([2.4, 1.75, -0.9], [2.9, 1.65, -1.5], [6.0, 1.3, -5.6], [6.0, 1.35, -5.6], lt / 1.9, 42); }
    else { mayorImg.g.visible = true; const k = 0.78; place(mayorImg, lc.x, lc.y - 1.9 * k, lc.z - 0.32, 0, k); mayorImg.setExpr(Math.floor(t * 7) % 2 ? 'yell' : 'smile'); mayorImg.armR.rotation.set(-0.4, 0, 0.9 + Math.sin(t * 5) * 0.4);
      cam([6.0, 1.6, -1.2], [6.0, 1.58, -1.7], [6.0, 1.52, -5.3], [6.0, 1.52, -5.3], (lt - 1.9) / 1.9, 38); } } },
  // 6. "The only way to grow back is the truth. And it has to be a hard one."
  { s: 13.4, e: 17.25, f(lt, u, t) { setTOD('day', V([-5, 0, 58]));
    place(boss, -5.3, 0.16, 57.0, 0, 0.95); boss.setExpr('deadpan'); crossArms(boss); boss.headG.rotation.x = 0.25;
    place(mGuy, -5.3, 0.16, 58.0, Math.PI, 0.16); const s = sizeAt(mGuy, lt, [[1.68, 0.27], [3.15, 0.36, 0.45]], 0.16);
    mGuy.setExpr(lt < 1.68 ? 'strain' : lt < 2.2 ? 'shock' : lt < 2.6 ? 'happy' : lt < 3.15 ? 'strain' : 'happy'); lookUp(mGuy, 0.4);
    if (lt < 1.68 || (lt > 2.6 && lt < 3.15)) { mGuy.g.position.x += Math.sin(t * 60) * 0.008; mGuy.armL.rotation.z = -0.3; mGuy.armR.rotation.z = 0.3; } else armsUp(mGuy, t, 0.6);
    if (lt > 1.68) puff(-5.3, 0.16 + s * 2.2, 58.0, lt - 1.68, 0.3, WHITE, 5, 0.6); if (lt > 3.15) puff(-5.3, 0.16 + s * 2.2, 58.0, lt - 3.15, 0.35, WHITE, 5, 0.6);
    if (lt < 1.95) cam([-1.27, 0.37, 60.22], [-1.45, 0.4, 60.0], [-5.3, 0.5, 57.5], [-5.3, 0.5, 57.5], lt / 1.95, 56);
    else cam([-4.1, 0.85, 59.6], [-4.25, 0.9, 59.35], [-5.3, 0.7, 58.0], [-5.3, 0.78, 58.0], (lt - 1.95) / 1.9, 48); } },
  // 7. "But there's one rule. Nobody touches the mayor's prize pumpkin."
  { s: 17.25, e: 20.7, f(lt, u, t) { setTOD('day', V(PUMP)); crowdIdle(t, 0, 14, 0, 30); clearNear(0, 9, 4.2); clearNear(0, 14, 5); clearNear(-4.2, 11.6, 2.5);
    place(mayor, 1.0, 0.43, 10.3, lt < 1.05 ? faceTo(1.0, 10.3, 0, 9) : 0.3, 0.3); mayor.setExpr(lt < 1.05 ? 'smile' : 'yell');
    if (lt < 1.05) { mayor.armR.rotation.x = -1.7 + Math.sin(t * 8) * 0.25; } else { const k = clamp((lt - 1.05) / 0.35); act(mayor, { armR: [-1.7, 0, 0] }, { armR: [-2.3, 0, 0.1] }, k); mayor.armR.rotation.z = 0.1 + Math.sin(t * 14) * 0.25 * k; }
    if (lt < 1.05) cam([-0.6, 2.2, 19.5], [-0.5, 2.0, 18.6], [0.2, 1.2, 9.3], [0.2, 1.2, 9.3], lt / 1.05, 46);
    else if (lt < 2.35) cam([1.75, 1.0, 12.7], [1.7, 1.0, 12.5], [0.9, 0.85, 10.2], [0.9, 0.85, 10.2], (lt - 1.05) / 1.3, 46);
    else cam([-3.7, 1.4, 15.4], [-3.75, 1.38, 15.2], [-4.2, 1.2, 11.2], [-4.2, 1.2, 11.2], (lt - 2.35) / 1.1, 44); } },
  // 8. "My name is Sam, and I'm a professional liar."
  { s: 20.7, e: 23.3, f(lt, u, t) { setTOD('day', V(SAMH)); place(sam, SAMH[0], SAMH[1], SAMH[2], SIDE + 0.15, sOf(54));
    gauge(gaugeA, SAMH[0], SAMH[1], SAMH[2] + 0.45, SIDE, 54, 54);
    if (lt < 1.3) { sam.setExpr('smug'); sam.armR.rotation.set(-0.9, 0, -0.55); sam.headG.rotation.z = Math.sin(t * 3) * 0.06; }
    else { const k = clamp((lt - 1.3) / 0.45); act(sam, { armR: [-0.9, 0, -0.55] }, { armR: [-1.55, 0, 0.1], armL: [-1.55, 0, -0.1] }, k); sam.setExpr('grin'); sam.headG.rotation.z = 0.15 * easeOutBack(k); }
    cam([0.9, 1.15, 74.75], [1.2, 1.1, 74.6], [5.4, 1.0, 74.55], [5.4, 1.0, 74.55], u, 44); } },
  // 9. three lies to the teacher, three shrinks (54 -> 51 in)
  { s: 23.3, e: 27.8, f(lt, u, t) { setTOD('interior', V([RX, 0, 0])); roomLight.intensity = 26; room.visible = true;
    place(teacher, RX, 0.02, -2.9, 0, 0.95); teacher.setExpr('deadpan'); crossArms(teacher); teacher.headG.rotation.z = Math.sin(t * 1.4) * 0.05;
    place(sam, RX + 0.4, 0.02, 0.2, Math.PI, sOf(54)); const L = [24.28, 25.64, 27.06].map(x => x - 23.3);
    const s = sizeAt(sam, lt, L.map(x => [x, 0]).map(([x], i) => [x, sOf(53 - i), 0.4]), sOf(54));
    const last = L.filter(x => lt >= x).pop(); sam.setExpr(last === undefined || lt - last > 0.8 ? 'smug' : lt - last < 0.4 ? 'shock' : 'nervous');
    const inches = s * 72, label = 54 - L.filter(x => lt >= x + 0.12).length;
    for (const x of L) if (lt > x) puff(RX + 0.4, 0.02 + s * HT, 0.2, lt - x, 0.3, WHITE, 5, 0.55);
    if (lt < 1.65) { gauge(gaugeA, RX - 0.15, 0.02, 0.25, Math.PI, inches, label); cam([RX - 1.0, 1.85, -4.1], [RX - 0.9, 1.82, -3.85], [RX - 0.1, 1.4, 0.2], [RX - 0.1, 1.4, 0.2], lt / 1.65, 44); }
    else if (lt < 3.15) { gauge(gaugeA, RX - 0.15, 0.02, 0.25, Math.PI, inches, label); sam.armR.rotation.set(-0.5, 0, -0.4); cam([RX + 1.35, 1.6, -3.55], [RX + 1.3, 1.58, -3.3], [RX - 0.1, 1.4, 0.2], [RX - 0.1, 1.4, 0.2], (lt - 1.65) / 1.5, 44); }
    else { gauge(gaugeA, RX - 0.15, 0.02, 0.25, Math.PI, inches, label); sam.armL.rotation.z = -0.4; sam.armR.rotation.z = 0.4; cam([RX + 2.4, 2.8, -3.4], [RX + 2.3, 2.75, -3.25], [RX - 0.1, 1.2, -0.4], [RX - 0.1, 1.2, -0.4], (lt - 3.15) / 1.35, 50); } } },
  // 10. "By Friday, I was riding the cat to school."
  { s: 27.8, e: 30.25, f(lt, u, t) { setTOD('day', V([-5, 0, 38])); aBoard.visible = true;
    if (lt < 1.3) { const z = 41.2 - lt * 1.7; catAt(-5.0, z, Math.PI); catPose(t, 'walk'); rideCat(); sam.setExpr('happy'); sam.headG.rotation.y = -1.0; sam.armL.rotation.set(0, 0, -2.4 + Math.sin(t * 10) * 0.3);
      cam([-2.85, 0.5, z + 0.25], [-2.85, 0.5, z + 0.05], [-5.0, 0.4, z - 0.15], [-5.0, 0.4, z - 0.35], lt / 1.3, 42); }
    else { const z = 37.4 - (lt - 1.3) * 1.7; catAt(-5.0, z, Math.PI); catPose(t, 'walk'); rideCat(); sam.setExpr('happy'); sam.headG.rotation.y = -0.7; sam.armL.rotation.set(-1.2, 0, -0.6);
      cam([-2.4, 0.85, 36.6], [-2.45, 0.85, 36.55], [-5.6, 0.55, 36.0], [-5.6, 0.55, 36.0], (lt - 1.3) / 1.15, 46); } } },
  // 11a. "Then the cat saw a bird."
  { s: 30.25, e: 31.25, f(lt, u, t) { setTOD('day', V(PUMP)); catAt(-1.5, 21.8, Math.PI); const k = ease(clamp((lt - 0.35) / 0.3)); catPose(t, 'crouch', k); cat.head.rotation.x = 0.2 * k; rideCat(); sam.setExpr(k > 0.5 ? 'nervous' : 'happy');
    const ph = clamp(lt / 0.6); pigeon(lerp(-0.4, -1.45, ease(ph)), lerp(1.2, 0.1, ease(ph)), lerp(20.2, 20.85, ease(ph)), -0.4 + Math.sin(t * 5) * 0.3 * (ph >= 1), t, ph < 1 ? 1 : 0); pigeons[pigI - 1].scale.setScalar(0.7);
    cam([1.1, 0.42, 21.35], [1.05, 0.4, 21.35], [-1.5, 0.3, 21.35], [-1.5, 0.3, 21.35], lt, 56); } },
  // 11b. the bird flies to the pumpkin, the cat bolts after it
  { s: 31.25, e: 33.2, f(lt, u, t) { setTOD('day', V(PUMP)); pSign.visible = false; // keeps the sign from sliding off the frame edge during the chase
    const bp = clamp(lt / 0.55); pigeon(lerp(-1.45, 0.05, ease(bp)), lerp(0.1, 2.25, ease(bp)) + Math.sin(bp * Math.PI) * 0.5, lerp(20.85, 9.0, ease(bp)), Math.PI, t, bp < 1 || lt > 1.62 ? 1 : 0); pigeons[pigI - 1].scale.setScalar(0.5);
    if (lt > 1.62) { const pp = pigeons[pigI - 1]; pp.position.y += (lt - 1.62) * 4; pp.position.x -= (lt - 1.62) * 3; }
    const T0 = 0.25, T1 = T_CRASH - 31.25; const k = clamp((lt - T0) / (T1 - T0)); const z = lerp(21.8, 10.25, easeInOutBack(k, 0.6) * 0.15 + k * 0.85); const x = lerp(-1.5, -0.1, k);
    const jump = k > 0.75 ? Math.sin(clamp((k - 0.75) / 0.25) * Math.PI * 0.6) * 0.9 : 0;
    catAt(x, z, faceTo(-1.5, 21.8, -0.1, 10.25), 0.06 + jump); if (lt < T0) catPose(t, 'crouch', 1); else { catPose(t, 'run'); if (jump) { for (const l of cat.legs.slice(0, 2)) l.rotation.x = -1.2; for (const l of cat.legs.slice(2)) l.rotation.x = 1.0; } }
    rideCat(); sam.setExpr(lt < T0 ? 'nervous' : 'shock'); if (lt > T0) armsUp(sam, t, 1.5);
    if (lt > T1 - 0.02) puff(0, 1.2, 10.3, lt - T1, 1.4, ORANGE, 8, 0.8);
    const cz = Math.max(z + 1.6, 12.2); cam([x + 0.35, 1.0, cz], [x + 0.35, 1.0, cz], [x, 0.3, cz - 2.3], [x, 0.3, cz - 2.3], 0, 50); } },
  // 11c. crash and "Splat."
  { s: 33.2, e: 35.05, f(lt, u, t) { setTOD('day', V(PUMP)); const dt = t - T_CRASH, TL = 34.04 - T_CRASH;
    puff(0, 1.2, 9.6, dt, 1.6, ORANGE, 8, 1.0);
    if (dt < TL) { const k = dt / TL; place(sam, lerp(0.0, 2.4, k), lerp(1.3, 0.03, k) + Math.sin(k * Math.PI) * 1.6, lerp(10.2, 9.3, k), Math.PI / 2, sOf(9)); sam.g.rotation.x = k * 5.5; armsUp(sam, t, 2); sam.setExpr('shock'); }
    else { place(sam, 2.4, 0.03, 9.3, Math.PI / 2 + 0.2, sOf(9)); squash(sam, dt - TL, 0.45); goo.visible = dt - TL > 0.06; sam.setExpr(dt - TL < 0.5 ? 'shock' : 'deadpan'); sit(sam); sam.armL.rotation.z = -0.5; sam.armR.rotation.z = 0.5;
      puff(2.4, 0.2, 9.3, dt - TL, 0.35, ORANGE, 6, 0.6); }
    catAt(lerp(-0.6, -3.5, clamp(dt / 1.2)), lerp(10.5, 4.0, clamp(dt / 1.2)), faceTo(-0.6, 10.5, -3.5, 4.0)); catPose(t, 'run');
    cam([5.9, 1.35, 9.2], [4.9, 0.5, 9.25], [1.2, 1.0, 9.3], [2.0, -0.08, 9.3], ease(u * 1.3), 46); } },
  // 12. "The whole town blamed my neighbor, Dev. Because who else is big enough?"
  { s: 35.05, e: 38.9, f(lt, u, t) { setTOD('day', V(PUMP)); blameCrowd(t, 1);
    place(dev, ...DEVP, faceTo(DEVP[0], DEVP[2], 0, 11), 1); dev.setExpr('nervous'); act(dev, {}, { armL: [0, 0, -0.7], armR: [0, 0, 0.7] }, clamp((lt - 1.9) / 0.5)); dev.headG.rotation.y = Math.sin(t * 2.2) * 0.25;
    place(mayor, ...MAYP, faceTo(MAYP[0], MAYP[2], DEVP[0], DEVP[2]), 0.3); mayor.setExpr('yell'); mayor.armR.rotation.x = -1.6 + Math.sin(t * 10) * 0.15;
    place(sam, -1.7, 0.03, 11.9, 0.5, sOf(9)); goo.visible = true; sam.setExpr('nervous'); sam.headG.rotation.y = Math.sin(t * 3) * 0.4;
    if (lt < 1.85) cam([-3.6, 3.6, 7.0], [-3.3, 3.4, 7.4], [-0.3, 0.3, 13.3], [-0.3, 0.3, 13.3], lt / 1.85, 50);
    else cam([0.4, 0.55, 12.2], [0.5, 0.5, 12.1], [1.6, 1.8, 13.4], [1.6, 1.9, 13.4], (lt - 1.85) / 2.0, 54); } },
  // 13. "Dev is a terrible liar. He's never told one. He's six feet tall and he's eleven."
  { s: 38.9, e: 43.7, f(lt, u, t) { const DH = [5.4, 0.16, 63]; setTOD('day', V(DH)); place(dev, ...DH, SIDE + 0.1, 1); if (lt < 1.4 || lt >= 2.55) gauge(gaugeA, DH[0], DH[1], DH[2] + 0.62, SIDE, 72, 72);
    dev.armL.rotation.set(-0.35, 0, -0.25); dev.hold(balloon, 'L'); dev.g.updateMatrixWorld(true); orientHeld(balloon, uprightFacing(SIDE + 0.1), 1); balloon.children[1].position.y = 1.25 + Math.sin(t * 2) * 0.03;
    if (lt < 1.4) { dev.setExpr('nervous'); dev.armR.rotation.set(0.6, 0, 0.1); dev.g.position.z += Math.sin(t * 40) * 0.01; puff(DH[0] - 0.2, 2.5, DH[2] - 0.3, lt % 0.7, 0.1, 0x7fd0ff, 2, 0.5);
      cam([0.2, 1.45, 63.35], [0.5, 1.45, 63.3], [5.4, 1.4, 63.2], [5.4, 1.4, 63.2], lt / 1.4, 46); }
    else if (lt < 2.55) { dev.setExpr('happy'); halo.visible = true; halo.scale.setScalar(easeOutBack(clamp((lt - 1.5) / 0.35))); dev.headG.rotation.z = Math.sin(t * 3) * 0.08;
      cam([2.6, 2.0, 62.9], [2.75, 2.0, 62.9], [5.4, 1.85, 62.9], [5.4, 1.85, 62.9], (lt - 1.4) / 1.15, 44); }
    else { dev.setExpr('smile'); const k = ease(clamp((lt - 3.0) / 0.65)); cam([0.8, 1.75, 63.5], [-0.6, 1.5, 63.35], [5.4, 1.75, 63.5], [5.4, 1.45, 63.2], k, 40); } } },
  // 14. "They were going to ban him from the pumpkin contest forever."
  { s: 43.7, e: 46.65, f(lt, u, t) { setTOD('day', V(PUMP)); blameCrowd(t, 0, MAYP);
    place(dev, ...DEVP, faceTo(DEVP[0], DEVP[2], MAYP[0], MAYP[2]), 1); dev.setExpr('nervous'); dev.headG.rotation.x = 0.3;
    place(mayor, ...MAYP, faceTo(MAYP[0], MAYP[2], DEVP[0], DEVP[2]), 0.3); mayor.setExpr(Math.floor(t * 7) % 2 ? 'yell' : 'deadpan'); mayor.armR.rotation.set(-1.9, 0, 0.2); mayor.hold(handMic, 'R'); handMic.rotation.set(Math.PI, 0, 0); mayor.armL.rotation.x = -1.4;
    place(aide, ...AIDEP, faceTo(AIDEP[0], AIDEP[2], DEVP[0] - 1.5, DEVP[2] + 2), 0.9); aide.setExpr('deadpan'); const k = clamp((lt - 0.45) / 0.45); aide.armR.rotation.set(lerp(0, -0.55, easeOutBack(k)), 0, 0.1);
    aide.hold(bannedSign, 'R'); aide.g.updateMatrixWorld(true); orientHeld(bannedSign, uprightFacing(faceTo(AIDEP[0], AIDEP[2], 3.6, 19.5)), lerp(0.2, 1, easeOutBack(k)));
    place(sam, -2.3, 0.03, 11.4, 0.6, sOf(9)); goo.visible = true; sam.setExpr('nervous');
    clearNear(3.75, 19.3, 2.8); if (lt < 1.75) cam([3.9, 1.5, 19.6], [3.6, 1.45, 19.0], [-1.4, 1.1, 12.8], [-1.4, 1.1, 12.8], lt / 1.75, 44);
    else cam([-0.85, 1.85, 12.65], [-0.75, 1.85, 12.7], [1.6, 1.65, 13.4], [1.6, 1.62, 13.4], (lt - 1.75) / 1.2, 44); } },
  // 15. "So I climbed onto the mayor's shoe and yelled, 'It was me!'"
  { s: 46.65, e: 49.72, f(lt, u, t) { setTOD('day', V(PUMP)); const ry = faceTo(MAYP[0], MAYP[2], DEVP[0], DEVP[2]); place(mayor, ...MAYP, ry, 0.3);
    mayor.setExpr(lt < 2.1 ? 'yell' : 'shock'); mayor.hold(handMic, 'R'); handMic.rotation.set(Math.PI, 0, 0); mayor.armR.rotation.set(lt < 2.1 ? -1.6 : -0.5, 0, 0.2); if (lt > 2.1) lookUp(mayor, -0.45);
    mayor.g.updateMatrixWorld(true); const shoe = mayor.legR.localToWorld(new V3(0, -0.7, 0.18)); const f = [Math.sin(ry), Math.cos(ry)], r = [Math.cos(ry), -Math.sin(ry)];
    const st = [shoe.x + r[0] * 0.9 + f[0] * 0.3, shoe.z + r[1] * 0.9 + f[1] * 0.3], out = Math.atan2(f[0] + r[0] * 0.7, f[1] + r[1] * 0.7);
    const k = clamp((lt - 0.2) / 1.1), climb = easeInOutBack(clamp((lt - 1.35) / 0.4), 1.8); const sx = lerp(st[0], shoe.x, ease(k)), sz = lerp(st[1], shoe.z, ease(k));
    place(sam, sx, 0.03 + climb * (shoe.y - 0.02), sz, k < 1 ? faceTo(st[0], st[1], shoe.x, shoe.z) : out, sOf(9)); goo.visible = true;
    if (k < 1) walk(sam, lt * 18, 0.7); else if (lt < 1.35) { sam.armL.rotation.x = sam.armR.rotation.x = -2.6; }
    sam.setExpr(lt < 2.05 ? 'strain' : 'yell'); if (lt > 2.05) { const a = easeOutBack(clamp((lt - 2.05) / 0.3)); sam.armL.rotation.z = -2.6 * a; sam.armR.rotation.z = 2.6 * a; sam.g.position.y += Math.abs(Math.sin((lt - 2.05) * 9)) * 0.03; lookUp(sam, 0.35); }
    blameCrowd(t, 0, MAYP); place(dev, ...DEVP, faceTo(DEVP[0], DEVP[2], MAYP[0], MAYP[2]), 1); dev.setExpr(lt > 2.2 ? 'shock' : 'nervous');
    const C1 = [shoe.x + f[0] * 1.0 + r[0] * 0.7, 0.22, shoe.z + f[1] * 1.0 + r[1] * 0.7], C2 = [shoe.x + f[0] * 1.3 + r[0] * 0.6, 0.3, shoe.z + f[1] * 1.3 + r[1] * 0.6];
    if (lt < 2.05) cam(C1, C1, [shoe.x + r[0] * 0.35, 0.2, shoe.z + r[1] * 0.35], [shoe.x, 0.22, shoe.z], lt / 2.05, 50);
    else cam([C2[0], 0.2, C2[2]], [C2[0], 0.19, C2[2]], [shoe.x, 0.2, shoe.z], [shoe.x, 0.2, shoe.z], (lt - 2.05) / 1.0, 54); } },
  // 16. "I shot up a foot." (9 IN -> 1 FT 9 IN)
  { s: 49.72, e: 50.92, f(lt, u, t) { setTOD('day', V(PUMP)); const ry = faceTo(MAYP[0], MAYP[2], DEVP[0], DEVP[2]); place(mayor, ...MAYP, ry, 0.3); mayor.setExpr('shock'); mayor.hold(handMic, 'R'); handMic.rotation.set(Math.PI, 0, 0); mayor.armR.rotation.x = -0.5;
    mayor.g.updateMatrixWorld(true); const shoe = mayor.legR.localToWorld(new V3(0, -0.7, 0.18)); const T = 0.23; const f = [Math.sin(ry), Math.cos(ry)], r = [Math.cos(ry), -Math.sin(ry)];
    const C = [shoe.x + f[0] * 2.3 + r[0] * 1.2, 0.5, shoe.z + f[1] * 2.3 + r[1] * 1.2]; const dx = shoe.x - C[0], dz = shoe.z - C[2], dl = Math.hypot(dx, dz), R = [-dz / dl, dx / dl];
    place(sam, shoe.x, shoe.y - 0.02, shoe.z, Math.atan2(-dx, -dz), sOf(9)); const s = sizeAt(sam, lt, [[T, sOf(21), 0.5]], sOf(9)); goo.visible = true; sam.setExpr(lt < T ? 'yell' : lt < T + 0.4 ? 'shock' : 'happy'); sam.armL.rotation.z = -2.4; sam.armR.rotation.z = 2.4;
    lookUp(mayor, lerp(-0.45, 0, clamp((lt - T) / 0.4)));
    const gx = shoe.x + R[0] * 0.42, gz = shoe.z + R[1] * 0.42; gauge(gaugeB, gx, 0.03, gz, faceTo(gx, gz, C[0], C[2]), s * 72, lt < T + 0.15 ? 9 : 21, 0.75);
    if (lt > T) { puff(shoe.x, 0.4, shoe.z, lt - T, 0.45, WHITE, 6, 0.7); ring(shoe.x, 0.4, shoe.z, lt - T, 0.6); }
    blameCrowd(t, 0, MAYP); const g2 = ease(clamp((lt - T) / 0.5)); const L = [shoe.x + R[0] * 0.33, lerp(0.17, 0.35, g2), shoe.z + R[1] * 0.33];
    cam([C[0], lerp(0.28, 0.46, g2), C[2]], [C[0], lerp(0.28, 0.46, g2), C[2]], L, L, 0, 46); } },
  // 17. "Then I kept going. The homework. The dog. The cookies. The window. The other window."
  { s: 50.92, e: 55.2, f(lt, u, t) { setTOD('day', V(PUMP)); const SG = [-0.3, 0.03, 13.5], W = [51.94, 52.58, 53.06, 53.62, 54.3].map(x => x - 50.92);
    place(sam, ...SG, 0.15, sOf(21)); const s = sizeAt(sam, lt, W.map((x, i) => [x, sOf(27 + i * 6), 0.4]), sOf(21)); goo.visible = true;
    const n = W.filter(x => lt >= x).length; sam.setExpr(n === 0 ? 'happy' : (lt - W[n - 1]) < 0.25 ? 'shock' : 'happy'); sam.armR.rotation.x = -0.7 + Math.sin(t * 6) * 0.2; sam.armL.rotation.z = -0.3;
    for (const x of W) if (lt > x) puff(SG[0], s * HT * 0.9, SG[2], lt - x, 0.25 + s * 0.5, WHITE, 4, 0.5);
    if (n > 0) { const bi = n - 1, a = easeOutBack(clamp((lt - W[bi]) / 0.25)); bubble.visible = true; bubble.material.map = BUBBLES[bi]; const bs = 0.5 + s * 0.5; bubble.position.set(SG[0] - 0.12, 0.03 + s * HT + 0.28 + bs / 2, SG[2] + 0.1); bubble.scale.setScalar(bs * a); }
    place(mayor, ...MAYP, faceTo(MAYP[0], MAYP[2], SG[0], SG[2]), 0.3); mayor.setExpr('shock'); lookUp(mayor, clamp(s * 0.9, 0, 0.7)); mayor.hold(handMic, 'R'); handMic.rotation.set(Math.PI, 0, 0); mayor.armR.rotation.x = -0.4;
    gauge(gaugeA, SG[0] + 0.62, 0.03, SG[2] + 0.05, 0.15, s * 72, 21 + 6 * W.filter(x => lt >= x + 0.12).length, 0.9);
    blameCrowd(t, 0, SG); clearNear(SG[0], SG[2] + 3, 2.5);
    const k = ease(clamp(lt / 4.2)), d = lerp(3.2, 5.5, k), cy = s * HT * 0.85 + 0.05, ly = cy - 0.42; cam([SG[0] + 0.46, cy, SG[2] + d], [SG[0] + 0.46, cy, SG[2] + d], [SG[0] + 0.46, ly, SG[2]], [SG[0] + 0.46, ly, SG[2]], 0, 48); } },
  // 18a. "Every truth, I grew. Taller than Dev."
  { s: 55.2, e: 57.1, f(lt, u, t) { setTOD('day', V(PUMP)); const SG = [-0.3, 0.03, 13.5]; place(sam, ...SG, 0.1, sOf(51));
    const s = sizeAt(sam, lt, [[0.28, sOf(58), 0.4], [0.82, sOf(66), 0.4], [1.42, sOf(80), 0.45]], sOf(51)); goo.visible = true; sam.setExpr('happy'); sam.armL.rotation.z = -0.4;
    for (const x of [0.28, 0.82, 1.42]) if (lt > x) puff(SG[0], s * HT, SG[2], lt - x, 0.6, WHITE, 4, 0.5);
    place(dev, ...DEVP, faceTo(DEVP[0], DEVP[2], SG[0], SG[2]), 1); dev.setExpr(lt > 1.5 ? 'shock' : 'smile'); lookUp(dev, lt > 1.5 ? 0.35 : 0.0);
    blameCrowd(t, 0, SG); clearNear(0.65, 19.5, 2.6);
    cam([0.65, 1.9, 21.0], [0.65, 2.1, 20.5], [0.65, 1.7, 13.5], [0.65, 1.95, 13.5], u, 44); } },
  // 18b. "Taller than the school."
  { s: 57.1, e: 58.3, f(lt, u, t) { setTOD('day', V([-6, 0, 14])); const SG = [-5.8, 0.03, 14.8]; place(sam, ...SG, faceTo(SG[0], SG[2], 10, -6), sOf(80));
    const s = sizeAt(sam, lt, [[0.25, 4.6, 0.6]], sOf(80)); goo.visible = true; school.userData.sign.visible = true; sam.setExpr('happy'); armsUp(sam, t, 0.5); stand.visible = false;
    if (lt > 0.25) puff(SG[0], 0.5, SG[2], lt - 0.25, 2.0, WHITE, 6, 0.9);
    cam([10, 6, -6], [9.6, 6.3, -6.4], [-11.1, 5, 15.3], [-11.1, 5.6, 15.3], u, 46); } },
  // 18c. "Taller than the clock tower."
  { s: 58.3, e: 59.9, f(lt, u, t) { setTOD('day', V([-3, 0, -18])); const SG = [-8, 0.03, -14]; place(sam, ...SG, faceTo(SG[0], SG[2], 10, 20), 7.5);
    const s = sizeAt(sam, lt, [[0.25, 13.5, 0.7]], 7.5); goo.visible = true; sam.setExpr('happy'); armsUp(sam, t, 0.4); stand.visible = false;
    if (lt > 0.25) puff(SG[0], 1, SG[2], lt - 0.25, 5, WHITE, 6, 1.0);
    const ky = ease(clamp((lt - 0.1) / 0.5)), LT = [-5.5, lerp(12.5, 18.5, ky), -18]; cam([10, 1.6, 20], [13, 1.5, 26.5], LT, LT, u, 52); } },
  // 19a. "Dev looked all the way up at me"
  { s: 59.9, e: 61.3, f(lt, u, t) { setTOD('day', V([0, 0, 16])); const SG = [-0.6, 0.03, 12.0]; place(sam, ...SG, 0.12, 13.5); goo.visible = true; sam.setExpr('smile'); sam.armL.rotation.z = -0.3; sam.armR.rotation.z = 0.3; lookUp(sam, -0.35);
    const DP = [5.06, 0.03, 30.36]; place(dev, ...DP, faceTo(DP[0], DP[2], SG[0], SG[2]), 1); dev.setExpr('shock'); lookUp(dev, lerp(0.2, 0.75, ease(lt / 0.8))); stand.visible = false;
    cam([5.2, 0.25, 33.0], [5.25, 0.25, 33.25], [0.6, 14.3, 13], [0.6, 14.8, 13], u, 60); } },
  // 19b. "...and said, 'It's okay. I'm not even mad.'"
  { s: 61.3, e: 63.9, f(lt, u, t) { setTOD('day', V([2, 0, 20])); const SG = [-0.6, 0.03, 12.0]; place(sam, ...SG, 0.12, 13.5); goo.visible = true; stand.visible = false;
    const DP = [2.6, 0.03, 21.5]; place(dev, ...DP, faceTo(DP[0], DP[2], SG[0], SG[2]), 1); dev.setExpr('smile'); lookUp(dev, 0.7); dev.headG.rotation.z = Math.sin(t * 2.2) * 0.08;
    act(dev, {}, { armL: [0, 0, -0.55], armR: [0, 0, 0.55] }, clamp((lt - 1.25) / 0.4)); if (lt > 1.95) { dev.armL.rotation.z = -0.55 + Math.sin((lt - 1.95) * 6) * 0.05; }
    cam([1.85, 4.6, 19.4], [1.9, 4.5, 19.55], [2.6, 1.7, 21.5], [2.6, 1.7, 21.5], u, 44); FOCUS = V([2.6, 2.0, 21.5]); } },
  // 20. "And he shrank one inch." (6 FT 0 IN -> 5 FT 11 IN), mirrors the hook
  { s: 63.9, e: 65.05, f(lt, u, t) { devShrink(lt); cam([2.38, 1.8, 16.5], [2.38, 1.8, 16.55], [2.38, 1.62, 21.5], [2.38, 1.62, 21.5], u, 40); } },
  // 21. loop: rise, flash white, land on the hook
  { s: 65.05, e: END, f(lt, u, t) {
    if (lt < 0.45) { devShrink(lt + 1.15); const k = ease(lt / 0.45); FLASH = ease((lt - 0.2) / 0.25); cam([2.38, 1.8, 16.55], [2.38, 2.6, 17.0], [2.38, 1.62, 21.5], [2.38, 7.5, 21.5], k, 40); }
    else { setTOD('day', V(SAMH)); hookSam(t - END); FLASH = 1 - ease((lt - 0.45) / 0.25); const k = 1 - ease((lt - 0.45) / 0.4);
      cam([HOOK_CAM[0][0], HOOK_CAM[0][1] + 1.6 * k, HOOK_CAM[0][2]], HOOK_CAM[0], [HOOK_CAM[2][0], HOOK_CAM[2][1] + 1.6 * k, HOOK_CAM[2][2]], HOOK_CAM[2], 0, 40); } } },
];
function devShrink(lt) { setTOD('day', V([2, 0, 20])); const DP = [2.6, 0.03, 21.5], T = 0.5; place(dev, ...DP, Math.PI, 1); stand.visible = false;
  const s = sizeAt(dev, lt, [[T, sOf(71), 0.42]], 1); dev.setExpr(lt < T ? 'smile' : lt < 0.95 ? 'shock' : 'nervous'); dev.headG.rotation.z = lt < T ? 0 : settle(lt - T, 12, 4) * 0.2;
  gauge(gaugeA, DP[0] - 0.44, DP[1], DP[2], Math.PI, s * 72, lt < T + 0.12 ? 72 : 71); if (lt > T) puff(DP[0] - 0.05, DP[1] + 2.4, DP[2], lt - T, 0.32, WHITE, 5, 0.6); }
// magnifier in the aide's right hand, lens facing `n`; returns the lens centre
function holdMagnifier(target, n) {
  aide.g.updateMatrixWorld(true); const grip = aide.handR.getWorldPosition(new V3());
  const d = target.clone().sub(grip); d.addScaledVector(n, -d.dot(n)); d.normalize(); const x = new V3().crossVectors(d, n);
  _m.makeBasis(x, d, n); orientHeld(magnifier, new THREE.Quaternion().setFromRotationMatrix(_m), 1); magnifier.position.set(0, 0, 0);
  const c = grip.clone().addScaledVector(d, LH + LR); LENS = { c, n: n.clone(), r: LR * 0.97 }; return c;
}
let FLASH = 0;
function frameReset(t) { pSign.visible = true; school.userData.sign.visible = false; LENS = null; FLASH = 0; goo.visible = false; halo.visible = false; halo.scale.setScalar(1); bubble.visible = false; busLight.intensity = 0; roomLight.intensity = 0; cat.g.visible = false;
  stand.visible = true; pumpkinAt(t); for (const p of pigeons) p.scale.setScalar(1); balloon.children[1].position.y = 1.25; }
function afterShot() { updateLens(); for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - camera.position.x, k.g.position.z - camera.position.z) < 1.3) k.g.visible = false; }
function postDraw() { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
const specials = [bus, lot, stage, gaugeA, gaugeB, room, hydrant, aBoard];
