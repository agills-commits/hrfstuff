// ---------- Ep 5 (v2): Hiccup Teleport. Max, the talent show, and one very bad case of hiccups. Every shot is a pure function of t. ----------
KEY = new Set(['HICCUP', 'TELEPORTS', 'RANDOM', 'VOLCANO', 'LAVA', 'MAX', 'FIVE', 'SOLO', 'SEQUINS', 'HICCUP', 'BREATH', "LION'S", 'LUNCHTIME', 'TWO', 'UPSIDE', 'ROCKET', 'MID-COUNTDOWN', 'PASSENGER', 'SWEATING', 'SCARE', 'ENGINES', "PRINCIPAL'S", 'SHOWER', 'SCREAMED', 'STOPPED', 'SECOND', 'SPOTLIGHT', 'LEFT', 'RIGHT', 'PIANO', 'BEAT', 'WILD', 'ACT', 'HISTORY', 'CLAPPED', 'CAP', 'BOW', 'FIRST-PLACE']);

// Sound and picture share these times: audio.py reads the JSON between the markers (keep it strict JSON).
// h = hiccup sound + jolt peak, pop = the teleport pop (vanish), said = a bracketed [Hic.] in script.txt.
const SFX = /*SFX-JSON*/{
  "end": 63.08,
  "bpm": 156, "music_start": 47.81,
  "hic": [
    {"tag": "town1", "h": 1.66, "pop": 1.94, "said": false},
    {"tag": "town2", "h": 2.22, "pop": 2.50, "said": false},
    {"tag": "weather", "h": 5.05, "pop": 5.33, "said": true},
    {"tag": "breath", "h": 21.01, "pop": 21.29, "said": true},
    {"tag": "water", "h": 27.60, "pop": 27.88, "said": true},
    {"tag": "scare", "h": 39.74, "pop": 40.02, "said": true},
    {"tag": "second", "h": 45.79, "pop": 46.07, "said": true},
    {"tag": "left", "h": 48.30, "pop": 48.58, "said": true},
    {"tag": "right", "h": 49.15, "pop": 49.35, "said": true},
    {"tag": "piano", "h": 49.84, "pop": 50.12, "said": true},
    {"tag": "dance1", "h": 51.38, "pop": 51.66, "said": false},
    {"tag": "dance2", "h": 52.15, "pop": 52.43, "said": false},
    {"tag": "dance3", "h": 52.92, "pop": 53.20, "said": false},
    {"tag": "bow", "h": 62.23, "pop": 62.51, "said": true}
  ],
  "ev": {"lavaPop": 7.75, "glint": 15.10, "lick": 22.18, "tminus10": 28.63, "ignite": 38.63, "spit": 31.28, "curtain": 41.08, "scream": 42.38, "cheer": 53.63, "trophy": 55.98, "clap": 57.48}
}/*END-SFX-JSON*/;
const END = SFX.end;
const HIC = {}; for (const h of SFX.hic) HIC[h.tag] = h;
const EV = SFX.ev;
const WHITE = 0xffffff;
const KID = 0.78;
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

// ---------- teleport FX: pop flash + puff + rings + sparks ----------
// sparkles are additive 4-point twinkles in several colours; the burst is a comic 8-point star that flashes at the pop
const twinkleTex = canvasTex(64, 64, (g, w, h) => { const c = 32; const gr = g.createRadialGradient(c, c, 0, c, c, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 31; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath(); g.fill(); });
const burstTex = canvasTex(256, 256, (g, w, h) => { const c = 128; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 62 : 124 - (i % 4) * 14; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath();
  const gr = g.createRadialGradient(c, c, 0, c, c, 124); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#fffbd0'); gr.addColorStop(0.7, 'rgba(255,230,120,0.85)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fill(); });
const SPARK_COLS = [0xfff27a, 0x7af7ff, 0xff8ae2, 0xffffff, 0xb8ff7a, 0xffb36b];
const sparkPool = []; for (let i = 0; i < 160; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: twinkleTex, color: SPARK_COLS[i % 6], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; s.renderOrder = 5; scene.add(s); sparkPool.push(s); }
const burstPool = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: burstTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; s.renderOrder = 5; scene.add(s); burstPool.push(s); }
const flashPool = []; { const g = new THREE.SphereGeometry(1, 18, 12); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); s.visible = false; s.renderOrder = 4; scene.add(s); flashPool.push(s); } }
const dropPool = []; { const g = new THREE.SphereGeometry(0.075, 8, 6); for (let i = 0; i < 140; i++) { const s = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })); s.visible = false; scene.add(s); dropPool.push(s); } }
let spI = 0, flI = 0, drI = 0, buI = 0;
function sparks(x, y, z, age, size = 1, n = 18, life = 0.7) {
  if (age < 0 || age > life) return; const u = age / life, eo = 1 - Math.pow(1 - u, 3);
  for (let k = 0; k < n && spI < sparkPool.length; k++) { const s = sparkPool[spI++]; const a = k * 2.399 + x, el = Math.sin(k * 1.9) * 1.1, sp = 0.7 + ((k * 0.618) % 1) * 0.8, r = (0.2 + eo * 1.5 * sp) * size;
    s.visible = true; s.position.set(x + Math.cos(a) * Math.cos(el) * r, y + Math.sin(el) * r - u * u * 0.6 * size, z + Math.sin(a) * Math.cos(el) * r);
    const tw = 0.55 + 0.45 * Math.abs(Math.sin(age * 38 + k * 1.3)); s.scale.setScalar(size * 0.34 * (1 - u * 0.8) * tw); s.material.rotation = age * 6 + k; s.material.opacity = Math.min(1, (1 - u) * 1.6); }
}
function burst(x, y, z, age, size = 1, life = 0.16) { if (age < 0 || age > life || buI >= burstPool.length) return; const b = burstPool[buI++], k = age / life; b.visible = true; b.position.set(x, y, z);
  b.scale.setScalar(size * (0.6 + 2.0 * Math.pow(k, 0.5))); b.material.rotation = k * 0.6 + x; b.material.opacity = 1 - k * k; }
function flash(x, y, z, age, size = 1) { if (age < 0 || age > 0.18 || flI >= flashPool.length) return; const f = flashPool[flI++], k = age / 0.18; f.visible = true; f.position.set(x, y, z); f.scale.setScalar(size * (0.2 + 0.6 * easeOutBack(k))); f.material.opacity = 0.9 * (1 - k); }
// rings: a cyan one and a pink one, chasing each other out
function cring(x, y, z, age, size, life, col) { const i0 = ringI; ring(x, y, z, age, size, life); if (ringI > i0) rings[i0].material.color.set(col); }
function tele(x, y, z, age, size = 1) {
  if (age < 0 || age > 0.9) return;
  burst(x, y, z, age, size); flash(x, y, z, age, size);
  puff(x, y - 0.25 * size, z, age, 0.6 * size, 0xe4d8ff, 5, 0.45); puff(x, y - 0.1 * size, z, age - 0.03, 0.42 * size, 0xffc6f0, 3, 0.4); puff(x, y + 0.1 * size, z, age - 0.05, 0.38 * size, 0xc4f6ff, 3, 0.38);
  cring(x, y, z, age, 0.85 * size, 0.55, 0x8ff4ff); cring(x, y, z, age - 0.07, 0.6 * size, 0.5, 0xff9be8);
  sparks(x, y, z, age, size, 18, 0.7);
}
function drops(x, y, z, dx, dy, dz, age, color, n = 12, life = 0.8, g = 9, spread = 0.5) {
  if (age < 0 || age > life) return;
  for (let k = 0; k < n && drI < dropPool.length; k++) { const s = dropPool[drI++]; const j = Math.sin(k * 12.9898) * 0.5, j2 = Math.cos(k * 78.233) * 0.5, sp = 0.6 + ((k * 0.618) % 1) * 0.8;
    s.visible = true; s.material.color.set(color);
    s.position.set(x + (dx + j * spread) * sp * age, y + (dy + j2 * spread) * sp * age - 0.5 * g * age * age, z + (dz + j2 * spread) * sp * age); s.scale.setScalar(1 - age / life * 0.5); }
}

// ---------- hiccup, vanish, appear ----------
const BODY = 1.15;
// the hiccup itself: a sharp upward jolt (chest pops, head snaps back, arms fly out) and a little white puff at the mouth
function hicJolt(c, a) { // a: 0..0.32 s into the hiccup (peak at about 0.1)
  const s = Math.sin(clamp(a / 0.32) * Math.PI) * (a < 0.1 ? 1 : 1);
  const kick = Math.exp(-Math.pow((a - 0.1) / 0.06, 2));
  c.hips.position.y += 0.16 * kick + 0.04 * s; c.hips.scale.y *= 1 + 0.14 * kick; c.headG.rotation.x -= 0.4 * kick;
  c.armL.rotation.z -= 0.55 * kick; c.armR.rotation.z += 0.55 * kick; c.setExpr('shock');
  if (a > 0.06 && a < 0.4) { const h = headW(c); puff(h.x, h.y - 0.05, h.z, a - 0.06, 0.18 * c.g.scale.x, WHITE, 3, 0.32); }
}
// call after posing; age is relative to the pop (the hiccup jolt runs from -0.32 to 0)
function vanish(c, age, base = 1) {
  const p = c.g.position, cy = p.y + BODY * base;
  if (age > -0.32 && age < 0) hicJolt(c, age + 0.32);
  if (age >= 0) { const k = clamp(age / 0.15); const sq = Math.exp(-Math.pow(age / 0.025, 2)); const sx = base * (k < 0.25 ? 1 + 0.35 * sq : Math.pow(1 - (k - 0.25) / 0.75, 1.4)), sy = base * (k < 0.25 ? 1 - 0.3 * sq : 1 + 0.9 * (k - 0.25) / 0.75); c.g.scale.set(sx, sy, sx); if (age < 0.07) FLASH = Math.max(FLASH, 0.5 * (1 - age / 0.07)); for (const q of c.held) if (sx < 0.35 * base) q.visible = false; if (k >= 1) c.g.visible = false; c.setExpr('shock'); }
  tele(p.x, cy, p.z, age, base);
}
function appear(c, age, base = 1) {
  const p = c.g.position;
  if (age < 0) { c.g.visible = false; return; }
  const k = clamp(age / 0.3), s = easeOutBack(k, 2.6);
  c.g.scale.set(base * s, base * Math.max(0.6, 1.7 - 0.7 * s), base * s); for (const q of c.held) if (s < 0.35) q.visible = false;
  p.y += 0.35 * Math.pow(1 - k, 2) * base;
  if (k >= 1) squash(c, age - 0.3, 0.18);
  tele(p.x, p.y + BODY * base, p.z, age, base);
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

// ---------- BARBER SHOP (x 300, z 0): the seatbelt chair ----------
const BX = 300, BZ = 0;
const barberRoom = room(BX, BZ, 9, 8, 5.5, texMat(checkTex('#f4f1ea', '#2b2b2b', [9, 8])), texMat(stripeTex('#bfe3d0', '#aed8c3', [6, 1], 8)), texMat(stripeTex('#bfe3d0', '#aed8c3', [6, 1], 8)));
{ const g = barberRoom;
  box(2.6, 1.5, 0.08, new THREE.MeshStandardMaterial({ color: 0xcfe9f5, roughness: 0.05, metalness: 0.6 }), 0, 2.15, -3.92, g); box(2.8, 1.7, 0.06, '#8a5a34', 0, 2.15, -3.96, g);
  const s = sign(['BARBER'], 1.5, 0.42, { w: 640, h: 176, bg: '#c0392b', fg: '#ffffff', size: 120 }); s.position.set(-0.3, 3.3, -3.9); g.add(s);
  const pt = canvasTex(64, 256, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 64, 256); for (let i = -4; i < 12; i++) { q.fillStyle = i % 2 ? '#d62839' : '#2f6fe0'; q.beginPath(); q.moveTo(0, i * 32); q.lineTo(64, i * 32 - 40); q.lineTo(64, i * 32 - 24); q.lineTo(0, i * 32 + 16); q.fill(); } }, [1, 1]);
  cyl(0.14, 0.14, 1.4, texMat(pt, { roughness: 0.3 }), 3.2, 2.2, -3.75, g); cyl(0.18, 0.18, 0.12, '#cfd3d8', 3.2, 2.95, -3.75, g); cyl(0.18, 0.18, 0.12, '#cfd3d8', 3.2, 1.45, -3.75, g);
  const r = rng(55); for (let i = 0; i < 14; i++) { const h = ball(0.09 + r() * 0.06, '#2b1d14', -1.4 + r() * 1.6, 0.06, -2.0 + r() * 1.8, g); h.scale.y = 0.3; }
  box(1.8, 1.0, 0.6, '#8a5a34', -2.9, 0.55, -3.55, g); for (let i = 0; i < 4; i++) cyl(0.07, 0.07, 0.3, ['#2a9d8f', '#e76f51', '#f4a261', '#6d597a'][i], -3.5 + i * 0.4, 1.2, -3.55, g, 10);
  const pl = inst('pottedPlant', 2.2); pl.position.set(3.8, 0.05, -1.5); g.add(pl);
}
const barberLight = new THREE.PointLight(0xfff0d8, 22, 16, 1.4); barberLight.position.set(BX, 4, BZ + 1); scene.add(barberLight);
// the barber chair (a group so it can teleport with its customer); no armrests, so arms never pass through them
const bchair = new THREE.Group(); scene.add(bchair);
const BSEAT = 0.62; // seat top above the chair origin
{ const ch = bchair; cyl(0.42, 0.46, 0.1, '#cfd3d8', 0, 0.05, 0, ch); cyl(0.09, 0.09, 0.35, '#cfd3d8', 0, 0.27, 0, ch);
  solid('barber seat', box(1.0, 0.18, 0.85, '#b3202a', 0, 0.53, 0, ch)); solid('barber back', box(1.0, 1.15, 0.16, '#b3202a', 0, 1.15, -0.47, ch)); box(0.5, 0.3, 0.12, '#b3202a', 0, 1.88, -0.49, ch);
  box(0.7, 0.06, 0.28, '#cfd3d8', 0, 0.2, 0.75, ch); box(0.06, 0.3, 0.06, '#cfd3d8', 0, 0.35, 0.62, ch);
  for (const s of [-1, 1]) box(0.1, 0.1, 0.1, '#9aa0a6', s * 0.52, 0.66, 0.15, ch); }
const BCHAIR_HOME = [BX - 0.2, 0.05, BZ - 1.2];
// the van on the ring road (core puts it at angle 3.6, radius 18): the chair lands on its flat roof (local y 2.16, z -1.4 to 0.6)
const VA = 3.6; const van = town.children.find(o => Math.abs(o.position.x - Math.sin(VA) * 18) < 0.01 && Math.abs(o.position.z - Math.cos(VA) * 18) < 0.01);
const VANROOF = new THREE.Vector3(0, 2.16, -0.45);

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
const LIONPOS = [[-2.3, -2.2], [0.0, -3.5], [2.3, -2.2]];
function lionsAt(t, opts = {}) { for (let i = 0; i < 3; i++) { const L = lions[i], [x, z] = LIONPOS[i]; L.g.visible = true; L.g.position.set(LX + x, 0, LZ + z); L.g.rotation.y = Math.atan2(-x, -z);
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
// the customer with half a haircut, barber cape and racing-harness seatbelt
const cust = makeChar({ name: 'customer', shirt: '#3a7bd5', pants: '#2c2f4a', skin: '#e0ac69', expr: 'deadpan' });
{ const h = cust.headG; const hm = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.9, side: THREE.DoubleSide });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 24, 12, Math.PI / 2, Math.PI, 0, Math.PI / 2), hm); cap.scale.y = 1.05; cap.position.y = 0.17; h.add(cap);
  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.41, 20, 0, Math.PI), hm); cut.rotation.y = -Math.PI / 2; cut.scale.y = 1.05; cut.position.y = 0.17; h.add(cut);
  const side = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.42, 20, 1, true, 0.7, Math.PI - 0.7), hm); side.position.y = -0.02; h.add(side);
  const stub = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 10, -Math.PI / 2, Math.PI, 0, Math.PI / 2), mat('#7a5a3a', { roughness: 1 })); stub.scale.y = 0.3; stub.position.y = 0.3; h.add(stub);
  const capeT = canvasTex(256, 64, (q) => { q.fillStyle = '#eef4fa'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#5b8fd6'; for (let x = 0; x < 256; x += 16) q.fillRect(x, 0, 4, 64); }, [3, 1]);
  const prof = [[0, 0.9], [0.31, 0.88], [0.52, 0.83], [0.74, 0.68], [0.8, 0.3], [0.84, -0.28]];
  const cape = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 28), new THREE.MeshStandardMaterial({ map: capeT, side: THREE.DoubleSide, roughness: 0.8 })); cape.castShadow = true; cape.userData.noclip = true; cust.hips.add(cape);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 6, 24), mat('#2b2b2b')); band.rotation.x = Math.PI / 2; band.position.y = 0.88; cust.hips.add(band);
  // harness: two shoulder straps over the cape (two segments each, following the cape) and a lap belt with a big buckle
  const rAt = y => { for (let i = 1; i < prof.length; i++) if (y >= prof[i][1]) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return lerp(r0, r1, (y0 - y) / (y0 - y1)); } return 0.84; };
  const beltM = mat('#1f1f24', { roughness: 0.6 }); const up = V([0, 1, 0]);
  const strap = (a, b) => { const d = new THREE.Vector3().subVectors(b, a); const m = new THREE.Mesh(boxGeo(0.12, d.length(), 0.035, true), beltM); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.userData.noclip = true; cust.hips.add(m); };
  for (const s of [-1, 1]) { const pts = [0.87, 0.74, 0.62, 0.36].map(y => { const r = rAt(y) + 0.04, x = s * 0.2; return V([x, y, Math.sqrt(Math.max(0, r * r - x * x))]); }); for (let i = 0; i < 3; i++) strap(pts[i], pts[i + 1]); }
  const lap = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.045, 6, 32, Math.PI), beltM); lap.rotation.x = Math.PI / 2; lap.rotation.z = Math.PI; lap.position.y = 0.3; lap.userData.noclip = true; cust.hips.add(lap);
  box(0.26, 0.2, 0.06, new THREE.MeshStandardMaterial({ color: 0xcfd3d8, metalness: 0.8, roughness: 0.25 }), 0, 0.32, 0.86, cust.hips); }
const barber = makeChar({ name: 'barber', shirt: '#f4f4f4', sleeve: '#f4f4f4', pants: '#2c2f4a', stripe: '#c0392b', hair: '#1d1d1d', skin: '#f1c7a0', faceExtra: { mustache: true }, expr: 'grin' });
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

// ---------- HOOK + LOOP: Max pops onto the moon, mid-bow, trophy in hand ----------
const MOONSPOT = [MX + 0.6, MZ + 0.4];
function moonMax(t, age) { moonLight(V([MX, 0, MZ])); moonSet.visible = true;
  place(max, MOONSPOT[0], mY(MOONSPOT[0], MOONSPOT[1]), MOONSPOT[1], 0.25, KID); bowPose(max, 1 - ease((age - 0.5) / 0.4), t); max.hold(trophy, 'R'); { const k = easeOutBack(clamp((age - 0.55) / 0.35), 1.4); max.armR.rotation.set(-1.4 * (1 - k), 0, 0.15 + 2.45 * k); trophy.rotation.set((1.4 - max.hips.rotation.x) * (1 - k), 0, -2.6 * k); }
  max.setExpr(age < 0.55 ? 'shock' : 'deadpan'); if (age > 0.9) { max.headG.rotation.y = Math.sin((age - 0.9) * 3) * 0.35; } sparkle(t, 0.6); appear(max, age, KID);
  cam([MOONSPOT[0] - 0.5, 0.8, MOONSPOT[1] + 4.9], [MOONSPOT[0] - 0.6, 0.8, MOONSPOT[1] + 4.5], [MOONSPOT[0] + 0.15, 0.95, MOONSPOT[1]], [MOONSPOT[0] + 0.15, 1.45, MOONSPOT[1]], ease(age / 1.2), 42); }
function hook(t) { moonMax(t, t + 0.1); HANDHELD = clamp(t / 0.6) * clamp((END - t) / 0.6); if (t < 0) HANDHELD = 0; }

// ---------- staging helpers ----------
function barberShop(t) { setTOD('interior', V([BX, 0, BZ])); bchair.position.set(...BCHAIR_HOME); bchair.rotation.set(0, 0, 0); }
function custInChair(t) { bchair.updateMatrixWorld(true); const p = new THREE.Vector3(0, BSEAT - 0.27, 0.15); bchair.localToWorld(p); place(cust, p.x, p.y, p.z, bchair.rotation.y); sit(cust); cust.armL.rotation.set(-0.15, 0, -0.05); cust.armR.rotation.set(-0.15, 0, 0.05); }
function barberAt(t, buzz = true) { place(barber, BX - 1.45, 0.05, BZ - 1.15, Math.PI / 2 - 0.15); barber.armL.rotation.set(-1.75 + (buzz ? Math.sin(t * 9) * 0.08 : 0), 0, 0.2); barber.armR.rotation.set(-0.3, 0, 0.1); barber.hold(clippers, 'L'); clippers.rotation.set(-0.3, 0, 0); }
function studioSet(t) { setTOD('interior', V([NX, 0, NZ])); place(weather, NX - 1.8, 0.05, NZ - 2.6, 0.55); weather.hold(pointer, 'R'); }
function hallSet(t, opts = {}) { setTOD('interior', V([SX, 0, SZ - 4])); hemi.intensity = opts.dim ? 0.9 : 1.25;
  const cr = opts.crowd === undefined ? 1 : opts.crowd;
  for (let i = 0; i < 34; i++) { const s = SEATS[i + (i >= PSEAT ? 1 : 0)]; if (!s) continue; const c = crowd[i]; c.at(s[0], 0.28, s[1], Math.PI); sit(c);
    if (cr === 2) { const k = ease(opts.stand === undefined ? 1 : opts.stand); c.at(s[0], lerp(0.28, 0.05, k), s[1] - lerp(0, 0.7, k), Math.PI); c.legL.rotation.x = c.legR.rotation.x = lerp(-Math.PI / 2, 0, k); c.hips.position.y = lerp(0.45, 0.8, k); armsUp(c, t + i * 0.37, 1.2); c.setExpr(i % 3 ? 'happy' : 'grin'); c.hips.position.y += Math.abs(Math.sin(t * 9 + i)) * 0.06 * k; }
    else { c.armL.rotation.x = c.armR.rotation.x = -0.35; idle(c, t, 0.6); if (opts.restless && i % 4 === 1) { c.headG.rotation.z += Math.sin(t * 2 + i) * 0.25; c.setExpr('nervous'); } } }
  setClock(opts.clock === undefined ? 5 : opts.clock); }
function spot(x, z, on = 1) { spotCone.visible = on > 0; spotDisc.visible = on > 0; spotCone.position.set(x, STAGE + 3.75, z); spotDisc.position.set(x, STAGE + 0.02, z); spotCone.material.opacity = 0.08 * on; spotDisc.material.opacity = 0.35 * on; spotLight.intensity = 14 * on; spotLight.position.set(x, STAGE + 4.5, z + 1.2); }
function hostAt(t, x = SX - 2.6, z = SZ - 6.4, ry = 0.25) { place(host, x, STAGE, z, ry); host.hold(hostMic, 'R'); host.armR.rotation.set(-1.45, 0, -0.35); hostMic.rotation.set(1.45, 0, 0); }
function denSet() { offTown('day', V([LX, 0, LZ])); den.visible = true; }
function padSet(t, shake = 0) { offTown('day', V([RX, 0, RZ])); cdBoard.visible = true; countdown(t); rocket.position.set(Math.sin(t * 61) * shake, Math.abs(Math.sin(t * 47)) * shake * 0.5, Math.cos(t * 53) * shake); }
function maxOnNose(t) { rocket.updateMatrixWorld(true); const p = new THREE.Vector3(0, NOSE + 0.01, 0); rocket.localToWorld(p); place(max, p.x, p.y, p.z, 0.5, KID); max.hips.rotation.z = Math.sin(t * 5) * 0.05; }   // standing on the tip, wobbling
function bathSet(t) { setTOD('interior', V([PX, 0, PZ])); curtainAt(0); }
function principalInTub(t) { place(principal, TUB[0] - 0.15, 0.23, TUB[1] + 0.05, 0.25); principal.hold(brush, 'R'); principal.armR.rotation.set(-0.4, 0, 0.2); }

// ---------- shots ----------
let FLASH = 0, POPWORD = null;
// comic pop-up word (kept in the top third, clear of the captions): jagged burst, fat outlined letters, a little shake
function postDraw() {
  if (POPWORD) { const { text, age, x, y } = POPWORD, k = easeOutBack(clamp(age / 0.18), 2.2) * (POPWORD.size || 1), cx = W * x + Math.sin(age * 47) * 5, cy = H * y + Math.cos(age * 53) * 4;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.08 + Math.sin(age * 9) * 0.03); ctx.scale(k, k);
    ctx.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = (i % 2 ? 0.62 : 1) * W * 0.36; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.55); } ctx.closePath();
    ctx.fillStyle = '#fff36b'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ff4d2e'; ctx.stroke();
    ctx.font = `900 ${Math.round(W * 0.14)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 14; ctx.strokeStyle = '#2a1a5e'; ctx.strokeText(text, 0, 4); ctx.fillStyle = '#ff3b6b'; ctx.fillText(text, 0, 4); ctx.restore(); }
  if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function frameReset() {
  spI = flI = drI = buI = 0; for (const s of burstPool) s.visible = false; for (const s of sparkPool) s.visible = false; for (const s of flashPool) s.visible = false; for (const s of dropPool) s.visible = false;
  for (const q of PROPS) { q.visible = true; q.rotation.set(0, 0, 0); q.position.set(0, 0, 0); q.scale.set(1, 1, 1); } POPWORD = null;
  HANDHELD = 1; ONMOON = false; OFFTOWN = false; town.visible = true; for (const c of clouds) c.visible = true; FLASH = 0; lavaLight.intensity = 0; spotLight.intensity = 0; rocketGlow.intensity = 0; straw.visible = false;
  bchair.position.set(...BCHAIR_HOME); bchair.rotation.set(0, 0, 0); curtainAt(0); sweatDrops(0, false); sparkle(0, 0); rocket.position.set(0, 0, 0); max.g.rotation.set(0, 0, 0); bchair.visible = true; bchair.scale.set(1, 1, 1); max.headG.scale.set(1, 1, 1); max.faceMat.color.setRGB(1, 1, 1);
}
function afterShot(t) {
  moon.position.copy(camera.position).add(V([-380, 460, -1050])); sunDisk.position.copy(camera.position).add(V([-700, 90, -900]));
  if (ONMOON) { moon.visible = false; earth.visible = true; const d = new THREE.Vector3(0.12, 0.3, -1).normalize().multiplyScalar(300).applyQuaternion(camera.quaternion); earth.position.copy(camera.position).add(d); earth.rotation.y = 1.2; }
  for (const r of rings) if (r.visible) r.lookAt(camera.position);
  if (window.CHECKING) clipCheck(t);
}
// plaza pops for line 1: two townsfolk hiccup and pop onto a lamp post and a car roof
const LAMP = i => { const a = i / 8 * Math.PI * 2 + 0.2; return [Math.sin(a) * 15.6, Math.cos(a) * 15.6]; };
function popper(c, from, to, tag, t) { const age = hicAge(tag, t); const p = age < 0.16 ? from : to; place(c, p[0], p[1], p[2], p[3]); if (p[4] === 'sit') sit(c); if (age < 0.16) vanish(c, age); else appear(c, age - 0.16); }

// dance camera: whip-pans to wherever Max popped (eased with a small overshoot), level with his face so the banner stays out of frame
const DSEQ = [['left', ST_L], ['right', ST_R], ['piano', [PIANO[0], PIANO_TOP, PIANO[1] + 0.05]], ['dance1', ST_F], ['dance2', ST_L], ['dance3', ST_C]];
// each landing gets its own angle (low, high, side, hero), and the camera whips from one to the next with a small overshoot
const DCAM = [
  P => [[P[0] + 1.6, 1.55, SZ - 3.6], [P[0], P[1] + 1.15, P[2]], 46],          // left: low angle from front right
  P => [[P[0] - 1.8, 2.7, SZ - 3.4], [P[0], P[1] + 0.95, P[2]], 46],           // right: higher, from front left
  P => [[P[0] - 1.1, 2.45, SZ - 3.7], [P[0] - 0.1, P[1] + 0.6, P[2]], 48],     // piano: wide enough for the piano, level so the banner stays out
  P => [[P[0] + 2.3, P[1] + 1.35, SZ - 3.7], [P[0], P[1] + 1.1, P[2]], 46],    // dance1: front three-quarter, back curtain behind
  P => [[P[0] + 0.5, 2.35, SZ - 3.4], [P[0], P[1] + 1.1, P[2]], 46],           // dance2: front
  P => [[P[0], 1.6, SZ - 3.9], [P[0], P[1] + 1.2, P[2]], 46],                  // dance3: hero low angle, full body
];
function dcamAt(i) { const P = i < 0 ? ST_C : DSEQ[i][1]; return i < 0 ? [[SX + 0.25, 2.35, SZ - 4.0], [SX, 2.2, ST_C[2]], 46] : DCAM[i](P); }
function danceCam(t) { let cur = -1; for (let i = 0; i < DSEQ.length; i++) if (t >= HIC[DSEQ[i][0]].pop) cur = i;
  const A = dcamAt(cur - 1), B = dcamAt(cur), k = cur < 0 ? 1 : easeOutBack(clamp((t - HIC[DSEQ[cur][0]].pop) / 0.2), 1.1);
  const L = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; const p = L(A[0], B[0]), l = L(A[1], B[1]);
  DOF = 0.25; cam(p, p, l, l, 0, lerp(A[2], B[2], k)); }

const PUNCH = [5.7, 21.63, 28.23, 41.1, 50.23, 53.63];
const SHOTS = [
  // 1. HOOK: Max pops onto the moon mid-bow, trophy in hand
  { s: 0, e: 1.5, f(lt, u, t) { hook(t); } },
  // 2. "...teleports you somewhere random": a man on the plaza hiccups onto a lamp post, then hiccups away again
  { s: 1.5, e: 3.19, f(lt, u, t) { setTOD('day', V([0, 0, 10])); crowdIdle(t, 0, 18); const L1 = LAMP(0); clearNear(L1[0], L1[1] - 2, 5);
    const c = crowd[30], a1 = hicAge('town1', t), a2 = hicAge('town2', t);
    if (a1 < 0.16) { place(c, L1[0] - 1.0, 0.03, L1[1] - 1.6, 0.3); c.setExpr('smile'); c.armR.rotation.set(-0.4, 0, 0); vanish(c, a1); }
    else { place(c, L1[0], 4.66 - 0.27, L1[1], 0); sit(c); c.setExpr('shock'); c.armL.rotation.set(0, 0, -0.9); c.armR.rotation.set(0, 0, 0.9); c.legL.rotation.x = -1.5 + Math.sin(t * 9) * 0.15; c.legR.rotation.x = -1.5 - Math.sin(t * 9) * 0.15; if (a2 < 0) appear(c, a1 - 0.16); else vanish(c, a2); }
    cam([L1[0] - 1.5, 2.6, L1[1] + 7.6], [L1[0] - 1.4, 2.7, L1[1] + 7.2], [L1[0] - 0.4, 3.35, L1[1] - 0.6], [L1[0] - 0.4, 3.4, L1[1] - 0.6], u, 50); } },
  // 6. "Our weather lady hiccupped on live TV." pointing at the sunny map; hiccup, pop
  { s: 3.19, e: HIC.weather.pop + 0.06, f(lt, u, t) { studioSet(t); weather.setExpr('smile'); weather.armR.rotation.set(-1.45 + Math.sin(t * 3) * 0.08, 0, 0.5); weather.armL.rotation.set(-0.3, 0, -0.1); idle(weather, t);
    studio.userData.live.material.emissive.set(0xff0000); studio.userData.live.material.emissiveIntensity = Math.sin(t * 6) > 0 ? 0.6 : 0.1;
    vanish(weather, hicAge('weather', t)); FOCUS = V([NX - 0.6, 2.4, NZ - 3.2]);
    cam([NX - 0.7, 2.2, NZ + 5.9], [NX - 0.72, 2.2, NZ + 5.7], [NX - 0.72, 2.3, NZ - 3.0], [NX - 0.72, 2.3, NZ - 3.0], u, 46); } },
  // 7. "She finished the forecast from a volcano." she lands on the crater rim; wide push-in, then she keeps pointing
  { s: HIC.weather.pop + 0.06, e: 7.45, f(lt, u, t) { offTown('sunset', V([VX, VTOP, VZ])); lavaLight.intensity = 40;
    const wx = VX + 0.4, wz = VZ + 8.15; place(weather, wx, VTOP + 0.02, wz, 0.35); weather.hold(pointer, 'R'); appear(weather, lt - 0.02);
    if (lt < 0.8) { weather.setExpr('shock'); weather.armL.rotation.set(0, 0, -1.2); weather.armR.rotation.set(0, 0, 1.2); }
    else { const k = (lt - 0.8) / 0.4; weather.setExpr('smile'); act(weather, { armR: [0, 0, 1.2], armL: [0, 0, -1.2] }, { armR: [-1.2, 0, 0.9], armL: [-0.3, 0, -0.1] }, k); pointer.rotation.set(0.6, 0, 0); idle(weather, t, 0.6); }
    bubblesAt(t); smoke(t);
    const k = ease((lt - 0.15) / 1.6); cam([wx + 3.0, VTOP + 4.6, wz + 8.8], [wx + 1.5, VTOP + 2.6, wz + 4.6], [wx - 0.9, VTOP + 0.4, wz - 3.0], [wx - 0.45, VTOP + 1.3, wz - 0.6], k, 46); } },
  // 8. "Hot, with a chance of lava." close-up from above her eye line, lava bubbling behind her
  { s: 7.45, e: 9.5, f(lt, u, t) { offTown('sunset', V([VX, VTOP, VZ])); lavaLight.intensity = 40;
    const wx = VX + 0.4, wz = VZ + 8.15; place(weather, wx, VTOP + 0.02, wz, 0.15); weather.hold(pointer, 'R'); weather.setExpr(lt > 0.4 ? 'grin' : 'smile'); weather.armR.rotation.set(-0.5, 0, 0.3); pointer.rotation.set(1.2, 0, 0);
    weather.armL.rotation.set(0, 0, -0.5 - 1.2 * ease((lt - 0.35) / 0.3)); idle(weather, t, 0.6); bubblesAt(t); smoke(t);
    cam([wx + 0.75, VTOP + 1.95, wz + 3.2], [wx + 0.7, VTOP + 1.9, wz + 2.9], [wx - 0.05, VTOP + 1.15, wz - 0.3], [wx - 0.05, VTOP + 1.15, wz - 0.3], u, 42); } },
  // 9. "I'm Max." in the wings, sequins and all
  { s: 9.5, e: 10.1, f(lt, u, t) { hallSet(t, { clock: 5 }); place(max, ST_W[0], STAGE, ST_W[2], -0.25, KID); max.setExpr('happy'); max.armR.rotation.set(0, 0, 2.4 + Math.sin(t * 12) * 0.3); sparkle(t);
    cam([ST_W[0] - 0.8, 2.2, ST_W[2] + 3.0], [ST_W[0] - 0.75, 2.15, ST_W[2] + 2.8], [ST_W[0], 2.1, ST_W[2]], [ST_W[0], 2.1, ST_W[2]], u, 42); } },
  // 10. "In five minutes, I have my first big solo at the school talent show." the hall fills up; Max peeks out from behind the curtain
  { s: 10.1, e: 13.6, f(lt, u, t) { hallSet(t, { clock: 5 }); place(max, SX + 4.65, STAGE, SZ - 7.0, -0.5, KID); max.headG.rotation.z = 0.2; max.setExpr('smile'); idle(max, t); sparkle(t, 0.5);
    principalSeated(t); principal.setExpr('deadpan');
    cam([SX + 0.6, 3.4, SZ + 9.5], [SX + 0.3, 3.1, SZ + 7.0], [SX + 0.4, 3.3, SZ - 9.5], [SX + 0.4, 3.4, SZ - 9.5], u, 48); } },
  // 12. "Six weeks of practice." a spin
  { s: 13.6, e: 14.74, f(lt, u, t) { hallSet(t, { clock: 5 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3 + easeInOutBack(clamp((lt - 0.1) / 0.6), 1.2) * Math.PI * 2, KID); sparkle(t);
    max.setExpr('happy'); max.armL.rotation.z = -1.4; max.armR.rotation.z = 1.4;
    cam([ST_W[0] - 0.8, 1.75, ST_W[2] + 3.2], [ST_W[0] - 0.75, 1.75, ST_W[2] + 3.0], [ST_W[0], 1.95, ST_W[2]], [ST_W[0], 1.95, ST_W[2]], u, 44); } },
  // 13. "Four hundred sequins." close on the jacket, every sequin glinting
  { s: 14.74, e: 16.2, f(lt, u, t) { hallSet(t, { clock: 5 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3, KID); sparkle(t, 1.4); BLOOM = 1.2; max.setExpr('smug'); max.armL.rotation.set(0, 0, -0.2); max.armR.rotation.set(-0.5, 0, -0.5); idle(max, t);
    const h = headW(max); FOCUS = V([h.x, h.y - 0.4, h.z]); cam([h.x - 0.5, h.y - 0.3, h.z + 1.9], [h.x - 0.45, h.y - 0.28, h.z + 1.7], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.18, h.z], u, 40); } },
  // 14. "Then, backstage, I felt it. A hiccup was coming." Max freezes; a tiny twitch
  { s: 16.2, e: 19.3, f(lt, u, t) { hallSet(t, { clock: 4 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3, KID); sparkle(t, 0.4);
    if (lt < 1.6) { max.setExpr('smile'); idle(max, t); } else { max.setExpr('shock'); max.armL.rotation.set(-0.6, 0, -0.1); max.armR.rotation.set(-0.6, 0, 0.1); const tw = Math.exp(-Math.pow((lt - 2.5) / 0.05, 2)); max.hips.position.y += 0.04 * tw; max.headG.rotation.x -= 0.12 * tw; }
    const h = headW(max); cam([h.x - 0.7, h.y - 0.25, h.z + 2.6], [h.x - 0.55, h.y - 0.2, h.z + 1.9], [h.x, h.y - 0.15, h.z], [h.x, h.y - 0.12, h.z], u, 40); } },
  // 15. "I held my breath." cheeks puffed, going red; HIC, pop
  { s: 19.3, e: HIC.breath.pop + 0.06, f(lt, u, t) { hallSet(t, { clock: 4 }); place(max, ST_W[0], STAGE, ST_W[2], -0.3, KID); sparkle(t, 0.4);
    const k = ease((t - 20.45) / 0.35); max.setExpr(k > 0.5 ? 'strain' : t < 20.4 ? 'nervous' : 'shock'); max.headG.scale.set(1 + 0.1 * k, 1, 1 + 0.06 * k); max.faceMat.color.setRGB(1, 1 - 0.25 * k, 1 - 0.3 * k); max.armL.rotation.set(-0.3, 0, -0.35 * k); max.armR.rotation.set(-0.3, 0, 0.35 * k);
    if (t < 20.4) { const r = ease((t - 19.45) / 0.25); max.armR.rotation.set(-2.5 * r, 0, 0.15); }   // 'Cure number one': one finger up
    vanish(max, hicAge('breath', t), KID);
    const h = headW(max); cam([h.x - 0.5, h.y - 0.2, h.z + 1.95], [h.x - 0.45, h.y - 0.18, h.z + 1.85], [h.x, h.y - 0.14, h.z], [h.x, h.y - 0.14, h.z], u, 42); } },
  // 16. "A lion's den." Max pops onto the sand, lions all around
  { s: HIC.breath.pop + 0.06, e: 21.98, f(lt, u, t) { denSet(); lionsAt(t); place(max, LX, 0.02, LZ, 0.15, KID); max.setExpr('shock'); max.armL.rotation.z = -1.2; max.armR.rotation.z = 1.2; appear(max, lt - 0.02, KID); if (lt > 0.35) max.headG.rotation.y = 1.0 * ease((lt - 0.35) / 0.25);
    cam([LX + 0.9, 2.6, LZ + 7.6], [LX + 0.8, 2.5, LZ + 7.1], [LX, 1.05, LZ - 1.6], [LX, 1.1, LZ - 1.6], u, 46); } },
  // 17. "At lunchtime." Max's view: the lions, in bibs, lick their lips
  { s: 21.98, e: 23.13, f(lt, u, t) { denSet(); lionsAt(t, { lick: lt - 0.15 });
    FOCUS = V([LX, 1.4, LZ - 2.5]); cam([LX + 0.3, 1.25, LZ + 0.5], [LX + 0.3, 1.25, LZ + 0.2], [LX, 1.3, LZ - 3.0], [LX, 1.32, LZ - 3.0], u, 48); } },
  // 18. "The host called, 'Max? You're on in two minutes!'"
  { s: 23.13, e: 25.6, f(lt, u, t) { hallSet(t, { clock: 2 }); hostAt(t); host.setExpr(lt > 0.6 ? 'grin' : 'smile'); host.headG.rotation.y = lt > 0.6 ? -0.6 : 0; host.armL.rotation.set(0, 0, lt > 0.6 ? -1.8 : -0.2); idle(host, t, 0.5); principalSeated(t);
    cam([SX - 2.3, 2.7, SZ - 2.75], [SX - 2.35, 2.7, SZ - 3.2], [SX - 2.65, 2.35, SZ - 6.4], [SX - 2.65, 2.35, SZ - 6.4], u, 44); } },
  // 19. "Cure number two: drink water upside down." headstand in the den; lions tilt their heads; HIC, pop
  { s: 25.6, e: HIC.water.pop + 0.06, f(lt, u, t) { denSet(); lionsAt(t, { tilt: ease((lt - 0.8) / 0.4) }); lions[1].g.position.set(LX + 2.4, 0, LZ - 4.2); /* middle lion off Max's camera line */ lions[0].g.position.set(LX - 3.6, 0, LZ - 3.0);   // keep the left lion out from behind the bottle
    // headstand: flip about z so the head rests on the sand (the body hangs below the feet)
    const s = KID, top = (0.8 + 1.08 + 0.28) * s; place(max, LX, top + 0.02, LZ, 0.3, s); max.g.rotation.z = Math.PI; max.setExpr('eat');
    max.armL.rotation.set(0, 0, Math.PI - 0.55); max.armR.rotation.set(-1.0 + Math.sin(t * 2.2) * 0.04, 0, 0.12); max.hold(bottle, 'R'); bottle.rotation.set(-2.6, 0, 0); bottle.scale.setScalar(1.8); max.legL.rotation.x = 0.15 + Math.sin(t * 3) * 0.08; max.legR.rotation.x = -0.15 - Math.sin(t * 3) * 0.08;
    if (hicAge('water', t) < 0.05) strawTo(t);   // a bendy straw from the bottle to his mouth: he really is drinking upside down
    vanish(max, hicAge('water', t), KID);
    cam([LX + 0.6, 0.5, LZ + 4.6], [LX + 0.55, 0.5, LZ + 4.3], [LX - 0.2, -0.05, LZ - 1.0], [LX - 0.2, -0.05, LZ - 1.0], u, 46); } },
  // 20. "A rocket." Max pops onto the nose of a rocket
  { s: HIC.water.pop + 0.06, e: 28.58, f(lt, u, t) { padSet(t); maxOnNose(t); max.setExpr('shock'); max.armL.rotation.set(0, 0, -1.1); max.armR.rotation.set(0, 0, 1.1); appear(max, lt - 0.02, KID);
    cam([RX + 2.0, NOSE + 1.3, RZ + 4.2], [RX + 1.85, NOSE + 1.3, RZ + 3.9], [RX, NOSE + 1.1, RZ], [RX, NOSE + 1.1, RZ], u, 44); } },
  // 21. "Mid-countdown." wide: the rocket, the gantry, the countdown board
  { s: 28.58, e: 29.53, f(lt, u, t) { padSet(t); maxOnNose(t); max.setExpr('shock'); armsUp(max, t, 1);
    DOF = 0.3; cam([RX - 1.8, 4.0, RZ + 27.5], [RX - 1.9, 4.05, RZ + 27.0], [RX - 1.8, 8.6, RZ], [RX - 1.8, 8.65, RZ], u, 50); } },
  // 22. "Mission control was not expecting a passenger." spit-take in front of the big screen
  { s: 29.53, e: 32.28, f(lt, u, t) { setTOD('interior', V([MX2, 0, MZ2])); place(techie, MX2 + 1.25, 0.05, MZ2 - 2.3, -0.3); techie.hold(mug, 'L'); idle(techie, t, 0.5);
    const sip = EV.spit - 29.53; if (lt < sip - 0.4) { techie.setExpr('smile'); techie.armL.rotation.set(-0.6, 0, 0); }
    else if (lt < sip) { techie.setExpr('eat'); techie.armL.rotation.set(-1.9, 0, 0.35); mug.rotation.set(0.9, 0, 0); }
    else { techie.setExpr('shock'); techie.armL.rotation.set(-0.7, 0, 0); const h = headW(techie); drops(h.x - 0.1, h.y - 0.1, h.z + 0.25, -0.6, 0.8, 2.4, lt - sip, 0xa0522d, 18, 0.7, 7, 0.6); const k = ease((lt - sip - 0.2) / 0.3); techie.armR.rotation.set(-0.3 * k, 0, 2.3 * k); techie.headG.rotation.y = 0.6 * ease((lt - sip - 0.3) / 0.3); }
    FOCUS = V([MX2 + 0.6, 2.4, MZ2 - 2.8]); cam([MX2 + 0.25, 2.0, MZ2 + 4.6], [MX2 + 0.25, 2.0, MZ2 + 4.3], [MX2 + 0.25, 2.15, MZ2 - 3.0], [MX2 + 0.25, 2.15, MZ2 - 3.0], u, 50); } },
  // 23. "The host was sweating. 'Max? Has anybody seen Max?'" (tense) push in, crowd restless
  { s: 32.28, e: 35.43, f(lt, u, t) { hallSet(t, { clock: 0.5, restless: true }); hostAt(t); host.setExpr('nervous'); sweatDrops(t, true); principalSeated(t);
    if (lt < 1.2) { host.armL.rotation.set(-2.6, 0, -0.4 + Math.sin(t * 9) * 0.15); } else { host.armL.rotation.set(0, 0, -0.3); host.headG.rotation.y = Math.sin((lt - 1.2) * 3) * 0.7; }
    cam([SX - 2.45, 2.75, SZ - 3.0], [SX - 2.55, 2.75, SZ - 3.7], [SX - 2.65, 2.3, SZ - 6.4], [SX - 2.65, 2.35, SZ - 6.4], u, 42); } },
  // 24. "Last chance." wide: T-MINUS 3, 2... the rocket starts to shake
  { s: 35.43, e: 36.93, f(lt, u, t) { padSet(t, 0.02); maxOnNose(t); max.setExpr('nervous'); max.armL.rotation.set(-0.6, 0, -0.4); max.armR.rotation.set(-0.6, 0, 0.4);
    DOF = 0.3; cam([RX - 1.6, 3.8, RZ + 26.5], [RX - 1.5, 3.8, RZ + 26.0], [RX - 1.8, 8.6, RZ], [RX - 1.8, 8.6, RZ], u, 50); } },
  // 24b. "...a big scare cures hiccups." close: Max looks down at the rocket under him, and works it out
  { s: 36.93, e: 38.58, f(lt, u, t) { padSet(t, 0.025); maxOnNose(t); const look = ease((lt - 0.2) / 0.4), get = ease((lt - 1.0) / 0.2);
    max.setExpr(get > 0.5 ? 'shock' : 'nervous'); max.headG.rotation.x = 0.55 * look * (1 - get) - 0.1 * get; max.armL.rotation.set(-0.6, 0, -0.4 - 0.6 * get); max.armR.rotation.set(-0.6, 0, 0.4 + 0.6 * get);
    cam([RX + 1.7, NOSE + 1.4, RZ + 3.8], [RX + 1.5, NOSE + 1.35, RZ + 3.3], [RX, NOSE + 1.05, RZ], [RX, NOSE + 1.05, RZ], u, 44, 0.01, t); } },
  // 25a. "Everybody knows..." IGNITION, wide: flames and smoke
  { s: 38.58, e: 39.28, f(lt, u, t) { const ig = t - EV.ignite; padSet(t, 0.06 * ease(ig / 0.5)); ignition(t, ig); maxOnNose(t); scream(max, t); if (t > 38.83) POPWORD = { text: 'AAAAH!', age: t - 38.83, x: 0.3, y: 0.34, size: 0.62 };
    DOF = 0.3; const ly = 0.35 * rocket.position.y; cam([RX - 1.5, 3.6, RZ + 25.5], [RX - 1.5, 3.4, RZ + 25.3], [RX - 1.8, 8.4 + ly, RZ], [RX - 1.8, 8.4 + ly, RZ], u, 50, 0.04 * ease(ig / 0.3), t); } },
  // 25b. "...a big scare cures hiccups." Max screaming on the nose; HIC, pop
  { s: 39.28, e: HIC.scare.pop + 0.06, f(lt, u, t) { const ig = t - EV.ignite; padSet(t, 0.06); ignition(t, ig); maxOnNose(t); scream(max, t); if (t < HIC.scare.h - 0.05) POPWORD = { text: 'AAAAH!', age: t - 38.83, x: 0.5, y: 0.1 }; max.legL.rotation.z = -0.12 - Math.abs(Math.sin(t * 20)) * 0.1; max.legR.rotation.z = 0.12 + Math.abs(Math.sin(t * 20)) * 0.1;
    vanish(max, hicAge('scare', t), KID);
    const ly = rocket.position.y; cam([RX + 2.1, NOSE + 1.2 + ly, RZ + 4.4], [RX + 2.0, NOSE + 1.25 + ly, RZ + 4.2], [RX, NOSE + 1.15 + ly, RZ], [RX, NOSE + 1.15 + ly, RZ], u, 44, 0.03, t); } },
  // 26. "My principal's shower." Max lands on the bath mat... "With my principal in it." the curtain whips open
  { s: HIC.scare.pop + 0.06, e: 42.36, f(lt, u, t) { bathSet(t); principalInTub(t); place(max, PX - 0.9, 0.09, PZ - 0.45, 0.35, KID); appear(max, lt - 0.02, KID); sparkle(t, 0.4);
    const op = easeOutBack(clamp((t - EV.curtain) / 0.25), 1.2); curtainAt(op);
    if (t < EV.curtain) { max.setExpr(lt > 0.6 ? 'smile' : 'shock'); if (lt > 0.6) { max.headG.rotation.y = Math.sin((lt - 0.6) * 2) * 0.5; } principal.setExpr('happy'); principal.armR.rotation.set(-2.2 + Math.sin(t * 8) * 0.3, 0, 0.3); }
    else { max.setExpr('shock'); max.g.rotation.y = lerp(0.35, 0.9, ease((t - EV.curtain) / 0.2)); principal.setExpr('shock'); if (t < EV.curtain + 0.32) principal.armR.rotation.set(-0.2, 0, 1.45); else principal.armL.rotation.set(-1.5, 0, -0.3); }   // the yank stays behind the curtain plane
    if (t < EV.curtain + 0.2) drops(TUB[0] - 0.6, 2.4, TUB[1] - 0.1, 0.4, -1, 0.2, (t * 2) % 0.5, 0xbfe8ff, 10, 0.5, 6, 0.4);
    cam([PX - 0.5, 1.4, PZ + 4.6], [PX - 0.5, 1.4, PZ + 4.4], [PX - 0.5, 1.2, PZ - 1.0], [PX - 0.5, 1.2, PZ - 1.0], u, 50); } },
  // 27. "We both screamed."
  { s: 42.36, e: 43.08, f(lt, u, t) { bathSet(t); curtainAt(1); principalInTub(t); scream(principal, t); principal.armR.rotation.z = 2.6; place(max, PX - 0.9, 0.09, PZ - 0.45, 0.9, KID); scream(max, t + 1); sparkle(t, 0.4);
    cam([PX - 0.5, 1.4, PZ + 4.3], [PX - 0.5, 1.4, PZ + 4.4], [PX - 0.5, 1.25, PZ - 1.0], [PX - 0.5, 1.25, PZ - 1.0], u, 50, 0.02, t); } },
  // 28. "And the hiccups stopped." ... "For one whole second." HIC, pop
  { s: 43.08, e: HIC.second.pop + 0.06, f(lt, u, t) { bathSet(t); curtainAt(1); principalInTub(t); principal.setExpr('deadpan'); principal.armL.rotation.set(-1.35, 0, 0.75); principal.armR.rotation.set(-1.35, 0, -0.75); idle(principal, t, 0.3);
    place(max, PX - 0.9, 0.09, PZ - 0.45, 0.6, KID); sparkle(t, 0.4); const still = t < HIC.second.h - 0.6; max.setExpr(lt < 0.5 ? 'shock' : still ? 'happy' : 'nervous'); if (lt > 0.5 && still) { max.armL.rotation.set(0, 0, -0.3); max.armR.rotation.set(0, 0, 0.3); }
    vanish(max, hicAge('second', t), KID);
    cam([PX - 0.55, 1.35, PZ + 4.2], [PX - 0.55, 1.35, PZ + 3.9], [PX - 0.5, 1.2, PZ - 1.0], [PX - 0.5, 1.2, PZ - 1.0], u, 50); } },
  // 29. "Center stage. Spotlight. The music started." Max lands under the spotlight
  { s: HIC.second.pop + 0.06, e: HIC.left.pop + 0.06, f(lt, u, t) { hallSet(t, { clock: 0, dim: true }); spot(ST_C[0], ST_C[2]); place(max, ST_C[0], STAGE, ST_C[2], 0, KID); appear(max, lt - 0.02, KID); sparkle(t); DOF = 0.25;
    max.setExpr(t > HIC.left.h - 0.1 ? 'shock' : lt > 1.0 ? 'nervous' : 'shock'); max.armL.rotation.set(0, 0, -0.25); max.armR.rotation.set(0, 0, 0.25); principalSeated(t); principal.setExpr('shock');
    // (no host here: from the dance cameras he stood right behind Max)
    vanish(max, hicAge('left', t), KID);
    cam([SX + 0.3, 2.4, SZ - 3.6], [SX + 0.25, 2.35, SZ - 4.0], [SX, 2.2, ST_C[2]], [SX, 2.2, ST_C[2]], u, 46); } },
  // 30. "Left." "Right." "On top of the piano. Every hiccup landed right on the beat." pops on the beat; the camera whips after him
  { s: HIC.left.pop + 0.06, e: 53.58, f(lt, u, t) { hallSet(t, { clock: 0, dim: true }); principalSeated(t); principal.setExpr(t > 51.88 ? 'happy' : 'shock');
    let cur = 0; for (let i = 1; i < DSEQ.length; i++) if (t >= HIC[DSEQ[i][0]].pop) cur = i;
    const [tag, P] = DSEQ[cur]; place(max, P[0], P[1], P[2], [0.35, -0.35, -0.2, 0.15, 0.4, 0][cur], KID); spot(P[0], P[2]); sparkle(t, 1.2); const la = t - HIC[tag].pop; appear(max, la, KID);
    // dance on the beat between pops (160 bpm)
    const beat = 60 / SFX.bpm, nb = (t - SFX.music_start) / beat, bk = Math.abs(Math.sin(nb * Math.PI / 2)); const sd = Math.floor(nb / 2) % 2 ? 1 : -1;
    if (la > 0.15) { max.setExpr(cur === 5 ? 'happy' : 'grin'); max.armL.rotation.set(0, 0, -1.2 - 1.2 * bk); max.armR.rotation.set(0, 0, 1.2 + 1.2 * (1 - bk)); max.hips.rotation.z = 0.12 * sd * bk; max.hips.position.y += 0.05 * bk; } else max.setExpr('shock');
    if (cur < DSEQ.length - 1) vanish(max, hicAge(DSEQ[cur + 1][0], t), KID);
    danceCam(t); } },
  // 31. "The crowd went wild. They thought it was the act." reverse: the hall on its feet
  { s: 53.58, e: 55.88, f(lt, u, t) { hallSet(t, { crowd: 2, stand: lt / 0.4, clock: 0 }); principalSeated(t, 2, lt / 0.4); drawConfetti(t, SX, SZ - 1, 16, 9);
    place(max, ST_C[0], STAGE, ST_C[2], 0, KID); spot(ST_C[0], ST_C[2]); max.setExpr('happy'); armsUp(max, t, 1); sparkle(t);
    cam([SX - 0.6, 4.4, SZ - 7.6], [SX - 0.6, 4.45, SZ - 7.3], [SX - 0.3, 1.4, SZ + 1.5], [SX - 0.3, 1.45, SZ + 1.5], u, 50); } },
  // 32. "Best act in school history." the host hands Max the trophy
  { s: 55.88, e: 57.33, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); drawConfetti(t, SX, SZ - 7, 10, 9); spot(ST_C[0] + 0.15, ST_C[2]);
    place(max, ST_C[0] + 0.1, STAGE, ST_C[2], 0.2, KID); max.setExpr('happy'); sparkle(t, 1.2); hostAt(t, SX + 1.42, ST_C[2] + 0.3, -0.75); host.setExpr('grin');
    const k = easeOutBack(clamp((lt - 0.15) / 0.35)); max.hold(trophy, 'R'); max.armR.rotation.set(0, 0, 2.7 * k); trophy.rotation.z = -2.7 * k; max.armL.rotation.set(0, 0, -0.5); host.armL.rotation.set(0, 0, lerp(-1.3, -0.12, clamp((lt - 0.2) / 0.25))); /* hands the trophy up to just below Max's hand, then drops to his side: no arm through Max */
    DOF = 0.3; cam([SX + 0.55, 3.2, SZ - 2.8], [SX + 0.55, 3.2, SZ - 3.0], [SX + 0.6, 2.0, ST_C[2]], [SX + 0.6, 2.0, ST_C[2]], u, 52); } },
  // 33. "Even the principal clapped." front row, robe and all
  { s: 57.33, e: 58.54, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); principal.setExpr('happy'); clapPose(principal, t); drawConfetti(t, SX, SZ + 3, 7, 8);
    const s = [SEATS[PSEAT][0], SEATS[PSEAT][1] - 0.7]; cam([s[0] - 0.4, 1.85, s[1] - 3.3], [s[0] - 0.4, 1.85, s[1] - 3.0], [s[0] + 0.05, 1.6, s[1]], [s[0] + 0.05, 1.62, s[1]], u, 44); } },
  // 34. "She was still wearing her shower cap." close on the cap
  { s: 58.54, e: 60.98, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); principal.setExpr(lt > 1.0 ? 'grin' : 'happy'); clapPose(principal, t); drawConfetti(t, SX, SZ + 3, 7, 8);
    const s = [SEATS[PSEAT][0], SEATS[PSEAT][1] - 0.7]; cam([s[0] - 0.25, 1.95, s[1] - 2.4], [s[0] - 0.2, 1.97, s[1] - 2.15], [s[0], 1.6, s[1]], [s[0], 1.62, s[1]], u, 40); } },
  // 35. "I took my first-place bow." HIC... pop, flash, and we are back on the moon
  { s: 60.98, e: END, f(lt, u, t) { hallSet(t, { crowd: 2, clock: 0 }); principalSeated(t, 2); spot(ST_C[0], ST_C[2]); drawConfetti(t, SX, SZ - 7, 10, 9);
    place(max, ST_C[0], STAGE, ST_C[2], -0.15, KID); max.setExpr('happy'); sparkle(t, 1.2); DOF = 0.3; max.hold(trophy, "R"); bowPose(max, (lt - 0.3) / 0.6, t); max.armR.rotation.set(-1.4, 0, 0.15); trophy.rotation.x = 1.4 - max.hips.rotation.x;
    vanish(max, hicAge('bow', t), KID); FLASH = Math.max(FLASH, clamp((t - (END - 0.12)) / 0.12));
    HANDHELD = clamp((END - t) / 0.6);
    cam([SX + 0.2, 2.05, SZ - 3.9], [SX + 0.15, 2.0, SZ - 4.2], [SX, 2.0, ST_C[2]], [SX, 2.0, ST_C[2]], u, 44); } },
];
const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), new THREE.MeshStandardMaterial({ map: canvasTex(16, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff3b6b'; g.fillRect(0, i * 8, w, 8); } }, [1, 4]), roughness: 0.4 })); straw.visible = false; scene.add(straw);
function strawTo(t) { max.g.updateMatrixWorld(true); const a = bottle.localToWorld(new THREE.Vector3(0, 0.27, 0.08)), b = max.headG.localToWorld(new THREE.Vector3(0, -0.12, 0.33));
  const d = b.clone().sub(a), L = d.length(); straw.visible = true; straw.position.copy(a).addScaledVector(d, 0.5); straw.scale.set(1, L, 1); straw.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
function ignition(t, ig) { if (ig <= 0) return; rocket.position.y += 2.6 * ease(ig / 0.9); /* lift-off: the flame column clears the pad */ rocket.updateMatrixWorld(true); const b = new THREE.Vector3(0, 0.6, 0); rocket.localToWorld(b);
  for (let i = 0; i < 3; i++) { const f = flames[i], h0 = 3 - i * 0.6, L = (6.5 - i * 1.4) * (0.85 + 0.15 * Math.sin(t * 43 + i * 2)) * ease(ig / 0.25); f.visible = true; f.scale.set(1.5, L / h0 + 0.001, 1.5); f.position.set(b.x, b.y - L / 2, b.z); }
  rocketGlow.intensity = 60 * ease(ig / 0.2) * (0.85 + 0.15 * Math.sin(t * 37)); rocketGlow.position.set(b.x, b.y - 1.5, b.z + 1.5);
  for (let k = 0; k < 6; k++) puff(RX + Math.sin(k * 1.7) * 4.8, 0.9, RZ + Math.cos(k * 1.7) * 4.8, (ig + k * 0.17) % 1.0, 1.8, 0xd8d8d8, 3, 1.0);
  for (let k = 0; k < 4; k++) puff(RX + Math.sin(k * 1.57 + 0.4) * 1.6, 0.8, RZ + Math.cos(k * 1.57 + 0.4) * 1.6, (ig + k * 0.11) % 0.5, 1.1, [0xffb02e, 0xff7a1a, 0xfff2a8, 0xff5a1a][k], 3, 0.5); }   // fire billowing out at the pad
const rocketGlow = new THREE.PointLight(0xff8a2a, 0, 25, 1.5); scene.add(rocketGlow);
// the principal in her front-row seat: robe, shower cap; stand = 2 makes her stand with the crowd
function principalSeated(t, mode = 1, k = 1) { const s = SEATS[PSEAT]; principal.at(s[0], 0.28, s[1], Math.PI); sit(principal); principal.armL.rotation.x = principal.armR.rotation.x = -0.35; idle(principal, t, 0.5);
  if (mode === 2) { const e = ease(k); principal.at(s[0], lerp(0.28, 0.05, e), s[1] - lerp(0, 0.7, e), Math.PI); principal.legL.rotation.x = principal.legR.rotation.x = lerp(-Math.PI / 2, 0, e); principal.hips.position.y = lerp(0.45, 0.8, e); clapPose(principal, t); principal.setExpr('happy'); } }
// lava bubbles and smoke at the crater
function bubblesAt(t) { for (let i = 0; i < bubbles.length; i++) { const b = bubbles[i]; const per = 1.3 + i * 0.27, ph = ((t + i * 0.7) % per) / per; const a = i * 2.1 + 0.4, d = 1.5 + (i % 3) * 1.4; b.visible = ph < 0.6; b.position.set(VX + Math.sin(a) * d, VTOP - 2.4, VZ + Math.cos(a) * d); b.scale.setScalar(0.2 + ph * 1.2); } }
function smoke(t) { for (let k = 0; k < 5; k++) puff(VX - 2 + k, VTOP + 0.5 + ((t * 0.4 + k * 0.3) % 1) * 4, VZ - 1.5 + Math.sin(k) * 2, ((t * 0.4 + k * 0.3) % 1) * 2.2, 2.2, 0x6b6b6b, 3, 2.2); }
const _shotF = SHOTS.map(s => s.f); SHOTS.forEach((s, i) => { s.f = (lt, u, t) => { _shotF[i](lt, u, t); }; });
