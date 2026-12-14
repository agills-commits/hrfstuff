// ---------- Ep 18: Thinking Lights (every shot is a pure function of t) ----------
KEY = new Set(['COOKIES', 'COOKIES.', 'NAP', 'TIME.', 'CANDY.', 'OWEN,', 'SNOW', 'GLOBE', 'GLOBE.', 'LIT', 'PIZZA', 'PIZZA.', 'DINOSAURS,', 'HOMEWORK.', 'HI', 'MOM.', 'PUPPY', 'PUPPY.', 'PUPPY,', 'BLANK.', 'CAR.', 'ROOF.', 'STOPPED.', 'LATE.']);
const END = 60.87;
let FLASH = 0;
HANDHELD = 1;
const SWK = 0.16, RDY = 0.1;
const KIDS = 0.82;

for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const gy = x => Math.abs(x) > 3.5 ? SWK : RDY;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ===== snowy winter night street =====
{ const m = ground.material; m.map = noiseTex('#eef3ff', ['#e2eaf9', '#f8faff', '#d8e2f5'], 256, 150); m.emissive = new THREE.Color(0x3a4d7a); m.emissiveIntensity = 0.55; m.color.set(0xffffff); m.needsUpdate = true; }
for (const o of town.children) { if (o.isGroup || o.isMesh || o.isObject3D) { const x = o.position.x, z = o.position.z; if ((Math.abs(Math.abs(x) - 7.9) < 0.01) && z > 25 && z < 130) o.visible = false; } }
const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x6a7aa8, emissiveIntensity: 0.4 });
for (const h of streetHouses) { const cap = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.22, 6.3), snowCapMat); cap.position.set(0, 6.29, 0); h.add(cap); }
{ const r = rng(31); for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, z = 28 + r() * 104; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), snowCapMat); m.scale.set(0.55 + r() * 0.5, 0.3 + r() * 0.35, 0.8 + r() * 1.2); m.position.set(side * (3.3 + r() * 0.5), 0.12, z); town.add(m); } }
{ const oh = streetHouses[10]; oh.userData.model.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(0.5, 0.7, 2.2); } }); }
// string lights along every street house roofline (cheap instanced bulbs)
{ const N = streetHouses.length * 15; const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), N); mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); const d = new THREE.Object3D(), cols = ['#ff4d4d', '#ffd23f', '#4dd0e1', '#7cff6b', '#ff8fd0'];
  let k = 0; for (const h of streetHouses) { const side = h.position.x > 0 ? 1 : -1; for (let i = 0; i < 15; i++) { d.position.set(side * 7.62, 6.05 - 0.12 * Math.abs(Math.sin(i * 0.9)), h.position.z - 3.0 + i * 0.43); d.updateMatrix(); mesh.setMatrixAt(k, d.matrix); mesh.setColorAt(k, new THREE.Color(cols[(i + k) % 5])); k++; } }
  mesh.frustumCulled = false; town.add(mesh); }

// ===== bulb signs: letters made of glowing bulbs on a dark board (emissive map + soft additive halo) =====
function bulbTex(lines, W_, H_, o) {
  const gs = o.gs || 11, cv = document.createElement('canvas'), em = document.createElement('canvas'), gl = document.createElement('canvas');
  for (const c of [cv, em, gl]) { c.width = W_; c.height = H_; }
  const g = cv.getContext('2d'), ge = em.getContext('2d'), gg = gl.getContext('2d');
  g.fillStyle = '#0c1126'; g.fillRect(0, 0, W_, H_); ge.fillStyle = '#000'; ge.fillRect(0, 0, W_, H_);
  const col = o.color || '#ffd23f', cols = o.colors || null;
  const bulb = (x, y, c, r, lit) => { g.fillStyle = lit ? c : '#1b2244'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (lit) { ge.fillStyle = c; ge.beginPath(); ge.arc(x, y, r * 1.05, 0, 7); ge.fill(); ge.fillStyle = '#fff'; ge.globalAlpha = 0.65; ge.beginPath(); ge.arc(x, y, r * 0.45, 0, 7); ge.fill(); ge.globalAlpha = 1;
      const gr = gg.createRadialGradient(x, y, 0, x, y, r * 3.4); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); gg.globalAlpha = 0.5; gg.fillStyle = gr; gg.beginPath(); gg.arc(x, y, r * 3.4, 0, 7); gg.fill(); gg.globalAlpha = 1; } };
  // border bulbs
  const pad = gs * 1.1, step = gs * 1.7, bc = o.borderColors || ['#ff4d4d', '#ffd23f', '#4dd0e1', '#7cff6b', '#ff8fd0'];
  let n = 0; for (let x = pad; x <= W_ - pad + 1; x += step) { bulb(x, pad, bc[n % 5], gs * 0.38, o.on !== false); bulb(x, H_ - pad, bc[(n + 2) % 5], gs * 0.38, o.on !== false); n++; }
  for (let y = pad + step; y < H_ - pad - 1; y += step) { bulb(pad, y, bc[n % 5], gs * 0.38, o.on !== false); bulb(W_ - pad, y, bc[(n + 3) % 5], gs * 0.38, o.on !== false); n++; }
  const gx0 = pad * 2.4, gy0 = pad * 2.4, GW = W_ - gx0 * 2, GH = H_ - gy0 * 2;
  if (o.random) { const r = rng(o.random); for (let y = gy0; y < gy0 + GH; y += gs * 2.6) for (let x = gx0; x < gx0 + GW; x += gs * 2.6) bulb(x + (r() - 0.5) * 3, y, bc[Math.floor(r() * 5)], gs * 0.55, r() < 0.8 && o.on !== false); }
  else if (lines) {
    const mk = document.createElement('canvas'); mk.width = W_; mk.height = H_; const mg = mk.getContext('2d'); mg.fillStyle = '#fff'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
    const st = o.stretch || 1, L = lines.length; let fs = 400; const fam = "Inter, 'DejaVu Sans', sans-serif";
    for (;;) { mg.font = '900 ' + fs + 'px ' + fam; let wmax = 0; for (const l of lines) wmax = Math.max(wmax, mg.measureText(l).width); if (wmax <= GW * 0.97 && 0.73 * fs * st * L + (L - 1) * 0.28 * fs * st <= GH * 0.95) break; fs -= 4; if (fs < 20) break; }
    mg.font = '900 ' + fs + 'px ' + fam;
    lines.forEach((l, i) => { const lh = 1.1 * fs * st * 0.82; const cy = H_ / 2 + (i - (L - 1) / 2) * lh + 0.03 * fs * st; mg.save(); mg.translate(W_ / 2, cy); mg.scale(1, st); mg.fillText(l, 0, 0); mg.restore(); SIGN_TEXT.push(l); });
    const id = mg.getImageData(0, 0, W_, H_).data;
    const cell = gs * 1.18; let ix = 0;
    for (let y = gy0; y < gy0 + GH; y += cell) for (let x = gx0; x < gx0 + GW; x += cell) { const px = Math.floor(x), py = Math.floor(y); let a = 0; for (const [dx, dy] of [[0, 0], [-2, -2], [2, 2], [-2, 2], [2, -2]]) a += id[((py + dy) * W_ + px + dx) * 4 + 3]; const lit = a > 255 * 3;
      const c = cols ? cols[Math.floor((x - gx0) / GW * cols.length) % cols.length] : col; bulb(x, y, c, gs * 0.4, lit && (o.on !== false)); }
  }
  const mkT = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: mkT(cv), em: mkT(em), gl: mkT(gl) };
}
function bulbSign(lines, w, h, o = {}) {
  const ppm = o.ppm || 230, W_ = Math.round(w * ppm), H_ = Math.round(h * ppm); const T = bulbTex(lines, W_, H_, { gs: o.gs || Math.round(ppm * 0.05), ...o });
  const g = new THREE.Group(); g.userData.w = w; g.userData.h = h;
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, o.depth || 0.42), mat('#0a0e20', { roughness: 0.9 })); back.position.z = -(o.depth || 0.42) / 2 + 0.0; g.add(back);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: T.map, emissiveMap: T.em, emissive: 0xffffff, emissiveIntensity: o.glow || 1.9, roughness: 0.7 })); face.position.z = 0.004; g.add(face);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.0, h * 1.0), new THREE.MeshBasicMaterial({ map: T.gl, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: o.halo === undefined ? 0.8 : o.halo })); halo.position.z = 0.012; g.add(halo);
  return g;
}
// mount a sign on a street house facade: side +1 = house at x +11 (faces -x), -1 = house at x -11 (faces +x)
function mount(g, side, z, cy) { g.position.set(side * 7.64, cy, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(g); g.visible = false; return g; }

const HZ = { grandma: 63, grant: 74, dentist: 85, owen: 85 };
const GOLD = '#ffd23f';
const sCookies = mount(bulbSign(['COOKIES'], 4.4, 1.7, { color: '#ffb347', colors: ['#ffb347', '#ffd9a0', '#ffb347'] }), 1, HZ.grandma, 4.35);
const sNap = mount(bulbSign(['NAP TIME'], 4.4, 1.7, { color: '#7fb6ff' }), 1, HZ.grant, 4.35);
const sCandy = mount(bulbSign(['EAT MORE', 'CANDY'], 4.4, 2.2, { colors: ['#ff6fae', '#ffffff', '#ff6fae'] }), 1, HZ.dentist, 4.35);
// Owen's big panel (every state is its own sign; only one shows at a time)
const OW = 6.2, OH = 3.5, OCY = 4.3;
const oSign = {
  idle: mount(bulbSign(null, OW, OH, { random: 5, ppm: 190, gs: 9 }), -1, HZ.owen, OCY),
  off: mount(bulbSign(null, OW, OH, { random: 9, ppm: 190, gs: 9, on: false, halo: 0 }), -1, HZ.owen, OCY),
  snow: mount(bulbSign(['SNOW GLOBE'], OW, OH, { ppm: 190, gs: 14, color: '#ffe066', stretch: 1.9 }), -1, HZ.owen, OCY),
  pizza: mount(bulbSign(['PIZZA'], OW, OH, { ppm: 190, gs: 14, colors: ['#ff6a3d', '#ffd23f', '#ff6a3d'], stretch: 1.9 }), -1, HZ.owen, OCY),
  dino: mount(bulbSign(['DINOSAURS'], OW, OH, { ppm: 190, gs: 14, color: '#7cff6b', stretch: 2.2 }), -1, HZ.owen, OCY),
  socks: mount(bulbSign(['SOCKS'], OW, OH, { ppm: 190, gs: 14, colors: ['#ff4d6d', '#ffffff', '#ff4d6d'], stretch: 1.9 }), -1, HZ.owen, OCY),
  hw: mount(bulbSign(['HOMEWORK'], OW, OH, { ppm: 190, gs: 14, color: '#9ad1ff', stretch: 2.2 }), -1, HZ.owen, OCY),
  hi: mount(bulbSign(['HI'], OW, OH, { ppm: 190, gs: 14, color: '#ff8fd0', stretch: 1.6 }), -1, HZ.owen, OCY),
  himom: mount(bulbSign(['HI MOM'], OW, OH, { ppm: 190, gs: 14, colors: ['#ff8fd0', '#ffffff', '#ff8fd0'], stretch: 2.0 }), -1, HZ.owen, OCY),
  puppy: mount(bulbSign(['PUPPY'], OW, OH, { ppm: 190, gs: 14, colors: ['#ffc42e', '#ffa51f', '#ffc42e'], stretch: 1.75, glow: 1.5, halo: 0.45 }), -1, HZ.owen, OCY),
};
function ownerState(t) {
  if (t < 20.08) return 'idle'; if (t < 26.7) return 'snow'; if (t < 29.14) return 'pizza'; if (t < 30.12) return 'dino'; if (t < 30.76) return 'socks'; if (t < 31.6) return 'hw';
  if (t < 32.12) return 'idle'; if (t < 32.5) return 'snow'; if (t < 37.14) return 'idle'; if (t < 38.7) return 'off';
  if (t < 39.74) return Math.floor((t - 38.7) / 0.17) % 2 ? 'idle' : 'off';
  if (t < 40.06) return 'hi'; if (t < 43.2) return 'himom'; if (t < 53.17) return 'idle';
  if (t < 54.86) return Math.floor((t - 53.17) / 0.14) % 2 ? 'idle' : 'off';
  return 'puppy';
}
// a roof sign for the car: a tiny string of bulbs, then PUPPY, then PUPPY inside an arrow
function arrowTex(kind) {
  const withWord = kind !== 'string';
  const W_ = 800, H_ = 320, cv = document.createElement('canvas'), em = document.createElement('canvas'), gl = document.createElement('canvas'); for (const c of [cv, em, gl]) { c.width = W_; c.height = H_; }
  const g = cv.getContext('2d'), ge = em.getContext('2d'), gg = gl.getContext('2d'); const bc = ['#ff4d4d', '#ffd23f', '#4dd0e1', '#7cff6b', '#ff8fd0'];
  const poly = (kind === 'arrow' ? [[0.03, 0.2], [0.68, 0.2], [0.68, 0.02], [0.985, 0.5], [0.68, 0.98], [0.68, 0.8], [0.03, 0.8]] : [[0.03, 0.12], [0.97, 0.12], [0.97, 0.88], [0.03, 0.88]]).map(([x, y]) => [x * W_, y * H_]);
  const inside = (px, py) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; };
  if (kind !== 'string') { g.fillStyle = '#0c1126'; g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
  const bulb = (x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); ge.fillStyle = c; ge.beginPath(); ge.arc(x, y, r * 1.05, 0, 7); ge.fill(); ge.fillStyle = '#fff'; ge.globalAlpha = 0.6; ge.beginPath(); ge.arc(x, y, r * 0.45, 0, 7); ge.fill(); ge.globalAlpha = 1;
    const gr = gg.createRadialGradient(x, y, 0, x, y, r * 3); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); gg.globalAlpha = 0.5; gg.fillStyle = gr; gg.beginPath(); gg.arc(x, y, r * 3, 0, 7); gg.fill(); gg.globalAlpha = 1; };
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W_, H_);
  // outline bulbs along the sign edge
  let n = 0; if (kind !== 'string') for (let i = 0; i < poly.length; i++) { const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length]; const len = Math.hypot(x1 - x0, y1 - y0), k = Math.max(2, Math.round(len / 24)); for (let j = 0; j < k; j++) { const u = j / k; bulb(x0 + (x1 - x0) * u + (x1 === x0 ? 0 : 0), y0 + (y1 - y0) * u, bc[n++ % 5], 7.5); } }
  if (withWord) { const mk = document.createElement('canvas'); mk.width = W_; mk.height = H_; const mg = mk.getContext('2d'); mg.fillStyle = '#fff'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.font = "900 150px Inter, 'DejaVu Sans', sans-serif";
    const tw = mg.measureText('PUPPY').width, k = Math.min(1, (kind === 'arrow' ? 0.6 : 0.84) * W_ / tw); mg.font = "900 " + Math.floor(150 * k) + "px Inter, 'DejaVu Sans', sans-serif"; mg.fillText('PUPPY', (kind === 'arrow' ? 0.36 : 0.5) * W_, 0.52 * H_); SIGN_TEXT.push('PUPPY');
    const id = mg.getImageData(0, 0, W_, H_).data; for (let y = 50; y < H_ - 45; y += 8) for (let x = 36; x < (kind === 'arrow' ? 0.68 : 0.95) * W_; x += 8) { let a = 0; for (const [dx, dy] of [[0, 0], [-2, -2], [2, 2], [-2, 2], [2, -2]]) a += id[((y + dy) * W_ + x + dx) * 4 + 3]; if (a > 255 * 3) bulb(x, y, '#ffe066', 3.3); } }
  else { const r = rng(4); for (let i = 0; i < 22; i++) { const x = 50 + i * 33, y = H_ * 0.84 + Math.sin(i * 0.9) * 30; bulb(x, y, bc[i % 5], 13); } }
  const mkT = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: mkT(cv), em: mkT(em), gl: mkT(gl) };
}
function carSign(kind, w = 2.3) {
  const T = arrowTex(kind), h = w * 0.4, g = new THREE.Group(), base = kind === 'string' ? 0.0 : kind === 'arrow' ? 0.1 : 0.3, tilt = kind === 'arrow' ? -0.44 : 0;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: T.map, emissiveMap: T.em, emissive: 0xffffff, emissiveIntensity: 1.9, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, roughness: 0.7 })); face.position.y = h / 2 + base; face.rotation.z = tilt; g.add(face);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T.gl, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.85 })); halo.position.set(0, h / 2 + base, 0.01); halo.rotation.z = tilt; g.add(halo);
  if (kind !== 'string') { for (const x of [-0.32, 0.32]) { const top = kind === 'arrow' ? base + 0.22 - 0.426 * x : base; box(0.07, top + 0.04, 0.07, '#2a2a30', x, (top - 0.04) / 2, 0, g); } }
  box(0.9, 0.05, 0.12, '#2a2a30', 0, 0.0, 0, g);
  g.visible = false; scene.add(g); return g;
}
const carSigns = { string: carSign('string', 1.6), word: carSign('rect', 2.0), arrow: carSign('arrow', 2.4) };

// ===== cast =====
const owen = makeChar({ name: 'Owen', shirt: '#e0463a', sleeve: '#e0463a', pants: '#2c3e63', hair: '#3b2616', hairStyle: 'short', expr: 'smile', skin: '#f1c27d', shoes: '#2b2b2b' });
const mom = makeChar({ name: 'Mom', shirt: '#2a9d8f', sleeve: '#2a9d8f', pants: '#4a3b5c', hair: '#7a4a2a', hairStyle: 'neat', expr: 'smile', skin: '#f1c27d', shoes: '#5a3a2a' });
const grandma = makeChar({ name: 'Grandma Park', shirt: '#c58fe6', sleeve: '#c58fe6', pants: '#6d597a', hair: '#dcdcdc', hairStyle: 'bun', glasses: true, expr: 'happy', skin: '#f1c7a0', shoes: '#ff8fab' });
const grant = makeChar({ name: 'Mister Grant', shirt: '#6a994e', sleeve: '#6a994e', pants: '#3d405b', hair: '#9b9b9b', hairStyle: 'neat', expr: 'smile', skin: '#e0ac69', shoes: '#3a2a1a', faceExtra: { mustache: true } });
const dentist = makeChar({ name: 'Dentist', shirt: '#f4f6fa', sleeve: '#f4f6fa', pants: '#3d5a80', hair: '#2a2a2a', hairStyle: 'neat', glasses: true, expr: 'smile', skin: '#c68642', shoes: '#f4f4f4' });
{ /* nightcap for Mister Grant: a soft cone bent back with a pom-pom */
  const cap = new THREE.Group(); cap.position.set(0, 0.3, -0.03); grant.headG.add(cap);
  const band = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.14, 0.64, 2, 0.05), mat('#e8e8f0')); band.position.y = 0.02; cap.add(band);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.5, 14), mat('#5a7be0')); c1.position.set(0, 0.3, -0.02); c1.rotation.x = -0.35; cap.add(c1);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat('#ffffff')); pom.position.set(0, 0.42, -0.2); cap.add(pom); }
{ /* dentist: a little tooth badge */ box(0.16, 0.16, 0.02, '#4dd0e1', 0.22, 0.62, 0.215, dentist.hips); }

// ===== props =====
function cookiePlate() {
  const g = new THREE.Group(); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.04, 20), mat('#f6f6ff')); pl.position.y = 0.0; g.add(pl);
  const cm = mat('#b8743a'); [[-0.14, 0.05], [0.14, 0.03], [0, -0.15], [0.02, 0.15], [-0.16, -0.1], [0.17, -0.12]].forEach(([x, z], i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 12), cm); c.position.set(x, 0.04 + (i > 3 ? 0.03 : 0), z); g.add(c); for (let k = 0; k < 3; k++) box(0.02, 0.012, 0.02, '#4a2a14', x + (k - 1) * 0.03, 0.062 + (i > 3 ? 0.03 : 0), z + (k % 2) * 0.03, g); });
  return g;
}
const plateHeld = cookiePlate(); const plateFall = cookiePlate(); plateFall.visible = false; scene.add(plateFall);
const crumbs = []; for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 12), mat('#b8743a')); scene.add(c); c.visible = false; crumbs.push(c); }
function bubbleMake() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xdde4f2 });
  const big = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), m); big.scale.set(1.5, 1.05, 0.2); big.position.set(0, 1.05, 0); g.add(big);
  for (const [x, y, r] of [[-0.45, 0.45, 0.16], [-0.62, 0.22, 0.1], [-0.72, 0.05, 0.06]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m); s.position.set(x, y, 0); s.scale.z = 0.4; g.add(s); }
  const ct = {}; const holder = new THREE.Group(); holder.position.set(0, 1.05, 0.14); g.add(holder);
  const pizza = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24), new THREE.MeshBasicMaterial({ color: 0xf0b44c })); b.rotation.x = Math.PI / 2; pizza.add(b); const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.07, 24), new THREE.MeshBasicMaterial({ color: 0xe0562a })); sc.rotation.x = Math.PI / 2; pizza.add(sc);
    for (const [x, y] of [[0, 0.12], [0.15, -0.08], [-0.15, -0.08], [0.1, 0.2], [-0.12, 0.1], [0, -0.2]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10), new THREE.MeshBasicMaterial({ color: 0x8a1f1f })); p.rotation.x = Math.PI / 2; p.position.set(x, y, 0.01); pizza.add(p); } }
  const dino = new THREE.Group(); { const gm = new THREE.MeshBasicMaterial({ color: 0x58b368 }); const add = (w, h, d, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), gm); b.position.set(x, y, 0); dino.add(b); }; add(0.5, 0.3, 0.14, 0, -0.05); add(0.16, 0.34, 0.14, 0.22, 0.14); add(0.26, 0.16, 0.14, 0.3, 0.3); add(0.3, 0.1, 0.1, -0.36, -0.06); for (const x of [-0.12, 0.14]) add(0.1, 0.22, 0.12, x, -0.28); const eye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), new THREE.MeshBasicMaterial({ color: 0x111111 })); eye.position.set(0.34, 0.33, 0); dino.add(eye); }
  const sock = new THREE.Group(); { const wm = new THREE.MeshBasicMaterial({ color: 0xffffff }), rm = new THREE.MeshBasicMaterial({ color: 0xe63946 }); const add = (w, h, x, y, m2) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), m2); b.position.set(x, y, 0); sock.add(b); }; add(0.26, 0.5, -0.05, 0.08, wm); add(0.5, 0.24, 0.07, -0.2, wm); add(0.28, 0.08, -0.05, 0.28, rm); add(0.28, 0.07, -0.05, 0.12, rm); }
  const hw = new THREE.Group(); { const pm = new THREE.MeshBasicMaterial({ color: 0xffffff }); const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.64, 0.04), pm); hw.add(b); b.material = new THREE.MeshBasicMaterial({ color: 0xfff6d6 }); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.05), new THREE.MeshBasicMaterial({ color: 0x4a6fa5 })); l.position.set(0, 0.2 - i * 0.1, 0.03); hw.add(l); } const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0xe63946 })); f.position.set(0.1, -0.26, 0.04); hw.add(f); }
  const pup = new THREE.Group(); { const fm = new THREE.MeshBasicMaterial({ color: 0xb87333 }), dk = new THREE.MeshBasicMaterial({ color: 0x4a2a14 }), wh = new THREE.MeshBasicMaterial({ color: 0xf6e3c0 }); const add = (w, h, x, y, m2, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), m2); b.position.set(x, y, z); pup.add(b); }; add(0.52, 0.46, 0, 0.02, fm); add(0.22, 0.18, 0, -0.1, wh, 0.03); add(0.1, 0.07, 0, -0.04, dk, 0.08); add(0.14, 0.34, -0.33, 0.02, dk); add(0.14, 0.34, 0.33, 0.02, dk); for (const x of [-0.12, 0.12]) add(0.07, 0.08, x, 0.1, new THREE.MeshBasicMaterial({ color: 0x111111 }), 0.08); add(0.1, 0.08, 0.2, -0.22, new THREE.MeshBasicMaterial({ color: 0xff7a93 }), 0.02); }
  const dots = new THREE.Group(); const dm = new THREE.MeshBasicMaterial({ color: 0x555555 }); for (const x of [-0.3, 0, 0.3]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), dm); d.position.set(x, 0, 0); dots.add(d); }
  Object.assign(ct, { pizza, dino, sock, hw, pup, dots }); for (const k in ct) { ct[k].visible = false; holder.add(ct[k]); }
  g.userData.ct = ct; g.visible = false; scene.add(g); return g;
}
const bubble = bubbleMake();
const _cr = new THREE.Vector3(), _cu = new THREE.Vector3(), _hp = new THREE.Vector3();
/* thought bubble beside a character's head (camera-facing); side +1 = screen right */
let BUB = null;
function showBubble(...a) { BUB = a; }
function doBubble(c, kind, sc = 0.6, side = 1, up = 0.3) {
  camera.updateMatrixWorld(); const q = camera.quaternion; _cr.set(1, 0, 0).applyQuaternion(q); _cu.set(0, 1, 0).applyQuaternion(q);
  c.headG.getWorldPosition(_hp); const s = c.g.scale.x;
  bubble.visible = true; DOF = 0.25; bubble.quaternion.copy(q); bubble.scale.setScalar(sc * s);
  bubble.position.copy(_hp).addScaledVector(_cr, side * 0.25 * s).addScaledVector(_cu, up * s);
  for (const k in bubble.userData.ct) bubble.userData.ct[k].visible = k === kind;
}

// closet set (off-town) with the golden snow globe
const CX = 320;
const closet = new THREE.Group(); scene.add(closet); closet.visible = false; closet.position.set(CX, 0, 0);
const globe = new THREE.Group(); closet.add(globe);
const gTop = new THREE.Group(); globe.add(gTop);
{ const wood = '#7a5230';
  box(6, 0.1, 9, '#8a6a45', 0, 0.05, 1, closet); box(6, 3.4, 0.2, '#e8dcc6', 0, 1.7, -2.4, closet); box(0.2, 3.4, 9, '#e2d6bf', -3, 1.7, 1, closet); box(0.2, 3.4, 9, '#e2d6bf', 3, 1.7, 1, closet); box(6, 0.2, 9, '#d9cdb5', 0, 3.4, 1, closet);
  box(5.2, 0.12, 1.0, wood, 0, 1.55, -1.85, closet); box(5.2, 0.12, 1.0, wood, 0, 2.5, -1.85, closet); box(0.12, 3.2, 1.0, wood, -2.6, 1.6, -1.85, closet); box(0.12, 3.2, 1.0, wood, 2.6, 1.6, -1.85, closet);
  box(0.9, 0.7, 0.8, '#c9a26b', -1.6, 1.96, -1.8, closet); box(0.7, 0.55, 0.7, '#a0522d', 1.7, 1.9, -1.8, closet); box(0.8, 0.5, 0.7, '#4f7cac', -0.4, 2.9, -1.8, closet); box(0.6, 0.6, 0.6, '#d62839', 1.4, 2.85, -1.8, closet);
  box(1.0, 0.8, 0.9, '#e0c36a', -1.5, 0.45, -1.8, closet); box(0.9, 0.6, 0.8, '#8a8f98', 1.0, 0.35, -1.8, closet);
  /* hanging coats on a rod */ box(5.0, 0.06, 0.06, '#aaaaaa', 0, 3.1, -1.1, closet);
  [[-1.8, '#d62839'], [-1.2, '#2f80ed'], [1.2, '#2a9d8f'], [1.8, '#f4a261']].forEach(([x, c]) => { box(0.04, 0.2, 0.04, '#aaaaaa', x, 3.0, -1.1, closet); box(0.7, 1.2, 0.22, c, x, 2.3, -1.1, closet); }); }
{ const gold = new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.85, roughness: 0.22, emissive: 0x7a5200, emissiveIntensity: 0.7 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.22, 24), gold); base.position.y = 0.11; globe.add(base); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 28), gold); ring.rotation.x = Math.PI / 2; ring.position.y = 0.24; globe.add(ring);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), new THREE.MeshStandardMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.1, emissive: 0x335577, emissiveIntensity: 0.4 })); glass.position.y = 0.72; globe.add(glass);
  const house = new THREE.Group(); house.position.y = 0.3; globe.add(house); box(0.3, 0.2, 0.26, '#e8573c', 0, 0.1, 0, house); const roof = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.16, 4), mat('#8a2a1a')); roof.rotation.y = Math.PI / 4; roof.position.y = 0.28; house.add(roof); const tr = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 8), mat('#2e8b57')); tr.position.set(0.25, 0.15, 0.05); house.add(tr);
  const sn = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 6, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28), new THREE.MeshBasicMaterial({ color: 0xffffff })); sn.position.y = 0.72; globe.add(sn);
  const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 5, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), 36); fl.frustumCulled = false; globe.add(fl); globe.userData.flakes = fl; }
function globeFlakes(t) { const fl = globe.userData.flakes, d = new THREE.Object3D(), r = rng(8); for (let i = 0; i < 36; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 0.4, ph = r(), y = 1.1 - ((t * 0.35 + ph) % 1) * 0.75; const k = Math.sqrt(Math.max(0, 0.46 * 0.46 - (y - 0.72) * (y - 0.72))) * 0.88; d.position.set(Math.cos(a + t * 0.6) * Math.min(rr, k), y, Math.sin(a + t * 0.6) * Math.min(rr, k)); d.updateMatrix(); fl.setMatrixAt(i, d.matrix); } fl.instanceMatrix.needsUpdate = true; }
makeInterior(CX, 1, 8, 10);
const closetLight = new THREE.PointLight(0xffd9a0, 0, 12, 1.4); scene.add(closetLight);

// driveway pad, car and its sign
const HALO = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
const CARX = -3.9;
const pad = box(5.4, 0.04, 3.0, '#b9bdc8', -4.9, 0.14, 89.9, town, { sharp: true });
const car = inst('sedan', 1.6); scene.add(car); car.visible = false;
{ for (const s of [-0.6, 0.6]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff4c0 })); hl.position.set(s, 0.6, 2.02); hl.userData.hl = true; car.add(hl); const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: HALO, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffe9a0 })); gl.position.set(s, 0.6, 2.1); gl.userData.hl = true; car.add(gl); } }
function carAt(x, z, ry) { car.visible = true; car.position.set(x, 0.1, z); car.rotation.y = ry; }
const carRoofY = 2.08;
function carSignAt(which) { for (const k in carSigns) carSigns[k].visible = k === which; const s = carSigns[which]; if (!s) return; car.updateMatrixWorld(true);
  /* roof top under both posts (measured), so the sign sits on the car roof */
  let ry = 9; for (const dx of [-0.32, 0.32]) { raycaster.set(V3(car.position.x + 0.2 - dx, 10, car.position.z), V3(0, -1, 0)); const hh = raycaster.intersectObject(car, true)[0]; if (hh) ry = Math.min(ry, hh.point.y); } if (ry > 8) ry = car.position.y + carRoofY;
  s.position.set(car.position.x + 0.2, ry, car.position.z); s.rotation.y = Math.PI; }

const fill = new THREE.PointLight(0xffe2b0, 0, 24, 1.3); scene.add(fill);
const specials = [...Object.values(oSign), sCookies, sNap, sCandy, bubble, plateFall, ...crumbs, closet, car, ...Object.values(carSigns)];

function frameReset() { HANDHELD = 1; FLASH = 0; BUB = null; fill.intensity = 0; closetLight.intensity = 0; for (const h of car.children) if (h.userData.hl) { h.visible = true; if (h.material.map) h.material.opacity = 0.55; } }
function dimHL(o) { for (const h of car.children) if (h.userData.hl && h.material.map) h.material.opacity = o; }
function afterShot() { if (BUB) { doBubble(...BUB); BUB = null; } moon.position.copy(camera.position).add(V([-380, 460, -1050])); for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - camera.position.x, k.g.position.z - camera.position.z) < 1.6) k.g.visible = false; }
function lit(x, y, z, i = 22) { fill.position.set(x, y, z); fill.intensity = i; }
function night(fx0, fz) { setTOD('night', V3(fx0, 0, fz)); hemi.intensity = 1.5; hemi.color.set(0xa8b8f0); fx.weather('snow', { density: 0.6 }); }
function streetSigns(t) { sCookies.visible = sNap.visible = sCandy.visible = true; oSign[ownerState(t)].visible = true; }
const faceTo = (c, x, z) => Math.atan2(x - c.g.position.x, z - c.g.position.z);
function sway(c, t, a = 1) { c.headG.rotation.z = Math.sin(t * 1.7) * 0.05 * a; c.headG.rotation.y += Math.sin(t * 1.1 + 1) * 0.05 * a; c.armL.rotation.z = Math.max(c.armL.rotation.z, -0.08) - 0.04 + Math.sin(t * 1.3) * 0.03; c.armR.rotation.z = Math.min(c.armR.rotation.z, 0.08) + 0.04 - Math.sin(t * 1.5) * 0.03; }
function owenStand(x, z, ry, t, ex = 'smile') { place(owen, x, SWK, z, ry, KIDS); owen.setExpr(ex); sway(owen, t); return owen; }
function watchers(list, t, ex = 'shock') { list.forEach(([x, z, i]) => { const k = crowd[i]; place(k, x, gy(x), z, faceTo(k, side(x) * -11, HZ.owen)); k.setExpr(ex); k.armL.rotation.z = -0.12; k.armR.rotation.z = 0.12; k.headG.rotation.z = Math.sin(t * 1.4 + i) * 0.05; }); }
function side(x) { return x > 0 ? 1 : -1; }
function grandmaHold(t, pose = 'serve') { grandma.armR.rotation.x = -1.25; grandma.armR.rotation.z = 0.1; grandma.armL.rotation.x = -0.15; plateHeld.rotation.x = 1.25; plateHeld.position.set(0, 0.0, 0.07); grandma.hold(plateHeld, 'R'); plateHeld.visible = true; }

// ===== shot helpers =====
const camK = (p0, p1, l0, l1, u, fov, shake, t) => cam(p0, p1, l0, l1, u, fov, shake, t);
const DROP = 24.2;
function crumbsFall(t) { /* cookies and the plate leave Grandma's hand at DROP and clatter on the sidewalk */
  const a = t - DROP; if (a < 0) return; const gx = grandma.g.position.x, gz = grandma.g.position.z, floor = SWK + 0.03;
  const one = (m, vx, vz, spin, ry0) => { let y = 1.15 - 0.5 * 9.8 * a * a; let x = gx - 0.35 + vx * Math.min(a, 0.5), z = gz + 0.1 + vz * Math.min(a, 0.5); if (y <= floor) { const b = a - Math.sqrt(2 * (1.15 - floor) / 9.8); y = floor + Math.abs(Math.sin(Math.max(0, b) * 9)) * 0.08 * Math.exp(-Math.max(0, b) * 5); } m.visible = true; m.position.set(x, y, z); m.rotation.set(0, ry0 + spin * Math.min(a, 0.6), a < 0.5 ? spin * 0.5 * a : 0); };
  one(plateFall, -0.5, 0.0, 3, 0); crumbs.forEach((c, i) => one(c, -0.9 + i * 0.4, (i % 3 - 1) * 0.5, 4 + i, i));
}

// ===== hook (also the loop tail): Grandma Park under her glowing COOKIES lights =====
function hookScene(hk, off) {
  night(0, HZ.grandma); streetSigns(0); lit(2.5, 2.6, HZ.grandma - 3, 20);
  place(grandma, 5.4, SWK, HZ.grandma, -Math.PI / 2, 0.97); grandma.setExpr('happy'); grandmaHold(hk); grandma.headG.rotation.z = Math.sin(hk * 3) * 0.05;
  fx.sparkles(off + 0.2, [7.0, 4.3, HZ.grandma], { size: 0.9, color: '#ffd9a0', n: 10 });
}
const HOOK_CAM = [[-4.9, 1.55, HZ.grandma - 1.6], [-4.7, 1.6, HZ.grandma - 1.4], [7.4, 2.2, HZ.grandma + 0.2], [7.4, 2.25, HZ.grandma + 0.2]];

const PUNCH = [24.3, 43.3, 53.3];
const SHOTS = [
  // 1. HOOK
  { s: 0, e: 1.5, f(lt, u, t) { hookScene(t, 0); cam(...HOOK_CAM, u, 46); HANDHELD = 0; FOCUS = V3(7.4, 3.2, HZ.grandma); } },
  // 2. "In this town, your Christmas lights spell out exactly what you're thinking." rise over the street, all the signs glowing
  { s: 1.5, e: 3.56, f(lt, u, t) { night(3, 74); streetSigns(0); lit(0, 3.5, 66, 24);
    place(dentist, 5.4, SWK, HZ.dentist, -Math.PI / 2, 1.05); dentist.setExpr('smile'); sway(dentist, t);
    cam([-5.2, 1.9, 62.5], [-5.0, 3.2, 60.5], [7.3, 3.6, 77.0], [7.3, 3.9, 79.5], u, 58); FOCUS = V3(7.3, 4.0, 72); } },
  // 3a. Grandma Park close
  { s: 3.56, e: 4.28, f(lt, u, t) { night(3, HZ.grandma); lit(1.5, 2.8, HZ.grandma - 2.2, 18); place(grandma, 5.4, SWK, HZ.grandma, -Math.PI / 2, 0.97); grandma.setExpr('happy'); grandmaHold(t); grandma.headG.rotation.y = Math.sin(t * 3) * 0.08;
    cam([1.5, 1.75, HZ.grandma - 1.9], [1.8, 1.72, HZ.grandma - 1.6], [5.4, 1.65, HZ.grandma + 0.1], [5.4, 1.65, HZ.grandma + 0.1], u, 40); } },
  // 3b. "lights say cookies": the sign, full frame
  { s: 4.28, e: 5.0, f(lt, u, t) { night(0, HZ.grandma); streetSigns(0); lit(1.5, 2.6, HZ.grandma - 3, 20);
    place(grandma, 5.4, SWK, HZ.grandma, -Math.PI / 2, 0.97); grandma.setExpr('happy'); grandmaHold(t); fx.sparkles(4.3, [7.2, 5.5, HZ.grandma], { size: 0.8, color: '#ffd9a0', n: 14 });
    cam([-4.9, 1.5, HZ.grandma - 1.4], [-4.6, 1.55, HZ.grandma - 1.2], [7.4, 2.2, HZ.grandma + 0.2], [7.4, 2.25, HZ.grandma + 0.2], u, 46); FOCUS = V3(7.4, 3.5, HZ.grandma); } },
  // 4a. Mister Grant, sleepy
  { s: 5.0, e: 5.98, f(lt, u, t) { night(3, HZ.grant); lit(1.5, 2.8, HZ.grant - 2.2, 18); place(grant, 5.4, SWK, HZ.grant, -Math.PI / 2); grant.setExpr('sleep'); grant.headG.rotation.z = 0.2 + Math.sin(t * 1.2) * 0.04; grant.headG.rotation.x = 0.15;
    fx.pop(5.5, 'ZZZ', grant, { size: 0.7 });
    cam([1.6, 1.85, HZ.grant - 2.0], [1.9, 1.82, HZ.grant - 1.7], [5.4, 1.8, HZ.grant + 0.1], [5.4, 1.8, HZ.grant + 0.1], u, 40); } },
  // 4b. NAP TIME
  { s: 5.98, e: 7.34, f(lt, u, t) { night(0, HZ.grant); streetSigns(0); lit(1.5, 2.6, HZ.grant - 3, 20);
    place(grant, 5.4, SWK, HZ.grant, -Math.PI / 2); grant.setExpr('sleep'); grant.headG.rotation.z = 0.2; grant.headG.rotation.x = 0.15; fx.sparkles(6.1, [7.2, 5.5, HZ.grant], { size: 0.8, color: '#9ad1ff', n: 14 });
    cam([-4.9, 1.5, HZ.grant - 1.4], [-4.6, 1.55, HZ.grant - 1.2], [7.4, 2.2, HZ.grant + 0.2], [7.4, 2.25, HZ.grant + 0.2], u, 46); FOCUS = V3(7.4, 3.5, HZ.grant); } },
  // 5a. dentist
  { s: 7.34, e: 8.28, f(lt, u, t) { night(3, HZ.dentist); lit(1.5, 2.8, HZ.dentist - 2.2, 18); place(dentist, 5.4, SWK, HZ.dentist, -Math.PI / 2, 1.05); dentist.setExpr('grin'); dentist.headG.rotation.z = Math.sin(t * 2) * 0.05;
    cam([1.6, 1.9, HZ.dentist - 2.0], [1.9, 1.87, HZ.dentist - 1.7], [5.4, 1.85, HZ.dentist + 0.1], [5.4, 1.85, HZ.dentist + 0.1], u, 40); } },
  // 5b. EAT MORE CANDY
  { s: 8.28, e: 9.41, f(lt, u, t) { night(0, HZ.dentist); streetSigns(0); lit(1.5, 2.6, HZ.dentist - 3, 20);
    place(dentist, 5.4, SWK, HZ.dentist, -Math.PI / 2, 1.05); dentist.setExpr('grin'); fx.sparkles(8.3, [7.2, 5.7, HZ.dentist], { size: 0.8, color: '#ff9fd0', n: 16 });
    cam([-4.9, 1.5, HZ.dentist - 1.4], [-4.6, 1.55, HZ.dentist - 1.2], [7.4, 2.3, HZ.dentist + 0.2], [7.4, 2.35, HZ.dentist + 0.2], u, 48); FOCUS = V3(7.4, 3.6, HZ.dentist); } },
  // 6a. "I'm Owen..." medium close-up
  { s: 9.41, e: 11.1, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'happy'); owen.headG.rotation.y = -0.15 * Math.sin(t * 1.5); 
    cam([-2.2, 1.45, HZ.owen - 2.4], [-2.6, 1.42, HZ.owen - 2.0], [-5.4, 1.38, HZ.owen], [-5.4, 1.38, HZ.owen], u, 38); } },
  // 6b. "this year I bought Mom the perfect present"
  { s: 11.1, e: 12.71, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'smug'); owen.armR.rotation.z = 0.9 * easeOutBack(clamp(lt / 0.4)); owen.armR.rotation.x = -0.4;
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.4, 1.5, HZ.owen - 2.2], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 36); } },
  // 7a. closet: the golden snow globe
  { s: 12.71, e: 14.2, f(lt, u, t) { setTOD('interior', V3(CX, 0, 0)); hemi.intensity = 0.7; hemi.color.set(0xffe4b8); closet.visible = true; globe.position.set(-0.2, 1.61, -1.85); gTop.rotation.y = 0; globeFlakes(t); globe.rotation.y = t * 0.5;
    closetLight.position.set(CX - 0.4, 2.2, -0.6); closetLight.intensity = 14; fx.sparkles(13.0, [CX - 0.2, 2.2, -1.7], { size: 0.5, color: '#ffe066', n: 14, life: 1.1 }); fx.sparkles(13.7, [CX + 0.1, 2.3, -1.7], { size: 0.5, color: '#ffffff', n: 10, life: 1.1 });
    cam([CX + 0.7, 2.25, 2.3], [CX + 0.3, 2.28, 1.9], [CX - 0.2, 2.2, -1.85], [CX - 0.2, 2.25, -1.85], u, 34); } },
  // 7b. "hidden in my closet": Owen sneaks a look, shelf in view
  { s: 14.2, e: 15.36, f(lt, u, t) { setTOD('interior', V3(CX, 0, 0)); hemi.intensity = 0.7; hemi.color.set(0xffe4b8); closet.visible = true; globe.position.set(-0.2, 1.61, -1.85); globe.rotation.y = t * 0.5; globeFlakes(t); closetLight.position.set(CX - 0.4, 2.6, 0.2); closetLight.intensity = 14;
    place(owen, CX + 0.55, 0.1, -0.95, 0.15, KIDS); owen.setExpr('smug'); owen.headG.rotation.y = -0.5; owen.headG.rotation.x = -0.1; owen.armL.rotation.z = -0.3; owen.armR.rotation.z = 0.3; sway(owen, t);
    cam([CX + 0.35, 1.62, 3.6], [CX + 0.1, 1.64, 3.2], [CX + 0.28, 1.6, -0.9], [CX + 0.28, 1.62, -0.9], u, 40); } },
  // 8a. "The problem?"
  { s: 15.36, e: 16.26, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'nervous'); 
    cam([-2.4, 1.45, HZ.owen - 2.3], [-2.7, 1.45, HZ.owen - 1.9], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 36); } },
  // 8b. "My house has the biggest lights on the whole street": wide on Owen's house, bulbs everywhere
  { s: 16.26, e: 18.77, f(lt, u, t) { night(-3, HZ.owen); lit(1.5, 3.0, HZ.owen - 4, 22); streetSigns(t);
    cam([3.6, 1.5, HZ.owen - 6.0], [4.3, 1.55, HZ.owen - 6.5], [-7.2, 1.9, HZ.owen - 0.2], [-7.2, 2.2, HZ.owen], u, 54); FOCUS = V3(-7.4, 3.8, HZ.owen); } },
  // 9a. [Click.] Owen walks home
  { s: 18.77, e: 20.08, f(lt, u, t) { night(-4, HZ.owen); lit(0, 3, HZ.owen - 6, 20); const z = lerp(HZ.owen - 7.8, HZ.owen - 4.1, ease(lt / 1.3)); place(owen, -4.7, SWK, z, 0, KIDS); walk(owen, lt * 9, 0.5); owen.setExpr('smile');
    cam([-2.2, 1.3, 71.0], [-2.4, 1.3, 73.6], [-4.6, 1.2, 77.5], [-4.6, 1.2, 80.5], u, 46); } },
  // 9b. the lights light up: SNOW GLOBE (wide, Owen at the bottom)
  { s: 20.08, e: 21.9, f(lt, u, t) { night(-3, HZ.owen); lit(1.5, 3.0, HZ.owen - 4, 24); streetSigns(t); owenStand(-5.3, HZ.owen - 1.0, 0.4, t, lt > 0.5 ? 'shock' : 'smile'); if (lt > 0.5) { const k = easeOutBack(clamp((lt - 0.5) / 0.25), 2.5); owen.armL.rotation.z = -1.0 * k; owen.armR.rotation.z = 1.0 * k; }
    fx.sound(20.08, 'CLICK!', V3(-7.3, 6.6, HZ.owen), { source: 'center', size: 0.8 }); fx.sparkles(20.1, [-7.2, 6.6, HZ.owen - 1.2], { size: 1.0, color: '#ffe066', n: 18 }); fx.sparkles(20.25, [-7.2, 6.6, HZ.owen + 1.4], { size: 1.0, color: '#ffffff', n: 18 }); fx.flash(20.1, [-7.0, 6.8, HZ.owen], { size: 1.0, color: '#ffe9a0' });
    cam([3.6, 1.5, HZ.owen - 6.0], [4.3, 1.55, HZ.owen - 6.5], [-7.2, 1.9, HZ.owen - 0.2], [-7.2, 2.2, HZ.owen], u, 54); FOCUS = V3(-7.4, 3.8, HZ.owen); } },
  // 10a. "The whole street stopped." neighbours frozen on the far sidewalk, staring up at the glowing panel (camera on Owen's side)
  { s: 21.9, e: 23.38, f(lt, u, t) { night(3, 79.4); lit(-3.0, 3.2, 79.4, 26); const gz = [[grandma, 77.6], [grant, 78.7], [dentist, 79.8], [crowd[1], 80.7], [crowd[2], 81.5]];
    gz.forEach(([c, z], i) => { place(c, 5.0 + (i % 2) * 0.5, SWK, z, -Math.PI / 2 + (i - 2) * 0.06, c === dentist ? 1.05 : c === grandma ? 0.97 : 1); c.setExpr('shock'); c.headG.rotation.x = -0.3; c.armL.rotation.z = -0.5 - (i % 3) * 0.15; c.armR.rotation.z = 0.5 + ((i + 1) % 3) * 0.15; if (i % 2) walk(c, 1.1 + i, 0.45); });
    grandmaHold(t); grandma.armL.rotation.z = -0.5; place(crowd[3], 4.6, SWK, 76.8, -Math.PI / 2, 1); crowd[3].setExpr('shock'); crowd[3].headG.rotation.x = -0.3;
    fx.pop(22.15, 'GASP!', V3(5.2, 3.6, 79.4), { size: 0.9 });
    cam([-3.8, 1.3, 79.4], [-3.9, 1.3, 79.2], [5.2, 1.6, 79.4], [5.2, 1.6, 79.4], u, 50); } },
  // 10b. Grandma Park drops her cookies
  { s: 23.38, e: 25.08, f(lt, u, t) { night(3, HZ.grandma); lit(1.5, 2.8, HZ.grandma - 2.4, 20); place(grandma, 5.4, SWK, HZ.grandma, -Math.PI / 2 - 0.3, 0.97); grandma.setExpr(t < DROP ? 'nervous' : 'shock');
    if (t < DROP - 0.05) grandmaHold(t); else { grandma.armR.rotation.x = -1.25 + 1.0 * easeOutBack(clamp((t - DROP + 0.05) / 0.3)); grandma.armL.rotation.z = -0.9; grandma.armR.rotation.z = 0.9 * easeOutBack(clamp((t - DROP) / 0.3)); }
    crumbsFall(t); fx.impact(DROP + 0.38, [grandma.g.position.x - 0.5, SWK + 0.02, grandma.g.position.z + 0.2], { kind: 'land', size: 0.6 }); fx.pop(DROP + 0.4, 'CLINK!', V3(grandma.g.position.x - 0.5, 1.2, grandma.g.position.z), { size: 0.8 });
    cam([1.8, 1.7, HZ.grandma - 2.6], [2.1, 1.7, HZ.grandma - 2.3], [5.0, 1.5, HZ.grandma + 0.1], [5.0, 1.4, HZ.grandma + 0.1], u, 42); } },
  // 11a. "I panicked, and thought about pizza." Owen close, thought bubble with pizza
  { s: 25.08, e: 26.95, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, lt < 1.2 ? 'shock' : 'nervous'); owen.headG.rotation.z = Math.sin(t * 22) * 0.04; 
    if (t > 26.3) showBubble(owen, 'pizza', 0.4, 1, 0.12);
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.8, 1.5, HZ.owen - 2.2], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 40); } },
  // 11b. "The lights spelled PIZZA."
  { s: 26.95, e: 28.62, f(lt, u, t) { night(-3, HZ.owen); lit(1.5, 3.0, HZ.owen - 4, 24); streetSigns(t); owenStand(-5.3, HZ.owen - 1.0, 0.4, t, 'nervous'); owen.headG.rotation.z = Math.sin(t * 20) * 0.04;
    fx.sparkles(26.75, [-7.2, 6.6, HZ.owen], { size: 1.0, color: '#ff8a3d', n: 18 });
    cam([3.6, 1.5, HZ.owen - 6.0], [3.6, 1.5, HZ.owen - 6.0], [-7.2, 1.9, HZ.owen - 0.2], [-7.2, 1.9, HZ.owen - 0.2], u, 54); HANDHELD = 0; FOCUS = V3(-7.4, 3.8, HZ.owen); } },
  // 12a. "I thought about dinosaurs, and socks, and homework."
  { s: 28.62, e: 29.9, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'strain'); owen.headG.rotation.z = Math.sin(t * 20) * 0.04; 
    if (t > 29.14) showBubble(owen, 'dino', 0.4, 1, 0.12);
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.8, 1.5, HZ.owen - 2.2], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 40); } },
  // 12b. the sign cycles DINOSAURS, SOCKS, HOMEWORK
  { s: 29.9, e: 31.6, f(lt, u, t) { night(-3, HZ.owen); lit(1.5, 3.0, HZ.owen - 4, 24); streetSigns(t); owenStand(-5.3, HZ.owen - 1.0, 0.4, t, 'strain'); owen.headG.rotation.z = Math.sin(t * 20) * 0.04;
    cam([3.6, 1.5, HZ.owen - 6.0], [4.3, 1.55, HZ.owen - 6.5], [-7.2, 1.9, HZ.owen - 0.2], [-7.2, 2.2, HZ.owen], u, 56); FOCUS = V3(-7.4, 3.8, HZ.owen); } },
  // 12c. "Anything but the globe." Owen strains, globe sign flickers in
  { s: 31.6, e: 32.85, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'strain'); owen.headG.rotation.z = Math.sin(t * 24) * 0.05; owen.armL.rotation.z = -0.3; owen.armR.rotation.z = 0.3; 
    cam([-2.5, 1.5, HZ.owen - 2.4], [-2.8, 1.5, HZ.owen - 2.0], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 36); } },
  // 13. Mom's car pulls into the driveway
  { s: 32.85, e: 35.06, f(lt, u, t) { night(-3, 98); lit(-2, 3.2, 88, 24); streetSigns(t);
    let x, z, ry; if (lt < 1.2) { x = -1.8; z = lerp(124, 98, ease(lt / 1.2)); ry = Math.PI; } else { const q = ease((lt - 1.2) / 0.9); x = lerp(-1.8, CARX, q); z = lerp(98, 89.9, q); ry = lerp(Math.PI, Math.PI * 1.5, q); }
    carAt(x, z, ry); /* Owen is at his door, out of this shot */
    cam([-1.9, 1.25, 78.0], [-2.1, 1.3, 78.6], [-1.6, 1.3, 100], [-2.8, 1.3, 96], u, 46); } },
  // 14a. "I tried so hard not to think": Owen eyes shut, fists
  { s: 35.06, e: 36.7, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'strain'); owen.headG.rotation.z = Math.sin(t * 26) * 0.05; owen.armL.rotation.z = -0.35; owen.armR.rotation.z = 0.35; carAt(CARX, 89.9, Math.PI * 1.5);
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.8, 1.5, HZ.owen - 2.2], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 40); } },
  // 14b. "my brain went totally blank": empty bubble ...
  { s: 36.7, e: 38.36, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, lt > 0.45 ? 'sleep' : 'shock'); carAt(CARX, 89.9, Math.PI * 1.5);
    if (lt > 0.4) { showBubble(owen, 'dots', 0.4, 1, 0.12); }
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.5, 1.5, HZ.owen - 2.0], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 38); } },
  // 15a. "The lights blinked": panel blinks, Mom by the car, looking up
  { s: 38.36, e: 39.72, f(lt, u, t) { night(-3, 87); lit(1.5, 3.0, 82, 24); streetSigns(t); carAt(CARX, 89.9, Math.PI * 1.5); place(mom, -5.0, SWK, 86.9, 1.57, 1); mom.setExpr('shock'); mom.headG.rotation.x = -0.35; owenStand(-5.4, HZ.owen - 1.6, 1.57, t, 'sleep');
    cam([5.4, 1.5, 81.5], [5.9, 1.55, 82.0], [-7.2, 2.3, 85.1], [-7.2, 2.3, 85.1], u, 60); FOCUS = V3(-7.4, 3.4, 85); } },
  // 15b. "and spelled HI MOM"
  { s: 39.72, e: 41.07, f(lt, u, t) { night(-3, 87); lit(1.5, 3.0, 82, 24); streetSigns(t); carAt(CARX, 89.9, Math.PI * 1.5); place(mom, -5.0, SWK, 86.9, 1.57, 1); mom.setExpr('happy'); mom.headG.rotation.x = -0.25; owenStand(-5.4, HZ.owen - 1.6, 1.57, t, 'smile');
    fx.sparkles(39.74, [-7.2, 6.3, 87.0], { size: 0.9, color: '#ff8fd0', n: 12 }); fx.sparkles(40.06, [-7.2, 6.3, 83.0], { size: 0.9, color: '#ffffff', n: 12 });
    cam([5.4, 1.5, 81.5], [5.9, 1.55, 82.0], [-7.2, 2.3, 85.1], [-7.2, 2.3, 85.1], u, 60); FOCUS = V3(-7.4, 3.4, 85); } },
  // 16a. "She smiled" (Mom close)
  { s: 41.07, e: 41.9, f(lt, u, t) { night(-5, 87); lit(-1.2, 2.6, 85, 18); carAt(CARX, 89.9, Math.PI * 1.5); place(mom, -5.3, SWK, 87.6, 2.2, 1); mom.setExpr('happy'); mom.headG.rotation.z = Math.sin(t * 2) * 0.05; owenStand(-5.6, HZ.owen - 1.4, Math.PI / 2 - 0.1, t, 'smile');
    cam([-2.2, 1.7, 83.9], [-2.4, 1.7, 84.3], [-5.3, 1.65, 87.6], [-5.3, 1.65, 87.6], u, 38); } },
  // 16b. "and walked inside" (Mom walks to the front door and goes in)
  { s: 41.9, e: 43.14, f(lt, u, t) { night(-3, 86); lit(1.5, 3.0, 82, 22); streetSigns(t); carAt(CARX, 89.9, Math.PI * 1.5); const k = ease(clamp(lt / 1.1)); const x = lerp(-5.0, -8.4, k), z = lerp(86.9, 86.1, k); place(mom, x, SWK, z, -Math.PI / 2 - 0.15, 1); mom.setExpr('smile'); walk(mom, lt * 8, 0.5); if (x < -8.3) mom.g.visible = false;
    owenStand(-5.4, HZ.owen - 2.6, 1.9, t, 'smile');
    cam([5.6, 1.5, 80.0], [5.4, 1.5, 81.0], [-7.2, 2.2, 85.2], [-7.2, 2.2, 85.2], u, 60); } },
  // 17a. "I'd done it." relief ([Phew.])
  { s: 43.14, e: 44.02, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'happy'); owen.headG.rotation.x = -0.15 * Math.sin(clamp(lt / 0.5) * 3.14); carAt(CARX, 89.9, Math.PI * 1.5);
    fx.sound(43.2, 'PHEW!', owen, { source: 'mouth', size: 0.5 });
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.8, 1.5, HZ.owen - 2.2], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 38); } },
  // 17b. "Then I looked at her car." Owen glances over, then the car
  { s: 44.02, e: 44.8, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, lt > 0.3 ? 'nervous' : 'smile'); owen.headG.rotation.y = -0.9 * easeInOutBack(clamp((lt - 0.1) / 0.45), 1.0); carAt(CARX, 89.9, Math.PI * 1.5);
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.8, 1.5, HZ.owen - 2.2], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 38); } },
  { s: 44.8, e: 45.44, f(lt, u, t) { night(-4, 89); lit(-1.0, 3.2, 84, 22); carAt(CARX, 89.9, Math.PI * 1.5); place(owen, -6.8, SWK, 89.9, 2.9, KIDS); owen.setExpr('nervous'); sway(owen, t);
    cam([-0.6, 1.4, 82.5], [-1.2, 1.4, 83.5], [-4.2, 1.9, 89.9], [-4.2, 2.0, 89.9], u, 46); } },
  // 18. "It had lights too, a tiny string on the roof." (the roof string switches on)
  { s: 45.44, e: 47.92, f(lt, u, t) { night(-4, 89); lit(-1.0, 3.2, 84, 24); carAt(CARX, 89.9, Math.PI * 1.5); carSignAt('string'); if (t > 46.7) dimHL(0.15); fx.sparkles(45.55, [CARX + 0.2, 3.0, 89.9], { size: 0.5, color: '#ffe066', n: 10 });
    place(owen, -6.8, SWK, 89.9, 2.9, KIDS); owen.setExpr('nervous'); sway(owen, t);
    cam([-3.0, 1.3, 76.6], [-3.4, 1.45, 79.0], [-4.3, 1.8, 89.9], [-4.3, 2.0, 89.9], u, 46); } },
  // 19a. "They spelled one word," PUPPY forms on the roof
  { s: 47.92, e: 49.4, f(lt, u, t) { night(-4, 89); lit(-1.0, 3.4, 85, 24); carAt(CARX, 89.9, Math.PI * 1.5); carSignAt('word'); dimHL(0.15); fx.sparkles(48.3, [CARX + 0.2, 3.35, 89.9], { size: 0.5, color: '#ffe066', n: 12 });
    cam([-3.0, 1.6, 83.0], [-3.4, 1.7, 82.0], [-3.7, 2.35, 89.9], [-3.7, 2.4, 89.9], u, 42); FOCUS = V3(CARX + 0.2, 2.5, 89.9); } },
  // 19b. "with an arrow pointing at me. PUPPY." the arrow points at Owen
  { s: 49.4, e: 50.5, f(lt, u, t) { night(-4, 89); lit(-1.0, 3.2, 84, 24); carAt(CARX, 89.9, Math.PI * 1.5); carSignAt('arrow'); fx.sparkles(49.45, [CARX + 0.2, 3.3, 89.9], { size: 0.5, color: '#ffffff', n: 10 });
    place(owen, -6.8, SWK, 89.9, 2.9, KIDS); owen.setExpr(t > 50.2 ? 'shock' : 'nervous'); owen.armL.rotation.z = -0.3; owen.armR.rotation.z = 0.3; sway(owen, t);
    cam([-3.6, 1.2, 77.0], [-3.6, 1.2, 77.0], [-5.0, 1.7, 89.9], [-5.0, 1.7, 89.9], u, 46); HANDHELD = 0; dimHL(0.15); FOCUS = V3(-5.0, 2.2, 89.9); } },
  // 19c. Owen's gulp
  { s: 50.5, e: 51.31, f(lt, u, t) { night(-5, 89); lit(-3.5, 2.6, 86, 20); place(owen, -6.8, SWK, 89.9, 2.9, KIDS); owen.setExpr('shock'); owen.headG.rotation.z = Math.sin(t * 25) * 0.04; carAt(CARX, 89.9, Math.PI * 1.5); carSignAt('arrow');
    cam([-4.4, 1.5, 85.2], [-4.6, 1.5, 85.6], [-6.8, 1.45, 89.9], [-6.8, 1.45, 89.9], u, 36); } },
  // 20. "Now I have to not think about that." Owen strains
  { s: 51.31, e: 53.17, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'strain'); owen.headG.rotation.z = Math.sin(t * 24) * 0.05; owen.armL.rotation.z = -0.35; owen.armR.rotation.z = 0.35; carAt(CARX, 89.9, Math.PI * 1.5);
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.8, 1.5, HZ.owen - 2.2], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 36); } },
  // 21a. "Too late." Owen's face, lights flicker in the corner
  { s: 53.17, e: 54.6, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 18); owenStand(-5.4, HZ.owen, 2.2, t, 'shock'); owen.armL.rotation.z = -0.8; owen.armR.rotation.z = 0.8; carAt(CARX, 89.9, Math.PI * 1.5);
    cam([-2.6, 1.5, HZ.owen - 2.6], [-2.9, 1.5, HZ.owen - 2.1], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 38); } },
  // 21b. "My lights just spelled PUPPY," huge
  { s: 54.6, e: 56.59, f(lt, u, t) { night(-3, HZ.owen); lit(1.5, 3.0, HZ.owen - 4, 26); streetSigns(t); carAt(CARX, 89.9, Math.PI * 1.5); owenStand(-5.3, HZ.owen - 1.0, 0.4, t, 'shock'); owen.armL.rotation.z = -1.0; owen.armR.rotation.z = 1.0;
    fx.sparkles(54.86, [-7.2, 6.6, HZ.owen - 1.4], { size: 1.0, color: '#ffe066', n: 22 }); fx.sparkles(55.0, [-7.2, 6.6, HZ.owen + 1.4], { size: 1.0, color: '#ffffff', n: 22 }); fx.flash(54.86, [-7.0, 6.9, HZ.owen], { size: 1.2, color: '#ffe9a0' }); fx.pop(55.0, 'WOOF!', V3(-7.3, 6.4, HZ.owen + 2.2), { size: 0.9 });
    cam([3.6, 1.5, HZ.owen - 6.0], [4.2, 1.55, HZ.owen - 6.2], [-7.2, 1.9, HZ.owen - 0.2], [-7.2, 2.0, HZ.owen], ease(clamp((lt - 0.8) / 1.1)), 58); FOCUS = V3(-7.4, 4.0, HZ.owen); } },
  // 22a. "In this town, your lights spell what you're thinking,"
  { s: 56.59, e: 59.0, f(lt, u, t) { night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 20); owenStand(-5.4, HZ.owen, 2.25, t, 'smile'); carAt(CARX, 89.9, Math.PI * 1.5);
    cam([-2.2, 1.45, HZ.owen - 3.0], [-2.7, 1.45, HZ.owen - 2.5], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 38); } },
  // 22b. "and I'm thinking puppy." sheepish grin, puppy in the thought bubble
  { s: 59.0, e: END - 0.7, f(lt, u, t) { FLASH = ease((t - (END - 0.85)) / 0.15); night(-5, HZ.owen); lit(-1.2, 2.6, HZ.owen - 2.2, 20); owenStand(-5.4, HZ.owen, 2.25, t, 'grin'); owen.headG.rotation.z = Math.sin(t * 3) * 0.06; carAt(CARX, 89.9, Math.PI * 1.5);
    showBubble(owen, 'pup', 0.42 * easeOutBack(clamp((t - 59.4) / 0.3), 2.5) + 0.0001, 1, 0.12);
    cam([-2.6, 1.45, HZ.owen - 2.8], [-2.9, 1.45, HZ.owen - 2.4], [-5.4, 1.4, HZ.owen], [-5.4, 1.4, HZ.owen], u, 36); } },
  // 23. loop: rise, white-out, land exactly on the hook
  { s: END - 0.7, e: END, f(lt, u, t) { const hk = t - END; hookScene(hk, END);
    const A = HOOK_CAM, k = 1 - ease(lt / 0.7); FLASH = lt < 0.15 ? 1 : 1 - ease((lt - 0.15) / 0.45);
    cam([A[0][0] - 0.3 * k, A[0][1] + 2.0 * k, A[0][2] + 1.2 * k], A[0], [7.4, 3.8 * k + A[2][1] * (1 - k), HZ.grandma + 0.2 * (1 - k)], A[2], 0, 46); HANDHELD = 0; FOCUS = V3(7.4, 3.2, HZ.grandma); } },
];
function postDraw(t) { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
