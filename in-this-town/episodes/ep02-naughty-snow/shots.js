// ---------- Ep 2: Naughty Snow (every shot is a pure function of t) ----------
KEY = new Set(['SNOW', 'NAUGHTY', 'ELF', 'BLIZZARD', 'SKY', 'MOSTLY', 'COCOA', 'COOKIE', 'CAUGHT', 'IGLOO', 'CHRISTMAS', 'SNOWMAN', 'SNOWBALL', 'HILL']);
const END = 68.4;
const WHITE = 0xffffff;
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }

// ---- snow particles: one instanced pool, filled per frame ----
const SNOW_N = 4000;
const snowMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), SNOW_N);
snowMesh.frustumCulled = false; scene.add(snowMesh);
const snowSeed = []; { const r = rng(21); for (let i = 0; i < SNOW_N; i++) snowSeed.push([r(), r(), r(), r()]); }
let snowI = 0;
function snow(x, z, rad, top, t, n = 160, speed = 2.2, bottom = 0) {
  const H = top - bottom;
  for (let k = 0; k < n && snowI < SNOW_N; k++) {
    const [a, b, c, d] = snowSeed[snowI];
    const ang = a * Math.PI * 2, rr = Math.sqrt(b) * rad;
    const y = top - ((t * speed * (0.8 + d * 0.4) + c * H) % H);
    dummy.position.set(x + Math.cos(ang) * rr + Math.sin(t * 1.3 + k) * 0.08, y, z + Math.sin(ang) * rr);
    dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0.8 + d * 0.6); dummy.updateMatrix();
    snowMesh.setMatrixAt(snowI++, dummy.matrix);
  }
}
function flake(x, y, z, s = 1.3) { if (snowI >= SNOW_N) return; dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); snowMesh.setMatrixAt(snowI++, dummy.matrix); }

// ---- personal storm clouds ----
const pclouds = [];
for (let i = 0; i < 10; i++) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x737b8c, roughness: 1, emissive: 0x4a5060, emissiveIntensity: 0.7 });
  for (const [x, y, z, r] of [[0, 0, 0, 0.75], [0.7, -0.05, 0.1, 0.55], [-0.7, -0.05, -0.05, 0.6], [0.25, 0.3, -0.2, 0.55], [-0.3, 0.25, 0.25, 0.5]]) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m); s.position.set(x, y, z); s.scale.y = 0.8; g.add(s); }
  scene.add(g); pclouds.push(g);
}
let pcI = 0;
function pcloud(x, y, z, s = 1, t = 0) { if (pcI >= pclouds.length || s <= 0.01) return; const g = pclouds[pcI++]; g.visible = true; g.position.set(x, y + Math.sin(t * 1.7) * 0.05, z); g.scale.setScalar(s); }
// a personal blizzard: cloud + falling snow
function storm(x, z, t, s = 1, top = 3.6, n = 140) { pcloud(x, top + 0.3 * s, z, s, t); if (s > 0.2) snow(x, z, 0.85 * s, top, t, Math.round(n * Math.min(1, s)), 2.2); }

// ---- snow mounds ----
const moundGeo = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x8899bb, emissiveIntensity: 0.28 });
const mounds = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(moundGeo, snowMat); m.castShadow = true; m.receiveShadow = true; scene.add(m); mounds.push(m); }
let moI = 0;
function mound(x, y, z, r, h = r * 0.8) { if (moI >= mounds.length || r <= 0.01) return; const m = mounds[moI++]; m.visible = true; m.position.set(x, y, z); m.scale.set(r, h, r); return m; }
const snowball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), snowMat); scene.add(snowball);

// ---- giant cloud for "the whole sky" ----
const bigCloud = new THREE.Group(); scene.add(bigCloud);
{ const r = rng(31); const m = new THREE.MeshStandardMaterial({ color: 0x5e6678, roughness: 1, emissive: 0x3c4254, emissiveIntensity: 0.8 }); for (let i = 0; i < 46; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(4 + r() * 4, 2), m); s.position.set((r() - 0.5) * 90, r() * 4, (r() - 0.5) * 80); s.scale.y = 0.6; bigCloud.add(s); } }

// ---- props ----
function makeShovel() { const g = new THREE.Group(); box(0.07, 1.5, 0.07, '#8a5a34', 0, -0.2, 0, g); const b = box(0.5, 0.06, 0.45, '#3f6fb5', 0, -0.95, 0.12, g, { metalness: 0.3 }); b.rotation.x = 0.4; return g; }
// short T-handle shovel for the head-scraping guy: origin at the grip, handle runs down local -y to the blade
function makeHeadShovel() { const g = new THREE.Group(); box(0.26, 0.07, 0.07, '#8a5a34', 0, 0.02, 0, g); box(0.06, 1.05, 0.06, '#8a5a34', 0, -0.5, 0, g); box(0.05, 0.42, 0.46, '#3f6fb5', 0, -1.18, 0, g, { metalness: 0.3 }); return g; }
const shovelA = makeHeadShovel(), shovelMax = makeShovel();
const cookieTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#9aa77a'; g.fillRect(0, 0, 128, 128); const r = rng(8); for (let i = 0; i < 18; i++) { g.fillStyle = i % 3 ? '#4a3420' : '#6f8f4a'; g.beginPath(); g.arc(r() * 128, r() * 128, 6 + r() * 6, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function makeCookie() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 18), [mat('#7d8a5c'), new THREE.MeshStandardMaterial({ map: cookieTex, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: cookieTex, roughness: 0.9 })]); m.castShadow = true; return m; }
const cookieHand = makeCookie(), cookiePlate = makeCookie();
const mug = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.24, 16), mat('#d62839')); mug.add(b); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.02, 16), mat('#6b3e26')); top.position.y = 0.11; mug.add(top); const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12), mat('#d62839')); h.position.x = 0.13; mug.add(h); }
const headPile = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), snowMat); headPile.scale.y = 0.7; headPile.position.y = 0.33;

// bakery sign
const bakery = new THREE.Group(); town.add(bakery); bakery.position.set(-7.6, 0.16, 49.6); bakery.rotation.y = Math.PI / 2;
{ for (const x of [-0.8, 0.8]) box(0.12, 3.7, 0.12, '#5b3a1e', x, 1.85, 0, bakery); const s = sign(['BAKERY'], 2.2, 0.75, { w: 600, h: 204, bg: '#fff1d6', fg: '#b5651d', size: 130, border: '#b5651d' }); s.position.set(0, 3.35, 0.08); bakery.add(s); }
// Mrs. Pell's snowman body
const pellShell = new THREE.Group(); scene.add(pellShell);
{ const b = new THREE.Mesh(new THREE.SphereGeometry(0.78, 24, 16), snowMat); b.position.y = 0.6; pellShell.add(b); const m = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 16), snowMat); m.position.y = 1.3; pellShell.add(m);
  for (const s of [-1, 1]) { const a = box(0.06, 0.06, 0.9, '#5b3a1e', s * 0.85, 1.4, 0, pellShell); a.rotation.y = Math.PI / 2; a.rotation.x = s * 0.5; }
  for (const y of [1.15, 1.4, 1.65]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#222')); c.position.set(0, y, 0.56 - (y - 1.4) * 0.3); pellShell.add(c); } }
// elf booth in the square
const booth = new THREE.Group(); town.add(booth); booth.position.set(5, 0.03, -4);
{ box(3.2, 1.1, 1.0, '#c0392b', 0, 0.55, 0.4, booth); box(3.3, 0.12, 1.1, '#ffffff', 0, 1.15, 0.4, booth); for (const x of [-1.5, 1.5]) box(0.12, 2.8, 0.12, '#ffffff', x, 1.4, 0.85, booth);
  for (let i = 0; i < 6; i++) box(0.56, 0.12, 1.5, i % 2 ? '#ffffff' : '#c0392b', -1.4 + i * 0.56, 2.85, 0.3, booth);
  const s = sign(['ASK THE ELF'], 2.6, 0.6, { w: 780, h: 180, bg: '#1f7a3a', fg: '#ffffff', size: 110 }); s.position.set(0, 3.35, 0.95); booth.add(s);
  box(2.7, 0.7, 0.1, '#1f7a3a', 0, 3.35, 0.88, booth); }
// snowplow
const plow = new THREE.Group(); scene.add(plow);
{ box(1.9, 1.3, 2.0, '#f2b705', 0, 1.25, 0, plow); box(1.7, 0.8, 1.4, '#9ecbff', 0, 2.2, 0.1, plow); box(1.9, 1.0, 2.6, '#f2b705', 0, 1.0, -2.2, plow); for (const [x, z] of [[-0.9, 0.5], [0.9, 0.5], [-0.9, -2.6], [0.9, -2.6]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), mat('#222')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); plow.add(w); }
  const bl = box(3.0, 0.9, 0.12, '#e05a1a', 0, 0.55, 1.35, plow); bl.rotation.x = -0.3; plow.userData.light = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), new THREE.MeshStandardMaterial({ color: 0xff8a00, emissive: 0xff8a00, emissiveIntensity: 2 })); plow.userData.light.position.set(0, 2.75, 0.1); plow.add(plow.userData.light);
  for (const x of [-0.6, 0.6]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffcc, emissive: 0xffffaa, emissiveIntensity: 2.5 })); h.position.set(x, 1.3, 1.02); plow.add(h); } }
// living room for the cookie shot
const room = new THREE.Group(); room.position.set(400, 0, 0); scene.add(room);
{ box(14, 0.2, 12, '#b7865a', 0, -0.1, 0, room, { sharp: true }); box(14, 7, 0.3, '#f3dcc0', 0, 3.5, -4, room, { sharp: true }); box(0.3, 7, 12, '#ecd2b4', -6, 3.5, 0, room, { sharp: true });
  box(14, 0.3, 0.32, '#8a5a34', 0, 0.15, -3.86, room);
  const fp = new THREE.Group(); fp.position.set(-2.6, 0, -3.6); room.add(fp); box(2.6, 2.2, 0.8, '#a9442f', 0, 1.1, 0, fp); box(1.4, 1.1, 0.2, '#1c1c1c', 0, 0.65, 0.35, fp); box(3.0, 0.2, 1.0, '#6d4c41', 0, 2.3, 0, fp); const glow = box(1.1, 0.4, 0.1, '#ffb347', 0, 0.4, 0.42, fp, { emissive: '#ff8a00', emissiveIntensity: 1.5 });
  for (const x of [-0.9, 0, 0.9]) { const st = box(0.36, 0.5, 0.08, x ? '#d62839' : '#2a9d8f', x, 1.85, 0.44, fp); st.rotation.z = 0.08 * x; }
  const tree = new THREE.Group(); tree.position.set(3.4, 0, -2.4); room.add(tree); box(0.3, 0.6, 0.3, '#6d4c41', 0, 0.3, 0, tree);
  [[1.5, 1.6, 1.1], [1.15, 1.4, 2.0], [0.8, 1.2, 2.8]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat('#2e8b57')); c.position.y = y; c.castShadow = true; tree.add(c); });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffc000, emissiveIntensity: 1 })); star.position.y = 3.6; tree.add(star);
  const r = rng(6); for (let i = 0; i < 16; i++) { const a = r() * 6.28, y = 0.8 + r() * 2.4, rad = 1.45 * (1 - (y - 0.6) / 3.2) + 0.05; const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(['#d62839', '#ffd23f', '#2f6fe0', '#ffffff'][i % 4], { metalness: 0.4, roughness: 0.3 })); o.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); tree.add(o); }
  const tb = inst('tableRound', 2.2); tb.position.set(0.6, 0, -1.6); room.add(tb);
  const rug = inst('rugRound', 3.4); rug.position.set(0.4, 0.01, 0); room.add(rug);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.04, 20), mat('#ffffff')); plate.position.set(0.6, 0.9, -1.6); room.add(plate); room.userData.plate = plate;
  const ps = sign(['FOR SANTA'], 0.9, 0.3, { w: 360, h: 120, bg: '#ffffff', fg: '#d62839', size: 70 }); ps.position.set(0.6, 1.08, -1.95); ps.rotation.x = -0.25; room.add(ps); }
const porch = new THREE.PointLight(0xffd59a, 0, 16, 1.2); porch.position.set(3.2, 3.2, 73.5); scene.add(porch);
const roomLight = new THREE.PointLight(0xffb070, 0, 14); roomLight.position.set(398, 2.5, -2); scene.add(roomLight);

// ---- cast ----
const shovelGuy = makeChar({ name: 'shovelGuy', shirt: '#e76f51', pants: '#264653', hair: '#3b2b20', expr: 'strain', skin: '#e0ac69' });
shovelGuy.headG.add(headPile);
const pell = makeChar({ shirt: '#f4f1e8', pants: '#f4f1e8', hair: '#9b9b9b', hairStyle: 'bun', expr: 'yell', skin: '#f1c7a0' });
const elf = makeChar({ shirt: '#1f9d55', sleeve: '#1f9d55', pants: '#c0392b', stripe: '#ffd23f', expr: 'grin', skin: '#f3c79f', shoes: '#c0392b' });
{ const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.75, 14), mat('#1f9d55')); h.position.set(0, 0.62, -0.05); h.rotation.x = -0.25; elf.headG.add(h); const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat('#ffffff')); p.position.set(0, 0.98, -0.16); elf.headG.add(p); const b = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.05, 6, 20), mat('#ffffff')); b.rotation.x = Math.PI / 2; b.position.y = 0.27; elf.headG.add(b);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), mat('#f3c79f')); e.position.set(s * 0.31, 0.06, 0); e.rotation.z = -s * 1.2; elf.headG.add(e); } }
const maxK = makeChar({ shirt: '#d62839', sleeve: '#d62839', pants: '#2b3a67', hair: '#4a2c1a', hat: 'cap', hatColor: '#2a9d8f', expr: 'smug', skin: '#f3c79f', shoes: '#ffffff' });
const ruby = makeChar({ shirt: '#ff8fab', sleeve: '#ff8fab', pants: '#6d597a', hair: '#7a4a2a', hairStyle: 'bun', expr: 'deadpan', skin: '#f3c79f', shoes: '#ffffff' });
const KID = 0.78, SIS = 0.64;
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
const MAXH = [5.4, 0.16, 72];          // Max's spot in front of his house
const SIDE = -Math.PI / 2;            // facing the road from the right-hand sidewalk

// shovel guy: scoops the snow off his own head, forever
const _sv1 = new THREE.Vector3(), _sv2 = new THREE.Vector3(), _sdn = new THREE.Vector3(0, -1, 0);
function shovelPose(c, t, sh) {
  const s = Math.sin(t * 5.2);
  c.armR.rotation.set(s * 0.32, 0, 2.15); c.armL.rotation.set(-0.35, 0, -0.45 - s * 0.1);
  c.g.updateMatrixWorld(true);
  c.handR.getWorldPosition(_sv1); c.hips.worldToLocal(_sv1);
  c.hips.add(sh); c.held.push(sh); sh.position.copy(_sv1);
  _sv2.set(0.0, 1.66, -_sv1.z * 0.5).sub(_sv1).normalize(); sh.quaternion.setFromUnitVectors(_sdn, _sv2);
}
function drivePose(c, t, sh) {
  const ph = t * 6;
  c.armR.rotation.set(-0.7 + Math.sin(ph) * 0.35, 0, 0.1); c.armL.rotation.set(-0.7 + Math.sin(ph) * 0.35, 0, -0.1);
  c.hold(sh, 'R'); sh.position.set(0, -0.05, 0.05); sh.rotation.set(0.5 + Math.sin(ph) * 0.3, 0, 0);
}
// hide passers-by standing in front of the action
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const HOOK_CAM = [[2.0, 2.6, 43.4], [1.7, 2.7, 42.6], [5.4, 2.1, 40.2], [5.4, 2.3, 40.2]];
function hookGuy(lt) {
  const c = shovelGuy; c.at(5.6, 0.16, 40, SIDE + 0.55); c.setExpr('strain'); shovelPose(c, lt, shovelA);
  storm(5.6, 40, lt, 1, 4.0, 160);
  const k = ((lt + 0.25) % 1.2); puff(5.2, 2.7, 40.6, k, 0.45, WHITE, 4, 0.7);
}
function frameReset() {
  snowI = 0; pcI = 0; moI = 0;
  for (const g of pclouds) g.visible = false; for (const m of mounds) m.visible = false;
  snowball.visible = false; cookiePlate.visible = false; bigCloud.visible = false; bigCloud.scale.setScalar(1); roomLight.intensity = 0; porch.intensity = 0; plow.visible = false; mug.scale.setScalar(1); headPile.visible = true; ground.visible = true;
  for (const o of [cookieHand, mug]) o.visible = true;
}
function afterShot() { moon.position.copy(camera.position).add(V(-380, 460, -1050)); sunDisk.position.copy(camera.position).add(V(-700, 90, -900)); if (hemi.intensity < 1.1 && camera.position.z > 60 && camera.position.x < 100) porch.intensity = 14; snowMesh.count = snowI; snowMesh.instanceMatrix.needsUpdate = true; }
const specials = [pellShell, booth, bakery];
function darken(k) { hemi.intensity *= 1 - 0.6 * k; sun.intensity *= 1 - 0.85 * k; skyMat.uniforms.top.value.lerp(new THREE.Color(0x2b2f3a), k); skyMat.uniforms.bot.value.lerp(new THREE.Color(0x6b7280), k); scene.fog.color.lerp(new THREE.Color(0x6b7280), k); }
let FLASH = 0;
function postDraw() { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
// snow banks on the street the night Max is buried (x, z, r)
const BANKS = [[5.6, 60, 1.8], [-5.6, 63, 2.0], [5.6, 84, 2.1], [-5.6, 80, 1.9], [-5.8, 70, 2.2], [5.8, 96, 2.0], [-5.6, 92, 1.7], [9.0, 66, 2.4], [-9.0, 76, 2.6], [-2.2, 68, 1.6], [2.4, 88, 1.8], [-8.6, 58, 2.3], [8.8, 88, 2.4], [-5.6, 101, 2.0], [5.6, 106, 2.0], [-2.0, 96, 1.5]];
const DRIVE = [62, 64.5, 67, 69.5];   // driveway piles Max shovels, z positions

const PUNCH = [6.78, 16.98, 24.44, 34.2, 38.08, 41.16, 45.2, 50.2, 55.02, 57.28, 60.62, 63.52, 65.7];
const SHOTS = [
  // 1a. HOOK: a man shovelling snow off his own head under his own private blizzard
  { s: 0, e: 1.5, f(lt, u, t) { setTOD('day', V([5, 0, 40])); hookGuy(lt); cam(HOOK_CAM[0], HOOK_CAM[1], HOOK_CAM[2], HOOK_CAM[3], u, 54); } },
  // 1b. wide: sunny town, a few private storms
  { s: 1.5, e: 3.32, f(lt, u, t) { setTOD('day', V([0, 0, 50])); hookGuy(t); crowdStreet(t, 30, 100);
    const w = crowd[30]; walkLine(w, -5.0, 70, -5.0, 52, lt * 1.4, 0.16); w.setExpr('nervous'); storm(w.g.position.x, w.g.position.z, t, 0.9, 3.8);
    clearNear(5.6, 40, 3); cam([-1, 7, 57], [1.0, 3.4, 47.5], [4.5, 1.8, 41], [5.4, 1.9, 40], u, 50); } },
  // 2. "Told his mom he brushed his teeth. Now he shovels his own head."
  { s: 3.32, e: 7.61, f(lt, u, t) { setTOD('day', V([5, 0, 40])); hookGuy(t); cam([1.2, 2.6, 44], [2.6, 2.5, 42.2], [5.4, 1.6, 40], [5.5, 1.9, 40], u, 50); } },
  // 3. Mrs. Pell, snowman since Tuesday
  { s: 7.61, e: 11.44, f(lt, u, t) { setTOD('day', V([-5, 0, 52]));
    place(pell, -5.7, 0.25, 52, Math.PI / 2); pell.setExpr('yell'); pellShell.visible = true; pellShell.position.set(-5.7, 0.16, 52); pellShell.rotation.y = Math.PI / 2; bakery.visible = true;
    pell.armL.visible = pell.armR.visible = false; storm(-5.7, 52, t, 1, 3.6);
    cam([-0.6, 2.6, 53.4], [-0.9, 2.6, 53.1], [-6.2, 2.3, 51.2], [-6.2, 2.4, 51.2], u, 56); } },
  // 4. the elf in the square; lie to it and the whole sky comes down
  { s: 11.44, e: 16.36, f(lt, u, t) { setTOD('day', V([4, 0, -4])); booth.visible = true; crowdIdle(t, 0, 24, 2, 9); clearNear(5, -3, 4.5);
    place(elf, 5, 0.03, -4.4, 0); elf.setExpr(lt > 2.4 ? 'deadpan' : 'grin'); elf.armR.rotation.z = 0.4 + Math.sin(t * 5) * 0.3;
    if (lt > 2.2) { headPile.visible = false; place(shovelGuy, 5, 0.03, -2.6, Math.PI); shovelGuy.setExpr(lt > 2.6 ? 'shock' : 'smug'); const b = ease((lt - 2.4) / 0.4); storm(5, -2.6, t, 1.0 * b * clamp(1 - (lt - 3.5) / 0.4), 2.7, 220); }
    const k = ease((lt - 2.9) / 1.4); if (lt > 3.2) snow(3, -4, 14, 12, t, Math.round(1800 * k), 3.0); bigCloud.visible = true; bigCloud.position.set(0, lerp(70, 34, k), -10); darken(k * 0.6);
    if (lt < 2.2) cam([-2, 4, 14], [0, 3.4, 9], [4, 2.4, -3.5], [5, 2.6, -4], lt / 2.2, 46);
    else if (lt < 3.6) cam([6.0, 1.8, -4.85], [5.95, 1.8, -4.75], [5, 1.75, -2.6], [5, 1.85, -2.6], (lt - 2.2) / 1.4, 46);
    else cam([5.2, 2.4, 3.0], [-1, 6.5, 16], [5, 1.8, -3], [3, 7, -8], ease((lt - 3.6) / 1.3), 54); } },
  // 5. Max: never seen a snowflake
  { s: 16.36, e: 19.33, f(lt, u, t) { setTOD('day', V([5, 0, 72]));
    if (walkLine(maxK, 5.4, 80, MAXH[0], MAXH[2], lt * 1.5, 0.16)) { maxK.g.rotation.y = SIDE; } maxK.g.scale.setScalar(KID); maxK.setExpr('smug');
    const mp = maxK.g.position; cam([mp.x - 3.6, 1.55, mp.z - 2.6], [mp.x - 3.2, 1.5, mp.z - 2.2], [mp.x, 1.15, mp.z], [mp.x, 1.15, mp.z], u, 44); } },
  // 6. "Truth is, I've just never been caught" (cookie behind his back)
  { s: 19.33, e: 22.63, f(lt, u, t) { setTOD('day', V([5, 0, 72])); place(maxK, ...MAXH, SIDE, KID); maxK.setExpr(lt > 1.6 ? 'grin' : 'smug');
    maxK.armR.rotation.set(0.55, 0, 0.25); maxK.hold(cookieHand, 'R'); cookieHand.position.set(0, -0.05, -0.1); cookieHand.rotation.set(0, 0, Math.PI / 2);
    const a = lerp(-0.2, 1.9, ease(u)); cam([5.4 - Math.cos(a) * 3.2, 1.5, 72 + Math.sin(a) * 3.2], [5.4 - Math.cos(a) * 3.2, 1.5, 72 + Math.sin(a) * 3.2], [5.4, 1.15, 72], [5.4, 1.15, 72], 0, 44); } },
  // 7. Ruby: basically an igloo
  { s: 22.63, e: 25.22, f(lt, u, t) { setTOD('day', V([5, 0, 76])); place(ruby, 5.6, -0.02, 76.5, SIDE, SIS); ruby.setExpr('deadpan');
    mound(5.6, 0.16, 76.5, 1.1, 0.72); storm(5.6, 76.5, t, 0.8, 2.6, 130);
    cam([2.4, 1.5, 79.0], [3.1, 1.4, 78.3], [5.6, 1.0, 76.5], [5.6, 1.0, 76.5], u, 44); } },
  // 8. three days before Christmas: Max walks up to the elf
  { s: 25.22, e: 28.64, f(lt, u, t) { setTOD('day', V([4, 0, -2])); booth.visible = true; crowdIdle(t, 0, 24, 2, 9); clearNear(5, -1, 6);
    place(elf, 5, 0.03, -4.4, 0); elf.setExpr('grin');
    if (walkLine(maxK, 3.2, 6, 5, -2.4, lt * 1.6, 0.03)) maxK.g.rotation.y = Math.PI; maxK.g.scale.setScalar(KID); maxK.setExpr('smile');
    const mp = maxK.g.position; cam([mp.x - 1.0, 2.1, mp.z + 3.4], [mp.x - 0.8, 2.0, mp.z + 3.0], [5, 1.7, -4], [5, 1.7, -4], u, 50); } },
  // 9. "Max, have you been good this year?"
  { s: 28.64, e: 30.29, f(lt, u, t) { setTOD('day', V([4, 0, -2])); booth.visible = true; place(elf, 5, 0.03, -4.4, 0); elf.setExpr('grin'); elf.headG.rotation.z = Math.sin(t * 3) * 0.08;
    place(maxK, 5, 0.03, -2.4, Math.PI, KID); cam([6.1, 1.8, -1.5], [5.85, 1.85, -1.8], [5, 1.9, -4.4], [5, 1.95, -4.4], u, 40); } },
  // 10. "And I said yes."
  { s: 30.29, e: 32.48, f(lt, u, t) { setTOD('day', V([4, 0, -2])); booth.visible = true; place(elf, 5, 0.03, -4.4, 0);
    place(maxK, 5, 0.03, -2.4, Math.PI, KID); maxK.setExpr('smug'); maxK.headG.rotation.x = Math.sin(lt * 9) * 0.12 * clamp(1 - lt);
    cam([4.15, 1.75, -4.75], [4.25, 1.72, -4.6], [5, 1.4, -2.4], [5, 1.42, -2.4], u, 40); } },
  // 11. "Mostly." (tiny pause, one snowflake appears)
  { s: 32.48, e: 33.28, f(lt, u, t) { setTOD('day', V([4, 0, -2])); booth.visible = true; place(elf, 5, 0.03, -4.4, 0);
    place(maxK, 5, 0.03, -2.4, Math.PI, KID); maxK.setExpr('nervous'); flake(5.05, lerp(3.6, 3.0, u), -2.25, 1.6);
    cam([6.6, 2.5, -5.2], [6.5, 2.5, -5.0], [5, 2.1, -2.4], [5, 2.1, -2.4], u, 46); } },
  // 12. flake on the nose, flake on the hat, then the whole sky
  { s: 33.28, e: 37.15, f(lt, u, t) { setTOD('day', V([4, 0, -2])); booth.visible = true; place(elf, 5, 0.03, -4.4, 0); elf.setExpr('shock');
    place(maxK, 5, 0.03, -2.4, Math.PI, KID); maxK.setExpr(lt < 0.92 ? 'nervous' : 'shock');
    flake(5.05, lerp(3.0, 1.45, clamp(lt / 0.92)), -2.62, 1.6); if (lt > 1.0) flake(5.0, lerp(3.4, 1.72, clamp((lt - 1.0) / 0.62)), -2.4, 1.6);
    const k = ease((lt - 1.9) / 0.9); bigCloud.visible = true; bigCloud.position.set(5, lerp(60, 14, k), -2.4); bigCloud.scale.setScalar(lerp(1, 0.25, k)); darken(k * 0.7);
    if (lt > 1.9) { snow(5, -2.4, lerp(0.4, 1.3, k), 9, t, Math.round(1100 * k), 4.5); snow(5, -2.4, 2.4, 9, t, Math.round(120 * k), 3.5); puff(5, 0.4, -2.4, (lt - 2.4) % 0.9, 1.0, WHITE, 6, 0.9); }
    if (lt < 0.95) cam([4.6, 1.55, -4.15], [4.65, 1.6, -4.2], [5, 1.5, -2.4], [5, 1.5, -2.4], lt / 0.95, 40);
    else if (lt < 1.9) cam([5.25, 5.4, -2.75], [5.2, 5.0, -2.7], [5, 1.6, -2.4], [5, 1.6, -2.4], (lt - 0.95) / 0.95, 40);
    else cam([7.6, 1.2, -2.9], [8.8, 2.0, -2.2], [5, 1.3, -2.4], [5, 1.6, -2.4], k, 50, 0.03, t); } },
  // 13. by dinner a hill; by bedtime the street is buried and the plows honk at me
  { s: 37.15, e: 42.4, f(lt, u, t) {
    if (lt < 2.45) { setTOD('sunset', V([5, 0, 72])); hemi.color.set(0xd6e0ff); hemi.intensity = 1.5; const k = ease(lt / 1.4);
      mound(5.5, 0.16, 72.2, lerp(1.1, 2.0, k), lerp(0.9, 1.6, k)); place(maxK, 5.5, lerp(0.4, 0.95, k), 72.2, SIDE, KID); maxK.setExpr('deadpan');
      storm(5.5, 72.2, t, 1.3, 4.6, 200); cam([1.4, 2.2, 76.5], [1.9, 2.4, 75.6], [5.5, 1.3, 72.2], [5.5, 1.5, 72.2], lt / 2.45, 46); }
    else { setTOD('night', V([3, 0, 74])); const l2 = lt - 2.45;
      mound(5.6, 0.16, 72.2, 2.6, 2.1); place(maxK, 5.6, 1.2, 72.2, SIDE, KID); maxK.setExpr('deadpan'); storm(5.6, 72.2, t, 1.4, 5.0, 200);
      for (const [x, z, r] of BANKS) mound(x, 0.16, z, r, r * 0.75);
      plow.visible = true; const hk = l2 > 1.26 ? Math.sin((l2 - 1.26) * 40) * 0.04 * Math.exp(-(l2 - 1.26) * 3) : 0; plow.position.set(1.6 + hk, 0.06, lerp(84, 77.5, ease(l2 / 1.6))); plow.rotation.y = Math.PI; plow.userData.light.material.emissiveIntensity = (Math.floor(t * 4) % 2) * 3;
      if (l2 > 1.26) ring(1.6, 2.4, 76.6, l2 - 1.26, 1.2); if (l2 > 1.7) ring(1.6, 2.4, 76.6, l2 - 1.7, 1.2);
      cam([2.2, 4.2, 61.0], [2.2, 3.8, 62.4], [4.0, 1.8, 75], [4.0, 1.7, 75], l2 / 2.8, 54); } } },
  // 14. Ruby digs a tunnel to my face and hands me cocoa
  { s: 42.4, e: 46.15, f(lt, u, t) { setTOD('night', V([5, 0, 72])); for (const [x, z, r] of BANKS) mound(x, 0.16, z, r, r * 0.75);
    mound(6.6, 0.16, 72.2, 2.6, 2.1); place(maxK, 4.6, 0.36, 72.2, SIDE, KID); maxK.setExpr(lt < 1.9 ? 'deadpan' : 'happy'); storm(5.6, 72.2, t, 1.4, 5.0, 200);
    const dig = ease(lt / 1.9); mound(4.25, 0.16, 72.2, lerp(1.05, 0.0, dig), lerp(1.45, 0, dig));
    place(ruby, lerp(3.0, 3.75, dig), 0.06, lerp(71.2, 71.6, dig), Math.PI / 2 - 0.5, SIS); ruby.setExpr(lt < 1.9 ? 'strain' : 'smile');
    if (lt < 1.9) { ruby.armR.rotation.x = -1.6 + Math.sin(t * 16) * 0.6; ruby.armL.rotation.x = -1.6 - Math.sin(t * 16) * 0.6; puff(4.0, 0.9, 72.0, (lt % 0.45), 0.3, WHITE, 3, 0.45); }
    else { const m = ease((lt - 2.0) / 0.6); ruby.armR.rotation.x = lerp(-1.4, -2.3, m); ruby.hold(mug, 'R'); mug.scale.setScalar(1.9); mug.position.set(0, -0.05, 0.12); const wp = new THREE.Vector3(); mug.getWorldPosition(wp); puff(wp.x, wp.y + 0.3, wp.z, (lt % 0.7), 0.25, WHITE, 3, 0.7); }
    cam([1.5, 1.8, 78.6], [1.7, 1.7, 78.2], [3.9, 1.0, 71.8], [3.9, 1.05, 71.8], u, 46); } },
  // 15. only one way out: actually be good
  { s: 46.15, e: 48.48, f(lt, u, t) { setTOD('morning', V([5, 0, 72])); mound(6.6, 0.16, 72.2, 2.2, 1.6); for (const z of DRIVE) mound(7.4, 0.16, z, 1.0, 0.7);
    place(maxK, 4.5, 0.16, 72.0, SIDE, KID); maxK.setExpr('strain'); maxK.armR.rotation.x = -0.4; maxK.hold(shovelMax, 'R'); shovelMax.position.set(0, -0.05, 0.05); shovelMax.rotation.set(0.2, 0, 0);
    storm(4.5, 72.0, t, 1.1, 3.4, 170); cam([1.8, 1.0, 70.4], [2.4, 1.2, 71.0], [4.5, 1.2, 72], [4.5, 1.3, 72], u, 40); } },
  // 16. shovelled every driveway on the street, in my own blizzard
  { s: 48.48, e: 52.01, f(lt, u, t) { setTOD('morning', V([5, 0, 64])); const z = lerp(71, 61, u);
    for (let i = 0; i < DRIVE.length; i++) { const done = clamp((DRIVE[i] - z + 1.2) / 1.6); mound(7.4, 0.16, DRIVE[i], lerp(1.0, 0.0, done), lerp(0.7, 0, done)); }
    place(maxK, 6.4, 0.16, z, Math.PI, KID); maxK.setExpr('strain'); drivePose(maxK, t, shovelMax); puff(6.9, 1.4, z - 0.6, (lt % 0.5), 0.5, WHITE, 4, 0.5);
    storm(6.4, z, t, 1.0, 3.2, 160); crowdStreet(t, 30, 100);
    cam([1.6, 2.2, z - 6], [1.8, 2.0, z - 5.2], [6.4, 1.0, z], [6.4, 1.0, z], 0, 46); } },
  // 17. gave back last year's cookie
  { s: 52.01, e: 55.86, f(lt, u, t) { setTOD('interior', V([400, 0, 0])); roomLight.intensity = 30; ground.visible = false;
    const done = walkLine(maxK, 403, 2.5, 401.2, -0.9, lt * 1.4, 0); maxK.g.scale.setScalar(KID); maxK.setExpr(lt > 2.6 ? 'nervous' : 'strain');
    storm(maxK.g.position.x, maxK.g.position.z, t, 0.85, 2.9, 110);
    if (lt < 2.5) { maxK.armR.rotation.x = -1.2; maxK.hold(cookieHand, 'R'); cookieHand.position.set(0, -0.05, 0.12); cookieHand.rotation.set(0, 0, 0); }
    else { cookiePlate.visible = true; room.add(cookiePlate); cookiePlate.position.set(0.6, 0.95, -1.6); maxK.g.rotation.y = Math.atan2(0.6 - 1.2, -1.6 + 0.9); }
    if (lt < 2.95) cam([397.6, 2.3, 3.8], [398.4, 2.0, 2.8], [400.9, 1.0, -1.0], [400.8, 1.0, -1.3], lt / 2.95, 46);
    else cam([399.4, 1.95, 1.2], [399.45, 1.9, 1.1], [400.6, 1.0, -1.75], [400.6, 1.0, -1.75], (lt - 2.95) / 0.9, 48); } },
  // 18. Christmas Eve: the snow finally stopped
  { s: 55.86, e: 58.09, f(lt, u, t) { setTOD('night', V([5, 0, 72])); place(maxK, ...MAXH, SIDE, KID); maxK.setExpr(lt > 1.1 ? 'happy' : 'nervous'); lookUp(maxK, 0.28);
    const k = clamp(1 - (lt - 0.4) / 1.0); storm(MAXH[0], MAXH[2], t, k, 3.4, 170); place(ruby, 5.6, 0.16, 75.6, SIDE - 0.4, SIS); ruby.setExpr('deadpan'); storm(5.6, 75.6, t, 0.8, 2.6, 120);
    cam([1.2, 1.7, 69.4], [1.5, 1.8, 69.7], [5.4, 2.0, 72.4], [5.4, 2.3, 72.6], u, 54); } },
  // 19. Ruby's sky clears too: cocoa counts
  { s: 58.09, e: 61.6, f(lt, u, t) { setTOD('night', V([5, 0, 74])); place(maxK, ...MAXH, SIDE, KID); maxK.setExpr('happy');
    place(ruby, 5.6, 0.16, 74.4, SIDE - 0.3, SIS); lookUp(ruby, 0.28); ruby.setExpr(lt > 1.4 ? 'happy' : 'deadpan'); const k = clamp(1 - (lt - 0.3) / 0.8); storm(5.6, 74.4, t, 0.8 * k, 2.6, 120);
    if (lt < 1.75) cam([2.8, 1.3, 77.0], [3.0, 1.35, 76.7], [5.6, 1.1, 74.4], [5.6, 1.5, 74.4], lt / 1.75, 46); else cam([0.2, 1.7, 79.5], [0.4, 1.7, 79.2], [5.5, 1.2, 73.3], [5.5, 1.2, 73.3], (lt - 1.75) / 1.75, 46); } },
  // 20. then she stuffed a snowball down my back
  { s: 61.6, e: 64.29, f(lt, u, t) { setTOD('night', V([5, 0, 73])); place(maxK, ...MAXH, SIDE, KID);
    const jump = lt > 1.85 ? Math.abs(Math.sin((lt - 1.85) * 7)) * 0.6 * Math.exp(-(lt - 1.85) * 1.2) : 0; maxK.g.position.y += jump; maxK.setExpr(lt > 1.85 ? 'shock' : 'happy'); if (lt > 1.85) armsUp(maxK, t, 1);
    const wz = lerp(73.9, 72.55, ease(lt / 1.8)); place(ruby, lerp(5.9, 5.75, ease(lt / 1.8)), 0.16, wz, Math.PI, SIS); ruby.setExpr(lt < 1.85 ? 'grin' : 'happy');
    if (lt < 1.85) { ruby.armR.rotation.x = -2.2 * ease(lt / 1.6); ruby.hold(snowball, 'R'); snowball.visible = true; snowball.position.set(0, -0.12, 0.05); } else puff(5.4, 1.2 + jump, 72.35, lt - 1.85, 0.5, WHITE, 5, 0.8);
    cam([1.6, 1.7, 77.0], [1.8, 1.7, 76.7], [5.5, 1.1, 73.2], [5.5, 1.15, 73.1], u, 46); } },
  // 21. and the snow came right back, on her
  { s: 64.29, e: 67.4, f(lt, u, t) { setTOD('night', V([5, 0, 73])); place(maxK, ...MAXH, SIDE, KID); maxK.setExpr('happy'); maxK.headG.rotation.z = Math.sin(t * 9) * 0.12; maxK.armL.rotation.z = -0.5;
    place(ruby, 5.75, 0.16, 73.9, SIDE + 0.3, SIS); const k = ease((lt - 0.7) / 0.35); ruby.setExpr(lt > 0.8 ? 'shock' : 'happy'); if (lt > 0.8) lookUp(ruby, 0.28);
    storm(5.75, 73.9, t, k * 1.0, 2.8, 240); if (lt > 1.3) mound(5.75, 0.16, 73.9, lerp(0.3, 0.75, clamp((lt - 1.3) / 1.4)), lerp(0.25, 0.6, clamp((lt - 1.3) / 1.4)));
    cam([1.6, 1.5, 70.4], [0.8, 3.4, 69.8], [5.6, 1.1, 73.0], [5.6, 1.4, 73.0], u, 48); } },
  // 22. loop: up into the snow, white-out, land back on the opening shot
  { s: 67.4, e: END, f(lt, u, t) {
    if (lt < 0.5) { setTOD('night', V([5, 0, 73])); place(maxK, ...MAXH, SIDE, KID); maxK.setExpr('happy'); place(ruby, 5.75, 0.16, 73.9, SIDE + 0.3, SIS); ruby.setExpr('shock'); storm(5.75, 73.9, t, 1.0, 2.8, 240); mound(5.75, 0.16, 73.9, 0.75, 0.6);
      snow(3, 72, 3, 8, t, Math.round(900 * ease(lt / 0.5)), 5); FLASH = ease((lt - 0.25) / 0.25); cam([0.8, 3.4, 69.8], [3.0, 6.5, 71.5], [5.6, 1.4, 73.0], [5.6, 6, 73.0], lt / 0.5, 48); }
    else { const l2 = t - END; setTOD('day', V([5, 0, 40])); hookGuy(l2); FLASH = 1 - ease((lt - 0.5) / 0.25);
      const k = 1 - ease((lt - 0.5) / 0.45); cam(HOOK_CAM[0], [HOOK_CAM[0][0] - 1.2 * k, HOOK_CAM[0][1] + 2.0 * k, HOOK_CAM[0][2] + 2.5 * k], HOOK_CAM[2], HOOK_CAM[2], 1, 54); } } },
];
const _shotF = SHOTS.map(s => s.f); SHOTS.forEach((s, i) => { s.f = (lt, u, t) => { FLASH = 0; pell.armL.visible = pell.armR.visible = true; _shotF[i](lt, u, t); }; });
