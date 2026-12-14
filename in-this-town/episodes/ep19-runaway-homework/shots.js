// ---------- Ep 19: Runaway Homework (every shot is a pure function of t) ----------
KEY = new Set(['RUNS', 'AWAY', 'SPRINT', 'WADDLE', 'HOP', 'BEACH', 'ZOE', 'FORGOT', 'LEGS', 'WINDOW', 'DONUT', 'DUCKS', 'POLE', 'ME', 'REPORT', 'NET', 'DUCKED', 'STOP', 'FASTER', 'LIBRARY', 'SHAKING', 'CRUMPLED', 'SORRY', 'PROMISE', 'BACKPACK', 'TABLE', 'A', 'FIRST', 'GASPED', 'DOOR', 'TOO', 'HOMEWORK', 'BAKERY', 'PARK']);
const END = 59.6;
const KID = 0.8, SWK = 0.16, RDY = 0.1, HZ = 60;
HANDHELD = 1;
const specials = [];
let SHIFT = 0;
const FX = new Proxy(fx, { get(o, k) { const f = o[k]; if (typeof f !== 'function' || k === 'weather') return f; return (...a) => { if (typeof a[0] === 'number') a[0] += SHIFT; return f.apply(o, a); }; } });

// ---- remove lamp-post road tiles (they block close shots) ----
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
/* street lots: hide the house + its garden bush and flower so a set can stand there */
function clearLot(i) { const h = streetHouses[i]; h.visible = false; const x = h.position.x, z = h.position.z; const sx = Math.sign(x);
  for (const o of town.children) { if (Math.abs(o.position.y) < 0.01 && Math.abs(o.position.x - sx * 7.9) < 0.05 && (Math.abs(o.position.z - (z - 2.6)) < 0.05 || Math.abs(o.position.z - (z + 3.2)) < 0.05)) o.visible = false; } }
/* trees near a far-off set are removed so they cannot poke through the walls */
function clearTrees(x, z, r) { for (const o of town.children) { if (Math.abs(o.position.y) < 0.01 && Math.abs(o.position.x) > 17 && Math.hypot(o.position.x - x, o.position.z - z) < r) o.visible = false; } }

// ---- small helpers ----
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
const gy = x => Math.abs(x) > 3.5 ? SWK : RDY;
const faceTo = (c, x, z) => Math.atan2(x - c.g.position.x, z - c.g.position.z);
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function camK(p0, p1, l0, l1, k, fov = 50) { camera.position.lerpVectors(V(p0), V(p1), k); look.lerpVectors(V(l0), V(l1), k); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); }
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function chase(c, ph, amt = 0.9) { walk(c, ph, amt); c.hips.rotation.x = 0.14; c.armL.rotation.x = -1.3 + Math.sin(ph) * 0.3; c.armR.rotation.x = -1.3 - Math.sin(ph) * 0.3; c.armL.rotation.z = -0.15; c.armR.rotation.z = 0.15; }
function cheer(c, t, i = 0, hop = 0.12) { c.setExpr(i % 3 ? 'happy' : 'grin'); armsUp(c, t + i, 1.1); c.g.position.y += Math.abs(Math.sin(t * 7 + i * 1.9)) * hop; }

// ===================== the paper characters =====================
const PAPERS = [];
const TEXC = {};
function face(g, cx, cy, k, expr) {
  const eye = (x, r, py) => { g.fillStyle = '#fff'; g.strokeStyle = '#222'; g.lineWidth = 3 * k; g.beginPath(); g.ellipse(x, cy, r, r * 1.15, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + (py || 0), cy + r * 0.1, r * 0.45, 0, 7); g.fill(); };
  const R = 17 * k, dx = 32 * k;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (expr === 'scared') { eye(cx - dx, R * 1.2, 0); eye(cx + dx, R * 1.2, 0); g.strokeStyle = '#222'; g.lineWidth = 5 * k; g.beginPath(); for (let i = 0; i <= 6; i++) { const x = cx - 30 * k + i * 10 * k, y = cy + 52 * k + (i % 2 ? -7 : 7) * k; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#7fd4ff'; g.beginPath(); g.ellipse(cx + 62 * k, cy - 22 * k, 6 * k, 10 * k, 0, 0, 7); g.fill(); }
  else if (expr === 'smug') { eye(cx - dx, R, 6 * k); eye(cx + dx, R, 6 * k); g.fillStyle = '#f2e6c4'; g.fillRect(cx - dx - R * 1.2, cy - R * 1.3, R * 2.4, R * 1.25); g.fillRect(cx + dx - R * 1.2, cy - R * 1.3, R * 2.4, R * 1.25); g.strokeStyle = '#222'; g.lineWidth = 5 * k; g.beginPath(); g.moveTo(cx - 24 * k, cy + 46 * k); g.quadraticCurveTo(cx + 6 * k, cy + 62 * k, cx + 34 * k, cy + 38 * k); g.stroke(); }
  else if (expr === 'happy') { eye(cx - dx, R, 0); eye(cx + dx, R, 0); g.strokeStyle = '#222'; g.lineWidth = 5 * k; g.beginPath(); g.arc(cx, cy + 36 * k, 28 * k, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); g.fillStyle = 'rgba(255,120,140,0.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 56 * k, cy + 38 * k, 12 * k, 8 * k, 0, 0, 7); g.fill(); } }
  else if (expr === 'sad') { eye(cx - dx, R, 0); eye(cx + dx, R, 0); g.strokeStyle = '#222'; g.lineWidth = 5 * k; g.beginPath(); g.arc(cx, cy + 66 * k, 24 * k, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else { eye(cx - dx, R, 5 * k); eye(cx + dx, R, 5 * k); g.fillStyle = '#7a1f1f'; g.strokeStyle = '#222'; g.lineWidth = 4 * k; g.beginPath(); g.ellipse(cx, cy + 46 * k, 20 * k, 14 * k, 0, 0, 7); g.fill(); g.stroke(); }
}
function paperTex(design, expr, w, h) {
  const key = design + '|' + expr; if (TEXC[key]) return TEXC[key];
  const cw = 256, ch = Math.round(256 * h / w), k = cw / 256; const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
  g.fillStyle = design === 'book' ? '#cfe3ff' : design === 'poem' ? '#fff3d6' : '#fffdf6'; g.fillRect(0, 0, cw, ch);
  g.strokeStyle = '#bcd3ee'; g.lineWidth = 3; for (let y = ch * 0.64; y < ch - 10; y += 26) { g.beginPath(); g.moveTo(14, y); g.lineTo(cw - 14, y); g.stroke(); }
  g.strokeStyle = '#e07a7a'; g.lineWidth = 3; g.beginPath(); g.moveTo(34, 0); g.lineTo(34, ch); g.stroke();
  g.fillStyle = '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (design === 'hero') { g.fillStyle = '#1b3a8a'; for (const [txt, y] of [['SCIENCE', 0.12], ['REPORT', 0.255]]) { let fs = 64; g.font = `900 ${fs}px Inter, 'DejaVu Sans', sans-serif`; while (g.measureText(txt).width > cw * 0.84 && fs > 12) { fs -= 2; g.font = `900 ${fs}px Inter, 'DejaVu Sans', sans-serif`; } g.fillText(txt, cw / 2 + 8, ch * y); SIGN_TEXT.push(txt); }
    g.strokeStyle = '#1b3a8a'; g.lineWidth = 4; g.beginPath(); g.moveTo(44, ch * 0.34); g.lineTo(cw - 14, ch * 0.34); g.stroke(); }
  if (design === 'math') { g.font = '900 40px Inter, sans-serif'; g.fillStyle = '#c0392b'; g.fillText('2+2=4', cw / 2 + 8, ch * 0.14); g.fillText('7×3=?', cw / 2 + 8, ch * 0.26); }
  if (design === 'book') { g.fillStyle = '#2d5fb0'; g.fillRect(60, ch * 0.07, cw - 90, ch * 0.26); g.fillStyle = '#fff'; g.fillRect(76, ch * 0.11, cw - 122, 8); g.fillRect(76, ch * 0.17, cw - 150, 8); g.fillRect(76, ch * 0.23, cw - 130, 8); }
  if (design === 'spell') { g.fillStyle = '#2a7a3a'; g.font = '900 38px Inter, sans-serif'; for (let i = 0; i < 3; i++) { g.fillText('✓ ———', cw / 2 + 8, ch * (0.09 + i * 0.1)); } }
  if (design === 'poem') { g.strokeStyle = '#e55d87'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 12; i++) { const x = 60 + i * 14, y = ch * 0.12 + Math.sin(i * 1.3) * 10; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.beginPath(); for (let i = 0; i <= 12; i++) { const x = 60 + i * 14, y = ch * 0.24 + Math.sin(i * 1.3 + 1) * 10; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#e55d87'; g.beginPath(); g.arc(cw / 2 + 8, ch * 0.34, 12, 0, 7); g.fill(); }
  if (design === 'plain') { g.fillStyle = '#bcd3ee'; for (let i = 0; i < 4; i++) g.fillRect(56, ch * (0.1 + i * 0.1), cw * (0.5 + 0.3 * ((i * 7) % 3) / 3), 7); }
  face(g, cw / 2 + 8, ch * (design === 'hero' ? 0.5 : 0.52), k * 1.05, expr);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return TEXC[key] = t;
}
const LEGM = mat('#2b2d42'), SHOEM = mat('#f4f4f4');
function makePaper(design, o = {}) {
  const w = o.w || 0.8, h = o.h || 1.05, leg = o.leg || 0.35, n = o.slabs || 1, th = 0.045;
  const g = new THREE.Group(); scene.add(g);
  const pivot = new THREE.Group(); pivot.position.y = leg + h / 2; g.add(pivot);
  const backM = mat('#ececec'), sideM = mat('#d9d9d0');
  const slabs = [], fronts = [];
  for (let i = 0; i < n; i++) {
    const sh = h / n, fm = new THREE.MeshStandardMaterial({ roughness: 0.8, color: 0xffffff });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, sh, th), [sideM, sideM, sideM, sideM, fm, backM]); m.castShadow = true; m.receiveShadow = true;
    const sp = new THREE.Group(); sp.position.y = -h / 2 + sh * (i + 0.5); sp.add(m); pivot.add(sp); slabs.push(sp); fronts.push(fm); }
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * w * 0.22, -h / 2, 0); pivot.add(l); box(0.08, leg * 0.82, 0.08, LEGM, 0, -leg * 0.41, 0, l); box(0.14, 0.06, 0.2, SHOEM, 0, -leg * 0.82 - 0.03 + 0.03, 0.04, l); return l; });
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * (w / 2 + 0.03), h * 0.2, 0); pivot.add(a); box(0.06, 0.34, 0.06, LEGM, 0, -0.16, 0, a); box(0.1, 0.1, 0.1, '#ffe3c4', 0, -0.36, 0, a); return a; });
  const hold = new THREE.Group(); hold.position.set(0, -0.36, 0.05); arms[1].add(hold);
  g.visible = false; specials.push(g);
  const p = { g, pivot, slabs, fronts, legs, arms, hold, w, h, leg, n, design, expr: o.expr || 'run', base: leg + h / 2,
    setExpr(e) { this.expr = e; for (let i = 0; i < n; i++) { const t = paperTex(this.design, e, w, h).clone(); t.needsUpdate = true; t.repeat.set(1, 1 / n); t.offset.set(0, i / n); this.fronts[i].map = t; this.fronts[i].needsUpdate = true; } },
    reset() { this.g.visible = false; this.g.scale.setScalar(1); this.g.rotation.set(0, 0, 0); this.pivot.rotation.set(0, 0, 0); this.pivot.position.set(0, this.base, 0); this.pivot.scale.set(1, 1, 1); for (const l of this.legs) { l.rotation.set(0, 0, 0); l.scale.setScalar(1); l.visible = true; } for (const a of this.arms) a.rotation.set(0, 0, 0); this.crumple(0); this.hold.children.forEach(c => c.visible = false); this.setExpr(o.expr || 'run'); } };
  p.crumple = function (a) { for (let i = 0; i < this.n; i++) { const s = this.slabs[i]; const sg = (i % 2 ? 1 : -1); s.rotation.set(sg * 0.5 * a, 0, sg * 0.22 * a * (i === 1 ? 1 : -1)); s.position.z = sg * 0.05 * a; s.scale.set(1 - 0.18 * a * (i === 1 ? 1 : 0.4), 1 - 0.08 * a, 1); } };
  p.setExpr(p.expr); PAPERS.push(p); return p;
}
function paperAt(p, x, y, z, ry, s = 1) { p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.y = ry; p.g.scale.setScalar(s); return p; }
function pRun(p, ph, amt = 0.95) { p.legs[0].rotation.x = Math.sin(ph) * amt; p.legs[1].rotation.x = -Math.sin(ph) * amt; p.arms[0].rotation.x = -Math.sin(ph) * 0.9; p.arms[1].rotation.x = Math.sin(ph) * 0.9; p.arms[0].rotation.z = -0.25; p.arms[1].rotation.z = 0.25; p.pivot.position.y = p.base + Math.abs(Math.sin(ph)) * 0.07; p.pivot.rotation.x = 0.16; p.pivot.rotation.z = Math.sin(ph) * 0.05; }
function pWaddle(p, t, f = 5) { const s = Math.sin(t * f); p.pivot.rotation.z = s * 0.2; p.legs[0].rotation.x = Math.max(0, s) * 0.5; p.legs[1].rotation.x = Math.max(0, -s) * 0.5; p.pivot.position.y = p.base + Math.abs(Math.cos(t * f)) * 0.025; p.pivot.position.x = s * 0.07; p.arms[0].rotation.z = -0.5 - s * 0.2; p.arms[1].rotation.z = 0.5 - s * 0.2; }
function pHop(p, ph) { const a = ((ph % 1) + 1) % 1, air = Math.sin(Math.min(a / 0.7, 1) * Math.PI), k = a < 0.7 ? air : 0; p.pivot.position.y = p.base + k * 0.5; p.legs[0].rotation.x = p.legs[1].rotation.x = -0.6 * k; p.arms[0].rotation.z = -0.4 - 0.9 * k; p.arms[1].rotation.z = 0.4 + 0.9 * k; const sq = a >= 0.7 ? Math.sin((a - 0.7) / 0.3 * Math.PI) * 0.1 : 0; p.pivot.scale.set(1 + sq, 1 - sq * 1.4, 1); return a < 0.02 ? 1 : 0; }
function pIdle(p, t, a = 1) { p.pivot.position.y = p.base + Math.sin(t * 3) * 0.01 * a; p.arms[0].rotation.z = -0.25 + Math.sin(t * 2.2) * 0.1 * a; p.arms[1].rotation.z = 0.25 - Math.sin(t * 2.2) * 0.1 * a; }
function pShake(p, t, a = 1) { p.pivot.rotation.z = Math.sin(t * 70) * 0.07 * a; p.pivot.position.x = Math.sin(t * 66) * 0.02 * a; p.arms[0].rotation.z = -0.1; p.arms[1].rotation.z = 0.1; p.legs[0].rotation.x = Math.sin(t * 72) * 0.12 * a; p.legs[1].rotation.x = -Math.sin(t * 72) * 0.12 * a; }
function pLay(p, x, top, z, ry, s = 1) { /* paper lying face up on a surface at height `top` */ paperAt(p, x, top + 0.025 * s - p.base * s, z, ry, s); p.pivot.rotation.x = -Math.PI / 2; for (const l of p.legs) l.scale.setScalar(0.001); }
const pb = (i, n, o) => ({ w: 0.62, h: 0.82, leg: 0.28, ...o });
const hero = makePaper('hero', { slabs: 3, w: 0.8, h: 1.05, leg: 0.35 });
const mathP = [0, 1, 2].map(() => makePaper('math', { w: 0.62, h: 0.8, leg: 0.28 }));
const bookP = [0, 1].map(() => makePaper('book', { w: 0.9, h: 0.8, leg: 0.22 }));
const spellP = [0, 1, 2].map(() => makePaper('spell', { w: 0.58, h: 0.8, leg: 0.3 }));
const poem = makePaper('poem', { w: 0.62, h: 0.8, leg: 0.28 });
const crowdP = []; for (let i = 0; i < 40; i++) crowdP.push(makePaper(i % 3 ? 'plain' : 'math', { w: 0.5, h: 0.65, leg: 0.24 }));

// ===================== cast =====================
const zoe = makeChar({ name: 'Zoe', shirt: '#ff6fa5', sleeve: '#ff6fa5', pants: '#5b7fd1', hair: '#5a3418', hairStyle: 'bun', expr: 'smile', skin: '#f1c27d', shoes: '#ffffff' });
const teacher = makeChar({ name: 'teacher', shirt: '#7a3d8c', sleeve: '#7a3d8c', pants: '#2c2f4a', hair: '#9a9aa2', hairStyle: 'bun', glasses: true, expr: 'smile', skin: '#e9b98c', shoes: '#3a2a2a' });
const baker = makeChar({ name: 'baker', shirt: '#fafafa', sleeve: '#fafafa', pants: '#3d5a80', hat: 'chef', hair: '#4a2c1a', expr: 'smile', skin: '#f3c79f', shoes: '#6d4c41', stripe: '#e8d5b0' });
const fireman = makeChar({ name: 'fireman', shirt: '#d62828', sleeve: '#d62828', pants: '#2c2f4a', hat: 'cap', hatColor: '#ffd23f', hair: '#3b2b20', expr: 'smile', skin: '#c68642', shoes: '#1d1d1d', stripe: '#ffd23f' });
const cousin = makeChar({ name: 'cousin', shirt: '#ffd166', sleeve: '#ffd166', pants: '#3d5a80', hair: '#1d1d1d', hairStyle: 'short', expr: 'nervous', skin: '#a8703c', shoes: '#d62839' });

// ===================== props =====================
const net = new THREE.Group(); { box(0.05, 1.5, 0.05, '#8a5a34', 0, -0.45, 0, net); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 20), mat('#4b4b52')); ring.position.y = -1.45; net.add(ring); const bag = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.75, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); bag.rotation.x = -Math.PI / 2; bag.position.set(0, -1.45, -0.38); net.add(bag); }
const pencil = new THREE.Group(); { box(0.04, 0.4, 0.04, '#ffd23f', 0, -0.05, 0, pencil); box(0.04, 0.07, 0.04, '#e66', 0, 0.18, 0, pencil); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), mat('#333')); tip.position.y = -0.29; tip.rotation.x = Math.PI; pencil.add(tip); }
const gradedTex = (() => { const cw = 256, ch = 340, c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, cw, ch); g.strokeStyle = '#bcd3ee'; g.lineWidth = 3; for (let y = 120; y < ch - 10; y += 26) { g.beginPath(); g.moveTo(14, y); g.lineTo(cw - 14, y); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b3a8a'; g.font = '900 44px Inter, sans-serif'; g.fillText('SCIENCE', cw / 2, 28); g.fillText('REPORT', cw / 2, 72); SIGN_TEXT.push('SCIENCE', 'REPORT');
  g.strokeStyle = '#d62828'; g.lineWidth = 12; g.beginPath(); g.ellipse(cw / 2, 205, 82, 82, 0, 0, 7); g.stroke(); g.fillStyle = '#d62828'; g.font = '900 150px Inter, sans-serif'; g.fillText('A', cw / 2, 212); SIGN_TEXT.push('A');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const graded = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshStandardMaterial({ map: gradedTex, side: THREE.DoubleSide, roughness: 0.8 })); graded.castShadow = true;
const gradedG = new THREE.Group(); gradedG.add(graded); graded.position.set(0, 0.42, 0);
function postSign(txt, w, h, opts, hy = 3.2) { const g = new THREE.Group(); const s = sign(txt, w, h, opts); s.position.set(0, hy, 0.08); g.add(s); for (const x of [-(w / 2 - 0.1), w / 2 - 0.1]) box(0.12, hy + h / 2, 0.12, '#5b3a1e', x, (hy + h / 2) / 2, 0, g); scene.add(g); g.visible = false; specials.push(g); return g; }


// ===================== sets (each is a group shown only in the shots that need it) =====================
const SETS = [];
function newSet() { const g = new THREE.Group(); scene.add(g); g.visible = false; specials.push(g); SETS.push(g); return g; }
function show(...a) { for (const g of a) g.visible = true; }
const ST = '#5b3a1e';

// ---- bakery (right side, z 96): sign post, counter with donuts, striped awning ----
const bakery = newSet();
{ const bs = postSign(['BAKERY'], 2.4, 0.8, { w: 600, h: 200, bg: '#e8d5b0', fg: '#8a5a34', size: 130, border: '#8a5a34' }); scene.remove(bs); bakery.add(bs); specials.pop(); bs.position.set(7.4, SWK, 98.0); bs.rotation.y = -Math.PI / 2; bs.visible = true; bakery.userData.sign = bs;
  box(0.8, 1.0, 2.6, '#a37b52', 6.4, SWK + 0.5, 95.4, bakery); box(0.95, 0.08, 2.75, '#e8d5b0', 6.4, SWK + 1.04, 95.4, bakery);
  for (let i = 0; i < 6; i++) { const aw = box(1.2, 0.07, 0.45, i % 2 ? '#ffffff' : '#d62839', 6.8, SWK + 3.0 - 0.0, 94.2 + i * 0.45, bakery); aw.rotation.z = 0.28; }
  for (const z of [94.0, 96.9]) box(0.08, 2.3, 0.08, ST, 6.25, SWK + 1.15 + 0.9, z, bakery);
  const tray = box(0.5, 0.04, 1.6, '#f8f0e0', 6.4, SWK + 1.1, 95.4, bakery);
  bakery.userData.donuts = [];
  for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 8, 16), mat(['#ff8fab', '#f4c27a', '#ff8fab', '#c77dff'][i])); d.rotation.x = Math.PI / 2; d.position.set(6.4, SWK + 1.17, 94.85 + i * 0.4); d.castShadow = true; bakery.add(d); bakery.userData.donuts.push(d); } }

// ---- park (left, lot z 74): pond, ducks, fence, trees, PARK sign ----
clearLot(8);
const park = newSet();
{ const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.1, 28), mat('#4aa3df', { roughness: 0.25 })); pond.position.set(-11.0, 0.05, 74); pond.receiveShadow = true; park.add(pond);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.1, 6, 28), mat('#b8b2a4')); rim.rotation.x = Math.PI / 2; rim.position.set(-11.0, 0.08, 74); park.add(rim);
  for (let i = 0; i < 7; i++) { const z = 70.9 + i * 1.0; box(0.1, 0.6, 0.1, '#ffffff', -7.6, 0.3, z, park); } box(0.06, 0.1, 6.2, '#ffffff', -7.6, 0.5, 74, park); box(0.06, 0.1, 6.2, '#ffffff', -7.6, 0.25, 74, park);
  for (const [x, z, s] of [[-13.6, 71.2, 5], [-13.8, 77.0, 5.5], [-9.0, 78.4, 4]]) { const tr = inst('tree_oak', s); tr.position.set(x, 0, z); park.add(tr); }
  const ps = postSign(['PARK'], 1.9, 0.7, { w: 500, h: 180, bg: '#2f8f4a', fg: '#ffffff', size: 130, border: '#ffffff' }, 2.4); scene.remove(ps); park.add(ps); specials.pop(); ps.position.set(-7.4, SWK, 71.2); ps.rotation.y = Math.PI / 2; ps.visible = true; park.userData.sign = ps; }
function makeDuck() { const g = new THREE.Group(); box(0.46, 0.26, 0.58, '#ffd23f', 0, 0.2, 0, g); box(0.3, 0.3, 0.3, '#ffd23f', 0, 0.47, 0.22, g); box(0.18, 0.07, 0.16, '#ff8a1f', 0, 0.44, 0.42, g); for (const s of [-1, 1]) { box(0.05, 0.05, 0.05, '#111', s * 0.1, 0.52, 0.36, g); box(0.07, 0.16, 0.34, '#f0b81f', s * 0.25, 0.24, -0.02, g); } box(0.2, 0.16, 0.14, '#ffd23f', 0, 0.3, -0.34, g); park.add(g); return g; }
const ducks = [[-11.9, 73.0, 0.6], [-10.2, 73.1, -0.5], [-12.0, 75.0, 0.9], [-10.3, 75.1, -1.0], [-11.0, 72.2, 0.1], [-11.0, 75.9, 3.1]].map(([x, z, r]) => { const d = makeDuck(); d.position.set(x, 0.1, z); d.rotation.y = r; d.userData.base = [x, z, r]; return d; });

// ---- fire station (right, lot z 52) ----
clearLot(5);
const fireSt = newSet();
{ box(5.5, 5.6, 7.2, '#c0392b', 10.2, 2.8, 52, fireSt); box(5.7, 0.35, 7.4, '#8f2a20', 10.2, 5.7, 52, fireSt);
  box(0.12, 2.5, 2.8, '#2a2a30', 7.43, SWK + 1.25, 51.4, fireSt); box(0.14, 0.2, 3.1, '#ffd23f', 7.42, SWK + 2.6, 51.4, fireSt); for (const z of [49.9, 52.9]) box(0.14, 2.6, 0.15, '#ffd23f', 7.42, SWK + 1.3, z, fireSt);
  box(0.12, 1.7, 1.0, '#2a2a30', 7.43, 4.2, 54.3, fireSt);
  box(0.95, 0.12, 2.1, '#6d6d78', 6.975, 3.3, 53.95, fireSt, { sharp: true }); box(0.05, 0.5, 2.1, '#6d6d78', 6.5, 3.62, 53.95, fireSt); for (const z of [52.95, 54.95]) box(0.95, 0.5, 0.05, '#6d6d78', 6.975, 3.62, z, fireSt);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.3, 10), new THREE.MeshStandardMaterial({ color: 0xcfd3d8, metalness: 0.7, roughness: 0.3 })); pole.position.set(6.35, SWK + 1.65 + 0.0, 54.3); pole.castShadow = true; fireSt.add(pole);
  const fs = sign(['FIRE STATION'], 3.4, 0.7, { w: 800, h: 164, bg: '#ffd23f', fg: '#b3201a', size: 110, border: '#b3201a' }); fs.position.set(7.4, 4.9, 51.4); fs.rotation.y = -Math.PI / 2; fireSt.add(fs); fireSt.userData.sign = fs;
  box(0.6, 0.5, 0.5, '#d62828', 6.8, SWK + 0.25, 49.4, fireSt); }

// ---- library facade (left, lot z 30) ----
clearLot(0);
const libF = newSet();
{ const WL = '#d9c7a1', IN = '#6b4a30';
  box(5.55, 5.2, 2.7, WL, -10.225, 2.6, 27.65, libF); box(5.55, 5.2, 2.7, WL, -10.225, 2.6, 32.35, libF); box(2.6, 5.2, 2.0, WL, -11.7, 2.6, 30, libF); box(5.55, 2.5, 2.0, WL, -10.225, 3.95, 30, libF);
  box(3.4, 0.2, 2.0, IN, -8.9, SWK + 0.02, 30, libF, { sharp: true }); box(0.4, 0.2, 2.0, '#bdb7a8', -7.25, SWK + 0.0, 30, libF);
  for (const z of [28.9, 31.1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.55, 14), mat('#fffaf0')); c.position.set(-7.1, SWK + 1.28, z); c.castShadow = true; libF.add(c); }
  box(5.9, 0.4, 7.8, '#8a5a34', -10.1, 5.4, 30, libF);
  const ls = sign(['LIBRARY'], 3.6, 0.85, { w: 760, h: 180, bg: '#2a3f7a', fg: '#ffffff', size: 130, border: '#ffd23f' }); ls.position.set(-7.43, 4.0, 30); ls.rotation.y = Math.PI / 2; libF.add(ls); libF.userData.sign = ls;
  for (const z of [26.6, 33.4]) { box(0.12, 1.2, 0.9, '#9ec9e8', -7.42, 2.2, z, libF); } }

// ---- bus stop + bus (street, z 80) ----
const BZ0 = 80;
const bus = newSet();
{ box(1.9, 1.9, 4.2, '#ffc72c', 0, 1.15, 0, bus); box(1.94, 0.12, 4.24, '#e0a800', 0, 0.35, 0, bus); box(1.9, 0.14, 4.2, '#d9d9d9', 0, 2.15, 0, bus);
  for (const [z0, z1] of [[-1.9, -0.5], [-0.4, 0.9], [1.9, 1.95]]) if (z1 > z0 + 0.1) box(0.04, 0.5, z1 - z0, '#5d8fb3', -0.96, 1.35, (z0 + z1) / 2, bus);
  box(0.04, 1.5, 0.9, '#2a2a30', -0.96, 0.95, 1.55, bus); box(0.14, 0.12, 0.9, '#bdbdbd', -1.0, 0.3, 1.55, bus);
  for (const z of [-1.3, 1.4]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 16), mat('#1d1d22')); w.rotation.z = Math.PI / 2; w.position.set(s * 0.9, 0.34, z); w.castShadow = true; bus.add(w); }
  const bs = sign(['BEACH'], 2.2, 0.5, { w: 640, h: 150, bg: '#14396b', fg: '#ffffff', size: 100, border: '#ffd23f' }); bs.position.set(-0.975, 1.82, -0.15); bs.rotation.y = -Math.PI / 2; bus.add(bs); bus.userData.sign = bs;
  const front = box(1.4, 0.4, 0.04, '#14396b', 0, 1.75, 2.12, bus); for (const s of [-1, 1]) box(0.22, 0.16, 0.06, '#fff6b0', s * 0.6, 0.75, 2.12, bus);
  const stopPole = box(0.08, 2.4, 0.08, '#555', 0, 1.2, 0, bus); stopPole.position.set(-3.1, 1.2, 1.2); box(0.5, 0.5, 0.05, '#2f6fe0', -3.1, 2.2, 1.2, bus); bus.userData.horn = new THREE.Object3D(); bus.userData.horn.position.set(-0.9, 1.6, 2.0); bus.add(bus.userData.horn);
  const step = box(0.5, 0.2, 0.9, '#8d8d94', -1.3, 0.1, 1.55, bus); }

// ===================== bedroom (off in the east) =====================
const BX = 90, BZ = 60; clearTrees(BX, BZ, 16);
makeInterior(BX, BZ, 6.6, 6.6);
const bedroom = newSet();
{ const wall = (w, h, d, x, y, z, c) => { const m = box(w, h, d, c, BX + x, y, BZ + z, bedroom, { sharp: true }); m.castShadow = false; return m; };
  const WC = '#cfe3f5';
  box(6.6, 0.1, 6.6, '#c8a070', BX, 0.03, BZ, bedroom, { sharp: true }).castShadow = false;
  /* back wall (z +3) with a tall open window at x +0.6..+2.2, y 0.95..2.9 */
  wall(3.6 + 0.0, 3.4, 0.2, -1.5 - 0.0 + 0.0, 1.7, 3.1, WC); wall(1.1, 3.4, 0.2, 2.75, 1.7, 3.1, WC); wall(1.6, 0.95, 0.2, 1.4, 0.475, 3.1, WC); wall(1.6, 0.5, 0.2, 1.4, 3.15, 3.1, WC);
  for (const [w, h, x, y] of [[0.08, 1.95, 0.56, 1.925], [0.08, 1.95, 2.24, 1.925]]) wall(w, h, 0.28, x, y, 3.1, '#ffffff'); wall(1.76, 0.08, 0.34, 1.4, 0.98, 3.1, '#ffffff'); wall(1.76, 0.08, 0.28, 1.4, 2.92, 3.1, '#ffffff');
  wall(0.2, 3.4, 6.6, -3.1, 1.7, 0, WC); wall(0.2, 3.4, 6.6, 3.1, 1.7, 0, WC); wall(6.6, 3.4, 0.2, 0, 1.7, -3.1, WC);
  wall(6.8, 0.2, 6.8, 0, 3.45, 0, '#f0e6d6'); wall(6.6, 0.12, 0.05, 0, 0.13, 2.97, '#ffffff');
  /* desk under the window */
  box(1.7, 0.06, 0.8, '#9a6b3d', BX + 1.4, 0.81, BZ + 2.55, bedroom); for (const [x, z] of [[0.7, 0.32], [-0.7, 0.32], [0.7, -0.32], [-0.7, -0.32]]) box(0.07, 0.78, 0.07, ST, BX + 1.4 + x, 0.42, BZ + 2.55 + z, bedroom);
  box(0.5, 0.06, 0.4, '#d62839', BX + 0.75, 0.87, BZ + 2.6, bedroom); box(0.5, 0.06, 0.4, '#2f6fe0', BX + 0.75, 0.93, BZ + 2.6, bedroom);
  /* bed on the left, rug, shelf */
  box(1.6, 0.35, 2.3, '#8a5a34', BX - 2.2, 0.2, BZ + 1.5, bedroom); box(1.5, 0.22, 2.1, '#ff9ec2', BX - 2.2, 0.48, BZ + 1.55, bedroom); box(1.1, 0.14, 0.45, '#ffffff', BX - 2.2, 0.66, BZ + 2.55, bedroom);
  box(2.4, 0.03, 1.8, '#9b8de0', BX - 0.2, 0.08, BZ + 0.2, bedroom);
  /* wall calendar (left of the window) */
  const calC = document.createElement('canvas'); calC.width = 256; calC.height = 300; const cg = calC.getContext('2d'); cg.fillStyle = '#ffffff'; cg.fillRect(0, 0, 256, 300); cg.fillStyle = '#e8573c'; cg.fillRect(0, 0, 256, 56); cg.strokeStyle = '#8a8f98'; cg.lineWidth = 3; cg.fillStyle = '#333'; cg.font = '900 26px Inter, sans-serif'; cg.textAlign = 'center'; cg.textBaseline = 'middle';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { cg.strokeRect(8 + c * 34, 66 + r * 44, 34, 44); const n = r * 7 + c + 1; if (n <= 31) { cg.font = '700 18px Inter, sans-serif'; cg.fillText(String(n), 25 + c * 34, 88 + r * 44); } }
  const calT = new THREE.CanvasTexture(calC); calT.colorSpace = THREE.SRGBColorSpace; const cal = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.29), new THREE.MeshStandardMaterial({ map: calT })); cal.position.set(BX - 0.35, 1.9, BZ + 2.985); cal.rotation.y = Math.PI; bedroom.add(cal); bedroom.userData.cal = cal;
  bedroom.userData.xs = [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(BX - 0.35 + [0.297, 0.15, 0.0][i], 1.98, BZ + 2.97); bedroom.add(g); for (const a of [0.78, -0.78]) { const b = box(0.3, 0.05, 0.02, '#d62828', 0, 0, 0, g); b.rotation.z = a; } return g; }); }

// ===================== library interior (off in the west) =====================
const LX = -90, LZ = 60; clearTrees(LX, LZ, 16);
makeInterior(LX, LZ, 7.6, 8.6);
const libR = newSet();
{ const wall = (w, h, d, x, y, z, c) => { const m = box(w, h, d, c, LX + x, y, LZ + z, libR, { sharp: true }); m.castShadow = false; return m; };
  box(7.6, 0.1, 8.6, '#b58a5a', LX, 0.03, LZ, libR, { sharp: true }).castShadow = false;
  wall(7.6, 3.4, 0.2, 0, 1.7, 4.4, '#e8d9b5'); wall(0.2, 3.4, 8.6, -3.7, 1.7, 0, '#e8d9b5'); wall(0.2, 3.4, 8.6, 3.7, 1.7, 0, '#e8d9b5'); wall(7.6, 3.4, 0.2, 0, 1.7, -4.4, '#e8d9b5'); wall(7.8, 0.2, 8.8, 0, 3.45, 0, '#f0e6d6');
  const bc = (x, z, ry, n) => { const g = new THREE.Group(); g.position.set(LX + x, 0.08, LZ + z); g.rotation.y = ry; libR.add(g);
    box(1.6, 2.4, 0.06, '#6d4c41', 0, 1.2, -0.17, g); for (const s of [-1, 1]) box(0.06, 2.4, 0.4, '#8a5a34', s * 0.77, 1.2, 0, g); for (let r = 0; r < 5; r++) { box(1.6, 0.05, 0.4, '#8a5a34', 0, 0.02 + r * 0.5, 0, g); if (r < 4) { let x0 = -0.7; const rg = rng(n * 10 + r); while (x0 < 0.68) { const w = 0.07 + rg() * 0.09, h = 0.28 + rg() * 0.14; box(w, h, 0.26, ['#d62839', '#2f6fe0', '#2e8b57', '#ffd23f', '#c77dff', '#ff8a1f', '#14396b'][Math.floor(rg() * 7)], x0 + w / 2, 0.07 + r * 0.5 + h / 2, 0, g); x0 += w + 0.012; } } } box(1.6, 0.06, 0.4, '#8a5a34', 0, 2.4, 0, g); };
  for (let i = 0; i < 4; i++) bc(-2.45 + i * 1.65, 4.1, Math.PI, i);   /* along the back wall (+z), facing the room */
  for (let i = 0; i < 4; i++) bc(-3.4, 3.2 - i * 1.65, Math.PI / 2, 10 + i);   /* along the left wall (-x) */
  for (let i = 0; i < 2; i++) bc(3.4, 1.8 - i * 1.65, -Math.PI / 2, 20 + i);
  /* reading table, chairs and a rug */
  box(2.6, 0.07, 1.1, '#a8744a', LX + 0.9, 0.8, LZ - 0.7, libR); for (const [x, z] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) box(0.09, 0.78, 0.09, ST, LX + 0.9 + x, 0.42, LZ - 0.7 + z, libR);
  box(0.6, 0.05, 0.5, '#2f6fe0', LX + 1.9, 0.86, LZ - 0.6, libR); box(0.5, 0.05, 0.4, '#d62839', LX + 1.9, 0.91, LZ - 0.6, libR);
  box(3.6, 0.03, 2.6, '#a24a4a', LX + 0.9, 0.08, LZ - 0.7, libR).castShadow = false;
  const chair = (x, z, ry) => { const g = new THREE.Group(); g.position.set(LX + x, 0.08, LZ + z); g.rotation.y = ry; libR.add(g); box(0.55, 0.06, 0.55, '#d9a45b', 0, 0.46, 0, g); box(0.55, 0.6, 0.06, '#d9a45b', 0, 0.78, -0.26, g); for (const [x2, z2] of [[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]]) box(0.06, 0.44, 0.06, ST, x2, 0.22, z2, g); };
  chair(-0.2, 0.55, Math.PI); chair(2.0, 0.55, Math.PI);
  /* backpack on the floor, open at the top (the report climbs in) */
  const pk = new THREE.Group(); pk.position.set(LX - 1.0, 0.08, LZ + 0.2); libR.add(pk); libR.userData.pack = pk;
  { const C = '#e8573c'; box(0.8, 0.06, 0.4, C, 0, 0.03, 0, pk); box(0.8, 0.5, 0.05, C, 0, 0.25, -0.18, pk); box(0.8, 0.5, 0.05, C, 0, 0.25, 0.18, pk); for (const s of [-1, 1]) box(0.05, 0.5, 0.4, C, s * 0.38, 0.25, 0, pk); box(0.8, 0.07, 0.08, '#b13a24', 0, 0.52, 0.2, pk); box(0.12, 0.16, 0.04, '#ffd23f', 0, 0.3, 0.21, pk);
    box(0.6, 0.3, 0.1, '#b13a24', 0, 0.17, -0.24, pk); box(0.5, 0.03, 0.02, '#ffd23f', 0, 0.3, -0.296, pk); for (const x of [-0.27, 0.27]) box(0.07, 0.5, 0.03, '#2a2a30', x, 0.27, -0.215, pk); box(0.2, 0.06, 0.05, '#2a2a30', 0, 0.55, 0.17, pk); const fl = box(0.8, 0.05, 0.3, '#b13a24', 0, 0.58, 0.3, pk); fl.rotation.x = -0.6; for (const x of [-0.25, 0.25]) box(0.07, 0.1, 0.03, '#ffd23f', x, 0.45, -0.22, pk); }
  libR.userData.pad = null; }

// ---- the teacher's stack: six papers lying on the library table ----
const stackP = [0, 1, 2, 3, 4, 5].map(i => makePaper(i % 2 ? 'plain' : 'math', { w: 0.5, h: 0.68, leg: 0.24 }));

// ---- more props for the sets ----
libR.userData.chairs = []; /* chairs are toggled per shot */
{ const chair = (x, z, ry) => { const g = new THREE.Group(); g.position.set(LX + x, 0.08, LZ + z); g.rotation.y = ry; libR.add(g); box(0.55, 0.06, 0.55, '#d9a45b', 0, 0.46, 0, g); box(0.55, 0.6, 0.06, '#d9a45b', 0, 0.78, -0.26, g); for (const [x2, z2] of [[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]]) box(0.06, 0.44, 0.06, ST, x2, 0.22, z2, g); return g; };
  libR.userData.chairs.push(chair(0.9, -1.75, 0)); /* Zoe's chair */ }
{ const bc = (x, z, ry, n) => { const g = new THREE.Group(); g.position.set(LX + x, 0.08, LZ + z); g.rotation.y = ry; libR.add(g);
    box(1.6, 2.4, 0.06, '#6d4c41', 0, 1.2, -0.17, g); for (const s of [-1, 1]) box(0.06, 2.4, 0.4, '#8a5a34', s * 0.77, 1.2, 0, g); for (let r = 0; r < 5; r++) { box(1.6, 0.05, 0.4, '#8a5a34', 0, 0.02 + r * 0.5, 0, g); if (r < 4) { let x0 = -0.7; const rg = rng(n * 10 + r); while (x0 < 0.68) { const w = 0.07 + rg() * 0.09, h = 0.28 + rg() * 0.14; box(w, h, 0.26, ['#d62839', '#2f6fe0', '#2e8b57', '#ffd23f', '#c77dff', '#ff8a1f', '#14396b'][Math.floor(rg() * 7)], x0 + w / 2, 0.07 + r * 0.5 + h / 2, 0, g); x0 += w + 0.012; } } } box(1.6, 0.06, 0.4, '#8a5a34', 0, 2.4, 0, g); };
  for (let i = 0; i < 4; i++) bc(-2.45 + i * 1.65, -4.05, 0, 30 + i); }

// ---- ink lines that appear on the report while Zoe writes ----
const ink = new THREE.Group(); scene.add(ink); ink.visible = false; specials.push(ink);
const inkLines = [0, 1, 2, 3, 4].map(i => { const m = box(0.5, 0.004, 0.025, '#1b3a8a', 0, 0, 0, ink); m.castShadow = false; return m; });
function chatter() {}
/* a paper's right hand can hold the stolen donut */
const donut = new THREE.Group(); { const d = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 8, 16), mat('#ff8fab')); donut.add(d); const ic = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.048, 8, 16, Math.PI * 1.6), mat('#ff5fa2')); ic.position.z = 0.012; donut.add(ic); }
hero.holds = [hero.hold]; hero.hold.add(donut); donut.visible = false;
const heroL = new THREE.Group(); heroL.position.set(0, -0.36, 0.05); hero.arms[0].add(heroL); const donutL = donut.clone(); heroL.add(donutL); donutL.visible = false;

clouds.forEach(c => c.traverse(m => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); }));
// ===================== frame reset =====================
function frameReset(t) {
  FLASH = 0; HANDHELD = Math.min(1, t / 0.5, (END - t) / 0.5);
  for (const p of PAPERS) p.reset();
  donut.visible = donutL.visible = false;
  for (const d of ducks) { d.position.set(d.userData.base[0], 0.1, d.userData.base[1]); d.rotation.y = d.userData.base[2]; d.rotation.x = 0; }
  zoe.g.visible = false; ink.visible = false;
  for (const x of bedroom.userData.xs) x.scale.setScalar(0.001);
  for (const c of libR.userData.chairs) c.visible = true;
  for (const d of bakery.userData.donuts) d.visible = true;
  bakery.userData.sign.visible = true; park.userData.sign.visible = true; fireSt.userData.sign.visible = true; libF.userData.sign.visible = true; bus.userData.sign.visible = true;
  bus.position.set(1.6, RDY + 0.0, BZ0);
  libR.userData.pack.visible = true;
}
function afterShot() { moon.position.copy(camera.position).add(V(-380, 460, -1050)); sunDisk.position.copy(camera.position).add(V(-700, 90, -900)); }
const wp = new THREE.Vector3();
function tail(n) { return n; }

// ===================== the hook (also the loop tail): the science report sprints at the camera, Zoe chasing =====================
const HOOK_CAM = [[0.75, 1.0, HZ - 9.6], [0.75, 1.1, HZ - 10.8], [0.1, 0.95, HZ - 2.5], [0.1, 1.05, HZ - 3.6]];
function hookScene(hk) {
  setTOD('day', V([0, 0, HZ]));
  const zp = HZ - 2.2 - 3.0 * hk, ph = hk * 15;
  paperAt(hero, 0.45, RDY, zp, Math.PI, 1); pRun(hero, ph); hero.setExpr('run');
  place(zoe, -1.25, RDY, zp + 3.3, Math.PI, KID); zoe.setExpr('yell'); chase(zoe, ph - 1.3);
  for (let i = 0; i < 4; i++) { const k = crowd[i], x = (i % 2 ? 1 : -1) * (4.7 + (i >> 1) * 1.3), z = zp + 1.5 + i * 2.2; place(k, x, SWK, z, i % 2 ? -Math.PI / 2 : Math.PI / 2); k.setExpr('shock'); k.armL.rotation.z = -0.9; k.armR.rotation.z = 0.9; }
}

// ===================== SHOTS =====================
const LT = (lt, a, b) => clamp((lt - a) / (b - a));
const PUNCH = [19.39, 31.67];
/* helper: street shot with everything lit as day */
const day = (x, z) => setTOD('day', V([x, 0, z]));
const SHOTS = [
  // 1. HOOK: the science report sprints at the camera, Zoe chasing
  { s: 0, e: 1.5, f(lt, u, t) { cam(...HOOK_CAM, u, 46); hookScene(t); } },
  // 2. "it runs away": pull back, more papers bolt too
  { s: 1.5, e: 3.13, f(lt, u, t) { cam(HOOK_CAM[1], [4.2, 3.3, HZ - 16.5], HOOK_CAM[3], [0, 1.0, HZ - 1.0], u, 48); hookScene(t);
    for (let i = 0; i < 6; i++) { const p = crowdP[i], x = (i % 2 ? 1 : -1) * (1.8 + (i >> 1) * 0.9), z = HZ + 2.2 - 4.2 * (t - 1.5) * (1 + 0.1 * i) + i * 1.3 - 2.5; if (lt > 0.5 && z > HZ - 14) { paperAt(p, x, RDY, z, Math.PI, 0.9); pRun(p, t * 16 + i * 2); } } } },
  // 3. "Math sheets sprint." (3 math sheets bolt at the camera, speed lines)
  { s: 3.13, e: 4.48, f(lt, u, t) { day(0, 74); cam([-2.8, 1.1, 66.0], [-2.4, 1.1, 66.0 - 2.2], [-0.3, 0.9, 71.0], [-0.3, 0.9, 69], u, 50);
    mathP.forEach((p, i) => { const z = 74.5 - 6.5 * lt - i * 1.3, x = -1.0 + i * 0.9; paperAt(p, x, RDY, z, Math.PI, 1); pRun(p, t * 19 + i * 1.7, 1.0); p.setExpr('run'); });
    if (t > 3.70) FX.speedLines(3.70, null, { dur: 0.7 }); FX.pop(3.70, 'WHOOSH!', mathP[1].g, { size: 0.8 }); } },
  // 4. "Book reports waddle." (two fat papers waddle slowly)
  { s: 4.48, e: 5.88, f(lt, u, t) { day(0, 74); cam([0.0, 0.9, 66.5], [0.3, 1.0, 66.8], [0.0, 0.8, 71.5], [0.1, 0.9, 71.5], u, 46);
    bookP.forEach((p, i) => { paperAt(p, -0.75 + i * 1.5, RDY, 70.8 - 0.55 * lt - i * 0.4, Math.PI - 0.15 + i * 0.3, 1); pWaddle(p, t + i, 5.2); p.setExpr('happy'); });
    zoe.at(0, 0, 0, 0); zoe.g.visible = false; } },
  // 5. "Spelling lists just hop."
  { s: 5.88, e: 7.37, f(lt, u, t) { day(0, 74); cam([-1.2, 0.8, 66.2], [-0.5, 0.9, 66.4], [0.0, 0.9, 71.5], [0.0, 0.9, 70.0], u, 48);
    spellP.forEach((p, i) => { const off = i * 0.33, ph = t * 2 + off; paperAt(p, -1.2 + i * 1.2, RDY, 71.5 - 0.9 * lt - i * 0.5, Math.PI + (i - 1) * 0.2, 1); pHop(p, ph); p.setExpr('happy');
      for (let n = Math.floor(ph) - 1; n <= Math.floor(ph) + 1; n++) { const t0 = (n + 0.7 - off) / 2; if (t0 > 5.88 && t0 < 7.37 && Math.abs(t - t0) < 1.0) FX.impact(t0, [-1.2 + i * 1.2, RDY + 0.02, 71.5 - 0.9 * (t0 - 5.88) - i * 0.5], { kind: 'land', size: 0.6 }); } }); } },
  // 6. "My cousin's poem took a bus to the beach."
  { s: 7.20, e: 9.39, f(lt, u, t) { day(0, BZ0); show(bus);
    cam([-6.8, 1.5, BZ0 + 0.0], [-6.6, 1.5, BZ0 + 0.0], [1.6, 1.2, BZ0 + 0.0], [1.6, 1.2, BZ0 + 0.0], u, 58);
    const go = sm(8.95, 9.39, t); bus.position.z = BZ0 + 0.9 * go * go; bus.position.y = RDY + Math.sin(t * 40) * 0.01 * go;
    const w = LT(t, 7.2, 8.3), onStep = w >= 1; const px = lerp(-3.4, 0.35, ease(w)), pz = onStep ? BZ0 + 1.55 + (bus.position.z - BZ0) : lerp(BZ0 + 2.3, BZ0 + 1.55, ease(w));
    paperAt(poem, px, onStep ? RDY + 0.2 : RDY, pz, onStep ? -Math.PI / 2 : -Math.PI / 2 + 1.0 * (1 - w), 1); poem.setExpr('happy');
    if (!onStep) pRun(poem, t * 11, 0.7); else { pIdle(poem, t); poem.arms[1].rotation.z = 2.3 + Math.sin(t * 9) * 0.3; }
    place(cousin, -0.3, RDY, BZ0 - 1.4, Math.PI / 2, KID); cousin.setExpr(t > 8.9 ? 'happy' : 'nervous'); cousin.armR.rotation.z = 2.4 + Math.sin(t * 7) * 0.35;
    if (t > 8.95) FX.sound(8.95, 'HONK!', V([1.6, 3.4, BZ0 + 2.0]), { size: 0.7 }); } },
  // 7. "I'm Zoe,"
  { s: 9.39, e: 10.70, f(lt, u, t) { day(-3, 40); cam([-2.6, 1.3, 37.2], [-2.8, 1.3, 37.6], [-4.7, 1.15, 41.0], [-4.7, 1.15, 41.0], u, 40);
    place(zoe, -4.7, SWK, 41.0, Math.atan2(-2.6 + 4.7, 37.2 - 41.0) + 0.1, KID); zoe.setExpr(lt > 0.15 ? 'grin' : 'smile'); zoe.armR.rotation.z = 2.5 + Math.sin(t * 9) * 0.3; zoe.headG.rotation.z = Math.sin(t * 3) * 0.05; } },
  // 8. "and I forgot my science report," (desk, the report lies forgotten)
  { s: 10.70, e: 11.75, f(lt, u, t) { setTOD('interior', V([BX, 0, BZ])); show(bedroom); cam([BX + 0.9, 2.25, BZ - 0.5], [BX + 1.1, 2.2, BZ - 0.1], [BX + 1.4, 0.9, BZ + 2.5], [BX + 1.4, 0.9, BZ + 2.55], u, 52);
    pLay(hero, BX + 1.4, 0.84, BZ + 2.5, Math.PI); hero.setExpr('smug'); place(zoe, BX - 0.5, 0.08, BZ + 1.1, 0.6, KID); zoe.setExpr('nervous'); zoe.armL.rotation.z = -0.4; zoe.armR.rotation.x = -2.6; zoe.headG.rotation.x = 0.2; } },
  // 9. "for three days." (three red X on the calendar)
  { s: 11.75, e: 12.92, f(lt, u, t) { setTOD('interior', V([BX, 0, BZ])); show(bedroom); cam([BX - 0.35, 1.75, BZ + 0.1], [BX - 0.3, 1.8, BZ + 0.4], [BX - 0.35, 1.8, BZ + 3.0], [BX - 0.35, 1.8, BZ + 3.0], u, 46);
    bedroom.userData.xs.forEach((g, i) => { const k = easeOutBack(clamp((t - (11.9 + i * 0.3)) / 0.22), 2.4); g.scale.setScalar(Math.max(0.001, k * 0.55)); }); } },
  // 10. "This morning, it had legs." (it sits up and pops its legs)
  { s: 12.92, e: 14.69, f(lt, u, t) { setTOD('interior', V([BX, 0, BZ])); show(bedroom); cam([BX + 0.8, 1.3, BZ - 0.7], [BX + 1.0, 1.3, BZ - 0.5], [BX + 1.4, 0.99, BZ + 2.6], [BX + 1.4, 0.99, BZ + 2.6], u, 54);
    const k = easeOutBack(LT(t, 13.45, 13.94), 1.3), lg = easeOutBack(LT(t, 13.94, 14.25), 2.6);
    paperAt(hero, BX + 1.4, lerp(0.84 + 0.025 - hero.base, 0.84, clamp(k)), BZ + 2.5, Math.PI); hero.pivot.rotation.x = -Math.PI / 2 * (1 - k); hero.setExpr(t > 13.94 ? 'happy' : 'smug');
    for (const l of hero.legs) l.scale.setScalar(Math.max(0.001, lg)); if (t > 13.94) { pIdle(hero, t, 2); hero.legs[0].rotation.x = Math.sin(t * 12) * 0.5 * clamp((t - 14.1) * 3); hero.legs[1].rotation.x = -Math.sin(t * 12) * 0.5 * clamp((t - 14.1) * 3); }
    FX.sound(13.94, 'POP!', V([BX + 2.1, 1.9, BZ + 2.4]), { size: 0.7 });
    place(zoe, BX - 0.9, 0.08, BZ + 0.6, 0.8, KID); zoe.setExpr(t > 13.94 ? 'shock' : 'nervous'); if (t > 13.94) { zoe.armL.rotation.z = -0.9; zoe.armR.rotation.z = 0.9; } } },
  // 11. "It jumped off my desk, and out the window." [Rip.]
  { s: 14.69, e: 16.3, f(lt, u, t) { setTOD('interior', V([BX, 0, BZ])); show(bedroom); cam([BX + 1.2, 1.5, BZ - 0.5], [BX + 1.3, 1.55, BZ - 0.1], [BX + 1.4, 1.5, BZ + 3.0], [BX + 1.4, 1.7, BZ + 3.0], u, 60);
    const j = LT(t, 14.95, 16.15), z = lerp(BZ + 2.5, BZ + 4.6, j), y = 0.84 + 0.62 * 4 * j * (1 - j) + (j > 0.9 ? 0 : 0);
    paperAt(hero, BX + 1.4, y + 0.0, z, Math.PI, 1); hero.setExpr('run'); const air = j > 0 && j < 1; hero.legs[0].rotation.x = air ? -0.9 : 0; hero.legs[1].rotation.x = air ? -0.6 : 0; hero.arms[0].rotation.z = -1.2; hero.arms[1].rotation.z = 1.2; hero.pivot.rotation.x = 0.1 + (j > 0.2 ? 0.15 : 0);
    const wind = t < 14.95 ? Math.sin((t - 14.69) / 0.26 * Math.PI) * 0.15 : 0; hero.pivot.rotation.x -= wind * 1; if (t < 14.95) hero.pivot.scale.y = 1 - 0.12 * Math.sin(LT(t, 14.7, 14.95) * Math.PI);
    FX.sound(14.7, 'RIP!', V([BX + 2.2, 2.0, BZ + 2.5]), { size: 0.9 });
    place(zoe, BX - 0.2, 0.08, BZ + 1.3, 0.5, KID); zoe.setExpr('yell'); zoe.armL.rotation.z = -2.3; zoe.armR.rotation.x = -2.7; zoe.hips.rotation.x = 0.15 + 0.1 * Math.sin(t * 9); } },
  // 12. exterior: out the window, lands, runs
  { s: 16.3, e: 16.97, f(lt, u, t) { day(BX + 1.4, BZ + 6); cam([BX + 4.6, 1.3, BZ + 10.5], [BX + 4.0, 1.35, BZ + 10.0], [BX + 1.6, 1.9, BZ + 3.6], [BX + 1.6, 1.4, BZ + 5.0], u, 52); show(bedroom);
    const f = LT(t, 16.3, 16.62), y = lerp(1.4, 0, f * f), run = t > 16.62; const z = BZ + 3.6 + 1.2 * f + (run ? (t - 16.62) * 5.5 : 0);
    paperAt(hero, BX + 1.4 + (run ? (t - 16.62) * 0.8 : 0), y, z, run ? 0.15 : 0.0, 1); hero.setExpr('run'); if (run) pRun(hero, t * 15); else { hero.legs[0].rotation.x = -0.6; hero.legs[1].rotation.x = -0.9; hero.arms[0].rotation.z = -1.4; hero.arms[1].rotation.z = 1.4; hero.pivot.rotation.x = -0.3 * (1 - f) + 0.3 * f; hero.pivot.rotation.z = 0.4 * (1 - f); }
    if (t > 16.6 && t < 16.64) { } FX.impact(16.62, [BX + 1.45, 0.03, BZ + 4.8], { kind: 'land', size: 0.9 });
    place(zoe, BX + 1.4, 0.08, BZ + 2.45, Math.PI * 0 + 0, KID * 1.0); zoe.setExpr('yell'); zoe.armL.rotation.z = -2.3; zoe.armR.rotation.z = 2.3; zoe.g.position.y = 0.08 + 0.2 + 0; } },
  // 13. "I chased it past the bakery," (bakery wide, sign in full)
  { s: 16.97, e: 18.6, f(lt, u, t) { day(5, 97); show(bakery); cam([-6.3, 1.9, 96.6], [-6.0, 1.9, 96.6], [7.4, 1.8, 96.9], [7.4, 1.8, 96.9], u, 58);
    const pz = 100.5 - 5.0 * lt - 0.0, zz = pz + 3.0; paperAt(hero, 4.9, SWK, pz, Math.PI, 1); pRun(hero, t * 15); hero.setExpr('run'); place(zoe, 4.6, SWK, zz, Math.PI, KID); chase(zoe, t * 15 - 1.2); zoe.setExpr('yell');
    place(baker, 7.45, SWK, 95.4, -Math.PI / 2, 1); baker.setExpr('smile'); baker.armR.rotation.z = 0.3 + Math.sin(t * 3) * 0.1; } },
  // 14. "where it stole a donut." (grabs it from the tray, holds it at face height)
  { s: 18.6, e: 19.83, f(lt, u, t) { day(5, 95); show(bakery); bakery.userData.sign.visible = false; cam([3.2, 1.3, 89.4], [3.6, 1.3, 89.7], [5.7, 0.75, 95.2], [5.6, 0.75, 95.2], u, 46);
    const grab = LT(t, 18.85, 19.22), has = t > 19.22, rn = t > 19.6; const z = rn ? Math.max(90.9, 95.1 - (t - 19.6) * 5.6) : 95.1;
    paperAt(hero, 5.2, SWK, z, Math.PI, 1); hero.setExpr(has ? 'smug' : 'run'); if (rn) pRun(hero, t * 17); else pIdle(hero, t);
    hero.arms[0].rotation.x = 0; hero.arms[0].rotation.z = has ? -1.6 : -0.25 - 1.3 * easeOutBack(grab, 1.2); if (has) donutL.visible = true;
    for (let i = 0; i < 4; i++) bakery.userData.donuts[i].visible = !(i === 1 && has);
    FX.pop(19.22, 'SWIPE!', V([5.9, 1.9, 95.1]), { size: 0.8 });
    place(baker, 7.45, SWK, 95.4, -Math.PI / 2, 1); baker.setExpr(t > 19.3 ? 'shock' : 'smile'); if (t > 19.3) { baker.armL.rotation.z = -0.9; baker.armR.rotation.z = 0.9; }
    place(zoe, 4.6, SWK, Math.max(92.6, t < 19.6 ? lerp(100.0, 96.2, ease(LT(t, 18.6, 19.5))) : 96.2 - (t - 19.5) * 4.5), Math.PI, KID); chase(zoe, t * 14); zoe.setExpr('strain'); } },
  // 15. "Past the park," (park wide with the PARK sign)
  { s: 19.83, e: 20.8, f(lt, u, t) { day(-8, 73); show(park); cam([2.4, 1.55, 71.5], [2.4, 1.55, 71.5], [-8.6, 1.3, 72.5], [-8.6, 1.3, 72.5], u, 56);
    const z = 76.5 - 5.0 * (t - 19.83); paperAt(hero, -4.9, SWK, z, Math.PI, 1); pRun(hero, t * 15); hero.setExpr('run');
    place(zoe, -4.9, SWK, z + 2.3, 0, KID); zoe.g.rotation.y = Math.PI; chase(zoe, t * 15 - 1); zoe.setExpr('yell');
    ducks.forEach((d, i) => { d.position.y = 0.1 + Math.sin(t * 3 + i) * 0.015; d.rotation.y = d.userData.base[2] + Math.sin(t * 1.3 + i) * 0.2; }); } },
  // 16. "where it hid with the ducks." (paper crouches among the ducks)
  { s: 20.8, e: 22.09, f(lt, u, t) { day(-9, 74); show(park); park.userData.sign.visible = false; cam([-3.6, 1.15, 77.8], [-3.9, 1.2, 77.2], [-10.9, 0.75, 73.8], [-10.9, 0.75, 73.8], u, 48);
    paperAt(hero, -10.9, 0.1, 73.9, 1.57, 0.95); hero.g.rotation.y = 1.57; hero.pivot.scale.y = 0.82; hero.legs[0].rotation.x = hero.legs[1].rotation.x = 0.0; hero.setExpr('scared'); pShake(hero, t, 0.4); hero.pivot.scale.y = 0.85; hero.pivot.position.y = hero.base - 0.07;
    ducks.forEach((d, i) => { d.position.y = 0.1 + Math.abs(Math.sin(t * 2 + i)) * 0.02; d.rotation.y = faceTo({ g: { position: d.position } }, -10.9, 73.9) + (i - 2.5) * 0.12; });
    FX.pop(21.5, 'QUACK!', ducks[1], { size: 0.7 }); place(zoe, -8.3, SWK, 70.3, 0.1, KID); zoe.setExpr('nervous'); zoe.hips.position.y = 0.55; zoe.legL.rotation.x = zoe.legR.rotation.x = -0.9; zoe.headG.rotation.y = 0.3; } },
  // 17. "Past the fire station, where it slid down the pole."
  { s: 22.09, e: 24.85, f(lt, u, t) { day(7, 52); show(fireSt); const med = t >= 23.33, land0 = t > 24.32; const sl = LT(t, 23.62, 24.32);
    if (!med) cam([-5.6, 2.3, 53.0], [-5.1, 2.3, 53.0], [7.4, 2.5, 52.3], [7.4, 2.5, 52.3], u, 54);
    else { const ry0 = t < 23.62 ? 3.36 : (land0 ? SWK : lerp(3.36, SWK, sl * sl)), ly = ry0 + lerp(-0.05, 0.5, (ry0 - SWK) / 3.2); cam([0.2, ly + 0.2, 53.9], [0.2, ly + 0.2, 53.9], [6.4, ly, 53.9], [6.4, ly, 53.9], 0, 46); FOCUS = V([6.1, ly, 53.6]); }
    const poleZ = 54.3, hz = poleZ - 0.79; const door = LT(t, 22.7, 23.0), walk1 = LT(t, 23.0, 23.5), land = t > 24.32; const RS = 1.4, gz = poleZ - 0.89;
    let x, y, z = hz, ry = -Math.PI / 2;
    if (t < 22.7) { paperAt(hero, 7.3, -9, hz, ry); } else if (t < 23.62) { x = lerp(7.35, 6.0, ease(walk1)); y = 3.36; paperAt(hero, x, y, hz + lerp(0.5, 0, ease(walk1)), ry, 1.15); pRun(hero, t * 9, 0.4); hero.setExpr('smug'); if (med) { hero.g.scale.setScalar(RS); hero.g.position.z = lerp(hz + 0.5, gz, ease(walk1)); } }
    else if (!land) { y = lerp(3.36, SWK, sl * sl); paperAt(hero, 6.0, y, gz, ry, RS); hero.setExpr('happy'); hero.arms[1].rotation.z = 1.55; hero.arms[1].rotation.x = 0; hero.arms[0].rotation.z = -0.5; hero.legs[0].rotation.x = -0.5; hero.legs[1].rotation.x = -0.3; hero.pivot.rotation.x = 0; }
    else { paperAt(hero, 6.0, SWK, gz - (t - 24.32) * 1.5, Math.PI, RS); pRun(hero, t * 15); hero.setExpr('run'); }
    if (t > 23.62 && t < 24.4) FX.pop(23.8, 'ZIP!', V([6.4, 3.9, 50.8]), { size: 0.7 }); FX.impact(24.32, [6.0, SWK + 0.02, 53.4], { kind: 'land', size: 0.9 });
    place(fireman, 6.1, SWK, 50.2, -Math.PI / 2 - 0.3, 1); fireman.setExpr(t > 23.0 ? 'shock' : 'smile'); if (t > 23.2) { fireman.armL.rotation.z = -0.8; fireman.armR.rotation.z = 0.8; }
    const zx = med ? 5.2 : 3.0, zz = med ? lerp(58.5, 55.0, ease(LT(t, 24.23, 24.85))) : lerp(60.5, 50.5, ease(LT(t, 22.1, 24.3))); place(zoe, zx, RDY, zz, Math.PI, KID); if (t < 24.3) { chase(zoe, t * 14); zoe.setExpr('yell'); } else { zoe.setExpr('strain'); zoe.hips.rotation.x = 0.4; zoe.armL.rotation.x = zoe.armR.rotation.x = -0.4; } zoe.g.rotation.y = Math.PI; } },
  // 18. "Half the town cheered for me."
  { s: 24.85, e: 26.44, f(lt, u, t) { day(0, 72); cam([4.8, 1.55, 66.6], [4.4, 1.55, 66.9], [-1.4, 1.35, 72.2], [-1.6, 1.35, 72.2], u, 48); FX.weather('confetti', { density: 0.7 });
    place(zoe, 0.0, RDY, 72.5, 1.2, KID); zoe.setExpr('grin'); zoe.armR.rotation.z = 2.5 + Math.sin(t * 8) * 0.2; zoe.armL.rotation.z = -0.4; zoe.g.position.y += Math.abs(Math.sin(t * 6)) * 0.06;
    for (let i = 0; i < 7; i++) { const k = crowd[8 + i], [a, b, c] = crowdSeed[i]; const x = -3.4 - (i % 3) * 1.15 - a * 0.4, z = 69.6 + Math.floor(i / 3) * 1.6 + i * 0.35 + b * 0.4; place(k, x, gy(x), z, Math.atan2(0 - x, 72.5 - z)); cheer(k, t, i); } } },
  // 19. "The other half cheered for the report."
  { s: 26.44, e: 28.3, f(lt, u, t) { day(1, 72); cam([-3.4, 1.5, 66.6], [-3.0, 1.5, 67.0], [2.4, 1.4, 72.2], [2.8, 1.4, 72.2], u, 48); FX.weather('confetti', { density: 0.7 });
    box(0.9, 0.45, 0.9, '#8a5a34', 0, 0, 0, null); paperAt(hero, 3.0, RDY + 0.5, 72.5, -1.1, 1); hero.setExpr('smug'); pIdle(hero, t, 2); hero.arms[1].rotation.z = 1.0 + Math.sin(t * 6) * 0.3; hero.arms[0].rotation.z = -0.5;
    for (let i = 0; i < 7; i++) { const k = crowd[15 + i], [a, b, c] = crowdSeed[i + 10]; const x = 4.5 + (i % 3) * 1.1 + a * 0.4, z = 69.8 + Math.floor(i / 3) * 1.7 + i * 0.3 + b * 0.4; place(k, x, gy(x), z, Math.atan2(3.0 - x, 72.5 - z)); cheer(k, t, i); }
    place(zoe, -0.4, RDY, 70.3, 0.7, KID); zoe.setExpr('deadpan'); crossArms(zoe); zoe.headG.rotation.y = 0.2; } },
  // 20. "I tried a butterfly net." (running up with the net)
  { s: 28.3, e: 29.52, f(lt, u, t) { day(0, 66); cam([-0.4, 1.15, 59.0], [-0.4, 1.2, 59.0], [-0.4, 1.0, 66.0], [-0.4, 1.0, 64.0], u, 50);
    const pz = 68.5 - 4.5 * lt; paperAt(hero, 0.2, RDY, pz, Math.PI, 1); pRun(hero, t * 15); hero.setExpr('run');
    place(zoe, -0.9, RDY, pz + 2.6, Math.PI, KID); chase(zoe, t * 15 - 1); zoe.setExpr('strain'); zoe.hold(net, 'R'); net.visible = true; zoe.armR.rotation.x = -2.4 + Math.sin(t * 15) * 0.1; zoe.armR.rotation.z = 0.2; } },
  // 21. "It ducked."
  { s: 29.52, e: 30.58, f(lt, u, t) { day(0, 62); cam([3.6, 1.1, 56.4], [3.6, 1.1, 56.7], [-0.15, 0.7, 62.0], [-0.15, 0.7, 62.0], u, 56);
    const dk = sm(29.78, 29.95, t) * (1 - sm(30.2, 30.45, t)); const sw = sm(29.6, 29.98, t);
    paperAt(hero, 0.6, RDY, 63.0, -Math.PI / 2 * 0 - 1.1, 1); hero.setExpr(dk > 0.5 ? 'smug' : 'scared'); pIdle(hero, t, 1.5); hero.pivot.scale.y = 1 - 0.5 * dk; hero.pivot.position.y = hero.base - 0.17 - 0.35 * dk * 0.0; hero.pivot.position.y = hero.base - 0.5 * 0.5 * dk * 1.0 * 1 - 0.17 * dk; hero.legs[0].rotation.x = hero.legs[1].rotation.x = -0.6 * dk;
    place(zoe, -0.9, RDY, 60.9, 0.9, KID); zoe.setExpr(t > 29.98 ? 'shock' : 'strain'); zoe.hold(net, 'R'); net.visible = true; zoe.armR.rotation.x = lerp(-2.6, -1.57, sw) * (t < 30.1 ? 1 : 1); zoe.armR.rotation.z = lerp(0.9, -0.3, sw); zoe.hips.rotation.y = lerp(0.9, -0.2, sw) - (t > 30.0 ? 0.2 : 0); zoe.g.rotation.y = 0.9 - 0.5 * sw;
    FX.pop(29.92, 'SWISH!', V([0.0, 1.5, 62.0]), { size: 0.8 }); } },
  // 22. "I yelled, 'Stop!'"
  { s: 30.58, e: 31.94, f(lt, u, t) { day(-3, 50); cam([-2.4, 1.3, 46.6], [-2.6, 1.3, 47.0], [-4.1, 1.25, 50.0], [-4.1, 1.25, 50.0], u, 38);
    place(zoe, -4.1, SWK, 50.0, Math.atan2(-2.4 + 4.1, 46.6 - 50.0), KID); zoe.setExpr(t > 31.4 ? 'yell' : 'strain'); zoe.armR.rotation.x = -1.5; zoe.armR.rotation.z = 0.1; zoe.hips.rotation.x = 0.1; zoe.headG.rotation.z = Math.sin(t * 4) * 0.05;
    FX.ripples(31.48, zoe, { source: 'mouth', size: 0.8, n: 3 }); } },
  // 23. "It ran faster."
  { s: 31.94, e: 33.17, f(lt, u, t) { day(0, 50); cam([-0.8, 0.9, 41.0], [-0.4, 1.0, 41.4], [0.2, 0.9, 47.0], [0.2, 0.9, 45.0], u, 50); FX.speedLines(32.05, null, { dur: 1.0 });
    const z = 50.5 - 14.0 * Math.pow(lt / 1.23, 1.6) - 0.0; paperAt(hero, 0.2, RDY, z, Math.PI, 1); pRun(hero, t * 22, 1.1); hero.setExpr('run'); FX.impact(32.1, [0.2, 0.12, 50.5], { kind: 'dust', size: 0.8 });
    place(zoe, -0.5, RDY, 53.8 - 1.0 * lt, Math.PI, KID); chase(zoe, t * 14); zoe.setExpr('strain'); zoe.hold(net, 'R'); net.visible = true; zoe.armR.rotation.x = -2.2; } },
  // 24. "Finally, I cornered it in the library." (exterior, sign in full; sidewalk at mid frame)
  { s: 33.17, e: 34.3, f(lt, u, t) { day(-6, 30); show(libF); cam([1.4, 1.2, 30.2], [1.4, 1.2, 30.2], [-7.4, 0.9, 30.0], [-7.4, 0.9, 30.0], u, 58);
    const run = LT(t, 33.17, 33.85), inn = LT(t, 33.85, 34.2); let x, z, ry;
    if (run < 1) { x = -4.6; z = lerp(32.4, 30.4, ease(run)); ry = Math.PI; } else { x = lerp(-4.6, -9.6, ease(inn)); z = 30.4 - 0.4 * inn; ry = -Math.PI / 2 + (1 - clamp(inn * 3)) * 1.5; }
    paperAt(hero, x, SWK, z, ry, 1); pRun(hero, t * 15); hero.setExpr('scared'); if (t > 34.18) hero.g.visible = false;
    const zr = LT(t, 33.4, 34.2); place(zoe, -4.6, SWK, lerp(37.5, 32.0, ease(zr)), Math.PI, KID); chase(zoe, t * 13); zoe.setExpr('strain'); if (zr >= 1) { zoe.hips.rotation.x = 0.3; zoe.armL.rotation.x = zoe.armR.rotation.x = -0.3; }
    FX.impact(33.85, [-5.0, SWK + 0.02, 30.4], { kind: 'dust', size: 0.7 }); } },
  // 25. "It was shaking, crumpled into a ball." (Zoe blocks the bookcase corner)
  { s: 34.3, e: 37.47, f(lt, u, t) { setTOD('interior', V([LX, 0, LZ])); show(libR); libR.userData.chairs.forEach(c => c.visible = false); libR.userData.pack.visible = false; cam([LX - 0.3, 1.1, LZ - 2.0], [LX - 0.4, 1.1, LZ - 1.8], [LX - 2.0, 1.0, LZ + 2.9], [LX - 2.0, 1.0, LZ + 2.9], u, 42);
    const cr = sm(36.05, 36.6, t); paperAt(hero, LX - 2.55, 0.08, LZ + 3.0, Math.atan2(2.6, -2.7)); hero.setExpr('scared'); pShake(hero, t, 0.5 + 0.9 * LT(t, 35.3, 36.2)); hero.crumple(cr * 0.9); hero.pivot.position.y = hero.base - 0.05 * cr;
    place(zoe, LX - 1.1, 0.08, LZ + 2.7, 2.66, KID); zoe.setExpr(t > 35.3 ? 'nervous' : 'strain'); zoe.armL.rotation.z = -1.3; zoe.armR.rotation.z = 1.3; zoe.armL.rotation.x = zoe.armR.rotation.x = -0.2; zoe.headG.rotation.z = Math.sin(t * 3) * 0.05; } },
  // 26. "I said, 'I'm sorry,'"
  { s: 37.32, e: 38.98, f(lt, u, t) { setTOD('interior', V([LX, 0, LZ])); show(libR); libR.userData.chairs.forEach(c => c.visible = false); cam([LX + 0.0, 1.35, LZ + 0.2], [LX - 0.05, 1.35, LZ + 0.6], [LX - 1.2, 1.2, LZ + 2.2], [LX - 1.2, 1.2, LZ + 2.2], u, 38);
    paperAt(hero, LX - 2.55, 0.08, LZ + 3.0, Math.atan2(2.6, -2.7)); hero.setExpr('scared'); pShake(hero, t, 0.6); hero.crumple(0.8 - 0.3 * LT(t, 38.2, 38.98));
    place(zoe, LX - 1.3, 0.08, LZ + 2.2, 2.57, KID); zoe.setExpr('nervous'); zoe.armR.rotation.set(-1.2, 0, -0.55); zoe.headG.rotation.x = 0.12; zoe.hips.rotation.x = 0.04; } },
  // 27. "I'll finish you, I promise." (pencil, the paper calms; both faces to camera)
  { s: 38.98, e: 40.7, f(lt, u, t) { setTOD('interior', V([LX, 0, LZ])); show(libR); libR.userData.chairs.forEach(c => c.visible = false); libR.userData.pack.visible = false; cam([LX - 1.6, 1.0, LZ - 0.9], [LX - 1.6, 1.0, LZ - 0.8], [LX - 1.6, 0.85, LZ + 2.2], [LX - 1.6, 0.85, LZ + 2.2], u, 50);
    const c0 = 0.5 - 0.5 * LT(t, 39.0, 40.3); paperAt(hero, LX - 1.3, 0.08, LZ + 2.2, 3.84); hero.setExpr(t > 39.84 ? 'happy' : 'sad'); hero.crumple(c0); pShake(hero, t, 0.6 * c0 * 2);
    place(zoe, LX - 1.95, 0.08, LZ + 2.2, 2.54, KID); sit(zoe); zoe.hips.position.y = 0.27; zoe.setExpr(t > 39.8 ? 'smile' : 'nervous'); zoe.hold(pencil, 'R'); pencil.visible = true; zoe.armR.rotation.set(-1.3, 0, 0.0); zoe.armL.rotation.set(-0.5, 0, -0.3); zoe.legL.rotation.x = zoe.legR.rotation.x = -Math.PI / 2; } },
  // 28. "It climbed into my backpack, all by itself."
  { s: 40.7, e: 42.96, f(lt, u, t) { setTOD('interior', V([LX, 0, LZ])); show(libR); libR.userData.chairs.forEach(c => c.visible = false); cam([LX - 0.5, 0.75, LZ - 2.4], [LX - 0.8, 0.75, LZ - 2.2], [LX - 1.5, 0.78, LZ + 0.2], [LX - 1.3, 0.78, LZ + 0.2], u, 50);
    const hop = LT(t, 41.0, 41.75), sink = LT(t, 41.75, 42.3), px = lerp(LX - 1.9, LX - 1.0, easeOutBack(hop, 0.6)), arc = Math.sin(hop * Math.PI) * 0.25 + 0.54 * ease(hop);
    const gy0 = 0.08 + arc + (hop >= 1 ? -0.05 - 0.0 : 0) - (hop >= 1 ? 0.0 : 0); const yTop = lerp(0.08, 0.18, 0) ; let py = 0.08 + arc; if (hop >= 1) py = lerp(0.62, 0.2, ease(sink));
    paperAt(hero, px, py, lerp(LZ + 0.6, LZ + 0.2, ease(LT(t, 41.0, 41.75))), Math.PI, 0.55); hero.setExpr(hop < 1 ? 'run' : 'happy'); if (hop < 1) { hero.legs[0].rotation.x = -0.7 * Math.sin(hop * Math.PI); hero.legs[1].rotation.x = -0.4 * Math.sin(hop * Math.PI); hero.arms[0].rotation.z = -1.1; hero.arms[1].rotation.z = 1.1; } else { pIdle(hero, t); for (const l of hero.legs) l.rotation.x = -1.4 * sink; }
    if (hop >= 1 && sink > 0.5) for (const l of hero.legs) l.visible = false;
    place(zoe, LX - 1.9, 0.08, LZ - 0.4, Math.PI * 0.5 + 0.9, KID); sit(zoe); zoe.hips.position.y = 0.27; zoe.setExpr(t > 42.1 ? 'happy' : 'shock'); zoe.armL.rotation.set(-0.7, 0, -0.2); zoe.armR.rotation.set(-0.7, 0, 0.2);
    if (t > 42.2) FX.sound(42.25, 'FLOP!', V([LX - 0.5, 0.9, LZ + 0.2]), { size: 0.55 }); } },
  // 29. "I wrote the whole report, at the library table."
  { s: 42.96, e: 45.9, f(lt, u, t) { setTOD('interior', V([LX, 0, LZ])); show(libR); libR.userData.pack.visible = false; cam([LX + 2.2, 2.1, LZ + 1.4], [LX + 1.5, 2.05, LZ + 1.5], [LX + 0.9, 1.05, LZ - 1.2], [LX + 0.9, 1.05, LZ - 1.0], u, 44);
    pLay(hero, LX + 0.9, 0.96, LZ - 0.7, Math.PI); hero.setExpr('happy'); hero.pivot.position.y = hero.base;
    ink.visible = true; inkLines.forEach((m, i) => { const k = clamp((t - (43.3 + i * 0.4)) / 0.4); m.scale.x = Math.max(0.001, k); m.position.set(LX + 0.9 - 0.25 + 0.25 * k, 1.0, LZ - 0.5 - i * 0.1 - 0.3); m.position.x = LX + 0.9 + 0.25 - 0.25 * k + 0.0; m.position.x = LX + 0.9 - (0.5 * (1 - k)) / 2 * 0 + 0.25 - 0.25 * k; m.position.y = 0.985; m.position.z = LZ - 0.45 - i * 0.11; m.scale.x = Math.max(0.001, k); });
    place(zoe, LX + 0.9, 0.08, LZ - 1.75, 0, KID); sit(zoe); zoe.hips.position.y = 0.79; zoe.setExpr('smile'); zoe.legL.rotation.x = zoe.legR.rotation.x = -Math.PI / 2; zoe.hold(pencil, 'R'); pencil.visible = true; zoe.armR.rotation.set(-1.0 + Math.sin(t * 14) * 0.05, 0, 0.0); zoe.armL.rotation.set(-0.95, 0, 0.0); zoe.headG.rotation.x = 0.28; } },
  // 30. "I got an A. My first one, ever." (street, A held high by its corner)
  { s: 46.05, e: 48.45, f(lt, u, t) { day(-4, 36); FX.weather('confetti', { density: 0.9 });
    const zx = -4.3, zz = 36.4, cx = -2.2, cz = 33.6, ry = Math.atan2(cx - zx, cz - zz), rx = [Math.cos(ry), -Math.sin(ry)];
    cam([cx, 1.5, cz], [cx + 0.1, 1.52, cz + 0.1], [zx + 0.5 * rx[0], 1.2, zz + 0.5 * rx[1]], [zx + 0.5 * rx[0], 1.2, zz + 0.5 * rx[1]], u, 48);
    place(zoe, zx, SWK, zz, ry, KID); zoe.setExpr(t > 47.3 ? 'happy' : 'grin'); zoe.armR.rotation.set(0, 0, 2.7); zoe.armL.rotation.z = -0.6 - Math.max(0, Math.sin(t * 7)) * 0.4; zoe.g.position.y += Math.abs(Math.sin(t * 5)) * 0.05;
    zoe.hold(gradedG, 'R'); gradedG.visible = true; gradedG.position.set(0, 0, 0); gradedG.rotation.set(0, 0, -2.7); gradedG.scale.setScalar(1); graded.position.set(0.31, 0.41, -0.08);
    FX.sparkles(46.47, V([zx + 0.3 * rx[0], 2.0, zz + 0.3 * rx[1]]), { size: 0.9, color: '#ffd23f', n: 14 }); } },
  // 31. "Then my teacher gasped."
  { s: 48.45, e: 49.72, f(lt, u, t) { setTOD('interior', V([LX, 0, LZ])); show(libR); libR.userData.chairs.forEach(c => c.visible = false); libR.userData.pack.visible = false; cam([LX + 0.9, 1.5, LZ - 2.9], [LX + 0.9, 1.5, LZ - 2.5], [LX + 1.2, 1.35, LZ + 0.2], [LX + 1.2, 1.35, LZ + 0.2], u, 44);
    stackP.forEach((p, i) => { pLay(p, LX + 1.7 + (i % 2) * 0.02, 0.96 + i * 0.045 + 0.0, LZ - 0.7, Math.PI + (i - 2.5) * 0.04, 1); p.setExpr('happy'); });
    place(teacher, LX + 1.2, 0.08, LZ + 0.55, Math.PI, 0.95); teacher.setExpr(t > 49.0 ? 'shock' : 'smile'); if (t > 49.0) { const k = easeOutBack(clamp((t - 49.0) / 0.2), 3); teacher.armL.rotation.set(-1.0 * k, 0, -0.5 * k); teacher.armR.rotation.set(-1.0 * k, 0, 0.5 * k); } else { teacher.armL.rotation.x = -0.4; }
    FX.sound(49.06, 'GASP!', teacher, { size: 0.75 }); } },
  // 32. "Her stack of grading had legs too."
  { s: 49.72, e: 51.64, f(lt, u, t) { setTOD('interior', V([LX, 0, LZ])); show(libR); libR.userData.chairs.forEach(c => c.visible = false); libR.userData.pack.visible = false; cam([LX + 1.6, 1.4, LZ - 3.6], [LX + 1.8, 1.4, LZ - 3.4], [LX + 1.7, 1.1, LZ - 0.7], [LX + 1.7, 1.1, LZ - 0.7], u, 44);
    stackP.forEach((p, i) => { const up = easeOutBack(LT(t, 50.55 + i * 0.03, 50.85 + i * 0.03), 1.6), lg = easeOutBack(LT(t, 50.7, 50.98), 2.4), hp = LT(t, 51.0 + i * 0.05, 51.5 + i * 0.05);
      const sx = LX + 1.7 + (i % 2) * 0.02, tx = LX + 2.5 + i * 0.35, ty = 0.96, hop = Math.sin(hp * Math.PI) * 0.35;
      paperAt(p, lerp(sx, tx, ease(hp)), lerp(0.96 + i * 0.045 + 0.025 - p.base, 0.96, clamp(up)) * (1 - ease(hp)) + (ease(hp)) * (0.08) + hop, lerp(LZ - 0.7, LZ - 0.7 + (i - 2.5) * 0.3, ease(hp)), Math.PI, 1);
      p.pivot.rotation.x = -Math.PI / 2 * (1 - up); for (const l of p.legs) l.scale.setScalar(Math.max(0.001, lg)); p.setExpr(lg > 0.5 ? 'run' : 'happy'); if (lg > 0.9) { p.legs[0].rotation.x = Math.sin(t * 12 + i) * 0.4; p.legs[1].rotation.x = -Math.sin(t * 12 + i) * 0.4; } });
    FX.sound(50.7, 'POP!', V([LX + 2.7, 2.0, LZ - 0.7]), { size: 0.8 }); for (const p of stackP) if (p.g.position.distanceTo(camera.position) < 1.3) p.g.visible = false;
    place(teacher, LX + 1.2, 0.08, LZ + 0.55, Math.PI, 0.95); teacher.setExpr('shock'); teacher.armL.rotation.set(-1.0, 0, -0.5); teacher.armR.rotation.set(-1.0, 0, 0.5); } },
  // 33. "[Stomp.] Forty papers, running out the door."
  { s: 51.64, e: 53.75, f(lt, u, t) { day(-6, 30); show(libF); cam([2.6, 1.3, 30.2], [2.6, 1.3, 30.2], [-7.4, 0.0, 30.0], [-7.4, 0.0, 30.0], u, 58);
    for (let i = 0; i < 40; i++) { const p = crowdP[i], ti = 51.7 + i * 0.032, a = t - ti; if (a < 0) continue; const zi = 29.35 + ((i * 7) % 10) / 10 * 1.3, v = 6.5, x0 = -10.4;
      const dx = Math.min(a * v, 4.9); let x = x0 + dx, z = zi, ry = Math.PI / 2; const a2 = a - 4.9 / v; if (a2 > 0) { const dir = i % 2 ? 1 : -1; x = x0 + 4.9 + a2 * 1.5; z = zi + dir * a2 * 6.0 * (0.8 + (i % 5) * 0.1); ry = Math.PI / 2 - dir * 0.9; }
      paperAt(p, x, x > -7.2 ? SWK : SWK, z, ry, 0.95); pRun(p, t * 16 + i * 1.3); p.setExpr(i % 4 ? 'run' : 'happy'); }
    FX.impact(51.7, [-8.4, SWK + 0.02, 30.0], { kind: 'dust', size: 1.0, shake: 0.2 }); FX.pop(51.72, 'STOMP!', V([-7.4, 2.0, 28.3]), { size: 0.7 }); for (const p of crowdP) if (p.g.visible && p.g.position.distanceTo(camera.position) < 1.3) p.g.visible = false;
    place(teacher, -5.4, SWK, 33.8, Math.PI / 2 + 0.2, 0.95); teacher.setExpr('shock'); teacher.armL.rotation.z = -2.5; teacher.armR.rotation.z = 2.5; teacher.g.position.y += Math.abs(Math.sin(t * 9)) * 0.05; } },
  // 34. "Turns out, teachers have homework too." (teacher chases her papers)
  { s: 53.75, e: 55.2, f(lt, u, t) { day(0, 56); cam([-1.2, 1.2, 49.0], [-0.8, 1.25, 49.0], [0.0, 1.2, 54.5], [0.0, 1.1, 53.5], u, 44);
    for (let i = 0; i < 3; i++) { const p = crowdP[i]; paperAt(p, -0.9 + i * 0.95, RDY, 57.0 - 3.0 * lt - i * 0.5, Math.PI, 0.95); pRun(p, t * 15 + i * 2); }
    const tz = 60.0 - 3.0 * lt; place(teacher, 0.0, RDY, tz, Math.PI, 0.95); chase(teacher, t * 13); teacher.setExpr('yell'); teacher.hold(net, 'R'); net.visible = true; teacher.armR.rotation.x = -2.3; } },
  // 35. Zoe and the report, smug, "homework too."
  { s: 55.2, e: 56.11, f(lt, u, t) { day(0, 52); cam([2.2, 1.2, 46.4], [1.9, 1.25, 46.7], [-0.4, 1.05, 50.5], [-0.4, 1.05, 50.5], u, 40);
    place(zoe, -1.0, RDY, 50.6, Math.atan2(2.2 + 1.0, 46.4 - 50.6) + 0.0, KID); zoe.setExpr('smug'); crossArms(zoe); zoe.headG.rotation.z = Math.sin(t * 3) * 0.05;
    paperAt(hero, 0.0, RDY, 50.7, Math.atan2(2.2, 46.4 - 50.7) , 1); hero.setExpr('smug'); pIdle(hero, t); hero.arms[0].rotation.z = -0.6; hero.arms[1].rotation.z = 0.6; hero.arms[0].rotation.x = -0.9; hero.arms[1].rotation.x = -0.9; } },
  // 36. "And in this town, if you don't do it, it runs." (wide street, everybody chasing)
  { s: 56.11, e: 58.7, f(lt, u, t) { day(0, 56); cam([2.2, 3.0, 44.0], [1.4, 3.4, 43.0], [0.0, 1.0, 58.0], [0.0, 1.0, 55.0], u, 52); const go = sm(58.1, 58.45, t);
    for (let i = 0; i < 6; i++) { const p = crowdP[i + 4]; const z = 58.0 + i * 1.4 - go * go * 18; paperAt(p, (i % 2 ? 1 : -1) * (0.8 + (i >> 1) * 0.8), RDY, z, Math.PI, 0.95); if (go > 0.02) pRun(p, t * 18 + i); else pIdle(p, t + i, 1.5); p.setExpr(go > 0.02 ? 'run' : 'smug'); }
    place(zoe, -1.0, RDY, 62.0, Math.PI, KID); zoe.setExpr('smug'); crossArms(zoe); place(teacher, 1.2, RDY, 62.4, Math.PI, 0.95); teacher.setExpr('smile'); crossArms(teacher);
    if (t > 58.2) { FX.pop(58.2, 'WHOOSH!', V([0.0, 3.2, 56.0]), { size: 1.0 }); FX.speedLines(58.2, null, { dur: 0.6 }); }
    for (let i = 0; i < 3; i++) { const k = crowd[20 + i], x = (i % 2 ? 1 : -1) * 4.9, z = 55 + i * 2.5; place(k, x, SWK, z, i % 2 ? -Math.PI / 2 : Math.PI / 2); k.setExpr('shock'); } } },
  // 37. loop: rise, white-out, land exactly on the hook
  { s: 58.7, e: END, f(lt, u, t) { const hk = t - END; hookScene(hk);
    const k = 1 - ease((lt - 0.4) / 0.4); if (lt < 0.4) { FLASH = ease((lt - 0.2) / 0.2); const r = ease(lt / 0.4); cam([0.0, 1.8, HZ - 6.0], [0.0, 3.6, HZ - 6.5], [0.1, 1.0, HZ - 1.5], [0.1, 1.2, HZ - 1.5], r, 52); }
    else { FLASH = 1 - ease((lt - 0.4) / 0.3); cam([HOOK_CAM[0][0], HOOK_CAM[0][1] + 2.6 * k, HOOK_CAM[0][2] - 1.5 * k], HOOK_CAM[0], [0.1, 1.2 * k + HOOK_CAM[2][1] * (1 - k), (HZ - 1.5) * k + HOOK_CAM[2][2] * (1 - k)], HOOK_CAM[2], 0, 46); } } },
];
/* re-timing after the re-voice: [old start] -> [new start, new end, shift of every time written inside the shot] */
const RETIME = { 7.2: [7.37, 9.57, 0.17], 9.39: [9.57, 10.87, 0.17], 10.7: [10.87, 11.92, 0.17], 11.75: [11.92, 13.09, 0.17], 12.92: [13.09, 14.86, 0.17], 14.69: [14.86, 16.47, 0.17], 16.3: [16.47, 17.14, 0.17], 16.97: [17.14, 18.77, 0.17], 18.6: [18.77, 20.0, 0.17], 19.83: [20.0, 20.97, 0.17], 20.8: [20.97, 22.26, 0.17], 22.09: [22.26, 25.02, 0.17], 24.85: [25.02, 26.61, 0.17], 26.44: [26.61, 28.47, 0.17], 28.3: [28.47, 29.69, 0.17], 29.52: [29.69, 30.76, 0.17], 30.58: [30.76, 32.11, 0.17], 31.94: [32.11, 33.17, 0.17], 37.32: [37.47, 39.13, 0.15], 38.98: [39.13, 40.85, 0.15], 40.7: [40.85, 43.32, 0.15], 42.96: [43.32, 46.05, 0.15] };
for (const sh of SHOTS) { const m = RETIME[sh.s]; if (!m) continue; const f = sh.f, d = m[2]; sh.s = m[0]; sh.e = m[1]; sh.f = (lt, u, t) => { SHIFT = d; try { return f(lt, u, t - d); } finally { SHIFT = 0; } }; }
