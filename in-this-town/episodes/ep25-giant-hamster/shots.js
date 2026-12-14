// ---------- Ep 25: Giant Hamster (every shot is a pure function of t) ----------
{ const base = ['PEANUT', 'ELI', 'HAMSTER', 'LOVE', 'BIG', 'CAT', 'PONY', 'DOOR', 'LESS', 'TRIED', 'BORING', 'HUG', 'FOOT', 'MAYOR', 'LADDER', 'SIRENS', 'TRUCK', 'RIVER', 'WALL', 'SEED', 'SUNFLOWER', 'CHEERED', 'LOVED', 'GREW', 'FIELD', 'HILL', 'PET', 'SO', 'MUCH', 'GOLDFISH', 'CAR', 'BUS', 'BEAN', 'FOX', 'DOG', 'HOUSE', 'MOM', 'DAY'];
  KEY = new Set(base.flatMap(w => [w, w + '.', w + ',', w + '"', w + '."', w + ',"'])); }
const END = 55.93;
const KID = 0.8, SWK = 0.16, RDY = 0.1, GP = 0.03;
HANDHELD = 1;
const specials = [];

// ---------- town prep ----------
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
/* the river crosses the street at z 61 to 68: cut the road tile and sidewalks, drop the two street houses beside it */
for (const o of town.children) if (Math.abs(o.position.z - 64.5) < 0.01 && Math.abs(o.position.x) < 0.01 && o.position.y > 0.05 && o.position.y < 0.07) o.visible = false;
for (const o of town.children.filter(o => o.geometry && o.geometry.parameters && o.geometry.parameters.depth === 120)) { o.visible = false; const x = o.position.x;
  box(3.6, 0.16, 42, '#d8d1c3', x, 0.08, 40, town, { sharp: true }).castShadow = false; box(3.6, 0.16, 71, '#d8d1c3', x, 0.08, 104.5, town, { sharp: true }).castShadow = false; }
function clearLot(i) { const h = streetHouses[i]; h.visible = false; const x = h.position.x, z = h.position.z; const sx = Math.sign(x);
  for (const o of town.children) { if (Math.abs(o.position.y) < 0.01 && Math.abs(o.position.x - sx * 7.9) < 0.05 && (Math.abs(o.position.z - (z - 2.6)) < 0.05 || Math.abs(o.position.z - (z + 3.2)) < 0.05)) o.visible = false; } }
clearLot(6); clearLot(7); /* z 63 both sides */
clearLot(2); /* z 41 left: Eli's house is built here */
clearLot(13); /* z 96 right: the fire station */
fountain.visible = true;

// ---------- helpers ----------
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
function env(x, z) { setTOD('day', V([x, 0, z])); }
function sm(a, b, x) { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); }
function LT(t, a, b) { return clamp((t - a) / (b - a)); }
const faceTo = (c, x, z) => Math.atan2(x - c.g.position.x, z - c.g.position.z);
function RB(w, h, d, r, col, x, y, z, parent) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? mat(col) : col); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
function ball(r, col, x, y, z, parent, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), typeof col === 'string' ? mat(col) : col); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; if (parent) parent.add(m); return m; }
function newSet() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); return g; }
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
/* a blink every few seconds */
const blink = t => { const u = ((t * 0.37) % 1); return u > 0.94 ? 0.12 : 1; };

// ===================== cast =====================
const eli = makeChar({ name: 'Eli', shirt: '#2f80ed', sleeve: '#2f80ed', pants: '#3d5a80', hair: '#5b3a1e', hairStyle: 'short', expr: 'smile', skin: '#f1c27d', shoes: '#f4f4f4' });
const mom = makeChar({ name: 'Mom', shirt: '#e07a9b', sleeve: '#e07a9b', pants: '#4a4e69', hair: '#6b3a1e', hairStyle: 'bun', expr: 'smile', skin: '#f1c27d', shoes: '#8a5a34' });
const lee = makeChar({ name: 'MissLee', shirt: '#9b5de5', sleeve: '#9b5de5', pants: '#3d5a80', hair: '#d8d8d8', hairStyle: 'bun', glasses: true, expr: 'happy', skin: '#e0ac69', shoes: '#ff8fab' });
const fox = makeChar({ name: 'Fox', shirt: '#6d4c41', sleeve: '#6d4c41', pants: '#2c2f4a', hair: '#d9652b', hairStyle: 'spiky', expr: 'deadpan', skin: '#f3c79f', shoes: '#2a2a2a', faceExtra: { mustache: true } });
const mayor = makeChar({ name: 'Mayor', shirt: '#7a1f3d', sleeve: '#7a1f3d', pants: '#22222a', hat: 'tophat', sash: '#ffd23f', hair: '#9b9b9b', expr: 'smug', skin: '#f3c79f', shoes: '#15151a', faceExtra: { mustache: true } });
const chief = makeChar({ name: 'Chief', shirt: '#d62828', sleeve: '#d62828', pants: '#2b2d42', hat: 'cap', hatColor: '#f4c20d', hair: '#3b2b20', expr: 'smile', skin: '#c68642', shoes: '#1d1d1d', stripe: '#f4c20d' });
const fire2 = makeChar({ name: 'Fire2', shirt: '#d62828', sleeve: '#d62828', pants: '#2b2d42', hat: 'cap', hatColor: '#f4c20d', hair: '#a52a2a', expr: 'nervous', skin: '#f3c79f', shoes: '#1d1d1d' });

// ===================== Peanut: round blocky hamster (tan and white), 1 m tall at scale 1, faces +z =====================
function makeHam() {
  const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g);
  const tan = '#d9a35f', dark = '#b5803f', cream = '#fbf0dc', pink = '#f4a3ab';
  const body = RB(1.0, 0.86, 1.05, 0.3, tan, 0, 0.45, -0.05, g);
  RB(0.7, 0.58, 0.55, 0.25, cream, 0, 0.32, 0.28, g);
  RB(0.3, 0.06, 0.8, 0.03, dark, 0, 0.9, -0.1, g);
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.42); g.add(head);
  RB(0.96, 0.74, 0.64, 0.28, tan, 0, 0, 0, head);
  for (const s of [-1, 1]) RB(0.32, 0.4, 0.3, 0.13, cream, s * 0.36, -0.1, 0.17, head);
  RB(0.42, 0.26, 0.2, 0.1, cream, 0, -0.07, 0.3, head);
  RB(0.12, 0.08, 0.06, 0.03, pink, 0, 0.0, 0.41, head);
  RB(0.09, 0.09, 0.03, 0.01, '#ffffff', 0, -0.1, 0.4, head);
  const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.22, 0.1, 0.31); head.add(e); ball(0.07, '#15151a', 0, 0, 0, e); ball(0.025, '#ffffff', 0.02, 0.03, 0.05, e); eyes.push(e); }
  const ears = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.36, 0.38, -0.02); head.add(e); RB(0.26, 0.28, 0.1, 0.05, tan, 0, 0.1, 0, e); RB(0.15, 0.17, 0.04, 0.03, pink, 0, 0.1, 0.05, e); ears.push(e); }
  const arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.42, 0.5, 0.4); g.add(a); RB(0.22, 0.22, 0.46, 0.09, cream, 0, 0, 0.22, a); arms.push(a); }
  for (const s of [-1, 1]) RB(0.26, 0.12, 0.36, 0.05, pink, s * 0.3, 0.06, 0.18, g);
  const h = { g, body, head, eyes, ears, arms, hold: new THREE.Group() };
  g.add(h.hold); return h;
}
const peanut = makeHam();
function hamAt(h, x, y, z, ry, s) { const g = h.g; if (g.parent !== scene) scene.add(g); g.visible = true; g.position.set(x, y, z); g.rotation.set(0, ry, 0); g.scale.setScalar(s);
  h.body.scale.set(1, 1, 1); h.head.rotation.set(0, 0, 0); h.head.position.y = 0.62; for (const a of h.arms) a.rotation.set(0.35, 0, 0); for (const e of h.ears) e.rotation.set(0, 0, 0); for (const e of h.eyes) e.scale.set(1, 1, 1); return h; }
function hamIdle(h, t, o = {}) { const b = Math.sin(t * 2.6) * 0.012; h.body.scale.set(1 + b, 1 - b, 1 + b); h.head.rotation.x += Math.sin(t * 1.7) * 0.03; h.ears[0].rotation.z = Math.sin(t * 3.1) * 0.08 + (o.earUp ? -0.15 : 0); h.ears[1].rotation.z = -Math.sin(t * 3.1 + 1) * 0.08 + (o.earUp ? 0.15 : 0); const bl = o.noBlink ? 1 : blink(t); for (const e of h.eyes) e.scale.y = bl; }
function hamHeadPos(h, dy = 0.7, dz = 0.4) { h.g.updateMatrixWorld(true); return h.g.localToWorld(V([0, dy, dz])); }
/* Peanut's size over the story: smooth between keyframes */
const KF = [[0, 0.32], [16.5, 0.32], [17.1, 1.35], [18.5, 1.35], [19.1, 2.4], [28.3, 2.4], [29.6, 3.0], [36.0, 3.0], [37.8, 4.2], [42.5, 4.4], [43.4, 4.6], [44.9, 12], [46.1, 12], [47.7, 30], [60, 32]];
function S(t) { for (let i = 0; i < KF.length - 1; i++) { const [a, s0] = KF[i], [b, s1] = KF[i + 1]; if (t >= a && t < b) return s1 === s0 ? s0 : lerp(s0, s1, sm(a, b, t)); } return KF[KF.length - 1][1]; }
/* a small thing held in a hand, kept upright facing the camera yaw `yaw` */
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
function holdUpright(c, obj, side, s, yaw, off = [0, 0, 0.04]) { c.hold(obj, side); obj.visible = true; c.g.updateMatrixWorld(true); const hand = side === 'R' ? c.handR : c.handL; hand.getWorldQuaternion(_q); _q.invert(); _q2.setFromEuler(_e.set(0, yaw, 0)); obj.quaternion.copy(_q).multiply(_q2); obj.position.set(off[0], off[1], off[2]); obj.scale.setScalar(s / c.g.scale.x); }

// ===================== other creatures and props =====================
function makeCat(col, belly) { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g);
  RB(0.24, 0.22, 0.5, 0.08, col, 0, 0.26, 0, g); const hd = new THREE.Group(); hd.position.set(0, 0.42, 0.28); g.add(hd); RB(0.24, 0.2, 0.2, 0.07, col, 0, 0, 0, hd);
  for (const s of [-1, 1]) { RB(0.07, 0.1, 0.04, 0.02, col, s * 0.08, 0.14, -0.02, hd); ball(0.025, '#15151a', s * 0.06, 0.02, 0.1, hd); for (const k of [-1, 1]) box(0.005, 0.005, 0.1, '#ffffff', s * 0.1, -0.03 + k * 0.015, 0.1, hd).castShadow = false; }
  RB(0.05, 0.04, 0.03, 0.01, '#f4a3ab', 0, -0.02, 0.105, hd);
  const tail = RB(0.05, 0.05, 0.4, 0.02, col, 0, 0.4, -0.3, g); tail.rotation.x = 0.7;
  for (const x of [-0.08, 0.08]) for (const z of [-0.17, 0.17]) RB(0.06, 0.18, 0.06, 0.02, belly || col, x, 0.09, z, g);
  g.userData.tail = tail; return g; }
function makePony() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); const br = '#9a6a3a', mane = '#3b2414';
  RB(0.55, 0.62, 1.4, 0.15, br, 0, 0.95, 0, g); const neck = RB(0.28, 0.7, 0.3, 0.1, br, 0, 1.35, 0.62, g); neck.rotation.x = -0.35;
  const hd = new THREE.Group(); hd.position.set(0, 1.62, 0.8); g.add(hd); RB(0.3, 0.34, 0.5, 0.1, br, 0, 0, 0.1, hd).rotation.x = 0.3; RB(0.2, 0.2, 0.2, 0.07, '#d8b48a', 0, -0.1, 0.35, hd);
  for (const s of [-1, 1]) { RB(0.07, 0.16, 0.05, 0.02, br, s * 0.1, 0.22, 0, hd); ball(0.035, '#15151a', s * 0.16, 0.05, 0.2, hd); }
  RB(0.1, 0.5, 0.2, 0.05, mane, 0, 1.55, 0.55, g).rotation.x = -0.35; const tl = RB(0.12, 0.6, 0.12, 0.05, mane, 0, 0.95, -0.78, g); tl.rotation.x = 0.25;
  for (const x of [-0.18, 0.18]) for (const z of [-0.55, 0.55]) { RB(0.14, 0.7, 0.14, 0.04, br, x, 0.35, z, g); RB(0.15, 0.1, 0.16, 0.03, '#2a2a2a', x, 0.05, z, g); }
  return g; }
function makeFish() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); const or = '#ff8a1f';
  RB(0.9, 1.0, 2.2, 0.35, or, 0, 0, 0, g); RB(0.5, 0.5, 0.6, 0.2, '#ffd9a0', 0, -0.2, 0.5, g);
  const tail = new THREE.Group(); tail.position.set(0, 0, -1.05); g.add(tail); RB(0.1, 1.1, 0.7, 0.04, '#ff6a00', 0, 0, -0.3, tail); const fin = RB(0.08, 0.7, 0.8, 0.04, '#ff6a00', 0, 0.75, -0.1, g);
  for (const s of [-1, 1]) { ball(0.17, '#ffffff', s * 0.43, 0.2, 0.75, g); ball(0.09, '#15151a', s * 0.5, 0.2, 0.8, g); const pf = RB(0.08, 0.3, 0.5, 0.03, '#ff6a00', s * 0.5, -0.25, 0.2, g); pf.rotation.z = s * 0.4; }
  RB(0.3, 0.12, 0.2, 0.05, '#ff5a20', 0, -0.05, 1.12, g); g.userData.tail = tail; return g; }
function makeTank() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g);
  box(5.0, 0.9, 2.6, '#8a5a34', 0, 0.45, 0, g, { sharp: true });
  const gl = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.9, 2.4), new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false })); gl.position.set(0, 2.35, 0); g.add(gl);
  box(4.8, 0.3, 2.4, '#e8d6a0', 0, 1.05, 0, g, { sharp: true });
  for (const [x, z] of [[-2.45, -1.25], [2.45, -1.25], [-2.45, 1.25], [2.45, 1.25]]) box(0.12, 3.0, 0.12, '#ffffff', x, 2.4, z, g, { sharp: true });
  box(5.0, 0.12, 2.6, '#ffffff', 0, 3.85, 0, g, { sharp: true });
  for (const [x, h] of [[-1.8, 0.9], [-1.5, 1.3], [1.8, 1.1], [1.5, 0.7]]) box(0.12, h, 0.12, '#2e9e4a', x, 1.2 + h / 2, -0.6, g);
  return g; }
function makeBus() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g);
  box(2.5, 2.6, 8.4, '#f7c11f', 0, 1.75, 0, g, { sharp: true }); box(2.52, 0.2, 8.42, '#222', 0, 1.0, 0, g, { sharp: true });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box(0.06, 0.8, 0.95, '#6fa8dc', s * 1.27, 2.4, -3.2 + i * 1.3, g, { sharp: true });
  box(2.3, 1.1, 0.06, '#6fa8dc', 0, 2.3, 4.22, g, { sharp: true });
  for (const x of [-1.2, 1.2]) for (const z of [-2.8, 2.8]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), mat('#1d1d22')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); g.add(w); }
  return g; }
function makeTruck() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g);
  box(1.9, 1.1, 2.0, '#d62828', 0, 1.0, -0.7, g); box(1.9, 1.4, 1.2, '#d62828', 0, 1.15, 1.0, g); box(1.7, 0.6, 0.06, '#9fdcff', 0, 1.5, 1.62, g); box(1.92, 0.2, 3.4, '#ffffff', 0, 0.75, 0.1, g, { sharp: true });
  const lb = [box(0.6, 0.18, 0.3, '#ff2020', -0.5, 1.95, 1.0, g), box(0.6, 0.18, 0.3, '#2060ff', 0.5, 1.95, 1.0, g)];
  for (const s of [-1, 1]) box(0.08, 0.08, 2.4, '#c9c9c9', s * 0.4, 1.7, -0.7, g); for (let i = 0; i < 5; i++) box(0.9, 0.06, 0.06, '#c9c9c9', 0, 1.7, -1.8 + i * 0.5, g);
  for (const x of [-0.95, 0.95]) for (const z of [-1.0, 1.0]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), mat('#1d1d22')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); }
  g.userData.lb = lb; return g; }
function lights(tr, t) { const on = Math.sin(t * 14) > 0; for (const [i, m] of tr.userData.lb.entries()) { m.material = new THREE.MeshStandardMaterial({ color: i ? 0x2060ff : 0xff2020, emissive: i ? 0x2060ff : 0xff2020, emissiveIntensity: (i ? !on : on) ? 2.2 : 0.2 }); } }
function makeLadder(len) { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g);
  for (const s of [-1, 1]) box(0.12, len, 0.12, '#b8b8c0', s * 0.45, len / 2, 0, g, { sharp: true });
  for (let y = 0.4; y < len; y += 0.45) box(0.9, 0.08, 0.1, '#b8b8c0', 0, y, 0, g, { sharp: true }); return g; }
function makeTape() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); box(0.2, 0.2, 0.08, '#ffd23f', 0, 0, 0, g); box(0.06, 0.5, 0.012, '#fff7c2', 0.12, -0.28, 0, g); return g; }
function makeBean() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); ball(0.07, '#8a5a34', 0, 0, 0, g, 0.7, 0.5, 1); return g; }
function makeHeartRing() { return null; }

const tank = makeTank(), fish = makeFish(), bus = makeBus(), pony = makePony(), cat = makeCat('#8d8d94'), cat2 = makeCat('#3b3b40'), tiny = makeCat('#d9a35f'), truck = makeTruck();
const ladder = makeLadder(6.4), tape = makeTape(), bean = makeBean();
const sedan = inst('sedan', 1.5); scene.add(sedan); sedan.visible = false; specials.push(sedan);
/* makeCat is shared by the three cats; makeDog from ep07 style */
function makeDog(fur, earC, snoutC) {
  const g = new THREE.Group(); scene.add(g);
  const piv = new THREE.Group(); piv.position.set(0, 0.42, -0.35); g.add(piv);
  box(0.5, 0.46, 0.95, fur, 0, 0.08, 0.45, piv);
  const head = new THREE.Group(); head.position.set(0, 0.42, 1.0); piv.add(head);
  box(0.42, 0.4, 0.42, fur, 0, 0.1, 0, head); box(0.22, 0.17, 0.24, snoutC, 0, 0.02, 0.3, head); box(0.09, 0.07, 0.07, '#222', 0, 0.09, 0.43, head);
  for (const s of [-1, 1]) box(0.07, 0.08, 0.04, '#1d1d1d', s * 0.11, 0.2, 0.21, head);
  const ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.22, 0.3, -0.02); head.add(e); box(0.1, 0.3, 0.2, earC, s * 0.04, -0.12, 0, e); return e; });
  const tail = new THREE.Group(); tail.position.set(0, 0.26, -0.04); piv.add(tail); box(0.09, 0.09, 0.42, fur, 0, 0.0, -0.2, tail); tail.rotation.x = -0.7;
  const legs = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const l = new THREE.Group(); l.position.set(s * 0.17, -0.1, f ? 0.72 : 0.12); piv.add(l); box(0.14, 0.34, 0.14, fur, 0, -0.17, 0, l); box(0.15, 0.05, 0.19, snoutC, 0, -0.34, 0.02, l); return l; });
  g.userData = { piv, head, tail, ears, legs }; g.visible = false; specials.push(g); return g; }
function dogAt(d, x, y, z, ry, s, t, wag = 1) { const u = d.userData; d.visible = true; d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.setScalar(s); u.tail.rotation.y = Math.sin(t * 13) * 0.7 * wag; u.head.rotation.set(Math.sin(t * 2.1) * 0.06, 0, 0); u.piv.position.y = 0.42; u.piv.rotation.set(0, 0, 0); for (const l of u.legs) l.rotation.set(0, 0, 0); u.ears[0].rotation.z = Math.sin(t * 4) * 0.12; u.ears[1].rotation.z = -Math.sin(t * 4 + 1) * 0.12; }
const bigDog = makeDog('#d9d9de', '#7a7a86', '#ffffff'), pup = makeDog('#e8c58a', '#8a5a34', '#fff3d6');

// ===================== river and the sets =====================
const waterMat = new THREE.MeshStandardMaterial({ color: 0x3b8fd6, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.93 });
const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 7), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.13, 64.5); water.receiveShadow = true; town.add(water);
for (const s of [-1, 1]) { const bank = box(140, 0.3, 0.5, '#8a6a3a', 0, 0.15, 64.5 + s * 3.75, town, { sharp: true }); bank.castShadow = false; }
/* Eli's house (cutaway) on the left of the street at z 41: front wall x = -7.8, door at z 41 */
const HX = -7.8, DZ = 41, DW = 1.6, DH = 2.7;
const home = new THREE.Group(); town.add(home);
const wallR = box(0.3, 6, 4.2, '#f4e3c3', HX, 3, 43.9, home, { sharp: true });
{ box(0.3, 6, 4.2, '#f4e3c3', HX, 3, 38.1, home, { sharp: true }); box(0.3, 6 - DH, DW + 0.2, '#f4e3c3', HX, DH + (6 - DH) / 2, DZ, home, { sharp: true });
  box(0.34, DH, 0.12, '#8a5a34', HX, DH / 2, DZ - DW / 2 - 0.04, home, { sharp: true }); box(0.34, DH, 0.12, '#8a5a34', HX, DH / 2, DZ + DW / 2 + 0.04, home, { sharp: true }); box(0.34, 0.14, DW + 0.3, '#8a5a34', HX, DH + 0.05, DZ, home, { sharp: true });
  box(0.3, 0.4, 5, '#8a5a34', HX + 0.0, 0.2, 38.0, home, { sharp: true }).visible = false;
  for (const z of [38.1, 44.0]) { box(0.36, 1.3, 1.5, '#9fdcff', HX + 0.03, 3.9, z, home, { sharp: true }); box(0.4, 0.14, 1.7, '#ffffff', HX + 0.03, 3.2, z, home, { sharp: true }); }
  box(7.1, 0.12, 10.2, '#c9a77c', -11.2, 0.06, 41, home, { sharp: true }); box(0.3, 6, 10.3, '#efe0c0', -14.5, 3, 41, home, { sharp: true });
  box(7.2, 0.4, 11, '#b5473a', -11.1, 6.2, 41, home, { sharp: true }); box(0.8, 0.4, 11, '#b5473a', -7.3, 6.2, 41, home, { sharp: true });
  box(1.4, 0.16, 3.0, '#d8d1c3', -7.0, 0.1, DZ, home, { sharp: true });
  box(2.4, 0.02, 3.2, '#c0392b', -10.8, 0.14, 41, home, { sharp: true }); }
const wallS = box(7.1, 6, 0.3, '#efe0c0', -11.2, 3, 36, home, { sharp: true }); const wallN = box(7.1, 6, 0.3, '#efe0c0', -11.2, 3, 46, home, { sharp: true });
const doorLeaf = box(0.12, DH, DW, '#b5651d', HX - 0.3, DH / 2, DZ + 0.3, home, { sharp: true }); doorLeaf.rotation.y = 1.45; doorLeaf.position.set(HX + 0.75, DH / 2, DZ + DW / 2 + 0.55); doorLeaf.rotation.y = 0; doorLeaf.visible = false;
/* fire station (right, z 96): red hall with a garage door and the sign FIRE STATION */
const fireSt = new THREE.Group(); town.add(fireSt);
{ box(8, 7, 10, '#c0392b', 12.5, 3.5, 96, fireSt, { sharp: true }); box(0.2, 4.4, 5.2, '#f0f0f0', 8.4, 2.2, 96, fireSt, { sharp: true }); for (let y = 0.6; y < 4.2; y += 0.7) box(0.22, 0.12, 5.2, '#d0d0d0', 8.38, y, 96, fireSt, { sharp: true });
  box(8.4, 0.4, 10.4, '#4a4e69', 12.5, 7.2, 96, fireSt, { sharp: true });
  const sg = sign(['FIRE STATION'], 5.6, 1.1, { w: 640, h: 126, bg: '#ffffff', fg: '#c0392b', size: 78, border: '#c0392b' }); sg.rotation.y = -Math.PI / 2; sg.position.set(8.38, 5.7, 96); fireSt.add(sg); }
/* a bigger house for the big hamster: an open barn */
const barn = newSet(); const barnRoof = new THREE.Group(); barn.add(barnRoof);
{ box(0.5, 10, 12, '#b5473a', -8, 5, 0, barn, { sharp: true }); box(16, 10, 0.5, '#a63f33', 0, 5, -6, barn, { sharp: true }); box(0.5, 10, 12, '#b5473a', 8, 5, 0, barn, { sharp: true });
  box(17, 0.5, 13, '#5a5a6a', 0, 0.25, 0, barn, { sharp: true }); box(17, 0.6, 13, '#3d3d4a', 0, 10.3, 0, barnRoof, { sharp: true }); }
/* the field: fence and hay bales */
const field = newSet(); { for (let i = -6; i <= 6; i++) { box(0.3, 2.2, 0.3, '#8a5a34', i * 6, 1.1, -28, field, { sharp: true }); box(6, 0.25, 0.2, '#a0713f', i * 6 + 3, 1.6, -28, field, { sharp: true }); }
  for (const [x, z] of [[-14, -18], [16, -12], [-24, -4], [26, -26]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.8, 14), mat('#e0c15a')); b.rotation.z = Math.PI / 2; b.position.set(x, 1.4, z); b.castShadow = true; field.add(b); } }

// ===================== frame reset / camera guard =====================
function frameReset(t) { FLASH = 0; HANDHELD = clamp(t / 0.4) * clamp((END - t) / 0.4); wallR.visible = true; wallS.visible = true; wallN.visible = true; }
function afterShot(t) { moon.visible = false; sunDisk.visible = false;
  for (const k of crowd) if (k.g.visible && k.g.position.distanceTo(camera.position) < 1.3) k.g.visible = false;
  for (const o of [sedan, tank, truck, bus, ladder]) if (o.visible && o.position.distanceTo(camera.position) < 1.3) o.visible = false; }

// ===================== reusable staging =====================
const HOOKP = [4.8, 3.4, 41], HOOKL = [-7.5, 3.0, 41], HOOKF = 54;
function doorHook(t, k) { /* k = 0..1: how far Eli has grown (the hook and the last shot are fully grown) */
  env(-6, 41); setTOD('day', V([-6, 0, 41]));
  const E = lerp(KID, 1.5, k), ey = SWK;
  place(eli, -6.5, ey, 41, Math.PI / 2, E); eli.setExpr(k > 0.5 ? 'nervous' : 'smile');
  eli.armL.rotation.z = -1.1 - 0.1 * Math.sin(t * 7); eli.armR.rotation.z = 1.1 + 0.1 * Math.sin(t * 7); eli.armL.rotation.x = -0.4; eli.armR.rotation.x = -0.4; eli.headG.rotation.y = -1.45 * k; eli.headG.rotation.z = 0.12 * k;
  const hs = 11;
  hamAt(peanut, -16, 0, 29, Math.PI / 2 + 0.55, hs); hamIdle(peanut, t, { noBlink: true }); peanut.arms[0].rotation.set(-0.2, 0.5, 0); peanut.arms[1].rotation.set(-0.2, -0.5, 0);
}
const PUNCH = [];
const SHOTS = [
 { s: 0, e: 30, f(lt, u, t) { env(-3, 41); cam([-1, 1.4, 38], [-1, 1.4, 38], [-4, 0.7, 41], [-4, 0.7, 41], 0, 40); hamAt(peanut, -4, SWK, 41, Math.PI / 2 - 0.4, 1.0); hamIdle(peanut, t); place(eli, -5, SWK, 39.5, Math.PI / 2, KID); } },
 { s: 30, e: 60, f(lt, u, t) { doorHook(t, 1); cam(HOOKP, HOOKP, HOOKL, HOOKL, 0, HOOKF); } },
];
