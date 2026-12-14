// ---------- Ep 22: Moon Friday (every shot is a pure function of t) ----------
KEY = new Set(['MOON', 'DOWN', 'FRIDAY', 'DOGS', 'GRANDPA', 'CHECKERS', 'AVA', 'BEST', 'TAG', 'ONCE', 'ME', 'BALL', 'BAKERY', 'SCHOOL', 'BRIDGE', 'FAST', 'FASTER', 'WATCH', 'SCORE', 'ZAGGED', 'PARK', 'QUIET', 'TREE', 'DARK', 'FLASHLIGHTS', 'PUSHED', 'SANG', 'WORKED', 'IDEA', 'IT', 'HOME', 'NEVER', 'GLOWING', 'ALL', 'GLOWING,']);
const END = 59.46;
const KID = 0.8, SWK = 0.16, RDY = 0.1, GP = 0.03, HZ = 60;
HANDHELD = 1;
const specials = [];

// ---- town prep ----
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
/* the long sidewalks are cut open where the creek and bridge are (z 93 to 107) */
for (const o of town.children.filter(o => o.geometry && o.geometry.parameters && o.geometry.parameters.depth === 120)) { o.visible = false; const x = o.position.x;
  box(3.6, 0.16, 74, '#d8d1c3', x, 0.08, 56, town, { sharp: true }).castShadow = false; box(3.6, 0.16, 33, '#d8d1c3', x, 0.08, 123.5, town, { sharp: true }).castShadow = false; }
streetHouses[12].visible = false; streetHouses[13].visible = false; /* z 96 both sides: the creek runs through */
function clearTrees(x, z, r) { for (const o of town.children) { if (Math.abs(o.position.y) < 0.01 && Math.abs(o.position.x) > 17 && Math.hypot(o.position.x - x, o.position.z - z) < r) o.visible = false; } }
clearTrees(-9, 126, 30);
function clearLot(i) { const h = streetHouses[i]; h.visible = false; const x = h.position.x, z = h.position.z; const sx = Math.sign(x);
  for (const o of town.children) { if (Math.abs(o.position.y) < 0.01 && Math.abs(o.position.x - sx * 7.9) < 0.05 && (Math.abs(o.position.z - (z - 2.6)) < 0.05 || Math.abs(o.position.z - (z + 3.2)) < 0.05)) o.visible = false; } }

// ---- helpers ----
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (lt, a, b) => clamp((lt - a) / (b - a));
const faceTo = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function run(c, ph, amt = 0.95) { walk(c, ph, amt); c.hips.rotation.x = 0.14; c.armL.rotation.x = -1.2 + Math.sin(ph) * 0.5; c.armR.rotation.x = -1.2 - Math.sin(ph) * 0.5; c.armL.rotation.z = -0.15; c.armR.rotation.z = 0.15; }
function cheer(c, t, i = 0, hop = 0.12) { c.setExpr(i % 3 ? 'happy' : 'grin'); armsUp(c, t + i, 1.1); c.g.position.y += Math.abs(Math.sin(t * 7 + i * 1.9)) * hop; }
const gy = x => Math.abs(x) > 3.5 && Math.abs(x) < 7.3 ? SWK : RDY;

// ===================== the moon: a big glowing friendly ball =====================
const MR = 1.3;
const moonG = new THREE.Group(); scene.add(moonG); moonG.visible = false; specials.push(moonG);
const moonBodyTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fff3c4'; g.fillRect(0, 0, 1024, 512); const r = rng(22);
  for (let i = 0; i < 46; i++) { const x = r() * 1024, y = 60 + r() * 392, s = 10 + r() * 34; g.fillStyle = 'rgba(190,170,110,0.42)'; g.beginPath(); g.ellipse(x, y, s, s * 0.9, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,225,0.5)'; g.beginPath(); g.ellipse(x - s * 0.12, y - s * 0.12, s * 0.7, s * 0.62, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const moonBody = new THREE.Mesh(new THREE.SphereGeometry(MR, 40, 28), new THREE.MeshStandardMaterial({ color: 0xffffff, map: moonBodyTex, emissive: 0xffe9a6, emissiveMap: moonBodyTex, emissiveIntensity: 1.15, roughness: 0.9, fog: false }));
moonBody.castShadow = false; moonG.add(moonBody);
const MFACE = {};
function moonFaceTex(ex) { if (MFACE[ex]) return MFACE[ex]; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
  const cx = 256, cy = 250, ink = '#4a3320', dx = 66;
  const eye = (x, r, py = 0) => { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.ellipse(x, cy - 14, r, r * 1.2, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x + py, cy - 10, r * 0.55, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + py + r * 0.18, cy - 18, r * 0.2, 0, 7); g.fill(); };
  const arcEye = (x, up) => { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.arc(x, cy - 10, 26, up ? Math.PI * 1.1 : Math.PI * 0.1 * -1, up ? Math.PI * 1.9 : Math.PI * 1.1 * 0 + Math.PI * 0.9); g.stroke(); };
  g.fillStyle = 'rgba(255,120,120,0.5)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 112, cy + 36, 28, 17, 0, 0, 7); g.fill(); }
  if (ex === 'happy') { eye(cx - dx, 25); eye(cx + dx, 25); g.fillStyle = '#7a1f1f'; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 62, cy + 40); g.quadraticCurveTo(cx, cy + 130, cx + 62, cy + 40); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(cx, cy + 84, 28, 15, 0, 0, 7); g.fill(); }
  else if (ex === 'laugh') { arcEye(cx - dx, true); arcEye(cx + dx, true); g.fillStyle = '#7a1f1f'; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 74, cy + 30); g.quadraticCurveTo(cx, cy + 150, cx + 74, cy + 30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(cx, cy + 92, 34, 18, 0, 0, 7); g.fill(); }
  else if (ex === 'oops') { eye(cx - dx, 30, 6); eye(cx + dx, 30, 6); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 8; i++) { const x = cx - 52 + i * 13, y = cy + 78 + (i % 2 ? -9 : 9); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#7fd4ff'; g.beginPath(); g.ellipse(cx + 150, cy - 70, 11, 18, 0, 0, 7); g.fill(); }
  else if (ex === 'sad') { eye(cx - dx, 24, 0); eye(cx + dx, 24, 0); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 40, cy + 100); g.quadraticCurveTo(cx, cy + 62, cx + 40, cy + 100); g.stroke(); g.beginPath(); g.moveTo(cx - 100, cy - 70); g.lineTo(cx - 36, cy - 50); g.moveTo(cx + 100, cy - 70); g.lineTo(cx + 36, cy - 50); g.stroke(); }
  else if (ex === 'wink') { arcEye(cx - dx, true); eye(cx + dx, 25); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 56, cy + 52); g.quadraticCurveTo(cx, cy + 110, cx + 56, cy + 44); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(cx + 34, cy + 86, 22, 14, 0.3, 0, 7); g.fill(); }
  else { eye(cx - dx, 28); eye(cx + dx, 28); g.fillStyle = '#7a1f1f'; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.ellipse(cx, cy + 78, 24, 30, 0, 0, 7); g.fill(); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return MFACE[ex] = t; }
const moonFaceMat = new THREE.MeshBasicMaterial({ map: moonFaceTex('happy'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false });
const moonFace = new THREE.Mesh(new THREE.SphereGeometry(MR * 1.012, 40, 28), moonFaceMat); moonG.add(moonFace);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, 'rgba(255,240,190,0.9)'); r.addColorStop(0.35, 'rgba(255,225,150,0.35)'); r.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0.5 })); moonHalo.scale.set(8, 8, 1); moonG.add(moonHalo);
const moonLight = new THREE.PointLight(0xfff0c8, 0, 0, 2); scene.add(moonLight);
const BASEQ = new THREE.Quaternion().setFromAxisAngle(V([0, 0, 1]), Math.PI / 2), _q = new THREE.Quaternion(), _ax = new THREE.Vector3();
/* o: expr, roll [hx, hz, dist], face [x,y,z] (default: the camera), glow 0..1.5, sq [sx, sy, sz] */
function moon3(x, y, z, o = {}) {
  moonG.visible = true; moonG.position.set(x, y, z); const sq = o.sq || [1, 1, 1]; moonG.scale.set(sq[0], sq[1], sq[2]);
  const gl = o.glow === undefined ? 1 : o.glow; moonBody.material.emissiveIntensity = 0.12 + 0.52 * clamp(gl, 0, 1.2); moonHalo.material.opacity = 0.26 * clamp(gl, 0, 1.2);
  moonLight.position.set(x, y + 0.3, z); moonLight.intensity = (o.light === undefined ? 70 : o.light) * gl;
  if (o.roll) { _ax.set(o.roll[1], 0, -o.roll[0]); _q.setFromAxisAngle(_ax, o.roll[2] / MR); moonBody.quaternion.copy(_q).multiply(BASEQ); } else moonBody.quaternion.copy(BASEQ);
  moonFaceMat.map = moonFaceTex(o.expr || 'happy'); moonG.updateMatrixWorld(true);
  const f = o.face; if (f) moonFace.lookAt(f[0], f[1], f[2]); else moonFace.lookAt(camera.position.x, camera.position.y, camera.position.z);
  if (o.faceTilt) moonFace.rotateZ(o.faceTilt);
}
/* bouncing height + squash: returns [y, sq] ; P = period, H = peak height above resting */
function bounce(t, t0, P, H, g0 = RDY) { const u = (((t - t0) / P) % 1 + 1) % 1, tc = Math.min(u, 1 - u) * P, k = clamp(1 - tc / 0.07); const sy = 1 - 0.2 * k, sxz = 1 + 0.1 * k; return { y: g0 + MR * sy + 4 * H * u * (1 - u), sq: [sxz, sy, sxz] }; }
const MOONY = (g0) => g0 + MR;

// ===================== night / dark environment =====================
const DKT = [36.95, 37.4, 48.25, 48.8];
const darkAt = t => sm(DKT[0], DKT[1], t) * (1 - sm(DKT[2], DKT[3], t));
const moonGlowAt = t => t < 35.8 ? 1 : t < 37.1 ? lerp(1, 0.12, sm(35.8, 37.1, t)) : t < 48.25 ? 0.12 : 1.15;
let CURDARK = 0;
function nightEnv(fx_, t) { setTOD('night', V(fx_)); const d = t === undefined ? 0 : darkAt(t); CURDARK = d;
  hemi.intensity = lerp(1.05, 0.1, d); sun.intensity = lerp(1.4, 0.06, d); winMat.emissiveIntensity = lampMat.emissiveIntensity = lerp(1.4, 0, d); camKey.intensity = lerp(1.3, 0.6, d); BLOOM = 1;
  scene.fog.color.set(d > 0.5 ? 0x090d22 : 0x18204a); return d; }
function morningEnv(f) { setTOD('morning', V(f)); CURDARK = 0; }

// ===================== flashlights (real spot lights follow the first three) =====================
const spots = []; for (let i = 0; i < 3; i++) { const s = new THREE.SpotLight(0xfff2c8, 0, 30, 0.38, 0.5, 1.6); scene.add(s); scene.add(s.target); spots.push(s); }
const FLP = []; for (let i = 0; i < 14; i++) { const g = new THREE.Group(); box(0.1, 0.1, 0.34, '#33363d', 0, 0, 0, g); box(0.15, 0.15, 0.1, '#2a2c33', 0, 0, 0.2, g); box(0.13, 0.13, 0.04, '#fffbe0', 0, 0, 0.26, g).material = new THREE.MeshBasicMaterial({ color: 0xfffbe0 });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6.5, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff4c0, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.rotation.x = -Math.PI / 2; beam.position.z = 3.5; beam.name = 'beam'; g.add(beam); g.userData.beam = beam; FLP.push(g); }
const FLUSE = []; /* {prop, aim, c} for this frame */
function flashlight(c, aim, side = 'R', idx = FLUSE.length, lit = 1) { const p = FLP[idx % FLP.length]; c.hold(p, side); p.position.set(0, -0.05, 0.08); p.rotation.set(0, 0, 0); p.visible = true; p.userData.beam.visible = lit > 0; FLUSE.push({ p, aim: V(aim), lit }); return p; }
function placeFlashlights() { camera.updateMatrixWorld();
  FLUSE.forEach((f, i) => { f.p.parent.updateWorldMatrix(true, false); f.p.lookAt(f.aim.x, f.aim.y, f.aim.z); f.p.updateWorldMatrix(true, false); if (i < 3 && f.lit) { const s = spots[i]; f.p.getWorldPosition(s.position); s.target.position.copy(f.aim); s.intensity = 260 * f.lit; } }); }

// ===================== cast =====================
const ava = makeChar({ name: 'Ava', shirt: '#2ec4b6', sleeve: '#2ec4b6', pants: '#3d5a80', hair: '#3b2314', hairStyle: 'bun', expr: 'grin', skin: '#e0ac69', shoes: '#ffffff' });
const grandpa = makeChar({ name: 'Grandpa', shirt: '#8d6e63', sleeve: '#8d6e63', pants: '#4a4e69', hair: '#dcdcdc', hairStyle: 'neat', glasses: true, expr: 'smile', skin: '#f3c79f', shoes: '#4a3a2a' });
const mayor = makeChar({ name: 'Mayor', shirt: '#7b2d26', sleeve: '#7b2d26', pants: '#2c2f4a', hat: 'tophat', sash: '#f1c40f', hair: '#3b2b20', expr: 'smile', skin: '#c68642', shoes: '#1d1d1d' });
const avaSh = makeChar({ name: 'AvaShadow', shirt: '#ffffff', pants: '#ffffff', hair: '#ffffff', hairStyle: 'bun', skin: '#ffffff' });
const shadowMat = new THREE.MeshBasicMaterial({ color: 0xfff2a0, fog: false, toneMapped: false });
avaSh.g.traverse(m => { if (m.isMesh) { m.material = shadowMat; m.castShadow = false; m.receiveShadow = false; } });
specials.push(avaSh.g);

// ===================== props and sets =====================
function postSign(txt, w, h, opts, hy = 3.2) { const g = new THREE.Group(); const s = sign(txt, w, h, opts); s.material.emissive = new THREE.Color(0xffffff); s.material.emissiveMap = s.material.map; s.material.emissiveIntensity = 0.45; s.position.set(0, hy, 0.08); g.add(s); for (const x of [-(w / 2 - 0.1), w / 2 - 0.1]) box(0.12, hy + h / 2, 0.12, '#5b3a1e', x, (hy + h / 2) / 2, 0, g); scene.add(g); g.visible = false; specials.push(g); return g; }
const SETS = [];
function newSet() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); SETS.push(g); return g; }
function show(...a) { for (const g of a) g.visible = true; }

/* ---- the hill (north-west of the plaza) ---- */
const hill = newSet(); const HC = [-9, -9], HR = 9.5, HH = 4.2;
{ const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4f9a4c', map: noiseTex('#4f9a4c', ['#58a553', '#468e45', '#62ad58'], 128, 4, 4), roughness: 0.95, emissive: 0x0a1a0a, emissiveIntensity: 0.4 })); m.scale.set(HR, HH, HR); m.position.set(HC[0], 0, HC[1]); m.receiveShadow = true; hill.add(m);
  const tr = inst('tree_pine', 4); tr.position.set(HC[0] - 3.5, HH * 0.78, HC[1] - 3.0); hill.add(tr); }
const hillY = (x, z) => { const d = Math.hypot(x - HC[0], z - HC[1]) / HR; return d >= 1 ? 0 : HH * Math.sqrt(1 - d * d); };

/* ---- dogs ---- */
function makeDog(col, ear) { const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  box(0.5, 0.42, 0.95, col, 0, 0.62, 0, body); const head = new THREE.Group(); head.position.set(0, 0.92, 0.5); body.add(head); box(0.4, 0.36, 0.4, col, 0, 0, 0, head); box(0.22, 0.17, 0.24, '#f3e6d0', 0, -0.07, 0.26, head); box(0.07, 0.06, 0.05, '#222', 0, -0.0, 0.39, head);
  for (const s of [-1, 1]) { box(0.1, 0.22, 0.16, ear, s * 0.24, 0.08, -0.04, head); box(0.05, 0.05, 0.03, '#111', s * 0.1, 0.07, 0.205, head); }
  const tail = new THREE.Group(); tail.position.set(0, 0.8, -0.48); body.add(tail); box(0.1, 0.1, 0.4, col, 0, 0.1, -0.18, tail);
  const legs = [[-0.17, 0.4], [0.17, 0.4], [-0.17, -0.38], [0.17, -0.38]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.45, z); g.add(l); box(0.13, 0.45, 0.14, col, 0, -0.22, 0, l); box(0.15, 0.05, 0.2, '#f3e6d0', 0, -0.44, 0.03, l); return l; });
  scene.add(g); g.visible = false; specials.push(g); return { g, body, head, tail, legs, S: 1.0 }; }
const dogs = [makeDog('#b5651d', '#7a4410'), makeDog('#e8d5b0', '#b59a6a'), makeDog('#4a3a30', '#2a1f1a')];
function dogAt(d, x, y, z, ry, ph = 0, amt = 0.8, wag = 0, s = 1.15) { d.g.visible = true; d.g.position.set(x, y, z); d.g.rotation.y = ry; d.g.scale.setScalar(s); const a = Math.sin(ph) * amt; d.legs[0].rotation.x = a; d.legs[3].rotation.x = a; d.legs[1].rotation.x = -a; d.legs[2].rotation.x = -a; d.body.position.y = amt > 0.3 ? Math.abs(Math.sin(ph)) * 0.12 : 0; d.tail.rotation.y = Math.sin(wag * 14) * 0.7; d.tail.rotation.x = -0.4; d.head.rotation.set(0, 0, 0); }
function dogReset() { for (const d of dogs) { d.body.position.y = 0; d.head.rotation.set(0, 0, 0); d.body.rotation.set(0, 0, 0); } }

/* ---- bowling: lane + pins ---- */
const bowl = newSet(); const PINS = [];
{ box(2.0, 0.06, 15, '#d9a86b', 0, 0.06, 0, bowl, { sharp: true }); for (const s of [-1, 1]) box(0.5, 0.08, 15, '#4a4a55', s * 1.25, 0.06, 0, bowl, { sharp: true });
  const pm = mat('#fafafa', { roughness: 0.4 }), rm = mat('#d62839');
  for (let i = 0; i < 10; i++) { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.62, 12), pm); b.position.y = 0.31; p.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), pm); h.position.y = 0.72; p.add(h); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.07, 12), rm); st.position.y = 0.55; p.add(st); p.scale.setScalar(1.35); p.traverse(m => { if (m.isMesh) m.castShadow = true; }); bowl.add(p); PINS.push(p); } }
const PINPOS = []; { let k = 0; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) { PINPOS.push([(c - r / 2) * 0.62, -5.0 - r * 0.55]); k++; } }
/* pin i after the strike at th (lane-local; the lane runs along z, pins at the -z end) */
function pinsAt(th, t) { const dt = t - th; PINS.forEach((p, i) => { const [x0, z0] = PINPOS[i]; p.visible = true; if (dt <= 0) { p.position.set(x0, 0.06, z0); p.rotation.set(0, 0, 0); return; }
    const a = i * 2.399, sp = 2.2 + (i % 4) * 1.1, vx = Math.cos(a) * sp * 0.7, vz = -Math.abs(Math.sin(a)) * sp - 1.2, vy = 4 + (i % 3) * 1.6; const kd = 1 - Math.exp(-dt * 2.2);
    let y = 0.06 + vy * dt - 4.9 * dt * dt; const hit = y <= 0.06; if (hit) y = 0.1; p.position.set(x0 + vx * kd / 2.2 + 0, y, z0 + vz * kd / 2.2); p.rotation.set(Math.sin(i) * 6 * Math.min(dt, 0.5) + (hit ? 1.4 : 0), 0, Math.cos(i) * 6 * Math.min(dt, 0.5) + (hit ? Math.sin(i) : 0)); }); }
function pinsReset() { for (const p of PINS) p.visible = true; }

/* ---- checkers table ---- */
const chk = newSet(); const CKP = [];
{ const tm = mat('#8a5a34'); box(1.5, 0.08, 1.5, tm, 0, 0.93, 0, chk); for (const [x, z] of [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]]) box(0.12, 0.9, 0.12, tm, x, 0.45, z, chk);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2a2a30' : '#f0e0c0'; g.fillRect(x * 32, y * 32, 32, 32); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const bd = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); bd.rotation.x = -Math.PI / 2; bd.position.y = 0.975; bd.receiveShadow = true; chk.add(bd);
  for (let i = 0; i < 14; i++) { const red = i < 7; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), mat(red ? '#d62839' : '#f4f4f4')); const cx = (i % 7) * 0.3 - 0.45 + ((i % 2) ? 0.15 : 0), cz = (red ? -1 : 1) * (0.33 + 0.15 * Math.floor((i % 7) / 3.5)); d.position.set(Math.max(-0.5, Math.min(0.5, cx)), 0.995, cz); d.castShadow = true; chk.add(d); CKP.push(d); } }

/* ---- bakery (right of the street, z 52) ---- */
clearLot(5);
const bakery = newSet();
{ const bs = postSign(['BAKERY'], 2.6, 0.9, { w: 600, h: 210, bg: '#e8d5b0', fg: '#6a3a1a', size: 130, border: '#8a5a34' }, 3.4); scene.remove(bs); bakery.add(bs); specials.pop(); bs.position.set(7.2, SWK, 54.2); bs.rotation.y = -Math.PI / 2; bs.visible = true; bakery.userData.sign = bs;
  const shop = new THREE.Group(); shop.position.set(10.2, 0, 52); bakery.add(shop); box(3.6, 3.4, 5.2, '#e9c9a0', 0.0, 1.7, 0, shop); box(0.1, 2.0, 1.6, '#ffe7a0', -1.82, 1.7, 0, shop).material = winMat;
  box(3.8, 0.4, 5.4, '#a0522d', 0, 3.5, 0, shop);
  for (let i = 0; i < 6; i++) { const aw = box(1.4, 0.07, 0.8, i % 2 ? '#ffffff' : '#d62839', -2.3, 2.9, -2.0 + i * 0.8, shop); aw.rotation.z = 0.28; }
  box(0.8, 1.0, 2.6, '#a37b52', 6.4, SWK + 0.5, 51.4, bakery); }

/* ---- school (left of the street, z 74) ---- */
clearLot(8);
const school = newSet();
{ const ss = postSign(['SCHOOL'], 2.6, 0.9, { w: 600, h: 210, bg: '#2f5fa8', fg: '#ffffff', size: 125, border: '#ffffff' }, 3.4); scene.remove(ss); school.add(ss); specials.pop(); ss.position.set(-7.2, SWK, 70.8); ss.rotation.y = Math.PI / 2; ss.visible = true; school.userData.sign = ss;
  const b = new THREE.Group(); b.position.set(-11.5, 0, 74); school.add(b); box(5, 4.4, 9, '#c0504d', 0, 2.2, 0, b); box(5.4, 0.5, 9.4, '#7a3030', 0, 4.6, 0, b); box(1.4, 2.4, 0.2, '#f1e3b8', 2.55, 1.3, 0, b); box(0.1, 1.6, 1.4, '#ffe7a0', 2.55, 3.0, -2.8, b).material = winMat; box(0.1, 1.6, 1.4, '#ffe7a0', 2.55, 3.0, 2.8, b).material = winMat;
  for (let i = 0; i < 8; i++) box(0.08, 0.7, 0.08, '#ffffff', -7.9, 0.45, 69.4 + i * 1.2, school); box(0.06, 0.08, 9, '#ffffff', -7.9, 0.7, 73.5, school); }

/* ---- the creek and the bridge (z 96 to 106) ---- */
const bridge = newSet(); const BZ = [99.5, 103.5], BH = 0.9;
const bridgeY = z => z < 96.2 || z > 106.8 ? 0 : z < 99.2 ? BH * sm(96.2, 99.2, z) * 1 : z <= 103.8 ? BH : BH * (1 - sm(103.8, 106.8, z));
{ const wm = new THREE.MeshStandardMaterial({ color: '#4aa3df', roughness: 0.25, emissive: 0x0a2a4a, emissiveIntensity: 0.5 }); const w = new THREE.Mesh(new THREE.BoxGeometry(120, 0.12, 4.2), wm); w.position.set(0, 0.1, 101.5); bridge.add(w);
  const wd = mat('#8a5a34'); box(14.4, 0.3, 4.8, wd, 0, BH - 0.15, 101.5, bridge, { sharp: true });
  for (const [z0, z1, dir] of [[96.2, 99.2, 1], [103.8, 106.8, -1]]) { const L = Math.hypot(3, BH); const r = box(14.4, 0.3, L, wd, 0, BH / 2 - 0.1, (z0 + z1) / 2, bridge, { sharp: true }); r.rotation.x = -dir * Math.atan2(BH, 3) * 1; r.rotation.x = Math.atan2(BH, 3) * (dir > 0 ? -1 : 1) * -1; r.rotation.x = dir > 0 ? -Math.atan2(BH, 3) : Math.atan2(BH, 3); }
  for (const s of [-1, 1]) { box(0.14, 0.9, 12.5, '#a0764a', s * 7.0, BH + 0.5, 101.5, bridge, { sharp: true }); for (let i = 0; i < 6; i++) box(0.16, 1.1, 0.16, '#6b4a2a', s * 7.0, BH + 0.4, 96.6 + i * 1.82 + 0.1, bridge); } }

/* ---- the old oak (park, z 126) with the fork that catches the moon ---- */
const TX = -8, TZ = 126, MY = 8.6, FORK = 6.2, FA = 38 * Math.PI / 180;
const oak = newSet();
{ const bark = mat('#6b4a2a'), leaf = mat('#3f9a48', { emissive: 0x0c2410, emissiveIntensity: 0.4 }), leaf2 = mat('#2e7d3a', { emissive: 0x0a1c0e, emissiveIntensity: 0.4 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, FORK + 0.3, 12), bark); tr.position.set(TX, (FORK + 0.3) / 2, TZ); tr.castShadow = true; oak.add(tr);
  const br = (x0, y0, x1, y1, r0, r1, z0 = 0, z1 = 0, par = oak) => { const a = V([x1 - x0, y1 - y0, z1 - z0]), L = a.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 8), bark); m.position.set(TX + (x0 + x1) / 2, (y0 + y1) / 2, TZ + (z0 + z1) / 2); m.quaternion.setFromUnitVectors(V([0, 1, 0]), a.normalize()); m.castShadow = true; par.add(m); };
  for (const s of [-1, 1]) br(s * 0.3, FORK - 0.1, s * (0.3 + Math.sin(FA) * 6.5), FORK - 0.1 + Math.cos(FA) * 6.5, 0.55, 0.34);
  br(0, FORK - 0.4, -0.3, 10.4, 0.5, 0.3, 0.2, 3.8); br(0, FORK - 0.6, 3.6, 8.6, 0.45, 0.3, 0.2, -0.6); br(0, FORK - 0.6, -3.6, 8.8, 0.45, 0.3, 0.2, -0.8);
  br(-1.15, 7.4, -0.55, 7.4, 0.2, 0.16, 0, -1.7); /* the stub the rope ladder hangs from */
  const blob = (x, y, z, r, m = leaf) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); s.position.set(TX + x, y, TZ + z); s.castShadow = true; s.receiveShadow = true; oak.add(s); };
  blob(-5.6, 11.4, 1.0, 2.4); blob(5.4, 11.6, 1.0, 2.5, leaf2); blob(-3.2, 13.8, 1.8, 2.6, leaf2); blob(3.6, 14.0, 2.0, 2.5); blob(0, 13.0, 3.4, 3.0); blob(0, 10.4, 4.4, 2.4, leaf2); blob(-6.6, 9.4, 0.4, 2.0); blob(6.7, 9.6, 0.6, 2.0, leaf2); blob(-2.0, 15.6, 2.6, 2.2); blob(2.6, 15.2, 2.8, 2.1, leaf2); blob(-7.2, 7.8, -0.8, 1.7); blob(7.4, 8.0, -0.8, 1.8, leaf2);
  blob(-1.5, 6.4, -3.4, 1.5); blob(3.6, 8.2, -1.2, 1.2, leaf2); blob(-3.6, 8.6, -1.4, 1.2); }
const ladder = newSet(); const LDX = TX - 0.55, LDZ = TZ - 1.7;
{ const lm = mat('#b07a44'); for (const s of [-1, 1]) box(0.06, 7.1, 0.06, '#8a6a3a', LDX + s * 0.32, 3.85, LDZ, ladder, { sharp: true });
  for (let i = 0; i < 16; i++) box(0.7, 0.06, 0.08, lm, LDX, 0.45 + i * 0.44, LDZ, ladder, { sharp: true }); }

/* ---- scoreboard Grandpa keeps ---- */
const scoreB = newSet();
{ const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d'); g.fillStyle = '#2e5a3a'; g.fillRect(0, 0, 512, 360); g.strokeStyle = '#e8d5b0'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 344); g.beginPath(); g.moveTo(256, 20); g.lineTo(256, 340); g.stroke();
  g.fillStyle = '#ffe9a6'; g.beginPath(); g.arc(128, 62, 34, 0, 7); g.fill(); g.fillStyle = '#2ec4b6'; g.beginPath(); g.arc(384, 62, 34, 0, 7); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.lineCap = 'round'; const tally = (x0, n) => { for (let i = 0; i < n; i++) { const gx = x0 + (i % 5) * 34 + 12, gy0 = 130 + Math.floor(i / 5) * 78; if (i % 5 === 4) { g.beginPath(); g.moveTo(x0 + 6, gy0 + 54); g.lineTo(x0 + 146, gy0 + 6); g.stroke(); } else { g.beginPath(); g.moveTo(gx, gy0); g.lineTo(gx, gy0 + 58); g.stroke(); } } };
  tally(34, 9); tally(290, 12);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const bd = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.55), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 })); bd.position.set(0, 2.3, 0); scoreB.add(bd);
  for (const x of [-0.9, 0.9]) box(0.12, 2.4, 0.12, '#5b3a1e', x, 1.2, -0.1, scoreB); }
const clip = new THREE.Group(); { box(0.5, 0.7, 0.05, '#c9a36a', 0, 0.0, 0, clip); box(0.42, 0.6, 0.02, '#ffffff', 0, 0, 0.03, clip); box(0.3, 0.04, 0.02, '#888', 0, 0.12, 0.05, clip); box(0.3, 0.04, 0.02, '#888', 0, -0.05, 0.05, clip); }
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), mat('#c9a36a')); scene.add(rope); rope.visible = false; specials.push(rope);
function ropeBetween(a, b) { rope.visible = true; const d = V([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), L = d.length(); rope.scale.set(1, L, 1); rope.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); rope.quaternion.setFromUnitVectors(V([0, 1, 0]), d.normalize()); }

/* ---- Ava's front door (left house at z 85) ---- */
const home = newSet(); const HDX = -7.72, HDZ = 85;
{ box(0.1, 2.6, 1.5, '#c0392b', HDX, 1.3, HDZ, home); box(0.14, 2.8, 0.16, '#f1e3b8', HDX + 0.02, 1.4, HDZ - 0.85, home); box(0.14, 2.8, 0.16, '#f1e3b8', HDX + 0.02, 1.4, HDZ + 0.85, home); box(0.14, 0.16, 1.9, '#f1e3b8', HDX + 0.02, 2.75, HDZ, home); box(0.08, 0.12, 0.12, '#f1c40f', HDX + 0.08, 1.2, HDZ + 0.5, home);
  box(0.5, 0.12, 2.0, '#b8b2a4', HDX + 0.3, 0.12, HDZ, home); box(0.1, 0.9, 0.9, '#ffe7a0', HDX, 1.9, HDZ - 3.0, home).material = winMat; }
const wallB = newSet(); /* a plain wall for the morning shadow shots */
{ box(0.4, 5.2, 14, '#e8d9b8', 0, 2.6, 0, wallB); }

// ===================== frame reset and per-frame lights =====================
function frameReset(t) {
  FLASH = 0; HANDHELD = clamp(t / 0.4) * clamp((END - t) / 0.4); FLUSE.length = 0; for (const p of FLP) p.visible = false; for (const s of spots) s.intensity = 0; moonLight.intensity = 0; moonG.visible = false;
  dogReset(); pinsReset(); rope.visible = false;
  for (const c of [ava, grandpa, mayor, avaSh]) c.g.visible = false;
}
function afterShot(t) { moon.visible = false; sunDisk.visible = false; placeFlashlights();
  /* hide crowd members that would sit inside the lens */
  for (const k of crowd) if (k.g.visible && k.g.position.distanceTo(camera.position) < 1.3) k.g.visible = false; }
const wp = new THREE.Vector3();

// ===================== the hook (also the loop tail): the moon bounces down the street after Ava =====================
const HOOKC = hk => { const e = clamp(hk / 1.5); return [[0.5, 1.45, HZ - 8 - 3.3 * hk], [0.2, 1.1, HZ - 1 - 3.3 * hk + 7.0 + 0 * e]]; };
function hookScene(hk) {
  nightEnv([0, 0, HZ]);
  const mz = HZ + 3.5 - 4.4 * hk, b = bounce(hk, 0.2, 0.62, 1.3, RDY);
  moon3(0.0, b.y, mz, { expr: 'laugh', roll: [0, -1, 4.4 * (hk + 5)], sq: b.sq, glow: 1.05 });
  const az = mz - 3.9, ph = hk * 14; place(ava, -0.5, RDY, az, Math.PI, KID); run(ava, ph); ava.setExpr('grin'); ava.g.position.y += Math.abs(Math.sin(ph)) * 0.05; ava.headG.rotation.y = 0.0;
  dogAt(dogs[0], 1.9, RDY, az + 1.2, Math.PI, hk * 16, 0.9, hk, 1.1);
  for (let i = 0; i < 4; i++) { const k = crowd[i], x = (i % 2 ? 1 : -1) * (4.7 + (i >> 1) * 1.1), z = mz - 2.0 - i * 1.9; place(k, x, SWK, z, i % 2 ? -Math.PI / 2 : Math.PI / 2); k.setExpr('happy'); k.armL.rotation.z = -0.9; k.armR.rotation.z = 0.9; }
}

// ===================== window lights on the street houses (they go dark with the town) =====================
for (const h of streetHouses) { if (!h.visible) continue; const sx = Math.sign(h.position.x); for (const dz of [-1.5, 1.5]) { const w = box(0.06, 0.9, 0.8, '#ffe7a0', sx * 7.78, 2.1, h.position.z + dz, town); w.material = winMat; w.castShadow = false; } }

// ===================== shared staging =====================
const TC = [TX, TZ];
const crowdRing = (t, i0, n, cx, cz, r0, r1, a0, a1, faceIn = true, y = RDY, fn = null) => { for (let i = 0; i < n; i++) { const k = crowd[i0 + i], a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0), r = lerp(r0, r1, ((i * 7) % 5) / 4), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; place(k, x, y, z, Math.atan2(cx - x, cz - z)); if (fn) fn(k, i); } };
function treeMoon(t, o = {}) { const gl = moonGlowAt(t), wob = o.wob === undefined ? 1 : o.wob; const s = Math.sin(t * 7) * 0.012 * wob;
  moon3(TX, MY + (o.dy || 0), TZ, { expr: o.expr || (t < 35.8 ? 'oops' : t < 48.2 ? 'sad' : 'laugh'), glow: gl, sq: o.sq || [1 + s, 1 - s, 1 + s], face: o.face, light: o.light }); }
/* people in the park for the stuck-moon scenes */
function parkCrowd(t, face, dark, sets = 8) {
  const A = [[-3.6, 119.6, 'n'], [-1.4, 121.5, 'n'], [1.4, 123.6, 'n'], [-5.4, 117.8, 'n'], [-12.3, 122.5, 'n'], [-14.0, 125.0, 'n'], [-15.0, 128.5, 'n'], [-1.4, 127.0, 'n'], [-3.0, 130.6, 'n'], [-13.0, 131.5, 'n'], [-8.5, 132.0, 'n'], [-4.6, 127.0, 'n']];
  for (let i = 0; i < Math.min(sets, A.length); i++) { const k = crowd[20 + i], [x, z] = A[i]; place(k, x, gy(x) === SWK && Math.abs(x) < 7.3 ? SWK : 0.0, z, Math.atan2(TX - x, TZ - z)); k.setExpr('nervous'); lookUp(k, 0.5); k.armR.rotation.x = -0.2; if (dark) flashlight(k, [TX, MY, TZ], 'R'); } }

// ===================== SHOTS =====================
const PUNCH = [2.45, 16.5, 32.0, 48.3];
const SHOTS = [
  // 1. HOOK
  { s: 0, e: 1.5, f(lt, u, t) { const c = HOOKC(t); cam(c[0], c[0], c[1], c[1], 0, 46); DOF = 0.4; hookScene(t); } },
  // 2. "the moon comes down every Friday night, to play." it drops out of the sky into the plaza
  { s: 1.5, e: 3.78, f(lt, u, t) { nightEnv([0, 0, 9], t); DOF = 0.4; const fall = clamp((t - 1.5) / 0.95); let y, sq = [1, 1, 1];
    if (fall < 1) y = RDY + MR + 34 * (1 - fall * fall); else { const b = t < 3.3 ? bounce(t, 2.45, 0.85, 2.4, GP) : bounce(t, 3.3, 0.55, 0.7, GP); y = b.y; sq = b.sq; }
    moon3(0, y, 9, { expr: fall < 1 ? 'happy' : 'laugh', sq, glow: 1.0, roll: [0, 1, t * 0.9] });
    const ps = V([lerp(1.2, 0.2, lt / 2.28), lerp(1.5, 1.7, u), lerp(28, 22, u)]); camera.position.copy(ps); look.set(0, Math.max(2.2, y * 0.9), 9); camera.fov = 50; camera.updateProjectionMatrix(); camera.lookAt(look);
    fx.impact(2.45, [0, 0.05, 9], { kind: 'land', size: 1.6 }); fx.sound(2.45, 'BOING!', V([0, 2.6, 9]), { size: 1.1 });
    place(ava, -3.4, GP, 14.0, Math.PI, KID); ava.setExpr(t > 2.4 ? 'grin' : 'shock'); ava.headG.rotation.x = t < 2.4 ? -0.5 : 0; cheer(ava, t, 0, 0.05);
    for (let i = 0; i < 6; i++) { const k = crowd[i], x = (i % 2 ? 1 : -1) * (5 + (i >> 1) * 1.4), z = 15 + (i >> 1) * 1.2; place(k, x, GP, z, Math.PI + (i % 2 ? 0.2 : -0.2)); if (t < 2.4) { k.setExpr('shock'); lookUp(k, 0.6); k.armL.rotation.z = -0.8; k.armR.rotation.z = 0.8; } else cheer(k, t, i, 0.1); }
    dogAt(dogs[0], 2.6, GP, 14.5, Math.PI + 0.3, t * 14, t > 2.6 ? 0.9 : 0, t, 1.1); dogAt(dogs[1], -1.4, GP, 15.5, Math.PI - 0.2, t * 14 + 1, t > 2.6 ? 0.9 : 0, t, 1.1); } },
  // 3. "It plays fetch with the dogs."
  { s: 3.78, e: 5.38, f(lt, u, t) { nightEnv([8, 0, 8], t); DOF = 0.5; cam([7.2, 1.25, 21.5], [8.0, 1.3, 20.5], [8, 1.7, 8], [8, 1.6, 8], u, 46);
    const mz = lerp(2.6, 13.0, lt / 1.6), b = bounce(t, 3.9, 0.7, 1.0, GP); moon3(8.0, b.y, mz, { expr: 'laugh', sq: b.sq, roll: [0, 1, mz * 1.0] });
    dogAt(dogs[0], 7.2, GP, mz - 2.3, 0.0, t * 15, 0.9, t, 1.2); dogAt(dogs[1], 9.0, GP, mz - 3.5, 0.1, t * 15 + 1.4, 0.9, t, 1.1); dogAt(dogs[2], 8.0, GP, mz - 5.0, -0.05, t * 15 + 2.4, 0.9, t, 1.0);
    fx.sound(4.7, 'ARF!', dogs[0], { size: 0.8 }); fx.ripples(3.9, V([8, 1.2, 4.5]), { source: 'center', size: 0.7 });
    for (let i = 0; i < 2; i++) { const k = crowd[6 + i]; place(k, 3.4 - i * 1.0, GP, 8.5 + i * 1.4, 1.2); k.setExpr('happy'); cheer(k, t, i, 0.08); } } },
  // 4. "It goes bowling" (strike)
  { s: 5.38, e: 6.3, f(lt, u, t) { nightEnv([-7.6, 0, 2], t); DOF = 0.5; show(bowl); bowl.position.set(-7.6, GP, 5.0); bowl.rotation.y = 0; cam([-7.2, 1.0, -5.6], [-7.2, 1.2, -5.2], [-7.6, 1.2, 0.5], [-7.6, 1.0, -0.4], u, 52);
    const TH = 5.95; const mzl = lerp(4.8, -5.0, clamp((t - 5.38) / (TH - 5.38))) ; const world = mzl + 5.0; const hit = t > TH, rz = hit ? lerp(-5.0, -7.2, 1 - Math.exp(-(t - TH) * 5)) : mzl; const wz = rz + 5.0;
    moon3(-7.6, GP + MR, wz, { expr: hit ? 'happy' : 'laugh', roll: [0, -1, (5 - rz) * 1.0 + 3] }); pinsAt(TH, t);
    fx.impact(TH, [-7.6, 0.2, 5.0 - 5.6], { kind: 'debris', size: 1.0, colors: ['#ffffff', '#d62839', '#f0e0c0'] }); fx.sound(TH, 'CRASH!', V([-7.6, 1.3, 5.0 - 5.2]), { size: 1.0 });
    place(grandpa, -7.6, GP, 10.4, Math.PI, 1); grandpa.setExpr('smile'); grandpa.armR.rotation.x = -0.4; } },
  // 4b. "with Grandpa": he cheers
  { s: 6.3, e: 7.16, f(lt, u, t) { nightEnv([-7.6, 0, 10], t); DOF = 0.5; show(bowl); bowl.position.set(-7.6, GP, 5.0); pinsAt(5.95, t); cam([-6.4, 1.55, 6.2], [-6.7, 1.6, 6.5], [-7.7, 1.75, 10.4], [-7.7, 1.75, 10.4], u, 42);
    place(grandpa, -7.6, GP, 10.4, Math.PI, 1); grandpa.setExpr('grin'); cheer(grandpa, t, 0, 0.1); grandpa.setExpr('grin');
    moon3(-7.6, GP + MR, -2.4, { expr: 'happy', face: [-6.4, 1.6, 6.2] }); } },
  // 5. "It even lets the mayor win at checkers."
  { s: 7.16, e: 9.24, f(lt, u, t) { nightEnv([7, 0, 7], t); DOF = 0.6; show(chk); chk.position.set(7.0, GP, 7.0); cam([8.1, 1.5, 1.0], [7.6, 1.6, 1.6], [7.0, 1.45, 7.6], [7.0, 1.5, 7.6], u, 46);
    const win = LT(t, 7.9, 8.4); place(mayor, 7.0, GP, 8.5, Math.PI, 1); mayor.setExpr(t > 8.0 ? 'grin' : 'smile'); mayor.armR.rotation.x = lerp(-0.9, -0.2, win); armsUp(mayor, t, 1); if (t < 8.0) { mayor.armR.rotation.z = 0.2; mayor.armL.rotation.z = 0; mayor.armR.rotation.x = -0.9; mayor.armL.rotation.x = -0.2; } else { mayor.g.position.y += Math.abs(Math.sin((t - 8.0) * 8)) * 0.14; }
    const b = bounce(t, 7.3, 1.0, 0.35, GP); moon3(10.1, b.y, 7.2, { expr: t > 8.4 ? 'wink' : 'happy', sq: b.sq, face: [8.1, 1.5, 1.0] });
    fx.sound(8.0, 'CLACK!', V([7.0, 1.2, 7.0]), { size: 0.7 }); } },
  // 6. "I'm Ava, and I'm the best at tag in the whole town." (a) Ava
  { s: 9.24, e: 10.7, f(lt, u, t) { nightEnv([0, 0, 25], t); DOF = 0.7; cam([1.3, 1.38, 29.6], [1.0, 1.4, 29.0], [0.2, 1.28, 25], [0.2, 1.3, 25], u, 36);
    place(ava, 0.2, RDY, 25.0, 0, KID); ava.setExpr('grin'); ava.armR.rotation.x = -0.5 - easeOutBack(LT(t, 9.4, 9.7)) * 0.6; ava.armR.rotation.z = 0.5; ava.headG.rotation.z = Math.sin(t * 3) * 0.05;
    const b = bounce(t, 9.3, 1.0, 0.5, GP); moon3(-2.4, b.y + 1.0, 20.0, { expr: 'happy', glow: 1, sq: b.sq }); } },
  // 6b. "best at tag in the whole town": she tags a kid
  { s: 10.7, e: 12.07, f(lt, u, t) { nightEnv([0, 0, 26], t); DOF = 0.6; cam([4.2, 1.5, 33.5], [3.6, 1.55, 33.0], [-0.4, 1.3, 24.5], [-0.2, 1.3, 24.5], u, 48);
    const kid = crowd[10], tag = LT(t, 10.7, 10.95); place(ava, 0.2, RDY, 25.5 - 1.0 * LT(t, 10.95, 11.5) * 0 + (t > 10.95 ? -0.0 : 0), Math.PI, KID); ava.setExpr('smug');
    place(kid, 0.2, RDY, 22.9 - (t > 11.0 ? (t - 11.0) * 3.0 : 0), 0); kid.setExpr(t > 10.95 ? 'shock' : 'smile');
    if (t < 11.0) { ava.armR.rotation.x = -1.4 * easeOutBack(clamp((t - 10.6) / 0.3)); ava.hips.rotation.x = 0.1; } else { run(ava, t * 14); place(ava, 0.2 + Math.sin((t - 11.0) * 4) * 0.4, RDY, 25.4 + (t - 11.0) * 6, 0, KID); run(ava, t * 14); }
    if (t < 11.0) { ava.g.position.z = 24.0; }
    for (let i = 0; i < 5; i++) { const k = crowd[11 + i], x = -5.5 + i * 2.6, z = 21 + (i % 2) * 2.5 - 1.5; place(k, x, GP, z + (t - 10.7) * (i % 2 ? 1.5 : -1.2), i * 1.3); run(k, t * 11 + i, 0.7); k.setExpr('happy'); }
    fx.pop(10.95, 'TAG!', V([0.2, 2.6, 24.0]), { size: 0.9 }); } },
];
