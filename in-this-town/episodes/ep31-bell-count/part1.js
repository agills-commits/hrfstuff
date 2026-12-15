// ---------- Ep 31: The Bell Count (mystery; every shot is a pure function of t) ----------
KEY = new Set(['BELL', 'EIGHT', 'HOME', 'TWELVE', 'RINGS', 'NIGHT', 'COUNTS', 'OWEN', 'BOOK', 'COUNTER', 'EXTRA', 'THIRTEEN', 'FIFTEEN', 'TWENTY', 'BABY', 'CARROTS', 'SCARVES', 'FOOTPRINTS', 'JUNE', 'SQUARE', 'SNOWMAN', 'FORTY', 'TOWER', 'BAKERY', 'WAITED', 'MOVED', 'ONE', 'ONCE', 'BROKEN', 'TOO', 'NEW', 'NUMBER', 'FIFTY-TWO', 'FRIDGES', 'CLOTHESLINES', 'EVERYONE\'S']);
const END = 82.0;
const KID = 0.8;
const OX = 900, RX = 1000, KX = 1100; /* town (outdoors), Owen's tower room, a kitchen */
HANDHELD = 1;
const specials = [];
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (t, a, b) => clamp((t - a) / (b - a));
const ZX = { S: OX, R: RX, K: KX };
const Wz = (z, x, y, zz) => new THREE.Vector3(x + ZX[z], y, zz);
const Wv = (x, y, z) => Wz('S', x, y, z);
const WAz = (zn, p) => [p[0] + ZX[zn], p[1], p[2]];
function place(c, zn, x, y, z, ry, s = 1) { c.at(x + ZX[zn], y, z, ry); c.g.scale.setScalar(s); c.sc = s; return c; }
function CM(zn, p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { cam(WAz(zn, p0), WAz(zn, p1), WAz(zn, l0), WAz(zn, l1), u, fov, shake, t); }
const LERP3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function idle(c, t, a = 1, ph = 0) { c.headG.rotation.z += Math.sin(t * 1.7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 1.1 + ph) * 0.06 * a; c.armL.rotation.z += Math.sin(t * 1.3 + ph) * 0.03 * a; c.hips.position.y += Math.sin(t * 2.1 + ph) * 0.006; }
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

// ---------- light and sky per time of day ----------
const groundM0 = new THREE.MeshStandardMaterial({ map: noiseTex('#f6f9ff', ['#e6eef9', '#ffffff', '#dce7f6'], 256, 70, 8), roughness: 0.95, emissive: 0x4a5a90, emissiveIntensity: 0.3 });
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), groundM0); g.rotation.x = -Math.PI / 2; g.position.set(OX, 0, 20); g.receiveShadow = true; scene.add(g); }
const lampA = new THREE.PointLight(0xffc27a, 0, 16, 2); scene.add(lampA);
const lampB = new THREE.PointLight(0xffd9a0, 0, 12, 2); scene.add(lampB);
const towerLamp = new THREE.PointLight(0xffd890, 0, 60, 1.6); scene.add(towerLamp);
function lamp(L, zn, x, y, z, i = 30, col = 0xffc27a, dist = 16) { L.position.set(x + ZX[zn], y, z); L.intensity = i; L.color.set(col); L.distance = dist; }
function tLamp(i, y = 14.5, z = 1.5) { towerLamp.position.set(OX, y, z); towerLamp.intensity = i * 0.09; }
function nightTown(fx_ = [0, 0, 20], gE = 0.34) { setTOD('night', Wv(...fx_)); skyMat.uniforms.top.value.set(0x0a1236); skyMat.uniforms.bot.value.set(0x34488f); scene.fog.color.set(0x1d2756); scene.fog.near = 50; scene.fog.far = 330; hemi.color.set(0x9db0f0); hemi.groundColor.set(0x3a4670); hemi.intensity = 1.35; sun.intensity = 1.5; groundM0.emissive.set(0x4a5a90); groundM0.emissiveIntensity = gE; tLamp(0); }
function duskTown(fx_ = [0, 0, 20]) { setTOD('sunset', Wv(...fx_)); skyMat.uniforms.top.value.set(0x35307a); skyMat.uniforms.bot.value.set(0xf09a78); scene.fog.color.set(0xd79a92); scene.fog.near = 60; scene.fog.far = 360; hemi.color.set(0xffd2c0); hemi.groundColor.set(0x8a7a96); hemi.intensity = 1.5; sun.intensity = 1.6; groundM0.emissive.set(0x7a6a90); groundM0.emissiveIntensity = 0.25; tLamp(0); }
function dayTown(fx_ = [0, 0, 20], dawn = false) { setTOD('day', Wv(...fx_)); skyMat.uniforms.top.value.set(dawn ? 0x8fa4d0 : 0x9fb6d2); skyMat.uniforms.bot.value.set(dawn ? 0xf2dccf : 0xe6eef7); scene.fog.color.set(dawn ? 0xeedcd6 : 0xe3ecf6); scene.fog.near = 80; scene.fog.far = 420; hemi.color.set(0xffffff); hemi.groundColor.set(0xdbe6f4); hemi.intensity = 1.75; sun.intensity = 2.0; sun.color.set(dawn ? 0xffe2c8 : 0xfff6e8); groundM0.emissiveIntensity = 0.0; tLamp(0); }
function roomLight(zn, fx_) { setTOD('interior', Wz(zn, ...fx_)); skyMat.uniforms.top.value.set(0x14182c); skyMat.uniforms.bot.value.set(0x252c4c); scene.fog.color.set(0x2a2018); scene.fog.near = 40; scene.fog.far = 200; hemi.color.set(0xffe9c8); hemi.groundColor.set(0x8a6a48); hemi.intensity = 1.1; sun.intensity = 0.7; BLOOM = 1; tLamp(0); }

// ---------- the town set (all coordinates local; +OX) ----------
const snowCol = '#f2f6ff';
const roofSnowM = new THREE.MeshStandardMaterial({ color: 0xf2f6ff, roughness: 1, emissive: 0x8899bb, emissiveIntensity: 0.25 });
const towerFront = []; /* nothing */
function S(x, y, z) { return [x + OX, y, z]; }
function sbox(w, h, d, col, x, y, z, par, o) { return box(w, h, d, col, x, y, z, par, o); }
/* a blocky house: body, pyramid roof with snow, lit windows, door, chimney. front faces local +z */
function mkHouse(x, z, ry, o = {}) {
  const w = o.w || 5.2, d = o.d || 5.2, h = o.h || 3.4; const g = new THREE.Group(); g.position.set(x + OX, 0, z); g.rotation.y = ry;
  sbox(w, h, d, o.col || '#c9855f', 0, h / 2, 0, g);
  const r = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), mat(o.roof || '#7a3d2d')); r.rotation.y = Math.PI / 4; r.scale.set((w / 2 + 0.45) / 0.707, h * 0.5, (d / 2 + 0.45) / 0.707); r.position.y = h + h * 0.25; r.castShadow = true; g.add(r);
  const sn = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), roofSnowM); sn.rotation.y = Math.PI / 4; sn.scale.set((w / 2 + 0.5) / 0.707, h * 0.5 * 0.5, (d / 2 + 0.5) / 0.707); sn.position.y = h + h * 0.25 + h * 0.06; g.add(sn);
  sbox(0.9, 1.3, 0.9, '#8a5a44', w * 0.25, h + 0.9, -d * 0.1, g); sbox(1.1, 0.22, 1.1, snowCol, w * 0.25, h + 1.6, -d * 0.1, g);
  sbox(0.95, 1.9, 0.14, o.door || '#5b3a2a', -w * 0.22, 0.95, d / 2 + 0.03, g);
  for (const wx of [w * 0.18, w * 0.34]) { sbox(0.9, 0.9, 0.12, winMat, wx, h * 0.55, d / 2 + 0.02, g, { sharp: true }); sbox(1.05, 0.1, 0.18, snowCol, wx, h * 0.55 - 0.5, d / 2 + 0.04, g); }
  for (const s of [-1, 1]) sbox(0.12, 0.9, 0.9, winMat, s * (w / 2 + 0.01), h * 0.55, 0, g, { sharp: true });
  sbox(w + 0.2, 0.2, d + 0.2, snowCol, 0, 0.1, 0, g).castShadow = false;
  scene.add(g); return g;
}
const TOWNH = [[-10, 40, Math.PI / 2], [10, 44, -Math.PI / 2], [-10, 54, Math.PI / 2], [10, 58, -Math.PI / 2], [-10, 68, Math.PI / 2], [10, 72, -Math.PI / 2], [-10, 82, Math.PI / 2], [10, 86, -Math.PI / 2], [-27, 24, Math.PI / 2], [24, 22, -Math.PI / 2], [26, 6, -Math.PI / 2], [-26, 6, Math.PI / 2]];
const hcols = ['#c9855f', '#d9b36a', '#8fb0c4', '#c46a6a', '#9bb383', '#d98f6a'];
TOWNH.forEach(([x, z, ry], i) => mkHouse(x, z, ry, { col: hcols[i % 6], roof: ['#7a3d2d', '#4c5a7a', '#6a4a3a'][i % 3], w: 5 + (i % 3) * 0.6, d: 5 + ((i + 1) % 3) * 0.5, h: 3.2 + (i % 2) * 0.4 }));
/* bakery: west side of the square, front (with the BAKERY sign) faces the square (+x) */
const bakery = new THREE.Group(); bakery.position.set(-15 + OX, 0, 18); scene.add(bakery);
{ sbox(7, 4.2, 8, '#e8cfa3', 0, 2.1, 0, bakery); const r = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), mat('#8a3f2c')); r.rotation.y = Math.PI / 4; r.scale.set(5.2, 2.1, 6.2); r.position.y = 5.2; r.castShadow = true; bakery.add(r);
  const sn = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), roofSnowM); sn.rotation.y = Math.PI / 4; sn.scale.set(5.3, 1.1, 6.3); sn.position.y = 5.35; bakery.add(sn);
  sbox(0.3, 0.2, 7.2, '#8a3f2c', 3.6, 4.0, 0, bakery);
  sbox(0.14, 2.2, 1.2, '#6a3f26', 3.54, 1.1, -1.0, bakery); sbox(0.12, 1.6, 2.6, winMat, 3.54, 1.9, 2.1, bakery, { sharp: true }); sbox(0.16, 0.14, 2.8, snowCol, 3.56, 1.05, 2.1, bakery);
  /* awning stripes */
  for (let k = 0; k < 7; k++) { const a = sbox(1.3, 0.12, 1.1, k % 2 ? '#f4f4f4' : '#d6403a', 4.2, 2.95 - 0.0, -3.6 + k * 1.2, bakery); a.rotation.z = 0.28; }
  sbox(0.14, 1.15, 3.9, '#5a3a22', 3.52, 3.58, 0.0, bakery); /* sign backing */
  const sg = sign(['BAKERY'], 3.6, 1.05, { w: 512, h: 160, bg: '#7a4a2a', fg: '#fff1c8', size: 120, border: '#d9b36a' }); sg.rotation.y = Math.PI / 2; sg.position.set(3.62, 3.58, 0); bakery.add(sg); bakery.userData.sign = sg; }
bakery.updateMatrixWorld(true);
/* bell tower, front faces +z, stands at the north end of the square */
const TW = new THREE.Group(); TW.position.set(OX, 0, 0); scene.add(TW);
const stoneTex = noiseTex('#cbbfa6', ['#b9ab90', '#d6ccb6', '#c2b498'], 256, 3, 16);
const stoneM = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9, emissive: 0x2a2418, emissiveIntensity: 0.25 });
const BELLPOS = [OX, 15.6, 0.0];
{ sbox(5.6, 0.7, 5.6, stoneM, 0, 0.35, 0, TW, { sharp: true }); sbox(5, 13.2, 5, stoneM, 0, 6.9, 0, TW, { sharp: true }); sbox(5.5, 0.5, 5.5, '#8a7b66', 0, 13.7, 0, TW, { sharp: true });
  for (const [x, z] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) sbox(0.7, 4.0, 0.7, stoneM, x, 16.0, z, TW, { sharp: true });
  sbox(5.2, 0.5, 5.2, stoneM, 0, 18.2, 0, TW, { sharp: true }); sbox(5.2, 0.5, 5.2, snowCol, 0, 18.5, 0, TW).castShadow = false;
  const r = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), mat('#8a3f2c')); r.rotation.y = Math.PI / 4; r.scale.set(4.5, 4.6, 4.5); r.position.y = 20.9; r.castShadow = true; TW.add(r);
  const sn = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), roofSnowM); sn.rotation.y = Math.PI / 4; sn.scale.set(4.6, 4.7, 4.6); sn.position.y = 21.0; TW.add(sn);
  sbox(0.12, 1.3, 0.12, '#d9b36a', 0, 23.9, 0, TW);
  for (const x of [-1.2, 1.2]) sbox(0.5, 1.9, 0.12, winMat, x, 5.2, 2.52, TW, { sharp: true });
  sbox(1.5, 2.4, 0.16, '#5b3a2a', 0, 1.2, 2.53, TW); sbox(1.9, 0.2, 0.3, snowCol, 0, 2.5, 2.55, TW);
  /* clock reading eight o'clock */
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cg = cv.getContext('2d'); cg.fillStyle = '#fffaf0'; cg.beginPath(); cg.arc(128, 128, 122, 0, 7); cg.fill(); cg.strokeStyle = '#4a3320'; cg.lineWidth = 10; cg.stroke();
  cg.fillStyle = '#33271a'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.font = '900 40px Inter'; for (const [n, a] of [['12', 0], ['3', 90], ['6', 180], ['9', 270]]) { const r2 = 88; cg.fillText(n, 128 + Math.sin(a * Math.PI / 180) * r2, 128 - Math.cos(a * Math.PI / 180) * r2); }
  cg.lineWidth = 14; cg.lineCap = 'round'; cg.beginPath(); cg.moveTo(128, 128); const ha = 240 * Math.PI / 180; cg.lineTo(128 + Math.sin(ha) * 56, 128 - Math.cos(ha) * 56); cg.stroke(); cg.lineWidth = 9; cg.beginPath(); cg.moveTo(128, 128); cg.lineTo(128, 28); cg.stroke();
  const ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; const clk = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.7, emissive: 0xffffff, emissiveMap: ct, emissiveIntensity: 0.3 })); clk.position.set(0, 10.2, 2.53); TW.add(clk);
  sbox(0.14, 0.14, 5.0, '#8a7b66', 0, 15.3, 0, TW, { sharp: true }); }
/* the bell, hanging from a beam in the belfry, swings about x */
const bellPiv = new THREE.Group(); bellPiv.position.set(OX, 17.4, 0); scene.add(bellPiv);
{ const bm = new THREE.MeshStandardMaterial({ color: 0xc9923a, metalness: 0.7, roughness: 0.35, emissive: 0x6a4410, emissiveIntensity: 0.5 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.0, 1.7, 18), bm); b.position.y = -1.7; b.castShadow = true; bellPiv.add(b);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.1, 8, 20), bm); lip.rotation.x = Math.PI / 2; lip.position.y = -2.55; bellPiv.add(lip);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8), bm); cap.position.y = -0.85; bellPiv.add(cap);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat('#3a2a1a')); cl.position.y = -2.65; bellPiv.add(cl);
  sbox(0.3, 0.3, 4.6, '#6a4a2c', 0, 0.1, 0, bellPiv); sbox(0.12, 0.8, 0.12, '#6a4a2c', 0, -0.3, 0, bellPiv); }
function bellSwing(t, times, amp = 0.5, lam = 3.0, w = 7.5) { let a = 0; for (const t0 of times) { const d = t - t0; if (d > 0 && d < 3.4) a += amp * Math.exp(-lam * d) * Math.sin(w * d); } bellPiv.rotation.x = a; return a; }
function ringFx(t0, size = 1.6, pop = false) { fx.ripples(t0, BELLPOS, { source: 'center', size, color: '#ffe9a8', n: 3, life: 0.9 }); if (pop) fx.pop(t0, 'DONG!', [OX + 1.5, 13.5, 0], { size: 1.0 }); }
/* belfry light, and a soft halo that always faces the camera */
const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,236,170,1)'); r.addColorStop(0.35, 'rgba(255,214,120,0.45)'); r.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }));
scene.add(halo); specials.push(halo);
function haloAt(x, y, z, size, op) { halo.visible = true; halo.position.set(x + OX, y, z); halo.scale.set(size, size, 1); halo.material.opacity = op; HALO_ON = true; }
let HALO_ON = false;
const baseGlow = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }));
baseGlow.rotation.x = -Math.PI / 2; scene.add(baseGlow); specials.push(baseGlow);
function glowFloor(x, z, r, op) { baseGlow.visible = true; baseGlow.position.set(x + OX, 0.06, z); baseGlow.scale.set(r, r, 1); baseGlow.material.opacity = op; }
/* lamp posts around the square, trees, drifts */
for (const [x, z] of [[-8, 12], [8, 12], [-9, 30], [9, 30], [-4.5, 44], [4.5, 62]]) { sbox(0.2, 3.6, 0.2, '#2f3238', x + OX, 1.8, z, scene); const l = sbox(0.55, 0.55, 0.55, lampMat, x + OX, 3.8, z, scene, { sharp: true }); sbox(0.8, 0.14, 0.8, snowCol, x + OX, 4.15, z, scene); }
{ const r = rng(31); for (let i = 0; i < 46; i++) { let x = (r() < 0.5 ? -1 : 1) * (30 + r() * 60), z = -30 + r() * 140; if (Math.abs(x) < 34 && z > 0) continue; const tr = inst('tree_pine', 4.2 + r() * 2.4); tr.position.set(x + OX, -0.1, z); tr.rotation.y = r() * 6; scene.add(tr); }
  for (let i = 0; i < 14; i++) { const x = (r() < 0.5 ? -1 : 1) * (14 + r() * 8), z = -8 + r() * 22; if (Math.abs(x) < 17 && z > -2) continue; const tr = inst('tree_pine', 4 + r() * 2); tr.position.set(x + OX, -0.1, z); tr.rotation.y = r() * 6; scene.add(tr); } }
const pileMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x8899bb, emissiveIntensity: 0.22 });
function pile(x, z, r, h = r * 0.6) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), pileMat); m.scale.set(r, h, r); m.position.set(x + OX, 0, z); m.castShadow = true; scene.add(m); return m; }
for (const [x, z, r] of [[-6.2, 36, 1.2], [6.5, 38, 1.4], [-6, 50, 1.0], [6.4, 52, 1.2], [-6.5, 66, 1.3], [6.2, 78, 1.0], [-11.5, 10, 1.4], [12, 14, 1.5], [-3.2, 7, 0.9], [4.2, 6.5, 1.0]]) pile(x, z, r);
/* footprints: round little prints from the houses to the square */
const PRINTS = []; { const path = [[8.0, 80], [4.2, 68], [2.5, 56], [0.8, 46], [-0.4, 38], [0.3, 30], [1.0, 22], [0.2, 14]]; let cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const total = cum[cum.length - 1];
  for (let s = 0, k = 0; s < total; s += 0.85, k++) { let i = 1; while (i < path.length - 1 && cum[i] < s) i++; const u = (s - cum[i - 1]) / (cum[i] - cum[i - 1]); const dx = path[i][0] - path[i - 1][0], dz = path[i][1] - path[i - 1][1], L = Math.hypot(dx, dz); const x = lerp(path[i - 1][0], path[i][0], u) + (-dz / L) * (k % 2 ? 0.28 : -0.28), z = lerp(path[i - 1][1], path[i][1], u) + (dx / L) * (k % 2 ? 0.28 : -0.28); PRINTS.push([x, z]); } }
const printM = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16), new THREE.MeshStandardMaterial({ color: 0x6c7ea8, roughness: 1, emissive: 0x1a2a50, emissiveIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }), PRINTS.length);
{ const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); PRINTS.forEach(([x, z], i) => { m4.compose(new THREE.Vector3(x + OX, 0.045, z), q, new THREE.Vector3(0.26, 0.3, 1)); printM.setMatrixAt(i, m4); }); printM.instanceMatrix.needsUpdate = true; }
scene.add(printM); specials.push(printM);
