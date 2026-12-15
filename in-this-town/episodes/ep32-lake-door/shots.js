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
// ---------- per-frame reset, post and poses ----------
let MOON = null, UNDER = false;
const _wp = new THREE.Vector3(), _hp = new THREE.Vector3();
function hideSigns() { for (const m of SIGNS) if (m.parent && m.parent.parent && m.parent.parent.position.x === OB) m.visible = false; }
function frameReset(t) { for (const m of SIGNS) m.visible = true; ROLL = 0; FLASH = 0; GLOW = 0; DOORA = 0; DOORBUMP = 0; MOON = null; UNDER = false; scene.fog.near = 80; scene.fog.far = 420; warmLight.intensity = 0; reflLight.intensity = 0; silverMat.emissive.set(0x6a7380); for (const d of drips) d.visible = false; puddle.visible = false; }
function afterShot(t) {
  camera.updateMatrixWorld(); moon.visible = !!MOON; sunDisk.visible = false;
  if (MOON) { const d = V(MOON).normalize(); moon.position.copy(camera.position).add(d.multiplyScalar(1100)); moon.scale.setScalar(1.5); }
  if (UNDER) { scene.fog.color.set(0x14667a); scene.fog.near = 2; scene.fog.far = 32; BLOOM = 0; glowDisc.visible = false; }
  hinge.rotation.x = -DOORA * 1.75 - DOORBUMP; holeLight.visible = DOORA > 0.02;
  const gl = GLOW; glowCol.visible = gl > 0; glowDisc.visible = gl > 0; glowCol.material.opacity = 0.12 * gl; glowDisc.material.opacity = 0.42 * gl; glowLight.intensity = (UNDER ? 25 : 70) * gl; glowCol.material.opacity *= UNDER ? 0.4 : 1;
  if (ROLL) camera.rotateZ(ROLL);
  camera.updateMatrixWorld();
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.2) c.g.visible = false; }
}
/* drips of water off the twin */
const drips = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, roughness: 0.1, emissive: 0x6aa8c8, emissiveIntensity: 0.4 })); m.visible = false; scene.add(m); drips.push(m); specials.push(m); }
const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), new THREE.MeshStandardMaterial({ color: 0x8a7a50, roughness: 0.2, transparent: true, opacity: 0.7 })); puddle.rotation.x = -Math.PI / 2; scene.add(puddle); puddle.visible = false; specials.push(puddle);
function dripOn(c, t, y0 = 0.02) {
  c.g.updateMatrixWorld(true); const s = c.sc || 1; const src = [[-0.54, 1.55, 0.0], [0.54, 1.55, 0.0], [-0.45, 0.95, 0.1], [0.45, 0.95, 0.1], [0, 2.1, -0.4], [0.2, 1.1, 0.25], [-0.2, 1.1, 0.25], [0, 1.9, -0.35], [0.3, 0.6, 0.2], [-0.3, 0.6, 0.2]];
  drips.forEach((m, i) => { const ph = ((t * 1.1 + i * 0.37) % 1 + 1) % 1; const [x, y, z] = src[i]; _hp.set(x * s, y * s, z * s).applyAxisAngle(V([0, 1, 0]), c.g.rotation.y).add(c.g.position); const fall = Math.min(1.7, 3.2 * ph * ph); m.position.set(_hp.x, Math.max(y0 + 0.02, _hp.y - fall * 0.9), _hp.z); m.scale.set(1, 1.6, 1); m.visible = ph < 0.9; });
  puddle.position.set(c.g.position.x, y0 + 0.012, c.g.position.z); puddle.visible = true;
}
function tread(c, t, ph = 0, k = 1) { const a = Math.sin(t * 5 + ph); c.armL.rotation.set(-1.0 + 0.5 * a * k, 0, -0.9); c.armR.rotation.set(-1.0 - 0.5 * a * k, 0, 0.9); c.hips.position.y += 0.035 * Math.sin(t * 3 + ph); c.headG.rotation.z += 0.05 * Math.sin(t * 2.2 + ph); }
function ripples(x, z, t0, t1, size = 0.8) { for (let q = t0; q < t1; q += 0.5) fx.rings(q, Wv(x, WL + 0.03, z), { flat: true, size: size * 0.55, color: '#cfeffa', n: 1 }); }
/* move a character so one of its hands lands exactly on a world point (pure function of the pose) */
function grip(c, side, target) { c.g.updateMatrixWorld(true); const h = side === 'R' ? c.handR : c.handL; h.getWorldPosition(_hp); c.g.position.add(target.clone().sub(_hp)); }
function handlePos(out) { hinge.updateMatrixWorld(true); doorG.updateMatrixWorld(true); const b = doorG.userData.bar; return b.getWorldPosition(out); }
function setDoor(a, bump = 0) { DOORA = a; DOORBUMP = bump; hinge.rotation.x = -a * 1.75 - bump; doorG.updateMatrixWorld(true); }
function wave(c, t, t0, side = 'R', k = 1) { const u = ease(LT(t, t0, t0 + 0.3)); const sgn = side === 'R' ? 1 : -1; const arm = side === 'R' ? c.armR : c.armL; arm.rotation.z = sgn * (0.25 + (2.4 + 0.3 * Math.sin((t - t0) * 12)) * u) * k; arm.rotation.x = 0; c.headG.rotation.z += 0.08 * u * sgn; }
function night() { inA(); setTOD('night', Wv(0, 0, 0)); }
function dayA() { inA(); setTOD('day', Wv(0, 0, 5)); }
function dayB() { inB(); setTOD('morning', Wv(0, 0, 15)); skyMat.uniforms.top.value.set(0x55a8ff); skyMat.uniforms.bot.value.set(0xffe6c8); }
function boost(k) { camKey.intensity = Math.max(camKey.intensity, k); }

// ---------- hook (also the loop tail): the lake from above, the door far below, Elsie at the red rope ----------
function hookScene(h) {
  dayA(); P(elsie, 1.7, -1.15, 4.3, 0, -1.5); tread(elsie, h, 0, 0.6); elsie.headG.rotation.x = 0.55; elsie.setExpr('smile');
}
function hookCam(h) {
  const u = ease(clamp(h / 3.3)); let p = LERP3([0.8, 11, 8], [0.4, 9.6, 7], u); if (h < 0) { const k = -h / 0.4; p = [p[0] + 3 * k, p[1] + 7 * k, p[2] + 4 * k]; }
  CM(p, p, [0, -3.3, -1.2], [0, -3.3, -1.2], 0, 42);
}

// ---------- reusable shop-sign shot ----------
function signShot(idx, u, hi = 2.6, dz = 15.5) { const s = shopDefs[idx]; const x = s[4]; CM([x, hi, dz], [x, hi + 0.05, dz + 0.9], [x, 3.4, SHOPZ], [x, 3.4, SHOPZ], u, 38); }
// ===================== the shots (part 1: the lake, the rule, the signs) =====================
const PUNCH = [];
const glowAt = t => ease(LT(t, 22.3, 24.0)) * (0.93 + 0.07 * Math.sin(t * 3));
function elsieStand(t, x = 0, z = 13.4, y = 0.2) { P(elsie, x, y, z, x, 0); }
const SHOTS = [
  /* 1. hook: In this town there's a door at the bottom of the lake 0-3.32 */
  { s: 0, e: 3.32, f(lt, u, t) { hookScene(t); hookCam(t); } },
  /* 2. Nobody knows who built it 3.32-5.4 */
  { s: 3.32, e: 5.4, f(lt, u, t) { dayA(); CM([4, 9, 8], [2.4, 7.6, 5.8], [0, -5.3, -1.5], [0, -5.3, -1.5], u, 40); } },
  /* 3. And nobody has ever opened it 5.4-7.56 */
  { s: 5.4, e: 7.56, f(lt, u, t) { dayA(); CM([-6, 3.4, 3.8], [-3.6, 2.4, 2.6], [0, -5.0, -1.2], [0, -5.0, -1.2], u, 36); fx.sparkles(6.9, Wv(0, -4.85, -1.5), { size: 1.3 }); } },
  /* 4. There's only one rule 7.56-9.9 */
  { s: 7.56, e: 9.9, f(lt, u, t) { dayA(); elsieStand(t); crossArms(elsie); elsie.headG.rotation.y = 0.3 * Math.sin(t * 0.9); CM([1.3, 2.0, 19.6], [0.6, 1.8, 18.2], [0, 0.2, 5], [0, 0.2, 5], u, 44); } },
  /* 5. Never swim past the red rope 9.9-11.37 */
  { s: 9.9, e: 11.37, f(lt, u, t) { dayA(); CM([-9, 1.7, 5], [-7.4, 1.5, 4.5], [7, 0.2, 3], [7, 0.2, 3], u, 40); } },
  /* 6. I'm Elsie, best swimmer in town 11.37-14.41 */
  { s: 11.37, e: 14.41, f(lt, u, t) { dayA(); elsieStand(t); elsie.setExpr('happy'); const k = ease(LT(t, 12.9, 13.3)); elsie.armR.rotation.z = 0.2 + 2.2 * k * (t > 14.0 ? 0 : 1); elsie.armR.rotation.x = -0.2 * k; elsie.headG.rotation.x = -0.12 * k; idle(elsie, t, 1); dripOn(elsie, t, 0.2); CM([0.6, 1.75, 9.3], [0.3, 1.8, 10.0], [0, 1.45, 13.4], [0, 1.45, 13.4], u, 36); } },
  /* 7. Every summer I swim out to the rope 14.41-16.6 */
  { s: 14.41, e: 16.6, f(lt, u, t) { dayA(); const z = lerp(10.5, 4.9, ease(u)); P(elsie, 0, -1.15, z, 0, 0); tread(elsie, t, 0, 1.3); elsie.headG.rotation.y = -0.5; ripples(0, z, 14.2, 16.6, 1.0); CM([-7.5, 1.5, 10.5], [-6.5, 1.4, 7.0], [0, 0.4, 10.2], [0, 0.4, 5.6], u, 42); } },
  /* 8. ... and look down 16.6-17.94 */
  { s: 16.6, e: 17.94, f(lt, u, t) { dayA(); P(elsie, 0.2, -1.15, 4.3, 0.2, -3); tread(elsie, t, 0, 0.5); elsie.headG.rotation.x = 0.75 * ease(LT(t, 16.7, 17.3)); CM([-0.6, 2.4, 8.4], [-0.2, 2.8, 7.2], [0, -3.4, -0.6], [0, -3.4, -0.9], u, 40); } },
  /* 9. Old stone, and a silver handle 17.94-20.3 */
  { s: 17.94, e: 20.3, f(lt, u, t) { dayA(); CM([3, 3.2, 3.4], [1.4, 2.8, 1.4], [0, -5.1, -1.5], [0, -5.1, -1.5], u, 30); fx.sparkles(19.5, Wv(0, -4.85, -1.5), { size: 1.5 }); silverMat.emissive.set(0xaab4c4); } },
  /* 10. every night at exactly midnight 20.3-22.7 */
  { s: 20.3, e: 22.7, f(lt, u, t) { night(); MOON = [-0.3, 0.2, -1]; GLOW = glowAt(t); CM([0, 1.8, 17], [0, 2.3, 15], [0, -1.2, -2], [0, -1.2, -1], u, 48); } },
  /* 11. the water above it glows 22.7-25 */
  { s: 22.7, e: 25.0, f(lt, u, t) { night(); GLOW = glowAt(t); CM([0, 13, 5], [0, 10.5, 2.5], [0, -3, -1.5], [0, -3, -1.5], u, 44); } },
  /* 12. But some things about our town are strange 25-27.36 */
  { s: 25.0, e: 27.36, f(lt, u, t) { dayA(); P(elsie, 0.3, 0.12, 24.6, 0.3, 10); elsie.setExpr('nervous'); elsie.headG.rotation.z = 0.15 * ease(LT(t, 25.8, 26.4)); elsie.headG.rotation.y = 0.25 * Math.sin(t * 1.3); idle(elsie, t, 1); dripOn(elsie, t, 0.12); CM([-0.6, 1.8, 19.2], [-0.1, 1.8, 20.2], [0.3, 1.6, 24.6], [0.3, 1.6, 24.6], u, 34); } },
  /* 13a. every sign in every shop window: BAKERY 27.36-28.8 */
  { s: 27.36, e: 28.8, f(lt, u, t) { dayA(); signShot(0, u); } },
  /* 13b. BOOKS 28.8-30.2 */
  { s: 28.8, e: 30.2, f(lt, u, t) { dayA(); signShot(1, u); } },
  /* 13c. CAFE 30.2-31.67 */
  { s: 30.2, e: 31.67, f(lt, u, t) { dayA(); signShot(2, u); } },
  /* 14. Grandma reads them perfectly 31.67-33.8 */
  { s: 31.67, e: 33.8, f(lt, u, t) { dayA(); P(grandma, -12, 0.12, 26.6, -12, 10, 0.95); grandma.setExpr('happy'); grandma.armR.rotation.z = 2.55 + 0.12 * Math.sin(t * 3); grandma.headG.rotation.x = -0.3; grandma.headG.rotation.y = 0.15 * Math.sin(t * 1.5); idle(grandma, t, 0.6); CM([-12, 2.0, 15.0], [-12, 2.0, 15.9], [-12, 1.7, 28], [-12, 1.7, 28], u, 38); } },
  /* 15. She says she grew up on the other side 33.8-35.72 */
  { s: 33.8, e: 35.72, f(lt, u, t) { dayA(); P(grandma, -12, 0.12, 26.6, -9, 10, 0.95); grandma.setExpr('smile'); grandma.headG.rotation.y = 0.25 + 0.15 * ease(LT(t, 34.4, 35.2)); idle(grandma, t, 0.7); CM([-13.6, 1.75, 21.8], [-13.0, 1.8, 22.6], [-12, 1.85, 26.6], [-12, 1.85, 26.6], u, 34); } },
  /* 16. my reflection waves a little late 35.72-40.52 */
  { s: 35.72, e: 40.52, f(lt, u, t) { dayA();
      const pose = (c, tt) => { c.setExpr(tt > 38.6 ? 'happy' : 'smile'); c.headG.rotation.x = 0.35 * (1 - ease(LT(tt, 37.6, 38.2))); wave(c, tt, 38.7, 'R'); idle(c, tt, 0.8); };
      P(elsie, 0, 0.2, 13.4, 0, 0); pose(elsie, t);
      P(refl, 0, 2 * WL - 0.2, 13.4, 0, 0); refl.g.scale.set(KID, -KID, KID); pose(refl, t - 0.5);
      reflLight.intensity = 24; CM([0, 1.4, 5.6], [0, 1.2, 6.8], [0, -0.1, 13.4], [0, -0.1, 13.4], u, 46); } },
];
// ===================== the shots (part 2: night swim, the door, the other side) =====================
function swimPair(t, z, y = -1.15, face = [0, -20]) { P(ben, -0.8, y, z, face[0] - 0.8, face[1]); P(elsie, 0.8, y, z, face[0] + 0.8, face[1]); tread(ben, t, 1.3); tread(elsie, t, 0); }
const bumpAt = t => { let b = 0; for (const k of [48.4, 48.9, 49.4]) { const a = t - k; if (a > 0 && a < 0.35) b += 0.05 * Math.sin(a / 0.35 * Math.PI); } return b; };
/* Elsie diving head-first to the handle, hand on the bar; Ben floats above */
function diveElsie(t, side = 'R') {
  elsie.g.visible = true; elsie.g.position.set(OA, -3.5, -0.6); elsie.g.rotation.set(Math.PI * 0.82, Math.PI, 0); elsie.g.scale.setScalar(KID); elsie.sc = KID;
  (side === 'R' ? elsie.armR : elsie.armL).rotation.z = (side === 'R' ? 1 : -1) * 2.7; elsie.armL.rotation.z = side === 'R' ? -0.5 : elsie.armL.rotation.z; elsie.legL.rotation.x = 0.3; elsie.legR.rotation.x = -0.3;
  const hp = handlePos(new THREE.Vector3()); grip(elsie, side, hp);
}
const SHOTS2 = [
  /* 17. Last night, my friend Ben and I swam out past the rope 40.52-43.98 */
  { s: 40.52, e: 43.98, f(lt, u, t) { night(); MOON = [0.4, 0.28, -1]; const z = lerp(8.0, 0.2, ease(u)); swimPair(t, z); ben.setExpr('happy'); ripples(-0.8, z, 40.3, 44, 0.9); ripples(0.8, z, 40.55, 44, 0.9); ben.headG.rotation.y = -0.4; elsie.headG.rotation.y = -0.4; CM([-8.5, 1.9, 10.5], [-6.8, 1.7, 7.0], [0, 0.2, 5.0], [0, 0.2, 2.2], u, 44); } },
  /* 18. The water glowed 43.98-45.7 */
  { s: 43.98, e: 45.7, f(lt, u, t) { night(); GLOW = 1; swimPair(t, -0.9, -1.15, [0, 20]); ben.setExpr('shock'); elsie.setExpr('shock'); ben.headG.rotation.x = 0.5; elsie.headG.rotation.x = 0.5; ripples(-0.8, -0.9, 43.8, 45.7, 0.8); ripples(0.8, -0.9, 44.0, 45.7, 0.8); CM([0, 7.5, 5.0], [0, 6.6, 3.2], [0, -1.0, -1.0], [0, -1.0, -1.2], u, 44); } },
  /* 19. The door was warm 45.7-47.21 */
  { s: 45.7, e: 47.21, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0); warmLight.intensity = 14 * ease(LT(t, 46.1, 46.6)); silverMat.emissive.set(0xff8a2a);
      diveElsie(t); elsie.setExpr('happy'); P(ben, -0.9, -2.8, 0.2, 0, -1.5); floaty(ben, t, 0.3); ben.setExpr('nervous');
      CM([4.2, -3.3, 2.6], [3.4, -3.8, 1.8], [0, -4.7, -1.2], [0, -4.8, -1.4], u, 44); } },
  /* 20a. And then, someone knocked 47.21-49.1 */
  { s: 47.21, e: 49.1, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, bumpAt(t));
      const back = ease(LT(t, 48.4, 49.0)); P(elsie, 0.3 - 0.6 * back, -3.6 + 0.4 * back, 1.6 + 1.2 * back, 0, -1.5); floaty(elsie, t, 0.4); elsie.setExpr('shock'); P(ben, 1.0 - 0.3 * back, -3.5 + 0.4 * back, 1.2 + 1.6 * back, 0, -1.5); floaty(ben, t, 0.4); ben.setExpr('shock');
      for (const k of [48.4, 48.9]) fx.pop(k, 'KNOCK!', Wv(0, -4.2, -1.5), { size: 0.7 }); fx.shake(48.4, 0.05, 0.2); fx.shake(48.9, 0.05, 0.2);
      CM([7.2, -3.0, 8.2], [6.6, -3.1, 7.6], [0, -3.9, 0.6], [0, -3.9, 0.6], u, 44); } },
  /* 20b. From the other side 49.1-50.6 */
  { s: 49.1, e: 50.6, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, bumpAt(t));
      P(elsie, -0.3, -3.3, 2.8, -1.0, 8); floaty(elsie, t, 0.3); elsie.setExpr('shock'); P(ben, 0.9, -3.3, 2.9, 0, 8); floaty(ben, t, 0.3); ben.setExpr('nervous'); fx.shake(49.4, 0.05, 0.2);
      CM([-1.4, -1.8, 7.0], [-0.8, -1.8, 6.4], [-0.3, -1.95, 2.8], [-0.3, -1.95, 2.8], u, 36); } },
  /* 21. Ben grabbed my hand 50.6-52.2 */
  { s: 50.6, e: 52.2, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, 0);
      P(elsie, -0.5, -3.3, 2.0, 0, 8); floaty(elsie, t, 0.2); elsie.armR.rotation.set(-0.3, 0, 0.45); elsie.setExpr('nervous'); P(ben, 0.6, -3.3, 2.0, 0, 8); floaty(ben, t, 0.2); const g = ease(LT(t, 51.0, 51.5)); ben.armL.rotation.set(-0.2, 0, -0.5 - 0.0 * g); ben.setExpr('nervous');
      grip(ben, 'L', elsie.handR.getWorldPosition(new THREE.Vector3()));
      CM([0, -2.3, 9.0], [0, -2.4, 8.2], [0, -2.5, 2.0], [0, -2.5, 2.0], u, 38); } },
  /* 22. I grabbed the handle 52.2-53.74 */
  { s: 52.2, e: 53.74, f(lt, u, t) { night(); UNDER = true; GLOW = 1; setDoor(0, 0); silverMat.emissive.set(0xff8a2a); warmLight.intensity = 6; diveElsie(t); elsie.setExpr('strain');
      P(ben, -1.4, -2.2, 1.6, 0, -1.5); ben.setExpr('nervous'); floaty(ben, t, 0.3); ben.g.position.x -= 0.0;
      CM([3.6, -3.3, 2.8], [3.0, -3.5, 2.4], [0, -4.5, -1.4], [0, -4.5, -1.4], u, 34); } },
  /* 23. The door opened up, not down 53.74-55.55 */
  { s: 53.74, e: 55.55, f(lt, u, t) { night(); UNDER = true; GLOW = 1; const a = ease(LT(t, 54.0, 55.3)); setDoor(a); silverMat.emissive.set(0xff8a2a); diveElsie(t); elsie.setExpr('shock');
      P(ben, -0.1, -2.2, 1.6, 0, -1.5); floaty(ben, t, 0.5); ben.setExpr('shock'); grip(ben, 'L', elsie.handL.getWorldPosition(new THREE.Vector3()));
      if (t > 55.2) FLASH = ease(LT(t, 55.2, 55.5)); fx.shake(54.05, 0.06, 0.5);
      CM([4.6, -3.4, 3.8], [5.6, -2.5, 4.2], [0, -4.6, -1.5], [0, -3.2, -3.8], u, 46); } },
  /* 24. we fell into the sky 55.55-58.14 (camera upside down) */
  { s: 55.55, e: 58.14, f(lt, u, t) { dayB(); ROLL = Math.PI * (1 - ease(LT(t, 57.3, 58.1))); FLASH = 1 - ease(LT(t, 55.55, 55.9)); fallScene(t); } },
];
/* falling through the sky above town B: chars fall at 25 m/s toward the lake, the camera falls with them */
const fallY = t => 70 - 25 * (t - 55.55);
function fallScene(t) {
  const y = fallY(t); P(elsie, 0.7, y, 10, 0.7, 0); P(ben, -0.7, y + 0.4, 10, -0.7, 0); floaty(elsie, t, 1.3); floaty(ben, t + 1, 1.3); elsie.setExpr(t < 56.8 ? 'yell' : 'shock'); ben.setExpr(t < 56.8 ? 'yell' : 'shock');
  elsie.hips.rotation.z = 0.2 * Math.sin(t * 3); ben.hips.rotation.z = -0.2 * Math.sin(t * 3.3);
  const lo = lerp(1.0, 2.2, ROLL / Math.PI); CM([0.2, y + 1.6, 3.2], [0.2, y + 1.6, 3.2], [0, y + lo, 10], [0, y + lo, 10], 0, 46);
}
const SHOTS3 = [
  /* 25. We landed in a lake 58.14-60.1 */
  { s: 58.14, e: 60.1, f(lt, u, t) { dayB(); const a = t - 58.14; const y0 = fallY(58.14); const yy = Math.max(-1.15 - 1.0 * Math.sin(clamp((t - 58.4) / 0.5) * Math.PI) * 0 , y0 - 25 * a);
      const sink = t < 58.4 ? 0 : (1 - ease(LT(t, 58.45, 59.1))) * 1.2 * Math.sin(clamp((t - 58.4) / 0.35) * Math.PI / 2); const Y = t < 58.4 ? y0 - 25 * a : -1.15 - sink;
      P(elsie, 0.9, Y, 10, 0.9, 0); P(ben, -0.9, Y + (t < 58.4 ? 0.3 : 0), 10, -0.9, 0); if (t < 58.4) { floaty(elsie, t, 1.1); floaty(ben, t, 1.1); } else { tread(elsie, t, 0); tread(ben, t, 1.3); }
      elsie.setExpr(t < 58.9 ? 'shock' : 'happy'); ben.setExpr(t < 58.9 ? 'shock' : 'happy'); elsie.headG.rotation.z = 0.1 * Math.sin(t * 2); ben.headG.rotation.z = -0.1 * Math.sin(t * 2.4);
      fx.rings(58.38, Wv(0.9, WL + 0.03, 10), { flat: true, size: 1.6, color: '#ffffff', n: 3 }); fx.rings(58.4, Wv(-0.9, WL + 0.03, 10), { flat: true, size: 1.6, color: '#ffffff', n: 3 });
      fx.impact(58.38, Wv(0.9, WL, 10), { kind: 'splat', color: '#cfeeff', size: 1.1 }); fx.impact(58.4, Wv(-0.9, WL, 10), { kind: 'splat', color: '#cfeeff', size: 1.1 }); fx.shake(58.4, 0.12, 0.4);
      ripples(0.9, 10, 58.9, 60.1, 0.9); ripples(-0.9, 10, 59.0, 60.1, 0.9);
      CM([0, 0.9, 3.0], [0, 1.0, 3.7], [0, -0.1, 10], [0, 0.1, 10], u, 42); } },
  /* 26. a town just like ours 60.1-61.51 */
  { s: 60.1, e: 61.51, f(lt, u, t) { dayB(); const k = ease(LT(t, 60.1, 60.7)); P(elsie, 0.9, -1.15, 6.5, 0.9, lerp(0, 30, k)); P(ben, -0.9, -1.15, 6.5, -0.9, lerp(0, 30, k)); tread(elsie, t, 0); tread(ben, t, 1.3); elsie.setExpr('smile'); ben.setExpr('smile');
      ripples(0.9, 6.5, 60.1, 61.5, 0.9); ripples(-0.9, 6.5, 60.2, 61.5, 0.9);
      CM([0, 0.6, -1.0], [0, 0.8, -3.0], [0, 0.1, 30], [0, 0.1, 30], u, 54); } },
  /* 27. Same houses, same bakery 61.51-63.5 */
  { s: 61.51, e: 63.5, f(lt, u, t) { dayB(); signShot(0, u); } },
  /* 28. But every sign was the right way round: CAFE 63.5-64.9 */
  { s: 63.5, e: 64.9, f(lt, u, t) { dayB(); signShot(2, u); } },
  /* 29. TOYS 64.9-66.22 */
  { s: 64.9, e: 66.22, f(lt, u, t) { dayB(); signShot(3, u); } },
  /* 30. And on the shore stood a girl, dripping wet 66.22-68.7 */
  { s: 66.22, e: 68.7, f(lt, u, t) { dayB(); hideSigns(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); dripOn(twin, t); CM([0.3, 1.3, 15.2], [0.2, 1.4, 16.6], [0, 1.4, 23.1], [0, 1.4, 23.1], u, 38); } },
  /* 31. with my face, my hair 68.7-70.6 */
  { s: 68.7, e: 70.6, f(lt, u, t) { dayB(); hideSigns(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); dripOn(twin, t); CM([0.5, 1.7, 19.0], [0.3, 1.65, 19.8], [0, 1.5, 23.1], [0, 1.5, 23.1], u, 28); } },
  /* 32. my swimsuit 70.6-72.5 */
  { s: 70.6, e: 72.5, f(lt, u, t) { dayB(); hideSigns(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); dripOn(twin, t); CM([-1.4, 0.9, 18.6], [-0.8, 1.0, 19.6], [0, 0.95, 23.1], [0, 0.95, 23.1], u, 36); } },
  /* 33. She waved 72.5-74.1 */
  { s: 72.5, e: 74.1, f(lt, u, t) { dayB(); hideSigns(); P(twin, 0, 0.02, 23.1, 0, 10); twinPose(t); wave(twin, t, 72.7, 'L'); dripOn(twin, t); CM([0.3, 1.2, 16.2], [0.3, 1.3, 17.4], [0, 1.4, 23.1], [0, 1.4, 23.1], u, 34); } },
  /* 34. And I waved back, a little late 74.1-75.83 */
  { s: 74.1, e: 75.83, f(lt, u, t) { dayB(); meetScene(t); elsie.setExpr('smile'); wave(twin, t, 72.7, 'L'); wave(elsie, t, 74.25, 'R'); CM([-7.4, 1.4, 22.0], [-6.6, 1.4, 22.0], [0, 1.2, 22.0], [0, 1.2, 22.0], u, 36); } },
  /* 35. That's when I understood 75.83-77.9 */
  { s: 75.83, e: 77.9, f(lt, u, t) { dayB(); meetScene(t); P(elsie, 0, -0.14, 21.25, -2.2, 19.2); elsie.setExpr('shock'); elsie.headG.rotation.x = -0.05; wave(twin, t, 72.7, 'L'); CM([-2.9, 1.5, 18.4], [-2.5, 1.5, 19.0], [0, 1.3, 21.25], [0, 1.3, 21.25], u, 34); } },
  /* 36. REVEAL: She isn't my reflection. I'm hers. 77.9-80.3 */
  { s: 77.9, e: 80.3, f(lt, u, t) { dayB(); revealScene(t); CM([-7.0, 1.3, 22], [-6.2, 1.28, 22], [0, 1.3, 22], [0, 1.3, 22], u, 36); } },
  /* 37. loop tail: rise, white-out, land on the hook 80.3-END */
  { s: 80.3, e: END, f(lt, u, t) { const T0 = END - 1 / 24;
      if (t < 80.75) { dayB(); revealScene(t); const k = ease(LT(t, 80.3, 80.75)); CM([-6.2, 1.28, 22], [-6.5, 6.5, 22], [0, 1.3, 22], [0, 2.5, 22], k, 36); FLASH = ease(LT(t, 80.5, 80.75)); }
      else { hookScene(t - T0); hookCam(t - T0); FLASH = 1 - ease(LT(t, 80.75, 81.0)); } } },
];
function twinPose(t) { twin.setExpr('smile'); twin.headG.rotation.z = 0.05 * Math.sin(t * 1.4); twin.hips.position.y += 0.01 * Math.sin(t * 2); }
function meetScene(t) { P(elsie, 0, -0.14, 21.25, -1.5, 22.75); P(twin, 0, 0.02, 22.75, -1.5, 21.25); twinPose(t); dripOn(twin, t); elsie.hips.position.y += 0.01 * Math.sin(t * 2.2); }
function revealScene(t) {
  P(elsie, 0, -0.14, 21.5, 0, 22.5); P(twin, 0, 0.02, 22.5, 0, 21.5); elsie.setExpr('shock'); twin.setExpr('shock'); elsie.headG.rotation.y = -0.6; twin.headG.rotation.y = 0.6;
  wave(elsie, t, 77.6, 'R'); wave(twin, t - 0.3, 77.6, 'L'); dripOn(twin, t);
  fx.sparkles(79.4, Wv(0, 1.2, 22), { size: 1.6 });
  fx.shake(79.4, 0.06, 0.4);
}
SHOTS.push(...SHOTS2, ...SHOTS3);
