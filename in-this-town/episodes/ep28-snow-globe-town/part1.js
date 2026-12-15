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
{ const dg = new THREE.Group(); dg.position.set(OX, 0, 0); const dm = new THREE.MeshLambertMaterial({ color: 0xf4f8ff });
  for (let i = 0; i < 40; i++) { const a = (-0.32 + 0.64 * i / 39) * 1 + 0 , ax = Math.sin(a) * (R - 1.1), az = Math.cos(a) * (R - 1.1); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), dm); m.scale.set(1.5, 0.45 + 0.12 * Math.sin(i * 1.7), 1.0); m.position.set(ax, hillY(az) + 0.1, az); m.rotation.y = a; dg.add(m); }
  scene.add(dg); specials.push(dg); frostBand.userData.drift = dg; }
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
