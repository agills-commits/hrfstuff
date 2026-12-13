// ---------- Ep 5: Hiccup Teleport (every shot is a pure function of t) ----------
KEY = new Set(['HICCUP', 'TELEPORTS', 'RANDOM', 'BARBER', 'HAIRCUT', 'BATHTUB', 'SODA', 'WEDDINGS', 'CLOCK', 'TOWER', 'SCARE', 'GORILLA', 'MASK', "GRANDPA'S", 'HICCUPS', 'NIA', 'ONCE', 'TURKEY', 'MILK', 'NOSE', 'HIC', 'FOUNTAIN', "PRINCIPAL'S", 'MOON', 'BATHROOM', 'BOO', 'SCREAMED', 'HOME', 'HUGGED', 'PUNCHLINE', 'LAUGHED']);
const END = 68.6;
const WHITE = 0xffffff;
const KID = 0.78;
// lamp-post road tiles block street shots: swap them for plain road
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }

// ---------- small helpers ----------
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t; }
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, ...o });
const checkTex = (a, b, rep) => canvasTex(128, 128, g => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, rep);
const tileTex = (base, line, rep) => canvasTex(128, 128, g => { g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 6; g.strokeRect(0, 0, 128, 128); }, rep);
const stripeTex = (a, b, rep, n = 8) => canvasTex(128, 128, g => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; for (let i = 0; i < n; i++) g.fillRect(i * 128 / n, 0, 128 / n / 2, 128); }, rep);
function cyl(rt, rb, h, color, x, y, z, parent, seg = 18) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'string' ? mat(color) : color); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
function ball(r, color, x, y, z, parent, opts) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), typeof color === 'string' ? mat(color, opts) : color); m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m; }
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
const _wp = new THREE.Vector3();
function headW(c) { c.g.updateMatrixWorld(true); return c.headG.getWorldPosition(new THREE.Vector3()); }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }

// a room in the town scene: floor (top y 0.05), back wall and two side walls, open towards +z; registered as an interior
function room(cx, cz, w, d, h, floorMat, wallMat, sideMat) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), floorMat); f.receiveShadow = true; g.add(f);
  const bw = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h, 0.3), wallMat); bw.position.set(0, h / 2, -d / 2 - 0.15); bw.receiveShadow = true; bw.castShadow = true; g.add(bw);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), sideMat); sw.position.set(s * (w / 2 + 0.15), h / 2, 0); sw.receiveShadow = true; sw.castShadow = true; g.add(sw); }
  box(w, 0.25, 0.06, '#ffffff', 0, 0.17, -d / 2 + 0.03, g, { sharp: true });
  makeInterior(cx, cz + 2.5, w + 0.6, d + 5);
  return g;
}

// ---------- teleport FX: pop flash + puff + rings + sparks ----------
const sparkPool = []; { const g = new THREE.OctahedronGeometry(0.075, 0); const m = new THREE.MeshBasicMaterial({ color: 0xfff27a }); for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(g, m); s.visible = false; scene.add(s); sparkPool.push(s); } }
const flashPool = []; { const g = new THREE.SphereGeometry(1, 18, 12); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); s.visible = false; s.renderOrder = 4; scene.add(s); flashPool.push(s); } }
const dropPool = []; { const g = new THREE.SphereGeometry(0.075, 8, 6); for (let i = 0; i < 120; i++) { const s = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })); s.visible = false; scene.add(s); dropPool.push(s); } }
let spI = 0, flI = 0, drI = 0;
function sparks(x, y, z, age, size = 1, n = 10, life = 0.55) {
  if (age < 0 || age > life) return; const u = age / life, eo = 1 - Math.pow(1 - u, 2.5);
  for (let k = 0; k < n && spI < sparkPool.length; k++) { const s = sparkPool[spI++]; const a = k * 2.399 + x, el = Math.sin(k * 1.9) * 0.9, r = (0.25 + eo * 1.3) * size;
    s.visible = true; s.position.set(x + Math.cos(a) * Math.cos(el) * r, y + Math.sin(el) * r - u * u * 0.3, z + Math.sin(a) * Math.cos(el) * r); s.rotation.set(age * 9 + k, age * 7, 0); s.scale.setScalar(size * (1 - u) * 1.2); }
}
function flash(x, y, z, age, size = 1) { if (age < 0 || age > 0.18 || flI >= flashPool.length) return; const f = flashPool[flI++], k = age / 0.18; f.visible = true; f.position.set(x, y, z); f.scale.setScalar(size * (0.2 + 0.6 * easeOutBack(k))); f.material.opacity = 0.9 * (1 - k); }
function tele(x, y, z, age, size = 1) {
  if (age < 0 || age > 0.9) return;
  flash(x, y, z, age, size);
  puff(x, y - 0.25 * size, z, age, 0.7 * size, 0xe4d8ff, 6, 0.85);
  ring(x, y, z, age, 0.8 * size, 0.55); ring(x, y, z, age - 0.08, 0.55 * size, 0.5);
  sparks(x, y, z, age, size, 10, 0.55);
}
// droplets thrown from (x,y,z) along (dx,dy,dz); gravity g (low on the moon)
function drops(x, y, z, dx, dy, dz, age, color, n = 12, life = 0.8, g = 9, spread = 0.5) {
  if (age < 0 || age > life) return;
  for (let k = 0; k < n && drI < dropPool.length; k++) { const s = dropPool[drI++]; const j = Math.sin(k * 12.9898) * 0.5, j2 = Math.cos(k * 78.233) * 0.5, sp = 0.6 + ((k * 0.618) % 1) * 0.8;
    s.visible = true; s.material.color.set(color);
    s.position.set(x + (dx + j * spread) * sp * age, y + (dy + j2 * spread) * sp * age - 0.5 * g * age * age, z + (dz + j2 * spread) * sp * age); s.scale.setScalar(1 - age / life * 0.5); }
}

// ---------- hiccup, vanish, appear ----------
const BODY = 1.15;
function hicJolt(c, a) { // a: 0..0.32 s into the hiccup
  const s = Math.sin(clamp(a / 0.32) * Math.PI);
  c.hips.position.y += 0.12 * s; c.hips.scale.y *= 1 + 0.12 * s; c.headG.rotation.x -= 0.32 * s;
  c.armL.rotation.z -= 0.4 * s; c.armR.rotation.z += 0.4 * s; c.setExpr('shock');
  if (a < 0.3) { const h = headW(c); puff(h.x, h.y + 0.1, h.z, a, 0.16 * c.g.scale.x, WHITE, 3, 0.3); }
}
// call after posing; age is relative to the pop (negative = the hiccup just before it)
function vanish(c, age, base = 1) {
  const p = c.g.position, cy = p.y + BODY * base;
  if (age > -0.32 && age < 0) hicJolt(c, age + 0.32);
  if (age >= 0) { const k = clamp(age / 0.14); const sx = base * Math.pow(1 - k, 1.3) * (1 + 0.35 * Math.sin(k * Math.PI)), sy = base * (1 + 0.5 * k); c.g.scale.set(sx, sy, sx); for (const q of c.held) if (sx < 0.35 * base) q.visible = false; if (k >= 1) c.g.visible = false; c.setExpr('shock'); }
  tele(p.x, cy, p.z, age, base);
}
function appear(c, age, base = 1) {
  const p = c.g.position;
  if (age < 0) { c.g.visible = false; return; }
  const k = clamp(age / 0.3), s = easeOutBack(k, 2.2);
  c.g.scale.set(base * s, base * (0.45 + 0.55 * s + 0.4 * (1 - k)), base * s); for (const q of c.held) if (s < 0.35) q.visible = false;
  p.y += 0.35 * Math.pow(1 - k, 2) * base;
  if (k >= 1) squash(c, age - 0.3, 0.18);
  tele(p.x, p.y + BODY * base, p.z, age, base);
}
// idle life for anyone standing around: small head sway and breathing
function idle(c, t, amt = 1) { const ph = c.g.position.x * 1.3 + c.g.position.z; c.headG.rotation.z += Math.sin(t * 1.6 + ph) * 0.05 * amt; c.headG.rotation.y += Math.sin(t * 0.8 + ph * 2) * 0.09 * amt; c.hips.scale.y *= 1 + Math.sin(t * 2.4 + ph) * 0.012 * amt; }
function laugh(c, t, amt = 1) { c.setExpr('happy'); c.headG.rotation.x = -0.3 * amt + Math.sin(t * 22) * 0.07 * amt; c.hips.rotation.x = -0.08 * amt + Math.sin(t * 22) * 0.04 * amt; c.armL.rotation.set(-0.9 + Math.sin(t * 20) * 0.15, 0, -0.3); c.armR.rotation.set(-0.9 + Math.sin(t * 20 + 1) * 0.15, 0, 0.3); }
function booPose(c, k, t) { const e = easeOutBack(clamp(k), 2); c.setExpr('yell'); c.armL.rotation.set(-1.6 * e, 0, -0.9 * e); c.armR.rotation.set(-1.6 * e, 0, 0.9 * e); c.hips.rotation.x = 0.18 * e; c.headG.rotation.x = -0.1 * e + Math.sin(t * 30) * 0.03; }
function scream(c, t) { c.setExpr('shock'); armsUp(c, t, 1.4); c.headG.rotation.x = -0.2; }

// ---------- props ----------
function makeClippers() { const g = new THREE.Group(); box(0.13, 0.26, 0.11, '#3a3d44', 0, -0.1, 0.02, g); box(0.15, 0.06, 0.12, '#cfd3d8', 0, -0.25, 0.02, g, { metalness: 0.6, roughness: 0.3 }); return g; }
const clippers = makeClippers();
function makeTowel(col) { const g = new THREE.Group(); box(0.42, 0.12, 0.3, col, 0, -0.05, 0.12, g); box(0.42, 0.04, 0.3, '#ffffff', 0, 0.02, 0.12, g); return g; }
const towel = makeTowel('#ffd166');
function makeBook() { const g = new THREE.Group(); box(0.32, 0.42, 0.08, '#4a1f2a', 0, -0.05, 0.1, g); box(0.29, 0.39, 0.085, '#f4efe1', 0.02, -0.05, 0.1, g); return g; }
const book = makeBook();
function makeBouquet() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 10), mat('#2e8b57')); c.rotation.x = Math.PI; c.position.y = -0.02; g.add(c); for (let i = 0; i < 7; i++) { const a = i * 0.9; ball(0.07, i % 2 ? '#ff8fab' : '#ffffff', Math.cos(a) * 0.09 * (i ? 1 : 0), 0.17, Math.sin(a) * 0.09 * (i ? 1 : 0), g); } return g; }
const bouquet = makeBouquet();
function makeLetter() { const g = new THREE.Group(); box(0.34, 0.22, 0.02, '#fffaf0', 0, -0.06, 0.1, g); box(0.08, 0.06, 0.025, '#e63946', 0.1, -0.02, 0.1, g); return g; }
const letter = makeLetter();
const glassMat = new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.35, roughness: 0.1 });
function makeMilk() { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.32, 16, 1, true), glassMat); gl.material.side = THREE.DoubleSide; gl.position.y = 0.06; g.add(gl); cyl(0.1, 0.085, 0.24, '#fbfbf6', 0, 0.02, 0, g, 16); cyl(0.09, 0.09, 0.02, '#dff4ff', 0, -0.1, 0, g); return g; }
const milk = makeMilk();
function makeDrumstick() { const g = new THREE.Group(); const m = ball(0.11, '#a0522d', 0, -0.02, 0.18, g); m.scale.set(1, 1, 1.5); cyl(0.03, 0.03, 0.18, '#f5f0e1', 0, -0.02, 0.0, g).rotation.x = Math.PI / 2; ball(0.045, '#f5f0e1', 0, -0.02, -0.09, g); return g; }
const drumstick = makeDrumstick();
function makePlatter() { const g = new THREE.Group(); cyl(0.42, 0.38, 0.05, '#ffffff', 0, 0, 0.35, g, 24); return g; }
// turkey: small roast on a big platter (tabletop prop)
function makeTurkey(s = 1) { const g = new THREE.Group(); cyl(0.55, 0.5, 0.05, '#ffffff', 0, 0.025, 0, g, 28);
  const b = ball(0.26, '#b5651d', 0, 0.2, 0, g, { roughness: 0.4 }); b.scale.set(1.15, 0.8, 0.9);
  for (const sx of [-1, 1]) { const d = ball(0.09, '#a0522d', sx * 0.17, 0.22, 0.2, g, { roughness: 0.4 }); d.scale.set(1, 1, 1.6); ball(0.04, '#ffffff', sx * 0.19, 0.25, 0.36, g); ball(0.035, '#ffffff', sx * 0.22, 0.24, 0.37, g); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ball(0.05, i % 2 ? '#2e8b57' : '#e63946', Math.cos(a) * 0.43, 0.07, Math.sin(a) * 0.43, g); }
  g.scale.setScalar(s); return g; }

// ---------- BARBER SHOP (x 300, z 0) ----------
const BX = 300, BZ = 0;
const barberRoom = room(BX, BZ, 9, 8, 5.5, texMat(checkTex('#f4f1ea', '#2b2b2b', [9, 8])), texMat(stripeTex('#bfe3d0', '#aed8c3', [6, 1], 8)), texMat(stripeTex('#bfe3d0', '#aed8c3', [6, 1], 8)));
{ const g = barberRoom;
  box(2.6, 1.5, 0.08, new THREE.MeshStandardMaterial({ color: 0xcfe9f5, roughness: 0.05, metalness: 0.6 }), 0, 2.15, -3.92, g); box(2.8, 1.7, 0.06, '#8a5a34', 0, 2.15, -3.96, g);
  const s = sign(['BARBER'], 1.5, 0.42, { w: 640, h: 176, bg: '#c0392b', fg: '#ffffff', size: 120 }); s.position.set(-0.3, 3.3, -3.9); g.add(s);
  const pt = canvasTex(64, 256, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 64, 256); for (let i = -4; i < 12; i++) { q.fillStyle = i % 2 ? '#d62839' : '#2f6fe0'; q.beginPath(); q.moveTo(0, i * 32); q.lineTo(64, i * 32 - 40); q.lineTo(64, i * 32 - 24); q.lineTo(0, i * 32 + 16); q.fill(); } }, [1, 1]);
  const pole = cyl(0.14, 0.14, 1.4, texMat(pt, { roughness: 0.3 }), 3.2, 2.2, -3.75, g); g.userData.pole = pole; cyl(0.18, 0.18, 0.12, '#cfd3d8', 3.2, 2.95, -3.75, g); cyl(0.18, 0.18, 0.12, '#cfd3d8', 3.2, 1.45, -3.75, g);
  // chair
  const ch = new THREE.Group(); ch.position.set(0, 0.05, -1.2); g.add(ch);
  cyl(0.38, 0.42, 0.1, '#cfd3d8', 0, 0.05, 0, ch); cyl(0.09, 0.09, 0.35, '#cfd3d8', 0, 0.25, 0, ch);
  box(0.95, 0.18, 0.85, '#b3202a', 0, 0.48, 0, ch); box(0.95, 1.1, 0.16, '#b3202a', 0, 1.05, -0.45, ch); box(0.5, 0.3, 0.12, '#b3202a', 0, 1.75, -0.47, ch);
  for (const x of [-0.55, 0.55]) { box(0.14, 0.1, 0.8, '#b3202a', x, 0.85, 0, ch); box(0.06, 0.3, 0.06, '#cfd3d8', x, 0.68, 0.25, ch); }
  box(0.7, 0.06, 0.28, '#cfd3d8', 0, 0.2, 0.75, ch);
  // hair clumps on the floor
  const r = rng(55); for (let i = 0; i < 14; i++) { const h = ball(0.09 + r() * 0.06, '#2b1d14', -1.4 + r() * 1.6, 0.06, -2.0 + r() * 1.8, g); h.scale.y = 0.3; }
  // counter + bottles at left
  box(1.8, 1.0, 0.6, '#8a5a34', -2.9, 0.55, -3.55, g); for (let i = 0; i < 4; i++) cyl(0.07, 0.07, 0.3, ['#2a9d8f', '#e76f51', '#f4a261', '#6d597a'][i], -3.5 + i * 0.4, 1.2, -3.55, g, 10);
  const pl = inst('pottedPlant', 2.2); pl.position.set(3.8, 0.05, -1.5); g.add(pl);
}
const barberLight = new THREE.PointLight(0xfff0d8, 22, 16, 1.4); barberLight.position.set(BX, 4, BZ + 1); scene.add(barberLight);

// ---------- BATHROOM A, the stranger's (x 330, z 0) ----------
const AX = 330, AZ = 0;
const bathA = room(AX, AZ, 7, 6, 5.2, texMat(checkTex('#ffffff', '#cfd8dc', [10, 8])), texMat(tileTex('#9fd3e6', '#e8f6fb', [10, 7])), texMat(tileTex('#9fd3e6', '#e8f6fb', [8, 7])));
function makeTub(parent, x, z, col = '#ffffff') { const g = new THREE.Group(); g.position.set(x, 0.05, z); parent.add(g); const o = { roughness: 0.25 };
  box(1.15, 0.12, 2.1, col, 0, 0.12, 0, g, o); for (const s of [-1, 1]) { box(0.1, 0.7, 2.1, col, s * 0.525, 0.43, 0, g, o); box(1.15, 0.7, 0.1, col, 0, 0.43, s * 1.0, g, o); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ball(0.08, '#d4af37', sx * 0.45, 0.04, sz * 0.85, g, { metalness: 0.7, roughness: 0.3 });
  cyl(0.04, 0.04, 0.35, '#cfd3d8', 0, 0.95, -0.98, g, 10); box(0.06, 0.06, 0.22, '#cfd3d8', 0, 1.1, -0.9, g);
  return g; }
{ const g = bathA; makeTub(g, 1.0, -1.9);
  const duck = new THREE.Group(); duck.position.set(1.25, 0.24, -1.15); g.add(duck); ball(0.12, '#ffd23f', 0, 0, 0, duck).scale.set(1.2, 0.8, 1); ball(0.075, '#ffd23f', 0, 0.12, 0.07, duck); box(0.06, 0.03, 0.06, '#f39c12', 0, 0.11, 0.15, duck);
  // sink + mirror
  cyl(0.12, 0.16, 0.9, '#ffffff', -1.6, 0.5, -2.6, g); box(0.8, 0.18, 0.55, '#ffffff', -1.6, 1.0, -2.55, g); box(0.95, 1.1, 0.06, new THREE.MeshStandardMaterial({ color: 0xcfe9f5, roughness: 0.05, metalness: 0.6 }), -1.6, 2.1, -2.95, g);
  box(1.2, 0.08, 1.4, '#7fb7d9', 0.0, 0.07, -0.4, g, { sharp: true }); // bath mat
  for (let i = 0; i < 2; i++) box(0.5, 0.75, 0.06, ['#f15bb5', '#ffd166'][i], -3.4 + 0.01, 2.0, -1.4 + i * 0.7, g).rotation.y = Math.PI / 2;
  box(0.06, 0.06, 1.6, '#cfd3d8', -3.42, 2.45, -1.05, g);
  const pl = inst('pottedPlant', 1.8); pl.position.set(-2.8, 0.05, -2.5); g.add(pl);
}
const bathALight = new THREE.PointLight(0xfff4e6, 18, 14, 1.4); bathALight.position.set(AX, 3.8, AZ + 1); scene.add(bathALight);

// ---------- BATHROOM B, a different one (x 360, z 0) ----------
const CX = 360, CZ = 0;
const bathB = room(CX, CZ, 7, 6, 5.2, texMat(checkTex('#b8e0c8', '#ffffff', [12, 10])), texMat(tileTex('#f7a8c4', '#fde3ec', [10, 7])), texMat(tileTex('#f7a8c4', '#fde3ec', [8, 7])));
{ const g = bathB;
  const tl = new THREE.Group(); tl.position.set(-1.2, 0.05, -2.4); g.add(tl); cyl(0.2, 0.15, 0.45, '#ffffff', 0, 0.22, 0.1, tl); box(0.5, 0.08, 0.6, '#ffffff', 0, 0.48, 0.12, tl); box(0.6, 0.6, 0.25, '#ffffff', 0, 0.8, -0.25, tl);
  const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.4, 24, 1, true), new THREE.MeshStandardMaterial({ map: stripeTex('#7fd1c7', '#b6ece4', [6, 1], 8), side: THREE.DoubleSide, roughness: 0.9 })); sc.position.set(2.2, 1.45, -2.0); g.add(sc);
  cyl(0.95, 0.95, 0.06, '#cfd3d8', 2.2, 2.68, -2.0, g, 24);
  cyl(0.12, 0.16, 0.9, '#ffffff', 0.4, 0.5, -2.6, g); box(0.8, 0.18, 0.55, '#ffffff', 0.4, 1.0, -2.55, g); box(0.8, 1.0, 0.06, new THREE.MeshStandardMaterial({ color: 0xcfe9f5, roughness: 0.05, metalness: 0.6 }), 0.4, 2.1, -2.95, g);
  box(1.4, 0.08, 1.0, '#ff8fab', 0.2, 0.07, -0.6, g, { sharp: true });
  box(0.5, 0.75, 0.06, '#9b5de5', -3.4, 2.0, -0.6, g).rotation.y = Math.PI / 2;
}
const bathBLight = new THREE.PointLight(0xfff4e6, 18, 14, 1.4); bathBLight.position.set(CX, 3.8, CZ + 1); scene.add(bathBLight);

// ---------- HOME dining room (x 300, z 32..47) ----------
const HX = 300, HZ = 39.25;
const home = room(HX, 42.5, 10, 21, 6.5, texMat(canvasTex(128, 128, g => { g.fillStyle = '#b07a4f'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#9a6740'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16, 128, 2); }, [4, 12])), texMat(stripeTex('#f6e2b3', '#efd59c', [8, 1], 8)), texMat(stripeTex('#f6e2b3', '#efd59c', [10, 1], 8)));
const turkey = makeTurkey(1); turkey.position.set(HX, 1.13, 38.4); scene.add(turkey);
const SEATZ = [35.8, 37.2, 38.6, 40.0, 41.4, 42.8];
{ const g = new THREE.Group(); scene.add(g);
  // table along z with a cloth
  box(2.0, 0.08, 8.7, '#ffffff', HX, 1.08, HZ, g, { sharp: true }); box(2.0, 0.35, 0.05, '#ffffff', HX, 0.93, HZ + 4.35, g, { sharp: true }); box(2.0, 0.35, 0.05, '#ffffff', HX, 0.93, HZ - 4.35, g, { sharp: true });
  for (const s of [-1, 1]) box(0.05, 0.35, 8.7, '#ffffff', HX + s * 1.0, 0.93, HZ, g, { sharp: true });
  box(0.6, 0.02, 8.7, '#c0392b', HX, 1.125, HZ, g, { sharp: true });
  for (const [x, z] of [[-0.8, -4.1], [0.8, -4.1], [-0.8, 4.1], [0.8, 4.1]]) box(0.12, 0.75, 0.12, '#6d4c41', HX + x, 0.42, HZ + z, g);
  // plates, candles
  for (const z of SEATZ) for (const s of [-1, 1]) { if (s > 0 && z > 42) continue; cyl(0.22, 0.2, 0.03, '#ffffff', HX + s * 0.62, 1.14, z, g, 20); }
  for (const z of [36.6, 40.6]) { cyl(0.05, 0.05, 0.35, '#fff1d6', HX, 1.3, z, g, 8); ball(0.045, new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb347, emissiveIntensity: 2 }), HX, 1.52, z, g); }
  // chairs
  const chair = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, 0.05, z); c.rotation.y = ry; g.add(c); box(0.8, 0.1, 0.8, '#7a4a2a', 0, 0.45, 0, c); box(0.8, 1.1, 0.1, '#7a4a2a', 0, 1.0, -0.42, c); for (const [a, b] of [[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]]) box(0.08, 0.45, 0.08, '#5b3a1e', a, 0.2, b, c); return c; };
  for (let i = 0; i < 6; i++) chair(HX - 1.9, SEATZ[i], Math.PI / 2);
  for (let i = 0; i < 5; i++) chair(HX + 1.9, SEATZ[i], -Math.PI / 2);
  chair(HX, 34.1, 0);
  box(0.6, 0.18, 0.6, '#9b5de5', HX + 1.9, 0.6, SEATZ[0], g); // Nia's booster cushion
  // back wall: window with dusk sky, garland, pictures
  const sk = canvasTex(64, 128, (q) => { const gr = q.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#4a3a8f'); gr.addColorStop(1, '#ff9a5a'); q.fillStyle = gr; q.fillRect(0, 0, 64, 128); });
  box(2.4, 2.0, 0.06, new THREE.MeshStandardMaterial({ map: sk, emissive: 0xffffff, emissiveMap: sk, emissiveIntensity: 0.7 }), HX + 2.6, 2.9, 32.08, g); box(2.6, 0.12, 0.2, '#ffffff', HX + 2.6, 1.85, 32.1, g); box(0.1, 2.0, 0.08, '#ffffff', HX + 2.6, 2.9, 32.12, g); box(2.4, 0.1, 0.08, '#ffffff', HX + 2.6, 2.9, 32.12, g);
  for (let i = 0; i < 22; i++) { const x = HX - 4.6 + i * 0.44; const y = 4.6 - Math.sin((i % 11) / 10 * Math.PI) * 0.45; ball(0.16, '#2e8b57', x, y, 32.12, g); if (i % 3 === 1) ball(0.08, '#e63946', x, y - 0.15, 32.25, g); }
  box(1.2, 0.9, 0.06, '#d4a373', HX - 2.4, 3.0, 32.06, g); box(1.0, 0.7, 0.07, '#8ecae6', HX - 2.4, 3.0, 32.07, g);
  box(0.9, 1.2, 0.06, '#d4a373', HX - 4.92, 3.0, 36, g).rotation.y = Math.PI / 2;
  const bc = inst('bookcaseClosedWide', 2.6); bc.position.set(HX + 4.6, 0.05, 44.5); bc.rotation.y = -Math.PI / 2; g.add(bc);
  const pl = inst('pottedPlant', 2.4); pl.position.set(HX - 4.2, 0.05, 45.5); g.add(pl);
  const rug = inst('rugRectangle', 3); rug.position.set(HX, 0.06, 45.2); g.add(rug);
}
const homeLight = new THREE.PointLight(0xffd9a8, 30, 20, 1.2); homeLight.position.set(HX, 4.6, 40); scene.add(homeLight);
const homeLight2 = new THREE.PointLight(0xffd9a8, 16, 14, 1.2); homeLight2.position.set(HX, 3.5, 45.5); scene.add(homeLight2);
// front wall of the living room (for reverse shots): door, window, couch
{ const g = home; box(10.6, 6.5, 0.3, texMat(stripeTex('#f6e2b3', '#efd59c', [8, 1], 8)), 0, 3.25, 10.65, g, { sharp: true });
  box(1.3, 2.5, 0.08, '#7a4a2a', -3.0, 1.3, 10.48, g); ball(0.06, '#d4af37', -2.55, 1.3, 10.42, g, { metalness: 0.7 }); const wr = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 20), mat('#2e8b57')); wr.position.set(-3.0, 2.0, 10.4); g.add(wr); ball(0.08, '#e63946', -3.0, 1.72, 10.38, g);
  const sk2 = canvasTex(64, 128, (q) => { const gr = q.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#2b2f6a'); gr.addColorStop(1, '#ff9a5a'); q.fillStyle = gr; q.fillRect(0, 0, 64, 128); });
  box(2.0, 1.6, 0.06, new THREE.MeshStandardMaterial({ map: sk2, emissive: 0xffffff, emissiveMap: sk2, emissiveIntensity: 0.6 }), 2.4, 2.9, 10.48, g); box(2.2, 0.12, 0.2, '#ffffff', 2.4, 2.05, 10.4, g);
  box(2.6, 0.5, 0.9, '#2a9d8f', 2.4, 0.5, 9.95, g); box(2.6, 0.8, 0.25, '#2a9d8f', 2.4, 1.0, 10.35, g); for (const x of [1.2, 3.6]) box(0.25, 0.75, 0.9, '#21867a', x, 0.6, 9.95, g); ball(0.2, '#ffd166', 1.7, 0.95, 10.0, g).scale.set(1, 1, 0.5);
  const lamp = inst('lampRoundFloor', 2.2); lamp.position.set(-4.4, 0.05, 9.6); g.add(lamp); }

// ---------- PRINCIPAL'S OFFICE (x 340, z 40) ----------
const OX = 340, OZ = 40;
const office = room(OX, OZ, 8, 7, 5.2, texMat(checkTex('#9aa5b1', '#8a95a1', [10, 9])), texMat(stripeTex('#d8e2dc', '#cfdad3', [8, 1], 8)), texMat(stripeTex('#d8e2dc', '#cfdad3', [8, 1], 8)));
{ const g = office;
  box(2.8, 0.1, 1.1, '#6d4c41', 0.6, 1.0, -1.4, g); box(2.8, 0.95, 0.06, '#5b3a1e', 0.6, 0.5, -0.88, g); for (const x of [-0.75, 1.95]) box(0.08, 0.95, 1.0, '#5b3a1e', x, 0.5, -1.4, g);
  const np = new THREE.Group(); np.position.set(0.05, 1.17, -1.0); np.rotation.x = -0.35; g.add(np); box(1.0, 0.24, 0.08, '#2b2b2b', 0, 0, -0.02, np);
  const ns = sign(['PRINCIPAL'], 0.92, 0.2, { w: 552, h: 120, bg: '#d4af37', fg: '#1d1d1d', size: 84 }); ns.position.z = 0.025; np.add(ns);
  box(0.5, 0.06, 0.4, '#f4efe1', 1.2, 1.08, -1.5, g); box(0.25, 0.3, 0.2, '#e63946', 1.8, 1.2, -1.6, g);
  const ch = new THREE.Group(); ch.position.set(0.8, 0.05, -2.4); g.add(ch); box(0.8, 0.1, 0.8, '#2b2b2b', 0, 0.5, 0, ch); box(0.8, 1.2, 0.1, '#2b2b2b', 0, 1.1, -0.4, ch);
  // tiny school chair for Dad
  const sc = new THREE.Group(); sc.position.set(-1.1, 0.05, -0.15); sc.rotation.y = 0.35; g.add(sc); box(0.6, 0.06, 0.55, '#e76f51', 0, 0.38, 0, sc); box(0.6, 0.5, 0.06, '#e76f51', 0, 0.7, -0.27, sc); for (const [a, b] of [[-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]]) box(0.04, 0.38, 0.04, '#cfd3d8', a, 0.19, b, sc);
  const bk = inst('bookcaseOpen', 2.4); bk.position.set(-2.4, 0.05, -3.2); g.add(bk);
  box(1.0, 0.75, 0.05, '#d4a373', 1.8, 2.8, -3.47, g); box(0.8, 0.55, 0.06, '#fffaf0', 1.8, 2.8, -3.46, g);
  box(0.9, 0.9, 0.05, '#ffffff', -0.6, 3.1, -3.47, g); { const c = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), mat('#ffffff')); c.position.set(-0.6, 3.1, -3.43); g.add(c); box(0.04, 0.26, 0.02, '#222', -0.6, 3.2, -3.42, g); box(0.2, 0.04, 0.02, '#222', -0.52, 3.1, -3.42, g); }
  const pl = inst('pottedPlant', 2.0); pl.position.set(3.2, 0.05, -2.8); g.add(pl);
}
const officeLight = new THREE.PointLight(0xfff0d8, 18, 14, 1.4); officeLight.position.set(OX, 3.8, OZ + 1); scene.add(officeLight);

// ---------- MOON (x 900, z 900): a big grey sphere; the ground is hidden there via makeInterior ----------
const MX = 900, MZ = 900;
const moonSet = new THREE.Group(); scene.add(moonSet);
{ const mt = canvasTex(512, 512, (q) => { q.fillStyle = '#a9a9ad'; q.fillRect(0, 0, 512, 512); const r = rng(17); for (let i = 0; i < 4000; i++) { q.fillStyle = r() < 0.5 ? 'rgba(120,120,128,0.35)' : 'rgba(205,205,210,0.35)'; q.fillRect(r() * 512, r() * 512, 3, 3); } for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, s = 6 + r() * 26; q.fillStyle = 'rgba(110,110,118,0.55)'; q.beginPath(); q.arc(x, y, s, 0, 7); q.fill(); q.strokeStyle = 'rgba(225,225,230,0.6)'; q.lineWidth = 3; q.beginPath(); q.arc(x - 1, y - 1, s, 0, 7); q.stroke(); } }, [40, 40]);
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 128, 64), new THREE.MeshStandardMaterial({ map: mt, roughness: 1 })); s.position.set(MX, -400, MZ); s.rotation.x = Math.PI / 2; s.receiveShadow = true; moonSet.add(s);
  const r = rng(23); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 3 + r() * 30, cr = 0.6 + r() * 2.2; const x = MX + Math.cos(a) * d, z = MZ - 4 + Math.sin(a) * d; const y = Math.sqrt(400 * 400 - (x - MX) ** 2 - (z - MZ) ** 2) - 400;
    const t = new THREE.Mesh(new THREE.TorusGeometry(cr, cr * 0.18, 6, 28), mat('#b9b9bd', { roughness: 1 })); t.rotation.x = Math.PI / 2; t.position.set(x, y + 0.02, z); t.scale.z = 0.5; t.receiveShadow = true; moonSet.add(t);
    const f = new THREE.Mesh(new THREE.CircleGeometry(cr, 24), mat('#8f8f96', { roughness: 1 })); f.rotation.x = -Math.PI / 2; f.position.set(x, y + 0.015, z); moonSet.add(f); }
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 4 + r() * 25; const x = MX + Math.cos(a) * d, z = MZ + Math.sin(a) * d; const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + r() * 0.5, 0), mat('#8d8d93', { roughness: 1 })); rk.position.set(x, -((x - MX) ** 2 + (z - MZ) ** 2) / 800, z); rk.castShadow = true; moonSet.add(rk); }
}
makeInterior(MX, MZ, 300, 300);
const earthTex = canvasTex(256, 128, (q) => { q.fillStyle = '#2f6fe0'; q.fillRect(0, 0, 256, 128); const r = rng(3); q.fillStyle = '#3fae5a'; for (let i = 0; i < 9; i++) { q.beginPath(); q.ellipse(r() * 256, 20 + r() * 88, 14 + r() * 26, 8 + r() * 16, r(), 0, 7); q.fill(); } q.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 10; i++) { q.beginPath(); q.ellipse(r() * 256, r() * 128, 12 + r() * 20, 3 + r() * 4, 0, 0, 7); q.fill(); } });
const earth = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.MeshBasicMaterial({ map: earthTex, fog: false })); scene.add(earth);
const mY = (x, z) => Math.sqrt(400 * 400 - (x - MX) ** 2 - (z - MZ) ** 2) - 400;   // moon surface height
let ONMOON = false;
function moonLight(focus) { setTOD('night', focus); ONMOON = true; skyMat.uniforms.top.value.set(0x000000); skyMat.uniforms.bot.value.set(0x05060c); scene.fog.color.set(0x000000); hemi.color.set(0xd8dcff); hemi.groundColor.set(0x303038); hemi.intensity = 0.9; sun.color.set(0xffffff); sun.intensity = 2.8; sun.position.copy(focus).add(V([-30, 40, 25])); town.visible = false; for (const c of clouds) c.visible = false; }

// ---------- TOWN set pieces (specials: hidden every frame unless a shot shows them) ----------
// wedding in the plaza: arch, chairs, NO SODA sign
const W0 = -11.5;
const wedding = new THREE.Group(); town.add(wedding); wedding.position.set(0, 0.03, W0);
{ const g = wedding; for (const x of [-1.4, 1.4]) box(0.16, 2.8, 0.16, '#ffffff', x, 1.4, 0, g);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.1, 8, 24, Math.PI), mat('#ffffff')); arc.position.y = 2.8; g.add(arc);
  for (let i = 0; i < 18; i++) { const a = i / 17 * Math.PI; ball(0.13, ['#ff8fab', '#ffffff', '#ffd6e0'][i % 3], Math.cos(a) * 1.4, 2.8 + Math.sin(a) * 1.4, 0.05, g); }
  for (let i = 0; i < 8; i++) ball(0.14, i % 2 ? '#2e8b57' : '#ff8fab', i < 4 ? -1.4 : 1.4, 0.6 + (i % 4) * 0.55, 0.12, g);
  box(3.8, 0.04, 6, '#ffffff', 0, 0.01, 4.2, g, { sharp: true }); // aisle runner
  for (let row = 0; row < 2; row++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const c = new THREE.Group(); c.position.set(s * (2.6 + k * 1.0), 0, 4.2 + row * 1.6); g.add(c); box(0.7, 0.08, 0.7, '#ffffff', 0, 0.5, 0, c); box(0.7, 0.8, 0.08, '#ffffff', 0, 0.9, 0.33, c); for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) box(0.05, 0.5, 0.05, '#ffffff', a, 0.25, b, c); }
  // easel sign
  const e = new THREE.Group(); e.position.set(1.9, 0, 0.9); e.rotation.y = 0.12; g.add(e); g.userData.easel = e;
  for (const x of [-0.45, 0.45]) { const l = box(0.06, 2.0, 0.06, '#8a5a34', x, 1.0, 0, e); l.rotation.z = -x * 0.12; } box(0.06, 1.9, 0.06, '#8a5a34', 0, 0.95, -0.35, e).rotation.x = 0.2;
  box(1.25, 1.25, 0.05, '#ffffff', 0, 1.65, 0.06, e);
  const ic = canvasTex(256, 256, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#e53935'; q.fillRect(98, 60, 60, 120); q.fillStyle = '#d6d9de'; q.fillRect(98, 52, 60, 12); q.fillStyle = '#ffffff'; q.fillRect(98, 100, 60, 8); q.strokeStyle = '#d62839'; q.lineWidth = 20; q.beginPath(); q.arc(128, 118, 88, 0, 7); q.stroke(); q.beginPath(); q.moveTo(66, 56); q.lineTo(190, 180); q.stroke(); });
  const icon = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshStandardMaterial({ map: ic, roughness: 0.8 })); icon.position.set(0, 1.86, 0.09); e.add(icon);
  const s = sign(['NO SODA'], 1.15, 0.32, { w: 576, h: 160, bg: '#ffffff', fg: '#d62839', size: 110 }); s.position.set(0, 1.24, 0.09); e.add(s);
}
// mailbox on main street
const mailbox = new THREE.Group(); town.add(mailbox); mailbox.position.set(4.1, 0.16, 50);
{ box(0.1, 1.0, 0.1, '#2b2b2b', 0, 0.5, 0, mailbox); box(0.6, 0.7, 0.6, '#1f4fa5', 0, 1.35, 0, mailbox); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 16, 1, false, 0, Math.PI), mat('#1f4fa5')); top.rotation.z = Math.PI / 2; top.position.y = 1.7; mailbox.add(top); box(0.36, 0.05, 0.02, '#111111', 0, 1.5, 0.31, mailbox); }
// wreath on Nia's... not used; doorway glow for the scared-home man
const specials = [wedding, mailbox, turkey, moonSet, earth];

// ---------- CAST ----------
// the bathtub guy: half a haircut, barber cape, fully dressed
const tubGuy = makeChar({ name: 'tubGuy', shirt: '#3a7bd5', pants: '#2c2f4a', skin: '#e0ac69', expr: 'deadpan' });
{ const h = tubGuy.headG;
  for (const m of [...h.children]) if (m.geometry && m.geometry.type === 'CylinderGeometry' && Math.abs(m.position.y - 0.36) < 0.01) h.remove(m);
  const hm = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.9, side: THREE.DoubleSide });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 24, 12, Math.PI / 2, Math.PI, 0, Math.PI / 2), hm); cap.scale.y = 1.05; cap.position.y = 0.17; h.add(cap);
  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.41, 20, 0, Math.PI), hm); cut.rotation.y = -Math.PI / 2; cut.scale.y = 1.05; cut.position.y = 0.17; h.add(cut);
  const side = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.42, 20, 1, true, 0.7, Math.PI - 0.7), hm); side.position.y = -0.02; h.add(side);
  const stub = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 10, -Math.PI / 2, Math.PI, 0, Math.PI / 2), mat('#7a5a3a', { roughness: 1 })); stub.scale.y = 0.3; stub.position.y = 0.3; h.add(stub);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })); shine.scale.set(1.6, 0.4, 1); shine.position.set(-0.14, 0.37, 0.05); h.add(shine);
  const capeT = canvasTex(256, 64, (q) => { q.fillStyle = '#eef4fa'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#5b8fd6'; for (let x = 0; x < 256; x += 16) q.fillRect(x, 0, 4, 64); }, [3, 1]);
  const cape = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.9], [0.31, 0.88], [0.52, 0.83], [0.74, 0.68], [0.8, 0.3], [0.84, -0.28]].map(p => new THREE.Vector2(p[0], p[1])), 28), new THREE.MeshStandardMaterial({ map: capeT, side: THREE.DoubleSide, roughness: 0.8 }));
  cape.castShadow = true; tubGuy.hips.add(cape);
  const lapT = capeT.clone(); lapT.repeat.set(1, 1); const lapM = new THREE.MeshStandardMaterial({ map: lapT, roughness: 0.8 });
  box(1.12, 0.05, 0.9, lapM, 0, 0.24, 0.45, tubGuy.hips); box(1.12, 0.62, 0.05, lapM, 0, -0.05, 0.88, tubGuy.hips); const band = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 6, 24), mat('#2b2b2b')); band.rotation.x = Math.PI / 2; band.position.y = 0.88; tubGuy.hips.add(band); }
const barber = makeChar({ name: 'barber', shirt: '#f4f4f4', sleeve: '#f4f4f4', pants: '#2c2f4a', stripe: '#c0392b', hair: '#1d1d1d', skin: '#f1c7a0', faceExtra: { mustache: true }, expr: 'grin' });
const stranger = makeChar({ name: 'stranger', shirt: '#ff9ec4', sleeve: '#ff9ec4', pants: '#ff9ec4', stripe: '#ffffff', hair: '#e6c27a', hairStyle: 'bun', skin: '#f1c7a0', expr: 'shock', shoes: '#ffffff' });
{ const sc = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#bde0fe')); sc.scale.y = 0.75; sc.position.y = 0.22; stranger.headG.add(sc); const fr = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 6, 24), mat('#a2d2ff')); fr.rotation.x = Math.PI / 2; fr.position.y = 0.24; stranger.headG.add(fr); }
const groom = makeChar({ name: 'groom', shirt: '#1b1b22', sleeve: '#1b1b22', pants: '#1b1b22', hair: '#5b3a1e', skin: '#f3c79f', expr: 'smile' });
{ box(0.24, 0.52, 0.02, '#ffffff', 0, 0.55, 0.215, groom.hips); box(0.2, 0.09, 0.05, '#d62839', 0, 0.78, 0.23, groom.hips); ball(0.06, '#ff8fab', -0.25, 0.62, 0.22, groom.hips); }
const bride = makeChar({ name: 'bride', shirt: '#ffffff', sleeve: '#ffffff', pants: '#ffffff', hair: '#7a4a2a', hairStyle: 'bun', skin: '#c68642', expr: 'smile', shoes: '#ffffff' });
{ const sk = cyl(0.42, 0.72, 0.9, '#ffffff', 0, -0.38, 0, bride.hips, 24); sk.castShadow = true;
  const veil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 0.95, 20, 1, true, Math.PI / 2 + 0.2, Math.PI - 0.4), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide })); veil.position.y = -0.15; bride.headG.add(veil);
  const cr = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 20), mat('#ff8fab')); cr.rotation.x = Math.PI / 2; cr.position.y = 0.33; bride.headG.add(cr); }
const officiant = makeChar({ name: 'officiant', shirt: '#3d3d5c', sleeve: '#3d3d5c', pants: '#2c2f4a', hair: '#bbbbbb', hairStyle: 'bald', glasses: true, skin: '#e0ac69', expr: 'smile' });
box(0.16, 0.06, 0.03, '#ffffff', 0, 0.8, 0.22, officiant.hips);
const lampMan = makeChar({ name: 'lampMan', shirt: '#8ac926', pants: '#4a4e69', hair: '#5b3a1e', skin: '#f3c79f', expr: 'nervous' });
const lampWife = makeChar({ name: 'lampWife', shirt: '#f15bb5', pants: '#3d5a80', hair: '#1d1d1d', hairStyle: 'bun', skin: '#c68642', expr: 'yell' });
const mailman = makeChar({ name: 'mailman', shirt: '#4a6fa5', sleeve: '#4a6fa5', pants: '#2b3a67', skin: '#e0ac69', expr: 'smile' });
{ const h = mailman.headG; const fur = mat('#2e2624', { roughness: 1 }), face = mat('#6a564c', { roughness: 0.9 });
  box(0.7, 0.72, 0.68, fur, 0, 0.05, 0, h); box(0.52, 0.42, 0.08, face, 0, -0.02, 0.33, h); box(0.38, 0.22, 0.14, mat('#7a665a'), 0, -0.14, 0.4, h);
  box(0.6, 0.1, 0.12, fur, 0, 0.15, 0.36, h); for (const x of [-0.11, 0.11]) { ball(0.05, '#ffffff', x, 0.06, 0.375, h); ball(0.025, '#111111', x, 0.06, 0.42, h); ball(0.025, '#1d1d1d', x * 0.5, -0.09, 0.475, h); }
  box(0.22, 0.05, 0.02, '#1d1d1d', 0, -0.22, 0.475, h); for (const x of [-0.37, 0.37]) ball(0.09, fur, x, 0.04, 0, h);
  cyl(0.3, 0.32, 0.16, '#2b3a67', 0, 0.48, 0, h, 20); box(0.4, 0.04, 0.2, '#1d1d1d', 0, 0.41, 0.32, h); box(0.12, 0.08, 0.02, '#d4af37', 0, 0.5, 0.31, h);
  box(0.36, 0.42, 0.16, '#8a5a34', 0.5, 0.1, 0.12, mailman.hips); const st = box(0.08, 1.05, 0.44, '#6d4c41', 0.05, 0.5, 0.0, mailman.hips); st.rotation.z = -0.75; }
const mailboxGuy = makeChar({ name: 'mailboxGuy', shirt: '#ffd166', pants: '#3d5a80', hair: '#1d1d1d', hairStyle: 'spiky', skin: '#8d5524', expr: 'nervous' });
const grandpa = makeChar({ name: 'grandpa', shirt: '#8d6e63', sleeve: '#8d6e63', pants: '#4a4e69', hair: '#e0e0e0', hairStyle: 'bald', glasses: true, skin: '#f1c7a0', faceExtra: { mustache: true }, expr: 'grin' });
box(0.06, 0.8, 0.43, '#6d4c41', -0.12, 0.41, 0.005, grandpa.hips); box(0.06, 0.8, 0.43, '#6d4c41', 0.12, 0.41, 0.005, grandpa.hips);
const nia = makeChar({ name: 'nia', shirt: '#9b5de5', sleeve: '#9b5de5', pants: '#2b3a67', hair: '#2a1a10', skin: '#a86b3c', expr: 'deadpan', shoes: '#ff4d6d' });
{ for (const s of [-1, 1]) { ball(0.17, '#2a1a10', s * 0.27, 0.4, -0.02, nia.headG); } const bw = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.035, 6, 24, Math.PI), mat('#ffd23f')); bw.rotation.set(0, 0, 0); bw.position.set(0, 0.22, 0.02); bw.rotation.x = -0.2; nia.headG.add(bw); }
const mom = makeChar({ name: 'mom', shirt: '#ef476f', sleeve: '#ef476f', pants: '#3d405b', hair: '#2a1a10', hairStyle: 'bun', skin: '#a86b3c', expr: 'smile' });
const dad = makeChar({ name: 'dad', shirt: '#118ab2', pants: '#2c2f4a', hair: '#1d1d1d', glasses: true, skin: '#8d5524', expr: 'smile' });
const ray = makeChar({ name: 'ray', shirt: '#e76f51', sleeve: '#e76f51', pants: '#3d5a80', stripe: '#9b2f1f', hair: '#1d1d1d', hat: 'cap', hatColor: '#264653', skin: '#8d5524', expr: 'smile' });
const RAY = 1.1;
const principal = makeChar({ name: 'principal', shirt: '#6d597a', sleeve: '#6d597a', pants: '#3d3d5c', hair: '#9b9b9b', hairStyle: 'bun', glasses: true, skin: '#f1c7a0', expr: 'deadpan' });
const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.02), mat('#ffffff')); napkin.position.set(0, 0.55, 0.215); dad.hips.add(napkin);
const REL = [crowd[20], crowd[21], crowd[22], crowd[23], crowd[24], crowd[25], crowd[26]];

// ---------- poses / staging helpers ----------
const SIDEL = Math.PI / 2 - 0.3, SIDER = -Math.PI / 2 + 0.3;
function seat(c, side, i, base = 1, boost = 0) { const x = side < 0 ? HX - 1.85 : HX + 1.85; c.at(x, 0.55 + boost - 0.25 * base, SEATZ[i], side < 0 ? SIDEL : SIDER); c.g.scale.setScalar(base); sit(c); return c; }
function seatGrandpa() { grandpa.at(HX, 0.3, 34.1, 0); sit(grandpa); return grandpa; }
function standGrandpa(k) { const e = easeInOutBack(clamp(k), 1.6); grandpa.at(HX, lerp(0.3, 0.05, e), lerp(34.1, 34.35, e), 0); grandpa.hips.position.y = lerp(0.45, 0.8, e); grandpa.legL.rotation.x = grandpa.legR.rotation.x = lerp(-Math.PI / 2, 0, e); }
// the whole family at the table (who: list of names to include; default everyone)
function family(t, opts = {}) {
  const skip = opts.skip || [];
  if (!skip.includes('grandpa')) seatGrandpa();
  if (!skip.includes('mom')) seat(mom, -1, 0); if (!skip.includes('dad')) seat(dad, -1, 1);
  if (!skip.includes('nia')) seat(nia, 1, 0, KID, 0.18); if (!skip.includes('ray')) seat(ray, 1, 1, RAY);
  if (!skip.includes('rel')) { seat(REL[0], -1, 2); seat(REL[1], -1, 3); seat(REL[2], -1, 4); seat(REL[3], -1, 5); seat(REL[4], 1, 2); seat(REL[5], 1, 3); seat(REL[6], 1, 4); }
  for (const c of [mom, dad, nia, ray, grandpa, ...REL]) if (c.g.visible) { c.armL.rotation.x = -0.5; c.armR.rotation.x = -0.5; c.setExpr(opts.expr || 'smile'); idle(c, t); }
}
function milkInHand(c, up = 0) { c.armR.rotation.set(-0.9 - up * 1.2, 0, -0.55 * clamp(up / 0.9)); c.hold(milk, 'R'); milk.position.set(0, -0.02, 0.08); milk.rotation.set(0.9 + up * 1.5, 0, 0); }
// camera on one seated person, from across the table (side -1 left row, +1 right row)
function seatCam(side, i, u, headY = 1.7, d = 3.2, fov = 44) { const sx = HX + side * 1.85, sz = SEATZ[i]; cam([HX - side * 0.35, headY + 0.6, sz + d], [HX - side * 0.4, headY + 0.55, sz + d - 0.3], [sx, headY - 0.12, sz], [sx, headY - 0.1, sz], u, fov); }
const fountainLight = new THREE.PointLight(0xffd9b0, 0, 14, 1.2); fountainLight.position.set(0.5, 4.0, 5.0); scene.add(fountainLight);
const MOMF = [0, 0.62, 1.55];   // Mom standing in the fountain basin, water to her shins

// the family gathered round Grandpa after the hug (everyone faces him)
const GP = [HX - 0.7, 44.6];
function faceTo(c, x, z) { c.g.rotation.y = Math.atan2(x - c.g.position.x, z - c.g.position.z); }
function famCircle(t, gp = GP) {
  place(grandpa, gp[0], 0.05, gp[1], gp === GP ? 0.1 : 0.7); idle(grandpa, t);
  for (const [c, x, z, s] of [[mom, HX + 0.8, 45.9, 1], [dad, HX + 1.85, 45.5, 1], [ray, HX + 1.5, 46.9, RAY], [nia, HX + 0.45, 47.0, KID]]) { place(c, x, 0.05, z, 0, s); faceTo(c, gp[0], gp[1]); idle(c, t); }
}
const GP2 = [HX - 1.3, 44.9];
function niaCam(u) { cam([HX - 0.4, 1.62, 44.6], [HX - 0.38, 1.6, 44.8], [HX + 0.45, 1.36, 47.0], [HX + 0.45, 1.36, 47.0], u, 40); }
// ---------- HOOK: the barber hiccup, the pop, the bathtub ----------
const CHAIR = [BX, 0.42, BZ - 1.2];
const TUB = [AX + 1.0, -0.03, AZ - 2.4];
function tubGuySit(t) { place(tubGuy, ...TUB, 0); sit(tubGuy); tubGuy.setExpr('deadpan'); tubGuy.armL.rotation.set(0, 0, -0.08); tubGuy.armR.rotation.set(0, 0, 0.08); idle(tubGuy, t, 0.8); }
function barberCut(t, buzz = true) { place(barber, BX - 1.05, 0.05, BZ - 1.25, Math.PI / 2); barber.armL.rotation.set(-1.95 + (buzz ? Math.sin(t * 9) * 0.08 : 0), 0, 0.15); barber.armR.rotation.set(-0.3, 0, 0.1); barber.hold(clippers, 'L'); clippers.rotation.set(-0.3, 0, 0); }
const HOOK_CAM = [[BX + 0.9, 2.85, BZ + 3.6], [BX + 0.8, 2.8, BZ + 3.2], [BX - 0.2, 1.6, BZ - 1.2], [BX - 0.2, 1.62, BZ - 1.2]];
function hook(lt) {
  if (lt < 0.8) { setTOD('interior', V([BX, 0, BZ]));
    place(tubGuy, ...CHAIR, 0); sit(tubGuy); tubGuy.setExpr('deadpan'); tubGuy.armL.rotation.z = -0.08; tubGuy.armR.rotation.z = 0.08;
    barberCut(lt); barber.setExpr(lt > 0.5 ? 'shock' : 'grin');
    vanish(tubGuy, lt - 0.45);
    cam(HOOK_CAM[0], HOOK_CAM[1], HOOK_CAM[2], HOOK_CAM[3], clamp(lt / 0.8), 46);
  } else { const l2 = lt - 0.8; setTOD('interior', V([AX, 0, AZ]));
    tubGuySit(lt); tubGuy.setExpr(l2 < 0.4 ? 'shock' : 'deadpan'); appear(tubGuy, l2 - 0.05);
    cam([AX + 1.5, 2.5, AZ + 2.2], [AX + 1.4, 2.45, AZ + 1.8], [AX + 1.0, 1.15, AZ - 2.0], [AX + 1.0, 1.2, AZ - 2.0], clamp(l2 / 0.7), 48); }
}

// ---------- shots ----------
let FLASH = 0;
function postDraw() { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function frameReset() {
  spI = flI = drI = 0; for (const s of sparkPool) s.visible = false; for (const s of flashPool) s.visible = false; for (const s of dropPool) s.visible = false;
  for (const q of [clippers, towel, book, bouquet, letter, milk, drumstick]) q.visible = true;
  HANDHELD = 1; ONMOON = false; town.visible = true; fountainLight.intensity = 0; for (const c of clouds) c.visible = true; FLASH = 0;
}
function afterShot() {
  moon.position.copy(camera.position).add(V([-380, 460, -1050])); sunDisk.position.copy(camera.position).add(V([-700, 90, -900]));
  if (ONMOON) { moon.visible = false; earth.visible = true; const d = new THREE.Vector3(-0.1, 0.33, -1).normalize().multiplyScalar(300).applyQuaternion(camera.quaternion); earth.position.copy(camera.position).add(d); earth.rotation.y = 1.2; }
  for (const r of rings) if (r.visible) r.lookAt(camera.position);
}
// town pops for line 1: crowd members popping from place to place
const LAMP = i => { const a = i / 8 * Math.PI * 2 + 0.2; return [Math.sin(a) * 15.6, Math.cos(a) * 15.6]; };
function popper(c, from, to, tp, t, base = 1) { // from/to: [x, y, z, ry, pose]
  const age = t - tp; const p = age < 0 ? from : to; place(c, p[0], p[1], p[2], p[3]); if (p[4] === 'sit') sit(c);
  if (age < 0.16) vanish(c, age, base); else { appear(c, age - 0.16, base); }
}

const PUNCH = [5.46, 7.36, 12.12, 14.7, 16.54, 21.2, 24.6, 28.84, 35.46, 36.98, 39.88, 42.46, 44.38, 50.94, 53.14, 56.76, 57.86, 59.98, 63.44, 65.52, 67.1];
const SHOTS = [
  // 1a. HOOK: half a haircut at the barber, hic, POP, he lands in a stranger's bathtub
  { s: 0, e: 1.5, f(lt, u, t) { hook(lt); } },
  // 1b. "every hiccup teleports you somewhere random": plaza, people popping all over
  { s: 1.5, e: 3.17, f(lt, u, t) { setTOD('day', V([0, 0, 0])); crowdIdle(t, 0, 18); clearNear(0, 6, 6);
    const L1 = LAMP(0), L2 = LAMP(7);
    popper(crowd[30], [-2.6, 0.03, 5.5, 0.4], [L1[0], 4.66 - 0.25, L1[1], Math.PI, 'sit'], 1.75, t);
    popper(crowd[31], [3.2, 0.03, 4.2, -0.6], [0.0, 1.2, 0.0, 0.3], 2.2, t);
    popper(crowd[32], [-5.0, 0.03, 2.0, 0.8], [L2[0], 4.66 - 0.25, L2[1], 2.4, 'sit'], 2.6, t);
    for (const c of [crowd[30], crowd[31], crowd[32]]) if (c.g.visible) c.setExpr('shock');
    cam([1.5, 8.5, 26], [0.8, 7.0, 23.5], [0, 2.0, 4], [0, 2.2, 4], u, 52); } },
  // 2a. "See this guy?"
  { s: 3.17, e: 3.76, f(lt, u, t) { setTOD('interior', V([AX, 0, AZ])); tubGuySit(t); tubGuy.headG.rotation.y = 0.25 * ease(u);
    cam([AX + 0.6, 2.0, AZ + 1.6], [AX + 0.7, 1.95, AZ + 1.0], [AX + 1.0, 1.3, AZ - 2.3], [AX + 1.0, 1.35, AZ - 2.3], u, 46); } },
  // 2b. "Hiccupped at the barber": empty chair, hair on the floor, barber still holding the clippers
  { s: 3.76, e: 5.1, f(lt, u, t) { setTOD('interior', V([BX, 0, BZ])); barberCut(t, false); barber.setExpr('nervous'); barber.headG.rotation.y = Math.sin(t * 3) * 0.3; barber.armR.rotation.set(-0.4, 0, 0.6 + Math.sin(t * 4) * 0.1);
    cam([BX + 1.6, 2.5, BZ + 4.0], [BX + 1.3, 2.45, BZ + 3.5], [BX - 0.3, 1.5, BZ - 1.2], [BX - 0.3, 1.5, BZ - 1.2], u, 48); } },
  // 2c. "Half a haircut": close on his head, turning to show both halves
  { s: 5.1, e: 6.3, f(lt, u, t) { setTOD('interior', V([AX, 0, AZ])); tubGuySit(t); tubGuy.headG.rotation.y = Math.sin(lt * 3.2) * 0.9;
    cam([AX + 1.2, 2.55, AZ + 1.0], [AX + 1.15, 2.5, AZ + 0.6], [AX + 1.0, 1.4, AZ - 2.4], [AX + 1.0, 1.4, AZ - 2.4], u, 44); } },
  // 2d. "Now he's in a stranger's bathtub": she walks in with her towel
  { s: 6.3, e: 8.15, f(lt, u, t) { setTOD('interior', V([AX, 0, AZ])); tubGuySit(t); if (lt > 0.9) { tubGuy.armR.rotation.set(0, 0, 2.3 + Math.sin(t * 10) * 0.25); tubGuy.setExpr('nervous'); }
    const k = ease(lt / 0.9); place(stranger, lerp(AX - 2.6, AX - 1.0, k), 0.05, AZ - 1.0, Math.PI / 2 - 0.55); if (lt < 0.9) walk(stranger, lt * 7, 0.5);
    stranger.armL.rotation.x = -0.9; stranger.hold(towel, 'L'); stranger.setExpr(lt > 0.85 ? 'shock' : 'smile'); if (lt > 0.85) stranger.hips.position.y += Math.max(0, settle(lt - 0.85, 14, 6)) * 0.15;
    cam([AX + 0.2, 2.1, AZ + 5.2], [AX + 0.3, 2.1, AZ + 4.8], [AX - 0.05, 1.25, AZ - 1.6], [AX - 0.05, 1.3, AZ - 1.6], u, 48); } },
  // 3a. "Soda is banned at weddings."
  { s: 8.15, e: 9.96, f(lt, u, t) { setTOD('day', V([0, 0, -9])); wedding.visible = true; clearNear(0, W0 + 3, 7);
    place(groom, 0.6, 0.03, W0 + 0.5, -Math.PI / 2 + 0.5); place(bride, -0.6, 0.03, W0 + 0.5, Math.PI / 2 - 0.5); place(officiant, 0, 0.03, W0 - 0.7, 0); officiant.armL.rotation.x = -1.0; officiant.hold(book, 'L');
    bride.armR.rotation.x = -0.7; bride.hold(bouquet, 'R'); for (const c of [groom, bride, officiant]) idle(c, t);
    cam([2.55, 2.1, W0 + 9.3], [2.5, 2.05, W0 + 8.9], [1.15, 1.55, W0 + 0.6], [1.15, 1.55, W0 + 0.6], u, 52); } },
  // 3b. the groom sneaks a sip, hic, pop
  { s: 9.96, e: 10.95, f(lt, u, t) { setTOD('day', V([0, 0, -9])); wedding.visible = true; clearNear(0, W0 + 3, 7);
    place(groom, 0.6, 0.03, W0 + 0.5, -Math.PI / 2 + 0.5); place(bride, -0.6, 0.03, W0 + 0.5, Math.PI / 2 - 0.5); place(officiant, 0, 0.03, W0 - 0.7, 0); officiant.armL.rotation.x = -1.0; officiant.hold(book, 'L');
    bride.armR.rotation.x = -0.7; bride.hold(bouquet, 'R'); bride.setExpr(lt > 0.6 ? 'shock' : 'smile');
    const sip = easeInOutBack(clamp(lt / 0.3)); groom.armR.rotation.set(lerp(-0.3, -2.1, sip), 0, lerp(0, -0.45, sip)); handCan(groom, 'R', lerp(0, 1.4, sip)); groom.setExpr('eat'); groom.headG.rotation.x = -0.25 * sip;
    vanish(groom, lt - 0.62);
    cam([-0.3, 1.95, W0 + 5.1], [-0.3, 1.95, W0 + 4.9], [0.0, 1.7, W0 + 0.5], [0.0, 1.72, W0 + 0.5], u, 44); } },
  // 3c. "...said 'I do' from the top of the clock tower"
  { s: 10.95, e: 13.02, f(lt, u, t) { setTOD('day', V([0, 18, -28]));
    place(groom, 0, 22.45, -27.95, 0); groom.g.rotation.x = -0.42; groom.armL.rotation.set(0, 0, -1.3); groom.setExpr(lt > 0.4 ? 'grin' : 'shock');
    groom.armR.rotation.set(lt > 0.3 ? -2.6 + Math.sin(t * 12) * 0.12 : 0, 0, lt > 0.3 ? 0.3 : 1.3); groom.legL.rotation.x = 0.3; groom.legR.rotation.x = -0.1;
    appear(groom, lt - 0.05);
    const k = ease((lt - 0.9) / 1.1); cam([3.0, 23.6, -20.5], [6.5, 19.0, -11.0], [0, 23.4, -28.0], [0, 20.8, -29.0], k, 46); } },
  // 4a. "The only way home is a good scare": a man stuck on a lamp post; his wife yells BOO
  { s: 13.02, e: 14.62, f(lt, u, t) { setTOD('day', V([12, 0, -3])); const L = LAMP(2);
    place(lampMan, L[0], 4.66 - 0.25, L[1], -Math.PI / 2 - 0.4); sit(lampMan); lampMan.armL.rotation.set(-0.6, 0, -0.5); lampMan.armR.rotation.set(-0.6, 0, 0.5); lampMan.legL.rotation.x = -1.3 + Math.sin(t * 5) * 0.2; lampMan.legR.rotation.x = -1.3 - Math.sin(t * 5) * 0.2;
    lampMan.setExpr(lt > 1.3 ? 'shock' : 'nervous'); idle(lampMan, t);
    if (lt > 1.42) vanish(lampMan, lt - 1.5);
    place(lampWife, L[0] - 1.3, 0.03, L[1] + 1.5, Math.PI / 2 + 0.6); booPose(lampWife, (lt - 1.05) / 0.25, t); lookUp(lampWife, 0.45); if (lt < 1.05) { lampWife.setExpr('smug'); lampWife.armL.rotation.set(0, 0, 0); lampWife.armR.rotation.set(0, 0, 0); lampWife.hips.rotation.x = 0; }
    clearNear(L[0], L[1], 5);
    if (lt < 0.95) cam([L[0] - 3.2, 4.2, L[1] + 4.0], [L[0] - 3.0, 4.6, L[1] + 3.6], [L[0], 5.3, L[1]], [L[0], 5.4, L[1]], lt / 0.95, 46);
    else cam([L[0] - 9.6, 2.1, L[1] + 4.6], [L[0] - 9.2, 2.1, L[1] + 4.4], [L[0] - 0.8, 2.15, L[1] + 0.25], [L[0] - 0.8, 2.15, L[1] + 0.25], (lt - 0.95) / 0.7, 50); } },
  // 4b. he pops home: lands at his own front door
  { s: 14.62, e: 15.22, f(lt, u, t) { setTOD('day', V([-20, 0, 6])); const a = 9 / 12 * Math.PI * 2 + Math.PI / 12, hx = Math.sin(a) * 20.8, hz = Math.cos(a) * 20.8;
    place(lampMan, hx, 0.03, hz, a + Math.PI); lampMan.setExpr(lt > 0.3 ? 'happy' : 'shock'); appear(lampMan, lt - 0.02); clearNear(hx, hz, 4);
    cam([Math.sin(a) * 15.2, 1.9, Math.cos(a) * 15.2 + 0.6], [Math.sin(a) * 15.6, 1.9, Math.cos(a) * 15.6 + 0.6], [hx, 1.4, hz], [hx, 1.4, hz], u, 46); } },
  // 4c. "That's why the mailman wears a gorilla mask"
  { s: 15.22, e: 17.55, f(lt, u, t) { setTOD('day', V([5, 0, 50])); mailbox.visible = true; crowdStreet(t, 70, 120); clearNear(5.5, 47, 8);
    place(mailboxGuy, 4.1, 1.91, 50, Math.PI - 0.6); sit(mailboxGuy); if (lt > 1.3) mailboxGuy.g.rotation.y = 3.06; mailboxGuy.legL.rotation.x = -1.2; mailboxGuy.legR.rotation.x = -1.3; idle(mailboxGuy, t);
    if (lt < 1.3) { walkLine(mailman, 2.9, 58.5, 2.9, 51.0, lt * 1.6 + 0.5, 0.06); mailman.armL.rotation.x = -0.6; mailman.hold(letter, 'L'); mailboxGuy.setExpr('smile');
      cam([1.6, 2.5, 62.4], [1.8, 2.45, 61.6], [3.6, 2.2, 50.5], [3.6, 2.2, 50.5], lt / 1.3, 46); }
    else { const l2 = lt - 1.3; place(mailman, 2.9, 0.06, 51.0, 2.91); booPose(mailman, l2 / 0.3, t); mailman.setExpr('smile'); mailman.hold(letter, 'L');
      mailboxGuy.setExpr(l2 > 0.2 ? 'shock' : 'smile'); if (l2 > 0.2) armsUp(mailboxGuy, t, 1.5); if (l2 > 0.5) vanish(mailboxGuy, l2 - 0.62);
      cam([4.7, 2.0, 41.4], [4.7, 2.0, 41.9], [3.35, 1.85, 50.6], [3.35, 1.85, 50.6], l2 / 1.0, 40); } } },
  // 5a. "But there's one rule."
  { s: 17.55, e: 18.68, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); standGrandpa(1); grandpa.setExpr('grin'); grandpa.armR.rotation.set(0, 0, 2.5 + Math.sin(t * 6) * 0.15); grandpa.armL.rotation.set(-0.4, 0, -0.2); idle(grandpa, t);
    cam([HX + 0.5, 2.0, 37.6], [HX + 0.3, 2.0, 37.1], [HX, 1.85, 34.4], [HX, 1.85, 34.4], u, 46); } },
  // 5b. "Never laugh at Grandpa's jokes." two relatives keep a straight face
  { s: 18.68, e: 20.5, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); standGrandpa(1); grandpa.setExpr(Math.floor(t * 2) % 2 ? 'grin' : 'happy'); grandpa.armL.rotation.set(0, 0, -2.0 - Math.sin(t * 8) * 0.3); grandpa.armR.rotation.set(0, 0, 2.0 + Math.sin(t * 8) * 0.3);
    seat(REL[1], -1, 1); seat(REL[4], 1, 1); for (const c of [REL[1], REL[4]]) { c.setExpr('deadpan'); idle(c, t, 0.5); c.armL.rotation.x = c.armR.rotation.x = -0.5; }
    cam([HX + 0.2, 2.6, 46.6], [HX + 0.1, 2.5, 45.9], [HX, 1.6, 36.0], [HX, 1.65, 36.0], u, 46); } },
  // 5c. "Laughing gives you hiccups." one cracks up, hic, pop
  { s: 20.5, e: 21.96, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); standGrandpa(1); grandpa.setExpr('grin');
    seat(REL[4], 1, 1); if (lt < 0.15) REL[4].setExpr('strain'); else laugh(REL[4], t, ease((lt - 0.1) / 0.2));
    vanish(REL[4], lt - 1.0);
    seatCam(1, 1, u, 1.83, 3.6, 46); } },
  // 6. "My name is Nia, and I've never laughed at one. Not once."
  { s: 21.96, e: 25.27, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); place(nia, HX + 0.8, 0.05, 44.3, 0.33, KID);
    standGrandpa(1); grandpa.setExpr(Math.floor(t * 2.5) % 2 ? 'grin' : 'happy'); grandpa.armL.rotation.set(0, 0, -2.2 - Math.sin(t * 8) * 0.3); grandpa.armR.rotation.set(0, 0, 2.2 + Math.sin(t * 8) * 0.3);
    if (lt < 0.9) { nia.setExpr('smile'); nia.armR.rotation.set(0, 0, 2.4 + Math.sin(t * 11) * 0.3); }
    else if (lt < 2.4) { nia.setExpr('deadpan'); idle(nia, t); }
    else { nia.setExpr('deadpan'); const k = (lt - 2.4) / 0.35; act(nia, {}, { armL: [-1.35, 0, 0.75], armR: [-1.35, 0, -0.75] }, k); nia.headG.rotation.y = Math.sin((lt - 2.4) * 12) * 0.3 * clamp(1 - (lt - 2.6) / 0.6); }
    cam([HX + 2.0, 1.6, 47.9], [HX + 1.9, 1.6, 47.4], [HX + 0.62, 1.45, 43.0], [HX + 0.62, 1.48, 43.0], u, 46); } },
  // 7a. "Then came the holiday dinner." Mom brings in the turkey
  { s: 25.27, e: 26.72, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; family(t, { skip: ['mom'] });
    const k = ease(lt / 1.1); turkey.position.set(lerp(HX - 0.9, HX, k), lerp(1.75, 1.13, k), lerp(42.6, 38.4, k)); place(mom, lerp(HX - 1.6, HX - 1.0, k), 0.05, lerp(44, 39.4, k), lerp(Math.PI, Math.PI + 0.9, k)); if (lt < 1.1) walk(mom, lt * 7, 0.4); mom.armL.rotation.x = mom.armR.rotation.x = -1.4; mom.setExpr('happy');
    if (lt > 1.1) { mom.armL.rotation.x = mom.armR.rotation.x = -0.9; }
    cam([HX + 0.4, 3.0, 48.0], [HX + 0.3, 2.8, 47.0], [HX, 1.3, 39.0], [HX, 1.3, 38.6], u, 48); } },
  // 7b. "The whole family."
  { s: 26.72, e: 27.46, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; family(t); turkey.position.set(HX, 1.13, 38.4);
    cam([HX, 4.2, 47.6], [HX, 4.0, 47.0], [HX, 1.2, 38.0], [HX, 1.2, 38.0], u, 50); } },
  // 7c. "Twelve people." glide down the table
  { s: 27.46, e: 28.66, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; family(t); turkey.position.set(HX, 1.13, 38.4);
    cam([HX, 2.3, 44.5], [HX, 2.3, 40.0], [HX, 1.6, 38.5], [HX, 1.7, 34.5], u, 52); } },
  // 7d. "One turkey."
  { s: 28.66, e: 29.57, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; family(t); turkey.position.set(HX, 1.13, 38.4);
    cam([HX + 0.05, 2.6, 40.3], [HX + 0.05, 2.25, 39.9], [HX, 1.25, 38.4], [HX, 1.25, 38.4], u, 44); } },
  // 8. Grandpa stands up: "Why did the turkey cross the road?"
  { s: 29.57, e: 32.89, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); family(t, { skip: ['grandpa'], expr: lt > 1.6 ? 'nervous' : 'smile' });
    standGrandpa((lt - 0.4) / 0.7); grandpa.setExpr(lt > 1.6 ? 'smug' : 'grin');
    if (lt > 1.4) { grandpa.armR.rotation.set(0, 0, 2.6 + Math.sin(t * 5) * 0.1); grandpa.armL.rotation.set(-0.6, 0, -0.3); }
    if (lt < 1.6) cam([HX + 0.2, 3.1, 42.0], [HX + 0.1, 3.0, 41.2], [HX, 1.6, 34.5], [HX, 1.9, 34.5], lt / 1.6, 46);
    else cam([HX + 0.3, 2.1, 37.6], [HX + 0.25, 2.1, 37.0], [HX, 1.95, 34.4], [HX, 1.95, 34.4], (lt - 1.6) / 1.7, 46); } },
  // 9a. "Nobody wanted to laugh." everybody holding it in
  { s: 32.89, e: 34.38, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); family(t, { skip: ['grandpa'], expr: 'strain' }); standGrandpa(1); grandpa.setExpr('grin'); nia.setExpr('deadpan');
    for (const c of [mom, dad, ray, ...REL]) c.hips.scale.y *= 1 + Math.sin(t * 25 + c.g.position.z) * 0.02;
    cam([HX - 1.0, 2.45, 42.6], [HX - 1.0, 2.45, 40.2], [HX + 1.85, 1.65, 38.6], [HX + 1.85, 1.65, 36.0], u, 46); } },
  // 9b. Uncle Ray sips his milk... and snorts it out of his nose
  { s: 34.38, e: 36.86, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); family(t, { skip: ['grandpa'], expr: 'strain' }); standGrandpa(1); grandpa.setExpr('grin');
    const sip = easeInOutBack(clamp((lt - 0.1) / 0.4)) * (1 - ease((lt - 0.68) / 0.2)); milkInHand(ray, sip * 0.9); ray.setExpr(lt < 0.68 ? 'strain' : 'shock');
    if (lt > 0.68) { const h = headW(ray), a = SIDER; const dx = Math.sin(a), dz = Math.cos(a); drops(h.x + dx * 0.3, h.y - 0.02, h.z + dz * 0.3, dx * 2.6, 0.6, dz * 2.6, lt - 0.68, 0xffffff, 22, 0.8, 6, 0.7); drops(h.x + dx * 0.3, h.y - 0.02, h.z + dz * 0.3, dx * 1.6, 1.0, dz * 1.6, lt - 0.7, 0xffffff, 14, 0.8, 6, 0.5); puff(h.x + dx * 0.45, h.y - 0.02, h.z + dz * 0.45, lt - 0.68, 0.45, WHITE, 5, 0.7); ray.headG.rotation.x = -0.3 * settle(lt - 0.68, 10, 3); }
    seatCam(1, 1, u, 1.96, 3.4, 44); } },
  // 10. "And everybody lost it."
  { s: 36.86, e: 38.43, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); family(t, { skip: ['grandpa'] }); standGrandpa(1); grandpa.setExpr('happy'); armsUp(grandpa, t, 1);
    for (const c of [mom, dad, ray, ...REL]) laugh(c, t + c.g.position.z, 1); nia.setExpr('deadpan'); milkInHand(ray, 0);
    cam([HX, 3.6, 46.0], [HX, 3.4, 45.0], [HX, 1.4, 38.0], [HX, 1.4, 38.0], u, 50, 0.025, t); } },
  // 11a. Hic: Mom pops
  { s: 38.43, e: 38.92, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); family(t, { skip: ['grandpa'] }); standGrandpa(1); for (const c of [mom, dad, ray, ...REL]) laugh(c, t + c.g.position.z, 1); nia.setExpr('deadpan');
    vanish(mom, lt - 0.3); seatCam(-1, 0, u, 1.83, 3.4, 44); } },
  // 11b. "Mom landed in the town fountain."
  { s: 38.92, e: 40.85, f(lt, u, t) { setTOD('sunset', V([0, 0, 0])); crowdIdle(t, 0, 10, 2, 99); clearNear(0, 2, 5);
    fountainLight.intensity = 30; place(mom, ...MOMF, 0.15); mom.setExpr(lt > 0.5 ? 'deadpan' : 'shock'); mom.armL.rotation.z = -0.5; mom.armR.rotation.z = 0.5; appear(mom, lt - 0.04);
    drops(MOMF[0], 1.0, MOMF[2], 0, 3.4, 0, lt - 0.3, 0x9fd8ff, 20, 0.95, 9, 2.4); drops(MOMF[0], 1.0, MOMF[2], 0, 2.6, 0, lt - 0.42, 0x9fd8ff, 14, 0.8, 9, 1.8); idle(mom, t);
    cam([1.4, 2.6, 7.6], [1.2, 2.5, 6.8], [0.0, 1.9, 1.5], [0.0, 1.95, 1.5], u, 46); } },
  // 11c. Hic: Dad pops
  { s: 40.85, e: 41.22, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); family(t, { skip: ['grandpa', 'mom'] }); standGrandpa(1); for (const c of [dad, ray, ...REL]) laugh(c, t + c.g.position.z, 1); nia.setExpr('deadpan');
    vanish(dad, lt - 0.2); seatCam(-1, 1, u, 1.83, 3.4, 44); } },
  // 11d. "Dad was in my principal's office."
  { s: 41.22, e: 43.12, f(lt, u, t) { setTOD('interior', V([OX, 0, OZ])); place(dad, OX - 1.1, 0.17, OZ - 0.15, 0.35); sit(dad); dad.armL.rotation.x = -0.9; dad.hold(drumstick, 'L'); drumstick.rotation.set(-0.5, 0, 0); dad.setExpr(lt > 0.5 ? 'nervous' : 'shock'); appear(dad, lt - 0.04); idle(dad, t, 0.6);
    place(principal, OX + 0.8, 0.05, OZ - 2.2, -0.15); crossArms(principal); principal.setExpr('deadpan'); principal.headG.rotation.y = -0.35; idle(principal, t, 0.4);
    HANDHELD = 0; FOCUS = V([OX - 0.45, 1.25, OZ - 0.6]); cam([OX - 0.5, 1.8, OZ + 5.0], [OX - 0.5, 1.78, OZ + 4.8], [OX - 0.5, 1.3, OZ - 0.6], [OX - 0.5, 1.3, OZ - 0.6], u, 48); } },
  // 12a. Hic: Uncle Ray pops, milk and all
  { s: 43.12, e: 43.5, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); family(t, { skip: ['grandpa', 'mom', 'dad'] }); standGrandpa(1); for (const c of [ray, ...REL]) laugh(c, t + c.g.position.z, 1); milkInHand(ray, 0); nia.setExpr('deadpan');
    vanish(ray, lt - 0.18, RAY); seatCam(1, 1, u, 1.96, 3.4, 44); } },
  // 12b. "Uncle Ray was on the moon. Still holding his milk."
  { s: 43.5, e: 46.32, f(lt, u, t) { moonLight(V([MX, 0, MZ])); moonSet.visible = true;
    const y = mY(MX, MZ) + Math.abs(Math.sin(lt * 1.6)) * 0.12; place(ray, MX, y, MZ, 0.15, RAY); milkInHand(ray, 0.1); ray.setExpr(lt > 0.5 ? 'deadpan' : 'shock'); appear(ray, lt - 0.05, RAY); idle(ray, t);
    if (lt < 1.4) cam([MX + 1.5, 2.6, MZ + 7.5], [MX + 1.3, 2.4, MZ + 6.6], [MX, 2.4, MZ], [MX, 2.4, MZ], lt / 1.4, 48);
    else cam([MX + 1.1, 2.3, MZ + 4.2], [MX + 1.0, 2.25, MZ + 3.8], [MX + 0.25, 1.95, MZ + 0.2], [MX + 0.25, 1.95, MZ + 0.2], (lt - 1.4) / 1.4, 44); } },
  // 13a. "Only Grandpa and I were left."
  { s: 46.32, e: 48.0, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); seatGrandpa(); grandpa.setExpr('grin'); idle(grandpa, t); seat(nia, 1, 0, KID, 0.18); nia.setExpr('deadpan'); idle(nia, t);
    cam([HX - 4.0, 2.95, 40.3], [HX - 3.4, 2.85, 39.6], [HX + 0.9, 1.55, 34.95], [HX + 0.9, 1.55, 34.95], u, 48); } },
  // 13b. "So I chugged a soda." ... hic
  { s: 48.0, e: 49.66, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); seatGrandpa(); grandpa.setExpr(lt > 0.8 ? 'shock' : 'grin'); seat(nia, 1, 0, KID, 0.18);
    const k = clamp((lt - 0.2) / 0.5); act(nia, { armR: [-0.5, 0, 0] }, { armR: [-2.5, 0, -0.35] }, k); handCan(nia, 'R', lerp(0, 1.9, easeInOutBack(k))); nia.headG.rotation.x = -0.35 * easeInOutBack(k) + (lt > 0.7 && lt < 1.3 ? Math.sin(lt * 30) * 0.04 : 0); nia.setExpr(lt < 0.7 ? 'smug' : lt < 1.3 ? 'eat' : 'strain');
    vanish(nia, lt - 1.6, KID);
    seatCam(1, 0, u, 1.73, 3.0, 44); } },
  // 14a. "Hic. A bathroom." the bathtub guy's bathroom
  { s: 49.66, e: 50.6, f(lt, u, t) { setTOD('interior', V([AX, 0, AZ])); tubGuySit(t); tubGuy.armR.rotation.set(0, 0, 2.3 + Math.sin(t * 10) * 0.25);
    place(nia, AX - 0.5, 0.05, AZ - 0.9, 0.6, KID); nia.setExpr('shock'); appear(nia, lt - 0.03, KID); vanish(nia, lt - 0.92, KID);
    cam([AX - 0.4, 1.8, AZ + 3.8], [AX - 0.3, 1.8, AZ + 3.5], [AX + 0.2, 1.2, AZ - 1.4], [AX + 0.2, 1.2, AZ - 1.4], u, 48); } },
  // 14b. "Hic. A different bathroom."
  { s: 50.6, e: 51.86, f(lt, u, t) { setTOD('interior', V([CX, 0, CZ])); place(nia, CX + 0.2, 0.05, CZ - 0.6, Math.sin(lt * 3) * 0.6, KID); nia.setExpr('nervous'); appear(nia, lt - 0.02, KID); vanish(nia, lt - 1.2, KID);
    cam([CX - 0.3, 1.6, CZ + 3.4], [CX - 0.2, 1.6, CZ + 3.1], [CX + 0.1, 1.15, CZ - 1.0], [CX + 0.1, 1.15, CZ - 1.0], u, 50); } },
  // 15a. "Hic. Mom." ... "Boo." Mom popped
  { s: 51.86, e: 53.42, f(lt, u, t) { setTOD('sunset', V([0, 0, 0])); crowdIdle(t, 0, 10, 2, 99); clearNear(0, 2, 5);
    fountainLight.intensity = 30; place(mom, ...MOMF, -0.3); mom.setExpr('deadpan'); mom.armL.rotation.z = -0.5; mom.armR.rotation.z = 0.5; idle(mom, t); vanish(mom, lt - 1.28);
    place(nia, -1.45, 0.3, 2.95, 2.4, KID); appear(nia, lt - 0.06, KID); if (lt > 0.85) { booPose(nia, (lt - 0.88) / 0.2, t); mom.setExpr('shock'); } else nia.setExpr('smug');
    cam([-0.75, 2.5, 8.4], [-0.85, 2.45, 7.8], [-0.85, 1.75, 2.0], [-0.85, 1.75, 2.0], u, 46); } },
  // 15b. "...popped home." Mom lands back at the dinner table
  { s: 53.42, e: 54.08, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); seatGrandpa(); grandpa.setExpr('happy');
    place(mom, HX - 0.6, 0.05, 44.4, 0.1); mom.setExpr(lt > 0.3 ? 'happy' : 'shock'); appear(mom, lt - 0.03); mom.armL.rotation.z = -2.4 * ease((lt - 0.3) / 0.2); mom.armR.rotation.z = 2.4 * ease((lt - 0.3) / 0.2);
    cam([HX - 0.3, 1.95, 49.2], [HX - 0.3, 1.95, 48.8], [HX - 0.4, 1.5, 43.5], [HX - 0.4, 1.5, 43.5], u, 46); } },
  // 15c. "Hic. Boo." Dad in the office
  { s: 54.08, e: 54.86, f(lt, u, t) { setTOD('interior', V([OX, 0, OZ])); place(dad, OX - 1.1, 0.17, OZ - 0.15, 0.35); sit(dad); dad.armL.rotation.x = -0.9; dad.hold(drumstick, 'L'); drumstick.rotation.set(-0.5, 0, 0); dad.setExpr(lt > 0.25 ? 'shock' : 'nervous'); vanish(dad, lt - 0.64);
    place(principal, OX + 0.8, 0.05, OZ - 2.2, -0.15); crossArms(principal); principal.setExpr(lt > 0.3 ? 'shock' : 'deadpan');
    place(nia, OX - 1.9, 0.05, OZ + 0.2, Math.PI / 2 - 0.35, KID); appear(nia, lt - 0.02, KID); if (lt > 0.14) booPose(nia, (lt - 0.16) / 0.15, t); else nia.setExpr('smug');
    cam([OX - 1.75, 1.6, OZ + 4.7], [OX - 1.77, 1.6, OZ + 4.5], [OX - 1.6, 1.2, OZ - 0.2], [OX - 1.6, 1.2, OZ - 0.2], u, 44); } },
  // 15d. "Dad popped home."
  { s: 54.86, e: 55.69, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); seatGrandpa(); grandpa.setExpr('happy');
    place(mom, HX - 0.6, 0.05, 44.4, 0.5); mom.setExpr('happy'); idle(mom, t); place(dad, HX + 0.5, 0.05, 44.6, -0.4); dad.hold(drumstick, 'R'); dad.armR.rotation.x = -0.6; drumstick.rotation.set(-0.5, 0, 0); dad.setExpr(lt > 0.4 ? 'happy' : 'shock'); appear(dad, lt - 0.12);
    cam([HX, 1.95, 49.2], [HX, 1.95, 48.8], [HX, 1.5, 43.6], [HX, 1.5, 43.6], u, 46); } },
  // 16a. "Hic. The moon."
  { s: 55.69, e: 56.44, f(lt, u, t) { moonLight(V([MX, 0, MZ])); moonSet.visible = true; place(ray, MX, mY(MX, MZ), MZ, 0.15, RAY); milkInHand(ray, 0.1); ray.setExpr('deadpan'); idle(ray, t);
    place(nia, MX - 1.5, mY(MX - 1.5, MZ + 0.8), MZ + 0.8, 1.9, KID); appear(nia, lt - 0.04, KID); nia.setExpr('smug');
    cam([MX - 0.5, 2.3, MZ + 6.6], [MX - 0.5, 2.25, MZ + 6.1], [MX - 0.7, 1.6, MZ + 0.4], [MX - 0.7, 1.6, MZ + 0.4], u, 46); } },
  // 16b. "I yelled boo."
  { s: 56.44, e: 57.0, f(lt, u, t) { moonLight(V([MX, 0, MZ])); moonSet.visible = true; place(ray, MX, mY(MX, MZ), MZ, 0.15, RAY); milkInHand(ray, 0.1); ray.setExpr('deadpan');
    place(nia, MX - 1.5, mY(MX - 1.5, MZ + 0.8), MZ + 0.8, 1.35, KID); booPose(nia, lt / 0.18, t);
    cam([MX - 0.75, 1.7, MZ + 6.0], [MX - 0.75, 1.7, MZ + 5.6], [MX - 0.75, 1.45, MZ + 0.4], [MX - 0.75, 1.45, MZ + 0.4], u, 46); } },
  // 16c. "Uncle Ray screamed." slow moon jump, milk floating out of the glass
  { s: 57.0, e: 58.42, f(lt, u, t) { moonLight(V([MX, 0, MZ])); moonSet.visible = true; const j = Math.sin(clamp(lt / 1.4) * Math.PI) * 1.1;
    place(ray, MX, mY(MX, MZ) + j, MZ, 0.15, RAY); milkInHand(ray, 0.1); ray.setExpr('shock'); armsUp(ray, t, 1); ray.armR.rotation.set(-1.4, 0, 0.9); ray.legL.rotation.x = 0.4; ray.legR.rotation.x = -0.3;
    const g = new THREE.Vector3(); milk.getWorldPosition(g); drops(g.x, g.y + 0.15, g.z, 0.1, 0.9, 0.2, lt, 0xffffff, 10, 1.4, 0.6, 0.5);
    place(nia, MX - 1.5, mY(MX - 1.5, MZ + 0.8), MZ + 0.8, 1.35, KID); booPose(nia, 1, t);
    cam([MX + 0.8, 1.8, MZ + 4.6], [MX + 0.7, 2.0, MZ + 4.3], [MX - 0.1, 1.9 + j * 0.6, MZ], [MX - 0.1, 1.9 + j * 0.6, MZ], u, 48); } },
  // 16d. "I screamed." both screaming
  { s: 58.42, e: 59.35, f(lt, u, t) { moonLight(V([MX, 0, MZ])); moonSet.visible = true;
    place(ray, MX, mY(MX, MZ), MZ, 0.15, RAY); milkInHand(ray, 0.1); scream(ray, t); ray.armR.rotation.set(-1.4, 0, 0.9);
    place(nia, MX - 1.5, mY(MX - 1.5, MZ + 0.8), MZ + 0.8, 0.7, KID); scream(nia, t + 1);
    cam([MX - 0.9, 1.7, MZ + 5.0], [MX - 0.9, 1.7, MZ + 4.7], [MX - 0.9, 1.45, MZ + 0.4], [MX - 0.9, 1.45, MZ + 0.4], u, 46, 0.02, t); } },
  // 17a. "We both popped..."
  { s: 59.35, e: 59.95, f(lt, u, t) { moonLight(V([MX, 0, MZ])); moonSet.visible = true;
    place(ray, MX, mY(MX, MZ), MZ, 0.15, RAY); milkInHand(ray, 0.1); scream(ray, t); ray.armR.rotation.set(-1.4, 0, 0.9); vanish(ray, lt - 0.37, RAY);
    place(nia, MX - 1.5, mY(MX - 1.5, MZ + 0.8), MZ + 0.8, 0.7, KID); scream(nia, t + 1); vanish(nia, lt - 0.37, KID);
    cam([MX - 0.9, 1.9, MZ + 6.0], [MX - 0.9, 1.9, MZ + 5.8], [MX - 0.9, 1.45, MZ + 0.4], [MX - 0.9, 1.45, MZ + 0.4], u, 46); } },
  // 17b. "...home." back at the table, family cheering
  { s: 59.95, e: 60.7, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); seatGrandpa(); grandpa.setExpr('happy');
    place(mom, HX - 1.3, 0.05, 44.0, 0.6); place(dad, HX + 1.3, 0.05, 44.0, -0.6); for (const c of [mom, dad]) { c.setExpr('happy'); armsUp(c, t, 1); } dad.hold(drumstick, 'R'); drumstick.rotation.set(0, 0, 0);
    place(ray, HX + 0.45, 0.05, 44.7, 0, RAY); milkInHand(ray, 0.1); ray.setExpr(lt > 0.35 ? 'happy' : 'shock'); appear(ray, lt - 0.04, RAY);
    place(nia, HX - 0.45, 0.05, 45.0, 0, KID); nia.setExpr(lt > 0.35 ? 'smile' : 'shock'); appear(nia, lt - 0.04, KID);
    cam([HX, 2.4, 51.4], [HX, 2.35, 51.0], [HX, 1.35, 44.3], [HX, 1.35, 44.3], u, 48); } },
  // 18a. "Everyone hugged."
  { s: 60.7, e: 61.65, f(lt, u, t) { setTOD('interior', V([HX, 0, 40])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4);
    const k = easeInOutBack(clamp(lt / 0.45)); const sq = 1 - 0.35 * k;
    const ppl = [[mom, -1.3 * sq, 44.0, 0.6], [dad, 1.3 * sq, 44.0, -0.6], [ray, 0.45 * sq, 44.7 - 0.2 * k, 0, RAY], [nia, -0.45 * sq, 45.0 - 0.2 * k, 0, KID], [grandpa, 0, 43.4 + 0.2 * k, Math.PI]];
    for (const [c, x, z, ry, s] of ppl) { place(c, HX + x, 0.05, z, ry, s || 1); c.setExpr('happy'); c.armL.rotation.set(-1.3 * k, 0, -0.6 * k); c.armR.rotation.set(-1.3 * k, 0, 0.6 * k); c.hips.rotation.z = Math.sin(t * 6 + x) * 0.06 * k; }
    ray.hold(milk, 'R'); milk.position.set(0, -0.02, 0.08); dad.hold(drumstick, 'R');
    cam([HX + 0.6, 2.5, 50.6], [HX + 0.5, 2.45, 50.0], [HX, 1.3, 44.2], [HX, 1.3, 44.2], u, 48); } },
  // 18b. "Then Grandpa said, 'Want to hear the punchline?'" then the family's faces
  { s: 61.65, e: 64.23, f(lt, u, t) { setTOD('interior', V([HX, 0, 42])); turkey.visible = true; turkey.position.set(HX, 1.13, 38.4); famCircle(t);
    for (const c of [mom, dad, ray, nia]) { c.setExpr(lt > 1.6 ? 'shock' : 'smile'); if (lt > 1.6) { const k = easeOutBack(clamp((lt - 1.6) / 0.3)); c.hips.rotation.x = -0.15 * k; c.armL.rotation.set(-1.1 * k, 0, -0.4 * k); c.armR.rotation.set(-1.1 * k, 0, 0.4 * k); } }
    ray.hold(milk, 'R'); milk.position.set(0, -0.02, 0.08); milk.rotation.set(0, 0, 0); if (lt > 1.6) milk.rotation.x = 1.1; nia.setExpr('deadpan');
    grandpa.setExpr('smug'); grandpa.armR.rotation.set(0, 0, 2.6 + Math.sin(t * 5) * 0.1);
    if (lt < 1.6) cam([HX - 1.5, 2.1, 49.0], [HX - 1.45, 2.05, 48.5], [HX - 0.7, 1.85, 44.6], [HX - 0.7, 1.85, 44.6], lt / 1.6, 44);
    else cam([HX - 2.3, 2.25, 45.1], [HX - 2.25, 2.2, 45.3], [HX + 1.2, 1.5, 46.4], [HX + 1.2, 1.5, 46.4], (lt - 1.6) / 1.0, 50); } },
  // 19. "And for the first time ever, I laughed."
  { s: 64.23, e: 66.25, f(lt, u, t) { setTOD('interior', V([HX, 0, 42])); famCircle(t, GP2); for (const c of [mom, dad, ray]) c.setExpr('shock'); ray.hold(milk, 'R'); milk.position.set(0, -0.02, 0.08);
    grandpa.setExpr(lt > 1.3 ? 'happy' : 'smug');
    if (lt < 1.2) { nia.setExpr('deadpan'); nia.hips.scale.y *= 1 + Math.sin(t * 30) * 0.015 * clamp(lt - 0.6); }
    else { laugh(nia, t, easeOutBack(clamp((lt - 1.2) / 0.3))); for (const c of [mom, dad, ray]) c.setExpr('happy'); }
    niaCam(u); } },
  // 20a. Hic
  { s: 66.25, e: 66.55, f(lt, u, t) { setTOD('interior', V([HX, 0, 42])); famCircle(t, GP2); laugh(nia, t, 1); grandpa.setExpr('happy'); ray.hold(milk, 'R'); milk.position.set(0, -0.02, 0.08);
    vanish(nia, lt - 0.2, KID); niaCam(1); } },
  // 20b. "Hi again, bathtub guy."
  { s: 66.55, e: 67.85, f(lt, u, t) { setTOD('interior', V([AX, 0, AZ])); tubGuySit(t); if (lt > 0.55) { tubGuy.armR.rotation.set(0, 0, 2.3 + Math.sin(t * 10) * 0.25); }
    place(nia, AX - 0.5, 0.05, AZ - 0.9, 0.6, KID); appear(nia, lt - 0.03, KID); nia.setExpr(lt > 0.3 ? 'happy' : 'shock'); if (lt > 0.1) nia.armL.rotation.set(0, 0, -2.4 - Math.sin(t * 11) * 0.3);
    cam([AX - 0.3, 1.85, AZ + 3.9], [AX - 0.1, 1.8, AZ + 3.3], [AX + 0.25, 1.2, AZ - 1.5], [AX + 0.3, 1.2, AZ - 1.6], u, 48); } },
  // 21. loop: rise, white flash, land on the opening hook
  { s: 67.85, e: END, f(lt, u, t) {
    if (lt < 0.375) { setTOD('interior', V([AX, 0, AZ])); tubGuySit(t); tubGuy.armR.rotation.set(0, 0, 2.3 + Math.sin(t * 10) * 0.25); place(nia, AX - 0.5, 0.05, AZ - 0.9, 0.6, KID); nia.setExpr('happy'); nia.armL.rotation.set(0, 0, -2.4 - Math.sin(t * 11) * 0.3);
      FLASH = ease((lt - 0.125) / 0.25); cam([AX - 0.1, 1.8, AZ + 3.3], [AX - 0.1, 4.0, AZ + 2.6], [AX + 0.3, 1.2, AZ - 1.6], [AX + 0.3, 2.6, AZ - 1.6], ease(lt / 0.375), 48); }
    else { hook(t - END); FLASH = 1 - ease((lt - 0.375) / 0.25); } } },
];
const _shotF = SHOTS.map(s => s.f); SHOTS.forEach((s, i) => { s.f = (lt, u, t) => { _shotF[i](lt, u, t); }; });
