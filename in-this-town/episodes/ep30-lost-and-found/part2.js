// ---------- the street (zone S) ----------
const S_ = (m, x, y, z) => { m.position.set(x + OX, y, z); scene.add(m); return m; };
const grassM = new THREE.Mesh(new THREE.PlaneGeometry(500, 400), new THREE.MeshStandardMaterial({ map: noiseTex('#86cc62', ['#8fd46a', '#7cc35a', '#92d870'], 256, 90, 8), roughness: 0.95 })); grassM.rotation.x = -Math.PI / 2; grassM.receiveShadow = true; S_(grassM, 0, 0, 40);
{ const sw = box(120, 0.1, 4.2, '#ddd5c6', 0, 0.05, 2.3, null, { sharp: true }); sw.castShadow = false; S_(sw, 0, 0.05, 2.3);
  const rd = box(160, 0.06, 7.2, '#5a5d66', 0, 0.03, 8.0, null, { sharp: true }); rd.castShadow = false; S_(rd, 0, 0.03, 8.0);
  for (let i = -8; i <= 8; i++) { const d = box(1.6, 0.02, 0.18, '#f1e7b8', 0, 0.065, 8.0, null, { sharp: true }); d.castShadow = false; S_(d, i * 3.4, 0.065, 8.0); }
  const cb = box(120, 0.12, 0.16, '#cfc7b8', 0, 0.06, 4.45, null, { sharp: true }); cb.castShadow = false; S_(cb, 0, 0.06, 4.45); }
/* Miss Pim's shop front: faces +z, wall at z = 0 */
let signMesh, signBack; const shop = new THREE.Group(); shop.position.set(OX, 0, 0); scene.add(shop);
{ const wall = '#f3d9a6', trim = '#8a4b2a';
  box(2.85, 4.4, 0.4, wall, -2.075, 2.2, -0.2, shop); box(2.85, 4.4, 0.4, wall, 2.075, 2.2, -0.2, shop); box(1.4, 2.0, 0.4, wall, 0, 3.4, -0.2, shop);
  box(6.9, 0.12, 0.5, trim, 0, 0.06, 0.05, shop); box(7.3, 0.3, 0.5, trim, 0, 4.5, -0.1, shop);
  const roof = box(7.8, 0.35, 6.8, '#b5543a', 0, 4.75, -3.0, shop); roof.castShadow = true;
  box(7.0, 4.4, 0.4, wall, 0, 2.2, -5.8, shop); box(0.4, 4.4, 5.8, wall, -3.5, 2.2, -2.9, shop); box(0.4, 4.4, 5.8, wall, 3.5, 2.2, -2.9, shop);
  /* windows (warm glass) with sills and frames */
  for (const wx of [-2.25, 2.25]) { box(1.5, 1.2, 0.05, '#ffe2a0', wx, 1.55, 0.03, shop, { emissive: 0xffc26a, emissiveIntensity: 0.55, sharp: true }); box(1.7, 0.1, 0.26, trim, wx, 0.9, 0.12, shop); box(1.7, 0.1, 0.16, trim, wx, 2.2, 0.06, shop); box(0.08, 1.3, 0.14, trim, wx - 0.78, 1.55, 0.07, shop); box(0.08, 1.3, 0.14, trim, wx + 0.78, 1.55, 0.07, shop); box(0.06, 1.2, 0.1, trim, wx, 1.55, 0.08, shop); box(1.5, 0.06, 0.1, trim, wx, 1.55, 0.08, shop); }
  /* doorway: dark warm hall behind, door leaf swung open on the left */
  box(1.4, 2.4, 0.1, '#ffd9a0', 0, 1.2, -0.62, shop, { emissive: 0xffb860, emissiveIntensity: 0.7, sharp: true }); box(0.14, 2.5, 0.5, trim, -0.77, 1.25, -0.2, shop); box(0.14, 2.5, 0.5, trim, 0.77, 1.25, -0.2, shop); box(1.7, 0.14, 0.5, trim, 0, 2.5, -0.2, shop);
  box(1.4, 0.06, 0.7, '#5a3a22', 0, 0.12, -0.35, shop);
  const door = new THREE.Group(); door.position.set(-0.7, 0, 0.1); shop.add(door); door.rotation.y = -1.25; box(0.06, 2.3, 1.3, '#a06a3a', 0, 1.2, 0.65, door); box(0.1, 0.12, 0.12, '#f0c040', 0, 1.1, 1.1, door); shop.userData.door = door;
  /* the sign */
  const sg = signMesh = sign(["MISS PIM'S LOST AND FOUND"], 4.5, 0.78, { w: 2048, h: 360, bg: '#2f5d50', fg: '#fff3c8', size: 150, border: '#e8c060', weight: 900 }); sg.position.set(0, 3.55, 0.07); shop.add(sg); signBack = box(4.7, 0.98, 0.1, '#5a3a22', 0, 3.55, -0.01, shop);
  box(0.12, 0.5, 0.12, '#3a2a1a', -2.2, 3.95, 0.05, shop);
  /* small step + planter boxes */
  box(2.2, 0.2, 0.9, '#d8d0bf', 0, 0.1, 0.6, shop); box(1.1, 0.45, 0.4, '#8a5a34', -3.1, 0.22, 0.6, shop); box(1.1, 0.45, 0.4, '#8a5a34', 3.1, 0.22, 0.6, shop); for (const px of [-3.4, -3.1, -2.8, 2.8, 3.1, 3.4]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(px < 0 ? '#ff7a93' : '#ffd23f')); f.position.set(px, 0.62, 0.62); shop.add(f); box(0.3, 0.2, 0.3, '#4a9a40', px, 0.5, 0.6, shop); }
}
/* chalkboard rule sign beside the door */
const ruleBoard = new THREE.Group(); ruleBoard.position.set(OX + 1.85, 0, 1.3); ruleBoard.rotation.y = -0.15; scene.add(ruleBoard);
{ box(0.12, 1.0, 0.1, '#6a4a2a', -0.5, 0.5, 0, ruleBoard); box(0.12, 1.0, 0.1, '#6a4a2a', 0.5, 0.5, 0, ruleBoard); box(1.2, 0.9, 0.08, '#6a4a2a', 0, 1.1, 0, ruleBoard); const cb = sign(['NO QUESTIONS'], 1.08, 0.78, { w: 512, h: 400, bg: '#26352f', fg: '#f7f3e3', size: 92, border: '#c9b68a' }); cb.position.set(0, 1.1, 0.05); ruleBoard.add(cb); }
/* clothesline of lost things */
const LINE = [];
{ box(0.14, 3.2, 0.14, '#6a4a2a', -3.9 + OX, 1.6, 1.7, null); box(0.14, 3.2, 0.14, '#6a4a2a', 3.9 + OX, 1.6, 1.7, null);
  for (const px of [-3.9, 3.9]) { const p = box(0.14, 3.2, 0.14, '#6a4a2a', 0, 1.6, 0, null); S_(p, px, 1.6, 1.7); }
  const ln = box(7.8, 0.025, 0.025, '#e8e0d0', 0, 0, 0, null, { sharp: true }); ln.castShadow = false; S_(ln, 0, 2.75, 1.7);
  const defs = [['mit', '#e63946', -3.3, 0.5], ['glove', '#2f80ed', -2.5, 0.6], ['sock', '#ffd23f', -1.6, 0.0], ['kite', 0, -0.7, 0.9], ['tooth', 0, 0.35, 0.0], ['mit', '#7a3aa8', 1.2, 0.2], ['sock', '#ff8fab', 2.0, 0.0], ['glove', '#2a9d8f', 2.7, 0.7], ['mit', '#fb8500', 3.4, 0.4]];
  defs.forEach(([k, c, x, ph], i) => { const g = new THREE.Group(); let it;
    if (k === 'mit' || k === 'glove') it = mkMitten(c); else if (k === 'sock') it = mkSock(c); else if (k === 'kite') { it = mkKite(); it.scale.setScalar(0.55); it.position.y = -0.42; } else { it = new THREE.Group(); box(0.28, 0.2, 0.03, '#f4ecd0', 0, -0.1, 0, it); const t = mkTooth(); t.position.set(0, -0.1, 0.03); t.scale.setScalar(0.9); it.add(t); }
    it.scale.multiplyScalar(1.35); g.add(it); box(0.04, 0.12, 0.05, '#6a4a2a', 0, 0.0, 0, g); S_(g, x, 2.75, 1.74); g.userData = { ph, x }; LINE.push(g); specials.push(g); });
}
/* neighbours, trees, lamp */
const nbH = [];
{ const mk = (x, kind, ry) => { const h = makeHouse(0, kind); h.position.set(x + OX, 0, -3.5); h.rotation.y = ry; scene.add(h); nbH.push(h); return h; }; mk(-12.5, 1, 0); mk(12.5, 2, 0); mk(-26, 3, 0); mk(26, 0, 0); mk(-40, 2, 0); mk(40, 1, 0); }
const oak = inst('tree_oak', 5.5); oak.position.set(-7.4 + OX, 0, 2.7); scene.add(oak); const oakBB = new THREE.Box3().setFromObject(oak);
{ const r = rng(3); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 150, z = -14 - r() * 40; if (Math.abs(x) < 8) continue; const tr = inst(['tree_oak', 'tree_fat', 'tree_pine'][i % 3], 4 + r() * 3); tr.position.set(x + OX, 0, z); tr.rotation.y = r() * 6; scene.add(tr); } }
{ const lp = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.6, 10), mat('#2f3238')); pole.position.y = 1.8; lp.add(pole); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), lampMat); bulb.position.y = 3.75; lp.add(bulb); S_(lp, 6.6, 0, 3.6); S_(lp.clone(), -14.6, 0, 3.6); }
const treeKite = mkKite('#ff7a3d', '#fff3c8'); treeKite.scale.setScalar(1.0); scene.add(treeKite); treeKite.visible = false; specials.push(treeKite);
/* props that fly around (pure functions of t, repositioned per shot) */
const looseGlove = mkMitten('#2f80ed'); looseGlove.scale.setScalar(1.6); scene.add(looseGlove); looseGlove.visible = false; specials.push(looseGlove);
const looseTooth = mkTooth(); looseTooth.scale.setScalar(2.2); scene.add(looseTooth); looseTooth.visible = false; specials.push(looseTooth);
const suitcase = new THREE.Group(); { box(0.5, 0.36, 0.16, '#a0522d', 0, -0.2, 0, suitcase); box(0.52, 0.04, 0.17, '#5a3a22', 0, -0.2, 0, suitcase); box(0.2, 0.05, 0.05, '#3a2a1a', 0, 0.0, 0, suitcase); box(0.04, 0.05, 0.18, '#f0c040', -0.1, -0.2, 0, suitcase); box(0.04, 0.05, 0.18, '#f0c040', 0.1, -0.2, 0, suitcase); }
function lineItems(t, k = [1, 1, 1, 1, 1, 1, 1, 1, 1], tt = 0) { LINE.forEach((g, i) => { const s = k[i]; if (s <= 0.01) return; g.visible = true; g.scale.setScalar(Math.max(0.01, easeOutBack(s, 2))); g.rotation.z = Math.sin(tt * 1.6 + g.userData.ph * 5) * 0.06 + 0; g.rotation.x = 0; }); }
function setSigns(a, b) { signMesh.visible = signBack.visible = a; ruleBoard.visible = b; }
function streetBase(fz = [0, 0, 6]) { streetDay(fz); lineItems(0); }
