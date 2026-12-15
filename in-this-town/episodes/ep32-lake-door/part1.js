// ---------- Ep 32: The Lake Door (every shot is a pure function of t) ----------
KEY = new Set(['DOOR', 'LAKE', 'OPENED', 'RULE', 'ROPE', 'ELSIE', 'BEST', 'SWIMMER', 'DOWN', 'STONE', 'HANDLE', 'MIDNIGHT', 'GLOWS', 'STRANGE', 'BACKWARDS', 'GRANDMA', 'PERFECTLY', 'SIDE', 'REFLECTION', 'LATE', 'BEN', 'GLOWED', 'WARM', 'KNOCKED', 'HAND', 'UP', 'SKY', 'OURS', 'BAKERY', 'ROUND', 'WET', 'WAVED', 'UNDERSTOOD', 'HERS', 'SIGN']);
const END = 81.1;
const OA = 1000, OB = 1700;   /* town A (the one with mirrored signs) and town B (signs the right way round) */
let O = OA;
const inA = () => { O = OA; }, inB = () => { O = OB; };
HANDHELD = 0;
const KID = 0.85, WL = -0.08;   /* character scale, water level */
const specials = [];
let ROLL = 0, FLASH = 0, GLOW = 0, DOORA = 0, DOORBUMP = 0;

const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (t, a, b) => clamp((t - a) / (b - a));
const Wv = (x, y, z) => new THREE.Vector3(x + O, y, z);
const WA = p => [p[0] + O, p[1], p[2]];
function CM(p0, p1, l0, l1, u, fov = 46) { cam(WA(p0), WA(p1), WA(l0), WA(l1), u, fov, 0, 0); }
const LERP3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
/* place a character at local (x,y,z) facing local point (tx,tz) */
function P(c, x, y, z, tx, tz, s = KID) { c.at(x + O, y, z, Math.atan2(tx - x, tz - z)); c.g.scale.setScalar(s); c.sc = s; return c; }
function idle(c, t, a = 1, ph = 0) { c.headG.rotation.z += Math.sin(t * 1.7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 1.1 + ph) * 0.06 * a; c.armL.rotation.z += Math.sin(t * 1.3 + ph) * 0.03 * a; c.hips.position.y += Math.sin(t * 2.1 + ph) * 0.006; }
function postDraw(t) { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }

// ---------- text for the shop signs: town A mirrored (reads correctly only in a mirror), town B the right way round ----------
function signTex(txt, mirror, bg, fg, w = 640, h = 192) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
  g.save(); if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 124; g.font = `900 ${fs}px Inter, 'DejaVu Sans', sans-serif`;
  while (g.measureText(txt).width > w * 0.78 && fs > 20) { fs -= 4; g.font = `900 ${fs}px Inter, 'DejaVu Sans', sans-serif`; }
  g.fillText(txt, w / 2, h / 2 + 6); g.restore();
  SIGN_TEXT.push(txt + (mirror ? ' (mirrored)' : ''));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const SIGNS = [];
function plane(w, h, tex, parent, x, y, z, ry) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); SIGNS.push(m); return m; }

// ---------- the world: a round lake with a town on its north shore (z > 0 is town) ----------
const LR = 22;                  /* lake radius */
const stoneTex = noiseTex('#8d939b', ['#7b8189', '#a0a6ae', '#6f757d'], 128, 1, 4);
const sandMat = new THREE.MeshStandardMaterial({ map: noiseTex('#8c9670', ['#7c8660', '#9ba680', '#6f7a56'], 128, 1 / 3, 4), roughness: 1, side: THREE.DoubleSide });
const beachMat = new THREE.MeshStandardMaterial({ map: noiseTex('#e3d3a0', ['#d6c590', '#efe0b0', '#cdbb84'], 128, 1 / 3, 4), roughness: 1 });
const waterTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#cfe9f5'; g.fillRect(0, 0, 256, 256); const r = rng(21); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 38; i++) { const x = r() * 256, y = r() * 256, w = 14 + r() * 26; g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(18, 18); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const waterMat = new THREE.MeshStandardMaterial({ map: waterTex, color: 0x1f8fe6, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
const silverMat = new THREE.MeshStandardMaterial({ color: 0xe9eff7, metalness: 0.5, roughness: 0.22, emissive: 0x6a7380, emissiveIntensity: 0.6 });
const shopDefs = [
  ['BAKERY', '#f2d2a2', '#8a4b2a', '#fff3d6', -12], ['BOOKS', '#a8c8e8', '#2d4a8a', '#ffe9a8', -4],
  ['CAFE', '#f4b8b8', '#2f6e4a', '#ffffff', 4], ['TOYS', '#c8e8a8', '#c0392b', '#ffe45c', 12]];
const SHOPZ = 30;
function buildTown(o, isA) {
  const g = new THREE.Group(); g.position.x = o; scene.add(g); const R = { g };
  const grassTex = noiseTex('#7cc35a', ['#86cc62', '#72b852', '#8fd46a', '#6cb04e'], 256, 1 / 6, 4);
  const shp = new THREE.Shape(); shp.moveTo(-160, -160); shp.lineTo(160, -160); shp.lineTo(160, 160); shp.lineTo(-160, 160); shp.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, LR, 0, Math.PI * 2, true); shp.holes.push(hole);
  const gg = new THREE.ShapeGeometry(shp, 64); gg.rotateX(-Math.PI / 2);
  const gm = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 })); gm.receiveShadow = true; g.add(gm);
  /* sand ring at the water's edge */
  const ring = new THREE.Mesh(new THREE.RingGeometry(LR - 0.15, LR + 1.2, 64), beachMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; ring.receiveShadow = true; g.add(ring);
  /* lake basin with a gentle shelf near the shore, flat floor at -6 */
  const prof = [[LR, 0], [LR - 0.6, -0.12], [LR - 2.2, -0.18], [LR - 3.0, -1.0], [LR - 4.5, -2.0], [15, -3.6], [12, -5.6], [11, -6], [0.01, -6]].map(p => new THREE.Vector2(p[0], p[1]));
  const basin = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), sandMat); basin.receiveShadow = true; g.add(basin);
  { const r = rng(5); const rockM = mat('#7d8791'); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 3 + r() * 8; const rk = new THREE.Mesh(new THREE.SphereGeometry(0.4 + r() * 0.5, 7, 5), rockM); rk.position.set(Math.cos(a) * d, -5.9, Math.sin(a) * d - 2); rk.scale.y = 0.6; if (Math.hypot(rk.position.x, rk.position.z + 1.5) < 4) rk.position.x += 5; g.add(rk); }
    const weedM = mat('#3f9a56'); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 5 + r() * 6; const h = 0.8 + r() * 1.4; const w = box(0.12, h, 0.12, weedM, Math.cos(a) * d, -6 + h / 2, Math.sin(a) * d - 2, g); w.rotation.z = (r() - 0.5) * 0.3; } }
  const water = new THREE.Mesh(new THREE.CircleGeometry(LR + 0.3, 64), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = WL; water.renderOrder = 10; g.add(water);
  /* red rope with floats across the lake at z = 3 */
  { const fm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 12, 8), mat('#e63946', { roughness: 0.35 }), 27); const m4 = new THREE.Matrix4();
    for (let k = -13; k <= 13; k++) { m4.makeTranslation(k * 1.6, 0.02, 3); fm.setMatrixAt(k + 13, m4); } fm.castShadow = true; g.add(fm);
    box(43, 0.05, 0.05, '#f5f0e6', 0, WL + 0.1, 3, g); }
  /* dock into the lake from the town shore */
  if (isA) { box(2.6, 0.2, 10, '#9a6b3e', 0, 0.1, 18, g, { sharp: true }); for (const [x, z] of [[-1.15, 13.3], [1.15, 13.3], [-1.15, 22.5], [1.15, 22.5]]) box(0.22, 1.0, 0.22, '#5b3a1e', x, 0.5, z, g);
    for (let i = 0; i < 7; i++) box(2.62, 0.02, 0.06, '#7d5430', 0, 0.205, 13.4 + i * 1.5, g, { sharp: true }); }
  /* boardwalk, shops, houses, trees */
  box(60, 0.12, 4, '#b08a5a', 0, 0.06, 25.5, g, { sharp: true });
  const SHOP = [];
  for (const [name, wall, sbg, sfg, x] of shopDefs) {
    const s = new THREE.Group(); s.position.set(x, 0, SHOPZ); g.add(s);
    box(7, 4.6, 6, wall, 0, 2.3, 3, s); box(7.6, 0.4, 6.6, '#5a4a44', 0, 4.8, 3, s);
    box(1.3, 2.4, 0.16, '#6d4426', 2.0, 1.2, -0.06, s); box(0.1, 0.1, 0.1, '#e8d27a', 1.65, 1.2, -0.17, s);
    const wn = new THREE.Mesh(boxGeo(2.4, 1.5, 0.1), winMat); wn.position.set(-1.7, 1.6, -0.05); s.add(wn); box(2.6, 0.12, 0.2, '#ffffff', -1.7, 0.78, -0.12, s); box(2.6, 0.12, 0.2, '#ffffff', -1.7, 2.46, -0.12, s);
    box(4.6, 1.3, 0.14, '#3b2a20', 0, 3.75, -0.08, s);
    plane(4.2, 1.15, signTex(name, isA, sbg, sfg), s, 0, 3.75, -0.17, Math.PI);
    plane(1.0, 0.36, signTex('OPEN', isA, '#ffffff', '#c0392b', 320, 112), s, -1.7, 1.6, -0.115, Math.PI);
    for (const px of [-0.2, 0.4]) box(0.5, 0.3, 0.4, '#a1572b', 3.0 + px, 0.15, -0.5, s);
    SHOP.push(s);
  }
  for (const [x, k] of [[-22, 0], [-8, 1], [8, 2], [22, 3]]) { const h = makeHouse(0, k); h.position.set(x, 0, 50); h.rotation.y = Math.PI; g.add(h); }
  { const r = rng(9); const kinds = ['tree_oak', 'tree_fat', 'tree_pine', 'tree_oak']; for (let i = 0; i < 46; i++) { let x = (r() < 0.5 ? -1 : 1) * (4 + r() * 46), z = -60 + r() * 130; if (Math.hypot(x, z) < LR + 3) continue; if (z > 22 && z < 46 && Math.abs(x) < 24) continue; if (z > 46 && Math.abs(x) < 30) continue;
      const tr = inst(kinds[i % 4], 3.6 + r() * 2.4); tr.position.set(x, 0, z); tr.rotation.y = r() * 6; g.add(tr); } }
  R.water = water; R.shops = SHOP; return R;
}
const TA = buildTown(OA, true), TB = buildTown(OB, false);
makeInterior(OA, 0, 340, 340); makeInterior(OB, 0, 340, 340);

// ---------- the door at the bottom of the lake (town A) ----------
const DOOR = { z: -1.5, y: -6 };
const doorG = new THREE.Group(); doorG.position.set(OA, DOOR.y, DOOR.z); scene.add(doorG);
const stoneM = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9, emissive: 0xb0bccc, emissiveIntensity: 0.45 }), darkStone = new THREE.MeshStandardMaterial({ color: 0x6f7780, roughness: 0.9, emissive: 0x8a96a6, emissiveIntensity: 0.3 });
{ box(5.0, 0.7, 0.7, darkStone, 0, 0.35, -3.0, doorG); box(5.0, 0.7, 0.7, darkStone, 0, 0.35, 3.0, doorG); box(0.7, 0.7, 5.4, darkStone, -2.15, 0.35, 0, doorG); box(0.7, 0.7, 5.4, darkStone, 2.15, 0.35, 0, doorG); }
const holeLight = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4), new THREE.MeshBasicMaterial({ color: 0xf2ffff, fog: false })); holeLight.rotation.x = -Math.PI / 2; holeLight.position.y = 0.1; doorG.add(holeLight); holeLight.visible = false;
const hinge = new THREE.Group(); hinge.position.set(0, 0.62, -2.6); doorG.add(hinge);
{ box(3.6, 0.36, 5.2, stoneM, 0, 0, 2.6, hinge, { sharp: true }); box(2.9, 0.06, 4.4, darkStone, 0, 0.19, 2.6, hinge, { sharp: true }); box(2.3, 0.05, 3.7, stoneM, 0, 0.225, 2.6, hinge, { sharp: true });
  for (const x of [-0.5, 0.5]) box(0.1, 0.22, 0.1, silverMat, x, 0.34, 2.6, hinge); const bar = box(1.3, 0.1, 0.12, silverMat, 0, 0.47, 2.6, hinge); doorG.userData.bar = bar; }
const warmLight = new THREE.PointLight(0xffaa44, 0, 6, 2); warmLight.position.set(0, 1.6, 0); doorG.add(warmLight);
const glowCol = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 6, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x40ffd8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
glowCol.position.set(OA, -3, DOOR.z); glowCol.renderOrder = 11; scene.add(glowCol);
const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(5.5, 40), new THREE.MeshBasicMaterial({ color: 0x40ffd8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
glowDisc.rotation.x = -Math.PI / 2; glowDisc.position.set(OA, WL + 0.04, DOOR.z); glowDisc.renderOrder = 12; scene.add(glowDisc);
const glowLight = new THREE.PointLight(0x40ffd8, 0, 22, 1.6); glowLight.position.set(OA, -2.2, DOOR.z); scene.add(glowLight);
specials.push(glowCol, glowDisc);
const reflLight = new THREE.PointLight(0xcfeeff, 0, 8, 1.4); reflLight.position.set(OA, -1.0, 11.8); scene.add(reflLight);

// ---------- clouds for the sky above town B ----------
const cloudG = new THREE.Group(); scene.add(cloudG); cloudG.position.x = OB;
{ const r = rng(77); const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xbfd2ee, emissiveIntensity: 0.35 });
  for (let i = 0; i < 46; i++) { const c = new THREE.Group(); c.position.set((r() - 0.5) * 150, 8 + r() * 130, (r() - 0.5) * 150); const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) { const b = new THREE.Mesh(boxGeo(5 + r() * 5, 2 + r() * 2, 4 + r() * 3, true), cm); b.position.set(k * 4 - n * 2, (r() - 0.5), (r() - 0.5) * 2); c.add(b); } cloudG.add(c); } }

// ---------- cast ----------
function suit(c, col, col2) { box(0.8, 0.3, 0.44, col, 0, -0.02, 0, c.hips); box(0.82, 0.12, 0.44, col2, 0, 0.26, 0, c.hips); }
function mkGirl(name) {
  const c = makeChar({ name, shirt: '#ef476f', sleeve: '#f1c27d', pants: '#f1c27d', shoes: '#f1c27d', stripe: '#ffffff', hair: '#7a4a28', hairStyle: 'short', expr: 'smile', skin: '#f1c27d' });
  suit(c, '#ef476f', '#ffffff'); box(0.15, 0.5, 0.15, '#7a4a28', 0, 0.0, -0.42, c.headG).rotation.x = 0.25; box(0.2, 0.1, 0.2, '#ffd23f', 0, 0.2, -0.36, c.headG); return c;
}
const elsie = mkGirl('Elsie'), twin = mkGirl('Elsie'), refl = mkGirl('Elsie'); refl.name = ''; /* same name length so the hair tufts match */
const ben = makeChar({ name: 'Ben', shirt: '#ffb703', sleeve: '#ffb703', pants: '#264653', hair: '#2a1d14', hairStyle: 'short', expr: 'smile', skin: '#c68642', shoes: '#264653' });
{ box(0.68, 0.07, 0.62, '#2b6cb0', 0, 0.3, -0.02, ben.headG); for (const x of [-0.14, 0.14]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14), mat('#9fd8f0', { roughness: 0.1 })); l.rotation.x = Math.PI / 2; l.position.set(x, 0.3, 0.32); ben.headG.add(l); } }
const grandma = makeChar({ name: 'Grandma', shirt: '#9b6fb0', sleeve: '#9b6fb0', pants: '#5a4a6a', hair: '#e8e8e8', hairStyle: 'bun', glasses: true, expr: 'smile', skin: '#f1c7a0', shoes: '#4a3a30' });
box(0.9, 0.2, 0.5, '#ffffff', 0, 0.82, 0, grandma.hips);
