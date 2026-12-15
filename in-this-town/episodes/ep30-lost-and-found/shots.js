// ---------- Ep 30: Lost and Found (mystery; every shot is a pure function of t) ----------
KEY = new Set(['LOST', 'GLOVE', 'TOOTH', 'KITE', 'FOUND', 'RULE', 'LILY', 'RING', 'GRANDMA\'S', 'BICYCLE', 'TOMORROW', 'ROOM', 'TOWN', 'DATE', 'YEAR', 'NAME', 'MAX', 'TEDDY', 'CARD', 'DRAWING', 'YET', 'PHOTO', 'HAND', 'EARLY', 'DOORWAY', 'FRECKLES', 'LAUGH', 'THERE', 'TEN', 'SEVENTY', 'AGAIN', 'TAG', 'PIM', 'MITTENS', 'MARBLES', 'AGO']);
const END = 84.0;
const KID = 0.8, PIMS = 0.94;
const OX = 900, IX = 1000, HX = 1100; /* street, shop interior, back-room hall (x offsets) */
HANDHELD = 1;
const specials = [];
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (t, a, b) => clamp((t - a) / (b - a));
const ZX = { S: OX, I: IX, H: HX };
const Wz = (z, x, y, zz) => new THREE.Vector3(x + ZX[z], y, zz);
const Wv = (x, y, z) => Wz('S', x, y, z);
const WAz = (zn, p) => [p[0] + ZX[zn], p[1], p[2]];
function place(c, zn, x, y, z, ry, s = 1) { c.at(x + ZX[zn], y, z, ry); c.g.scale.setScalar(s); c.sc = s; return c; }
function CM(zn, p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { cam(WAz(zn, p0), WAz(zn, p1), WAz(zn, l0), WAz(zn, l1), u, fov, shake, t); }
const LERP3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function idle(c, t, a = 1, ph = 0) { c.headG.rotation.z += Math.sin(t * 1.7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 1.1 + ph) * 0.06 * a; c.armL.rotation.z += Math.sin(t * 1.3 + ph) * 0.03 * a; c.hips.position.y += Math.sin(t * 2.1 + ph) * 0.006; }
function face2(x, z, tx, z2, cx, cz, w = 0.55) { const a = [tx - x, z2 - z], b = [cx - x, cz - z]; const la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1; return Math.atan2(a[0] / la * (1 - w) + b[0] / lb * w, a[1] / la * (1 - w) + b[1] / lb * w); }
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

// ---------- lights per zone ----------
const lampA = new THREE.PointLight(0xffc27a, 0, 16, 2); scene.add(lampA);
const lampB = new THREE.PointLight(0xffd9a0, 0, 12, 2); scene.add(lampB);
function lamp(L, zn, x, y, z, i = 30, col = 0xffc27a, dist = 16) { L.position.set(x + ZX[zn], y, z); L.intensity = i; L.color.set(col); L.distance = dist; }
function streetDay(fx_) { setTOD('morning', Wv(...fx_)); skyMat.uniforms.top.value.set(0x6fb4ff); skyMat.uniforms.bot.value.set(0xffe9cf); scene.fog.color.set(0xffe9d2); scene.fog.near = 70; scene.fog.far = 380; hemi.intensity = 1.55; sun.intensity = 2.3; }
function shopLight(fx_) { setTOD('interior', Wz('I', ...fx_)); skyMat.uniforms.top.value.set(0x40302a); skyMat.uniforms.bot.value.set(0x60483a); scene.fog.color.set(0x3a2a20); scene.fog.near = 40; scene.fog.far = 200; hemi.color.set(0xfff0d8); hemi.groundColor.set(0x8a6a48); hemi.intensity = 1.35; sun.intensity = 0.25; }
function hallLight(fx_, far = 230) { setTOD('interior', Wz('H', ...fx_)); skyMat.uniforms.top.value.set(0x1a120d); skyMat.uniforms.bot.value.set(0x3a2818); scene.fog.color.set(0x3a2818); scene.fog.near = 18; scene.fog.far = far; hemi.color.set(0xffe2b8); hemi.groundColor.set(0x6a4a2c); hemi.intensity = 1.25; sun.intensity = 0.3; camKey.intensity = 0.7; }

// ---------- reusable text labels ----------
const LABC = {};
function labelTex(txt, o = {}) { const k = txt + JSON.stringify(o); return LABC[k] || (LABC[k] = textTex([txt], { w: 512, h: 256, bg: '#f4ecd0', fg: '#4a2e18', size: 150, border: '#8a6a3a', ...o })); }
function labelPlane(txt, w, h, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: labelTex(txt, o), roughness: 0.8, ...(o.emissive ? { emissive: 0xffe9a8, emissiveMap: labelTex(txt, o), emissiveIntensity: o.emissive } : {}) })); return m; }

// ---------- small props ----------
function mkMitten(col) { const g = new THREE.Group(); box(0.15, 0.22, 0.05, col, 0, -0.15, 0, g); box(0.15, 0.06, 0.06, '#f4f0e6', 0, -0.03, 0, g); box(0.06, 0.1, 0.05, col, 0.1, -0.17, 0, g).rotation.z = -0.5; return g; }
function mkTooth() { const g = new THREE.Group(); box(0.1, 0.09, 0.08, '#fffdf4', 0, 0.06, 0, g); box(0.04, 0.07, 0.04, '#fffdf4', -0.025, 0.0, 0, g); box(0.04, 0.07, 0.04, '#fffdf4', 0.025, 0.0, 0, g); return g; }
function mkKite(c1 = '#e63946', c2 = '#ffd23f') { const g = new THREE.Group(); const k1 = box(0.62, 0.62, 0.02, c1, 0, 0, 0, g, { sharp: true }); k1.rotation.z = Math.PI / 4; box(0.04, 0.78, 0.03, '#7a5030', 0, 0, 0.012, g); box(0.78, 0.04, 0.03, '#7a5030', 0, 0, 0.012, g); const k2 = box(0.26, 0.26, 0.025, c2, 0, 0, 0.012, g, { sharp: true }); k2.rotation.z = Math.PI / 4; for (let i = 0; i < 4; i++) { const b = box(0.12, 0.07, 0.02, i % 2 ? c2 : c1, Math.sin(i * 1.3) * 0.08, -0.5 - i * 0.2, 0, g); b.rotation.z = i * 0.5; } box(0.015, 0.4, 0.015, '#eeeeee', 0, -0.3, 0, g); return g; }
function mkSock(c) { const g = new THREE.Group(); box(0.12, 0.3, 0.05, c, 0, -0.15, 0, g); box(0.2, 0.1, 0.05, c, 0.05, -0.32, 0, g); box(0.13, 0.05, 0.06, '#ffffff', 0, -0.02, 0, g); return g; }
function mkRing(sz = 1) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, metalness: 0.95, roughness: 0.2, emissive: 0x6a7a90, emissiveIntensity: 0.35 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 10, 24), m); r.castShadow = true; g.add(r); const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.03), new THREE.MeshStandardMaterial({ color: 0x9fe6ff, emissive: 0x4ab8e8, emissiveIntensity: 0.9, roughness: 0.1 })); gem.position.y = 0.085; g.add(gem); g.scale.setScalar(sz); return g; }
// ---------- the street (zone S) ----------
const S_ = (m, x, y, z) => { m.position.set(x + OX, y, z); scene.add(m); return m; };
const grassM = new THREE.Mesh(new THREE.PlaneGeometry(500, 400), new THREE.MeshStandardMaterial({ map: noiseTex('#86cc62', ['#8fd46a', '#7cc35a', '#92d870'], 256, 90, 8), roughness: 0.95 })); grassM.rotation.x = -Math.PI / 2; grassM.receiveShadow = true; S_(grassM, 0, 0, 40);
{ const sw = box(120, 0.1, 4.2, '#ddd5c6', 0, 0.05, 2.3, null, { sharp: true }); sw.castShadow = false; S_(sw, 0, 0.05, 2.3);
  const rd = box(160, 0.06, 7.2, '#5a5d66', 0, 0.03, 8.0, null, { sharp: true }); rd.castShadow = false; S_(rd, 0, 0.03, 8.0);
  for (let i = -8; i <= 8; i++) { const d = box(1.6, 0.02, 0.18, '#f1e7b8', 0, 0.065, 8.0, null, { sharp: true }); d.castShadow = false; S_(d, i * 3.4, 0.065, 8.0); }
  const cb = box(120, 0.12, 0.16, '#cfc7b8', 0, 0.06, 4.45, null, { sharp: true }); cb.castShadow = false; S_(cb, 0, 0.06, 4.45); }
/* Miss Pim's shop front: faces +z, wall at z = 0 */
let signMesh, signBack; const shop = new THREE.Group(); shop.position.set(OX, 0, 0); scene.add(shop);
{ const wall = '#f3d9a6', trim = '#8a4b2a';
  box(2.85, 4.4, 0.4, wall, -2.075, 2.2, -0.2, shop); box(2.85, 4.4, 0.4, wall, 2.075, 2.2, -0.2, shop); box(1.4, 2.0, 0.4, wall, 0, 3.4, -0.2, shop);
  box(6.9, 0.12, 0.5, trim, 0, 0.06, 0.05, shop); box(7.3, 0.3, 0.5, trim, 0, 4.5, -0.1, shop);
  const roof = box(7.8, 0.35, 6.8, '#b5543a', 0, 4.75, -3.0, shop); roof.castShadow = true;
  box(7.0, 4.4, 0.4, wall, 0, 2.2, -5.8, shop); box(0.4, 4.4, 5.8, wall, -3.5, 2.2, -2.9, shop); box(0.4, 4.4, 5.8, wall, 3.5, 2.2, -2.9, shop);
  /* windows (warm glass) with sills and frames */
  for (const wx of [-2.25, 2.25]) { box(1.5, 1.2, 0.05, '#ffe2a0', wx, 1.55, 0.03, shop, { emissive: 0xffc26a, emissiveIntensity: 0.55, sharp: true }); box(1.7, 0.1, 0.26, trim, wx, 0.9, 0.12, shop); box(1.7, 0.1, 0.16, trim, wx, 2.2, 0.06, shop); box(0.08, 1.3, 0.14, trim, wx - 0.78, 1.55, 0.07, shop); box(0.08, 1.3, 0.14, trim, wx + 0.78, 1.55, 0.07, shop); box(0.06, 1.2, 0.1, trim, wx, 1.55, 0.08, shop); box(1.5, 0.06, 0.1, trim, wx, 1.55, 0.08, shop); }
  /* doorway: dark warm hall behind, door leaf swung open on the left */
  box(1.4, 2.4, 0.1, '#ffd9a0', 0, 1.2, -0.62, shop, { emissive: 0xffb860, emissiveIntensity: 0.7, sharp: true }); box(0.14, 2.5, 0.5, trim, -0.77, 1.25, -0.2, shop); box(0.14, 2.5, 0.5, trim, 0.77, 1.25, -0.2, shop); box(1.7, 0.14, 0.5, trim, 0, 2.5, -0.2, shop);
  box(1.4, 0.06, 0.7, '#5a3a22', 0, 0.12, -0.35, shop);
  const door = new THREE.Group(); door.position.set(-0.7, 0, 0.1); shop.add(door); door.rotation.y = -1.25; box(0.06, 2.3, 1.3, '#a06a3a', 0, 1.2, 0.65, door); box(0.1, 0.12, 0.12, '#f0c040', 0, 1.1, 1.1, door); shop.userData.door = door;
  /* the sign */
  const sg = signMesh = sign(["MISS PIM'S LOST AND FOUND"], 4.5, 0.78, { w: 2048, h: 360, bg: '#2f5d50', fg: '#fff3c8', size: 150, border: '#e8c060', weight: 900 }); sg.position.set(0, 3.55, 0.07); shop.add(sg); signBack = box(4.7, 0.98, 0.1, '#5a3a22', 0, 3.55, -0.01, shop);
  box(0.12, 0.5, 0.12, '#3a2a1a', -2.2, 3.95, 0.05, shop);
  /* small step + planter boxes */
  box(2.2, 0.2, 0.9, '#d8d0bf', 0, 0.1, 0.6, shop); box(1.1, 0.45, 0.4, '#8a5a34', -3.1, 0.22, 0.6, shop); box(1.1, 0.45, 0.4, '#8a5a34', 3.1, 0.22, 0.6, shop); for (const px of [-3.4, -3.1, -2.8, 2.8, 3.1, 3.4]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(px < 0 ? '#ff7a93' : '#ffd23f')); f.position.set(px, 0.62, 0.62); shop.add(f); box(0.3, 0.2, 0.3, '#4a9a40', px, 0.5, 0.6, shop); }
}
/* chalkboard rule sign beside the door */
const ruleBoard = new THREE.Group(); ruleBoard.position.set(OX + 1.85, 0, 1.3); ruleBoard.rotation.y = -0.15; scene.add(ruleBoard);
{ box(0.12, 1.0, 0.1, '#6a4a2a', -0.5, 0.5, 0, ruleBoard); box(0.12, 1.0, 0.1, '#6a4a2a', 0.5, 0.5, 0, ruleBoard); box(1.2, 0.9, 0.08, '#6a4a2a', 0, 1.1, 0, ruleBoard); const cb = sign(['NO QUESTIONS'], 1.08, 0.78, { w: 512, h: 400, bg: '#26352f', fg: '#f7f3e3', size: 92, border: '#c9b68a' }); cb.position.set(0, 1.1, 0.05); ruleBoard.add(cb); }
/* clothesline of lost things */
const LINE = [];
{ box(0.14, 3.2, 0.14, '#6a4a2a', -3.9 + OX, 1.6, 1.7, null); box(0.14, 3.2, 0.14, '#6a4a2a', 3.9 + OX, 1.6, 1.7, null);
  for (const px of [-3.9, 3.9]) { const p = box(0.14, 3.2, 0.14, '#6a4a2a', 0, 1.6, 0, null); S_(p, px, 1.6, 1.7); }
  const ln = box(7.8, 0.025, 0.025, '#e8e0d0', 0, 0, 0, null, { sharp: true }); ln.castShadow = false; S_(ln, 0, 2.75, 1.7);
  const defs = [['mit', '#e63946', -3.3, 0.5], ['glove', '#2f80ed', -2.5, 0.6], ['sock', '#ffd23f', -1.6, 0.0], ['kite', 0, -0.7, 0.9], ['tooth', 0, 0.35, 0.0], ['mit', '#7a3aa8', 1.2, 0.2], ['sock', '#ff8fab', 2.0, 0.0], ['glove', '#2a9d8f', 2.7, 0.7], ['mit', '#fb8500', 3.4, 0.4]];
  defs.forEach(([k, c, x, ph], i) => { const g = new THREE.Group(); let it;
    if (k === 'mit' || k === 'glove') it = mkMitten(c); else if (k === 'sock') it = mkSock(c); else if (k === 'kite') { it = mkKite(); it.scale.setScalar(0.55); it.position.y = -0.42; } else { it = new THREE.Group(); box(0.28, 0.2, 0.03, '#f4ecd0', 0, -0.1, 0, it); const t = mkTooth(); t.position.set(0, -0.1, 0.03); t.scale.setScalar(0.9); it.add(t); }
    it.scale.multiplyScalar(1.35); g.add(it); box(0.04, 0.12, 0.05, '#6a4a2a', 0, 0.0, 0, g); S_(g, x, 2.75, 1.74); g.userData = { ph, x }; LINE.push(g); specials.push(g); });
}
/* neighbours, trees, lamp */
const nbH = [];
{ const mk = (x, kind, ry) => { const h = makeHouse(0, kind); h.position.set(x + OX, 0, -3.5); h.rotation.y = ry; scene.add(h); nbH.push(h); return h; }; mk(-12.5, 1, 0); mk(12.5, 2, 0); mk(-26, 3, 0); mk(26, 0, 0); mk(-40, 2, 0); mk(40, 1, 0); }
const oak = inst('tree_oak', 5.5); oak.position.set(-7.4 + OX, 0, 2.7); scene.add(oak); const oakBB = new THREE.Box3().setFromObject(oak);
{ const r = rng(3); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 150, z = -14 - r() * 40; if (Math.abs(x) < 8) continue; const tr = inst(['tree_oak', 'tree_fat', 'tree_pine'][i % 3], 4 + r() * 3); tr.position.set(x + OX, 0, z); tr.rotation.y = r() * 6; scene.add(tr); } }
{ const lp = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.6, 10), mat('#2f3238')); pole.position.y = 1.8; lp.add(pole); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), lampMat); bulb.position.y = 3.75; lp.add(bulb); S_(lp, 6.6, 0, 3.6); S_(lp.clone(), -14.6, 0, 3.6); }
const treeKite = mkKite('#ff7a3d', '#fff3c8'); treeKite.scale.setScalar(1.0); scene.add(treeKite); treeKite.visible = false; specials.push(treeKite);
/* props that fly around (pure functions of t, repositioned per shot) */
const looseGlove = mkMitten('#2f80ed'); looseGlove.scale.setScalar(1.6); scene.add(looseGlove); looseGlove.visible = false; specials.push(looseGlove);
const looseTooth = mkTooth(); looseTooth.scale.setScalar(2.2); scene.add(looseTooth); looseTooth.visible = false; specials.push(looseTooth);
const suitcase = new THREE.Group(); { box(0.5, 0.36, 0.16, '#a0522d', 0, -0.2, 0, suitcase); box(0.52, 0.04, 0.17, '#5a3a22', 0, -0.2, 0, suitcase); box(0.2, 0.05, 0.05, '#3a2a1a', 0, 0.0, 0, suitcase); box(0.04, 0.05, 0.18, '#f0c040', -0.1, -0.2, 0, suitcase); box(0.04, 0.05, 0.18, '#f0c040', 0.1, -0.2, 0, suitcase); }
function lineItems(t, k = [1, 1, 1, 1, 1, 1, 1, 1, 1], tt = 0) { LINE.forEach((g, i) => { const s = k[i]; if (s <= 0.01) return; g.visible = true; g.scale.setScalar(Math.max(0.01, easeOutBack(s, 2))); g.rotation.z = Math.sin(tt * 1.6 + g.userData.ph * 5) * 0.06 + 0; g.rotation.x = 0; }); }
function setSigns(a, b) { signMesh.visible = signBack.visible = a; ruleBoard.visible = b; }
function streetBase(fz = [0, 0, 6]) { streetDay(fz); lineItems(0); }
// ---------- cast ----------
const frTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = rng(11); g.fillStyle = 'rgba(150,80,40,0.8)'; for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 64 + sx * (14 + r() * 28), y = 74 + r() * 12 - (i % 2) * 6 - Math.abs(x - 64) * 0.0; g.beginPath(); g.arc(x, y, 2.3 + r() * 1.2, 0, 7); g.fill(); } for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(56 + r() * 16, 72 + r() * 6, 2.2, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function addFreckles(c) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: frTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false })); m.position.set(0, -0.02, 0.284); c.headG.add(m); }
function addPony(c, col, scrunch = '#ff4f8b') { const g = new THREE.Group(); g.position.set(0, 0.16, -0.38); c.headG.add(g); g.userData.pony = true; const hm = hairMat(col); const p1 = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.2, 0.16, 3, 0.06), new THREE.MeshStandardMaterial({ color: scrunch, roughness: 0.6 })); p1.position.set(0, 0.03, 0.0); g.add(p1); const p2 = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.46, 0.18, 3, 0.07), hm); p2.position.set(0, -0.26, -0.04); p2.rotation.x = 0.12; g.add(p2); const p3 = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.2, 0.14, 3, 0.06), hm); p3.position.set(0, -0.55, -0.07); p3.rotation.x = 0.2; g.add(p3); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
const HAIRC = '#b5532a';
const lily = makeChar({ name: 'Lily', shirt: '#f2a33a', sleeve: '#f2a33a', pants: '#2c4a7a', hair: HAIRC, hairStyle: 'short', expr: 'smile', skin: '#f6cfa8', shoes: '#e63946' }); addFreckles(lily); addPony(lily, HAIRC);
box(0.82, 0.14, 0.44, '#ffffff', 0, 0.12, 0, lily.hips); /* hem stripe */
const max = makeChar({ name: 'Max', shirt: '#3aa0a8', sleeve: '#3aa0a8', pants: '#5b4a3a', hair: '#2b1b12', hairStyle: 'spiky', expr: 'smile', skin: '#9a6a40', shoes: '#f4f4f4', glasses: true }); box(0.84, 0.12, 0.44, '#ffd23f', 0, 0.55, 0, max.hips);
const pim = makeChar({ name: 'Pim', shirt: '#7aa889', sleeve: '#7aa889', pants: '#5b4466', hair: HAIRC, hairStyle: 'bun', expr: 'smile', skin: '#f6cfa8', shoes: '#4a3a30', glasses: true }); addFreckles(pim);
box(0.8, 0.1, 0.44, '#e8d8a0', 0, 0.82, 0, pim.hips);
/* Miss Pim's name tag on a string: swings and spins (back side blank until it turns) */
const tagG = new THREE.Group(); pim.hips.add(tagG); tagG.position.set(0, 0.8, 0.3);
const tagPivot = new THREE.Group(); tagPivot.position.set(0, 0, 0); tagG.add(tagPivot);
{ box(0.012, 0.3, 0.012, '#3a2a1a', 0.0, -0.15, 0, tagPivot, { sharp: true }); const tagF = labelPlane('LILY', 0.5, 0.25, { w: 512, h: 256, bg: '#fff8e0', fg: '#1d3a8a', size: 190, border: '#c0392b' }); tagF.position.set(0, -0.43, 0.012); tagPivot.add(tagF); const tagB = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ color: 0xf2ead0, roughness: 0.8 })); tagB.rotation.y = Math.PI; tagB.position.set(0, -0.43, -0.012); tagPivot.add(tagB); box(0.52, 0.27, 0.02, '#c0392b', 0, -0.43, 0, tagPivot, { sharp: true }); tagG.userData.pivot = tagPivot; }
const grandma = makeChar({ name: 'Grandma', shirt: '#b39ddb', sleeve: '#b39ddb', pants: '#5b4a6a', hair: '#e8e8ee', hairStyle: 'bun', expr: 'smile', skin: '#f1c7a0', shoes: '#4a3a30', glasses: true });
const walker = makeChar({ name: 'Walker', shirt: '#4a8a5a', sleeve: '#4a8a5a', pants: '#3a3a4a', hair: '#3b2b20', hairStyle: 'short', expr: 'smile', skin: '#e0ac69', shoes: '#2a2a2a' });
const kid1 = makeChar({ name: 'Kid1', shirt: '#ff6b9a', sleeve: '#ff6b9a', pants: '#3d5a80', hair: '#e6c27a', hairStyle: 'short', expr: 'grin', skin: '#c68642', shoes: '#fff' });
const kid2 = makeChar({ name: 'Kid2', shirt: '#2f80ed', sleeve: '#2f80ed', pants: '#4a4e69', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'happy', skin: '#8d5524', shoes: '#f4a300' });
/* Lily's pony swings a little */
function ponySwing(c, t, a = 0.12) { c.headG.children.forEach(o => { if (o.userData.pony) { o.rotation.x = Math.sin(t * 2.1) * a * 0.5 + c.hips.rotation.x * -0.3; o.rotation.z = Math.sin(t * 1.7 + 1) * a; } }); }
function nodTalk(c, t, a = 1, ph = 0) { c.headG.rotation.x += Math.sin(t * 7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 3.1 + ph) * 0.05 * a; }
function setHandOpen(c) { c.armR.rotation.x = -1.35; c.armR.rotation.z = -0.2; }
/* hand-held prop helper: orients a prop in a character's hand (position local to the hand) */
function holdAt(c, obj, side, x = 0, y = -0.06, z = 0.1, rx = 0, ry = 0, rz = 0, s = 1) { c.hold(obj, side); obj.visible = true; obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.setScalar(s / c.sc); return obj; }
const heldRing = mkRing(1); scene.add(heldRing); heldRing.visible = false; specials.push(heldRing);
// ---------- per-frame reset and post ----------
const _wp = new THREE.Vector3();
function frameReset(t) {
  for (const L of [lampA, lampB]) L.intensity = 0; scene.fog.near = 70; scene.fog.far = 380; hemi.color.set(0xffffff); camKey.intensity = 0.35;
  ACTL.length = 0; shop.userData.door.rotation.y = -1.25; for (const h of nbH) h.visible = true; LINE.forEach(g => { g.visible = false; });
  HANDHELD = 1; FLASH = 0; setSigns(false, false); HR.userData.door.rotation.y = 1.2; IR.userData.door.rotation.y = 0.0; pimFist.visible = false; tagG.userData.pivot.rotation.set(0, Math.PI, 0); tagG.userData.pivot.position.set(0, 0, 0);
}
const ACTL = [];
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld();
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 0.9) c.g.visible = false; }
}
/* ---------- the hook (also the loop tail): Miss Pim's shop with its line of lost things ---------- */
const HKC = { p: [0.2, 2.35, 9.2], l: [0, 2.3, 0], fov: 56 };
function hookScene(tt) { setSigns(true, true); streetBase([0, 0, 4]); lineItems(0, [1, 1, 1, 1, 1, 1, 1, 1, 1], tt); }
const hookCam = (u, t) => CM('S', HKC.p, [HKC.p[0] + 0.45, HKC.p[1] - 0.04, HKC.p[2] - 0.7], HKC.l, HKC.l, u, HKC.fov);

// ---------- staging helpers ----------
const _hv = new THREE.Vector3();
function handPos(c, side = 'R') { c.g.updateMatrixWorld(true); (side === 'R' ? c.handR : c.handL).getWorldPosition(_hv); return _hv.clone(); }
function showAt(obj, p, s = 1, off = [0, 0, 0], faceCam = true) { obj.visible = true; obj.position.set(p.x + off[0], p.y + off[1], p.z + off[2]); obj.scale.setScalar(s); if (faceCam) { camera.updateMatrixWorld(); obj.lookAt(camera.position); } return obj; }
function runPath(c, pts, d, y = 0) { const done = walkPath(c, pts, d, y); if (!done) { c.armL.rotation.x *= 1.7; c.armR.rotation.x *= 1.7; c.hips.rotation.x = 0.14; c.legL.rotation.x *= 1.4; c.legR.rotation.x *= 1.4; } return done; }
function walkZ(c, zn, pts, d, y = 0, s = 1, run = false) { const sh = pts.map(p => [p[0] + ZX[zn], p[1]]); const done = run ? runPath(c, sh, d, y) : walkPath(c, sh, d, y); c.g.scale.setScalar(s); c.sc = s; return done; }
const _sm = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xf4f0e6 })); scene.add(_sm); _sm.visible = false; specials.push(_sm);
function strand(a, b) { _sm.visible = true; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const L = Math.hypot(dx, dy, dz); _sm.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); _sm.scale.set(0.012, 0.012, L); _sm.lookAt(b.x, b.y, b.z); }
const pimFist = box(0.34, 0.2, 0.34, '#f6cfa8', 0, -0.62, 0.16, pim.armR); pimFist.visible = false; specials.push(pimFist);
const TALK = (c, t, a = 1) => { nodTalk(c, t, a); };
// ---------- shop interior (zone I): x -5..5, z -4..4, back wall z = -4, entrance side z = +4 ----------
const I_ = (m, x, y, z) => { m.position.set(x + IX, y, z); scene.add(m); return m; };
const IR = new THREE.Group(); IR.position.set(IX, 0, 0); scene.add(IR);
makeInterior(IX, 0, 14, 14);
const woodTex = noiseTex('#a8743e', ['#9a6a38', '#b6824a', '#8f5f30'], 256, 14, 6);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; fl.receiveShadow = true; IR.add(fl);
  const wall = '#f0d6a2', wain = '#6a8a78';
  box(10.8, 3.9, 0.3, wall, 0, 1.95, 4.3, IR); box(0.3, 3.9, 8.6, wall, -5.15, 1.95, 0, IR); box(0.3, 3.9, 8.6, wall, 5.15, 1.95, 0, IR);
  box(8.0, 3.9, 0.3, wall, -1.2, 1.95, -4.15, IR); box(1.9, 3.9, 0.3, wall, 4.25, 1.95, -4.15, IR); box(1.5, 1.5, 0.3, wall, 3.1, 3.15, -4.15, IR);
  box(10.8, 0.12, 8.6, '#3a2a20', 0, 3.96, 0, IR); /* ceiling */
  box(10.4, 1.0, 0.1, wain, 0, 0.5, 4.1, IR); box(0.1, 1.0, 8.4, wain, -4.98, 0.5, 0, IR); box(0.1, 1.0, 8.4, wain, 4.98, 0.5, 0, IR);
  /* the back door (right of the shelves) */
  box(0.14, 2.5, 0.4, '#6a3a1a', 2.35, 1.25, -3.9, IR); box(0.14, 2.5, 0.4, '#6a3a1a', 3.85, 1.25, -3.9, IR); box(1.64, 0.14, 0.4, '#6a3a1a', 3.1, 2.5, -3.9, IR);
  box(1.5, 2.4, 0.08, '#ffd9a0', 3.1, 1.2, -4.3, IR, { emissive: 0xffb860, emissiveIntensity: 0.9, sharp: true });
  const door = new THREE.Group(); door.position.set(2.42, 0, -3.88); IR.add(door); box(1.4, 2.35, 0.07, '#8a5a30', 0.7, 1.2, 0, door); box(0.12, 0.12, 0.1, '#f0c040', 1.2, 1.1, 0.06, door); IR.userData.door = door;
  /* shelves along the back wall */
  for (const sx of [-4.7, -2.1, 0.5, 2.2]) box(0.1, 2.9, 0.6, '#6a4a2a', sx, 1.45, -3.7, IR);
  for (const sy of [0.04, 0.95, 1.8, 2.65]) for (const [x0, x1] of [[-4.7, -2.1], [-2.1, 0.5], [0.5, 2.2]]) box(x1 - x0, 0.07, 0.6, '#8a5a34', (x0 + x1) / 2, sy, -3.7, IR);
  /* counter */
  box(4.0, 1.0, 0.8, '#7a4a2a', -1.6, 0.5, -1.3, IR); box(4.3, 0.09, 1.0, '#b07a44', -1.6, 1.04, -1.3, IR);
  /* rings tray: empty velvet with a little sign */
  box(0.9, 0.05, 0.55, '#5a3a22', -2.3, 1.1, -1.25, IR); box(0.8, 0.05, 0.45, '#8a1f3a', -2.3, 1.14, -1.25, IR); for (let i = 0; i < 4; i++) box(0.12, 0.02, 0.025, '#4a0f22', -2.6 + i * 0.2, 1.17, -1.25, IR, { sharp: true });
  const rs = sign(['RINGS'], 0.6, 0.28, { w: 512, h: 240, bg: '#f4ecd0', fg: '#4a2e18', size: 150, border: '#8a6a3a' }); rs.position.set(-2.3, 1.3, -0.95); rs.rotation.x = -0.35; IR.add(rs); box(0.04, 0.3, 0.03, '#4a2e18', -2.3, 1.18, -0.97, IR);
  box(0.4, 0.28, 0.3, '#444', 0.05, 1.22, -1.3, IR); /* till */
  /* pendant lamp */
  box(0.04, 0.8, 0.04, '#333', 0, 3.6, -2.6, IR); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffd27a, emissiveIntensity: 1.4 })); lb.position.set(0, 3.2, -2.6); IR.add(lb);
  /* rug */
  const rug = inst('rugRectangle', 3.4); rug.position.set(0 + IX, 0.03, 1.2); scene.add(rug);
}
/* mittens on shelf level 2, in pairs */
{ const cols = ['#e63946', '#2f80ed', '#ffd23f', '#7a3aa8', '#2a9d8f', '#fb8500', '#ff8fab', '#3b3b9a'];
  for (let i = 0; i < 16; i++) { const g = mkMitten(cols[i % 8]); g.scale.setScalar(1.55); g.rotation.z = 0; const x = -4.4 + (i % 8) * 0.52 + (i >= 8 ? 0.0 : 0); const y = i >= 8 ? 1.84 : 0.99; I_(g, x + (i >= 8 ? 0.2 : 0), y + 0.46, -3.62); } }
/* marble jars on shelf level 1 */
const marbleI = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.15, metalness: 0.1 }), 150); scene.add(marbleI);
{ const r = rng(8), cols = ['#e63946', '#2f80ed', '#ffd23f', '#2a9d8f', '#9b5de5', '#ff8fab', '#ffffff'], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pp = new THREE.Vector3(), sc = new THREE.Vector3(); let n = 0;
  [-2.0, -1.2, -0.4].forEach((jx, ji) => { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 16), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.25, roughness: 0.1 })); jar.position.set(jx + IX, 1.84 + 0.35 + 0.0, -3.62); scene.add(jar); jar.castShadow = false; box(0.34, 0.08, 0.34, '#8a5a34', jx, 1.84 + 0.74 + 0, -3.62, IR);
    for (let k = 0; k < 50; k++) { const a = r() * 6.28, rad = Math.sqrt(r()) * 0.22, yy = 1.84 + 0.1 + (k / 50) * 0.5; pp.set(jx + IX + Math.cos(a) * rad, yy, -3.62 + Math.sin(a) * rad); sc.setScalar(0.06); m4.compose(pp, q, sc); marbleI.setMatrixAt(n, m4); marbleI.setColorAt(n, new THREE.Color(cols[(k * 3 + ji) % 7])); n++; } });
  marbleI.count = n; marbleI.instanceMatrix.needsUpdate = true; }
/* loose marbles on the lower shelf */
{ const r = rng(5); for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: ['#e63946', '#2f80ed', '#ffd23f', '#2a9d8f', '#9b5de5'][i % 5], roughness: 0.15 })); m.castShadow = true; I_(m, -4.4 + r() * 2.0, 1.04 + 0.06, -3.6 + (r() - 0.5) * 0.3); } }
/* a whole bicycle, leaned in the corner (left wall) */
const bike = new THREE.Group(); bike.position.set(IX - 4.3, 0.04, 0.3); bike.rotation.y = Math.PI / 2 + 0.05; scene.add(bike);
{ const tm = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 }), fm = '#e63946';
  for (const z of [-0.62, 0.62]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 28), tm); w.position.set(0, 0.42, z); w.rotation.y = Math.PI / 2; w.castShadow = true; bike.add(w); const sp = box(0.01, 0.74, 0.01, '#bbb', 0, 0.42, z, bike); const sp2 = box(0.01, 0.01, 0.74, '#bbb', 0, 0.42, z, bike); }
  const bar = (len, y, z, rx) => { const b = box(0.05, 0.05, len, fm, 0, y, z, bike); b.rotation.x = rx; return b; };
  bar(0.95, 0.72, -0.05, 0); bar(0.7, 0.56, -0.28, -0.7); bar(0.72, 0.5, 0.25, 0.75); bar(0.55, 0.6, 0.5, 1.0 - 0.0); const fk = box(0.05, 0.6, 0.05, fm, 0, 0.7, -0.52, bike); fk.rotation.x = 0.3;
  box(0.5, 0.04, 0.04, '#333', 0, 1.0, -0.62, bike); box(0.14, 0.05, 0.3, '#222', 0, 0.98, 0.34, bike); box(0.04, 0.3, 0.04, '#333', 0, 0.86, 0.34, bike);
  const bsk = box(0.4, 0.3, 0.3, '#c9a064', 0, 0.9, -0.82, bike); }
/* (also a stack of old umbrellas by the door, for the look) */
for (let i = 0; i < 4; i++) { const u = box(0.05, 1.0, 0.05, ['#e63946', '#2f80ed', '#ffd23f', '#2a9d8f'][i], 0, 0, 0, null); u.rotation.z = (i - 1.5) * 0.12; I_(u, 4.5 + (i - 1.5) * 0.12, 0.5, 1.6 + i * 0.12); }

// ---------- the back room (zone H): door wall at z = 0, shelves run along +z ----------
const HR = new THREE.Group(); HR.position.set(HX, 0, 0); scene.add(HR);
makeInterior(HX, 150, 90, 330);
const H_ = (m, x, y, z) => { m.position.set(x + HX, y, z); scene.add(m); return m; };
let hallBack; const HLV = 10, LVH = 2.8; /* ten levels, 2.8 m apart = 28 m tall */
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(100, 460), new THREE.MeshStandardMaterial({ map: noiseTex('#6a4a30', ['#5e4029', '#765234', '#523822'], 256, 36, 8), roughness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.01, 220); fl.receiveShadow = true; HR.add(fl);
  const runner = box(2.2, 0.03, 440, '#8a2a2e', 0, 0.04, 223, HR, { sharp: true }); runner.castShadow = false; box(0.18, 0.035, 440, '#e8c060', 0.95, 0.045, 223, HR, { sharp: true }).castShadow = false; box(0.18, 0.035, 440, '#e8c060', -0.95, 0.045, 223, HR, { sharp: true }).castShadow = false;
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(100, 460), new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: 1, side: THREE.DoubleSide })); ce.rotation.x = Math.PI / 2; ce.position.set(0, 33, 220); HR.add(ce);
  /* the shop-side doorway: two short wall pieces, posts, lintel, and the door leaf open into the shop */
  box(3.3, 3.4, 0.3, '#e8d3a8', -2.45, 1.7, -0.15, HR); box(3.3, 3.4, 0.3, '#e8d3a8', 2.45, 1.7, -0.15, HR); box(1.7, 0.9, 0.3, '#e8d3a8', 0, 2.95, -0.15, HR);
  box(0.16, 2.5, 0.4, '#6a3a1a', -0.85, 1.25, -0.1, HR); box(0.16, 2.5, 0.4, '#6a3a1a', 0.85, 1.25, -0.1, HR); box(1.86, 0.16, 0.4, '#6a3a1a', 0, 2.5, -0.1, HR);
  hallBack = box(1.8, 2.6, 0.05, '#ffd9a0', 0, 1.3, -0.75, HR, { emissive: 0xffb860, emissiveIntensity: 0.8, sharp: true }); specials.push(hallBack);
  const dl = new THREE.Group(); dl.position.set(-0.78, 0, 0.1); HR.add(dl); dl.rotation.y = 1.2; box(1.4, 2.35, 0.07, '#8a5a30', 0.7, 1.2, 0, dl); HR.userData.door = dl; }
/* shelves: instanced boxes on both faces of units at x = +-4, +-11, +-18 (hero zone z 1..21 on the inner faces is hand-built below) */
const BOXC = ['#b88a56', '#a87a48', '#c9a064', '#9a6c3c', '#d4b078', '#8a5e34', '#b0b0a0', '#7a5a40'];
{ const geo = new THREE.BoxGeometry(1, 1, 1); const faces = []; for (const u of [4, 11, 18]) for (const sg of [-1, 1]) for (const side of [-1, 1]) faces.push({ x: sg * (u + side * 0.8), dir: -side * sg, unit: u, sg, side });
  const N = faces.length * 74 * HLV; const bm = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), N); bm.receiveShadow = false; bm.castShadow = false; scene.add(bm); bm.frustumCulled = false;
  const r = rng(30), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pp = new THREE.Vector3(), sc = new THREE.Vector3(); let n = 0; const col = new THREE.Color();
  for (const f of faces) for (let c = 0; c < 74; c++) { const z = 2.5 + c * 2.0; const cross = (z % 27) < 3.2 && z > 10; if (cross) continue; for (let k = 0; k < HLV; k++) { const hero = f.unit === 4 && f.side === -1 && z < 21.5 && k < 3; if (hero) continue; if (r() < 0.06) continue; const h = 1.2 + r() * 0.6, w = 1.4 + r() * 0.4;
      pp.set(f.x + HX + f.dir * 0.0 - (f.side) * 0.45 * 0 + (f.side === -1 ? f.sg * 0.0 : 0) + (-f.dir) * 0.0, k * LVH + 0.04 + h / 2, z); /* placed below */
      const cx = f.sg * (f.unit + f.side * 0.8) - f.side * f.sg * 0.45; pp.x = cx + HX; sc.set(0.9, h, w); m4.compose(pp, q, sc); bm.setMatrixAt(n, m4); col.set(BOXC[Math.floor(r() * 8)]); col.multiplyScalar(0.8 + r() * 0.3); bm.setColorAt(n, col); n++; } }
  bm.count = n; bm.instanceMatrix.needsUpdate = true; bm.instanceColor.needsUpdate = true;
  /* planks and uprights */
  const pgeo = new THREE.BoxGeometry(1, 1, 1), pm = new THREE.InstancedMesh(pgeo, new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.8 }), 6 * 7 * HLV + 800); scene.add(pm); pm.frustumCulled = false; let pn = 0;
  for (const u of [-18, -11, -4, 4, 11, 18]) for (let sgm = 0; sgm < 7; sgm++) { const z0 = sgm === 0 ? 1.0 : sgm * 27 + 3.2, z1 = sgm * 27 + 27; if (sgm === 0) { } const zl = (sgm === 0 ? 27 : 23.8) - (sgm === 0 ? 1.0 : 0); const zc = sgm === 0 ? 14 : z0 + 11.9; const len = sgm === 0 ? 26 : 23.8;
      for (let k = 0; k <= HLV; k++) { pp.set(u + HX, k * LVH, zc); sc.set(1.7, 0.08, len); m4.compose(pp, q, sc); pm.setMatrixAt(pn++, m4); }
      }
  for (const u2 of [-18, -11, -4, 4, 11, 18]) for (let k = 0; k < 31; k++) { const zz = 2 + 6 * k; if (zz > 10 && (zz % 27) < 3.2) continue; for (const ox of [-0.82, 0.82]) { pp.set(u2 + ox + HX, HLV * LVH / 2, zz); sc.set(0.1, HLV * LVH, 0.1); m4.compose(pp, q, sc); pm.setMatrixAt(pn++, m4); } }
  pm.count = pn; pm.instanceMatrix.needsUpdate = true; }
/* hanging lamps along the aisle (glow under bloom) */
{ const lg = new THREE.SphereGeometry(0.7, 10, 8), lm = new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false }), li = new THREE.InstancedMesh(lg, lm, 40); scene.add(li); li.frustumCulled = false; const m4 = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) { m4.makeTranslation(HX, 31.5 - (i % 2) * 2, 8 + i * 9); li.setMatrixAt(i, m4); } li.instanceMatrix.needsUpdate = true;
  const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 6, 0.05), new THREE.MeshBasicMaterial({ color: 0x1a120d }), 40); scene.add(cm); cm.frustumCulled = false; for (let i = 0; i < 40; i++) { m4.makeTranslation(HX, 33 - 1.5 - (i % 2) * 2, 8 + i * 9); cm.setMatrixAt(i, m4); } cm.instanceMatrix.needsUpdate = true; }
/* the hand-built boxes right by the door (readable dates) */
const YEARS = ['1899', '1926', '1957', '1983', '2004', '2019', '2041', '2063', '1944', '1971', '2088', '1912'];
const heroBox = {};
{ const r = rng(12); for (const sg of [-1, 1]) for (let c = 0; c < 10; c++) for (let k = 0; k < 3; k++) { const z = 3 + c * 2.0; const key = sg + '_' + c + '_' + k; let yr = YEARS[Math.floor(r() * 12)], aged = false, fresh = false, lily = false;
    if (sg < 0 && c === 2 && k === 0) { yr = '1926'; aged = true; } if (sg > 0 && c === 2 && k === 0) { yr = '2027'; fresh = true; } if (sg < 0 && c === 5 && k === 0) { yr = 'LILY'; lily = true; }
    const h = lily ? 1.7 : 1.5 + (c % 3) * 0.1, w = lily ? 1.7 : 1.5;
    const col = lily ? '#d9a860' : aged ? '#7a6a52' : fresh ? '#e8d8a8' : BOXC[(c * 3 + k + (sg > 0 ? 2 : 0)) % 8]; const b = box(0.9, h, w, col, 0, 0, 0, null); b.position.set(sg * 3.65 + HX, k * LVH + 0.08 + h / 2, z); scene.add(b); b.userData.hero = true;
    const lab = labelPlane(yr, 0.95, 0.47, aged ? { bg: '#c8b890', fg: '#5a4a30', border: '#6a5a3a', size: 160 } : fresh ? { bg: '#fffbe6', fg: '#1d3a8a', border: '#2a9d8f', size: 160, emissive: 0.55 } : lily ? { bg: '#fff3c8', fg: '#c0392b', border: '#e8a020', size: 190, emissive: 0.6 } : { size: 160 }); lab.position.set(sg * 3.2 + HX - sg * 0.012, k * LVH + 0.08 + h * 0.6, z); lab.rotation.y = sg < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(lab);
    const tape = box(0.05, h + 0.02, 0.14, '#e8d8a8', sg * 3.2 + HX - sg * 0.01, 0, z + 0.62, null); tape.position.y = k * LVH + 0.08 + h / 2; scene.add(tape);
    heroBox[key] = { b, lab, tape, aged, fresh, lily }; } }
heroBox.lily = heroBox['-1_5_0'];
{ /* dust webs on the old box, and a light beam on the LILY box */ const hb = heroBox['-1_2_0'].b; for (let i = 0; i < 3; i++) { const wb = box(0.02, 0.5, 0.02, '#cfcfcf', 0, 0, 0, null); wb.material = new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.55 }); wb.rotation.x = 0.5 + i * 0.3; wb.position.set(-3.2 + HX, 1.5 + 0.08 - 0.15 * i, 6.3 + i * 0.25); scene.add(wb); }
  const beamM = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 14, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe7a8, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); beamM.position.set(-3.05 + HX, 7, 13); scene.add(beamM); heroBox.beam = beamM; }
/* the LILY box on the floor, open (sits in the aisle once Max has pulled it down) */
const floorBox = new THREE.Group(); scene.add(floorBox); floorBox.position.set(HX - 1.5, 0.05, 11.5);
{ const bd = '#d9a860'; box(1.2, 0.08, 0.9, bd, 0, 0.04, 0, floorBox); box(1.2, 0.6, 0.06, bd, 0, 0.35, 0.42, floorBox); box(1.2, 0.6, 0.06, bd, 0, 0.35, -0.42, floorBox); box(0.06, 0.6, 0.9, bd, 0.57, 0.35, 0, floorBox); box(0.06, 0.6, 0.9, bd, -0.57, 0.35, 0, floorBox);
  const lid = box(1.3, 0.05, 1.0, '#c9954a', 0, 0.0, 0, floorBox); lid.position.set(0, 0.8, 0.95); lid.rotation.x = 0.8; const lb = labelPlane('LILY', 0.9, 0.42, { bg: '#fff3c8', fg: '#c0392b', border: '#e8a020', size: 190, emissive: 0.5 }); lb.position.set(0, 0.36, -0.455); lb.rotation.y = Math.PI; floorBox.add(lb); floorBox.userData.lid = lid; }
floorBox.visible = false; specials.push(floorBox);
// ---------- the treasures in the LILY box ----------
const bearM = inst('bear', 1); scene.add(bearM); bearM.visible = false; specials.push(bearM); const bearBB = new THREE.Box3().setFromObject(bearM);
const teddy = new THREE.Group(); scene.add(teddy); teddy.visible = false; specials.push(teddy);
{ const fur = '#b8793e', lite = '#e8c496'; const b = (w, h, d, c, x, y, z) => box(w, h, d, c, x, y, z, teddy);
  b(0.3, 0.34, 0.2, fur, 0, 0.0, 0); b(0.18, 0.2, 0.04, lite, 0, -0.02, 0.1); const hd = b(0.26, 0.24, 0.22, fur, 0, 0.27, 0.0); b(0.12, 0.09, 0.08, lite, 0, 0.24, 0.13); b(0.05, 0.04, 0.03, '#2a1a10', 0, 0.27, 0.17);
  b(0.045, 0.045, 0.03, '#1d1d1d', -0.065, 0.31, 0.115); b(0.045, 0.045, 0.03, '#1d1d1d', 0.065, 0.31, 0.115); b(0.1, 0.1, 0.06, fur, -0.13, 0.42, 0); b(0.1, 0.1, 0.06, fur, 0.13, 0.42, 0);
  b(0.1, 0.24, 0.12, fur, -0.2, 0.0, 0.03).rotation.z = -0.3; b(0.1, 0.24, 0.12, fur, 0.2, 0.0, 0.03).rotation.z = 0.3; b(0.12, 0.2, 0.14, fur, -0.09, -0.26, 0.03); b(0.12, 0.2, 0.14, fur, 0.09, -0.26, 0.03);
  b(0.2, 0.05, 0.04, '#d33a3a', 0, 0.15, 0.1); b(0.06, 0.1, 0.03, '#d33a3a', 0.07, 0.1, 0.11); }
const cardM = new THREE.Group(); scene.add(cardM); cardM.visible = false; specials.push(cardM);
{ const tex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#2f6fb5'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#fff'; g.font = '900 54px Inter, DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIBRARY CARD', 256, 50);
    g.fillStyle = '#222'; for (let i = 0; i < 34; i++) { g.fillRect(60 + i * 11, 200, (i % 3 + 1) * 3, 80); } g.fillStyle = '#b5532a'; g.beginPath(); g.arc(80, 150, 30, 0, 7); g.fill(); g.fillStyle = '#f6cfa8'; g.beginPath(); g.arc(80, 156, 22, 0, 7); g.fill(); g.fillStyle = '#9c1c1c'; g.fillRect(140, 128, 230, 10); g.fillRect(140, 154, 170, 10);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; SIGN_TEXT.push('LIBRARY CARD'); return t; })();
  const cd = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.015), [mat('#e8e0c8'), mat('#e8e0c8'), mat('#e8e0c8'), mat('#e8e0c8'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), mat('#e8e0c8')]); cardM.add(cd); }
function paperTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const drawingM = new THREE.Group(); scene.add(drawingM); drawingM.visible = false; specials.push(drawingM);
{ const tex = paperTex(512, 384, (g, w, h) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fd8ff'; g.fillRect(14, 14, w - 28, 200); g.fillStyle = '#7ccf5a'; g.fillRect(14, 214, w - 28, 150);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(420, 70, 36, 0, 7); g.fill(); g.strokeStyle = '#ff9f1c'; g.lineWidth = 6; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; g.beginPath(); g.moveTo(420 + Math.cos(a) * 46, 70 + Math.sin(a) * 46); g.lineTo(420 + Math.cos(a) * 62, 70 + Math.sin(a) * 62); g.stroke(); }
    g.fillStyle = '#e8d3a8'; g.fillRect(60, 130, 130, 110); g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(50, 132); g.lineTo(125, 80); g.lineTo(200, 132); g.fill(); g.fillStyle = '#2f6fb5'; g.fillRect(110, 180, 30, 60);
    const fig = (x, hgt, col) => { g.strokeStyle = '#333'; g.lineWidth = 7; g.fillStyle = '#f6cfa8'; g.beginPath(); g.arc(x, 250 - hgt, 20, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#b5532a'; g.beginPath(); g.arc(x, 244 - hgt, 21, Math.PI, 0); g.fill(); g.strokeStyle = col; g.beginPath(); g.moveTo(x, 270 - hgt); g.lineTo(x, 330); g.moveTo(x, 290 - hgt + 12); g.lineTo(x + 34, 300); g.moveTo(x, 290 - hgt + 12); g.lineTo(x - 34, 300); g.moveTo(x, 330); g.lineTo(x - 16, 366); g.moveTo(x, 330); g.lineTo(x + 16, 366); g.stroke(); };
    fig(300, 60, '#f2a33a'); fig(372, 100, '#7aa889'); g.fillStyle = '#e63946'; g.beginPath(); g.arc(336, 150, 14, 0, 7); g.arc(352, 150, 14, 0, 7); g.moveTo(322, 156); g.lineTo(344, 182); g.lineTo(366, 156); g.fill(); g.lineWidth = 6; g.strokeStyle = '#c9a0ff'; g.strokeRect(14, 14, w - 28, h - 28); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.525), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide })); drawingM.add(m); }
const photoM = new THREE.Group(); scene.add(photoM); photoM.visible = false; specials.push(photoM);
{ const tex = paperTex(512, 420, (g, w, h) => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8a6a44'); gr.addColorStop(1, '#4e3a22'); g.fillStyle = gr; g.fillRect(34, 34, w - 68, h - 90);
    const skin = '#e8b890', sk2 = '#7a4a2a'; g.fillStyle = skin; const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill(); };
    rr(170, 200, 200, 190, 40); rr(130, 250, 70, 40, 18); /* thumb */ rr(176, 70, 44, 160, 22); rr(228, 40, 44, 190, 22); rr(280, 56, 44, 176, 22); rr(330, 100, 40, 140, 20);
    g.strokeStyle = sk2; g.lineWidth = 3; for (const [x, y0, y1] of [[198, 110, 170], [250, 90, 160], [302, 104, 168], [350, 140, 190]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 12, y0 + k * 18); g.quadraticCurveTo(x, y0 + k * 18 + 4, x + 12, y0 + k * 18); g.stroke(); }
    for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(190 + k * 4, 260 + k * 10); g.quadraticCurveTo(250, 250 + k * 11, 350, 265 + k * 9); g.stroke(); }
    g.fillStyle = 'rgba(120,70,40,0.55)'; for (const [x, y] of [[240, 300], [300, 330], [210, 330], [330, 280], [262, 130]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
    g.fillStyle = '#e6edf5'; g.fillRect(282, 150, 40, 13); g.strokeStyle = '#6a7a90'; g.lineWidth = 2; g.strokeRect(282, 150, 40, 13); g.fillStyle = '#7fd8ff'; g.beginPath(); g.moveTo(302, 130); g.lineTo(314, 146); g.lineTo(302, 154); g.lineTo(290, 146); g.fill(); g.stroke();
    g.fillStyle = '#5a4a30'; g.font = '700 28px Inter, DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillText('Grandma\'s ring', w / 2, h - 18); SIGN_TEXT.push("Grandma's ring"); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.656), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide })); photoM.add(m); }
// ===================== shots 1 to 14: the street =====================
const SPOT = (t, a, b) => LT(t, a, b);
const sidewalkZ = 2.5;
const SHOTS_A = [
  /* 1. hook: In this town, nothing stays lost. 0-3.03 */
  { s: 0, e: 3.03, f(lt, u, t) { HANDHELD = sm(0, 0.9, t); hookScene(t); hookCam(ease(u * 0.8), t); } },
  /* 2. Drop a glove 3.03-4.03 */
  { s: 3.03, e: 4.03, f(lt, u, t) { streetDay([0, 0, 3]); lineItems(0); const wx = 1.7 - 1.7 * (t - 3.03); place(walker, 'S', wx, 0, sidewalkZ, -Math.PI / 2, 1); walk(walker, (t - 3.03) * 7, 0.55); walker.setExpr('smile'); walker.armR.rotation.z = 0.1;
      const tau = Math.max(0, t - 3.3); const gx = 1.7 - 1.7 * (3.3 - 3.03), y0 = 0.95; let y = tau <= 0 ? y0 : Math.max(0.12, y0 - 4.9 * tau * tau); if (tau > 0.43) y = 0.12 + 0.12 * Math.abs(Math.sin((tau - 0.43) * 9)) * Math.exp(-(tau - 0.43) * 6);
      if (tau > 0) { looseGlove.visible = true; looseGlove.position.set(gx - 0.08 * Math.min(1, tau * 3) + OX, y, sidewalkZ + 0.18); looseGlove.rotation.set(tau < 0.43 ? tau * 5 : 1.5, 0.3, tau < 0.43 ? tau * 6 : 0.8); }
      CM('S', [1.2, 1.3, 9.6], [0.4, 1.3, 9.2], [0.55, 0.95, 2.5], [-0.1, 0.9, 2.5], u, 44); } },
  /* 3. lose a tooth 4.03-5.08 */
  { s: 4.03, e: 5.08, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0); place(kid1, 'S', -0.6, 0, 2.6, faceTo(-0.6, 2.6, -1.8, 5.8), KID); const tau = t - 4.38; kid1.setExpr(tau < 0 ? 'grin' : 'shock'); kid1.headG.rotation.x = tau < 0 ? 0 : 0.2 * Math.min(1, tau * 5); kid1.armR.rotation.x = tau < 0 ? -1.3 : lerp(-1.3, 0, ease(tau / 0.4)); idle(kid1, t, 0.8);
      if (tau > 0) { looseTooth.visible = true; const px = -0.6 + 0.35 * tau * 1.2, py = 1.42 + 2.6 * tau - 4.9 * tau * tau * 1.1, pz = 2.85 + 1.6 * tau; looseTooth.position.set(px + OX, py, pz); looseTooth.rotation.set(tau * 9, tau * 5, tau * 7); }
      CM('S', [-1.6, 1.5, 7.2], [-1.9, 1.5, 6.8], [-0.7, 1.2, 2.7], [-0.9, 1.15, 2.9], u, 40); } },
  /* 4. leave a kite in a tree 5.08-6.66 */
  { s: 5.08, e: 6.66, f(lt, u, t) { streetDay([-6, 0, 3]); lineItems(0); place(kid2, 'S', -5.3, 0, 4.0, faceTo(-5.3, 4.0, -6.4, 3.0) + 0.6, KID); kid2.setExpr(t < 5.9 ? 'happy' : 'shock'); lookUp(kid2, 0.45); kid2.armR.rotation.x = -1.6; kid2.armR.rotation.z = -0.25; idle(kid2, t, 0.6); const hp = handPos(kid2, 'R');
      const k0 = new THREE.Vector3(-5.0 + OX, 3.0, 4.1), k1 = new THREE.Vector3(-6.4 + OX, 4.5, 5.2); const f = ease(SPOT(t, 5.1, 5.95)); const kp = k0.clone().lerp(k1, f); kp.y += Math.sin(f * Math.PI) * 1.4; if (t < 5.95) kp.x += Math.sin(t * 7) * 0.12 * (1 - f);
      treeKite.visible = true; treeKite.position.copy(kp); treeKite.scale.setScalar(1.0); treeKite.rotation.set(0, 0.2, -0.4 + Math.sin(t * 5) * 0.15 * (t < 5.95 ? 1 : 0.2)); strand(hp, kp.clone().add(new THREE.Vector3(0, -0.2, 0)));
      CM('S', [-3.4, 1.2, 8.4], [-3.6, 1.4, 8.1], [-6.0, 3.2, 2.8], [-6.0, 3.3, 2.8], u, 56); } },
  /* 5. By morning, it's waiting at 6.66-8.3 */
  { s: 6.66, e: 8.3, f(lt, u, t) { setSigns(true, true); streetDay([0, 0, 4]); const k = LINE.map((g, i) => SPOT(t, 6.7 + i * 0.16, 7.15 + i * 0.16)); lineItems(0, k, t);
      LINE.forEach((g, i) => { if (t > 6.7 + i * 0.16 && t < 7.0 + i * 0.16) fx.sparkles(6.7 + i * 0.16 + 0.05, [g.position.x - OX, 2.5, 1.9], { size: 0.5, n: 6, life: 0.6 }); });
      CM('S', [-1.2, 1.6, 12.6], [0.7, 2.3, 11.6], [0, 2.6, 0], [0, 2.9, 0], u, 52); } },
  /* 6. Miss Pim's Lost and Found 8.3-10.08 */
  { s: 8.3, e: 10.08, f(lt, u, t) { setSigns(true, true); streetDay([0, 0, 4]); lineItems(0, undefined, t); CM('S', [0, 2.7, 12.4], [0, 2.9, 10.9], [0, 3.2, 0], [0, 3.2, 0], u, 52); } },
  /* 7. There's only one rule. 10.08-12.3 */
  { s: 10.08, e: 12.3, f(lt, u, t) { setSigns(false, true); streetDay([1, 0, 1]); lineItems(0, undefined, t); place(pim, 'S', 0.55, 0.2, 0.75, 0.15, PIMS); pim.setExpr('smile'); pim.hips.rotation.x = 0.04; pim.armL.rotation.x = -0.3 + Math.sin(t * 1.4) * 0.05; pim.armR.rotation.x = -0.5; pim.armR.rotation.z = -0.1; TALK(pim, t, 0.2); idle(pim, t, 0.8);
      CM('S', [0.8, 1.4, 6.4], [0.9, 1.35, 5.9], [1.2, 1.2, 1.0], [1.2, 1.2, 1.0], u, 50); } },
  /* 8. Never ask Miss Pim where things come from. 12.3-14.42 */
  { s: 12.3, e: 14.42, f(lt, u, t) { streetDay([0, 0, 1]); lineItems(0, undefined, t); place(pim, 'S', 0.0, 0.2, 0.6, 0, PIMS); pim.setExpr(t < 13.2 ? 'smile' : 'smug'); pim.headG.rotation.z = 0.12 * ease(SPOT(t, 12.6, 13.2)); idle(pim, t, 0.8); pim.armL.rotation.x = -0.25; pim.armR.rotation.x = -0.25;
      if (t > 13.0 && t < 13.2) fx.sparkles(13.0, [0, 1.3, -0.3], { size: 0.8, n: 10, life: 0.9 });
      CM('S', [0.0, 1.0, 5.4], [0.0, 1.35, 3.6], [0, 1.65, 0.5], [0, 1.85, 0.5], u, 40); } },
  /* 9. I'm Lily 14.42-17.0 */
  { s: 14.42, e: 17.0, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -1.2, 0, 2.5, faceTo(-1.2, 2.5, -3.2, 5.4) + 0.2, KID); lily.setExpr(t < 16.6 ? 'smile' : 'nervous'); idle(lily, t, 1.0); ponySwing(lily, t); lily.armR.rotation.z = 0.12;
      CM('S', [-3.4, 1.45, 5.6], [-2.9, 1.45, 5.3], [-1.2, 1.18, 2.5], [-1.2, 1.2, 2.5], u, 40); } },
  /* 10. last week I lost the most important thing 17.0-19.71 */
  { s: 17.0, e: 19.71, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -1.0, 0, 2.5, faceTo(-1.0, 2.5, 2.8, 5.6), KID); lily.setExpr('nervous'); const pat = Math.sin(t * 6.5);
      lily.armL.rotation.x = -0.15 + pat * 0.2; lily.armL.rotation.z = -0.35; lily.armR.rotation.x = -0.15 - pat * 0.2; lily.armR.rotation.z = 0.35; lily.headG.rotation.y = Math.sin(t * 2.2) * 0.45; lily.headG.rotation.x = 0.12; ponySwing(lily, t);
      CM('S', [2.9, 1.5, 5.6], [2.4, 1.5, 5.2], [-1.0, 1.22, 2.5], [-1.0, 1.22, 2.5], u, 42); } },
  /* 11. Grandma's silver ring 19.71-21.36 */
  { s: 19.71, e: 21.36, f(lt, u, t) { streetDay([-1, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -1.2, 0, 2.5, faceTo(-1.2, 2.5, -0.5, 5.4), KID); lily.setExpr(t < 20.3 ? 'smile' : 'happy'); lily.armR.rotation.x = -2.0 * ease(SPOT(t, 19.74, 20.1)); lily.armR.rotation.z = -0.15; lily.headG.rotation.x = 0.25; idle(lily, t, 0.5); ponySwing(lily, t);
      CM('S', [-0.3, 1.5, 6.4], [-0.45, 1.45, 5.9], [-1.0, 1.28, 2.9], [-1.0, 1.25, 2.9], u, 38); const hp = handPos(lily, 'R'); showAt(heldRing, hp, 1.5, [0, 0.07, 0.02]); fx.sparkles(20.38, [hp.x - OX, hp.y + 0.1, hp.z], { size: 0.45, n: 8, life: 0.8 }); } },
  /* 12. She gave it to me the day she moved away 21.36-23.64 */
  { s: 21.36, e: 23.64, f(lt, u, t) { streetDay([1, 0, 3]); lineItems(0, undefined, t); walkZ(grandma, 'S', [[1.0, 2.6], [12, 2.6]], Math.max(0, t - 21.6) * 1.15, 0, 0.95);
      grandma.hold(suitcase, 'L'); suitcase.visible = true; suitcase.position.set(0, -0.05, 0.03); suitcase.rotation.set(0, Math.PI / 2, 0); suitcase.scale.setScalar(1 / 0.95); grandma.armR.rotation.x = Math.sin(t * 3) * 0.2 - 0.1; if (t >= 21.6) grandma.headG.rotation.y = -0.5 * ease(SPOT(t, 22.2, 22.6)); grandma.setExpr('smile');
      place(lily, 'S', -0.2, 0, 2.6, faceTo(-0.2, 2.6, 1.4, 5.2), KID); lily.setExpr(t < 22.6 ? 'happy' : 'nervous'); lily.armL.rotation.z = -2.3 + Math.sin(t * 7) * 0.3; lily.armR.rotation.x = -0.6; lily.armR.rotation.z = 0.1; idle(lily, t, 0.5); ponySwing(lily, t);
      CM('S', [-0.9, 1.5, 8.2], [-0.4, 1.5, 7.9], [0.6, 1.3, 2.6], [1.2, 1.3, 2.6], u, 50); } },
  /* 13. I ran to Miss Pim's 23.64-25.4 */
  { s: 23.64, e: 25.4, f(lt, u, t) { streetDay([-3, 0, 2]); lineItems(0, undefined, t); walkZ(lily, 'S', [[-9, 2.5], [-1.3, 2.5], [-0.3, 1.0]], (t - 23.64) * 5.4, 0, KID, true); lily.setExpr('happy'); ponySwing(lily, t * 3, 0.3);
      const lx = lily.g.position.x - OX, lz = lily.g.position.z; CM('S', [3.4, 1.35, 6.4], [2.8, 1.35, 5.8], [lx, 1.15, lz], [lx, 1.15, lz], u, 40); } },
];
// ===================== shots 14 to 24: the shop, the sneak, the back room =====================
function inShop(fx_ = [0, 1, 0], i = 35) { shopLight(fx_); lamp(lampA, 'I', 0, 3.0, -0.5, i); lamp(lampB, 'I', -2.5, 2.2, 1.0, i * 0.4); }
const PIMBEHIND = [-1.0, -2.4];
const SHOTS_B = [
  /* 14. Mittens 25.4-26.2 */
  { s: 25.4, e: 26.2, f(lt, u, t) { inShop(); CM('I', [-3.7, 1.7, 0.4], [-2.5, 1.7, 0.4], [-3.4, 1.9, -3.7], [-2.2, 1.9, -3.7], u, 44); } },
  /* 15. marbles 26.2-27.2 */
  { s: 26.2, e: 27.2, f(lt, u, t) { inShop(); CM('I', [-2.4, 2.0, -0.1], [-0.9, 2.0, -0.1], [-2.1, 2.25, -3.6], [-0.6, 2.25, -3.6], u, 42); } },
  /* 16. a whole bicycle 27.2-28.26 */
  { s: 27.2, e: 28.26, f(lt, u, t) { inShop(); place(lily, 'I', -3.0, 0, 2.2, faceTo(-3.0, 2.2, -4.3, 0.3) + 0.3, KID); lily.setExpr('shock'); lookUp(lily, 0.15); idle(lily, t, 0.6); ponySwing(lily, t);
      CM('I', [-0.1, 1.3, 3.6], [-0.5, 1.3, 3.4], [-4.0, 0.8, 0.5], [-4.0, 0.8, 0.5], u, 54); } },
  /* 17. But no ring. 28.26-29.24 */
  { s: 28.26, e: 29.24, f(lt, u, t) { inShop(); place(lily, 'I', -2.3, 0, -0.1, Math.PI + 0.1, KID); lily.setExpr(t < 28.7 ? 'shock' : 'nervous'); lily.headG.rotation.x = 0.35 * ease(SPOT(t, 28.3, 28.6)); lily.armL.rotation.x = -0.4; lily.armR.rotation.x = -0.4; idle(lily, t, 0.6); ponySwing(lily, t);
      CM('I', [-1.5, 2.15, -3.45], [-1.8, 2.05, -3.3], [-2.3, 1.25, -0.8], [-2.3, 1.25, -0.8], u, 44); } },
  /* 18. Come back tomorrow 29.24-31.2 */
  { s: 29.24, e: 31.2, f(lt, u, t) { inShop(); place(pim, 'I', PIMBEHIND[0], 0, PIMBEHIND[1], 0.1, PIMS); pim.setExpr('smile'); TALK(pim, t, 1); idle(pim, t, 0.8); pim.armR.rotation.x = -0.9; pim.armR.rotation.z = -0.1; pim.hips.rotation.x = 0.03;
      CM('I', [0.5, 1.6, 1.6], [0.2, 1.6, 1.4], [-1.0, 1.5, -2.4], [-1.0, 1.5, -2.4], u, 36); } },
  /* 19. Miss Pim said, like she always does 31.2-33.85 */
  { s: 31.2, e: 33.85, f(lt, u, t) { inShop(); place(pim, 'I', PIMBEHIND[0], 0, PIMBEHIND[1], 0.55, PIMS); pim.setExpr(t < 32.9 ? 'smile' : 'happy'); idle(pim, t, 0.8); pim.headG.rotation.z = 0.08; pim.armR.rotation.x = -0.9 + Math.sin(t * 2) * 0.05; pim.armR.rotation.z = -0.1;
      place(lily, 'I', -1.8, 0, -0.35, Math.PI - 0.6, KID); lily.setExpr('nervous'); lily.headG.rotation.x = 0.1; idle(lily, t, 0.6, 2); ponySwing(lily, t);
      CM('I', [3.7, 1.7, 0.7], [3.4, 1.7, 0.3], [-1.35, 1.5, -1.35], [-1.35, 1.5, -1.35], u, 44); } },
  /* 20. The next day, my friend Max and I 33.85-35.5 */
  { s: 33.85, e: 35.5, f(lt, u, t) { streetDay([0, 0, 3]); lineItems(0, undefined, t); place(lily, 'S', -0.6, 0, 2.5, faceTo(-0.6, 2.5, 0.2, 5.8) - 0.15, KID); place(max, 'S', 0.7, 0, 2.5, faceTo(0.7, 2.5, 0.2, 5.8) + 0.15, KID);
      lily.setExpr('smile'); max.setExpr(t > 35.0 ? 'grin' : 'smile'); max.armL.rotation.z = t > 35.1 ? -2.4 + Math.sin(t * 9) * 0.3 : 0; idle(lily, t, 0.7); idle(max, t, 0.7, 1); ponySwing(lily, t);
      CM('S', [0.2, 1.5, 8.4], [0.1, 1.5, 7.8], [0.05, 1.25, 2.5], [0.05, 1.25, 2.5], u, 40); } },
  /* 21. snuck into the back room 35.5-37.43 */
  { s: 35.5, e: 37.43, f(lt, u, t) { inShop([0, 1, 0], 18); const d = Math.min(1, (t - 35.5) / 1.55);
      walkZ(lily, 'I', [[2.3, 0.2], [3.1, -1.4], [3.85, -3.2]], d * 3.4, 0, KID); walkZ(max, 'I', [[1.5, 0.9], [2.4, -0.8], [3.0, -2.2]], d * 3.0, 0, KID);
      for (const c of [lily, max]) { c.hips.rotation.x = 0.22; c.hips.position.y -= 0.1; c.headG.rotation.y = Math.sin(t * 2.4) * 0.7; c.headG.rotation.x = -0.1; c.setExpr('nervous'); }
      if (d >= 1) { lily.legL.rotation.x = lily.legR.rotation.x = 0; lily.armL.rotation.x = lily.armR.rotation.x = 0; }
      IR.userData.door.rotation.y = 1.4 * ease(SPOT(t, 36.85, 37.3)); ponySwing(lily, t);
      CM('I', [-0.9, 1.75, 3.7], [0.0, 1.65, 3.2], [2.4, 1.2, -1.2], [3.0, 1.2, -1.6], u, 48); } },
];
// ===================== shots 22 to 45: the back room =====================
function inHall(fx_ = [0, 2, 8], i = 22) { beamOn(false); hallLight(fx_); lamp(lampA, 'H', 0, 3.2, Math.max(2, fx_[2]), i, 0xffc27a, 20); }
function beamOn(on = true) { heroBox.beam.visible = on; }
const LB = { x: -3.65, z: 13 }; /* the LILY box on the shelf */
function lilyBoxOnShelf(on) { const h = heroBox.lily; h.b.visible = h.lab.visible = h.tape.visible = on; }
const KZ = 11.8; /* where Lily and Max stand behind the opened box */
function openBoxScene(t, lilyX = -1.65, maxX = -2.45) { lilyBoxOnShelf(false); beamOn(false); floorBox.visible = true; floorBox.position.set(HX - 1.9, 0.05, 13.0); floorBox.rotation.y = 0;
  place(lily, 'H', lilyX, 0, KZ, 0.05, KID); place(max, 'H', maxX, 0, KZ + 0.2, -0.1, KID); lily.setExpr('happy'); max.setExpr('smile'); idle(max, t, 0.8, 1); idle(lily, t, 0.6); ponySwing(lily, t); lamp(lampB, 'H', -1.9, 1.6, 13.0, 18, 0xffe0a0, 8); }
function boxCam(u, zoom = 0) { CM('H', [-0.8, 1.5, 16.9 - zoom], [-0.8, 1.5, 16.4 - zoom], [-1.35, 1.35, 12.3], [-1.35, 1.35, 12.3], u, 54); }
const PIMD = [0, 0, 0.9];
const SHOTS_C = [
  /* 22. It was bigger than the shop 37.43-39.4 */
  { s: 37.43, e: 39.0, f(lt, u, t) { inHall([0, 2, 8]); lamp(lampB, 'H', 0, 2.4, 3, 20, 0xffc27a, 12); place(lily, 'H', 0.6, 0, 2.5, 0.05, KID); place(max, 'H', -0.6, 0, 2.7, -0.05, KID); lily.setExpr('shock'); max.setExpr('shock'); lookUp(lily, 0.35 * ease(SPOT(t, 37.7, 38.4))); lookUp(max, 0.4 * ease(SPOT(t, 37.8, 38.5))); ponySwing(lily, t);
      CM('H', [0.1, 1.45, -1.9], [0.1, 1.55, 0.0], [0, 3.4, 30], [0, 4.6, 36], u, 55); } },
  /* 23. Bigger than the whole town 39.4-41.17 (the big wide) */
  { s: 39.0, e: 41.17, f(lt, u, t) { inHall([0, 2, 12], 26); const dd = 0.5 + (t - 39.0) * 1.2; walkZ(lily, 'H', [[-0.95, 15.5], [-0.95, 40]], dd, 0, KID); walkZ(max, 'H', [[-0.05, 15.2], [-0.05, 40]], dd, 0, KID); lily.setExpr('shock'); max.setExpr('shock'); lily.headG.rotation.x = -0.3; max.headG.rotation.x = -0.3;
      CM('H', [0.2, 2.2, 1.2], [0.2, 5.0, 1.2], [0, 11.5, 90], [0, 15.5, 90], u, 62); } },
  /* 24. every box had a date on it 41.17-42.4 */
  { s: 41.17, e: 42.4, f(lt, u, t) { inHall([0, 2, 7], 28); CM('H', [-0.2, 1.45, 2.4], [-0.2, 1.45, 10.0], [-3.2, 1.25, 4.6], [-3.2, 1.25, 12.0], u, 46); } },
  /* 24b. kids look up at the boxes 42.4-43.49 */
  { s: 42.4, e: 43.49, f(lt, u, t) { inHall([-1, 2, 8], 24); place(lily, 'H', 0.45, 0, 9.0, -2.1, KID); place(max, 'H', -0.75, 0, 8.5, -2.1, KID); lily.setExpr('shock'); max.setExpr('happy'); lookUp(lily, 0.5); lookUp(max, 0.4); idle(lily, t, 0.5); idle(max, t, 0.5, 2); ponySwing(lily, t);
      CM('H', [-2.6, 1.55, 5.4], [-2.6, 1.55, 5.7], [-0.1, 1.5, 8.7], [-0.1, 1.5, 8.7], u, 44); } },
  /* 25. a hundred years ago 43.49-45.74 */
  { s: 43.49, e: 45.74, f(lt, u, t) { inHall([-1, 2, 7], 28); CM('H', [0.6, 1.35, 4.6], [-0.4, 1.3, 5.3], [-3.2, 1.15, 7.0], [-3.2, 1.15, 7.0], u, 44); } },
  /* 26. next year 45.74-47.28 */
  { s: 45.74, e: 47.28, f(lt, u, t) { inHall([1, 2, 7], 28); fx.sparkles(46.62, [3.1, 1.3, 7.0].map((v, i) => i === 0 ? v + HX : v), { size: 0.9, n: 14, life: 1.0 }); CM('H', [-0.6, 1.35, 4.6], [0.4, 1.3, 5.3], [3.2, 1.15, 7.0], [3.2, 1.15, 7.0], u, 44); } },
  /* 27. Max found a box 47.28-48.4 */
  { s: 47.28, e: 48.4, f(lt, u, t) { inHall([-1.5, 2, 11], 24); place(max, 'H', -2.0, 0, 11.5, 0.15, KID); place(lily, 'H', -0.8, 0, 11.2, -0.1, KID); const k = ease(SPOT(t, 47.5, 47.95)); max.armL.rotation.z = -1.5 * k; max.headG.rotation.y = 0.5 * k; max.setExpr('grin'); lily.setExpr('happy'); lily.headG.rotation.y = 0.5 * k; idle(lily, t, 0.5); ponySwing(lily, t); beamOn(true);
      CM('H', [0.6, 1.55, 16.0], [0.4, 1.55, 15.6], [-1.4, 1.4, 11.3], [-1.4, 1.4, 11.3], u, 54); } },
  /* 28. a box with my name on it 48.4-50.44 */
  { s: 48.4, e: 50.44, f(lt, u, t) { inHall([-2, 2, 12], 30); beamOn(false); lamp(lampB, 'H', -1.8, 2.8, 12.6, 28, 0xffe0a0, 8); fx.sparkles(49.0, [-3.0 + HX, 2.3, 13.6], { size: 0.45, n: 8, life: 0.9 }); CM('H', [-0.8, 1.4, 9.8], [-1.3, 1.35, 10.9], [-3.2, 1.05, 13], [-3.2, 1.05, 13], u, 44); } },
  /* 29. teddy bear 50.44-52.3 */
  { s: 50.44, e: 52.3, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t); lily.armR.rotation.z = 2.3 * easeOutBack(SPOT(t, 50.6, 51.1), 1.2); lily.armR.rotation.x = -0.2; lily.setExpr('happy'); boxCam(u);
      if (t > 50.6) { const hp = handPos(lily, 'R'); showAt(teddy, hp, 2.0, [0, 0.5, 0.0]); } } },
  /* 30. library card 52.3-54.08 */
  { s: 52.3, e: 54.08, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t); lily.armR.rotation.z = 2.3; lily.armR.rotation.x = -0.2; lily.setExpr('shock'); boxCam(u);
      const hp = handPos(lily, 'R'); const pop = easeOutBack(SPOT(t, 52.35, 52.75), 1.6); showAt(cardM, hp, 2.1 * pop, [0, 0.4, 0.0]); } },
  /* 31. a drawing I hadn't made yet 54.08-55.97 */
  { s: 54.08, e: 55.97, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t); lily.armR.rotation.z = 2.3; lily.armR.rotation.x = -0.2; lily.setExpr(t < 55.0 ? 'nervous' : 'shock'); boxCam(u);
      const hp = handPos(lily, 'R'); const pop = easeOutBack(SPOT(t, 54.1, 54.5), 1.6); showAt(drawingM, hp, 1.6 * pop, [0, 0.5, 0.0]); } },
  /* 32. photo of Grandma's ring, on a very old hand 55.97-59.76 */
  { s: 55.97, e: 59.76, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t, -1.75, -2.6); lily.armR.rotation.z = 2.3; lily.armR.rotation.x = -0.2; lily.setExpr(t < 58.0 ? 'nervous' : 'shock'); CM('H', [-0.7, 1.55, 16.9], [-0.9, 1.55, 15.6], [-1.35, 1.4, 12.3], [-1.3, 1.5, 12.2], u, 54);
      const hp = handPos(lily, 'R'); const pop = easeOutBack(SPOT(t, 56.0, 56.4), 1.6); showAt(photoM, hp, 1.8 * pop, [0, 0.55, 0.0]); fx.sparkles(57.32, [hp.x - HX + 0.0, hp.y + 0.55, hp.z], { size: 0.5, n: 8, life: 0.8 }); } },
  /* 33. Behind us, a voice said 59.76-61.5 */
  { s: 59.76, e: 61.5, f(lt, u, t) { inHall([-2, 2, 12]); openBoxScene(t, -1.75, -2.45); lily.setExpr('shock'); max.setExpr('shock'); lily.headG.rotation.y = 0.5 * ease(SPOT(t, 60.5, 60.9)); max.headG.rotation.y = -0.4 * ease(SPOT(t, 60.5, 60.9)); lily.armR.rotation.z = 0.3; lily.armR.rotation.x = -0.6; lily.armL.rotation.x = -0.4; lily.armL.rotation.z = -0.2;
      boxCam(u); } },
  /* 34. You found it early this time 61.5-63.43: they turn, Miss Pim far at the door */
  { s: 61.5, e: 63.43, f(lt, u, t) { hallBack.visible = true; inHall([-1, 2, 8]); openBoxScene(t, -1.75, -2.45); const k = ease(SPOT(t, 61.6, 62.4)); lily.g.rotation.y = Math.PI * k; max.g.rotation.y = Math.PI * k * 0.97; lily.setExpr('shock'); max.setExpr('shock'); lily.headG.rotation.y = 0; place(pim, 'H', 0, 0, 1.2, 0, PIMS); pim.setExpr('smile'); pim.armR.rotation.x = -0.15; lamp(lampB, 'H', 0.3, 2.6, 3.6, 36, 0xffd9a0, 14);
      CM('H', [-0.9, 1.6, 16.8], [-0.9, 1.6, 15.8], [-0.9, 1.45, 0.5], [-0.8, 1.5, 0.5], u, 40); } },
  /* 35. Miss Pim stood in the doorway 63.43-65.44 */
  { s: 63.43, e: 65.44, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 6]); lamp(lampB, 'H', 0.6, 2.3, 4.2, 34, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('smile'); idle(pim, t, 0.8); pim.armR.rotation.x = -0.1; pim.armL.rotation.x = -0.1;
      CM('H', [1.4, 1.6, 6.4], [0.9, 1.6, 5.6], [0, 1.4, 0.9], [0, 1.45, 0.9], u, 34); } },
  /* 36. She had my freckles 65.44-67.06 */
  { s: 65.44, e: 67.06, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 0.8, 2.3, 4.0, 30, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('happy'); idle(pim, t, 0.6); pim.headG.rotation.z = 0.06;
      CM('H', [0.7, 1.78, 3.6], [0.4, 1.78, 3.2], [0, 1.58, 0.9], [0, 1.6, 0.9], u, 30); } },
  /* 37. She had my laugh 67.06-68.36 */
  { s: 67.06, e: 68.36, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 2]); lamp(lampB, 'H', 1.4, 2.4, 3.2, 30, 0xffd9a0, 12); const b = Math.sin(t * 11); place(pim, 'H', 0, 0, 1.7, 0.55, PIMS); place(lily, 'H', 0.1, 0, 3.0, Math.PI - 0.55, KID);
      for (const [c, ph] of [[pim, 0], [lily, 1]]) { c.setExpr('happy'); c.headG.rotation.x = -0.25 + Math.sin(t * 11 + ph) * 0.08; c.hips.position.y += Math.abs(Math.sin(t * 11 + ph)) * 0.05; c.armL.rotation.x = -0.7; c.armR.rotation.x = -0.4; } ponySwing(lily, t * 2);
      CM('H', [2.9, 1.7, 2.35], [2.7, 1.7, 2.35], [0, 1.45, 2.35], [0, 1.45, 2.35], u, 54); } },
  /* 38. She opened her hand 68.36-70.0 */
  { s: 68.36, e: 70.0, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 2]); lamp(lampB, 'H', 0.9, 2.4, 3.0, 28, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('smile'); idle(pim, t, 0.5); const k = ease(SPOT(t, 68.4, 68.9)); pim.armR.rotation.x = -1.45 * k; pim.armR.rotation.z = -0.1;
      pimFist.visible = true; const op = ease(SPOT(t, 69.1, 69.45)); pimFist.scale.set(1, lerp(1, 0.2, op), 1 - 0.6 * op); pimFist.position.y = -0.62; pimFist.position.z = lerp(0.16, 0.0, op); pimFist.visible = op < 0.99;
      CM('H', [0.7, 1.45, 4.4], [0.55, 1.45, 4.2], [0.15, 1.45, 1.0], [0.15, 1.45, 1.1], u, 38); } },
  /* 39. The ring was there 70.0-71.2 */
  { s: 70.0, e: 71.2, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 2]); lamp(lampB, 'H', 0.9, 2.4, 3.0, 28, 0xffd9a0, 12); place(pim, 'H', 0, 0, 0.9, 0.0, PIMS); pim.setExpr('happy'); idle(pim, t, 0.5); pim.armR.rotation.x = -1.45; pim.armR.rotation.z = -0.1; pim.headG.rotation.x = 0.1;
      CM('H', [0.9, 1.7, 4.4], [0.7, 1.68, 4.0], [0.3, 1.55, 1.3], [0.3, 1.55, 1.3], u, 36); const hp = handPos(pim, 'R'); showAt(heldRing, hp, 1.7 * easeOutBack(SPOT(t, 70.0, 70.3), 1.6), [0, 0.12, 0.02]); fx.sparkles(70.14, [hp.x - HX, hp.y + 0.15, hp.z], { size: 0.6, n: 12, life: 1.0 }); } },
  /* 40. I lost this when I was ten 71.2-73.9 */
  { s: 71.2, e: 73.9, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 0.8, 2.4, 5.2, 28, 0xffd9a0, 12); place(pim, 'H', 0, 0, 3.0, 0.1, PIMS); pim.setExpr(t < 72.4 ? 'smile' : 'happy'); TALK(pim, t, 1.2); idle(pim, t, 0.5); pim.armR.rotation.x = -1.2; pim.armR.rotation.z = -0.25;
      CM('H', [-1.5, 1.65, 6.0], [-1.2, 1.65, 5.6], [0.6, 1.55, 3.0], [0.6, 1.55, 3.0], u, 42); const hp = handPos(pim, 'R'); showAt(heldRing, hp, 2.0, [0, 0.12, 0.02]); } },
  /* 41. It took me seventy years to find it 73.9-76.2 */
  { s: 73.9, e: 76.2, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 0.8, 2.4, 3.6, 28, 0xffd9a0, 12); place(pim, 'H', 0.0, 0, 3.0, 0.1, PIMS); place(lily, 'H', -0.1, 0, 5.2, Math.PI - 0.1, KID); lily.setExpr(t < 75.3 ? 'shock' : 'happy'); lily.headG.rotation.x = -0.1 + 0.05 * Math.sin(t * 3); lily.headG.rotation.z = 0.06 * ease(SPOT(t, 74.5, 75.5)); idle(lily, t, 0.5); ponySwing(lily, t);
      CM('H', [1.3, 1.6, 3.1], [1.2, 1.6, 3.4], [-0.1, 1.45, 5.2], [-0.1, 1.45, 5.2], u, 38); } },
  /* 42. Don't lose it again 76.2-77.69 */
  { s: 76.2, e: 77.69, f(lt, u, t) { hallBack.visible = true; inHall([0, 2, 4]); lamp(lampB, 'H', 1.2, 2.4, 4.4, 28, 0xffd9a0, 12); const p = ease(SPOT(t, 76.2, 76.8)); place(pim, 'H', 0, 0, 3.9, 0.5, PIMS); place(lily, 'H', 0, 0, 5.2, Math.PI - 0.5, KID); pim.setExpr('happy'); lily.setExpr(t < 77.0 ? 'nervous' : 'happy'); pim.armR.rotation.x = -1.4; pim.armR.rotation.z = -0.15; lily.armR.rotation.x = -1.3; lily.armR.rotation.z = 0.2; lily.headG.rotation.x = 0.3; idle(pim, t, 0.4); ponySwing(lily, t);
      CM('H', [2.9, 1.6, 4.6], [2.7, 1.6, 4.6], [0, 1.45, 4.55], [0, 1.45, 4.55], u, 56); const h = handPos(t < 76.95 ? pim : lily, 'R'); showAt(heldRing, h, 2.0, [0, 0.12, 0.02]); } },
  /* 43. I looked at her name tag 77.69-79.3 */
  { s: 77.69, e: 79.3, f(lt, u, t) { inHall([0, 2, 4]); lamp(lampB, 'H', 1.2, 2.4, 3.8, 26, 0xffd9a0, 12); place(lily, 'H', -0.2, 0, 5.4, Math.PI - 0.15, KID); lily.setExpr('nervous'); lily.headG.rotation.x = 0.5 * ease(SPOT(t, 77.9, 78.5)); lily.armR.rotation.x = -0.5; lily.armR.rotation.z = 0.2; idle(lily, t, 0.4); ponySwing(lily, t);
      place(pim, 'H', 0, 0, 3.9, 0.0, PIMS); pim.setExpr('smile'); CM('H', [-1.4, 1.45, 3.4], [-1.3, 1.45, 3.5], [0.0, 1.15, 5.4], [0.0, 1.15, 5.4], u, 38); const h = handPos(lily, 'R'); showAt(heldRing, h, 1.5, [0, 0.08, 0.02]); } },
];
/* 44-45. the name tag: back side first, then it swings round to LILY */
function tagScene(t) { hallBack.visible = true; inHall([0, 2, 4], 20); lamp(lampB, 'H', 0.6, 1.6, 5.4, 38, 0xfff0d0, 7); place(pim, 'H', 0, 0, 3.9, 0.0, PIMS); pim.setExpr('smile'); pim.armR.rotation.x = -0.1; pim.armL.rotation.x = -0.1; pim.hips.rotation.x = 0.02;
  const sp = ease(SPOT(t, 80.75, 81.25)); const pv = tagG.userData.pivot; pv.rotation.y = Math.PI * (1 - easeOutBack(SPOT(t, 80.75, 81.25), 1.7)); pv.rotation.z = 0.05 * Math.sin(t * 2.6) * (1 - sp * 0.6) + 0.12 * settle(t - 81.2, 9, 4); pv.rotation.x = 0.03 * Math.sin(t * 2.1); }
const SHOTS_D = [
  { s: 79.3, e: 83.3, f(lt, u, t) { tagScene(t); CM('H', [0.0, 1.0, 6.25], [0.0, 1.0, 5.9], [0.0, 1.0, 4.2], [0.0, 1.0, 4.2], u, 38); if (t > 81.05 && t < 81.5) fx.sparkles(81.1, [0.0 + HX, 1.0, 4.2], { size: 0.45, n: 10, life: 0.9 }); } },
  /* loop tail 82.1-END: slow rise on the tag, white-out, land on the hook */
  { s: 83.3, e: END, f(lt, u, t) { if (t < 83.65) { HANDHELD = 1 - ease(SPOT(t, 83.3, 83.45)); tagScene(t); const k = ease(SPOT(t, 83.3, 83.65)); CM('H', [0.0, 1.0, 5.95], [0.0, 1.2, 6.25], [0.0, 1.0, 4.2], [0.0, 1.1, 4.2], k, 38); FLASH = ease(SPOT(t, 83.42, 83.65)); }
      else { HANDHELD = 0; hookScene(0); hookCam(0, t); FLASH = 1 - ease(SPOT(t, 83.65, 84.0)); } } },
];
const PUNCH = [];
const SHOTS = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C, ...SHOTS_D];
console.log('OAKBB', JSON.stringify(oakBB.min), JSON.stringify(oakBB.max), 'BEAR', JSON.stringify(bearBB.min), JSON.stringify(bearBB.max));
