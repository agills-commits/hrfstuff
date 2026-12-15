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
  root.userData = { head, body, arms, s: 0.88 + (i % 3) * 0.1, i }; root.visible = false; scene.add(root); specials.push(root); snowmen.push(root); return root;
}
for (let i = 0; i < 8; i++) mkSnowman(i);
/* pose a snowman: x,z world-local; ry = body yaw; walk = waddle amount 0..1; hop = extra bounce; headYaw relative to body */
function snowAt(i, x, z, ry, t, walkAmt = 0, headYaw = 0, hop = 0) {
  const r = snowmen[i], u = r.userData; r.visible = true; const ph = t * 7.5 + i * 1.3;
  r.position.set(x + OX, Math.abs(Math.sin(ph)) * 0.07 * walkAmt + hop, z); r.rotation.set(0, ry, Math.sin(ph) * 0.13 * walkAmt); r.scale.setScalar(u.s);
  u.head.rotation.set(0.04 * Math.sin(t * 2 + i), headYaw + 0.05 * Math.sin(t * 1.3 + i), Math.sin(ph + 1) * 0.06 * walkAmt);
  u.arms[0].rotation.z = 0.35 * Math.sin(ph) * walkAmt; u.arms[1].rotation.z = -0.35 * Math.sin(ph) * walkAmt; u.body.rotation.z = 0; return r; }
const QZ = i => 5.2 + 1.85 * i;
const QP = i => [(i % 2 ? 0.85 : -0.85) * (1 - 0.05 * i), QZ(i)];
const SP = i => [[-3.2, 2.6, -2.4, 3.4, -3.4, 1.6, -3.0, 2.8][i], QZ(i) + 4.6 + 0.6 * i];
const ARR = i => 65.0 + 0.38 * i; /* arrival times at the line, one by one */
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
const fridgeMat = new THREE.MeshStandardMaterial({ color: 0xcfd6de, roughness: 0.6, metalness: 0.0 });
const carrots = [];
{ const K = new THREE.Group(); K.position.set(KX, 0, 0); scene.add(K);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshStandardMaterial({ map: noiseTex('#d9d2c2', ['#cfc7b4', '#e4ddcd'], 256, 6, 32), roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.03; K.add(floor);
  const wm = new THREE.MeshStandardMaterial({ color: 0xe8d9a8, roughness: 0.9 });
  sbox(6.2, 3.4, 0.2, wm, 0, 1.7, -2.6, K, { sharp: true }); sbox(6.2, 3.4, 0.2, wm, 0, 1.7, 2.6, K, { sharp: true }); sbox(0.2, 3.4, 5.2, wm, -3.1, 1.7, 0, K, { sharp: true }); sbox(0.2, 3.4, 5.2, wm, 3.1, 1.7, 0, K, { sharp: true }); sbox(6.2, 0.2, 5.2, '#d8cdb0', 0, 3.4, 0, K, { sharp: true });
  /* fridge: body (white, tinted per shot), open door hinged at its left edge, glowing inside */
  const F = new THREE.Group(); F.position.set(0, 0, -1.7); K.add(F); K.userData.F = F;
  sbox(1.5, 2.5, 0.1, fridgeMat, 0, 1.25, -0.45, F); sbox(0.1, 2.5, 1.0, fridgeMat, -0.7, 1.25, 0, F); sbox(0.1, 2.5, 1.0, fridgeMat, 0.7, 1.25, 0, F); sbox(1.5, 0.1, 1.0, fridgeMat, 0, 2.5, 0, F); sbox(1.5, 0.1, 1.0, fridgeMat, 0, 0.02, 0, F);
  sbox(1.3, 2.3, 0.02, '#fff6e2', 0, 1.25, -0.39, F, { emissive: 0xfff2c8, emissiveIntensity: 0.25, sharp: true });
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
