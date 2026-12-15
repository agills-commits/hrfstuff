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
// ---------- lighting states, frame hooks ----------
const roomL = new THREE.PointLight(0xffc880, 0, 45, 2); scene.add(roomL);
const lampL = new THREE.PointLight(0xffb060, 0, 25, 2); scene.add(lampL);
const RZ = z => z - 30; /* tower-space z to world z */
const Col = c => new THREE.Color(c);
function nightT(f = [0, 0, 0]) { setTOD('night', Vv(...f)); hemi.intensity = 1.55; hemi.color.set(0x9fb0ee); sun.intensity = 1.1; }
function goldT(k, f = [0, 0, -30]) { /* 0 = night, 1 = gold morning */
  nightT(f); const e = (a, b) => Col(a).lerp(Col(b), k);
  skyMat.uniforms.top.value.copy(e(0x0a1236, 0xff9f43)); skyMat.uniforms.bot.value.copy(e(0x2b3f8f, 0xffdc92));
  hemi.color.copy(e(0x9fb0ee, 0xffe6b8)); hemi.groundColor.copy(e(0x2a3050, 0x8a7a50)); hemi.intensity = lerp(1.55, 1.9, k);
  sun.color.copy(e(0xb8c8ff, 0xffc27a)); sun.intensity = lerp(1.1, 2.6, k); scene.fog.color.copy(e(0x18204a, 0xf4bb7a));
  sun.position.set(f[0], 60, f[2] + 150); sun.target.position.set(f[0], 0, f[2]); stars.visible = k < 0.35; moon.visible = k < 0.2; }
function dayT(f = [0, 0, 0]) { setTOD('morning', Vv(...f)); skyMat.uniforms.top.value.set(0x6fb4ff); skyMat.uniforms.bot.value.set(0xffe2a8); hemi.intensity = 1.7; sun.position.set(f[0] + 20, 55, f[2] + 90); sun.intensity = 2.5; }
function roomT(oz, f, lamp = 1, cool = 1) { setTOD('interior', Vv(f[0], f[1], f[2] + oz)); hemi.intensity = 0.8; hemi.color.set(0xa7b5ea); hemi.groundColor.set(0x6a5a4a); sun.intensity = 0.35; skyMat.uniforms.top.value.set(0x0a1236); skyMat.uniforms.bot.value.set(0x2b3f8f);
  roomL.color.set(0xb5c5ff); roomL.position.set(f[0], 2.8, f[2] + oz); roomL.intensity = 18 * cool; lampL.color.set(0xffb060); lampL.position.set(-0.95, 1.5, -3.3 + oz); lampL.intensity = 16 * lamp; }
function morningRoom(oz, f) { setTOD('interior', Vv(f[0], f[1], f[2] + oz)); hemi.intensity = 1.5; hemi.color.set(0xfff0d0); hemi.groundColor.set(0x8a7a60); sun.intensity = 1.2; sun.color.set(0xffd9a0); sun.position.set(2, 8, -2 + oz); sun.target.position.set(0, 0, oz);
  roomL.color.set(0xffe2b0); roomL.position.set(f[0], 2.8, f[2] + oz); roomL.intensity = 14; lampL.intensity = 0; }
function frameReset(t) { REVV.visible = false; FLOORB.scale.z = 1; FLOORB.position.z = 0; SWALLS.forEach(w => w.visible = true); roomL.intensity = 0; lampL.intensity = 0; chainM.visible = false; SUNON = false; HANDHELD = 1; noteHeld.visible = false; MD.set(-0.35, 0.42, -0.85).normalize(); for (const a of alarms) a.visible = false; noteM.visible = false; setClock(2, 59, '2:59'); setBedDig('2:59'); bars.rotation.y = 0.4; crankDoor.rotation.y = -1.45; pillow.position.set(-2.4, 0.78, -3.4); pillow.rotation.set(0, 0, 0); FLASH = 0;
  for (const b of BF.userData.bells) { b.rotation.set(0, 0, 0); } bfDoor.rotation.y = 0; doorGlow.visible = false; }
function afterShot(t) {
  camera.updateMatrixWorld(); moon.position.copy(camera.position).addScaledVector(MD, 1100); moon.scale.setScalar(1.7);
  sunDisk.visible = SUNON; if (SUNON) { sunDisk.position.copy(SUNPOS); sunDisk.scale.setScalar(0.8); sunDisk.material.color.set(0xffe29a); }
  if (chainM.visible) chainAt(CHAINSUN); }

// ---------- the town folk (unnamed crowd characters) ----------
const FOLK = [[-5, -9, 0], [-2, -6.5, 1], [3.5, -10, 0], [6.5, -7.5, 1], [-8, -12.5, 0], [1.5, -13.5, 1], [9, -11, 0], [-10.5, -8, 1]];
function folk(ht, n, frozen = false, base = 0) { /* people strolling across the plaza, or standing frozen mid-step */
  for (let i = 0; i < n; i++) { const c = crowd[base + i], [x, z, d] = FOLK[i]; const dir = d ? -1 : 1; const px = frozen ? x : x + dir * ((ht * 1.0 + i * 1.7) % 9 - 4.5) * 0 + dir * ht * 1.1;
    c.at(px, 0, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); c.g.scale.setScalar(1); if (frozen) { frozenPose(c, i); c.setExpr(i % 2 ? 'smile' : 'nervous'); } else { walk(c, ht * 3.2 + i, 0.5); c.setExpr(i % 3 ? 'smile' : 'deadpan'); } } }
function hookScene(ht) { nightT([0, 0, -10]); setClock(ht < 0.9 ? 2 : 4, ht < 0.9 ? 59 : 0, ht < 0.9 ? '2:59' : '4:00'); folk(ht, 6);
  if (ht >= 0.9) { fx.sparkles(0.9, Vv(0, 11.2, -25), { size: 5, color: '#ffe08a', n: 18 }); fx.rings(0.9, Vv(0, 11.2, -25), { size: 5, color: '#ffe08a', n: 2 }); }
  const k = clamp(ht / 2.86); CT([0, 4.5, 14 - 4 * k], [0, 4.5, 14 - 4 * k], [0, 6.3, -25], [0, 6.3, -25], 0, 48); }
const SHOTS = [], PUNCH = [];
const S1 = [
  /* 1. hook + "In this town, there is no three o'clock" 0-2.86 */
  { s: 0, e: 2.86, f(lt, u, t) { HANDHELD = 0; hookScene(t); } },
  /* 2. "Every clock jumps from two fifty-nine" 2.86-4.72: the digital sign reads 2:59 */
  { s: 2.86, e: 4.72, f(lt, u, t) { nightT([0, 0, -10]); setClock(2, 59, '2:59'); folk(t, 4); CT([0, 7.5, -5], [0, 8.2, -8], [0, 9.9, -25], [0, 10.2, -25], u, 38); } },
  /* 3. "straight to four" 4.72-6.49: the sign and the clock jump to 4:00 */
  { s: 4.72, e: 6.49, f(lt, u, t) { nightT([0, 0, -10]); const j = t >= 5.62; setClock(j ? 4 : 2, j ? 0 : 59, j ? '4:00' : '2:59'); if (j) { fx.sparkles(5.62, Vv(0, 11.2, -25), { size: 5, color: '#ffe08a', n: 18 }); fx.rings(5.62, Vv(0, 13.5, -25), { size: 7, color: '#ffe08a', n: 2 }); fx.flash(5.62, Vv(0, 13.5, -25), { size: 5, color: '#ffe9a8' }); }
      CT([0, 3.5, 0], [0, 3.8, -2], [0, 9.4, -25], [0, 9.6, -25], u, 52); } },
  /* 4. "Nobody remembers that hour" 6.49-8.58: townsfolk stroll under the clock */
  { s: 6.49, e: 8.58, f(lt, u, t) { nightT([0, 0, -10]); setClock(4, 0, '4:00'); folk(t, 7); CT([-9, 3.5, 12], [-4, 3.5, 12], [0, 8, -22], [0, 8, -22], u, 50); } },
  /* 5. "Nobody even talks about it" 8.58-10.43: two neighbours at the plaza, one points up at the clock, the other shrugs */
  { s: 8.58, e: 10.43, f(lt, u, t) { nightT([0, 0, -10]); setClock(4, 0, '4:00'); const a = crowd[0], b = crowd[1];
      a.at(-0.9, 0, -8, 0.8); b.at(0.9, 0, -8, -0.8); const p = ease(LT(t, 8.9, 9.3)), q = ease(LT(t, 9.4, 9.8));
      a.armR.rotation.set(-1.4 * p, 0, 0.5 * p); a.setExpr(p > 0.5 ? 'smile' : 'deadpan'); b.setExpr(q > 0.5 ? 'deadpan' : 'smile'); b.armL.rotation.z = -0.9 * q; b.armR.rotation.z = 0.9 * q; b.headG.rotation.z = 0.2 * q; idle(a, t, 0.8); idle(b, t, 0.8, 2);
      folk(t, 3, false, 2); CT([-2.5, 1.7, 1.0], [-1.6, 1.8, 0.2], [0, 1.4, -8], [0, 1.3, -8], u, 34); } },
  /* 6. "There's only one rule." 10.43-12.20: Theo hurries along the plaza edge, the clock reads 2:55 */
  { s: 10.43, e: 12.2, f(lt, u, t) { nightT([6, 0, -6]); setClock(2, 55, '2:55'); const d = (t - 10.43); pT(theo, 7.6, 0, -10 + d * 4.4, 0.0); theo.setExpr('nervous'); walk(theo, d * 11, 0.9); theo.armL.rotation.x *= 1.4; theo.armR.rotation.x *= 1.4;
      CT([4.8, 1.3, 3.2], [5.0, 1.3, 2.8], [7.6, 1.1, -6], [7.6, 1.1, -4.0], u, 44); } },
  /* 7. "Be in bed before three." 12.20-13.87: bedroom, Theo dives into bed, the bedside clock reads 2:58 */
  { s: 12.2, e: 13.87, f(lt, u, t) { roomT(BZ, [-1.5, 0, -2]); setBedDig('2:58'); const k = ease(LT(t, 12.35, 13.0)); theo.g.rotation.order = 'YXZ';
      pB(theo, lerp(-1.1, -2.4, k), lerp(0, 0.82, k), lerp(-1.2, -1.95, k), 0); theo.g.rotation.x = lerp(0, -Math.PI / 2, k); theo.setExpr(k > 0.9 ? 'sleep' : 'nervous');
      CB([-0.3, 2.8, 1.6], [-0.4, 2.7, 1.5], [-1.9, 0.7, -1.7], [-2.1, 0.6, -1.9], u, 52); } },
];
// ---------- shots 8 onward: Theo's room, the freeze ----------
const noteHeld = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x332a18, emissiveMap: noteTex, emissiveIntensity: 0.5 })); noteHeld.visible = false; specials.push(noteHeld);
function holdNote(c, side, lx = 0, ly = 0.12, lz = 0.12) { c.hold(noteHeld, side); noteHeld.visible = true; noteHeld.userData.free = true; c.g.updateMatrixWorld(true); const hand = side === 'R' ? c.handR : c.handL, wp = new THREE.Vector3(); hand.getWorldPosition(wp); wp.add(new THREE.Vector3(lx, ly, lz)); noteHeld.position.copy(hand.worldToLocal(wp)); const q = new THREE.Quaternion(); noteHeld.parent.getWorldQuaternion(q); noteHeld.quaternion.copy(q.invert().multiply(camera.quaternion)); noteHeld.scale.setScalar(1 / (c.sc || 1)); }
const alarmCol = i => i < 5 ? { x: 0.25 + i * 0.5, z: -1.0 } : { x: 0.5 + (i - 5) * 0.5, z: -0.4 };
function placeAlarms(t, t0, step, ring = 0) { alarms.forEach((a, i) => { const p = alarmCol(i), tt = t0 + i * step, k = LT(t, tt, tt + 0.25); if (k <= 0) return; a.visible = true; const sq = easeOutBack(k, 2.2); a.position.set(p.x, 0.84 + (1 - sq) * 0.25, p.z); a.scale.setScalar(0.85 * (0.4 + 0.6 * sq)); a.rotation.z = ring ? Math.sin(t * 38 + i) * 0.09 : 0; a.rotation.y = 0; }); }
const S2 = [
  /* 8. "I'm Theo, and I'm" 13.87-15.32 */
  { s: 13.87, e: 15.32, f(lt, u, t) { roomT(BZ, [-1.0, 0, -2]); setBedDig('2:58'); pB(theo, -0.95, 0, -1.7, 0.45); theo.setExpr('deadpan'); theo.headG.rotation.z = 0.12; theo.headG.rotation.x = 0.18; theo.armR.rotation.set(-1.7, 0, 0.3); theo.armL.rotation.z = -0.1; idle(theo, t, 1);
      CB([0.3, 1.5, 1.7], [0.0, 1.5, 1.3], [-0.95, 1.1, -1.7], [-0.95, 1.1, -1.7], u, 38); } },
  /* 9. "the tiredest kid in school" 15.32-17.38: asleep at the school desk */
  { s: 15.32, e: 17.38, f(lt, u, t) { roomT(BZ, [14, 0, 0], 0.2, 1.6); pB(theo, 14, 0.27, 0.45, Math.PI); sit(theo); theo.hips.position.y = 0.45; theo.setExpr('sleep'); theo.headG.rotation.x = 0.55 + 0.05 * Math.sin(t * 2.2); theo.armL.rotation.set(-1.3, 0, 0.3); theo.armR.rotation.set(-1.3, 0, -0.3);
      fx.pop(16.0, 'ZZZ', Vv(14.5, 1.9, 0.45 + BZ), { size: 0.7, side: 1 }); CB([15.0, 1.7, -3.0], [14.6, 1.6, -2.6], [14, 1.0, 0.4], [14, 1.0, 0.4], u, 42); } },
  /* 10. "Every morning, my boots are muddy" 17.38-20.16 */
  { s: 17.38, e: 20.16, f(lt, u, t) { DOF = 0; morningRoom(BZ, [-1.2, 0, -2.3]); pB(theo, -1.75, 0.2, -2.3, Math.PI / 2); sit(theo); theo.hips.position.y = 0.58; theo.setExpr('deadpan'); theo.headG.rotation.x = 0.3; theo.armL.rotation.set(-0.3, 0, 0.1); theo.armR.rotation.set(-0.3, 0, -0.1); idle(theo, t, 0.5);
      CB([1.9, 1.8, 0.2], [1.5, 1.6, -0.3], [-1.2, 0.45, -2.4], [-1.2, 0.55, -2.4], u, 52); } },
  /* 11. "My hands smell like rust" 20.16-22.09 */
  { s: 20.16, e: 22.09, f(lt, u, t) { morningRoom(BZ, [0.8, 0, 1]); pB(theo, 0.8, 0, 0.8, 0.0); const k = ease(LT(t, 20.25, 20.75)); theo.setExpr(k > 0.5 ? 'nervous' : 'deadpan');
      theo.armL.rotation.set(-2.0 * k, 0, 0.5 * k); theo.armR.rotation.set(-2.0 * k, 0, -0.5 * k); theo.headG.rotation.x = 0.25 * k; idle(theo, t, 0.5);
      fx.smell(20.64, Vv(0.8, 1.6, 1.25 + BZ), { color: '#c0623a', dur: 1.5, size: 0.6 }); CB([0.8, 1.45, 3.2], [0.8, 1.5, 2.8], [0.8, 1.1, 0.8], [0.8, 1.1, 0.8], u, 38); } },
  /* 12. "And under my pillow" 22.09-23.76: he lifts the pillow */
  { s: 22.09, e: 23.76, f(lt, u, t) { roomT(BZ, [-2.8, 0, -3.0]); const k = ease(LT(t, 22.5, 23.2)); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('deadpan'); theo.hips.rotation.x = 0.5 * k; theo.armR.rotation.set(-1.45 * k, 0, 0); theo.armL.rotation.set(-1.45 * k, 0, 0); theo.headG.rotation.x = 0.1 * k;
      pillow.position.set(-2.4 - 1.5 * k, 0.78 + 0.25 * k, -3.4); pillow.rotation.z = -0.7 * k; noteM.visible = true; noteM.position.set(-2.4, 0.67, -3.35); noteM.rotation.set(-Math.PI / 2, 0, 0.1);
      CB([-0.4, 1.8, -0.9], [-0.6, 1.8, -1.0], [-3.0, 0.9, -3.4], [-3.0, 0.9, -3.4], u, 48); } },
  /* 13. "there's a note in my own handwriting" 23.76-25.62: the note, close */
  { s: 23.76, e: 25.62, f(lt, u, t) { roomT(BZ, [-2.4, 0, -3.2], 1.2); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('nervous'); theo.hips.rotation.x = 0.5; theo.armR.rotation.set(-1.45, 0, 0); theo.armL.rotation.set(-1.45, 0, 0); theo.headG.rotation.x = 0.2;
      pillow.position.set(-3.9, 1.03, -3.4); pillow.rotation.set(0, 0, -0.7); noteM.visible = true; noteM.position.set(-2.4, 0.67, -3.35); noteM.rotation.set(-Math.PI / 2, 0, 0.1);
      CB([-2.4, 2.9, -0.9], [-2.4, 2.7, -1.2], [-2.4, 0.4, -3.4], [-2.4, 0.4, -3.4], u, 42); } },
  /* 14. "It always says, Don't be late." 25.62-28.16: he holds the note up in front of his face */
  { s: 25.62, e: 28.16, f(lt, u, t) { roomT(BZ, [-0.5, 0, -1.2], 0.6, 1.4); CB([-0.4, 1.6, 1.5], [-0.4, 1.6, 1.3], [-0.25, 1.42, -1.2], [-0.25, 1.42, -1.2], u, 46);
      pB(theo, -0.5, 0, -1.2, 0.0); theo.setExpr('deadpan'); const k = ease(LT(t, 25.7, 26.2)); theo.armR.rotation.set(-2.3 * k, 0, -0.5 * k); theo.armL.rotation.z = -0.15; theo.headG.rotation.z = -0.08 + Math.sin(t * 1.4) * 0.03; holdNote(theo, 'R', 0, 0.27, 0.12); } },
  /* 15. "Late for what?" 28.16-28.95 */
  { s: 28.16, e: 28.95, f(lt, u, t) { roomT(BZ, [-0.5, 0, -1.2], 0.6, 1.4); CB([-0.6, 1.5, 1.8], [-0.55, 1.5, 1.6], [-0.5, 1.3, -1.2], [-0.5, 1.32, -1.2], u, 38);
      pB(theo, -0.5, 0, -1.2, 0.0); theo.setExpr('nervous'); const k = ease(LT(t, 28.2, 28.5)); theo.armR.rotation.set(-2.3 + 2.3 * k, 0, -0.5 + 1.5 * k); theo.armL.rotation.set(0, 0, -1.0 * k); theo.headG.rotation.z = 0.22 * k; theo.headG.rotation.x = -0.1; holdNote(theo, 'R', 0, 0.27, 0.12); } },
  /* 16. "Last night, my friend Ava and I set" 28.95-31.42 */
  { s: 28.95, e: 31.42, f(lt, u, t) { roomT(BZ, [1.25, 0, -0.5], 1.0, 1.3); placeAlarms(t, 29.6, 0.2); pB(theo, 0.15, 0, -1.8, 0.2); pB(ava, 2.35, 0, -1.8, -0.2); theo.setExpr('smile'); ava.setExpr('happy');
      const w = Math.sin(t * 5); theo.armL.rotation.set(-0.9 + 0.2 * w, 0, 0.2); ava.armR.rotation.set(-0.9 - 0.2 * w, 0, -0.2); idle(theo, t, 1); idle(ava, t, 1, 2);
      CB([1.25, 1.6, 3.7], [1.25, 1.55, 3.2], [1.25, 0.75, -1.0], [1.25, 0.75, -1.0], u, 58); } },
  /* 17. "nine alarms" 31.42-33.18: all nine clocks ring */
  { s: 31.42, e: 33.18, f(lt, u, t) { roomT(BZ, [1.25, 0, -0.5], 1.0, 1.3); placeAlarms(t, 0, 0, 1); pB(theo, 0.15, 0, -1.8, 0.2); pB(ava, 2.35, 0, -1.8, -0.2); theo.setExpr('smile'); ava.setExpr('happy'); idle(theo, t, 1); idle(ava, t, 1, 2);
      fx.sound(31.75, 'RING!', Vv(1.25, 1.55, -0.7 + BZ), { size: 0.9 }); fx.sparkles(31.75, Vv(1.25, 1.3, -0.7 + BZ), { size: 1.2, color: '#ffe08a', n: 16 });
      CB([1.25, 1.4, 2.7], [1.25, 1.3, 2.3], [1.25, 0.7, -0.8], [1.25, 0.7, -0.8], u, 58); } },
  /* 18. "At two fifty-nine," 33.18-34.54: the bedside clock */
  { s: 33.18, e: 34.54, f(lt, u, t) { roomT(BZ, [-1.0, 0, -3.3], 1.4, 0.6); setBedDig('2:59'); pB(theo, -2.4, 0.82, -1.95, 0); theo.g.rotation.order = 'YXZ'; theo.g.rotation.x = -Math.PI / 2; theo.setExpr('deadpan');
      CB([-0.2, 1.25, -1.4], [-0.5, 1.2, -1.9], [-0.95, 0.85, -3.3], [-0.95, 0.85, -3.3], u, 38); } },
  /* 19. "I pinched my arm, hard." 34.54-37.11 */
  { s: 34.54, e: 37.11, f(lt, u, t) { roomT(BZ, [-1.0, 0, -1.5], 0.6, 1.4); pB(theo, -1.0, 0, -1.5, 0.0); const k = ease(LT(t, 34.7, 35.2)), hurt = t > 35.68; theo.setExpr(hurt ? 'strain' : 'nervous');
      theo.armL.rotation.set(-1.2 * k, 0, 0.5 * k); theo.armR.rotation.set(-1.15 * k, 0, -0.65 * k); theo.headG.rotation.x = 0.15 * k; theo.headG.rotation.z = hurt ? 0.15 : 0; theo.hips.rotation.x = hurt ? 0.12 : 0;
      fx.pop(35.68, 'OW!', Vv(-0.3, 1.9, -1.5 + BZ), { size: 0.7, side: 1 }); CB([0.5, 1.45, 1.3], [0.2, 1.45, 1.1], [-0.95, 1.2, -1.5], [-0.95, 1.2, -1.5], u, 38); } },
];
// ---------- the freeze ----------
const STREET = [[-3.4, 46, 0], [3.5, 49, 1], [-4.1, 53, 1], [2.9, 56, 0], [-3.0, 59, 0], [4.0, 62, 1], [-4.2, 65, 1], [3.1, 68, 0]];
function frozenFolk(n, base = 0, street = false) { for (let i = 0; i < n; i++) { const c = crowd[base + i], [x, z, d] = street ? STREET[i] : FOLK[i]; c.at(x, 0, z, street ? (d ? Math.PI : 0) : (d ? -Math.PI / 2 : Math.PI / 2)); c.g.scale.setScalar(1); frozenPose(c, i); c.setExpr(i % 2 ? 'smile' : 'nervous'); } }
function iceFx(t0, x = 0, z = -4) { fx.rings(t0, Vv(x, 0.3, z), { size: 16, color: '#9fd8ff', n: 3, flat: true }); }
function freezeSky(t) { nightT([0, 0, -8]); setClock(2, 59, '2:59'); }
const BIRDS = [[-6, 11, -14, 0.6], [-2, 13.5, -18, -0.3], [3, 9.5, -12, 0.9], [7, 12.5, -16, 2.3], [-9, 14, -22, 0.2], [1, 15.5, -24, 1.4], [10, 10.5, -20, -1.0], [-4, 8.8, -9, 2.9], [5, 14.8, -28, 0.5]];
const S3 = [
  /* 20. "Then, the whole town froze." 37.11-40.04 */
  { s: 37.11, e: 40.04, f(lt, u, t) { freezeSky(t); frozenFolk(7); pT(theo, 0.8, 0, 5.5, 3.3); theo.setExpr('shock'); theo.armL.rotation.z = -0.3; theo.armR.rotation.z = 0.3; idle(theo, t, 0.6);
      BIRDS.slice(0, 5).forEach((b, i) => { birds[i].visible = true; birds[i].position.set(b[0], b[1], b[2]); birds[i].rotation.set(0, b[3], 0.2); });
      iceFx(38.54, 0, -2); fx.sparkles(38.54, Vv(0, 4, -6), { size: 6, color: '#bfe8ff', n: 30, life: 1.4 });
      CT([-7, 9, 17], [-3, 5.5, 15], [0, 4.5, -10], [0, 5.5, -12], u, 56); } },
  /* 21. "Birds stopped in the air." 40.04-41.64 */
  { s: 40.04, e: 41.64, f(lt, u, t) { freezeSky(t); MD.set(0.0, 0.5, -0.86).normalize(); BIRDS.forEach((b, i) => { birds[i].visible = true; birds[i].position.set(b[0] * 0.7, b[1] * 0.75 + 1, b[2] * 0.5 - 6); birds[i].rotation.set(0, b[3], 0.25); });
      fx.sparkles(40.2, Vv(0, 9, -14), { size: 4, color: '#bfe8ff', n: 24, life: 1.2 }); CT([2.5, 1.8, 6], [0.5, 2.2, 5], [0, 9.5, -16], [-0.5, 9.5, -16], u, 56); } },
  /* 22. "The river stopped flowing." 41.64-43.80 */
  { s: 41.64, e: 43.8, f(lt, u, t) { nightT([40, 0, 18]); MD.set(-0.9, 0.35, 0.2).normalize(); CT([34.0, 1.2, 12.5], [35.2, 1.3, 14.5], [41.2, 1.5, 22], [41.5, 1.7, 22], u, 50);
      fx.sparkles(41.9, Vv(41.5, 2.2, 22), { size: 2.5, color: '#bfe8ff', n: 20, life: 1.2 }); } },
  /* 23. "Ava stopped in the middle of a yawn." 43.80-45.97 */
  { s: 43.8, e: 45.97, f(lt, u, t) { freezeSky(t); frozenFolk(3); pT(ava, -7.5, 0, -3.0, 0.4, KID); ava.setExpr('sleep'); ava.armL.rotation.z = -2.7; ava.armR.rotation.z = 2.7; ava.headG.rotation.x = -0.3; ava.hips.rotation.x = -0.1;
      fx.sparkles(44.5, Vv(-7.5, 1.7, -3.0), { size: 1.2, color: '#bfe8ff', n: 16, life: 1.2 }); CT([-6.6, 1.1, 1.4], [-7.0, 1.1, 1.0], [-7.5, 1.35, -3.0], [-7.5, 1.35, -3.0], u, 40); } },
  /* 24. "Everything stopped," 45.97-47.42: dolly down the street between frozen people */
  { s: 45.97, e: 47.42, f(lt, u, t) { freezeSky(t); frozenFolk(8, 0, true); CT([0.4, 1.7, 76], [0.2, 1.7, 68], [0, 3.5, 20], [0, 3.5, 20], u, 52); } },
  /* 25. "except me." 47.42-48.41: Theo alone, moving */
  { s: 47.42, e: 48.41, f(lt, u, t) { freezeSky(t); frozenFolk(8, 0, true); const d = (t - 47.42); pT(theo, 0.4, 0, 50.5 + d * 1.2, 0.0); theo.setExpr('nervous'); walk(theo, d * 7, 0.6); theo.headG.rotation.y = 0.35 * Math.sin(t * 3);
      CT([-0.6, 1.4, 58.2], [-0.2, 1.4, 57.2], [0.4, 1.0, 51.5], [0.4, 1.0, 51.5], u, 40); } },
];
// ---------- up the tower, the crank room ----------
const CK = CM(-30); /* camera in tower space (x, y, z), z measured from the tower centre */
const pK = (c, x, y, z, ry, s) => put(c, -30, x, y, z, ry, s);
const CR = 3.4; /* Theo's radius round the capstan */
const THETA0 = 0.93, OMEGA = 0.33;
function theta(t) { /* bar angle: still until 76.3, a fast time-lapse of the nightly routine, then the real pull */
  if (t < 74.6) return THETA0 + 0.0; if (t < 76.3) { const u = (t - 74.6) / 1.7; return THETA0 + 18.8 * Math.pow(1 - u, 1.5); }
  const s = t - 76.3, r = 0.8; return THETA0 - OMEGA * (s < r ? s * s / (2 * r) : s - r / 2); }
function crankScene(t, o = {}) { /* sets night light for the crank room and turns the bars; returns Theo's bar angle */
  goldT(o.gold || 0, [0, FY, -30]); roomL.color.set(0xffc880); roomL.position.set(0, FY + 8, -30); roomL.intensity = o.lamp === undefined ? 130 : o.lamp; lampL.color.set(0xffb060); lampL.position.set(5, FY + 3, -34); lampL.intensity = o.lamp === undefined ? 30 : o.lamp * 0.25;
  const th = theta(t); bars.rotation.y = th; return th; }
function theoAtBar(t, th, strain = 0) { /* Theo behind the bar tip, hands on the bar, walking round (decreasing angle) */
  const ph = th + 0.55 / CR; const x = CX + CR * Math.cos(ph), z = CZ - CR * Math.sin(ph); pK(theo, x, FY, z, ph);
  theo.armL.rotation.set(-1.0, 0, 0.05); theo.armR.rotation.set(-1.0, 0, -0.05); theo.hips.rotation.x = 0.18 + 0.22 * strain; theo.headG.rotation.x = -0.1; const moving = t >= 76.3 || (t >= 74.6 && t < 76.3); if (moving) walk(theo, t * 4.2, 0.45); theo.armL.rotation.x = -1.0; theo.armR.rotation.x = -1.0; return [x, z, ph]; }
const BELLS = () => BF.userData.bells;
function frontCam(P, dist, lat, y, ly, fov) { /* camera ahead of Theo along his heading, hands and face in view */
  const [x, z, ph] = P, hx = Math.sin(ph), hz = Math.cos(ph), lx = Math.cos(ph), lz = -Math.sin(ph); const cx = x + hx * dist + lx * lat, cz = z + hz * dist + lz * lat;
  CK([cx, y, cz], [cx, y, cz], [x + hx * 0.3, ly, z + hz * 0.3], [x + hx * 0.3, ly, z + hz * 0.3], 0, fov); }
const S4 = [
  /* 26. "Up the clock tower," 48.41-49.70 */
  { s: 48.41, e: 49.7, f(lt, u, t) { freezeSky(t); const k = LT(t, 48.6, 49.5); pT(theo, 0, 0, -26 + 2.2 * (1 - k), Math.PI); theo.setExpr('deadpan'); walk(theo, t * 5, 0.55); if (k >= 1) theo.g.visible = false;
      CT([-1.2, 1.0, -9.5], [-0.8, 3.0, -12], [0, 2.8, -25], [0, 19, -28], u, 52); } },
  /* 27. "past the bells," 49.70-50.92: climbing the ladder in the belfry */
  { s: 49.7, e: 50.92, f(lt, u, t) { roomT(FZ, [0, 4, 0], 0.2, 1.8); lampL.position.set(1.5, 5, 1.5 + FZ); lampL.intensity = 40; const k = ease(LT(t, 49.7, 50.8)); const ty = 0.4 + 8.0 * k; pF(theo, 3.1, ty, -0.62, Math.PI); const sw = Math.sin(t * 9) > 0; theo.armL.rotation.set(-2.6 * (sw ? 1 : 0.5), 0, 0); theo.armR.rotation.set(-2.6 * (sw ? 0.5 : 1), 0, 0); theo.legL.rotation.x = -0.7 * (sw ? 1 : 0.2); theo.legR.rotation.x = -0.7 * (sw ? 0.2 : 1);
      BELLS().forEach((b, i) => { b.rotation.z = 0.4 * (i ? -1 : 1); });
      CF([0.0, ty + 1.5, 3.4], [0.4, ty + 1.5, 3.4], [3.1, ty + 1.2, -0.6], [3.1, ty + 1.2, -0.6], u, 52); } },
  /* 28. "through a door I didn't remember." 50.92-52.91 */
  { s: 50.92, e: 52.91, f(lt, u, t) { roomT(FZ, [0, 9, -2], 0.2, 1.4); doorGlow.visible = true; lampL.position.set(0.6, 10.4, -0.4 + FZ); lampL.intensity = 40; const k = ease(LT(t, 51.2, 51.9)); bfDoor.rotation.y = 1.45 * k;
      pF(theo, -1.3, 8.6, -2.2, Math.PI + 0.2); theo.setExpr(t < 51.9 ? 'deadpan' : 'nervous'); theo.headG.rotation.y = -1.0 * ease(LT(t, 51.8, 52.2)); theo.armR.rotation.set(-1.3 * (1 - ease(LT(t, 51.8, 52.2))), 0, 0);
      BELLS().forEach((b, i) => { b.rotation.z = 0.4 * (i ? -1 : 1); });
      CF([2.6, 9.8, -1.2], [2.3, 9.8, -1.5], [-1.3, 9.7, -2.7], [-1.4, 9.7, -2.7], u, 46); } },
  /* 29. "Inside was a crank," 52.91-54.38: from the doorway */
  { s: 52.91, e: 54.38, f(lt, u, t) { const th = crankScene(t, { gold: 0 }); chainM.visible = true; SUNON = false; pK(theo, 5.4 - 0.5 * u, FY, 1.3, -Math.PI / 2 + 0.3); theo.setExpr('shock'); crankDoor.rotation.y = -1.45; walk(theo, t * 3, 0.3);
      CK([7.2, FY + 1.6, 4.9], [6.9, FY + 1.7, 4.4], [-1.0, FY + 4.5, -1.5], [-1.5, FY + 5.5, -1.5], u, 62); } },
  /* 30. "taller than a house." 54.38-55.94: low angle up the capstan */
  { s: 54.38, e: 55.94, f(lt, u, t) { crankScene(t); chainM.visible = true; pK(theo, -0.3, FY, 1.4, Math.PI * 0.9); theo.setExpr('shock'); theo.headG.rotation.x = -0.5; theo.armL.rotation.z = -0.2; theo.armR.rotation.z = 0.2; idle(theo, t, 0.4);
      CK([0.8, FY + 0.5, 3.6], [0.6, FY + 0.8, 3.2], [-1.6, FY + 5.5, -1.5], [-2.0, FY + 8.5, -1.5], u, 62); } },
  /* 31. "And a chain, going up into the sky." 55.94-58.20 */
  { s: 55.94, e: 58.2, f(lt, u, t) { crankScene(t); chainM.visible = true; CK([-1.0, FY + 1.0, 3.0], [-1.5, FY + 3, 1.0], [-2.0, FY + 10, -1.5], [-1.0, FY + 36, -8], u, 64); } },
  /* 32. "On the wall, there were names carved into the wood." 58.20-61.94: pan along the wall */
  { s: 58.2, e: 61.94, f(lt, u, t) { crankScene(t); pK(theo, -1.0, FY, -5.6, Math.PI); theo.setExpr('smile'); theo.headG.rotation.x = -0.15; theo.headG.rotation.y = 0.3 * Math.sin(t * 1.2); theo.armL.rotation.z = -0.2; theo.armR.rotation.z = 0.2; idle(theo, t, 0.4);
      CK([-6.6, FY + 4.5, 0.2], [3.2, FY + 4.5, -2.2], [-4.5, FY + 4.5, -7.6], [3.8, FY + 4.5, -7.6], u, 56); } },
  /* 33. "Hundreds of them." 61.94-63.01: pull back to show the whole wall */
  { s: 61.94, e: 63.01, f(lt, u, t) { crankScene(t); pK(theo, 4.4, FY, -4.4, Math.PI); theo.setExpr('shock'); theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; CK([1.5, FY + 4.6, 5.2], [1.5, FY + 4.0, 7.0], [0.2, FY + 6.0, -7.6], [0.2, FY + 6.0, -7.6], u, 64); } },
  /* 34. "At the bottom was my name." 63.01-64.80 */
  { s: 63.01, e: 64.8, f(lt, u, t) { crankScene(t, { lamp: 85 }); pK(theo, 4.0, FY, -6.3, Math.PI + 0.2); theo.setExpr('deadpan'); theo.headG.rotation.x = 0.25; theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; idle(theo, t, 0.4);
      CK([6.0, FY + 0.35, -3.5], [6.0, FY + 0.35, -3.9], [6.0, FY + 0.1, -7.6], [6.0, FY + 0.1, -7.6], u, 42); } },
  /* 35. "Right above it, my dad's." 64.80-66.85: tilt up to SAM */
  { s: 64.8, e: 66.85, f(lt, u, t) { crankScene(t, { lamp: 85 }); pK(theo, 4.0, FY, -6.3, Math.PI + 0.2); theo.setExpr('shock'); const k = ease(LT(t, 65.4, 66.0)); theo.armR.rotation.set(-1.0 - 0.5 * k, 0, -0.5 * k); theo.headG.rotation.x = -0.1 * k;
      CK([6.0, FY + 0.35, -3.9], [6.0, FY + 0.35, -3.9], [6.0, FY + 0.1, -7.6], [6.0, FY + 0.3, -7.6], u, 42); } },
  /* 36. "Then I understood." 66.85-68.44 */
  { s: 66.85, e: 68.44, f(lt, u, t) { crankScene(t, { lamp: 85 }); pK(theo, 4.6, FY, -5.9, -0.32); theo.setExpr(t < 67.3 ? 'deadpan' : 'shock'); theo.headG.rotation.x = -0.12 * ease(LT(t, 67.2, 67.7)); theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; idle(theo, t, 0.5);
      CK([3.5, FY + 1.75, -2.6], [3.9, FY + 1.75, -3.2], [4.6, FY + 1.3, -5.9], [4.6, FY + 1.3, -5.9], u, 36); } },
  /* 37. "The sun doesn't rise by itself." 68.44-70.72: Theo looks out over the dark town */
  { s: 68.44, e: 70.72, f(lt, u, t) { crankScene(t); chainM.visible = true; pK(theo, 1.2, FY, 4.2, 0.0); theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; theo.headG.rotation.x = -0.2; idle(theo, t, 0.5);
      CK([2.6, FY + 1.8, 0.2], [1.6, FY + 2.0, 0.6], [0.2, FY + 5.0, 14], [0.2, FY + 6.0, 20], u, 58); } },
  /* 38. "Someone has to pull it up." 70.72-72.37 */
  { s: 70.72, e: 72.37, f(lt, u, t) { const th = crankScene(t); const k = ease(LT(t, 70.9, 71.7)); const ph = THETA0 + 0.55 / CR; const w = 0.6 * (1 - k); const x = CX + CR * Math.cos(ph) + 1.5 * w, z = CZ - CR * Math.sin(ph) - 1.2 * w; pK(theo, x, FY, z, ph); theo.setExpr('deadpan');
      theo.armL.rotation.set(-1.4 * k, 0, 0.05); theo.armR.rotation.set(-1.4 * k, 0, -0.05); theo.hips.rotation.x = 0.18 * k; walk(theo, t * 4, 0.4 * (1 - k)); frontCam([x, z, ph], 2.6, -1.6, FY + 2.6, FY + 1.0, 46); } },
  /* 39. "My hands already knew the crank." 72.37-74.60: close on the hands */
  { s: 72.37, e: 74.6, f(lt, u, t) { const th = crankScene(t); const P = theoAtBar(t, th, 0); theo.setExpr('deadpan'); frontCam(P, 2.6 - 0.3 * u, -1.6, FY + 2.6, FY + 1.0, 46); } },
  /* 40. "I'd done this every night." 74.60-76.29: time-lapse of the routine */
  { s: 74.6, e: 76.29, f(lt, u, t) { const th = crankScene(t); theoAtBar(t, th, 0.3); theo.setExpr('deadpan'); const a = lerp(0.0, 0.75, u); CK([CX + 9 * Math.sin(a), FY + 9.5, CZ + 9 * Math.cos(a)], [CX + 9 * Math.sin(a), FY + 9.5, CZ + 9 * Math.cos(a)], [CX, FY + 1.0, CZ], [CX, FY + 1.0, CZ], 0, 54); } },
  /* 41. "I pulled with everything I had." 76.29-78.59 */
  { s: 76.29, e: 78.59, f(lt, u, t) { const th = crankScene(t); const P = theoAtBar(t, th, 1); theo.setExpr('strain'); fx.speedLines(76.4, null, { dur: 0.5, color: '#ffe9b0', n: 30 }); frontCam(P, 2.8, -1.7, FY + 2.6, FY + 1.0, 46); } },
];
// ---------- the reveal, the morning, the loop ----------
function pillowRest() { pillow.position.set(-2.4, 0.78, -3.58); pillow.rotation.set(0, 0, 0); noteM.visible = true; noteM.position.set(-2.4, 0.675, -3.05); noteM.rotation.set(-Math.PI / 2, 0, 0.04); }
function noteScene(t) { morningRoom(BZ, [-2.2, 0, -2.6]); pillowRest(); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('happy'); theo.hips.rotation.x = 0.3; theo.armR.rotation.set(-1.0, 0, 0.1); theo.armL.rotation.z = -0.1; theo.headG.rotation.x = 0.2; idle(theo, t, 0.6); }
const S5 = [
  /* 42. REVEAL "Far away, the sky turned gold." 78.59-81.45: wide, from behind Theo at the crank */
  { s: 78.59, e: 81.45, f(lt, u, t) { DOF = 0; const k = ease(LT(t, 78.7, 81.0)); const th = crankScene(t, { gold: k, lamp: 130 * (1 - 0.6 * k) }); chainM.visible = true; REVV.visible = true; FLOORB.scale.z = 0.5; FLOORB.position.z = -4.4; SWALLS.forEach(w => w.visible = false); SUNON = true; SUNPOS.set(0, lerp(-35, 80, ease(LT(t, 78.8, 81.2))), 250); CHAINSUN.copy(SUNPOS);
      theoAtBar(t, th, 1); theo.setExpr('strain'); theo.hips.rotation.x = 0.3;
      CK([1.0, FY + 5.2 - 0.6 * u, -7.2 + 1.2 * u], [1.0, FY + 5.2 - 0.6 * u, -6.0 + 1.0 * u], [0.5, FY - 6, 40], [0.5, FY - 6, 40], u, 72); } },
  /* 43. "At four, the town woke up," 81.45-83.02: the tower at four o'clock, in gold light */
  { s: 81.45, e: 83.02, f(lt, u, t) { dayT([0, 0, -10]); setClock(4, 0, '4:00'); folk(t - 81.45, 6); const f = t - 81.45;
      BIRDS.slice(0, 3).forEach((b, i) => { birds[i].visible = true; birds[i].position.set(-14 + f * 9 + i * 3.2, 9 + 1.5 * i + Math.sin(f * 6 + i) * 0.4, -14 + i * 1.5); birds[i].rotation.set(0, 0.6, Math.sin(f * 7 + i) * 0.3); });
      CT([0, 1.8, 6], [0, 2.6, 3], [0, 12.5, -25], [0, 12.5, -25], u, 48); } },
  /* 44. "like nothing happened." 83.02-85.14: Ava finishes her yawn, the plaza walks on */
  { s: 83.02, e: 85.14, f(lt, u, t) { dayT([0, 0, -6]); setClock(4, 0, '4:00'); folk(t - 81.45, 5, false, 1); const k = ease(LT(t, 83.2, 84.0)); pT(ava, -7.5, 0, -3.0, 0.4); ava.setExpr(k < 0.6 ? 'sleep' : 'smile'); ava.armL.rotation.z = -2.7 * (1 - k); ava.armR.rotation.z = 2.7 * (1 - k); ava.headG.rotation.x = -0.3 * (1 - k); idle(ava, t, 0.6 * k);
      CT([-6.6, 1.2, 1.4], [-7.0, 1.25, 1.0], [-7.5, 1.1, -3.0], [-7.5, 1.1, -3.0], u, 40); } },
  /* 45. "And under my pillow, I left a new note." 85.14-87.52 */
  { s: 85.14, e: 87.52, f(lt, u, t) { morningRoom(BZ, [-2.8, 0, -3.0]); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('smile'); const a = ease(LT(t, 85.5, 86.1)), c = ease(LT(t, 86.8, 87.2));
      theo.hips.rotation.x = 0.5 * a; theo.armL.rotation.set(-1.45 * a, 0, 0); theo.armR.rotation.set(-1.45 * a, 0, 0); theo.headG.rotation.x = 0.1 * a;
      pillow.position.set(-2.4, 0.78 + 0.18 * (a - c), -3.58); pillow.rotation.set(0, 0, -0.55 * (a - c));
      CB([-0.6, 2.8, -0.5], [-0.8, 2.8, -0.6], [-3.0, 0.8, -3.4], [-3.0, 0.8, -3.4], u, 46);
      if (t < 86.6) holdNote(theo, 'R', 0.0, 0.1, 0.12); else { noteM.visible = true; noteM.position.set(-2.4, 0.675, lerp(-2.7, -3.05, ease(LT(t, 86.6, 87.1)))); noteM.rotation.set(-Math.PI / 2, 0, 0.04); } } },
  /* 46. "Don't be late." 87.52-88.70: the new note, in his handwriting */
  { s: 87.52, e: 88.7, f(lt, u, t) { noteScene(t); CB([-2.4, 3.0, -0.8], [-2.4, 2.9, -1.0], [-2.4, 0.55, -3.0], [-2.4, 0.55, -3.0], u, 38); } },
  /* 47. loop tail 88.70-END: rise, white-out, land on the hook */
  { s: 88.7, e: END, f(lt, u, t) { const T0 = END - 0.04;
      if (t < 89.1) { HANDHELD = 1 - ease(LT(t, 88.7, 88.95)); noteScene(t); const k = ease(LT(t, 88.7, 89.1)); CB([-2.4, 3.0, -0.8], [-2.4, 4.4, -0.2], [-2.4, 0.55, -3.0], [-2.4, 0.9, -3.4], k, 38); FLASH = ease(LT(t, 88.85, 89.1)); }
      else { HANDHELD = 0; hookScene(t - T0); FLASH = 1 - ease(LT(t, 89.1, 89.35)); } } },
];
SHOTS.push(...S1, ...S2, ...S3, ...S4, ...S5);
