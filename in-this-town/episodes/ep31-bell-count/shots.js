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
function tLamp(i, y = 15.5, z = 0.5) { towerLamp.position.set(OX, y, z); towerLamp.intensity = i * 0.2; }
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
{ const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); PRINTS.forEach(([x, z], i) => { m4.compose(new THREE.Vector3(x + OX, 0.045, z), q, new THREE.Vector3(0.15, 0.2, 1)); printM.setMatrixAt(i, m4); }); printM.instanceMatrix.needsUpdate = true; }
scene.add(printM); specials.push(printM);
// ---------- cast ----------
function scarf(c, col) { box(0.88, 0.17, 0.5, col, 0, 0.84, 0, c.hips); box(0.17, 0.5, 0.1, col, 0.22, 0.58, 0.25, c.hips); }
const owen = makeChar({ name: 'Owen', shirt: '#c8553d', sleeve: '#c8553d', pants: '#2c3e63', hair: '#6b4a2b', hairStyle: 'bald', expr: 'smile', skin: '#f1c27d', shoes: '#3b2a20' });
const june = makeChar({ name: 'June', shirt: '#7b5cd6', sleeve: '#7b5cd6', pants: '#2c3e63', hair: '#8b4a2b', hairStyle: 'short', expr: 'smile', skin: '#e0ac69', shoes: '#f4f4f4' });
scarf(owen, '#f2c14e'); scarf(june, '#ffffff');
/* Owen's beanie (rounded, clear of the face) and the pencil behind his ear */
{ const bm = mat('#2f9e7a'); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), bm); cap.scale.set(0.9, 0.78, 0.8); cap.position.set(0, 0.2, -0.02); cap.castShadow = true; owen.headG.add(cap);
  box(0.66, 0.1, 0.6, '#1f6e55', 0, 0.22, -0.01, owen.headG); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat('#f4f4f4')); pom.position.set(0, 0.5, -0.02); owen.headG.add(pom); }
const earPencil = new THREE.Group(); { box(0.045, 0.045, 0.34, '#f2c230', 0, 0, 0, earPencil); box(0.047, 0.047, 0.05, '#e88a9a', 0, 0, -0.19, earPencil); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), mat('#3a2a1a')); tip.rotation.x = Math.PI / 2; tip.position.z = 0.2; earPencil.add(tip); }
earPencil.position.set(0.335, 0.1, 0.02); owen.headG.add(earPencil);
/* June's earmuffs */
{ const mm = mat('#ff7fa8'); const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.032, 8, 24, Math.PI), mat('#444a58')); band.scale.set(0.7, 1, 1); band.position.set(0, 0.02, 0); june.headG.add(band);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 14), mm); m.rotation.z = Math.PI / 2; m.position.set(s * 0.36, 0.0, 0.0); m.castShadow = true; june.headG.add(m); } }
const heldPencil = new THREE.Group(); { box(0.045, 0.045, 0.34, '#f2c230', 0, 0, 0.0, heldPencil); box(0.047, 0.047, 0.05, '#e88a9a', 0, 0, -0.19, heldPencil); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), mat('#3a2a1a')); tip.rotation.x = Math.PI / 2; tip.position.z = 0.2; heldPencil.add(tip); }
heldPencil.userData.free = false;

// ---------- the book: a ledger whose page text is drawn, cached by (day, number, fraction written) ----------
const PGC = {};
function pageTex(day, num, frac = 1) {
  const fr = Math.round(clamp(frac) * 6) / 6, k = day + num + fr; if (PGC[k]) return PGC[k];
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#fbf3da'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#d8c9a0'; g.lineWidth = 3; for (let y = 60; y < 512; y += 44) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); }
  g.fillStyle = '#7a5a3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 56px Inter'; g.fillText(day, 256, 62);
  g.save(); g.beginPath(); g.rect(0, 0, 40 + 440 * fr, 512); g.clip(); g.fillStyle = '#16213a'; g.font = '900 250px Inter'; g.fillText(num, 256, 290); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; PGC[k] = t; return t; }
const oldPageTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#f6edd0'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#d8c9a0'; g.lineWidth = 3; g.fillStyle = '#6a5a48'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px Inter';
  ['211', '212', '212', '212', '212', '212', '211'].forEach((n, i) => { g.beginPath(); g.moveTo(30, 36 + i * 70 + 36); g.lineTo(482, 36 + i * 70 + 36); g.stroke(); g.fillText(n, 256, 38 + i * 70); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function mkBook(s = 1) { /* pages face local +z; the group is tilted by the caller */
  const g = new THREE.Group(); box(1.62 * s, 1.14 * s, 0.08 * s, '#7a2b24', 0, 0, -0.06 * s, g); box(1.5 * s, 1.04 * s, 0.05 * s, '#f1e6c4', 0, 0, -0.01 * s, g);
  const mL = new THREE.MeshStandardMaterial({ map: oldPageTex, roughness: 0.9, emissive: 0xfff0c0, emissiveMap: oldPageTex, emissiveIntensity: 0.1 });
  const L = new THREE.Mesh(new THREE.PlaneGeometry(0.74 * s, 1.0 * s), mL); L.position.set(-0.38 * s, 0, 0.02 * s); g.add(L);
  const mR = new THREE.MeshStandardMaterial({ map: pageTex('TODAY', '212'), roughness: 0.9, emissive: 0xfff0c0, emissiveMap: pageTex('TODAY', '212'), emissiveIntensity: 0.1 });
  const R = new THREE.Mesh(new THREE.PlaneGeometry(0.74 * s, 1.0 * s), mR); R.position.set(0.38 * s, 0, 0.02 * s); g.add(R);
  box(0.03 * s, 1.04 * s, 0.05 * s, '#5a1f1a', 0, 0, 0.0, g); g.userData.R = R; return g; }
function bookPage(bk, day, num, frac = 1) { const m = bk.userData.R.material; const t = pageTex(day, num, frac); m.map = t; m.emissiveMap = t; m.needsUpdate = true; }
const deskBook = mkBook(1); specials.push(deskBook); scene.add(deskBook);
const handBook = mkBook(0.9); handBook.userData.free = false;

// ---------- snowmen: repeated sphere meshes, friendly faces, carrot noses, scarves ----------
const sphG = new THREE.SphereGeometry(1, 20, 14);
const snowM = new THREE.MeshStandardMaterial({ color: 0xf7faff, roughness: 1, emissive: 0x9aaacc, emissiveIntensity: 0.28 });
const coalM = mat('#1c1c22'); const noseM = new THREE.MeshStandardMaterial({ color: 0xff8a1f, roughness: 0.6, emissive: 0x7a3000, emissiveIntensity: 0.35 }); const eyeW = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, emissive: 0xdddddd, emissiveIntensity: 0.4 });
const cheekM = new THREE.MeshStandardMaterial({ color: 0xff9aa8, roughness: 0.8, emissive: 0x803040, emissiveIntensity: 0.3 });
const noseG = new THREE.ConeGeometry(0.055, 0.36, 10); noseG.rotateX(Math.PI / 2);
function sph(mt, r, x, y, z, par, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(sphG, mt); m.scale.set(r * sx, r * sy, r * sz); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; }
const SCARFC = ['#d6403a', '#2f80ed', '#ffd23f', '#3ab36a', '#b86adf', '#ff8fab', '#ffffff', '#ff8a1f'];
const snowmen = [];
function mkSnowman(i) {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  sph(snowM, 0.55, 0, 0.5, 0, body); sph(snowM, 0.4, 0, 1.28, 0, body);
  for (let b = 0; b < 3; b++) sph(coalM, 0.05, 0, 1.08 + b * 0.18, 0.385 - b * 0.02, body);
  const head = new THREE.Group(); head.position.set(0, 1.86, 0); body.add(head); sph(snowM, 0.3, 0, 0, 0, head);
  for (const s of [-1, 1]) { sph(eyeW, 0.075, s * 0.115, 0.07, 0.25, head); sph(coalM, 0.042, s * 0.115, 0.07, 0.315, head); sph(cheekM, 0.06, s * 0.19, -0.04, 0.215, head, 1, 0.7, 0.4); }
  const nose = new THREE.Mesh(noseG, noseM); nose.position.set(0, -0.01, 0.4); nose.castShadow = true; head.add(nose);
  for (let k = 0; k < 5; k++) { const x = (k - 2) * 0.062; sph(coalM, 0.026, x, -0.115 - 0.03 * (1 - (x / 0.124) ** 2), 0.275, head); }
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.36, 1.32, 0); body.add(a); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.85, 6), mat('#5a3a22')); st.rotation.z = s * -1.2; st.position.set(s * 0.37, -0.1, 0); st.castShadow = true; a.add(st); const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.28, 5), mat('#5a3a22')); tw.rotation.z = s * -0.5; tw.position.set(s * 0.72, 0.09, 0); a.add(tw); return a; });
  const sc = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 8, 18), mat(SCARFC[i % 8])); sc.rotation.x = Math.PI / 2; sc.position.set(0, 1.62, 0.0); body.add(sc); box(0.16, 0.5, 0.1, SCARFC[i % 8], 0.18, 1.38, 0.3, body);
  const hk = i % 4; if (hk === 0) { const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 14), coalM); hc.position.y = 0.4; head.add(hc); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 16), coalM); br.position.y = 0.26; head.add(br); }
  else if (hk === 1) { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(SCARFC[(i + 3) % 8])); bn.scale.set(1.05, 0.9, 1.05); bn.position.y = 0.12; head.add(bn); sph(mat('#f4f4f4'), 0.07, 0, 0.4, 0, head); }
  else if (hk === 2) { for (const s of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.3, 5), mat('#5a3a22')); tw.position.set(s * 0.1, 0.4, 0); tw.rotation.z = s * -0.3; head.add(tw); } }
  root.userData = { head, body, arms, s: 0.95 + (i % 3) * 0.1, i }; root.visible = false; scene.add(root); specials.push(root); snowmen.push(root); return root;
}
for (let i = 0; i < 8; i++) mkSnowman(i);
/* pose a snowman: x,z world-local; ry = body yaw; walk = waddle amount 0..1; hop = extra bounce; headYaw relative to body */
function snowAt(i, x, z, ry, t, walkAmt = 0, headYaw = 0, hop = 0) {
  const r = snowmen[i], u = r.userData; r.visible = true; const ph = t * 7.5 + i * 1.3;
  r.position.set(x + OX, Math.abs(Math.sin(ph)) * 0.07 * walkAmt + hop, z); r.rotation.set(0, ry, Math.sin(ph) * 0.13 * walkAmt); r.scale.setScalar(u.s);
  u.head.rotation.set(0.04 * Math.sin(t * 2 + i), headYaw + 0.05 * Math.sin(t * 1.3 + i), Math.sin(ph + 1) * 0.06 * walkAmt);
  u.arms[0].rotation.z = 0.35 * Math.sin(ph) * walkAmt; u.arms[1].rotation.z = -0.35 * Math.sin(ph) * walkAmt; u.body.rotation.z = 0; return r; }
const QP = i => [(i % 2 ? 1.25 : -1.25) * (1 - 0.05 * i), 5.5 + 1.45 * i];
const ARR = i => 65.0 + 0.38 * i; /* arrival times at the line, one by one */
const SP = i => { const [qx, qz] = QP(i); const d = 2.3 * (ARR(i) - 62.95), lat = (i % 2 ? 1 : -1) * (3.2 + 0.3 * (i % 3)); return [qx + lat, qz + Math.sqrt(Math.max(1, d * d - lat * lat))]; };
/* pre-night snowman spots (in the square, scattered, each kid's own) and morning facing */
const SYAW = [0.4, 2.2, -1.1, 3.0, -2.4, 1.1, 4.0, -0.3];

// ---------- Owen's tower room (RX): lantern, rope, table, stool, window onto the snowy night ----------
{ const R = new THREE.Group(); R.position.set(RX, 0, 0); scene.add(R);
  const wood = noiseTex('#8a6a45', ['#7a5a38', '#9a7a52', '#6f5030'], 256, 5, 16); const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.03; floor.receiveShadow = true; R.add(floor);
  const wallM = new THREE.MeshStandardMaterial({ map: noiseTex('#7f6a54', ['#6f5a46', '#8d7860', '#76624d'], 256, 3, 16), roughness: 0.95 });
  sbox(8.2, 4.2, 0.2, wallM, 0, 2.1, -3.1, R, { sharp: true }); sbox(8.2, 4.2, 0.2, wallM, 0, 2.1, 3.1, R, { sharp: true }); sbox(0.2, 4.2, 6.2, wallM, -4.1, 2.1, 0, R, { sharp: true }); sbox(0.2, 4.2, 6.2, wallM, 4.1, 2.1, 0, R, { sharp: true });
  sbox(8.2, 0.2, 6.2, '#5a4430', 0, 4.2, 0, R, { sharp: true }); for (const x of [-2.5, 0, 2.5]) sbox(0.3, 0.3, 6, '#4a3624', x, 3.95, 0, R, { sharp: true });
  /* window on the back wall: a night view with falling snow dots */
  const wc = document.createElement('canvas'); wc.width = 256; wc.height = 256; const wg = wc.getContext('2d'); const gr = wg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1236'); gr.addColorStop(1, '#3a4c92'); wg.fillStyle = gr; wg.fillRect(0, 0, 256, 256); const rr = rng(9); wg.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { wg.globalAlpha = 0.4 + rr() * 0.6; wg.beginPath(); wg.arc(rr() * 256, rr() * 256, 1 + rr() * 2.5, 0, 7); wg.fill(); }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), new THREE.MeshBasicMaterial({ map: wt, fog: false })); win.position.set(0.2, 2.5, -2.98); R.add(win);
  for (const [w, h, x, y] of [[2.4, 0.14, 0.2, 3.45], [2.4, 0.14, 0.2, 1.55], [0.14, 2.0, -1.0, 2.5], [0.14, 2.0, 1.4, 2.5], [0.1, 1.8, 0.2, 2.5]]) sbox(w, h, 0.16, '#4a3624', x, y, -2.95, R);
  sbox(2.6, 0.12, 0.3, snowCol, 0.2, 1.46, -2.85, R);
  /* table, stool, lantern */
  sbox(2.8, 0.1, 1.0, '#9a7448', -0.1, 0.84, -1.2, R); for (const [x, z] of [[-1.3, -1.6], [1.1, -1.6], [-1.3, -0.8], [1.1, -0.8]]) sbox(0.12, 0.8, 0.12, '#6f5030', x, 0.4, z, R);
  sbox(0.8, 0.34, 0.8, '#6f5030', 0.25, 0.17, -2.2, R); /* stool */
  const lan = new THREE.Group(); lan.position.set(1.0, 0.89, -1.4); R.add(lan); sbox(0.22, 0.3, 0.22, '#ffe9a8', 0, 0.17, 0, lan, { emissive: 0xffc860, emissiveIntensity: 1.6, sharp: true }); sbox(0.3, 0.05, 0.3, '#2a2a30', 0, 0.02, 0, lan); sbox(0.3, 0.05, 0.3, '#2a2a30', 0, 0.34, 0, lan);
  /* lectern wedge under the big book */
  sbox(1.7, 0.2, 1.0, '#6f5030', -1.0, 0.99, -1.2, R); sbox(1.9, 0.1, 0.1, '#6f5030', -1.0, 1.1, -0.7, R);
  /* bell rope hanging from a hole in the ceiling */
  const rope = new THREE.Group(); rope.position.set(2.7, 0, -2.2); R.add(rope); const rc = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.0, 8), mat('#c9a874')); rc.position.y = 2.7; rope.add(rc); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mat('#8a2f2a')); kn.position.y = 1.2; rope.add(kn); sbox(0.5, 0.05, 0.5, '#2a2018', 2.7, 4.1, -2.2, R); R.userData.rope = rope;
  /* shelf with jars, a tally sheet on the wall (just marks), a framed sketch of the tower */
  sbox(2.0, 0.1, 0.4, '#6f5030', -2.6, 2.0, -2.8, R); for (let i = 0; i < 4; i++) sbox(0.28, 0.4, 0.28, ['#d6403a', '#3ab36a', '#2f80ed', '#ffd23f'][i], -3.2 + i * 0.45, 2.25, -2.8, R);
  const tc = document.createElement('canvas'); tc.width = 256; tc.height = 256; const tg = tc.getContext('2d'); tg.fillStyle = '#2f4a3a'; tg.fillRect(0, 0, 256, 256); tg.strokeStyle = '#eee'; tg.lineWidth = 5; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x0 = 24 + k * 56, y0 = 30 + r * 54; for (let q = 0; q < 4; q++) { tg.beginPath(); tg.moveTo(x0 + q * 9, y0); tg.lineTo(x0 + q * 9, y0 + 32); tg.stroke(); } tg.beginPath(); tg.moveTo(x0 - 4, y0 + 26); tg.lineTo(x0 + 34, y0 + 4); tg.stroke(); }
  const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; const tm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.9 })); tm.position.set(-3.98, 2.3, -0.3); tm.rotation.y = Math.PI / 2; R.add(tm);
  /* a second rope and a bucket make the corner busy */
  sbox(0.6, 0.5, 0.6, '#6f5030', 3.3, 0.25, 1.4, R); R.userData.lan = lan; window.__R = R; }
makeInterior(RX, 0, 8.4, 6.4);

// ---------- a kitchen (KX) with a fridge full of carrots ----------
const fridgeMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b4, roughness: 0.7, metalness: 0.0 });
const carrots = [];
{ const K = new THREE.Group(); K.position.set(KX, 0, 0); scene.add(K);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshStandardMaterial({ map: noiseTex('#d9d2c2', ['#cfc7b4', '#e4ddcd'], 256, 6, 32), roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.03; K.add(floor);
  const wm = new THREE.MeshStandardMaterial({ color: 0xe8d9a8, roughness: 0.9 });
  sbox(6.2, 3.4, 0.2, wm, 0, 1.7, -2.6, K, { sharp: true }); sbox(6.2, 3.4, 0.2, wm, 0, 1.7, 2.6, K, { sharp: true }); sbox(0.2, 3.4, 5.2, wm, -3.1, 1.7, 0, K, { sharp: true }); sbox(0.2, 3.4, 5.2, wm, 3.1, 1.7, 0, K, { sharp: true }); sbox(6.2, 0.2, 5.2, '#d8cdb0', 0, 3.4, 0, K, { sharp: true });
  /* fridge: body (white, tinted per shot), open door hinged at its left edge, glowing inside */
  const F = new THREE.Group(); F.position.set(0, 0, -1.7); K.add(F); K.userData.F = F;
  sbox(1.5, 2.5, 0.1, fridgeMat, 0, 1.25, -0.45, F); sbox(0.1, 2.5, 1.0, fridgeMat, -0.7, 1.25, 0, F); sbox(0.1, 2.5, 1.0, fridgeMat, 0.7, 1.25, 0, F); sbox(1.5, 0.1, 1.0, fridgeMat, 0, 2.5, 0, F); sbox(1.5, 0.1, 1.0, fridgeMat, 0, 0.02, 0, F);
  
  for (const y of [0.55, 1.15, 1.75]) sbox(1.3, 0.04, 0.9, '#cfd8e4', 0, y, 0.0, F, { sharp: true });
  sbox(1.28, 0.28, 0.5, '#bfe0f0', 0, 0.28, 0.1, F);
  const door = new THREE.Group(); door.position.set(-0.75, 0, 0.5); F.add(door); sbox(1.5, 2.5, 0.12, fridgeMat, 0.75, 1.25, 0.0, door); sbox(0.05, 0.9, 0.08, '#9aa4b0', 1.35, 1.3, 0.1, door, { metalness: 0.5 }); door.rotation.y = -1.9; K.userData.door = door;
  for (let i = 0; i < 6; i++) { const cg = new THREE.Group(); const ct = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.5, 8), noseM); ct.rotation.z = Math.PI / 2; ct.position.x = 0.0; cg.add(ct); const lf = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), mat('#3ab36a')); lf.rotation.z = -Math.PI / 2; lf.position.x = -0.32; cg.add(lf); cg.position.set(-0.42 + (i % 3) * 0.42, 1.24 + 0.0, 0.0 + (i < 3 ? -0.2 : 0.18)); cg.rotation.y = 0.3 * (i % 3 - 1); F.add(cg); cg.userData = { i }; carrots.push(cg); }
  sbox(1.7, 0.9, 0.7, '#a07850', -2.3, 0.45, -2.1, K); sbox(1.7, 0.1, 0.8, '#d8d2c4', -2.3, 0.93, -2.1, K); sbox(1.2, 0.9, 0.7, '#a07850', 2.4, 0.45, -2.1, K); sbox(1.3, 0.1, 0.8, '#d8d2c4', 2.4, 0.93, -2.1, K);
  const kw = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: wt0() })); kw.position.set(2.4, 2.0, -2.48); K.add(kw); window.__K = K; }
function wt0() { const wc = document.createElement('canvas'); wc.width = 64; wc.height = 64; const g = wc.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#0a1236'); gr.addColorStop(1, '#3a4c92'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(wc); t.colorSpace = THREE.SRGBColorSpace; return t; }
makeInterior(KX, 0, 6.4, 5.4);
const fridgeLight = new THREE.PointLight(0xe8f4ff, 0, 7, 2); scene.add(fridgeLight);

// ---------- clotheslines (backyard of the west street, in the town zone) ----------
const lineScarves = [];
{ const L = new THREE.Group(); L.position.set(-36 + OX, 0, 62); scene.add(L); specials.push(L); const wood = '#6f5030';
  for (const z of [0, 3.2]) { for (const x of [-3.2, 3.2]) sbox(0.14, 2.7, 0.14, wood, x, 1.35, z, L); sbox(6.6, 0.04, 0.04, '#e4dccb', 0, 2.55, z, L);
    for (let k = 0; k < 4; k++) { const sg = new THREE.Group(); sg.position.set(-2.3 + k * 1.5, 2.5, z); const col = SCARFC[(k + (z ? 4 : 0)) % 8]; sbox(0.3, 0.95, 0.05, col, 0, -0.5, 0, sg); sbox(0.31, 0.12, 0.06, '#ffffff', 0, -0.9, 0, sg); sbox(0.31, 0.12, 0.06, '#ffffff', 0, -0.2, 0, sg); sbox(0.07, 0.08, 0.08, '#c33', 0, 0.02, 0, sg); sg.userData = { k, z, col }; L.add(sg); lineScarves.push(sg); } }
  L.userData.lines = lineScarves; sbox(8, 4.8, 0.4, '#c9855f', 0, 2.4, -3.8, L); sbox(1.3, 1.3, 0.1, winMat, -2.0, 2.4, -3.58, L, { sharp: true }); sbox(1.1, 2.0, 0.1, '#5b3a2a', 2.0, 1.0, -3.58, L); window.__L = L; }
// ---------- villagers (doorway extras), helpers, per-frame reset ----------
const vill = [['#3a7bd5', '#2c2f4a', '#3b2a20', 'short'], ['#e88a3a', '#4a4e69', '#1d1d1d', 'bun'], ['#6aa84f', '#2c3e63', '#5b3a1e', 'neat'], ['#d6403a', '#2c2f4a', '#8b4a2b', 'short']].map((a, i) => makeChar({ name: 'Neighbor' + i, shirt: a[0], sleeve: a[0], pants: a[1], hair: a[2], hairStyle: a[3], expr: 'smile', skin: ['#f1c27d', '#a8703c', '#f3c79f', '#e0ac69'][i], shoes: '#2a2a2a' }));
const _hp = new THREE.Vector3(), _wp = new THREE.Vector3();
function handPos(c, side = 'R') { c.g.updateMatrixWorld(true); (side === 'R' ? c.handR : c.handL).getWorldPosition(_hp); return _hp.clone(); }
function showAt(obj, p, s = 1, rot = [0, 0, 0], order = 'XYZ') { obj.visible = true; obj.position.copy(p); obj.rotation.set(rot[0], rot[1], rot[2], order); obj.scale.setScalar(s); }
const bookFlat = [new THREE.Group()]; /* unused spare */
{ const pl = box(1.75, 1.2, 0.06, '#6f5030', 0, 0, -0.11, deskBook); deskBook.userData.plank = pl; }
scene.add(handBook); specials.push(handBook); scene.add(heldPencil); specials.push(heldPencil);
function frameReset(t) {
  HALO_ON = false; earPencil.visible = true; for (const l of [lampA, lampB, towerLamp, fridgeLight]) l.intensity = 0;
  bellPiv.rotation.x = 0; HANDHELD = 1; FLASH = 0; groundM0.emissiveIntensity = 0.3; bakery.userData.sign.visible = true; window.__R.userData.rope.position.y = 0;
  for (const c of carrots) c.visible = false; window.__K.userData.door.rotation.y = -1.9; fridgeMat.color.set(0x9aa6b4);
}
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld();
  if (halo.visible) halo.lookAt(camera.position); if (baseGlow.visible) { /* flat on the floor */ }
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.0) c.g.visible = false; }
  for (const r of snowmen) { if (!r.visible) continue; r.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.2) r.visible = false; }
}
/* snow near the lens crosses faces and the book: after fx.update fills the instance pools, zero every dot within a few metres of the camera */
{ const _fu = fx.update; let DOTM = null;
  fx.update = function (t) { _fu.call(fx, t);
    if (!DOTM) DOTM = scene.children.filter((o) => o.isInstancedMesh && o.material && o.material.alphaTest === 0.4 && o.geometry.type === 'PlaneGeometry');
    camera.updateMatrixWorld(); const cp = camera.position; const cull = Math.min(8, cp.distanceTo(look) + 0.5), c2 = cull * cull;
    for (const m of DOTM) { if (!m.visible) continue; let ch = false; const a = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) { const o = i * 16; const dx = a[o + 12] - cp.x, dy = a[o + 13] - cp.y, dz = a[o + 14] - cp.z; if (dx * dx + dy * dy + dz * dz < c2) { for (let k = 0; k < 12; k++) a[o + k] = 0; ch = true; } }
      if (ch) m.instanceMatrix.needsUpdate = true; } }; }
const wind = (d = 1) => fx.weather('snow', { density: d });

// ---------- scene builders ----------
/* villagers stand at their lit doors */
const VDOOR = [[-6.4, 41.1, Math.PI / 2], [6.4, 44.9, -Math.PI / 2], [-6.4, 55.1, Math.PI / 2], [6.4, 59.0, -Math.PI / 2]];
function villagers(t, n = 4, wave = true) { for (let i = 0; i < n; i++) { const [x, z, ry] = VDOOR[i]; const v = vill[i]; place(v, 'S', x, 0, z, ry, 0.95); v.setExpr('happy'); idle(v, t, 0.8, i); if (wave && (i + Math.floor(t * 0.6)) % 2 === 0) { v.armR.rotation.z = 2.4 + Math.sin(t * 9 + i) * 0.3; } } }
/* the tower at night, bell ready */
function towerNight(h, rings = [], lampI = 70, haloOp = 0.55, fast = null) { haloOp *= 0.4;
  nightTown([0, 6, 12]); tLamp(lampI); haloAt(0, 15.6, -2.5, 12, haloOp); const a = bellSwing(h, rings); if (fast) bellPiv.rotation.x = fast; return a; }
const cmHook = (h, t) => { const k = sm(0, 3.4, Math.max(0, h)); CM('S', [3.2, 1.0, 19.5], [2.2, 1.3, 16.5], [0, 13.4, 0], [0, 13.8, 0], k, 46); };
function hookScene(h, T0 = 0) { towerNight(h, [-0.7, 2.82], 75, 0.6); if (h > 2.4) ringFx(2.82, 2.2, true); }
/* --- rope pull for Owen's room (the rope jiggles with the bell) --- */
function ropeJig(t, times) { let a = 0; for (const t0 of times) { const d = t - t0; if (d > 0 && d < 1.0) a += 0.22 * Math.exp(-4 * d) * Math.abs(Math.sin(9 * d)); } window.__R.userData.rope.position.y = -a; }
/* Owen at his desk in the room; mode sets the pose. */
const DESKP = { bookP: [-1.0, 1.3, -1.28], tilt: -0.78 };
function roomScene(t, o = {}) {
  roomLight('R', [0, 1.2, -1.5]); lamp(lampA, 'R', 1.0, 1.4, -1.35, 5, 0xffc27a, 9); lamp(lampB, 'R', -0.2, 2.8, 0.5, 3, 0xffe2b8, 10); BLOOM = 1;
  place(owen, 'R', o.x == null ? 0.25 : o.x, 0, o.z == null ? -2.2 : o.z, o.ry == null ? -0.25 : o.ry, KID); sit(owen); owen.hips.position.y = 0.45;
  showAt(deskBook, new THREE.Vector3(RX + DESKP.bookP[0], DESKP.bookP[1], DESKP.bookP[2]), 1, [DESKP.tilt, 0, 0]);
  bookPage(deskBook, o.day || 'TODAY', o.num || '212', o.frac == null ? 1 : o.frac);
  /* left arm reaches the book with the pencil; right arm rests */
  owen.armR.rotation.x = -1.0; owen.armR.rotation.z = -0.05;
  if (o.write) { owen.armL.rotation.x = -1.4; owen.armL.rotation.z = -0.55 + 0.05 * Math.sin(t * 9); owen.armL.rotation.y = 0; owen.headG.rotation.x = 0.25; } else { owen.armL.rotation.x = -1.0; owen.armL.rotation.z = 0.05; }
  idle(owen, t, 0.6);
}
function pencilToHand(c, side = 'L') { earPencil.visible = false; const hp = handPos(c, side); showAt(heldPencil, hp.clone().add(new THREE.Vector3(0, -0.02, 0.06)), 1.3, [0.9, 0.3, 0]); }
/* kitchen: carrots on the shelf; idx list = which exist; vt = vanish time per carrot (index into carrots) */
function fridgeShot(t, idx, vt) {
  roomLight('K', [0, 1.2, -1.7]); hemi.intensity = 0.7; sun.intensity = 0.4; fridgeLight.position.set(KX, 1.5, -1.0); fridgeLight.intensity = 1.2; BLOOM = 0; lamp(lampA, 'K', 0.0, 2.8, 0.8, 3, 0xffe2b8, 9);
  for (const i of idx) { const c = carrots[i]; const v = vt[i]; const k = 1 - clamp((t - v) / 0.18); if (k <= 0) continue; c.visible = true; c.scale.setScalar(Math.max(0.01, k * k)); if (t > v - 0.01 && t < v + 0.2 && !c.userData.fired) { } }
  for (const i of idx) { const v = vt[i]; if (v < 90 && t > v - 0.02) { const c = carrots[i]; const p = new THREE.Vector3(KX + c.position.x, 1.3, -1.7 + c.position.z); fx.sparkles(v, p, { size: 0.55, n: 10, life: 0.8 }); } }
}
/* clothesline: which line (z 0 or 3.2) and the vanish times of its four scarves */
function lineShot(t, zl, vt) {
  dayTown([-36, 0, 64], true); wind(0.6); const L = window.__L; L.visible = true; for (const s of lineScarves) s.visible = false;
  lineScarves.forEach(s => { if (s.userData.z !== zl) return; const k = s.userData.k; const v = vt[k]; const kk = 1 - clamp((t - v) / 0.16); s.visible = kk > 0; s.scale.setScalar(Math.max(0.01, kk)); s.rotation.z = 0.06 * Math.sin(t * 2 + k) + 0.0; });
  lineScarves.forEach(s => { if (s.userData.z !== zl) return; const k = s.userData.k; const v = vt[k]; if (t > v - 0.02) fx.sparkles(v, new THREE.Vector3(-36 + OX - 2.3 + 1.5 * k, 2.0, 62 + zl), { size: 0.6, n: 10, life: 0.8 }); });
}

const BOOKCAM = u => { DOF = 0; CM('R', [-0.6, 2.9, 1.7], [-0.62, 2.7, 1.35], [-0.6, 0.9, -1.2], [-0.62, 0.85, -1.2], u, 37); };

const ROOMF = u => CM('R', [1.7, 1.45, 1.0], [1.35, 1.4, 0.7], [0.3, 0.98, -2.2], [0.3, 1.0, -2.2], u, 36);
const ROOMW = u => CM('R', [2.0, 1.5, 2.3], [1.6, 1.45, 2.0], [0.2, 0.95, -2.0], [0.2, 1.0, -2.0], u, 40);
const SPOT = LT;
// ===================== the shots =====================
const SHOTS_A = [
  /* 1. hook: the bell tower glows, the bell rings once at "eight" 0-3.4 */
  { s: 0, e: 3.4, f(lt, u, t) { HANDHELD = 0; hookScene(t); cmHook(t, t); HANDHELD = sm(0.1, 0.9, t) * 0.8; } },
  /* 2. once for every person who's home: lit street, neighbours at their doors 3.4-5.1 */
  { s: 3.4, e: 5.1, f(lt, u, t) { nightTown([0, 2, 46]); wind(0.8); villagers(t, 4, true); CM('S', [-0.8, 1.45, 36.8], [-1.0, 1.45, 38.2], [-7.0, 1.55, 41.2], [-7.0, 1.6, 41.8], u, 40); } },
  /* 3. bell rings: a few chimes 5.1-6.33 */
  { s: 5.1, e: 6.33, f(lt, u, t) { const R = [5.25, 5.62, 5.99]; towerNight(t, R, 85, 0.7); wind(0.8); for (const r of R) if (t > r - 0.02) ringFx(r, 1.6); CM('S', [-4, 6.5, 17], [-3, 8.5, 15], [0, 15.2, 0], [0, 15.4, 0], u, 44); } },
  /* 4. 212 rings, a blurred fast run 6.33-8.81 */
  { s: 6.33, e: 8.81, f(lt, u, t) { const k = sm(6.45, 6.9, t) * (1 - sm(8.3, 8.8, t)); towerNight(t, [], 90, 0.8, 0.5 * k * Math.sin(t * 17)); wind(0.8); for (let r = 6.5; r < 8.4; r += 0.38) if (t > r - 0.02 && t < r + 0.3) ringFx(r, 1.9); CM('S', [2.6, 3.0, 17.5], [1.6, 4.0, 15.0], [0, 14.4, 0], [0, 15.0, 0], u, 50); } },
  /* 5. and I'm the one who counts them 8.81-10.78 */
  { s: 8.81, e: 10.78, f(lt, u, t) { roomScene(t, { num: '212' }); owen.setExpr('smile'); owen.headG.rotation.y = 0.35 * (1 - ease(LT(t, 8.9, 9.6))) + 0.15; owen.headG.rotation.x = -0.15 * Math.sin(Math.PI * LT(t, 8.9, 10.2)); ropeJig(t, [9.05, 9.5, 10.0]); ROOMF(u); } },
  /* 6. I'm Owen, the official bell counter 10.78-13.4 */
  { s: 10.78, e: 13.4, f(lt, u, t) { roomScene(t, {}); owen.setExpr(t < 11.7 ? 'happy' : 'smile'); owen.headG.rotation.y = 0.1; owen.armR.rotation.z = t > 10.9 && t < 11.7 ? -0.05 : -0.05; ropeJig(t, [12.0]); ROOMF(u); } },
  /* 7. I write the number in the big book 13.4-16.44 */
  { s: 13.4, e: 16.44, f(lt, u, t) { roomScene(t, { write: true, day: 'TODAY', num: '212', frac: LT(t, 14.4, 15.9) }); owen.setExpr('smile'); pencilToHand(owen, 'L'); BOOKCAM(u); } },
  /* 8. two hundred and twelve 16.44-18.64 (the page), then everyone's home (Owen) */
  { s: 16.44, e: 18.64, f(lt, u, t) { roomScene(t, { write: true, num: '212' }); owen.setExpr('smile'); owen.armL.rotation.z = -0.5; pencilToHand(owen, 'L'); BOOKCAM(u); } },
  { s: 18.64, e: 19.21, f(lt, u, t) { roomScene(t, {}); owen.setExpr('happy'); owen.headG.rotation.y = 0.1; ROOMF(u); } },
  /* 9. the night I was born 19.21-21.1: the tower under stars */
  { s: 19.21, e: 21.1, f(lt, u, t) { towerNight(t, [], 70, 0.5); wind(1); CM('S', [-6, 1.3, 20], [-3, 1.8, 18], [0, 8, 0], [0, 12.5, 0], u, 46); } },
  /* 10. it rang one extra time 21.1-22.65 */
  { s: 21.1, e: 22.65, f(lt, u, t) { roomScene(t, {}); owen.setExpr(t < 21.5 ? 'nervous' : 'happy'); owen.armR.rotation.x = t > 21.0 ? -1.6 : -1.0; owen.armR.rotation.z = -0.1; owen.headG.rotation.x = -0.1; ropeJig(t, [21.52]); if (t > 21.5) fx.ripples(21.52, Wz('R', 2.7, 3.4, -2.2), { source: 'center', size: 1.2, color: '#ffe9a8', n: 2, life: 0.8 }); ROOMF(u); } },
  /* 11. Monday: 213 22.65-25.6 */
  { s: 22.65, e: 25.6, f(lt, u, t) { roomScene(t, { write: true, day: 'MON', num: '213', frac: LT(t, 23.6, 24.7) }); owen.setExpr('smile'); pencilToHand(owen, 'L'); BOOKCAM(u); } },
  /* 12. Owen frowns 25.6-26.83 */
  { s: 25.6, e: 26.83, f(lt, u, t) { roomScene(t, { write: true, day: 'MON', num: '213' }); owen.setExpr('nervous'); owen.armL.rotation.x = -0.6; owen.armL.rotation.z = 0.0; pencilToHand(owen, 'L'); owen.headG.rotation.z = 0.12; ROOMF(u); } },
  /* 13. Tuesday: 215 26.83-29.18 */
  { s: 26.83, e: 29.18, f(lt, u, t) { roomScene(t, { write: true, day: 'TUE', num: '215', frac: LT(t, 27.3, 28.2) }); owen.setExpr(t < 28.4 ? 'smile' : 'shock'); pencilToHand(owen, 'L'); BOOKCAM(u); } },
  /* 14. Wednesday: twenty extra, 232 29.18-31.57 */
  { s: 29.18, e: 31.57, f(lt, u, t) { roomScene(t, { write: true, day: 'WED', num: '232', frac: LT(t, 29.9, 31.0) }); owen.setExpr(t < 30.0 ? 'smile' : 'shock'); pencilToHand(owen, 'L'); ropeJig(t, [29.5, 29.7, 29.9, 30.1, 30.3, 30.5]); BOOKCAM(u); } },
  /* 15. nobody new had moved in 31.57-33.7: Owen thinks */
  { s: 31.57, e: 33.7, f(lt, u, t) { roomScene(t, {}); owen.setExpr('nervous'); owen.armL.rotation.x = -1.9; owen.armL.rotation.z = -0.1; earPencil.visible = true; owen.headG.rotation.z = 0.1 * ease(LT(t, 31.7, 32.4)); owen.headG.rotation.y = 0.2 * Math.sin(t * 1.2); ROOMF(u); } },
  /* 16. nobody had a baby: the quiet street 33.7-35.21 */
  { s: 33.7, e: 35.21, f(lt, u, t) { nightTown([0, 2, 52]); wind(0.9); villagers(t, 4, false); CM('S', [3.4, 1.5, 62.5], [2.6, 1.5, 59.5], [-8.0, 2.0, 55.0], [-8.0, 2.2, 52.0], u, 46); } },
];
// ---------- snowmen choreography ----------
const MV0 = i => 62.95 + 0.05 * i;
function snowHeading(i) { const [px, pz] = SP(i), [qx, qz] = QP(i); return Math.atan2(qx - px, qz - pz); }
const angD = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/* where the camera is now (xz, local to the town) */
function camXZ() { return [camera.position.x - OX, camera.position.z]; }
function snowMove(i, t, o = {}) {
  const [px, pz] = SP(i), [qx, qz] = QP(i); const u = LT(t, MV0(i), ARR(i)); const e = sm(0, 1, u);
  const x = lerp(px, qx, e), z = lerp(pz, qz, e); const ry0 = snowHeading(i); const moving = u > 0 && u < 1;
  const tf = u >= 1 ? ease(LT(t, ARR(i) + 0.05, ARR(i) + 0.45)) : 0; const ryT = Math.atan2(0.2 - qx, 22.0 - qz); const ry = ry0 + angD(ryT - ry0) * tf;
  const hop = u >= 1 ? 0.3 * Math.max(0, Math.sin(Math.PI * LT(t, ARR(i) + 0.3, ARR(i) + 0.75))) : 0;
  const wake = t > 62.0 && t < MV0(i) ? Math.max(0, Math.sin(Math.PI * LT(t, 62.0 + 0.1 * i, MV0(i) + 0.3))) * 0.25 : 0;
  return snowAt(i, x, z, ry, t, moving ? 1 : wake, 0, hop);
}
function snowStill(i, t, ry, headYaw = 0) { const [px, pz] = SP(i); return snowAt(i, px, pz, ry, t, 0, headYaw, 0); }
function bookHold(c, t, s = 0.9, tilt = -0.6) {
  c.armL.rotation.set(-0.95, 0, 0.5); c.armR.rotation.set(-0.95, 0, -0.5); const a = handPos(c, 'L'), b = handPos(c, 'R'); const m = a.clone().add(b).multiplyScalar(0.5); m.y -= 0.02; const ry = c.g.rotation.y;
  handBook.visible = true; handBook.position.copy(m); handBook.scale.setScalar(s * (c.sc || 1) / 0.8); handBook.rotation.set(tilt, ry + Math.PI, 0, 'YXZ'); return m; }
const SIGN_W = () => { bakery.updateMatrixWorld(true); return bakery.userData.sign.getWorldPosition(new THREE.Vector3()); };
const KIDS = { o: [-12.4, 23.0], j: [-12.5, 24.3] };
const kidRy = 1.75;
function kidsCorner(t, o = {}) {
  place(owen, 'S', KIDS.o[0], 0, KIDS.o[1], kidRy + 0.0, KID); place(june, 'S', KIDS.j[0], 0, KIDS.j[1], kidRy + 0.1, KID);
  owen.setExpr(o.oe || 'nervous'); june.setExpr(o.je || 'nervous');
  owen.hips.rotation.x = 0.12; june.hips.rotation.x = 0.12; owen.headG.rotation.x = o.oHx || 0; june.headG.rotation.x = 0; idle(owen, t, 0.5); idle(june, t, 0.5, 1.5);
  if (o.book) bookHold(owen, t, 0.55, -0.9); else { owen.armR.rotation.x = -0.3; june.armL.rotation.x = -0.2; }
}
/* the last kind of flash: tower hook after white-out */
const SHOTS_B = [
  /* 17. strange things were happening: a dawn mist, dark windows 35.21-37.52 */
  { s: 35.21, e: 37.52, f(lt, u, t) { dayTown([0, 2, 52], true); scene.fog.near = 16; scene.fog.far = 150; scene.fog.color.set(0xd9dcec); hemi.intensity = 1.2; wind(0.7); CM('S', [2.0, 0.55, 33], [0.7, 0.75, 47], [-1, 1.2, 60], [0, 1.4, 66], u, 48); } },
  /* 18. carrots vanishing from fridges 37.52-38.9: fridge one */
  { s: 37.52, e: 38.9, f(lt, u, t) { fridgeShot(t, [0, 1, 2, 3, 4, 5], [38.0, 38.22, 38.44, 99, 99, 99]); CM('K', [0.5, 1.35, 2.3], [0.3, 1.35, 2.0], [0.0, 0.95, -1.7], [0.0, 1.0, -1.7], u, 44); } },
  /* 19. and the other fridge 38.9-40.24 */
  { s: 38.9, e: 40.24, f(lt, u, t) { fridgeMat.color.set(0x8fb0a0); fridgeShot(t, [3, 4, 5], [0, 0, 0, 39.3, 39.55, 39.8]); CM('K', [-0.9, 1.35, 2.2], [-0.5, 1.35, 1.9], [0.1, 0.95, -1.7], [0.0, 1.0, -1.7], u, 44); } },
  /* 20. scarves vanishing from clotheslines 40.24-41.4 */
  { s: 40.24, e: 41.4, f(lt, u, t) { lineShot(t, 0, [40.7, 40.92, 41.12, 41.3]); CM('S', [-39.0, 2.0, 71.0], [-36.2, 2.0, 71.0], [-37.6, 1.7, 62], [-35.2, 1.7, 62], u, 50); } },
  { s: 41.4, e: 42.61, f(lt, u, t) { lineShot(t, 3.2, [41.65, 41.85, 42.05, 42.25]); CM('S', [-32.6, 2.0, 74.0], [-35.2, 2.0, 74.0], [-34.0, 1.7, 65.2], [-36.6, 1.7, 65.2], u, 50); } },
  /* 21. round little footprints 42.61-46.23 */
  { s: 42.61, e: 46.23, f(lt, u, t) { dayTown([0, 0, 50], true); printM.visible = true; wind(0.8); CM('S', [4.4, 1.8, 66], [1.8, 2.0, 54], [3.0, 0.0, 57], [0.6, 0.0, 44], u, 46); } },
  /* 22. June and I followed them 46.23-50.18 */
  { s: 46.23, e: 50.18, f(lt, u, t) { dayTown([0, 0, 38], true); printM.visible = true; wind(0.8); const d = (t - 46.23) * 1.9; walkPath(owen, [[1.15, 44.5], [0.35, 36.6]], d); owen.g.position.x += OX; walkPath(june, [[2.15, 44.5], [1.35, 36.6]], d); june.g.position.x += OX; owen.g.scale.setScalar(KID); june.g.scale.setScalar(KID);
      owen.setExpr('nervous'); june.setExpr('smile'); owen.headG.rotation.y = 0.25 * Math.sin(t * 0.9); june.headG.rotation.y = -0.2 * Math.sin(t * 0.8 + 1);
      CM('S', [1.9, 1.3, 38.2], [1.1, 1.3, 30.8], [1.6, 0.75, 44.5], [0.8, 0.75, 36.6], u, 40); } },
  /* 23. every kid builds their snowman 50.18-52.5 */
  { s: 50.18, e: 52.5, f(lt, u, t) { dayTown([0, 0, 22]); wind(0.9); for (let i = 0; i < 8; i++) snowStill(i, t, SYAW[i]); CM('S', [-5.5, 1.5, 37], [-2.5, 1.5, 35], [0.0, 1.2, 19], [0.5, 1.2, 20], u, 50); } },
  { s: 52.5, e: 53.8, f(lt, u, t) { dayTown([0, 0, 28]); DOF = 0; wind(0.9); for (let i = 0; i < 8; i++) snowStill(i, t, i === 7 ? 0.2 : SYAW[i]); const [sx, sz] = SP(7); CM('S', [sx + 0.9, 1.4, sz + 3.4], [sx + 0.6, 1.4, sz + 3.0], [sx, 1.6, sz], [sx, 1.6, sz], u, 36); } },
  /* 24. all of them facing the tower 53.8-57.19 */
  { s: 53.8, e: 57.19, f(lt, u, t) { dayTown([0, 0, 20]); wind(0.9); for (let i = 0; i < 8; i++) snowStill(i, t, snowHeading(i)); CM('S', [9.5, 1.2, 33], [8.2, 1.2, 26], [0.5, 1.6, 17], [0.0, 2.2, 13], u, 46); } },
  /* 25. on Christmas Eve we hid behind the bakery 57.19-58.6 (sign) */
  { s: 57.19, e: 58.6, f(lt, u, t) { duskTown([-6, 0, 20]); wind(0.9); lamp(lampA, 'S', -8.0, 3.2, 21, 5, 0xffd9a0, 14); FOCUS = SIGN_W(); CM('S', [3.0, 1.9, 22.0], [2.0, 1.9, 22.8], [-11.4, 3.2, 18.2], [-11.4, 3.2, 18.2], u, 42); } },
  { s: 58.6, e: 59.4, f(lt, u, t) { duskTown([-6, 0, 22]); wind(0.9); lamp(lampA, 'S', -8.0, 2.2, 22, 4, 0xffd9a0, 12); bakery.userData.sign.visible = false; const d = (t - 58.6) * 3.0; walkPath(owen, [[-7.4, 25.4], [-12.4, 23.0]], d); owen.g.position.x += OX; walkPath(june, [[-6.6, 26.7], [-12.5, 24.3]], d); june.g.position.x += OX; owen.g.scale.setScalar(KID); june.g.scale.setScalar(KID); owen.setExpr('nervous'); june.setExpr('nervous'); bookHold(owen, t, 0.55, -0.9);
      CM('S', [-3.0, 1.3, 20.0], [-3.6, 1.3, 20.6], [-9.2, 1.0, 24.6], [-10.2, 1.0, 24.0], u, 40); } },
  /* 26. and waited 59.4-61.38 */
  { s: 59.4, e: 61.38, f(lt, u, t) { duskTown([-8, 0, 20]); wind(1); bakery.userData.sign.visible = false; lamp(lampA, 'S', -9.4, 2.2, 21.0, 4, 0xffd9a0, 10); kidsCorner(t, { book: true, oe: t < 60.4 ? 'nervous' : 'smile', je: t < 60.4 ? 'nervous' : 'smile', oHx: 0.1 * Math.sin(t * 2) });
      owen.headG.rotation.y = -0.12 + 0.1 * Math.sin(t * 0.9); CM('S', [-6.0, 1.25, 23.2], [-6.6, 1.25, 23.5], [-12.4, 1.0, 23.65], [-12.4, 1.0, 23.65], u, 36); } },
];
const RIN = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ARR(i));
function revealLight(k = 1) { nightTown([0, 4, 14]); lamp(lampA, 'S', 0, 3.2, 9.5, 14 * k, 0xffd890, 30); tLamp(110 * k, 15.0, 2.5); haloAt(0, 15.6, -2.5, 14, 0.4 * k); glowFloor(0, 9, 15, 0.5 * k); }
const SHOTS_C = [
  /* 27. at eight o'clock: the clock 61.38-62.7 */
  { s: 61.38, e: 62.7, f(lt, u, t) { towerNight(t, [61.52], 90, 0.8); wind(1); if (t > 61.5) fx.ripples(61.52, [OX, 10.2, 2.9], { source: 'center', size: 2.2, color: '#ffe9a8', n: 3, life: 0.9 }); CM('S', [3.4, 1.8, 11.5], [2.4, 2.4, 10.0], [0, 9.3, 2.5], [0, 10.0, 2.5], u, 46); } },
  /* 28. the snowmen moved 62.7-63.9 */
  { s: 62.7, e: 63.9, f(lt, u, t) { nightTown([0, 2, 16]); tLamp(95, 15, 3); haloAt(0, 15.6, -2.5, 18, 0.6); glowFloor(0, 9, 15, 0.6); wind(1); CM('S', [-2.6, 1.15, 5.0], [-2.9, 1.15, 5.4], [-4.3, 1.55, 8.7], [-3.3, 1.6, 7.6], u, 42); for (let i = 0; i < 8; i++) snowMove(i, t, { look: false }); } },
  /* 29. the reveal 63.9-69.53: the line under the glowing tower */
  { s: 63.9, e: 69.53, f(lt, u, t) { revealLight(1); HANDHELD = 0.6; const rings = RIN; const sw = bellSwing(t, rings, 0.55, 2.4, 8.5); const k = sm(67.3, 67.9, t) * 0.0; wind(0.7);
      DOF = 0.15; CM('S', [-0.9, 1.0, 20.5], [-0.7, 1.05, 19.0], [0.0, 6.6, 4.0], [0.0, 7.0, 4.0], u, 54); for (let i = 0; i < 8; i++) snowMove(i, t, { look: true });
      for (let i = 0; i < 8; i++) { ringFx(RIN[i], 1.8 + 0.0, i === 0); } for (let r = 67.5; r < 69.2; r += 0.2) bellPiv.rotation.x += 0; } },
  /* 30. the bell wasn't broken 69.53-71.3 */
  { s: 69.53, e: 71.3, f(lt, u, t) { revealLight(1); const R = [69.7, 70.4]; bellSwing(t, R, 0.55, 2.4, 8.5); wind(0.6); for (const r of R) if (t > r) ringFx(r, 1.4); CM('S', [3.6, 12.2, 11.0], [2.6, 13.4, 9.0], [0, 15.0, 0], [0, 15.4, 0], u, 42); for (let i = 0; i < 8; i++) snowMove(i, t, { look: true }); } },
  /* 31. they were home too: friendly faces 71.3-72.64 */
  { s: 71.3, e: 72.64, f(lt, u, t) { revealLight(0.8); wind(0.8); DOF = 0.15; CM('S', [0.9, 1.0, 21.0], [0.4, 1.05, 19.6], [0.0, 1.55, 10.5], [0.0, 1.55, 10.5], u, 46); for (let i = 0; i < 8; i++) { const r = snowMove(i, t, { look: true }); } for (let i = 0; i < 4; i++) { const r = snowmen[i], d = r.userData; d.arms[0].rotation.z = 0.4 + 0.25 * Math.sin(t * 6 + i); d.arms[1].rotation.z = -0.4 - 0.25 * Math.sin(t * 6 + i + 1); } } },
  /* 32. June looked at me 72.64-74.14 */
  { s: 72.64, e: 74.14, f(lt, u, t) { duskNight(); kidsCorner(t, { book: true, oe: 'smile', je: 'happy' }); june.headG.rotation.y = 0.9 * ease(LT(t, 72.7, 73.3)); june.headG.rotation.x = 0.0; owen.headG.rotation.y = 0.1; CM('S', [-4.8, 1.35, 23.9], [-5.4, 1.3, 23.9], [-12.45, 1.1, 23.65], [-12.45, 1.1, 23.65], u, 34); } },
  /* 33. I looked at the book 74.14-75.4 */
  { s: 74.14, e: 75.4, f(lt, u, t) { duskNight(); kidsCorner(t, { book: true, oe: 'happy', je: 'happy' }); owen.headG.rotation.x = 0.55 * ease(LT(t, 74.2, 74.7)); owen.headG.rotation.y = 0.0; june.headG.rotation.y = 0.7; CM('S', [-5.2, 1.4, 23.6], [-5.8, 1.35, 23.7], [-12.4, 1.0, 23.65], [-12.4, 1.0, 23.65], u, 34); } },
  /* 34. then I picked up my pencil 75.4-77.66 */
  { s: 75.4, e: 77.66, f(lt, u, t) { duskNight(); kidsCorner(t, { book: true, oe: 'smile', je: 'happy' }); owen.headG.rotation.x = 0.4; june.headG.rotation.y = 0.7;
      /* the pencil leaves the ear at 75.8 and goes to the right hand */
      if (t < 75.8) { owen.armR.rotation.set(-0.3 - 1.6 * ease(LT(t, 75.45, 75.78)), 0, -0.15 - 0.5 * ease(LT(t, 75.45, 75.78))); } else { earPencil.visible = false; const hp = handPos(owen, 'R'); showAt(heldPencil, hp.clone().add(new THREE.Vector3(0, 0.08, 0.1)), 2.2, [-0.5, owen.g.rotation.y, 0], 'YXZ'); }
      CM('S', [-5.0, 1.5, 23.4], [-5.6, 1.45, 23.4], [-12.4, 0.95, 23.55], [-12.4, 0.95, 23.55], u, 34); } },
  /* 35. the new number, back at the desk 77.66-81.3 (page held at least 1.8 s) */
  { s: 77.66, e: 81.3, f(lt, u, t) { deskEnd(t); BOOKCAM(u); } },
];
function duskNight() { nightTown([-8, 0, 20]); lamp(lampA, 'S', -9.4, 2.4, 21.0, 24, 0xffd9a0, 12); wind(1); }
function deskEnd(t) { roomScene(t, { write: true, day: 'XMAS EVE', num: '252', frac: LT(t, 77.9, 79.5) }); owen.setExpr('smile'); owen.armL.rotation.z = -0.55 + 0.04 * Math.sin(t * 9); pencilToHand(owen, 'L'); }
/* 36. loop tail: rise on the page, white-out, land on the hook 81.3-END */
const TAILH = END - 1 / 24;
SHOTS_C.push({ s: 81.3, e: END + 0.001, f(lt, u, t) {
  if (t < 81.64) { const k = ease(LT(t, 81.3, 81.64)); HANDHELD = 1 - ease(LT(t, 81.3, 81.4)); deskEnd(t); (DOF = 0, CM('R', [-0.6, 2.9, 1.7], [-0.6, 3.2, 2.1], [-0.6, 0.85, -1.2], [-0.6, 1.0, -1.2], k, 37)); FLASH = ease(LT(t, 81.4, 81.64)); }
  else { HANDHELD = 0; const h = t - TAILH; hookScene(h); cmHook(h, t); FLASH = 1 - ease(LT(t, 81.64, 81.95)); } } });
const PUNCH = [];
const SHOTS = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C];
