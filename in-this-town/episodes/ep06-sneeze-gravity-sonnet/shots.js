// ---------- Ep 6 Sneeze Gravity, Sonnet remake (every shot is a pure function of t; effects from engine/fx.js) ----------
KEY = new Set(['SNEEZES', 'GRAVITY', 'FLIPS', 'CEREAL', 'CEILING', 'MILK', 'HANDLES', 'SEATBELT', 'PEPPER', 'CATS', 'POLLEN', 'FLOWERS', 'OMAR', 'ALLERGIC', 'BUBBLE',
  'DANGEROUS', 'MAYOR', 'PARADE', 'MILLION', 'WIND', 'TWITCHING', 'ACHOO', 'SKY', 'YO-YO', 'ODD', 'CLOUDS', 'LAMPPOST', 'HELMET', 'FLOWER', 'SNEEZE', 'HISTORY', 'SLAMMED', 'SOFT', 'MEDAL', 'TISSUES']);
const END = 66.8;
const WHITE = 0xffffff;
// swap lamp-post road tiles for plain ones (they block close shots)
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
// flowers are banned in this town: hide the red flowers core plants in every front garden
for (const o of town.children) { const k = (o.position.z - 33.2) / 11; if (Math.abs(Math.abs(o.position.x) - 7.9) < 0.01 && Math.abs(k - Math.round(k)) < 0.001) o.visible = false; }

// ---------- small helpers ----------
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const HC = 1.05; // body centre height above the feet (scale 1)
// put a character's body centre at (cx, cy, cz), rolled by ang about its own forward axis (ang = PI: upside down)
function bodyAt(c, cx, cy, cz, ry, ang, s = 1) { const h = HC * s, ox = h * Math.sin(ang), oy = -h * Math.cos(ang); c.at(cx + ox * Math.cos(ry), cy + oy, cz - ox * Math.sin(ry), ry); c.g.rotation.z = ang; c.g.scale.setScalar(s); return c; }
// floor (v = a = 0) to ceiling (v = a = 1): v = vertical progress, a = flip progress
function flipPlace(c, x, z, ry, yF, yC, v, a, s = 1) { return bodyAt(c, x, lerp(yF + HC * s, yC - HC * s, v), z, ry, Math.PI * a, s); }
const _w = new THREE.Vector3();
function facePt(c, fwd = 0.45) { c.g.updateMatrixWorld(true); return c.headG.localToWorld(_w.set(0, -0.02, fwd)); }
// sneeze: dt = time since the snap (negative = the wind-up, head back)
function sneeze(c, dt, wind = 0.45, big = 1) {
  if (dt < -wind) return;
  if (dt < 0) { const k = ease((dt + wind) / wind); c.headG.rotation.x = -0.5 * k; c.hips.rotation.x = -0.14 * k; c.setExpr('strain'); return; }
  const k = easeOutBack(clamp(dt / 0.12), 2.2), fade = Math.exp(-Math.max(0, dt - 0.15) * 3);
  c.headG.rotation.x = lerp(-0.5, 0.45, k) * fade; c.hips.rotation.x = lerp(-0.14, 0.2, k) * fade;
  if (dt < 0.6) c.setExpr('yell');
}
function stream(m, a, b, r = 1) { m.visible = true; m.position.copy(a).add(b).multiplyScalar(0.5); const d = _w.copy(b).sub(a); m.scale.set(r, d.length(), r); m.quaternion.setFromUnitVectors(V([0, 1, 0]), d.normalize()); }
let FLASH = 0, ROLL = 0;

// ---------- flowers: one instanced pool of heads, filled per frame ----------
const FL_N = 6000;
const flGeo = new THREE.DodecahedronGeometry(0.12, 0); flGeo.scale(1, 0.62, 1);
const flHeads = new THREE.InstancedMesh(flGeo, new THREE.MeshStandardMaterial({ roughness: 0.55 }), FL_N);
flHeads.frustumCulled = false; scene.add(flHeads);
const FL_COLS = ['#ff4d6d', '#ffd23f', '#ff8fab', '#f72585', '#ffffff', '#ff9f1c', '#c77dff', '#ff595e'].map(c => new THREE.Color(c));
for (let i = 0; i < FL_N; i++) flHeads.setColorAt(i, FL_COLS[(i * 7 + (i >> 3)) % FL_COLS.length]);
const flSeed = []; { const r = rng(61); for (let i = 0; i < FL_N; i++) flSeed.push([r(), r(), r(), r()]); }
let flI = 0;
function flw(x, y, z, s = 1, ry = 0) { if (flI >= FL_N) return; dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); flHeads.setMatrixAt(flI++, dummy.matrix); }
// flower mounds (green mound covered in heads)
const moundGeo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const moundMat = new THREE.MeshStandardMaterial({ color: 0x4f9a3a, roughness: 1 });
const mounds = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(moundGeo, moundMat); m.castShadow = true; m.receiveShadow = true; scene.add(m); mounds.push(m); }
let moI = 0;
function pile(x, y, z, r, h = r * 0.7, seed = 0) {
  if (moI >= mounds.length || r <= 0.02) return; const m = mounds[moI++]; m.visible = true; m.position.set(x, y, z); m.scale.set(r, h, r);
  const n = Math.round(r * r * 70);
  for (let j = 0; j < n; j++) { const [a, b, c] = flSeed[(((seed * 131 + j) % FL_N) + FL_N) % FL_N]; const th = a * Math.PI * 2, ph = Math.acos(0.15 + b * 0.85); flw(x + r * Math.sin(ph) * Math.cos(th), y + h * Math.cos(ph) + 0.02, z + r * Math.sin(ph) * Math.sin(th), 0.9 + c * 0.5, th); }
}
// a real flower (for close-ups): origin at the bottom of the stem
function makeFlower(petal = '#ff4d6d', s = 1) {
  const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6), mat('#2e8b3a')); st.position.y = 0.25; g.add(st);
  const lf = box(0.14, 0.02, 0.06, '#3fa34d', 0.07, 0.2, 0, g); lf.rotation.z = 0.5;
  const hd = new THREE.Group(); hd.position.y = 0.52; g.add(hd);
  const cc = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat('#ffd23f')); cc.position.z = 0.02; hd.add(cc);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 6), mat(petal)); p.scale.set(1, 1, 0.45); p.position.set(Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0); hd.add(p); }
  g.scale.setScalar(s); g.userData.head = hd; return g;
}

// ---------- kitchen + living room (one house interior, far from town) ----------
const KX = 400, CEIL = 3.6;
const house = new THREE.Group(); house.position.set(KX, 0, 0); scene.add(house);
makeInterior(KX + 1, 1, 22, 18);
{ box(18, 0.2, 14, '#c49a6c', 1, -0.08, 1, house, { sharp: true });                 // floor, top at 0.02
  box(18, 0.2, 14, '#fbf4e8', 1, CEIL + 0.1, 1, house, { sharp: true, emissive: '#8a7a66', emissiveIntensity: 0.5 });             // ceiling, underside at CEIL
  box(18, CEIL, 0.3, '#ffe2a8', 1, CEIL / 2, -4, house, { sharp: true });            // back wall
  box(0.3, CEIL, 14, '#ffd38a', -7, CEIL / 2, 1, house, { sharp: true }); box(0.3, CEIL, 14, '#cfe6d8', 9, CEIL / 2, 1, house, { sharp: true });
  box(0.12, CEIL, 3.5, '#e8d2a8', 1.2, CEIL / 2, -2.3, house, { sharp: true });     // half wall between kitchen and living room
  for (let x = -6.5; x < 9; x += 0.9) box(0.04, 0.02, 14, '#b3895e', x, 0.025, 1, house, { sharp: true }); // floor boards
  // kitchen: counter, upper cabinets, fridge, window, table, chairs
  box(4.6, 0.9, 0.7, '#5fa8d3', -4.0, 0.45, -3.5, house); box(4.7, 0.08, 0.8, '#eeeeee', -4.0, 0.94, -3.5, house);
  box(4.6, 0.8, 0.45, '#5fa8d3', -4.0, 2.55, -3.62, house);
  box(1.0, 2.0, 0.8, '#f1f1f1', -6.2, 1.0, -3.3, house, { roughness: 0.3 }); box(0.05, 0.5, 0.05, '#999', -5.8, 1.3, -2.88, house);
  box(1.6, 1.0, 0.06, '#9fd8ff', -1.9, 2.0, -3.84, house, { emissive: '#bfe6ff', emissiveIntensity: 0.6 }); box(1.75, 0.08, 0.1, '#ffffff', -1.9, 1.48, -3.8, house);
  box(1.8, 0.08, 1.2, '#e76f51', -1.5, 0.85, -0.9, house); for (const [x, z] of [[-2.25, -1.4], [-0.75, -1.4], [-2.25, -0.4], [-0.75, -0.4]]) box(0.08, 0.83, 0.08, '#8a5a34', x, 0.42, z, house);
  for (const x of [-2.8, -0.2]) { box(0.5, 0.06, 0.5, '#8a5a34', x, 0.5, -0.9, house); box(0.06, 0.5, 0.06, '#8a5a34', x, 0.25, -0.9, house); }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 20), new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 1 })); lamp.position.set(-3.6, CEIL - 0.03, 0.4); house.add(lamp);
  // living room: sofa, tv, rug
  box(3.0, 0.5, 0.9, '#6a4c93', 5.0, 0.3, -3.3, house); box(3.0, 0.8, 0.25, '#6a4c93', 5.0, 0.75, -3.7, house); for (const x of [3.6, 6.4]) box(0.25, 0.7, 0.9, '#5a3e80', x, 0.45, -3.3, house);
  const rug = inst('rugRound', 3.2); rug.position.set(5, 0.03, -1.2); house.add(rug);
  const plant = inst('pottedPlant', 1.6); plant.position.set(8.2, 0.02, -3.3); house.add(plant);
  box(0.9, 0.04, 0.6, '#222', 2.2, 0.0, 0, house); }
// ceiling handles everywhere except above the kitchen table
const handleGeo = new THREE.TorusGeometry(0.11, 0.025, 6, 16);
function handle(parent, x, z) { box(0.04, 1.18, 0.04, '#3d3d3d', x, CEIL - 0.59, z, parent); const r = new THREE.Mesh(handleGeo, mat('#f2c14e', { metalness: 0.4, roughness: 0.35 })); r.position.set(x, CEIL - 1.29, z); parent.add(r); }
for (const z of [-2.4, -0.9, 0.6, 2.1]) for (let x = 2.0; x < 8.6; x += 1.1) handle(house, x, z);
for (const z of [-2.0, -0.6, 0.8]) for (let x = -6.3; x < -3.6; x += 1.1) handle(house, x, z);
const stool = box(0.6, 0.34, 0.6, '#8a5a34', KX + 4.2 - 0.72 * 0.85, 0.17, 0.6, scene);
const houseLight = new THREE.PointLight(0xffe2b0, 0, 18, 1.2); houseLight.position.set(KX, 3.0, 1.5); scene.add(houseLight);

// cereal props
const cerealTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#ffcc00'; g.fillRect(0, 0, 128, 192); g.fillStyle = '#e63946'; g.fillRect(0, 0, 128, 40); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(64, 130, 44, 22, 0, 0, 7); g.fill(); g.fillStyle = '#e9a23b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(34 + (i % 5) * 15, 118 + Math.floor(i / 5) * 12, 6, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function makeCerealBox() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.12), [mat('#ffcc00'), mat('#ffcc00'), mat('#e63946'), mat('#ffcc00'), new THREE.MeshStandardMaterial({ map: cerealTex }), new THREE.MeshStandardMaterial({ map: cerealTex })]); b.position.set(0, -0.02, 0.08); b.castShadow = true; g.add(b); return g; }
function makeCarton() { const g = new THREE.Group(); box(0.2, 0.3, 0.2, '#ffffff', 0, 0, 0.08, g); box(0.21, 0.08, 0.21, '#3a86ff', 0, -0.06, 0.08, g); const top = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 4), mat('#ffffff')); top.rotation.y = Math.PI / 4; top.position.set(0, 0.21, 0.08); g.add(top); g.userData.spout = new THREE.Object3D(); g.userData.spout.position.set(0, 0.27, 0.08); g.add(g.userData.spout); return g; }
const cerealBox = makeCerealBox(), carton = makeCarton();
const bowl = new THREE.Group(); { const b = new THREE.Mesh(bowlGeo, mat('#e63946')); bowl.add(b); const m = new THREE.Mesh(chiliTopGeo, mat('#fffaf0')); m.position.y = 0.15; bowl.add(m); m.visible = false; bowl.userData.milk = m; for (let i = 0; i < 7; i++) { const p = box(0.06, 0.025, 0.06, '#e9a23b', Math.cos(i * 2.4) * 0.13, 0.17, Math.sin(i * 2.4) * 0.13, bowl); p.rotation.y = i; } }
scene.add(bowl);
const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.025, 0.06), mat('#e9a23b'), 200); bits.frustumCulled = false; scene.add(bits); let bitI = 0;
function bit(x, y, z, r = 0) { if (bitI >= 200) return; dummy.position.set(x, y, z); dummy.rotation.set(r, r * 1.7, r * 0.6); dummy.scale.setScalar(1); dummy.updateMatrix(); bits.setMatrixAt(bitI++, dummy.matrix); }
const bitSeed = []; { const r = rng(17); for (let i = 0; i < 200; i++) bitSeed.push([r(), r(), r()]); }
const milkMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.25 });
const milkStream = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 10), milkMat); scene.add(milkStream);
const cerealStream = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), new THREE.MeshStandardMaterial({ color: 0xe9a23b, transparent: true, opacity: 0.0 })); scene.add(cerealStream);
const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 28), milkMat); puddle.rotation.x = Math.PI / 2; scene.add(puddle);

// ---------- weather studio (far west) ----------
const studio = new THREE.Group(); studio.position.set(-400, 0, 0); scene.add(studio); makeInterior(-400, 3, 16, 18);
{ box(14, 0.2, 18, '#2b2d42', 0, -0.08, 3, studio, { sharp: true }); box(14, 6, 0.3, '#1d4e89', 0, 3, -3, studio, { sharp: true });
  box(14, 0.2, 18, '#20232f', 0, 6.1, 3, studio, { sharp: true });
  for (const x of [-6.8, 6.8]) box(0.3, 6, 18, '#1d4e89', x, 3, 3, studio, { sharp: true });
  box(3.5, 2.5, 0.12, '#ffffff', 0.6, 2.5, -2.8, studio);
  const s = sign(['WEATHER', 'POLLEN COUNT: 0'], 3.3, 2.3, { w: 860, h: 600, bg: '#0b6e4f', fg: '#ffffff', size: [130, 92] }); s.position.set(0.6, 2.5, -2.72); studio.add(s); }
const studioLight = new THREE.PointLight(0xffffff, 0, 16, 1.2); studioLight.position.set(-400, 3.5, 3); scene.add(studioLight);

// ---------- signs at the town line (end of main street) ----------
function signPost(lines, w, h, opts, x, z, ry, postH = 2.6) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; town.add(g);
  for (const px of [-w / 2 + 0.2, w / 2 - 0.2]) box(0.14, postH + h / 2, 0.14, '#6d4c41', px, (postH + h / 2) / 2, -0.09, g);
  box(w + 0.12, h + 0.12, 0.08, '#f4f1e8', 0, postH, -0.06, g);
  const s = sign(lines, w, h, opts); s.position.set(0, postH, 0); g.add(s); return g;
}
// "no" badge: a 3D thing behind a red ring and slash
function noBadge(thing, r = 0.5) { const g = new THREE.Group(); const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 32), mat('#ffffff')); g.add(disc); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, r * 0.1, 8, 32), mat('#d62828')); ring.position.z = 0.06; g.add(ring); const sl = box(r * 1.75, r * 0.17, 0.04, '#d62828', 0, 0, 0.08, g); sl.rotation.z = -Math.PI / 4; thing.position.z = 0.03; g.add(thing); return g; }
const noFlowers = signPost(['NO FLOWERS'], 3.0, 0.9, { w: 900, h: 270, bg: '#ffffff', fg: '#d62828', size: 150, border: '#d62828' }, 4.6, 141.5, 0);
{ const f = makeFlower('#ff4d6d', 1.05); f.position.set(0, -0.28, 0.03); const b = noBadge(f, 0.48); b.position.set(0, 3.65, 0.02); noFlowers.add(b); }
const catSign = signPost(['CAT TOWN', 'NEXT TOWN OVER'], 2.6, 1.1, { w: 780, h: 330, bg: '#2a9d8f', fg: '#ffffff', size: [120, 84] }, -4.2, 141.0, Math.PI);
// pepper sign on main street
const pepperSign = signPost(['NO PEPPER'], 2.2, 0.75, { w: 720, h: 245, bg: '#ffffff', fg: '#d62828', size: 140, border: '#d62828' }, 7.0, 60.4, -Math.PI / 2, 2.4);
function makeShaker() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 14), mat('#e8e8e8', { metalness: 0.3, roughness: 0.4 })); b.position.y = 0.04; g.add(b); const c = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#9a9a9a', { metalness: 0.6, roughness: 0.3 })); c.position.y = 0.14; g.add(c); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 14), mat('#2b2b2b')); p.position.y = 0.0; g.add(p); return g; }
{ const sh = makeShaker(); sh.scale.setScalar(2.2); sh.position.set(0, -0.25, 0.03); const b = noBadge(sh, 0.45); b.position.set(0, 3.35, 0.02); pepperSign.add(b); }
const shaker = makeShaker(), shaker2 = makeShaker(); scene.add(shaker2);
// banner over the parade route
const banner = new THREE.Group(); banner.position.set(0, 0, 47); banner.rotation.y = Math.PI; town.add(banner);
{ for (const x of [-4.6, 4.6]) box(0.16, 5.6, 0.16, '#ffffff', x, 2.8, 0, banner); const s = sign(['BIG PARADE'], 6.4, 1.1, { w: 1280, h: 220, bg: '#ff4d6d', fg: '#ffffff', size: 150 }); s.position.set(0, 4.7, 0); banner.add(s); box(6.5, 1.2, 0.06, '#ffffff', 0, 4.7, -0.05, banner); }

// ---------- animals ----------
function makeDog(col = '#c8915a') {
  const d = new THREE.Group(); box(0.42, 0.36, 0.78, col, 0, 0.5, 0, d);
  const head = new THREE.Group(); head.position.set(0, 0.82, 0.38); d.add(head);
  box(0.36, 0.34, 0.34, col, 0, 0, 0, head); box(0.2, 0.15, 0.18, '#ecd0a8', 0, -0.07, 0.22, head); box(0.08, 0.06, 0.05, '#222', 0, -0.02, 0.32, head);
  for (const s of [-1, 1]) { box(0.05, 0.07, 0.02, '#111', s * 0.09, 0.06, 0.175, head); const e = box(0.1, 0.22, 0.07, '#7a5230', s * 0.2, 0.04, -0.02, head); e.rotation.z = s * 0.25; }
  for (const [x, z] of [[-0.13, 0.27], [0.13, 0.27], [-0.13, -0.27], [0.13, -0.27]]) box(0.12, 0.34, 0.12, col, x, 0.17, z, d);
  const tail = new THREE.Group(); tail.position.set(0, 0.62, -0.38); d.add(tail); const tb = box(0.07, 0.07, 0.32, col, 0, 0.08, -0.12, tail); tb.rotation.x = 0.6;
  d.userData = { head, tail }; scene.add(d); return d;
}
const dog = makeDog();
// dog seat + seatbelt
const dogSeat = new THREE.Group(); scene.add(dogSeat);
{ box(0.9, 0.3, 1.0, '#264653', 0, 0.15, 0, dogSeat); box(0.9, 1.0, 0.2, '#264653', 0, 0.75, -0.5, dogSeat); for (const s of [-1, 1]) box(0.12, 0.45, 1.0, '#2a9d8f', s * 0.45, 0.45, 0, dogSeat);
  const b1 = box(0.48, 0.09, 0.9, '#d62828', 0, 0.78, 0.0, dogSeat); b1.rotation.x = 0.55; const b2 = box(0.48, 0.42, 0.09, '#d62828', 0, 0.62, -0.12, dogSeat);
  const bk = box(0.5, 0.12, 0.14, '#d9d9d9', 0, 0.62, 0.14, dogSeat, { metalness: 0.7, roughness: 0.3 }); bk.rotation.x = 0.55; }
function makeCat(col) { const c = new THREE.Group(); box(0.3, 0.34, 0.42, col, 0, 0.2, 0, c); const h = new THREE.Group(); h.position.set(0, 0.5, 0.12); c.add(h); box(0.3, 0.26, 0.26, col, 0, 0, 0, h);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.13, 4), mat(col)); e.position.set(s * 0.09, 0.17, 0); h.add(e); box(0.04, 0.06, 0.02, '#111', s * 0.07, 0.03, 0.135, h); }
  box(0.05, 0.04, 0.02, '#ff8fab', 0, -0.03, 0.135, h); const t = box(0.05, 0.05, 0.4, col, 0, 0.32, -0.3, c); t.rotation.x = -0.9; c.userData.head = h; c.userData.tail = t; scene.add(c); return c; }
const cats = ['#f4a261', '#6c757d', '#1d1d1d', '#ffffff', '#e9c46a'].map(makeCat);

// ---------- parade float ----------
const float = new THREE.Group(); scene.add(float);
{ box(3.2, 0.7, 5.0, '#ff8fab', 0, 0.55, 0, float); box(3.3, 0.2, 5.1, '#ffffff', 0, 0.95, 0, float); for (const [x, z] of [[-1.3, 1.8], [1.3, 1.8], [-1.3, -1.8], [1.3, -1.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.25, 14), mat('#222')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.3, z); float.add(w); }
  const m = new THREE.Mesh(moundGeo, moundMat); m.position.set(0, 1.05, 0.9); m.scale.set(1.45, 1.2, 1.7); float.add(m);
  const n = 360, fi = new THREE.InstancedMesh(flGeo, new THREE.MeshStandardMaterial({ roughness: 0.55 }), n); const r = rng(5);
  for (let j = 0; j < n; j++) { const th = r() * Math.PI * 2, ph = Math.acos(0.1 + r() * 0.9); dummy.position.set(1.45 * Math.sin(ph) * Math.cos(th), 1.07 + 1.2 * Math.cos(ph), 0.9 + 1.7 * Math.sin(ph) * Math.sin(th)); dummy.rotation.set(0, th, 0); dummy.scale.setScalar(1.1 + r() * 0.6); dummy.updateMatrix(); fi.setMatrixAt(j, dummy.matrix); fi.setColorAt(j, FL_COLS[j % FL_COLS.length]); }
  float.add(fi); }
const parkedCars = [inst('sedan', 1.6), inst('taxi', 1.6)]; for (const c of parkedCars) scene.add(c);

// ---------- ceremony props ----------
const stage = new THREE.Group(); town.add(stage); stage.position.set(0, 0, 9.4);
{ box(5.0, 0.5, 2.6, '#c0392b', 0, 0.25, 0, stage); box(5.1, 0.08, 2.7, '#f4f1e8', 0, 0.52, 0, stage); for (let i = 0; i < 7; i++) box(0.7, 0.42, 0.06, i % 2 ? '#ffffff' : '#1d4e89', -2.1 + i * 0.7, 0.25, 1.32, stage); }
function makeTissue() { const g = new THREE.Group(); box(0.62, 0.32, 0.36, '#8ecae6', 0, 0.16, 0, g); box(0.5, 0.04, 0.24, '#5fa8d3', 0, 0.33, 0, g); const tf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), mat('#ffffff')); tf.position.y = 0.4; tf.scale.set(1.2, 1, 0.8); g.add(tf); scene.add(g); return g; }
const tissues = []; for (let i = 0; i < 14; i++) tissues.push(makeTissue());
const medal = new THREE.Group();
{ const r1 = box(0.07, 0.36, 0.02, '#1d4e89', -0.06, 0.16, 0, medal); r1.rotation.z = -0.35; const r2 = box(0.07, 0.36, 0.02, '#d62828', 0.06, 0.16, 0, medal); r2.rotation.z = 0.35;
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 24), mat('#f2c14e', { metalness: 0.7, roughness: 0.25, emissive: '#6b4a00', emissiveIntensity: 0.3 })); d.rotation.x = Math.PI / 2; d.position.set(0, -0.04, 0.02); medal.add(d); }
const medalFlower = makeFlower('#ff4d6d', 0.55); medalFlower.position.set(0.11, -0.3, 0.06); medalFlower.rotation.z = 0.35; medal.add(medalFlower);
const pinFlower = makeFlower('#ff4d6d', 0.55);
const sniffFlower = makeFlower('#ff8fab', 1.0); scene.add(sniffFlower);

// ---------- cast ----------
const cerealGuy = makeChar({ name: 'cerealGuy', shirt: '#5b8def', sleeve: '#5b8def', pants: '#9ad1d4', stripe: '#ffffff', hair: '#5b3a1e', hairStyle: 'spiky', expr: 'shock', skin: '#f1c27d', shoes: '#7a4a2a' });
const sneezer = makeChar({ name: 'sneezer', shirt: '#ff8fab', pants: '#4a4e69', hair: '#b5651d', hairStyle: 'bun', expr: 'smile', skin: '#ffdbac' });
const grandma = makeChar({ name: 'grandma', shirt: '#9b5de5', pants: '#4a4e69', hair: '#cfcfcf', hairStyle: 'bun', expr: 'deadpan', skin: '#f3c79f', glasses: true });
const dad = makeChar({ name: 'dad', shirt: '#06d6a0', pants: '#3d5a80', hair: '#1d1d1d', expr: 'smile', skin: '#8d5524' });
const girl = makeChar({ name: 'girl', shirt: '#ffd166', pants: '#ef476f', hair: '#5b3a1e', hairStyle: 'bun', expr: 'happy', skin: '#c68642' });
const officer = makeChar({ name: 'officer', shirt: '#1d3557', sleeve: '#1d3557', pants: '#1d3557', hat: 'cap', hatColor: '#1d3557', hair: '#3b2b20', expr: 'smug', skin: '#e0ac69', faceExtra: { mustache: true } });
const weatherLady = makeChar({ name: 'weatherLady', shirt: '#ffb703', pants: '#1d3557', hair: '#a52a2a', hairStyle: 'bun', expr: 'grin', skin: '#f1c27d' });
const omar = makeChar({ name: 'omar', shirt: '#f4f4f4', sleeve: '#f4f4f4', pants: '#f4f4f4', stripe: '#8ecae6', hair: '#1d1d1d', expr: 'smile', skin: '#c68642', shoes: '#8ecae6' });
const mayor = makeChar({ name: 'mayor', shirt: '#2b2d42', sleeve: '#2b2d42', pants: '#2b2d42', sash: '#d62828', hat: 'tophat', hair: '#7f7f7f', expr: 'grin', skin: '#f3c79f', faceExtra: { mustache: true } });
const band = [
  makeChar({ name: 'drummer', shirt: '#d62828', sleeve: '#d62828', pants: '#ffffff', hat: 'band', instrument: 'drum', expr: 'happy', skin: '#e0ac69' }),
  makeChar({ name: 'trumpeter', shirt: '#d62828', sleeve: '#d62828', pants: '#ffffff', hat: 'band', instrument: 'trumpet', expr: 'grin', skin: '#ffdbac' }),
  makeChar({ name: 'tuba', shirt: '#d62828', sleeve: '#d62828', pants: '#ffffff', hat: 'band', instrument: 'tuba', expr: 'happy', skin: '#8d5524' }),
  makeChar({ name: 'drummer2', shirt: '#d62828', sleeve: '#d62828', pants: '#ffffff', hat: 'band', instrument: 'drum', expr: 'grin', skin: '#f1c27d' }),
];
const KID = 0.78;
// Omar's bubble suit: collar, air tank and a glass dome on his head
const helmetMat = new THREE.MeshStandardMaterial({ color: 0xd8f3ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false });
function makeDome() { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), helmetMat); s.renderOrder = 2; g.add(s); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); hl.scale.set(0.5, 1, 0.3); hl.position.set(-0.24, 0.24, 0.38); g.add(hl); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 28), mat('#8ecae6')); rim.rotation.x = Math.PI / 2; rim.position.y = -0.3; g.add(rim); return g; }
const dome = makeDome(); dome.position.set(0, 0.05, 0); omar.headG.add(dome);
const heldDome = new THREE.Group(); { const d = makeDome(); d.position.set(0, -0.25, 0.32); heldDome.add(d); }
const flyDome = makeDome(); scene.add(flyDome);
{ const tank = box(0.4, 0.6, 0.22, '#8ecae6', 0, 0.45, -0.32, omar.hips); }
omar.hips.add(medal); medal.position.set(0, 0.5, 0.235);
// the parade crowd: sidewalk spots (x, z, facing) and where each lands after the big sneeze
const SPOTS = []; for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1; SPOTS.push([side * (4.5 + ((i >> 1) % 2) * 0.6), 27 + (i >> 1) * 2.6, side > 0 ? -Math.PI / 2 : Math.PI / 2]); }
const PILES = []; for (let k = 0; k < 6; k++) for (const s of [-1, 1]) PILES.push([s * 6.5, 27.5 + k * 4, 0.95 + ((k * 7 + (s > 0 ? 3 : 0)) % 4) * 0.08]);
const PLAZA_PILES = []; for (let k = 0; k < 9; k++) { const a = Math.PI + (k - 4) * 0.42; PLAZA_PILES.push([Math.sin(a) * 9.5, Math.cos(a) * 9.5 + 0, 1.3]); }
const BAND_POS = [[-1.2, 30.4], [1.2, 30.4], [-1.2, 32.2], [1.2, 32.2]];
const FLOAT_POS = [0, 36.2];
const LAMP = [Math.sin(0.2) * 15.6, Math.cos(0.2) * 15.6]; // plaza lamp at the mouth of main street

// ---------- town gravity: height (m) of everything not bolted down, as a pure function of t ----------
const YOYO0 = 41.58, YOYO_P = 0.46, YOYO_TOP = YOYO0 + YOYO_P * 5.5; // last bounce peaks at ~44.11 and never comes down
function townH(t) {
  if (t < 38.3) return 0;
  if (t < 39.95) return 32 * Math.pow(clamp((t - 38.3) / 1.3), 2);            // "the parade fell into the sky"
  if (t < YOYO0) return 32 * (1 - Math.pow(clamp((t - 39.95) / 0.75), 2));    // "it fell back down" (lands 40.7)
  if (t < YOYO_TOP) return 3.4 * Math.pow(Math.sin(Math.PI * (t - YOYO0) / YOYO_P), 2); // up, down, up, down
  if (t < 55.0) { const a = t - YOYO_TOP; return Math.min(140, 3.4 + 0.45 * a + (t > 45.4 ? 1.9 * Math.pow(t - 45.4, 2) : 0)); } // odd number: stays up
  if (t < 56.4) return 140;
  if (t < 65.4) return 34 * (1 - Math.pow(clamp((t - 56.4) / 0.56), 2));     // slammed back down (lands 56.96)
  return 30 * Math.pow(clamp((t - 65.4) / 1.2), 2);                           // final achoo
}
// time since the latest landing (for squash), or -1
function landAge(t) {
  let L = -1; const add = x => { if (t >= x) L = x; };
  add(40.7); for (let n = 0; n < 6; n++) add(YOYO0 + n * YOYO_P); add(56.96);
  return L < 0 ? -1 : t - L;
}
const DEL = []; { const r = rng(91); for (let i = 0; i < 40; i++) DEL.push([r() * 0.2, 0.8 + r() * 0.4, r(), r()]); }
// a falling townsperson: base spot (x, z, ry), gravity state at (t - delay)
function fallChar(c, i, x, y0, z, ry, t, s = 1, flip = true) {
  const [d, amp, sp] = DEL[i % 40], tt = t - d, h = townH(tt) * amp, ang = flip ? Math.PI * ease(h / 6) * (sp < 0.5 ? 1 : -1) : 0;
  bodyAt(c, x + Math.sin(tt * 0.7 + i) * Math.min(1, h / 8) * 0.8, y0 + HC * s + h, z, ry + Math.min(1, h / 10) * Math.sin(tt * 0.9 + i) * 1.2, ang, s);
  if (h > 0.3) { floaty(c, t + i * 0.7, 1); c.setExpr(sp < 0.33 ? 'shock' : sp < 0.66 ? 'yell' : 'nervous'); }
  else { const la = landAge(tt); if (la >= 0 && la < 0.8) squash(c, la, 0.18); }
  return h;
}
function townFolk(t, n = 16) { for (let i = 0; i < n; i++) { const [x, z, ry] = SPOTS[i]; const c = crowd[i]; c.setExpr(['smile', 'happy', 'grin'][i % 3]); fallChar(c, i, x, 0.16, z, ry, t); if (townH(t - DEL[i][0]) < 0.3) { c.headG.rotation.y = Math.sin(t * 1.3 + i) * 0.25; c.armR.rotation.z = 0.15 + Math.sin(t * 2 + i) * 0.1; } } }
function paradeBand(t, march = true) {
  for (let i = 0; i < 4; i++) { const c = band[i]; const [x, z] = BAND_POS[i]; const h = fallChar(c, 20 + i, x, 0.06, z, Math.PI, t); if (h < 0.3 && march) walk(c, t * 7 + i, 0.5); }
}
function paradeFloat(t, mayorOn = true) {
  const [d, amp] = DEL[30]; const tt = t - d, h = townH(tt) * amp; float.visible = true;
  float.position.set(FLOAT_POS[0], 0.06 + h, FLOAT_POS[1]); float.rotation.set(Math.min(1, h / 12) * 0.5 * Math.sin(tt * 0.8), Math.PI, Math.min(1, h / 12) * 0.6 * Math.sin(tt * 0.6));
  const la = landAge(tt); if (h < 0.3 && la >= 0 && la < 0.8) float.position.y += -Math.abs(settle(la, 14, 6)) * 0.15;
  if (mayorOn) { const m = mayor; const mh = townH(t - DEL[31][0]) * DEL[31][1]; bodyAt(m, FLOAT_POS[0], 1.06 + HC + mh, FLOAT_POS[1] - 1.6, Math.PI, Math.PI * ease(mh / 6), 1); if (mh > 0.3) { floaty(m, t, 1); m.setExpr('shock'); } else { m.setExpr('grin'); m.armR.rotation.z = 2.5 + Math.sin(t * 6) * 0.35; const la2 = landAge(t - DEL[31][0]); if (la2 >= 0 && la2 < 0.8) squash(m, la2, 0.18); } }
  for (let k = 0; k < 2; k++) { const car = parkedCars[k]; car.visible = true; const [dd, aa] = DEL[33 + k]; const hh = townH(t - dd) * aa; car.position.set(k ? -3.0 : 3.0, 0.06 + hh, k ? 41.0 : 45.5); car.rotation.set(Math.min(1, hh / 15) * 0.8 * Math.sin(t + k), k ? 0 : Math.PI, Math.min(1, hh / 15) * 0.7); }
}
function streetFlowers(t, n = 500) {
  for (const [x, z, r] of PILES) pile(x, 0.16, z, r, r * 0.75, Math.round(z * 3 + x));
  for (let j = 0; j < n; j++) { const [a, b, c, d] = flSeed[3000 + j]; const tt = t - c * 0.3, h = townH(tt) * (0.7 + d * 0.8);
    const x = -6 + a * 12 + Math.sin(tt * 1.3 + j) * Math.min(1, h / 5) * 1.5, z = 24 + b * 24; flw(x, 0.1 + h + Math.sin(tt * 2 + j) * Math.min(0.5, h / 10), z, 1.0 + d * 0.4, j + tt * Math.min(3, h)); }
}
function plazaFlowers() { for (const [x, z, r] of PLAZA_PILES) pile(x, 0.04, z, r, r * 0.7, Math.round(x * 5 + z)); }

// ---------- the opening cereal guy (hook + loop target) ----------
const CG = [KX - 1.5, -1.65];    // where he stands (x, z)
const HOOK_CAM = [[KX + 1.1, 1.2, 4.6], [KX + 0.8, 1.25, 4.1], [KX - 1.45, 1.35, -1.2], [KX - 1.45, 1.35, -1.2]];
function kitchenSet() { setTOD('interior', V([KX, 0, 0])); houseLight.intensity = 26; }
// he is standing on the ceiling, still holding the cereal and the milk, pouring milk "up" into his bowl
function cerealCeiling(lt, pour = 1) {
  const c = cerealGuy; flipPlace(c, CG[0], CG[1], 0, 0.02, CEIL, 1, 1); c.setExpr('shock');
  c.headG.rotation.z = Math.sin(lt * 2.1) * 0.08; c.headG.rotation.y = Math.sin(lt * 1.3) * 0.15;
  c.armR.rotation.set(-1.1 + Math.sin(lt * 1.7) * 0.06, 0, 0.15); c.hold(cerealBox, 'R'); cerealBox.rotation.set(0.2, 0, 0.1);
  c.armL.rotation.set(-1.25, 0, -0.25); c.hold(carton, 'L'); carton.rotation.set(0, 0, 1.6 * pour);
  bowl.visible = true; bowl.position.set(CG[0] + 0.25, CEIL, CG[1] + 0.75); bowl.rotation.set(Math.PI, 0, 0); bowl.userData.milk.visible = true;
  ceilingMess(1);
  if (pour > 0) { c.g.updateMatrixWorld(true); const a = carton.userData.spout.getWorldPosition(new THREE.Vector3()); const b = V([bowl.position.x, CEIL - 0.12, bowl.position.z]); stream(milkStream, a, b, 1); }
}
// cereal and milk on the ceiling (k = how much has landed)
function ceilingMess(k, milk = 1) {
  const n = Math.round(60 * k); for (let i = 0; i < n; i++) { const [a, b, c] = bitSeed[i]; const ang = a * 6.28, r = 0.25 + b * 0.9; bit(CG[0] + 0.25 + Math.cos(ang) * r, CEIL - 0.015, CG[1] + 0.75 + Math.sin(ang) * r * 0.7, c * 6); }
  if (milk > 0) { puddle.visible = true; puddle.position.set(CG[0] + 0.45, CEIL - 0.008, CG[1] + 0.85); puddle.scale.set(0.55 * milk, 0.4 * milk, 1); }
}
function hook(lt) { kitchenSet(); cerealCeiling(lt); }

function frameReset(t) {
  flI = 0; moI = 0; bitI = 0; FLASH = 0; ROLL = 0; HANDHELD = 1;
  for (const m of mounds) m.visible = false;
  for (const o of [stool, shaker2, bowl, milkStream, cerealStream, puddle, dog, dogSeat, float, flyDome, sniffFlower, ...cats, ...tissues, ...parkedCars]) o.visible = false;
  dome.visible = true; medal.visible = false; medalFlower.visible = false;
  houseLight.intensity = 0; studioLight.intensity = 0; bowl.userData.milk.visible = false; sniffFlower.scale.setScalar(1);
}
function afterShot(t) {
  moon.position.copy(camera.position).add(V(-380, 460, -1050)); sunDisk.position.copy(camera.position).add(V(-700, 90, -900));
  if (ROLL) camera.rotateZ(ROLL);
  { const a = flHeads.instanceMatrix.array, cp = camera.position; for (let i = 0; i < flI; i++) { const o = i * 16; if ((a[o + 12] - cp.x) ** 2 + (a[o + 13] - cp.y) ** 2 + (a[o + 14] - cp.z) ** 2 < 1.44) for (let j = 0; j < 15; j++) a[o + j] = 0; } }
  flHeads.count = flI; flHeads.instanceMatrix.needsUpdate = true; bits.count = bitI; bits.instanceMatrix.needsUpdate = true;
}
function postDraw() { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
const specials = [noFlowers, catSign, pepperSign, banner, stage];

// Omar hugging the plaza lamppost upside down (his feet point at the sky); free = 0..1 how far his right arm has let go
function omarHug(t, free = 0, s = KID, face = null) {
  const c = omar, ry = face !== null ? face : Math.PI + Math.sin(t * 1.1) * 0.08, feet = 3.55 + Math.sin(t * 2.3) * 0.03;
  c.at(LAMP[0] - 0.5 * s, feet, LAMP[1] + 0.25 * s, ry); c.g.rotation.z = Math.PI + Math.sin(t * 1.7) * 0.04; c.g.scale.setScalar(s);
  c.armL.rotation.set(-2.6, 0, 0.9); c.armR.rotation.set(lerp(-2.7, -1.4, free), 0, lerp(-0.2, -0.7, free));
  c.legL.rotation.x = 0.3 + Math.sin(t * 5.1) * 0.35; c.legR.rotation.x = 0.3 - Math.sin(t * 5.1) * 0.35;
}
const _op = new THREE.Vector3();
function omarHead() { omar.g.updateMatrixWorld(true); return omar.headG.getWorldPosition(_op).clone(); }
function camRel(p, a0, a1, l0, l1, u, fov, sh = 0, t = 0) { const f = q => [p.x + q[0], p.y + q[1], p.z + q[2]]; cam(f(a0), f(a1), f(l0), f(l1), u, fov, sh, t); }
function ceremonyCrowd(t, rise = 0) { for (let i = 0; i < 10; i++) { const c = crowd[20 + i]; const x = (i % 2 ? 1 : -1) * (3.0 + (i >> 1) * 0.9), z = 11.4 + (i % 3) * 0.6; const h = rise ? townH(t - DEL[i][0]) * DEL[i][1] : 0; bodyAt(c, x, 0.04 + HC + h, z, Math.PI, Math.PI * ease(h / 6) * (i % 2 ? 1 : -1)); if (h > 0.3) { floaty(c, t + i, 1); c.setExpr('shock'); } else { c.setExpr(i % 3 ? 'happy' : 'grin'); armsUp(c, t + i, 0.6); if (i % 2) c.armL.rotation.z = -0.3; } } }
function tissueTower(t, n = 14, rise = 0, pop0 = -99) {
  for (let i = 0; i < n; i++) { const k = easeOutBack(clamp((t - pop0 - i * 0.09) / 0.25)); if (k <= 0) continue; const b = tissues[i]; b.visible = true;
    const h = rise ? townH(t - DEL[i + 5][0]) * DEL[i + 5][1] * (1 + i * 0.05) : 0; b.position.set(1.75 + Math.sin(i * 1.7) * 0.05, 0.56 + i * 0.335 + h, 9.3); b.rotation.set(h * 0.05 * Math.sin(i), Math.sin(i * 2.3) * 0.15 + h * 0.08, 0); b.scale.setScalar(k); }
}
function ceremonyPlace(t) { place(omar, 0.55, 0.56, 9.5, 0, KID); dome.visible = false; medal.visible = true; place(mayor, -0.85, 0.56, 9.4, 0.25); }


// ---------- the parade street as one call (every town-wide shot) ----------
function paradeSet(t, o = {}) { setTOD('day', V([0, 0, 30])); banner.visible = true; townFolk(t); paradeBand(t, o.march !== false); paradeFloat(t); streetFlowers(t, o.fl || 400); plazaFlowers(); }
const _hp = new THREE.Vector3();
function headOf(c) { c.g.updateMatrixWorld(true); return c.headG.getWorldPosition(_hp).clone(); }

const PUNCH = [2.3, 6.5, 9.18, 11.56, 22.92, 27.08, 33.42, 38.14, 45.68, 50.12, 54.34, 55.42, 56.96, 60.6, 64.0];
const SHOTS = [
  /* 1. HOOK: low three-quarter view of the cereal guy standing on his own kitchen ceiling, milk pouring up */
  { s: 0, e: 1.5, f(lt, u, t) { hook(lt); HANDHELD = clamp(lt / 1.5); fx.pop(0.45, 'WHOA!', cerealGuy, { size: 0.9 }); cam(HOOK_CAM[0], HOOK_CAM[1], HOOK_CAM[2], HOOK_CAM[3], u, 50); } },
  /* 2. "every time someone sneezes, gravity flips": street-level, camera faces the sneezer, tilts up as she and two passers-by rise */
  { s: 1.5, e: 3.44, f(lt, u, t) { setTOD('day', V([-4, 0, 52])); crowdStreet(t, 60, 110);
    const fall = clamp((t - 2.3) / 1.1), v = fall * fall * 7;
    bodyAt(sneezer, -4.7, 0.16 + HC + v, 52, Math.PI / 2 + 0.25, Math.PI * ease(fall * 1.6)); sneeze(sneezer, t - 2.0, 0.4); if (fall > 0) { floaty(sneezer, t, 1); sneezer.setExpr('shock'); } else if (t < 1.6) sneezer.setExpr('nervous');
    [crowd[20], crowd[21]].forEach((c, i) => { const f2 = clamp((t - 2.38 - i * 0.1) / 1.1); bodyAt(c, -5.2 + i * 0.2, 0.16 + HC + f2 * f2 * 7, 49.8 + i * 4.4, Math.PI / 2 + (i ? 0.4 : -0.3), Math.PI * ease(f2 * 1.6) * (i ? -1 : 1)); if (f2 > 0) { floaty(c, t + i, 1); c.setExpr('shock'); } else c.setExpr(i ? 'smile' : 'happy'); });
    clearNear(-4.7, 52, 5);
    fx.sound(2.0, 'ACHOO!', sneezer, { size: 0.8 }); fx.speedLines(2.35, null, { dur: 0.55 }); fx.pop(2.7, 'FLIP!', V([-4.7, 4.2, 52]), { size: 0.9 });
    cam([-0.6, 1.25, 52.6], [-0.9, 1.25, 52.3], [-4.7, 1.55, 52.0], [-4.7, lerp(1.55, 5.0, ease(fall)), 52.0], u, 50); } },
  /* 3a. "See this guy?": push in from the right on the ceiling guy */
  { s: 3.44, e: 4.6, f(lt, u, t) { hook(t); cam([KX + 0.7, 1.25, 4.9], [KX - 0.3, 1.45, 3.3], [KX - 1.45, 1.45, -1.2], [KX - 1.45, 1.5, -1.2], u, 44); } },
  /* 3b. flashback: pouring on the floor, sneeze, falls UP and lands on the ceiling */
  { s: 4.6, e: 5.86, f(lt, u, t) { kitchenSet(); const c = cerealGuy; const snap = 4.95, k = clamp((t - snap - 0.12) / 0.55);
    flipPlace(c, CG[0], CG[1], 0, 0.02, CEIL, k * k, ease(k * 1.15)); if (k >= 1) squash(c, t - snap - 0.67, 0.22);
    c.setExpr(t < snap - 0.35 ? 'smile' : 'shock'); sneeze(c, t - snap, 0.35); if (k > 0 && k < 1) floaty(c, t, 0.6);
    const pour = k <= 0; c.armR.rotation.set(-1.15, 0, 0.1); c.hold(cerealBox, 'R'); cerealBox.rotation.set(0, 0, pour ? 2.0 : 0.3);
    c.armL.rotation.set(-0.5, 0, -0.15); c.hold(carton, 'L'); carton.rotation.set(0, 0, 0);
    const bk = clamp((t - snap - 0.2) / 0.55), by = lerp(0.89, CEIL, bk * bk); bowl.visible = true; bowl.position.set(CG[0] + 0.25, by, CG[1] + 0.75); bowl.rotation.set(Math.PI * ease(bk * 1.2), 0, 0);
    if (pour) { c.g.updateMatrixWorld(true); const a = cerealBox.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 14; i++) { const ph = ((t * 2.2 + i / 14) % 1); bit(lerp(a.x + 0.15, bowl.position.x, ph), lerp(a.y - 0.05, 1.05, ph * ph), lerp(a.z, bowl.position.z, ph), i + t * 5); } }
    else { for (let i = 0; i < 40; i++) { const [a, b, cc] = bitSeed[i]; const kk = clamp((t - snap - 0.15 - a * 0.15) / 0.5); const ang = a * 6.28, r = 0.25 + b * 0.9; bit(CG[0] + 0.25 + Math.cos(ang) * r * kk, lerp(1.05, CEIL - 0.015, kk * kk), CG[1] + 0.75 + Math.sin(ang) * r * 0.7 * kk, cc * 6 + kk * 3); } }
    fx.sound(snap, 'ACHOO!', c, { size: 0.75 }); fx.speedLines(snap + 0.15, null, { dur: 0.5 }); fx.impact(snap + 0.7, [CG[0], CEIL - 0.05, CG[1]], { kind: 'dust', size: 0.7 });
    cam([KX + 1.6, 1.6, 4.6], [KX + 1.0, 1.75, 4.9], [KX - 1.45, 1.75, -1.5], [KX - 1.45, 1.75, -1.5], u, 50); } },
  /* 3c. "and so is his milk": camera low and tilting up the stream; the splat spreads over the ceiling */
  { s: 5.86, e: 8.51, f(lt, u, t) { kitchenSet(); cerealCeiling(t, clamp((lt - 0.4) / 0.3)); const mk = clamp((lt - 0.95) / 1.0); puddle.scale.set(0.55 * mk + 0.01, 0.4 * mk + 0.01, 1);
    fx.impact(6.8, [bowl.position.x, CEIL - 0.03, bowl.position.z], { kind: 'splat', color: '#fffaf0', normal: [0, -1, 0], size: 0.8, stay: 2 }); fx.pop(6.85, 'SPLAT!', V([bowl.position.x, 2.6, bowl.position.z]), { size: 0.9 });
    cam([KX + 0.6, 0.9, 4.0], [KX - 0.4, 1.0, 3.7], [KX - 1.1, 0.85, -0.6], [KX - 1.0, lerp(0.9, 1.2, ease(lt / 2.6)), -0.5], u, 54); } },
  /* 4a. living room: the family hangs from the ceiling handles like subway riders (dolly along the row) */
  { s: 8.51, e: 10.5, f(lt, u, t) { kitchenSet();
    const fam = [[grandma, -2.4, 0.02, 1], [dad, -0.9, 0.02, 1], [girl, 0.6, 0.36, 0.85]];
    fam.forEach(([c, z, y, sc], i) => { place(c, KX + 4.2 - 0.72 * sc, y, z, 0, sc); c.armR.rotation.set(0, 0, 2.9 + Math.sin(t * 1.9 + i) * 0.03); c.headG.rotation.y = Math.sin(t * 1.4 + i * 2) * 0.25; c.armL.rotation.x = Math.sin(t * 1.1 + i) * 0.1; c.g.rotation.z = Math.sin(t * 1.9 + i * 0.3) * 0.04; });
    stool.visible = true; grandma.setExpr('deadpan'); dad.setExpr('smile'); girl.setExpr('happy');
    for (const [c, z] of [[grandma, -2.4], [dad, -0.9], [girl, 0.6]]) fx.sparkles(9.18, [KX + 4.2 - 0.72, 2.3, z], { size: 0.45, color: '#ffe066', n: 6 });
    cam([KX + 6.6, 1.2, 5.9], [KX + 6.0, 1.5, 3.2], [KX + 4.0, 1.7, -1.4], [KX + 4.0, 1.7, -0.4], u, 52); } },
  /* 4b. the dog buckled into his own seat: eye-level, click on the buckle */
  { s: 10.5, e: 12.45, f(lt, u, t) { setTOD('day', V([-7, 0, 52])); crowdStreet(t, 70, 120);
    dogSeat.visible = true; dogSeat.position.set(-6.6, 0.16, 52); dogSeat.rotation.y = Math.PI / 2;
    dog.visible = true; dog.position.set(-6.6, 0.16 + 0.12, 52.05); dog.rotation.y = Math.PI / 2; dog.userData.tail.rotation.y = Math.sin(t * 14) * 0.6; dog.userData.head.rotation.z = Math.sin(t * 2.2) * 0.15; dog.userData.head.rotation.y = lt > 1.1 ? 0.5 * ease((lt - 1.1) / 0.3) : 0;
    clearNear(-6.6, 52, 4);
    fx.sound(11.56, 'CLICK!', dog, { size: 0.8, source: 'center' });
    cam([-2.6, 1.0, 53.9], [-3.4, 0.95, 53.6], [-6.6, 0.75, 52.0], [-6.6, 0.8, 52.0], u, 42); } },
  /* 5a. pepper is against the law: officer with the confiscated shaker under the NO PEPPER sign */
  { s: 12.45, e: 13.95, f(lt, u, t) { setTOD('day', V([5, 0, 60])); pepperSign.visible = true;
    place(officer, 5.9, 0.16, 62.0, -Math.PI / 2 - 0.5); officer.setExpr('smug'); officer.armR.rotation.set(-1.3 + Math.sin(t * 3) * 0.05, 0, 0.1); officer.hold(shaker, 'R'); shaker.position.set(0, -0.05, 0.08); shaker.scale.setScalar(1.6);
    officer.armL.rotation.set(0, 0, -lerp(0.2, 2.3, easeInOutBack(clamp((lt - 0.35) / 0.5)))); officer.headG.rotation.y = 0.4;
    fx.sound(13.35, 'TWEET!', officer, { size: 0.8 });
    cam([-0.3, 1.5, 62.6], [0.4, 1.7, 62.2], [6.9, 1.9, 61.3], [6.9, 2.0, 61.3], u, 50); } },
  /* 5b. cats live in the next town over: the cat-town sign with its cats, meows */
  { s: 13.95, e: 15.72, f(lt, u, t) { setTOD('day', V([0, 0, 145])); catSign.visible = true;
    cats.forEach((c, i) => { c.visible = true; c.position.set(-6.2 + i * 1.0, 0, 140.2 + (i % 2) * 0.5); c.rotation.y = Math.PI + (i - 2) * 0.2; c.userData.tail.rotation.z = Math.sin(t * 3 + i) * 0.4; c.userData.head.rotation.z = Math.sin(t * 2 + i * 1.3) * 0.2; c.scale.setScalar(1.7); });
    fx.sound(14.4, 'MEOW!', cats[1], { size: 0.8, source: 'mouth' }); fx.sound(15.0, 'MEOW!', cats[3], { size: 0.7, source: 'mouth' });
    FOCUS = V([-4.2, 2.0, 141]); cam([-4.2, 1.6, 132.9], [-4.2, 1.6, 133.3], [-4.2, 1.0, 141], [-4.2, 1.0, 141], u, 50); } },
  /* 6. the weather report is just the pollen count: studio, yellow pollen drifting past the board */
  { s: 15.72, e: 18.3, f(lt, u, t) { setTOD('interior', V([-400, 0, 0])); studioLight.intensity = 30;
    place(weatherLady, -401.7, 0.02, -2.0, 0.45); weatherLady.setExpr('grin'); weatherLady.armL.rotation.set(0, 0, -lerp(0.2, 1.7, easeInOutBack(clamp((lt - 0.3) / 0.5)))); weatherLady.headG.rotation.y = lt > 1.5 ? -0.5 : 0;
    fx.weather('snow', { density: 0.35, color: '#ffd93b' }); fx.sparkles(17.3, [-398.9, 3.2, -2.4], { size: 0.5, color: '#ffe066', n: 8 });
    cam([-400.2, 2.0, 7.6], [-400.2, 2.0, 7.1], [-400.2, 1.95, -2.4], [-400.2, 1.95, -2.4], u, 50); } },
  /* 7. one rule: no flowers (slow push-in on the sign, buzzer rings) */
  { s: 18.3, e: 21.5, f(lt, u, t) { setTOD('day', V([4, 0, 141])); noFlowers.visible = true; catSign.visible = true;
    fx.rings(20.12, [4.6, 3.65, 141.3], { size: 0.8, color: '#ff3b30', n: 3 }); fx.pop(20.15, 'NO!', V([4.6, 5.0, 141.4]), { size: 0.9, color: '#ff3b30' });
    cam([3.2, 2.2, 150.5], [4.0, 2.6, 147.6], [4.6, 2.3, 141.5], [4.6, 2.4, 141.5], u, 50); } },
  /* 8. "My name is Omar, and I'm allergic to everything": medium close-up, waves, then a cat and pepper orbit him */
  { s: 21.5, e: 24.4, f(lt, u, t) { setTOD('day', V([5, 0, 74])); place(omar, 5.0, 0.16, 74, -Math.PI / 2 + 0.35, KID);
    const wv = lt < 1.0 ? Math.sin(lt * 12) : 0; omar.armR.rotation.set(0, 0, lt < 1.1 ? 2.6 + wv * 0.3 : 0.2); omar.setExpr(lt < 1.3 ? 'happy' : 'nervous');
    if (lt > 1.3) { const k = clamp((lt - 1.3) / 1.4); const pk = easeOutBack(k); const a1 = t * 1.6, a2 = a1 + Math.PI; const ct = cats[1]; ct.visible = true; ct.position.set(5.0 + Math.cos(a1) * 1.0, 0.7 + Math.sin(t * 3) * 0.1, 74 + Math.sin(a1) * 1.2); ct.rotation.set(0, -a1, 0.3); ct.scale.setScalar(0.7 * pk); shaker2.visible = true; shaker2.position.set(5.0 + Math.cos(a2) * 1.2, 1.75 + Math.sin(t * 3 + 1) * 0.1, 74 + Math.sin(a2) * 1.2); shaker2.rotation.set(0.4, 0, Math.sin(t * 4) * 0.5); shaker2.scale.setScalar(1.8 * pk); omar.g.position.x += Math.sin(t * 40) * 0.01 * k; crossArms(omar); }
    fx.pop(22.95, 'EEK!', omar, { size: 0.7 }); fx.stars(22.9, [5.0, 1.0, 74], { size: 0.5, n: 5, color: '#ffd23f' });
    cam([0.4, 1.3, 77.4], [1.2, 1.35, 77.0], [5.0, 1.0, 74], [5.0, 1.05, 74], u, 50); } },
  /* 9a. bubble suit since birth: knock knock on the dome (close, from his front) */
  { s: 24.4, e: 26.6, f(lt, u, t) { setTOD('day', V([5, 0, 74])); place(omar, 5.0, 0.16, 74, -Math.PI / 2 + 0.25, KID); omar.setExpr('smug');
    const kn = Math.max(0, Math.sin(t * 10)) * (lt > 0.4 && lt < 1.6 ? 1 : 0); omar.armR.rotation.set(-2.4 - kn * 0.12, 0, 0.55); omar.headG.rotation.y = Math.sin(t * 1.2) * 0.15;
    fx.pop(25.29, 'KNOCK!', omar, { size: 0.65, side: -1 }); fx.pop(25.92, 'KNOCK!', omar, { size: 0.65, side: 1 });
    cam([2.5, 1.15, 75.4], [3.0, 1.15, 75.1], [5.0, 1.4, 74], [5.0, 1.42, 74], u, 40); } },
  /* 9b. most dangerous kid in town: the sidewalk empties as he walks */
  { s: 26.6, e: 29.0, f(lt, u, t) { setTOD('day', V([5, 0, 66])); walkLine(omar, 5.0, 74, 5.0, 68.5, lt * 1.2, 0.16); omar.g.scale.setScalar(KID); omar.setExpr('happy');
    for (let i = 0; i < 6; i++) { const c = crowd[i]; const z0 = 71.5 - i * 0.9, k = easeInOutBack(clamp((lt - 0.1 - i * 0.15) / 0.6)); place(c, lerp(4.4 + (i % 2) * 0.7, 7.4 + (i % 3) * 0.6, k), 0.16, z0, -Math.PI / 2 - 0.6 * k); c.setExpr(k > 0.1 ? 'shock' : 'smile'); if (k > 0.1) armsUp(c, t + i, 1); }
    fx.speedLines(26.9, null, { dur: 0.5 }); fx.pop(27.0, 'WHOOSH!', V([5.5, 2.4, 70]), { size: 0.9 });
    cam([1.4, 1.3, 61.6], [1.9, 1.3, 62.4], [4.0, 0.75, 69.5], [4.2, 0.8, 68.5], u, 48); } },
  /* 10. the new mayor strolls in past the NO FLOWERS sign */
  { s: 29.0, e: 31.4, f(lt, u, t) { setTOD('day', V([3, 0, 142])); noFlowers.visible = true; catSign.visible = true;
    const tn = easeInOutBack(clamp((lt - 1.0) / 0.5)); walkLine(mayor, 2.6, 148.5, 2.6, 144.0, 2.5 * clamp(lt / 1.1), 0.06); mayor.g.rotation.y = Math.PI * (1 - tn); mayor.setExpr('grin'); mayor.armL.rotation.z = -0.25; if (lt > 1.4) mayor.armR.rotation.z = 2.4 + Math.sin(t * 7) * 0.3;
    fx.sparkles(30.5, V([2.6, 1.8, 145]), { size: 0.7, color: '#ffd23f', n: 10 });
    cam([4.4, 1.3, 155.2], [4.2, 1.35, 153.8], [4.1, 1.4, 145.2], [4.0, 1.5, 145.0], u, 50); } },
  /* 11. his first big parade, a million flowers: low start, crane up to reveal the street full of flowers */
  { s: 31.4, e: 34.7, f(lt, u, t) { paradeSet(t, { fl: 300 }); fx.weather('petals', { density: 1.1 });
    fx.pop(33.45, 'WOW!', V([0, 5.2, 33]), { size: 1.2 });
    if (lt < 1.7) cam([0.4, 3.0, 19.0], [0.3, 3.1, 19.8], [0, -0.2, 36], [0, -0.2, 36], lt / 1.7, 50);
    else cam([0.3, 3.1, 19.8], [0.0, 15.0, 6.0], [0, 0.4, 34.6], [0, 0.5, 30], easeInOutBack(clamp((lt - 1.7) / 1.5), 1.0), 50); } },
  /* 12a. the wind picked up: petals stream across the street, the crowd sways */
  { s: 34.7, e: 35.7, f(lt, u, t) { paradeSet(t, { fl: 300 }); fx.weather('petals', { density: 2.6, wind: [9, 0] }); fx.pop(35.0, 'WHOOSH!', V([-2, 3.5, 32]), { size: 1.0 });
    for (let i = 0; i < 16; i++) crowd[i].hips.rotation.z = 0.12 * Math.sin(t * 3 + i);
    cam([1.0, 3.0, 19.5], [0.6, 3.0, 20.1], [0, 0.0, 35], [0, 0.0, 35], u, 50); } },
  /* 12b. every nose started twitching: three snappy close-ups */
  { s: 35.7, e: 37.95, f(lt, u, t) { paradeSet(t, { fl: 300 }); fx.weather('petals', { density: 1.4, wind: [9, 0] });
    const i = Math.min(2, Math.floor(lt / 0.75)), who = [crowd[1], crowd[2], mayor][i];
    for (const c of [crowd[1], crowd[3], crowd[0], crowd[2], band[0], band[1], mayor]) { c.setExpr('strain'); c.headG.rotation.z = Math.sin(t * 38) * 0.06; c.headG.rotation.x = -Math.abs(Math.sin(t * 9)) * 0.12; }
    for (let k = 0; k < 3; k++) fx.pop(35.7 + k * 0.75 + 0.12, 'SNIFF!', [crowd[1], crowd[2], mayor][k], { size: 0.6 });
    const p = headOf(who); const fwd = V([Math.sin(who.g.rotation.y), 0, Math.cos(who.g.rotation.y)]);
    const cp = p.clone().addScaledVector(fwd, 2.6); cp.y += 0.15; cam([cp.x, cp.y, cp.z], [cp.x, cp.y, cp.z], [p.x, p.y - 0.15, p.z], [p.x, p.y - 0.15, p.z], 0, 42); } },
  /* 13a. ACHOO (the trumpeter), close */
  { s: 37.95, e: 38.3, f(lt, u, t) { paradeSet(t, { fl: 300, march: false }); const c = band[1]; sneeze(c, t - 38.14, 0.25, 1.4);
    fx.sound(38.14, 'ACHOO!', c, { size: 0.75 }); fx.shake(38.14, 0.25, 0.4);
    const p = headOf(c); cam([p.x - 0.4, p.y + 0.1, p.z - 3.0], [p.x - 0.45, p.y + 0.1, p.z - 3.3], [p.x, p.y - 0.35, p.z], [p.x, p.y - 0.35, p.z], u, 46, 0.03 * clamp((t - 38.14) * 5), t); } },
  /* 13b. the parade fell into the sky ... ACHOO ... it fell back down (wide, camera tilts up and back) */
  { s: 38.3, e: 41.5, f(lt, u, t) { paradeSet(t, { fl: 400, march: false });
    const h = Math.min(townH(t), 26); if (t > 39.55 && t < 40.3) { const c = band[2]; sneeze(c, t - 39.72, 0.15, 2.0); }
    fx.speedLines(38.45, null, { dur: 0.9, n: 40 }); fx.sound(39.72, 'ACHOO!', band[2], { size: 0.9 });
    fx.impact(40.7, [0, 0.1, 24], { kind: 'crash', size: 1.5 }); fx.pop(40.78, 'BOOM!', V([0, 3.5, 24]), { size: 1.1 }); fx.screenFlash(40.7, { alpha: 0.28 });
    const land = landAge(t), sh = land >= 0 && land < 0.5 ? 0.06 * Math.exp(-land * 6) : 0;
    cam([0.2, 2.2, 12.5], [0.2, 2.3, 12.5], [0, 1.8 + h * 0.65, 33], [0, 1.8 + h * 0.65, 33], 0, 52, sh, t); } },
  /* 14. Up. Down. Up. Down. The whole town is a yo-yo (low side view, one pop per word) */
  { s: 41.5, e: 44.3, f(lt, u, t) { paradeSet(t, { fl: 400, march: false });
    fx.pop(41.62, 'UP!', V([-4, 6.5, 26]), { size: 0.85, life: 0.42, color: '#4cc9f0', side: -1 }); fx.pop(41.84, 'DOWN!', V([5, 6.5, 26]), { size: 0.85, life: 0.42, color: '#ff9f1c', side: 1 }); fx.pop(42.08, 'UP!', V([-4, 6.5, 26]), { size: 0.85, life: 0.42, color: '#4cc9f0', side: -1 }); fx.pop(42.3, 'DOWN!', V([5, 6.5, 26]), { size: 0.85, life: 0.42, color: '#ff9f1c', side: 1 });
    for (const tl of [42.04, 42.5, 42.96, 43.42]) { fx.impact(tl, [-1.5, 0.1, 21], { kind: 'land', size: 1.3 }); fx.impact(tl, [3.0, 0.1, 27], { kind: 'land', size: 1.1 }); }
    cam([-4.8, 1.4, 17.5], [-3.8, 1.6, 17.0], [0.5, 2.6, 31], [0.5, 3.0, 31], u, 54); } },
  /* 15. "on an odd number": the camera rolls over, the town now hangs upside down */
  { s: 44.3, e: 46.55, f(lt, u, t) { paradeSet(t, { fl: 400, march: false });
    ROLL = Math.PI * easeInOutBack(clamp((t - 45.3) / 0.9), 1.2); fx.pop(45.7, 'ODD!', V([0, 8, 24]), { size: 1.2, color: '#c77dff' }); fx.speedLines(45.4, null, { dur: 0.6 });
    cam([0.2, 2.4, 13.0], [0.2, 2.6, 13.6], [0, 5.0, 33], [0, 6.0, 33], u, 54); } },
  /* 16a. the whole town falling toward the clouds (upside down; petals fall with it) */
  { s: 46.55, e: 48.6, f(lt, u, t) { paradeSet(t, { fl: 500, march: false }); ROLL = Math.PI; fx.weather('petals', { density: 1.2, wind: [0, 0] });
    cam([0.2, 2.6, 8.0], [0.2, 2.8, 8.6], [0, 11, 36], [0, 15, 36], u, 58); } },
  /* 16b. "except me": Omar hugs the lamppost upside down while the crowd drifts by */
  { s: 48.6, e: 51.05, f(lt, u, t) { setTOD('day', V([3, 0, 16])); omarHug(t); omar.setExpr(lt < 1.0 ? 'shock' : 'strain'); townFolk(t); paradeBand(t, false); paradeFloat(t, true); streetFlowers(t, 500); plazaFlowers();
    fx.pop(49.0, 'EEEK!', omar, { size: 0.8 });
    const p = omarHead(); camRel(p, [0.8, -0.3, -4.9], [0.5, -0.2, -4.2], [0, -0.55, 0], [0, -0.5, 0], u, 48); } },
  /* 17. "I took off my helmet": the dome pops off and floats up */
  { s: 51.05, e: 53.7, f(lt, u, t) { setTOD('day', V([3, 0, 16])); const off = 52.5; const k = easeInOutBack(clamp((t - off) / 0.45)); omarHug(t, k); omar.setExpr(lt < 0.6 ? 'nervous' : 'strain');
    if (t < off) { omar.headG.rotation.x = Math.sin(t * 2) * 0.05; }
    else { dome.visible = false; if (t < off + 0.5) { omar.hold(heldDome, 'R'); } else { flyDome.visible = true; omar.g.updateMatrixWorld(true); const a = omar.handR.getWorldPosition(new THREE.Vector3()); const f = t - off - 0.5; flyDome.position.set(a.x + f * 0.3, a.y + 4.9 * f * f + 0.2, a.z); flyDome.rotation.set(f * 2, f, 0); flyDome.scale.setScalar(KID); } }
    fx.pop(52.62, 'POP!', omar, { size: 0.8 }); fx.rings(52.6, headOf(omar), { size: 0.7, color: '#bfe9ff', n: 2 }); fx.sparkles(52.6, headOf(omar), { size: 0.8, color: '#ffffff', n: 10 });
    streetFlowers(t, 300);
    const p = omarHead(); camRel(p, [-0.9, 0.2, -3.9], [-0.6, 0.1, -3.4], [0, -0.3, 0], [0, -0.3, 0], u, 46); } },
  /* 18. "and I smelled a flower": a flower drifts up past his nose */
  { s: 53.7, e: 55.0, f(lt, u, t) { setTOD('day', V([3, 0, 16])); omarHug(t, 1, KID, Math.PI + 0.45); dome.visible = false; omar.setExpr(lt < 0.65 ? 'strain' : 'nervous');
    omar.armR.rotation.set(-0.2, 0, 1.2 + Math.sin(t * 4) * 0.08); omar.armL.rotation.set(-2.95, 0, 0.12);
    const n = facePt(omar, 0.3).clone(), p = omarHead();
    sniffFlower.visible = true; sniffFlower.scale.setScalar(0.7); const k = ease(clamp(lt / 0.6)); sniffFlower.position.set(n.x - 0.13, lerp(n.y - 2.0, n.y - 0.33, k) + (k >= 1 ? Math.sin(t * 2.5) * 0.015 : 0), n.z - 0.05); sniffFlower.rotation.set(0, Math.PI + 0.45, Math.sin(t * 2.2) * 0.12 * (1 - k));
    omar.headG.rotation.x = lt > 0.6 ? 0.12 * Math.sin(clamp((lt - 0.6) / 0.5) * Math.PI) : 0;
    fx.pop(54.3, 'SNIFF!', omar, { size: 0.6 }); fx.sparkles(54.3, V([n.x - 0.13, n.y - 0.3, n.z - 0.05]), { size: 0.35, color: '#ff8fab', n: 8 });
    streetFlowers(t, 200);
    FOCUS = p; camRel(p, [-1.15, 0.05, -2.3], [-1.05, 0.05, -2.1], [-0.05, -0.28, 0], [-0.05, -0.28, 0], u, 42); } },
  /* 19a. the biggest sneeze in history: wind-up, snap, flash, rings, kick-back */
  { s: 55.0, e: 56.35, f(lt, u, t) { setTOD('day', V([3, 0, 16])); omarHug(t, 1); dome.visible = false; const snap = 55.42; sneeze(omar, t - snap, 0.35, 3.5);
    const p = omarHead();
    fx.sound(snap, 'ACHOO!', omar, { size: 1.0, ripples: { n: 5, size: 1.4 } }); fx.screenFlash(snap, { alpha: 0.75 }); fx.shake(snap, 0.7, 0.8); fx.speedLines(snap, null, { dur: 0.7, n: 70 }); fx.rings(snap + 0.05, V([p.x, p.y, p.z - 0.8]), { size: 1.0, n: 3, color: '#ffffff' });
    const k = easeOutBack(clamp((t - snap) / 0.6), 1.2); camRel(p, [-0.6, 0.0, -3.0], [-0.9, 0.7, -6.8], [0, -0.2, 0], [0, 0.2, 0], k, 46, t > snap ? 0.1 * Math.exp(-(t - snap) * 2) : 0, t); } },
  /* 19b. everything slammed back down (wide from the plaza, crashes along the street) */
  { s: 56.35, e: 58.1, f(lt, u, t) { paradeSet(t, { fl: 500, march: false }); omarHug(t, 1); dome.visible = false; omar.setExpr('shock');
    fx.impact(56.96, [0, 0.1, 18], { kind: 'crash', size: 1.6 }); fx.impact(56.98, [-4, 0.1, 30], { kind: 'dust', size: 1.6 }); fx.impact(56.98, [4, 0.1, 36], { kind: 'dust', size: 1.6 }); fx.pop(57.0, 'BOOM!', V([0, 4.5, 24]), { size: 1.3 }); fx.screenFlash(56.96, { alpha: 0.35 });
    const la = t - 56.96;
    cam([0.0, 3.4, 9.0], [0.0, 3.2, 9.4], [0, 2.0 + Math.min(14, townH(t) * 0.6), 32], [0, 1.8 + Math.min(14, townH(t) * 0.6), 32], u, 54, la > 0 ? 0.12 * Math.exp(-la * 5) : 0, t); } },
  /* 19c. mostly onto soft things: people sink into flower piles ... one misses (camera down the line of piles) */
  { s: 58.1, e: 59.95, f(lt, u, t) { setTOD('day', V([5, 0, 34])); streetFlowers(t, 300);
    const SOFT = [[6.5, 31.5], [6.5, 35.5], [6.5, 39.5]]; SOFT.forEach(([x, z], i) => { const c = crowd[i * 2 + 1]; place(c, x, 0.16 + 0.55, z, Math.PI + 0.3 - i * 0.3); sit(c); c.setExpr('happy'); c.armL.rotation.z = -0.6 + Math.sin(t * 2 + i) * 0.1; c.headG.rotation.z = Math.sin(t * 1.5 + i) * 0.12; });
    const miss = crowd[7], land = 59.17, f = clamp((t - (land - 0.42)) / 0.42), MX = 4.1, MZ = 33.2;
    if (f < 1) { bodyAt(miss, MX, 0.16 + HC + (1 - f * f) * 8, MZ, Math.PI, 0); floaty(miss, t, 1); miss.setExpr('shock'); }
    else { place(miss, MX, 0.16, MZ, Math.PI); miss.setExpr('deadpan'); miss.hips.rotation.x = -Math.PI / 2; miss.hips.position.y = 0.24; miss.legL.rotation.x = miss.legR.rotation.x = 0; squash(miss, t - land, 0.3); }
    for (let i = 0; i < 3; i++) { fx.impact(58.1 + 0.15 + i * 0.2, [SOFT[i][0], 0.5, SOFT[i][1]], { kind: 'dust', size: 0.7, color: '#ffd1dc' }); }
    fx.pop(58.5, 'FLUMP!', V([6.5, 2.6, 35.5]), { size: 0.9 });
    fx.impact(59.17, [MX, 0.18, MZ], { kind: 'land', size: 1.0 }); fx.pop(59.22, 'OOF!', miss, { size: 0.9 }); fx.stars(59.2, [MX, 0.9, MZ], { size: 0.7, n: 5, color: '#ffd23f' });
    cam([5.4, 3.4, 25.0], [5.8, 3.2, 25.8], [5.4, 0.5, 34.5], [5.4, 0.6, 34.0], u, 50); } },
  /* 20. "they gave me a medal ... and a lifetime supply of tissues": stage, medal pops on, tissue tower grows */
  { s: 59.95, e: 63.05, f(lt, u, t) { setTOD('day', V([0, 0, 10])); stage.visible = true; ceremonyPlace(t); omar.setExpr(lt < 0.6 ? 'smile' : 'happy'); ceremonyCrowd(t); plazaFlowers();
    const mk = easeOutBack(clamp((t - 60.4) / 0.35)); medal.scale.setScalar(Math.max(0.001, mk)); mayor.armR.rotation.set(lt < 0.8 ? -lerp(0.2, 1.3, easeInOutBack(clamp(lt / 0.5))) : -0.2, 0, 0); mayor.setExpr('grin');
    tissueTower(t, 14, 0, 61.1); omar.headG.rotation.y = lt > 1.4 ? 0.5 * ease((lt - 1.4) / 0.4) : 0;
    fx.sparkles(60.55, V([0.55, 1.9, 9.6]), { size: 0.8, color: '#ffd23f', n: 16 }); fx.pop(60.62, 'TA-DA!', omar, { size: 0.9 }); fx.weather('confetti', { density: 0.9 });
    if (lt < 1.2) cam([-0.35, 1.9, 14.9], [-0.3, 1.9, 14.5], [-0.3, 1.62, 9.4], [-0.3, 1.62, 9.4], lt / 1.2, 46);
    else cam([0.5, 2.0, 15.6], [0.8, 2.5, 21.6], [0.9, 1.6, 9.4], [1.0, 0.5, 9.4], easeInOutBack(clamp((lt - 1.2) / 1.2), 1.0), 50); } },
  /* 21. "then the mayor pinned a flower on my medal": Omar's face goes nervous */
  { s: 63.05, e: 65.25, f(lt, u, t) { setTOD('day', V([0, 0, 10])); stage.visible = true; ceremonyPlace(t); ceremonyCrowd(t); tissueTower(t, 14); medal.scale.setScalar(1);
    const pin = 64.1, k = clamp((t - 63.4) / 0.7);
    if (t < pin) { mayor.armR.rotation.set(-lerp(0.2, 1.1, easeInOutBack(k)), 0, lerp(0, 0.35, easeInOutBack(k))); mayor.hold(pinFlower, 'R'); pinFlower.position.set(0, 0, 0.1); pinFlower.rotation.set(Math.PI + 0.5, 0, 0); }
    else { medalFlower.visible = true; const r = clamp((t - pin) / 0.5); mayor.armR.rotation.set(-lerp(1.1, 0.2, easeInOutBack(r)), 0, lerp(0.35, 0, r)); }
    mayor.setExpr('grin'); omar.setExpr(t < pin + 0.2 ? 'smile' : 'nervous'); if (t > 64.55) { omar.headG.rotation.x = -0.4 * ease((t - 64.55) / 0.6); omar.setExpr('strain'); }
    fx.sparkles(64.1, V([0.62, 1.55, 9.8]), { size: 0.5, color: '#ff8fab', n: 8 }); fx.pop(64.15, 'PIN!', mayor, { size: 0.7 });
    cam([-0.2, 1.8, 15.2], [-0.05, 1.8, 14.6], [-0.15, 1.55, 9.45], [0.1, 1.55, 9.45], u, 52); } },
  /* 22. Achoo. (the last sneeze flips gravity once more) */
  { s: 65.25, e: 65.8, f(lt, u, t) { setTOD('day', V([0, 0, 10])); stage.visible = true; ceremonyPlace(t); medalFlower.visible = true; medal.scale.setScalar(1); sneeze(omar, t - 65.36, 0.12, 1.6);
    const h = townH(t) * 1.2; ceremonyCrowd(t, 1); tissueTower(t, 14, 1); bodyAt(mayor, -0.85, 0.56 + HC + h, 9.4, 0.25, Math.PI * ease(h / 5)); if (h > 0.2) { floaty(mayor, t, 1); mayor.setExpr('shock'); }
    fx.sound(65.3, 'ACHOO!', omar, { size: 0.8 }); fx.shake(65.3, 0.4, 0.5); fx.speedLines(65.4, null, { dur: 0.4 });
    const la = t - 65.36; cam([0.1, 1.9, 13.2], [0.1, 2.0, 13.4], [0.2, 1.5, 9.45], [0.2, 1.9, 9.45], u, 46, la > 0 ? 0.05 * Math.exp(-la * 6) : 0, t); } },
  /* 23. loop: everything rises, white flash, lands on the hook frame */
  { s: 65.8, e: END, f(lt, u, t) {
    if (lt < 0.5) { setTOD('day', V([0, 0, 10])); stage.visible = true; ceremonyPlace(t); medalFlower.visible = true; medal.scale.setScalar(1);
      const h = townH(t) * 1.2; ceremonyCrowd(t, 1); tissueTower(t, 14, 1); bodyAt(mayor, -0.85, 0.56 + HC + h, 9.4, 0.25, Math.PI * ease(h / 5)); floaty(mayor, t, 1); mayor.setExpr('shock'); omar.setExpr('shock');
      FLASH = ease((lt - 0.25) / 0.25); cam([0.1, 2.0, 13.4], [0.1, 2.6, 14.4], [0.2, 1.9, 9.45], [0.2, 6.0, 9.45], lt / 0.5, 46); }
    else { const l2 = t - END; hook(l2); HANDHELD = 0; FLASH = 1 - ease((lt - 0.5) / 0.25);
      const k = 1 - ease((lt - 0.5) / 0.45); cam(HOOK_CAM[0], [HOOK_CAM[0][0], HOOK_CAM[0][1] - 0.6 * k, HOOK_CAM[0][2] + 1.2 * k], HOOK_CAM[2], [HOOK_CAM[2][0], HOOK_CAM[2][1] + 0.5 * k, HOOK_CAM[2][2]], 1, 50); } } },
];
