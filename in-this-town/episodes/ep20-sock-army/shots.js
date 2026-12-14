// ---------- Ep 20: Sock Army (every shot is a pure function of t; effects from engine/fx.js) ----------
KEY = new Set(['SOCKS', 'LEGS', 'LAUNDRY', 'WEEK', 'HOUR', 'CANE', 'SAM', 'JAKE', 'NEVER', 'FORTY', 'HALLWAY', 'ARMY', 'STAIRS', 'ROWS', 'LAMP', 'TREATS', 'FRIDGE', 'PARADE', 'TINY', 'DOOR', 'RUMBLED', 'BUBBLES', 'FOAM', 'KITCHEN', 'MOM', 'FROZE', 'LAST', 'ONE', 'SATURDAY', 'ME?', 'MINE', 'WIGGLE', 'LID']);
const END = 58.26;
HANDHELD = 1;
const KX = 400, BX = 460, CEIL = 5.2, BCEIL = 3.4;
let OFF = KX;                                   /* x offset of the room a shot is in (house or bedroom) */
const W3 = a => [a[0] + OFF, a[1], a[2]];
function camW(p0, p1, l0, l1, u, fov = 50, shake = 0, t = 0) { cam(W3(p0), W3(p1), W3(l0), W3(l1), u, fov, shake, t); }
function place(c, x, y, z, ry, s = 1) { c.at(x + OFF, y, z, ry); c.g.scale.setScalar(s); return c; }
function ppos(o, x, y, z, ry, s) { o.visible = true; o.position.set(x + OFF, y, z); o.rotation.set(0, ry || 0, 0); o.scale.setScalar(s == null ? 1 : s); return o; }
const house = new THREE.Group(); house.position.set(KX, 0, 0); scene.add(house); makeInterior(KX, 0, 22, 18);
const bedroom = new THREE.Group(); bedroom.position.set(BX, 0, 0); scene.add(bedroom); makeInterior(BX, 0, 16, 12);
/* smells are drawn per metre of screen, so keep them small next to a sock */
function smell(t0, a, o = {}) { fx.smell(t0, a, { ...o, size: (o.size || 1) * 0.38 }); }
const sm01 = (a, b, x) => ease((x - a) / (b - a));
function warmLight(x, y, z, i = 18, d = 22) { const l = new THREE.PointLight(0xffe2b0, 0, d, 1.2); l.position.set(x, y, z); scene.add(l); return l; }
const houseLight = warmLight(KX, 3.6, 0), bedLight = warmLight(BX, 2.6, 0);

// ============ the house: stairs (left), landing + Jake's door (back left), kitchen (back right), front door ============
const SX = -8.7;                                  /* stairs centre x */
function stairY(z) { if (z <= -5.5) return 2.4; const q = (z + 5.5) / 0.45, k = Math.min(10, Math.floor(q)), fr = q - k, top = Math.max(0.02, 2.4 - 0.24 * (k + 1)), prev = k === 0 ? 2.4 : 2.4 - 0.24 * k; return lerp(prev, top, ease(fr / 0.2)); }
{ const H = house, sh = { sharp: true };
  box(22, 0.2, 18, '#c9a37a', 0, -0.08, 0, H, sh);                                                 /* floor, top at 0.02 */
  for (let x = -9.5; x < 10; x += 1.0) box(0.04, 0.02, 16, '#b08a62', x, 0.025, 0, H, sh);
  box(22, 0.2, 18, '#fbf4e8', 0, CEIL + 0.1, 0, H, { sharp: true, emissive: '#8a7a66', emissiveIntensity: 0.5 });
  box(20.6, CEIL, 0.3, '#f6e3c0', 0, CEIL / 2, -8.15, H, sh);
  box(0.3, CEIL, 16.6, '#f3d9b0', -10.15, CEIL / 2, 0, H, sh); box(0.3, CEIL, 16.6, '#d8ead8', 10.15, CEIL / 2, 0, H, sh);
  box(13.3, CEIL, 0.3, '#f6e3c0', -3.65, CEIL / 2, 8.15, H, sh); box(5.3, CEIL, 0.3, '#f6e3c0', 7.65, CEIL / 2, 8.15, H, sh); box(2.0, CEIL - 2.7, 0.3, '#f6e3c0', 4, 2.7 + (CEIL - 2.7) / 2, 8.15, H, sh);
  box(1.9, 2.6, 0.12, '#8a5a34', 4, 1.3, 8.05, H); box(0.12, 0.12, 0.12, '#ffd23f', 4.7, 1.2, 7.95, H);        /* front door (closed) */
  box(0.12, 2.7, 0.18, '#ffffff', 2.95, 1.35, 8.05, H, sh); box(0.12, 2.7, 0.18, '#ffffff', 5.05, 1.35, 8.05, H, sh); box(2.2, 0.12, 0.18, '#ffffff', 4, 2.72, 8.05, H, sh);
  box(0.06, 1.4, 2.2, '#bfe6ff', 9.98, 2.3, 2.5, H, { emissive: '#bfe6ff', emissiveIntensity: 0.6, sharp: true });      /* window */
  /* landing block (floor to 2.4), Jake's doorway in the back wall, steps, banister */
  box(4.0, 2.4, 2.5, '#b5855a', -8.0, 1.2, -6.75, H, sh); box(1.7, 2.3, 0.05, '#14141e', SX, 2.4 + 1.15, -7.97, H, sh); box(0.12, 2.4, 0.16, '#ffffff', SX - 0.9, 3.6, -7.95, H, sh); box(0.12, 2.4, 0.16, '#ffffff', SX + 0.9, 3.6, -7.95, H, sh); box(1.9, 0.12, 0.16, '#ffffff', SX, 4.82, -7.95, H, sh);
  for (let k = 0; k < 10; k++) { const top = 2.4 - 0.24 * (k + 1); box(2.6, top, 0.45, k % 2 ? '#a87a52' : '#b5855a', SX, top / 2, -5.5 + 0.45 * k + 0.225, H, sh); }
  for (let k = 0; k <= 10; k += 2) { const z = -5.5 + 0.45 * k, y = Math.max(0.02, 2.4 - 0.24 * k); box(0.07, 0.95, 0.07, '#5b3a1e', -7.4, y + 0.47, z, H); }
  { const r = box(0.08, 0.07, 5.1, '#5b3a1e', -7.4, 1.65, -3.25, H); r.rotation.x = Math.atan2(-2.38, 4.5); r.position.y = 1.2 + 0.95; }
  box(0.07, 0.95, 0.07, '#5b3a1e', -6.0, 2.88, -7.9, H); box(0.07, 0.95, 0.07, '#5b3a1e', -6.0, 2.88, -5.6, H); box(0.08, 0.07, 2.4, '#5b3a1e', -6.0, 3.35, -6.75, H);
  /* kitchen: counter, cabinets, fridge, little table */
  box(3.0, 0.9, 0.7, '#5fa8d3', 6.9, 0.45, -7.5, H); box(3.1, 0.08, 0.8, '#eeeeee', 6.9, 0.94, -7.5, H); box(3.0, 0.8, 0.45, '#5fa8d3', 6.9, 2.6, -7.75, H);
  box(1.1, 2.3, 0.85, '#f2f2f2', 9.0, 1.15, -7.5, H, { roughness: 0.3 }); box(0.05, 0.5, 0.05, '#999', 8.55, 1.5, -7.05, H);
  box(1.8, 0.08, 1.2, '#e76f51', 1.8, 0.85, -2.4, H); for (const [x, z] of [[1.0, -2.9], [2.6, -2.9], [1.0, -1.9], [2.6, -1.9]]) box(0.08, 0.83, 0.08, '#8a5a34', x, 0.42, z, H);
  for (const [x, z] of [[0.5, -2.4], [3.1, -2.4]]) { box(0.5, 0.06, 0.5, '#8a5a34', x, 0.5, z, H); box(0.06, 0.5, 0.06, '#8a5a34', x, 0.25, z, H); box(0.5, 0.5, 0.06, '#8a5a34', x + (x < 1 ? -0.22 : 0.22), 0.8, z, H); }
  /* living corner: sofa, rug, plant */
  box(2.6, 0.5, 0.9, '#6a4c93', 8.4, 0.3, 4.8, H).rotation.y = Math.PI / 2; box(0.25, 0.8, 2.6, '#6a4c93', 9.2, 0.7, 4.8, H);
  { const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.02, 28), mat('#8e5a5a')); rug.position.set(1.0, 0.03, 3.4); H.add(rug); const r2 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.025, 28), mat('#b9a77a')); r2.position.set(1.0, 0.035, 3.4); H.add(r2); }
}
/* the lamp that gets knocked over (pivot at its base) */
const lamp = new THREE.Group(); scene.add(lamp);
{ const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 18), mat('#5b3a1e')); base.position.y = 0; lamp.add(base); box(0.06, 1.7, 0.06, '#5b3a1e', 0, 0.85, 0, lamp);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, 0.5, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd98a, emissiveIntensity: 0.9, side: THREE.DoubleSide })); sh.position.y = 1.75; lamp.add(sh); }
/* washing machine (top loader, hinged lid) */
const washer = new THREE.Group(); washer.position.set(KX + 4, 0, -7.3); scene.add(washer);
const wLid = new THREE.Group(); wLid.position.set(0, 0.86, -0.2); washer.add(wLid);
{ box(0.95, 0.86, 0.8, '#e8eef4', 0, 0.43, 0, washer, { roughness: 0.35 }); box(0.95, 0.22, 0.14, '#7aa7d9', 0, 0.97, -0.33, washer); box(0.7, 0.03, 0.5, '#0f2230', 0, 0.865, 0.08, washer, { sharp: true });
  box(0.84, 0.06, 0.6, '#c9d6e6', 0, 0.03, 0.31, wLid, { roughness: 0.3 });
  for (const x of [-0.3, 0, 0.3]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), mat('#ffffff')); k.rotation.x = Math.PI / 2; k.position.set(x, 0.97, -0.25); washer.add(k); } }
const WLID_PT = [KX + 4, 0.9, -7.3 + 0.08];     /* the opening, world */
/* foam (grows from the washer to fill the kitchen) */
const foam = new THREE.Group(); scene.add(foam); const FOAM = [];
{ const r = rng(20); const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, emissive: 0x9fc8e8, emissiveIntensity: 0.18 }); const g = new THREE.SphereGeometry(1, 14, 10);
  for (let i = 0; i < 110; i++) { const x = lerp(-2.6, 9.6, r()), z = lerp(-7.6, 5.0, r()), rr = 0.45 + r() * 0.55; const m = new THREE.Mesh(g, fm); m.castShadow = false; foam.add(m); FOAM.push({ m, x, z, r: rr, d: Math.hypot(x - 4, z + 7) }); } }
function foamK(k) { /* k 0..1: foam spreads out from the washer */
  foam.visible = k > 0; for (const f of FOAM) { const kk = clamp((k * 1.5 - f.d / 14) / 0.5); const s = f.r * kk * (1 + 0.1 * Math.sin(f.x * 3 + f.z)); f.m.visible = kk > 0; f.m.scale.set(s, s * 0.8, s); f.m.position.set(KX + f.x, s * 0.55, f.z); } }
foam.visible = false;
/* clean clothesline of drying socks (end of the story) */
const line = new THREE.Group(); scene.add(line); line.visible = false;
/* cat treats bowl */
const bowl = new THREE.Group(); scene.add(bowl);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.16, 16), mat('#d62839')); b.position.y = 0.08; bowl.add(b); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 6, 18), mat('#ffffff')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.16; bowl.add(rim); }
const treats = []; for (let i = 0; i < 9; i++) { const t = box(0.14, 0.05, 0.07, ['#ff9f43', '#e8c07a', '#ff7a93'][i % 3], Math.cos(i * 2.2) * 0.14 * (0.4 + (i % 3) * 0.3), 0.18 + (i > 5 ? 0.04 : 0), Math.sin(i * 2.2) * 0.14 * (0.4 + (i % 3) * 0.3), bowl); t.rotation.y = i; treats.push(t); }
/* gym bag, dumbbell, wall clock (no numbers), hamper */
const gymBag = new THREE.Group(); scene.add(gymBag);
{ box(0.9, 0.5, 0.45, '#2a6f97', 0, 0.25, 0, gymBag); box(0.92, 0.1, 0.47, '#1b4965', 0, 0.5, 0, gymBag); box(0.5, 0.05, 0.05, '#e0e0e0', 0, 0.62, 0, gymBag); box(0.06, 0.1, 0.06, '#e0e0e0', -0.25, 0.57, 0, gymBag); box(0.06, 0.1, 0.06, '#e0e0e0', 0.25, 0.57, 0, gymBag); }
const dumbbell = new THREE.Group(); scene.add(dumbbell);
{ box(0.55, 0.05, 0.05, '#cfcfcf', 0, 0.09, 0, dumbbell); box(0.13, 0.17, 0.17, '#333', -0.3, 0.09, 0, dumbbell); box(0.13, 0.17, 0.17, '#333', 0.3, 0.09, 0, dumbbell); }
const clock = new THREE.Group(); scene.add(clock); const clkH = new THREE.Group(), clkM = new THREE.Group();
{ const f = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 28), mat('#ffffff')); f.rotation.x = Math.PI / 2; clock.add(f); const rm = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 28), mat('#d62839')); clock.add(rm);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(0.04, i % 3 ? 0.06 : 0.1, 0.02, '#222', Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.04, clock).rotation.z = -a; }
  box(0.12, 2.05, 0.1, '#5b3a1e', 0, -1.05, -0.08, clock); box(0.6, 0.06, 0.6, '#5b3a1e', 0, -2.08, -0.08, clock); clock.add(clkH); clock.add(clkM); box(0.035, 0.26, 0.02, '#222', 0, 0.13, 0.05, clkH); box(0.025, 0.38, 0.02, '#222', 0, 0.19, 0.07, clkM); }

// ============ the bedroom: two beds, hamper, window ============
{ const B = bedroom, sh = { sharp: true };
  box(16, 0.2, 12, '#b98a5e', 0, -0.08, 0, B, sh); box(16, 0.2, 12, '#fbf4e8', 0, BCEIL + 0.1, 0, B, { sharp: true, emissive: '#8a7a66', emissiveIntensity: 0.5 });
  box(15.6, BCEIL, 0.3, '#cfe0f5', 0, BCEIL / 2, -5.15, B, sh); box(15.6, BCEIL, 0.3, '#cfe0f5', 0, BCEIL / 2, 5.15, B, sh); box(0.3, BCEIL, 10.6, '#bcd2ee', -7.15, BCEIL / 2, 0, B, sh); box(0.3, BCEIL, 10.6, '#bcd2ee', 7.15, BCEIL / 2, 0, B, sh);
  box(2.8, 1.5, 0.06, '#bfe6ff', 0, 1.95, -4.97, B, { emissive: '#bfe6ff', emissiveIntensity: 0.7, sharp: true }); box(3.0, 0.1, 0.12, '#ffffff', 0, 1.18, -4.95, B, sh); box(0.5, 1.8, 0.1, '#e76f51', -1.7, 1.95, -4.9, B); box(0.5, 1.8, 0.1, '#e76f51', 1.7, 1.95, -4.9, B);
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.02, 28), mat('#6a4c93')); rug.position.set(0, 0.03, 1.2); B.add(rug);
  function bed(x, blank) { box(1.6, 0.12, 2.5, '#8a5a34', x, 0.56, -2.6, B); for (const dx of [-0.7, 0.7]) for (const dz of [-1.15, 1.15]) box(0.1, 0.55, 0.1, '#5b3a1e', x + dx, 0.28, -2.6 + dz, B);
    box(1.5, 0.2, 2.4, '#ffffff', x, 0.72, -2.6, B); box(1.52, 0.1, 1.5, blank, x, 0.85, -2.2, B); box(1.6, 1.0, 0.12, '#8a5a34', x, 1.1, -3.9, B); box(0.9, 0.14, 0.45, '#f4f1e8', x, 0.89, -3.5, B); }
  bed(-4.2, '#3a86ff'); bed(4.2, '#ff8fab');
  { const hx = -6.2, hz = 2.8, o = '#c9a56a', inn = '#7a6038';   /* hollow hamper: four walls, a floor, darker inside, strands across one inner corner */
    box(0.9, 0.06, 0.9, inn, hx, 0.08, hz, B, { sharp: true });
    for (const [w, d, x, z] of [[0.9, 0.06, 0, -0.42], [0.9, 0.06, 0, 0.42], [0.06, 0.9, -0.42, 0], [0.06, 0.9, 0.42, 0]]) { box(w, 0.9, d, o, hx + x, 0.45, hz + z, B, { sharp: true }); box(w > d ? w - 0.1 : 0.02, 0.84, w > d ? 0.02 : d - 0.1, inn, hx + x * 0.86, 0.47, hz + z * 0.86, B, { sharp: true }); }
    const C = [hx + 0.4, 0.9, hz - 0.4]; for (const [ex, ez] of [[0.4, -0.05], [0.4, 0.15], [0.4, 0.35], [0.25, -0.4], [0.05, -0.4], [-0.15, -0.4], [0.15, 0.1]]) { const p = [hx + ex, 0.9, hz + ez], dx = p[0] - C[0], dz = p[2] - C[2], len = Math.hypot(dx, dz), m = box(0.012, 0.012, len, '#f5f5f5', (p[0] + C[0]) / 2, 0.9, (p[2] + C[2]) / 2, B, { sharp: true }); m.rotation.y = Math.atan2(dx, dz); } }
  box(0.7, 0.6, 0.5, '#8a5a34', 0.2, 0.3, -4.6, B); box(0.5, 0.5, 0.4, '#b5855a', 6.2, 0.25, -4.5, B); box(0.5, 0.5, 0.4, '#b5855a', -6.3, 0.25, -4.5, B); }

// ============ props: sock model, cat, baskets ============
const SOCKCOL = [['#ff6b6b', '#ffffff'], ['#4dabf7', '#ffd43b'], ['#51cf66', '#ffffff'], ['#ffd43b', '#e8590c'], ['#cc5de8', '#ffffff'], ['#ff922b', '#364fc7'], ['#f783ac', '#ffffff'], ['#74c0fc', '#c92a2a'], ['#a9e34b', '#862e9c'], ['#e9ecef', '#e03131']];
const S0 = 0.9;                                    /* base sock scale */
function makeSock(col, stripe, o = {}) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body);
  const dk = o.leg || '#3a3a46';
  const legA = new THREE.Group(), legB = new THREE.Group(); legA.position.set(-0.1, 0.17, 0.05); legB.position.set(0.1, 0.17, 0.05); g.add(legA, legB);
  for (const l of [legA, legB]) { box(0.07, 0.17, 0.07, dk, 0, -0.085, 0, l, { sharp: true }); box(0.11, 0.04, 0.14, dk, 0, -0.16, 0.02, l, { sharp: true }); }
  box(0.32, 0.22, 0.56, col, 0, 0.28, 0.1, body); box(0.32, 0.46, 0.32, col, 0, 0.55, -0.1, body);
  box(0.34, 0.1, 0.34, stripe, 0, 0.8, -0.1, body); box(0.33, 0.1, 0.16, stripe, 0, 0.32, 0.34, body); box(0.33, 0.18, 0.1, stripe, 0, 0.3, -0.2, body);
  for (const x of [-0.08, 0.08]) { box(0.1, 0.12, 0.02, '#ffffff', x, 0.6, 0.068, body, { sharp: true }); box(0.05, 0.07, 0.02, '#111', x, 0.6, 0.082, body, { sharp: true }); }
  box(0.12, 0.03, 0.02, '#7a2430', 0, 0.48, 0.07, body, { sharp: true });
  g.userData = { body, legA, legB, legs: [legA, legB] }; g.visible = false; return g;
}
const SOCKS = []; for (let i = 0; i < 40; i++) SOCKS.push(makeSock(SOCKCOL[i % 10][0], SOCKCOL[i % 10][1]));
const gymL = makeSock('#cfd4da', '#d62839', { leg: '#444' }), gymR = makeSock('#cfd4da', '#1971c2', { leg: '#444' });
const plainSock = makeSock('#ffe8b0', '#e8590c'), oldSock = makeSock('#b9b3a4', '#8a8372'), oldSock2 = makeSock('#c4bfb0', '#8a8372'), tinySock = makeSock('#4dabf7', '#ffd43b');
{ /* grandpa sock: moustache, round glasses, patches, cane held by a stub arm */
  box(0.2, 0.05, 0.03, '#e9e9e9', 0, 0.52, 0.09, oldSock.userData.body, { sharp: true }); for (const x of [-0.08, 0.08]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 14), mat('#222')); r.position.set(x, 0.6, 0.09); oldSock.userData.body.add(r); }
  box(0.12, 0.12, 0.03, '#7b8b6f', 0.07, 0.4, 0.07, oldSock.userData.body, { sharp: true }); box(0.1, 0.1, 0.03, '#8b6f6f', -0.07, 0.7, 0.07, oldSock2.userData.body, { sharp: true });
  box(0.2, 0.06, 0.06, '#a9a392', 0.24, 0.42, 0.0, oldSock.userData.body, { sharp: true }); box(0.04, 0.46, 0.04, '#5b3a1e', 0.34, 0.23, 0.0, oldSock.userData.body, { sharp: true }); box(0.14, 0.04, 0.04, '#5b3a1e', 0.3, 0.46, 0.0, oldSock.userData.body, { sharp: true }); box(0.07, 0.025, 0.07, '#333', 0.34, 0.01, 0, oldSock.userData.body, { sharp: true }); }
{ /* gym socks wear sweatbands */
  for (const s of [gymL, gymR]) box(0.34, 0.07, 0.34, '#ff6b6b', 0, 0.69, -0.1, s.userData.body); }
const specialSocks = [gymL, gymR, plainSock, oldSock, oldSock2, tinySock];
const heldSock = makeSock('#4dabf7', '#ffd43b'); heldSock.visible = false;
function sockPose(s, ph, amt = 0.7, bob = 0.03) { const u = s.userData; u.legA.rotation.x = Math.sin(ph) * amt; u.legB.rotation.x = -Math.sin(ph) * amt; u.body.position.y = Math.abs(Math.sin(ph)) * bob; u.body.rotation.z = Math.sin(ph) * 0.05; }
function sockAt(s, x, y, z, ry, sc = S0, ph = null, amt = 0.7) { s.visible = true; s.position.set(x + OFF, y, z); s.rotation.set(0, ry, 0); s.scale.setScalar(sc); if (ph !== null) sockPose(s, ph, amt, 0.03); return s; }
function sockReset(s) { const u = s.userData; u.legA.rotation.set(0, 0, 0); u.legB.rotation.set(0, 0, 0); u.legA.scale.set(1, 1, 1); u.legB.scale.set(1, 1, 1); u.body.position.set(0, 0, 0); u.body.rotation.set(0, 0, 0); s.rotation.set(0, 0, 0); s.scale.setScalar(1); s.visible = false; }
function legGrow(s, k) { const u = s.userData; for (const l of u.legs) { l.scale.set(1, Math.max(0.02, k), 1); l.visible = k > 0.03; } u.body.position.y = -0.17 * (1 - Math.max(0, k)) ; }
/* a sock lying on its side (for piles); layer raises it */
function sockLie(s, x, z, ry, lay, sc = S0) { s.visible = true; s.position.set(x + OFF, 0.17 * sc / S0 * 0.9 + lay * 0.17 * sc / S0, z); s.rotation.set(0, ry, Math.PI / 2); s.scale.setScalar(sc); const u = s.userData; u.legA.rotation.x = 0.9; u.legB.rotation.x = -0.6; }

function makeCat() {
  const g = new THREE.Group(); scene.add(g); const fur = '#e8903a', fur2 = '#b86a1f';
  const body = new THREE.Group(); body.position.y = 0.22; g.add(body);
  box(0.28, 0.26, 0.55, fur, 0, 0.1, 0, body); for (let i = 0; i < 3; i++) box(0.29, 0.04, 0.06, fur2, 0, 0.18, -0.15 + i * 0.15, body, { sharp: true });
  const head = new THREE.Group(); head.position.set(0, 0.25, 0.3); body.add(head); box(0.3, 0.26, 0.26, fur, 0, 0, 0, head); box(0.14, 0.1, 0.06, '#f6e3c0', 0, -0.06, 0.14, head); box(0.05, 0.04, 0.03, '#ff7a93', 0, -0.02, 0.17, head);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 4), mat(fur)); e.position.set(s * 0.1, 0.18, 0); head.add(e); box(0.07, 0.09, 0.03, '#ffffff', s * 0.07, 0.04, 0.131, head, { sharp: true }); box(0.035, 0.08, 0.03, '#111', s * 0.07, 0.04, 0.147, head, { sharp: true }); }
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -0.28); body.add(tail); box(0.07, 0.07, 0.5, fur2, 0, 0, -0.25, tail);
  const legs = []; for (const [x, z] of [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]]) { const l = new THREE.Group(); l.position.set(x, 0.1, z); g.add(l); box(0.08, 0.2, 0.08, fur, 0, -0.1, 0, l); legs.push(l); }
  g.userData = { body, head, tail, legs }; return g;
}
const cat = makeCat();
function makeBasket() { const g = new THREE.Group(); box(0.62, 0.3, 0.46, '#c9a56a', 0, 0.0, 0.0, g); box(0.66, 0.04, 0.5, '#8a5a34', 0, 0.16, 0, g); for (let i = 0; i < 4; i++) box(0.17, 0.12, 0.2, SOCKCOL[i][0], -0.22 + i * 0.15, 0.2, 0, g); return g; }
const basket = makeBasket();
/* hold a sock by placing it in world terms: world offset from the hand, world rotation (euler), scale */
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v1 = new THREE.Vector3();
function holdSockW(c, side, off, eul, sc) { const hand = side === 'R' ? c.handR : c.handL; c.hold(heldSock, side); heldSock.visible = true; heldSock.scale.setScalar(sc); c.g.updateMatrixWorld(true);
  hand.getWorldPosition(_v1); _v1.add(V(off)); hand.worldToLocal(_v1); heldSock.position.copy(_v1);
  hand.getWorldQuaternion(_q1); _q2.setFromEuler(new THREE.Euler(eul[0], eul[1], eul[2])); heldSock.quaternion.copy(_q1.invert()).multiply(_q2); }
/* Sam's fist with the sock lying across it: legs out past the thumb, face to the lens; k = leg growth, kick = leg swing */
function samSock(k, kick) { sam.armR.rotation.set(-1.5, 0, 0.5); holdSockW(sam, 'R', [0.02, 0.16, 0.08], [0, 0, Math.PI / 2], 0.72); const u = heldSock.userData; legGrow(heldSock, k * 1.5); u.body.position.y = 0;
  for (const l of u.legs) l.position.y = 0.17; u.legA.rotation.set(0, 0, kick); u.legB.rotation.set(0, 0, -kick); }
/* clothesline: pegs + hanging clean socks (flat, simple) */
{ box(0.04, 0.04, 8, '#8a8a8a', 0, 2.3, 0, line); for (const z of [-4, 4]) box(0.1, 2.3, 0.1, '#5b3a1e', 0, 1.15, z, line);
  for (let i = 0; i < 8; i++) { const c = SOCKCOL[i % 10]; box(0.05, 0.62, 0.3, c[0], 0, 1.97, -3.4 + i * 0.95, line); box(0.1, 0.22, 0.3, c[0], 0, 1.76, -3.3 + i * 0.95, line); box(0.07, 0.08, 0.32, c[1], 0, 2.2, -3.4 + i * 0.95, line); } }

// ============ cast ============
const sam = makeChar({ name: 'Sam', shirt: '#ffd23f', sleeve: '#ffd23f', pants: '#3d5a80', hair: '#5b3a1e', hairStyle: 'short', expr: 'smile', skin: '#f1c27d', shoes: '#f4f4f4' });
const jake = makeChar({ name: 'Jake', shirt: '#2a9d8f', sleeve: '#2a9d8f', pants: '#3b4a6b', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'smug', skin: '#e0ac69', shoes: '#e0ac69' });
const mom = makeChar({ name: 'Mom', shirt: '#e76f9a', sleeve: '#e76f9a', pants: '#6d597a', hair: '#8a3b2a', hairStyle: 'bun', expr: 'smile', skin: '#ffdbac', shoes: '#7a5a46' });
{ /* Jake wears shorts: bare shins, bare feet, and one clean sock on the left foot (a mirror of his wardrobe) */
  for (const leg of [jake.legL, jake.legR]) { const p = leg.children[0]; p.scale.y = 0.55; p.position.y = -0.22; box(0.3, 0.38, 0.34, '#e0ac69', 0, -0.62, 0, leg); }
  jake.sockPieces = [box(0.36, 0.3, 0.42, '#ffffff', 0, -0.66, 0.02, jake.legL), box(0.37, 0.05, 0.43, '#e63946', 0, -0.52, 0.02, jake.legL)]; for (const p of jake.sockPieces) p.visible = false; }
function jakeSock(on) { for (const p of jake.sockPieces) p.visible = on; }
const JK = 1.12, SAM = 0.86;

// ============ helpers ============
function frameReset(t) { HANDHELD = Math.min(1, t / 0.5, (END - t) / 0.5); if (HANDHELD < 0) HANDHELD = 0; DOF = 1;
  for (const s of SOCKS.concat(specialSocks)) sockReset(s); heldSock.visible = false; sockReset(heldSock);
  foam.visible = false; line.visible = false; lamp.visible = false; lamp.rotation.set(0, 0, 0); washer.visible = false; wLid.rotation.x = 0; washer.rotation.set(0, 0, 0); washer.position.set(KX + 4, 0, -7.3); washer.scale.setScalar(0.75); cat.visible = false;
  bowl.visible = false; basket.visible = false; gymBag.visible = false; dumbbell.visible = false; clock.visible = false; for (const tr of treats) tr.visible = true;
  jakeSock(false); FLASH = 0; houseLight.intensity = 0; bedLight.intensity = 0; bedLight.color.set(0xffe2b0); }
let FLASH = 0;
function postDraw(t) { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function afterShot() { /* nothing in the sky: interior only */ }
const specials = [lamp, washer, bowl, cat, basket, gymBag, dumbbell, clock, line, foam];
function lightHouse(i = 1.2, x = 0, y = 3.4, z = 0) { houseLight.position.set(KX + x, y, z); houseLight.intensity = i; }
function lightBed(i = 1.2) { bedLight.intensity = i; }
function dim(k) { /* night-ish: darker, bluer */ hemi.intensity = lerp(hemi.intensity, 0.55, k); sun.intensity = lerp(sun.intensity, 0.4, k); }
function room(which, focus) { OFF = which === 'bed' ? BX : KX; setTOD('interior', V([OFF + (focus ? focus[0] : 0), 0, focus ? focus[1] : 0])); if (which === 'house') { washer.visible = true; } }
const tw = (a, b, x) => clamp((x - a) / (b - a));
function wobble(c, t, a = 0.04) { c.headG.rotation.z = Math.sin(t * 2.3) * a; c.armL.rotation.z = -0.1 + Math.sin(t * 1.7) * 0.03; c.armR.rotation.z = 0.1 - Math.sin(t * 1.9) * 0.03; }

/* the washer's sock hops (lid opening point in room-local coordinates) */
const LID_L = [4, 0.68, -7.24];

/* queue: sock i stands at z = -5.6 + 0.62 i facing the washer (rotation PI) */
const QZ = i => -5.55 + 0.62 * i, QX = 4;

// ===== squish / sound schedule (audio.py reads this block so picture and sound always match) =====
const SFX = /*SFX*/{ "squish": 20.12, "crash": 24.55, "meow": 27.35, "boom": 41.24, "rumble": 38.45, "hops": [34.95, 35.3, 35.65, 36.0, 36.35, 36.9, 37.45] }/*SFX*/;

// ================= the hook (also the loop tail): a sock marching straight at you =================
const HOOK_CAM = [[1.0, 0.5, 4.3], [0.6, 0.3, 3.9]];
function hookScene(hk, off) {
  OFF = KX; setTOD('interior', V([KX, 0, 2])); lightHouse(1.0, 0, 3.6, 1);
  const zs = [1.4, 0.4, -0.7, -1.8, -2.9], xs = [0.5, 1.0, -0.1, 0.9, 0.2];
  for (let i = 0; i < 5; i++) { const z = zs[i] + hk * 0.4; sockAt(SOCKS[i], xs[i], 0.02, z, 0.5, i ? S0 : S0 * 1.1, hk * 7 + i * 1.3, 0.75); }
  smell(off - 0.5, SOCKS[0], { size: 0.85, dur: 1.6 }); smell(off - 0.3, SOCKS[1], { size: 0.7, dur: 1.6 });
}

// ================= SHOTS =================
const PUNCH = [24.6, 41.3];
const SHOTS = [
  // 1. HOOK: stinky sock marching right at the camera on its tiny legs
  { s: 0, e: 1.5, f(lt, u, t) { camW(HOOK_CAM[0], HOOK_CAM[1], [0.5, 0.15, 1.2], [0.5, 0.15, 1.5], u, 48); hookScene(t, 0); } },
  // 2. "...grow legs, and walk" pull back: a column of socks marching toward the washer
  { s: 1.5, e: 2.9, f(lt, u, t) { room('house', [3, 0]); lightHouse(1.1, 2, 3.6, -2); washer.visible = true; wLid.rotation.x = 0;
    camW([3.2, 1.0, 6.2], [3.0, 1.3, 5.2], [3.6, 0.45, -2.5], [3.8, 0.5, -3.5], u, 52);
    for (let i = 0; i < 12; i++) { const c = i % 3, r = Math.floor(i / 3); const z = 2.0 - r * 1.1 - (t - 1.5) * 0.75 + (c === 1 ? 0.3 : 0); sockAt(SOCKS[i], 2.7 + c * 0.9, 0.02, z, Math.PI, S0, t * 7 + i, 0.75); }
    smell(1.9, SOCKS[1], { size: 0.8 }); smell(2.2, SOCKS[4], { size: 0.8 }); } },
  // 3. "...to the laundry by themselves": the washer, socks marching up to it
  { s: 2.9, e: 4.31, f(lt, u, t) { room('house', [4, -5]); lightHouse(1.1, 4, 3.6, -3); washer.visible = true; camW([6.6, 0.8, -1.4], [6.0, 0.85, -2.2], [4.0, 0.5, -5.6], [4.0, 0.5, -6.0], u, 48);
    for (let i = 0; i < 6; i++) sockAt(SOCKS[i], 3.5 + (i % 2) * 0.9, 0.02, Math.max(-5.9, -3.4 - (Math.floor(i / 2)) * 1.0 - (t - 2.9) * 0.9), Math.PI, S0, t * 7 + i, 0.75);
    smell(3.1, SOCKS[0], { size: 0.8 }); } },
  // 4. "Most socks take a week": one plain sock grows legs very slowly
  { s: 4.31, e: 5.9, f(lt, u, t) { room('house', [1, 3]); lightHouse(1.1, 1, 3.6, 3); camW([1.2, 0.6, 5.6], [1.2, 0.55, 5.2], [1.2, 0.2, 3.0], [1.2, 0.2, 3.0], u, 42);
    sockAt(plainSock, 1.2, 0.02, 3.0, -0.2, S0 * 1.1); legGrow(plainSock, ease(tw(4.6, 5.8, t)) * 0.95); const u2 = plainSock.userData; for (const l of u2.legs) l.rotation.x = Math.sin(t * 9) * 0.1 * tw(5.2, 5.8, t);
    smell(4.8, plainSock, { size: 0.7 }); } },
  // 5. "Dad's gym socks take an hour": clock spins, legs spring out
  { s: 5.9, e: 7.45, f(lt, u, t) { room('house', [-1, 3]); lightHouse(1.1, 0, 3.6, 3); gymBag.visible = true; dumbbell.visible = true; clock.visible = true;
    ppos(gymBag, 2.4, 0.02, 3.4, -0.5); ppos(dumbbell, 0.1, 0.02, 3.2, 0.5); ppos(clock, 1.15, 2.1, 1.6, 0);
    clkM.rotation.z = -(t - 5.9) * 22; clkH.rotation.z = -(t - 5.9) * 1.8;
    camW([1.9, 0.9, 6.9], [1.6, 0.95, 6.6], [1.15, 0.7, 3.0], [1.15, 0.8, 3.0], u, 50);
    const g = easeOutBack(tw(6.15, 6.5, t), 2.4); sockAt(gymL, 0.6, 0.02, 3.0, 0.3, S0 * 1.25); sockAt(gymR, 1.7, 0.02, 3.2, -0.3, S0 * 1.25);
    legGrow(gymL, g); legGrow(gymR, g); if (t > 6.5) { gymL.userData.legA.rotation.x = Math.sin(t * 14) * 0.5; gymL.userData.legB.rotation.x = -Math.sin(t * 14) * 0.5; gymR.userData.legA.rotation.x = -Math.sin(t * 14) * 0.5; gymR.userData.legB.rotation.x = Math.sin(t * 14) * 0.5; }
    gymL.position.y += Math.max(0, Math.sin(clamp((t - 6.15) / 0.4) * Math.PI)) * 0.35; gymR.position.y += Math.max(0, Math.sin(clamp((t - 6.2) / 0.4) * Math.PI)) * 0.35;
    smell(6.3, gymL, { size: 1.2, dur: 1.5 }); smell(6.5, gymR, { size: 1.2, dur: 1.5 }); } },
  // 6. "Grandpa's socks are so old, they walk with a cane"
  { s: 7.45, e: 10.36, f(lt, u, t) { room('house', [-1, 3]); lightHouse(1.1, 0, 3.6, 3);
    camW([1.8, 0.6, 6.0], [0.9, 0.65, 5.8], [1.2, 0.3, 3.4], [0.3, 0.3, 3.4], u, 44);
    const d = (t - 7.45) * 0.28; sockAt(oldSock, 1.2 - d, 0.02, 3.4, -0.65, S0 * 1.2, (t - 7.45) * 3.0, 0.45); oldSock.userData.body.rotation.z = 0.08 + Math.sin((t - 7.45) * 3.0) * 0.04;
    sockAt(oldSock2, 2.5 - d, 0.02, 3.5, -0.7, S0 * 1.1, (t - 7.45) * 2.6 + 1, 0.4); smell(8.5, oldSock, { size: 0.8, color: '#c9b36a' }); } },
  // 7. bedroom: "I'm Sam, and my big brother Jake has never washed a sock."
  { s: 10.36, e: 12.34, f(lt, u, t) { room('bed'); lightBed(1.1); camW([1.6, 1.7, 4.1], [1.2, 1.7, 3.7], [-1.5, 1.6, -1.0], [-1.5, 1.6, -1.0], u, 52);
    if (t < 11.0) FOCUS = V([BX + 0.1, 1.6, 0.4]); place(sam, 0.1, 0.02, 0.4, -0.35, SAM); sam.setExpr('happy'); sam.armR.rotation.z = lt > 0.15 && lt < 1.0 ? 2.5 + Math.sin(t * 12) * 0.3 : 0.15; sam.headG.rotation.z = Math.sin(t * 2) * 0.05;
    place(jake, -3.2, 0.57, -1.9, Math.PI / 2 + 0.2, JK); sit(jake); jake.hips.position.y = 0.45; jake.setExpr(lt > 1.4 ? 'smug' : 'deadpan'); crossArms(jake); } },
  // 8. close on Jake: never washed
  { s: 12.34, e: 13.69, f(lt, u, t) { room('bed'); lightBed(1.1); camW([-0.4, 1.9, 0.2], [-0.9, 1.9, -0.2], [-3.45, 2.0, -1.85], [-3.45, 2.0, -1.85], u, 40);
    place(jake, -3.4, 0.57, -1.9, Math.PI / 2 + 0.5, JK); sit(jake); jake.hips.position.y = 0.45; jake.setExpr('smug'); crossArms(jake); jake.headG.rotation.z = Math.sin(t * 2.2) * 0.05 + 0.04; jake.headG.rotation.y = -0.2 * ease(lt);
    smell(12.8, jake, { size: 1.0, dur: 1.5 }); } },
  // 9. "Not once, in his whole life": the clean empty hamper, then up to Jake
  { s: 13.69, e: 15.58, f(lt, u, t) { room('bed'); lightBed(1.1); const k = ease(tw(1.11, 1.51, lt)); camW([-4.6, 2.0, 4.0], [-1.0, 1.9, 0.8], [-6.2, 0.4, 2.8], [-3.45, 2.0, -1.9], k, 50);
    place(jake, -3.4, 0.57, -1.9, Math.PI / 2 + lerp(0.9, 0.3, k), JK); sit(jake); jake.hips.position.y = 0.45; jake.setExpr('smug'); crossArms(jake); jake.headG.rotation.y = Math.sin(t * 2) * 0.1; } },
  // 10. "Under his bed, I counted forty socks": the pile under the bed, Sam counting
  { s: 15.58, e: 17.92, f(lt, u, t) { room('bed'); lightBed(1.2); camW([1.2, 1.0, 1.6], [0.8, 1.05, 1.3], [-3.0, -0.1, -2.3], [-3.0, -0.05, -2.3], u, 56);
    const pop = easeOutBack(tw(16.8, 17.2, t), 2.4);
    for (let i = 0; i < 40; i++) { const r = ((i * 37) % 17) / 17, r2 = ((i * 53) % 23) / 23; const inside = i < 28; const x = inside ? -4.2 + (r - 0.5) * 1.1 : -3.1 + r * 0.5, z = -2.6 + (r2 - 0.5) * (inside ? 2.0 : 2.2) + (inside ? 0 : 0.3); sockLie(SOCKS[i], x, z, i * 1.9, inside ? (i % 2) * 0.6 : (i % 3) * 0.5, S0 * 0.5 * (1 + 0.1 * pop * Math.sin(i))); SOCKS[i].position.y += Math.max(0, Math.sin(clamp((t - 16.85 - i * 0.004) / 0.3) * Math.PI)) * 0.06; }
    smell(16.2, SOCKS[3], { size: 0.8 }); smell(16.6, SOCKS[20], { size: 0.8 });
    place(sam, -1.7, 0.02, -2.6, -Math.PI / 2 + 0.2, SAM); sit(sam); sam.hips.position.y = 0.2; sam.setExpr(lt > 1.0 ? 'shock' : 'nervous'); sam.armR.rotation.set(-1.0, 0, 0); sam.headG.rotation.x = 0.3; } },
  // 11. "Last night, I heard something in the hallway" part 1: Sam sits up in the dark
  { s: 17.92, e: 19.3, f(lt, u, t) { room('bed'); lightBed(0.9); bedLight.color.set(0x6f8cff); dim(0.85); camW([1.6, 1.6, -0.6], [1.9, 1.6, -0.9], [4.2, 1.35, -2.9], [4.3, 1.4, -2.9], u, 42);
    place(sam, 4.2, 0.62, -2.9, -Math.PI / 2 + 0.25, SAM); sam.hips.position.y = 0.55; sit(sam); sam.legL.rotation.x = -1.5; sam.legR.rotation.x = -1.5; sam.setExpr(lt > 0.8 ? 'nervous' : 'sleep'); sam.headG.rotation.y = lerp(0, 0.6, ease(tw(0.7, 1.1, lt))); sam.headG.rotation.x = 0.1; sam.armL.rotation.set(-0.5, 0, -0.2); sam.armR.rotation.set(-0.5, 0, 0.2); } },
  // 12. the dark landing: a sock appears in Jake's doorway, [squish]
  { s: 19.3, e: 20.34, f(lt, u, t) { room('house', [-8, -4]); lightHouse(0.7, -8, 4.0, -5); dim(0.55); camW([-4.8, 3.4, -2.2], [-5.4, 3.3, -3.0], [-8.2, 2.9, -7.0], [-8.4, 2.8, -7.4], u, 46);
    const w = tw(19.9, 20.3, t); sockAt(SOCKS[0], SX, 2.4, lerp(-7.9, -6.6, ease(w)), 0, S0 * 1.1, t * 8, 0.6);
    fx.sound(SFX.squish, 'SQUISH!', SOCKS[0], { size: 0.8 }); smell(20.2, SOCKS[0], { size: 0.7 }); } },
  // 13. "A sock army, marching down the stairs": from the bottom looking up, two rows
  { s: 20.34, e: 22.1, f(lt, u, t) { room('house', [-8, -3]); lightHouse(1.1, -6, 3.6, -3); camW([-7.6, 0.6, 2.4], [-8.2, 0.7, 2.0], [-8.7, 1.1, -3.4], [-8.7, 1.0, -2.2], u, 54); army(t); } },
  // 14. "...in two long rows": the side view down the staircase
  { s: 22.1, e: 23.93, f(lt, u, t) { room('house', [-8, -3]); lightHouse(1.1, -6, 3.6, -3); camW([-4.6, 2.7, -5.0], [-4.6, 2.2, -2.4], [-8.7, 1.8, -4.8], [-8.7, 0.8, -2.2], u, 52); army(t); } },
  // 15. "They knocked over the lamp."
  { s: 23.93, e: 25.3, f(lt, u, t) { room('house', [-6, 1]); lightHouse(1.1, -6, 3.6, 1); lamp.visible = true; const k = tw(24.25, 24.62, t);
    ppos(lamp, -6.0, 0.03, 1.2, 0); lamp.rotation.z = -1.5 * ease(k) * ease(k) * 0.6 - 1.5 * 0.4 * ease(k); lamp.position.y = lerp(0.03, 0.3, ease(k));
    camW([-5.9, 1.2, 6.2], [-5.7, 1.25, 5.8], [-5.9, 0.35, 1.4], [-5.7, 0.35, 1.4], u, 56);
    for (let i = 0; i < 8; i++) { const z = -0.2 - Math.floor(i / 2) * 0.85 + (t - 23.93) * 1.1; sockAt(SOCKS[i], -6.9 + (i % 2 ? 0.45 : -0.45), 0.02, Math.min(z, 0.62), 0, S0, t * 8 + i, 0.7); }
    fx.sound(SFX.crash, 'CRASH!', V([KX - 5.0, 0.5, 1.2]), { size: 0.9 }); fx.impact(SFX.crash, [KX - 5.0, 0.05, 1.2], { kind: 'debris', size: 0.7, shake: 0.12 }); } },
  // 16. "They ate the cat's treats."
  { s: 25.3, e: 26.64, f(lt, u, t) { room('house', [-3, -4]); lightHouse(1.1, -3, 3.6, -3); bowl.visible = true; ppos(bowl, -3.2, 0.02, -4.6, 0); const gone = tw(25.45, 25.95, t);
    for (let i = 0; i < treats.length; i++) treats[i].visible = i / treats.length > gone;
    camW([-0.8, 1.1, -1.8], [-1.2, 0.95, -2.2], [-3.2, 0.3, -4.6], [-3.2, 0.3, -4.6], u, 48);
    for (let i = 0; i < 5; i++) { const a = i * 1.25 + 0.4, mun = Math.max(0, Math.sin(t * 11 + i * 1.7)); sockAt(SOCKS[i], -3.2 + Math.cos(a) * 0.75, 0.02, -4.6 + Math.sin(a) * 0.75, Math.atan2(-Math.cos(a), -Math.sin(a)), S0, null); SOCKS[i].userData.body.rotation.x = 0.35 + mun * 0.35; SOCKS[i].userData.body.position.y = 0; }
    fx.sparkles(25.5, V([KX - 3.2, 0.45, -4.6]), { size: 0.6, color: '#ffd23f', n: 8, life: 0.7 }); } },
  // 17. "The cat hid on top of the fridge."
  { s: 26.64, e: 28.45, f(lt, u, t) { room('house', [6, -5]); lightHouse(1.1, 5, 3.6, -4); washer.visible = true; cat.visible = true; ppos(cat, 9.0, 2.3, -7.45, -0.25);
    const hid = easeOutBack(tw(26.7, 27.1, t), 1.8); cat.userData.body.scale.set(1 + 0.2 * hid, 1 + 0.15 * hid, 1 + 0.1 * hid); cat.userData.tail.rotation.y = Math.sin(t * 14) * 0.5; cat.userData.head.rotation.x = Math.sin(t * 3) * 0.04;
    camW([7.0, 1.4, -3.9], [7.4, 1.6, -4.3], [9.0, 2.6, -7.4], [9.0, 2.6, -7.4], u, 42);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 3.6; sockAt(SOCKS[i], 8.4 + Math.cos(a) * 0.9, 0.02, -5.8 + Math.sin(a) * 0.5, 0.0, S0, null); SOCKS[i].userData.body.rotation.x = -0.25 + Math.sin(t * 3 + i) * 0.04; }
    fx.sound(SFX.meow, 'MEOW!', cat, { size: 0.6, side: -1 }); } },
  // 18. "They lined up at the washing machine, like a parade."
  { s: 28.45, e: 30.2, f(lt, u, t) { room('house', [4, -2]); lightHouse(1.2, 4, 3.6, 0); washer.visible = true; camW([5.9, 0.75, -4.7], [5.6, 0.8, -3.8], [4.0, 0.0, -1.2], [4.0, 0.0, 0.0], u, 50); queue(t, 0); } },
  { s: 30.2, e: 31.23, f(lt, u, t) { room('house', [4, 0]); lightHouse(1.2, 4, 3.6, 0); washer.visible = true; camW([6.6, 1.7, 7.2], [6.0, 1.6, 6.4], [4.0, 0.0, -1.0], [4.0, 0.0, -3.5], u, 50); queue(t, 1);
    fx.weather('confetti', { density: 0.5 }); } },
  // 19. "But the washer was tiny": a close-up that makes the washer look small next to the socks
  { s: 31.23, e: 32.62, f(lt, u, t) { room('house', [4, -6]); lightHouse(1.1, 4, 3.6, -4); washer.visible = true; camW([5.4, 0.6, -2.4], [5.2, 0.6, -2.8], [4.0, 0.4, -6.6], [4.0, 0.4, -6.6], u, 48); queue(t, 0, true); } },
  // 20. "...the line went all the way to the door": pan along the whole line to the front door
  { s: 32.62, e: 34.65, f(lt, u, t) { room('house', [4, 0]); lightHouse(1.1, 4, 3.6, 0); washer.visible = true; const k = ease(tw(0, 1.9, lt)); camW([6.4, 1.6, -5.0], [6.6, 2.6, 2.6], [4.0, 0.0, -3.0], [4.0, 0.6, 7.2], k, lerp(50, 52, k)); queue(t, 0, true); } },
  // 21. "They squeezed in, one by one": socks hop into the lid
  { s: 34.65, e: 36.5, f(lt, u, t) { room('house', [4, -5]); lightHouse(1.1, 4, 3.6, -3); washer.visible = true; wLid.rotation.x = -1.9 * easeOutBack(tw(34.7, 34.95, t), 1.3); camW([6.0, 1.3, -3.2], [5.6, 1.4, -3.6], [4.0, 0.7, -6.6], [4.0, 0.8, -6.6], u, 48); hopQueue(t); } },
  // 22. "...then ten at a time"
  { s: 36.5, e: 37.92, f(lt, u, t) { room('house', [4, -5]); lightHouse(1.1, 4, 3.6, -3); washer.visible = true; wLid.rotation.x = -1.9; camW([7.2, 1.7, -2.2], [6.6, 1.9, -3.0], [4.0, 0.7, -6.0], [4.0, 0.9, -6.5], u, 52); hopQueue(t); } },
  // 23. "The washer shook, and rumbled."
  { s: 37.92, e: 39.72, f(lt, u, t) { room('house', [4, -5]); lightHouse(1.1, 4, 3.6, -3); washer.visible = true; const sh = tw(38.1, 38.45, t); const a = 0.045 * sh * (0.5 + 0.5 * tw(38.45, 39.0, t));
    wLid.rotation.x = -0.08 * Math.abs(Math.sin(t * 25)) * sh; washer.position.x = KX + 4 + Math.sin(t * 52) * a; washer.rotation.z = Math.sin(t * 47) * a * 0.9; washer.position.y = Math.abs(Math.sin(t * 38)) * a * 0.8;
    camW([5.6, 1.0, -3.6], [5.3, 1.15, -4.2], [4.0, 0.6, -7.0], [4.0, 0.7, -7.0], u, 44, 0.01 * sh, t);
    fx.sound(SFX.rumble, 'RUMBLE!', V([KX + 4, 1.1, -6.6]), { size: 0.8 }); fx.shake(38.3, 0.12, 1.4); } },
  // 24. "Bubbles poured out of the lid."
  { s: 39.72, e: 41.24, f(lt, u, t) { room('house', [4, -6]); lightHouse(1.1, 4, 3.6, -4); washer.visible = true; wLid.rotation.x = -1.9 * easeOutBack(tw(39.7, 39.95, t), 1.5); washer.position.x = KX + 4 + Math.sin(t * 50) * 0.02; foamK(0.12 * ease(tw(39.8, 41.2, t)));
    camW([5.2, 1.5, -4.2], [4.9, 1.7, -4.5], [4.0, 1.0, -7.0], [4.0, 1.1, -7.0], u, 46);
    for (let q = 0; q < 6; q++) fx.puff(39.8 + q * 0.24, W3(LID_L), { size: 0.55, n: 10, life: 0.9, colors: ['#ffffff', '#d9f2ff', '#b9e4ff'] });
    fx.sparkles(40.2, W3([4, 1.1, -6.9]), { size: 0.8, color: '#bfe8ff', n: 12, life: 0.9 }); } },
  // 25. "[Boom.] Soap foam filled the whole kitchen."
  { s: 41.24, e: 43.1, f(lt, u, t) { room('house', [3, -2]); lightHouse(1.3, 3, 3.6, -1); washer.visible = true; wLid.rotation.x = -1.9; const k = easeOutBack(tw(41.24, 42.5, t), 0.9); foamK(Math.min(1, 0.14 + 0.9 * k)); cat.visible = true; ppos(cat, 9.0, 2.3, -7.45, -0.25); cat.userData.body.scale.set(1.2, 1.15, 1.1);
    camW([-1.4, 2.4, 6.6], [0.6, 2.6, 6.8], [4.6, 0.7, -3.0], [4.4, 0.8, -3.2], u, 54);
    fx.sound(SFX.boom, 'BOOM!', V([KX + 4, 1.4, -6.5]), { size: 1.1 }); fx.shake(SFX.boom, 0.25, 0.6);
    for (let q = 0; q < 7; q++) fx.puff(41.3 + q * 0.12, W3([4 + (q % 3 - 1) * 1.4, 1.0 + q * 0.15, -5.0 + q * 0.4]), { size: 1.0, n: 8, life: 1.0, colors: ['#ffffff', '#d9f2ff', '#b9e4ff'] }); } },
  // 26. "Mom came downstairs, and froze."
  { s: 43.1, e: 45.26, f(lt, u, t) { room('house', [-6, -2]); lightHouse(1.2, -5, 3.6, -2); washer.visible = true; foamK(1); const z = lerp(-4.9, -3.0, ease(tw(0, 0.9, lt)));
    camW([-4.4, 1.2, 2.0], [-5.0, 1.45, 1.8], [-8.4, 2.5, -4.2], [-8.5, 2.7, -4.0], u, 50);
    place(mom, SX, stairY(z), z, 0, 1); const f2 = tw(43.9, 44.5, t); if (lt < 0.9) walk(mom, (t - 43.1) * 6, 0.45); else { mom.legL.rotation.x = 0.35; mom.legR.rotation.x = -0.1; }
    mom.setExpr(f2 > 0 ? 'shock' : 'smile'); mom.armL.rotation.z = -0.5 * f2; mom.armR.rotation.z = 0.5 * f2; mom.headG.rotation.x = -0.1 * f2; if (f2 > 0.9) mom.hips.position.x = Math.sin(t * 40) * 0.01;
    fx.sparkles(44.46, W3([SX, stairY(-3.0) + 2.0, -3.0]), { size: 0.6, color: '#bfe8ff', n: 8, life: 0.7 }); } },
  // 27. "Jake came down too, wearing his last clean sock."
  { s: 45.26, e: 47.3, f(lt, u, t) { room('house', [-7, -2]); lightHouse(1.2, -5, 3.6, -2); washer.visible = true; foamK(1); const d = ease(tw(0, 2.0, lt)); const z = lerp(-5.6, -0.7, d);
    camW([-5.6, 1.5, 3.6], [-6.0, 1.6, 3.0], [-8.5, 2.2, -3.2], [-8.6, 1.5, -1.6], u, 52);
    place(jake, SX, stairY(z), z, 0, JK); jakeSock(true); walk(jake, d * 14, 0.4); jake.setExpr('deadpan'); jake.headG.rotation.x = 0.1; jake.armL.rotation.z = -0.1; jake.armR.rotation.z = 0.1; } },
  // 28. "...Just one." close on the foot with the one sock
  { s: 47.3, e: 48.97, f(lt, u, t) { room('house', [-7, 0]); lightHouse(1.2, -5, 3.6, 0); washer.visible = true; foamK(1); camW([-7.0, 0.4, 1.6], [-7.6, 0.45, 1.3], [-8.85, -0.1, -0.2], [-8.85, -0.1, -0.2], u, 42);
    place(jake, SX, 0.02, -0.2, 0.2, JK); jakeSock(true); jake.setExpr('nervous'); jake.legL.rotation.x = 0.0; jake.legR.rotation.x = 0.0; jake.legR.rotation.z = 0.0; jake.headG.rotation.x = 0.25; jake.armL.rotation.z = -0.1; jake.armR.rotation.z = 0.1;
    jake.hips.rotation.z = Math.sin(t * 3) * 0.02; fx.sparkles(47.55, W3([SX - 0.19 * JK, 0.45, -0.2]), { size: 0.5, color: '#ffffff', n: 8, life: 0.7 }); } },
  // 29. "Now Jake does laundry every Saturday": Jake carries the basket, then pegs a clean sock on the line
  { s: 48.97, e: 50.3, f(lt, u, t) { room('house', [2, 1]); lightHouse(1.3, 2, 3.6, 1); washer.visible = true;
    camW([3.4, 1.35, 6.6], [3.1, 1.4, 6.2], [2.2, 1.2, -0.5], [2.2, 1.25, 0.5], u, 50);
    const z = lerp(-1.6, 1.4, ease(tw(0, 1.3, lt))); place(jake, 2.2, 0.02, z, 0, JK); walk(jake, (t - 48.97) * 7, 0.35); jake.setExpr('happy');
    basket.visible = true; jake.hold(basket, 'R'); basket.position.set(0, -0.05, 0.12); basket.rotation.set(0, 0, 0); jake.armR.rotation.set(-1.2, 0, -0.1); jake.armL.rotation.set(-0.5, 0, 0.1); } },
  { s: 50.3, e: 51.26, f(lt, u, t) { room('house', [0, 4]); lightHouse(1.3, 0, 3.6, 3); line.visible = true; ppos(line, 0.5, 0, 6.6, Math.PI / 2);
    camW([1.8, 1.4, 1.2], [1.4, 1.45, 1.4], [0.5, 1.5, 5.2], [0.5, 1.5, 5.2], u, 46);
    place(jake, 0.5, 0.02, 5.3, Math.PI, JK); jake.setExpr('happy'); jake.armR.rotation.set(-2.7, 0, 0.1); jake.armL.rotation.set(-0.3, 0, -0.2); holdSockW(jake, 'R', [0, -0.29, 0], [0, Math.PI, 0], 0.4); jake.headG.rotation.z = Math.sin(t * 5) * 0.06;
    fx.sparkles(50.6, heldSock, { size: 0.6, color: '#ffffff', n: 12, life: 0.9 }); } },
  // 30. "And me?" Sam to camera
  { s: 51.26, e: 52.4, f(lt, u, t) { room('bed'); lightBed(1.2); camW([4.4, 1.55, 2.2], [4.1, 1.58, 1.9], [4.0, 1.5, -0.4], [4.0, 1.5, -0.4], u, 36);
    place(sam, 4.0, 0.02, -0.4, 0.0, SAM); sam.setExpr('smug'); sam.headG.rotation.z = lerp(0, 0.18, ease(tw(0, 0.5, lt))); sam.armL.rotation.z = -0.1; sam.armR.rotation.z = 0.1; } },
  // 31. "I found one tiny sock, still under my bed."
  { s: 52.4, e: 54.65, f(lt, u, t) { room('bed'); lightBed(1.2); camW([2.2, 0.4, -1.5], [2.7, 0.42, -1.9], [4.4, 0.05, -2.6], [4.4, 0.08, -2.6], u, 44);
    sockLie(tinySock, 4.4, -2.6, 0.7, 0, S0 * 0.62); smell(52.9, tinySock, { size: 0.6 });
    place(sam, 3.0, 0.02, -1.0, Math.PI / 2 + 0.2, SAM); sit(sam); sam.hips.position.y = 0.2; sam.setExpr('nervous'); sam.armR.rotation.set(-1.2, 0, -0.2); sam.headG.rotation.x = 0.4; } },
  // 32. "I checked, and it's mine." Sam holds it up
  { s: 54.65, e: 56.0, f(lt, u, t) { room('bed'); lightBed(1.2); camW([5.6, 1.5, 4.2], [5.4, 1.5, 3.8], [4.35, 1.45, 0.6], [4.35, 1.45, 0.6], u, 40);
    place(sam, 4.0, 0.02, 0.3, 0.0, SAM); sam.setExpr(lt > 0.7 ? 'nervous' : 'happy'); samSock(0.35, 0); sam.headG.rotation.x = 0.2; } },
  // 33. "...it's starting to wiggle": the legs kick in clear air
  { s: 56.0, e: 57.5, f(lt, u, t) { room('bed'); lightBed(1.2); camW([5.6, 1.5, 4.2], [5.4, 1.5, 3.8], [4.35, 1.45, 0.6], [4.35, 1.45, 0.6], u, 40);
    place(sam, 4.0, 0.02, 0.3, 0.0, SAM); sam.setExpr('shock'); const g = easeOutBack(tw(56.5, 56.9, t), 2.0); samSock(0.35 + 0.65 * g, Math.sin(t * 24) * 0.9 * tw(56.9, 57.0, t)); sam.headG.rotation.x = 0.15; } },
  // 34. loop tail: the room whites out, then lands on the hook (a sock marching at the lens)
  { s: 57.5, e: END, f(lt, u, t) { const hk = t - END;
    if (lt < 0.3) { room('bed'); lightBed(1.2); camW([5.4, 1.5, 3.8], [5.2, 1.6, 3.4], [4.35, 1.45, 0.6], [4.35, 1.7, 0.6], ease(lt / 0.3), 40); place(sam, 4.0, 0.02, 0.3, 0.0, SAM); sam.setExpr('shock'); samSock(1, Math.sin(t * 24) * 0.9); FLASH = ease(lt / 0.3); }
    else { hookScene(hk, END); const r = ease(tw(0.3, 0.62, lt)); camW([HOOK_CAM[0][0], HOOK_CAM[0][1] + 0.9 * (1 - r), HOOK_CAM[0][2] + 1.2 * (1 - r)], HOOK_CAM[0], [0.5, 0.15 + 0.5 * (1 - r), 1.2], [0.5, 0.15 + 0.5 * (1 - r), 1.2], 0, 48); FLASH = 1 - ease(tw(0.3, 0.62, lt)); } } },
];

/* the army on the stairs: pair j (two rows of ten) starts out of Jake's doorway at 20.0 + 0.4 j */
function army(t) {
  for (let i = 0; i < 20; i++) { const j = Math.floor(i / 2), side = i % 2 ? 1 : -1; const s = 1.9 * (t - (20.0 + 0.4 * j)); const z = -7.7 + s; if (z < -7.7) continue; if (z > 6.0) continue;
    sockAt(SOCKS[i], SX + side * 0.45, stairY(z), z, 0, S0, s * 5.5, 0.75); smell(20.8 + 0.4 * j, SOCKS[i], { size: 0.45, dur: 0.9 }); }
}
/* the queue at the washer: socks 0..19 in single file toward the door; the late ones slide in from the side */
function queue(t, mode, noSmell) {
  const clipDoor = mode; for (let i = 0; i < 20; i++) { const a = 28.5 + 0.09 * Math.max(0, i - 8); const w = i < 8 ? 1 : ease((t - a) / 0.7); if (w <= 0) continue; const x = QX + (1 - w) * -1.0;
    const march = t > 30.0 && t < 31.23; const ph = march ? t * 9 + i * 0.9 : (w < 1 ? t * 9 + i : 0);
    sockAt(SOCKS[i], x, 0.02, QZ(i), w < 1 ? Math.PI / 2 : Math.PI, S0, null); const u2 = SOCKS[i].userData;
    if (march || w < 1) { sockPose(SOCKS[i], ph, 0.7, 0.04); } else { u2.body.rotation.x = Math.sin(t * 3 + i * 1.3) * 0.04; u2.body.position.y = Math.abs(Math.sin(t * 2.2 + i)) * 0.015; }
    if (march) SOCKS[i].position.y += Math.abs(Math.sin(t * 9 + i * 0.9)) * 0.04; }
  if (!noSmell) { smell(29.0, SOCKS[0], { size: 0.7 }); smell(29.4, SOCKS[3], { size: 0.7 }); }
}
/* hop into the washer: one by one (the first 5 are single hops, then ten together, then the last five) */
const EN = [34.95, 35.3, 35.65, 36.0, 36.35, 36.9, 36.9, 36.9, 36.9, 36.9, 36.9, 36.9, 36.9, 36.9, 36.9, 37.45, 37.45, 37.45, 37.45, 37.45];
function hopQueue(t) {
  for (let i = 0; i < 20; i++) { const e = EN[i]; const dur = 0.5;
    if (t > e + dur) continue;
    /* slot: socks ahead that have gone in shift the rest forward */
    let q = i; for (let j = 0; j < i; j++) q -= ease((t - EN[j]) / 0.3);
    const z0 = QZ(Math.max(0, q));
    if (t < e) { sockAt(SOCKS[i], QX, 0.02, z0, Math.PI, S0, q === i ? null : t * 12, 0.6); SOCKS[i].userData.body.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.015; continue; }
    const k = (t - e) / dur, kk = ease(k), peak = 0.55 + 0.05 * (i % 5);
    const x = lerp(QX, LID_L[0], kk), z = lerp(z0, LID_L[2], kk), y = lerp(0.02, LID_L[1] - 0.02, kk) + Math.sin(k * Math.PI) * peak;
    const sc = S0 * lerp(1, 0.45, Math.max(0, (k - 0.6) / 0.4)); sockAt(SOCKS[i], x, y, z, Math.PI, sc, null); const sq = 1 + 0.25 * Math.sin(k * Math.PI * 2); SOCKS[i].userData.body.scale.set(1 / sq, sq, 1 / sq); SOCKS[i].userData.legA.rotation.x = 0.8; SOCKS[i].userData.legB.rotation.x = -0.8;
    if (k > 0.97) SOCKS[i].visible = false; }
}
