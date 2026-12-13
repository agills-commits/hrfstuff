// ---------- Ep 7: Squeaky Shoes (every shot is a pure function of t) ----------
KEY = new Set(['SQUEAK', 'SQUEAKS', 'SQUEAKED', 'SQUEAKING', 'JEALOUS', 'BAKER', 'BAKERY', 'MAILMAN', 'GRANDMA', 'BINGO', 'SISTER', 'SLIPPERS', 'MAYOR', 'TREE', 'LEO', 'BISCUIT', 'KAI', "KAI'S", 'GOLDEN', 'SCOOTER', 'HORN', 'FEET', 'NOTHING', 'SCREAMING', 'GASPED', 'SOCKS', 'TOES', 'TRUTH', 'SHARE', 'HONKING', "MAYOR'S"]);
const END = 66.5;
const PI = Math.PI, WHITE = 0xffffff;
const YR = 0.07, SW = 0.16, KID = 0.78, SC = 0.8;
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const lerpA = (a, b, u) => a + (((((b - a) % (2 * PI)) + 3 * PI) % (2 * PI)) - PI) * u;
const seg = (lt, a, b) => clamp((lt - a) / (b - a));

// ---------- a jealous face: side-eye under heavy lids, pinched brows, crooked pout, green cheeks ----------
const jealCache = {};
function jealTex(skin, dir, extra) {
  const key = skin + dir + JSON.stringify(extra || {}); if (jealCache[key]) return jealCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const ink = '#1d1d1d';
  g.lineCap = 'round'; g.lineJoin = 'round'; // transparent decal (Look v2 heads)
  g.fillStyle = 'rgba(70,190,60,0.55)'; for (const x of [28, 100]) { g.beginPath(); g.ellipse(x, 80, 13, 9, 0, 0, 7); g.fill(); }
  for (const x of [44, 84]) {
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 59, 13, 9, 0, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(x + dir * 6, 61, 5.5, 0, 7); g.fill();
    g.fillStyle = skin; g.fillRect(x - 15, 46, 30, 10); g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 14, 56); g.lineTo(x + 14, 56); g.stroke();
  }
  g.lineWidth = 6; g.beginPath(); g.moveTo(28, 37); g.lineTo(56, 47); g.stroke(); g.beginPath(); g.moveTo(100, 37); g.lineTo(72, 47); g.stroke();
  g.beginPath(); g.moveTo(46, 98); g.quadraticCurveTo(62, 84, 82, 93); g.stroke();
  if (extra && extra.mustache) { g.fillStyle = '#3a2a1a'; g.beginPath(); g.ellipse(52, 78, 14, 6, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(76, 78, 14, 6, 0.2, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (jealCache[key] = t);
}
function jealous(c, dir = 1) { const e = 'jealous' + dir; if (c.expr !== e) { c.expr = e; c.faceMat.map = jealTex(c.skin, dir, c.faceExtra); c.faceMat.needsUpdate = true; } }

// ---------- cast ----------
const shoesOf = c => [c.legL.children[1], c.legR.children[1]];
const LEO = { shirt: '#2f80ed', sleeve: '#2f80ed', pants: '#3a3f5c', hair: '#6b3e1f', expr: 'smile', skin: '#f3c79f', shoes: '#e63946', stripe: '#ffd23f' };
const leo = makeChar({ name: 'leo', ...LEO });
const leoIn = makeChar({ name: 'leoInside', ...LEO });
const kai = makeChar({ name: 'kai', shirt: '#ff7b00', sleeve: '#ff7b00', pants: '#264653', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'grin', skin: '#a86b3c', shoes: '#7ed957' });
const baker = makeChar({ name: 'baker', shirt: '#ffffff', sleeve: '#ffffff', pants: '#4a4e69', hat: 'chef', hair: '#3b2b20', expr: 'deadpan', skin: '#f1c27d', faceExtra: { mustache: true } });
box(0.66, 0.74, 0.04, '#f2d7a6', 0, 0.32, 0.225, baker.hips);
const rival = makeChar({ name: 'rivalBaker', shirt: '#ff8fab', sleeve: '#ff8fab', pants: '#6d597a', hat: 'chef', hair: '#1d1d1d', expr: 'grin', skin: '#c68642' });
box(0.66, 0.74, 0.04, '#ffffff', 0, 0.32, 0.225, rival.hips);
const mailman = makeChar({ name: 'mailman', shirt: '#3d6fb6', sleeve: '#3d6fb6', pants: '#23395b', hat: 'cap', hatColor: '#23395b', hair: '#5b3a1e', expr: 'smile', skin: '#e0ac69', sash: '#7a4a24' });
{ box(0.44, 0.38, 0.16, '#8a5a34', -0.22, 0.02, 0.29, mailman.hips); box(0.46, 0.14, 0.18, '#6f4526', -0.22, 0.16, 0.3, mailman.hips); box(0.26, 0.05, 0.03, '#ffffff', -0.2, 0.26, 0.27, mailman.hips); }
const neighbor = makeChar({ name: 'neighbor', shirt: '#8ac926', sleeve: '#8ac926', pants: '#4a4e69', hair: '#e6c27a', hairStyle: 'bun', expr: 'happy', skin: '#ffdbac' });
const GRANNY = { shirt: '#9b5de5', sleeve: '#9b5de5', pants: '#6d597a', hair: '#dcdcdc', hairStyle: 'bun', glasses: true, skin: '#f1c7a0', shoes: '#ff8fab', expr: 'smile' };
const grandma = makeChar({ name: 'grandma', ...GRANNY }), sister = makeChar({ name: 'grandmaSister', ...GRANNY });
for (const c of [grandma, sister]) for (const s of shoesOf(c)) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), mat('#ffd1df', { roughness: 1 })); p.position.set(0, 0.07, 0.14); s.add(p); }
const mayor = makeChar({ name: 'mayor', shirt: '#2b2d42', sleeve: '#2b2d42', pants: '#2b2d42', hat: 'tophat', sash: '#c0392b', hair: '#8f8f8f', expr: 'smile', skin: '#f3c79f', faceExtra: { mustache: true } });
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 18), mat('#ffcc33', { metalness: 0.5, roughness: 0.3, emissive: '#6b4a00', emissiveIntensity: 0.4 })); m.rotation.x = PI / 2; m.position.set(0.12, 0.55, 0.23); mayor.hips.add(m); }
const CAST = [leo, leoIn, kai, baker, rival, mailman, neighbor, grandma, sister, mayor];
for (const c of chars) c.baseExpr = c.expr;

// Leo's red sneakers get a white stripe; socks and bare feet (with toes) swap in by material
const SNEAK = mat('#e63946'), SOCK = mat('#f7f7f2', { roughness: 1 }), BARE = mat('#f3c79f');
const leoStripes = [], leoToes = [];
shoesOf(leo).forEach((s, i) => {
  const st = box(0.39, 0.035, 0.47, '#ffffff', 0, -0.035, 0, s); leoStripes.push(st);
  const tg = new THREE.Group(); tg.position.set(0, 0.0, 0.235); s.add(tg); leoToes.push(tg);
  const inner = i === 0 ? 1 : -1;
  [0.085, 0.07, 0.065, 0.06, 0.055].forEach((w, k) => { const toe = box(w, w * 0.9, 0.07, '#efbf94', inner * (0.14 - k * 0.07), 0.0, 0.02 - k * 0.006, tg); });
});
shoesOf(leoIn).forEach(s => box(0.39, 0.035, 0.47, '#ffffff', 0, -0.035, 0, s));
function feet(mode) {
  shoesOf(leo).forEach((s, i) => { s.material = mode === 'socks' ? SOCK : mode === 'bare' ? BARE : SNEAK; leoStripes[i].visible = mode === 'shoes'; leoToes[i].visible = mode === 'bare'; leoToes[i].rotation.x = 0; });
}

// ---------- squeaks: foot lifts (wind-up), slams, shoe squashes flat, body jolts; a SQUEAK pop-up at the shoe ----------
function squeakMove(c, age, amp = 1, foot = 0) {
  if (age < 0 || age > 0.8) return;
  const shoe = shoesOf(c)[foot], leg = foot ? c.legR : c.legL;
  if (amp >= 1.4) { // big squeak: a two-footed hop
    const h = age < 0.2 ? Math.sin(seg(age, 0, 0.2) * PI) : 0; c.g.position.y += h * 0.22 * c.g.scale.x;
    c.legL.rotation.x += -0.35 * h; c.legR.rotation.x += 0.25 * h;
  } else {
    const up = age < 0.13 ? easeOutBack(age / 0.13, 1.4) : 1 - ease((age - 0.13) / 0.05);
    leg.rotation.x += -0.6 * amp * up;
  }
  const land = age - (amp >= 1.4 ? 0.2 : 0.18);
  if (land > 0) {
    const w = Math.exp(-land * 8) * Math.cos(land * 30) * Math.min(1, amp);
    for (const s of amp >= 1.4 ? shoesOf(c) : [shoe]) { s.scale.set(1 + 0.3 * w, 1 - 0.45 * w, 1 + 0.2 * w); s.position.y = -0.76 - 0.06 * 0.45 * w; }
    squash(c, land, 0.1 * Math.min(1.5, amp));
  }
}
const POPS = [];
function popAt(obj, age, o = {}) { const life = o.life || 0.85; if (age < 0 || age > life) return; POPS.push({ obj, age, life, text: o.text || 'SQUEAK!', s: o.s || 0.8, kind: o.kind || 'sq', dx: o.dx ?? 0, dy: o.dy ?? -70, rot: o.rot ?? -0.1, lines: o.lines !== false, alt: !!o.alt }); }
// T = squeak times (the stomp lands on T); feet alternate; pops alternate sides unless o.dx given
function sq(c, t, T, amp = 1, o = {}) {
  const stack = o.stack !== false && !o.above;
  T.forEach((tt, i) => { const foot = (i + (o.foot || 0)) % 2; squeakMove(c, t - tt + (amp >= 1.4 ? 0.2 : 0.18), amp, foot);
    const nxt = T[i + (stack ? 2 : 1)], life = Math.min(o.life || 0.85, nxt !== undefined ? nxt - tt - 0.03 : 9, o.until !== undefined ? o.until - tt : 9); // never overlap the next pop in the same slot
    popAt(shoesOf(c)[foot], t - tt, { ...o, life, alt: !!o.above || (o.stack !== false && i % 2 === 1), dx: o.dx ?? (i % 2 ? 90 : -90), dy: (o.dy ?? -70) - (i % 2 && o.stack !== false ? 150 : 0), rot: o.rot ?? (i % 2 ? 0.1 : -0.1) }); });
}
const STY = { sq: ['#fff3a8', '#ff3d7f'], honk: ['#bdf0ff', '#ff8a00'], big: ['#ffe14d', '#ff2d55'] };
function drawPop(p) {
  p.obj.getWorldPosition(_v); _v.project(camera); if (_v.z > 1 || _v.z < -1) return;
  const sx = (_v.x + 1) / 2 * W, sy = (1 - _v.y) / 2 * H;
  const k = easeOutBack(clamp(p.age / 0.14), 2.0), fade = 1 - clamp((p.age - (p.life - 0.2)) / 0.2);
  if (k <= 0.02) return;
  if (p.lines && p.age < 0.34) { const u = p.age / 0.34; ctx.save(); ctx.globalAlpha = 1 - u; ctx.lineCap = 'round';
    for (const [col, lw] of [['#1a1a1a', 11], ['#ffffff', 6]]) { ctx.strokeStyle = col; ctx.lineWidth = lw * Math.min(1.3, p.s + 0.2);
      for (let i = 0; i < 5; i++) { const a = -PI * 0.12 - i * PI * 0.19, r0 = (24 + u * 34) * p.s + 10, r1 = r0 + 20 * p.s; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0); ctx.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); ctx.stroke(); } }
    ctx.restore(); }
  if (p.kind === 'heart') { const r = 26 * p.s, cx = sx + p.dx, cy = sy + p.dy - p.age * 60; ctx.save(); ctx.globalAlpha = fade; ctx.translate(cx, cy); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.7, -r * 1.3, 0, -r * 0.5); ctx.bezierCurveTo(r * 0.7, -r * 1.3, r * 1.6, -r * 0.2, 0, r * 0.9); ctx.fillStyle = '#ff3d6e'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1a1a1a'; ctx.stroke(); ctx.restore(); return; }
  const tiny = p.kind === 'tiny', size = (tiny ? 44 : 70) * p.s;
  ctx.font = `900 ${size}px Inter`; const tw = ctx.measureText(p.text).width;
  const rx = tiny ? tw / 2 + 8 : tw * 0.72 + 20 * p.s, ry = tiny ? size * 0.6 : size * 1.0;
  let ox = rx * 1.2 + 12, oy = ry * 1.2 + 12; const fit = Math.min(1, (W / 2 - 6) / ox); ox *= fit; oy *= fit;
  let cx = sx + p.dx * p.s, cy = sy + p.dy * p.s - (p.age / p.life) * 26 * p.s;
  cx = clamp(cx, ox, W - ox); cy = clamp(cy, oy, H - oy);
  const b0 = H * 0.565, b1 = H * 0.735; // caption band: keep out
  if (cy + oy > b0 && cy - oy < b1) cy = (p.alt || b1 + 2 * oy > H) ? b0 - oy : b1 + oy;
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(cx, cy); ctx.rotate(p.rot); ctx.scale(k * fit, k * fit);
  const [bg, fg] = tiny ? [null, '#ffffff'] : STY[p.kind] || STY.sq;
  if (bg) { const n = 14; ctx.beginPath(); for (let i = 0; i <= 2 * n; i++) { const a = i / (2 * n) * PI * 2 + 0.1, r = i % 2 ? 0.76 : 1; const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#1a1a1a'; ctx.stroke(); }
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = tiny ? 9 : 12 * Math.max(0.8, p.s); ctx.strokeStyle = '#1a1a1a'; ctx.strokeText(p.text, 0, 2); ctx.fillStyle = fg; ctx.fillText(p.text, 0, 2);
  ctx.restore();
}

// ---------- Biscuit (and the mailman's dog) ----------
function makeDog(col, dark, patch) {
  const d = { g: new THREE.Group(), rig: new THREE.Group(), legs: [], ears: [] }; d.g.add(d.rig);
  d.body = new THREE.Group(); d.body.position.set(0, 0.47, 0.28); d.rig.add(d.body);
  box(0.42, 0.34, 0.82, col, 0, 0, 0, d.body);
  if (patch) box(0.3, 0.03, 0.34, patch, 0.04, 0.17, -0.12, d.body);
  box(0.46, 0.09, 0.1, '#e63946', 0, 0.12, 0.36, d.body);
  { const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), mat('#ffd23f', { metalness: 0.4, roughness: 0.3 })); tag.rotation.x = PI / 2; tag.position.set(0, 0.04, 0.43); d.body.add(tag); }
  d.head = new THREE.Group(); d.head.position.set(0, 0.24, 0.42); d.body.add(d.head);
  box(0.4, 0.36, 0.36, col, 0, 0.06, 0.02, d.head); box(0.24, 0.17, 0.2, col, 0, -0.03, 0.26, d.head); box(0.1, 0.07, 0.06, '#1d1d1d', 0, 0.04, 0.37, d.head);
  d.tongue = box(0.09, 0.02, 0.12, '#ff7b9c', 0, -0.11, 0.33, d.head);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat('#1d1d1d')); e.position.set(sx * 0.1, 0.12, 0.2); d.head.add(e);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 4), mat('#ffffff')); gl.position.set(sx * 0.1 - 0.012, 0.135, 0.242); d.head.add(gl);
    const ear = new THREE.Group(); ear.position.set(sx * 0.21, 0.2, -0.02); d.head.add(ear); box(0.08, 0.28, 0.18, dark, 0, -0.12, 0, ear); d.ears.push(ear);
  }
  for (const [x, z] of [[-0.13, 0.56], [0.13, 0.56], [-0.13, 0], [0.13, 0]]) { const l = new THREE.Group(); l.position.set(x, 0.36, z); d.rig.add(l); box(0.13, 0.34, 0.14, col, 0, -0.16, 0, l); box(0.15, 0.06, 0.18, dark, 0, -0.33, 0.02, l); d.legs.push(l); }
  d.tail = new THREE.Group(); d.tail.position.set(0, 0.1, -0.41); d.body.add(d.tail); box(0.07, 0.07, 0.32, col, 0, 0, -0.15, d.tail);
  d.g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(d.g); return d;
}
function dogAt(d, x, y, z, ry, s = 1.15) {
  d.g.visible = true; d.g.position.set(x, y, z); d.g.rotation.set(0, ry, 0); d.g.scale.setScalar(s);
  d.rig.rotation.set(0, 0, 0); d.rig.position.set(0, 0, -0.28); d.body.position.y = 0.47; d.body.scale.set(1, 1, 1); d.head.rotation.set(0, 0, 0);
  for (const l of d.legs) l.rotation.set(0, 0, 0); d.tail.rotation.set(0.8, 0, 0); d.tongue.visible = false; d.ears.forEach((e, i) => e.rotation.set(0, 0, (i ? 1 : -1) * 0.2)); return d;
}
const dogWag = (d, t, sp = 16, a = 0.6) => { d.tail.rotation.y = Math.sin(t * sp) * a; };
function dogTrot(d, ph) { const s = Math.sin(ph) * 0.55; d.legs[0].rotation.x = d.legs[3].rotation.x = s; d.legs[1].rotation.x = d.legs[2].rotation.x = -s; d.body.position.y = 0.47 + Math.abs(Math.sin(ph)) * 0.03; d.ears.forEach((e, i) => e.rotation.x = -0.3 - Math.abs(Math.sin(ph)) * 0.3); }
function dogSit(d) { d.rig.rotation.x = -0.4; d.rig.position.y = -0.18; d.legs[0].rotation.x = d.legs[1].rotation.x = 0.4; d.legs[2].rotation.x = d.legs[3].rotation.x = -1.2; }
// rear up on the hind legs (k 0..1); paw = front-leg angle relative to the body
function dogBeg(d, k, paw = -0.6) { d.rig.rotation.x = -1.0 * k; d.legs[2].rotation.x = d.legs[3].rotation.x = 1.0 * k; d.legs[0].rotation.x = d.legs[1].rotation.x = paw * k; d.head.rotation.x = 0.5 * k; }
const biscuit = makeDog('#d9a35b', '#8a5a2b', '#b07a3c'), mailDog = makeDog('#f4efe4', '#5b3a1e', '#5b3a1e');

// ---------- the golden scooter: lights, underglow and a bulb horn ----------
const GOLD = new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.45, roughness: 0.28, emissive: 0x6a4800, emissiveIntensity: 0.35 });
function makeScooter() {
  const g = new THREE.Group(), u = {}; g.userData = u;
  box(0.36, 0.07, 1.1, GOLD, 0, 0.17, 0, g); box(0.3, 0.012, 0.9, '#2a2a2a', 0, 0.21, -0.04, g, { sharp: true });
  for (const z of [-0.52, 0.55]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 18), mat('#222222')); w.rotation.z = PI / 2; w.position.set(0, 0.14, z); g.add(w); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), GOLD); hub.rotation.z = PI / 2; hub.position.copy(w.position); g.add(hub); }
  box(0.12, 0.03, 0.32, GOLD, 0, 0.31, -0.5, g); box(0.12, 0.12, 0.14, GOLD, 0, 0.25, 0.55, g);
  box(0.08, 1.0, 0.08, GOLD, 0, 0.72, 0.55, g); box(0.76, 0.06, 0.06, GOLD, 0, 1.2, 0.55, g);
  for (const x of [-0.36, 0.36]) box(0.14, 0.08, 0.08, '#1d1d1d', x, 1.2, 0.55, g);
  u.headMat = new THREE.MeshStandardMaterial({ color: 0xfffbe0, emissive: 0xfff2b0, emissiveIntensity: 0.2, roughness: 0.3 });
  u.head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), u.headMat); u.head.position.set(0, 1.0, 0.62); g.add(u.head);
  u.glowMat = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xff00ff, emissiveIntensity: 0 });
  for (const x of [-0.19, 0.19]) box(0.03, 0.035, 0.98, u.glowMat, x, 0.15, 0, g, { sharp: true });
  u.tailMat = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff0000, emissiveIntensity: 0.3 });
  box(0.16, 0.06, 0.03, u.tailMat, 0, 0.29, -0.66, g, { sharp: true });
  u.horn = new THREE.Group(); u.horn.position.set(-0.28, 1.28, 0.6); g.add(u.horn);
  box(0.05, 0.1, 0.05, GOLD, 0, -0.05, 0, u.horn);
  u.bell = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide, emissive: 0x4a3000, emissiveIntensity: 0.4 }));
  u.bell.rotation.x = -PI / 2; u.bell.position.z = 0.12; u.horn.add(u.bell);
  u.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), mat('#e63946', { roughness: 0.5 })); u.bulb.position.z = -0.05; u.horn.add(u.bulb);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(g); return g;
}
const scooter = makeScooter();
const scLight = new THREE.PointLight(0xfff0b0, 0, 7, 1.5); scene.add(scLight);
function scooterAt(sc, x, y, z, ry) { sc.visible = true; sc.position.set(x, y, z); sc.rotation.set(0, ry, 0); sc.scale.setScalar(SC); const u = sc.userData; u.headMat.emissiveIntensity = 0.15; u.glowMat.emissiveIntensity = 0; u.tailMat.emissiveIntensity = 0.3; u.bulb.scale.setScalar(1); sc.updateMatrixWorld(true); return sc; }
function scooterLights(sc, t, k = 1, flash = false) { const u = sc.userData, blink = Math.floor(t * 7) % 2; u.headMat.emissiveIntensity = (flash ? 0.6 + 2.4 * blink : 2.6) * k; u.glowMat.emissive.setHSL((t * 0.9) % 1, 1, 0.5); u.glowMat.emissiveIntensity = 2.4 * k; u.tailMat.emissiveIntensity = (0.6 + blink * 2.4) * k; sc.localToWorld(_v.set(0, 0.45, 0.2)); scLight.position.copy(_v); scLight.color.setHSL((t * 0.9) % 1, 0.7, 0.65); scLight.intensity = 7 * k; }
function honk(sc, t, times, o = {}) { const u = sc.userData; for (const T of times) { const a = t - T; if (a > -0.06 && a < 0.2) u.bulb.scale.set(1.3, 0.5, 1.3); sc.updateMatrixWorld(true); u.bell.getWorldPosition(_v); ring(_v.x, _v.y, _v.z, a, 0.3 * (o.ring || 1), 0.5); popAt(u.bell, a, { text: 'HONK!', kind: 'honk', s: o.s || 0.7, dx: o.dx ?? 70, dy: o.dy ?? -90, rot: 0.12, lines: false, life: Math.min(0.7, o.until !== undefined ? o.until - T : 9) }); } }
// a kid standing on the deck, hands on the bar
function rideOn(c, sc, t, o = {}) { sc.localToWorld(_v.set(0, 0.205, o.z ?? 0)); c.at(_v.x, _v.y, _v.z, sc.rotation.y); c.g.scale.setScalar(KID);
  c.armL.rotation.set(-0.85, 0, 0.15); c.armR.rotation.set(-0.85, 0, -0.15); c.legL.rotation.x = 0.1; c.legR.rotation.x = -0.1;
  if (o.kick) { c.legR.rotation.x = -0.15 + Math.sin(t * 7) * 0.55 * o.kick; } }
function dogOnDeck(d, sc, t) { sc.localToWorld(_v.set(0, 0.205 * SC / SC, 0.02)); dogAt(d, _v.x, _v.y, _v.z, sc.rotation.y, 1.0); d.tongue.visible = true; dogWag(d, t, 20, 0.7); d.ears.forEach(e => e.rotation.x = -0.9 + Math.sin(t * 23) * 0.25); d.head.rotation.x = -0.15; }

// ---------- props ----------
function makeTrophy() { const g = new THREE.Group(); const G = mat('#ffcc33', { metalness: 0.5, roughness: 0.3, emissive: '#6b4a00', emissiveIntensity: 0.35 });
  box(0.26, 0.07, 0.26, '#5b3a1e', 0, -0.12, 0, g); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.18, 10), G); st.position.y = 0.0; g.add(st);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.07, 0.28, 18), G); cup.position.y = 0.23; g.add(cup);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 14), G); h.position.set(s * 0.18, 0.25, 0); g.add(h); }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), G); star.position.set(0, 0.42, 0); g.add(star); return g; }
const trophy = makeTrophy();
function makePin() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 14), mat('#e2b77a')); b.rotation.z = PI / 2; b.position.x = 0.3; g.add(b); for (const x of [0.02, 0.58]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), mat('#a8743a')); h.rotation.z = PI / 2; h.position.x = x - 0.02 + (x > 0.3 ? 0.04 : 0); g.add(h); } return g; }
const pin = makePin();
function makeBone() { const g = new THREE.Group(); box(0.05, 0.05, 0.22, '#f3ead6', 0, 0, 0.08, g); for (const z of [-0.03, 0.19]) for (const x of [-0.035, 0.035]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat('#f3ead6')); k.position.set(x, 0, z); g.add(k); } return g; }
const bone = makeBone();
const tray = new THREE.Group(); { box(0.6, 0.03, 0.4, '#c0c0c0', 0, 0.0, 0.18, tray); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat('#c98a3f')); b.scale.y = 0.6; b.position.set(-0.18 + i * 0.18, 0.05, 0.18); tray.add(b); } }

// ---------- sets ----------
function signPost(parent, lines, w, h, o, x, y, z, ry, postH) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); if (postH) for (const px of [-w / 2 + 0.12, w / 2 - 0.12]) box(0.12, postH, 0.12, '#5b3a1e', px, postH / 2, -0.05, g); box(w + 0.16, h + 0.16, 0.08, o.frame || '#5b3a1e', 0, y, -0.02, g); const s = sign(lines, w, h, o); s.position.set(0, y, 0.03); g.add(s); return g; }
// bakery street: the baker's old shop (east, x>0) and the shiny new one across the road (west)
const bakeSet = new THREE.Group(); town.add(bakeSet);
signPost(bakeSet, ['BAKERY'], 2.4, 0.8, { w: 600, h: 200, bg: '#fff1d6', fg: '#8a5a34', size: 130, border: '#8a5a34' }, 7.3, 3.55, 52, -PI / 2, 4.0);
signPost(bakeSet, ['NEW BAKERY'], 3.6, 0.95, { w: 900, h: 238, bg: '#ff8fab', fg: '#ffffff', size: 140, border: '#ffffff' }, -7.3, 4.1, 52, PI / 2, 4.6);
signPost(bakeSet, ['GRAND OPENING'], 3.2, 0.6, { w: 900, h: 170, bg: '#ffd23f', fg: '#d62839', size: 110 }, -7.15, 2.95, 52, PI / 2, 0);
for (const z of [50.0, 54.0]) for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), mat(['#ff4d6d', '#06d6a0', '#118ab2'][i], { roughness: 0.35 })); b.scale.y = 1.15; b.position.set(-7.25 + (i - 1) * 0.25, 5.4 + (i % 2) * 0.35, z + (i - 1) * 0.3); bakeSet.add(b); box(0.012, 0.9, 0.012, '#ffffff', b.position.x, b.position.y - 0.75, b.position.z, bakeSet); }
// mailbox by the mailman's route
const mailSet = new THREE.Group(); town.add(mailSet);
{ box(0.1, 1.0, 0.1, '#5b3a1e', 6.6, 0.66, 82.6, mailSet); box(0.36, 0.34, 0.56, '#2f6fb5', 6.6, 1.3, 82.6, mailSet); box(0.04, 0.2, 0.05, '#e63946', 6.8, 1.5, 82.5, mailSet); }
// bingo hall (off in its own space)
const hall = new THREE.Group(); hall.position.set(400, 0, 0); scene.add(hall); makeInterior(400, 0, 14, 12);
{ box(14, 0.2, 12, '#b07d52', 0, -0.08, 0, hall, { sharp: true }); box(14, 7, 0.3, '#2f7f8f', 0, 3.5, -4, hall, { sharp: true }); box(0.3, 7, 12, '#2a7282', -6, 3.5, 0, hall, { sharp: true }); box(0.3, 7, 12, '#2a7282', 6, 3.5, 0, hall, { sharp: true });
  box(14, 0.5, 0.34, '#1f5a66', 0, 0.25, -3.84, hall);
  const b = sign(['BINGO'], 4.2, 1.3, { w: 900, h: 280, bg: '#ffd23f', fg: '#d62839', size: 210, border: '#d62839' }); const sg = new THREE.Group(); hall.add(sg); hall.userData.signG = sg; b.position.set(0, 5.8, -3.83); sg.add(b);
  for (let i = 0; i < 16; i++) { const a = i / 16; const x = (a < 0.5 ? -2.3 + a * 2 * 4.6 : 2.3 - (a - 0.5) * 2 * 4.6), y = a < 0.5 ? 6.58 : 5.02; const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffd27a, emissiveIntensity: 1.6 })); l.position.set(x, y, -3.8); sg.add(l); }
  box(1.7, 1.25, 0.06, '#d62839', -0.55, 3.65, -3.82, hall); const cal = sign(['DECEMBER', 'TUESDAY'], 1.5, 1.05, { w: 420, h: 300, bg: '#ffffff', fg: '#222222', size: [52, 84] }); cal.position.set(-0.55, 3.6, -3.78); hall.add(cal);
  const tb = new THREE.Group(); tb.position.set(0.3, 0, -2.6); hall.add(tb); box(5.2, 0.1, 1.1, '#f4f1e8', 0, 0.95, 0, tb); for (const x of [-2.4, 2.4]) box(0.1, 0.9, 0.9, '#8a5a34', x, 0.45, 0, tb);
  const cardTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fffbe6'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#2f6fb5'; g.lineWidth = 3; for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(8 + i * 22.4, 8); g.lineTo(8 + i * 22.4, 120); g.stroke(); g.beginPath(); g.moveTo(8, 8 + i * 22.4); g.lineTo(120, 8 + i * 22.4); g.stroke(); } const r = rng(3); g.fillStyle = '#e63946'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(19 + Math.floor(r() * 5) * 22.4, 19 + Math.floor(r() * 5) * 22.4, 8, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (let i = 0; i < 6; i++) { const cd = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: cardTex })); cd.rotation.x = -PI / 2; cd.rotation.z = (i % 3 - 1) * 0.15; cd.position.set(-2.1 + i * 0.75, 1.01, 0.1); tb.add(cd); }
  const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), new THREE.MeshStandardMaterial({ color: 0xffcc33, wireframe: true })); cage.position.set(1.9, 1.45, -0.1); tb.add(cage); hall.userData.cage = cage;
  for (let i = 0; i < 5; i++) { const bb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(['#ffffff', '#ffd23f', '#e63946', '#2f6fb5', '#06d6a0'][i])); bb.position.set(1.9 + (i - 2) * 0.08, 1.38 + (i % 2) * 0.08, -0.1); tb.add(bb); }
  for (const x of [-3, 0, 3]) { const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 0.35, 16, 1, true), mat('#ffd23f', { side: THREE.DoubleSide })); lamp.position.set(x, 5.9, -0.5); hall.add(lamp); box(0.03, 1.2, 0.03, '#333333', x, 6.6, -0.5, hall); } }
const hallLight = new THREE.PointLight(0xffe2b0, 0, 16, 1.2); hallLight.position.set(400, 4.5, 1.5); scene.add(hallLight);
// Leo's bedroom
const room = new THREE.Group(); room.position.set(400, 0, 40); scene.add(room); makeInterior(400, 40, 12, 10);
{ box(12, 0.2, 10, '#c49a6c', 0, -0.08, 0, room, { sharp: true }); box(12, 6, 0.3, '#a8d8f0', 0, 3, -3.5, room, { sharp: true }); box(0.3, 6, 10, '#98cce6', -5, 3, 0, room, { sharp: true }); box(0.3, 6, 10, '#98cce6', 5, 3, 0, room, { sharp: true });
  box(12, 0.3, 0.32, '#ffffff', 0, 0.15, -3.36, room);
  const bed = inst('bedDouble', 2.2); bed.position.set(0.9, 0.02, -2.2); room.add(bed); room.userData.bed = bed;
  const rug = inst('rugRound', 3.0); rug.position.set(0, 0.025, 0.2); room.add(rug);
  const lampT = inst('cabinetBedDrawerTable', 2.2); lampT.position.set(-0.4, 0.02, -2.9); room.add(lampT);
  const bear = inst('bear', 2.4); bear.position.set(-3.6, 0.02, -2.6); bear.rotation.y = 0.5; room.add(bear);
  box(1.3, 0.9, 0.05, '#ffd23f', -0.9, 3.1, -3.33, room); box(0.9, 0.12, 0.03, '#2f80ed', -0.9, 3.0, -3.3, room); { const w1 = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), mat('#2f80ed')); w1.position.set(-1.2, 2.82, -3.3); room.add(w1); const w2 = w1.clone(); w2.position.x = -0.6; room.add(w2); }
  const win = box(1.8, 1.4, 0.05, '#cfeaff', 1.9, 3.2, -3.33, room, { emissive: '#bfe4ff', emissiveIntensity: 0.6 }); box(1.9, 0.08, 0.08, '#ffffff', 1.9, 3.2, -3.3, room); box(0.08, 1.5, 0.08, '#ffffff', 1.9, 3.2, -3.3, room);
  for (const x of [-1.35, -1.0]) { const s = box(0.3, 0.1, 0.36, '#e63946', x, 0.07, 1.1, room); s.rotation.y = 0.3; box(0.31, 0.03, 0.37, '#ffffff', x, 0.04, 1.1, room).rotation.y = 0.3; } }
const roomLight = new THREE.PointLight(0xffe6c0, 0, 14, 1.2); roomLight.position.set(400, 3.5, 42); scene.add(roomLight);
// the mayor's field: our tree, a hill, and the next town's bigger tree peeking over it
function makeXmasTree(seed) { const g = new THREE.Group(); box(0.5, 0.7, 0.5, '#6d4c41', 0, 0.35, 0, g);
  [[1.7, 1.9, 1.5], [1.35, 1.7, 2.6], [0.95, 1.5, 3.6]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat('#2e8b57')); c.position.y = y; c.castShadow = true; g.add(c); });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffc000, emissiveIntensity: 1.2 })); star.position.y = 4.55; g.add(star);
  const r = rng(seed); for (let i = 0; i < 22; i++) { const a = r() * 6.28, y = 1.0 + r() * 3.0, rad = 1.6 * (1 - (y - 0.8) / 3.8) + 0.08; const o = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat(['#d62839', '#ffd23f', '#2f6fe0', '#ffffff'][i % 4], { metalness: 0.4, roughness: 0.3 })); o.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); g.add(o); }
  return g; }
const field = new THREE.Group(); field.position.set(-200, 0, 0); scene.add(field);
const ourTree = makeXmasTree(4); ourTree.position.set(-0.3, 0, -2.0); field.add(ourTree);
const hill = new THREE.Mesh(new THREE.SphereGeometry(22, 40, 16, 0, PI * 2, 0, PI / 2), mat('#68b84a', { roughness: 1 })); hill.scale.y = 0.32; hill.position.set(4, -0.2, -40); hill.receiveShadow = true; field.add(hill);
const theirTree = makeXmasTree(9); field.add(theirTree);
const nextSign = signPost(field, ['NEXT TOWN'], 4.4, 1.2, { w: 800, h: 212, bg: '#1f7a3a', fg: '#ffffff', size: 130, frame: '#ffffff' }, 4.0, 2.0, -19.0, 0.0, 2.6);
// thought bubble with a tiny screaming Leo inside
const bubble = new THREE.Group(); scene.add(bubble);
{ const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.35 });
  for (const [x, y, r] of [[0, 0, 0.55], [0.52, 0.08, 0.42], [-0.52, 0.06, 0.44], [0.26, 0.38, 0.42], [-0.28, 0.36, 0.42], [0, -0.3, 0.42], [0.46, -0.24, 0.34], [-0.46, -0.22, 0.34]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); s.position.set(x, y, -0.1); s.scale.z = 0.3; bubble.add(s); }
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshStandardMaterial({ color: 0xff5a5a, emissive: 0xff3030, emissiveIntensity: 0.5 })); inner.position.z = 0.05; inner.scale.y = 0.8; bubble.add(inner);
  for (const [x, y, r] of [[-0.6, -0.72, 0.12], [-0.82, -0.98, 0.08]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m); s.position.set(x, y, 0); bubble.add(s); } }
let BUBBLE = 0;
// tumbleweed for "total silence"
const tumble = new THREE.Group(); scene.add(tumble);
{ const m = mat('#a07a46', { roughness: 1 }); const r = rng(12); for (let i = 0; i < 9; i++) { const tr = new THREE.Mesh(new THREE.TorusGeometry(0.24 + r() * 0.08, 0.022, 5, 18), m); tr.rotation.set(r() * 6.28, r() * 6.28, 0); tumble.add(tr); } }
// sparkles (little gold stars)
const sparks = []; for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshStandardMaterial({ color: 0xfff2a0, emissive: 0xffd000, emissiveIntensity: 2 })); scene.add(s); sparks.push(s); }
let spI = 0; function spark(x, y, z, t, i) { if (spI >= sparks.length) return; const s = sparks[spI++]; const k = Math.abs(Math.sin(t * 4 + i * 1.7)); s.visible = true; s.position.set(x, y, z); s.scale.set(k * 0.8, k * 1.5, k * 0.8); s.rotation.y = t * 3; }

// ---------- crowds ----------
// watchers standing along both sidewalks, turning (turn 0..1) from idle to face (fx, fz)
function watchers(t, z0, z1, fx, fz, turn = 1, o = {}) {
  const from = o.from ?? 14, n = o.n ?? 20;
  for (let i = 0; i < n; i++) { const k = crowd[from + i]; const [a, b, c, d] = crowdSeed[from + i]; const side = i % 2 ? 1 : -1;
    const x = side * (4.3 + c * 2.0), z = z0 + (i + 0.5) / n * (z1 - z0) + (a - 0.5) * 1.0;
    const idle = (side > 0 ? -PI / 2 : PI / 2) + (b - 0.5) * 1.4, face = Math.atan2(fx - x, fz - z);
    const tk = clamp(turn * 1.25 - d * 0.25);
    k.at(x, SW, z, lerpA(idle, face, easeInOutBack(tk, 1.2))); k.headG.rotation.z = Math.sin(t * 1.3 + i) * 0.05;
    if (o.expr) k.setExpr(o.expr); if (o.look) k.headG.rotation.x = o.look; if (o.gasp) gasp(k, t - (o.gasp + d * 0.15)); }
}
function gasp(c, age) { if (age < 0) return; const k = easeOutBack(clamp(age / 0.25), 2); c.setExpr('shock'); c.armL.rotation.set(-0.4 * k, 0, -2.3 * k); c.armR.rotation.set(-0.4 * k, 0, 2.3 * k); c.headG.rotation.x = -0.25 * k; c.hips.rotation.x = -0.08 * k; c.g.position.y += Math.sin(clamp(age / 0.3) * PI) * 0.12; }
// tiptoe: big careful steps, hands up, up on the toes
function tiptoe(c, ph, k = 1) { const s = Math.sin(ph); c.legL.rotation.x = s * 0.55 * k; c.legR.rotation.x = -s * 0.55 * k; c.armL.rotation.set(-1.05 - 0.15 * s, 0, 0.2); c.armR.rotation.set(-1.05 + 0.15 * s, 0, -0.2); c.hips.position.y = 0.84 + Math.abs(Math.cos(ph)) * 0.05; c.hips.rotation.x = 0.12; c.headG.rotation.y = Math.sin(ph * 0.5) * 0.3; }
const CAMEO = [[baker, 1, 0.0], [mailman, 1, 0.08], [grandma, 1, 0.14], [sister, 1, 0.14], [mayor, 1, 0.06], [neighbor, 1, 0.1]];
function cameos(t, spots, fx, fz, turn = 1, o = {}) {
  CAMEO.forEach(([c], i) => { const [x, z, idle] = spots[i]; place(c, x, SW, z, lerpA(idle, Math.atan2(fx - x, fz - z), easeInOutBack(clamp(turn * 1.2 - i * 0.04), 1.2)));
    c.headG.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.05; if (o.expr) c.setExpr(o.expr); if (o.look) c.headG.rotation.x = o.look; if (o.gasp) gasp(c, t - o.gasp - i * 0.04); });
  if (o.pin) { baker.armR.rotation.x = -0.5; baker.hold(pin, 'R'); pin.position.set(0, -0.05, 0.04); pin.rotation.set(0, PI / 2, -0.4); }
}
// street A (where Leo stands); cameo spots along the sidewalks
const LA = [-1.0, 60];
const SPOTS_A = [[4.7, 63.2, -PI / 2], [-4.6, 57.4, PI / 2], [-4.5, 63.8, PI / 2], [-5.3, 64.6, PI / 2], [4.8, 58.0, -PI / 2], [5.6, 66.2, -PI / 2]];

// ---------- the hook: Kai's shoes squeak at Biscuit zooming off on HIS scooter ----------
const KB = [1.3, 75];
const HOOK_CAM = [[1.05, 0.95, 71.6], [1.1, 0.95, 71.85], [1.25, 1.12, 75], [1.25, 1.12, 75]];
const HOOK_SQ = [-0.1, 0.62, 1.22];
function farScooter(t) { scooterAt(scooter, -1.1 + Math.sin(t * 2.2) * 0.5, YR, 101 + Math.sin(t * 1.3) * 0.6, Math.sin(t * 2.2 + 1.2) * 0.4); scooterLights(scooter, t, 1, true); dogOnDeck(biscuit, scooter, t); }
function hookKai(lt, amp = 1.5, until) {
  place(kai, KB[0], YR, KB[1], PI, KID); jealous(kai, 1); crossArms(kai); kai.headG.rotation.y = 0.35; kai.headG.rotation.z = Math.sin(lt * 2.4) * 0.04;
  sq(kai, lt, HOOK_SQ, amp, { s: 1.0, kind: 'big', text: 'SQUEAK!', stack: false, until });
  farScooter(lt);
}

// ---------- per-frame reset and overlay ----------
let FLASH = 0, WHIP = 0, DIM = 0;
const tmpC = document.createElement('canvas'); tmpC.width = W; tmpC.height = H; const tctx = tmpC.getContext('2d');
function frameReset() {
  POPS.length = 0; FLASH = 0; WHIP = 0; DIM = 0; BUBBLE = 0; spI = 0;
  for (const c of chars) { c.setExpr(c.baseExpr); for (const s of shoesOf(c)) { s.scale.set(1, 1, 1); s.position.y = -0.76; } }
  feet('shoes'); scLight.intensity = 0; hallLight.intensity = 0; roomLight.intensity = 0; ground.visible = true;
  for (const s of sparks) s.visible = false;
}
function afterShot() {
  if (BUBBLE > 0.01) { // bubble faces the camera, up and to the side of Leo's head
    bubble.visible = true; leo.g.updateMatrixWorld(true); leo.headG.getWorldPosition(_v); _v.y += 0.86; _v2.set(0.02, 0, 0).applyQuaternion(camera.quaternion); _v.add(_v2);
    bubble.position.copy(_v); bubble.quaternion.copy(camera.quaternion); bubble.scale.setScalar(BUBBLE * 0.72);
    _v2.set(0, -0.32, 0.22).multiplyScalar(BUBBLE * 0.72).applyQuaternion(camera.quaternion); place(leoIn, _v.x + _v2.x, _v.y + _v2.y, _v.z + _v2.z, Math.atan2(camera.position.x - _v.x, camera.position.z - _v.z), 0.2 * BUBBLE);
    leoIn.setExpr('yell'); armsUp(leoIn, FRAME_T, 1.4); leoIn.g.position.x += Math.sin(FRAME_T * 47) * 0.01; leoIn.headG.rotation.z = Math.sin(FRAME_T * 31) * 0.15;
  }
}
let FRAME_T = 0;
function postDraw(t) {
  if (DIM > 0) { ctx.fillStyle = `rgba(10,10,30,${DIM})`; ctx.fillRect(0, 0, W, H); }
  if (WHIP > 1) { tctx.drawImage(out, 0, 0); ctx.globalAlpha = 0.22; for (let k = 1; k <= 5; k++) ctx.drawImage(tmpC, -WHIP * k / 5, 0); ctx.globalAlpha = 1; }
  for (const p of POPS) drawPop(p);
  if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); }
}
const specials = [bakeSet, mailSet, hall, room, field, bubble, tumble, scooter, biscuit.g, mailDog.g];
const lookAtXZ = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

const PUNCH = [8.12, 14.92, 17.08, 26.0, 27.74, 34.4, 35.2, 41.88, 45.12, 47.74, 49.62, 54.04, 57.34, 61.6, 63.66, 64.52];
const SHOTS = [
  // 1a. HOOK: Kai's lime sneakers squeak (big pops) while Biscuit zooms off on his scooter behind him
  { s: 0, e: 1.5, f(lt, u, t) { setTOD('day', V([1, 0, 76])); hookKai(lt); cam(...HOOK_CAM, u, 50); } },
  // 1b. crane up: a jealous street, squeaks popping everywhere
  { s: 1.5, e: 2.46, f(lt, u, t) { setTOD('day', V([1, 0, 76])); hookKai(t, 1.5, 1.5); crowdStreet(t, 70, 96);
    [[2, 1.62], [4, 1.86], [7, 2.1]].forEach(([i, T]) => { const k = crowd[i]; jealous(k, i % 2 ? 1 : -1); sq(k, t, [T], 1, { s: 0.6, dy: -60, stack: false, life: 0.23 }); });
    cam(HOOK_CAM[0], [-0.4, 4.6, 66.5], HOOK_CAM[2], [0.6, -0.6, 80], ease(u), 50); } },
  // 2a. "See the baker?"
  { s: 2.46, e: 3.36, f(lt, u, t) { setTOD('day', V([5, 0, 52])); bakeSet.visible = true; bakerScene(t, 0);
    cam([0.2, 2.6, 51.0], [0.6, 2.6, 51.15], [6.2, 1.9, 52], [6.2, 1.9, 52], u, 50); } },
  // 2b. "A new bakery opened across the street": whip from the baker to the new shop and its queue
  { s: 3.36, e: 4.95, f(lt, u, t) { setTOD('day', V([0, 0, 52])); bakeSet.visible = true; bakerScene(t, 1);
    const k = easeInOutBack(seg(lt, 0.08, 0.6), 1.3); WHIP = Math.max(0, Math.sin(seg(lt, 0.08, 0.6) * PI)) * 70 * (seg(lt, 0.08, 0.6) < 1 ? 1 : 0);
    camera.position.set(lerp(3.6, 3.2, ease(u)), 1.9, lerp(46.6, 46.9, ease(u))); look.set(lerp(6.0, -6.8, k), lerp(1.8, 1.5, k), lerp(52, 52.4, k)); camera.fov = 50; camera.updateProjectionMatrix(); camera.lookAt(look); } },
  // 2c. "Squeak."
  { s: 4.95, e: 5.95, f(lt, u, t) { setTOD('day', V([5, 0, 52])); bakeSet.visible = true; bakerScene(t, 2);
    cam([1.4, 2.0, 51.4], [1.6, 2.0, 51.5], [6.0, 2.1, 52], [6.0, 2.1, 52], u, 52); } },
  // 3a. "The mailman?"
  { s: 5.95, e: 6.62, f(lt, u, t) { setTOD('day', V([5, 0, 85])); mailScene(t);
    cam([1.2, 1.75, 81.3], [1.4, 1.75, 81.5], [5.0, 1.35, 84.6], [5.0, 1.35, 84.6], u, 50); } },
  // 3b. "His dog likes the neighbor better"
  { s: 6.62, e: 8.0, f(lt, u, t) { setTOD('day', V([5, 0, 86])); mailScene(t);
    cam([0.3, 2.0, 77.0], [0.5, 1.95, 77.4], [5.2, 1.2, 86.0], [5.2, 1.15, 86.2], u, 50); } },
  // 3c. "Squeak, squeak."
  { s: 8.0, e: 9.22, f(lt, u, t) { setTOD('day', V([5, 0, 85])); mailScene(t);
    cam([1.9, 1.2, 82.0], [2.0, 1.2, 82.2], [5.3, 1.45, 84.4], [5.3, 1.45, 84.4], u, 52); } },
  // 4a. bingo hall: Grandma and her lookalike sister; the sister hoists the trophy
  { s: 9.22, e: 10.9, f(lt, u, t) { bingoScene(t);
    cam([400.1, 2.05, 5.6], [400.1, 2.0, 5.1], [400.1, 1.25, -1.6], [400.1, 1.2, -1.6], u, 58); } },
  // 4b. "to her own sister": same face, one trophy
  { s: 10.9, e: 11.66, f(lt, u, t) { bingoScene(t);
    cam([400.0, 2.0, 3.5], [400.0, 2.0, 3.3], [400.0, 1.75, -1.0], [400.0, 1.75, -1.0], u, 40); } },
  // 4c. slippers squeaking since Tuesday: low on the slippers, crane up to Grandma and the calendar
  { s: 11.66, e: 14.63, f(lt, u, t) { bingoScene(t);
    const k = ease(seg(lt, 0.9, 2.3));
    cam([399.3, 0.42, 0.75], [399.0, 1.75, 3.2], [399.45, 0.25, -1.0], [399.3, 1.7, -2.0], k, 50); } },
  // 5a. "The mayor squeaks"
  { s: 14.63, e: 15.9, f(lt, u, t) { mayorScene(t);
    cam([-198.7, 1.75, 4.2], [-198.6, 1.75, 4.5], [-199.3, 1.75, -0.5], [-199.3, 1.75, -0.5], u, 50); } },
  // 5b. "every time the next town gets a bigger Christmas tree": two trees, one hill
  { s: 15.9, e: 18.52, f(lt, u, t) { mayorScene(t);
    DOF = 0.45; cam([-199.7, 1.55, 6.5], [-199.6, 1.6, 8.5], [-199.3, 1.42, 0], [-199.3, 1.5, 0], ease(u), 56); } },
  // 6a. "Everybody squeaks."
  { s: 18.52, e: 19.45, f(lt, u, t) { setTOD('day', V([0, 0, 52])); crowdStreet(t, 34, 76); watchers(t, 42, 70, 0, 56, 0, { n: 14 });
    [[0, 18.56], [3, 18.7], [5, 18.84], [16, 18.98], [9, 19.12], [21, 19.26], [12, 18.62], [24, 19.05]].forEach(([i, T], j) => { const k = crowd[i]; if (!k.g.visible) return; jealous(k, j % 2 ? 1 : -1); sq(k, t, [T], 1, { s: 0.55, dy: -50, dx: j % 2 ? 40 : -40 }); });
    cam([0.4, 5.2, 36.5], [0.4, 4.8, 38.0], [0.0, 1.0, 54], [0.0, 1.0, 55], u, 52); } },
  // 6b. "Except me." (Leo, perfectly silent)
  { s: 19.45, e: 20.36, f(lt, u, t) { streetA(t); leoIntro(t, lt, 0);
    cam([-1.5, 1.35, 56.1], [-1.5, 1.35, 56.4], [-1.5, 1.2, 60], [-1.5, 1.2, 60], u, 50); } },
  // 6c. "I'm Leo," (wave)
  { s: 20.36, e: 21.5, f(lt, u, t) { streetA(t); leoIntro(t, lt, 1);
    cam([-1.5, 1.35, 56.4], [-1.5, 1.35, 56.7], [-1.5, 1.2, 60], [-1.5, 1.2, 60], u, 50); } },
  // 6d. "this is my dog Biscuit,"
  { s: 21.5, e: 22.2, f(lt, u, t) { streetA(t); leoIntro(t, lt, 2);
    cam([-1.45, 1.05, 56.3], [-1.45, 1.05, 56.6], [-1.4, 0.9, 60], [-1.4, 0.9, 60], u, 50); } },
  // 6e. "and my shoes have never made a sound." (a hop: no squeak, just dust)
  { s: 22.2, e: 24.63, f(lt, u, t) { streetA(t); leoIntro(t, lt, 3);
    cam([-0.85, 0.45, 57.6], [-0.9, 0.5, 57.9], [-1.0, 0.95, 60], [-1.0, 0.95, 60], u, 56); } },
  // 7a. "Then my best friend Kai" rolls up
  { s: 24.63, e: 25.4, f(lt, u, t) { streetA(t); kaiArrive(t);
    cam([-2.8, 1.5, 56.4], [-2.7, 1.48, 56.6], [0.1, 1.05, 63.0], [0.15, 1.03, 62.8], u, 50); } },
  // 7a2. hero tracking shot on the word "Kai": low, just ahead of the rolling scooter
  { s: 25.4, e: 26.0, f(lt, u, t) { streetA(t); kaiArrive(t);
    const z = lerp(80, KAI_STOP[1], 1 - Math.pow(1 - seg(t, 24.7, 26.0), 2.4)), z0 = lerp(64.3, KAI_STOP[1], 0.6);
    cam([KAI_STOP[0] + 1.25, 0.75, z0 - 3.1 + (z - z0) * 0.55], [KAI_STOP[0] + 1.25, 0.75, z0 - 3.1 + (z - z0) * 0.55], [KAI_STOP[0], 1.12, z], [KAI_STOP[0], 1.12, z], u, 50); } },
  // 7b. "got a golden scooter." hero close-up
  { s: 26.0, e: 26.68, f(lt, u, t) { streetA(t); kaiArrive(t);
    cam([3.9, 0.9, 58.6], [4.1, 1.0, 60.4], [0.9, 0.85, 61.3], [0.9, 0.87, 61.4], u, 48); } },
  // 7c. "With lights."
  { s: 26.68, e: 27.3, f(lt, u, t) { streetA(t); kaiArrive(t);
    cam([0.6, 0.9, 58.1], [0.65, 0.92, 58.3], [0.9, 0.95, 61.4], [0.9, 0.97, 61.4], u, 50); } },
  // 7d. "And a horn."
  { s: 27.3, e: 28.36, f(lt, u, t) { streetA(t); kaiArrive(t);
    cam([3.0, 1.45, 58.3], [2.9, 1.43, 58.5], [0.9, 1.05, 61.2], [0.9, 1.05, 61.2], u, 50); } },
  // 7e. "Biscuit loved the horn."
  { s: 28.36, e: 30.08, f(lt, u, t) { streetA(t); kaiArrive(t);
    cam([3.9, 1.4, 56.6], [3.8, 1.4, 56.8], [0.9, 0.95, 60.8], [0.9, 0.95, 60.8], u, 50); } },
  // 8a. "The whole street went quiet." every head turns to Leo
  { s: 30.08, e: 31.45, f(lt, u, t) { streetA(t, { turn: seg(lt, 0.15, 0.9) }); standKai(t);
    cam([-0.5, 4.8, 51.0], [-0.4, 4.5, 51.8], [0.0, 1.0, 61], [0.0, 1.0, 61], u, 50); } },
  // 8b. "Everybody looked at my feet." top-down: a ring of heads bent over Leo's shoes
  { s: 31.45, e: 33.25, f(lt, u, t) { ringOfFaces(t, lt);
    cam([LA[0], 4.0, LA[1] - 2.6], [LA[0], 3.4, LA[1] - 2.0], [LA[0], 0.4, LA[1] + 0.2], [LA[0], 0.15, LA[1]], u, 50); } },
  // 9a. "Nothing. Total silence." (tumbleweed)
  { s: 33.25, e: 34.36, f(lt, u, t) { ringOfFaces(t, 99); leo.headG.rotation.x = 0;
    tumble.visible = true; DOF = 0.45; const x = lerp(LA[0] + 0.5, LA[0] - 0.5, lt / 1.11); tumble.position.set(x, 0.24 + Math.abs(Math.sin(lt * 5)) * 0.07, LA[1] - 1.0); tumble.rotation.set(0, 0, -x / 0.24); tumble.scale.setScalar(0.8); // a slow roll across the whole shot
    cam([LA[0] + 0.1, 0.34, LA[1] - 2.7], [LA[0] + 0.1, 0.33, LA[1] - 2.55], [LA[0], 0.17, LA[1]], [LA[0], 0.17, LA[1]], u, 50); } },
  // 9b. "I smiled."
  { s: 34.36, e: 35.16, f(lt, u, t) { ringOfFaces(t, 99); leo.headG.rotation.x = 0; leo.setExpr('grin');
    cam([LA[0], 1.6, LA[1] - 2.5], [LA[0], 1.6, LA[1] - 2.3], [LA[0], 1.45, LA[1]], [LA[0], 1.45, LA[1]], u, 44); } },
  // 9c. "Inside, I was screaming." thought bubble
  { s: 35.16, e: 36.8, f(lt, u, t) { ringOfFaces(t, 99); leo.headG.rotation.x = 0; leo.setExpr('grin'); leo.headG.rotation.z = Math.sin(t * 40) * 0.02 * seg(lt, 0.2, 0.5);
    BUBBLE = easeOutBack(seg(lt, 0.02, 0.3), 1.8); kai.g.position.x -= 0.6; mayor.g.position.x -= 0.6; // keep their hair and hat off the bubble's edge
    cam([LA[0] + 0.15, 1.85, LA[1] - 3.8], [LA[0] + 0.15, 1.85, LA[1] - 4.1], [LA[0] + 0.15, 1.45, LA[1]], [LA[0] + 0.15, 1.45, LA[1]], u, 50, 0.012 * seg(lt, 0.1, 0.4), t); } },
  // 10. "Kai let me ride it. I said, 'It's okay, I guess.'"
  { s: 36.8, e: 39.65, f(lt, u, t) { const z = rideZ(t); streetA(t, { turn: 1, noLeo: true }); leoRide(t, lt);
    cam([-2.4, 1.45, z + 3.2], [-2.2, 1.45, z + 3.0], [0.4, 1.05, z], [0.4, 1.05, z], 0, 50); } },
  // 11. "Squeak." the first one: tiny
  { s: 39.65, e: 40.3, f(lt, u, t) { streetA(t, { turn: 1, noLeo: true }); leoRide(t, 99);
    cam([-1.2, 0.85, 63.9], [-1.15, 0.83, 63.7], [0.4, 0.82, 61.2], [0.4, 0.8, 61.2], u, 50); } },
  // 12a. "One tiny squeak."
  { s: 40.3, e: 41.36, f(lt, u, t) { streetA(t, { turn: 1, noLeo: true }); leoRide(t, 99); leo.setExpr('nervous');
    cam([0.1, 1.62, 63.7], [0.15, 1.6, 63.4], [0.4, 1.5, 61.2], [0.4, 1.5, 61.2], u, 44); } },
  // 12b. "The whole street gasped."
  { s: 41.36, e: 41.98, f(lt, u, t) { streetA(t, { turn: 1, noLeo: true, gasp: 41.42 }); leoRide(t, 99); leo.setExpr('nervous');
    cam([0.6, 1.8, 63.4], [0.7, 1.8, 63.5], [5.2, 1.95, 64.4], [5.2, 1.95, 64.4], u, 50); } },
  // 12c. whip-pan from the crowd to Leo's feet
  { s: 41.98, e: 42.78, f(lt, u, t) { streetA(t, { turn: 1, noLeo: true, gasp: 41.42 }); leoRide(t, 99); leo.setExpr('nervous');
    const k = easeInOutBack(seg(lt, 0.04, 0.32), 1.6), sp = Math.sin(seg(lt, 0.04, 0.32) * PI); WHIP = seg(lt, 0.04, 0.32) < 1 ? sp * 90 : 0;
    camera.position.set(-1.0, 0.8, 63.4 - 0.15 * ease(seg(lt, 0.3, 0.8))); look.set(lerp(5.5, 0.4, k), lerp(1.9, 0.15, k), lerp(64.5, 61.2, k)); camera.fov = 50; camera.updateProjectionMatrix(); camera.lookAt(look); } },
  // 13a. "I tiptoed home."
  { s: 42.78, e: 43.66, f(lt, u, t) { const z = tipZ(t); tiptoeHome(t);
    cam([0.0, 1.5, z + 3.6], [0.0, 1.5, z + 3.6], [0.3, 1.0, z], [0.3, 1.0, z], 0, 50); } },
  // 13b. "The whole street followed me."
  { s: 43.66, e: 44.96, f(lt, u, t) { const z = tipZ(t); tiptoeHome(t);
    cam([-1.4, 3.9, z + 7.4], [-1.2, 3.7, z + 7.2], [0.0, 0.1, z - 2.8], [0.0, 0.1, z - 2.8], u, 50); } },
  // 13c. "Squeak, squeak, squeak." low on Leo's feet, the crowd freezing behind
  { s: 44.96, e: 46.63, f(lt, u, t) { const z = tipZ(t); tiptoeHome(t);
    cam([1.3, 0.65, z + 3.0], [1.3, 0.65, z + 3.0], [0.3, 0.75, z], [0.3, 0.75, z], 0, 52); } },
  // 14a. bedroom: "I tried socks."
  { s: 46.63, e: 47.42, f(lt, u, t) { bedroom(t, 'socks');
    cam([400.3, 1.35, 43.7], [400.3, 1.3, 43.5], [400.35, 1.0, 40], [400.35, 1.0, 40], u, 50); } },
  // 14b. "The socks squeaked."
  { s: 47.42, e: 48.42, f(lt, u, t) { bedroom(t, 'socks'); biscuit.g.visible = false; // he'd only be a sliver at the edge here
    cam([400.35, 0.85, 43.1], [400.4, 0.85, 42.9], [400.0, 0.9, 40], [400.0, 0.9, 40], u, 52); } },
  // 14c. "I tried bare feet."
  { s: 48.42, e: 49.3, f(lt, u, t) { bedroom(t, 'bare');
    cam([400.3, 1.35, 43.6], [400.3, 1.3, 43.4], [400.35, 1.0, 40], [400.35, 1.0, 40], u, 50); } },
  // 14d. "My toes squeaked."
  { s: 49.3, e: 50.73, f(lt, u, t) { bedroom(t, 'bare');
    cam([400.25, 0.42, 42.1], [400.25, 0.4, 41.95], [400.0, -0.15, 40.1], [400.0, -0.15, 40.1], u, 46); } },
  // 15a. "So I did the scariest thing ever." (sky dims, Leo shaking)
  { s: 50.73, e: 52.22, f(lt, u, t) { streetB(t); confess(t, lt, 0); DIM = 0.28 * ease(seg(lt, 0, 0.8));
    { const lx = lerp(-4.8, LX, seg(t, 50.73, 52.4)); cam([lx + 2.6, 0.8, 73.6], [lx + 2.6, 0.8, 73.6], [lx, 1.2, 74.85], [lx, 1.2, 74.85], 0, 48, 0.006, t); }; } },
  // 15b. "I told Kai the truth."
  { s: 52.22, e: 53.81, f(lt, u, t) { streetB(t); confess(t, lt, 1); DIM = 0.28 * (1 - ease(seg(lt, 0.8, 1.5)));
    cam([0.78, 2.05, 71.6], [0.78, 2.0, 71.9], [0.78, 0.62, 75.6], [0.78, 0.62, 75.6], u, 50); } },
  // 16a. "I'm jealous."
  { s: 53.81, e: 54.5, f(lt, u, t) { streetB(t); confess(t, lt, 2);
    cam([1.9, 1.48, 73.75], [1.85, 1.48, 73.85], [0.45, 1.25, 75.05], [0.45, 1.25, 75.05], u, 44); } },
  // 16b. "Your scooter is the coolest thing I've ever seen."
  { s: 54.5, e: 57.17, f(lt, u, t) { streetB(t); confess(t, lt, 3);
    cam([0.9, 1.95, 71.9], [0.85, 1.9, 72.25], [0.75, 0.6, 75.8], [0.7, 0.6, 75.8], u, 50); } },
  // 17. "Kai grinned. 'Want to share it?'"
  { s: 57.17, e: 58.83, f(lt, u, t) { streetB(t); confess(t, lt, 4);
    DOF = 0.5; cam([-1.35, 1.5, 78.3], [-1.3, 1.48, 78.15], [0.9, 0.78, 75.75], [0.95, 0.78, 75.7], u, 52); } },
  // 18a. "My shoes went quiet."
  { s: 58.83, e: 60.0, f(lt, u, t) { streetB(t); ending(t, lt, 0);
    cam([1.65, 0.45, 73.0], [1.6, 0.43, 73.2], [LX, 0.0, 75.0], [LX, 0.0, 75.0], u, 50); } },
  // 18b. "Then Biscuit hopped on the scooter"
  { s: 60.0, e: 61.56, f(lt, u, t) { streetB(t); ending(t, lt, 1);
    cam([2.6, 1.3, 79.6], [2.5, 1.25, 79.4], [0.2, 0.8, 76.0], [0.2, 0.8, 76.0], u, 50); } },
  // 18c. "and zoomed off, honking."
  { s: 61.56, e: 63.17, f(lt, u, t) { streetB(t); ending(t, lt, 2); const sz = scooter.position.z;
    cam([0.55, 3.2, 67.4], [0.55, 3.3, 67.8], [0.5, 1.0, Math.min(sz, 84)], [0.4, 1.0, Math.min(sz, 92)], u, 50); } },
  // 19a. "Kai's shoes squeaked"
  { s: 63.17, e: 64.0, f(lt, u, t) { streetB(t); ending(t, lt, 3);
    cam([1.4, 1.1, 71.0], [1.35, 1.1, 71.3], [1.3, 1.1, 75], [1.3, 1.1, 75], u, 50); } },
  // 19b. "louder than the mayor's." (the mayor's squeak is small, Kai's is huge)
  { s: 64.0, e: 65.0, f(lt, u, t) { streetB(t); ending(t, lt, 4);
    cam([1.7, 1.4, 68.6], [1.7, 1.38, 68.8], [1.9, 1.2, 77.0], [1.9, 1.2, 77.0], u, 50); } },
  // 19c. "Because..." push in to the hook framing
  { s: 65.0, e: 65.75, f(lt, u, t) { streetB(t); ending(t, lt, 5);
    cam([1.7, 1.38, 68.8], HOOK_CAM[0], [1.9, 1.2, 77.0], HOOK_CAM[2], ease(lt / 0.75), 50); } },
  // 20. loop: rise, white flash, land on the hook
  { s: 65.75, e: END, f(lt, u, t) {
    if (lt < 0.25) { streetB(t); ending(t, 99, 5); FLASH = ease(lt / 0.25); cam(HOOK_CAM[0], [1.0, 2.6, 70.6], HOOK_CAM[2], [1.2, 2.6, 76], lt / 0.25, 50); }
    else { const l2 = t - END; setTOD('day', V([1, 0, 76])); hookKai(l2); FLASH = 1 - ease((lt - 0.25) / 0.25);
      const k = 1 - ease((lt - 0.25) / 0.4); cam(HOOK_CAM[0], [HOOK_CAM[0][0] - 0.1 * k, HOOK_CAM[0][1] + 1.6 * k, HOOK_CAM[0][2] - 1.0 * k], HOOK_CAM[2], [1.25, 1.12 + 1.4 * k, 75], 1, 50); } } },
];

// ---------- scene builders ----------
function bakerScene(t, part) {
  DOF = 0.35; // signs stay sharp
  place(baker, 6.0, SW, 52, -PI / 2); baker.armR.rotation.set(-0.9, 0, -0.35); baker.armL.rotation.set(-0.8, 0, 0.45); baker.hold(pin, 'R'); pin.position.set(0, -0.04, 0.03); pin.rotation.set(0, 0, PI / 2 + 0.2);
  const tap = Math.max(0, Math.sin(t * 7)); baker.armR.rotation.x += -tap * 0.15;
  if (part === 0) { baker.setExpr('deadpan'); baker.headG.rotation.y = -0.25 + Math.sin(t * 2) * 0.1; }
  else { jealous(baker, -1); baker.headG.rotation.y = 0.5; }
  if (part === 2) sq(baker, t, [5.16], 1.2, { s: 0.85, dx: -80, dy: -80 });
  place(rival, -6.3, SW, 51.0, PI / 2); rival.setExpr('grin'); rival.armR.rotation.set(0, 0, 2.5 + Math.sin(t * 8) * 0.3); rival.armL.rotation.set(-1.3, 0, 0.1); rival.hold(tray, 'L'); tray.position.set(0, -0.05, 0.02); tray.rotation.set(1.3, 0, 0);
  for (let i = 0; i < 7; i++) { const k = crowd[14 + i]; const [a, b] = crowdSeed[14 + i]; k.at(-5.2 + (a - 0.5) * 0.5, SW, 52.6 + i * 0.95, PI + (b - 0.5) * 0.4); k.setExpr(i % 2 ? 'happy' : 'eat'); k.headG.rotation.z = Math.sin(t * 2 + i) * 0.08; }
  crowdStreet(t, 60, 100); clearNear(5.5, 51, 5);
}
function mailScene(t) {
  place(mailman, 5.3, SW, 84, -PI / 2 - 0.25); const lt = t - 5.95; mailSet.visible = true;
  mailman.armL.rotation.set(-0.5, 0, 0.1);
  if (lt < 0.7) { mailman.setExpr('smile'); mailman.headG.rotation.y = -0.3; dogAt(mailDog, 4.5, SW, 84.8, -PI / 2 + 0.6, 1.0); dogSit(mailDog); dogWag(mailDog, t, 8, 0.3); mailDog.head.rotation.x = -0.4; }
  else {
    const k = seg(lt, 0.75, 1.55); const x = lerp(4.5, 4.9, k), z = lerp(84.8, 88.5, k);
    if (k < 1) { dogAt(mailDog, x, SW, z, Math.atan2(0.4, 3.7), 1.0); dogTrot(mailDog, lt * 18); dogWag(mailDog, t, 14, 0.5); }
    else { dogAt(mailDog, 4.9, SW, 88.5, 0.25, 1.0); dogBeg(mailDog, easeOutBack(seg(lt, 1.55, 1.85), 1.6), -1.3); dogWag(mailDog, t, 22, 0.8); mailDog.tongue.visible = true; }
    if (lt > 1.0) { jealous(mailman, 1); mailman.headG.rotation.y = 0.35; }
    else mailman.setExpr('nervous');
  }
  place(neighbor, 5.1, SW, 89.4, PI + 0.15); neighbor.setExpr('happy');
  const pet = seg(lt, 1.5, 1.9); neighbor.armR.rotation.set(-1.0 - 0.3 * pet + Math.sin(t * 9) * 0.15 * pet, 0, 0); neighbor.hips.rotation.x = 0.25 * pet;
  neighbor.armL.rotation.set(-0.9, 0, 0.1); neighbor.hold(bone, 'L'); bone.position.set(0, -0.05, 0.05); bone.rotation.set(0, 0, 0);
  if (lt > 1.6) for (const [T, dx] of [[1.65, -40], [1.95, 50], [2.3, -10]]) popAt(neighbor.headG, lt - T, { kind: 'heart', s: 1, dx, dy: -90, lines: false, life: 0.9 });
  sq(mailman, t, [8.12, 8.38], 1.1, { s: 0.8, dy: -80 });
  crowdStreet(t, 60, 78); clearNear(5, 86, 6);
}
function bingoScene(t) {
  setTOD('interior', V([400, 0, 0])); hallLight.intensity = 34; DOF = 0.3; /* keep the BINGO sign and calendar readable */ hall.visible = true; hall.userData.cage.rotation.y = t * 2; hall.userData.signG.position.y = t < 10.9 ? -0.7 : 0; // the wide shot drops the sign so heads can sit higher
  const lt = t - 9.22;
  place(sister, 400.55, 0.02, -1.0, -0.12); sister.setExpr(lt > 1.4 ? 'happy' : 'smile');
  const lift = easeInOutBack(seg(lt, 1.15, 1.75), 1.5); sister.armR.rotation.set(0, 0, lerp(0.3, 2.75, lift) + Math.sin(t * 6) * 0.06 * lift); sister.hold(trophy, 'R'); trophy.position.set(0, -0.06, 0); trophy.rotation.set(0, 0, -lerp(0.3, 2.75, lift) - Math.sin(t * 6) * 0.06 * lift);
  sister.armL.rotation.set(0, 0, -0.3 - 0.4 * lift); sister.headG.rotation.z = Math.sin(t * 3) * 0.08 * lift;
  place(grandma, 399.45, 0.02, -1.0, 0.12);
  if (lt < 1.2) { grandma.setExpr('smile'); } else { jealous(grandma, -1); crossArms(grandma); grandma.headG.rotation.y = -0.3; }
  if (lt > 1.6 && lt < 1.68) drawConfetti(t, 400.9, -1.0, 2.0, 6);
  sq(grandma, t, [11.8, 12.25, 12.7, 13.15, 13.6, 14.05, 14.5], 1.0, { s: 0.72, text: 'SQUEAK!', stack: false });
}
function mayorScene(t) {
  setTOD('day', V([-199, 0, -8])); field.visible = true; const lt = t - 14.63;
  const g1 = easeOutBack(seg(t, 16.15, 16.5), 2), g2 = easeOutBack(seg(t, 16.88, 17.25), 2);
  const h = 1.6 + g1 * 1.2 + g2 * 3.0; theirTree.scale.setScalar(h); theirTree.position.set(4.5, 6.6, -42); nextSign.visible = false;
  place(mayor, -199.2, 0.0, 0.0, 0.25);
  if (t < 15.9) { jealous(mayor, -1); mayor.headG.rotation.y = 0.2; mayor.armL.rotation.set(0, 0, -0.2); }
  else { jealous(mayor, -1); const turn = easeInOutBack(seg(t, 15.95, 16.3)); mayor.g.rotation.y = lerp(0.25, PI - 0.5, turn); mayor.headG.rotation.y = -0.3 * turn; if (t > 17.3) fist(mayor, t); }
  sq(mayor, t, [14.92, 16.35, 17.08], 1.15, { s: 0.85, dy: -70, stack: false });
}
function streetA(t, o = {}) {
  setTOD('day', V([0, 0, 60]));
  const turn = o.turn ?? 0;
  watchers(t, 51, 72, LA[0], LA[1], turn, { expr: o.gasp ? null : (turn > 0.5 ? 'deadpan' : null), gasp: o.gasp, look: o.look });
  cameos(t, SPOTS_A, LA[0], LA[1], turn, { expr: turn > 0.5 && !o.gasp ? 'deadpan' : null, gasp: o.gasp, pin: true });
  if (!turn) { jealous(baker, -1); jealous(mayor, 1); }
  if (!o.noLeo) { place(leo, LA[0], YR, LA[1], PI, KID); dogAt(biscuit, LA[0] - 0.75, YR, LA[1] - 0.3, PI + 0.2); dogSit(biscuit); dogWag(biscuit, t, 10, 0.35); }
}
function leoIntro(t, lt, part) {
  if (part === 0) { leo.setExpr('smug'); act(leo, {}, { armR: [-0.6, 0, -0.7] }, seg(lt, 0, 0.35)); leo.headG.rotation.z = 0.1; }
  if (part === 1) { leo.setExpr('grin'); const k = easeOutBack(seg(lt, 0, 0.3), 1.6); leo.armR.rotation.set(0, 0, k * (2.5 + Math.sin(t * 12) * 0.3)); }
  if (part === 2) { leo.setExpr('happy'); leo.armL.rotation.set(-0.5, 0, -0.5); leo.headG.rotation.y = -0.3; biscuit.head.rotation.z = Math.sin(t * 3) * 0.25; dogWag(biscuit, t, 22, 0.8); biscuit.tongue.visible = true; }
  if (part === 3) { biscuit.g.position.x = LA[0] - 2.6; leo.setExpr('smug'); for (const T of [0.45, 1.3]) { const a = lt - T; if (a > -0.25 && a < 0.6) { const h = a < 0 ? -0.08 * Math.sin((a + 0.25) / 0.25 * PI) : Math.max(0, Math.sin(a / 0.34 * PI)) * 0.28; leo.g.position.y += a < 0.34 ? h : 0; if (a > 0.34) { squash(leo, a - 0.34, 0.12); puff(LA[0], 0.15, LA[1], (a - 0.34), 0.25, 0xe8e0d0, 3, 0.4); } } }
    leo.armL.rotation.z = -0.25; leo.armR.rotation.z = 0.25; }
}
const LX = 0.2; // Leo's mark on Street B
const KAI_STOP = [0.9, 61.4];
function kaiArrive(t) {
  const k = seg(t, 24.7, 26.0), z = lerp(80, KAI_STOP[1], 1 - Math.pow(1 - k, 2.4));
  scooterAt(scooter, KAI_STOP[0], YR, z, PI); rideOn(kai, scooter, t, { kick: k < 0.7 ? 1 : 0 }); kai.setExpr('grin');
  if (t > 26.68) { const on = easeOutBack(seg(t, 26.72, 26.9), 2); scooterLights(scooter, t, on); }
  if (t > 25.4) leo.headG.rotation.y = -0.35;
  if (t > 26.0 && t < 26.68) for (let i = 0; i < 5; i++) spark(KAI_STOP[0] + [0.15, -0.1, 0.2, -0.15, 0.05][i], [0.3, 0.6, 0.9, 1.05, 0.2][i], KAI_STOP[1] - 0.25, t, i);
  // horn: Kai squeezes it, then Biscuit paws it
  if (t > 27.55 && t < 28.1) { kai.armR.rotation.set(-0.7, 0, -0.35); kai.setExpr('happy'); }
  honk(scooter, t, [27.74], { s: 0.8, dx: -80 });
  if (t > 28.36) { kai.setExpr('happy'); kai.headG.rotation.z = Math.sin(t * 9) * 0.06; leo.setExpr('smile');
    const k2 = easeOutBack(seg(t, 28.36, 28.6), 1.6); scooter.localToWorld(_v.set(-0.28, 0, 1.12));
    dogAt(biscuit, _v.x, YR, _v.z, 0, 1.15); dogBeg(biscuit, k2, -2.0 + Math.max(0, Math.sin((t - 28.5) * 17.5)) * 0.35); biscuit.tongue.visible = true; dogWag(biscuit, t, 24, 0.8);
    biscuit.g.position.y += Math.abs(Math.sin((t - 28.5) * 8.7)) * 0.08 * k2;
    honk(scooter, t, [28.62, 28.98, 29.34, 29.7], { s: 0.6, dx: -70, ring: 0.8 }); }
}
function standKai(t) { scooterAt(scooter, KAI_STOP[0], YR, KAI_STOP[1], PI); rideOn(kai, scooter, t); kai.setExpr('smile'); kai.headG.rotation.y = -0.5; scooterLights(scooter, t, 0.6); }
function ringOfFaces(t, lt) {
  setTOD('day', V([0, 0, 60])); place(leo, LA[0], YR, LA[1], PI, KID); leo.setExpr('smile'); leo.headG.rotation.x = 0.35;
  dogAt(biscuit, LA[0] - 0.9, YR, LA[1] - 0.6, PI + 0.4); dogSit(biscuit); biscuit.head.rotation.x = 0.4;
  const ringC = [kai, baker, mayor, grandma, mailman, sister, crowd[14], crowd[15], crowd[16], crowd[17], crowd[18], crowd[19]];
  ringC.forEach((c, i) => { const a = (i / (ringC.length - 1) - 0.5) * PI * 1.45, r = c === kai ? 1.35 : 1.75 + (i % 2) * 0.35; const x = LA[0] + Math.sin(a) * r, z = LA[1] + Math.cos(a) * r;
    place(c, x, YR, z, Math.atan2(LA[0] - x, LA[1] - z), c === kai ? KID : 1); const k = easeInOutBack(clamp(seg(lt, 0.0, 0.6) * 1.2 - (i % 3) * 0.1), 1.3);
    c.hips.rotation.x = 0.35 * k; c.headG.rotation.x = 0.45 * k; if (c !== kai) c.setExpr(i % 2 ? 'deadpan' : 'nervous'); else c.setExpr('smile'); });
  baker.hold(pin, 'R'); baker.armR.rotation.x = -0.4; pin.position.set(0, -0.04, 0.03); pin.rotation.set(0, 0, PI / 2);
}
function rideZ(t) { return lerp(55.6, 61.2, 1 - Math.pow(1 - seg(t, 36.8, 39.4), 2)); }
function leoRide(t, lt) {
  const z = rideZ(t); scooterAt(scooter, 0.4, YR, z, 0); rideOn(leo, scooter, t, { kick: lt < 1.2 ? 1 : 0 }); leo.setExpr('smug'); scooterLights(scooter, t, 0.8);
  if (lt > 0.9 && lt < 2.7) { leo.armL.rotation.set(-0.3, 0, -0.9 - Math.sin(t * 3) * 0.1); leo.headG.rotation.z = 0.15; leo.headG.rotation.y = 0.3; leo.setExpr(lt > 1.4 ? 'deadpan' : 'smug'); }
  biscuit.g.visible = false;
  if (lt < 50) { walkLine(kai, 1.7, z - 0.8, 1.7, z + 0.2, t * 2.2, YR); kai.g.position.z = z - 0.4; kai.g.rotation.y = 0; kai.g.scale.setScalar(KID); }
  else { place(kai, 1.7, YR, z - 0.2, -0.5, KID); }
  kai.setExpr('smile'); kai.headG.rotation.y = -0.4;
  if (t > 39.6) { leo.armL.rotation.set(-0.85, 0, 0.15); leo.headG.rotation.set(0, 0, 0); }
  if (t > 40.35) { kai.setExpr('shock'); kai.headG.rotation.x = 0.4; }
  sq(leo, t, [39.74], 0.35, { kind: 'tiny', text: 'squeak', s: 1.0, dx: 70, dy: -40, lines: true });
}
function tipZ(t) { return 61.8 + 1.05 * Math.max(0, t - 42.78); }
function tiptoeHome(t) {
  setTOD('day', V([0, 0, 64])); const z = tipZ(t), ph = (t - 42.78) * 3.4;
  place(leo, 0.3, YR, z, 0, KID); tiptoe(leo, ph); leo.setExpr('nervous');
  dogAt(biscuit, -0.6, YR, z - 0.75, 0); dogTrot(biscuit, ph * 1.3); biscuit.legs.forEach(l => l.rotation.x *= 0.6);
  const freeze = [45.12, 45.4, 45.76].some(T => t > T - 0.05 && t < T + 0.22);
  const fol = [[kai, 0.9, 1.8], [baker, -0.6, 2.4], [grandma, 1.8, 2.9], [sister, 2.6, 3.4], [mayor, -1.8, 3.2], [mailman, 0.2, 3.9], [neighbor, -2.6, 4.4]];
  for (let i = 0; i < 14; i++) { const [a, b] = crowdSeed[20 + i]; fol.push([crowd[20 + i], -3.0 + (i % 6) * 1.2 + (b - 0.5) * 0.4, 4.9 + Math.floor(i / 6) * 1.1 + a * 0.4]); }
  fol.forEach(([c, x, d], i) => { place(c, x, YR, z - d, 0, c === kai ? KID : 1); tiptoe(c, freeze ? 0.6 : ph + i * 0.7, freeze ? 0.4 : 1); c.setExpr(freeze ? 'shock' : (i % 3 ? 'nervous' : 'deadpan')); if (freeze) { c.hips.rotation.x = 0.25; } });
  baker.hold(pin, 'R'); pin.position.set(0, -0.04, 0.03); pin.rotation.set(0, 0, PI / 2);
  sq(leo, t, [45.12, 45.4, 45.76], 1.0, { s: 0.8 });
}
function bedroom(t, mode) {
  setTOD('interior', V([400, 0, 40])); roomLight.intensity = 26; room.visible = true; feet(mode);
  const lt = mode === 'socks' ? t - 46.63 : t - 48.42;
  place(leo, 400.0, 0.02, 40.0, 0, KID); leo.setExpr(mode === 'socks' ? (t > 47.74 ? 'shock' : 'nervous') : (t > 49.62 ? 'deadpan' : 'nervous'));
  if (mode === 'socks' && t < 47.6 || mode === 'bare' && t < 49.4) { tiptoe(leo, lt * 3.0, 0.7); leo.hips.position.y = 0.82; }
  else { leo.armL.rotation.set(0, 0, -0.35); leo.armR.rotation.set(0, 0, 0.35); }
  if (mode === 'socks') sq(leo, t, [47.74], 1.0, { s: 0.85 });
  else { sq(leo, t, [49.62, 49.95], 0.6, { s: 0.75 }); if (t > 49.4) leoToes.forEach((tg, i) => tg.rotation.x = Math.sin(t * 18 + i * 1.5) * 0.35); }
  // Biscuit on the bed, head tilting
  room.userData.bed.updateMatrixWorld(true); dogAt(biscuit, 401.45, 0.57, 37.3, -0.35, 1.0); /* paws on the mattress top (raycast 0.57) */ dogSit(biscuit); biscuit.head.rotation.z = Math.sin(t * 2.2) * 0.3;
}
// street B: Kai's spot; Leo walks up to tell the truth
function streetB(t) { setTOD('day', V([0, 0, 75])); crowdStreet(t, 84, 110); }
function confess(t, lt, part) {
  place(kai, KB[0], YR, KB[1], -PI / 2, KID); kai.setExpr('smile');
  scooterAt(scooter, 0.7, YR, 76.3, 0); scooterLights(scooter, t, 0.5); // parked facing +z, as in the ending
  if (part === 0) { const k = seg(t, 50.73, 52.4); const x = lerp(-4.8, LX, k);
    walkLine(leo, -4.8, 74.7, LX, 75.0, (x + 4.8) * 1.0, YR); leo.g.scale.setScalar(KID); leo.setExpr('nervous'); leo.g.position.x += Math.sin(t * 60) * 0.012; leo.headG.rotation.z = Math.sin(t * 50) * 0.03; kai.headG.rotation.y = 0.2; }
  else { place(leo, LX, YR, 75.0, PI / 2, KID); }
  if (part >= 1 && part <= 3) { leo.g.rotation.y = PI / 2 + 0.5; kai.g.rotation.y = -PI / 2 - 0.5; } // cheat both toward the camera
  if (part === 1) { leo.setExpr('nervous'); const b = Math.sin(clamp((t - 52.6) / 0.8) * PI); leo.hips.scale.set(1 + b * 0.06, 1 + b * 0.04, 1 + b * 0.08); leo.headG.rotation.x = -0.15 * b; }
  if (part === 2) { leo.setExpr('strain'); const k = easeOutBack(seg(lt, 0, 0.18), 2); leo.armL.rotation.set(0.25 * k, 0, -0.3 * k); leo.armR.rotation.set(0.25 * k, 0, 0.3 * k); leo.hips.rotation.x = -0.08 * k; kai.setExpr('shock'); }
  if (part === 3) { leo.setExpr('happy'); act(leo, {}, { armL: [-0.4, 0, -1.9], armR: [-0.4, 0, 1.9] }, seg(lt, 0.0, 0.45)); leo.armL.rotation.z += Math.sin(t * 5) * 0.08; leo.headG.rotation.y = 0.25;
    for (let i = 0; i < 6; i++) spark(0.75 + [0.0, 0.1, -0.1, 0.05, 0.12, -0.05][i], [0.3, 0.6, 0.85, 1.0, 0.2, 0.75][i], 76.3 + [0.4, -0.3, 0.2, -0.4, 0.0, 0.5][i], t, i);
    kai.setExpr(lt > 1.5 ? 'happy' : 'smile'); kai.headG.rotation.z = Math.sin(t * 2) * 0.06; }
  if (part === 4) { kai.setExpr('grin'); const k = easeInOutBack(seg(lt, 0.45, 0.95), 1.4); kai.armR.rotation.set(-0.9 * k, 0, 0); kai.headG.rotation.z = 0.12 * Math.sin(t * 3);
    scooterAt(scooter, 0.7, YR, lerp(76.3, 75.95, k), 0); scooterLights(scooter, t, 0.5); leo.setExpr(lt > 0.7 ? 'happy' : 'smile'); }
  if (part === 0) { const lx = lerp(-4.8, LX, seg(t, 50.73, 52.4)); dogAt(biscuit, lx - 0.9, YR, 74.35, PI / 2); if (seg(t, 50.73, 52.4) < 1) dogTrot(biscuit, t * 9); } else { dogAt(biscuit, LX - 0.9, YR, 74.35, PI / 2 - 0.3); dogSit(biscuit); dogWag(biscuit, t, 10, 0.4); }
}
function ending(t, lt, part) {
  // scooter: parked (facing +z) until Biscuit hops on at 60.9, zooms off at 61.6
  const go = t > 61.56 ? Math.pow(seg(t, 61.56, 63.3), 1.8) : 0; const sz = lerp(76.3, 101, go);
  if (t < 63.3) { scooterAt(scooter, 0.7, YR, sz, Math.sin(t * 7) * 0.06 * go); scooterLights(scooter, t, t > 60.9 ? 1 : 0.5, t > 61.4); }
  else farScooter(t);
  if (t < 60.4) { dogAt(biscuit, -0.55, YR, 76.4, PI / 2 + 0.3); dogSit(biscuit); dogWag(biscuit, t, 10, 0.4); }
  else if (t < 60.92) { const k = seg(t, 60.4, 60.92); const c0 = [-0.55, YR, 76.4]; scooter.localToWorld(_v.set(0, 0.205, 0.02));
    const e = easeInOutBack(k, 1.0); dogAt(biscuit, lerp(c0[0], _v.x, e), lerp(c0[1], _v.y, k) + Math.sin(k * PI) * 0.75 - (k < 0.2 ? 0.08 * Math.sin(k / 0.2 * PI) : 0), lerp(c0[2], _v.z, e), lerpA(PI / 2, 0, ease(k * 1.6)), lerp(1.15, 1.0, k));
    biscuit.legs.forEach((l, i) => l.rotation.x = i < 2 ? -0.9 * Math.sin(k * PI) : 0.8 * Math.sin(k * PI)); biscuit.tongue.visible = true; }
  else if (t < 63.3) { dogOnDeck(biscuit, scooter, t); if (t < 61.3) biscuit.body.scale.set(1 + 0.2 * settle(t - 60.92, 16, 7), 1 - 0.25 * settle(t - 60.92, 16, 7), 1); }
  if (t > 61.56) { honk(scooter, t, [61.98, 62.55, 62.9], { s: 0.6, dx: 60, until: 63.17 }); /* the last two land after the word "honking" */ for (let i = 0; i < 3; i++) puff(0.7, 0.2, sz - 0.6, (t - 61.6 - i * 0.18) % 0.55, 0.35, 0xe8e0d0, 3, 0.55); }
  // Leo and Kai
  if (part <= 2) {
    place(leo, LX, YR, 75.0, PI / 2, KID); place(kai, KB[0], YR, KB[1], -PI / 2, KID);
    if (part === 0) { biscuit.g.visible = false; leo.setExpr('happy'); kai.setExpr('happy'); for (let i = 0; i < 5; i++) spark(LX + [0.25, 0.3, 0.2, 0.32, 0.26][i], [0.15, 0.35, 0.5, 0.25, 0.42][i], 75.0 + [0.2, -0.15, 0.05, -0.25, 0.25][i], t, i); }
    if (part >= 1) { const w = t > 60.5 ? lookAtXZ(0, 75, 0.7, Math.max(sz, 77)) : PI / 2; leo.g.rotation.y = lerpA(PI / 2, w, easeInOutBack(seg(t, 60.45, 60.8))); kai.g.rotation.y = lerpA(-PI / 2, lookAtXZ(1.3, 75, 0.7, Math.max(sz, 77)), easeInOutBack(seg(t, 60.5, 60.85)));
      leo.setExpr(t > 60.5 ? 'shock' : 'happy'); kai.setExpr(t > 60.5 ? 'shock' : 'happy'); if (t > 61.6) { gasp(leo, t - 61.62); leo.setExpr('happy'); kai.setExpr('shock'); kai.armL.rotation.set(-1.4, 0, 0.2); } }
  } else {
    place(kai, KB[0], YR, KB[1], PI, KID); jealous(kai, 1); crossArms(kai); kai.headG.rotation.y = 0.35;
    sq(kai, t, [63.66, 64.52, 65.2], 1.5, { s: 1.0, kind: 'big', text: 'SQUEAK!', stack: false });
    if (part === 4 || part === 5) { place(mayor, 2.9, YR, 80.0, PI - 0.2); jealous(mayor, -1); mayor.headG.rotation.y = 0.4;
      sq(mayor, t, [64.12], 0.6, { s: 0.5, dx: 30, dy: -60, above: true, life: 0.42 });
      if (t > 64.55) { const k = easeOutBack(seg(t, 64.55, 64.8), 1.8); mayor.armL.rotation.set(0, 0, -2.6 * k); mayor.armR.rotation.set(0, 0, 2.6 * k); mayor.setExpr('shock'); } }
  }
}
const _shotF = SHOTS.map(s => s.f); SHOTS.forEach((s, i) => { s.f = (lt, u, t) => { FRAME_T = t; _shotF[i](lt, u, t); }; });
