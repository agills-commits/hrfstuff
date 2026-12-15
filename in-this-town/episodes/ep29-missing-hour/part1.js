// ---------- Ep 29: The Missing Hour (every shot is a pure function of t) ----------
KEY = new Set(['THREE', 'O\'CLOCK', 'FOUR', 'REMEMBERS', 'TALKS', 'RULE', 'BED', 'THEO', 'TIREDEST', 'MUDDY', 'RUST', 'HANDWRITING', 'LATE', 'WHAT', 'NINE', 'ALARMS', 'HARD', 'FROZE', 'BIRDS', 'FLOWING', 'YAWN', 'ME', 'BELLS', 'DOOR', 'CRANK', 'HOUSE', 'CHAIN', 'SKY', 'NAMES', 'HUNDREDS', 'NAME', 'DAD\'S', 'UNDERSTOOD', 'SUN', 'PULL', 'NIGHT', 'GOLD', 'HAPPENED', 'NOTE', 'FIFTY-NINE,', 'TWO']);
const END = 89.6;
const KID = 0.8, BZ = 520, FZ = -520;
HANDHELD = 1;
const specials = [];

// ---------- small helpers ----------
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (t, a, b) => clamp((t - a) / (b - a));
const Vv = (x, y, z) => new THREE.Vector3(x, y, z);
function CM(oz) { return (p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) => cam([p0[0], p0[1], p0[2] + oz], [p1[0], p1[1], p1[2] + oz], [l0[0], l0[1], l0[2] + oz], [l1[0], l1[1], l1[2] + oz], u, fov, shake, t); }
const CT = CM(0), CB = CM(BZ), CF = CM(FZ);
function put(c, oz, x, y, z, ry, s = KID) { c.at(x, y, z + oz, ry); c.g.scale.setScalar(s); c.sc = s; return c; }
const pT = (c, x, y, z, ry, s) => put(c, 0, x, y, z, ry, s), pB = (c, x, y, z, ry, s) => put(c, BZ, x, y, z, ry, s), pF = (c, x, y, z, ry, s) => put(c, FZ, x, y, z, ry, s);
const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
function idle(c, t, a = 1, ph = 0) { c.headG.rotation.z += Math.sin(t * 1.7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 1.1 + ph) * 0.06 * a; c.armL.rotation.z += Math.sin(t * 1.3 + ph) * 0.03 * a; c.hips.position.y += Math.sin(t * 2.1 + ph) * 0.006; }
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }

// ---------- texts: clock faces, digital readouts, handwriting ----------
const clockCache = {};
function clockTex(h, m) {
  const k = h + ':' + m; if (clockCache[k]) return clockCache[k];
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 14; g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0; g.strokeStyle = '#222'; g.lineWidth = big ? 8 : 3; g.beginPath(); g.moveTo(256 + Math.sin(a) * (big ? 205 : 222), 256 - Math.cos(a) * (big ? 205 : 222)); g.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); g.stroke(); }
  g.fillStyle = '#222'; g.font = '900 58px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) { const a = n / 12 * Math.PI * 2; g.fillText(String(n), 256 + Math.sin(a) * 162, 256 - Math.cos(a) * 162); }
  const hand = (a, len, w, col = '#111') => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(256 - Math.sin(a) * 24, 256 + Math.cos(a) * 24); g.lineTo(256 + Math.sin(a) * len, 256 - Math.cos(a) * len); g.stroke(); };
  hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 100, 28); hand(m / 60 * Math.PI * 2, 190, 14, '#d02a1a');
  g.fillStyle = '#c0392b'; g.beginPath(); g.arc(256, 256, 17, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return clockCache[k] = t;
}
const digCache = {};
function digTex(txt, fg = '#ff4a36') { const k = txt + fg; return digCache[k] || (digCache[k] = textTex([txt], { w: 512, h: 256, bg: '#0a0a0a', fg, size: 200, border: '#555' })); }
function handTex(lines, w = 512, h = 400, size = 120) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const r = rng(29);
  g.fillStyle = '#f6efd8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,100,70,0.35)'; g.lineWidth = 3; for (let y = 60; y < h; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = '#16213e'; g.textBaseline = 'middle'; g.font = `900 italic ${size}px 'DejaVu Sans', Inter, sans-serif`; g.textAlign = 'left';
  lines.forEach((l, i) => { let fs = size; g.font = `900 italic ${fs}px 'DejaVu Sans', Inter, sans-serif`; let tw = 0; const meas = () => { tw = 0; for (const ch of l) tw += g.measureText(ch).width * 0.97; }; meas(); while (tw > w * 0.86 && fs > 20) { fs -= 4; g.font = `900 italic ${fs}px 'DejaVu Sans', Inter, sans-serif`; meas(); } let x = (w - tw) / 2; const y = h * (i + 1) / (lines.length + 1);
    for (const ch of l) { g.save(); g.translate(x, y + (r() - 0.5) * 7); g.rotate((r() - 0.5) * 0.12); g.fillText(ch, 0, 0); g.restore(); x += g.measureText(ch).width * 0.97; }
    SIGN_TEXT.push(l); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const noteTex = handTex(["DON'T BE", 'LATE'], 512, 400, 118);

// ---------- the clock tower (replaces the stock one) ----------
tower.visible = false;
const TWR = new THREE.Group(); TWR.position.set(0, 0, -30); town.add(TWR);
let FLOORB, SWALLS; const FY = 31.3; /* crank-room floor height */
{ const st = '#e6d7b0', st2 = '#cdbb90', wood = '#8a5a34';
  box(11, 1, 11, st2, 0, 0.5, 0, TWR, { sharp: true }); box(9, 22, 9, st, 0, 12, 0, TWR, { sharp: true });
  for (const y of [5, 9, 20.6]) box(9.5, 0.45, 9.5, st2, 0, y, 0, TWR, { sharp: true });
  box(10, 0.6, 10, st2, 0, 22.8, 0, TWR, { sharp: true });
  for (const [x, z] of [[-4.3, -4.3], [4.3, -4.3], [-4.3, 4.3], [4.3, 4.3]]) box(1, 5, 1, st, x, 25.6, z, TWR, { sharp: true });
  box(10.4, 0.6, 10.4, '#b5651d', 0, 28.4, 0, TWR, { sharp: true });
  { const cb = new THREE.Mesh(new THREE.CylinderGeometry(11.7, 7.35, 2.2, 4), mat(st2)); cb.rotation.y = Math.PI / 4; cb.position.y = 29.8; cb.castShadow = true; TWR.add(cb); }
  FLOORB = box(16.8, 0.6, 16.8, st2, 0, FY - 0.3, 0, TWR, { sharp: true });
  const wm = '#cdb98e';
  box(16.6, 14, 0.7, wm, 0, FY + 7, -8, TWR, { sharp: true }); box(0.7, 14, 16.6, wm, -8, FY + 7, 0, TWR, { sharp: true }); box(0.7, 14, 16.6, wm, 8, FY + 7, 0, TWR, { sharp: true });
  SWALLS = [box(4.2, 14, 0.7, wm, -5.9, FY + 7, 8, TWR, { sharp: true }), box(4.2, 14, 0.7, wm, 5.9, FY + 7, 8, TWR, { sharp: true })];
  for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) { box(1.2, 14.8, 1.2, '#b79f6c', x, FY + 7.2, z, TWR, { sharp: true }); }
  box(16.9, 0.5, 0.9, '#b5651d', 0, FY + 14.4, -8, TWR, { sharp: true }); box(0.9, 0.5, 16.9, '#b5651d', -8, FY + 14.4, 0, TWR, { sharp: true }); box(0.9, 0.5, 16.9, '#b5651d', 8, FY + 14.4, 0, TWR, { sharp: true });
  box(16.9, 0.5, 0.9, '#b5651d', 0, FY + 14.4, 8, TWR, { sharp: true });
  /* door at the foot of the tower, clock, digital sign */
  box(2.8, 4.3, 0.4, '#5a3a22', 0, 2.2, 4.55, TWR); box(3.4, 0.4, 0.5, '#9d8860', 0, 4.5, 4.55, TWR);
  const frame = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 0.35, 40), mat('#3a2a1a')); frame.rotation.x = Math.PI / 2; frame.position.set(0, 16.2, 4.6); TWR.add(frame);
  box(5.6, 2.3, 0.35, '#1a1a1a', 0, 11.2, 4.62, TWR);
}
const clockFace = new THREE.Mesh(new THREE.CircleGeometry(3.0, 40), new THREE.MeshStandardMaterial({ map: clockTex(2, 59), emissive: 0xfff2c0, emissiveMap: clockTex(2, 59), emissiveIntensity: 0.35 })); clockFace.position.set(0, 16.2, 4.8); TWR.add(clockFace);
const digSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.95), new THREE.MeshStandardMaterial({ map: digTex('2:59'), emissive: 0xffffff, emissiveMap: digTex('2:59'), emissiveIntensity: 0.9 })); digSign.position.set(0, 11.2, 4.82); TWR.add(digSign);
function setClock(h, m, dig) { const tx = clockTex(h, m); clockFace.material.map = tx; clockFace.material.emissiveMap = tx; const dt = digTex(dig); digSign.material.map = dt; digSign.material.emissiveMap = dt; }
/* bells in the belfry (seen from outside through the open arches) and a shared bell maker */
function mkBell(s = 1) { const g = new THREE.Group(); const m = mat('#d6a21e', { metalness: 0.6, roughness: 0.35 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.38 * s, 1.0 * s, 1.5 * s, 20), m); b.position.y = -0.75 * s; b.castShadow = true; g.add(b);
  const l = new THREE.Mesh(new THREE.TorusGeometry(0.95 * s, 0.1 * s, 8, 24), m); l.rotation.x = Math.PI / 2; l.position.y = -1.5 * s; g.add(l);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 10, 8), mat('#5a4a3a')); cl.position.y = -1.6 * s; g.add(cl);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.3 * s, 10, 8), m); g.add(top); return g; }
for (const x of [-2.4, 0, 2.4]) { const b = mkBell(0.95); b.position.set(x, 27.4, 0); TWR.add(b); }
box(8.6, 0.35, 0.5, '#6b4a2b', 0, 27.6, 0, TWR);
/* the crank: a capstan taller than a house, with long push bars; the chain climbs out of the open roof */
const CZ = -1.5; /* capstan z in tower space */
const CX = -2.0; const cap = new THREE.Group(); cap.position.set(CX, FY, CZ); TWR.add(cap);
{ const iron = '#3d3a44', brass = '#c79a2e';
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.3, 1.2, 28), mat(iron, { metalness: 0.5, roughness: 0.45 })); hub.position.y = 0.6; cap.add(hub);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 9.0, 28), mat('#6e5436', { roughness: 0.8 })); drum.position.y = 5.2; cap.add(drum);
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.12, 6, 28), mat(iron, { metalness: 0.5 })); r.rotation.x = Math.PI / 2; r.position.y = 1.8 + i * 1.5; cap.add(r); }
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.6, 32), mat(brass, { metalness: 0.6, roughness: 0.4 })); plate.position.y = 9.9; cap.add(plate);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; box(0.5, 0.6, 0.7, brass, Math.sin(a) * 2.7, 9.9, Math.cos(a) * 2.7, cap, { sharp: true }).rotation.y = a; }
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.5, 0.9, 20), mat(iron, { metalness: 0.5 })); cone.position.y = 10.6; cap.add(cone);
}
const bars = new THREE.Group(); bars.position.y = 0.9; cap.add(bars);
{ box(8.4, 0.34, 0.34, '#7a5230', 0, 0, 0, bars, { sharp: true }); box(0.34, 0.34, 8.4, '#7a5230', 0, 0, 0, bars, { sharp: true });
  for (const [x, z] of [[4.2, 0], [-4.2, 0], [0, 4.2], [0, -4.2]]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat('#5a3a1a')); k.position.set(x, 0, z); bars.add(k); } }
/* worn circular path on the floor */
{ const ring = new THREE.Mesh(new THREE.RingGeometry(2.8, 4.0, 48), new THREE.MeshStandardMaterial({ color: '#8a7a5c', roughness: 1 })); ring.rotation.x = -Math.PI / 2; ring.position.set(CX, FY + 0.03, CZ); TWR.add(ring); }
/* the wall of names (north wall of the room) */
const NAMES = ['ABE', 'ADA', 'ALF', 'AMY', 'ANN', 'ARI', 'BEA', 'BEN', 'BET', 'BOB', 'CAL', 'CAM', 'CAT', 'CEL', 'DAN', 'DEB', 'DOT', 'DUB', 'EDA', 'EDD', 'ELI', 'ELL', 'EMA', 'EVA', 'EZRA', 'FAY', 'FRED', 'GUS', 'GIL', 'HAL', 'HANK', 'HEDY', 'IDA', 'IAN', 'IRA', 'IVY', 'JAN', 'JED', 'JOE', 'JUNE', 'KAY', 'KIT', 'LEO', 'LIZ', 'LOU', 'LYLE', 'MAE', 'MAX', 'MEG', 'MIA', 'MOE', 'NAN', 'NED', 'NELL', 'NOA', 'OLA', 'OLLIE', 'OTTO', 'PAM', 'PAT', 'PEG', 'PETE', 'QUIN', 'RAE', 'RAY', 'REX', 'ROY', 'RUBY', 'RUTH', 'SAL', 'SID', 'SUE', 'TAB', 'TED', 'TESS', 'TIM', 'TOBY', 'UMA', 'VAL', 'VERA', 'VIC', 'WES', 'WILL', 'WYN', 'XAV', 'YORK', 'ZED', 'ZOE', 'ABBY', 'ALBA', 'ANDY', 'BERT', 'BRAD', 'CARL', 'CLEO', 'COLE', 'DALE', 'DIANA', 'DREW', 'ELSA', 'ERIC', 'FINN', 'FLO', 'GABE', 'GINA', 'GRACE', 'HUGO', 'ISLA', 'JACK', 'JILL', 'JOAN', 'KARL', 'KATE', 'LANA', 'LARS', 'LUKE', 'LUCY', 'MARK', 'MILA', 'NINA', 'NORA', 'OWEN', 'PAUL', 'PIA', 'RITA', 'ROSA', 'SARA', 'SETH', 'TARA', 'TINA', 'UNA', 'VERN', 'WANDA', 'ZACK', 'ZINA'];
const NW = 15, NH = 12.3, NROWS = 30, NCOLS = 6; /* wall metres, rows, columns; last column holds SAM and THEO as separate plaques */
const wallBase = FY + 0.2; const rowY = k => wallBase + NH - (k + 0.5) * (NH / NROWS), colX = c => -NW / 2 + (c + 0.5) * (NW / NCOLS);
{ const cw = 2048, ch = Math.round(2048 * NH / NW); const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); const r = rng(291);
  g.fillStyle = '#7a5230'; g.fillRect(0, 0, cw, ch); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${40 + r() * 40},${20 + r() * 20},10,0.14)`; g.fillRect(i * cw / 40, 0, 3, ch); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 40px Inter';
  const pool = NAMES.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  let n = 0; for (let col = 0; col < NCOLS; col++) for (let k = 0; k < NROWS; k++) { if (col === NCOLS - 1 && k >= NROWS - 2) continue; const nm = pool[n++ % pool.length]; const x = (col + 0.5) / NCOLS * cw, y = (k + 0.5) / NROWS * ch;
    g.fillStyle = 'rgba(255,225,170,0.6)'; g.fillText(nm, x + 1.5, y + 2); g.fillStyle = '#2a170a'; g.fillText(nm, x, y); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(NW, NH), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, emissive: 0x2a1608, emissiveMap: t, emissiveIntensity: 0.35 })); wall.position.set(0, wallBase + NH / 2, -7.62); TWR.add(wall);
  const plaque = (txt, k) => { const pc = document.createElement('canvas'); pc.width = 640; pc.height = 160; const q = pc.getContext('2d'); q.fillStyle = '#7a5230'; q.fillRect(0, 0, 640, 160); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 118px Inter';
    q.fillStyle = 'rgba(255,225,170,0.8)'; q.fillText(txt, 322, 84); q.fillStyle = '#2a170a'; q.fillText(txt, 320, 80); SIGN_TEXT.push(txt);
    const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.9, emissive: 0x4a2a10, emissiveMap: pt, emissiveIntensity: 0.5 })); m.position.set(colX(NCOLS - 1), rowY(k), -7.6); TWR.add(m); return m; };
  plaque('SAM', NROWS - 2); plaque('THEO', NROWS - 1); }
/* the doorway in the east wall of the crank room */
const crankDoor = new THREE.Group(); { box(0.5, 3.8, 2.2, '#2a1a0e', 7.7, FY + 1.9, 3.0, TWR); const leaf = box(0.14, 3.4, 1.9, '#6b4a2b', 0, 1.7, 0.95, crankDoor); crankDoor.position.set(7.2, FY, 2.05); crankDoor.rotation.y = -1.45; TWR.add(crankDoor); }
for (const [x, z] of [[-6.9, -6.9], [6.9, -6.9]]) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb347', emissiveIntensity: 1.6 })); lamp.position.set(x, FY + 4.5, z); TWR.add(lamp); }
/* hills on the far horizon, so the sun can rise from behind them */
{ const hm = mat('#2e4a34', { roughness: 1 }); for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), hm); h.scale.set(75, 24 + (i % 3) * 3, 40); h.position.set(-320 + i * 80, -1, 245 + (i % 2) * 22); town.add(h); } }
/* the chain: instanced links on a curve from the crank drum over the sky to the sun */
const CHN = 100; const chainM = new THREE.InstancedMesh(new THREE.TorusGeometry(0.34, 0.1, 8, 14), mat('#d8c28a', { metalness: 0.7, roughness: 0.35, emissive: '#6a5320', emissiveIntensity: 0.6 }), CHN); chainM.frustumCulled = false; chainM.castShadow = false; scene.add(chainM); chainM.visible = false;
const P0 = Vv(CX, FY + 10.9, -30 + CZ), CC = Vv(0, 118, -22); let CHAINSUN = Vv(0, -30, 250);
const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _cs = new THREE.Vector3(), _cp = new THREE.Vector3(), _ct = new THREE.Vector3(), _qa = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
function bez(u, S, out) { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return out.set(a * P0.x + b * CC.x + c * S.x, a * P0.y + b * CC.y + c * S.y, a * P0.z + b * CC.z + c * S.z); }
function chainAt(S) { /* spread links along the curve by arc length, small near the crank and growing with distance */
  const N = 400, pts = [], cum = [0]; for (let i = 0; i <= N; i++) { pts.push(bez(i / N, S, new THREE.Vector3())); if (i) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1])); }
  const base = []; let sum = 0; for (let i = 0; i < CHN; i++) { base.push(Math.pow(1.03, i)); sum += base[i]; } const g = cum[N] / sum; let s0 = 0, j = 0;
  for (let i = 0; i < CHN; i++) { const L = base[i] * g, sm_ = s0 + L / 2; s0 += L; while (j < N - 1 && cum[j + 1] < sm_) j++; const f = (sm_ - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]);
    _cp.lerpVectors(pts[j], pts[j + 1], f); _ct.subVectors(pts[j + 1], pts[j]).normalize(); _qa.setFromUnitVectors(_up, _ct); _cq.setFromAxisAngle(_ct, (i % 2) * Math.PI / 2); _cq.multiply(_qa);
    const s = Math.max(L * 1.05, 0.5); _cs.set(Math.max(s * 0.9, 0.42), s * 1.45, Math.max(s * 0.9, 0.42)); _cm.compose(_cp, _cq, _cs); chainM.setMatrixAt(i, _cm); }
  chainM.instanceMatrix.needsUpdate = true; }
