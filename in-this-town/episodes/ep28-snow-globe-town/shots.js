// ---------- Ep 28: Snow Globe Town (every shot is a pure function of t) ----------
KEY = new Set(['SHAKES', 'TILT', 'UP', 'FLOOR', 'WEATHER', 'NORA', 'MEASURER', 'RULER', 'PLACE', 'WALL', 'THROUGH', 'TOUCH', 'THINGS', 'MOVES', 'LETTER', 'DARK', 'FLASHLIGHT', 'GLASS', 'OUTSIDE', 'GIANT', 'BEDROOM', 'MOUNTAIN', 'LAMP', 'BALL', 'NAME', 'BOTTOM', 'HAND', 'REACHED', 'GENTLY', 'GIRL', 'WHISPERED', 'TOWN', 'WINKED', 'GLOBE', 'SUN', 'MERRY', 'CHRISTMAS']);
const END = 89.0;
const KID = 0.8, SAMK = 0.66, OX = 3000, R = 46;
HANDHELD = 1;
const specials = [];

// ---------- helpers (all local coordinates; OX shifts the whole set far from the old town) ----------
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (t, a, b) => clamp((t - a) / (b - a));
const Wv = (x, y, z) => new THREE.Vector3(x + OX, y, z);
const WA = p => [p[0] + OX, p[1], p[2]];
function place(c, x, y, z, ry, s = 1) { c.at(x + OX, y, z, ry); c.g.scale.setScalar(s); c.sc = s; return c; }
function CM(p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { cam(WA(p0), WA(p1), WA(l0), WA(l1), u, fov, shake, t); }
const hillY = z => 6.5 * sm(22, 43, z);
const LERP3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
function face2(x, z, tx, z2, cx, cz, w = 0.55) { /* yaw: look at a partner, turned toward the camera by w */
  const a = [tx - x, z2 - z], b = [cx - x, cz - z]; const la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1;
  return Math.atan2(a[0] / la * (1 - w) + b[0] / lb * w, a[1] / la * (1 - w) + b[1] / lb * w); }
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
let FLASH = 0, FROSTK = 0, FROST_ON = 0;
function idle(c, t, a = 1, ph = 0) { c.headG.rotation.z += Math.sin(t * 1.7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 1.1 + ph) * 0.06 * a; c.armL.rotation.z += Math.sin(t * 1.3 + ph) * 0.03 * a; c.hips.position.y += Math.sin(t * 2.1 + ph) * 0.006; }
const hp = (c, s) => c.g.position.y + 1.88 * (s || c.sc || 1); /* head centre height */

// ---------- mood: day -> night blend for the snow town ----------
const C1 = new THREE.Color(), C2 = new THREE.Color();
const MD = { day: { top: 0x5f86c0, bot: 0x9fbbe2, fog: 0xb9cfe9, hs: 0xffffff, hg: 0xdbe6f4, hi: 1.75, sc: 0xfff6e8, si: 2.0 }, night: { top: 0x0a1233, bot: 0x2b3f8f, fog: 0x1b2552, hs: 0xa8b8f0, hg: 0x39426e, hi: 1.25, sc: 0xc0d0ff, si: 1.3 } };
function mood(k, focus) { /* k 0 = snowy day, 1 = night */
  setTOD(k < 0.5 ? 'day' : 'night', Wv(...focus));
  const lc = (key, f) => { skyMat.uniforms; };
  const L = (a, b) => C1.set(a).lerp(C2.set(b), k);
  skyMat.uniforms.top.value.copy(L(MD.day.top, MD.night.top)); skyMat.uniforms.bot.value.copy(L(MD.day.bot, MD.night.bot));
  scene.fog.color.copy(L(MD.day.fog, MD.night.fog)); hemi.color.copy(L(MD.day.hs, MD.night.hs)); hemi.groundColor.copy(L(MD.day.hg, MD.night.hg));
  hemi.intensity = lerp(MD.day.hi, MD.night.hi, k); sun.color.copy(L(MD.day.sc, MD.night.sc)); sun.intensity = lerp(MD.day.si, MD.night.si, k);
  winMat.emissiveIntensity = 1.4 * sm(0.25, 0.8, k); lampMat.emissiveIntensity = winMat.emissiveIntensity;
  BLOOM = k > 0.3 ? 1 : 0; camKey.intensity = lerp(0.35, 1.5, k); camKey.color.set(k > 0.5 ? 0xd0dcff : 0xfff1e0);
  stars.visible = k > 0.6; moon.visible = false;
  scene.fog.near = lerp(60, 50, k); scene.fog.far = lerp(300, 200, k);
  SUNK = 1 - sm(0.45, 0.85, k);
}
let SUNK = 1;
function roomMood(w) { /* the giant bedroom at night, warm lamp; w = lamp warmth */
  setTOD('night', Wv(0, 0, 0));
  skyMat.uniforms.top.value.set(0x0a0f2a); skyMat.uniforms.bot.value.set(0x1c2650); scene.fog.color.set(0x161c3e); scene.fog.near = 2500; scene.fog.far = 9000;
  hemi.color.set(0xffe6c8); hemi.groundColor.set(0x7a5a46); hemi.intensity = 1.55; sun.color.set(0xffd9a8); sun.intensity = 1.1;
  winMat.emissiveIntensity = 0; BLOOM = 1; camKey.intensity = 0.9; camKey.color.set(0xffe4c4); stars.visible = false; moon.visible = false; SUNK = 1;
  sun.shadow.camera.far = 3000; sun.position.set(OX - 300, 600, -400); sun.target.position.set(OX, 0, 0);
}

// ---------- the snowy world ----------
const world = new THREE.Group(); scene.add(world);
const gGeo = new THREE.PlaneGeometry(2 * R, 2 * R, 110, 110); gGeo.rotateX(-Math.PI / 2);
{ const p = gGeo.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z); if (r > R - 0.7) { const k = (R - 0.7) / r; x *= k; z *= k; p.setX(i, x); p.setZ(i, z); } p.setY(i, hillY(z)); } gGeo.computeVertexNormals(); }
const snowM = new THREE.MeshStandardMaterial({ map: noiseTex('#f6f9ff', ['#e6eef9', '#ffffff', '#dce7f6'], 256, 14, 8), roughness: 0.95, emissive: 0x5a6a88, emissiveIntensity: 0.12 });
const groundM = new THREE.Mesh(gGeo, snowM); groundM.position.set(OX, 0, 0); groundM.receiveShadow = true; world.add(groundM);
{ /* skirt: closes the rim so the cross-section of the hill is solid snow */
  const N = 96, pos = [], idx = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, x = Math.sin(a) * (R - 0.8), z = Math.cos(a) * (R - 0.8); pos.push(x, hillY(z), z, x, -0.4, z); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xe8f0fa, roughness: 1, side: THREE.DoubleSide })); m.position.set(OX, 0, 0); world.add(m); }
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(2 * R - 8, 8), new THREE.MeshStandardMaterial({ color: 0xd4deec, roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.set(OX, 0.03, 0); road.receiveShadow = true; world.add(road); }
const HSE = []; const pileMat0 = new THREE.MeshStandardMaterial({ color: 0xf1f6ff, roughness: 1, emissive: 0x7a8aa8, emissiveIntensity: 0.18 });
function house(x, z, ry, kind) { const pad = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.5, 9.5), pileMat0); pad.position.set(x + OX, hillY(z) + 0.02, z); pad.receiveShadow = true; world.add(pad); const h = makeHouse(0, kind); h.position.set(x + OX, hillY(z), z); h.rotation.y = ry; world.add(h); h.userData.ry = ry; h.userData.px = x; HSE.push(h); return h; }
for (const [x, k] of [[-31, 0], [-19, 2], [-7, 3], [5, 1], [17, 0], [29, 2]]) house(x, -12.5, 0, k);
for (const [x, k] of [[-31, 3], [-19, 1], [-7, 2], [17, 0], [29, 3]]) house(x, 12.5, Math.PI, k);
{ const r = rng(28); const kinds = ['tree_pine', 'tree_pine', 'tree_oak', 'tree_pine']; let n = 0;
  for (let i = 0; i < 160 && n < 46; i++) { const a = r() * Math.PI * 2, d = 18 + r() * 25, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(z) < 7.5) continue; if (Math.abs(z) < 19 && Math.abs(x) < 38) continue; if (z > 22 && Math.abs(x) < 30) continue; if (z > 30 && Math.abs(x - 7) < 7) continue; if (z > 28 && z < 40 && Math.abs(x - 14) < 7) continue; if (Math.hypot(x, z) > 41) continue;
    const tr = inst(kinds[i % 4], 3.4 + r() * 2.2); tr.position.set(x + OX, hillY(z) - 0.1, z); tr.rotation.y = r() * 6; world.add(tr); n++; } }
const pileMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x8899bb, emissiveIntensity: 0.22 });
function pile(x, z, r, h = r * 0.6) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), pileMat); m.scale.set(r, h, r); m.position.set(x + OX, hillY(z) - 0.05, z); m.castShadow = true; m.receiveShadow = true; world.add(m); return m; }
for (const [x, z, r] of [[-24, -8.4, 1.4], [-12, -8, 1.1], [0, -8.3, 1.3], [12, -8.4, 1.0], [-25, 8.3, 1.2], [-13, 8.4, 1.4], [1, 8.2, 1.0], [10.5, 9, 0.9], [23, 8.4, 1.3], [24, -8.2, 1.2], [-3.5, 3.9, 0.7, 0.4], [20, 3.9, 0.8, 0.4]]) pile(x, z, r);
/* deep snow banks along the road edges so a ruler has something to measure */
for (const x of [-34, -22, -10, 2, 14, 26]) pile(x, 4.5, 1.6, 0.55);
/* a few snow drifts piled along the glass on the north hill */
for (const x of [-12, -2, 4, 10, 17, 24]) { const z = Math.sqrt(Math.max(0, (R - 1.6) * (R - 1.6) - x * x)); pile(x, z, 2.4, 0.9); }

// ---------- the glass, the wooden base, the name ----------
const glassM = new THREE.MeshStandardMaterial({ color: 0xe4f2ff, transparent: true, opacity: 0.14, roughness: 0.03, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), glassM); dome.position.set(OX, -0.1, 0); dome.renderOrder = 4; world.add(dome);
const glintM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, fog: false });
const glints = new THREE.Group(); glints.position.set(OX, 0, 0); scene.add(glints); specials.push(glints);
{ const a = new THREE.Mesh(new THREE.TorusGeometry(R - 0.5, 0.45, 6, 40, 0.95), glintM); a.rotation.set(0, 0.5, 0); a.rotation.z = 2.0; a.rotation.y = 0.55; glints.add(a); const b = new THREE.Mesh(new THREE.TorusGeometry(R - 0.5, 0.3, 6, 12, 0.18), glintM); b.rotation.set(0, 0.55, 0); b.rotation.z = 3.05; glints.add(b); }
const baseG = new THREE.Group(); baseG.position.set(OX, 0, 0); scene.add(baseG); world.add(baseG);
const woodM = new THREE.MeshStandardMaterial({ color: 0x5c3319, roughness: 0.55, metalness: 0.05 });
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(54, 54, 14, 64), woodM); b.position.y = -7.25; b.castShadow = true; b.receiveShadow = true; baseG.add(b);
  const ledge = new THREE.Mesh(new THREE.RingGeometry(R - 0.5, 53.8, 64), new THREE.MeshStandardMaterial({ color: 0x7b4a28, roughness: 0.6 })); ledge.rotation.x = -Math.PI / 2; ledge.position.y = 0.03; baseG.add(ledge);
  const gold = new THREE.MeshStandardMaterial({ color: 0xe5b94a, roughness: 0.3, metalness: 0.7, emissive: 0x5a4210, emissiveIntensity: 0.5 });
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(54, 0.7, 8, 72), gold); t1.rotation.x = Math.PI / 2; t1.position.y = -0.8; baseG.add(t1);
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(54, 0.7, 8, 72), gold); t2.rotation.x = Math.PI / 2; t2.position.y = -13.2; baseG.add(t2); }
const plateTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 340; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, '#6a3b1d'); gr.addColorStop(1, '#4a2812'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 340);
  g.strokeStyle = '#e5b94a'; g.lineWidth = 8; g.strokeRect(14, 14, 996, 312);
  g.fillStyle = '#f2c94c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "900 230px Inter, 'DejaVu Sans', sans-serif"; g.fillText('MAYA', 512, 182);
  SIGN_TEXT.push('MAYA'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
{ const pl = new THREE.Mesh(new THREE.CylinderGeometry(54.12, 54.12, 10, 40, 1, true, Math.PI - 0.27, 0.54), new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4, metalness: 0.2, emissive: 0x3a2408, emissiveIntensity: 0.35 })); pl.position.y = -7; baseG.add(pl); }

// ---------- frost band on the glass, the sun-lamp, the giant gold letter ----------
const frostBandTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const r = rng(9);
  const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, 'rgba(225,240,255,0.9)'); gr.addColorStop(0.35, 'rgba(215,235,255,0.35)'); gr.addColorStop(1, 'rgba(215,235,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { const y = 256 - Math.pow(r(), 1.8) * 256, x = r() * 256, rr = 4 + r() * 14; const a = 0.8 * (y / 256); const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, `rgba(255,255,255,${0.35 + a * 0.5})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.6; for (let i = 0; i < 60; i++) { const y = 256 - Math.pow(r(), 1.6) * 256, x = r() * 256, a0 = r() * 6.28, l = 6 + r() * 16; for (let k = 0; k < 3; k++) { const aa = a0 + k * 1.047; g.beginPath(); g.moveTo(x - Math.cos(aa) * l, y - Math.sin(aa) * l); g.lineTo(x + Math.cos(aa) * l, y + Math.sin(aa) * l); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(26, 1); return t; })();
const frostBand = (() => { const N = 96, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, x = Math.sin(a) * (R - 0.6), z = Math.cos(a) * (R - 0.6), y0 = hillY(z) - 0.2; pos.push(x, y0, z, x, y0 + 10, z); uv.push(i / N, 0, i / N, 1); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: frostBandTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(OX, 0, 0); m.renderOrder = 6; scene.add(m); specials.push(m); return m; })();
/* a few long shine streaks on the glass */
{ const sg = new THREE.Group(); sg.position.set(OX, -0.1, 0); const sm_ = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (const [p0, pl, t0, tl] of [[1.15, 0.1, 0.55, 0.9], [1.34, 0.035, 0.55, 0.9], [1.95, 0.07, 0.6, 0.8], [0.45, 0.06, 0.6, 0.85], [2.6, 0.045, 0.7, 0.7]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(R - 0.2, 6, 12, p0, pl, t0, tl), sm_); m.renderOrder = 5; sg.add(m); }
  scene.add(sg); specials.push(sg); frostBand.userData.streaks = sg; }
const SUNP = [190, 105, 40];
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.MeshBasicMaterial({ color: 0xfff0b4, fog: false })); sunBall.position.set(OX + SUNP[0], SUNP[1], SUNP[2]); scene.add(sunBall);
const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,170,0.9)'); gr.addColorStop(0.35, 'rgba(255,220,120,0.35)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sunHalo.scale.set(150, 150, 1); sunHalo.position.copy(sunBall.position); sunHalo.renderOrder = 7; scene.add(sunHalo);
const goldM = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.28, metalness: 0.75, emissive: 0xa07810, emissiveIntensity: 1.0 });
const letterA = new THREE.Group(); { /* a block letter A, 2.6 m tall, made of boxes */
  const l = new THREE.Mesh(boxGeo(0.55, 3.3, 0.5, true), goldM); l.position.set(-0.75, 1.55, 0); l.rotation.z = -0.3; letterA.add(l);
  const r = new THREE.Mesh(boxGeo(0.55, 3.3, 0.5, true), goldM); r.position.set(0.75, 1.55, 0); r.rotation.z = 0.3; letterA.add(r);
  const b = new THREE.Mesh(boxGeo(1.5, 0.45, 0.5, true), goldM); b.position.set(0, 1.7, 0); letterA.add(b); letterA.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
letterA.position.set(OX + 14, hillY(33) - 0.9, 33); letterA.rotation.set(-0.5, 0.3, 0.12); world.add(letterA);
pile(11.2, 33.8, 1.5, 0.9); pile(15.8, 33.2, 1.3, 0.7); pile(13.6, 31.8, 1.6, 0.6);

// ---------- cast ----------
function scarf(c, col) { box(0.88, 0.17, 0.5, col, 0, 0.84, 0, c.hips); box(0.17, 0.5, 0.1, col, 0.22, 0.58, 0.25, c.hips); }
const nora = makeChar({ name: 'Nora', shirt: '#f2b134', sleeve: '#f2b134', pants: '#2c3e63', hair: '#5b3a1e', hairStyle: 'bun', expr: 'smile', skin: '#f1c27d', shoes: '#3b2a20' });
const sam = makeChar({ name: 'Sam', shirt: '#2f80ed', sleeve: '#2f80ed', pants: '#3a3f5c', hair: '#c9922f', hairStyle: 'short', expr: 'smile', skin: '#f3c79f', shoes: '#d62839' });
const grandpa = makeChar({ name: 'Grandpa', shirt: '#8d6e63', sleeve: '#8d6e63', pants: '#4a4e69', hair: '#dcdcdc', hairStyle: 'neat', glasses: true, expr: 'smile', skin: '#f1c7a0', shoes: '#4a3a30' });
const mayor = makeChar({ name: 'Mayor', shirt: '#7a1f3d', sleeve: '#7a1f3d', pants: '#22222a', hat: 'tophat', hair: '#9b9b9b', hairStyle: 'neat', expr: 'smile', skin: '#f3c79f', shoes: '#15151a', faceExtra: { mustache: true } });
const baker = makeChar({ name: 'Baker', shirt: '#ffffff', sleeve: '#ffffff', pants: '#44506b', hat: 'chef', hair: '#7a4a28', hairStyle: 'bun', expr: 'smile', skin: '#e0ac69', shoes: '#2a2a2a' });
const maya = makeChar({ name: 'Maya', shirt: '#ff9ec0', sleeve: '#ff9ec0', pants: '#8f7ad6', hair: '#6b3f22', hairStyle: 'bun', expr: 'smile', skin: '#efbe92', shoes: '#f4f4f4' });
scarf(nora, '#d62839'); scarf(sam, '#ffffff'); scarf(grandpa, '#2e8b57'); scarf(mayor, '#e0b84a'); scarf(baker, '#c0392b');
{ /* Maya's hands get fingers (she is only ever shown huge, scale 217) */
  for (const [arm, sd] of [[maya.armL, -1], [maya.armR, 1]]) { arm.userData.fingers = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-0.1 + i * 0.067, -0.75, 0.0); f.rotation.x = -0.35; const b = box(0.062, 0.22 + (i === 1 || i === 2 ? 0.03 : 0), 0.12, '#efbe92', 0, -0.11, 0.0, f); b.castShadow = false; arm.add(f); arm.userData.fingers.push(f); }
    const th = new THREE.Group(); th.position.set(sd * 0.0 - sd * 0.14, -0.55, 0.05); th.rotation.set(-0.2, 0, sd * 0.5); box(0.07, 0.2, 0.11, '#efbe92', 0, -0.1, 0, th); arm.add(th); } }
// ---------- globe attachment (the whole town can be lifted by Maya's hands) ----------
const GLO = { x: 0, y: 0, z: 0 };
function glo(y = 0, z = 0) { GLO.y = y; GLO.z = z; world.position.set(0, y, z); }
function placeG(c, x, y, z, ry, s = 1) { c.at(x + OX + GLO.x, y + GLO.y, z + GLO.z, ry); c.g.scale.setScalar(s); c.sc = s; return c; } /* inside the globe: follows the lift */
function CMG(p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { const o = [0, GLO.y, GLO.z]; cam(WA([p0[0] + o[0], p0[1] + o[1], p0[2] + o[2]]), WA([p1[0] + o[0], p1[1] + o[1], p1[2] + o[2]]), WA([l0[0] + o[0], l0[1] + o[1], l0[2] + o[2]]), WA([l1[0] + o[0], l1[1] + o[1], l1[2] + o[2]]), u, fov, shake, t); }
world.add(glints); world.add(frostBand);
function GL(x, y, z) { return Wv(x, y + GLO.y, z + GLO.z); }

// custom winking face (engine has none)
function winkTex(c) { const k = 'wink' + c.skin; if (faceCache[k]) return faceCache[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.lineCap = 'round'; const ink = '#1d1d1d';
  g.fillStyle = ink; g.beginPath(); g.ellipse(44, 56, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(41, 52, 2.8, 0, 7); g.fill();
  g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(72, 58); g.quadraticCurveTo(84, 44, 96, 58); g.stroke();
  g.beginPath(); g.arc(64, 70, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.fillStyle = 'rgba(255,90,90,0.5)'; g.beginPath(); g.arc(30, 80, 10, 0, 7); g.fill(); g.beginPath(); g.arc(98, 80, 10, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; faceCache[k] = t; return t; }
function setFace(c, e) { if (e === 'wink') { if (c.expr !== 'wink') { c.expr = 'wink'; c.faceMat.map = winkTex(c); c.faceMat.needsUpdate = true; } } else c.setExpr(e); }

// aim a character's arm at a world point (hand ends along the line); twist spins the palm about the arm axis
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
function aimArm(c, arm, target, palmW) { /* point the arm at a world point; palmW = world direction the palm faces */
  c.g.updateMatrixWorld(true); arm.getWorldPosition(_v1); _v2.copy(target).sub(_v1).normalize();
  arm.parent.getWorldQuaternion(_q1); _q1.invert(); _v2.applyQuaternion(_q1);
  _q2.setFromUnitVectors(_v3.set(0, -1, 0), _v2); let phi = 0;
  if (palmW) { const n = _v3.copy(palmW).normalize().applyQuaternion(_q1); const q0i = _q2.clone().invert(); n.applyQuaternion(q0i); phi = Math.atan2(n.x, n.z); }
  arm.quaternion.copy(_q2); const qt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), phi); arm.quaternion.multiply(qt); }
function handAt(c, arm, out) { c.g.updateMatrixWorld(true); arm.localToWorld(out.set(0, -0.62, 0)); return out; }

// ---------- props ----------
function makeRuler() { const g = new THREE.Group(); const b = box(0.1, 1.0, 0.025, '#f6d046', 0, 0.3, 0, g, { sharp: true }); b.castShadow = false;
  for (let i = 0; i < 11; i++) { const m = box(i % 5 === 0 ? 0.075 : 0.045, 0.012, 0.03, '#222222', -0.012, -0.18 + i * 0.1, 0, g, { sharp: true }); m.castShadow = false; } return g; }
const rulerHeld = makeRuler(); rulerHeld.visible = false; scene.add(rulerHeld); specials.push(rulerHeld);
const rulerStuck = makeRuler(); scene.add(rulerStuck); specials.push(rulerStuck);
function holdRuler(c, side = 'R') { const r = makeRuler(); c.hold(r, side); r.position.set(0, -0.04, 0.1); r.rotation.set(0, 0, 0); return r; }
function makeFlashlight() { const g = new THREE.Group(); box(0.12, 0.12, 0.38, '#3a3f4a', 0, 0, 0.05, g); box(0.2, 0.2, 0.14, '#9aa3b0', 0, 0, 0.3, g);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), new THREE.MeshBasicMaterial({ color: 0xcfc8a0 })); lens.position.z = 0.375; g.add(lens);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.rotation.x = -Math.PI / 2; beam.position.z = 3.38; g.add(beam); g.userData.beam = beam; return g; }
function holdFlash(c, side = 'R', on = true) { const f = makeFlashlight(); f.userData.beam.visible = on; c.hold(f, side); f.position.set(0, -0.06, 0.12); f.rotation.set(0, 0, 0); return f; }

// ---------- falling-up snow, and the swirl inside the globe ----------
function makePoints(n, size) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, fog: false })); p.frustumCulled = false; scene.add(p); specials.push(p); return p; }
const upSnow = makePoints(320, 3.2), swirl = makePoints(260, 2.6);
const UPR = rng(81), UP = []; for (let i = 0; i < 320; i++) UP.push([UPR() * 2 - 1, UPR() * 2 - 1, 4 + UPR() * 10, UPR() * 0.5, UPR()]);
function upSnowAt(t, t0, cx, cz, rad, y0) { const a = upSnow.geometry.attributes.position.array; upSnow.visible = true;
  for (let i = 0; i < 320; i++) { const u = UP[i]; const dt = t - t0 - u[3]; let y = -999; if (dt > 0) { y = y0 + u[2] * dt - 3.2 * dt * dt; if (y < y0) y = -999; } a[i * 3] = OX + cx + u[0] * rad; a[i * 3 + 1] = y; a[i * 3 + 2] = cz + u[1] * rad; } upSnow.geometry.attributes.position.needsUpdate = true; }
const SWR = rng(82), SW = []; for (let i = 0; i < 260; i++) SW.push([SWR() * 6.28, 8 + SWR() * 32, 4 + SWR() * 30, 0.2 + SWR() * 0.6, SWR() * 6.28]);
function swirlAt(t, amp = 1) { const a = swirl.geometry.attributes.position.array; swirl.visible = true;
  for (let i = 0; i < 260; i++) { const s = SW[i], ang = s[0] + t * s[3] * (0.5 + amp), r = s[1] * (0.8 + 0.2 * Math.sin(t * 0.9 + s[4])); a[i * 3] = OX + Math.cos(ang) * r; a[i * 3 + 1] = GLO.y + s[2] + Math.sin(t * 1.3 + s[4]) * 2.5 * amp; a[i * 3 + 2] = GLO.z + Math.sin(ang) * r; } swirl.geometry.attributes.position.needsUpdate = true; }

// ---------- the frosted glass pane (3D, so Sam can wipe it) ----------
const FC = document.createElement('canvas'); FC.width = 256; FC.height = 448; const fctx = FC.getContext('2d');
const FBASE = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 448; const g = c.getContext('2d'); const r = rng(5);
  g.fillStyle = 'rgba(205,225,248,0.7)'; g.fillRect(0, 0, 256, 448);
  for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 448, rr = 6 + r() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, rr); const w = r() < 0.5; gr.addColorStop(0, w ? 'rgba(255,255,255,0.6)' : 'rgba(120,160,215,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = r() * 256, y = r() * 448, a = r() * 6.28, l = 12 + r() * 26; for (let k = 0; k < 3; k++) { const aa = a + k * 1.047; g.beginPath(); g.moveTo(x - Math.cos(aa) * l, y - Math.sin(aa) * l); g.lineTo(x + Math.cos(aa) * l, y + Math.sin(aa) * l); g.stroke(); } }
  return c; })();
const frostTex = new THREE.CanvasTexture(FC); frostTex.colorSpace = THREE.SRGBColorSpace;
const frostPane = new THREE.Mesh(new THREE.PlaneGeometry(8, 14), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false, fog: false, color: 0x93a4c4 })); frostPane.position.set(OX, 8.5, 44.85); frostPane.rotation.y = Math.PI; frostPane.renderOrder = 8; scene.add(frostPane); specials.push(frostPane);
let _fk = -1;
const WIPE_C = [128, 238]; /* texture px of the wipe centre = world (0, 9.6 - (238/448 - 0.5)*14 ... ) */
function wipePt(k) { const a = k * 15.5, r = 8 + k * 50; return [WIPE_C[0] + Math.cos(a) * r * 1.1, WIPE_C[1] + Math.sin(a) * r * 0.95]; }
function drawFrost(k) { k = Math.round(k * 200) / 200; if (k === _fk) return; _fk = k; fctx.globalCompositeOperation = 'source-over'; fctx.clearRect(0, 0, 256, 448); fctx.drawImage(FBASE, 0, 0);
  fctx.globalCompositeOperation = 'destination-out'; fctx.lineCap = 'round'; fctx.lineJoin = 'round'; fctx.strokeStyle = 'rgba(0,0,0,1)'; fctx.lineWidth = 50; fctx.beginPath(); const n = Math.floor(k * 120); if (n > 0) for (let i = 0; i <= n; i++) { const p = wipePt(i / 120); if (i === 0) fctx.moveTo(p[0], p[1]); else fctx.lineTo(p[0], p[1]); } fctx.stroke();
  fctx.globalCompositeOperation = 'source-over'; frostTex.needsUpdate = true; }
function wipeWorld(k) { const p = wipePt(k); return Wv(-(p[0] / 256 - 0.5) * 8, 8.5 - (p[1] / 448 - 0.5) * 14, 44.5); }

// ---------- the little bedroom for "ties their beds to the floor" ----------
const bedroom = new THREE.Group(); bedroom.position.set(OX, 0, -300); scene.add(bedroom); specials.push(bedroom);
{ const wm = '#f1e3c8'; box(14, 0.2, 11, '#a8794a', 0, -0.1, 0, bedroom, { sharp: true }); box(14, 5, 0.3, wm, 0, 2.5, -5.5, bedroom, { sharp: true }); box(0.3, 5, 11, wm, -7, 2.5, 0, bedroom, { sharp: true }); box(0.3, 5, 11, wm, 7, 2.5, 0, bedroom, { sharp: true });
  box(2.2, 1.9, 0.12, '#3a5aa0', 0.3, 3.0, -5.3, bedroom, { sharp: true }); const wd = box(1.9, 1.6, 0.06, '#d8ecff', 0.3, 3.0, -5.22, bedroom, { sharp: true }); wd.material = new THREE.MeshStandardMaterial({ color: 0xd8ecff, emissive: 0xaad0ff, emissiveIntensity: 0.6 });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.8, 0.02, 0.6); bedroom.add(rug); }
const bedM = inst('bedDouble', 1); { const bb = new THREE.Box3().setFromObject(bedM); const sx = 3.4 / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); bedM.scale.setScalar(sx); bb.setFromObject(bedM); bedM.position.set(-(bb.max.x + bb.min.x) / 2 + 2.2, -bb.min.y + 0.02, -(bb.max.z + bb.min.z) / 2 - 0.9); bedroom.add(bedM); bedroom.userData.bed = bb.clone(); }
const strapM = new THREE.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.9 });
for (const z of [-1.9, -0.6]) { box(3.3, 0.1, 0.18, '#d9b36c', 2.2, 0.82, z, bedroom, { sharp: true }); for (const x of [0.62, 3.78]) { box(0.14, 0.86, 0.18, '#d9b36c', x, 0.42, z, bedroom, { sharp: true }); box(0.34, 0.1, 0.34, '#555a66', x, 0.06, z, bedroom, { sharp: true }); } }

// ---------- the giant bedroom (visible only in outside shots) ----------
const roomG = new THREE.Group(); roomG.position.set(OX, 0, 0); scene.add(roomG); specials.push(roomG);
const FL = -382;
function rb(w, h, d, col, x, y, z, o) { const m = box(w, h, d, col, x, y, z, roomG, { sharp: true, ...(o || {}) }); m.castShadow = false; m.receiveShadow = false; return m; }
function stripeTex(c1, c2, rep) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 128, 64); g.fillStyle = c2; g.fillRect(0, 0, 32, 64); g.fillRect(64, 0, 8, 64); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, 1); t.colorSpace = THREE.SRGBColorSpace; return t; }
{ const floor = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshStandardMaterial({ map: noiseTex('#b0824f', ['#a1743f', '#bb8e5a', '#9b6c3a'], 256, 30, 16), roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, FL, 0); roomG.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(5000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 36), roughness: 0.95 })); wall.position.set(0, FL + 1000, 850); wall.rotation.y = Math.PI; roomG.add(wall);
  const wallE = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 28), roughness: 0.95 })); wallE.position.set(1500, FL + 1000, 0); wallE.rotation.y = -Math.PI / 2; roomG.add(wallE);
  const wallW = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 28), roughness: 0.95 })); wallW.position.set(-1700, FL + 1000, 0); wallW.rotation.y = Math.PI / 2; roomG.add(wallW);
  const wallS = new THREE.Mesh(new THREE.PlaneGeometry(5000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 36), roughness: 0.95 })); wallS.position.set(0, FL + 1000, -2600); roomG.add(wallS);
  rb(5000, 60, 14, '#ffffff', 0, FL + 30, 842);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(520, 40), new THREE.MeshStandardMaterial({ color: 0xc0505a, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(80, FL + 1.5, -140); roomG.add(rug);
  const rug2 = new THREE.Mesh(new THREE.CircleGeometry(340, 40), new THREE.MeshStandardMaterial({ color: 0xf1e6cf, roughness: 1 })); rug2.rotation.x = -Math.PI / 2; rug2.position.set(80, FL + 2.2, -140); roomG.add(rug2); }
/* nightstand: z -180 .. 80, top at y -14 */
rb(480, 368, 260, '#8b5a2b', 0, -198, -50); rb(500, 14, 280, '#a06a35', 0, -21, -50);
rb(210, 112, 8, '#6f4521', -110, -90, -183); rb(210, 112, 8, '#6f4521', 110, -90, -183); rb(210, 112, 8, '#6f4521', -110, -220, -183); rb(210, 112, 8, '#6f4521', 110, -220, -183);
for (const [x, y] of [[-110, -90], [110, -90], [-110, -220], [110, -220]]) { const k = new THREE.Mesh(new THREE.SphereGeometry(10, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe5b94a, metalness: 0.6, roughness: 0.3 })); k.position.set(x, y, -192); roomG.add(k); }
/* the lamp: its shade is the sun (sunBall) */
{ const m = new THREE.MeshStandardMaterial({ color: 0xcfa24a, metalness: 0.5, roughness: 0.35 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(26, 30, 8, 24), m); b.position.set(SUNP[0], -10, SUNP[2]); roomG.add(b);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, SUNP[1] + 8, 12), m); s.position.set(SUNP[0], (SUNP[1] - 14) / 2 - 2, SUNP[2]); roomG.add(s);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(10, 8, 8, 16), m); cap.position.set(SUNP[0], SUNP[1] - 20, SUNP[2]); roomG.add(cap); }
/* the Christmas tree (a mountain next to the nightstand) */
const TREE = { x: 330, z: 580 };
{ const tg = new THREE.Group(); tg.position.set(TREE.x, FL, TREE.z); tg.scale.setScalar(0.72); roomG.add(tg);
  const gm = new THREE.MeshStandardMaterial({ color: 0x1f7a45, roughness: 0.85, flatShading: true }); const tk = new THREE.Mesh(new THREE.CylinderGeometry(34, 40, 200, 12), mat('#5a3a1e')); tk.position.set(0, 100, 0); tg.add(tk);
  const L = [[330, 520, 160], [270, 480, 480], [210, 420, 780], [150, 360, 1060], [95, 300, 1300]]; const tr = rng(77);
  for (const [r, h, y] of L) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), gm); c.position.set(0, y + h / 2, 0); tg.add(c); }
  const oc = [0xd62839, 0xf2c230, 0x2f80ed, 0xffffff, 0xe85d9b, 0x3ccf91]; const bm = oc.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.4 }));
  for (let i = 0; i < 70; i++) { const li = Math.floor(tr() * 5), [r, h, y] = L[li], u = 0.12 + tr() * 0.55, a = tr() * 6.28, rad = r * (1 - u) * 0.96; const o = new THREE.Mesh(new THREE.SphereGeometry(18 + tr() * 8, 10, 8), bm[i % 6]); o.position.set(Math.cos(a) * rad, y + u * h, Math.sin(a) * rad); tg.add(o); }
  const lm = [0xfff2b0, 0xff8a8a, 0x9ad0ff].map(c => new THREE.MeshBasicMaterial({ color: c, fog: false }));
  for (let i = 0; i < 90; i++) { const li = Math.floor(tr() * 5), [r, h, y] = L[li], u = 0.1 + tr() * 0.7, a = tr() * 6.28, rad = r * (1 - u); const o = new THREE.Mesh(new THREE.SphereGeometry(9, 6, 5), lm[i % 3]); o.position.set(Math.cos(a) * rad, y + u * h, Math.sin(a) * rad); tg.add(o); }
  const star = new THREE.Group(); const sm2 = new THREE.MeshBasicMaterial({ color: 0xffd84a, fog: false }); const s1 = new THREE.Mesh(new THREE.BoxGeometry(110, 110, 24), sm2), s2 = s1.clone(); s2.rotation.z = Math.PI / 4; star.add(s1, s2); star.position.set(0, 1640, 0); tg.add(star);
  const gc = [0xd62839, 0x2f80ed, 0xf2c230, 0x3ccf91, 0xe85d9b]; for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.6, g = new THREE.Group(); const s = 90 + tr() * 70; g.position.set(Math.cos(a) * 400 - 60, s / 2, -160 + Math.sin(a) * 330); const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ color: gc[i % 5], roughness: 0.5 })); g.add(b); const rb1 = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, 14), mat('#ffffff')); g.add(rb1); const rb2 = new THREE.Mesh(new THREE.BoxGeometry(14, s * 1.02, s * 1.02), mat('#ffffff')); g.add(rb2); tg.add(g); } }
/* the bed (right of the nightstand when you look north) with pillows */
rb(780, 110, 1050, '#6a4a2e', -740, FL + 55, 330); rb(760, 90, 1030, '#f4f0e8', -740, FL + 155, 330); rb(764, 60, 760, '#d65a5a', -740, FL + 210, 200); for (let i = 0; i < 6; i++) rb(764, 62, 70, '#ffffff', -740, FL + 211, -50 + i * 130);
rb(330, 70, 190, '#ffffff', -940, FL + 235, 700); rb(330, 70, 190, '#e9f1ff', -560, FL + 235, 700); rb(780, 560, 40, '#6a4a2e', -740, FL + 340, 835);
/* window with a snowy night and a moon */
{ const wx = -700, wy = FL + 980; rb(380, 460, 10, '#f4f4f4', wx, wy, 838); const sk = new THREE.Mesh(new THREE.PlaneGeometry(330, 410), new THREE.MeshBasicMaterial({ color: 0x1b2c66, fog: false })); sk.position.set(wx, wy, 832); sk.rotation.y = Math.PI; roomG.add(sk);
  const mo = new THREE.Mesh(new THREE.CircleGeometry(48, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); mo.position.set(wx + 60, wy + 90, 830); mo.rotation.y = Math.PI; roomG.add(mo);
  rb(8, 460, 12, '#f4f4f4', wx, wy, 830); rb(380, 8, 12, '#f4f4f4', wx, wy, 830); rb(110, 520, 24, '#ee8aa8', wx + 250, wy, 826); rb(110, 520, 24, '#ee8aa8', wx - 250, wy, 826); }
/* shelf with other snow globes */
function miniGlobe(kind) { const g = new THREE.Group(); const cols = ['#2f80ed', '#d62839', '#3ccf91', '#9b59b6']; const b = new THREE.Mesh(new THREE.CylinderGeometry(50, 52, 14, 28), new THREE.MeshStandardMaterial({ color: cols[kind % 4], roughness: 0.5 })); b.position.y = 7; g.add(b);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(44, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe4f2ff, transparent: true, opacity: 0.2, roughness: 0.03, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 14; g.add(gl);
  const gd = new THREE.Mesh(new THREE.CircleGeometry(43, 24), new THREE.MeshStandardMaterial({ color: kind === 1 ? 0x3d8fd6 : 0xf2f6ff, roughness: 0.9 })); gd.rotation.x = -Math.PI / 2; gd.position.y = 14.5; g.add(gd);
  const hc = ['#e8574a', '#f2c230', '#8fd0e8', '#f08fb0']; const addHouse = (x, z, w, h, c) => { const hb = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat(c)); hb.position.set(x, 14.5 + h / 2, z); g.add(hb); const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.85, h * 0.6, 4), mat('#6a3d2a')); rf.rotation.y = Math.PI / 4; rf.position.set(x, 14.5 + h + h * 0.3, z); g.add(rf); };
  const addTree = (x, z, s) => { const c = new THREE.Mesh(new THREE.ConeGeometry(7 * s, 24 * s, 8), mat('#1f6b3a')); c.position.set(x, 14.5 + 12 * s, z); g.add(c); };
  if (kind === 1) { const lh = new THREE.Mesh(new THREE.CylinderGeometry(5, 8, 36, 10), mat('#ffffff')); lh.position.set(0, 14.5 + 18, 0); g.add(lh); const top = new THREE.Mesh(new THREE.ConeGeometry(7, 9, 10), mat('#d62839')); top.position.set(0, 14.5 + 40, 0); g.add(top); addTree(-22, 10, 0.9); }
  else if (kind === 2) { for (let i = 0; i < 5; i++) addTree(-24 + i * 12, (i % 2) * 14 - 7, 1 + (i % 3) * 0.2); addHouse(10, -14, 12, 12, '#f2c230'); }
  else { addHouse(-14, 0, 14, 14, hc[kind % 4]); addHouse(12, -6, 12, 11, hc[(kind + 1) % 4]); addTree(2, 18, 1); addTree(-20, -18, 0.8); }
  return g; }
const SHELF_Y = 40, SHELF = [];
{ rb(620, 16, 90, '#8b5a2b', -150, SHELF_Y - 8, 790); rb(30, 70, 70, '#6f4521', -400, SHELF_Y - 51, 800); rb(30, 70, 70, '#6f4521', 100, SHELF_Y - 51, 800);
  for (let i = 0; i < 4; i++) { const m = miniGlobe(i); m.position.set(-330 + i * 125, SHELF_Y, 790); roomG.add(m); SHELF.push(m); } }
/* shimmer of the glass globe on the nightstand: a soft glow so it reads as lit */
const globeGlow = new THREE.PointLight(0xfff0d0, 0, 0, 2); scene.add(globeGlow);
const fillL = new THREE.PointLight(0xfff2cc, 0, 0, 2); scene.add(fillL);
const lampL = new THREE.PointLight(0xffd9a0, 0, 0, 2); scene.add(lampL);
function mayaHands(open, lift) { /* pose Maya; open 0 = arms raised away, 1 = holding; returns nothing, sets GLO from the real hands */
  const s = 217; place(maya, 0, -230 - 24 * (1 - open), 140 + 70 * (1 - open), Math.PI, s);
  maya.g.updateMatrixWorld(true);
  const tgt = (sd) => { const base = [sd * (74 + 90 * (1 - open)), 22 + lift + 230 * (1 - open), 0 - 20 * lift / 70 - 40 * (1 - open)]; return Wv(base[0], base[1], base[2]); };
  /* viewed from outside, Maya's own left arm is at world +x */
  aimArm(maya, maya.armL, tgt(+1), new THREE.Vector3(-1, 0.15 * (1 - open), 0)); aimArm(maya, maya.armR, tgt(-1), new THREE.Vector3(1, 0.15 * (1 - open), 0));
  for (const arm of [maya.armL, maya.armR]) for (const f of arm.userData.fingers) f.rotation.x = -lerp(0.0, 0.95, sm(0.55, 1, open));
  const hL = handAt(maya, maya.armL, new THREE.Vector3()), hR = handAt(maya, maya.armR, new THREE.Vector3());
  const my = (hL.y + hR.y) / 2, mz = (hL.z + hR.z) / 2;
  glo(lift, -0.3 * lift);
  maya.headG.rotation.x = 0.22; maya.headG.rotation.y = 0; maya.hips.rotation.x = 0.0; }

/* the hands come down over the dome (palms down, fingers open), then slide to the sides and grip: b 0 = above, 1 = gripping */
function reachPos(t) { const a = ease(LT(t, 73.3, 74.8)), b = ease(LT(t, 74.9, 76.2)); return LERP3(LERP3([164, 300, -40], [24, 110, -12], a), [74, 22, 0], b); }
function mayaReach(t) { const a = ease(LT(t, 73.3, 74.8)), b = ease(LT(t, 74.9, 76.2)); const A = [164, 300, -40], B = [24, 110, -12], Cc = [74, 22, 0];
  place(maya, 0, -230, 140, Math.PI, 217); glo(0, 0);
  for (const sd of [1, -1]) { const p = LERP3(LERP3(A, B, a), Cc, b); const pal = new THREE.Vector3(-sd * b, -(1 - b), 0).normalize(); aimArm(maya, sd > 0 ? maya.armL : maya.armR, Wv(sd * p[0], p[1], p[2]), pal); }
  for (const arm of [maya.armL, maya.armR]) for (const f of arm.userData.fingers) f.rotation.x = -lerp(0.05, 0.95, b);
  maya.headG.rotation.x = 0.22; maya.headG.rotation.y = 0; }

/* debug helper for the bed */
// ---------- per-frame reset, post, helpers shared by shots ----------
const _cp = new THREE.Vector3(), _wp = new THREE.Vector3();
let POV = 0; /* 0..1: how much of the frosty frame border shows in 2D (1 = tiny hole, 0 = none) */
let POVR = 0.9, POVY = 0.46;
function frameReset(t) {
  glo(0, 0); FLASH = 0; POV = 0; SUNK = 1; fx; sun.shadow.camera.far = 220;
  for (const h of HSE) { h.rotation.set(0, h.userData.ry, 0); h.visible = true; }
  fillL.intensity = 0; lampL.intensity = 0; globeGlow.intensity = 0; sunBall.visible = true; sunHalo.visible = true; sunHalo.scale.set(150, 150, 1); sunHalo.material.opacity = 1;
  dome.visible = true; groundM.visible = true; letterA.visible = false; scene.fog.near = 60; scene.fog.far = 300; HANDHELD = 1;
}
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld(); baseG.visible = roomG.visible;
  sunBall.material.color.setRGB(lerp(0.16, 1, SUNK), lerp(0.16, 0.94, SUNK), lerp(0.2, 0.7, SUNK)); sunHalo.material.opacity *= SUNK;
  for (const c of chars) { if (!c.g.visible || c === maya) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.1) c.g.visible = false; }
  /* mid-air lights ride with the camera */
  if (fillL.intensity > 0 && fillL.userData.near) { fillL.position.copy(camera.position).add(fillL.userData.near); }
}
function postDraw(t) { camera.updateMatrixWorld();
  if (POV > 0) drawPOV(POV);
  if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
/* the frosted window frame around the "outside" shots: a frosty border that melts back as the wipe grows */
const POVC = document.createElement('canvas'); POVC.width = W; POVC.height = H; const pctx = POVC.getContext('2d');
function drawPOV(k) { pctx.globalCompositeOperation = 'source-over'; pctx.clearRect(0, 0, W, H); pctx.drawImage(FBASE, 0, 0, W, H);
  pctx.globalCompositeOperation = 'destination-out'; const cx = W / 2, cy = H * POVY, rx = W * 0.62, ry = H * 0.5; const sc = lerp(0.3, 1, 1 - k * 0.0);
  pctx.save(); pctx.translate(cx, cy); pctx.scale(1, (ry / rx) * 1.0); const g = pctx.createRadialGradient(0, 0, rx * POVR * 0.6, 0, 0, rx * POVR); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.72, 'rgba(0,0,0,0.95)'); g.addColorStop(1, 'rgba(0,0,0,0)'); pctx.fillStyle = g; pctx.beginPath(); pctx.arc(0, 0, rx, 0, 7); pctx.fill(); pctx.restore();
  pctx.globalCompositeOperation = 'source-over'; ctx.drawImage(POVC, 0, 0); }

/* snow near the lens crosses faces: after fx.update fills the instance pools, zero every dot near the camera and cap dot size (ep27 recipe) */
{ const _fu = fx.update; let DOTM = null;
  fx.update = function (t) { _fu.call(fx, t);
    if (!DOTM) DOTM = scene.children.filter((o) => o.isInstancedMesh && o.material && o.material.alphaTest === 0.4 && o.geometry.type === 'PlaneGeometry');
    camera.updateMatrixWorld(); const cp = camera.position; const cull = Math.min(8, cp.distanceTo(look) + 0.5), c2 = cull * cull, foc = (H / 2) / Math.tan(camera.fov * Math.PI / 360);
    for (const m of DOTM) { if (!m.visible) continue; let ch = false; const a = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) { const o = i * 16; const dx = a[o + 12] - cp.x, dy = a[o + 13] - cp.y, dz = a[o + 14] - cp.z; const d2 = dx * dx + dy * dy + dz * dz; if (d2 < c2) { for (let k = 0; k < 12; k++) a[o + k] = 0; ch = true; } else { const sx = Math.hypot(a[o], a[o + 1], a[o + 2]), px = sx * foc / Math.sqrt(d2); if (px > 16) { const f = 16 / px; for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) a[o + k] *= f; ch = true; } } }
      if (ch) m.instanceMatrix.needsUpdate = true; } }; }

// ---------- shared scene pieces ----------
function snowTown(k, focus, dens = 1) { mood(k, focus); fx.weather('snow', { density: dens, wind: [0.6, 0.2] }); }
function quake(t, amp, lean = 0) { HSE.forEach((h, i) => { const s = i % 2 ? 1 : -1; h.rotation.z = amp * (0.05 * Math.sin(t * 17 + i * 1.9) + lean * s * 0.9); h.rotation.x = amp * 0.04 * Math.sin(t * 13 + i * 2.7); h.position.y = hillY(h.position.z) + amp * 0.07 * Math.abs(Math.sin(t * 15 + i)); }); }
function wobble(c, t, a) { c.g.position.x += Math.sin(t * 31) * 0.03 * a; c.g.position.z += Math.sin(t * 27 + 1) * 0.03 * a; c.hips.rotation.z += Math.sin(t * 23) * 0.06 * a; }
function standNora(c, x, z, ry, s = KID) { return place(c, x, hillY(z), z, ry, s); }
function ruler(c, k = 1.25, side = 'R', z = 0.15) { /* ruler held upright: arm pitched forward by k, the ruler turned back by k */ const r = holdRuler(c, side); (side === 'R' ? c.armR : c.armL).rotation.set(-k, 0, side === 'R' ? z : -z); r.rotation.x = k; return r; }

const wallOn = () => { frostBand.visible = true; frostBand.userData.streaks.visible = true; glints.visible = true; };
/* warm night: dark sky, the town windows lit, everything lit by the bedside lamp (outside and inside shots after the reveal) */
function warm(focus = [0, 0, 0]) { mood(1, focus); hemi.color.set(0xffe4c8); hemi.groundColor.set(0x6a5a60); hemi.intensity = 1.45; sun.color.set(0xffdcb0); sun.intensity = 1.2; camKey.intensity = 1.1; camKey.color.set(0xfff0dc); SUNK = 1; scene.fog.near = 2500; scene.fog.far = 9000; BLOOM = 1; stars.visible = false; }
const lookZ = (c, t, k = 0.4) => { c.headG.rotation.x = k; };
// ===================== the shots (part 1: hook to the wall) =====================
const PUNCH = [];
const HK = { p: [-30.0, 1.62, -0.9], l: [-24.2, 1.36, 0.4], fov: 42 };
const hookCam = (u, t) => CM(HK.p, [HK.p[0] + 1.4, HK.p[1] + 0.04, HK.p[2] + 0.1], HK.l, HK.l, u, HK.fov);
function hookScene(t) { snowTown(0, [-20, 0, 0]); standNora(nora, -24.6, 0.4, -1.62); nora.setExpr('smile'); ruler(nora, 0.9, 'R', 0.25); idle(nora, t, 1); nora.armL.rotation.z = -0.15;
  nora.headG.rotation.y = 0.12; }
const SHOTS1 = [
  /* 1. hook: Nora measuring the snow in the snowy town 0-2.4 */
  { s: 0, e: 2.4, f(lt, u, t) { HANDHELD = sm(0, 0.9, t); hookScene(t); hookCam(ease(u * 0.55), t); } },
  /* 2. the whole world shakes (shakes @ 4.84) 2.4-5.96 */
  { s: 2.4, e: 5.96, f(lt, u, t) { snowTown(0, [-14, 0, 0]); const amp = sm(4.7, 5.0, t); quake(t, amp * 0.9, 0);
      standNora(nora, -27.5, -1.6, -1.5); nora.setExpr(t > 4.84 ? 'shock' : 'smile'); wobble(nora, t, amp); nora.armL.rotation.z = -0.5 * amp; nora.armR.rotation.z = 0.5 * amp;
      place(baker, -25.5, 0, 1.3, -1.4); baker.setExpr(t > 4.84 ? 'nervous' : 'smile'); wobble(baker, t, amp); baker.armR.rotation.z = 0.6 * amp; baker.armL.rotation.z = -0.6 * amp;
      place(mayor, -22.5, 0, -0.4, -1.45); mayor.setExpr(t > 4.84 ? 'shock' : 'smile'); wobble(mayor, t, amp); mayor.armL.rotation.set(-2.6 * amp, 0, -0.1);
      fx.shake(4.84, 0.5, 1.1); for (const [x, z] of [[-12, -9], [-4, 9], [6, -9]]) fx.impact(4.9, Wv(x, 0.2, z), { kind: 'dust', size: 1.2 });
      CM([-33.5, 1.9, -0.3], [-31.5, 2.0, -0.2], [-12, 3.4, 0.3], [-12, 3.4, 0.3], u, 50); } },
  /* 3. houses tilt 5.96-7.1 */
  { s: 5.96, e: 7.1, f(lt, u, t) { snowTown(0, [-14, 0, 8]); quake(t, 1, sm(6.1, 6.6, t) * 0.3); fx.shake(6.2, 0.35, 0.8);
      CM([-25, 1.9, -3.6], [-19, 2.2, -3.6], [-10, 3.4, 12.5], [-8, 3.4, 12.5], u, 52); } },
  /* 4. snow flies up 7.1-8.9 */
  { s: 7.1, e: 8.9, f(lt, u, t) { snowTown(0, [-12, 0, 4]); quake(t, 0.7, 0.1); upSnowAt(t, 7.3, -12, 3, 9, 0); fx.shake(7.3, 0.3, 1.0); for (const [x, z] of [[-14, 2], [-9, 5], [-12, -2]]) fx.impact(7.3, Wv(x, 0.1, z), { kind: 'dust', size: 1.0 });
      CM([-21, 0.7, -1.5], [-18, 0.9, -1.5], [-11, 3.2, 5], [-11, 5, 5], u, 58); } },
  /* 5. everyone ties their beds to the floor 8.9-11.22 */
  { s: 8.9, e: 11.22, f(lt, u, t) { mood(0, [0, 0, -300]); bedroom.visible = true; const pull = sm(9.4, 10.5, t);
      place(grandpa, 4.9, 0, -300 - 1.25, -Math.PI / 2 - 0.15, 1); grandpa.setExpr(pull > 0.2 ? 'strain' : 'smile'); grandpa.hips.rotation.x = -0.18 * pull; grandpa.g.updateMatrixWorld(true);
      grandpa.armL.rotation.set(-1.0 * (0.4 + 0.6 * pull), 0, -0.12); grandpa.armR.rotation.set(-1.0 * (0.4 + 0.6 * pull), 0, 0.12); wobble(grandpa, t, 0.3 * pull);
      CM([-1.6, 2.2, -297.0], [-1.0, 2.2, -297.4], [3.0, 0.8, -301.2], [3.2, 0.85, -301.2], u, 54); } },
];
// ===================== part 2: grown-ups, Nora, the wall, three clues =====================
const SHOTS2 = [
  /* 6. grown-ups shrug 11.22-14.34 */
  { s: 11.22, e: 14.34, f(lt, u, t) { snowTown(0, [-2, 0, 0]); quake(t, 0.35, 0.05 * Math.sin(t * 3)); const sh = sm(12.4, 13.0, t) * (1 - sm(14.0, 14.3, t)); const w = sm(13.2, 13.8, t);
      place(baker, -1.5, 0, 0.95, -1.45, 1); baker.setExpr(w > 0.5 ? 'smug' : 'smile'); baker.armL.rotation.set(-0.5 * sh, 0, -0.9 * sh); baker.armR.rotation.set(-0.5 * sh, 0, 0.9 * sh); baker.headG.rotation.z = 0.15 * sh; baker.hips.position.y += 0.05 * sh; idle(baker, t, 0.5);
      place(mayor, -1.9, 0, -0.95, -1.7, 1); mayor.setExpr(w > 0.5 ? 'smug' : 'smile'); mayor.armL.rotation.set(-0.5 * sh, 0, -0.9 * sh); mayor.armR.rotation.set(-0.5 * sh, 0, 0.9 * sh); mayor.headG.rotation.z = -0.15 * sh; mayor.hips.position.y += 0.05 * sh; idle(mayor, t, 0.5, 2);
      CM([-10.5, 1.6, 0.0], [-9.5, 1.65, 0.0], [-1.7, 1.28, 0.0], [-1.7, 1.28, 0.0], u, 40); } },
  /* 7. I'm Nora, the snow measurer 14.34-17.47 */
  { s: 14.34, e: 17.47, f(lt, u, t) { snowTown(0, [-3, 0, 0.3]); standNora(nora, -3, 0.3, -1.45); nora.setExpr(t > 16.6 ? 'happy' : 'smile'); ruler(nora, 0.25, 'R', 0.55); nora.armL.rotation.z = -0.2; idle(nora, t, 1); nora.headG.rotation.z += 0.08;
      CM([-6.6, 1.55, -0.4], [-6.1, 1.55, -0.3], [-3, 1.19, 0.3], [-3, 1.19, 0.3], u, 40); } },
  /* 8. climbing the north hill with my ruler 17.47-20.66 */
  { s: 17.47, e: 20.66, f(lt, u, t) { snowTown(0, [7, 0, 28]); const z = lerp(20.5, 33.5, ease(LT(t, 17.5, 20.5))); const ph = (z - 20.5) / STRIDE * Math.PI * 2 * 1.4;
      place(nora, 7, hillY(z), z, 0, KID); walk(nora, ph, 0.55); nora.hips.rotation.x = 0.12; nora.setExpr('smile'); ruler(nora, 0.2, 'R', 0.5); nora.armL.rotation.x = Math.sin(ph) * 0.4;
      CM([2.4, hillY(z - 2) + 1.5, z - 3.6], [2.4, hillY(z - 2) + 1.5, z - 3.6], [7, hillY(z) + 1.3, z + 0.3], [7, hillY(z) + 1.3, z + 0.3], 0, 46); } },
  /* 9. the snow stops at the same place 20.66-24.29 */
  { s: 20.66, e: 24.29, f(lt, u, t) { snowTown(0, [3, 6, 40]); wallOn(); const dig = sm(21.4, 22.2, t);
      standNora(nora, 3.6, 41.2, 0.25, KID); nora.hips.rotation.x = 0.42 * dig; nora.hips.position.y -= 0.12 * dig; nora.armR.rotation.x = -0.9 * dig - 0.3; nora.armL.rotation.x = -0.4 * dig; nora.headG.rotation.x = 0.35 * dig; nora.setExpr('smile'); idle(nora, t, 0.6);
      rulerStuck.visible = true; rulerStuck.position.set(OX + 4.9, hillY(43.6) + 0.35, 43.4); rulerStuck.rotation.set(0, 0.5, 0);
      CM([-5.5, 7.3, 38.0], [-4.5, 7.4, 38.6], [4.6, 7.3, 44.2], [5.6, 7.4, 44.6], u, 44); } },
  /* 10. an invisible wall, you can see the sky through it 24.29-27.0 */
  { s: 24.29, e: 27.0, f(lt, u, t) { snowTown(0, [0, 6, 44]); wallOn(); const reach = sm(25.4, 26.1, t);
      standNora(nora, 0, 43.9, 0, KID); nora.armR.rotation.x = -1.45 * reach; nora.armR.rotation.z = 0.05; nora.armL.rotation.x = -0.3; nora.setExpr(reach > 0.5 ? 'shock' : 'smile'); nora.headG.rotation.x = -0.12 * reach; idle(nora, t, 0.4);
      fx.rings(26.05, Wv(0.1, 7.55, 45.3), { size: 0.9, color: '#d8f0ff', n: 4 });
      CM([-4.4, 8.3, 43.0], [-3.8, 8.35, 43.2], [0.5, 7.5, 45.0], [0.9, 7.8, 46.0], u, 46); } },
  /* 11. can't walk through it 27.0-29.41 */
  { s: 27.0, e: 29.41, f(lt, u, t) { snowTown(0, [0, 6, 44]); wallOn(); const ph = t * 7.5;
      standNora(nora, 0, 43.9, 0, KID); walk(nora, ph, 0.5); nora.hips.rotation.x = 0.28; nora.armL.rotation.x = -1.2; nora.armR.rotation.x = -1.2; nora.setExpr(t > 28.0 ? 'strain' : 'nervous'); nora.g.position.z += 0.07 * Math.sin(ph * 1.2);
      fx.rings(27.6, Wv(0.2, 7.6, 45.3), { size: 0.7, color: '#d8f0ff', n: 3 }); fx.rings(28.9, Wv(-0.4, 7.4, 45.3), { size: 0.7, color: '#d8f0ff', n: 3 });
      CM([-4.6, 8.3, 41.5], [-4.3, 8.3, 41.8], [0.3, 7.5, 44.5], [0.3, 7.5, 44.5], u, 46); } },
  /* 12. Grandpa says never touch it 29.41-31.96 */
  { s: 29.41, e: 31.96, f(lt, u, t) { snowTown(0, [-3, 0, 0]); place(grandpa, -3, 0, 0, -1.5, 1); const w = sm(30.2, 30.6, t); grandpa.setExpr('deadpan'); grandpa.armR.rotation.set(-1.35 * w, 0, 0.15 + Math.sin(t * 10) * 0.22 * w); grandpa.armL.rotation.z = -0.1; idle(grandpa, t, 0.5);
      CM([-7.4, 1.8, 0.2], [-6.9, 1.8, 0.2], [-3, 1.58, 0], [-3, 1.58, 0], u, 40); } },
  /* 13. three strange things 31.96-35.58 */
  { s: 31.96, e: 35.58, f(lt, u, t) { snowTown(0, [-3, 0, 0.3]); standNora(nora, -3, 0.3, -1.5, KID); nora.setExpr(t > 33.3 ? 'nervous' : 'smile'); nora.headG.rotation.z = 0.12 * sm(32.5, 33.2, t); nora.armR.rotation.set(-0.9, 0, 0.3); idle(nora, t, 0.6);
      for (const [q, x] of [[33.15, -1], [33.75, 0], [34.35, 1]]) fx.pop(q, '?', Wv(-3, 2.2, 0.3 + x * 0.32), { size: 0.7, color: '#ffd23f', color2: '#ff8a3d', text: '#222', life: 1.0, lines: false });
      CM([-6.6, 1.55, -0.2], [-6.0, 1.55, -0.1], [-3, 1.19, 0.3], [-3, 1.19, 0.3], u, 40); } },
  /* 14. one, our sun never moves 35.58-38.04 */
  { s: 35.58, e: 38.04, f(lt, u, t) { snowTown(0, [8, 0, 0]); const p = sm(36.2, 36.8, t); standNora(nora, 8, 0, yawTo(8, 0, 1.5, -4) + 0.3, KID); nora.armR.rotation.set(-2.9 * p, 0, -0.35 * p); nora.setExpr('smile'); nora.headG.rotation.x = -0.3 * p; idle(nora, t, 0.4);
      CM([1.5, 0.8, -4.2], [1.9, 0.85, -4.2], [18.5, 4.6, 3.2], [19.5, 5.0, 3.6], u, 54); } },
  /* 15. a giant gold letter under the snow 38.04-40.4 */
  { s: 38.04, e: 40.4, f(lt, u, t) { snowTown(0, [12, 2, 32]); letterA.visible = true; const dg = Math.sin(t * 9); standNora(nora, 10.6, 31.6, yawTo(10.6, 31.6, 14, 33), KID); nora.hips.rotation.x = 0.55; nora.armL.rotation.x = -1.0 + 0.5 * dg; nora.armR.rotation.x = -1.0 - 0.5 * dg; nora.setExpr('smile'); nora.headG.rotation.x = 0.2;
      for (let k = 0; k < 5; k++) fx.dust(38.4 + k * 0.4, Wv(11.6, hillY(32) + 0.3, 32.2), { size: 0.35 });
      CM([5.5, hillY(26) + 2.4, 23.5], [6.5, hillY(26) + 2.6, 24.5], [12.3, hillY(32) + 1.7, 32.5], [12.8, hillY(32) + 1.9, 32.6], u, 48); } },
  /* 16. taller than me 40.4-43.07 */
  { s: 40.4, e: 43.07, f(lt, u, t) { snowTown(0, [12, 2, 32]); letterA.visible = true; standNora(nora, 9.7, 30.6, yawTo(9.7, 30.6, 12, 32), KID); const up = sm(41.9, 42.5, t); nora.armR.rotation.set(-3.0 * up, 0, -0.2); nora.setExpr(up > 0.5 ? 'shock' : 'smile'); nora.headG.rotation.x = -0.35 * sm(40.5, 41.3, t); idle(nora, t, 0.4);
      CM([4.3, hillY(27) + 0.5, 24.0], [5.3, hillY(27) + 0.7, 24.6], [11.6, hillY(31) + 2.0, 32.0], [11.9, hillY(31) + 2.4, 32.2], u, 50); } },
];
// ===================== part 3: dark sky, the glass, outside =====================
const NIGHTK = t => 0.55 * sm(43.9, 45.9, t) + 0.45 * sm(46.0, 47.4, t);
const SHOTS3 = [
  /* 17. the night before Christmas Eve 43.07-45.8 */
  { s: 43.07, e: 45.8, f(lt, u, t) { const k = NIGHTK(t); snowTown(k, [0, 0, 0]); placeG(nora, 0, 0, -0.8, Math.PI / 2, KID); placeG(sam, 0, 0, 0.7, Math.PI / 2, SAMK); for (const c of [nora, sam]) { c.headG.rotation.x = -0.35 * sm(43.8, 44.6, t); idle(c, t, 0.5, c === sam ? 2 : 0); } nora.setExpr('smile'); sam.setExpr('smile');
      CM([-5.2, 1.3, 0.2], [-4.4, 1.35, 0.2], [3, 3.0, 0], [3, 3.2, 0], u, 52); } },
  /* 18. the whole sky went dark 45.8-47.87 */
  { s: 45.8, e: 47.87, f(lt, u, t) { const k = NIGHTK(t); snowTown(k, [0, 0, 0]); placeG(nora, 0, 0, -0.62, Math.PI / 2, KID); placeG(sam, 0, 0, 0.58, Math.PI / 2, SAMK); nora.headG.rotation.x = -0.45; sam.headG.rotation.x = -0.45; nora.setExpr(t > 46.9 ? 'shock' : 'nervous'); sam.setExpr(t > 46.9 ? 'shock' : 'nervous'); idle(nora, t, 0.4); idle(sam, t, 0.4, 2);
      CM([4.2, 1.15, 0.0], [3.5, 1.2, 0.0], [0, 1.3, 0], [0, 1.3, 0], u, 46); } },
  /* 19. Sam and I took a flashlight to the wall 47.87-50.77 */
  { s: 47.87, e: 50.77, f(lt, u, t) { snowTown(1, [0, 3, 36]); const z = lerp(28.5, 40.5, ease(LT(t, 47.9, 50.6))); const ph = (z - 28.5) / STRIDE * Math.PI * 2 * 1.3;
      place(nora, 0.7, hillY(z), z, 0, KID); walk(nora, ph, 0.5); const f = holdFlash(nora, 'R'); nora.armR.rotation.x = -1.1; f.rotation.x = 1.1; nora.armL.rotation.x = Math.sin(ph) * 0.3; nora.setExpr('smile');
      place(sam, -0.3, hillY(z - 1.1), z - 1.1, 0, SAMK); walk(sam, ph + 1, 0.5); sam.setExpr('smile');
      fillL.intensity = 22; fillL.position.set(OX + 1.0, hillY(z) + 2.2, z + 3.2);
      CM([-6.2, hillY(z) + 1.4, z - 0.2], [-6.2, hillY(z) + 1.4, z - 0.2], [0.2, hillY(z) + 1.25, z - 0.3], [0.2, hillY(z) + 1.25, z - 0.3], 0, 46); } },
  /* 20. cold and smooth, like glass 50.77-54.18 */
  { s: 50.77, e: 54.18, f(lt, u, t) { snowTown(1, [0, 6, 43]); wallOn(); frostPane.visible = true; drawFrost(0); standNora(nora, 0, 44.15, 0, KID); nora.armR.rotation.set(-1.5, 0, -0.12); nora.setExpr(t > 52.6 ? 'happy' : 'nervous'); nora.headG.rotation.y = 0.1; idle(nora, t, 0.25); nora.armR.rotation.x = -1.5; nora.armR.rotation.z = -0.12;
      standNora(sam, -1.5, 43.7, 0.25, SAMK); sam.setExpr('smile'); sam.headG.rotation.y = -0.1; idle(sam, t, 0.4, 2); BLOOM = 0.4;
      fillL.intensity = 12; fillL.position.set(OX + 2.5, 10, 41.5); fx.puff(51.4, Wv(0.3, 8.1, 44.0), { size: 0.3, colors: ['#ffffff', '#dfeeff'], n: 8, life: 1.2 }); fx.puff(53.0, Wv(0.3, 8.1, 44.0), { size: 0.3, colors: ['#ffffff', '#dfeeff'], n: 8, life: 1.2 });
      CM([3.4, 8.3, 41.6], [3.0, 8.3, 41.9], [0.2, 7.9, 44.5], [0.2, 7.9, 44.5], u, 40); } },
  /* 21. Sam wiped away the frost 54.18-57.1 */
  { s: 54.18, e: 57.1, f(lt, u, t) { snowTown(1, [0, 6, 43]); wallOn(); roomG.visible = true; frostPane.visible = true; const k = ease(LT(t, 54.5, 56.5)); drawFrost(k);
      standNora(sam, 0.2, 43.9, 0, SAMK); sam.setExpr('smile'); const wp = wipeWorld(k); sam.armR.rotation.x = 0; sam.g.updateMatrixWorld(true); aimArm(sam, sam.armR, wp); sam.headG.rotation.y = -0.9; sam.headG.rotation.x = 0.05; BLOOM = 0.4;
      standNora(nora, 1.9, 43.5, -0.2, KID); nora.setExpr('shock'); nora.headG.rotation.y = -0.2; idle(nora, t, 0.4);
      fillL.intensity = 12; fillL.position.set(OX - 2.0, 10, 41.0); lampL.intensity = 40 * sm(55.0, 56.6, t); lampL.position.set(OX + 0.2, 8.6, 47.0);
      CM([-3.4, 8.1, 41.6], [-3.0, 8.1, 42.0], [0.3, 7.9, 44.4], [0.3, 7.9, 44.4], u, 38); } },
  /* 22. a giant bedroom 57.1-59.28 */
  { s: 57.1, e: 59.28, f(lt, u, t) { roomMood(); roomG.visible = true; fx.weather('snow', { density: 0.5 }); POV = 1; POVR = 0.9 + 0.12 * sm(57.1, 58.4, t); DOF = 0.5;
      CM([0.5, 8.4, 40.0], [0.2, 8.6, 41.5], [-40, 20, 700], [-130, 60, 700], u, 56); } },
  /* 23. a Christmas tree as tall as a mountain 59.28-62.22 */
  { s: 59.28, e: 62.22, f(lt, u, t) { roomMood(); roomG.visible = true; POV = 1; POVR = 1.0; DOF = 0.4;
      CM([-2, 8.5, 38], [3, 8.5, 40], [300, 20, 560], [330, 800, 580], u, 62); } },
  /* 24. our sun was a giant bedside lamp 62.22-64.67 */
  { s: 62.22, e: 64.67, f(lt, u, t) { roomMood(); roomG.visible = true; POV = 1; POVR = 1.0; DOF = 0.4; lampL.intensity = 0;
      CM([22, 9, 6], [28, 9.5, 10], [190, 30, 38], [190, 66, 40], u, 54); } },
  /* 25. more tiny towns on a shelf 64.67-69.2 */
  { s: 64.67, e: 69.2, f(lt, u, t) { roomMood(); roomG.visible = true; POV = 1; POVR = 1.0; DOF = 0.4;
      CM([-4, 9, 40], [-8, 9, 41], [-330, 70, 790], [-30, 70, 790], u, 40); } },
  /* 26a. the gold letter 69.2-70.9 */
  { s: 69.2, e: 70.9, f(lt, u, t) { snowTown(1, [12, 2, 32]); letterA.visible = true; placeG(nora, 10.0, 0, 30.2, yawTo(10, 30.2, 14, 33), KID); placeG(sam, 11.3, 0, 29.4, yawTo(11.3, 29.4, 14, 33), SAMK); nora.setExpr('smile'); sam.setExpr('smile');
      nora.position; const f = holdFlash(nora, 'R'); nora.armR.rotation.x = -1.2; f.rotation.x = 1.2; f.rotation.y = 0.35; fillL.intensity = 35; fillL.position.set(OX + 11, hillY(31) + 2.8, 29.8);
      place(nora, 10.0, hillY(30.2), 30.2, yawTo(10, 30.2, 14, 33), KID); place(sam, 11.3, hillY(29.4), 29.4, yawTo(11.3, 29.4, 14, 33), SAMK);
      CM([4.5, hillY(26) + 1.7, 24.5], [5.5, hillY(26) + 1.9, 25.0], [12.3, hillY(32) + 1.4, 32], [12.6, hillY(32) + 1.6, 32.3], u, 48); } },
  /* 26b. the name painted on the bottom of our world 70.9-73.28 */
  { s: 70.9, e: 73.28, f(lt, u, t) { roomMood(); roomG.visible = true; DOF = 0.7; BLOOM = 0.5; glints.visible = false; sunHalo.visible = false;
      CM([0, -4.5, -128], [0, -4.8, -112], [0, -6.5, -54], [0, -6.5, -54], u, 42); fillL.intensity = 0; } },
];
// ===================== part 4: the hand, the lift, the reveal, Grandpa =====================
const LIFT = t => 40 * ease(LT(t, 76.4, 78.3));
function lifted(t, op = 1) { warm(); roomG.visible = true; mayaHands(op, op >= 1 ? LIFT(t) : 0); sunHalo.visible = true; }
const SHOTS4 = [
  /* 27. a giant hand reached for us 73.28-76.05 */
  { s: 73.28, e: 76.05, f(lt, u, t) { warm(); roomG.visible = true; mayaReach(t); maya.setExpr('smile'); glints.visible = true; swirlAt(t, 0.3); fx.shake(74.9, 0.25, 0.6);
      place(nora, 8, hillY(4), 4, -2.3, KID); place(sam, 9.5, hillY(-3), -3, -2.0, SAMK); nora.headG.rotation.x = -0.5; sam.headG.rotation.x = -0.5; nora.setExpr('shock'); sam.setExpr('shock'); idle(nora, t, 0.4); idle(sam, t, 0.4, 2);
      { const rp = reachPos(t); cam(WA([-6, 5.0, 8]), WA([-5, 5.5, 8]), WA([rp[0] * 0.85, rp[1] * 0.85 + 4, rp[2]]), WA([rp[0] * 0.85, rp[1] * 0.85 + 4, rp[2]]), u, 64); } } },
  /* 28. it lifted our whole town 76.05-77.4 */
  { s: 76.05, e: 77.4, f(lt, u, t) { warm(); roomG.visible = true; if (t < 76.25) mayaReach(t); else mayaHands(1, LIFT(t)); maya.setExpr('smile'); glints.visible = true; swirlAt(t, 1.3);
      placeG(nora, 8, hillY(4), 4, -2.3, KID); placeG(sam, 9.5, hillY(-3), -3, -2.0, SAMK); nora.headG.rotation.x = -0.4; sam.headG.rotation.x = -0.4; nora.setExpr('shock'); sam.setExpr('happy'); idle(nora, t, 0.5); idle(sam, t, 0.5, 2);
      CMG([-14, 6, 6], [-16, 7, 6], [52, 26, 2], [62, 32, 0], u, 66, 0.03, t); } },
  /* 29. the reveal: pull out through the glass 77.4-78.5 */
  { s: 77.4, e: 78.5, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr('smile'); swirlAt(t, 1.0); placeG(nora, 4, hillY(-10), -10, Math.PI, KID); placeG(sam, 6, hillY(-10), -9, Math.PI, SAMK); nora.setExpr('shock'); sam.setExpr('happy'); DOF = 0;
      const o = [0, 40, -12]; cam(WA([0, 49, -44]), WA([0, 100, -1000]), WA([0, 168, 140]), WA([0, 40, 100]), u, 52); } },
  /* 30. THE REVEAL, held: the whole town is a snow globe on a nightstand 78.5-80.6 (2.1 s) */
  { s: 78.5, e: 80.6, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr(t > 79.5 ? 'happy' : 'smile'); swirlAt(t, 1.0); DOF = 0; HANDHELD = 0.4;
      cam(WA([0, 100, -1000]), WA([3, 110, -1060]), WA([0, 40, 100]), WA([0, 44, 100]), u, 50, 0, t); } },
  /* 31. a girl whispered, Merry Christmas, little town 80.6-82.63 */
  { s: 80.6, e: 82.63, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr(t > 81.5 ? 'happy' : 'smile'); maya.headG.rotation.x = 0.2; swirlAt(t, 0.8); fx.sparkles(80.62, GL(0, 30, 20), { size: 2.0, color: '#fff3b0' });
      cam(WA([0, 70, -36]), WA([0, 74, -40]), WA([0, 166, 140]), WA([0, 168, 140]), u, 64); } },
  /* 32. Grandpa winked 82.63-86.37 */
  { s: 82.63, e: 86.37, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr('happy'); swirlAt(t, 0.5);
      placeG(grandpa, -0.3, 0, 3.4, 0, 1); const w = t > 83.05 && t < 83.9; setFace(grandpa, w ? 'wink' : 'smile'); grandpa.headG.rotation.z = 0.12 * sm(82.9, 83.3, t); grandpa.headG.rotation.y = -0.1; idle(grandpa, t, 0.4);
      CMG([0.2, 1.75, 11.4], [0.2, 1.75, 10.2], [-0.1, 1.55, 3.4], [-0.1, 1.55, 3.4], u, 38); } },
  /* 33. it's just the weather, he said 86.37-88.2 */
  { s: 86.37, e: 88.2, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr('happy'); swirlAt(t, 0.5);
      placeG(grandpa, 0, 0, 3.0, 0, 1); setFace(grandpa, 'smile'); idle(grandpa, t, 0.5); const w = sm(86.5, 87.0, t); grandpa.armR.rotation.set(-0.6 * w, 0, 0.5 * w);
      placeG(nora, -1.9, 0, 2.3, 0.35, KID); nora.setExpr('smile'); idle(nora, t, 0.5, 1); placeG(sam, 1.7, 0, 2.5, -0.35, SAMK); sam.setExpr('happy'); idle(sam, t, 0.5, 2);
      CMG([0.2, 1.7, 11.6], [0.1, 1.72, 10.8], [-0.1, 1.45, 3.0], [-0.1, 1.45, 3.0], u, 40); } },
  /* 34. loop tail: rise, white-out, land on the hook 88.2-END */
  { s: 88.2, e: END, f(lt, u, t) { const D = END - 88.2;
      if (lt < 0.45) { HANDHELD = 1 - ease(LT(lt, 0, 0.3)); warm(); roomG.visible = true; mayaHands(1, 40); maya.setExpr('happy'); swirlAt(t, 0.5); placeG(grandpa, 0, 0, 3.0, 0, 1); setFace(grandpa, 'smile'); const w = 1; grandpa.armR.rotation.set(-0.6, 0, 0.5); placeG(nora, -1.9, 0, 2.3, 0.35, KID); placeG(sam, 1.7, 0, 2.5, -0.35, SAMK);
        const k = ease(lt / 0.45); CMG([0.1, 1.72, 10.8], [0.1, 6.5, 12.5], [-0.1, 1.45, 3.0], [-0.1, 3.0, 3.0], k, 40); FLASH = ease(LT(lt, 0.2, 0.45)); }
      else { HANDHELD = 0; hookScene(t - (END - 1 / 24)); hookCam(0, t); FLASH = 1 - ease(LT(lt, 0.45, 0.7)); } } },
];
const SHOTS = [...SHOTS1, ...SHOTS2, ...SHOTS3, ...SHOTS4];
/* debug-only shots at t >= 200 (not in the final build) */
const DBGS = {
  0: () => { snowTown(0, [0, 6, 44]); frostBand.visible = true; glints.visible = true; standNora(nora, 6, 43.5, 0.4, KID); CM([-16, 9.0, 36], [-16, 9.0, 36], [8, 7.5, 44], [8, 7.5, 44], 0, 46); },
  1: () => { snowTown(0, [8, 0, 0]); standNora(nora, 8, 0, 0, 0.6, KID); CM([1.5, 0.8, -4.2], [1.5, 0.8, -4.2], [18.5, 4.6, 3.2], [18.5, 4.6, 3.2], 0, 54); },
  2: () => { snowTown(0, [12, 2, 32]); standNora(nora, 9.7, 30.6, 1, KID); CM([5, 2.5, 22], [5, 2.5, 22], [12, hillY(32) + 1.5, 32], [12, hillY(32) + 1.5, 32], 0, 46); },
};
DBGS[3] = () => { warm(); roomG.visible = true; mayaHands(1, 0); cam(WA([0, 40, -330]), WA([0, 40, -330]), WA([0, 20, 60]), WA([0, 20, 60]), 0, 55); DOF = 0; };
DBGS[4] = () => { warm(); roomG.visible = true; mayaHands(0.55, 0); cam(WA([-60, 60, -300]), WA([-60, 60, -300]), WA([30, 30, 60]), WA([30, 30, 60]), 0, 55); DOF = 0; };
DBGS[5] = () => { warm(); roomG.visible = true; mayaHands(0.7, 0); cam(WA([-8, 12, 0]), WA([-8, 12, 0]), WA([60, 26, 0]), WA([60, 26, 0]), 0, 58); DOF = 0.3; };
DBGS[6] = () => { warm(); roomG.visible = true; mayaHands(1, 70); cam(WA([0, 120, -1100]), WA([0, 120, -1100]), WA([0, 40, 100]), WA([0, 40, 100]), 0, 50); DOF = 0; };
DBGS[7] = () => { warm(); roomG.visible = true; mayaHands(0.3, 0); cam(WA([180, 60, -330]), WA([180, 60, -330]), WA([70, 60, 40]), WA([70, 60, 40]), 0, 55); DOF = 0; };
DBGS[8] = () => { warm(); roomG.visible = true; mayaHands(0.6, 0); cam(WA([-40, 20, 0]), WA([-40, 20, 0]), WA([80, 38, 0]), WA([80, 38, 0]), 0, 62); DOF = 0; };
DBGS[9] = () => { mood(0, [0, 0, -300]); bedroom.visible = true; CM([-6, 6, -296], [-6, 6, -296], [1, 1, -300], [1, 1, -300], 0, 60); };
DBGS[10] = () => { mood(0, [0, 0, -300]); bedroom.visible = true; CM([0, 8, -290], [0, 8, -290], [1, 0, -300], [1, 0, -300], 0, 70); };
let DBGI = 0;
SHOTS.push({ s: 200, e: 400, f(lt, u, t) { DBGS[Math.round(t - 200)](); } });
