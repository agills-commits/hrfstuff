// ---------- Ep 5 (Sonnet remake): Hiccup Teleport. Max, the talent show, and one very bad case of hiccups. Every shot is a pure function of t. ----------
KEY = new Set(['HICCUP', 'TELEPORTS', 'RANDOM', 'VOLCANO', 'LAVA', 'MAX', 'FIVE', 'SOLO', 'SEQUINS', 'BREATH', "LION'S", 'LUNCHTIME', 'TWO', 'UPSIDE', 'ROCKET', 'MID-COUNTDOWN', 'PASSENGER', 'SWEATING', 'SCARE', 'ENGINES', "PRINCIPAL'S", 'SHOWER', 'SCREAMED', 'STOPPED', 'SECOND', 'SPOTLIGHT', 'LEFT', 'RIGHT', 'PIANO', 'BEAT', 'WILD', 'ACT', 'HISTORY', 'CLAPPED', 'CAP', 'BOW', 'FIRST-PLACE']);

// Sound and picture share these times: audio.py reads the JSON between the markers (keep it strict JSON).
// h = hiccup sound (fx.sound t0), pop = the teleport out (fx.teleport t0), said = a bracketed [Hic.] in script.txt.
const SFX = /*SFX-JSON*/{
  "end": 63.08,
  "bpm": 156, "music_start": 47.81,
  "hic": [
    {"tag": "town1", "h": 1.62, "pop": 1.90, "said": false},
    {"tag": "town2", "h": 2.72, "pop": 3.00, "said": false},
    {"tag": "weather", "h": 5.00, "pop": 5.28, "said": true},
    {"tag": "breath", "h": 20.98, "pop": 21.26, "said": true},
    {"tag": "water", "h": 27.62, "pop": 27.90, "said": true},
    {"tag": "scare", "h": 39.70, "pop": 39.98, "said": true},
    {"tag": "second", "h": 45.74, "pop": 46.02, "said": true},
    {"tag": "left", "h": 48.30, "pop": 48.58, "said": true},
    {"tag": "right", "h": 49.12, "pop": 49.35, "said": true},
    {"tag": "piano", "h": 49.84, "pop": 50.12, "said": true},
    {"tag": "bow", "h": 62.20, "pop": 62.48, "said": true}
  ],
  "ev": {"lavaPop": 8.55, "glint": 15.40, "lick": 22.20, "tminus10": 28.63, "ignite": 38.63, "spit": 31.28, "scream": 42.36, "cheer": 53.63, "trophy": 56.50, "clap": 57.50}
}/*END-SFX-JSON*/;
const END = SFX.end;
const HIC = {}; for (const h of SFX.hic) HIC[h.tag] = h;
const EV = SFX.ev;
const KID = 0.78;
/* cut to the next place this long after a pop, so the vanish burst plays out first */
const LAND = 0.14;
// lamp-post road tiles block street shots: swap them for plain road
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }

// ---------- small helpers ----------
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t; }
const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, ...o });
const checkTex = (a, b, rep) => canvasTex(128, 128, g => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }, rep);
const tileTex = (base, line, rep) => canvasTex(128, 128, g => { g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.strokeStyle = line; g.lineWidth = 6; g.strokeRect(0, 0, 128, 128); }, rep);
const stripeTex = (a, b, rep, n = 8) => canvasTex(128, 128, g => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; for (let i = 0; i < n; i++) g.fillRect(i * 128 / n, 0, 128 / n / 2, 128); }, rep);
const noise2 = (base, cols, rep, cell = 4) => canvasTex(128, 128, g => { g.fillStyle = base; g.fillRect(0, 0, 128, 128); const r = rng(31); for (let i = 0; i < 700; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.45; g.fillRect(Math.floor(r() * 32) * cell, Math.floor(r() * 32) * cell, cell, cell); } g.globalAlpha = 1; }, rep);
function cyl(rt, rb, h, color, x, y, z, parent, seg = 18, open = false) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), typeof color === 'string' ? mat(color) : color); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
function ball(r, color, x, y, z, parent, opts) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), typeof color === 'string' ? mat(color, opts) : color); m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m; }
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function headW(c) { c.g.updateMatrixWorld(true); return c.headG.getWorldPosition(new THREE.Vector3()); }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const glow = (color, k = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.6 });

// a room in the town scene: floor (top y 0.05), back and side walls, optional front wall; registered as an interior
function room(cx, cz, w, d, h, floorMat, wallMat, sideMat, front = false) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), floorMat); f.receiveShadow = true; g.add(f);
  const bw = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h, 0.3), wallMat); bw.position.set(0, h / 2, -d / 2 - 0.15); bw.receiveShadow = true; g.add(bw);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), sideMat); sw.position.set(s * (w / 2 + 0.15), h / 2, 0); sw.receiveShadow = true; g.add(sw); }
  if (front) { const fw = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h, 0.3), wallMat); fw.position.set(0, h / 2, d / 2 + 0.15); g.add(fw); }
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.2, d + 0.6), sideMat); ceil.position.set(0, h + 0.1, 0); g.add(ceil);
  box(w, 0.25, 0.06, '#ffffff', 0, 0.17, -d / 2 + 0.03, g, { sharp: true });
  makeInterior(cx, cz + (front ? 0 : 2.5), w + 0.6, d + (front ? 0.6 : 5));
  return g;
}

// ---------- clip check: named characters vs solid furniture (logged as CLIP lines by `render.js check`) ----------
// Register individual meshes (a seat, a table top, a wall), never a whole group: a group's box includes the air under a chair.
const SOLIDS = [];
// solids are tested as oriented boxes (point moved into the mesh's local space), so a rotated mesh does not get an inflated world box
function solid(name, m) { SOLIDS.push({ name, m, box: new THREE.Box3(), inv: new THREE.Matrix4() }); return m; }
const _lp = new THREE.Vector3();
const _cp = new THREE.Vector3(); const CLIPSEEN = {};
function shown(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function clipCheck(t) {
  const live = SOLIDS.filter(s => shown(s.m));
  for (const s of live) { s.m.updateMatrixWorld(true); const gm = s.m.geometry; if (!gm.boundingBox) gm.computeBoundingBox(); s.box.copy(gm.boundingBox); s.inv.copy(s.m.matrixWorld).invert(); const sc = new THREE.Vector3().setFromMatrixScale(s.m.matrixWorld); s.shr = 0.025; s.sc = sc; }
  for (const c of chars) { if (!c.name || !shown(c.g)) continue; c.g.updateMatrixWorld(true); let hit = null;
    c.g.traverse(m => { if (hit || !m.isMesh || !m.visible || m.isSprite || m.userData.noclip) return; const gm = m.geometry; if (!gm.boundingBox) gm.computeBoundingBox(); const b = gm.boundingBox;
      for (let i = 0; i < 5 && !hit; i++) for (let j = 0; j < 5 && !hit; j++) for (let k = 0; k < 5 && !hit; k++) {
        _cp.set(lerp(b.min.x, b.max.x, 0.1 + 0.2 * i), lerp(b.min.y, b.max.y, 0.1 + 0.2 * j), lerp(b.min.z, b.max.z, 0.1 + 0.2 * k)).applyMatrix4(m.matrixWorld);
        for (const s of live) { _lp.copy(_cp).applyMatrix4(s.inv); const b2 = s.box, e = s.shr; if (_lp.x > b2.min.x + e / s.sc.x && _lp.x < b2.max.x - e / s.sc.x && _lp.y > b2.min.y + e / s.sc.y && _lp.y < b2.max.y - e / s.sc.y && _lp.z > b2.min.z + e / s.sc.z && _lp.z < b2.max.z - e / s.sc.z) { hit = s.name; break; } } } });
    if (hit) { const key = c.name + '|' + hit; if (!CLIPSEEN[key] || t - CLIPSEEN[key] > 0.3) console.log('CLIP', c.name, 'into', hit, 'at', t.toFixed(2)); CLIPSEEN[key] = t; } }
}

function hicAge(tag, t) { return t - HIC[tag].pop; }
function idle(c, t, amt = 1) { const ph = c.g.position.x * 1.3 + c.g.position.z; c.headG.rotation.z += Math.sin(t * 1.6 + ph) * 0.05 * amt; c.headG.rotation.y += Math.sin(t * 0.8 + ph * 2) * 0.09 * amt; c.hips.scale.y *= 1 + Math.sin(t * 2.4 + ph) * 0.012 * amt; }
function scream(c, t) { c.setExpr('shock'); armsUp(c, t, 1.4); c.headG.rotation.x = -0.15; c.hips.position.y += Math.abs(Math.sin(t * 18)) * 0.03; }
function bowPose(c, k, t) { const e = easeInOutBack(clamp(k), 1.3); c.hips.rotation.x = 0.75 * e; c.headG.rotation.x = 0.25 * e; c.armL.rotation.set(-0.9 * e, 0, -0.2); c.armR.rotation.set(-1.2 * e, 0, 0.25 * e); }
function clapPose(c, t, sp = 9) { const k = Math.sin(t * sp * 2) * 0.5 + 0.5; c.armL.rotation.set(-1.25, 0, -0.55 + 0.35 * k); c.armR.rotation.set(-1.25, 0, 0.55 - 0.35 * k); }
// ---------- props (origin at the grip) ----------
function makeClippers() { const g = new THREE.Group(); box(0.13, 0.26, 0.11, '#3a3d44', 0, -0.1, 0.02, g); box(0.15, 0.06, 0.12, '#cfd3d8', 0, -0.25, 0.02, g, { metalness: 0.6, roughness: 0.3 }); return g; }
const clippers = makeClippers();
function makePointer() { const g = new THREE.Group(); const s = cyl(0.018, 0.018, 0.9, '#d9d9d9', 0, 0, 0.4, g, 8); s.rotation.x = Math.PI / 2; s.material = mat('#d9d9d9', { metalness: 0.7, roughness: 0.3 }); ball(0.04, '#e63946', 0, 0, 0.86, g); box(0.06, 0.1, 0.1, '#222222', 0, 0, 0, g); return g; }
const pointer = makePointer();
function makeMic() { const g = new THREE.Group(); cyl(0.04, 0.03, 0.26, '#1d1d1d', 0, 0.04, 0, g, 10); ball(0.075, new THREE.MeshStandardMaterial({ color: 0xbfc4ca, metalness: 0.7, roughness: 0.35 }), 0, 0.2, 0, g); return g; }
const hostMic = makeMic();
function makeMug() { const g = new THREE.Group(); cyl(0.09, 0.08, 0.2, '#e76f51', 0, 0.05, 0.08, g, 14); const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), mat('#e76f51')); h.position.set(0.1, 0.05, 0.08); h.rotation.y = Math.PI / 2; g.add(h); return g; }
const mug = makeMug();
function makeBrush() { const g = new THREE.Group(); const s = cyl(0.025, 0.025, 0.7, '#c69c6d', 0, 0.2, 0.05, g, 8); s.rotation.x = -0.3; const hd = box(0.16, 0.08, 0.22, '#f4a261', 0, 0.54, 0.16, g); hd.rotation.x = -0.3; return g; }
const brush = makeBrush();
function makeBottle() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0x5fc8ff, roughness: 0.15, emissive: 0x0a3050, emissiveIntensity: 0.4 })); b.position.set(0, 0.0, 0.08); g.add(b); cyl(0.074, 0.074, 0.11, '#ff4d6d', 0, -0.01, 0.08, g, 14); cyl(0.03, 0.05, 0.06, '#5dade2', 0, 0.18, 0.08, g, 10); cyl(0.035, 0.035, 0.04, '#1f6fb2', 0, 0.23, 0.08, g, 10); return g; }
const bottle = makeBottle();
function makeTrophy() { const g = new THREE.Group(); const gold = new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.85, roughness: 0.25, emissive: 0x4a3200, emissiveIntensity: 0.3 });
  box(0.22, 0.08, 0.22, '#4a2c1a', 0, -0.12, 0.06, g); cyl(0.03, 0.05, 0.16, gold, 0, -0.01, 0.06, g, 10);
  const cup = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0], [0.05, 0.0], [0.08, 0.04], [0.15, 0.14], [0.17, 0.3], [0.16, 0.31]].map(p => new THREE.Vector2(p[0], p[1])), 20), gold); cup.material.side = THREE.DoubleSide; cup.position.set(0, 0.07, 0.06); g.add(cup);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, Math.PI), gold); h.position.set(s * 0.17, 0.25, 0.06); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(h); }
  ball(0.04, gold, 0, 0.42, 0.06, g); return g; }
const trophy = makeTrophy();
const PROPS = [clippers, pointer, hostMic, mug, brush, bottle, trophy];
// ---------- NEWS STUDIO (x 330, z 0) ----------
const NX = 330, NZ = 0;
const studio = room(NX, NZ, 9, 8, 5.4, texMat(checkTex('#3a3f55', '#323648', [9, 8])), texMat(stripeTex('#22304f', '#26375a', [6, 1], 8)), texMat(stripeTex('#22304f', '#26375a', [6, 1], 8)));
const mapTex = canvasTex(512, 320, (q) => { const gr = q.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#5fb3e8'); gr.addColorStop(1, '#3d8fd1'); q.fillStyle = gr; q.fillRect(0, 0, 512, 320);
  q.fillStyle = '#7cc35a'; q.beginPath(); q.moveTo(60, 70); q.bezierCurveTo(200, 20, 330, 60, 450, 90); q.bezierCurveTo(470, 180, 420, 270, 300, 280); q.bezierCurveTo(200, 300, 90, 250, 70, 180); q.closePath(); q.fill();
  const sunI = (x, y) => { q.fillStyle = '#ffd23f'; q.beginPath(); q.arc(x, y, 26, 0, 7); q.fill(); q.strokeStyle = '#ffd23f'; q.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; q.beginPath(); q.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); q.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); q.stroke(); } };
  sunI(170, 130); sunI(350, 200); q.fillStyle = '#ffffff'; for (const [x, y] of [[280, 110], [300, 100], [320, 112]]) { q.beginPath(); q.arc(x, y, 22, 0, 7); q.fill(); } });
{ const g = studio;
  box(2.8, 2.0, 0.08, '#1b1b22', 0.2, 2.3, -3.92, g); const mp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshStandardMaterial({ map: mapTex, emissive: 0xffffff, emissiveMap: mapTex, emissiveIntensity: 0.35, roughness: 0.6 })); mp.position.set(0.2, 2.3, -3.87); g.add(mp);
  const ws = sign(['WEATHER'], 1.9, 0.44, { w: 760, h: 176, bg: '#ffd23f', fg: '#1d1d1d', size: 120 }); ws.position.set(-0.25, 3.62, -3.88); g.add(ws);
  const lv = sign(['LIVE'], 0.62, 0.3, { w: 300, h: 144, bg: '#e63946', fg: '#ffffff', size: 100 }); lv.position.set(1.2, 3.62, -3.88); g.add(lv); g.userData.live = lv;
  const cm = new THREE.Group(); cm.position.set(3.4, 0.05, 1.6); cm.rotation.y = -0.6; g.add(cm); for (const a of [0, 2.1, 4.2]) { const l = box(0.05, 1.4, 0.05, '#2b2b2b', Math.sin(a) * 0.3, 0.65, Math.cos(a) * 0.3, cm); l.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); } box(0.4, 0.4, 0.7, '#2b2b2b', 0, 1.5, 0, cm); cyl(0.12, 0.12, 0.15, '#111111', 0, 1.5, 0.42, cm).rotation.x = Math.PI / 2;
}
const studioLight = new THREE.PointLight(0xfff0e0, 26, 16, 1.4); studioLight.position.set(NX, 4, NZ + 1.5); scene.add(studioLight);

// ---------- VOLCANO (x -600, z 0): crater rim at y 20, lava at 17.6 ----------
const VX = -600, VZ = 0, VTOP = 20, VR = 9;
const volcano = new THREE.Group(); scene.add(volcano); volcano.position.set(VX, 0, VZ);
const lavaTex = canvasTex(256, 256, (q) => { q.fillStyle = '#ff5a1f'; q.fillRect(0, 0, 256, 256); const r = rng(8); for (let i = 0; i < 70; i++) { q.strokeStyle = r() < 0.5 ? '#ffd23f' : '#b3200f'; q.lineWidth = 3 + r() * 5; q.beginPath(); q.moveTo(r() * 256, r() * 256); q.lineTo(r() * 256, r() * 256); q.stroke(); } }, [2, 2]);
{ const g = volcano; const rock = texMat(noise2('#5b4636', ['#4a382b', '#6b5442', '#3d2f25'], [12, 4]), { side: THREE.DoubleSide, roughness: 1 });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(VR, 48, VTOP, 48, 1, true), rock); cone.position.y = VTOP / 2; cone.receiveShadow = true; g.add(cone);
  const rim = new THREE.Mesh(new THREE.RingGeometry(7.3, VR + 0.05, 48), texMat(noise2('#6b5442', ['#5b4636', '#7a6250'], [8, 1]), { roughness: 1 })); rim.rotation.x = -Math.PI / 2; rim.position.y = VTOP + 0.01; rim.receiveShadow = true; g.add(rim);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(7.3, 6.6, 2.5, 48, 1, true), rock); inner.position.y = VTOP - 1.25; g.add(inner);
  const lava = new THREE.Mesh(new THREE.CircleGeometry(6.7, 48), new THREE.MeshStandardMaterial({ map: lavaTex, emissive: 0xff6a00, emissiveMap: lavaTex, emissiveIntensity: 1.6, roughness: 0.5 })); lava.rotation.x = -Math.PI / 2; lava.position.y = VTOP - 2.4; g.add(lava);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), texMat(noise2('#6b5a48', ['#5d4d3d', '#7a6854'], [60, 60]), { roughness: 1 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = 0.01; gnd.receiveShadow = true; g.add(gnd);
  const r = rng(12); for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 7.6 + r() * 1.2; const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + r() * 0.3, 0), mat('#3d2f25', { roughness: 1 })); rk.position.set(Math.sin(a) * d, VTOP + 0.1, Math.cos(a) * d); if (Math.abs(a - 0) < 0.6 || Math.abs(a - 6.28) < 0.6) continue; g.add(rk); } }
const lavaLight = new THREE.PointLight(0xff7a2a, 0, 30, 1.2); lavaLight.position.set(VX, VTOP + 1.5, VZ); scene.add(lavaLight);
const bubbles = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), glow(0xff8a2a, 1.8)); scene.add(b); bubbles.push(b); }
makeInterior(VX, VZ, 400, 400);

// ---------- SCHOOL AUDITORIUM (x 420, z 0): stage at the back (-z), audience rows, front wall for reverse shots ----------
const SX = 420, SZ = 0, STAGE = 1.0;
const hall = room(SX, SZ, 18, 24, 8.5, texMat(canvasTex(128, 128, g => { g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#7a4e2c'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16, 128, 2); }, [6, 10])), texMat(stripeTex('#3b2f5e', '#35295a', [10, 1], 8)), texMat(stripeTex('#3b2f5e', '#35295a', [12, 1], 8)), true);
const curtainTex = canvasTex(256, 64, (q) => { const gr = q.createLinearGradient(0, 0, 256, 0); for (let i = 0; i <= 8; i++) { gr.addColorStop(i / 8, i % 2 ? '#7a0f1c' : '#b3202a'); } q.fillStyle = gr; q.fillRect(0, 0, 256, 64); }, [5, 1]);
const curtainMat = new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 0.85 });
const spotCone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 7.5, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); spotCone.renderOrder = 5; scene.add(spotCone);
const spotDisc = new THREE.Mesh(new THREE.CircleGeometry(1.45, 32), new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.35, depthWrite: false })); spotDisc.rotation.x = -Math.PI / 2; scene.add(spotDisc);
const spotLight = new THREE.PointLight(0xfff1d0, 0, 9, 1.3); scene.add(spotLight);
let clockHandM, clockHandH;
const PIANO = [SX + 5.2, SZ - 10.6], PIANO_TOP = STAGE + 1.5;
{ const g = hall; const ox = SX, oz = SZ;
  // stage platform and its front skirt
  solid('stage', box(16, STAGE, 6.5, '#6b4226', 0, STAGE / 2, -8.75, g, { sharp: true })); box(16, 0.06, 0.08, '#d4a373', 0, STAGE + 0.01, -5.52, g, { sharp: true });
  box(17.4, 7.2, 0.15, curtainMat, 0, STAGE + 3.6, -11.85, g, { sharp: true });
  for (const s of [-1, 1]) solid('curtain leg', box(1.6, 7.3, 0.2, curtainMat, s * 5.7, STAGE + 3.65, -6.3, g, { sharp: true }));
  box(18, 1.3, 0.25, curtainMat, 0, 7.6, -5.55, g, { sharp: true }); box(18, 0.12, 0.27, '#d4af37', 0, 6.95, -5.55, g, { sharp: true });
  const bn = sign(['SCHOOL TALENT SHOW'], 6.4, 1.0, { w: 1536, h: 240, bg: '#ffd23f', fg: '#5a1a8c', size: 150, border: '#5a1a8c' }); bn.position.set(0, 7.5, -11.7); g.add(bn); g.userData.banner = bn;
  for (const s of [-1, 1]) box(0.05, 0.7, 0.05, '#555555', s * 3.0, 7.1, -11.68, g);
  // stars on the back curtain
  const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.18 : 0.42; if (i) starShape.lineTo(Math.cos(a) * r, -Math.sin(a) * r); else starShape.moveTo(Math.cos(a) * r, -Math.sin(a) * r); }
  for (const [x, y] of [[-5.2, 4.2], [5.0, 4.4], [-3.0, 3.0], [2.2, 3.1]]) { const st = new THREE.Mesh(new THREE.ShapeGeometry(starShape), glow(0xffd23f, 0.6)); st.position.set(x, STAGE + y, -11.75); g.add(st); }
  // upright piano against the back curtain (stage right)
  const pg = new THREE.Group(); pg.position.set(PIANO[0] - ox, STAGE, PIANO[1] - oz); g.add(pg);
  solid('piano body', box(2.0, 1.5, 0.75, '#1b1b22', 0, 0.75, 0, pg, { roughness: 0.25 })); solid('piano keys', box(2.0, 0.14, 0.45, '#1b1b22', 0, 0.82, 0.55, pg));
  const kt = canvasTex(256, 32, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 256, 32); q.fillStyle = '#222'; for (let i = 0; i < 26; i++) q.fillRect(i * 9.85, 0, 1.5, 32); for (let i = 0; i < 26; i++) if ([1, 2, 4, 5, 6].includes(i % 7)) q.fillRect(i * 9.85 - 3, 0, 6, 18); });
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.3), new THREE.MeshStandardMaterial({ map: kt, roughness: 0.4 })); keys.rotation.x = -Math.PI / 2; keys.position.set(0, 0.895, 0.6); pg.add(keys);
  box(0.6, 0.5, 0.35, '#2b2b2b', 0, 0.25, 1.15, pg); for (const s of [-1, 1]) box(0.12, 0.6, 0.12, '#1b1b22', s * 0.85, 0.3, 0.62, pg);
  // audience chairs: 4 rows facing the stage
  const chairM = mat('#2f2a4a'); for (const z of [-2.5, -1.0, 0.5, 2.0]) for (let i = 0; i < 9; i++) { const x = -6 + i * 1.5; const c = new THREE.Group(); c.position.set(x, 0.05, z); g.add(c);
    solid('audience seat', box(0.8, 0.1, 0.7, chairM, 0, 0.45, 0, c)); solid('audience back', box(0.8, 0.85, 0.1, chairM, 0, 0.92, 0.42, c)); for (const [a, b] of [[-0.33, -0.28], [0.33, -0.28], [-0.33, 0.33], [0.33, 0.33]]) box(0.06, 0.45, 0.06, '#1b1b22', a, 0.2, b, c); }
  // clock over the stage (the minute hand creeps toward 7:00)
  const cf = canvasTex(256, 256, (q) => { q.fillStyle = '#fffaf0'; q.beginPath(); q.arc(128, 128, 124, 0, 7); q.fill(); q.strokeStyle = '#222'; q.lineWidth = 12; q.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; q.fillStyle = '#222'; q.fillRect(128 + Math.sin(a) * 100 - 6, 128 - Math.cos(a) * 100 - 6, 12, 12); } });
  const clock = new THREE.Group(); clock.position.set(-6.4, 6.0, -5.38); g.add(clock); const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshStandardMaterial({ map: cf, roughness: 0.6 })); clock.add(face);
  clockHandM = new THREE.Group(); clockHandM.position.z = 0.02; clock.add(clockHandM); box(0.05, 0.5, 0.02, '#1d1d1d', 0, 0.22, 0, clockHandM, { sharp: true });
  clockHandH = new THREE.Group(); clockHandH.position.z = 0.03; clock.add(clockHandH); box(0.07, 0.32, 0.02, '#1d1d1d', 0, 0.14, 0, clockHandH, { sharp: true });
  // back wall of the hall: doors
  for (const s of [-1, 1]) { box(1.4, 2.4, 0.1, '#6d4c41', s * 5.5, 1.25, 11.95, g); box(0.1, 0.1, 0.1, '#d4af37', s * 5.5 - s * 0.5, 1.2, 11.88, g); }
}
const hallLight = new THREE.PointLight(0xffe2b8, 20, 22, 1.2); hallLight.position.set(SX, 6.5, SZ + 2); scene.add(hallLight);
const stageLight = new THREE.PointLight(0xfff1d6, 22, 16, 1.2); stageLight.position.set(SX, 6.0, SZ - 6.0); scene.add(stageLight);
const SEATS = []; for (const z of [-2.5, -1.0, 0.5, 2.0]) for (let i = 0; i < 9; i++) SEATS.push([SX - 6 + i * 1.5, SZ + z]);
const PSEAT = 5; // the principal's seat (front row)
const ST_C = [SX, STAGE, SZ - 8.0], ST_L = [SX - 4.2, STAGE, SZ - 8.2], ST_R = [SX + 2.4, STAGE, SZ - 7.4], ST_F = [SX - 0.6, STAGE, SZ - 7.0], ST_W = [SX + 7.5, STAGE, SZ - 7.65];
function setClock(minsTo7) { const m = (60 - minsTo7) / 60; clockHandM.rotation.z = -m * Math.PI * 2; clockHandH.rotation.z = -((6 + m) / 12) * Math.PI * 2; }
// ---------- LION DEN (x 600, z 300) ----------
const LX = 600, LZ = 300;
const den = new THREE.Group(); scene.add(den); den.position.set(LX, 0, LZ);
{ const g = den; const sand = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), texMat(noise2('#e2c290', ['#d6b47e', '#ecd0a0', '#cfa970'], [40, 40]), { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.y = 0.01; sand.receiveShadow = true; g.add(sand);
  const rk = mat('#a08a6e', { roughness: 1 }); const r = rng(21);
  for (let i = 0; i < 14; i++) { const a = -1.2 + i / 13 * 2.4, d = 11 + r() * 2; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4 + r() * 1.6, 0), rk); m.position.set(Math.sin(a) * d, 1.2 + r(), -Math.cos(a) * d); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  for (let i = 0; i < 8; i++) { const a = r() * 6.28, d = 14 + r() * 8; const tr = inst(['tree_fat', 'tree_oak'][i % 2], 4 + r() * 2); tr.position.set(Math.sin(a) * d, 0, Math.cos(a) * d - 4); g.add(tr); }
  const lg = cyl(0.35, 0.35, 3.2, '#7a4a2a', -4.0, 0.36, -3.5, g, 12); lg.rotation.z = Math.PI / 2; lg.rotation.y = 0.4;
  const post = box(0.16, 2.4, 0.16, '#7a4a2a', 3.2, 1.2, -5.5, g); const ls = sign(['LIONS'], 1.7, 0.6, { w: 560, h: 200, bg: '#f4e3c1', fg: '#7a3b12', size: 150, border: '#7a3b12' }); ls.position.set(3.2, 2.35, -5.4); g.add(ls); g.userData.lionSign = ls;
  box(1.86, 0.76, 0.08, '#7a4a2a', 3.2, 2.35, -5.46, g);
}
makeInterior(LX, LZ, 200, 200);
// a blocky lion with a lunch bib; head group exposed for tilts, tongue for the lick
function makeLion(seed) { const g = new THREE.Group(); scene.add(g); const fur = mat('#d9a441', { roughness: 0.9 }), mane = mat('#8a4b1c', { roughness: 1 });
  solid('lion body', box(0.9, 0.85, 1.8, fur, 0, 1.0, 0, g)); for (const [x, z] of [[-0.28, 0.6], [0.28, 0.6], [-0.28, -0.6], [0.28, -0.6]]) box(0.3, 0.62, 0.32, fur, x, 0.31, z, g);
  const tail = new THREE.Group(); tail.position.set(0, 1.25, -0.9); g.add(tail); const tl = cyl(0.05, 0.05, 0.9, fur, 0, 0.3, -0.25, tail, 8); tl.rotation.x = -0.7; ball(0.12, mane, 0, 0.66, -0.55, tail);
  const head = new THREE.Group(); head.position.set(0, 1.5, 1.0); g.add(head);
  solid('lion mane', box(1.1, 1.05, 0.4, mane, 0, 0.02, -0.18, head)); solid('lion head', box(0.72, 0.64, 0.6, fur, 0, 0, 0.12, head));
  box(0.44, 0.28, 0.2, mat('#f0d9a8'), 0, -0.15, 0.48, head); box(0.16, 0.1, 0.08, '#3b2314', 0, -0.03, 0.6, head);
  for (const s of [-1, 1]) { box(0.18, 0.18, 0.12, mane, s * 0.42, 0.52, -0.1, head); ball(0.075, '#ffffff', s * 0.17, 0.12, 0.43, head); ball(0.045, '#1d1d1d', s * 0.17, 0.12, 0.49, head); box(0.2, 0.04, 0.04, '#5b3a1e', s * 0.17, 0.25, 0.43, head).rotation.z = s * 0.25; }
  const tongue = box(0.16, 0.04, 0.2, '#ff7a9c', 0, -0.3, 0.55, head); tongue.visible = false;
  const bt = canvasTex(128, 128, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 128, 128); q.strokeStyle = '#e63946'; q.lineWidth = 12; q.strokeRect(6, 6, 116, 116); q.fillStyle = '#e63946'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) q.fillRect(20 + i * 22, 20 + j * 22, 22, 22); });
  const bib = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.55), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9, side: THREE.DoubleSide })); bib.position.set(0, 1.02, 0.915); g.add(bib);
  const plate = cyl(0.36, 0.3, 0.05, '#ffffff', 0, 0.04, 1.75, g, 24);
  for (const s of [-1, 1]) { const u = box(0.04, 0.02, 0.4, '#cfd3d8', s * 0.48, 0.03, 1.75, g, { metalness: 0.7, roughness: 0.3 }); }
  return { g, head, tongue, tail, seed };
}
const lions = [makeLion(1), makeLion(2), makeLion(3)];
// lions in a half circle facing the landing spot (LX, LZ); measured: each lion + plate spans about 1.0 x 3.0
const LIONPOS = [[-3.4, -1.6], [-2.4, -3.6], [3.0, -2.0]];
/* headstand shot: the lions sit well off the camera line so none overlaps Max or the bottle */
const LIONPOS_FAR = [[-6.4, -1.2], [-5.0, -5.4], [4.6, -3.2]];
function lionsAt(t, opts = {}) { for (let i = 0; i < 3; i++) { const L = lions[i], [x, z] = (opts.far && LIONPOS_FAR[i]) || LIONPOS[i]; L.g.visible = true; L.g.position.set(LX + x, 0, LZ + z); L.g.rotation.y = Math.atan2(-x, -z);
    L.head.rotation.set(0, 0, Math.sin(t * 1.3 + i * 2) * 0.06); L.tail.rotation.z = Math.sin(t * 2.5 + i) * 0.4; L.tongue.visible = false;
    if (opts.tilt) L.head.rotation.z = (i - 1 || 0.7) * 0.45 * opts.tilt;
    if (opts.lick !== undefined) { const a = opts.lick - i * 0.15; if (a > 0 && a < 0.7) { L.tongue.visible = true; L.tongue.position.x = Math.sin(a * 14) * 0.12; } } } }

// ---------- ROCKET LAUNCH PAD (x 600, z -300) ----------
const RX = 600, RZ = -300, NOSE = 17.2;
const pad = new THREE.Group(); scene.add(pad); pad.position.set(RX, 0, RZ);
const rocket = new THREE.Group(); pad.add(rocket);
{ const g = pad; const ds = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), texMat(noise2('#d9a46c', ['#cf9a60', '#e3b07a', '#c48e55'], [60, 60]), { roughness: 1 })); ds.rotation.x = -Math.PI / 2; ds.position.y = 0.01; ds.receiveShadow = true; g.add(ds);
  cyl(7, 7.4, 0.5, '#9aa0a6', 0, 0.25, 0, g, 40);
  const r = rocket; const white = mat('#f4f4f4', { roughness: 0.4 }), red = mat('#d62839', { roughness: 0.45 });
  cyl(1.3, 1.3, 12, white, 0, 8.0, 0, r, 32); for (const y of [4.0, 11.2]) cyl(1.32, 1.32, 0.45, red, 0, y, 0, r, 32);
  cyl(0.35, 1.3, 3.2, red, 0, 15.6, 0, r, 32);
  const win = cyl(0.42, 0.42, 0.08, mat('#8ecae6', { roughness: 0.1, metalness: 0.4 }), 0, 12.6, 1.29, r, 20); win.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; const f = box(0.16, 2.4, 1.4, red, Math.sin(a) * 1.75, 3.0, Math.cos(a) * 1.75, r); f.rotation.y = a; }
  const bell = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.4, 24, 1, true), mat('#4a4f57', { metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide })); bell.position.y = 1.3; r.add(bell);
  const tx = canvasTex(256, 64, q => { q.fillStyle = '#f4f4f4'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#1d3557'; q.font = '900 44px Inter, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TOWN', 128, 34); });
  // gantry tower
  const gt = new THREE.Group(); gt.position.set(4.2, 0.5, -0.6); g.add(gt); const gm = mat('#c0392b', { roughness: 0.6 });
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) box(0.22, 18, 0.22, gm, x, 9, z, gt, { sharp: true });
  for (let y = 1.5; y < 18; y += 2) { box(1.8, 0.14, 0.14, gm, 0, y, -0.8, gt, { sharp: true }); box(1.8, 0.14, 0.14, gm, 0, y, 0.8, gt, { sharp: true }); box(0.14, 0.14, 1.8, gm, -0.8, y, 0, gt, { sharp: true }); box(0.14, 0.14, 1.8, gm, 0.8, y, 0, gt, { sharp: true }); }
  box(2.2, 0.2, 2.2, gm, 0, 18.1, 0, gt); box(2.4, 0.3, 0.5, gm, -2.0, 15.0, 0.6, gt);
}
// countdown board in front of the pad (its texture swaps each second)
const CD = {}; for (let n = 0; n <= 10; n++) CD[n] = textTex(['T-MINUS ' + n], { w: 640, h: 200, bg: '#111111', fg: '#ff3b30', size: 120 });
const cdBoard = new THREE.Group(); scene.add(cdBoard); cdBoard.position.set(RX - 4.4, 0, RZ + 7.5); cdBoard.rotation.y = 0.1;
const cdFace = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.12), new THREE.MeshStandardMaterial({ map: CD[10], emissive: 0xffffff, emissiveMap: CD[10], emissiveIntensity: 0.5 }));
{ cdFace.position.set(0, 6.6, 0.09); cdBoard.add(cdFace); box(3.9, 1.4, 0.14, '#2b2b2b', 0, 6.6, 0, cdBoard); for (const s of [-1, 1]) box(0.16, 6.0, 0.16, '#2b2b2b', s * 1.5, 3.0, 0, cdBoard); }
function countdown(t) { const n = clamp(Math.ceil(EV.tminus10 + 10 - t), 0, 10); cdFace.material.map = CD[n]; cdFace.material.emissiveMap = CD[n]; return n; }
const flames = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.9 - i * 0.22, 3 - i * 0.6, 18, 1, true), new THREE.MeshBasicMaterial({ color: [0xff7a1a, 0xffb02e, 0xfff2a8][i], transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })); f.rotation.x = Math.PI; f.visible = false; f.renderOrder = 6; scene.add(f); flames.push(f); }
makeInterior(RX, RZ, 200, 200);

// ---------- MISSION CONTROL (x 330, z 40) ----------
const MX2 = 330, MZ2 = 40;
const control = room(MX2, MZ2, 9, 7, 5.2, texMat(checkTex('#5a6170', '#525866', [9, 7])), texMat(stripeTex('#2a3142', '#2e3647', [6, 1], 8)), texMat(stripeTex('#2a3142', '#2e3647', [6, 1], 8)));
const screenTex = canvasTex(512, 300, (q) => { q.fillStyle = '#0b1e3a'; q.fillRect(0, 0, 512, 300); q.strokeStyle = 'rgba(80,160,255,0.25)'; q.lineWidth = 2; for (let x = 0; x < 512; x += 32) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 300); q.stroke(); } for (let y = 0; y < 300; y += 32) { q.beginPath(); q.moveTo(0, y); q.lineTo(512, y); q.stroke(); }
  q.fillStyle = '#f4f4f4'; q.fillRect(236, 90, 40, 170); q.fillStyle = '#d62839'; q.beginPath(); q.moveTo(236, 90); q.lineTo(256, 48); q.lineTo(276, 90); q.fill(); q.fillRect(220, 220, 16, 40); q.fillRect(276, 220, 16, 40);
  q.fillStyle = '#ffd23f'; q.fillRect(249, 30, 14, 16); q.fillStyle = '#a86b3c'; q.fillRect(250, 20, 12, 11);
  q.strokeStyle = '#ff3b30'; q.lineWidth = 6; q.beginPath(); q.arc(256, 36, 30, 0, 7); q.stroke(); q.beginPath(); q.moveTo(290, 40); q.lineTo(360, 70); q.stroke(); q.fillStyle = '#ff3b30'; q.font = '900 34px Inter, sans-serif'; q.fillText('???', 364, 84); });
{ const g = control; box(3.2, 2.0, 0.1, '#111111', 0, 2.3, -3.42, g); const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.8), new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.9 })); sc.position.set(0, 2.3, -3.36); g.add(sc);
  const ms = sign(['MISSION CONTROL'], 2.8, 0.48, { w: 1120, h: 192, bg: '#1d3557', fg: '#ffffff', size: 110 }); ms.position.set(0, 3.62, -3.4); g.add(ms); g.userData.sign = ms;
  const desk = new THREE.Group(); desk.position.set(-2.6, 0.05, -0.6); desk.rotation.y = 0.5; g.add(desk); box(2.0, 0.1, 0.9, '#9aa0a6', 0, 0.95, 0, desk); box(2.0, 0.9, 0.1, '#7f858c', 0, 0.48, 0.4, desk);
  for (const x of [-0.5, 0.5]) { box(0.7, 0.45, 0.05, '#111111', x, 1.35, -0.25, desk); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), glow(0x2a9df4, 0.8)); s.position.set(x, 1.35, -0.22); desk.add(s); }
}
const controlLight = new THREE.PointLight(0xdfe8ff, 20, 14, 1.3); controlLight.position.set(MX2, 3.8, MZ2 + 1); scene.add(controlLight);

// ---------- THE PRINCIPAL'S BATHROOM (x 360, z 0) ----------
const PX = 360, PZ = 0;
const bath = room(PX, PZ, 7, 6, 5.0, texMat(checkTex('#ffffff', '#cfd8dc', [10, 8])), texMat(tileTex('#9fd3e6', '#e8f6fb', [10, 7])), texMat(tileTex('#9fd3e6', '#e8f6fb', [8, 7])));
const TUB = [PX + 0.6, PZ - 2.2]; // tub centre; long axis along x (2.1), inside 0.95 deep
{ const g = bath; const tg = new THREE.Group(); tg.position.set(TUB[0] - PX, 0.05, TUB[1] - PZ); g.add(tg); const o = { roughness: 0.25 };
  box(2.1, 0.12, 1.15, '#ffffff', 0, 0.12, 0, tg, o); for (const s of [-1, 1]) { solid('tub side', box(2.1, 0.7, 0.1, '#ffffff', 0, 0.43, s * 0.525, tg, o)); solid('tub end', box(0.1, 0.7, 1.15, '#ffffff', s * 1.0, 0.43, 0, tg, o)); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ball(0.08, '#d4af37', sx * 0.85, 0.04, sz * 0.45, tg, { metalness: 0.7, roughness: 0.3 });
  cyl(0.04, 0.04, 1.8, '#cfd3d8', -0.9, 1.6, -0.52, tg, 10); const sh = cyl(0.16, 0.08, 0.1, '#cfd3d8', -0.75, 2.45, -0.4, tg, 14); sh.rotation.x = 0.5;
  box(2.2, 0.05, 0.05, '#cfd3d8', 0, 2.62, 0.6, tg, { metalness: 0.6 });
  const duck = new THREE.Group(); duck.position.set(0.85, 0.85, 0.45); tg.add(duck); ball(0.1, '#ffd23f', 0, 0, 0, duck).scale.set(1.2, 0.8, 1); ball(0.065, '#ffd23f', 0, 0.1, 0.06, duck); box(0.05, 0.025, 0.05, '#f39c12', 0, 0.09, 0.13, duck);
  box(1.3, 0.06, 0.9, '#ff8fab', -0.9, 0.06, -0.45, g, { sharp: true });
  cyl(0.12, 0.16, 0.9, '#ffffff', -2.3, 0.5, -2.5, g); box(0.8, 0.18, 0.55, '#ffffff', -2.3, 1.0, -2.45, g); box(0.95, 1.1, 0.06, new THREE.MeshStandardMaterial({ color: 0xcfe9f5, roughness: 0.05, metalness: 0.6 }), -2.3, 2.1, -2.95, g);
  for (let i = 0; i < 2; i++) box(0.5, 0.75, 0.06, ['#f15bb5', '#ffd166'][i], -3.4 + 0.01, 2.0, -0.8 + i * 0.7, g).rotation.y = Math.PI / 2;
}
const curtTex = canvasTex(256, 256, (q) => { q.fillStyle = '#bde0fe'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#a2d2ff' : '#cde7ff'; q.fillRect(i * 32, 0, 16, 256); } q.fillStyle = '#ffd23f'; for (let k = 0; k < 6; k++) { const x = 30 + (k % 3) * 90, y = 50 + Math.floor(k / 3) * 120; q.beginPath(); q.ellipse(x, y, 16, 11, 0, 0, 7); q.fill(); q.beginPath(); q.arc(x + 10, y - 13, 8, 0, 7); q.fill(); } });
const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.15), new THREE.MeshStandardMaterial({ map: curtTex, roughness: 0.9, side: THREE.DoubleSide })); scene.add(curtain);
function curtainAt(open) { // open 0 = closed across the tub, 1 = bunched at the left end
  const x0 = TUB[0] - 1.1, x1 = TUB[0] + 1.1, w = lerp(2.2, 0.35, open); curtain.scale.x = w; curtain.position.set(x0 + w / 2, 0.05 + 2.6 - 2.15 / 2, TUB[1] + 0.62); }
const bathLight = new THREE.PointLight(0xfff4e6, 18, 14, 1.4); bathLight.position.set(PX, 3.8, PZ + 1); scene.add(bathLight);

// ---------- MOON (x 900, z 900): a big grey sphere; the ground is hidden there via makeInterior ----------
const MX = 900, MZ = 900;
const moonSet = new THREE.Group(); scene.add(moonSet);
{ const mt = canvasTex(512, 512, (q) => { q.fillStyle = '#a9a9ad'; q.fillRect(0, 0, 512, 512); const r = rng(17); for (let i = 0; i < 4000; i++) { q.fillStyle = r() < 0.5 ? 'rgba(120,120,128,0.35)' : 'rgba(205,205,210,0.35)'; q.fillRect(r() * 512, r() * 512, 3, 3); } for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, s = 6 + r() * 26; q.fillStyle = 'rgba(110,110,118,0.55)'; q.beginPath(); q.arc(x, y, s, 0, 7); q.fill(); q.strokeStyle = 'rgba(225,225,230,0.6)'; q.lineWidth = 3; q.beginPath(); q.arc(x - 1, y - 1, s, 0, 7); q.stroke(); } }, [40, 40]);
  const s = new THREE.Mesh(new THREE.SphereGeometry(400, 128, 64), new THREE.MeshStandardMaterial({ map: mt, roughness: 1 })); s.position.set(MX, -400, MZ); s.rotation.x = Math.PI / 2; s.receiveShadow = true; moonSet.add(s);
  const r = rng(23); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 3 + r() * 30, cr = 0.6 + r() * 2.2; const x = MX + Math.cos(a) * d, z = MZ - 4 + Math.sin(a) * d; if (Math.hypot(x - MX, z - MZ) < 2.5) continue; const y = Math.sqrt(400 * 400 - (x - MX) ** 2 - (z - MZ) ** 2) - 400;
    const t = new THREE.Mesh(new THREE.TorusGeometry(cr, cr * 0.18, 6, 28), mat('#b9b9bd', { roughness: 1 })); t.rotation.x = Math.PI / 2; t.position.set(x, y + 0.02, z); t.scale.z = 0.5; t.receiveShadow = true; moonSet.add(t);
    const f = new THREE.Mesh(new THREE.CircleGeometry(cr, 24), mat('#8f8f96', { roughness: 1 })); f.rotation.x = -Math.PI / 2; f.position.set(x, y + 0.015, z); moonSet.add(f); }
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 4 + r() * 25; const x = MX + Math.cos(a) * d, z = MZ + Math.sin(a) * d; const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + r() * 0.5, 0), mat('#8d8d93', { roughness: 1 })); rk.position.set(x, -((x - MX) ** 2 + (z - MZ) ** 2) / 800, z); rk.castShadow = true; moonSet.add(rk); }
}
makeInterior(MX, MZ, 300, 300);
const earthTex = canvasTex(256, 128, (q) => { q.fillStyle = '#2f6fe0'; q.fillRect(0, 0, 256, 128); const r = rng(3); q.fillStyle = '#3fae5a'; for (let i = 0; i < 9; i++) { q.beginPath(); q.ellipse(r() * 256, 20 + r() * 88, 14 + r() * 26, 8 + r() * 16, r(), 0, 7); q.fill(); } q.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 10; i++) { q.beginPath(); q.ellipse(r() * 256, r() * 128, 12 + r() * 20, 3 + r() * 4, 0, 0, 7); q.fill(); } });
const earth = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.MeshBasicMaterial({ map: earthTex, fog: false })); scene.add(earth);
const mY = (x, z) => Math.sqrt(400 * 400 - (x - MX) ** 2 - (z - MZ) ** 2) - 400;
let ONMOON = false, OFFTOWN = false;
function moonLight(focus) { setTOD('night', focus); ONMOON = true; skyMat.uniforms.top.value.set(0x000000); skyMat.uniforms.bot.value.set(0x05060c); scene.fog.color.set(0x000000); hemi.color.set(0xd8dcff); hemi.groundColor.set(0x303038); hemi.intensity = 0.9; sun.color.set(0xffffff); sun.intensity = 2.8; sun.position.copy(focus).add(V([-30, 40, 25])); town.visible = false; for (const c of clouds) c.visible = false; }
function offTown(tod, focus) { setTOD(tod, focus); OFFTOWN = true; town.visible = false; for (const c of clouds) c.visible = false; }

const specials = [moonSet, earth, spotCone, spotDisc, cdBoard, ...lions.map(l => l.g), ...bubbles, ...flames];
// ---------- CAST ----------
// Max: the narrator, in his gold sequin jacket and red bow tie
const MAXC = '#e7b416';
const max = makeChar({ name: 'max', shirt: MAXC, sleeve: MAXC, pants: '#1d1d2b', hair: '#5b3a1e', skin: '#e0ac69', shoes: '#ffffff', expr: 'smile' });
const sequinTex = canvasTex(128, 128, (q) => { q.fillStyle = '#d9a514'; q.fillRect(0, 0, 128, 128); const r = rng(99); for (let y = 0; y < 128; y += 8) for (let x = (y / 8 % 2) * 4; x < 128; x += 8) { const v = 0.7 + r() * 0.6; q.fillStyle = `rgb(${Math.min(255, 250 * v)},${Math.min(255, 200 * v)},${Math.min(255, 60 * v)})`; q.beginPath(); q.arc(x + 4, y + 4, 3.4, 0, 7); q.fill(); } }, [3, 3]);
const sequinMat = new THREE.MeshStandardMaterial({ map: sequinTex, metalness: 0.55, roughness: 0.3, emissive: 0x3a2a00, emissiveIntensity: 0.4 });
max.g.traverse(m => { if (m.isMesh && m.material === cloth(MAXC)) m.material = sequinMat; });
{ const bt = new THREE.Group(); bt.position.set(0, 0.76, 0.225); max.hips.add(bt); box(0.12, 0.12, 0.06, '#d62839', -0.1, 0, 0, bt).rotation.z = 0.5; box(0.12, 0.12, 0.06, '#d62839', 0.1, 0, 0, bt).rotation.z = -0.5; box(0.07, 0.08, 0.07, '#a51d2d', 0, 0, 0.01, bt);
  box(0.06, 0.6, 0.02, '#1d1d2b', -0.14, 0.4, 0.212, max.hips); box(0.06, 0.6, 0.02, '#1d1d2b', 0.14, 0.4, 0.212, max.hips); }
const glints = []; { const gm = new THREE.MeshBasicMaterial({ color: 0xffffff }); const gg = new THREE.OctahedronGeometry(0.035, 0); const r = rng(5); for (let i = 0; i < 12; i++) { const g = new THREE.Mesh(gg, gm); g.position.set(-0.34 + r() * 0.68, 0.08 + r() * 0.68, 0.215); g.userData.noclip = true; max.hips.add(g); glints.push(g); } }
function sparkle(t, amt = 1) { for (let i = 0; i < glints.length; i++) { const k = Math.max(0, Math.sin(t * 7 + i * 2.3)); glints[i].scale.setScalar(amt * Math.pow(k, 6) * 1.6 + 0.001); glints[i].rotation.z = t * 3 + i; } }
const weather = makeChar({ name: 'weather', shirt: '#2a9d8f', sleeve: '#2a9d8f', pants: '#264653', hair: '#a52a2a', hairStyle: 'bun', skin: '#f1c7a0', expr: 'smile', shoes: '#e63946' });
{ box(0.22, 0.4, 0.02, '#ffffff', 0, 0.58, 0.212, weather.hips); ball(0.05, '#ffd23f', 0.24, 0.66, 0.22, weather.hips); }
const host = makeChar({ name: 'host', shirt: '#5e3c99', sleeve: '#5e3c99', pants: '#2b2140', hair: '#1d1d1d', hairStyle: 'neat', skin: '#8d5524', expr: 'grin', glasses: true });
{ box(0.24, 0.5, 0.02, '#ffffff', 0, 0.55, 0.212, host.hips); box(0.2, 0.09, 0.05, '#ffd23f', 0, 0.78, 0.23, host.hips); }
const sweat = []; for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8fd3ff, roughness: 0.1 })); d.scale.set(0.8, 1.3, 0.8); d.userData.noclip = true; host.headG.add(d); sweat.push(d); }
function sweatDrops(t, on) { for (let i = 0; i < 3; i++) { const d = sweat[i]; d.visible = on; const u = (t * 1.2 + i / 3) % 1; d.position.set((i - 1) * 0.24, 0.22 - u * 0.4, 0.3); } }
const techie = makeChar({ name: 'techie', shirt: '#f4f4f4', sleeve: '#f4f4f4', pants: '#2c2f4a', hair: '#e6c27a', skin: '#f3c79f', expr: 'smile', glasses: true });
{ box(0.1, 0.5, 0.02, '#1d3557', 0, 0.5, 0.212, techie.hips); const hb = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 6, 20, Math.PI), mat('#2b2b2b')); hb.position.y = 0.05; techie.headG.add(hb); for (const s of [-1, 1]) box(0.08, 0.16, 0.14, '#2b2b2b', s * 0.33, 0.0, 0, techie.headG); const boom = box(0.02, 0.02, 0.26, '#2b2b2b', -0.3, -0.12, 0.17, techie.headG); boom.rotation.y = -0.4; ball(0.035, '#2b2b2b', -0.25, -0.13, 0.29, techie.headG); }
// the principal: fluffy pink robe and a frilly shower cap (kid-safe; she is dressed in every shot)
const principal = makeChar({ name: 'principal', shirt: '#ffb3c6', sleeve: '#ffb3c6', pants: '#ffb3c6', hair: '#9b9b9b', hairStyle: 'bun', glasses: true, skin: '#f1c7a0', expr: 'deadpan', shoes: '#ffffff' });
{ const sc = new THREE.Mesh(new THREE.SphereGeometry(0.39, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#7fd1ff', { roughness: 0.5 })); sc.scale.y = 0.8; sc.position.y = 0.2; principal.headG.add(sc);
  const fr = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.06, 6, 28), mat('#bfe8ff')); fr.rotation.x = Math.PI / 2; fr.position.y = 0.21; principal.headG.add(fr);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; ball(0.05, '#ffffff', Math.cos(a) * 0.22, 0.42, Math.sin(a) * 0.22, principal.headG); }
  const belt = box(0.84, 0.08, 0.44, '#ff8fab', 0, 0.3, 0, principal.hips); for (const s of [-1, 1]) box(0.14, 0.5, 0.02, '#ff8fab', s * 0.12, 0.62, 0.215, principal.hips).rotation.z = s * 0.35; }

// ---------- extra cast: a second mission-control tech and a flat spare prop ----------
const tech2 = makeChar({ name: 'tech2', shirt: '#2a6f97', sleeve: '#2a6f97', pants: '#2c2f4a', hair: '#3b2a1a', skin: '#c68642', expr: 'smile', glasses: false });
{ box(0.1, 0.5, 0.02, '#ffd23f', 0, 0.5, 0.212, tech2.hips); }
const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), new THREE.MeshStandardMaterial({ map: canvasTex(16, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff3b6b'; g.fillRect(0, i * 8, w, 8); } }, [1, 4]), roughness: 0.4 })); straw.visible = false; scene.add(straw);
function strawTo() { max.g.updateMatrixWorld(true); const a = bottle.localToWorld(new THREE.Vector3(0, 0.27, 0.08)), b = max.headG.localToWorld(new THREE.Vector3(0, -0.12, 0.33));
  const d = b.clone().sub(a), L = d.length(); straw.visible = true; straw.position.copy(a).addScaledVector(d, 0.5); straw.scale.set(1, L, 1); straw.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const sweatM = []; for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8fd3ff, roughness: 0.1 })); d.scale.set(0.8, 1.3, 0.8); d.userData.noclip = true; d.visible = false; max.headG.add(d); sweatM.push(d); }
renderer.localClippingEnabled = true; for (const f of flames) f.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55)];
const rocketGlow = new THREE.PointLight(0xff8a2a, 0, 25, 1.5); scene.add(rocketGlow);

// ---------- hiccup acting (pose only: every visual effect below comes from fx.js) ----------
/* a: seconds since the jolt started; the kick peaks at 0.1 */
function jolt(c, a) { if (a < 0 || a > 0.32) return; const kick = Math.exp(-Math.pow((a - 0.1) / 0.06, 2)); const s = Math.sin(clamp(a / 0.32) * Math.PI);
  c.hips.position.y += 0.16 * kick + 0.04 * s; c.hips.scale.y *= 1 + 0.14 * kick; c.headG.rotation.x -= 0.4 * kick; c.armL.rotation.z -= 0.55 * kick; c.armR.rotation.z += 0.55 * kick; c.setExpr('shock'); }
/* the whole hiccup beat for one character: HIC! word and ripples at h, the jolt, then fx.teleport out at pop */
function hicAct(tag, c, t, o = {}) { const h = HIC[tag]; fx.sound(h.h, 'HIC!', c, { size: o.size || 0.9 }); jolt(c, t - (h.pop - 0.32)); fx.teleport(h.pop, c, { mode: 'out', size: o.tsize || 1, ...(o.at ? { at: o.at } : {}) }); }
function arrive(c, t0, o = {}) { fx.teleport(t0, c, { mode: 'in', size: o.size || 1 }); if (o.land) fx.impact(t0 + 0.12, o.land, { kind: 'land', size: o.lsize || 0.9 }); }
const LT = tag => HIC[tag].pop + LAND;   /* the cut that follows a hiccup */

// ---------- HOOK + LOOP: Max pops onto the moon, mid-bow, trophy up ----------
const MOONSPOT = [MX + 0.6, MZ + 0.4];
function moonMax(t, age) { moonLight(V([MX, 0, MZ])); moonSet.visible = true;
  place(max, MOONSPOT[0], mY(MOONSPOT[0], MOONSPOT[1]), MOONSPOT[1], 0.25, KID); bowPose(max, 1 - ease((age - 0.5) / 0.4), t); max.hold(trophy, 'R'); { const k = easeOutBack(clamp((age - 0.55) / 0.35), 1.4); max.armR.rotation.set(-1.4 * (1 - k), 0, 0.15 + 2.45 * k); trophy.rotation.set((1.4 - max.hips.rotation.x) * (1 - k), 0, -2.6 * k); }
  max.setExpr(age < 0.55 ? 'shock' : 'deadpan'); if (age > 0.9) { max.headG.rotation.y = Math.sin((age - 0.9) * 3) * 0.35; } sparkle(t, 0.6);
  cam([MOONSPOT[0] - 0.5, 0.8, MOONSPOT[1] + 4.9], [MOONSPOT[0] - 0.6, 0.8, MOONSPOT[1] + 4.5], [MOONSPOT[0] + 0.15, 0.95, MOONSPOT[1]], [MOONSPOT[0] + 0.15, 1.45, MOONSPOT[1]], ease(age / 1.2), 42); }
function hook(t) { moonMax(t, t + 0.1); HANDHELD = clamp(t / 0.6) * clamp((END - t) / 0.6); arrive(max, -0.1, { size: 0.8 });
  fx.impact(0.02, [MOONSPOT[0], mY(MOONSPOT[0], MOONSPOT[1]) + 0.03, MOONSPOT[1]], { kind: 'dust', size: 0.8 });
  for (let k = 0; k < 6; k++) fx.screenFlash(k / 24, { alpha: 1 - k / 6 }); }

// ---------- staging helpers ----------
function studioSet(t) { setTOD('interior', V([NX, 0, NZ])); place(weather, NX - 1.8, 0.05, NZ - 2.6, 0.55); weather.hold(pointer, 'R'); }
function hallSet(t, opts = {}) { setTOD('interior', V([SX, 0, SZ - 4])); hemi.intensity = opts.dim ? 0.9 : 1.25;
  const cr = opts.crowd === undefined ? 1 : opts.crowd, fill = opts.fill === undefined ? 99 : opts.fill;
  for (let i = 0; i < 34; i++) { const s = SEATS[i + (i >= PSEAT ? 1 : 0)]; if (!s) continue; const c = crowd[i]; c.at(s[0], 0.28, s[1], Math.PI); sit(c); if (i >= fill) { c.g.visible = false; continue; }
    if (cr === 2) { const k = ease(opts.stand === undefined ? 1 : opts.stand); c.at(s[0], lerp(0.28, 0.05, k), s[1] - lerp(0, 0.7, k), Math.PI); c.legL.rotation.x = c.legR.rotation.x = lerp(-Math.PI / 2, 0, k); c.hips.position.y = lerp(0.45, 0.8, k); armsUp(c, t + i * 0.37, 1.2); c.setExpr(i % 3 ? 'happy' : 'grin'); c.hips.position.y += Math.abs(Math.sin(t * 9 + i)) * 0.06 * k; }
    else { c.armL.rotation.x = c.armR.rotation.x = -0.35; idle(c, t, 0.6); if (opts.restless && i % 4 === 1) { c.headG.rotation.z += Math.sin(t * 2 + i) * 0.25; c.setExpr('nervous'); } if (opts.bob) { c.hips.position.y += Math.abs(Math.sin((t - SFX.music_start) * Math.PI / 0.77)) * 0.06; } } }
  setClock(opts.clock === undefined ? 5 : opts.clock); }
function spot(x, z, on = 1) { spotCone.visible = on > 0; spotDisc.visible = on > 0; spotCone.position.set(x, STAGE + 3.75, z); spotDisc.position.set(x, STAGE + 0.02, z); spotCone.material.opacity = 0.08 * on; spotDisc.material.opacity = 0.35 * on; spotLight.intensity = 14 * on; spotLight.position.set(x, STAGE + 4.5, z + 1.2); }
function hostAt(t, x = SX - 2.6, z = SZ - 6.4, ry = 0.25) { place(host, x, STAGE, z, ry); host.hold(hostMic, 'R'); host.armR.rotation.set(-1.45, 0, -0.35); hostMic.rotation.set(1.45, 0, 0); }
function denSet() { offTown('day', V([LX, 0, LZ])); den.visible = true; }
function padSet(t, shake = 0) { offTown('day', V([RX, 0, RZ])); cdBoard.visible = true; countdown(t); rocket.position.set(Math.sin(t * 61) * shake, Math.abs(Math.sin(t * 47)) * shake * 0.5, Math.cos(t * 53) * shake); }
function maxOnNose(t) { rocket.updateMatrixWorld(true); const p = new THREE.Vector3(0, NOSE + 0.01, 0); rocket.localToWorld(p); place(max, p.x, p.y, p.z, 0.5, KID); max.hips.rotation.z = Math.sin(t * 5) * 0.05; }
function bathSet(t) { setTOD('interior', V([PX, 0, PZ])); curtainAt(1); }
function principalInTub(t) { place(principal, TUB[0] + 0.25, 0.23, TUB[1] + 0.05, 0.25); principal.hold(brush, 'R'); principal.armR.rotation.set(-0.4, 0, 0.2); }
function principalSeated(t, mode = 1, k = 1) { const s = SEATS[PSEAT]; principal.at(s[0], 0.28, s[1], Math.PI); sit(principal); principal.armL.rotation.x = principal.armR.rotation.x = -0.35; idle(principal, t, 0.5);
  if (mode === 2) { const e = ease(k); principal.at(s[0], lerp(0.28, 0.05, e), s[1] - lerp(0, 0.7, e), Math.PI); principal.legL.rotation.x = principal.legR.rotation.x = lerp(-Math.PI / 2, 0, e); principal.hips.position.y = lerp(0.45, 0.8, e); clapPose(principal, t); principal.setExpr('happy'); } }
/* the rocket flames and the pad glow (flames are a set piece; the dust, embers, shake and lines come from fx) */
function ignition(t, ig) { if (ig <= 0) return; rocket.position.y += 14 * ease(ig / 0.8); rocket.updateMatrixWorld(true); const b = new THREE.Vector3(0, 0.6, 0); rocket.localToWorld(b);
  for (let i = 0; i < 3; i++) { const f = flames[i], h0 = 3 - i * 0.6, L = (18 - i * 3.6) * (0.85 + 0.15 * Math.sin(t * 43 + i * 2)) * ease(ig / 0.2); f.visible = true; f.scale.set(3.0, L / h0 + 0.001, 3.0); f.position.set(b.x, b.y - L / 2, b.z); }
  rocketGlow.intensity = 60 * ease(ig / 0.2) * (0.85 + 0.15 * Math.sin(t * 37)); rocketGlow.position.set(b.x, b.y - 1.5, b.z + 1.5); }
function bubblesAt(t) { for (let i = 0; i < bubbles.length; i++) { const b = bubbles[i]; const per = 1.3 + i * 0.27, ph = ((t + i * 0.7) % per) / per; const a = i * 2.1 + 0.4, d = 1.5 + (i % 3) * 1.4; b.visible = ph < 0.6; b.position.set(VX + Math.sin(a) * d, VTOP - 2.4, VZ + Math.cos(a) * d); b.scale.setScalar(0.2 + ph * 1.2); } }
/* headstand helper: flip a standing character about its body centre (k 0..1), landing on the head (feet at y = 0 before, head at y = 0 after) */
function flipUp(c, x, z, ry, s, k) { const e = easeInOutBack(clamp(k), 1.1), a = Math.PI * e, P = 1.08 * s, hop = 0.5 * s * Math.sin(Math.PI * clamp(k)); c.at(x + P * Math.sin(a) * Math.cos(ry), 0, z - P * Math.sin(a) * Math.sin(ry), ry); c.g.scale.setScalar(s); c.g.rotation.z = a; c.g.position.y = P + hop - P * Math.cos(a) + 0.02; }

/* nothing may pass through or sit on the lens: hide hall and plaza crowd members near the camera */
function cullCrowd() { for (const k of crowd) if (k.g.visible) { k.g.updateMatrixWorld(true); const d = Math.hypot(k.g.position.x - camera.position.x, k.g.position.z - camera.position.z); if (d < 1.9) k.g.visible = false; } }

// ---------- shots ----------
function frameReset() {
  for (const q of PROPS) { q.visible = true; q.rotation.set(0, 0, 0); q.position.set(0, 0, 0); q.scale.set(1, 1, 1); }
  HANDHELD = 1; ONMOON = false; OFFTOWN = false; town.visible = true; for (const c of clouds) c.visible = true; lavaLight.intensity = 0; spotLight.intensity = 0; rocketGlow.intensity = 0; straw.visible = false;
  curtainAt(1); sweatDrops(0, false); for (const d of sweatM) d.visible = false; sparkle(0, 0); rocket.position.set(0, 0, 0); max.g.rotation.set(0, 0, 0); max.headG.scale.set(1, 1, 1); max.faceMat.color.setRGB(1, 1, 1);
}
function afterShot(t) {
  moon.position.copy(camera.position).add(V([-380, 460, -1050])); sunDisk.position.copy(camera.position).add(V([-700, 90, -900]));
  if (ONMOON) { moon.visible = false; earth.visible = true; const d = new THREE.Vector3(0.12, 0.3, -1).normalize().multiplyScalar(300).applyQuaternion(camera.quaternion); earth.position.copy(camera.position).add(d); earth.rotation.y = 1.2; }
  cullCrowd(); if (window.CHECKING) clipCheck(t);
}
const LAMP = i => { const a = i / 8 * Math.PI * 2 + 0.2; return [Math.sin(a) * 15.6, Math.cos(a) * 15.6]; };
/* the hall camera for stage shots: level with Max's face so the banner stays out of frame */
function stageCam(px, py, pz, lx, ly, lz, u, fov = 44, p1 = null, l1 = null) { DOF = 0.3; cam([px, py, pz], p1 || [px, py, pz], [lx, ly, lz], l1 || [lx, ly, lz], u, fov); }

const PUNCH = [5.28, 21.4, 28.04, 38.63, 40.12, 48.72, 50.26, 53.63];
const SHOTS = [
  // 1. HOOK: Max pops onto the moon mid-bow and lifts the trophy against the black sky
  { s: 0, e: 1.5, f(lt, u, t) { hook(t); } },
  // 2. "...every hiccup teleports you somewhere random": a man hiccups onto a lamp post, hiccups again and is gone; a passer-by gapes
  { s: 1.5, e: 3.19, f(lt, u, t) { setTOD('day', V([0, 0, 12])); crowdIdle(t, 0, 18); const L1 = LAMP(0); clearNear(L1[0], L1[1] - 2, 6);
    const A = [L1[0] - 1.5, 0.03, L1[1] - 1.9], LP = [L1[0], 4.39, L1[1]], man = crowd[30], by = crowd[31];
    const onPost = t >= HIC.town1.pop + 0.16; const P = onPost ? LP : A;
    man.at(P[0], P[1], P[2], onPost ? 0.25 : 0.5); man.setExpr(onPost ? 'shock' : 'smile'); man.hold(mug, 'L');
    if (onPost) { sit(man); man.armL.rotation.set(0, 0, -0.9); man.armR.rotation.set(0, 0, 0.9); man.legL.rotation.x = -1.5 + Math.sin(t * 9) * 0.15; man.legR.rotation.x = -1.5 - Math.sin(t * 9) * 0.15; } else { man.armL.rotation.set(-1.0, 0, 0.1); }
    jolt(man, t - (HIC.town1.pop - 0.32)); jolt(man, t - (HIC.town2.pop - 0.32));
    fx.sound(HIC.town1.h, 'HIC!', man, { size: 0.9 }); fx.teleport(HIC.town1.pop, man, { mode: 'out', at: A }); fx.teleport(HIC.town1.pop + 0.16, man, { mode: 'in' });
    fx.sound(HIC.town2.h, 'HIC!', man, { size: 0.9 }); fx.teleport(HIC.town2.pop, man, { mode: 'out', at: LP });
    by.at(L1[0] + 1.0, 0.03, L1[1] - 1.3, -0.35); by.setExpr(onPost ? 'shock' : 'smile'); by.headG.rotation.x = onPost ? -0.55 : 0; by.armR.rotation.set(0, 0, onPost ? 2.9 : 0.1);
    cam([L1[0] - 1.0, 1.9, L1[1] + 6.4], [L1[0] - 0.8, 2.0, L1[1] + 5.9], [L1[0] - 0.2, 3.7, L1[1] - 0.8], [L1[0] - 0.1, 3.8, L1[1] - 0.8], u, 60); } },
  // 3. "Our weather lady hiccupped on live TV." she points at the sunny map; HIC, pop
  { s: 3.19, e: LT('weather'), f(lt, u, t) { studioSet(t); weather.setExpr('smile'); weather.armR.rotation.set(-1.45 + Math.sin(t * 3) * 0.08, 0, 0.5); weather.armL.rotation.set(-0.3, 0, -0.1); idle(weather, t);
    const lv = studio.userData.live; lv.position.x = -1.55; lv.material.emissive.set(0xff0000); lv.material.emissiveIntensity = Math.sin(t * 6) > 0 ? 0.6 : 0.1;
    hicAct('weather', weather, t, { size: 0.8 }); FOCUS = V([NX - 0.6, 2.4, NZ - 3.2]);
    cam([NX + 0.3, 1.5, NZ + 4.6], [NX + 0.1, 1.55, NZ + 4.3], [NX - 0.8, 1.7, NZ - 3.0], [NX - 0.95, 1.75, NZ - 3.0], u, 48); } },
  // 4. "She finished the forecast from a volcano." she lands on the crater rim; wide push-in
  { s: LT('weather'), e: 7.5, f(lt, u, t) { offTown('sunset', V([VX, VTOP, VZ])); lavaLight.intensity = 40;
    const wx = VX + 0.4, wz = VZ + 8.15; place(weather, wx, VTOP + 0.02, wz, 0.35); weather.hold(pointer, 'R'); arrive(weather, LT('weather'), { land: [wx, VTOP + 0.05, wz], lsize: 1.1 });
    if (lt < 0.8) { weather.setExpr('shock'); weather.armL.rotation.set(0, 0, -1.2); weather.armR.rotation.set(0, 0, 1.2); }
    else { const k = (lt - 0.8) / 0.4; weather.setExpr('smile'); act(weather, { armR: [0, 0, 1.2], armL: [0, 0, -1.2] }, { armR: [-1.2, 0, 0.9], armL: [-0.3, 0, -0.1] }, k); pointer.rotation.set(0.6, 0, 0); idle(weather, t, 0.6); }
    bubblesAt(t); fx.weather('lava', { center: [VX, VTOP - 2.4, VZ], radius: 4, size: 1.3, density: 1 }); fx.weather('embers', { center: [VX, VTOP - 2.2, VZ], radius: 6, density: 1.1 });
    const k = ease((lt - 0.1) / 1.8); cam([wx + 3.4, VTOP + 4.0, wz + 9.2], [wx + 1.8, VTOP + 2.4, wz + 4.8], [wx - 1.0, VTOP + 0.2, wz - 3.0], [wx - 0.5, VTOP + 1.4, wz - 0.6], k, 46); } },
  // 5. "Hot, with a chance of lava." close-up; a big lava bubble pops behind her
  { s: 7.5, e: 9.52, f(lt, u, t) { offTown('sunset', V([VX, VTOP, VZ])); lavaLight.intensity = 40;
    const wx = VX + 0.4, wz = VZ + 8.15; place(weather, wx, VTOP + 0.02, wz, 0.15); weather.hold(pointer, 'R'); weather.setExpr(t > 7.7 ? 'grin' : 'smile'); weather.armR.rotation.set(-0.5, 0, 0.3); pointer.rotation.set(1.2, 0, 0);
    weather.armL.rotation.set(0, 0, -0.5 - 1.2 * ease((t - 7.9) / 0.3)); idle(weather, t, 0.6); bubblesAt(t); fx.weather('lava', { center: [VX, VTOP - 2.4, VZ], radius: 4, size: 1.3, density: 1 }); fx.weather('embers', { center: [VX, VTOP - 2.2, VZ], radius: 6, density: 1.1 });
    fx.pop(EV.lavaPop, 'BLORP!', V([wx + 1.5, VTOP + 0.9, wz - 2.6]), { size: 0.9 });
    cam([wx + 1.9, VTOP + 1.7, wz + 3.9], [wx + 1.7, VTOP + 1.7, wz + 3.6], [wx - 0.5, VTOP + 1.25, wz - 1.0], [wx - 0.6, VTOP + 1.25, wz - 1.0], u, 44); } },
  // 6. "I'm Max." in the wings, waving, sequins glinting
  { s: 9.52, e: 10.12, f(lt, u, t) { hallSet(t, { clock: 5, fill: 8 }); place(max, ST_W[0], STAGE, ST_W[2], -0.2, KID); max.setExpr('happy'); max.armR.rotation.set(0, 0, 2.4 + Math.sin(t * 12) * 0.3); sparkle(t, 1);
    fx.sparkles(9.56, [ST_W[0], STAGE + 1.2, ST_W[2] + 0.4], { size: 0.8, n: 12 });
    cam([ST_W[0] - 0.9, 1.6, ST_W[2] + 2.9], [ST_W[0] - 0.8, 1.7, ST_W[2] + 2.7], [ST_W[0], 2.35, ST_W[2]], [ST_W[0], 2.4, ST_W[2]], u, 40); } },
  // 7. "In five minutes," insert: the hall clock, five minutes to seven
  { s: 10.12, e: 10.9, f(lt, u, t) { hallSet(t, { clock: 5, fill: 14 }); const cx = SX - 6.4, cz = SZ - 5.38; fx.pop(10.3, 'TICK!', V([cx + 1.0, 6.6, cz]), { size: 0.7 }); fx.pop(10.7, 'TOCK!', V([cx + 1.0, 5.4, cz]), { size: 0.7 });
    FOCUS = V([cx, 6.0, cz]); cam([SX - 5.6, 4.6, SZ - 0.6], [SX - 5.8, 4.8, SZ - 1.2], [cx, 5.9, cz], [cx, 6.0, cz], u, 34); } },
  // 8a. "In five minutes, I dance my first solo at the school talent show." the hall fills (wide, banner readable)
  { s: 10.9, e: 12.0, f(lt, u, t) { hallSet(t, { clock: 5, fill: 14 + Math.floor(20 * ease(lt / 1.0)) }); principalSeated(t); principal.setExpr('deadpan'); spot(ST_C[0], ST_C[2]);
    place(max, ST_C[0], STAGE, ST_C[2] + 1.6, 0, KID); max.setExpr('happy'); sparkle(t, 0.8); max.armL.rotation.set(0, 0, -0.3); max.armR.rotation.set(0, 0, 0.3); idle(max, t);
    DOF = 0.25; cam([SX + 0.7, 4.0, SZ + 9.8], [SX + 0.5, 3.8, SZ + 7.2], [SX + 0.3, 2.4, SZ - 9.5], [SX + 0.2, 2.2, SZ - 8.0], u, 46); } },
  // 8b. "...my first solo..." cut in: Max starts to dance in the spotlight (stage-level camera, banner out of frame)
  { s: 12.0, e: 13.44, f(lt, u, t) { hallSet(t, { clock: 5 }); spot(ST_C[0], ST_C[2] + 1.6); place(max, ST_C[0], STAGE, ST_C[2] + 1.6, 0.1, KID); max.setExpr('grin'); sparkle(t, 1);
    const b = Math.sin(lt * 7); max.armL.rotation.set(0, 0, -1.3 - 0.8 * Math.max(0, b)); max.armR.rotation.set(0, 0, 1.3 + 0.8 * Math.max(0, -b)); max.hips.rotation.z = 0.1 * b; max.hips.position.y += 0.05 * Math.abs(b); max.headG.rotation.z = -0.1 * b;
    stageCam(SX + 1.6, 2.6, SZ - 2.8, ST_C[0], STAGE + 1.2, ST_C[2] + 1.6, u, 44, [SX + 0.8, 2.6, SZ - 3.0]); } },
  // 9. "Six weeks of practice." a spin in the wings
  { s: 13.44, e: 14.72, f(lt, u, t) { hallSet(t, { clock: 5 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3 + easeInOutBack(clamp((lt - 0.1) / 0.8), 1.2) * Math.PI * 2, KID); sparkle(t);
    max.setExpr(lt < 0.9 ? 'happy' : 'grin'); max.armL.rotation.z = -1.4; max.armR.rotation.z = 1.4; fx.sparkles(14.45, [ST_W[0], STAGE + 1.3, ST_W[2]], { size: 0.9, n: 14 });
    cam([ST_W[0] - 1.0, 1.4, ST_W[2] + 3.4], [ST_W[0] - 0.8, 1.5, ST_W[2] + 3.1], [ST_W[0], 2.2, ST_W[2]], [ST_W[0], 2.3, ST_W[2]], u, 42); } },
  // 10. "Four hundred sequins." close on the jacket: every sequin glints
  { s: 14.72, e: 16.92, f(lt, u, t) { hallSet(t, { clock: 5 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3, KID); sparkle(t, 1.4); BLOOM = 1.2; max.setExpr('smug'); max.armL.rotation.set(0, 0, -0.2); max.armR.rotation.set(-0.5, 0, -0.5); idle(max, t);
    const h = headW(max); FOCUS = V([h.x, h.y - 0.4, h.z]); for (let k = 0; k < 4; k++) fx.sparkles(EV.glint + k * 0.2, [h.x + (k % 2 ? 0.3 : -0.3), h.y - 0.5 - 0.1 * k, h.z + 0.4], { size: 0.5, n: 10 });
    cam([h.x - 0.5, h.y - 0.3, h.z + 1.9], [h.x - 0.45, h.y - 0.28, h.z + 1.7], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.18, h.z], u, 40); } },
  // 11. "Then, backstage, I felt it." the smile freezes
  { s: 16.92, e: 18.26, f(lt, u, t) { hallSet(t, { clock: 4 }); place(max, ST_W[0], STAGE, ST_W[2], -0.5, KID); sparkle(t, 0.4); max.setExpr(lt < 0.7 ? 'smile' : 'nervous'); max.armL.rotation.set(-0.2, 0, -0.2); max.armR.rotation.set(-1.0 * ease((lt - 0.7) / 0.3), 0, 0.2); idle(max, t);
    const h = headW(max); cam([h.x - 1.3, h.y - 0.35, h.z + 2.3], [h.x - 1.0, h.y - 0.3, h.z + 2.0], [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.25, h.z], u, 42); } },
  // 12. "A hiccup was coming." tight on his face: a twitch, cheeks
  { s: 18.26, e: 19.5, f(lt, u, t) { hallSet(t, { clock: 4 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3, KID); max.setExpr('shock'); const tw = Math.exp(-Math.pow((lt - 0.8) / 0.05, 2));
    max.hips.position.y += 0.04 * tw; max.headG.rotation.x -= 0.1 * tw; max.headG.rotation.y = Math.sin(lt * 5) * 0.25; max.armL.rotation.set(-0.6, 0, -0.1); max.armR.rotation.set(-0.6, 0, 0.1);
    const h = headW(max); cam([h.x - 0.4, h.y + 0.05, h.z + 1.55], [h.x - 0.3, h.y + 0.05, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], u, 38); } },
  // 13. "Cure number one: hold my breath." one finger up, cheeks puff and go red; HIC, pop
  { s: 19.5, e: LT('breath'), f(lt, u, t) { hallSet(t, { clock: 4 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3, KID); sparkle(t, 0.4);
    const k = ease((t - 20.28) / 0.45); max.setExpr(k > 0.5 ? 'strain' : t < 20.28 ? 'nervous' : 'shock'); max.headG.scale.set(1 + 0.1 * k, 1, 1 + 0.06 * k); max.faceMat.color.setRGB(1, 1 - 0.25 * k, 1 - 0.3 * k);
    max.armL.rotation.set(-0.3, 0, -0.35 * k); max.armR.rotation.set(-0.3, 0, 0.35 * k); if (t < 20.28) { const r = ease((t - 19.6) / 0.25); max.armR.rotation.set(-2.5 * r, 0, 0.15); }
    hicAct('breath', max, t, { size: 0.7 }); const h = headW(max); cam([h.x - 0.6, h.y - 0.35, h.z + 2.1], [h.x - 0.5, h.y - 0.35, h.z + 1.9], [h.x, h.y - 0.5, h.z], [h.x, h.y - 0.5, h.z], u, 42); } },
  // 14. "A lion's den." Max pops onto the sand, three lions in bibs close in
  { s: LT('breath'), e: 22.16, f(lt, u, t) { denSet(); lionsAt(t); lions[1].g.position.x -= 0.9; lions[1].g.position.z -= 0.9; /* clear of Max's arms */ place(max, LX, 0.02, LZ, 0.15, KID); max.setExpr('shock'); max.armL.rotation.z = -1.2; max.armR.rotation.z = 1.2; arrive(max, LT('breath'), { land: [LX, 0.05, LZ] }); if (lt > 0.35) max.headG.rotation.y = 1.0 * ease((lt - 0.35) / 0.25);
    fx.pop(21.62, 'GRRR!', (lions[1].head.userData.ga ||= (() => { const o = new THREE.Object3D(); o.position.y = 0.75; lions[1].head.add(o); return o; })()), { size: 0.75, side: -1 }); /* above the lion's head, not on its face */
    cam([LX + 0.6, 1.6, LZ + 5.6], [LX + 0.5, 1.5, LZ + 5.2], [LX - 0.3, 1.0, LZ - 1.4], [LX - 0.3, 1.1, LZ - 1.4], u, 50); } },
  // 15. "At lunchtime." a lion with a bib and cutlery licks its lips
  { s: 22.16, e: 22.68, f(lt, u, t) { denSet(); lionsAt(t, { lick: t - EV.lick + 0.15 }); const L = lions[1]; fx.pop(EV.lick + 0.1, 'SLURP!', V([LX + LIONPOS[1][0] + 0.4, 2.45, LZ + LIONPOS[1][1] + 0.9]), { size: 0.8 });
    const hx = LX + LIONPOS[1][0] + 0.4, hz = LZ + LIONPOS[1][1] + 0.9; FOCUS = V([hx, 1.4, hz]); cam([LX + 0.3, 1.3, LZ + 0.6], [LX + 0.2, 1.3, LZ + 0.3], [hx, 1.2, hz], [hx, 1.25, hz], u, 40); } },
  // 16. Max sweats between the lions
  { s: 22.68, e: 23.17, f(lt, u, t) { denSet(); lionsAt(t, { lick: t - EV.lick - 0.3 }); place(max, LX, 0.02, LZ, 0.15, KID); max.setExpr('nervous'); max.headG.rotation.y = Math.sin(lt * 9) * 0.25; max.armL.rotation.set(-0.3, 0, -0.4); max.armR.rotation.set(-0.3, 0, 0.4); sweatOnMax(t);
    const h = headW(max); cam([h.x + 1.9, h.y - 0.1, h.z + 3.2], [h.x + 1.7, h.y - 0.1, h.z + 2.9], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], u, 38); } },
  // 17. "The host called, 'Max? You're on in two minutes!'" host with a mic, hand cupped to the mouth
  { s: 23.17, e: 24.64, f(lt, u, t) { hallSet(t, { clock: 2 }); hostAt(t, SX - 2.2, SZ - 7.2, 0.15); host.setExpr(lt > 0.5 ? 'grin' : 'smile'); host.headG.rotation.y = lt > 0.5 ? -0.5 : 0; host.armL.rotation.set(0, 0, lt > 0.5 ? -1.8 : -0.2); idle(host, t, 0.5); principalSeated(t);
    cam([SX - 1.2, 2.8, SZ - 3.6], [SX - 1.45, 2.8, SZ - 3.9], [SX - 2.2, 2.45, SZ - 7.2], [SX - 2.25, 2.45, SZ - 7.2], u, 40); } },
  // 18. "...in two minutes!" the clock; the minute hand jumps
  { s: 24.64, e: 25.66, f(lt, u, t) { hallSet(t, { clock: 2 }); const cx = SX - 6.4, cz = SZ - 5.38; fx.pop(24.9, 'TICK!', V([cx + 1.0, 6.7, cz]), { size: 0.7 }); fx.pop(25.3, 'TOCK!', V([cx + 1.0, 5.3, cz]), { size: 0.7 });
    FOCUS = V([cx, 6.0, cz]); cam([SX - 5.0, 4.4, SZ - 1.6], [SX - 5.3, 4.7, SZ - 2.4], [cx, 5.9, cz], [cx, 6.0, cz], u, 34); } },
  // 19. "Cure number two: drink water upside down." Max flips into a headstand with a big bottle and a straw; the lions tilt their heads; HIC, pop
  { s: 25.66, e: LT('water'), f(lt, u, t) { denSet(); lionsAt(t, { tilt: ease((t - 26.5) / 0.4), far: true }); const s = KID, k = (t - 26.3) / 0.7;
    flipUp(max, LX, LZ, 0.3, s, k); max.setExpr(k < 0.1 ? 'smile' : 'eat'); max.hold(bottle, 'R'); bottle.scale.setScalar(1.8);
    if (k < 1) { max.armL.rotation.set(0, 0, -0.5); max.armR.rotation.set(-1.0, 0, 0.12); bottle.rotation.set(0, 0, 0); }
    else { max.armL.rotation.set(0, 0, Math.PI - 0.55); max.armR.rotation.set(-1.0 + Math.sin(t * 2.2) * 0.04, 0, 0.12); bottle.rotation.set(-2.6, 0, 0); max.legL.rotation.x = 0.15 + Math.sin(t * 3) * 0.08; max.legR.rotation.x = -0.15 - Math.sin(t * 3) * 0.08; if (t < HIC.water.pop) strawTo(); fx.pop(27.0, 'GLUG!', V([LX + 0.1, 0.9, LZ + 0.3]), { size: 0.7 }); }
    hicAct('water', max, t, { size: 0.7 });
    cam([LX + 1.6, 0.8, LZ + 4.7], [LX + 1.4, 0.7, LZ + 4.4], [LX - 0.1, 0.7, LZ - 1.0], [LX - 0.1, 0.0, LZ - 1.0], u, 46); } },
  // 20. "A rocket." Max lands on the nose of a rocket
  { s: LT('water'), e: 28.38, f(lt, u, t) { padSet(t); maxOnNose(t); max.setExpr('shock'); max.armL.rotation.set(0, 0, -1.1); max.armR.rotation.set(0, 0, 1.1); arrive(max, LT('water'), { size: 1.1 });
    cam([RX + 2.0, NOSE + 1.3, RZ + 4.2], [RX + 1.85, NOSE + 1.3, RZ + 3.9], [RX, NOSE + 1.1, RZ], [RX, NOSE + 1.1, RZ], u, 44); } },
  // 21. "Mid-countdown." wide: the rocket, the gantry and the T-MINUS board
  { s: 28.38, e: 29.55, f(lt, u, t) { padSet(t); maxOnNose(t); max.setExpr('shock'); armsUp(max, t, 1); DOF = 0.3; FOCUS = V([RX - 4.4, 6.6, RZ + 7.5]);
    cam([RX - 1.8, 4.0, RZ + 27.5], [RX - 1.9, 4.05, RZ + 27.0], [RX - 1.8, 8.6, RZ], [RX - 1.8, 8.65, RZ], u, 50); } },
  // 22. "Mission control was not expecting a passenger." two techs, the big screen, a coffee
  { s: 29.55, e: 31.1, f(lt, u, t) { missionSet(t); techSip(t, false); cam([MX2 + 0.2, 1.7, MZ2 + 4.8], [MX2 + 0.1, 1.7, MZ2 + 4.4], [MX2, 2.3, MZ2 - 2.5], [MX2, 2.3, MZ2 - 2.5], u, 52); } },
  // 23. "...a passenger." the spit-take: coffee all over the screen
  { s: 31.1, e: 32.3, f(lt, u, t) { missionSet(t); techSip(t, true); control.userData.sign.visible = false; FOCUS = V([MX2, 1.7, MZ2 - 2.0]); cam([MX2 + 0.1, 1.65, MZ2 + 3.3], [MX2, 1.65, MZ2 + 3.0], [MX2, 1.7, MZ2 - 2.0], [MX2, 1.7, MZ2 - 2.0], u, 46); } },
  // 24. "The host was sweating." close on the host
  { s: 32.3, e: 33.52, f(lt, u, t) { hallSet(t, { clock: 0.5, restless: true }); hostAt(t); host.setExpr('nervous'); sweatDrops(t, true); host.armL.rotation.set(-2.6, 0, -0.4 + Math.sin(t * 9) * 0.15); principalSeated(t);
    cam([SX - 1.6, 2.7, SZ - 3.5], [SX - 1.9, 2.7, SZ - 3.9], [SX - 2.6, 2.4, SZ - 6.4], [SX - 2.6, 2.4, SZ - 6.4], u, 36); } },
  // 25. "'Max? Has anybody seen Max?'" the host scans the hall; the spotlight sits on an empty stage
  { s: 33.52, e: 35.46, f(lt, u, t) { hallSet(t, { clock: 0.5, restless: true }); hostAt(t, SX - 1.7, SZ - 6.4, 0.3); host.setExpr('nervous'); sweatDrops(t, true); host.armL.rotation.set(-1.9, 0, -0.2); host.headG.rotation.y = Math.sin(lt * 2.2) * 0.8; principalSeated(t); principal.setExpr('deadpan'); spot(ST_C[0], ST_C[2]);
    DOF = 0.3; cam([SX + 0.4, 2.9, SZ - 1.0], [SX + 0.3, 2.85, SZ - 1.4], [SX - 0.8, 2.3, SZ - 7.2], [SX - 0.9, 2.3, SZ - 7.2], u, 50); } },
  // 26. "Last chance." the rocket wide: T-MINUS 4, Max on the nose, a shake
  { s: 35.46, e: 36.14, f(lt, u, t) { padSet(t, 0.02); maxOnNose(t); max.setExpr('nervous'); max.armL.rotation.set(-0.6, 0, -0.4); max.armR.rotation.set(-0.6, 0, 0.4);
    DOF = 0.3; cam([RX - 1.6, 3.8, RZ + 26.5], [RX - 1.5, 3.8, RZ + 26.0], [RX - 1.8, 8.6, RZ], [RX - 1.8, 8.6, RZ], u, 50); } },
  // 27. "Everybody knows a big scare cures hiccups." Max looks down at the rocket and works it out
  { s: 36.14, e: 37.04, f(lt, u, t) { padSet(t, 0.025); maxOnNose(t); const look = ease(lt / 0.4), get = ease((lt - 0.55) / 0.2);
    max.setExpr(get > 0.5 ? 'shock' : 'nervous'); max.headG.rotation.x = 0.55 * look * (1 - get) - 0.1 * get; max.armL.rotation.set(-0.6, 0, -0.4 - 0.6 * get); max.armR.rotation.set(-0.6, 0, 0.4 + 0.6 * get);
    cam([RX + 1.7, NOSE + 1.4, RZ + 3.8], [RX + 1.5, NOSE + 1.35, RZ + 3.3], [RX, NOSE + 1.05, RZ], [RX, NOSE + 1.05, RZ], u, 44, 0.01, t); } },
  // 28. the countdown board: T-MINUS 2, 1, 0 (the engines)
  { s: 37.04, e: 38.63, f(lt, u, t) { padSet(t, 0.03); maxOnNose(t); max.setExpr('nervous'); FOCUS = V([RX - 4.4, 6.6, RZ + 7.5]); DOF = 0.2;
    cam([RX - 7.2, 3.6, RZ + 16.5], [RX - 7.0, 3.7, RZ + 16.2], [RX - 3.2, 7.2, RZ + 3.0], [RX - 3.2, 7.2, RZ + 3.0], u, 40, 0.01, t); } },
  // 29. "Then the engines started." IGNITION, wide: the rocket lifts off its pad, flames, dust, shake
  { s: 38.63, e: 39.4, f(lt, u, t) { const ig = t - EV.ignite; padSet(t, 0.06 * ease(ig / 0.5)); ignition(t, ig); maxOnNose(t); scream(max, t);
    fx.impact(EV.ignite + 0.05, [RX, 0.6, RZ], { kind: 'dust', size: 1.5 }); fx.weather('embers', { center: [RX, 1.5, RZ], radius: 4, density: 1.6, from: EV.ignite, to: 40 }); fx.shake(EV.ignite, 0.35, 0.9); fx.speedLines(EV.ignite + 0.1, null, { dur: 0.5 });
    fx.pop(EV.ignite + 0.25, 'WHOOSH!', V([RX + 4.5, 5.0, RZ + 2]), { size: 0.9 }); fx.pop(EV.ignite + 0.38, 'AAAAH!', max, { size: 1.0 });
    const ly = 0.2 * rocket.position.y; DOF = 0.3; cam([RX - 1.5, 4.5, RZ + 32], [RX - 1.5, 4.4, RZ + 31.8], [RX - 1.8, 6.4 + ly, RZ], [RX - 1.8, 6.4 + ly, RZ], u, 56, 0.04 * ease(ig / 0.3), t); } },
  // 30. Max screaming on the lifting nose, close; the scare cures nothing yet: HIC, pop
  { s: 39.4, e: LT('scare'), f(lt, u, t) { const ig = t - EV.ignite; padSet(t, 0.06); ignition(t, ig); maxOnNose(t); scream(max, t);
    max.legL.rotation.z = -0.12 - Math.abs(Math.sin(t * 20)) * 0.1; max.legR.rotation.z = 0.12 + Math.abs(Math.sin(t * 20)) * 0.1; hicAct('scare', max, t, { size: 0.7 });
    fx.weather('embers', { center: [RX, 1.5, RZ], radius: 4, density: 1.6, from: EV.ignite, to: 40 });
    const ly = rocket.position.y; cam([RX + 2.1, NOSE + 1.2 + ly, RZ + 4.4], [RX + 2.0, NOSE + 1.25 + ly, RZ + 4.2], [RX, NOSE + 1.15 + ly, RZ], [RX, NOSE + 1.15 + ly, RZ], u, 44, 0.03, t); } },
  // 31. "My principal's shower." Max lands on the bath mat, steam, the shower head; the principal is out of frame, humming
  { s: LT('scare'), e: 41.02, f(lt, u, t) { bathSet(t); principalInTub(t); sing(t); place(max, PX - 0.75, 0.09, PZ - 0.45, 0.35, KID); arrive(max, LT('scare'), { land: [PX - 0.75, 0.1, PZ - 0.45], lsize: 0.7 }); sparkle(t, 0.4);
    max.setExpr(lt > 0.5 ? 'nervous' : 'shock'); if (lt > 0.4) max.headG.rotation.y = Math.sin((lt - 0.4) * 3) * 0.6; fx.weather('smoke', { center: [TUB[0], 1.2, TUB[1]], radius: 1.2, density: 0.7, color: '#ffffff' });
    cam([PX - 1.5, 1.5, PZ + 4.0], [PX - 1.3, 1.5, PZ + 3.7], [PX - 0.8, 1.15, PZ - 1.0], [PX - 0.6, 1.2, PZ - 1.0], u, 46); } },
  // 32. "With my principal in it." the camera swings right: the principal, singing into a back brush, eyes shut
  { s: 41.02, e: 42.36, f(lt, u, t) { bathSet(t); principalInTub(t); sing(t); place(max, PX - 0.75, 0.09, PZ - 0.45, 0.7, KID); sparkle(t, 0.4); max.setExpr('nervous'); max.headG.rotation.y = -0.2 + 0.7 * ease((lt - 0.2) / 0.5);
    if (t > 42.14) principal.setExpr('shock'); fx.weather('smoke', { center: [TUB[0], 1.2, TUB[1]], radius: 1.2, density: 0.7, color: '#ffffff' });
    const k = ease((lt - 0.1) / 1.0); cam([PX - 1.1, 1.5, PZ + 4.6], [PX - 0.6, 1.5, PZ + 4.6], [PX - 0.9, 1.2, PZ - 1.0], [PX - 0.45, 1.35, PZ - 1.5], k, 46); } },
  // 33. "We both screamed." both scream, wide, lines and shake
  { s: 42.36, e: 43.04, f(lt, u, t) { bathSet(t); principalInTub(t); scream(principal, t); principal.armR.rotation.z = 2.6; place(max, PX - 0.75, 0.09, PZ - 0.45, 0.9, KID); scream(max, t + 1); sparkle(t, 0.4);
    fx.shake(EV.scream, 0.25, 0.5); fx.speedLines(EV.scream, null, { dur: 0.5 }); fx.pop(EV.scream + 0.05, 'AAAAH!', principal, { size: 0.9, side: 1 }); fx.pop(EV.scream + 0.12, 'AAAAH!', max, { size: 0.9, side: -1 });
    cam([PX - 0.3, 1.5, PZ + 4.9], [PX - 0.3, 1.5, PZ + 4.7], [PX - 0.1, 1.3, PZ - 1.2], [PX - 0.1, 1.3, PZ - 1.2], u, 50, 0.02, t); } },
  // 34. "And the hiccups stopped." an awkward, silent beat: they stare at each other; the principal waves her brush
  { s: 43.04, e: 44.88, f(lt, u, t) { bathSet(t); principalInTub(t); principal.setExpr('deadpan'); principal.armL.rotation.set(-1.35, 0, 0.75); principal.armR.rotation.set(-1.0 + (lt > 1.1 ? Math.sin((lt - 1.1) * 9) * 0.3 : 0), 0, 0.5); principal.headG.rotation.y = -0.3 * ease(lt / 0.5); idle(principal, t, 0.3);
    place(max, PX - 0.75, 0.09, PZ - 0.45, 0.7, KID); sparkle(t, 0.4); max.setExpr(lt < 0.4 ? 'shock' : lt < 1.1 ? 'deadpan' : 'smile'); if (lt > 1.1) { max.armR.rotation.set(0, 0, 1.3 + Math.sin((lt - 1.1) * 8) * 0.3); } max.headG.rotation.y = -0.4;
    fx.weather('smoke', { center: [TUB[0], 1.2, TUB[1]], radius: 1.2, density: 0.5, color: '#ffffff' });
    cam([PX - 0.2, 1.45, PZ + 4.9], [PX - 0.2, 1.45, PZ + 4.5], [PX - 0.1, 1.25, PZ - 1.2], [PX - 0.1, 1.25, PZ - 1.2], u, 48); } },
  // 35. "For one whole second." close on Max's relief, then the twitch; HIC, pop
  { s: 44.88, e: LT('second'), f(lt, u, t) { bathSet(t); place(max, PX - 0.75, 0.09, PZ - 0.45, 0.2, KID); sparkle(t, 0.4); const still = t < HIC.second.h - 0.5; max.setExpr(lt < 0.3 ? 'deadpan' : still ? 'happy' : 'nervous'); if (still) { max.armL.rotation.set(0, 0, -0.3); max.armR.rotation.set(0, 0, 0.3); max.headG.rotation.z = 0.12; }
    hicAct('second', max, t, { size: 0.7 }); const h = headW(max); cam([h.x + 0.2, h.y - 0.1, h.z + 2.1], [h.x + 0.1, h.y - 0.1, h.z + 1.8], [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.3, h.z], u, 38); } },
  // 36. "Center stage. Spotlight. The music started." Max lands under the spotlight
  { s: LT('second'), e: LT('left'), f(lt, u, t) { hallSet(t, { clock: 0, dim: true }); spot(ST_C[0], ST_C[2]); place(max, ST_C[0], STAGE, ST_C[2], 0, KID); arrive(max, LT('second'), { land: [ST_C[0], STAGE + 0.05, ST_C[2]] }); sparkle(t); DOF = 0.25;
    max.setExpr(t > HIC.left.h - 0.1 ? 'shock' : lt > 0.9 ? 'nervous' : 'shock'); max.armL.rotation.set(0, 0, -0.25); max.armR.rotation.set(0, 0, 0.25); if (t > 47.5) { const b = Math.sin((t - 47.5) * 8); max.hips.rotation.z = 0.06 * b; }
    principalSeated(t); principal.setExpr('shock'); hicAct('left', max, t, { size: 0.7 });
    cam([SX + 0.3, 2.4, SZ - 3.6], [SX + 0.25, 2.35, SZ - 4.0], [SX, 2.2, ST_C[2]], [SX, 2.2, ST_C[2]], u, 46); } },
  // 37. "Left." pop to stage left on the kick; low angle
  { s: LT('left'), e: LT('right'), f(lt, u, t) { danceBase(t, ST_L, 0.35, 'left'); hicAct('right', max, t, { size: 0.7 });
    stageCam(ST_L[0] + 1.6, 1.55, SZ - 3.6, ST_L[0], ST_L[1] + 1.15, ST_L[2], u, 46); } },
  // 38. "Right." pop to stage right; high angle
  { s: LT('right'), e: LT('piano'), f(lt, u, t) { danceBase(t, ST_R, -0.35, 'right'); hicAct('piano', max, t, { size: 0.7 });
    stageCam(ST_R[0] - 1.8, 2.7, SZ - 3.4, ST_R[0], ST_R[1] + 0.95, ST_R[2], u, 46); } },
  // 39. "On top of the piano." Max lands on the piano, dancing; the beat marks
  { s: LT('piano'), e: 51.9, f(lt, u, t) { const PP = [PIANO[0], PIANO_TOP, PIANO[1] + 0.05]; danceBase(t, PP, -0.2, 'piano'); beatSparks(t, PP, 50.12, 51.9);
    fx.pop(HIC.piano.pop + 0.16, 'PLINK!', V([PP[0] - 0.5, PP[1] + 0.2, PP[2] + 0.5]), { size: 0.9 });
    stageCam(PIANO[0] - 1.6, 3.4, SZ - 6.4, PIANO[0] - 0.1, PP[1] + 0.9, PP[2], u, 46); } },
  // 40. "Every hiccup landed right on the beat." the audience bobs on the beat; Max dances on the piano
  { s: 51.9, e: 53.59, f(lt, u, t) { const PP = [PIANO[0], PIANO_TOP, PIANO[1] + 0.05]; hallSet(t, { clock: 0, dim: true, bob: true }); principalSeated(t); principal.setExpr('happy'); clapPose(principal, t, 6); spot(PP[0], PP[2]); fx.weather('confetti', { density: 0.5 });
    danceMax(t, PP, -0.2, 'piano'); beatSparks(t, PP, 50.12, 53.6);
    stageCam(SX + 1.4, 3.4, SZ - 5.4, PIANO[0] - 0.3, PP[1] + 0.8, PP[2], u, 46, [SX + 2.2, 3.4, SZ - 5.4]); } },
  // 41. "The crowd went wild. They thought it was the act." reverse: the hall on its feet in confetti
  { s: 53.59, e: 55.9, f(lt, u, t) { hallSet(t, { crowd: 2, stand: lt / 0.4, clock: 0 }); principalSeated(t, 2, lt / 0.4); fx.weather('confetti', { density: 1.6 }); fx.screenFlash(EV.cheer, { alpha: 0.25 });
    place(max, ST_C[0], STAGE, ST_C[2], 0, KID); spot(ST_C[0], ST_C[2]); max.setExpr('happy'); armsUp(max, t, 1); sparkle(t); fx.pop(EV.cheer + 0.1, 'YAAAY!', V([SX - 3.0, 3.2, SZ - 1.0]), { size: 1.0 });
    cam([SX - 0.6, 4.4, SZ - 7.6], [SX - 0.6, 4.45, SZ - 7.3], [SX - 0.3, 1.4, SZ + 1.5], [SX - 0.3, 1.45, SZ + 1.5], u, 50); } },
  // 42. "Best act in school history." the host hands Max the first-place trophy
  { s: 55.9, e: 57.38, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); fx.weather('confetti', { density: 1.0 }); spot(ST_C[0] + 0.2, ST_C[2]); handOver(t); DOF = 0.3;
    cam([SX + 0.65, 3.0, SZ - 2.1], [SX + 0.65, 3.0, SZ - 2.4], [SX + 0.65, 2.45, ST_C[2]], [SX + 0.65, 2.45, ST_C[2]], u, 56); } },
  // 43. "Even the principal clapped." front row, robe and all
  { s: 57.38, e: 58.54, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); principal.setExpr('happy'); clapPose(principal, t); fx.weather('confetti', { density: 0.9 });
    const s = [SEATS[PSEAT][0], SEATS[PSEAT][1] - 0.7]; cam([s[0] - 0.4, 1.85, s[1] - 3.3], [s[0] - 0.4, 1.85, s[1] - 3.0], [s[0] + 0.05, 1.6, s[1]], [s[0] + 0.05, 1.62, s[1]], u, 44); } },
  // 44. "She was still wearing her shower cap." close on the frilly cap
  { s: 58.54, e: 60.98, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); principal.setExpr(lt > 1.0 ? 'grin' : 'happy'); clapPose(principal, t); fx.weather('confetti', { density: 0.9 });
    const s = [SEATS[PSEAT][0], SEATS[PSEAT][1] - 0.7]; cam([s[0] - 0.25, 1.95, s[1] - 2.4], [s[0] - 0.2, 1.97, s[1] - 2.15], [s[0], 1.6, s[1]], [s[0], 1.62, s[1]], u, 40); } },
  // 45. "I took my first-place bow." the bow; HIC, pop, then the white flash back to the moon
  { s: 60.98, e: END, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); spot(ST_C[0], ST_C[2]); fx.weather('confetti', { density: 0.9 });
    place(max, ST_C[0], STAGE, ST_C[2], -0.15, KID); max.setExpr('happy'); sparkle(t, 1.2); DOF = 0.3; max.hold(trophy, 'R'); bowPose(max, (lt - 0.3) / 0.6, t); max.armR.rotation.set(-1.4, 0, 0.15); trophy.rotation.x = 1.4 - max.hips.rotation.x;
    hicAct('bow', max, t, { size: 0.8 }); for (let k = 0; k < 7; k++) fx.screenFlash(END - 0.30 + k / 24, { alpha: (k + 1) / 7 }); HANDHELD = clamp((END - t) / 0.6);
    cam([SX + 0.2, 2.05, SZ - 3.9], [SX + 0.15, 2.0, SZ - 4.2], [SX, 2.0, ST_C[2]], [SX, 2.0, ST_C[2]], u, 44); } },
];

// ---------- helpers used by the shots above ----------
function sweatOnMax(t) { for (let i = 0; i < 3; i++) { const d = sweatM[i]; d.visible = true; const u = (t * 1.2 + i / 3) % 1; d.position.set((i - 1) * 0.24, 0.22 - u * 0.4, 0.3); } }
function sing(t) { principal.setExpr('happy'); principal.armR.rotation.set(-1.9, 0, 0.2 + Math.sin(t * 5) * 0.05); principal.armL.rotation.set(-0.4, 0, -0.8 + Math.sin(t * 5 + 1) * 0.3); principal.headG.rotation.z = Math.sin(t * 3) * 0.12; brush.rotation.set(0.2, 0, 0); }
function missionSet(t) { setTOD('interior', V([MX2, 0, MZ2])); place(techie, MX2 - 0.75, 0.05, MZ2 - 2.0, 1.0); place(tech2, MX2 + 0.75, 0.05, MZ2 - 2.0, -1.0); tech2.setExpr('smile'); tech2.armL.rotation.set(-0.3, 0, -0.1); tech2.armR.rotation.set(-0.6 + Math.sin(t * 3) * 0.1, 0, 0.1); idle(tech2, t, 0.5); }
function techSip(t, after) { techie.hold(mug, 'L'); idle(techie, t, 0.5); const sip = EV.spit; const lt = t - sip;
  if (t < sip - 0.5) { techie.setExpr('smile'); techie.armL.rotation.set(-0.6, 0, 0); }
  else if (t < sip) { techie.setExpr('eat'); techie.armL.rotation.set(-1.9, 0, 0.35); mug.rotation.set(0.9, 0, 0); }
  else { techie.setExpr('shock'); techie.armL.rotation.set(-0.7, 0, 0); const k = ease((lt - 0.2) / 0.3); techie.armR.rotation.set(-0.3 * k, 0, 2.3 * k); techie.headG.rotation.y = 0.6 * ease((lt - 0.3) / 0.3); tech2.setExpr(lt < 0.8 ? 'shock' : 'deadpan'); tech2.armL.rotation.set(-0.5, 0, 0.1); }
  fx.impact(sip + 0.14, [MX2 + 0.62, 1.0, MZ2 - 1.8], { kind: 'splat', color: '#5a3a1e', normal: [0, 0, 1], size: 0.45 }); fx.pop(sip + 0.05, 'PFFFT!', techie, { size: 0.8 }); }
/* dance landing: Max stands on spot P facing a little to one side, spotlight on him, no host, the crowd bobs */
function danceMax(t, P, ry, tag) { place(max, P[0], P[1], P[2], ry, KID); sparkle(t, 1.2); const la = t - HIC[tag].pop; const beat = 0.77, nb = (t - HIC.left.pop) / beat, bk = Math.abs(Math.sin(nb * Math.PI)), sd = Math.floor(nb) % 2 ? 1 : -1;
  if (la > 0.15) { max.setExpr(tag === 'piano' ? 'happy' : 'grin'); max.armL.rotation.set(0, 0, -1.2 - 1.2 * bk); max.armR.rotation.set(0, 0, 1.2 + 1.2 * (1 - bk)); max.hips.rotation.z = 0.12 * sd * bk; max.hips.position.y += 0.05 * bk; } else max.setExpr('shock'); }
function danceBase(t, P, ry, tag) { hallSet(t, { clock: 0, dim: true, bob: true }); principalSeated(t); principal.setExpr(t > 51.88 ? 'happy' : 'shock'); spot(P[0], P[2]); danceMax(t, P, ry, tag); arrive(max, HIC[tag].pop + LAND, { land: [P[0], P[1] + 0.05, P[2]], lsize: 0.8 }); }
/* sparkles on every kick: the hiccups land on the beat */
function beatSparks(t, P, t0, t1) { for (let b = t0 + 0.77; b < t1; b += 0.77) fx.sparkles(b, [P[0], P[1] + 1.4, P[2] + 0.2], { size: 0.8, n: 12 }); }
/* "Best act in school history": the host holds the trophy out, Max takes it and lifts it. The trophy is in one hand at a time. */
function handOver(t) { place(max, SX - 0.3, STAGE, ST_C[2], 0.5, KID); max.setExpr('happy'); sparkle(t, 1.2); hostAt(t, SX + 1.6, ST_C[2], -0.5); host.setExpr('grin'); hostMic.visible = false;
  const take = EV.trophy, k = ease((t - take) / 0.3), r = ease((t - 56.1) / 0.3); max.armL.rotation.set(0, 0, -0.3);
  /* the trophy is passed in the gap between them: host's inner arm and Max's inner arm reach in, never crossing; after the take the host drops that arm and waves the other */
  if (t < take) { host.hold(trophy, 'L'); host.armL.rotation.set(-0.6, 0, -0.75); trophy.rotation.set(0.2, 0, 0); host.armR.rotation.set(0, 0, 0.3); max.armR.rotation.set(-0.6 * r, 0, 0.7 * r); }
  else { host.armL.rotation.set(0, 0, -0.12); host.armR.rotation.set(0, 0, 2.0 + Math.sin(t * 8) * 0.2); max.hold(trophy, 'R'); max.armR.rotation.set(-0.6 * (1 - k), 0, 0.7 + 1.9 * k); trophy.rotation.set(0.2 * (1 - k), 0, -2.6 * k); fx.sparkles(take + 0.25, [SX + 0.3, STAGE + 3.0, ST_C[2]], { size: 0.8, n: 14 }); fx.pop(take + 0.15, 'TA-DA!', V([SX + 0.4, STAGE + 3.3, ST_C[2] + 0.2]), { size: 0.9 }); } }
