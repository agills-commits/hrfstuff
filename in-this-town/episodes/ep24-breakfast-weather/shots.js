// ---------- Ep 24: Breakfast Weather (every shot is a pure function of t) ----------
KEY = new Set(['BREAKFAST.', 'FOG.', 'HEATWAVE.', 'RAIN.', 'STICKY.', 'WIND.', 'MATH', 'SNOW', 'DAY.', 'ICE', 'HATES', 'LETTER.', 'NAPKIN.', 'DOORSTEP.', 'DOG', 'KITCHEN.', 'VANILLA.', 'WINDOW.', 'FROWNED.', 'GRAY.', 'SMILED.', 'VANISHED.', 'SNOWBALL', 'TEST.', 'EVERY', 'AGO.', 'SNOWED', 'STILL', 'BEANS.', 'SYRUP', 'OATMEAL', 'SAUCE', 'PANCAKES']);
const END = 55.65;
HANDHELD = 1;
const KID = 0.8, SWK = 0.16, RDY = 0.1, SNY = 0.34, PI = Math.PI;
const specials = [];

// ---------- helpers ----------
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (lt, a, b) => clamp((lt - a) / (b - a));
const gy = x => Math.abs(x) > 3.5 && Math.abs(x) < 7.3 ? SWK : RDY;
const sinc = (t, a, b) => Math.sin(clamp((t - a) / (b - a)) * PI);
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function newSet() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); return g; }
function show(...a) { for (const g of a) g.visible = true; }
/* camera: positions p0 to p1, a face/subject point f0 to f1 that should sit pct down the frame */
function cf(p0, p1, f0, f1, u, fov = 42, pct = 0.4) {
  const e = ease(u), px = lerp(p0[0], p1[0], e), py = lerp(p0[1], p1[1], e), pz = lerp(p0[2], p1[2], e);
  const fx_ = lerp(f0[0], f1[0], e), fy = lerp(f0[1], f1[1], e), fz = lerp(f0[2], f1[2], e);
  const d = Math.hypot(fx_ - px, fz - pz, fy - py), Hh = 2 * d * Math.tan(fov * PI / 360);
  cam([px, py, pz], [px, py, pz], [fx_, fy - (0.5 - pct) * Hh, fz], [fx_, fy - (0.5 - pct) * Hh, fz], 0, fov);
}
/* plain camera on explicit positions */
const C = (p0, p1, l0, l1, u, fov) => cam(p0, p1, l0, l1, u, fov);

// ---------- town prep ----------
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
const K = [60, 0, 60];
const kx = x => K[0] + x, kz = z => K[2] + z;
for (const o of town.children) { if (Math.abs(o.position.y) < 0.01 && Math.hypot(o.position.x - K[0], o.position.z - K[2]) < 36) o.visible = false; }
makeInterior(K[0], K[2] + 6, 46, 50);

// ---------- cast ----------
const mia = makeChar({ name: 'Mia', shirt: '#ff6fa5', sleeve: '#ff6fa5', pants: '#3d5a80', hair: '#4a2c1a', hairStyle: 'bun', expr: 'smile', skin: '#e0ac69', shoes: '#ffffff' });
const mayor = makeChar({ name: 'Mayor', shirt: '#7b2d26', sleeve: '#7b2d26', pants: '#2c2f4a', hat: 'tophat', sash: '#f1c40f', hair: '#3b2b20', expr: 'smile', skin: '#c68642', shoes: '#1d1d1d' });
const ben = makeChar({ name: 'Ben', shirt: '#3a86ff', sleeve: '#3a86ff', pants: '#4a4e69', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'happy', skin: '#f3c79f' });
const zoe = makeChar({ name: 'Zoe', shirt: '#06d6a0', sleeve: '#06d6a0', pants: '#3d5a80', hair: '#a52a2a', hairStyle: 'bun', expr: 'happy', skin: '#8d5524' });
const NAMED = [mia, mayor, ben, zoe];
function kidScale(c) { return c === mia ? KID : 0.85; }

// ---------- sky and weather environment ----------
let SKYGRAY = 0;
function env(focus, o = {}) {
  setTOD(o.tod || 'day', V(focus)); scene.fog.near = 80; scene.fog.far = 420; scene.fog.color.set('#cfeaff');
  const g = o.gray || 0; SKYGRAY = g;
  if (g > 0) { skyMat.uniforms.top.value.lerp(new THREE.Color('#8d939e'), g); skyMat.uniforms.bot.value.lerp(new THREE.Color('#c9ccd4'), g); scene.fog.color.lerp(new THREE.Color('#b9bdc6'), g); hemi.intensity *= lerp(1, 0.72, g); sun.intensity *= lerp(1, 0.35, g); }
  if (o.snow) { skyMat.uniforms.top.value.lerp(new THREE.Color('#aab3c4'), 0.7); skyMat.uniforms.bot.value.lerp(new THREE.Color('#e8edf7'), 0.8); scene.fog.color.set('#e3e9f4'); hemi.intensity *= 0.95; }
  if (o.fog) { scene.fog.near = o.fog[0]; scene.fog.far = o.fog[1]; if (o.fogColor) scene.fog.color.set(o.fogColor); }
  if (o.heat) { hemi.color.set('#ffd9a0'); hemi.intensity *= 1.15; sun.color.set('#ffcf7a'); sun.intensity *= 1.25; skyMat.uniforms.top.value.set('#ff9a3c'); skyMat.uniforms.bot.value.set('#ffe9a8'); scene.fog.color.set('#ffe2b0'); }
}
const snowGround = newSet(); { const m = box(46, 0.5, 130, '#f3f7ff', 0, 0.09, 82, snowGround, { sharp: true }); m.material.roughness = 1; m.castShadow = false;
  for (let i = 0; i < 26; i++) { const r = rng(i + 3); const s = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat('#f6f9ff', { roughness: 1 })); s.scale.set(0.6 + r() * 1.2, 0.18 + r() * 0.2, 0.8 + r() * 1.8); s.position.set((r() - 0.5) * 14, 0.34, 28 + r() * 100); snowGround.add(s); } }
const lawn = newSet(); { const m = box(70, 0.04, 70, '#6fae5a', K[0], 0.005, K[2] + 8, lawn, { sharp: true }); m.castShadow = false; m.material.map = noiseTex('#6fae5a', ['#79b866', '#62a24f', '#82c06c'], 128, 14, 4); m.material.needsUpdate = true; }

// ---------- the mayor's house (kitchen inside, front wall z +4, window left, door right) ----------
const house = newSet();
const WALL = '#f2d7a0';
{ const w = (sx, sy, sz, x, y, z, col = WALL) => box(sx, sy, sz, col, kx(x), y, kz(z), house);
  w(8.6, 3.4, 0.3, 0, 1.7, -4); w(0.3, 3.4, 8.6, -4, 1.7, 0); w(0.3, 3.4, 8.6, 4, 1.7, 0);
  w(1.3, 3.4, 0.3, -3.65, 1.7, 4); w(2.3, 3.4, 0.3, 0.55, 1.7, 4); w(1.0, 3.4, 0.3, 3.8, 1.7, 4); /* strips: x -4.3..-3.0 | -0.6..1.7 | 3.3..4.3 */
  w(2.4, 1.0, 0.3, -1.8, 0.5, 4); w(2.4, 0.8, 0.3, -1.8, 3.0, 4);                         /* under and over the window x -3.0 to -0.6 */
  w(1.6, 1.2, 0.3, 2.5, 2.8, 4);                                                           /* over the door x 1.7 to 3.3 */
  for (const [sx, sy, sz, x, y, z] of [[2.6, 0.12, 0.2, -1.8, 1.0, 4.14], [2.6, 0.12, 0.2, -1.8, 2.6, 4.14], [0.12, 1.6, 0.2, -3.0, 1.8, 4.14], [0.12, 1.6, 0.2, -0.6, 1.8, 4.14], [0.1, 1.6, 0.14, -1.8, 1.8, 4.1]]) w(sx, sy, sz, x, y, z, '#7a4a2a');
  w(8.9, 0.2, 8.9, 0, 3.5, 0, '#e8e2d2');
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 2.4, 4), mat('#a5432f')); roof.rotation.y = PI / 4; roof.position.set(kx(0), 4.7, kz(0)); roof.castShadow = true; house.add(roof);
  const ch = box(0.8, 2.2, 0.8, '#9a5a3a', kx(-2.4), 5.0, kz(-1.8), house);
  w(1.8, 0.2, 1.2, 2.5, 0.1, 4.75, '#b8b2a4'); /* doorstep */
  box(1.1, 0.04, 0.7, '#c0392b', kx(2.5), 0.22, kz(4.75), house);  /* mat */
  box(0.9, 1.1, 0.7, '#a5432f', kx(-1.8), 0.5, kz(5.0), house).visible = false; }
const doorPanel = new THREE.Group(); doorPanel.position.set(kx(1.75), 0, kz(4.12)); house.add(doorPanel);
{ box(1.5, 2.2, 0.1, '#b5651d', 0.75, 1.1, 0, doorPanel); box(0.1, 0.1, 0.16, '#f1c40f', 1.25, 1.1, 0.08, doorPanel); }
function doorAt(open) { doorPanel.rotation.y = -open * 1.45; }
/* kitchen interior */
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#f1ead8' : '#c9a86a'; g.fillRect(i * 32, j * 32, 32, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); })());
  fl.rotation.x = -PI / 2; fl.position.set(kx(0), 0.03, kz(0)); fl.receiveShadow = true; house.add(fl);
  box(6.6, 0.95, 0.7, '#8a5a3a', kx(0.7), 0.475, kz(-3.55), house); box(6.7, 0.06, 0.8, '#d9d4c9', kx(0.7), 0.97, kz(-3.55), house);
  box(1.0, 0.98, 0.72, '#2e3138', kx(-2.0), 0.49, kz(-3.55), house); for (const dx of [-0.25, 0.25]) { box(0.3, 0.02, 0.3, '#111', kx(-2.0 + dx), 0.99, kz(-3.7), house); box(0.3, 0.02, 0.3, '#111', kx(-2.0 + dx), 0.99, kz(-3.4), house); }
  box(1.1, 2.1, 0.9, '#f4f4f6', kx(-3.35), 1.05, kz(-3.4), house); box(0.04, 0.5, 0.06, '#9a9aa2', kx(-2.78), 1.5, kz(-3.0), house);
  box(2.8, 0.8, 0.45, '#8a5a3a', kx(1.8), 2.5, kz(-3.75), house); box(2.8, 0.8, 0.45, '#8a5a3a', kx(-0.6), 2.5, kz(-3.75), house);
  box(2.8, 0.02, 3.2, '#c0554a', kx(1.0), 0.06, kz(0.6), house).material = mat('#d56a5c'); }
const wallClock = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshStandardMaterial({ color: '#fffaf0' })); wallClock.position.set(kx(3.85), 2.5, kz(-0.6)); wallClock.rotation.y = -PI / 2; house.add(wallClock);

// ---------- breakfast table (one shared table, moved per shot) ----------
const tbl = newSet();
box(1.9, 0.08, 1.1, '#b27a4a', 0, 1.0, 1.3, tbl); for (const [x, z] of [[-0.85, 0.85], [0.85, 0.85], [-0.85, 1.75], [0.85, 1.75]]) box(0.1, 0.98, 0.1, '#7a4f2e', x, 0.49, z, tbl);
box(0.7, 0.08, 0.7, '#8a5a3a', 0, 0.46, -0.02, tbl); box(0.7, 0.8, 0.08, '#8a5a3a', 0, 0.9, -0.34, tbl); for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.28], [0.3, 0.28]]) box(0.07, 0.44, 0.07, '#6a4326', x, 0.22, z, tbl);
const foods = [];
function bowlG(kind) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.19, 0.17, 18), mat('#fafafa', { roughness: 0.4 })); b.position.y = 0.085; g.add(b);
  if (kind === 'oat') { const m = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 8), mat('#dcc48a')); m.scale.y = 0.4; m.position.y = 0.17; g.add(m); for (let i = 0; i < 6; i++) { const r = rng(i + 20); const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat('#c9ad6a')); l.position.set((r() - 0.5) * 0.3, 0.22, (r() - 0.5) * 0.3); g.add(l); } }
  if (kind === 'beans') { const m = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 8), mat('#8a4a1a')); m.scale.y = 0.4; m.position.y = 0.17; g.add(m); for (let i = 0; i < 14; i++) { const r = rng(i + 50); const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#a8571c')); l.scale.set(1.3, 0.8, 1); l.position.set((r() - 0.5) * 0.4, 0.22, (r() - 0.5) * 0.4); g.add(l); } }
  if (kind === 'ice') for (const [x, y, z, c] of [[-0.09, 0.27, 0, '#fff8e6'], [0.1, 0.25, 0.04, '#fffdf2'], [0, 0.4, -0.02, '#fff8e6']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), mat(c)); m.position.set(x, y, z); g.add(m); }
  return g; }
const bowls = { oat: bowlG('oat'), beans: bowlG('beans'), ice: bowlG('ice') };
for (const k in bowls) { bowls[k].position.set(0, 1.04, 0.95); tbl.add(bowls[k]); foods.push(bowls[k]); }
const pancakes = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.05, 20), mat('#fafafa')); pl.position.y = 0.025; pancakes.add(pl); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 20), mat('#d9a05b')); p.position.y = 0.09 + i * 0.075; pancakes.add(p); } const sy = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.04, 20), mat('#7a3a0c')); sy.position.y = 0.4; pancakes.add(sy); box(0.12, 0.06, 0.12, '#fff2a0', 0, 0.46, 0, pancakes); }
pancakes.position.set(0, 1.04, 0.98); tbl.add(pancakes); foods.push(pancakes);
const sauce = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.42, 14), mat('#d62828')); b.position.y = 0.21; sauce.add(b); const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.12, 12), mat('#d62828')); nk.position.y = 0.48; sauce.add(nk); box(0.07, 0.07, 0.07, '#ffffff', 0, 0.56, 0, sauce); const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.14, 14), mat('#ffd23f')); lb.position.y = 0.22; sauce.add(lb); }
sauce.position.set(-0.65, 1.04, 1.0); tbl.add(sauce); foods.push(sauce);
function tableAt(x, y, z, ry, ...vis) { show(tbl); tbl.position.set(x, y, z); tbl.rotation.y = ry; for (const f of foods) f.visible = false; for (const f of vis) f.visible = true; }
function sitAt(c, x, y, z, ry, s = 1) { place(c, x, y + 0.25 * s, z, ry, s); sit(c); }
const spoon = new THREE.Group(); { box(0.03, 0.26, 0.03, '#d0d0d8', 0, -0.12, 0, spoon); box(0.09, 0.03, 0.08, '#d0d0d8', 0, -0.27, 0.0, spoon); const sc = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat('#ffffff')); sc.position.set(0, -0.3, 0.03); sc.name = 'load'; spoon.add(sc); }
specials.push(spoon);
function spoonUp(c, ph, load, col = '#dcc48a') { c.hold(spoon, 'R'); spoon.visible = true; spoon.getObjectByName('load').material = mat(col); spoon.getObjectByName('load').visible = load; spoon.position.set(0, -0.02, 0.0); spoon.rotation.set(0, 0, 0);
  const k = 0.5 + 0.5 * Math.sin(ph); c.armR.rotation.x = lerp(-1.15, -1.95, k); c.armR.rotation.z = -0.12; c.armL.rotation.x = -0.5; }

// ---------- props: ice cream carton, letter, cone, snowman, sled, signs ----------
function cartonG() { const g = new THREE.Group(); box(0.55, 0.5, 0.42, '#fde7f0', 0, 0.25, 0, g); box(0.57, 0.08, 0.44, '#e8a3c0', 0, 0.52, 0, g); const s = sign(['VANILLA'], 0.5, 0.26, { w: 512, h: 256, bg: '#fff8e0', fg: '#7a3b8a', size: 110, border: '#7a3b8a' }); s.position.set(0, 0.26, 0.212); g.add(s); return g; }
const carton = cartonG(); specials.push(carton); scene.add(carton); carton.visible = false;
const cartonH = cartonG(); specials.push(cartonH); cartonH.visible = false; /* held by hand: origin at the handle spot */
const cartonT = cartonG(); cartonT.scale.setScalar(1.35); specials.push(cartonT); scene.add(cartonT); cartonT.visible = false; /* big one for stacks */
const bowlHeld = bowlG('oat'); specials.push(bowlHeld); bowlHeld.scale.setScalar(0.9);
function paperG(w, h) { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 128, 160); g.strokeStyle = '#6a7a9a'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(14, 24 + i * 20); g.quadraticCurveTo(40, 14 + i * 20, 64, 24 + i * 20); g.quadraticCurveTo(90, 34 + i * 20, 112, 22 + i * 20); g.stroke(); } g.fillStyle = '#e63946'; g.beginPath(); g.arc(100, 138, 10, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 })); return m; }
const letter = paperG(0.36, 0.45); specials.push(letter);
const bib = paperG(0.34, 0.42); bib.position.set(0, 0.45, 0.225); mayor.hips.add(bib); bib.visible = false;
function coneG() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 14), mat('#d9a05b')); c.rotation.x = PI; c.position.y = -0.19; g.add(c); const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mat('#ffb3c8')); s.position.y = 0.04; g.add(s); const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), mat('#fff5e0')); s2.position.y = 0.2; g.add(s2); return g; }
const coneH = coneG(); specials.push(coneH);
const coneS = coneG(); specials.push(coneS); scene.add(coneS); coneS.visible = false;
const coneStand = new THREE.Group(); { box(0.22, 0.12, 0.22, '#ffffff', 0, 0.06, 0, coneStand); } specials.push(coneStand); scene.add(coneStand); coneStand.visible = false;
function snowmanG(scarf) { const g = new THREE.Group(); const w = mat('#fbfdff', { roughness: 1 });
  for (const [r, y] of [[0.62, 0.55], [0.46, 1.36], [0.33, 1.98]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), w); s.position.y = y; s.castShadow = true; g.add(s); }
  for (const x of [-0.11, 0.11]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat('#111')); e.position.set(x, 2.05, 0.3); g.add(e); }
  const nz = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 8), mat('#ff7a1a')); nz.rotation.x = PI / 2; nz.position.set(0, 1.98, 0.42); g.add(nz);
  for (const y of [1.25, 1.45, 0.45, 0.7]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#222')); b.position.set(0, y, y > 1 ? 0.45 : 0.6); g.add(b); }
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 14), mat('#1b1b22')); hat.position.y = 2.42; g.add(hat); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 14), mat('#1b1b22')); br.position.y = 2.27; g.add(br);
  const sc = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 8, 16), mat(scarf)); sc.rotation.x = PI / 2; sc.position.y = 1.7; g.add(sc); box(0.12, 0.4, 0.06, scarf, 0.2, 1.55, 0.32, g);
  for (const s of [-1, 1]) { const a = box(0.7, 0.05, 0.05, '#6a4326', s * 0.62, 1.4, 0, g); a.rotation.z = s * 0.35; }
  scene.add(g); g.visible = false; specials.push(g); return g; }
const snowmen = [snowmanG('#e63946'), snowmanG('#3a86ff'), snowmanG('#ffd166'), snowmanG('#06d6a0')];
function snowmanAt(i, x, z, s = 1, ry = 0) { const g = snowmen[i]; g.visible = true; g.position.set(x, SNY - 0.04, z); g.scale.setScalar(s); g.rotation.y = ry; }
const sled = new THREE.Group(); { box(0.62, 0.07, 1.25, '#d94a4a', 0, 0.16, 0, sled); for (const s of [-1, 1]) { box(0.05, 0.1, 1.45, '#8a8f99', s * 0.28, 0.06, 0.05, sled); box(0.05, 0.12, 0.1, '#8a8f99', s * 0.28, 0.14, 0.7, sled); } scene.add(sled); sled.visible = false; specials.push(sled); }
const balls = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat('#ffffff', { roughness: 1 })); b.castShadow = false; scene.add(b); b.visible = false; specials.push(b); balls.push(b); }
const drifts = newSet(); for (let i = 0; i < 14; i++) { const r = rng(i + 90); const s = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat('#f6f9ff', { roughness: 1 })); s.scale.set(1.4 + r() * 1.4, 0.8 + r() * 0.9, 1.6 + r() * 1.6); s.position.set((i % 2 ? 1 : -1) * (6.2 + r() * 2.4), 0.3, 40 + (i >> 1) * 5.5 + r() * 2); drifts.add(s); }
const mounds = []; for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat('#f6f9ff', { roughness: 1 })); s.scale.set(1.7, 1.15, 2.7); scene.add(s); s.visible = false; specials.push(s); mounds.push(s); }
function postSign(lines, w, h, opts, hy, snowcap = false) { const g = new THREE.Group(); const s = sign(lines, w, h, opts); s.position.set(0, hy, 0.09); g.add(s); const back = box(w + 0.16, h + 0.16, 0.1, '#5b3a1e', 0, hy, 0, g); for (const x of [-(w / 2 - 0.15), w / 2 - 0.15]) box(0.14, hy, 0.14, '#5b3a1e', x, hy / 2, 0, g);
  if (snowcap) box(w + 0.3, 0.14, 0.34, '#fbfdff', 0, hy + h / 2 + 0.1, 0, g); scene.add(g); g.visible = false; specials.push(g); return g; }
const mathBoard = postSign(['MATH TEST'], 2.4, 0.95, { w: 1024, h: 384, bg: '#1f4d3a', fg: '#ffffff', border: '#d9c38a', size: 200 }, 2.35);
const mathBoardSnow = postSign(['MATH TEST'], 2.4, 0.95, { w: 1024, h: 384, bg: '#1f4d3a', fg: '#ffffff', border: '#d9c38a', size: 200 }, 2.35, true);
const schoolSign = postSign(['SCHOOL', 'CLOSED'], 2.6, 1.5, { w: 768, h: 448, bg: '#fff6e0', fg: '#c0392b', border: '#c0392b', size: 150 }, 2.7, true);
const mathPaper = (() => { const g = new THREE.Group(); const s = sign(['MATH', 'TEST'], 0.42, 0.52, { w: 256, h: 320, bg: '#fffdf4', fg: '#2a3a8a', border: '#2a3a8a', size: 70 }); s.material.side = THREE.DoubleSide; g.add(s); g.visible = false; specials.push(g); return g; })();
/* a thermometer-sun for the heatwave */
const bigSun = new THREE.Group(); { const d = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd23f, fog: false })); bigSun.add(d); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 10, 64, 64, 64); r.addColorStop(0, 'rgba(255,230,120,0.9)'); r.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0.8 })); gl.scale.set(3.2, 3.2, 1); bigSun.add(gl); scene.add(bigSun); bigSun.visible = false; specials.push(bigSun); }
/* a gray storm cloud bank */
const storm = newSet(); for (let i = 0; i < 10; i++) { const r = rng(i + 400); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 + r() * 1.6, 2), mat('#8c929c', { roughness: 1 })); c.scale.set(1.6, 0.8, 1.2); c.position.set(kx((r() - 0.5) * 22), 11 + r() * 3, kz(4 + (r() - 0.5) * 18)); c.userData.i = i; storm.add(c); }
const dog = (() => { const col = '#b5651d', ear = '#7a4410'; const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  box(0.5, 0.42, 0.95, col, 0, 0.62, 0, body); const head = new THREE.Group(); head.position.set(0, 0.92, 0.5); body.add(head); box(0.4, 0.36, 0.4, col, 0, 0, 0, head); box(0.22, 0.17, 0.24, '#f3e6d0', 0, -0.07, 0.26, head); box(0.07, 0.06, 0.05, '#222', 0, 0, 0.39, head);
  for (const s of [-1, 1]) { box(0.1, 0.22, 0.16, ear, s * 0.24, 0.08, -0.04, head); box(0.05, 0.05, 0.03, '#111', s * 0.1, 0.07, 0.205, head); }
  const tail = new THREE.Group(); tail.position.set(0, 0.8, -0.48); body.add(tail); box(0.1, 0.1, 0.4, col, 0, 0.1, -0.18, tail);
  const legs = [[-0.17, 0.4], [0.17, 0.4], [-0.17, -0.38], [0.17, -0.38]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.45, z); g.add(l); box(0.13, 0.45, 0.14, col, 0, -0.22, 0, l); box(0.15, 0.05, 0.2, '#f3e6d0', 0, -0.44, 0.03, l); return l; });
  scene.add(g); g.visible = false; specials.push(g); return { g, body, head, tail, legs }; })();
function dogAt(x, y, z, ry, s = 1.1) { dog.g.visible = true; dog.g.position.set(x, y, z); dog.g.rotation.y = ry; dog.g.scale.setScalar(s); }
function dogReset() { dog.body.position.y = 0; dog.head.rotation.set(0, 0, 0); dog.body.rotation.set(0, 0, 0); dog.tail.rotation.set(0, 0, 0); for (const l of dog.legs) l.rotation.set(0, 0, 0); }
/* cars: clean and syrup-coated */
function carG(name, coat) { const c = inst(name, 1.6); if (coat) c.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.lerp(new THREE.Color('#7a3a0c'), 0.62); m.material.roughness = 0.25; m.material.metalness = 0.1; } }); scene.add(c); c.visible = false; specials.push(c); return c; }
const carsC = [carG('sedan', false), carG('van', false), carG('taxi', false)];
const carsS = [carG('sedan', true), carG('van', true), carG('taxi', true)];
const strands = []; for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), mat('#8a420c', { roughness: 0.2 })); scene.add(s); s.visible = false; specials.push(s); strands.push(s); }
const puddle = newSet(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.03, 24), mat('#8a420c', { roughness: 0.15 })); p.scale.set(7.0, 1, 40); p.position.set(0, 0.125, 50); puddle.add(p); }
const wallPap = null;

// ---------- hair/hat snow caps and scarf ----------
const caps = []; function snowCap(c, y, r, col = '#fbfdff') { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(col, { roughness: 1 })); m.scale.y = 0.4; m.position.y = y; c.headG.add(m); m.visible = false; caps.push(m); return m; }
const miaCap = snowCap(mia, 0.34, 0.3), mayorCap = snowCap(mayor, 0.82, 0.25);
const miaScarf = new THREE.Group(); { box(0.5, 0.13, 0.46, '#e63946', 0, 0.86, 0.0, miaScarf); box(0.14, 0.5, 0.06, '#e63946', 0.16, 0.6, 0.26, miaScarf); } mia.hips.add(miaScarf); miaScarf.visible = false;
const mayorScarf = new THREE.Group(); { box(0.5, 0.13, 0.46, '#3a86ff', 0, 0.86, 0.0, mayorScarf); box(0.14, 0.5, 0.06, '#3a86ff', -0.16, 0.6, 0.26, mayorScarf); } mayor.hips.add(mayorScarf); mayorScarf.visible = false;
const snowHat = (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), mat('#fbfdff', { roughness: 1 })); m.scale.set(1, 0.6, 1); m.position.y = 0.3; mia.headG.add(m); m.visible = false; return m; })();

// ---------- frame reset and per-frame lights ----------
function frameReset(t) {
  FLASH = 0; HANDHELD = clamp(t / 0.4) * clamp((END - t) / 0.4);
  dogReset(); for (const c of caps) c.visible = false; miaScarf.visible = false; mayorScarf.visible = false; snowHat.visible = false; bib.visible = false; doorAt(0);
  for (const o of [carton, cartonH, cartonT, bowlHeld, letter, coneH, coneS, coneStand, mathPaper, bigSun, spoon]) o.visible = false;
  for (const g of snowmen) g.visible = false; sled.visible = false; for (const b of balls) b.visible = false; for (const m of mounds) m.visible = false; for (const c of [...carsC, ...carsS]) c.visible = false; for (const s of strands) s.visible = false;
}
function afterShot(t) { moon.visible = false; sunDisk.visible = false;
  for (const k of chars) if (k.g.visible && k.g.position.distanceTo(camera.position) < 1.3) k.g.visible = false;
  if (bigSun.visible) { const d = new THREE.Vector3(); camera.getWorldDirection(d); d.y = 0; d.normalize(); bigSun.position.copy(camera.position).addScaledVector(d, 60).add(new THREE.Vector3(8, 38, 0)); bigSun.scale.setScalar(5.2); } }

// ---------- reusable scenes ----------
const MZ = 50, MX = 0.5; /* mayor's table on Main Street */
function streetTable(vis, ry = 0) { tableAt(MX, 0, MZ, ry, ...vis); }
const STREET_MAYOR = (t, o = {}) => { const y = o.y || 0; sitAt(mayor, MX, y, MZ, 0); mayor.setExpr(o.expr || 'eat'); };
function cars(list, coat, x0 = 3.0) { const L = coat ? carsS : carsC; list.forEach(([i, x, z, ry, s]) => { const c = L[i]; c.visible = true; c.position.set(x, RDY - 0.03, z); c.rotation.y = ry; c.scale.setScalar(1.6 * (s || 1)); }); }

// ===================== the hook (and loop tail): snowed-in breakfast, beans, wind =====================
const HOOKP = hk => [1.1, 1.8, 55.4 - 0.4 * clamp(hk / 1.5)], HOOKL = [0.1, 1.5, 50];
function hookScene(hk, tt) {
  env([0, 0, 50], { snow: true }); show(snowGround); tableAt(MX, SNY, MZ, 0, bowls.beans); sitAt(mayor, MX, SNY, MZ, 0); mayor.setExpr('eat'); spoonUp(mayor, hk * 6 + 0.5, true, '#a8571c'); mayorCap.visible = true; mayor.hips.rotation.z = 0.04; mayorScarf.visible = true;
  place(mia, -0.85, SNY, 50.8, 0.35, KID); mia.setExpr('nervous'); crossArms(mia); mia.hips.rotation.z = Math.sin(hk * 40) * 0.025; miaScarf.visible = true; miaCap.visible = true; miaScarf.children[1].rotation.z = Math.sin(hk * 9) * 0.5 + 0.7; mayorScarf.children[1].rotation.z = Math.sin(hk * 9 + 1) * 0.5 - 0.7;
  snowmanAt(0, -3.2, 46.5, 1.1, 0.4); snowmanAt(1, 4.2, 44.0, 1.0, -0.5); show(drifts);
}

// ===================== SHOTS =====================
const PUNCH = [4.08, 37.98, 54.26];
const SHOTS = [
  // 1. HOOK 0 to 1.5
  { s: 0, e: 1.5, f(lt, u, t) { hookScene(t); const p = HOOKP(t); cf(p, p, [0.35, 1.8, 50], [0.35, 1.8, 50], 0, 44, 0.4); fx.weather('snow', { density: 1.4, wind: [7, 0.5], from: 0.3 }); } },
  // 2. "In this town, the weather is whatever the mayor eats for breakfast." mayor eating a pancake breakfast, bright day
  { s: 1.5, e: 3.49, f(lt, u, t) { env([0, 0, 50]); streetTable([pancakes], 0); sitAt(mayor, MX, 0, MZ, 0); mayor.setExpr('eat'); spoonUp(mayor, t * 6, true, '#d9a05b'); cf([1.6, 2.5, 55.2], [0.9, 2.3, 54.4], [0.5, 1.75, 50], [0.5, 1.75, 50], u, 44, 0.36);
      place(mia, -1.0, 0, 51.0, 0.4, KID); mia.setExpr('smile'); mia.headG.rotation.y = 0.3; } },
  // 3. "Oatmeal means fog." fog rolls in at 4.08
  { s: 3.49, e: 4.78, f(lt, u, t) { const k = sm(3.6, 4.3, t); env([0, 0, 50], { fog: [lerp(60, 3, k), lerp(300, 22, k)], fogColor: '#e3e3e8' }); streetTable([bowls.oat], 0); sitAt(mayor, MX, 0, MZ, 0); mayor.setExpr('eat'); spoonUp(mayor, t * 6, true);
      cf([1.4, 2.6, 54.2], [0.9, 2.5, 53.4], [0.5, 1.65, 50.5], [0.5, 1.65, 50.5], u, 44, 0.38);
      for (const [x, z] of [[-2.5, 46], [3.5, 46], [0.5, 44], [-1.2, 52.5], [2.5, 52.5]]) fx.weather('smoke', { center: [x, 0.2, z], color: '#eceef3', size: 1.5 * k + 0.2, height: 2.5, density: 1.1 * k + 0.1, wind: [0.4, 0.1], from: 3.55, seed: Math.round(x * 10) }); } },
  // 4. "Hot sauce means a heatwave." (sauce 4.98, heatwave 5.66)
  { s: 4.78, e: 6.41, f(lt, u, t) { env([0, 0, 50], { heat: true }); streetTable([sauce, bowls.oat], 0); sitAt(mayor, MX, 0, MZ, 0); mayor.setExpr(t < 5.55 ? 'eat' : 'shock'); spoonUp(mayor, t * 6, true, '#d62828'); show(bigSun);
      cf([-0.4, 2.7, 54.4], [-0.1, 2.6, 54.0], [0.3, 1.6, 50.3], [0.3, 1.6, 50.3], u, 46, 0.4);
      place(mia, -1.8, 0, 52.2, 0.7, KID); mia.setExpr('nervous'); mia.armR.rotation.z = 0.5 + Math.sin(t * 14) * 0.5; mia.armR.rotation.x = -0.9; mia.headG.rotation.x = 0.2; /* fanning herself */
      fx.weather('embers', { density: 0.5, color: '#ff8a1a' }); fx.sound(5.66, 'SIZZLE!', V([2.4, 1.7, 51]), { size: 0.9, source: 'center' }); fx.sparkles(5.66, V([2.0, 2.4, 50.5]), { size: 0.7, color: '#ffb347' }); } },
  // 5. "Pancakes mean syrup rain." (syrup 7.04, rain 7.36)
  { s: 6.41, e: 8.06, f(lt, u, t) { env([0, 0, 50], { gray: 0.3 }); show(puddle); streetTable([pancakes], 0); sitAt(mayor, MX, 0, MZ, 0); mayor.setExpr('happy'); spoonUp(mayor, t * 6, true, '#7a3a0c'); mayorCap.visible = false;
      cf([1.0, 2.5, 55.0], [0.7, 2.3, 54.0], [0.5, 1.8, 50.3], [0.5, 1.8, 50.3], u, 46, 0.42);
      fx.weather('snow', { density: 0.5 * sm(6.9, 7.4, t) + 0.02, color: '#9a4a10', wind: [0, 0] }); } },
  // 6. "Every car gets sticky." cars coated in syrup, one stuck
  { s: 8.06, e: 9.53, f(lt, u, t) { env([0, 0, 52], { gray: 0.3 }); show(puddle); const tr = Math.sin(clamp((t - 8.7) / 0.6) * PI) * 0.0; cars([[0, -1.6, 51.0, 0.0, 1.0], [1, 2.2, 56.0, 0.15], [2, 2.0, 46.5, -0.1]], true);
      const cx = -1.6, step = Math.min(1, Math.max(0, (t - 8.55) / 0.35)) * (1 - sm(8.95, 9.2, t)) * 0.9; carsS[0].position.z = 51.0 + step; carsS[0].rotation.z = Math.sin(t * 40) * 0.01 * step;
      strands.forEach((s, i) => { s.visible = true; const x = cx - 0.6 + i * 0.3, z0 = 51.0 - 0.2 + (i % 2) * 0.3; s.position.set(x, 0.3, z0 + step * 0.5); s.scale.set(1 + step * 0.4, 0.5 + step * 0.9, 1); s.rotation.x = step * 0.9 * (1 - 0) * 0.0; });
      C([5.8, 1.9, 58.0], [5.0, 1.8, 57.0], [0.5, 1.0, 49.5], [-0.3, 1.0, 50.3], u, 46); fx.weather('snow', { density: 0.4, color: '#9a4a10', wind: [0, 0] }); fx.sound(8.74, 'SQUELCH!', V([-1.0, 1.6, 51.5]), { size: 0.9 }); } },
  // 7. "And beans mean wind." (beans 9.66, wind 10.12)
  { s: 9.53, e: 10.83, f(lt, u, t) { env([0, 0, 50]); const w = sm(9.95, 10.3, t); streetTable([bowls.beans], 0); sitAt(mayor, MX, 0, MZ, 0); mayor.setExpr(t < 10.1 ? 'eat' : 'smug'); spoonUp(mayor, t * 6, t < 10.1, '#a8571c'); mayor.hips.rotation.z = -0.2 * w;
      cf([1.4, 2.5, 55.0], [1.1, 2.4, 54.4], [0.5, 1.75, 50.3], [0.5, 1.75, 50.3], u, 46, 0.4);
      place(ben, -1.4, 0, 52.6, 0.8, 0.85); ben.setExpr('nervous'); ben.hips.rotation.z = -0.25 * w; ben.hips.rotation.x = 0.1; ben.armL.rotation.z = -0.4; ben.armR.rotation.z = 0.4;
      fx.weather('petals', { density: 1.3 * w + 0.01, color: '#9bbf6a', wind: [9, 1.5] }); fx.speedLines(10.12, null, { dur: 0.8, n: 30, seed: 3 }); fx.pop(10.12, 'WHOOSH!', V([-0.6, 2.3, 50.5]), { size: 0.9 }); } },
  // 8. "I'm Mia, and tomorrow is the big math test." (Mia, then math 12.56)
  { s: 10.83, e: 12.4, f(lt, u, t) { env([0, 0, 50]); place(mia, 0.0, 0, 52.0, 0.0, KID); mia.setExpr('smile'); mia.headG.rotation.z = Math.sin(t * 2.5) * 0.05; mia.armR.rotation.z = 0.2 + Math.sin(t * 3) * 0.05; if (t > 11.5) mia.setExpr('nervous');
      cf([0.8, 1.55, 55.6], [0.5, 1.5, 55.0], [0.0, 1.5, 52.0], [0.0, 1.5, 52.0], u, 40, 0.4); } },
  // 9. "...the big math test." MATH TEST on a board beside Mia
  { s: 12.4, e: 13.45, f(lt, u, t) { env([0, 0, 50]); show(mathBoard); mathBoard.position.set(-0.5, 0, 52.6); mathBoard.rotation.y = 0.0; place(mia, 1.05, 0, 52.2, -0.25, KID); mia.setExpr('nervous'); mia.headG.rotation.x = 0.1; mia.armL.rotation.z = -0.1;
      C([0.2, 1.8, 59.0], [0.2, 1.8, 58.4], [0.0, 1.9, 52.5], [0.0, 1.9, 52.5], u, 46); FOCUS = V([-0.5, 2.3, 52.6]); } },
  // 10. "I need a snow day." (snow 13.86, day 14.12) Mia wishes upward, a flurry
  { s: 13.45, e: 14.76, f(lt, u, t) { env([0, 0, 50]); place(mia, 0.0, 0, 52.0, 0.0, KID); mia.setExpr(t < 13.8 ? 'nervous' : 'happy'); mia.armL.rotation.set(-0.3, 0, -2.3); mia.armR.rotation.set(-0.3, 0, 2.3); mia.armL.rotation.z = -0.5 - 1.6 * easeOutBack(LT(t, 13.6, 14.0)); mia.armR.rotation.z = 0.5 + 1.6 * easeOutBack(LT(t, 13.6, 14.0)); lookUp(mia, 0.5);
      cf([0.5, 1.2, 55.4], [0.2, 1.2, 55.0], [0.0, 1.65, 52.0], [0.0, 1.65, 52.0], u, 46, 0.45); fx.weather('snow', { density: 0.7 * sm(13.8, 14.3, t) + 0.01 }); fx.sparkles(14.12, V([0.0, 2.9, 52.0]), { size: 0.7, color: '#cfe8ff' }); } },
  // 11. "And snow only falls, when the mayor eats ice cream." snow over the street
  { s: 14.76, e: 16.6, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround); tableAt(MX, SNY, MZ, 0, bowls.ice); sitAt(mayor, MX, SNY, MZ, 0); mayor.setExpr('eat'); spoonUp(mayor, t * 5, true, '#fff8e6'); mayorCap.visible = true; mayorScarf.visible = true; snowmanAt(0, -3.0, 47, 1.0, 0.4);
      cf([1.0, 2.3, 55.0], [0.8, 2.2, 54.0], [0.5, 1.8, 50.3], [0.5, 1.8, 50.3], u, 46, 0.4); fx.weather('snow', { density: 1.2, wind: [1.2, 0.2] }); } },
  // 12. "...ice cream." VANILLA carton on the table
  { s: 16.6, e: 17.61, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround); tableAt(MX, SNY, MZ, 0, bowls.ice); sitAt(mayor, MX, SNY, MZ, 0); mayor.setExpr('smile'); mayorCap.visible = true; mayorScarf.visible = true; show(carton); carton.position.set(MX + 0.55, SNY + 1.04, MZ + 0.95); carton.rotation.y = 0; carton.scale.setScalar(1.0);
      cf([1.4, 2.3, 55.0], [1.3, 2.2, 54.4], [0.7, 1.5, 50.9], [0.7, 1.5, 50.9], u, 46, 0.42); FOCUS = V([MX + 0.55, SNY + 1.3, MZ + 0.95]); fx.weather('snow', { density: 0.9, wind: [1.2, 0.2] }); fx.sparkles(16.94, V([MX + 0.55, SNY + 1.8, MZ + 0.95]), { size: 0.5, color: '#ffffff' }); } },
  // 13. "But the mayor hates ice cream." (hates 18.08)
  { s: 17.61, e: 19.33, f(lt, u, t) { env([0, 0, 50]); tableAt(MX, 0, MZ, 0, bowls.ice); show(carton); carton.position.set(MX + 0.55, 1.04, MZ + 0.95); carton.rotation.y = 0.2; sitAt(mayor, MX, 0, MZ, 0); const h = easeOutBack(LT(t, 17.95, 18.25)); mayor.setExpr(t < 17.95 ? 'deadpan' : 'strain'); mayor.headG.rotation.y = -0.5 * h; mayor.headG.rotation.z = 0.12 * h; mayor.armL.rotation.set(-1.4, 0, 0.5 * h); mayor.armR.rotation.set(-1.4, 0, -0.5 * h); mayor.hips.rotation.y = -0.2 * h;
      cf([1.5, 2.3, 55.0], [1.2, 2.2, 54.2], [0.5, 1.8, 50.3], [0.5, 1.8, 50.3], u, 46, 0.38); fx.pop(18.08, 'BLECH!', V([-0.5, 2.5, 50.4]), { size: 0.8 }); } },
  // 14. "I wrote him a letter." Mia holds the letter out to the mayor (letter 19.92)
  { s: 19.33, e: 20.46, f(lt, u, t) { env([0, 0, 50]); tableAt(MX, 0, MZ, 0, bowls.ice); sitAt(mayor, MX, 0, MZ, 0); mayor.setExpr('smile'); mayor.armR.rotation.set(-0.5, 0, -0.2); place(mia, 0.15, 0, 53.4, PI - 0.3, KID); mia.setExpr('smile'); const k = easeOutBack(LT(t, 19.4, 19.9)); mia.armR.rotation.set(-1.2 * k, 0, -0.2); mia.hold(letter, 'R'); letter.visible = true; letter.position.set(0, -0.8, 0.0); letter.rotation.set(0, 0, 0);
      mia.armR.rotation.set(-1.35 * k, 0, 0.0); letter.position.set(0.0, -0.18, 0.05); letter.rotation.set(0, 0, 0);
      C([-2.6, 1.9, 51.6], [-2.2, 1.9, 51.9], [0.4, 1.6, 51.4], [0.4, 1.6, 51.4], u, 44); } },
  // 15. "He used it as a napkin." letter becomes a bib, he wipes his mouth (napkin 21.26)
  { s: 20.46, e: 22.03, f(lt, u, t) { env([0, 0, 50]); tableAt(MX, 0, MZ, 0, bowls.ice); sitAt(mayor, MX, 0, MZ, 0); mayor.setExpr(t < 21.1 ? 'eat' : 'happy'); const w = sinc(t, 21.2, 21.95);
      if (t < 21.0) { mayor.hold(letter, 'R'); letter.visible = true; letter.position.set(0, -0.18, 0.05); letter.rotation.set(0, 0, 0); mayor.armR.rotation.set(lerp(-1.2, -1.9, sm(20.5, 21.0, t)), 0, -0.2); } else { bib.visible = true; mayor.armR.rotation.set(lerp(-1.4, -2.1, w), 0, lerp(-0.2, -0.5, w)); }
      mayor.armL.rotation.set(-1.3, 0, 0.3); cf([1.8, 2.2, 54.4], [1.5, 2.1, 53.8], [0.5, 1.75, 50.4], [0.5, 1.75, 50.4], u, 44, 0.4); fx.sparkles(21.26, V([0.9, 1.5, 50.9]), { size: 0.4, color: '#ffffff' }); } },
  // 16. "I left a cone on his doorstep." (cone 22.52, doorstep 23.00)
  { s: 22.03, e: 23.74, f(lt, u, t) { env([kx(2.5), 0, kz(5)], { tod: 'morning' }); show(lawn, house); const put = easeOutBack(LT(t, 22.4, 23.0)); const sx = kx(2.5), sz = kz(7.0); place(mia, sx - 0.2, 0, lerp(sz, kz(5.9), LT(t, 22.03, 22.6)), PI, KID);
      mia.setExpr('smile'); const ph = t * 8; if (t < 22.6) walk(mia, ph, 0.5); mia.hips.rotation.x = 0.25 * sm(22.6, 22.9, t) * (1 - sm(23.1, 23.4, t)); mia.armR.rotation.x = -1.2 - 0.3 * sm(22.6, 22.9, t); coneStand.visible = t > 23.0; coneStand.position.set(sx + 0.05, 0.2, kz(5.15)); coneS.visible = t > 23.0; coneS.position.set(sx + 0.05, 0.72, kz(5.15)); coneH.visible = t <= 23.0; mia.hold(coneH, 'R'); coneH.position.set(0, -0.1, 0.05); coneH.rotation.set(0, 0, 0);
      if (t <= 23.0) mia.armR.rotation.x = lerp(-1.0, -1.4, LT(t, 22.4, 23.0)); cf([sx + 3.0, 1.5, kz(10.4)], [sx + 2.4, 1.4, kz(9.6)], [sx, 1.4, kz(5.5)], [sx, 1.4, kz(5.5)], u, 46, 0.45); fx.sparkles(23.0, V([sx + 0.05, 0.9, kz(5.15)]), { size: 0.4, color: '#ffe0ec' }); } },
  // 17. "His dog ate it." (dog 23.84, ate 24.16)
  { s: 23.74, e: 24.85, f(lt, u, t) { env([kx(2.5), 0, kz(5)], { tod: 'morning' }); show(lawn, house); const sx = kx(2.5), cz = kz(5.15); const eat = sm(24.0, 24.45, t); dogAt(sx - 1.5 + 0.95 * sm(23.74, 24.05, t), 0.2, cz, PI / 2, 1.1);
      dog.head.rotation.x = 0.6 * sm(23.95, 24.2, t) + Math.sin(t * 30) * 0.15 * eat; dog.tail.rotation.y = Math.sin(t * 20) * 0.6; coneStand.visible = true; coneStand.position.set(sx + 0.05, 0.2, cz); coneS.visible = t < 24.4; coneS.position.set(sx + 0.05, 0.72, cz); coneS.scale.setScalar(1 - 0.7 * eat); coneS.rotation.z = 0.15 * eat;
      cf([sx - 1.2, 1.2, kz(8.8)], [sx - 0.4, 1.1, kz(8.2)], [sx - 0.1, 0.78, kz(5.6)], [sx - 0.1, 0.78, kz(5.6)], u, 40, 0.4); fx.sound(24.16, 'CHOMP!', V([sx + 0.9, 1.5, cz + 0.3]), { size: 0.8 }); } },
  // 18. "Then at dawn, I snuck into the mayor's kitchen." dawn, Mia tiptoes to the front door
  { s: 24.85, e: 26.55, f(lt, u, t) { env([kx(2.5), 0, kz(5)], { tod: 'morning' }); show(lawn, house); skyMat.uniforms.top.value.set('#6a5aa8'); skyMat.uniforms.bot.value.set('#ffb48a'); scene.fog.color.set('#ffd2b0'); hemi.intensity *= 0.9; const k = LT(t, 24.85, 26.4); const x = lerp(kx(6.5), kx(2.8), ease(k)); place(mia, x, 0, kz(6.0 - k * 0.2), PI + 0.6 * (1 - k), KID); mia.setExpr('smug'); const ph = t * 5; walk(mia, ph, 0.3); mia.hips.rotation.x = 0.1;
      cf([kx(4.5), 1.4, kz(12.0)], [kx(3.5), 1.3, kz(11.0)], [kx(4.5), 1.3, kz(5.8)], [kx(3.0), 1.3, kz(5.6)], u, 44, 0.42); } },
  // 19. "...kitchen." inside: Mia tiptoes in
  { s: 26.55, e: 27.6, f(lt, u, t) { env([kx(0), 0, kz(0)], { tod: 'morning' }); show(lawn, house); doorAt(1); const k = ease(LT(t, 26.55, 27.5)); place(mia, kx(2.6), 0, lerp(kz(3.6), kz(1.6), k), PI, KID); mia.setExpr('smug'); walk(mia, t * 5, 0.3); mia.hips.rotation.x = 0.1; dogAt(kx(-1.0), 0.04, kz(-2.0), 0.4, 1.0); dog.head.rotation.x = 0.5; dog.body.rotation.z = 0;
      cf([kx(-2.8), 1.7, kz(-3.4)], [kx(-2.4), 1.7, kz(-3.0)], [kx(2.6), 1.4, kz(2.4)], [kx(2.4), 1.4, kz(1.6)], u, 56, 0.42); } },
  // 20. "I swapped his oatmeal for vanilla." (oatmeal 28.20, vanilla 28.82)
  { s: 27.6, e: 29.53, f(lt, u, t) { env([kx(0), 0, kz(0)], { tod: 'morning' }); show(lawn, house); tableAt(kx(-1.2), 0, kz(0.9), PI); place(mia, kx(-1.2), 0, kz(0.9), PI, KID);
      /* Mia stands behind the table (table local +z is toward -z world after the half turn) */ const lift = easeOutBack(LT(t, 27.9, 28.3)); const down = sm(28.4, 28.7, t); const up2 = easeOutBack(LT(t, 28.6, 28.95));
      mia.setExpr(t < 28.5 ? 'smug' : 'grin'); mia.hold(bowlHeld, 'R'); bowlHeld.visible = t < 28.72; bowlHeld.position.set(0, -0.1, 0.05); bowlHeld.rotation.set(0, 0, 0); mia.armR.rotation.set(lerp(-1.35, -1.7, lift) + 0.9 * down, 0, 0.2);
      cartonH.visible = t > 28.5; mia.hold(cartonH, 'L'); cartonH.position.set(0, -0.26, 0.05); cartonH.rotation.set(0, 0, 0); cartonH.scale.setScalar(0.8); mia.armL.rotation.set(lerp(-1.2, -2.0, up2), 0, -0.15);
      cf([kx(-1.2), 1.75, kz(-3.0)], [kx(-1.2), 1.7, kz(-2.5)], [kx(-1.2), 1.5, kz(0.9)], [kx(-1.2), 1.5, kz(0.9)], u, 40, 0.42); FOCUS = V([kx(-1.2), 1.4, kz(0.9)]); fx.sparkles(28.82, V([kx(-1.0), 1.9, kz(0.9)]), { size: 0.4, color: '#fff4c0' }); } },
  // 21. "Half the town was watching, through the window." faces peek in (watching 30.24)
  { s: 29.53, e: 31.2, f(lt, u, t) { env([kx(-1.8), 0, kz(2)], { tod: 'morning' }); show(lawn, house); const xs = [-2.6, -1.8, -1.0, -2.2, -1.4]; const cs = [ben, zoe, crowd[0], crowd[1], crowd[2]];
      cs.forEach((c, i) => { const s = i < 3 ? 1 : 0.85; place(c, kx(xs[i]), 0, kz(i < 3 ? 5.3 : 5.9), PI + (i - 2) * 0.12, i === 1 ? 0.95 : s); c.setExpr(i % 2 ? 'nervous' : 'shock'); c.headG.rotation.x = 0.05; if (i === 3 || i === 4) { c.g.position.y = 0.0; } });
      for (const c of [crowd[0], crowd[1], crowd[2]]) c.g.scale.setScalar(1.0);
      cf([kx(-1.8), 1.9, kz(-1.8)], [kx(-1.8), 1.85, kz(-1.2)], [kx(-1.8), 1.8, kz(5.3)], [kx(-1.8), 1.8, kz(5.3)], u, 48, 0.4); FOCUS = V([kx(-1.8), 1.8, kz(5.2)]); } },
  // 22. "...window." outside wide: crowd backs and the mayor inside
  { s: 31.2, e: 31.95, f(lt, u, t) { env([kx(-1.8), 0, kz(3)], { tod: 'morning' }); show(lawn, house); tableAt(kx(-1.8), 0, kz(-1.8), 0, bowls.ice); sitAt(mayor, kx(-1.8), 0, kz(-1.8), 0); mayor.setExpr('smile'); const xs = [-2.8, -1.9, -1.0, -2.4, -1.5, -0.6]; [ben, zoe, crowd[0], crowd[1], crowd[2], crowd[3]].forEach((c, i) => { place(c, kx(xs[i]), 0, kz(i < 3 ? 5.2 : 5.9), PI, i < 3 ? 1 : 0.9); c.setExpr('shock'); });
      cf([kx(-1.8), 1.9, kz(11.4)], [kx(-1.8), 1.9, kz(10.6)], [kx(-1.8), 1.8, kz(3.5)], [kx(-1.8), 1.8, kz(3.5)], u, 48, 0.4); } },
  // 23. "He took one bite, and frowned." (bite 32.52, frowned 33.18)
  { s: 31.95, e: 33.84, f(lt, u, t) { env([kx(-1.8), 0, kz(-1)], { tod: 'morning' }); show(lawn, house); tableAt(kx(-1.8), 0, kz(-1.8), 0, bowls.ice); show(carton); carton.position.set(kx(-1.2), 1.04, kz(-1.8) + 0.95); carton.rotation.y = 0.2; sitAt(mayor, kx(-1.8), 0, kz(-1.8), 0); const bite = LT(t, 32.1, 32.55); spoonUp(mayor, 0, true, '#fff8e6'); mayor.armR.rotation.x = lerp(-1.15, -1.95, easeOutBack(bite)) ; spoon.getObjectByName('load').visible = t < 32.55;
      mayor.setExpr(t < 32.6 ? 'eat' : t < 33.1 ? 'nervous' : 'deadpan'); cf([kx(-0.6), 2.3, kz(1.6)], [kx(-1.0), 2.2, kz(1.2)], [kx(-1.8), 1.75, kz(-1.8)], [kx(-1.8), 1.75, kz(-1.8)], u, 40, 0.4); } },
  // 24. "Outside, the sky turned gray." (gray 35.12) crowd looks up, storm clouds roll in
  { s: 33.84, e: 35.82, f(lt, u, t) { const g = sm(34.3, 35.3, t); env([kx(0), 0, kz(6)], { tod: 'morning', gray: g }); show(lawn, house, storm); storm.children.forEach(c => { const k = sm(34.0 + c.userData.i * 0.08, 35.0 + c.userData.i * 0.06, t); c.scale.set(1.6 * k + 0.001, 0.8 * k + 0.001, 1.2 * k + 0.001); c.visible = k > 0.01; });
      [ben, zoe, crowd[0], crowd[1], crowd[2]].forEach((c, i) => { place(c, kx(-2.2 + i * 1.2), 0, kz(7.4 + (i % 2) * 0.8), 0, i < 3 ? 1 : 0.85); c.setExpr('shock'); lookUp(c, 0.55); });
      cf([kx(0.4), 1.5, kz(12.4)], [kx(0.4), 1.5, kz(11.6)], [kx(0.0), 1.9, kz(7.6)], [kx(0.0), 1.9, kz(7.6)], u, 56, 0.45); } },
  // 25. "He took another bite, and smiled." (bite 36.42, smiled 37.14)
  { s: 35.82, e: 37.95, f(lt, u, t) { env([kx(-1.8), 0, kz(-1)], { tod: 'morning', gray: 1 }); show(lawn, house); tableAt(kx(-1.8), 0, kz(-1.8), 0, bowls.ice); sitAt(mayor, kx(-1.8), 0, kz(-1.8), 0); spoonUp(mayor, 0, true, '#fff8e6'); const bite = LT(t, 36.0, 36.45); mayor.armR.rotation.x = lerp(-1.15, -1.95, easeOutBack(bite)); spoon.getObjectByName('load').visible = t < 36.45;
      mayor.setExpr(t < 36.5 ? 'eat' : t < 37.1 ? 'smile' : 'happy'); cf([kx(-0.6), 2.3, kz(1.6)], [kx(-1.0), 2.2, kz(1.2)], [kx(-1.8), 1.75, kz(-1.8)], [kx(-1.8), 1.75, kz(-1.8)], u, 40, 0.4); if (t > 36.6) fx.sparkles(37.14, V([kx(-1.8), 2.4, kz(-1.0)]), { size: 0.7, color: '#dff1ff' }); fx.stars(37.14, V([kx(-1.8), 2.4, kz(-1.0)]), { size: 0.5, color: '#bfe3ff' }); } },
  // 26. "Snow fell so fast," whoosh of snow over the house and crowd (fast 38.70)
  { s: 37.95, e: 39.28, f(lt, u, t) { env([kx(0), 0, kz(6)], { tod: 'morning', gray: 1 }); show(lawn, house); show(storm); storm.children.forEach(c => { c.scale.set(1.6, 0.8, 1.2); }); [ben, zoe, crowd[0], crowd[1], crowd[2]].forEach((c, i) => { place(c, kx(-2.4 + i * 1.3), 0, kz(7.6 + (i % 2) * 0.8), 0.2 * (i - 2), i < 3 ? 1 : 0.85); c.setExpr('happy'); armsUp(c, t + i, 1.1); c.g.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.12; lookUp(c, 0.3); });
      cf([kx(0.4), 1.5, kz(12.4)], [kx(0.4), 1.5, kz(11.6)], [kx(0.0), 1.9, kz(7.8)], [kx(0.0), 1.9, kz(7.8)], u, 56, 0.45); fx.weather('snow', { density: 2.6, wind: [8, 1.5], from: 37.98 }); fx.pop(37.98, 'WHOOSH!', V([kx(2.8), 4.4, kz(7.6)]), { size: 1.0 }); } },
  // 27. "...the whole town vanished." whiteout on Main Street (vanished 39.80)
  { s: 39.28, e: 40.67, f(lt, u, t) { const k = sm(39.4, 40.5, t); env([0, 0, 48], { snow: true, fog: [lerp(40, 1.5, k), lerp(200, 17, k)], fogColor: '#f0f4fb' }); show(snowGround, drifts); [ben, zoe].forEach((c, i) => { place(c, -1.0 + i * 1.6, SNY, 47.5 + i, 0.3, 0.85); c.setExpr('happy'); armsUp(c, t + i, 1.1); c.g.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.1; });
      C([0.4, 6.2, 60.5], [0.4, 5.6, 58.5], [0.0, 3.2, 40.0], [0.0, 3.2, 40.0], u, 46); fx.weather('snow', { density: 2.4, wind: [3, 0.5] }); } },
  // 28. "Snowmen," snowmen line the street (snowmen 40.70)
  { s: 40.67, e: 41.4, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); snowmanAt(0, -1.2, 48.0, 1.15, 0.3); snowmanAt(1, 1.5, 46.2, 1.0, -0.3); snowmanAt(2, -3.8, 44.0, 0.9, 0.5); snowmanAt(3, 3.8, 41.5, 1.0, -0.5);
      place(ben, -0.1, SNY, 49.4, 0.6, 0.85); ben.setExpr('happy'); ben.armL.rotation.z = -2.4 + Math.sin(t * 10) * 0.3; place(zoe, 3.0, SNY, 47.4, -0.6, 0.85); zoe.setExpr('grin'); zoe.armR.rotation.z = 2.4;
      C([0.2, 1.5, 55.0], [0.5, 1.5, 54.2], [0.2, 1.5, 47.0], [0.2, 1.5, 47.0], u, 46); fx.weather('snow', { density: 1.2, wind: [1.5, 0.2] }); } },
  // 29. "sleds," a sled shoots across the street (sleds 41.12)
  { s: 41.4, e: 41.9, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); snowmanAt(0, -3.0, 46.0, 1.1, 0.3); const k = LT(t, 41.35, 41.9); const x = lerp(3.4, -3.4, k); sled.visible = true; sled.position.set(x, SNY, 49.0); sled.rotation.y = -PI / 2 + 0.0; sled.rotation.z = 0;
      place(zoe, x, SNY + 0.12, 49.0, -PI / 2, 0.85); sit(zoe); zoe.g.position.y = SNY + 0.12 + 0.2; zoe.hips.position.y = 0.45; zoe.setExpr('yell'); zoe.armL.rotation.set(-1.0, 0, -0.5); zoe.armR.rotation.set(-1.0, 0, 0.5);
      C([0.0, 1.0, 55.0], [0.0, 1.0, 55.0], [0.0, 1.2, 49.0], [0.0, 1.2, 49.0], 0, 46); fx.weather('snow', { density: 1.0, wind: [1.5, 0.2] }); fx.speedLines(41.45, null, { dur: 0.5, n: 24, seed: 5 }); fx.pop(41.55, 'WHEEE!', V([0.6, 2.1, 49.0]), { size: 0.9 }); } },
  // 30. "and a snowball fight in the street." (snowball 41.94, fight 42.32, street 42.96)
  { s: 41.9, e: 43.47, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); snowmanAt(0, -3.4, 43.5, 1.1, 0.3); snowmanAt(1, 3.6, 41.8, 1.0, -0.4); snowmanAt(3, 3.9, 55.5, 1.0, 0.4);
      place(ben, -2.0, SNY, 49.5, PI / 2, 0.85); ben.setExpr('grin'); place(zoe, 2.0, SNY, 49.0, -PI / 2, 0.85); zoe.setExpr('grin'); place(mia, 2.7, SNY, 51.4, -PI / 2, KID); mia.setExpr('happy');
      const th = (c, t0) => { const a = LT(t, t0, t0 + 0.35); c.armR.rotation.set(0, 0, 0); c.armR.rotation.z = lerp(2.9, 1.0, easeOutBack(a)); }; th(ben, 42.1); th(zoe, 42.9); mia.armR.rotation.z = lerp(2.9, 1.0, easeOutBack(LT(t, 42.5, 42.85))); ben.armR.rotation.z = 0.5 * 0 + ben.armR.rotation.z; ben.armL.rotation.z = -0.4; zoe.armL.rotation.z = -0.4;
      /* snowballs fly sideways across the street (never toward the lens) */ [[42.0, -1.6, 1.3, 49.5, 1.9, 1.7, 49.2], [42.7, 1.6, 1.2, 49.1, -1.9, 1.7, 49.4], [42.55, 2.5, 1.0, 51.4, -1.6, 1.5, 50.2]].forEach(([t0, x0, y0, z0, x1, y1, z1], i) => { const k = (t - t0) / 0.45; const b = balls[i]; if (k > 0 && k < 1) { b.visible = true; b.position.set(lerp(x0, x1, k), SNY + lerp(y0, y1, k) + Math.sin(k * PI) * 0.4, lerp(z0, z1, k)); } });
      fx.impact(42.45, [1.9, SNY + 1.5, 49.2], { kind: 'dust', size: 0.5, color: '#ffffff' }); fx.impact(43.15, [-1.9, SNY + 1.5, 49.4], { kind: 'dust', size: 0.5, color: '#ffffff' });
      cf([0.8, 2.4, 57.4], [0.3, 2.3, 59.2], [0.0, 1.6, 49.4], [0.0, 1.6, 49.4], u, 50, 0.42); fx.weather('snow', { density: 1.2, wind: [1.5, 0.2] }); } },
  // 31. "No school," SCHOOL CLOSED (school 43.68)
  { s: 43.47, e: 44.5, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts, schoolSign); schoolSign.position.set(0.0, SNY - 0.04, 52.0); schoolSign.rotation.y = 0; [mia, ben, zoe].forEach((c, i) => { place(c, -1.1 + i * 1.1, SNY, 49.4 + (i % 2) * 0.4, 0.05 * (i - 1), i === 0 ? 0.85 : 0.85); c.setExpr('happy'); armsUp(c, t + i, 1.1); c.g.position.y += Math.abs(Math.sin(t * 7 + i * 1.6)) * 0.12; });
      mia.g.scale.setScalar(KID); C([0.0, 2.3, 58.5], [0.0, 2.3, 58.0], [0.0, 2.1, 51.0], [0.0, 2.1, 51.0], u, 46); FOCUS = V([0, 3.0, 52]); fx.weather('snow', { density: 1.0, wind: [1.5, 0.2] }); } },
  // 32. "and no test." the MATH TEST paper bursts into confetti (test 44.56)
  { s: 44.5, e: 45.33, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); place(mia, 0.0, SNY, 50.0, 0.0, KID); mia.setExpr(t < 44.56 ? 'smug' : 'happy'); const up = easeOutBack(LT(t, 44.35, 44.7)); mia.armR.rotation.set(0, 0, lerp(0.3, 2.6, up)); mia.armL.rotation.set(0, 0, lerp(-0.3, -2.6, up)); mia.g.position.y += 0.2 * sinc(t, 44.56, 45.1);
      mia.hold(mathPaper, 'R'); mathPaper.visible = t < 44.56; mathPaper.position.set(0.0, -0.1, 0.06); mathPaper.rotation.set(0, 0, 0);
      cf([0.2, 1.7, 54.6], [0.1, 1.7, 54.0], [0.0, 1.4, 50.0], [0.0, 1.4, 50.0], u, 40, 0.42); fx.weather('confetti', { density: 1.0, colors: ['#ffffff', '#e8eeff', '#fff4c0'], from: 44.56, to: 46.2 }); fx.sparkles(44.56, V([0.45, 2.0, 50.0]), { size: 0.6, color: '#ffffff' }); fx.pop(44.56, 'RIP!', V([-0.9, 2.1, 50.0]), { size: 0.7 }); fx.weather('snow', { density: 0.8 }); } },
  // 33. "The mayor loved it so much," (loved 45.62)
  { s: 45.33, e: 47.4, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); snowmanAt(0, -3.2, 46.0, 1.1, 0.4); snowmanAt(1, 3.4, 43.0, 1.0, -0.4); place(mayor, 0.3, SNY, 50.0, 0.0, 1); mayor.setExpr('happy'); mayorCap.visible = true; mayorScarf.visible = true; armsUp(mayor, t, 1.0); mayor.armL.rotation.z = -2.5 + Math.sin(t * 8) * 0.25; mayor.g.position.y += Math.abs(Math.sin(t * 5)) * 0.14; mayor.headG.rotation.z = Math.sin(t * 5) * 0.08;
      mayor.hold(coneH, 'R'); coneH.visible = true; coneH.position.set(0, -0.12, 0.05); coneH.rotation.set(0, 0, 0); coneH.scale.setScalar(1.4);
      cf([0.8, 2.0, 55.4], [0.6, 2.0, 54.6], [0.3, 1.8, 50.0], [0.3, 1.8, 50.0], u, 46, 0.4); fx.weather('snow', { density: 1.3, wind: [1.5, 0.2] }); fx.sparkles(45.9, V([0.3, 3.0, 50.0]), { size: 0.9, color: '#ffffff' }); } },
  // 34. "he had ice cream every morning." stacked cartons grow (every 47.48, morning 47.86)
  { s: 47.4, e: 48.55, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); tableAt(MX, SNY, MZ, 0, bowls.ice); sitAt(mayor, MX, SNY, MZ, 0); mayor.setExpr('eat'); spoonUp(mayor, t * 8, true, '#fff8e6'); mayorCap.visible = true; mayorScarf.visible = true;
      const n = t < 47.7 ? 1 : t < 48.0 ? 2 : 3; for (let i = 0; i < n; i++) { const c = [carton, cartonT, cartonH][i]; } show(carton); carton.position.set(MX + 0.75, SNY + 1.04, MZ + 1.0); carton.rotation.y = -0.1; carton.scale.setScalar(1.0); if (n >= 2) { show(cartonT); cartonT.position.set(MX - 0.75, SNY + 1.04, MZ + 1.0); cartonT.rotation.y = 0.15; cartonT.scale.setScalar(1.0); }
      cf([1.2, 2.4, 55.4], [1.0, 2.3, 54.8], [0.5, 1.7, 50.6], [0.5, 1.7, 50.6], u, 46, 0.38); fx.weather('snow', { density: 1.1, wind: [1.5, 0.2] }); fx.sparkles(47.48, V([MX + 0.75, SNY + 1.9, MZ + 1.0]), { size: 0.4, color: '#ffffff' }); fx.sparkles(47.86, V([MX - 0.75, SNY + 1.9, MZ + 1.0]), { size: 0.4, color: '#ffffff' }); } },
  // 35. "That was three weeks ago." Mia deadpan, snow piling on her head (weeks 49.10, ago 49.32)
  { s: 48.55, e: 50.02, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); place(mia, 0.0, SNY, 52.0, 0.0, KID); mia.setExpr('deadpan'); snowHat.visible = true; const g = sm(48.6, 49.9, t); snowHat.scale.set(1 + 0.4 * g, 0.6 + 1.4 * g, 1 + 0.4 * g); mia.headG.rotation.z = Math.sin(t * 2) * 0.03; miaScarf.visible = true;
      cf([0.4, 1.6, 55.4], [0.3, 1.6, 54.8], [0.0, 1.5, 52.0], [0.0, 1.5, 52.0], u, 40, 0.4); fx.weather('snow', { density: 1.6, wind: [2, 0.3] }); } },
  // 36. "We're still snowed in." (snowed 50.36) snow up to the windows
  { s: 50.02, e: 51.35, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); mounds.forEach((m, i) => { m.visible = true; m.position.set(i % 2 ? 2.4 : -2.2, 0.55, 44 + i * 4.5); m.scale.set(1.7, 1.15, 2.7); });
      place(mia, 0.0, SNY, 52.0, 0.0, KID); mia.setExpr('deadpan'); miaScarf.visible = true; snowHat.visible = true; snowHat.scale.set(1.4, 2.0, 1.4); mia.hips.rotation.z = Math.sin(t * 38) * 0.02; mia.armL.rotation.z = -0.3; crossArms(mia);
      cf([0.6, 3.2, 58.0], [0.2, 3.0, 57.0], [0.0, 1.7, 51.0], [0.0, 1.7, 51.0], u, 50, 0.44); fx.weather('snow', { density: 1.6, wind: [2, 0.3] }); } },
  // 37. "And the math test is still tomorrow." MATH TEST board in the snow (math 51.54, test 51.78)
  { s: 51.35, e: 53.26, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts, mathBoardSnow); mathBoardSnow.position.set(0.0, SNY - 0.04, 50.0); mathBoardSnow.rotation.y = 0; place(mia, 1.9, SNY, 49.2, -0.2, KID); mia.setExpr('nervous'); mia.headG.rotation.x = 0.15; mia.headG.rotation.z = 0.08 * Math.sin(t * 3); miaScarf.visible = true; miaCap.visible = true; mia.armL.rotation.z = -0.15; mia.armR.rotation.z = 0.15;
      C([0.3, 2.0, 58.0], [0.2, 2.0, 57.2], [0.4, 2.2, 50.0], [0.4, 2.2, 50.0], u, 46); FOCUS = V([0, 2.7, 50]); fx.weather('snow', { density: 1.2, wind: [1.5, 0.2] }); } },
  // 38. "Tomorrow, the mayor wants beans." (mayor 53.80, beans 54.26) close in on the hook scene
  { s: 53.26, e: 54.9, f(lt, u, t) { env([0, 0, 50], { snow: true }); show(snowGround, drifts); tableAt(MX, SNY, MZ, 0, bowls.beans); sitAt(mayor, MX, SNY, MZ, 0); mayor.setExpr(t < 54.2 ? 'smile' : 'happy'); mayorCap.visible = true; mayorScarf.visible = true; const h = sm(53.8, 54.3, t); mayor.armR.rotation.set(lerp(-0.6, -1.2, h), 0, -0.1); mayor.armL.rotation.set(-0.5, 0, 0.1); spoonUp(mayor, 0.6 + t * 0 , false); mayor.armR.rotation.x = lerp(-0.9, -1.9, h); spoon.getObjectByName('load').visible = false;
      place(mia, -0.85, SNY, 50.8, 0.35, KID); mia.setExpr('nervous'); crossArms(mia); miaScarf.visible = true; miaCap.visible = true; snowmanAt(0, -3.2, 46.5, 1.1, 0.4);
      const p0 = [1.4, 2.4, 55.2]; const p1 = HOOKP(0); cf(p0, p1, [0.35, 1.8, 50.0], [0.35, 1.8, 50.0], u, 44, 0.4); fx.weather('snow', { density: 1.2, wind: [3 + 4 * h, 0.5] }); fx.sparkles(54.26, V([MX, SNY + 1.9, MZ + 0.9]), { size: 0.5, color: '#ffe0a0' }); } },
  // 39. loop tail: flash up, then land exactly on the hook
  { s: 54.9, e: END, f(lt, u, t) { const hk = t - END; hookScene(Math.max(hk, -1) + 0 * lt); const p = HOOKP(0), k = 1 - ease(clamp(lt / 0.5)); cf([p[0] + 0.5 * k, p[1] + 1.0 * k, p[2] + 0.8 * k], [p[0] + 0.5 * k, p[1] + 1.0 * k, p[2] + 0.8 * k], [0.35, 1.8, 50], [0.35, 1.8, 50], 0, 44, 0.4);
      FLASH = lt < 0.25 ? lt / 0.25 : lt < 0.5 ? 1 - (lt - 0.25) / 0.25 : 0; fx.weather('snow', { density: 1.4, wind: [7, 0.5], to: END - 0.3 }); } },
];
