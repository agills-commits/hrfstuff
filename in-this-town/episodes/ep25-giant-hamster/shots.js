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
clearLot(3); /* z 41 right: the door camera stands there */
clearLot(0); /* z 30 left: the cutaway camera stands there */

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
  const arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.42, 0.5, 0.4); g.add(a); RB(0.22, 0.22, 0.46, 0.09, cream, 0, 0, 0.22, a); RB(0.14, 0.04, 0.16, 0.02, pink, 0, -0.115, 0.4, a); for (const k of [-1, 0, 1]) RB(0.025, 0.03, 0.1, 0.01, '#d9b98f', k * 0.06, 0.07, 0.47, a); arms.push(a); }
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
const stool = newSet(); box(1.4, 0.9, 1.0, '#c08a4a', 0, 0.45, 0, stool);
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
const bigDog = makeDog('#f2f2f4', '#2a2a30', '#ffffff'); for (const [x, y, z] of [[0.26, 0.2, 0.2], [-0.26, 0.15, 0.55], [0.26, 0.05, 0.75], [-0.26, 0.28, 0.1], [0, 0.32, 0.45], [0.26, 0.3, 0.45], [-0.26, -0.02, 0.35]]) box(0.06, 0.12, 0.14, '#2a2a30', x, y, z, bigDog.userData.piv);
const pup = makeDog('#e8c58a', '#8a5a34', '#fff3d6');

// ===================== river and the sets =====================
const waterMat = new THREE.MeshStandardMaterial({ color: 0x3b8fd6, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.93 });
const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 7), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.13, 64.5); water.receiveShadow = true; town.add(water);
for (const s of [-1, 1]) { const bank = box(140, 0.3, 0.5, '#8a6a3a', 0, 0.15, 64.5 + s * 3.75, town, { sharp: true }); bank.castShadow = false; }
/* Eli's house (cutaway) on the left of the street at z 41: front wall x = -7.8, door at z 41 */
const HX = -7.8, DZ = 41, DW = 1.6, DH = 2.7;
const home = new THREE.Group(); town.add(home);
const wallR = box(0.3, 6, 4.2, '#f4e3c3', HX, 3, 43.9, home, { sharp: true });
{ box(0.3, 6, 4.2, '#f4e3c3', HX, 3, 38.1, home, { sharp: true }); box(0.3, 6 - DH, DW + 0.2, '#f4e3c3', HX, DH + (6 - DH) / 2, DZ, home, { sharp: true });
  box(0.4, DH + 0.3, 0.5, '#ffffff', HX, (DH + 0.3) / 2, DZ - DW / 2 - 0.25, home, { sharp: true }); box(0.4, DH + 0.3, 0.5, '#ffffff', HX, (DH + 0.3) / 2, DZ + DW / 2 + 0.25, home, { sharp: true }); box(0.4, 0.35, DW + 1.0, '#ffffff', HX, DH + 0.15, DZ, home, { sharp: true }); box(0.1, DH, DW, '#24140a', HX - 0.2, DH / 2, DZ, home, { sharp: true });
  box(0.3, 0.4, 5, '#8a5a34', HX + 0.0, 0.2, 38.0, home, { sharp: true }).visible = false;
  for (const z of [38.1, 44.0]) { box(0.36, 1.3, 1.5, '#9fdcff', HX + 0.03, 3.9, z, home, { sharp: true }); box(0.4, 0.14, 1.7, '#ffffff', HX + 0.03, 3.2, z, home, { sharp: true }); }
  box(7.1, 0.12, 10.2, '#c9a77c', -11.2, 0.06, 41, home, { sharp: true }); box(0.3, 6, 10.3, '#efe0c0', -14.5, 3, 41, home, { sharp: true });
  box(7.2, 0.4, 11, '#b5473a', -11.1, 6.2, 41, home, { sharp: true }); box(0.8, 0.4, 11, '#b5473a', -7.3, 6.2, 41, home, { sharp: true });
  box(1.4, 0.16, 3.0, '#d8d1c3', -7.0, 0.1, DZ, home, { sharp: true });
  box(2.4, 0.02, 3.2, '#c0392b', -10.8, 0.14, 41, home, { sharp: true }); }
const wallS = box(7.1, 6, 0.3, '#efe0c0', -11.2, 3, 36, home, { sharp: true }); const wallN = box(7.1, 6, 0.3, '#efe0c0', -11.2, 3, 46, home, { sharp: true });
const ext = newSet(); box(7.1, 0.12, 9, '#c9a77c', -11.2, 0.06, 31.5, ext, { sharp: true }); box(0.3, 6, 9, '#efe0c0', -14.5, 3, 31.5, ext, { sharp: true });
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
barn.position.set(0, 0, 200);
/* the field: fences and hay bales */
const field = newSet(); { for (let i = -6; i <= 6; i++) { box(0.3, 2.2, 0.3, '#8a5a34', i * 6, 1.1, -28, field, { sharp: true }); box(6, 0.25, 0.2, '#a0713f', i * 6 + 3, 1.6, -28, field, { sharp: true }); }
  for (const sx of [-26, 26]) for (let k = 0; k < 10; k++) { box(0.3, 2.2, 0.3, '#8a5a34', sx, 1.1, -14 + k * 5, field, { sharp: true }); box(0.2, 0.25, 5, '#a0713f', sx, 1.6, -11.5 + k * 5, field, { sharp: true }); }
  for (const [x, z] of [[-14, -18], [16, -12], [-20, 12], [22, 10], [-30, -8], [34, -6]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.8, 14), mat('#e0c15a')); b.rotation.z = Math.PI / 2; b.position.set(x, 1.4, z); b.castShadow = true; field.add(b); } }

field.position.set(0, 0, 200);
for (const o of home.children) if (o.position.y > 5.5) o.castShadow = false;
// ===================== frame reset / camera guard =====================
function frameReset(t) { FLASH = 0; for (const c of clouds) c.visible = true; HANDHELD = clamp(t / 0.4) * clamp((END - t) / 0.4); wallR.visible = true; wallS.visible = true; wallN.visible = true; }
function afterShot(t) { moon.visible = false; sunDisk.visible = false;
  for (const k of crowd) if (k.g.visible && k.g.position.distanceTo(camera.position) < 1.3) k.g.visible = false;
  for (const o of [sedan, tank, truck, bus, ladder]) if (o.visible && o.position.distanceTo(camera.position) < 1.3) o.visible = false; }

// ===================== reusable staging =====================
// ===================== staging =====================
const yawTo = (x, z, cx, cz) => Math.atan2(cx - x, cz - z);
/* place a character and turn it to face the camera position (cx, cz) */
function pf(c, x, y, z, s, cx, cz, off = 0) { c.at(x, y, z, yawTo(x, z, cx, cz) + off); c.g.scale.setScalar(s); return c; }
/* Peanut stuck in Eli's door: head and front paws poke out of the doorway (s = size, out = how far the face is outside) */
function peekIn(h, t, s = 2.4, out = 0.7) { hamAt(h, HX + 0.15 - 0.74 * s + out, 0.1, DZ, Math.PI / 2, s); hamIdle(h, t); h.arms[0].rotation.set(0.2, 0.4, 0); h.arms[1].rotation.set(0.2, -0.4, 0); }
/* point one of Peanut's arms at a world position (the paw ends up there if the arm is long enough) */
const _rv = new THREE.Vector3();
function reach(h, i, T, droop = 0) { h.g.updateMatrixWorld(true); _rv.set(T[0], T[1], T[2]); h.g.worldToLocal(_rv); const p = h.arms[i].position; const dx = _rv.x - p.x, dy = _rv.y - p.y, dz = _rv.z - p.z; h.arms[i].rotation.order = 'YXZ'; h.arms[i].rotation.set(Math.atan2(-dy, Math.hypot(dx, dz)) + droop, Math.atan2(dx, dz), 0); }
const HOOKP = [4.7, 2.2, 42.0], HOOKL = [-7.6, 1.5, 40.0], HOOKF = 55;
/* the hook / last shot: grown Eli is wedged in his own doorway while huge Peanut hugs him. hk = time since the hook began. */
function doorHook(hk) {
  env(-6, 38); for (const c of clouds) c.visible = false;
  place(eli, -7.25, SWK, DZ, Math.PI / 2, 2.1); eli.g.scale.z = 1.75; eli.g.scale.x = 1.5; eli.setExpr('nervous');
  eli.armL.rotation.set(-0.5, 0, -1.25 - 0.04 * Math.sin(hk * 6)); eli.armR.rotation.set(-0.5, 0, 1.25 + 0.04 * Math.sin(hk * 6)); eli.headG.rotation.z = 0.1; eli.hips.rotation.z = 0.03 * Math.sin(hk * 5);
  hamAt(peanut, -5.6, 0, 37.6, 0.8, 3.4); hamIdle(peanut, hk, { noBlink: true }); peanut.head.rotation.x = 0.1;
  reach(peanut, 0, [-6.6, 1.8, 39.7]); reach(peanut, 1, [-6.8, 2.5, 39.5]);
}
/* reach, then stretch the arm until the paw tip really lands on T */
const _bx = new THREE.Box3(), _tp = new THREE.Vector3(), _sp = new THREE.Vector3();
function reachTip(h, i, T) { const a = h.arms[i]; a.scale.z = 1; for (let k = 0; k < 5; k++) { reach(h, i, T); h.g.updateMatrixWorld(true); a.getWorldPosition(_sp); _tp.set(0, -0.1, 0.5); a.localToWorld(_tp); const want = Math.hypot(T[0] - _sp.x, T[1] - _sp.y, T[2] - _sp.z), have = _tp.distanceTo(_sp); a.scale.z *= want / have; } reach(h, i, T); }
const headTop = (c) => { c.g.updateMatrixWorld(true); _bx.setFromObject(c.headG); return _bx.max.y; };
/* the cheering crowd in the street */
function cheerCrowd(t, list, x0, z0, faceX, faceZ, spread = 1.0) { list.forEach((i, n) => { const k = crowd[i], side = n % 2 ? 1 : -1, row = n >> 1; pf(k, x0 + side * (1.6 + row * 1.2) * spread, RDY, z0 - (row % 2) * 0.8, 1.0, faceX, faceZ); k.setExpr(n % 3 ? 'happy' : 'grin'); armsUp(k, t + n, 1.1); k.g.position.y += Math.abs(Math.sin(t * 7 + n * 1.9)) * 0.1; }); }

// ===================== SHOTS =====================
const PUNCH = [18.66, 36.8, 47.63];
const SHOTS = [
  // 1. HOOK: huge Peanut hugs grown-up Eli, who cannot fit his own door
  { s: 0, e: 1.5, f(lt, u, t) { doorHook(t); cam(HOOKP, HOOKP, HOOKL, HOOKL, 0, HOOKF); DOF = 0.5; fx.pop(0.55, 'SQUISH!', V([-6.6, 6.4, 39.2]), { size: 0.9 }); } },
  // 2. "In this town, pets grow as big as the love you give them."
  { s: 1.5, e: 3.05, f(lt, u, t) { env(1, 33); cam([-2.0, 1.5, 28.4], [-1.6, 1.5, 28.7], [0.1, 0.9, 33.2], [0.1, 0.9, 33.2], u, 50);
      const k = crowd[0]; pf(k, 0.8, RDY, 33.6, KID, -2.0, 28.4); k.setExpr('happy'); k.armL.rotation.set(-0.9, 0, -0.2); k.armR.rotation.set(-0.9, 0, 0.3);
      const g = sm(1.7, 2.9, t); dogAt(pup, -1.0, RDY, 33.0, yawTo(-1.0, 33.0, -2.0, 28.4), lerp(0.7, 1.7, g), t); fx.sparkles(2.05, V([-0.6, 1.8, 33.0]), { size: 0.7, color: '#ff8fb3' }); fx.sparkles(2.55, V([-0.8, 2.3, 32.8]), { size: 0.8, color: '#ffb3c8' }); } },
  // 3. "Miss Lee's goldfish is the size of a car."
  { s: 3.05, e: 5.39, f(lt, u, t) { env(0, 50); cam([0.8, 3.6, 34.5], [0.6, 3.5, 35.2], [0.7, 1.3, 50], [0.7, 1.4, 50], u, 50);
      tank.visible = true; tank.position.set(-1.6, RDY, 50); tank.scale.setScalar(0.92); const fw = Math.sin(t * 1.6) * 0.5; fish.visible = true; fish.position.set(-1.6 + fw, 2.5 + Math.sin(t * 3) * 0.08, 50); fish.rotation.y = Math.cos(t * 1.6) > 0 ? Math.PI / 2 : -Math.PI / 2; fish.userData.tail.rotation.y = Math.sin(t * 9) * 0.5; fish.scale.setScalar(1.35); fish.children[0].material = mat('#ff8a1f', { emissive: '#7a3000', emissiveIntensity: 0.6 });
      sedan.visible = true; sedan.position.set(4.3, RDY, 50.6); sedan.rotation.y = Math.PI / 2;
      pf(lee, 1.3, RDY, 48.4, 0.95, 0.8, 34.5); lee.setExpr('happy'); lee.armR.rotation.z = 0.7 + 0.15 * Math.sin(t * 4); lee.armL.rotation.set(-0.4, 0, -0.2);
      fx.sound(4.5, 'BLUB!', V([-1.6 + fw, 4.2, 50]), { size: 1.0 }); } },
  // 4. "The firehouse dog is as big as a bus."
  { s: 5.39, e: 7.53, f(lt, u, t) { env(0, 98); cam([0.0, 4.4, 75.5], [0.0, 4.2, 76.2], [0.0, 2.3, 98], [0.0, 2.4, 98], u, 50);
      bus.visible = true; bus.position.set(-1.8, RDY, 106); bus.rotation.y = Math.PI / 2;
      dogAt(bigDog, 3.4, RDY, 98.5, -Math.PI / 2, 4.6, t);
      pf(chief, -5.4, SWK, 94.5, 0.9, 0, 75.5); chief.setExpr('smile'); chief.armR.rotation.z = 0.6 + 0.2 * Math.sin(t * 5);
      fx.sound(6.95, 'WOOF!', V([-0.4, 5.6, 98.5]), { size: 1.2 }); } },
  // 5a. "Grumpy Mister Fox"
  { s: 7.53, e: 8.62, f(lt, u, t) { env(0, 30); cam([0.0, 1.9, 26.5], [-0.1, 1.85, 26.8], [0.0, 1.7, 30], [0.0, 1.7, 30], u, 36);
      place(fox, 0.0, RDY, 30, Math.PI, 1.0); fox.setExpr('deadpan'); crossArms(fox); fox.headG.rotation.z = Math.sin(t * 2) * 0.05 + 0.08; clearNear(0, 30, 5); } },
  // 5b. "has a cat, the size of a bean."
  { s: 8.62, e: 10.32, f(lt, u, t) { env(0, 30); cam([0.0, 1.8, 26.6], [0.0, 1.78, 26.9], [0.0, 1.45, 30], [0.0, 1.45, 30], u, 52);
      place(fox, 0.0, RDY, 30, Math.PI, 1.0); fox.setExpr('deadpan'); fox.armR.rotation.set(-1.4, 0, -0.3); fox.armL.rotation.set(-1.4, 0, 0.3); fox.headG.rotation.x = 0.25; fox.headG.rotation.z = 0.08; clearNear(0, 30, 5);
      tiny.visible = true; holdUpright(fox, tiny, 'R', 0.3, Math.PI, [0, 0.02, 0.05]); bean.visible = true; holdUpright(fox, bean, 'L', 1.3, Math.PI, [0, 0.02, 0.05]);
      fx.sparkles(9.75, V([0.55, 1.7, 29.4]), { size: 0.3, color: '#ffe27a' }); } },
  // 6a. "I'm Eli,"
  { s: 10.32, e: 11.4, f(lt, u, t) { env(-5, 40); cam([-2.4, 1.6, 36.6], [-2.5, 1.6, 36.9], [-5.6, 1.5, 40.2], [-5.6, 1.5, 40.2], u, 38);
      pf(eli, -5.6, SWK, 40.2, KID, -2.4, 36.6); eli.setExpr('grin'); eli.armR.rotation.z = 0.2; eli.armL.rotation.z = -0.2; eli.headG.rotation.z = Math.sin(t * 3) * 0.05; } },
  // 6b. "and I got a hamster named Peanut." Eli shows the baby
  { s: 11.4, e: 12.78, f(lt, u, t) { env(-5, 40); cam([-2.6, 1.6, 36.8], [-2.7, 1.55, 37.0], [-6.0, 1.5, 39.9], [-6.0, 1.5, 39.9], u, 48);
      pf(eli, -5.6, SWK, 40.2, KID, -2.6, 36.8); eli.setExpr('happy'); eli.armR.rotation.set(-1.3, 0, 0.45); eli.armL.rotation.z = -0.2;
      hamAt(peanut, 0, 0, 0, 0, 1); hamIdle(peanut, t); holdUpright(eli, peanut.g, 'R', 0.34, yawTo(-5.6, 40.2, -2.6, 36.8), [0, 0.0, 0.02]); fx.sparkles(12.06, V([-4.9, 2.0, 39.5]), { size: 0.45, color: '#ffc0d4' }); } },
  // 7. "I love Peanut so much." cheek to cheek
  { s: 12.78, e: 14.37, f(lt, u, t) { env(-5, 40); cam([-3.0, 1.65, 37.6], [-3.2, 1.65, 37.8], [-6.0, 1.65, 39.8], [-6.0, 1.65, 39.8], u, 44);
      pf(eli, -5.6, SWK, 40.2, KID, -3.0, 37.6); eli.setExpr('happy'); eli.armR.rotation.set(-1.9, 0, 0.55); eli.armL.rotation.z = -0.2; eli.headG.rotation.z = -0.15; eli.headG.rotation.y = -0.1;
      hamAt(peanut, 0, 0, 0, 0, 1); hamIdle(peanut, t); holdUpright(eli, peanut.g, 'R', 0.34, yawTo(-5.6, 40.2, -3.0, 37.6), [0, 0.0, 0.02]);
      fx.sparkles(13.3, V([-4.9, 2.4, 39.6]), { size: 0.5, color: '#ff8fb3' }); fx.sparkles(13.75, V([-5.0, 2.5, 39.7]), { size: 0.5, color: '#ffc0d4' }); } },
  // 8. "On day one, he was the size of a cat."
  { s: 14.37, e: 16.63, f(lt, u, t) { env(-4.5, 40); cam([-2.2, 1.5, 37.2], [-2.3, 1.45, 37.4], [-4.6, 0.95, 40.2], [-4.6, 0.95, 40.2], u, 34);
      stool.visible = true; stool.position.set(-4.6, SWK, 40.2); const ca = V([-2.2, 0, 37.2]);
      hamAt(peanut, -4.5, SWK + 0.9, 40.55, yawTo(-4.5, 40.55, -2.2, 37.2), 0.34); hamIdle(peanut, t);
      cat.visible = true; cat.position.set(-4.65, SWK + 0.9, 39.85); cat.rotation.y = yawTo(-4.65, 39.85, -2.2, 37.2); cat.userData.tail.rotation.z = Math.sin(t * 3) * 0.3;
      fx.pop(14.95, 'DAY 1', V([-4.6, 2.4, 40.2]), { size: 0.6 }); } },
  // 9. "On day two, the size of a pony."
  { s: 16.63, e: 18.6, f(lt, u, t) { env(-4, 40); cam([-0.2, 2.2, 32.4], [-0.3, 2.2, 32.8], [-3.6, 1.2, 41], [-3.6, 1.2, 41], u, 60);
      const s = S(t) * 1.4; hamAt(peanut, -2.9, SWK, 41.6, yawTo(-2.9, 41.6, -0.5, 33.2), s); hamIdle(peanut, t);
      pony.visible = true; pony.position.set(-5.1, SWK, 40.4); pony.rotation.y = yawTo(-5.1, 40.4, -0.5, 33.2) + 0.5;
      fx.sparkles(16.9, V([-2.9, 1.5, 41.6]), { size: 1.0, color: '#ffe27a' }); fx.pop(16.95, 'DAY 2', V([-2.9, 3.4, 41.6]), { size: 0.8 }); } },
  // 10. "On day three, he couldn't fit through the door." (squeak at 18.66)
  { s: 18.6, e: 21.21, f(lt, u, t) { env(-6, 41); cam([0.9, 1.8, 41], [0.7, 1.8, 41], [-7.3, 0.35, 40.6], [-7.3, 0.35, 40.6], u, 62);
      peekIn(peanut, t, 2.4, 0.7); const sq = settle(t - 18.66, 14, 6) * 0.06; peanut.body.scale.x += sq; peanut.head.scale.set(1 + sq * 2, 1 - sq * 2, 1);
      pf(eli, -5.0, SWK, 39.4, KID, 0.9, 41); eli.setExpr(t > 19.8 ? 'strain' : 'shock'); eli.armR.rotation.z = 0.5; eli.armL.rotation.set(-1.0, 0, -0.5);
      fx.sound(18.66, 'SQUEAK!', V([-6.7, 2.4, 41]), { size: 1.0 }); fx.pop(19.5, 'DAY 3', V([-4.8, 4.9, 38.4]), { size: 0.7 }); } },
  // 11. Mom: "Eli, you have to love him a little less."
  { s: 21.21, e: 24.04, f(lt, u, t) { env(-6, 41); cam([3.2, 2.0, 41.4], [2.9, 2.0, 41.4], [-6.5, 0.85, 41.2], [-6.5, 0.85, 41.2], u, 56);
      peekIn(peanut, t, 2.4, 0.7); peanut.head.rotation.x = 0.15; peanut.ears[0].rotation.z = -0.5; peanut.ears[1].rotation.z = 0.5;
      pf(mom, -5.5, SWK, 42.9, 0.95, 3.2, 41.4); mom.setExpr(t < 23.4 ? 'smile' : 'nervous'); mom.headG.rotation.z = 0.08; mom.armR.rotation.set(-0.6, 0, 0.3); mom.armL.rotation.z = -0.3;
      pf(eli, -5.4, SWK, 39.7, KID, 3.2, 41.4); eli.setExpr('nervous'); eli.headG.rotation.x = 0.2; } },
  // 12. "I tried, I really did."
  { s: 24.04, e: 25.79, f(lt, u, t) { env(-6, 41); cam([-0.4, 1.7, 37.7], [-0.6, 1.7, 38.1], [-7.4, 1.3, 41.2], [-7.4, 1.3, 41.2], u, 42);
      peekIn(peanut, t, 2.4, 0.7); peanut.ears[0].rotation.z = -0.5; peanut.ears[1].rotation.z = 0.5;
      pf(eli, -5.3, SWK, 39.9, KID, -1.2, 38.2); eli.setExpr('strain'); crossArms(eli); eli.headG.rotation.y = 0.7 + Math.sin(t * 9) * 0.05; eli.headG.rotation.z = Math.sin(t * 11) * 0.04; } },
  // 13. "I pretended he was boring."
  { s: 25.79, e: 27.44, f(lt, u, t) { env(-6, 41); cam([-0.4, 1.7, 37.7], [-0.5, 1.7, 38.0], [-7.4, 1.3, 41.2], [-7.4, 1.3, 41.2], u, 42);
      peekIn(peanut, t, 2.4, 0.7); peanut.ears[0].rotation.z = -0.6; peanut.ears[1].rotation.z = 0.6; peanut.head.rotation.x = 0.2;
      pf(eli, -5.3, SWK, 39.9, KID, -1.2, 38.2); eli.setExpr('deadpan'); eli.armL.rotation.set(-0.3, 0, -0.1); eli.armR.rotation.set(-1.4, 0, 0.4); eli.headG.rotation.y = 0.5; eli.headG.rotation.x = -0.15; } },
  // 14. "He gave me a tiny hug, and grew another foot."
  { s: 27.44, e: 30.02, f(lt, u, t) { env(-4, 41); cam([0.8, 2.2, 33.4], [0.5, 2.3, 34.0], [-3.2, 1.2, 41.2], [-3.2, 1.2, 41.2], u, 50);
      const s = S(t); const px = -3.6, pz = 41.6, cx = 0.8, cz = 33.4, d = Math.hypot(cx - px, cz - pz), ux = (cx - px) / d, uz = (cz - pz) / d;
      hamAt(peanut, px, RDY, pz, yawTo(px, pz, cx, cz), s); hamIdle(peanut, t); peanut.head.rotation.x = 0.2; peanut.head.rotation.z = 0.12;
      const ex = px + ux * (0.78 * s), ez = pz + uz * (0.78 * s), nx = -uz, nz = ux;
      pf(eli, ex, SWK, ez, KID, cx, cz); eli.setExpr(t < 28.7 ? 'happy' : 'shock'); eli.armL.rotation.z = -0.4; eli.armR.rotation.z = 0.4;
      reach(peanut, 0, [ex + nx * 0.55 - ux * 0.3, 1.1, ez + nz * 0.55 - uz * 0.3]); reach(peanut, 1, [ex - nx * 0.55 - ux * 0.3, 1.1, ez - nz * 0.55 - uz * 0.3]);
      fx.sparkles(28.95, V([px, s * 1.3 + 0.4, pz]), { size: 1.3, color: '#ffe27a' }); fx.pop(29.1, 'GROW!', V([px - 0.6, s * 1.5 + 1.8, pz]), { size: 0.9 }); } },
  // 15a. "The mayor came to measure him,"
  { s: 30.02, e: 31.4, f(lt, u, t) { env(-1, 40); cam([-0.2, 2.3, 29.0], [-0.3, 2.3, 29.4], [-0.5, 1.0, 40], [-0.5, 1.0, 40], u, 52);
      hamAt(peanut, -1.8, RDY, 40, Math.PI, 3.0); hamIdle(peanut, t);
      pf(mayor, 1.1, RDY, 38.4, 0.95, -0.2, 29.0); mayor.setExpr('smug'); mayor.armR.rotation.set(-1.2, 0, 0.3); tape.visible = true; holdUpright(mayor, tape, 'R', 0.45, Math.PI, [0, -0.02, 0.05]); } },
  // 15b. "with a really tall ladder."
  { s: 31.4, e: 32.86, f(lt, u, t) { env(-1, 40); cam([0.0, 3.6, 23.5], [-0.1, 3.5, 24.0], [-0.7, 2.4, 40], [-0.7, 2.4, 40], u, 50);
      hamAt(peanut, -1.8, RDY, 40, Math.PI, 3.0); hamIdle(peanut, t); ladder.visible = true; ladder.position.set(1.3, RDY, 38.4); ladder.rotation.set(0, 0, 0);
      const climb = sm(31.4, 32.2, t) * 3.4; pf(mayor, 1.3, RDY + 0.2 + climb, 38.1, 0.8, 0, 23.5); mayor.setExpr('smug'); mayor.armR.rotation.set(-0.2, 0, 2.3); mayor.armL.rotation.set(-0.2, 0, -0.4); mayor.legL.rotation.x = 0.4 * Math.sin(climb * 4); mayor.legR.rotation.x = -0.4 * Math.sin(climb * 4);
      tape.visible = true; holdUpright(mayor, tape, 'R', 0.45, Math.PI, [0, -0.02, 0.05]); } },
  // 16. "Then I heard sirens."
  { s: 32.86, e: 34.18, f(lt, u, t) { env(-1, 40); cam([-0.3, 2.0, 29.8], [-0.4, 2.0, 30.2], [-0.2, 1.0, 40], [-0.2, 1.0, 40], u, 54);
      hamAt(peanut, -1.9, RDY, 40, Math.PI, 3.0); hamIdle(peanut, t, { earUp: true }); peanut.head.rotation.y = 0.5; peanut.head.rotation.x = -0.1;
      pf(eli, 1.3, RDY, 38.6, KID, -0.3, 29.8); eli.setExpr('shock'); eli.headG.rotation.y = -0.5; eli.armL.rotation.z = -0.2; eli.armR.rotation.z = 0.2;
      fx.sound(33.32, 'WEE-OO!', V([2.6, 3.2, 40]), { size: 1.0 }); } },
  // 17. "A truck was stuck in the river."
  { s: 34.18, e: 35.77, f(lt, u, t) { env(0, 62); cam([3.0, 3.6, 46.5], [2.6, 3.5, 47.2], [0.0, 1.3, 64.5], [0.0, 1.3, 64.5], u, 50);
      truck.visible = true; truck.position.set(0.0, -0.45, 64.5); truck.rotation.set(0.16, 0.12, 0.05); lights(truck, t);
      pf(chief, -2.4, RDY, 59.6, 0.9, 3.0, 46.5); chief.setExpr('nervous'); armsUp(chief, t, 1.1); pf(fire2, 2.6, RDY, 59.9, 0.9, 3.0, 46.5); fire2.setExpr('nervous'); armsUp(fire2, t + 1, 1.1);
      fx.ripples(34.3, V([0, 0.2, 64.5]), { source: 'center', size: 1.4 }); fx.pop(34.65, 'HELP!', V([-2.4, 3.6, 59.6]), { size: 0.8 }); } },
  // 18. "Peanut ran out the door." (cutaway: he charges the wall)
  { s: 35.77, e: 36.78, f(lt, u, t) { env(-9, 42); const x = lerp(-13.2, -10.5, sm(35.77, 36.78, t)); cam([-11.8, 2.1, 33.5], [-11.6, 2.1, 33.7], [x + 2.4, 1.5, 43.7], [x + 2.4, 1.5, 43.7], u, 62); wallS.visible = false; ext.visible = true; hamAt(peanut, x, 0.1, 43.7, Math.PI / 2, 3.0); hamIdle(peanut, t, { noBlink: true }); peanut.g.position.y += Math.abs(Math.sin(t * 14)) * 0.18; peanut.arms[0].rotation.set(0.9 * Math.sin(t * 14), 0, 0); peanut.arms[1].rotation.set(-0.9 * Math.sin(t * 14), 0, 0); peanut.head.rotation.x = 0.12;
      fx.speedLines(36.0, null, { dur: 0.5 }); } },
  // 19. "Well, through the wall." (CRASH at 36.80; seen from the street)
  { s: 36.78, e: 38.29, f(lt, u, t) { env(-6, 43); cam([3.4, 2.6, 33.0], [3.0, 2.6, 33.4], [-6.4, 2.6, 43.4], [-5.4, 2.6, 43.4], u, 52); wallR.visible = t < 36.8;
      const x = t < 36.8 ? -10.5 : lerp(-10.5, -4.4, sm(36.8, 38.2, t)); hamAt(peanut, x, 0.1, 43.9, Math.PI / 2, S(t)); hamIdle(peanut, t, { noBlink: true }); peanut.g.position.y += Math.abs(Math.sin(t * 13)) * 0.14 * (t > 36.8 ? 1 : 0); peanut.head.rotation.x = 0.1;
      fx.impact(36.8, [HX, 1.8, 43.9], { kind: 'crash', size: 1.3 }); fx.pop(36.9, 'CRASH!', V([-5.0, 5.4, 43.9]), { size: 1.0 }); } },
  // 20a. "He scooped up the truck," (side view, river)
  { s: 38.29, e: 39.45, f(lt, u, t) { env(0, 62); cam([-15.5, 2.6, 62.0], [-15.0, 2.6, 62.4], [0.0, 1.5, 62.0], [0.0, 1.5, 62.0], u, 60);
      const k = sm(38.45, 39.35, t); hamAt(peanut, 0, 0, 59.9, 0, S(t)); hamIdle(peanut, t); peanut.arms[0].rotation.set(lerp(0.9, -0.5, k), 0, 0); peanut.arms[1].rotation.set(lerp(0.9, -0.5, k), 0, 0); peanut.head.rotation.x = lerp(0.35, 0.05, k);
      truck.visible = true; truck.position.set(0, lerp(-0.45, 2.3, k), lerp(64.5, 63.6, k)); truck.rotation.set(lerp(0.16, -0.25, k), 0.1, 0.05); truck.scale.setScalar(lerp(1, 0.8, k)); lights(truck, t);
      reach(peanut, 0, [-1.0, truck.position.y + 0.4, truck.position.z - 0.3]); reach(peanut, 1, [1.0, truck.position.y + 0.4, truck.position.z - 0.3]);
      fx.sound(38.35, 'SPLASH!', V([-2, 5.5, 62]), { size: 0.7 }); } },
  // 20b. "like a sunflower seed." (front view: nibbling the tiny truck)
  { s: 39.45, e: 40.79, f(lt, u, t) { env(0, 58); cam([1.6, 2.6, 45.0], [1.4, 2.6, 45.6], [0.0, 2.2, 59.4], [0.0, 2.2, 59.4], u, 46);
      const s = S(t); hamAt(peanut, 0, 0, 60.6, Math.PI, s); hamIdle(peanut, t); const ch = Math.sin(t * 22); peanut.head.rotation.x = 0.1 + 0.06 * ch; truck.visible = true; truck.position.set(0, 0.36 * s, 60.6 - 0.6 * s - 0.5); truck.rotation.set(0, Math.PI / 2, 0); truck.scale.setScalar(0.5); lights(truck, t);
      reach(peanut, 0, [0.9, 0.36 * s + 0.25, 60.6 - 0.6 * s - 0.5]); reach(peanut, 1, [-0.9, 0.36 * s + 0.25, 60.6 - 0.6 * s - 0.5]);
      fx.sound(40.55, 'CRUNCH!', V([3.2, 0.9 * s, 60.6 - 0.6 * s]), { size: 0.9 }); } },
  // 21. "The whole town cheered."
  { s: 40.79, e: 42.16, f(lt, u, t) { env(0, 52); cam([0.6, 1.5, 34.0], [0.4, 1.5, 34.5], [0.0, 1.6, 52], [0.0, 1.6, 52], u, 50);
      hamAt(peanut, 0, RDY, 52.5, Math.PI, S(t)); hamIdle(peanut, t); peanut.arms[0].rotation.set(-2.6, 0.2, 0); peanut.arms[1].rotation.set(-2.6, -0.2, 0); peanut.head.rotation.x = -0.1;
      cheerCrowd(t, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 0, 47.4, 0.6, 34.0, 0.6); fx.weather('confetti', { density: 1.0 }); fx.pop(41.3, 'YAY!', V([-3.5, 3.6, 47]), { size: 0.9 }); } },
  // 22. "Everyone loved him."
  { s: 42.16, e: 43.37, f(lt, u, t) { env(0, 52); cam([0.5, 1.5, 36.0], [0.3, 1.5, 36.5], [0.0, 1.8, 52.5], [0.0, 1.8, 52.5], u, 46);
      hamAt(peanut, 0, RDY, 53.0, Math.PI, S(t)); hamIdle(peanut, t, { noBlink: true }); peanut.arms[0].rotation.set(0.1, 0.2, 0); peanut.arms[1].rotation.set(0.1, -0.2, 0); peanut.head.rotation.z = 0.1; peanut.head.rotation.x = 0.1;
      for (let i = 0; i < 6; i++) { const k = crowd[i], side = i % 2 ? 1 : -1; pf(k, side * (2.8 + (i >> 1) * 1.6), RDY, 49.6 - (i >> 1) * 0.5, 1.0, 0.5, 36); k.setExpr('happy'); k.armL.rotation.set(-1.4, 0, -0.3); k.armR.rotation.set(-1.4, 0, 0.3); k.g.position.y += Math.abs(Math.sin(t * 6 + i)) * 0.05; }
      fx.sparkles(42.5, V([-1.0, 3.4, 52]), { size: 1.0, color: '#ff8fb3' }); fx.sparkles(42.85, V([1.0, 3.6, 52]), { size: 1.0, color: '#ffb3c8' }); fx.sparkles(43.1, V([0, 4.2, 52]), { size: 1.0, color: '#ff8fb3' }); } },
  // 23. "And he grew, and grew."
  { s: 43.37, e: 44.99, f(lt, u, t) { env(0, 50); cam([0.0, 4.0, 27.0], [0.0, 4.6, 25.0], [0.0, 4.0, 46], [0.0, 6.0, 46], u, 52);
      hamAt(peanut, 0, RDY, 45.5, Math.PI, S(t)); hamIdle(peanut, t); peanut.arms[0].rotation.set(0.2, 0.2, 0); peanut.arms[1].rotation.set(0.2, -0.2, 0);
      fx.sound(44.75, 'BOING!', V([5.0, 2.0, 36.0]), { size: 1.0 }); fx.shake(44.0, 0.25, 0.7); } },
  // 24. "He needed a bigger house,"
  { s: 44.99, e: 46.05, f(lt, u, t) { env(0, 200); barn.visible = true; cam([0.0, 5.8, 236.0], [0.0, 5.9, 235.0], [0.0, 4.8, 200], [0.0, 5.2, 200], u, 52); barnRoof.position.y = 1.3 * sm(45.0, 45.6, t); barnRoof.rotation.x = 0.05 * sm(45.0, 45.6, t);
      hamAt(peanut, 0, 0.5, 200.5, 0, 9); hamIdle(peanut, t); peanut.arms[0].rotation.set(0.5, 0.3, 0); peanut.arms[1].rotation.set(0.5, -0.3, 0); peanut.head.rotation.x = -0.1;
      fx.impact(45.15, [0, 10.4, 200], { kind: 'dust', size: 2.0 }); fx.pop(45.5, 'CREAK!', V([8.0, 9.5, 194]), { size: 1.0, side: 1 }); } },
  // 25. "and then a whole field."
  { s: 46.05, e: 47.63, f(lt, u, t) { env(0, 200); field.visible = true; cam([0.0, 9.0, 246.0], [0.0, 10.0, 244.0], [0.0, 6.0, 200], [0.0, 6.4, 200], u, 54);
      hamAt(peanut, 0, 0, 200, 0, 14); hamIdle(peanut, t); peanut.arms[0].rotation.set(0.5, 0.3, 0); peanut.arms[1].rotation.set(0.5, -0.3, 0); peanut.head.rotation.x = -0.05; } },
  // 26. "Now Peanut is as big as a hill."
  { s: 47.63, e: 49.44, f(lt, u, t) { env(6, -10); cam([8.0, 2.4, 13.0], [8.5, 2.8, 12.0], [20.0, 14.0, -75], [20.0, 14.0, -75], u, 50);
      hamAt(peanut, 22, 0, -75, 0, 30); hamIdle(peanut, t); peanut.arms[0].rotation.set(0.5, 0.3, 0); peanut.arms[1].rotation.set(0.5, -0.3, 0); peanut.head.rotation.x = 0.05;
      for (let i = 0; i < 7; i++) { const k = crowd[i]; pf(k, 4.5 + i * 1.3, GP, 7.0 + (i % 2) * 1.2, 1.0, 20, -75, 0); k.setExpr('shock'); lookUp(k, 0.6); k.armL.rotation.z = -0.5; k.armR.rotation.z = 0.5; }
      fx.shake(47.7, 0.4, 0.8); fx.pop(47.75, 'THUD!', V([8.0, 3.0, 7.5]), { size: 0.9 }); } },
  // 27. "Turns out, Peanut thinks I'm his pet." (a huge paw pats Eli's head)
  { s: 49.44, e: 51.53, f(lt, u, t) { env(6, 8); cam([6.0, 2.0, 19.0], [6.0, 2.05, 18.6], [6.0, 1.7, 8.0], [6.0, 1.7, 8.0], u, 60);
      hamAt(peanut, 6.0, 0, -5.5, 0, 11); hamIdle(peanut, t); const pat = Math.max(0, Math.sin(t * 5.5));
      pf(eli, 6.0, GP, 8.0, KID, 6.0, 19.0); eli.setExpr(t < 50.4 ? 'nervous' : 'smug'); eli.headG.rotation.x = 0.12 * pat; eli.hips.scale.y = 1 - 0.04 * pat; eli.armL.rotation.z = -0.15; eli.armR.rotation.z = 0.15;
      const top = headTop(eli); reachTip(peanut, 1, [6.0, top + 0.05 + 0.15 * (1 - pat), 8.0]); peanut.arms[0].scale.z = 2.0; reach(peanut, 0, [2.0, 0.8, 5.0]);
      fx.pop(50.7, 'PAT PAT', V([7.6, top + 0.35, 8.0]), { size: 0.6 }); } },
  // 28. "And he loves me so much." (the paw cuddles him; hearts; Eli grows)
  { s: 51.53, e: 53.05, f(lt, u, t) { env(6, 8); cam([6.0, 2.0, 19.0], [6.0, 2.05, 18.6], [6.0, 1.7, 8.0], [6.0, 1.95, 8.0], u, 60);
      hamAt(peanut, 6.0, 0, -5.5, 0, 11); hamIdle(peanut, t);
      const g = lerp(KID, 1.1, sm(52.2, 53.0, t)); pf(eli, 6.0, GP, 8.0, g, 6.0, 19.0); eli.setExpr('happy'); eli.armL.rotation.z = -0.5; eli.armR.rotation.z = 0.5; eli.headG.rotation.z = 0.12;
      const top = headTop(eli); reachTip(peanut, 1, [6.0, top + 0.05 + 0.1 * (1 + Math.sin(t * 5.5)) / 2, 8.0]); peanut.arms[0].scale.z = 2.0; reach(peanut, 0, [2.0, 0.8, 5.0]);
      fx.sparkles(51.9, V([4.0, 3.4, 8.4]), { size: 0.8, color: '#ff8fb3' }); fx.sparkles(52.3, V([8.0, 3.6, 8.4]), { size: 0.8, color: '#ffb3c8' }); fx.sparkles(52.7, V([6.0, 4.4, 8.4]), { size: 0.8, color: '#ff8fb3' }); } },
  // 29. "This morning, I couldn't fit through the door." (same set-up as the hook)
  { s: 53.05, e: 55.13, f(lt, u, t) { const hk = t - 53.05 + 0.0; doorHook(hk); cam(HOOKP, HOOKP, HOOKL, HOOKL, 0, HOOKF); DOF = 0.5; fx.pop(53.6, 'SQUISH!', V([-6.6, 6.4, 39.2]), { size: 0.9 }); } },
  // 30. loop tail: flash, then land exactly on the hook camera and pose
  { s: 55.13, e: END, f(lt, u, t) { const hk = t - END; doorHook(hk); const k = 1 - ease(lt / 0.5);
      cam([HOOKP[0] + 3.5 * k, HOOKP[1] + 2.2 * k, HOOKP[2] + 1.0 * k], [HOOKP[0] + 3.5 * k, HOOKP[1] + 2.2 * k, HOOKP[2] + 1.0 * k], HOOKL, HOOKL, 0, HOOKF); DOF = 0.5; FLASH = lt < 0.15 ? 1 : 1 - ease((lt - 0.15) / 0.35); } },
];
