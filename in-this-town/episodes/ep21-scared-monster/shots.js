// ---------- Ep 21: Scared Monster (every shot is a pure function of t; effects from engine/fx.js) ----------
KEY = new Set(['BED', 'BROCCOLI', 'HOMEWORK', 'TESS', 'GUS', 'PURPLE', 'HUGE', 'ME', 'HIDES', 'SCARE', 'EXAM', 'FOREVER', 'PRACTICED', 'KITTEN', 'BLANKET', 'GIGGLE', 'JUDGE', 'GIANT', 'CLIPBOARD', 'SHAKING', 'YAWN', 'PENCIL', 'SCARY', 'SCARIEST', 'WINDOWS', 'OVER', 'PASSED', 'GOLD', 'MEDAL', 'TOWN']);
const END = 58.63;
HANDHELD = 1;
const AX = 400, BX = 460, CEIL = 4.4;
let OFF = AX;                                   /* x offset of the room a shot is in (A = Tess's room, B = the other kids' room) */
const W3 = a => [a[0] + OFF, a[1], a[2]];
function camW(p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { cam(W3(p0), W3(p1), W3(l0), W3(l1), u, fov, shake, t); }
function place(c, x, y, z, ry, s = 1) { c.at(x + OFF, y, z, ry); c.g.scale.setScalar(s); return c; }
function ppos(o, x, y, z, ry, s) { o.visible = true; o.position.set(x + OFF, y, z); o.rotation.set(0, ry || 0, 0); o.scale.setScalar(s == null ? 1 : s); return o; }
const tw = (a, b, x) => clamp((x - a) / (b - a));
makeInterior(AX, 0, 16, 12); makeInterior(BX, 0, 16, 12);

// ===== sound schedule (audio.py reads this block so picture and sound always match) =====
const SFX = /*SFX*/{ "achoo": 13.2, "laugh": 14.85, "mew": 23.95, "giggle": 27.95, "thud": 29.0, "rawr": 33.85, "yawn": 34.85, "scratch": 36.45, "jump": 39.95, "land": 40.5, "troar": 42.05, "groar": 42.6, "rattle": 43.75, "fall": 45.25, "floor": 45.75, "pass": 48.55, "medal": 52.45, "eek": 53.95, "boom": 58.0 }/*SFX*/;

// ============ the rooms ============
function buildRoom(x, o) {
  const G = new THREE.Group(); G.position.set(x, 0, 0); scene.add(G); const sh = { sharp: true }, wl = { sharp: true, emissive: o.wall, emissiveIntensity: 0.16 };
  box(16, 0.2, 12, o.floor, 0, -0.08, 0, G, sh); box(16, 0.2, 12, '#2a2a4a', 0, CEIL + 0.1, 0, G, { sharp: true, emissive: '#2c2c55', emissiveIntensity: 0.5 });
  if (o.door) { box(10.65, CEIL, 0.3, o.wall, -2.325, CEIL / 2, -5.15, G, wl); box(1.85, CEIL, 0.3, o.wall, 6.725, CEIL / 2, -5.15, G, wl); box(2.8, CEIL - 3.9, 0.3, o.wall, 4.4, 3.9 + (CEIL - 3.9) / 2, -5.15, G, wl);
    box(10.0, 1.0, 0.03, o.wall2, -2.0, 0.5, -4.985, G, sh); box(1.2, 1.0, 0.03, o.wall2, 6.4, 0.5, -4.985, G, sh);
    /* hallway behind the door */
    box(4.6, 0.2, 3.6, '#c9a37a', 4.4, -0.08, -6.9, G, sh); box(4.6, 0.2, 3.6, '#fbf4e8', 4.4, CEIL + 0.1, -6.9, G, { sharp: true, emissive: '#fff0d0', emissiveIntensity: 0.7 });
    box(4.6, CEIL, 0.3, '#f3e2bd', 4.4, CEIL / 2, -8.75, G, { sharp: true, emissive: '#ffe9b8', emissiveIntensity: 0.45 }); box(0.3, CEIL, 3.6, '#f3e2bd', 2.25, CEIL / 2, -6.9, G, { sharp: true, emissive: '#ffe9b8', emissiveIntensity: 0.35 }); box(0.3, CEIL, 3.6, '#f3e2bd', 6.55, CEIL / 2, -6.9, G, { sharp: true, emissive: '#ffe9b8', emissiveIntensity: 0.35 });
    box(0.14, 3.95, 0.2, '#ffffff', 2.95, 1.97, -4.95, G, sh); box(0.14, 3.95, 0.2, '#ffffff', 5.85, 1.97, -4.95, G, sh); box(2.9, 0.14, 0.2, '#ffffff', 4.4, 3.95, -4.95, G, sh); }
  else { box(15.6, CEIL, 0.3, o.wall, 0, CEIL / 2, -5.15, G, wl); box(14.6, 1.0, 0.03, o.wall2, 0, 0.5, -4.985, G, sh); }
  box(0.3, CEIL, 10.6, o.wall, -7.15, CEIL / 2, 0, G, wl); box(0.3, CEIL, 10.6, o.wall, 7.15, CEIL / 2, 0, G, wl); box(15.6, CEIL, 0.3, o.wall, 0, CEIL / 2, 5.15, G, wl);
  box(0.03, 1.0, 10, o.wall2, -6.985, 0.5, 0, G, sh); box(0.03, 1.0, 10, o.wall2, 6.985, 0.5, 0, G, sh); box(14, 1.0, 0.03, o.wall2, 0, 0.5, 4.985, G, sh);
  return G;
}
const roomA = buildRoom(AX, { floor: '#a87d58', wall: '#46508f', wall2: '#2f3a72', door: true });
const roomB = buildRoom(BX, { floor: '#b88a5e', wall: '#5f8f6a', wall2: '#456f52', door: false });
const BED_TOP = 1.32;
{ /* ---- Tess's room: tall wooden bed (open underneath), nightstand + lamp, window with moon, rug, toys ---- */
  const G = roomA, sh = { sharp: true };
  { const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.02, 32), mat('#f0d7a0', { emissive: '#f0d7a0', emissiveIntensity: 0.12 })); rug.position.set(0.4, 0.03, 0.2); G.add(rug); const r2 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.025, 32), mat('#e07a9c', { emissive: '#e07a9c', emissiveIntensity: 0.1 })); r2.position.set(0.4, 0.035, 0.2); G.add(r2); }
  box(3.4, 0.01, 1.8, '#1c1830', -2.6, 0.03, -3.95, G, sh);                                     /* dark shadow patch under the bed */
  for (const dx of [-1.55, 1.55]) for (const dz of [-0.78, 0.78]) box(0.15, 0.95, 0.15, '#6b4426', -2.6 + dx, 0.475, -3.95 + dz, G);
  box(3.4, 0.15, 1.8, '#8a5a34', -2.6, 1.025, -3.95, G);                                         /* frame slab, bottom 0.95 */
  box(3.5, 0.22, 2.1, '#fbf4e8', -2.6, 1.21, -3.9, G);                                           /* mattress, top 1.32 */
  box(0.16, 1.5, 2.1, '#6b4426', -4.4, 1.65, -3.9, G);                                           /* headboard */
  box(0.9, 0.16, 0.7, '#ffffff', -3.75, 1.4, -3.9, G);                                           /* pillow */
  box(1.8, 0.08, 2.14, '#ff8fab', -3.0, 1.36, -3.9, G);                                          /* blanket on the left half */
  box(1.1, 0.5, 0.7, '#8a5a34', -0.15, 0.25, -3.6, G); box(1.1, 0.12, 0.74, '#a87a52', -0.15, 0.56, -3.6, G);   /* step stool */
  box(0.9, 0.9, 0.8, '#8a5a34', -5.75, 0.45, -4.4, G); box(0.9, 0.06, 0.82, '#a87a52', -5.75, 0.93, -4.4, G);   /* nightstand */
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.1, 14), mat('#e76f51')); b.position.set(-5.75, 1.01, -4.4); G.add(b); box(0.05, 0.4, 0.05, '#e76f51', -5.75, 1.25, -4.4, G);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd38a, emissiveIntensity: 1.2, side: THREE.DoubleSide })); s.position.set(-5.75, 1.62, -4.4); G.add(s); }
  /* window (frame, glass, moon, stars); the pane group rattles at 43.6 */
  box(2.7, 2.0, 0.1, '#f4f1e8', 0.9, 2.55, -4.97, G, sh);
  box(0.5, 2.5, 0.12, '#9b7fd0', -0.75, 2.5, -4.9, G); box(0.5, 2.5, 0.12, '#9b7fd0', 2.55, 2.5, -4.9, G);
  var winG = new THREE.Group(); winG.position.set(0.9, 2.55, -4.9); G.add(winG);
  box(2.4, 1.7, 0.05, '#1a2a6a', 0, 0, 0, winG, { sharp: true, emissive: '#2a3f9a', emissiveIntensity: 0.9 }); box(0.07, 1.7, 0.07, '#f4f1e8', 0, 0, 0.03, winG, sh); box(2.4, 0.07, 0.07, '#f4f1e8', 0, 0, 0.03, winG, sh);
  { const m = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })); m.position.set(1.0, 0.35, 0.04); winG.add(m); }
  for (const [sx, sy] of [[-0.8, 0.5], [-0.3, 0.1], [0.2, 0.62], [-0.9, -0.3], [0.95, -0.2], [0.3, -0.45]]) box(0.07, 0.07, 0.02, '#fff6d8', sx, sy, 0.04, winG, { sharp: true, emissive: '#fff6d8', emissiveIntensity: 1 });
  /* wall stars */
  for (const [sx, sy, sz] of [[-6.4, 2.6, -4.97], [-6.0, 3.4, -4.97], [-0.9, 3.8, -4.97], [3.0, 4.15, -4.97], [-4.7, 3.9, -4.97], [-6.97, 2.4, 1.0], [-6.97, 3.3, -2.5], [-6.97, 3.7, 2.8], [6.97, 2.2, 2.0], [6.97, 3.4, -1.6]]) { const st = box(0.22, 0.22, 0.03, '#ffe27a', sx, sy, sz, G, { sharp: true, emissive: '#ffe27a', emissiveIntensity: 0.9 }); st.rotation.z = 0.78; if (Math.abs(sx) > 6.9) st.rotation.set(0, Math.PI / 2, 0.78); }
  /* toys on the rug */
  for (const [bx, bz, bc] of [[-5.6, 1.5, '#ef476f'], [-5.2, 1.8, '#ffd166'], [-5.65, 2.0, '#06d6a0']]) box(0.34, 0.34, 0.34, bc, bx, 0.19, bz, G);
  box(0.5, 0.45, 0.4, '#c9a56a', -6.0, 0.23, 2.2, G); box(0.3, 0.3, 0.3, '#a87a52', -6.0, 0.6, 2.2, G); }
{ /* ---- the other kids' room: low bed, desk ---- */
  const G = roomB, sh = { sharp: true };
  { const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.02, 32), mat('#ffd1a3', { emissive: '#ffd1a3', emissiveIntensity: 0.1 })); rug.position.set(-0.5, 0.03, 0.5); G.add(rug); }
  for (const dx of [-0.8, 0.8]) for (const dz of [-1.55, 1.55]) box(0.14, 0.4, 0.14, '#6b4426', -3.5 + dx, 0.2, -3.2 + dz, G);
  box(1.8, 0.12, 3.4, '#8a5a34', -3.5, 0.46, -3.2, G); box(1.75, 0.2, 3.3, '#fbf4e8', -3.5, 0.62, -3.2, G); box(1.9, 1.5, 0.14, '#6b4426', -3.5, 1.0, -4.9, G); box(0.9, 0.16, 0.6, '#ffffff', -3.5, 0.82, -4.45, G);
  box(1.75, 0.42, 1.35, '#ffb347', -3.5, 0.92, -3.4, G);                                       /* blanket over Mia's legs */
  box(1.8, 0.1, 0.9, '#c9a56a', 3.2, 1.0, -3.7, G); for (const [dx, dz] of [[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]]) box(0.1, 0.95, 0.1, '#8a5a34', 3.2 + dx, 0.475, -3.7 + dz, G);
  box(0.8, 0.1, 0.8, '#d62839', 3.2, 0.5, -4.5, G); box(0.1, 0.5, 0.8, '#d62839', 3.2, 0.8, -4.9, G).scale.set(7, 1, 1); for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) box(0.08, 0.5, 0.08, '#555', 3.2 + dx, 0.25, -4.5 + dz, G);
  box(0.8, 0.03, 0.55, '#ffffff', 3.2, 1.07, -3.65, G); box(0.5, 0.03, 0.4, '#ff6b6b', 2.55, 1.07, -3.7, G); box(0.5, 0.18, 0.4, '#4dabf7', 2.55, 1.18, -3.7, G);
  box(0.05, 0.5, 0.05, '#333', 3.95, 1.3, -3.95, G); { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 0.28, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd38a, emissiveIntensity: 1.2, side: THREE.DoubleSide })); s.position.set(3.95, 1.68, -3.95); G.add(s); }
  box(0.7, 0.45, 0.5, '#8a5a34', -6.2, 0.23, -2.0, G); box(0.9, 0.04, 0.6, '#ffffff', 6.2, 2.5, -4.95, G); }
/* door (swings inward from the right side of the doorway) */
const doorPivot = new THREE.Group(); doorPivot.position.set(AX + 5.8, 0, -4.88); scene.add(doorPivot);
{ box(2.74, 3.85, 0.1, '#a8693a', -1.4, 1.95, 0, doorPivot); box(0.14, 0.14, 0.2, '#ffd23f', -2.55, 1.85, 0.08, doorPivot); box(2.0, 1.2, 0.04, '#8a5a34', -1.4, 2.4, 0.07, doorPivot); box(2.0, 1.2, 0.04, '#8a5a34', -1.4, 1.0, 0.07, doorPivot); }
function doorAng(t) { const a1 = ease(tw(19.2, 19.7, t)) - ease(tw(20.45, 20.9, t)), a2 = ease(tw(26.7, 27.2, t)); return 1.5 * Math.min(1, Math.max(0, a1) + a2); }

// ============ lights (night, cosy) ============
function mkLight(c, d = 16) { const l = new THREE.PointLight(c, 0, d, 1.2); scene.add(l); return l; }
const lampL = mkLight(0xffc880, 18), moonL = mkLight(0x8fa8ff, 18), fillL = mkLight(0xffe2c0, 20), deskL = mkLight(0xffc880, 14);
function setRoom(which, k = 1) {
  OFF = which === 'B' ? BX : AX; setTOD('interior', V([OFF, 0, 0])); BLOOM = 1;
  hemi.intensity = 0.78; hemi.color.set(0xa6b2ff); hemi.groundColor.set(0x6a5a78); sun.intensity = 0.15;
  if (which === 'A') { lampL.position.set(OFF - 5.2, 2.2, -3.4); lampL.intensity = 2.4 * k; moonL.position.set(OFF + 1.0, 3.0, -3.4); moonL.intensity = 1.5 * k; fillL.position.set(OFF + 0.4, 3.5, 1.4); fillL.intensity = 1.0 * k; }
  else { lampL.position.set(OFF + 3.2, 2.0, -3.0); lampL.intensity = 2.2 * k; deskL.position.set(OFF - 3.0, 3.0, -1.5); deskL.intensity = 1.0 * k; fillL.position.set(OFF + 0.4, 3.5, 1.4); fillL.intensity = 1.0 * k; moonL.intensity = 0; }
}

// ============ props ============
function makeClip() { const g = new THREE.Group(); scene.add(g);
  box(0.64, 0.05, 0.86, '#8a5a34', 0, 0, 0.36, g, { sharp: true }); box(0.2, 0.07, 0.1, '#c8c8c8', 0, 0, 0.8, g, { sharp: true });
  const p = sign(['SCARE', 'EXAM'], 0.54, 0.7, { w: 384, h: 512, size: [92, 92], bg: '#fffdf2', fg: '#5a2a8a', border: '#5a2a8a' }); p.rotation.x = Math.PI / 2; p.position.set(0, -0.032, 0.34); g.add(p); g.visible = false; return g; }
function makeCard() { const g = new THREE.Group(); scene.add(g);
  box(1.0, 0.05, 0.68, '#ffffff', 0, 0, 0.3, g, { sharp: true });
  const p = sign(['PASS'], 0.92, 0.6, { w: 512, h: 340, size: [170], bg: '#2fbf4a', fg: '#ffffff', border: '#ffffff' }); p.rotation.x = Math.PI / 2; p.position.set(0, -0.032, 0.3); g.add(p); g.visible = false; return g; }
const clip = makeClip(), card = makeCard();
function makePencil(len = 0.5, col = '#ffd23f') { const g = new THREE.Group(); scene.add(g); box(0.06, len, 0.06, col, 0, -len / 2 + 0.05, 0, g, { sharp: true }); box(0.06, 0.1, 0.06, '#ff8fab', 0, 0.1, 0, g, { sharp: true }); box(0.04, 0.08, 0.04, '#333', 0, -len + 0.09, 0, g, { sharp: true }); g.visible = false; return g; }
const pencilJ = makePencil(0.6, '#ffd23f'), pencilB = makePencil(0.42, '#ff6b6b');
const broc = new THREE.Group(); scene.add(broc);
{ box(0.14, 0.34, 0.14, '#9ad66b', 0, -0.2, 0, broc); for (const [x, y, z, s] of [[0, -0.5, 0, 0.36], [-0.16, -0.42, 0.1, 0.26], [0.17, -0.44, -0.08, 0.26], [0.04, -0.6, 0.12, 0.24]]) box(s, s * 0.85, s, '#2f9e44', x, y, z, broc); broc.visible = false; }
const blankL = new THREE.Group(), blankR = new THREE.Group(); scene.add(blankL); scene.add(blankR);
for (const b of [blankL, blankR]) { box(0.36, 0.3, 0.36, '#ff8fab', 0, -0.05, 0, b); box(0.3, 0.7, 0.1, '#ff8fab', 0, -0.45, -0.06, b); box(0.3, 0.05, 0.1, '#ffd0de', 0, -0.4, -0.06, b); b.visible = false; }
const blankS = new THREE.Group(); scene.add(blankS); box(0.9, 0.5, 0.06, '#ff8fab', 0.25, -0.1, 0.1, blankS); box(0.9, 0.05, 0.07, '#ffd0de', 0.25, -0.3, 0.1, blankS); blankS.visible = false;
const bundle = new THREE.Group(); scene.add(bundle);
{ box(0.05, 1.3, 0.05, '#8a5a34', 0, 0.2, 0, bundle); box(0.5, 0.4, 0.36, '#e76f51', 0, 0.9, 0, bundle); box(0.5, 0.06, 0.38, '#f4f1e8', 0, 1.1, 0, bundle); bundle.visible = false; }
const poster = sign(['SCARE', 'EXAM'], 1.7, 1.2, { w: 512, h: 362, size: [130, 130], bg: '#ffe066', fg: '#7a2fb5', border: '#7a2fb5' }); scene.add(poster); poster.visible = false;
const medal = new THREE.Group();
{ const d = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), mat('#ffd23f', { metalness: 0.6, roughness: 0.25, emissive: '#b8860b', emissiveIntensity: 0.5 })); d.rotation.x = Math.PI / 2; medal.add(d);
  box(0.12, 0.06, 0.02, '#fff3a0', 0, 0, 0.03, medal, { sharp: true }); box(0.07, 0.26, 0.03, '#d62839', -0.06, 0.17, -0.02, medal, { sharp: true }).rotation.z = 0.2; box(0.07, 0.26, 0.03, '#1971c2', 0.06, 0.17, -0.02, medal, { sharp: true }).rotation.z = -0.2; medal.visible = false; }

// ============ cast ============
function monster(o) {
  const c = makeChar({ name: o.name, skin: o.skin, shirt: o.shirt, sleeve: o.shirt, pants: o.pants, shoes: o.shoes, glasses: o.glasses, expr: o.expr || 'smile' });
  const hm = mat(o.horn || '#f4f1e8');
  for (const s of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 7), hm); h.position.set(s * 0.2, 0.43, 0.0); h.rotation.z = -s * 0.25; c.headG.add(h);
    box(0.13, 0.22, 0.1, o.skin, s * 0.34, 0.12, -0.02, c.headG);
    box(0.3, 0.26, 0.32, o.fluff || o.shirt, s * 0.48, 0.78, 0, c.hips);
  }
  for (const a of [c.armL, c.armR]) for (const i of [-1, 0, 1]) box(0.06, 0.13, 0.06, '#ffffff', i * 0.08, -0.8, 0.08, a, { sharp: true });
  box(0.7, 0.6, 0.1, o.belly, 0, 0.34, 0.24, c.hips); box(0.16, 0.16, 0.4, o.skin, 0, 0.1, -0.3, c.hips);
  c.g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return c;
}
const GS = 1.0;
const gus = monster({ name: 'Gus', skin: '#9b59d6', shirt: '#8a4fd0', pants: '#6a35b0', shoes: '#4b2a86', belly: '#c9a0ff', horn: '#f4f1e8', fluff: '#a468de' });
const pip = monster({ name: 'Pip', skin: '#ff9f43', shirt: '#f08a2c', pants: '#c96a14', shoes: '#8a4a10', belly: '#ffd7a3', horn: '#fff3d6' });
const bo = monster({ name: 'Bo', skin: '#4dabf7', shirt: '#3d8fd6', pants: '#2c6fa8', shoes: '#1c4f7a', belly: '#bfe3ff', horn: '#f4f1e8', glasses: true });
const judge = monster({ name: 'Judge', skin: '#5fcf5a', shirt: '#2f7a3a', pants: '#244a2e', shoes: '#14301a', belly: '#9fe58a', horn: '#d9d9d9', glasses: true, fluff: '#3a8f46' });
judge.g.rotation.order = 'YXZ';
box(0.3, 0.14, 0.1, '#d62839', 0, 0.8, 0.2, judge.hips); box(0.12, 0.12, 0.1, '#d62839', 0, 0.8, 0.22, judge.hips);
const tess = makeChar({ name: 'Tess', shirt: '#ff9ecb', sleeve: '#ff9ecb', pants: '#b57edc', hair: '#6b3b1f', hairStyle: 'bun', skin: '#f1c27d', shoes: '#ffffff', expr: 'smile' });
const lily = makeChar({ name: 'Lily', shirt: '#ffd166', sleeve: '#ffd166', pants: '#06d6a0', hair: '#3a2a1a', hairStyle: 'bun', skin: '#f1c27d', shoes: '#ffffff', expr: 'happy' });
const mia = makeChar({ name: 'Mia', shirt: '#74c0fc', sleeve: '#74c0fc', pants: '#4d7ec2', hair: '#2a1a10', hairStyle: 'short', skin: '#e0ac69', shoes: '#ffffff', expr: 'happy' });
const TS = 0.8, LS = 0.62, MS = 0.78;
const specials = [blankS, clip, card, pencilJ, pencilB, broc, blankL, blankR, bundle, poster];

// ============ helpers ============
function frameReset(t) { HANDHELD = Math.min(1, t / 0.5, (END - t) / 0.5); if (HANDHELD < 0) HANDHELD = 0; DOF = 1; FLASH = 0;
  lampL.intensity = moonL.intensity = fillL.intensity = deskL.intensity = 0; medal.visible = false; winG.rotation.set(0, 0, 0); winG.position.set(0.9, 2.55, -4.9);
  doorPivot.rotation.y = doorAng(t); gus.hips.remove(medal); }
let FLASH = 0;
function postDraw(t) { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function afterShot() { /* nothing in the sky: interior only */ }
function holdP(c, obj, side, x, y, z, rx, ry, rz) { obj.visible = true; obj.position.set(x || 0, y || 0, z || 0); obj.rotation.set(rx || 0, ry || 0, rz || 0); c.hold(obj, side); return obj; }
function showMedal(on = true) { if (on) { medal.visible = true; gus.hips.add(medal); medal.position.set(0, 0.52, 0.32); medal.rotation.set(0, 0, 0); } }
/* Gus lying on his tummy under the bed, head peeking out of the front (face at world z = faceZ) */
function prone(c, x, faceZ, s = 0.95) { c.at(x + OFF, 0.02, faceZ - 1.29 * s, 0); c.g.scale.setScalar(s); c.hips.position.y = 0.36; c.hips.rotation.x = Math.PI / 2; c.headG.rotation.x = -Math.PI / 2; c.armL.rotation.x = Math.PI; c.armR.rotation.x = Math.PI; c.armL.rotation.z = 0.15; c.armR.rotation.z = -0.15; }
/* Gus sleeping on his side under the bed, head to the right, face toward the camera */
function sideSleep(c, x, z, s = 0.7) { c.at(x + OFF, 0.02 + 0.66 * s, z, 0); c.g.scale.setScalar(s); c.g.rotation.z = -Math.PI / 2; c.armL.rotation.set(-0.5, 0, -0.1); c.armR.rotation.set(-0.5, 0, 0.1); c.headG.rotation.z = 0.7; }
/* Tess sitting on the bed edge, legs swinging (never backwards into the bed frame) */
function bedSit(c, x, t, s = TS) { c.at(x + OFF, BED_TOP - 0.8 * s, -2.9, 0); c.g.scale.setScalar(s); c.legL.rotation.x = -(0.2 + 0.18 * Math.sin(t * 2.6)); c.legR.rotation.x = -(0.2 - 0.18 * Math.sin(t * 2.6)); c.armL.rotation.z = -0.15; c.armR.rotation.z = 0.15; c.headG.rotation.z = Math.sin(t * 1.7) * 0.04; }
function idle(c, t, a = 0.04) { c.headG.rotation.z = Math.sin(t * 2.1 + c.name.length) * a; c.armL.rotation.z = -0.12 + Math.sin(t * 1.7) * 0.04; c.armR.rotation.z = 0.12 - Math.sin(t * 1.9) * 0.04; }
function gusStand(x, z, ry, t, expr = 'nervous', s = GS) { place(gus, x, 0.02, z, ry, s); gus.setExpr(expr); idle(gus, t, 0.05); }
function tessStand(x, z, ry, t, expr = 'smile') { place(tess, x, 0.02, z, ry, TS); tess.setExpr(expr); idle(tess, t); }
function shake(c, t, a = 0.03) { c.g.position.x += Math.sin(t * 73) * a; c.g.position.z += Math.sin(t * 61 + 1) * a; c.headG.rotation.z += Math.sin(t * 47) * 0.06; }
function clipUp(j, ang = -1.5) { j.armL.rotation.x = ang; holdP(j, clip, 'L', 0, 0, 0, -Math.PI / 2 - ang, 0, 0); }
/* judge route: in through the door, then to his spot */
const JPATH = [[4.4, -6.4], [4.4, -4.7], [2.9, -1.4]], JSC = 1.45;
function judgeWalk(t) { const d = Math.max(0, (t - 28.45) * 3.0); const x = walkPath(judge, JPATH, d, 0.02); judge.g.scale.setScalar(JSC); judge.g.position.x += OFF; if (!x) judge.g.position.y += 0; judge.setExpr('deadpan'); }

// ================= the hook (also the loop tail): Gus peeking out from under the bed =================
function hookScene(hk) {
  setRoom('A', 1.2); const k = ease(tw(0, 1.2, hk));
  camW([-2.5, 0.75, 0.9], [-2.5, 0.75, 0.9], [-2.5, 0.42, -3.0], [-2.5, 0.42, -3.0], 0, 44);
  prone(gus, -2.5 + 0.05 * Math.sin(hk * 2), lerp(-3.1, -2.72, k)); gus.setExpr(hk > 0.9 ? 'shock' : 'nervous'); gus.headG.rotation.y = 0.3 * Math.sin(hk * 2.4); gus.headG.rotation.z = 0.04 * Math.sin(hk * 3);
}

// ================= SHOTS =================
const PUNCH = [13.2, 29.1, 42.6, 45.5];
const SHOTS = [
  // 1. HOOK: a huge purple monster peeking out from under the bed
  { s: 0, e: 1.5, f(lt, u, t) { hookScene(t); } },
  // 2. "...every kid has a monster under the bed": pull back, Tess swings her legs, Gus peeks beneath
  { s: 1.5, e: 2.91, f(lt, u, t) { setRoom('A'); camW([-2.5, 0.75, 0.9], [-1.8, 0.8, 3.0], [-2.5, 0.62, -3.0], [-2.4, 0.67, -3.3], u, 50);
    bedSit(tess, -1.6, t); tess.setExpr('smile'); prone(gus, -3.0, -2.72); gus.setExpr('nervous'); gus.headG.rotation.y = 0.3 * Math.sin(t * 2.4); } },
  // 3. "My best friend's monster eats her broccoli": Mia in bed, Pip munching a giant broccoli
  { s: 2.91, e: 5.2, f(lt, u, t) { setRoom('B'); camW([-1.0, 1.5, 3.2], [-1.2, 1.5, 3.0], [-2.8, 1.1, -3.3], [-2.9, 1.1, -3.3], u, 50);
    place(mia, -3.5, 0.87, -4.3, 0, MS); sit(mia); mia.hips.position.y = 0.2; mia.setExpr('happy'); mia.headG.rotation.z = Math.sin(t * 2) * 0.05; mia.armR.rotation.z = 0.15;
    place(pip, -2.2, 0.02, -2.4, 0.1, 0.95); pip.setExpr('eat'); pip.armR.rotation.x = -2.1 + Math.sin(t * 7) * 0.35; pip.armL.rotation.z = -0.15; holdP(pip, broc, 'R', 0, 0, 0, 0, 0, 0); pip.headG.rotation.z = Math.sin(t * 7) * 0.05; } },
  // 4. "My neighbor's monster does his homework": Bo at the desk with his pencil
  { s: 5.2, e: 7.26, f(lt, u, t) { setRoom('B'); camW([3.3, 1.4, 0.0], [3.3, 1.4, -0.3], [3.3, 1.0, -4.1], [3.3, 1.0, -4.1], u, 46);
    place(bo, 3.2, 0.55, -4.45, 0, 0.9); sit(bo); bo.hips.position.y = 0.2; bo.setExpr('deadpan'); bo.armR.rotation.x = -1.15 + Math.sin(t * 6) * 0.08; bo.armL.rotation.x = -1.1; bo.headG.rotation.x = 0.2; holdP(bo, pencilB, 'R', 0, 0, 0, -0.5, 0, 0); } },
  // 5. "I'm Tess, and my monster is named Gus.": Tess close-up, then down to Gus waving
  { s: 7.26, e: 9.05, f(lt, u, t) { setRoom('A'); camW([-0.6, 2.3, 1.4], [-1.0, 2.3, 1.0], [-1.7, 2.1, -2.9], [-1.7, 2.1, -2.9], u, 36);
    bedSit(tess, -1.6, t); tess.setExpr('happy'); tess.armR.rotation.z = lt > 0.5 && lt < 1.3 ? 2.4 + Math.sin(t * 11) * 0.3 : 0.15;
    prone(gus, -3.0, -2.72); gus.setExpr('nervous'); } },
  { s: 9.05, e: 9.77, f(lt, u, t) { setRoom('A'); camW([-2.4, 0.7, -0.3], [-2.5, 0.65, -0.5], [-2.5, 0.12, -3.0], [-2.5, 0.12, -3.0], u, 38);
    prone(gus, -2.5, -2.72); gus.setExpr('happy'); gus.armR.rotation.z = -0.6 + Math.sin(t * 9) * 0.25; gus.armR.rotation.x = 2.6; } },
  // 6. "He's purple, and huge": Gus stands tall next to tiny Tess (low angle)
  { s: 9.77, e: 11.35, f(lt, u, t) { setRoom('A'); camW([0.3, 0.7, 4.4], [0.4, 0.8, 4.0], [0.3, 1.5, -1.0], [0.3, 1.7, -1.0], u, 54);
    gusStand(0.9, -1.0, -0.15, t, 'smile', 1.12); tessStand(-0.7, -0.4, 0.5, t, 'happy'); } },
  // 7. "and he's scared of me": Gus trembling, close
  { s: 11.35, e: 12.49, f(lt, u, t) { setRoom('A'); camW([1.4, 2.0, 2.2], [1.2, 2.0, 1.8], [0.9, 1.7, -0.4], [0.9, 1.7, -0.4], u, 38);
    gusStand(0.9, -0.4, 0.0, t, 'nervous', GS); shake(gus, t, 0.012); tessStand(-0.9, 0.2, 0.9, t, 'smile'); tess.armR.rotation.z = 0.5; } },
  // 8. "When I sneeze, he hides": ACHOO, Gus jumps and curls up
  { s: 12.49, e: 14.18, f(lt, u, t) { setRoom('A'); camW([0.1, 1.7, 4.5], [0.3, 1.7, 4.2], [0.3, 1.3, -1.0], [0.3, 1.3, -1.0], u, 56);
    const sn = tw(SFX.achoo - 0.5, SFX.achoo, t), sp = tw(SFX.achoo, SFX.achoo + 0.25, t);
    tessStand(-0.4, -0.8, 0.6, t, t > SFX.achoo - 0.1 ? 'strain' : 'smile'); tess.headG.rotation.x = -0.45 * ease(sn) + 0.9 * easeOutBack(sp) - 0.9 * ease(tw(SFX.achoo + 0.3, SFX.achoo + 0.9, t)); tess.armR.rotation.x = -2.6 * ease(sn) * (1 - ease(sp)); tess.armR.rotation.z = 0.2;
    const hide = ease(tw(13.45, 13.9, t)), jump = Math.max(0, Math.sin(clamp((t - SFX.achoo) / 0.35) * Math.PI)) * 0.5;
    place(gus, 0.9, 0.02 + jump, -1.3, -0.2, GS); gus.setExpr(hide > 0.5 ? 'shock' : 'nervous'); gus.hips.position.y = lerp(0.8, 0.2, hide); gus.legL.rotation.x = gus.legR.rotation.x = lerp(0, -Math.PI / 2, hide); gus.armL.rotation.set(-2.3 * (0.4 + 0.6 * hide), 0, 0.5); gus.armR.rotation.set(-2.3 * (0.4 + 0.6 * hide), 0, -0.5); gus.headG.rotation.x = 0.4 * hide; shake(gus, t, 0.01 * hide);
    fx.sound(SFX.achoo, 'ACHOO!', tess, { size: 0.8 }); } },
  // 9. "When I laugh, he hides even more": Tess laughs, Gus covers his eyes under the bed
  { s: 14.18, e: 16.31, f(lt, u, t) { setRoom('A'); camW([-1.2, 1.0, 4.4], [-1.6, 0.9, 3.9], [-2.3, 0.35, -3.2], [-2.5, 0.3, -3.4], u, 46);
    bedSit(tess, -1.6, t); tess.setExpr('happy'); tess.headG.rotation.x = -0.25 + Math.sin(t * 17) * 0.1; tess.g.position.y += Math.abs(Math.sin(t * 9)) * 0.04;
    prone(gus, -2.9, lerp(-2.75, -3.45, ease(tw(15.0, 15.6, t)))); gus.setExpr('nervous'); gus.armL.rotation.set(2.6, 0, 0.5); gus.armR.rotation.set(2.6, 0, -0.5);
    fx.sound(SFX.laugh, 'HA HA!', tess, { size: 0.8 }); } },
  // 10. "Tomorrow is Gus's scare exam": the poster on the wall, Gus gulps
  { s: 16.31, e: 18.17, f(lt, u, t) { setRoom('A'); ppos(poster, -2.0, 3.0, -4.93, 0); camW([-0.4, 2.0, 4.5], [-0.6, 2.0, 4.2], [-1.3, 2.0, -2.4], [-1.4, 2.05, -2.4], u, 54);
    bedSit(tess, -2.9, t); tess.setExpr('smile'); tess.armR.rotation.set(-0.6, 0, 2.4);
    gusStand(-0.4, -1.2, -0.1, t, 'nervous', GS); shake(gus, t, 0.008); } },
  // 11. "If he fails, he has to leave my room forever": sad Tess, then Gus trudges to the door with a bundle
  { s: 18.17, e: 19.5, f(lt, u, t) { setRoom('A'); camW([-1.1, 2.4, 0.9], [-1.4, 2.3, 0.6], [-2.4, 2.1, -2.8], [-2.4, 2.1, -2.8], u, 34);
    bedSit(tess, -2.4, t); tess.setExpr('nervous'); tess.headG.rotation.x = 0.25; } },
  { s: 19.5, e: 20.78, f(lt, u, t) { setRoom('A'); camW([0.5, 1.6, 2.6], [1.6, 1.6, 2.4], [3.4, 1.7, -3.2], [4.2, 1.7, -3.9], u, 48);
    const d = (t - 19.5) * 1.5; walkPath(gus, [[1.5, -0.6], [3.2, -2.4], [4.4, -4.4]], d, 0.02); gus.g.position.x += OFF; gus.g.scale.setScalar(GS); gus.setExpr('nervous'); gus.headG.rotation.x = 0.3; gus.armR.rotation.x = -0.9; holdP(gus, bundle, 'R', 0, 0, 0, 0.6, 0, 0);
    tessStand(-1.4, 0.0, 1.2, t, 'nervous'); } },
  // 12. "That night, we practiced.": Tess coaches, Gus strikes a pose
  { s: 20.78, e: 22.42, f(lt, u, t) { setRoom('A'); camW([-0.2, 1.7, 4.6], [0.0, 1.7, 4.3], [0.0, 1.3, -1.0], [0.0, 1.3, -1.0], u, 50);
    tessStand(-0.9, -0.7, 0.7, t, 'happy'); tess.armR.rotation.set(-1.0, 0, 0.3);
    gusStand(0.9, -1.0, -0.3, t, 'strain', GS); gus.armL.rotation.z = -2.0 + Math.sin(t * 6) * 0.1; gus.armR.rotation.z = 2.0 - Math.sin(t * 6) * 0.1; } },
  // 13. "His roar sounded like a kitten. [Mew.]": wind-up, big roar face, tiny MEW
  { s: 22.42, e: 24.1, f(lt, u, t) { setRoom('A'); camW([1.7, 2.1, 2.8], [1.4, 2.1, 2.5], [0.9, 1.75, -0.5], [0.9, 1.75, -0.5], u, 38);
    const w = ease(tw(22.5, 23.2, t)); gusStand(0.9, -0.5, 0.0, t, t > 23.2 && t < 23.9 ? 'yell' : 'strain', GS); gus.headG.rotation.x = -0.35 * w; gus.armL.rotation.z = -2.2 * w; gus.armR.rotation.z = 2.2 * w;
    fx.sound(SFX.mew, 'MEW!', gus, { size: 0.6 }); } },
  // 14. "His claws got stuck in my blanket": blanket caught on both claws
  { s: 24.1, e: 26.09, f(lt, u, t) { setRoom('A'); camW([0.6, 1.8, 3.4], [0.6, 1.8, 3.4], [0.6, 1.5, -0.9], [0.6, 1.5, -0.9], u, 44);
    gusStand(0.6, -0.9, 0.0, t, 'nervous', GS); const tug = Math.sin(t * 8) * 0.1 * tw(24.9, 25.4, t); gus.armL.rotation.set(-1.3 + tug, 0, 0.5); gus.armR.rotation.set(-1.3 - tug, 0, -0.5);
    holdP(gus, blankS, 'L', 0, 0, 0, 0, 0, 0); gus.headG.rotation.z = tug * 0.8; } },
  // 15. "His scary face made my little sister giggle": Gus's scary face, then Lily giggling in the doorway
  { s: 26.09, e: 27.3, f(lt, u, t) { setRoom('A'); camW([1.1, 2.1, 2.6], [0.9, 2.1, 2.3], [0.6, 1.75, -0.6], [0.6, 1.75, -0.6], u, 36);
    gusStand(0.6, -0.6, 0.0, t, 'yell', GS); gus.armL.rotation.z = -2.2; gus.armR.rotation.z = 2.2; gus.headG.rotation.x = -0.15; shake(gus, t, 0.006); } },
  { s: 27.3, e: 28.45, f(lt, u, t) { setRoom('A'); camW([2.2, 1.2, 0.2], [2.6, 1.2, 0.0], [4.3, 1.1, -4.6], [4.3, 1.1, -4.6], u, 42);
    place(lily, 4.3, 0.02 + Math.abs(Math.sin(t * 12)) * 0.05, -4.3, 0.15, LS); lily.setExpr('happy'); lily.armL.rotation.set(-2.2, 0, -0.3); lily.armR.rotation.set(-2.2, 0, 0.3); lily.headG.rotation.z = Math.sin(t * 10) * 0.08;
    fx.sound(SFX.giggle, 'GIGGLE!', lily, { size: 0.6 }); } },
  // 16. "Then the judge showed up": the giant green judge stomps through the door
  { s: 28.45, e: 29.15, f(lt, u, t) { setRoom('A'); camW([0.2, 1.8, 3.4], [0.2, 1.8, 3.4], [3.8, 1.8, -4.4], [3.6, 1.9, -3.4], u, 54);
    judgeWalk(t); clipUp(judge, -0.5);
    fx.impact(SFX.thud, [AX + 4.4, 0.03, -4.7], { kind: 'land', size: 1.6, shake: 0.35 }); } },
  { s: 29.15, e: 29.58, f(lt, u, t) { setRoom('A'); camW([-0.2, 1.7, 4.6], [0.0, 1.7, 4.3], [0.0, 1.3, -1.0], [0.0, 1.3, -1.0], u, 50);
    gusStand(0.9, -1.0, -0.2, t, 'shock', GS); shake(gus, t, 0.012); tessStand(-0.9, -0.6, 0.4, t, 'shock'); } },
  // 17. "a giant green monster, with a clipboard": low angle on the judge walking in, clipboard raised on the last word
  { s: 29.58, e: 32.24, f(lt, u, t) { setRoom('A'); camW([0.2, 0.9, 4.0], [1.2, 1.1, 3.8], [2.6, 2.0, -1.4], [2.6, 2.2, -1.4], u, 54);
    judgeWalk(t); idle(judge, t, 0.03); if (t > 30.3) { judge.headG.rotation.z = 0.04; } clipUp(judge, lerp(-0.5, -1.7, ease(tw(30.8, 31.3, t)))); judge.armR.rotation.z = 0.15; } },
  // 18. "Gus was shaking.": Gus quivering, close
  { s: 32.24, e: 33.5, f(lt, u, t) { setRoom('A'); camW([1.0, 2.1, 2.6], [0.8, 2.1, 2.4], [0.5, 1.75, -0.6], [0.5, 1.75, -0.6], u, 36);
    gusStand(0.5, -0.6, 0.1, t, 'nervous', GS); shake(gus, t, 0.03); gus.armL.rotation.z = -0.3 + Math.sin(t * 40) * 0.1; gus.armR.rotation.z = 0.3 - Math.sin(t * 40) * 0.1; } },
  // 19. "His first try made the judge yawn."
  { s: 33.5, e: 34.4, f(lt, u, t) { setRoom('A'); camW([-0.2, 1.9, 4.4], [0.2, 1.9, 4.0], [0.3, 1.8, -0.9], [0.3, 1.8, -0.9], u, 54);
    gusStand(0.3, -0.9, 0.0, t, t > 33.7 ? 'yell' : 'nervous', GS); gus.headG.rotation.x = -0.1; gus.armL.rotation.z = -1.0; gus.armR.rotation.z = 1.0; shake(gus, t, 0.008);
    fx.sound(SFX.rawr, 'RAWR!', gus, { size: 0.5 }); } },
  { s: 34.4, e: 35.34, f(lt, u, t) { setRoom('A'); camW([1.6, 1.4, 4.6], [1.8, 1.5, 4.4], [2.4, 2.1, -1.3], [2.4, 2.2, -1.3], u, 56);
    place(judge, 2.9, 0.02, -1.3, -0.4, JSC); const y = ease(tw(34.45, 34.8, t)); judge.setExpr(y > 0.5 ? 'yell' : 'deadpan'); clipUp(judge, -1.7); judge.headG.rotation.x = -0.4 * y; judge.armR.rotation.set(-2.2 * y, 0, 0.3 * y);
    fx.sound(SFX.yawn, 'YAWN', judge, { size: 0.9, source: 'mouth' }); } },
  // 20. "The judge picked up his pencil.": clipboard + pencil close
  { s: 35.34, e: 37.02, f(lt, u, t) { setRoom('A'); camW([1.8, 2.5, 5.0], [2.0, 2.5, 4.8], [2.8, 2.6, -1.3], [2.9, 2.6, -1.3], u, 56);
    place(judge, 2.9, 0.02, -1.3, -0.5, JSC); judge.setExpr('smug'); clipUp(judge, -1.7); const p = ease(tw(35.7, 36.1, t)); judge.armR.rotation.set(-1.5 * p, 0, 0.4 * (1 - p) + 0.25); if (p > 0.02) holdP(judge, pencilJ, 'R', 0, 0, 0, -0.5, 0, 0); judge.headG.rotation.x = 0.1; } },
  // 21. "I whispered, 'Gus, pretend I'm the scary one.'"
  { s: 37.02, e: 39.69, f(lt, u, t) { setRoom('A'); camW([-0.6, 1.9, 4.0], [-0.6, 1.9, 3.8], [-1.2, 1.55, -2.5], [-1.2, 1.55, -2.5], u, 50);
    bedSit(tess, -1.6, t); tess.setExpr('smile'); tess.armR.rotation.set(-2.5, 0, -0.6); tess.headG.rotation.y = -0.3;
    place(gus, -0.3, 0.02, -2.0, 0.9, GS); gus.setExpr(t > 38.75 ? 'shock' : 'nervous'); sit(gus); gus.hips.position.y = 0.2; gus.headG.rotation.z = Math.sin(t * 2) * 0.05; shake(gus, t, 0.006); } },
  // 22. "I jumped out of bed, with my scariest face": Tess leaps off the bed, lands, scary face
  { s: 39.69, e: 41.1, f(lt, u, t) { setRoom('A'); camW([-0.6, 1.3, 3.2], [-0.4, 1.3, 2.8], [-1.3, 1.3, -1.6], [-1.1, 1.2, -1.5], u, 50);
    const j = tw(SFX.jump, SFX.land, t); const arc = Math.sin(j * Math.PI);
    if (t < SFX.jump) bedSit(tess, -1.6, t); else if (t < SFX.land) { place(tess, -1.6 + 0.3 * j, lerp(BED_TOP - 0.8 * TS, 0.02, ease(j)) + arc * 0.6, lerp(-2.9, -1.7, j), 0, TS); tess.legL.rotation.x = -0.5; tess.legR.rotation.x = 0.3; tess.armL.rotation.z = -2.4; tess.armR.rotation.z = 2.4; }
    else { place(tess, -1.3, 0.02, -1.7, 0, TS); squash(tess, t - SFX.land, 0.14); const k = ease(tw(41.0, 41.3, t)); tess.armL.rotation.z = -2.2 * k; tess.armR.rotation.z = 2.2 * k; tess.armL.rotation.x = -0.5 * k; tess.armR.rotation.x = -0.5 * k; }
    tess.setExpr(t > 41.1 ? 'yell' : (t > SFX.jump ? 'happy' : 'smug'));
    gusStand(1.6, -0.4, -0.5, t, 'nervous', GS); if (t > 41.4) gus.setExpr('shock'); gus.armL.rotation.z = -0.4; gus.armR.rotation.z = 0.4;
    fx.impact(SFX.land, [AX - 1.3, 0.03, -1.7], { kind: 'land', size: 0.9 }); } },
  { s: 41.1, e: 42.33, f(lt, u, t) { setRoom('A'); camW([-1.3, 1.0, 0.8], [-1.3, 1.0, 0.8], [-1.3, 1.25, -1.7], [-1.3, 1.25, -1.7], u, 40);
    place(tess, -1.3, 0.02, -1.7, 0, TS); squash(tess, t - SFX.land, 0.14); const k = ease(tw(41.0, 41.3, t)); tess.armL.rotation.set(-0.5 * k, 0, -2.2 * k); tess.armR.rotation.set(-0.5 * k, 0, 2.2 * k); tess.setExpr('yell'); tess.headG.rotation.z = Math.sin(t * 9) * 0.05; } },
  // 23. "[Roar.] Gus screamed so loud": Tess roars, Gus lets out a huge roar
  { s: 42.33, e: 43.55, f(lt, u, t) { setRoom('A'); camW([0.3, 1.9, 4.6], [0.3, 1.9, 4.3], [0.3, 1.7, -1.0], [0.3, 1.7, -1.0], u, 52);
    place(tess, -0.1, 0.02, -0.6, 0.7, TS); tess.setExpr('yell'); tess.armL.rotation.set(-0.5, 0, -2.2); tess.armR.rotation.set(-0.5, 0, 2.2);
    const r = ease(tw(SFX.groar - 0.1, SFX.groar + 0.2, t)); place(gus, 1.1, 0.02, -1.3, -0.3, GS); gus.setExpr('shock'); gus.headG.rotation.x = -0.4 * r; gus.armL.rotation.z = -2.5 * r; gus.armR.rotation.z = 2.5 * r; gus.hips.rotation.x = -0.18 * r; shake(gus, t, 0.012 * r);
    fx.sound(SFX.troar, 'ROAR!', tess, { size: 0.55 }); fx.sound(SFX.groar, 'ROAR!', gus, { size: 0.9, source: 'mouth' }); fx.shake(SFX.groar, 0.3, 1.0); } },
  // 24. "the windows rattled"
  { s: 43.55, e: 44.88, f(lt, u, t) { setRoom('A'); camW([1.2, 2.5, 2.2], [0.9, 2.5, 1.8], [0.9, 2.55, -4.8], [0.9, 2.55, -4.8], u, 34);
    const r = Math.exp(-Math.max(0, t - SFX.rattle) * 1.2); winG.rotation.z = Math.sin(t * 55) * 0.03 * r; winG.position.x += Math.sin(t * 47) * 0.02 * r; winG.position.y += Math.sin(t * 61) * 0.015 * r;
    fx.pop(SFX.rattle, 'RATTLE!', V([AX + 0.9, 2.55, -4.9]), { size: 0.8 }); fx.shake(SFX.rattle, 0.2, 1.0); } },
  // 25. "The judge fell right over.": faces us, topples backward
  { s: 44.88, e: 46.4, f(lt, u, t) { setRoom('A'); camW([4.4, 3.8, 4.7], [4.4, 3.8, 4.7], [4.4, 0.9, -1.4], [4.4, 0.9, -1.4], u, 62);
    const k = ease(tw(SFX.fall, SFX.floor, t)); place(judge, 4.4, 0.02 + 0.3 * JSC * k * k, -1.0, 0, JSC); judge.g.rotation.x = -(Math.PI / 2) * k * k; judge.setExpr(k > 0.05 ? 'shock' : 'deadpan'); clipUp(judge, -0.5 + 0.5 * k); judge.armR.rotation.z = 0.3 + 1.5 * k;
    fx.impact(SFX.floor, [AX + 4.4, 0.03, -3.7], { kind: 'land', size: 1.8, shake: 0.4 }); fx.pop(SFX.floor + 0.05, 'THUD!', V([AX + 5.5, 0.25, -2.6]), { size: 0.9 }); } },
  // 26. "He'd never heard a roar like that.": dazed on the floor, stars, then he gets up
  { s: 46.4, e: 48.12, f(lt, u, t) { setRoom('A'); camW([4.4, 3.8, 4.7], [4.4, 3.8, 4.7], [4.4, 0.9, -1.4], [4.4, 0.9, -1.4], u, 62);
    const up = ease(tw(47.3, 48.0, t)); place(judge, 4.4, 0.02 + 0.3 * JSC * (1 - up) * (1 - up), -1.0, 0, JSC); judge.g.rotation.x = -(Math.PI / 2) * (1 - up) * (1 - up); judge.setExpr('shock'); clipUp(judge, -0.5 + 0.5 * (1 - up)); judge.armR.rotation.z = 0.3 + 1.5 * (1 - up); judge.headG.rotation.z = Math.sin(t * 5) * 0.1;
    fx.stars(46.5, V([AX + 4.4, 0.9, -3.7]), { size: 0.7, color: '#ffe066', n: 6 }); fx.stars(47.0, V([AX + 4.4, 0.9, -3.7]), { size: 0.7, color: '#ffe066', n: 6 }); } },
  // 27. "Gus passed, with the top score in town": PASS card, confetti, Gus cheering
  { s: 48.12, e: 50.51, f(lt, u, t) { setRoom('A'); camW([0.8, 1.9, 4.7], [0.8, 1.9, 4.5], [0.8, 1.9, -1.8], [0.8, 1.9, -1.8], u, 62);
    place(judge, 1.1, 0.02, -2.2, -0.2, JSC); judge.setExpr('happy'); holdP(judge, clip, 'L', 0, 0, 0, 0.2, 0, 0); judge.armL.rotation.set(-0.4, 0, -0.4); judge.armR.rotation.x = -1.3; holdP(judge, card, 'R', 0, 0, 0, -Math.PI / 2 + 1.3, 0, 0); card.scale.setScalar(0.8);
    const hop = Math.abs(Math.sin(t * 8)) * 0.18; place(gus, -0.4, 0.02 + hop, -1.6, 0.3, GS); gus.setExpr('happy'); armsUp(gus, t, 0.6);
    fx.weather('confetti', { density: 0.9 }); fx.sparkles(SFX.pass, V([AX + 2.4, 2.7, -1.2]), { size: 0.9, color: '#ffe066', n: 14 }); } },
  // 28. "Now he sleeps under my bed, with a gold medal": Gus asleep on his side, medal on his chest
  { s: 50.51, e: 53.14, f(lt, u, t) { setRoom('A', 1.1); camW([-3.0, 0.75, 1.8], [-3.0, 0.8, 1.5], [-3.0, 0.45, -3.1], [-3.0, 0.45, -3.1], u, 44);
    sideSleep(gus, -4.1, -3.95); gus.setExpr('sleep'); gus.headG.rotation.z += Math.sin(t * 1.5) * 0.04; showMedal(); bedSit(tess, -1.0, t); tess.setExpr('sleep');
    fx.sparkles(SFX.medal, V([AX - 2.55, 0.62, -3.5]), { size: 0.6, color: '#ffe066', n: 10 }); fx.pop(51.2, 'ZZZ', gus, { size: 0.6 }); } },
  // 29. "He's still scared of me.": Tess peeks over the edge, Gus squeaks
  { s: 53.14, e: 54.51, f(lt, u, t) { setRoom('A', 1.1); camW([-2.0, 1.1, 2.4], [-2.0, 1.1, 2.4], [-2.6, 0.4, -3.1], [-2.6, 0.4, -3.1], u, 50);
    prone(gus, -2.6, -2.75); gus.setExpr('shock'); gus.armL.rotation.set(2.6, 0, 0.5); gus.armR.rotation.set(2.6, 0, -0.5); showMedal(); shake(gus, t, 0.006);
    bedSit(tess, -2.9, t); tess.hips.rotation.x = 0.7 * ease(tw(53.2, 53.7, t)); tess.headG.rotation.x = -0.4 * ease(tw(53.2, 53.7, t)); tess.setExpr('grin');
    fx.sound(SFX.eek, 'EEK!', gus, { size: 0.6, source: 'head' }); } },
  // 30. "Every kid has a monster...": back to Mia and Pip
  { s: 54.51, e: 55.9, f(lt, u, t) { setRoom('B'); camW([-1.0, 1.5, 3.2], [-1.2, 1.5, 3.0], [-2.8, 1.1, -3.3], [-2.9, 1.1, -3.3], u, 50);
    place(mia, -3.5, 0.87, -4.3, 0, MS); sit(mia); mia.hips.position.y = 0.2; mia.setExpr('happy'); mia.armR.rotation.z = 0.15;
    place(pip, -2.2, 0.02, -2.4, 0.1, 0.95); pip.setExpr('happy'); pip.armR.rotation.x = -2.2; pip.armL.rotation.z = -0.15; holdP(pip, broc, 'R', 0, 0, 0, 0, 0, 0); } },
  // 31. "...but Gus has the scariest kid in town.": Tess's hero pose, Gus behind her
  { s: 55.9, e: 57.78, f(lt, u, t) { finalPose(t, lt); camW([0.0, 0.75, 4.6], [0.0, 0.85, 4.3], [0.0, 1.6, -1.0], [0.0, 1.7, -1.0], u, 56); } },
  // 32. loop tail: flash up, then land on the hook
  { s: 57.78, e: END, f(lt, u, t) { const hk = t - END;
    if (lt < 0.3) { finalPose(t, 99); camW([0.0, 0.85, 4.3], [0.0, 0.85, 4.3], [0.0, 1.7, -1.0], [0.0, 1.7, -1.0], 0, 56); FLASH = ease(lt / 0.3); }
    else { hookScene(hk); FLASH = 1 - ease(tw(0.3, 0.6, lt)); } } },
];
function finalPose(t, lt) { setRoom('A', 1.1);
  place(tess, -0.6, 0.02 + Math.abs(Math.sin(t * 6)) * 0.03, -0.4, 0.1, TS); tess.setExpr('yell'); tess.armL.rotation.set(-0.5, 0, -2.2); tess.armR.rotation.set(-0.5, 0, 2.2); tess.headG.rotation.z = Math.sin(t * 3) * 0.05;
  place(gus, 0.6, 0.02, -1.6, -0.2, GS); gus.setExpr('happy'); gus.armR.rotation.set(0, 0, 0.6); gus.armL.rotation.z = -0.2; showMedal(); idle(gus, t, 0.05); }
