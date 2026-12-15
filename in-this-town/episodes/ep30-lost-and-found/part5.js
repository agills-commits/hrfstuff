// ---------- shop interior (zone I): x -5..5, z -4..4, back wall z = -4, entrance side z = +4 ----------
const I_ = (m, x, y, z) => { m.position.set(x + IX, y, z); scene.add(m); return m; };
const IR = new THREE.Group(); IR.position.set(IX, 0, 0); scene.add(IR);
makeInterior(IX, 0, 14, 14);
const woodTex = noiseTex('#a8743e', ['#9a6a38', '#b6824a', '#8f5f30'], 256, 14, 6);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; fl.receiveShadow = true; IR.add(fl);
  const wall = '#f0d6a2', wain = '#6a8a78';
  box(10.8, 3.9, 0.3, wall, 0, 1.95, 4.3, IR); box(0.3, 3.9, 8.6, wall, -5.15, 1.95, 0, IR); box(0.3, 3.9, 8.6, wall, 5.15, 1.95, 0, IR);
  box(8.0, 3.9, 0.3, wall, -1.2, 1.95, -4.15, IR); box(1.9, 3.9, 0.3, wall, 4.25, 1.95, -4.15, IR); box(1.5, 1.5, 0.3, wall, 3.1, 3.15, -4.15, IR);
  box(10.8, 0.12, 8.6, '#3a2a20', 0, 3.96, 0, IR); /* ceiling */
  box(10.4, 1.0, 0.1, wain, 0, 0.5, 4.1, IR); box(0.1, 1.0, 8.4, wain, -4.98, 0.5, 0, IR); box(0.1, 1.0, 8.4, wain, 4.98, 0.5, 0, IR);
  /* the back door (right of the shelves) */
  box(0.14, 2.5, 0.4, '#6a3a1a', 2.35, 1.25, -3.9, IR); box(0.14, 2.5, 0.4, '#6a3a1a', 3.85, 1.25, -3.9, IR); box(1.64, 0.14, 0.4, '#6a3a1a', 3.1, 2.5, -3.9, IR);
  box(1.5, 2.4, 0.08, '#ffd9a0', 3.1, 1.2, -4.3, IR, { emissive: 0xffb860, emissiveIntensity: 0.9, sharp: true });
  const door = new THREE.Group(); door.position.set(2.42, 0, -3.88); IR.add(door); box(1.4, 2.35, 0.07, '#8a5a30', 0.7, 1.2, 0, door); box(0.12, 0.12, 0.1, '#f0c040', 1.2, 1.1, 0.06, door); IR.userData.door = door;
  /* shelves along the back wall */
  for (const sx of [-4.7, -2.1, 0.5, 2.2]) box(0.1, 2.9, 0.6, '#6a4a2a', sx, 1.45, -3.7, IR);
  for (const sy of [0.04, 0.95, 1.8, 2.65]) for (const [x0, x1] of [[-4.7, -2.1], [-2.1, 0.5], [0.5, 2.2]]) box(x1 - x0, 0.07, 0.6, '#8a5a34', (x0 + x1) / 2, sy, -3.7, IR);
  /* counter */
  box(4.0, 1.0, 0.8, '#7a4a2a', -1.6, 0.5, -1.3, IR); box(4.3, 0.09, 1.0, '#b07a44', -1.6, 1.04, -1.3, IR);
  /* rings tray: empty velvet with a little sign */
  box(0.9, 0.05, 0.55, '#5a3a22', -2.3, 1.1, -1.25, IR); box(0.8, 0.05, 0.45, '#8a1f3a', -2.3, 1.14, -1.25, IR); for (let i = 0; i < 4; i++) box(0.12, 0.02, 0.025, '#4a0f22', -2.6 + i * 0.2, 1.17, -1.25, IR, { sharp: true });
  const rs = sign(['RINGS'], 0.6, 0.28, { w: 512, h: 240, bg: '#f4ecd0', fg: '#4a2e18', size: 150, border: '#8a6a3a' }); rs.position.set(-2.3, 1.3, -0.95); rs.rotation.x = -0.35; IR.add(rs); box(0.04, 0.3, 0.03, '#4a2e18', -2.3, 1.18, -0.97, IR);
  box(0.4, 0.28, 0.3, '#444', 0.05, 1.22, -1.3, IR); /* till */
  /* pendant lamp */
  box(0.04, 0.8, 0.04, '#333', 0, 3.6, -2.6, IR); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffd27a, emissiveIntensity: 1.4 })); lb.position.set(0, 3.2, -2.6); IR.add(lb);
  /* rug */
  const rug = inst('rugRectangle', 3.4); rug.position.set(0 + IX, 0.03, 1.2); scene.add(rug);
}
/* mittens on shelf level 2, in pairs */
{ const cols = ['#e63946', '#2f80ed', '#ffd23f', '#7a3aa8', '#2a9d8f', '#fb8500', '#ff8fab', '#3b3b9a'];
  for (let i = 0; i < 16; i++) { const g = mkMitten(cols[i % 8]); g.scale.setScalar(1.55); g.rotation.z = 0; const x = -4.4 + (i % 8) * 0.52 + (i >= 8 ? 0.0 : 0); const y = i >= 8 ? 1.84 : 0.99; I_(g, x + (i >= 8 ? 0.2 : 0), y + 0.46, -3.62); } }
/* marble jars on shelf level 1 */
const marbleI = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.15, metalness: 0.1 }), 150); scene.add(marbleI);
{ const r = rng(8), cols = ['#e63946', '#2f80ed', '#ffd23f', '#2a9d8f', '#9b5de5', '#ff8fab', '#ffffff'], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pp = new THREE.Vector3(), sc = new THREE.Vector3(); let n = 0;
  [-2.0, -1.2, -0.4].forEach((jx, ji) => { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 16), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.25, roughness: 0.1 })); jar.position.set(jx + IX, 1.84 + 0.35 + 0.0, -3.62); scene.add(jar); jar.castShadow = false; box(0.34, 0.08, 0.34, '#8a5a34', jx, 1.84 + 0.74 + 0, -3.62, IR);
    for (let k = 0; k < 50; k++) { const a = r() * 6.28, rad = Math.sqrt(r()) * 0.22, yy = 1.84 + 0.1 + (k / 50) * 0.5; pp.set(jx + IX + Math.cos(a) * rad, yy, -3.62 + Math.sin(a) * rad); sc.setScalar(0.06); m4.compose(pp, q, sc); marbleI.setMatrixAt(n, m4); marbleI.setColorAt(n, new THREE.Color(cols[(k * 3 + ji) % 7])); n++; } });
  marbleI.count = n; marbleI.instanceMatrix.needsUpdate = true; }
/* loose marbles on the lower shelf */
{ const r = rng(5); for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: ['#e63946', '#2f80ed', '#ffd23f', '#2a9d8f', '#9b5de5'][i % 5], roughness: 0.15 })); m.castShadow = true; I_(m, -4.4 + r() * 2.0, 1.04 + 0.06, -3.6 + (r() - 0.5) * 0.3); } }
/* a whole bicycle, leaned in the corner (left wall) */
const bike = new THREE.Group(); bike.position.set(IX - 4.3, 0.04, 0.3); bike.rotation.y = Math.PI / 2 + 0.05; scene.add(bike);
{ const tm = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 }), fm = '#e63946';
  for (const z of [-0.62, 0.62]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 28), tm); w.position.set(0, 0.42, z); w.rotation.y = Math.PI / 2; w.castShadow = true; bike.add(w); const sp = box(0.01, 0.74, 0.01, '#bbb', 0, 0.42, z, bike); const sp2 = box(0.01, 0.01, 0.74, '#bbb', 0, 0.42, z, bike); }
  const bar = (len, y, z, rx) => { const b = box(0.05, 0.05, len, fm, 0, y, z, bike); b.rotation.x = rx; return b; };
  bar(0.95, 0.72, -0.05, 0); bar(0.7, 0.56, -0.28, -0.7); bar(0.72, 0.5, 0.25, 0.75); bar(0.55, 0.6, 0.5, 1.0 - 0.0); const fk = box(0.05, 0.6, 0.05, fm, 0, 0.7, -0.52, bike); fk.rotation.x = 0.3;
  box(0.5, 0.04, 0.04, '#333', 0, 1.0, -0.62, bike); box(0.14, 0.05, 0.3, '#222', 0, 0.98, 0.34, bike); box(0.04, 0.3, 0.04, '#333', 0, 0.86, 0.34, bike);
  const bsk = box(0.4, 0.3, 0.3, '#c9a064', 0, 0.9, -0.82, bike); }
/* (also a stack of old umbrellas by the door, for the look) */
for (let i = 0; i < 4; i++) { const u = box(0.05, 1.0, 0.05, ['#e63946', '#2f80ed', '#ffd23f', '#2a9d8f'][i], 0, 0, 0, null); u.rotation.z = (i - 1.5) * 0.12; I_(u, 4.5 + (i - 1.5) * 0.12, 0.5, 1.6 + i * 0.12); }

// ---------- the back room (zone H): door wall at z = 0, shelves run along +z ----------
const HR = new THREE.Group(); HR.position.set(HX, 0, 0); scene.add(HR);
makeInterior(HX, 150, 90, 330);
const H_ = (m, x, y, z) => { m.position.set(x + HX, y, z); scene.add(m); return m; };
let hallBack; const HLV = 10, LVH = 2.8; /* ten levels, 2.8 m apart = 28 m tall */
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(100, 460), new THREE.MeshStandardMaterial({ map: noiseTex('#6a4a30', ['#5e4029', '#765234', '#523822'], 256, 36, 8), roughness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.01, 220); fl.receiveShadow = true; HR.add(fl);
  const runner = box(2.2, 0.03, 440, '#8a2a2e', 0, 0.04, 223, HR, { sharp: true }); runner.castShadow = false; box(0.18, 0.035, 440, '#e8c060', 0.95, 0.045, 223, HR, { sharp: true }).castShadow = false; box(0.18, 0.035, 440, '#e8c060', -0.95, 0.045, 223, HR, { sharp: true }).castShadow = false;
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(100, 460), new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: 1, side: THREE.DoubleSide })); ce.rotation.x = Math.PI / 2; ce.position.set(0, 33, 220); HR.add(ce);
  /* the shop-side doorway: two short wall pieces, posts, lintel, and the door leaf open into the shop */
  box(3.3, 3.4, 0.3, '#e8d3a8', -2.45, 1.7, -0.15, HR); box(3.3, 3.4, 0.3, '#e8d3a8', 2.45, 1.7, -0.15, HR); box(1.7, 0.9, 0.3, '#e8d3a8', 0, 2.95, -0.15, HR);
  box(0.16, 2.5, 0.4, '#6a3a1a', -0.85, 1.25, -0.1, HR); box(0.16, 2.5, 0.4, '#6a3a1a', 0.85, 1.25, -0.1, HR); box(1.86, 0.16, 0.4, '#6a3a1a', 0, 2.5, -0.1, HR);
  hallBack = box(1.8, 2.6, 0.05, '#ffd9a0', 0, 1.3, -0.75, HR, { emissive: 0xffb860, emissiveIntensity: 0.8, sharp: true }); specials.push(hallBack);
  const dl = new THREE.Group(); dl.position.set(-0.78, 0, 0.1); HR.add(dl); dl.rotation.y = 1.2; box(1.4, 2.35, 0.07, '#8a5a30', 0.7, 1.2, 0, dl); HR.userData.door = dl; }
/* shelves: instanced boxes on both faces of units at x = +-4, +-11, +-18 (hero zone z 1..21 on the inner faces is hand-built below) */
const BOXC = ['#b88a56', '#a87a48', '#c9a064', '#9a6c3c', '#d4b078', '#8a5e34', '#b0b0a0', '#7a5a40'];
{ const geo = new THREE.BoxGeometry(1, 1, 1); const faces = []; for (const u of [4, 11, 18]) for (const sg of [-1, 1]) for (const side of [-1, 1]) faces.push({ x: sg * (u + side * 0.8), dir: -side * sg, unit: u, sg, side });
  const N = faces.length * 74 * HLV; const bm = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), N); bm.receiveShadow = false; bm.castShadow = false; scene.add(bm); bm.frustumCulled = false;
  const r = rng(30), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pp = new THREE.Vector3(), sc = new THREE.Vector3(); let n = 0; const col = new THREE.Color();
  for (const f of faces) for (let c = 0; c < 74; c++) { const z = 2.5 + c * 2.0; const cross = (z % 27) < 3.2 && z > 10; if (cross) continue; for (let k = 0; k < HLV; k++) { const hero = f.unit === 4 && f.side === -1 && z < 21.5 && k < 3; if (hero) continue; if (r() < 0.06) continue; const h = 1.2 + r() * 0.6, w = 1.4 + r() * 0.4;
      pp.set(f.x + HX + f.dir * 0.0 - (f.side) * 0.45 * 0 + (f.side === -1 ? f.sg * 0.0 : 0) + (-f.dir) * 0.0, k * LVH + 0.04 + h / 2, z); /* placed below */
      const cx = f.sg * (f.unit + f.side * 0.8) - f.side * f.sg * 0.45; pp.x = cx + HX; sc.set(0.9, h, w); m4.compose(pp, q, sc); bm.setMatrixAt(n, m4); col.set(BOXC[Math.floor(r() * 8)]); col.multiplyScalar(0.8 + r() * 0.3); bm.setColorAt(n, col); n++; } }
  bm.count = n; bm.instanceMatrix.needsUpdate = true; bm.instanceColor.needsUpdate = true;
  /* planks and uprights */
  const pgeo = new THREE.BoxGeometry(1, 1, 1), pm = new THREE.InstancedMesh(pgeo, new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.8 }), 6 * 7 * HLV + 800); scene.add(pm); pm.frustumCulled = false; let pn = 0;
  for (const u of [-18, -11, -4, 4, 11, 18]) for (let sgm = 0; sgm < 7; sgm++) { const z0 = sgm === 0 ? 1.0 : sgm * 27 + 3.2, z1 = sgm * 27 + 27; if (sgm === 0) { } const zl = (sgm === 0 ? 27 : 23.8) - (sgm === 0 ? 1.0 : 0); const zc = sgm === 0 ? 14 : z0 + 11.9; const len = sgm === 0 ? 26 : 23.8;
      for (let k = 0; k <= HLV; k++) { pp.set(u + HX, k * LVH, zc); sc.set(1.7, 0.08, len); m4.compose(pp, q, sc); pm.setMatrixAt(pn++, m4); }
      }
  for (const u2 of [-18, -11, -4, 4, 11, 18]) for (let k = 0; k < 31; k++) { const zz = 2 + 6 * k; if (zz > 10 && (zz % 27) < 3.2) continue; for (const ox of [-0.82, 0.82]) { pp.set(u2 + ox + HX, HLV * LVH / 2, zz); sc.set(0.1, HLV * LVH, 0.1); m4.compose(pp, q, sc); pm.setMatrixAt(pn++, m4); } }
  pm.count = pn; pm.instanceMatrix.needsUpdate = true; }
/* hanging lamps along the aisle (glow under bloom) */
{ const lg = new THREE.SphereGeometry(0.7, 10, 8), lm = new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false }), li = new THREE.InstancedMesh(lg, lm, 40); scene.add(li); li.frustumCulled = false; const m4 = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) { m4.makeTranslation(HX, 31.5 - (i % 2) * 2, 8 + i * 9); li.setMatrixAt(i, m4); } li.instanceMatrix.needsUpdate = true;
  const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 6, 0.05), new THREE.MeshBasicMaterial({ color: 0x1a120d }), 40); scene.add(cm); cm.frustumCulled = false; for (let i = 0; i < 40; i++) { m4.makeTranslation(HX, 33 - 1.5 - (i % 2) * 2, 8 + i * 9); cm.setMatrixAt(i, m4); } cm.instanceMatrix.needsUpdate = true; }
/* the hand-built boxes right by the door (readable dates) */
const YEARS = ['1899', '1926', '1957', '1983', '2004', '2019', '2041', '2063', '1944', '1971', '2088', '1912'];
const heroBox = {};
{ const r = rng(12); for (const sg of [-1, 1]) for (let c = 0; c < 10; c++) for (let k = 0; k < 3; k++) { const z = 3 + c * 2.0; const key = sg + '_' + c + '_' + k; let yr = YEARS[Math.floor(r() * 12)], aged = false, fresh = false, lily = false;
    if (sg < 0 && c === 2 && k === 0) { yr = '1926'; aged = true; } if (sg > 0 && c === 2 && k === 0) { yr = '2027'; fresh = true; } if (sg < 0 && c === 5 && k === 0) { yr = 'LILY'; lily = true; }
    const h = lily ? 1.7 : 1.5 + (c % 3) * 0.1, w = lily ? 1.7 : 1.5;
    const col = lily ? '#d9a860' : aged ? '#7a6a52' : fresh ? '#e8d8a8' : BOXC[(c * 3 + k + (sg > 0 ? 2 : 0)) % 8]; const b = box(0.9, h, w, col, 0, 0, 0, null); b.position.set(sg * 3.65 + HX, k * LVH + 0.08 + h / 2, z); scene.add(b); b.userData.hero = true;
    const lab = labelPlane(yr, 0.95, 0.47, aged ? { bg: '#c8b890', fg: '#5a4a30', border: '#6a5a3a', size: 160 } : fresh ? { bg: '#fffbe6', fg: '#1d3a8a', border: '#2a9d8f', size: 160, emissive: 0.55 } : lily ? { bg: '#fff3c8', fg: '#c0392b', border: '#e8a020', size: 190, emissive: 0.6 } : { size: 160 }); lab.position.set(sg * 3.2 + HX - sg * 0.012, k * LVH + 0.08 + h * 0.6, z); lab.rotation.y = sg < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(lab);
    const tape = box(0.05, h + 0.02, 0.14, '#e8d8a8', sg * 3.2 + HX - sg * 0.01, 0, z + 0.62, null); tape.position.y = k * LVH + 0.08 + h / 2; scene.add(tape);
    heroBox[key] = { b, lab, tape, aged, fresh, lily }; } }
heroBox.lily = heroBox['-1_5_0'];
{ /* dust webs on the old box, and a light beam on the LILY box */ const hb = heroBox['-1_2_0'].b; for (let i = 0; i < 3; i++) { const wb = box(0.02, 0.5, 0.02, '#cfcfcf', 0, 0, 0, null); wb.material = new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.55 }); wb.rotation.x = 0.5 + i * 0.3; wb.position.set(-3.2 + HX, 1.5 + 0.08 - 0.15 * i, 6.3 + i * 0.25); scene.add(wb); }
  const beamM = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 14, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe7a8, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); beamM.position.set(-3.05 + HX, 7, 13); scene.add(beamM); heroBox.beam = beamM; }
/* the LILY box on the floor, open (sits in the aisle once Max has pulled it down) */
const floorBox = new THREE.Group(); scene.add(floorBox); floorBox.position.set(HX - 1.5, 0.05, 11.5);
{ const bd = '#d9a860'; box(1.2, 0.08, 0.9, bd, 0, 0.04, 0, floorBox); box(1.2, 0.6, 0.06, bd, 0, 0.35, 0.42, floorBox); box(1.2, 0.6, 0.06, bd, 0, 0.35, -0.42, floorBox); box(0.06, 0.6, 0.9, bd, 0.57, 0.35, 0, floorBox); box(0.06, 0.6, 0.9, bd, -0.57, 0.35, 0, floorBox);
  const lid = box(1.3, 0.05, 1.0, '#c9954a', 0, 0.0, 0, floorBox); lid.position.set(0, 0.8, 0.95); lid.rotation.x = 0.8; const lb = labelPlane('LILY', 0.9, 0.42, { bg: '#fff3c8', fg: '#c0392b', border: '#e8a020', size: 190, emissive: 0.5 }); lb.position.set(0, 0.36, -0.455); lb.rotation.y = Math.PI; floorBox.add(lb); floorBox.userData.lid = lid; }
floorBox.visible = false; specials.push(floorBox);
