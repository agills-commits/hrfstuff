// ---------- cast ----------
const RUST = '#a6542a';
const theo = makeChar({ name: 'Theo', shirt: '#f2a541', sleeve: '#f2a541', pants: '#3a5a8a', hair: '#4a2f1b', hairStyle: 'short', expr: 'deadpan', skin: '#e8b88a', shoes: '#5a3a22' });
for (const leg of [theo.legL, theo.legR]) { box(0.4, 0.34, 0.5, '#6b4a2b', 0, -0.6, 0.02, leg); box(0.44, 0.16, 0.54, '#3b2a18', 0, -0.76, 0.03, leg); box(0.16, 0.14, 0.14, '#3b2a18', 0.1, -0.5, 0.27, leg); box(0.12, 0.1, 0.12, '#3b2a18', -0.12, -0.62, 0.28, leg); }
for (const a of [theo.armL, theo.armR]) box(0.29, 0.22, 0.33, RUST, 0, -0.66, 0, a);
const ava = makeChar({ name: 'Ava', shirt: '#b06ae0', sleeve: '#b06ae0', pants: '#2d3a5a', hair: '#2a1a14', hairStyle: 'bun', expr: 'smile', skin: '#b9835a', shoes: '#f0f0f0' });
const crowdN = []; /* unnamed townsfolk: the first crowd chars */
function frozenPose(c, i) { c.armL.rotation.set(-0.5 + (i % 3) * 0.2, 0, 0.1); c.armR.rotation.set(0.5 - (i % 2) * 0.3, 0, -0.1); c.legL.rotation.x = 0.45; c.legR.rotation.x = -0.45; }

// ---------- off-town sets: the bedroom (z + 520) and the belfry stair (z - 520) ----------
function wallsAt(g, cx, cz, w, d, h, col, fcol) { /* a closed room with a floor, local to group g */
  box(w, 0.1, d, fcol, cx, -0.03, cz, g, { sharp: true }); const T = 0.3;
  box(w, h, T, col, cx, h / 2, cz - d / 2, g, { sharp: true }); box(w, h, T, col, cx, h / 2, cz + d / 2, g, { sharp: true });
  box(T, h, d, col, cx - w / 2, h / 2, cz, g, { sharp: true }); box(T, h, d, col, cx + w / 2, h / 2, cz, g, { sharp: true });
  box(w, 0.2, d, '#d8cdb8', cx, h + 0.1, cz, g, { sharp: true }); }
const BR = new THREE.Group(); BR.position.set(0, 0, BZ); scene.add(BR); makeInterior(0, BZ, 12, 10);
wallsAt(BR, 0, 0, 9, 8, 3.2, '#b9c3e6', '#a07850');
{ /* bed (head to the north wall), nightstand, window, rug, mud prints, boots */
  box(1.9, 0.35, 3.7, '#7a4a2a', -2.4, 0.2, -2.15, BR); const mt = box(1.8, 0.3, 3.5, '#f4f1ea', -2.4, 0.5, -2.15, BR);
  box(1.84, 0.4, 2.2, '#4a78c4', -2.4, 0.85, -1.4, BR);
  box(1.9, 1.3, 0.2, '#7a4a2a', -2.4, 0.75, -4.0, BR, { sharp: true });
  box(0.7, 0.7, 0.6, '#8b5a34', -0.95, 0.35, -3.6, BR);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.2, 12), mat('#444')); lampBase.position.set(-0.95, 0.8, -3.75); BR.add(lampBase);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.32, 14), new THREE.MeshStandardMaterial({ color: '#ffe8b0', emissive: '#ffb347', emissiveIntensity: 1.4 })); shade.position.set(-0.95, 1.05, -3.75); BR.add(shade);
  box(1.8, 1.5, 0.14, '#6b4a2b', 1.9, 1.7, -3.82, BR); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshStandardMaterial({ color: '#12204a', emissive: '#27428f', emissiveIntensity: 0.9 })); win.position.set(1.9, 1.7, -3.74); BR.add(win);
  box(0.06, 1.2, 0.04, '#6b4a2b', 1.9, 1.7, -3.72, BR); box(1.5, 0.06, 0.04, '#6b4a2b', 1.9, 1.7, -3.72, BR);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), mat('#c0564a')); rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.025, 0.3); BR.add(rug);
  const mudM = mat('#4a3320', { roughness: 1 }); for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), mudM); p.rotation.x = -Math.PI / 2; p.scale.set(0.75, 1.4, 1); p.position.set(1.9 - i * 0.22 + (i % 2) * 0.12, 0.03, -3.3 + i * 0.45); BR.add(p); }
  /* pair of muddy boots on the floor */
  for (const dx of [0, 0.5]) { const bo = new THREE.Group(); box(0.42, 0.55, 0.9, '#9a6a3a', 0, 0.3, 0, bo); box(0.46, 0.14, 0.95, '#4a3320', 0, 0.07, 0.02, bo); box(0.3, 0.2, 0.2, '#5a3a20', 0.05, 0.4, 0.4, bo); box(0.2, 0.14, 0.2, '#5a3a20', -0.08, 0.2, -0.25, bo); box(0.2, 0.1, 0.2, '#5a3a20', 0.12, 0.12, 0.1, bo); for (const [mx, my, mz] of [[0.0, 0.3, 0.45], [0.18, 0.5, 0.1], [-0.2, 0.22, -0.3], [0.2, 0.15, 0.48], [-0.22, 0.45, 0.2]]) { const mb = box(0.16, 0.12, 0.16, '#241508', mx, my, mz, bo); mb.rotation.y = mx * 9; }
  bo.position.set(-0.75 + dx * 0.3, 0.02, -2.75 + dx * 1.1); bo.rotation.y = Math.PI / 2 + 0.2 - dx * 0.4; BR.add(bo); } }
const pillow = new THREE.Group(); { const pl = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.22, 0.6, 3, 0.1), mat('#ffffff', { roughness: 0.9 })); pl.castShadow = true; pl.position.set(0, 0.11, 0); pillow.add(pl); BR.add(pillow); }
const noteM = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9, side: THREE.DoubleSide })); BR.add(noteM);
const bedDig = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ map: digTex('2:59'), emissive: 0xffffff, emissiveMap: digTex('2:59'), emissiveIntensity: 0.9 })); bedDig.position.set(-0.95, 0.86, -3.3); bedDig.rotation.x = -0.3; BR.add(bedDig);
function setBedDig(txt) { const tx = digTex(txt); bedDig.material.map = tx; bedDig.material.emissiveMap = tx; }
/* nine alarm clocks */
const alarmTex = clockTex(2, 55); const alarms = [];
function mkAlarm(col) { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 20), mat(col, { roughness: 0.4 })); body.rotation.x = Math.PI / 2; body.position.y = 0.34; body.castShadow = true; g.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), new THREE.MeshStandardMaterial({ map: alarmTex })); face.position.set(0, 0.34, 0.105); g.add(face);
  for (const x of [-0.17, 0.17]) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d6a21e', { metalness: 0.6 })); bl.position.set(x, 0.62, 0); bl.rotation.z = x > 0 ? -0.5 : 0.5; g.add(bl); }
  for (const x of [-0.2, 0.2]) box(0.06, 0.1, 0.06, '#333', x, 0.05, 0, g); g.userData.f = face; return g; }
for (let i = 0; i < 9; i++) { const a = mkAlarm(['#e63946', '#2a9d8f', '#f4a261', '#457b9d', '#e9c46a', '#9b5de5', '#06d6a0', '#ef476f', '#118ab2'][i]); a.scale.setScalar(0.85); a.visible = false; BR.add(a); alarms.push(a); }
box(2.9, 0.08, 1.4, '#9a6b3a', 1.25, 0.8, -0.7, BR); for (const [x, z] of [[-0.1, -1.3], [2.6, -1.3], [-0.1, -0.1], [2.6, -0.1]]) box(0.08, 0.78, 0.08, '#6b4a2b', x, 0.39, z, BR);
/* school corner (x + 12 of the bedroom group) */
const SC = new THREE.Group(); SC.position.set(14, 0, 0); BR.add(SC); wallsAt(SC, 0, 0, 8, 7, 3.4, '#cfe0c8', '#b89868'); makeInterior(14, BZ, 9, 8);
{ box(5, 1.6, 0.12, '#1f4d3a', 0, 1.9, -3.4, SC); box(5.2, 0.12, 0.2, '#8a5a34', 0, 1.06, -3.34, SC); const b = sign(['ABC'], 2.6, 0.9, { w: 512, h: 180, bg: '#1f4d3a', fg: '#f4f4f4', size: 120 }); b.position.set(-0.6, 2.05, -3.33); SC.add(b);
  box(1.6, 0.1, 0.9, '#caa472', 0, 0.85, -0.6, SC); for (const [x, z] of [[-0.7, -0.25], [0.7, -0.25], [-0.7, -0.95], [0.7, -0.95]]) box(0.1, 0.82, 0.1, '#6b4a2b', x, 0.41, z, SC);
  box(0.8, 0.08, 0.8, '#9a6b3a', 0, 0.55, 0.45, SC); box(0.8, 0.8, 0.08, '#9a6b3a', 0, 0.95, 0.85, SC); for (const [x, z] of [[-0.35, 0.1], [0.35, 0.1], [-0.35, 0.8], [0.35, 0.8]]) box(0.07, 0.52, 0.07, '#6b4a2b', x, 0.26, z, SC);
  box(0.6, 0.06, 0.45, '#c0392b', -0.2, 0.93, -0.55, SC); }
/* the belfry stair */
const BF = new THREE.Group(); BF.position.set(0, 0, FZ); scene.add(BF); makeInterior(0, FZ, 9, 9);
wallsAt(BF, 0, 0, 7, 7, 12.5, '#a69a82', '#7d7157');
{ for (let i = 0; i < 22; i++) box(0.9, 0.08, 0.1, '#6b4a2b', 3.1, 0.5 + i * 0.4, -1.0, BF, { sharp: true });
  box(0.1, 9.4, 0.1, '#6b4a2b', 2.7, 4.8, -1.0, BF, { sharp: true }); box(0.1, 9.4, 0.1, '#6b4a2b', 3.5, 4.8, -1.0, BF, { sharp: true });
  box(7, 0.3, 2.2, '#8a6a42', 0, 8.45, -2.4, BF, { sharp: true });
  box(7, 0.4, 0.4, '#6b4a2b', 0, 12.1, 1.6, BF, { sharp: true });
  for (const [x, y] of [[-1.5, 11.9], [1.5, 11.9]]) { const b = mkBell(1.15); b.position.set(x, y, 1.6); b.userData.sw = x; BF.add(b); }
  const bells = BF.children.filter(o => o.userData.sw !== undefined); BF.userData.bells = bells;
  box(1.7, 2.9, 0.3, '#2a1a0e', -1.5, 8.6 + 1.45, -3.35, BF, { sharp: true }); }
const bfDoor = new THREE.Group(); { box(1.5, 2.6, 0.1, '#6b4a2b', -0.75, 1.3, 0, bfDoor); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat('#d6a21e')); kn.position.set(-1.35, 1.2, 0.1); bfDoor.add(kn); bfDoor.position.set(-0.75, 8.6, -3.18); BF.add(bfDoor); }
const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ color: '#ffcf80' })); doorGlow.position.set(-1.5, 9.9, -3.22); BF.add(doorGlow);

// ---------- frozen birds, the frozen river ----------
function mkBird() { const g = new THREE.Group(); const bm = mat('#2e2e3c', { roughness: 0.7 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), bm); b.scale.set(1, 0.8, 1.5); g.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), bm); hd.position.set(0, 0.12, 0.45); g.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), mat('#f4a21e')); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.1, 0.65); g.add(bk);
  for (const s of [-1, 1]) { const w = box(0.8, 0.05, 0.4, '#2e2e3c', s * 0.5, 0.2, 0, g, { sharp: true }); w.rotation.z = s * 0.3; w.rotation.y = s * -0.1; const tl = null; }
  box(0.25, 0.04, 0.4, '#2e2e3c', 0, 0.02, -0.55, g, { sharp: true }); g.scale.setScalar(1.9); return g; }
const birds = []; for (let i = 0; i < 9; i++) { const b = mkBird(); b.visible = false; scene.add(b); birds.push(b); specials.push(b); }
const RIV = new THREE.Group(); town.add(RIV);
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(9, 90), new THREE.MeshStandardMaterial({ color: '#3a8ae0', roughness: 0.12, metalness: 0.3, emissive: '#1f58b8', emissiveIntensity: 0.9 })); w.rotation.x = -Math.PI / 2; w.position.set(42, 0.08, 40); RIV.add(w);
  for (const s of [-1, 1]) box(1.4, 0.3, 90, '#6e6a5a', 42 + s * 5.2, 0.15, 40, RIV);
  const ice = mat('#d4ecff', { roughness: 0.25, emissive: '#6fa6e0', emissiveIntensity: 0.5 }); const r = rng(77);
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), ice); m.scale.set(0.5 + r() * 0.5, 0.18 + r() * 0.3, 0.9 + r() * 1.1); m.position.set(38.4 + r() * 7.2, 0.15, 6 + i * 2.4 + r()); RIV.add(m); }
  for (const [x, z, h] of [[41, 20, 1.3], [44, 22, 0.9], [40, 23, 1.0]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.5, h * 2, 8), ice); m.position.set(x, h * 0.8, z); RIV.add(m); }
  /* a leaping fish frozen in the air with a crown of droplets */
  const fish = new THREE.Group(); const fb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), mat('#f08a3c')); fb.scale.set(0.6, 0.6, 1.5); fish.add(fb); const ft = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.6, 4), mat('#f08a3c')); ft.rotation.x = -Math.PI / 2; ft.position.z = -0.9; fish.add(ft);
  const fe = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat('#111')); fe.position.set(0.28, 0.12, 0.5); fish.add(fe); const fe2 = fe.clone(); fe2.position.x = -0.28; fish.add(fe2);
  fish.position.set(41.5, 2.4, 22); fish.rotation.x = -0.6; RIV.add(fish);
  const dm = new THREE.MeshStandardMaterial({ color: '#cfe8ff', emissive: '#7fb6ff', emissiveIntensity: 0.8, roughness: 0.2 });
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, rad = 0.7 + r() * 1.2; const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 + r() * 0.1, 8, 6), dm); m.position.set(41.5 + Math.cos(a) * rad, 0.4 + r() * 2.8, 22 + Math.sin(a) * rad); RIV.add(m); } }
/* the far village on the horizon: little lit houses in front of the hills */
{ const r = rng(55), cols = ['#c9b79c', '#b98a6a', '#8f9bb8', '#d6c27a', '#a86a5a', '#7a8fa0']; const g = new THREE.Group(); town.add(g);
  for (let i = 0; i < 90; i++) { const w = 5 + r() * 6, h = 4 + r() * 7, x = -150 + r() * 300, z = 135 + r() * 70; const m = box(w, h, w * 0.9, cols[i % 6], x, h / 2, z, g, { sharp: true }); const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 3 + r() * 2, 4), mat(['#a5432f', '#6b4a3a', '#7a3a2a'][i % 3])); rf.rotation.y = Math.PI / 4; rf.position.set(x, h + 1.6, z); g.add(rf);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); wn.position.set(x, h * 0.55, z - w * 0.45 - 0.02); wn.rotation.y = Math.PI; g.add(wn); wn.userData.vw = 1; } }

/* nearer reveal village: only visible in the reveal shot, so the gold town fills the frame below the sun */
const REVV = new THREE.Group(); town.add(REVV); REVV.visible = false;
{ const r = rng(77), cols = ['#e8c98a', '#d9a066', '#c9b79c', '#e0b070', '#c98a6a', '#b8a080']; const wm = new THREE.MeshBasicMaterial({ color: '#ffe9a8' });
  for (let i = 0; i < 70; i++) { const w = 5 + r() * 5, h = 4 + r() * 6, x = -110 + r() * 220, z = 62 + r() * 70; const m = box(w, h, w * 0.9, cols[i % 6], x, h / 2, z, REVV, { sharp: true }); const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 3 + r() * 2, 4), mat(['#c8643a', '#9a5a3a', '#b0482f'][i % 3])); rf.rotation.y = Math.PI / 4; rf.position.set(x, h + 1.6, z); REVV.add(rf);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), wm); wn.position.set(x, h * 0.55, z - w * 0.45 - 0.02); wn.rotation.y = Math.PI; REVV.add(wn); } }
/* moon placed relative to the camera, sun disk used for the reveal */
let MD = Vv(-0.35, 0.42, -0.85).normalize(), SUNON = false, SUNPOS = Vv(0, -30, 250);
