// ---------- Ep 30: Lost and Found (mystery; every shot is a pure function of t) ----------
KEY = new Set(['LOST', 'GLOVE', 'TOOTH', 'KITE', 'FOUND', 'RULE', 'LILY', 'RING', 'GRANDMA\'S', 'BICYCLE', 'TOMORROW', 'ROOM', 'TOWN', 'DATE', 'YEAR', 'NAME', 'MAX', 'TEDDY', 'CARD', 'DRAWING', 'YET', 'PHOTO', 'HAND', 'EARLY', 'DOORWAY', 'FRECKLES', 'LAUGH', 'THERE', 'TEN', 'SEVENTY', 'AGAIN', 'TAG', 'PIM', 'MITTENS', 'MARBLES', 'AGO']);
const END = 82.8;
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
