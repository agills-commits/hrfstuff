// ---------- Ep 7: Squeaky Shoes (every shot is a pure function of t) ----------
KEY = new Set(['SQUEAK', 'SQUEAKS', 'SQUEAKED', 'SQUEAKING', 'JEALOUS', 'BAKER', 'MAILMAN', 'BINGO', 'SISTER', 'SLIPPERS', 'TUESDAY', 'MAYOR', 'BIGGER', 'CHRISTMAS', 'TREE', 'LEO', 'BISCUIT', 'GOLDEN', 'SCOOTER', 'HORN', 'LIGHTS', 'FEET', 'SILENCE', 'SCREAMING', 'SOCKS', 'TOES', 'TRUTH', 'SHARE', 'QUIET', 'HONKING', 'LOUDER', 'GASPED']);
const END = 66.5;
const KID = 0.78, SWK = 0.16, RDY = 0.1;
HANDHELD = 1;

// ===== squeak + honk schedule (audio.py reads these two JSON blocks, so picture and sound always match) =====
// who -> character; k = size; crowd entries squeak n crowd members staggered by d seconds
const SQT = /*SQT*/[
  { "t": 1.62, "w": "crowd", "n": 7, "d": 0.07, "k": 0.6 },
  { "t": 5.16, "w": "baker", "k": 1.5 },
  { "t": 8.12, "w": "mailman", "k": 1.1 }, { "t": 8.38, "w": "mailman", "k": 1.3 },
  { "t": 10.96, "w": "grandma", "k": 1.0 },
  { "t": 11.80, "w": "grandma", "k": 0.8 }, { "t": 12.18, "w": "grandma", "k": 0.8 }, { "t": 12.56, "w": "grandma", "k": 0.8 }, { "t": 12.94, "w": "grandma", "k": 0.8 },
  { "t": 13.32, "w": "grandma", "k": 0.8 }, { "t": 13.70, "w": "grandma", "k": 0.8 }, { "t": 14.08, "w": "grandma", "k": 0.8 }, { "t": 14.46, "w": "grandma", "k": 0.8 },
  { "t": 14.98, "w": "mayor", "k": 1.5 }, { "t": 17.62, "w": "mayor", "k": 2.0 },
  { "t": 18.62, "w": "crowd", "n": 8, "d": 0.05, "k": 0.7 }, { "t": 18.98, "w": "crowd", "n": 12, "d": 0.045, "k": 0.8 }, { "t": 19.3, "w": "crowd", "n": 6, "d": 0.08, "k": 0.6 },
  { "t": 39.78, "w": "leo", "k": 0.35 },
  { "t": 42.2, "w": "leo", "k": 0.35 },
  { "t": 45.12, "w": "leo", "k": 0.9 }, { "t": 45.40, "w": "leo", "k": 1.0 }, { "t": 45.76, "w": "leo", "k": 1.2 },
  { "t": 47.80, "w": "leo", "k": 0.9 },
  { "t": 49.72, "w": "leo", "k": 1.0 },
  { "t": 54.22, "w": "leo", "k": 1.6 }
]/*SQT*/;
// horn honks (Biscuit's paw or Kai's hand) -> scooter horn ring + audio
const HONKS = /*HONK*/[26.45, 27.1, 27.78, 28.55, 28.95, 29.3, 29.7, 62.12, 62.4, 62.68, 62.96]/*HONK*/;
// the hook / loop pair: Kai and the mayor squeak; h is hook time (negative = the tail before the loop point END)
const HK = /*HK*/[
  { "h": -3.0, "w": "mayor", "k": 1.0 }, { "h": -2.6, "w": "kai", "k": 2.0 }, { "h": -2.1, "w": "mayor", "k": 1.0 }, { "h": -1.7, "w": "kai", "k": 2.3 },
  { "h": -1.25, "w": "mayor", "k": 1.1 }, { "h": -0.9, "w": "kai", "k": 2.6 }, { "h": -0.5, "w": "mayor", "k": 1.0 }, { "h": -0.12, "w": "kai", "k": 2.8 },
  { "h": 0.42, "w": "mayor", "k": 1.0 }, { "h": 0.78, "w": "kai", "k": 2.8 }, { "h": 1.2, "w": "mayor", "k": 1.0 }
]/*HK*/;

// ---- remove lamp-post road tiles (they block close shots) ----
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }

// ---- small helpers ----
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const gy = x => Math.abs(x) > 3.5 ? SWK : RDY;
function camK(p0, p1, l0, l1, k, fov = 50) { camera.position.lerpVectors(V(p0), V(p1), k); look.lerpVectors(V(l0), V(l1), k); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); }
const faceTo = (c, x, z) => Math.atan2(x - c.g.position.x, z - c.g.position.z);

// ===== text pop-ups, drawn as a 2D overlay projected from the world and clamped fully inside the frame =====
const POPS = [];
const _pv = new THREE.Vector3();
function scr(x, y, z) { _pv.set(x, y, z).project(camera); return _pv.z > 1 ? null : [(_pv.x * 0.5 + 0.5) * W, (-_pv.y * 0.5 + 0.5) * H]; }
const DRAWN = [];
// every pop's slot is fixed at load from the SQT / HK lists alone (first slot not used by any pop live at its spawn), so a frame's layout depends only on t
const SLOTIDX = {}, SLOTRANK = {};
(function () {
  const L = [], life = k => 0.62 + 0.18 * Math.min(k, 2.5);
  SQT.forEach((e, ei) => { if (e.w === 'crowd') for (let i = 0; i < e.n; i++) L.push({ id: 'S' + ei + '_' + i, ts: e.t + i * e.d, life: life(e.k) }); else L.push({ id: 'S' + ei, ts: e.t, life: life(e.k) }); });
  HK.forEach((e, hi) => L.push({ id: 'H' + hi, ts: e.h, life: life(e.k) }));
  L.sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
  L.forEach((q, i) => { const used = new Set(); for (let j = 0; j < i; j++) if (L[j].ts + L[j].life > q.ts) used.add(SLOTIDX[L[j].id]); let n = 0; while (used.has(n)) n++; SLOTIDX[q.id] = n; SLOTRANK[q.id] = i; });
})();
const SLOTCAND = [[0, 0], [-1.45, 0], [1.45, 0], [-2.9, 0], [2.9, 0], [0, -0.6], [0, 0.6], [-1.45, -0.6], [-1.45, 0.6], [1.45, 0.6], [1.45, -0.6]];
function drawPop(p) {
  const head = scr(p.x, p.y + p.h, p.z), foot = scr(p.x, p.y + 0.2, p.z);
  let sx, sy;
  if (head && head[1] > H * 0.16 && head[1] < H * 0.5 && head[0] > W * 0.08 && head[0] < W * 0.92) { sx = head[0] + p.side * 26; sy = head[1] - H * 0.05; }
  else if (foot) { sx = foot[0] + p.side * W * 0.16; sy = foot[1] - H * 0.12; } else return;
  const a = p.age, sizePx = clamp(74 * Math.pow(p.k, 0.5), 40, 128);
  const sc = Math.max(0.01, easeOutBack(a / 0.17, 2.4)); const fade = a > p.life - 0.14 ? clamp((p.life - a) / 0.14) : 1;
  const fs = sizePx * sc; ctx.save(); ctx.font = `900 ${fs}px Inter`; const mw = ctx.measureText(p.text).width;
  // layout uses the pop's FULL size (scale 1), so a pop that is still growing already reserves its final box
  ctx.font = `900 ${sizePx}px Inter`; const mwF = ctx.measureText(p.text).width; ctx.font = `900 ${fs}px Inter`;
  const rot = POPS.length > 1 ? 0 : Math.sin(a * 38) * 0.09 * (1 - a) + p.side * 0.07; // stacked pops never rotate
  const padV = 0.3 * sizePx + mwF * Math.abs(Math.sin(rot)), padH = 8 + sizePx * Math.abs(Math.sin(rot));
  const sl = SLOTCAND[p.slot]; if (!sl) { ctx.restore(); return; }
  const x = clamp(sx + sl[1] * mwF, mwF / 2 + 24, W - mwF / 2 - 24), y = clamp(sy - a * 28 + sl[0] * sizePx, H * 0.075 + sizePx / 2, H * 0.545 - sizePx / 2);
  if (DRAWN.some(r => Math.abs(r[0] - x) < (r[2] + mwF) / 2 + padH && Math.abs(r[1] - y) < (r[3] + sizePx) / 2 + padV)) { ctx.restore(); return; }
  DRAWN.push([x, y, mwF, sizePx]);
  ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = fade;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.2; ctx.strokeStyle = '#102000'; ctx.strokeText(p.text, 0, 0);
  ctx.fillStyle = p.col; ctx.fillText(p.text, 0, 0);
  ctx.restore();
}
let FLASH = 0, REDV = 0;
function postDraw(t) {
  camera.updateMatrixWorld();
  DRAWN.length = 0; POPS.sort((a, b) => SLOTRANK[a.id] - SLOTRANK[b.id]); for (const p of POPS.slice(0, 6)) { p.slot = SLOTIDX[p.id]; drawPop(p); }
  if (REDV > 0) { const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.15, W / 2, H * 0.45, H * 0.7); g.addColorStop(0, `rgba(255,30,30,${0.05 * REDV})`); g.addColorStop(1, `rgba(200,0,0,${0.5 * REDV})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); }
}
const SQCOL = '#aaff3d';
// one squeak on character c, `age` seconds after it began; k = size (0.35 tiny ... 2.8 huge)
function sqk(c, age, k = 1, o = {}) {
  if (age < 0 || age > 0.9) return;
  const sc = c.g.scale.x, p = c.g.position, amp = (0.1 + 0.09 * k) * sc;
  const hop = age < 0.26 ? Math.sin(age / 0.26 * Math.PI) : 0;
  const by = p.y;
  p.y += hop * amp;
  const lift = hop * (0.35 + 0.22 * Math.min(k, 2));
  c.legL.rotation.x -= lift; c.legR.rotation.x -= lift * 0.7;
  squash(c, age - 0.26, 0.22 * Math.min(k, 2));
  puff(p.x, by + 0.12 * sc, p.z, age, 0.3 * sc * (0.7 + 0.5 * k), 0x9be35a, 3, 0.45);
  ring(p.x, by + 0.08 * sc, p.z, age, 0.4 * sc * (0.6 + 0.5 * k), 0.4);
  POPS.push({ id: o.id, cid: c.g.id, x: p.x, y: by, z: p.z, h: 2.55 * sc, age, k, life: 0.5 + 0.18 * Math.min(k, 2.5), side: o.side || (c.g.id % 2 ? 1 : -1), text: o.text || 'SQUEAK', col: SQCOL });
}
function sqt(c, who, t, kk = 1) { SQT.forEach((e, ei) => { if (e.w === who) sqk(c, t - e.t, e.k * kk, { id: 'S' + ei }); }); }
function sqCrowd(list, t) { SQT.forEach((e, ei) => { if (e.w === 'crowd') for (let i = 0; i < Math.min(e.n, list.length); i++) { const a = t - (e.t + i * e.d); if (a >= 0 && a < 0.9 && list[i].g.visible) sqk(list[i], a, e.k, { side: i % 2 ? 1 : -1, id: 'S' + ei + '_' + i }); } }); }
function hkq(c, who, hk) { HK.forEach((e, hi) => { if (e.w === who) sqk(c, hk - e.h, e.k, { side: who === 'kai' ? -1 : 1, id: 'H' + hi }); }); }

// ===== footwear: shoes / socks / bare feet =====
function addFeet(c) {
  c.shoeM = [c.legL.children[1], c.legR.children[1]]; c.shoeMat0 = c.shoeM[0].material; c.sock = []; c.toes = [];
  for (const leg of [c.legL, c.legR]) {
    const s = box(0.35, 0.3, 0.4, '#ffffff', 0, -0.64, 0.02, leg); s.visible = false; c.sock.push(s);
    const st = box(0.36, 0.05, 0.41, '#e63946', 0, -0.55, 0.02, leg); st.visible = false; c.sock.push(st);
    for (let i = 0; i < 5; i++) { const t = box(0.07, 0.06, 0.07, c.skin, -0.14 + i * 0.07, -0.78, 0.29, leg); t.visible = false; c.toes.push(t); }
  }
}
function footwear(c, mode) {
  for (const m of c.shoeM) m.material = mode === 'shoe' ? c.shoeMat0 : mode === 'sock' ? mat('#ffffff') : mat(c.skin);
  for (const s of c.sock) s.visible = mode === 'sock'; for (const s of c.toes) s.visible = mode === 'bare';
}

// ===== cast =====
const leo = makeChar({ name: 'Leo', shirt: '#e8573c', sleeve: '#e8573c', pants: '#3d5a80', hair: '#5b3a1e', hairStyle: 'short', expr: 'smile', skin: '#f1c27d', shoes: '#f4f4f4' });
const kai = makeChar({ name: 'Kai', shirt: '#2f80ed', sleeve: '#2f80ed', pants: '#2c2f4a', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'grin', skin: '#a8703c', shoes: '#d62839' });
const baker = makeChar({ name: 'baker', shirt: '#fafafa', sleeve: '#fafafa', pants: '#3d5a80', hat: 'chef', hair: '#4a2c1a', expr: 'smile', skin: '#f3c79f', shoes: '#6d4c41', stripe: '#e8d5b0' });
const mailman = makeChar({ name: 'mailman', shirt: '#4a78c4', sleeve: '#4a78c4', pants: '#2c3e63', hat: 'cap', hatColor: '#2f4f9a', hair: '#3b2b20', expr: 'smile', skin: '#e0ac69', shoes: '#1d1d1d' });
box(0.55, 0.42, 0.2, '#8a5a34', 0.1, 0.1, 0.3, mailman.hips); box(0.62, 0.1, 0.24, '#6d4c41', 0.1, 0.3, 0.3, mailman.hips);
const neighbor = makeChar({ name: 'neighbor', shirt: '#2a9d8f', sleeve: '#2a9d8f', pants: '#6d597a', hair: '#8a3b2a', hairStyle: 'bun', expr: 'happy', skin: '#ffdbac', shoes: '#f4f1e8' });
const grandma = makeChar({ name: 'grandma', shirt: '#c58fe6', sleeve: '#c58fe6', pants: '#6d597a', hair: '#dcdcdc', hairStyle: 'bun', glasses: true, expr: 'nervous', skin: '#f1c7a0', shoes: '#ff8fab' });
const sister = makeChar({ name: 'sister', shirt: '#8fc7e6', sleeve: '#8fc7e6', pants: '#6d597a', hair: '#dcdcdc', hairStyle: 'bun', glasses: true, expr: 'smug', skin: '#f1c7a0', shoes: '#7a5a46' });
const mayor = makeChar({ name: 'mayor', shirt: '#7a1f3d', sleeve: '#7a1f3d', pants: '#22222a', hat: 'tophat', sash: '#ffd23f', hair: '#9b9b9b', expr: 'smug', skin: '#f3c79f', shoes: '#15151a', faceExtra: { mustache: true } });
for (const c of [grandma, sister]) for (const l of [c.legL, c.legR]) l.children[1].scale.set(1.1, 1.5, 1.2);
addFeet(leo);

// ---- dogs ----
function makeDog(fur, earC, snoutC) {
  const g = new THREE.Group(); scene.add(g);
  const piv = new THREE.Group(); piv.position.set(0, 0.42, -0.35); g.add(piv);
  box(0.5, 0.46, 0.95, fur, 0, 0.08, 0.45, piv);
  const head = new THREE.Group(); head.position.set(0, 0.42, 1.0); piv.add(head);
  box(0.42, 0.4, 0.42, fur, 0, 0.1, 0, head); box(0.22, 0.17, 0.24, snoutC, 0, 0.02, 0.3, head); box(0.09, 0.07, 0.07, '#222', 0, 0.09, 0.43, head);
  for (const s of [-1, 1]) box(0.07, 0.08, 0.04, '#1d1d1d', s * 0.11, 0.2, 0.21, head);
  const tongue = box(0.07, 0.02, 0.14, '#ff7a93', 0, -0.07, 0.36, head);
  const ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.22, 0.3, -0.02); head.add(e); box(0.1, 0.3, 0.2, earC, s * 0.04, -0.12, 0, e); return e; });
  const tail = new THREE.Group(); tail.position.set(0, 0.26, -0.04); piv.add(tail); box(0.09, 0.09, 0.42, fur, 0, 0.0, -0.2, tail); tail.rotation.x = -0.7;
  const legs = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const l = new THREE.Group(); l.position.set(s * 0.17, -0.1, f ? 0.72 : 0.12); piv.add(l); box(0.14, 0.34, 0.14, fur, 0, -0.17, 0, l); box(0.15, 0.05, 0.19, snoutC, 0, -0.34, 0.02, l); return l; });
  g.userData = { piv, head, tail, ears, legs, tongue }; g.visible = false; return g;
}
function dogReset(d) { const u = d.userData; u.piv.rotation.set(0, 0, 0); u.piv.position.y = 0.42; u.head.rotation.set(0, 0, 0); u.tail.rotation.set(-0.7, 0, 0); for (const l of u.legs) l.rotation.set(0, 0, 0); for (const e of u.ears) e.rotation.set(0, 0, 0); u.tongue.visible = false; d.scale.setScalar(1); d.rotation.set(0, 0, 0); }
function dogIdle(d, t, wag = 1) { const u = d.userData; u.tail.rotation.y = Math.sin(t * 13) * 0.7 * wag; u.head.rotation.x = Math.sin(t * 2.1) * 0.06; u.ears[0].rotation.z = Math.sin(t * 4) * 0.12; u.ears[1].rotation.z = -Math.sin(t * 4 + 1) * 0.12; }
function dogWalk(d, ph) { const u = d.userData, s = Math.sin(ph) * 0.7; u.legs[0].rotation.x = s; u.legs[3].rotation.x = s; u.legs[1].rotation.x = -s; u.legs[2].rotation.x = -s; u.piv.position.y = 0.42 + Math.abs(Math.sin(ph)) * 0.05; }
function dogRear(d, a) { const u = d.userData; u.piv.rotation.x = -a; u.legs[2].rotation.x = a; u.legs[3].rotation.x = a; u.piv.position.y = 0.42 + a * 0.35; }
function dogAt(d, x, y, z, ry, s = 1) { d.visible = true; d.position.set(x, y, z); d.rotation.y = ry; d.scale.setScalar(s); return d; }
const biscuit = makeDog('#7a4a28', '#3b2210', '#f6e3c0');
const rex = makeDog('#e8e8ea', '#8b8b94', '#ffffff');

// ---- golden scooter (headlight, colour-cycling LED strips, big red bulb horn) ----
function makeScooter() {
  const g = new THREE.Group(); scene.add(g);
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.7, roughness: 0.3, emissive: 0x6b4a00, emissiveIntensity: 0.55 });
  const lightMat = new THREE.MeshStandardMaterial({ color: 0xfff6b0, emissive: 0xfff0a0, emissiveIntensity: 0.3 });
  const stripMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff2d95, emissiveIntensity: 0.3 });
  box(0.5, 0.08, 1.25, gold, 0, 0.22, 0, g, { sharp: true });
  for (const z of [0.62, -0.62]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 18), mat('#1d1d22')); w.rotation.z = Math.PI / 2; w.position.set(0, 0.17, z); w.castShadow = true; g.add(w); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12), gold); h.rotation.z = Math.PI / 2; h.position.set(0, 0.17, z); g.add(h); }
  const col = box(0.07, 0.9, 0.07, gold, 0, 0.65, 0.62, g); col.rotation.x = -0.12;
  box(0.9, 0.07, 0.07, gold, 0, 1.08, 0.57, g); for (const s of [-1, 1]) box(0.16, 0.08, 0.08, '#222', s * 0.5, 1.08, 0.57, g);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), lightMat); lamp.position.set(0, 0.92, 0.7); g.add(lamp);
  for (const s of [-1, 1]) box(0.04, 0.05, 1.1, stripMat, s * 0.27, 0.2, 0, g, { sharp: true });
  box(0.4, 0.04, 0.04, stripMat, 0, 0.17, -0.66, g, { sharp: true });
  const horn = new THREE.Group(); horn.position.set(-0.3, 1.2, 0.57); g.add(horn);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), mat('#e5141f', { roughness: 0.3 })); horn.add(bulb);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide })); bell.rotation.x = -Math.PI / 2; bell.position.set(0, 0, 0.26); horn.add(bell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 16), gold); rim.position.set(0, 0, 0.47); horn.add(rim);
  g.userData = { lightMat, stripMat, horn, bulb }; g.visible = false; return g;
}
const scooter = makeScooter();
function scLights(sc, t, on) { const u = sc.userData; u.lightMat.emissiveIntensity = on ? 1.2 + 2.6 * (Math.sin(t * 22) > 0 ? 1 : 0.1) : 0.25; u.stripMat.emissive.setHSL((t * 0.9) % 1, 1, 0.5); u.stripMat.emissiveIntensity = on ? 2.4 : 0.3; }
const _hw = new THREE.Vector3();
function honkFx(sc, t) { // squeezes the bulb and sends sound rings out of the bell on every honk time
  const u = sc.userData; u.bulb.scale.set(1, 1, 1);
  for (const h of HONKS) { const a = t - h; if (a < 0 || a > 0.55) continue; u.bulb.scale.set(1 + 0.25 * Math.sin(clamp(a / 0.12) * Math.PI), 1 - 0.45 * Math.sin(clamp(a / 0.12) * Math.PI), 1);
    sc.updateMatrixWorld(true); u.horn.getWorldPosition(_hw); ring(_hw.x, _hw.y, _hw.z, a, 0.5 * sc.scale.x, 0.45); ring(_hw.x, _hw.y, _hw.z, a - 0.12, 0.5 * sc.scale.x, 0.45); }
}
function paws(d, t) { // Biscuit rears up and bats the horn on every honk time (a gentle shuffle in between)
  const u = d.userData; let hit = 0; for (const h of HONKS) { const a = t - h + 0.1; if (a >= 0 && a < 0.28) hit = Math.max(hit, Math.sin(a / 0.28 * Math.PI)); }
  dogRear(d, 0.95); u.legs[0].rotation.x = -1.2 - hit * 0.7; u.legs[1].rotation.x = -0.9 + Math.sin(t * 5) * 0.1; u.head.rotation.x = -0.35 + hit * 0.25; u.tongue.visible = true;
}
function dogAtHorn(d, sc, ap, s = 1) { sc.updateMatrixWorld(true); sc.userData.horn.getWorldPosition(_hw); const f = 0.44 * s; return dogAt(d, _hw.x - Math.sin(ap) * f, sc.position.y, _hw.z - Math.cos(ap) * f, ap, s); }
function ride(c, sc, s = KID, lean = 0) { // stand on the deck with both hands on the bar
  const k = sc.scale.x, ry = sc.rotation.y, f = -0.14 * k;
  place(c, sc.position.x + Math.sin(ry) * f, sc.position.y + 0.26 * k, sc.position.z + Math.cos(ry) * f, ry, s);
  c.armL.rotation.set(-1.2 + lean, 0, -0.1); c.armR.rotation.set(-1.2 + lean, 0, 0.1);
}
function scAt(x, y, z, ry, s = 1) { scooter.visible = true; scooter.position.set(x, y, z); scooter.rotation.y = ry; scooter.scale.setScalar(s); return scooter; }

// ---- props: signs, bingo set, trophy, christmas trees ----
function postSign(txt, w, h, opts, hy = 3.2) {
  const g = new THREE.Group(); const s = sign(txt, w, h, opts); s.position.set(0, hy, 0.08); g.add(s);
  for (const x of [-(w / 2 - 0.1), w / 2 - 0.1]) box(0.12, hy + h / 2, 0.12, '#5b3a1e', x, (hy + h / 2) / 2, 0, g);
  scene.add(g); g.visible = false; return g;
}
const bakeryOld = postSign(['BAKERY'], 2.4, 0.8, { w: 600, h: 200, bg: '#e8d5b0', fg: '#8a5a34', size: 130, border: '#8a5a34' });
bakeryOld.position.set(-7.5, SWK, 50); bakeryOld.rotation.y = Math.PI / 2;
{ box(0.9, 0.5, 0.7, '#a37b52', 0.0, 0.25, 0.9, bakeryOld); for (let i = 0; i < 3; i++) { const b = box(0.7, 0.14, 0.18, '#d9a45b', 0, 0.58 + i * 0.1, 0.9 + (i - 1) * 0.12, bakeryOld); b.rotation.x = 0.3 * (i - 1); } }
const bakeryNew = postSign(['NEW BAKERY'], 3.2, 0.9, { w: 700, h: 196, bg: '#ff5fa2', fg: '#ffffff', size: 112, border: '#ffffff' });
bakeryNew.position.set(7.5, SWK, 52); bakeryNew.rotation.y = -Math.PI / 2;
{ const cols = ['#ff5252', '#ffd23f', '#4dd0e1', '#7cff6b', '#c77dff']; cols.forEach((c, i) => { const bx = -1.9 + i * 0.95; const bl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mat(c, { roughness: 0.25 })); bl.position.set(bx, 4.4 + (i % 2) * 0.35, 0.1); bl.scale.y = 1.15; bakeryNew.add(bl); box(0.02, 1.1, 0.02, '#eeeeee', bx, 3.85 + (i % 2) * 0.3, 0.1, bakeryNew); });
  const dc = box(1.6, 0.8, 0.9, '#f8f0e0', 0, 0.4, 1.0, bakeryNew); for (let i = 0; i < 3; i++) { box(0.4, 0.3, 0.4, ['#ff8fab', '#fff3b0', '#c77dff'][i], -0.5 + i * 0.5, 0.95, 1.0, bakeryNew); const ch = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat('#d62839')); ch.position.set(-0.5 + i * 0.5, 1.2, 1.0); bakeryNew.add(ch); } }
// bingo stand
const bingoSet = new THREE.Group(); scene.add(bingoSet); bingoSet.visible = false; bingoSet.position.set(6.7, SWK, 86); bingoSet.rotation.y = -Math.PI / 2;
{ box(2.8, 0.12, 1.2, '#ffffff', 0, 0.95, 0, bingoSet); box(2.84, 0.3, 1.24, '#d62839', 0, 0.78, 0, bingoSet); for (const [x, z] of [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]]) box(0.1, 0.9, 0.1, '#5b3a1e', x, 0.45, z, bingoSet);
  for (const [i, c] of ['#ff5252', '#ffd23f', '#4dd0e1', '#7cff6b', '#c77dff', '#ffffff'].entries()) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), mat(c, { roughness: 0.3 })); b.position.set(-0.9 + i * 0.28, 1.12, 0.1 + (i % 2) * 0.2); bingoSet.add(b); }
  }
const bingoBoard = new THREE.Group(); scene.add(bingoBoard); bingoBoard.visible = false; bingoBoard.position.set(7.4, SWK, 86); bingoBoard.rotation.y = -Math.PI / 2;
{ const bs = sign(['BINGO'], 2.6, 0.9, { w: 640, h: 220, bg: '#2a1a5e', fg: '#ffd23f', size: 150, border: '#ffd23f' }); bs.position.set(0, 3.0, 0); bingoBoard.add(bs); for (const x of [-1.2, 1.2]) box(0.12, 3.0, 0.12, '#5b3a1e', x, 1.5, 0, bingoBoard); }
const cardTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#2a1a5e'; g.lineWidth = 4; for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(i * 25.6, 0); g.lineTo(i * 25.6, 128); g.stroke(); g.beginPath(); g.moveTo(0, i * 25.6); g.lineTo(128, i * 25.6); g.stroke(); } g.fillStyle = '#d62839'; for (const [x, y] of [[1, 1], [3, 2], [2, 3], [4, 4]]) g.fillRect(x * 25.6 + 6, y * 25.6 + 6, 14, 14); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const bingoCard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.03), new THREE.MeshStandardMaterial({ map: cardTex })); bingoCard.castShadow = true;
const trophy = new THREE.Group();
{ const gm = new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.8, roughness: 0.22, emissive: 0x5a3c00, emissiveIntensity: 0.5 }); box(0.3, 0.06, 0.3, '#3a2a1a', 0, 0.03, 0, trophy); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.2, 10), gm); st.position.y = 0.16; trophy.add(st);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.08, 0.26, 16), gm); cup.position.y = 0.4; trophy.add(cup); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 6, 12), gm); h.position.set(s * 0.19, 0.42, 0); trophy.add(h); } }
const letter = box(0.36, 0.02, 0.24, '#ffffff', 0, 0, 0, null); box(0.1, 0.025, 0.07, '#d62839', 0.1, 0.012, 0.05, letter);
function makeXmas(h) { const g = new THREE.Group(); const k = h / 4.2; box(0.4 * k, 0.8 * k, 0.4 * k, '#6d4c41', 0, 0.4 * k, 0, g);
  [[1.6, 1.5, 1.2], [1.25, 1.4, 2.1], [0.9, 1.3, 3.0]].forEach(([r, hh, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r * k, hh * k, 12), mat('#2e8b57')); c.position.y = y * k; c.castShadow = true; g.add(c); });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.28 * k, 0), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffc000, emissiveIntensity: 1.2 })); star.position.y = 4.0 * k; g.add(star);
  const r = rng(6); for (let i = 0; i < 22; i++) { const a = r() * 6.28, y = 0.9 + r() * 2.4, rad = 1.5 * (1 - (y - 0.6) / 3.3) + 0.05; const o = new THREE.Mesh(new THREE.SphereGeometry(0.1 * k, 8, 6), new THREE.MeshStandardMaterial({ color: ['#d62839', '#ffd23f', '#2f6fe0', '#ffffff'][i % 4], metalness: 0.4, roughness: 0.3, emissive: ['#d62839', '#ffd23f', '#2f6fe0', '#ffffff'][i % 4], emissiveIntensity: 0.35 })); o.position.set(Math.cos(a) * rad * k, y * k, Math.sin(a) * rad * k); g.add(o); }
  return g; }
// the mayor's square (far east of town) with our little tree, a hill, and the next town's huge tree behind it
const MX = 200;
const mayorStage = new THREE.Group(); scene.add(mayorStage); mayorStage.visible = false;
const ourTree = makeXmas(4.4); ourTree.position.set(MX + 3.6, 0, 11); mayorStage.add(ourTree);
const bigTree = makeXmas(27); bigTree.position.set(MX - 0.5, 0, 34); mayorStage.add(bigTree);
{ const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x73c25a, roughness: 1 })); hill.scale.set(32, 8, 13); hill.position.set(MX, -0.2, 28); hill.receiveShadow = true; hill.castShadow = true; mayorStage.add(hill);
  const pad = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.9 })); pad.rotation.x = -Math.PI / 2; pad.position.set(MX, 0.03, 7); pad.receiveShadow = true; mayorStage.add(pad);
  const ns = sign(['NEXT TOWN'], 3.0, 0.8, { w: 700, h: 190, bg: '#1f7a3a', fg: '#ffffff', size: 110, border: '#ffffff' }); ns.rotation.y = Math.PI; ns.position.set(MX - 3.6, 2.6, 12.6); mayorStage.add(ns); for (const x of [-5.0, -2.2]) box(0.12, 2.6, 0.12, '#5b3a1e', MX + x, 1.3, 12.5, mayorStage);
  const hs = [[-13, 3, 0], [13, 3, 1], [-13, 17, 2], [13, 20, 3]]; for (const [x, z, kd] of hs) { const h = makeHouse(1, kd); h.position.set(MX + x, 0, z); h.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; mayorStage.add(h); }
  const r = rng(12); for (let i = 0; i < 12; i++) { const tr = inst(['tree_oak', 'tree_pine', 'tree_fat'][i % 3], 4 + r() * 2); tr.position.set(MX + (r() - 0.5) * 70, 0, 8 + r() * 12 + (i % 2) * 6); if (Math.abs(tr.position.x - MX) < 7 && tr.position.z < 26) tr.position.x += 14; mayorStage.add(tr); } }
const offShoes = new THREE.Group(); scene.add(offShoes); offShoes.visible = false;
{ const a = box(0.38, 0.12, 0.46, '#f4f4f4', -0.55, 0.06, 0, offShoes), b = box(0.38, 0.12, 0.46, '#f4f4f4', 0.35, 0.06, 0.4, offShoes); b.rotation.y = 0.9; box(0.3, 0.02, 0.2, '#d62839', -0.55, 0.13, 0, offShoes); }
const bench = new THREE.Group(); scene.add(bench); bench.visible = false;
{ box(1.7, 0.12, 0.62, '#9a6b3d', 0, 0.2, 0, bench); for (const x of [-0.75, 0.75]) box(0.12, 0.2, 0.5, '#5b3a1e', x, 0.1, 0, bench); box(1.7, 0.5, 0.1, '#9a6b3d', 0, 0.55, -0.3, bench); }
const specials = [bingoBoard, bakeryOld, bakeryNew, bingoSet, mayorStage, scooter, biscuit, rex, offShoes, bench];

// ---- crowd helpers ----
// n crowd members from index i0 spread over a region, all facing (fx, fz); returns the list
function crowdFace(i0, n, cx, cz, w, d, fx, fz, expr, t = 0, bob = 0) {
  const list = [];
  for (let i = 0; i < n; i++) { const k = crowd[i0 + i], [a, b, c] = crowdSeed[(i0 + i) % 40]; const x = cx + (a - 0.5) * w, z = cz + (b - 0.5) * d; place(k, x, gy(x), z, Math.atan2(fx - x, fz - z) + (c - 0.5) * 0.4); k.setExpr(expr); if (bob) k.g.position.y += Math.abs(Math.sin(t * 6 + i * 1.7)) * bob; list.push(k); }
  return list;
}
function frameReset() {
  POPS.length = 0; FLASH = 0; REDV = 0;
  for (const d of [biscuit, rex]) dogReset(d);
  scooter.userData.horn.visible = true; scLights(scooter, 0, false);
  footwear(leo, 'shoe'); 
  ourTree.scale.setScalar(1); bigTree.scale.setScalar(1);
}
function afterShot() { moon.position.copy(camera.position).add(V(-380, 460, -1050)); sunDisk.position.copy(camera.position).add(V(-700, 90, -900)); }
function gasp(c, lt, i = 0) { c.setExpr('shock'); const k = easeOutBack(clamp((lt - i * 0.03) / 0.25), 3); c.armL.rotation.z = -0.9 * k; c.armR.rotation.z = 0.9 * k; c.g.position.y += Math.max(0, Math.sin(clamp((lt - i * 0.03) / 0.3) * Math.PI)) * 0.25; }
function tiptoe(c, ph, up = 0.14) { c.legL.rotation.x = Math.sin(ph) * 0.35; c.legR.rotation.x = -Math.sin(ph) * 0.35; c.g.position.y += up; c.armL.rotation.z = -0.65; c.armR.rotation.z = 0.65; c.armL.rotation.x = Math.sin(ph) * 0.2; c.armR.rotation.x = -Math.sin(ph) * 0.2; c.headG.rotation.x = 0.15; c.hips.rotation.y = Math.sin(ph) * 0.08; }

// ---- the hook pair (also the loop tail): Kai and the mayor squeaking in the middle of Main Street ----
const HZ = 58;
const HOOK_CAM = [[0.15, 1.05, HZ - 8.2], [0.05, 1.2, HZ - 7.2], [0, 0.95, HZ], [0, 1.1, HZ]];
function hookScene(hk) {
  setTOD('day', V([0, 0, HZ]));
  place(kai, -0.95, RDY, HZ, Math.PI + 0.12, KID); kai.setExpr('strain'); kai.armL.rotation.z = -0.25 + Math.sin(hk * 7) * 0.05; kai.armR.rotation.z = 0.25; kai.headG.rotation.z = Math.sin(hk * 5) * 0.05;
  place(mayor, 1.0, RDY, HZ + 0.4, Math.PI - 0.1, 1); mayor.setExpr('smug'); crossArms(mayor); mayor.headG.rotation.z = Math.sin(hk * 4 + 1) * 0.04;
  hkq(kai, 'kai', hk); hkq(mayor, 'mayor', hk);
}

// ================= SHOTS =================
const PUNCH = [5.3, 8.2, 15.1, 19.0, 26.3, 27.8, 39.9, 41.5, 54.4, 60.7, 64.0];
const SHOTS = [
  // 1. HOOK: Kai and the mayor, shoes squeaking out loud on Main Street
  { s: 0, e: 1.5, f(lt, u, t) { cam(...HOOK_CAM, u, 48); hookScene(t); crowdStreet(t, 70, 110); clearNear(0, HZ, 5); } },
  // 2. "...when you're jealous." pull back: the whole street squeaks
  { s: 1.5, e: 2.42, f(lt, u, t) { cam(HOOK_CAM[1], [0.6, 3.0, HZ - 14], HOOK_CAM[3], [0, 1.4, HZ + 4], u, 50); hookScene(t); const cr = crowdFace(0, 9, 0, HZ + 6, 8, 10, 0, HZ - 10, 'nervous'); sqCrowd(cr, t); clearNear(0, HZ, 3.2); } },
  // 3. The baker beside his old bakery, then the pan across the street to the shiny new one
  { s: 2.42, e: 5.1, f(lt, u, t) { setTOD('day', V([0, 0, 51])); bakeryOld.visible = bakeryNew.visible = true;
    const k = easeInOutBack(clamp((lt - 1.0) / 1.45), 1.2); camK([0.2, 2.0, 49.0], [-0.6, 2.4, 49.4], [-5.2, 2.2, 50.0], [7.6, 2.7, 52.0], k, 52);
    place(baker, -5.0, SWK, 50, Math.PI / 2); baker.setExpr(lt > 1.2 ? 'strain' : 'smile'); crossArms(baker); baker.headG.rotation.y = lerp(0, -0.5, clamp((lt - 1) / 1.2));
    for (let i = 0; i < 5; i++) { const q = crowd[14 + i]; place(q, 5.2, SWK, 54.6 + i * 1.5, Math.PI + 0.2, 1); q.setExpr('happy'); q.g.position.y += Math.abs(Math.sin(t * 5 + i)) * 0.05; }
    const q2 = crowd[19]; place(q2, 5.9, SWK, 52.6, -Math.PI / 2, 1); q2.setExpr('grin');
  } },
  // 4. baker squeak (close, from the front)
  { s: 5.1, e: 5.9, f(lt, u, t) { setTOD('day', V([0, 0, 51])); cam([2.0, 1.3, 46.6], [1.7, 1.3, 46.9], [-5.0, 0.3, 50.0], [-5.0, 0.3, 50.0], u, 54, 0, t);
    place(baker, -5.0, SWK, 50, Math.PI / 2 - 0.2); baker.setExpr(lt > 0.05 ? 'yell' : 'strain'); crossArms(baker); sqt(baker, 'baker', t); } },
  // 5. mailman: his dog likes the neighbor better
  { s: 5.9, e: 7.7, f(lt, u, t) { setTOD('day', V([5, 0, 69])); cam([-2.8, 1.7, 67.6], [-2.2, 1.8, 68.1], [5.5, 1.2, 70.5], [5.8, 1.2, 70.7], u, 52);
    place(mailman, 4.6, SWK, 68.5, 0.42); mailman.setExpr(lt > 1.0 ? 'nervous' : 'smile'); mailman.armR.rotation.x = -0.5; mailman.hold(letter, 'R'); letter.position.set(0, -0.05, 0.1); letter.rotation.set(0, 0, 0); mailman.headG.rotation.y = Math.sin(t * 3) * 0.1;
    place(neighbor, 7.0, SWK, 71.0, -Math.PI / 2 - 0.3); neighbor.setExpr('happy'); neighbor.armR.rotation.x = -0.9; neighbor.armL.rotation.z = -0.15;
    dogAt(rex, 6.0, SWK, 70.0, -Math.PI / 2 - 0.5, 1.1); dogIdle(rex, t, 1.4); rex.userData.tongue.visible = true;
    puff(6.5, 1.6 + (lt % 0.9) * 0.4, 70.0, lt % 0.9, 0.3, 0xff7aa8, 2, 0.9); puff(6.0, 1.8 + ((lt + 0.45) % 0.9) * 0.4, 70.6, (lt + 0.45) % 0.9, 0.3, 0xff7aa8, 2, 0.9); } },
  // 6. mailman squeak, squeak
  { s: 7.7, e: 9.22, f(lt, u, t) { setTOD('day', V([5, 0, 69])); cam([-2.3, 1.5, 62.2], [-2.0, 1.5, 62.6], [4.6, 0.55, 68.5], [4.6, 0.55, 68.5], u, 54, 0, t);
    place(mailman, 4.6, SWK, 68.5, -Math.PI / 2 - 0.5); mailman.setExpr(lt > 0.4 ? 'yell' : 'nervous'); mailman.armR.rotation.x = -0.5; mailman.hold(letter, 'R'); letter.position.set(0, -0.05, 0.1); letter.rotation.set(0, 0, 0); sqt(mailman, 'mailman', t);
    dogAt(rex, 6.2, SWK, 70.4, -Math.PI / 2 - 0.5, 1.1); dogIdle(rex, t, 1.4); neighbor.at(7.0, SWK, 71.0, -Math.PI / 2); neighbor.g.scale.setScalar(1); neighbor.setExpr('happy'); } },
  // 7. Grandma lost bingo to her own sister (holding the trophy)
  { s: 9.22, e: 11.68, f(lt, u, t) { setTOD('day', V([5, 0, 86])); bingoSet.visible = true; bingoBoard.visible = true; cam([-3.6, 1.7, 84.3], [-3.0, 1.8, 84.9], [5.6, 1.3, 86.0], [5.4, 1.5, 86.0], u, 54);
    place(grandma, 4.9, SWK, 85.0, -Math.PI / 2 - 0.1); grandma.setExpr('nervous'); grandma.armL.rotation.x = -0.6; grandma.hold(bingoCard, 'L'); bingoCard.position.set(0, -0.08, 0.1); bingoCard.rotation.set(0.2, 0, 0); grandma.headG.rotation.x = 0.2 + Math.sin(t * 2) * 0.03;
    const w = easeOutBack(clamp((lt - 0.8) / 0.5)); place(sister, 4.9, SWK, 87.0, -Math.PI / 2 + 0.1); sister.setExpr('smug'); sister.armR.rotation.z = lerp(0.3, 2.7, w); sister.hold(trophy, 'R'); trophy.position.set(0, -0.05, 0.06); trophy.rotation.set(0, 0, -sister.armR.rotation.z); sister.g.position.y += Math.max(0, Math.sin((lt - 0.9) * 8)) * 0.08 * (lt > 0.9 ? 1 : 0);
    sqt(grandma, 'grandma', t);
    if (lt > 0.8) drawConfetti(t, 5, 86, 4, 7);
    for (let i = 0; i < 3; i++) { const q = crowd[20 + i]; place(q, 3.9 + (i % 2) * 0.6, SWK, 82 + i * 0.1 - 0.3 * i, -Math.PI / 2); q.setExpr('happy'); } } },
  // 8. slippers still squeaking since Tuesday (day -> dusk -> night -> morning time-lapse)
  { s: 11.68, e: 14.62, f(lt, u, t) { const tod = lt < 0.75 ? 'day' : lt < 1.45 ? 'sunset' : lt < 2.15 ? 'night' : 'morning'; setTOD(tod, V([5, 0, 86])); if (tod === 'night') { hemi.intensity = 2.0; hemi.color.set(0xb8c8ff); } if (tod === 'sunset') hemi.intensity = 1.5;
    bingoSet.visible = true; cam([0.2, 0.9, 81.9], [0.5, 0.95, 82.2], [5.0, 0.42, 85.0], [5.0, 0.45, 85.0], u, 50);
    place(grandma, 4.9, SWK, 85.0, -Math.PI / 2 - 0.35); grandma.setExpr(lt > 1.0 ? 'sleep' : 'nervous'); grandma.headG.rotation.z = Math.sin(t * 2) * 0.06; sqt(grandma, 'grandma', t);
    place(sister, 4.9, SWK, 87.2, -Math.PI / 2 + 0.1); sister.setExpr('smug'); sister.armR.rotation.z = 2.7; sister.hold(trophy, 'R'); trophy.position.set(0, -0.05, 0.06); trophy.rotation.set(0, 0, -2.7);
  } },
  // 9. the mayor squeaks (our small tree beside him)
  { s: 14.62, e: 16.3, f(lt, u, t) { setTOD('day', V([MX, 0, 8])); mayorStage.visible = true; cam([MX + 0.9, 1.5, 0.4], [MX + 0.9, 1.5, 0.4], [MX + 1.6, 0.6, 9], [MX + 1.6, 0.6, 9], u, 54, 0, t);
    place(mayor, MX + 0.4, 0.03, 8.4, Math.PI + 0.1); mayor.setExpr(lt > 0.3 ? 'yell' : 'smug'); crossArms(mayor); sqt(mayor, 'mayor', t); } },
  // 10. ...every time the next town gets a bigger Christmas tree (reveal over the hill; he squeaks again)
  { s: 16.3, e: 18.52, f(lt, u, t) { setTOD('day', V([MX, 0, 12])); mayorStage.visible = true;
    const g = easeOutBack(clamp((lt - 0.55) / 0.9), 1.6); bigTree.scale.setScalar(Math.max(0.05, g)); const k = easeInOutBack(clamp(lt / 1.2), 1.1);
    camK([MX + 0.9, 1.5, 0.4], [MX + 0.8, 1.9, -8.0], [MX + 1.6, 0.6, 9], [MX + 0.4, 3.0, 30], k, lerp(54, 60, k));
    place(mayor, MX + 0.4, 0.03, 8.0, lerp(0.2, Math.PI, ease(clamp((lt - 1.0) / 0.4)))); mayor.setExpr(lt > 1.3 ? 'yell' : 'smug'); mayor.armR.rotation.z = lt > 1.3 ? 2.2 : 0.3; mayor.armL.rotation.z = lt > 1.3 ? -2.2 : -0.3; sqt(mayor, 'mayor', t); } },
  // 11. everybody squeaks (wide street, crowd bobbing)
  { s: 18.52, e: 19.46, f(lt, u, t) { setTOD('day', V([0, 0, 100])); cam([-0.4, 2.8, 89.6], [0.6, 3.0, 88.6], [0, 1.0, 104], [0, 1.1, 105], u, 54);
    const cr = crowdFace(0, 12, 0, 101, 10, 9, 0, 80, 'nervous', t, 0.04); sqCrowd(cr, t); place(leo, -4.9, SWK, 97, Math.PI / 2 + 0.6, KID); leo.setExpr('deadpan'); } },
  // 12. "Except me." Leo alone, still as a statue
  { s: 19.46, e: 20.3, f(lt, u, t) { setTOD('day', V([-3, 0, 99])); cam([-1.0, 1.55, 96.2], [-1.6, 1.5, 96.8], [-4.6, 1.2, 99.2], [-4.6, 1.25, 99.2], u, 46);
    place(leo, -4.6, SWK, 99.2, Math.PI / 2 + 0.15, KID); leo.setExpr('deadpan'); leo.headG.rotation.y = lerp(0, -0.25, ease(lt / 0.5)); leo.armL.rotation.z = -0.15; leo.armR.rotation.z = 0.15;
    const cr = crowdFace(0, 6, -1.0, 106, 2, 4, -4.6, 99, 'nervous', t, 0.04); sqCrowd(cr, t); } },
  // 13. "I'm Leo, this is my dog Biscuit..."
  { s: 20.3, e: 22.3, f(lt, u, t) { setTOD('day', V([-3, 0, 99])); cam([-1.3, 1.4, 95.8], [-1.9, 1.35, 96.5], [-4.2, 1.1, 99.2], [-4.3, 1.1, 99.2], u, 50);
    place(leo, -4.6, SWK, 99.2, Math.PI / 2 + 0.25, KID); leo.setExpr('smile'); const w = clamp((lt - 0.1) / 0.25); leo.armR.rotation.z = lt < 1.0 ? 0.6 + Math.sin(t * 14) * 0.35 : 0.15; leo.armR.rotation.x = 0; if (lt < 1.0) leo.armR.rotation.z = 2.3 + Math.sin(t * 12) * 0.3;
    dogAt(biscuit, -5.5, SWK, 98.2, Math.PI / 2 + 0.5, 1.0); dogIdle(biscuit, t, 1.6); biscuit.userData.tongue.visible = true; if (lt > 1.4) { biscuit.position.y += Math.abs(Math.sin((lt - 1.4) * 9)) * 0.25 * Math.exp(-(lt - 1.4) * 1.5); } } },
  // 14. "...my shoes have never made a sound." push in on spotless silent shoes
  { s: 22.3, e: 24.62, f(lt, u, t) { setTOD('day', V([-3, 0, 99])); cam([-1.6, 1.15, 96.6], [-3.3, 0.55, 98.3], [-4.6, 1.0, 99.2], [-4.6, 0.05, 99.2], u, 50);
    place(leo, -4.6, SWK, 99.2, Math.PI / 2 + 0.25, KID); leo.setExpr(lt > 1.8 ? 'smile' : 'deadpan'); leo.armL.rotation.z = -0.1; leo.armR.rotation.z = 0.1; leo.headG.rotation.x = 0.25; leo.legL.rotation.x = Math.sin(t * 2) * 0.08;
    dogAt(biscuit, -5.5, SWK, 98.2, Math.PI / 2 + 0.5, 1.0); dogIdle(biscuit, t, 1.0); if (lt > 1.6) puff(-4.6, 0.25, 99.2, lt - 1.6, 0.3, 0xffffff, 3, 0.9); } },
  // 15. Kai strolls up with a grin (the scooter is still hidden)
  { s: 24.62, e: 26.0, f(lt, u, t) { setTOD('day', V([-2, 0, 102])); cam([-1.2, 1.5, 96.2], [-1.7, 1.6, 97.0], [-1.8, 1.2, 104], [-2.3, 1.3, 102], u, 54);
    const kd = lt * 3.2; place(kai, -1.8, RDY, 106.2 - kd, Math.PI, KID); walk(kai, kd / STRIDE * Math.PI * 2, 0.6); kai.setExpr('grin'); kai.armR.rotation.z = 0.2; kai.armL.rotation.z = -0.2;
    place(leo, -4.6, SWK, 99.2, Math.PI / 2 + 0.25, KID); leo.setExpr('smile'); leo.headG.rotation.y = Math.sin(t) * 0.1; dogAt(biscuit, -5.5, SWK, 98.2, Math.PI / 2 + 0.5, 1.0); dogIdle(biscuit, t, 1.4); } },
  // 16. THE GOLDEN SCOOTER pops in, lights flashing, and Biscuit is already pawing the horn
  { s: 26.0, e: 27.64, f(lt, u, t) { setTOD('day', V([-2, 0, 102])); cam([3.6, 1.5, 96.2], [3.2, 1.55, 96.6], [-0.2, 0.9, 102.6], [-0.2, 1.0, 102.6], u, 54);
    const g = easeOutBack(clamp(lt / 0.4), 2.2); scAt(-1.6, RDY, 102.6, Math.PI - 0.5, Math.max(0.05, g) * 1.15); scLights(scooter, t, lt > 0.9); honkFx(scooter, t); if (lt < 0.6) puff(-1.6, 0.9, 102.6, lt, 1.2, 0xffd23f, 6, 0.6);
    dogAtHorn(biscuit, scooter, -2.27, 1.0 * Math.min(1, g)); dogIdle(biscuit, t, 1.8); paws(biscuit, t);
    place(kai, 0.0, RDY, 104.2, -1.94, KID); kai.setExpr('grin'); kai.armR.rotation.z = 1.0; kai.armR.rotation.x = -0.3;
    place(leo, -4.3, SWK, 100.2, Math.PI / 2 + 0.7, KID); leo.setExpr('nervous'); } },
  // 17. "And a horn." close on the big red horn, honk
  { s: 27.64, e: 28.44, f(lt, u, t) { setTOD('day', V([-2, 0, 102])); cam([1.6, 1.75, 100.2], [1.2, 1.7, 100.6], [-1.0, 1.4, 102.2], [-1.0, 1.4, 102.2], u, 44);
    scAt(-1.6, RDY, 102.6, Math.PI - 0.5, 1.15); scLights(scooter, t, true); honkFx(scooter, t); dogAtHorn(biscuit, scooter, -2.27, 1.0); dogIdle(biscuit, t, 1.8); paws(biscuit, t); } },
  // 18. "Biscuit loved the horn." honk honk honk
  { s: 28.44, e: 30.08, f(lt, u, t) { setTOD('day', V([-2, 0, 102])); cam([3.2, 1.5, 98.4], [2.6, 1.6, 98.8], [-1.1, 1.1, 102.4], [-1.1, 1.2, 102.4], u, 52);
    scAt(-1.6, RDY, 102.6, Math.PI - 0.5, 1.15); scLights(scooter, t, true); honkFx(scooter, t); dogAtHorn(biscuit, scooter, -2.27, 1.0); dogIdle(biscuit, t, 2); paws(biscuit, t);
    place(kai, 1.1, RDY, 104.2, Math.PI + 0.8, KID); kai.setExpr('happy'); kai.headG.rotation.z = Math.sin(t * 8) * 0.1; place(leo, -4.3, SWK, 100.2, Math.PI / 2 + 0.7, KID); leo.setExpr('nervous'); } },
  // 19. the whole street goes quiet
  { s: 30.08, e: 31.4, f(lt, u, t) { setTOD('day', V([-1, 0, 102])); cam([-0.2, 2.2, 94.4], [-0.3, 2.0, 95.4], [-0.5, 1.2, 104], [-1.5, 1.2, 104], u, 50);
    scAt(-1.6, RDY, 102.6, Math.PI - 0.5, 1.15); const cr = crowdFace(0, 18, 0, 105, 11, 10, -1.6, 102, 'deadpan'); for (const c of cr) c.g.visible = !(Math.hypot(c.g.position.x + 1.6, c.g.position.z - 102.6) < 1.4);
    place(leo, -2.6, RDY, 100.0, Math.PI / 2 + 0.2, KID); leo.setExpr('nervous'); place(kai, -0.2, RDY, 103.8, Math.PI + 0.4, KID); kai.setExpr('deadpan'); dogAt(biscuit, -2.7, RDY, 103.0, Math.PI - 1.7, 0.85); biscuit.userData.tongue.visible = false; scLights(scooter, t, false); } },
  // 20. everybody looks at my feet: low behind Leo's shoes, faces staring down the lens
  { s: 31.4, e: 33.25, f(lt, u, t) { setTOD('day', V([-1, 0, 104])); cam([-2.4, 1.1, 92.6], [-2.3, 1.0, 93.4], [-2.4, 1.3, 104], [-2.4, 0.9, 101.0], ease(u), 54);
    place(leo, -2.4, RDY, 99.0, 0.0, KID); leo.setExpr('nervous'); const look2 = ease((lt - 0.9) / 0.6);
    const cr = crowdFace(0, 16, -2.4, 105.5, 7, 6, -2.4, 98.4, 'deadpan', t); for (const c of cr) { c.headG.rotation.x = 0.3 * look2; if (Math.hypot(c.g.position.x + 2.4, c.g.position.z - 99) < 3.0) c.g.visible = false; } } },
  // 21. "Nothing. Total silence." spotless shoes, not a sound
  { s: 33.25, e: 34.4, f(lt, u, t) { setTOD('day', V([-3, 0, 99])); cam([-0.4, 0.9, 96.0], [-1.0, 0.8, 96.8], [-3.6, 0.5, 99.4], [-3.6, 0.45, 99.4], u, 50);
    place(leo, -3.6, RDY, 99.4, Math.PI / 2 + 0.3, KID); leo.setExpr('smile'); leo.headG.rotation.x = 0.2; leo.armL.rotation.z = -0.1; leo.armR.rotation.z = 0.1; } },
  // 22. "I smiled." the world's most forced grin
  { s: 34.4, e: 35.15, f(lt, u, t) { setTOD('day', V([-3, 0, 99])); cam([-1.0, 1.6, 97.4], [-1.6, 1.6, 98.1], [-3.6, 1.55, 99.4], [-3.6, 1.55, 99.4], u, 38);
    place(leo, -3.6, RDY, 99.4, Math.PI / 2 + 0.3, KID); leo.setExpr('grin'); leo.headG.rotation.z = Math.sin(t * 30) * 0.015; } },
  // 23. "Inside, I was screaming." red-tinted push in, face flipping to a scream
  { s: 35.15, e: 36.8, f(lt, u, t) { setTOD('day', V([-3, 0, 99])); REDV = ease(lt / 0.5); cam([-1.0, 1.6, 97.0], [-2.2, 1.6, 98.3], [-3.6, 1.4, 99.4], [-3.6, 1.4, 99.4], u, 40, 0.02, t);
    place(leo, -3.6, RDY, 99.4, Math.PI / 2 + 0.3, KID); leo.setExpr(lt < 0.5 ? 'grin' : (Math.floor(t * 6) % 3 === 2 ? 'grin' : 'yell')); leo.headG.rotation.z = Math.sin(t * 40) * 0.03 * ease(lt); } },
  // 24. Kai lets me ride it
  { s: 36.8, e: 37.7, f(lt, u, t) { setTOD('day', V([-2, 0, 101])); cam([1.4, 1.5, 94.4], [0.9, 1.6, 94.8], [-1.0, 1.3, 101.0], [-1.0, 1.3, 101.0], u, 52);
    scAt(-1.0, RDY, 101.8, Math.PI - 0.3, 1.15); scLights(scooter, t, false); place(kai, 0.0, RDY, 102.6, -2.3, KID); kai.setExpr('grin'); kai.armL.rotation.z = -1.1; kai.armL.rotation.x = -0.6;
    place(leo, -2.2, RDY, 100.6, Math.PI / 2 + 0.1, KID); leo.setExpr('nervous'); dogAt(biscuit, -3.4, RDY, 98.8, Math.PI / 2 + 0.7, 0.9); dogIdle(biscuit, t, 1.4); } },
  // 25. "It's okay, I guess." Leo rides (deadpan, dying inside)
  { s: 37.7, e: 39.65, f(lt, u, t) { setTOD('day', V([-1, 0, 100])); const sz = lerp(102.2, 100.4, ease(lt / 1.9)); cam([1.3, 1.45, 96.8], [1.0, 1.55, 97.2], [-1.1, 1.15, 100.8], [-1.1, 1.2, 100.4], u, 46);
    scAt(-1.2, RDY, sz, Math.PI + 0.0, 1.15); scLights(scooter, t, false); ride(leo, scooter); leo.setExpr(lt > 0.6 ? 'deadpan' : 'smile'); leo.headG.rotation.z = lt > 0.9 ? Math.sin((lt - 0.9) * 5) * 0.08 : 0;
    place(kai, 0.6, RDY, 103.6, Math.PI + 0.3, KID); kai.setExpr('grin'); dogAt(biscuit, -2.6, RDY, sz + 0.2, Math.PI / 2 + 1.5, 0.9); dogIdle(biscuit, t, 1.4); } },
  // 26. ONE TINY SQUEAK
  { s: 39.65, e: 40.3, f(lt, u, t) { setTOD('day', V([-1, 0, 100])); cam([1.2, 1.1, 95.6], [1.0, 1.05, 95.9], [-1.2, 0.8, 100.4], [-1.2, 0.8, 100.4], u, 50);
    scAt(-1.2, RDY, 100.4, Math.PI, 1.15); ride(leo, scooter); leo.setExpr(lt > 0.1 ? 'shock' : 'deadpan'); sqt(leo, 'leo', t); place(kai, 0.6, RDY, 103.6, Math.PI + 0.3, KID); kai.setExpr('grin'); } },
  // 27. the crowd gasps; WHIP-PAN down to Leo's feet
  { s: 40.3, e: 42.78, f(lt, u, t) { setTOD('day', V([-1, 0, 102])); const wp = easeInOutBack(clamp((lt - 1.5) / 0.3), 1.0);
    camK([0.3, 1.8, 98.0], [0.2, 1.8, 98.4], [-1.0, 1.4, 108], [-1.2, 0.4, 100.4], wp, 56);
    scAt(-1.2, RDY, 100.4, Math.PI, 1.15); ride(leo, scooter); leo.setExpr('shock'); place(kai, 0.6, RDY, 103.6, Math.PI + 0.3, KID);
    const cr = crowdFace(0, 22, -0.5, 109, 11, 11, -1.2, 100.4, 'deadpan'); for (let i = 0; i < cr.length; i++) { cr[i].g.visible = Math.hypot(cr[i].g.position.x + 1.2, cr[i].g.position.z - 100.4) > 2.5; if (lt > 1.1) gasp(cr[i], lt - 1.1, i); }
    kai.setExpr(lt > 1.1 ? 'shock' : 'grin'); sqt(leo, 'leo', t); if (lt > 1.8) leo.setExpr('nervous'); } },
  // 28. I tiptoed home; the whole street follows
  { s: 42.78, e: 44.6, f(lt, u, t) { setTOD('day', V([-4, 0, 82])); cam([-1.0, 1.4, 77.0], [-0.8, 1.4, 77.4], [-4.4, 1.0, 88], [-4.4, 1.0, 85], u, 54);
    const lz = lerp(88, 82, lt / 1.82); place(leo, -4.4, SWK, lz, Math.PI, KID); leo.setExpr('nervous'); tiptoe(leo, lt * 9);
    dogAt(biscuit, -3.5, SWK, lz + 1.2, Math.PI, 0.9); dogWalk(biscuit, lt * 9); dogIdle(biscuit, t, 0.5);
    for (let i = 0; i < 22; i++) { const k = crowd[i], [a, b, c] = crowdSeed[i]; const x = -4.4 + (a - 0.5) * 5 - 0.3, z = lz + 2.4 + i * 0.95 + b * 0.7; place(k, x, gy(x), z, Math.PI + (c - 0.5) * 0.25); k.setExpr('deadpan'); walk(k, lt * 9 + i, 0.4); } } },
  // 29. squeak, squeak, squeak (low shoe-level angle, crowd lurking behind)
  { s: 44.6, e: 46.63, f(lt, u, t) { setTOD('day', V([-4, 0, 78])); cam([-2.4, 0.6, 69.4], [-2.6, 0.6, 70.0], [-4.4, 0.6, 79.4], [-4.4, 0.65, 77.4], u, 48);
    const lz = lerp(81, 76, ease(lt / 2.0)); place(leo, -4.4, SWK, lz, Math.PI, KID); leo.setExpr(lt > 0.5 ? 'strain' : 'nervous'); tiptoe(leo, lt * 6.5); sqt(leo, 'leo', t);
    for (let i = 0; i < 16; i++) { const k = crowd[i], [a, b, c] = crowdSeed[i]; const x = -4.4 + (a - 0.5) * 5, z = lz + 3.2 + i * 0.8 + b * 0.6; place(k, x, gy(x), z, Math.PI + (c - 0.5) * 0.25); k.setExpr('shock'); k.g.position.y += Math.max(0, Math.sin(t * 7 + i)) * 0.03; } } },
  // 30. socks squeak (Leo sits on the curb, feet toward us)
  { s: 46.63, e: 48.3, f(lt, u, t) { setTOD('day', V([-4, 0, 70])); cam([-3.8, 0.7, 66.2], [-3.9, 0.75, 66.8], [-4.4, 0.45, 70.0], [-4.4, 0.45, 70.0], u, 48);
    footwear(leo, 'sock'); place(leo, -4.4, SWK, 70.3, Math.PI, KID); sit(leo); leo.setExpr(lt > 1.0 ? 'strain' : 'nervous'); leo.armL.rotation.x = -0.5; leo.armR.rotation.x = -0.5; leo.armL.rotation.z = -0.1; leo.armR.rotation.z = 0.1; sqt(leo, 'leo', t, 1.0);
    bench.visible = true; bench.position.set(-4.4, SWK, 70.55); bench.rotation.y = Math.PI; offShoes.visible = true; offShoes.position.set(-2.9, SWK, 69.6);
    dogAt(biscuit, -3.0, SWK, 68.8, Math.PI + 0.6, 0.9); dogIdle(biscuit, t, 1.2); } },
  // 31. bare feet: the toes squeak
  { s: 48.3, e: 50.73, f(lt, u, t) { setTOD('day', V([-4, 0, 70])); cam([-3.6, 0.55, 66.0], [-4.0, 0.5, 66.8], [-4.4, 0.3, 70.0], [-4.4, 0.3, 70.0], u, 46);
    bench.visible = true; bench.position.set(-4.4, SWK, 70.55); bench.rotation.y = Math.PI; offShoes.visible = true; offShoes.position.set(-2.9, SWK, 69.6); footwear(leo, 'bare'); place(leo, -4.4, SWK, 70.3, Math.PI, KID); sit(leo); leo.setExpr(lt > 1.2 ? 'strain' : 'nervous'); leo.armL.rotation.x = -0.5; leo.armR.rotation.x = -0.5; leo.legL.rotation.x += Math.sin(t * 9) * 0.06; sqt(leo, 'leo', t, 1.0);
    dogAt(biscuit, -3.0, SWK, 68.8, Math.PI + 0.6, 0.9); dogIdle(biscuit, t, 1.2); const cr = crowdFace(0, 6, -3.0, 75.5, 5, 2, -4.4, 70.3, 'nervous', t); } },
  // 32. "So I did the scariest thing ever."
  { s: 50.73, e: 52.3, f(lt, u, t) { setTOD('day', V([-3, 0, 100])); cam([-1.0, 1.6, 97.6], [-1.7, 1.6, 98.4], [-3.6, 1.55, 100.0], [-3.6, 1.55, 100.0], u, 36);
    place(leo, -3.6, RDY, 100.0, Math.PI / 2 + 0.5, KID); leo.setExpr(lt > 0.7 ? 'strain' : 'nervous'); leo.headG.rotation.x = 0.1; leo.headG.rotation.z = Math.sin(t * 22) * 0.025; } },
  // 33. "...I told Kai the truth." walks up to Kai
  { s: 52.3, e: 53.81, f(lt, u, t) { setTOD('day', V([-1, 0, 100])); cam([-1.2, 1.5, 93.8], [-1.0, 1.5, 94.4], [-1.5, 1.1, 100.6], [-1.3, 1.1, 100.8], u, 50);
    const lx = lerp(-3.4, -1.9, ease(lt / 1.3)); place(leo, lx, RDY, 99.2, Math.PI / 2 - 0.2 + lt * 0.15, KID); leo.setExpr('nervous'); if (lt < 1.3) walk(leo, lt * 8, 0.5);
    scAt(0.2, RDY, 103.2, Math.PI + 0.4, 1.15); scLights(scooter, t, false); place(kai, -0.6, RDY, 101.7, -Math.PI / 2 - 0.2, KID); kai.setExpr('smile'); } },
  // 34. "I'm jealous." (the big honest squeak)
  { s: 53.81, e: 55.3, f(lt, u, t) { setTOD('day', V([-1, 0, 100])); cam([-1.7, 1.6, 94.0], [-1.7, 1.6, 94.4], [-1.7, 1.45, 100.2], [-1.7, 1.45, 100.2], u, 46);
    place(leo, -2.0, RDY, 100.2, Math.PI - 0.5, KID); leo.setExpr(lt > 0.6 ? 'strain' : 'nervous'); leo.armL.rotation.z = -0.3; leo.armR.rotation.z = 0.3; sqt(leo, 'leo', t); place(kai, -0.8, RDY, 100.4, -Math.PI / 2 - 0.5, KID); kai.setExpr('smile'); scAt(0.9, RDY, 103.0, Math.PI + 0.4, 1.15); } },
  // 35. "Your scooter is the coolest thing I've ever seen."
  { s: 55.3, e: 57.17, f(lt, u, t) { setTOD('day', V([-1, 0, 101])); cam([1.0, 1.65, 98.6], [0.8, 1.65, 98.9], [-2.4, 1.5, 100.6], [-2.4, 1.5, 100.6], u, 40);
    scAt(-0.4, RDY, 102.8, Math.PI - 0.2, 1.15); scLights(scooter, t, lt > 1.0);
    place(leo, -2.5, RDY, 100.6, Math.PI / 2 - 0.4, KID); leo.setExpr('happy'); leo.armR.rotation.z = 0.9 + Math.sin(t * 5) * 0.1; leo.armR.rotation.x = -0.4; place(kai, -0.6, RDY, 100.3, -Math.PI / 2, KID); kai.setExpr('shock'); } },
  // 36. Kai grinned: "Want to share it?"
  { s: 57.17, e: 58.83, f(lt, u, t) { setTOD('day', V([-1, 0, 101])); cam([1.4, 1.95, 98.8], [0.9, 1.9, 99.4], [-1.2, 1.15, 101.0], [-1.2, 1.15, 101.0], u, 38);
    place(kai, -0.9, RDY, 101.0, 2.2, KID); kai.setExpr('grin'); kai.headG.rotation.z = Math.sin(t * 6) * 0.07; kai.armL.rotation.z = -1.0; kai.armL.rotation.x = -0.9;
    place(leo, -2.5, RDY, 99.8, Math.PI / 2 - 0.2, KID); leo.setExpr('shock'); scAt(0.2, RDY, 102.6, Math.PI - 0.3, 1.15); scLights(scooter, t, false); } },
  // 37. my shoes went quiet (calm ring, sparkles, relief)
  { s: 58.83, e: 60.08, f(lt, u, t) { setTOD('day', V([-2, 0, 100])); cam([-0.9, 1.0, 97.3], [-1.3, 1.3, 98.0], [-2.0, 0.9, 100.6], [-2.0, 1.05, 100.6], ease(u), 48);
    place(leo, -2.0, RDY, 100.6, Math.atan2(-0.9 + 2.0, 97.3 - 100.6) + 0.15, KID); leo.setExpr(lt > 0.7 ? 'happy' : 'smile'); leo.armL.rotation.z = -0.1 - 0.2 * ease(lt); leo.armR.rotation.z = 0.1 + 0.2 * ease(lt); leo.headG.rotation.x = lerp(0.2, -0.1, ease(lt / 1.0));
    ring(-2.0, 0.3, 100.6, lt, 1.4, 1.1); ring(-2.0, 0.3, 100.6, lt - 0.3, 1.2, 1.0); puff(-2.0, 0.35, 100.6, lt, 0.8, 0xfff2a8, 5, 1.2); place(kai, -0.2, RDY, 102.0, Math.PI + 0.9, KID); kai.setExpr('happy'); } },
  // 38. Biscuit hops on the scooter
  { s: 60.08, e: 61.5, f(lt, u, t) { setTOD('day', V([-1, 0, 101])); cam([1.4, 1.5, 95.6], [1.0, 1.5, 96.0], [-1.2, 1.0, 101.4], [-1.2, 1.0, 101.6], u, 54);
    scAt(-0.5, RDY, 101.9, 0, 1.15); scLights(scooter, t, lt > 0.6); const j = clamp((lt - 0.1) / 0.55); const jy = Math.sin(j * Math.PI) * 0.9;
    dogAt(biscuit, lerp(-2.0, -0.5, easeOutBack(j, 0.6)), RDY + jy + 0.3 * ease(j), lerp(100.9, 101.8, j), lerp(0.9, 0, ease(j)), 0.8); dogIdle(biscuit, t, 2); biscuit.userData.tongue.visible = true; if (j > 0.5) dogRear(biscuit, 0.55 * ease((j - 0.5) * 2)); if (j >= 1) { biscuit.userData.legs[0].rotation.x = -1.5; biscuit.userData.legs[1].rotation.x = -1.5; }
    place(leo, -2.3, RDY, 103.0, Math.PI / 2 - 0.1, KID); leo.setExpr('shock'); place(kai, -1.7, RDY, 104.2, Math.PI, KID); kai.setExpr('shock'); armsUp(kai, t, 0.3); } },
  // 39. zooms off, honking, lights flashing (follow cam, accelerating)
  { s: 61.5, e: 63.17, f(lt, u, t) { setTOD('day', V([0, 0, 112])); const z0 = 101.9 + 1.0 * lt + 7.5 * lt * lt;
    camK([-2.8, 1.7, 94.6 + (z0 - 101.9) * 0.8], [-2.8, 1.7, 94.6 + (z0 - 101.9) * 0.8], [-0.3, 1.0, z0 + 1.6], [-0.3, 1.0, z0 + 1.6], 0, 52);
    scAt(-0.5, RDY, z0, 0, 1.15); scLights(scooter, t, true); honkFx(scooter, t); dogAt(biscuit, -0.5, RDY + 0.3, z0 - 0.2, 0, 0.8); dogIdle(biscuit, t, 2.6); dogRear(biscuit, 0.55); biscuit.userData.legs[0].rotation.x = -1.5; biscuit.userData.legs[1].rotation.x = -1.5; biscuit.userData.tongue.visible = true;
    place(leo, -2.9, RDY, 100.4, Math.PI / 2 - 0.1, KID); leo.setExpr('happy'); armsUp(leo, t, 0.8); place(kai, -1.5, RDY, 100.2, Math.PI / 2 - 0.2, KID); kai.setExpr('happy'); armsUp(kai, t, 0.8);
    for (let i = 0; i < 10; i++) { const k = crowd[i], [a, b, c] = crowdSeed[i]; const x = (a < 0.5 ? -1 : 1) * (4.6 + c); place(k, x, SWK, 96 + b * 14, a < 0.5 ? Math.PI / 2 : -Math.PI / 2); k.setExpr('happy'); k.armR.rotation.z = 2.4 + Math.sin(t * 8 + i) * 0.3; k.g.position.y += Math.abs(Math.sin(t * 7 + i * 2)) * 0.15; } } },
  // 40. Kai's shoes squeaked louder than the mayor's. Because...
  { s: 63.17, e: 65.55, f(lt, u, t) { const hk = t - END; cam([0.25, 1.15, HZ - 10.0], HOOK_CAM[0], [0, 1.0, HZ], HOOK_CAM[2], u, 48); hookScene(hk); crowdStreet(hk, 70, 110); clearNear(0, HZ, 5); } },
  // 41. loop: rise, white-out, land exactly on the hook
  { s: 65.55, e: END, f(lt, u, t) { const hk = t - END; hookScene(hk); crowdStreet(hk, 70, 110); clearNear(0, HZ, 5);
    const k = 1 - ease((lt - 0.45) / 0.45); if (lt < 0.45) { FLASH = ease((lt - 0.2) / 0.25); const r = ease(lt / 0.45); cam([HOOK_CAM[0][0], HOOK_CAM[0][1] + 0.0, HOOK_CAM[0][2]], [HOOK_CAM[0][0] - 0.4, HOOK_CAM[0][1] + 2.2, HOOK_CAM[0][2] + 1.5], HOOK_CAM[2], [0, 3.2, HZ], r, 48); }
    else { FLASH = 1 - ease((lt - 0.45) / 0.3); cam([HOOK_CAM[0][0] - 0.4 * k, HOOK_CAM[0][1] + 2.2 * k, HOOK_CAM[0][2] + 1.5 * k], HOOK_CAM[0], [0, 3.2 * k + HOOK_CAM[2][1] * (1 - k), HZ], HOOK_CAM[2], 0, 48); } } },
];
// every shot starts from a clean frame (flash/red tint reset in frameReset; shots set them)
