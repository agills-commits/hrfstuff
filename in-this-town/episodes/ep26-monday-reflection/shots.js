// ---------- Ep 26: Monday Reflection (every shot is a pure function of t; effects from engine/fx.js) ----------
KEY = new Set(['REFLECTION', 'MONDAYS', 'SCHOOL', 'LAZY', 'NAP', 'MATH', 'DESKS', 'BACKWARDS', 'RUBY', 'PERFECT', 'FIRST', 'TEST', 'GREAT', 'TUESDAY', 'ME', 'NOT', 'SWAPPED', 'PLACES', 'HOME', 'WRONG', 'TOO', 'STARED', 'BROKEN', 'ALARM', 'PANICKED', 'OUT', 'PRACTICED', 'OUTSIDE', 'COUNTED', 'KID', 'MEDAL', 'BRAVE', 'MIRROR', 'GREEN', 'TUESDAYS', 'MINE']);
const END = 56.85;
const KID = 0.8;
HANDHELD = 1;
const specials = [];
const CX = 400, HX = 460;
let OFF = 0;
makeInterior(CX, 0, 17.6, 13.4); makeInterior(HX, 0, 14.0, 11.6);
const LT = (t, a, b) => clamp((t - a) / (b - a));
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const PIH = Math.PI / 2;
function place(c, x, y, z, ry, s = KID) { c.at(x + OFF, y, z, ry); c.g.scale.setScalar(s); return c; }
const W3 = a => [a[0] + OFF, a[1], a[2]];
function camW(p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { cam(W3(p0), W3(p1), W3(l0), W3(l1), u, fov, shake, t); }
const _hv = new THREE.Vector3();
function headP(c) { c.g.updateMatrixWorld(true); c.headG.getWorldPosition(_hv); return _hv.clone(); }
/* camera aimed at a character's head: az = direction from the subject to the camera, d = distance, h = camera height above the head, dy = how far below the head the look point sits (puts the head near 40% down) */
function onC(c, az, d, h, fov, u = 0, o = {}) {
  const p = headP(c), dd = d - (o.push === undefined ? 0.3 : o.push) * ease(u), dy = o.dy === undefined ? 0.28 : o.dy;
  camera.position.set(p.x + Math.sin(az) * dd + (o.sx || 0), p.y + h, p.z + Math.cos(az) * dd); look.set(p.x + (o.lx || 0), p.y - dy, p.z);
  camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look);
}
const pt = (x, y, z) => V([x + OFF, y, z]);

// ===================== glassy reflections =====================
const GREEN = new THREE.Color('#38d13e');
function glass(c) {
  c.gm = [];
  c.g.traverse(m => { if (m.isMesh && m.material !== c.faceMat && !m.material.isMeshBasicMaterial) { const mm = m.material.clone(); mm.transparent = true; mm.opacity = 0.86; mm.emissive = new THREE.Color('#7fc4ff'); mm.emissiveIntensity = 0.22; mm.userData.base = mm.color.clone(); m.material = mm; c.gm.push(mm); } });
  c.isRefl = true; return c;
}
const REFL = [];
function mkRefl(o) { const c = glass(makeChar(o)); REFL.push(c); return c; }
function tintGreen(c, k) { for (const mm of c.gm) { mm.color.copy(mm.userData.base).lerp(GREEN, k); mm.emissive.set('#7fc4ff').lerp(GREEN, k); mm.emissiveIntensity = 0.22 + 0.2 * k; } }

// ===================== cast =====================
const RUBY_LOOK = { shirt: '#e63946', sleeve: '#e63946', pants: '#3d5a80', hair: '#3a1f12', hairStyle: 'bun', skin: '#f1c27d', shoes: '#ffffff' };
const MIA_LOOK = { shirt: '#2a9d8f', sleeve: '#2a9d8f', pants: '#6d597a', hair: '#1d1d1d', hairStyle: 'short', skin: '#c68642', shoes: '#f4f1e8' };
const ruby = makeChar({ name: 'Ruby', ...RUBY_LOOK, expr: 'smile' });
const rubyR = mkRefl({ name: 'RubyR', ...RUBY_LOOK, expr: 'smug' });
const mia = makeChar({ name: 'Mia', ...MIA_LOOK, expr: 'happy' });
const miaR = mkRefl({ name: 'MiaR', ...MIA_LOOK, expr: 'smile' });
const teacher = makeChar({ name: 'Teacher', shirt: '#7b5ea7', sleeve: '#7b5ea7', pants: '#2c3e63', hair: '#9b9b9b', hairStyle: 'neat', glasses: true, skin: '#f3c79f', shoes: '#3a2a22', expr: 'smile' });
const zed = mkRefl({ name: 'Zed', shirt: '#ffd166', sleeve: '#ffd166', pants: '#4a4e69', hair: '#b5651d', hairStyle: 'short', skin: '#ffdbac', shoes: '#f4f4f4', expr: 'sleep' });
const pip = mkRefl({ name: 'Pip', shirt: '#06d6a0', sleeve: '#06d6a0', pants: '#3d5a80', hair: '#5b3a1e', hairStyle: 'spiky', skin: '#8d5524', shoes: '#d62839', expr: 'smile' });
const RK = [
  { shirt: '#ef476f', pants: '#2c2f4a', hair: '#1d1d1d', hairStyle: 'bun', skin: '#f3c79f' },
  { shirt: '#118ab2', pants: '#4a4e69', hair: '#a52a2a', hairStyle: 'short', skin: '#e0ac69' },
  { shirt: '#9b5de5', pants: '#3d5a80', hair: '#e6c27a', hairStyle: 'bun', skin: '#ffdbac' },
  { shirt: '#fb8500', pants: '#2c2f4a', hair: '#5b3a1e', hairStyle: 'spiky', skin: '#c68642' },
  { shirt: '#8ac926', pants: '#6c584c', hair: '#7f7f7f', hairStyle: 'short', skin: '#8d5524' },
  { shirt: '#f15bb5', pants: '#4a4e69', hair: '#1d1d1d', hairStyle: 'bun', skin: '#f1c27d' },
].map((o, i) => mkRefl({ ...o, sleeve: o.shirt, expr: 'deadpan', shoes: '#f4f4f4' }));
for (const c of [ruby, mia, teacher]) c.g.userData.main = true;
const TS = 1.05;

// ===================== props =====================
function flipSign(lines, w, h, o) { const s = sign(lines, w, h, o); s.material = s.material.clone(); s.material.side = THREE.DoubleSide; s.scale.x = -1; return s; }
const BOARD = '#2f5d3a', CHALK = '#f4f1e8';
function boardPatch(lines, w, h, size, flip = false) { const o = { w: 512, h: Math.round(512 * h / w), bg: BOARD, fg: CHALK, size }; const s = flip ? flipSign(lines, w, h, o) : sign(lines, w, h, o); return s; }

// chalk, slates, papers, medal, backpack, sign: all hold-able props (origin at the grip), hidden every frame
function chalkProp() { const g = new THREE.Group(); scene.add(g); box(0.05, 0.16, 0.05, '#ffffff', 0, 0.04, 0, g, { sharp: true }); g.visible = false; specials.push(g); return g; }
const chalk = chalkProp();
function slateProp(txt, col) { const g = new THREE.Group(); scene.add(g); box(0.62, 0.46, 0.04, '#8a5a34', 0, 0.3, 0, g, { sharp: true });
  const s = sign([txt], 0.54, 0.38, { w: 384, h: 270, bg: '#fdfbf2', fg: col || '#2b2b2b', size: 190 }); s.position.set(0, 0.3, 0.025); g.add(s); g.visible = false; specials.push(g); return g; }
const slate15 = slateProp('15'), slate6 = slateProp('6');
function xMark(sz = 0.22) { const g = new THREE.Group(); scene.add(g); for (const r of [0.78, -0.78]) { const b = box(sz * 2.4, sz * 0.38, 0.03, '#e02424', 0, 0, 0, g, { sharp: true, emissive: '#e02424', emissiveIntensity: 0.25 }); b.rotation.z = r; } g.visible = false; specials.push(g); return g; }
const xA = xMark(0.2), xB = xMark(0.2);
function paperProp(lines, size, bg, fg) { const g = new THREE.Group(); scene.add(g); box(0.56, 0.7, 0.025, '#ffffff', 0, 0.34, 0, g, { sharp: true });
  const s = sign(lines, 0.5, 0.64, { w: 320, h: 410, bg: bg || '#ffffff', fg: fg || '#d62839', size, border: '#d62839' }); s.position.set(0, 0.34, 0.016); g.add(s); g.visible = false; specials.push(g); return g; }
const paperA = paperProp(['A+'], 150), paperF = paperProp(['F'], 230);
function medalFace() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const r = g.createRadialGradient(256, 256, 40, 256, 256, 256); r.addColorStop(0, '#fff3a0'); r.addColorStop(0.7, '#ffd23f'); r.addColorStop(1, '#e0a800'); g.fillStyle = r; g.beginPath(); g.arc(256, 256, 252, 0, 7); g.fill();
  g.strokeStyle = '#b07a00'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 232, 0, 7); g.stroke();
  g.fillStyle = '#7a1f1f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 120px Inter, DejaVu Sans, sans-serif'; g.fillText('BRAVE', 256, 262);
  SIGN_TEXT.push('BRAVE'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const MEDAL_TEX = medalFace(), MR_ = 0.24;
function medalDisc(parent, x, y, z) { const d = new THREE.Mesh(new THREE.CylinderGeometry(MR_, MR_, 0.05, 28), mat('#e0a800', { metalness: 0.5, roughness: 0.3 })); d.rotation.x = PIH; d.position.set(x, y, z); d.castShadow = true; parent.add(d);
  const f = new THREE.Mesh(new THREE.CircleGeometry(MR_ * 0.98, 32), new THREE.MeshStandardMaterial({ map: MEDAL_TEX, metalness: 0.3, roughness: 0.35, emissive: '#6b4a00', emissiveMap: MEDAL_TEX, emissiveIntensity: 0.35 })); f.position.set(x, y, z + 0.027); parent.add(f); }
const medalWorn = new THREE.Group();   /* hangs on the torso (child of Ruby's hips): ribbon from the neck down to the disc */
{ medalDisc(medalWorn, 0, 0.34, 0.235);
  for (const s of [-1, 1]) { const b = box(0.075, 0.3, 0.02, s < 0 ? '#d62839' : '#1971c2', s * 0.085, 0.69, 0.226, medalWorn, { sharp: true }); b.rotation.z = s * 0.6; box(0.075, 0.02, 0.43, s < 0 ? '#d62839' : '#1971c2', s * 0.17, 0.835, 0, medalWorn, { sharp: true }); }
  box(0.42, 0.06, 0.02, '#1971c2', 0, 0.81, -0.215, medalWorn, { sharp: true }); }
const medalHeld = new THREE.Group(); scene.add(medalHeld);   /* held by the teacher: origin at the grip, ribbon above the disc */
{ box(0.05, 0.3, 0.015, '#d62839', 0, 0.12, 0, medalHeld, { sharp: true }); medalDisc(medalHeld, 0, -0.14, 0); medalHeld.visible = false; specials.push(medalHeld); }
const pack = new THREE.Group();
{ box(0.62, 0.74, 0.3, '#f4a261', 0, 0.42, -0.34, pack); box(0.5, 0.3, 0.12, '#e76f51', 0, 0.28, -0.53, pack); for (const s of [-1, 1]) box(0.08, 0.7, 0.04, '#7a4a28', s * 0.2, 0.5, -0.17, pack, { sharp: true }); pack.visible = false; }
const packS = new THREE.Group();
{ box(0.62, 0.74, 0.3, '#4dabf7', 0, 0.42, -0.34, packS); box(0.5, 0.3, 0.12, '#1c7ed6', 0, 0.28, -0.53, packS); for (const s of [-1, 1]) box(0.08, 0.7, 0.04, '#1c4f7a', s * 0.2, 0.5, -0.17, packS, { sharp: true }); packS.visible = false; }
const tueSign = new THREE.Group(); scene.add(tueSign);
{ box(1.9, 0.62, 0.05, '#8a5a34', 0, 0.55, 0, tueSign, { sharp: true }); const s = sign(['TUESDAYS'], 1.8, 0.52, { w: 1024, h: 296, bg: '#fff3a0', fg: '#d62839', size: 190 }); s.position.set(0, 0.55, 0.03); tueSign.add(s); tueSign.visible = false; specials.push(tueSign); }
function holdW(c, obj, side, yaw, pitch = 0) { obj.visible = true; const h = side === 'L' ? c.handL : c.handR; c.hold(obj, side); c.g.updateMatrixWorld(true);
  const qh = new THREE.Quaternion(); h.getWorldQuaternion(qh); const qd = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
  obj.quaternion.copy(qh.invert()).multiply(qd); obj.position.set(0, 0, 0); obj.scale.setScalar(1); return obj; }

// doodles on the desks
const DOOD = {};
function doodleTex(k, seed = 1) { const key = k + '_' + seed; if (DOOD[key]) return DOOD[key]; const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 5;
  const ST = [
    () => { g.strokeStyle = '#2f6fe0'; g.beginPath(); for (let i = 0; i < 11; i++) { const a = i * Math.PI * 4 / 5 - PIH, rr = 30; const x = 70 + Math.cos(a) * rr, y = 70 + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); },
    () => { g.strokeStyle = '#e02424'; g.beginPath(); g.moveTo(170, 60); g.bezierCurveTo(140, 20, 120, 70, 170, 100); g.bezierCurveTo(220, 70, 200, 20, 170, 60); g.stroke(); },
    () => { g.strokeStyle = '#333'; g.beginPath(); g.arc(250, 70, 34, 0, 7); g.stroke(); g.beginPath(); g.arc(250, 78, 16, 0.2, 2.9); g.stroke(); g.beginPath(); g.arc(238, 62, 2, 0, 7); g.stroke(); g.beginPath(); g.arc(262, 62, 2, 0, 7); g.stroke(); },
    () => { g.strokeStyle = '#2a9d2a'; g.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.45, rr = 3 + i * 0.7; const x = 80 + Math.cos(a) * rr, y = 150 + Math.sin(a) * rr * 0.8; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); },
    () => { g.strokeStyle = '#7b2fe0'; g.beginPath(); g.moveTo(140, 140); for (let i = 1; i < 9; i++) g.lineTo(140 + i * 14, 140 + (i % 2 ? -22 : 22)); g.stroke(); },
    () => { g.strokeStyle = '#e07b2f'; g.beginPath(); g.arc(250, 150, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(250, 128); g.lineTo(250, 108); g.moveTo(228, 150); g.lineTo(208, 150); g.moveTo(272, 150); g.lineTo(292, 150); g.stroke(); },
  ];
  const n = Math.min(ST.length, Math.floor(k * ST.length + 0.001)); for (let i = 0; i < n; i++) ST[i]();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return DOOD[key] = t; }

// ===================== the classroom (local coords, room at x = CX) =====================
const roomC = new THREE.Group(); roomC.position.x = CX; scene.add(roomC);
const noCast = o => { o.castShadow = false; return o; };
const KX = [-2.3, 0, 2.3], KZ = [1.9, 0, -1.9];
const seatXZ = i => [KX[i % 3], KZ[Math.floor(i / 3)]];
const deskDoodles = [];
{ const G = roomC, sh = { sharp: true }, WALL = '#f6e9bd';
  noCast(box(17.6, 0.12, 13.4, '#d9b88a', 0, -0.02, 0, G, sh)); noCast(box(17.6, 0.2, 13.4, '#f6f1e8', 0, 4.5, 0, G, sh));
  noCast(box(17.6, 4.4, 0.3, WALL, 0, 2.2, -6.65, G, sh)); noCast(box(17.6, 4.4, 0.3, WALL, 0, 2.2, 6.65, G, sh)); noCast(box(0.3, 4.4, 13.4, '#d9ecf0', -8.65, 2.2, 0, G, sh));
  noCast(box(0.3, 4.4, 5.7, WALL, 8.65, 2.2, -3.65, G, sh)); noCast(box(0.3, 4.4, 5.7, WALL, 8.65, 2.2, 3.65, G, sh)); noCast(box(0.3, 1.7, 1.6, WALL, 8.65, 3.55, 0, G, sh));   /* door: z -0.8 to 0.8 */
  box(0.12, 2.7, 0.12, '#8a5a34', 8.45, 1.35, -0.85, G, sh); box(0.12, 2.7, 0.12, '#8a5a34', 8.45, 1.35, 0.85, G, sh); box(0.12, 0.12, 1.82, '#8a5a34', 8.45, 2.72, 0, G, sh);
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.0), new THREE.MeshBasicMaterial({ color: 0xffffff })); p.rotation.y = -PIH; p.position.set(10.0, 1.5, 0); G.add(p); }   /* bright outside beyond the door */
  { const s = sign(['EXIT'], 1.0, 0.4, { w: 512, h: 205, bg: '#1fae4b', fg: '#ffffff', size: 170 }); s.rotation.y = -PIH; s.position.set(8.46, 3.2, 0); G.add(s); box(0.06, 0.5, 1.1, '#14803a', 8.49, 3.2, 0, G, sh); }
  /* chalkboard */
  box(6.8, 2.5, 0.12, '#8a5a34', 0, 2.4, -6.44, G, sh); box(6.4, 2.1, 0.06, BOARD, 0, 2.4, -6.4, G, sh); box(6.4, 0.08, 0.2, '#8a5a34', 0, 1.3, -6.34, G, sh);
  /* windows (left wall) */
  for (const z of [-3.6, 0, 3.6]) { box(0.12, 1.9, 2.2, '#f4f1e8', -8.48, 2.4, z, G, sh); const p = box(0.06, 1.6, 1.9, '#bfe8ff', -8.42, 2.4, z, G, { sharp: true, emissive: '#bfe8ff', emissiveIntensity: 0.8 }); box(0.1, 1.6, 0.08, '#f4f1e8', -8.4, 2.4, z, G, sh); box(0.1, 0.08, 1.9, '#f4f1e8', -8.4, 2.4, z, G, sh); }
  /* posters on the front wall (no words) */
  for (const [x, c1] of [[-5.5, '#ffd166'], [-2.8, '#06d6a0'], [2.8, '#ef476f'], [5.5, '#118ab2']]) { box(1.5, 1.1, 0.04, c1, x, 2.7, 6.46, G, sh); box(1.0, 0.7, 0.045, '#fff', x, 2.7, 6.44, G, sh); }
  /* teacher's desk */
  box(1.8, 0.1, 0.9, '#8a5a34', -5.6, 0.95, -5.0, G); for (const [dx, dz] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) box(0.1, 0.9, 0.1, '#6b4426', -5.6 + dx, 0.5, -5.0 + dz, G, sh);
  box(0.22, 0.2, 0.22, '#e63946', -5.1, 1.1, -5.0, G); box(0.5, 0.06, 0.4, '#ffffff', -6.0, 1.03, -5.0, G, sh);
  /* fire alarm bell with its red lamp (near the door) */
  box(0.5, 0.7, 0.14, '#d62839', 8.4, 2.2, -3.4, G); { const b = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide })); b.rotation.z = PIH; b.position.set(8.18, 2.28, -3.4); G.add(b); }
  /* desks, chairs, doodles */
  for (let i = 0; i < 9; i++) { const [x, z] = seatXZ(i);
    box(1.2, 0.06, 0.75, '#e8c48a', x, 0.79, z - 0.92, G); for (const [dx, dz] of [[-0.52, -0.3], [0.52, -0.3], [-0.52, 0.3], [0.52, 0.3]]) box(0.06, 0.76, 0.06, '#5a5a66', x + dx, 0.41, z - 0.92 + dz, G, sh);
    box(0.62, 0.08, 0.6, '#4dabf7', x, 0.35, z, G); box(0.62, 0.55, 0.08, '#4dabf7', x, 0.7, z + 0.3, G); for (const [dx, dz] of [[-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]]) box(0.05, 0.31, 0.05, '#5a5a66', x + dx, 0.19, z + dz, G, sh);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.69), new THREE.MeshStandardMaterial({ map: doodleTex(1, 1), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 })); d.rotation.x = -PIH; d.position.set(x, 0.8225, z - 0.92); G.add(d); d.visible = false; deskDoodles.push(d); }
}
const deskPlane = i => deskDoodles[i];
/* board writing patches (parented to the room) */
const pMath = boardPatch(['MATH'], 2.4, 0.9, 190); pMath.position.set(0, 2.95, -6.36); roomC.add(pMath);
const pMathF = boardPatch(['MATH'], 2.4, 0.9, 190, true); pMathF.position.set(0, 1.85, -6.36); roomC.add(pMathF);
const pTue = boardPatch(['TUESDAY'], 3.4, 0.9, 190); pTue.position.set(0, 2.95, -6.36); roomC.add(pTue);
const pDrill = boardPatch(['FIRE DRILL'], 3.6, 0.9, 190); pDrill.position.set(0, 1.85, -6.36); roomC.add(pDrill);
const BP = [pMath, pMathF, pTue, pDrill];
const bell = new THREE.Group(); bell.position.set(8.18, 2.28, -3.4); roomC.add(bell);   /* clapper bar that shakes during the alarm */
{ box(0.06, 0.4, 0.06, '#222', 0, 0, 0, bell, { sharp: true }); }
const alarmLamp = new THREE.PointLight(0xff2020, 0, 14, 1.5); scene.add(alarmLamp);
const alarmBulb = box(0.3, 0.14, 0.3, new THREE.MeshStandardMaterial({ color: 0x661111, emissive: 0xff2020, emissiveIntensity: 0 }), 8.4, 2.7, -3.4, roomC, { sharp: true });
const clsKey = new THREE.PointLight(0xfff2dc, 0, 24, 1.2); scene.add(clsKey);

// ===================== Ruby's room (local coords, room at x = HX) =====================
const roomH = new THREE.Group(); roomH.position.x = HX; scene.add(roomH);
const MZ = -4.52;   /* mirror glass plane */
{ const G = roomH, sh = { sharp: true }, WALL = '#ffd9e6';
  noCast(box(14, 0.12, 11.6, '#caa57a', 0, -0.02, 0, G, sh)); noCast(box(14, 0.2, 11.6, '#f6f1e8', 0, 4.5, 0, G, sh));
  noCast(box(14, 4.4, 0.3, WALL, 0, 2.2, -5.75, G, sh)); noCast(box(14, 4.4, 0.3, WALL, 0, 2.2, 5.85, G, sh)); noCast(box(0.3, 4.4, 11.6, '#e9d9ff', -6.65, 2.2, 0, G, sh));
  noCast(box(0.3, 4.4, 6.4, WALL, 6.65, 2.2, -2.6, G, sh)); noCast(box(0.3, 4.4, 3.3, WALL, 6.65, 2.2, 4.05, G, sh)); noCast(box(0.3, 1.7, 1.6, WALL, 6.65, 3.55, 1.6, G, sh));   /* doorway z 0.8 to 2.4 */
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.0), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); p.rotation.y = -PIH; p.position.set(8.2, 1.5, 1.6); G.add(p); }
  box(0.12, 2.7, 0.12, '#8a5a34', 6.45, 1.35, 0.8, G, sh); box(0.12, 2.7, 0.12, '#8a5a34', 6.45, 1.35, 2.4, G, sh); box(0.12, 0.12, 1.72, '#8a5a34', 6.45, 2.72, 1.6, G, sh);
  /* the mirror: a deep frame with a glassy lavender "mirror world" behind the glass */
  box(2.3, 3.5, 0.1, '#c9c4ff', 0, 1.8, -5.55, G, { sharp: true, emissive: '#8e8aff', emissiveIntensity: 0.55 });
  for (const s of [-1, 1]) { box(0.12, 3.5, 1.1, '#d4a373', s * 1.12, 1.8, -5.02, G, sh); box(0.24, 3.8, 0.24, '#c18f5a', s * 1.22, 1.9, -4.5, G, sh); }
  box(2.7, 0.36, 1.2, '#d4a373', 0, 3.6, -5.0, G, sh); box(2.7, 0.26, 0.24, '#c18f5a', 0, 3.7, -4.5, G, sh); box(2.4, 0.14, 0.2, '#c18f5a', 0, 0.1, -4.55, G, sh);
  box(2.2, 0.02, 1.1, '#cfd8ff', 0, 0.045, -5.0, G, { sharp: true, emissive: '#aab4ff', emissiveIntensity: 0.4 });
  /* bed, rug, bits */
  box(2.4, 0.35, 3.4, '#8a5a34', 4.4, 0.22, -3.7, G); box(2.3, 0.25, 3.3, '#ffffff', 4.4, 0.5, -3.7, G); box(2.32, 0.12, 2.0, '#ff8fab', 4.4, 0.62, -3.0, G); box(1.2, 0.15, 0.6, '#ffffff', 4.4, 0.72, -5.0, G); box(2.4, 1.2, 0.12, '#6b4426', 4.4, 0.9, -5.45, G);
  { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.02, 32), mat('#ffd1a3')); r.position.set(-0.3, 0.05, -1.0); r.receiveShadow = true; G.add(r); }
  for (const z of [-2.6, 1.0]) { box(0.12, 1.9, 2.2, '#f4f1e8', -6.48, 2.4, z, G, sh); box(0.06, 1.6, 1.9, '#bfe8ff', -6.42, 2.4, z, G, { sharp: true, emissive: '#bfe8ff', emissiveIntensity: 0.8 }); }
  box(1.1, 0.9, 0.7, '#8a5a34', -4.8, 0.5, -4.9, G); box(0.4, 0.4, 0.4, '#e76f51', -4.8, 1.15, -4.9, G);
  for (const [x, c1] of [[-4.2, '#ffd166'], [-2.9, '#06d6a0']]) { box(1.0, 1.3, 0.04, c1, x, 2.8, -5.58, G, sh); }
}
const glassTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = 'rgba(190,225,255,0.55)'; g.fillRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, w] of [[20, 18], [58, 8], [88, 26]]) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x + w, 256); g.lineTo(x + w + 110, 0); g.lineTo(x + 110, 0); g.closePath(); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.5), new THREE.MeshBasicMaterial({ map: glassTex, transparent: true, opacity: 0.13, depthWrite: false })); glassPane.position.set(0, 1.85, MZ); glassPane.renderOrder = 4; roomH.add(glassPane);
const mirrorKey = new THREE.PointLight(0xa8c8ff, 0, 10, 1.4); scene.add(mirrorKey);

// ===================== the school on main street (town coords) =====================
function clearLot(i) { const h = streetHouses[i]; h.visible = false; const x = h.position.x, z = h.position.z; const sx = Math.sign(x);
  for (const o of town.children) { if (Math.abs(o.position.y) < 0.01 && Math.abs(o.position.x - sx * 7.9) < 0.05 && (Math.abs(o.position.z - (z - 2.6)) < 0.05 || Math.abs(o.position.z - (z + 3.2)) < 0.05)) o.visible = false; } }
clearLot(4); clearLot(5);
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
const SZ = 52, SXF = -8.2;   /* school front face at x = SXF, centred on z = SZ */
{ const G = new THREE.Group(); scene.add(G); const sh = { sharp: true };
  box(8, 4.4, 11, '#d96c4f', SXF - 4, 2.24, SZ, G, sh); box(8.4, 0.3, 11.4, '#9c4a38', SXF - 4, 4.55, SZ, G, sh);
  box(0.25, 1.4, 6.3, '#2b4a8f', SXF + 0.05, 5.4, SZ, G, sh);
  box(0.1, 2.5, 1.7, '#5a3a22', SXF + 0.02, 1.3, SZ, G, sh); box(0.14, 0.14, 2.0, '#f4f1e8', SXF + 0.04, 2.6, SZ, G, sh);
  for (const z of [SZ - 3.7, SZ - 2.0, SZ + 2.0, SZ + 3.7]) { box(0.1, 1.3, 1.1, '#bfe0ff', SXF + 0.02, 2.7, z, G, { sharp: true, emissive: '#bfe0ff', emissiveIntensity: 0.3 }); box(0.14, 0.1, 1.3, '#f4f1e8', SXF + 0.04, 2.0, z, G, sh); }
  box(0.9, 0.18, 2.6, '#cfc7b8', SXF + 0.45, 0.13, SZ, G, sh);
  const s = sign(['SCHOOL'], 5.8, 1.1, { w: 1024, h: 194, bg: '#fdf6e3', fg: '#2b4a8f', size: 150 }); s.rotation.y = PIH; s.position.set(SXF + 0.19, 5.4, SZ); G.add(s);
  /* flag pole on the roof corner */
  box(0.08, 2.4, 0.08, '#cccccc', SXF - 0.6, 5.9, SZ + 5.0, G, sh); box(0.04, 0.5, 0.8, '#e63946', SXF - 0.6, 6.8, SZ + 4.6, G, sh); }

// ===================== helpers: poses, rooms, effects =====================
let FLASH = 0, REDV = 0;
function postDraw(t) { camera.updateMatrixWorld();
  if (REDV > 0) { const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.12, W / 2, H * 0.45, H * 0.72); g.addColorStop(0, `rgba(255,30,30,${0.04 * REDV})`); g.addColorStop(1, `rgba(220,0,0,${0.5 * REDV})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function mkPack(c1, c2) { const g = new THREE.Group(); box(0.62, 0.74, 0.3, c1, 0, 0.42, -0.34, g); box(0.5, 0.3, 0.12, c2, 0, 0.28, -0.53, g); for (const s of [-1, 1]) box(0.08, 0.7, 0.04, c2, s * 0.2, 0.5, -0.17, g, { sharp: true }); g.visible = false; return g; }
const PACKS = [['#4dabf7', '#1c7ed6'], ['#9b5de5', '#6a35b0'], ['#ffd23f', '#e0a800'], ['#06d6a0', '#079c77'], ['#ef476f', '#b02a4a'], ['#fb8500', '#c06500'], ['#8ac926', '#5a8a10']].map(a => mkPack(a[0], a[1]));
const WORN = [pack, packS, medalWorn, ...PACKS];
function wear(c, o) { c.hips.add(o); o.visible = true; }
function frameReset(t) { HANDHELD = Math.max(0, Math.min(1, t / 0.5, (END - t) / 0.5)); FLASH = 0; REDV = 0; DOF = 1;
  for (const p of BP) p.visible = false; for (const d of deskDoodles) d.visible = false;
  alarmLamp.intensity = 0; clsKey.intensity = 0; mirrorKey.intensity = 0; alarmBulb.material.emissiveIntensity = 0; bell.rotation.set(0, 0, 0);
  for (const o of WORN) if (o.parent) o.parent.remove(o);
  REFL.forEach((c, k) => { tintGreen(c, 0); c.gm.forEach((mm, i) => { mm.emissiveIntensity = 0.17 + 0.1 * Math.sin(t * 3 + i * 0.7 + k); }); });
}
function afterShot(t) { moon.visible = false; sunDisk.visible = false; }
function envC() { OFF = CX; setTOD('interior', V([CX, 0, 0])); BLOOM = 0; hemi.intensity = 1.9; sun.intensity = 1.3; clsKey.position.set(CX, 3.9, -1.0); clsKey.intensity = 10; }
function envH() { OFF = HX; setTOD('interior', V([HX, 0, 0])); BLOOM = 0; hemi.intensity = 1.8; sun.intensity = 1.2; hemi.color.set(0xfff0f4); mirrorKey.position.set(HX, 2.4, -4.8); mirrorKey.intensity = 12; }
function envT(f = [-4, 0, 50]) { OFF = 0; setTOD('day', V(f)); BLOOM = 0; }
function board(k) { OFF = CX; ({ m: [pMath], mm: [pMath, pMathF], t: [pTue], td: [pTue, pDrill] })[k].forEach(p => p.visible = true); }
function doodlesOn(frac = 1) { deskDoodles.forEach((d, i) => { d.visible = true; d.rotation.set(-PIH, 0, (i % 2) * Math.PI); d.material.map = doodleTex(1, 1); }); if (frac < 1) { deskDoodles[5].material.map = doodleTex(frac, 1); } }
/* sitting */
function sitAt(c, i, s = KID) { const [x, z] = seatXZ(i); place(c, x, 0.04, z, Math.PI, s); c.legL.rotation.x = c.legR.rotation.x = -PIH; c.hips.position.y = 0.62; return c; }
function deskArms(c) { c.armL.rotation.x = c.armR.rotation.x = -1.1; c.armL.rotation.z = 0.1; c.armR.rotation.z = -0.1; }
function idleSit(c, i, t, expr = 'deadpan') { sitAt(c, i); deskArms(c); c.setExpr(expr); c.headG.rotation.y = Math.sin(t * 0.9 + i * 1.7) * 0.14; c.headG.rotation.x = 0.08 + Math.sin(t * 1.3 + i) * 0.03; c.hips.rotation.x = 0.04 + Math.sin(t * 1.1 + i) * 0.015; }
function napPose(c, i, t) { sitAt(c, i); c.setExpr('sleep'); c.hips.rotation.x = 0.9 + Math.sin(t * 1.7) * 0.015; c.armL.rotation.x = c.armR.rotation.x = -2.4; c.armL.rotation.z = 0.25; c.armR.rotation.z = -0.25; c.headG.rotation.set(0.25, 1.25, 0.15); }
function doodlePose(c, i, t) { sitAt(c, i); deskArms(c); c.setExpr('smile'); c.hips.rotation.x = 0.35; c.armR.rotation.x = -1.35 + Math.sin(t * 19) * 0.05; c.armR.rotation.z = -0.1 + Math.sin(t * 9) * 0.14; c.headG.rotation.set(0.45, Math.sin(t * 0.8) * 0.1, Math.sin(t * 1.4) * 0.05); }
function handUp(c, k, t) { c.armR.rotation.set(0, 0, 0); c.armR.rotation.z = 2.95 * k; c.armR.rotation.x = 0; }
/* the glassy class on Monday. o.ruby: the real Ruby sits at seat 7 instead of her reflection */
function monClass(t, o = {}) {
  const skip = new Set(o.skip || []);
  const seats = [[RK[0], 0], [RK[1], 1], [RK[2], 2], [RK[3], 3], [RK[4], 8]];
  for (const [c, i] of seats) if (!skip.has(c)) idleSit(c, i, t, i % 2 ? 'deadpan' : 'smile');
  if (!skip.has(zed)) napPose(zed, 4, t);
  if (!skip.has(pip)) doodlePose(pip, 5, t);
  if (!skip.has(miaR)) idleSit(miaR, 6, t, 'smile');
  if (o.ruby) { if (!skip.has(ruby)) idleSit(ruby, 7, t, 'smile'); } else if (!skip.has(rubyR)) { idleSit(rubyR, 7, t, 'smug'); }
}
function teacherAt(x, z, ry, t, s = TS) { place(teacher, x, 0.04, z, ry, s); teacher.setExpr('smile'); teacher.headG.rotation.z = Math.sin(t * 1.5) * 0.04; return teacher; }
function run(c, ph, amt = 0.95) { walk(c, ph, amt); c.hips.rotation.x = 0.14; c.armL.rotation.x = -1.2 + Math.sin(ph) * 0.5; c.armR.rotation.x = -1.2 - Math.sin(ph) * 0.5; c.armL.rotation.z = -0.15; c.armR.rotation.z = 0.15; }
function pointArm(c, k, side = 'R', yaw = 0) { const a = side === 'R' ? c.armR : c.armL; a.rotation.x = -1.5 * k; }
function mirrorPose(src, dst) { dst.armL.rotation.set(src.armR.rotation.x, -src.armR.rotation.y, -src.armR.rotation.z); dst.armR.rotation.set(src.armL.rotation.x, -src.armL.rotation.y, -src.armL.rotation.z); dst.headG.rotation.set(src.headG.rotation.x, -src.headG.rotation.y, -src.headG.rotation.z); dst.setExpr(src.expr); }
/* alarm: bell shakes, red lamp pulses, red vignette */
function alarm(t, k = 1) { const p = 0.5 + 0.5 * Math.sin(t * 13); REDV = k * (0.35 + 0.65 * p); alarmLamp.position.set(CX + 7.6, 3.0, -3.0); alarmLamp.intensity = k * 40 * p; alarmBulb.material.emissiveIntensity = k * (0.3 + 1.6 * p); bell.rotation.z = Math.sin(t * 80) * 0.5 * k; }

// ===================== the home mirror (hook set, also the ending) =====================
function homeBase() { envH(); }
function rubyStand(t, x = -1.7, z = -3.3) { place(ruby, x, 0.04, z, 0, KID); return ruby; }
/* the hook: Ruby waves bye while her glassy reflection steps out of the mirror with a backpack. hk may be negative (the loop tail) */
function hookScene(hk) {
  envH(); place(ruby, -1.8, 0.04, -3.3, 0.25, KID); ruby.setExpr('happy'); ruby.armR.rotation.z = 2.5 + Math.sin(hk * 9) * 0.25; ruby.armR.rotation.x = 0; ruby.headG.rotation.z = Math.sin(hk * 2.2) * 0.06;
  const k = ease(LT(hk, -0.7, 0.0)), z = lerp(-5.05, -4.25, k) + Math.max(0, hk) * 0.55, turn = ease(LT(hk, 0.0, 0.7));
  const x = hk > 0.5 ? lerp(-0.25, 4.5, ease(LT(hk, 0.5, 2.0))) : -0.25 + Math.max(0, hk - 0.0) * 0.0;
  const zz = hk > 0.5 ? lerp(-4.25 + 0.5 * 0.55 + 0, -2.7, ease(LT(hk, 0.5, 1.5))) : z;
  place(rubyR, x, hk < 0.1 ? 0.06 - 0.02 * ease(LT(hk, -0.2, 0.1)) : 0.04, zz, lerp(0, PIH, turn), KID); rubyR.setExpr('smug');
  walk(rubyR, hk * 9.5, 0.5); rubyR.armR.rotation.z = -0.1; wear(rubyR, pack);
  return [x, zz];
}
const HOOKC = hk => [[1.0 + 0.18 * hk, 1.7, 3.2], [-0.4 + 0.1 * hk, 1.35, -4.3]];
function hookCamAt(hk, off = 0) { const c = HOOKC(hk); camW([c[0][0], c[0][1] + off, c[0][2]], [c[0][0], c[0][1] + off, c[0][2]], c[1], c[1], 0, 50); }

// ===================== the exterior (the town street) =====================
const SIDEY = 0.16;
function toDoor(c, d, startZ, y = SIDEY) { /* walk down the sidewalk to the school door; hidden once inside */
  const pts = [[-5.4, startZ], [-5.4, SZ], [SXF - 0.3, SZ]]; walkPath(c, pts, d, y); const gone = c.g.position.x < SXF - 0.15; if (gone) c.g.visible = false; if (c.g.position.x < SXF + 0.8 && c.g.position.x > SXF - 0.4) c.g.position.y = 0.22; }
function fromDoor(c, d, endZ, endX = -5.4) { const pts = [[SXF - 0.3, SZ], [-6.2, SZ], [endX, endZ]]; walkPath(c, pts, d, SIDEY); if (c.g.position.x < SXF + 0.8) c.g.position.y = 0.22; if (c.g.position.x < SXF - 0.2) c.g.visible = false; }

const SHOTS = [];
function S(s, e, f) { SHOTS.push({ s, e, f }); }
