// ---------- Ep 3: Honest Shadows (every shot is a pure function of t) ----------
// Shadows are flat, posable puppets (a dark copy of a character squashed flat onto a floor or wall),
// so they can act out the true thought while the person does something else.
KEY = new Set(['SHADOW', 'SHADOWS', 'DJ', 'WINDOW', 'FRUITCAKE', 'GAG', 'SURPRISE', 'EARLY', 'FOUR', 'CLOUDY', 'SUN', 'DISCO', 'EVER', 'JUNE', 'THEO', 'PARK', 'SHADE', 'WINTER', 'BALL', 'LIGHTS', 'HI', 'ROBOT', 'CARTWHEELS', 'HEART', 'SLOW-CLAPPING', 'MELT', 'SNACK', 'NOT', 'SAME', 'BETTER', 'PRINCIPAL', 'WORM', 'DANCER', 'EYES']);
const END = 68.1;
const WHITE = 0xffffff;
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
const KID = 0.82;
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function noShadow(c) { c.g.traverse(m => { if (m.isMesh) m.castShadow = false; }); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }
const ph = (t, a, b) => clamp((t - a) / (b - a));   // 0..1 progress of t between a and b

// ---------- accessories (used on real characters and their shadows, so silhouettes match) ----------
function addSkirt(c, col) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.6, 0.5, 18), mat(col)); s.position.y = -0.12; s.castShadow = true; c.hips.add(s); }
function addHeadphones(c) { const m = mat('#222'); const b = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 20, Math.PI), m); b.position.y = 0.12; c.headG.add(b); for (const s of [-1, 1]) box(0.12, 0.24, 0.24, '#ff4d6d', s * 0.33, 0.06, 0, c.headG); }
function addTie(c) { box(0.13, 0.5, 0.03, '#c0392b', 0, 0.5, 0.215, c.hips); box(0.3, 0.12, 0.03, '#ffffff', 0, 0.78, 0.212, c.hips); }
function addWhistle(c) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 10), mat('#c0c4cc', { metalness: 0.7, roughness: 0.3 })); w.rotation.z = Math.PI / 2; w.position.set(0.08, 0.5, 0.24); c.hips.add(w); box(0.02, 0.36, 0.02, '#1d3557', 0, 0.68, 0.22, c.hips); }

// ---------- shadow puppets ----------
const SHADOWS = [];
function makeShadow(name, o, extra) {
  const c = makeChar({ name, ...o }); if (extra) extra(c);
  const m = new THREE.MeshBasicMaterial({ color: 0x2a2238, transparent: true, side: THREE.DoubleSide });
  c.g.traverse(x => { if (x.isMesh) { x.material = m; x.castShadow = false; x.receiveShadow = false; } });
  const outer = new THREE.Group(), flat = new THREE.Group(); outer.add(flat); flat.add(c.g); scene.add(outer);
  c.sh = { outer, flat, m }; SHADOWS.push(c); return c;
}
// lay a shadow on the floor: feet at (x, y, z), body pointing along heading (direction sin h, cos h), stretched by len
function onGround(c, x, y, z, head, len = 1, s = 1) { const { outer, flat } = c.sh; outer.position.set(x, y, z); outer.rotation.set(0, head, 0); flat.rotation.set(Math.PI / 2, 0, 0); flat.scale.set(s, s * len, 0.02); c.at(0, 0, 0, 0); return c; }
// stand a shadow on a wall: feet at (x, y, z), wall normal heading ry, in-plane rotation rz
function onWall(c, x, y, z, ry, s = 1, rz = 0) { const { outer, flat } = c.sh; outer.position.set(x, y, z); outer.rotation.set(0, ry, 0); flat.rotation.set(0, 0, rz); flat.scale.set(s, s, 0.02); c.at(0, 0, 0, 0); return c; }
function shade(c, col, op = 1) { c.sh.m.color.set(col); c.sh.m.opacity = op; }
function copyPose(a, b) { for (const p of ['legL', 'legR', 'armL', 'armR', 'headG', 'hips']) b[p].rotation.copy(a[p].rotation); b.hips.position.y = a.hips.position.y; b.hips.scale.copy(a.hips.scale); }
function blendPose(c, A, B, e) { for (const part of Object.keys(B)) { const a = A[part] || [0, 0, 0], b = B[part]; c[part].rotation.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)); } }

// ---------- poses ----------
function bob(c, t, amt = 1) { c.headG.rotation.z = Math.sin(t * Math.PI * 2) * 0.09 * amt; c.hips.position.y = 0.8 - Math.abs(Math.sin(t * Math.PI * 2)) * 0.05 * amt; c.hips.rotation.z = Math.sin(t * Math.PI * 2) * 0.04 * amt; }
function wave(c, t, side = 'R') { const a = side === 'R' ? c.armR : c.armL, s = side === 'R' ? 1 : -1; a.rotation.z = s * (2.5 + Math.sin(t * 11) * 0.35); }
function thumbsUp(c, side = 'R', k = 1) { const a = side === 'R' ? c.armR : c.armL; a.rotation.x = -1.35 * k; a.rotation.z = (side === 'R' ? 0.25 : -0.25) * k; }
// overhead slow clap: hands meet above the head once per period
function slowClap(c, t, period = 1.1, off = 0) { const a = 0.66 * Math.pow(0.5 + 0.5 * Math.cos(((t + off) / period) * Math.PI * 2), 0.6); c.armR.rotation.z = Math.PI + a - 0.12; c.armL.rotation.z = -(Math.PI + a - 0.12); }
// arms joined over the head
function heartArms(c, k = 1, t = 0) { const a = 0.55 + Math.sin(t * 6) * 0.04; c.armR.rotation.z = lerp(0, Math.PI + a, k); c.armL.rotation.z = -lerp(0, Math.PI + a, k); }
// side-on gag: bent over, hand at the mouth, heaving (call after setting profile)
function gag(c, t, k = 1) { const h = Math.sin(t * 13) * 0.1; c.hips.rotation.x = (0.65 + h) * k; c.legL.rotation.x = c.legR.rotation.x = -(0.65 + h) * k; c.armR.rotation.x = -2.35 * k; c.armL.rotation.x = -0.5 * k + Math.sin(t * 13) * 0.2 * k; c.headG.rotation.x = 0.25 * k; }
// robot: stiff arm positions that snap with overshoot every beat
const ROBOT = [{ armL: [0, 0, -1.57], armR: [0, 0, 0.15], headG: [0, 0, 0.22], legL: [0, 0, -0.15], legR: [0, 0, 0] },
  { armL: [0, 0, -0.15], armR: [0, 0, 1.57], headG: [0, 0, -0.22], legL: [0, 0, 0], legR: [0, 0, 0.15] },
  { armL: [0, 0, -1.57], armR: [0, 0, 1.57], headG: [0, 0, 0], legL: [0, 0, -0.1], legR: [0, 0, 0.1] },
  { armL: [0, 0, -3.0], armR: [0, 0, 0.15], headG: [0, 0, 0.22], legL: [0, 0, 0], legR: [0, 0, 0] }];
function robot(c, t, beat = 0.34) { const i = Math.floor(t / beat), p = (t - i * beat) / beat; const A = ROBOT[(i + 3) % 4], B = ROBOT[i % 4]; blendPose(c, A, B, easeOutBack(clamp(p * 3.5), 2.2)); }
// cartwheel spin around the waist; ang = turned angle, travels along local x
function cartwheel(c, ang, k = 1) { c.armR.rotation.z = 2.4 * k; c.armL.rotation.z = -2.4 * k; c.legR.rotation.z = 0.5 * k; c.legL.rotation.z = -0.5 * k; const h = 1.25, cx = -ang * 0.55; c.g.rotation.z = ang; c.g.position.set(cx + h * Math.sin(ang), h - h * Math.cos(ang), 0); }
// side-on face cover: head bowed, both hands over the eyes, a small cringe shake
function coverEyes(c, t, k = 1) { const s = Math.sin(t * 20) * 0.03; c.headG.rotation.x = 0.42 * k; c.armR.rotation.x = -2.55 * k + s; c.armL.rotation.x = -2.4 * k - s; c.hips.rotation.x = 0.16 * k; c.legL.rotation.x = c.legR.rotation.x = -0.16 * k; }
// the worm (side-on, laid flat by the caller): a wave runs from chest to feet
function worm(c, t) { const w = t * 7; c.hips.rotation.x = -0.35 * Math.sin(w); c.legL.rotation.x = c.legR.rotation.x = 0.55 * Math.sin(w - 1.4); c.armL.rotation.x = c.armR.rotation.x = -2.9 + 0.3 * Math.sin(w + 1); c.headG.rotation.x = -0.25 * Math.sin(w + 0.6); }
function jumpingJack(c, t, f = 3) { const k = 0.5 - 0.5 * Math.cos(t * f * Math.PI * 2); c.armR.rotation.z = lerp(0.2, 2.9, k); c.armL.rotation.z = -lerp(0.2, 2.9, k); c.legR.rotation.z = 0.35 * k; c.legL.rotation.z = -0.35 * k; c.g.position.y = Math.abs(Math.sin(t * f * Math.PI)) * 0.35; }
function melt(c, k) { const sy = 1 - 0.42 * k, sx = 1 + 0.32 * k; c.hips.scale.set(sx, sy, sx); c.hips.position.y = 0.8 * sy; }

// ---------- cast ----------
const june = noShadow(makeChar({ name: 'june', shirt: '#ff7eb6', sleeve: '#ff7eb6', pants: '#f3c79f', hair: '#6b3a1e', hairStyle: 'bun', expr: 'smile', skin: '#f3c79f', shoes: '#7b5cd6' })); addSkirt(june, '#7b5cd6');
const theo = noShadow(makeChar({ name: 'theo', shirt: '#2f80ed', stripe: '#ffffff', pants: '#2c2f4a', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'smile', skin: '#c68642', shoes: '#ffffff' }));
const dj = noShadow(makeChar({ name: 'dj', shirt: '#1b1b22', stripe: '#39ff14', pants: '#3d5a80', hair: '#5b3a1e', hat: 'cap', hatColor: '#ff4d6d', glasses: true, expr: 'grin', skin: '#e0ac69' })); addHeadphones(dj);
const grandma = noShadow(makeChar({ name: 'grandma', shirt: '#b56576', sleeve: '#e5989b', pants: '#6d597a', hair: '#dcdcdc', hairStyle: 'bun', glasses: true, expr: 'happy', skin: '#f1c7a0' }));
const dad = noShadow(makeChar({ name: 'dad', shirt: '#2a9d8f', pants: '#264653', hair: '#3b2b20', expr: 'grin', skin: '#e0ac69' }));
const mom = noShadow(makeChar({ name: 'mom', shirt: '#f4a261', sleeve: '#f4a261', pants: '#3d5a80', hair: '#a52a2a', hairStyle: 'bun', expr: 'smile', skin: '#f3c79f' }));
const cousin = noShadow(makeChar({ name: 'cousin', shirt: '#8ac926', pants: '#4a4e69', hair: '#e6c27a', hairStyle: 'spiky', expr: 'grin', skin: '#ffdbac' }));
const uncle = noShadow(makeChar({ name: 'uncleBob', shirt: '#9b5de5', pants: '#2c2f4a', hair: '#7f7f7f', hairStyle: 'bald', expr: 'deadpan', skin: '#c68642' }));
const dateBoy = noShadow(makeChar({ name: 'dateBoy', shirt: '#e63946', pants: '#1d3557', hair: '#5b3a1e', expr: 'happy', skin: '#f1c27d' }));
const dateGirl = noShadow(makeChar({ name: 'dateGirl', shirt: '#06d6a0', sleeve: '#06d6a0', pants: '#f1c27d', hair: '#1d1d1d', hairStyle: 'bun', expr: 'smile', skin: '#8d5524', shoes: '#118ab2' })); addSkirt(dateGirl, '#118ab2');
const waveGuy = noShadow(makeChar({ name: 'waveGuy', shirt: '#ffd166', pants: '#3d5a80', hair: '#1d1d1d', hat: 'cap', hatColor: '#118ab2', expr: 'grin', skin: '#8d5524' }));
const neighbor = noShadow(makeChar({ name: 'neighbor', shirt: '#ef476f', pants: '#4a4e69', hair: '#e6c27a', hairStyle: 'bun', expr: 'smile', skin: '#ffdbac' }));
const coach = noShadow(makeChar({ name: 'coach', shirt: '#d62839', sleeve: '#d62839', stripe: '#ffffff', pants: '#d62839', hair: '#3b2b20', hat: 'cap', hatColor: '#1d3557', expr: 'grin', skin: '#e0ac69', shoes: '#ffffff' })); addWhistle(coach);
const principal = noShadow(makeChar({ name: 'principal', shirt: '#2b2d42', sleeve: '#2b2d42', pants: '#2b2d42', hair: '#9b9b9b', hairStyle: 'bald', glasses: true, expr: 'smile', skin: '#f1c7a0' })); addTie(principal);

// shadows (same silhouettes as their owners)
const djSh = makeShadow('djShadow', { hair: '#000', hat: 'cap' }, addHeadphones);
const juneSh = []; for (let i = 0; i < 8; i++) juneSh.push(makeShadow('juneShadow' + i, { hair: '#000', hairStyle: 'bun' }, c => addSkirt(c, '#000')));
const theoSh = []; for (let i = 0; i < 6; i++) theoSh.push(makeShadow('theoShadow' + i, { hair: '#000', hairStyle: 'spiky' }));
const prinSh = makeShadow('principalShadow', { hair: '#000', hairStyle: 'bald' }, addTie);
const GEN_SPEC = [[{ hair: '#000' }], [{ hair: '#000', hairStyle: 'bun' }, 1], [{ hair: '#000', hairStyle: 'spiky' }], [{ hair: '#000', hat: 'cap' }], [{ hair: '#000', hairStyle: 'bun' }], [{ hair: '#000', hairStyle: 'bald' }],
  [{ hair: '#000' }, 1], [{ hair: '#000', hairStyle: 'spiky' }], [{ hair: '#000', hairStyle: 'bun' }, 1], [{ hair: '#000', hat: 'cap' }], [{ hair: '#000' }], [{ hair: '#000', hairStyle: 'spiky' }]];
const GEN = GEN_SPEC.map(([o, skirt], i) => makeShadow('crowdShadow' + i, o, skirt ? c => addSkirt(c, '#000') : null));
let genI = 0; function gen() { return GEN[genI++ % GEN.length]; }

// ---------- props ----------
const cake = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.04, 20), mat('#ffffff')); p.position.y = 0.02; cake.add(p); box(0.5, 0.24, 0.3, '#6b3e26', 0, 0.16, 0, cake); const r = rng(12); for (let i = 0; i < 14; i++) box(0.06, 0.06, 0.06, i % 2 ? '#d62839' : '#2e9d4f', -0.22 + r() * 0.44, 0.06 + r() * 0.22, 0.152, cake); box(0.52, 0.04, 0.32, '#f4f1e8', 0, 0.29, 0, cake); }
const clipboard = new THREE.Group(); { box(0.36, 0.48, 0.03, '#a0703c', 0, 0.1, 0, clipboard); box(0.3, 0.38, 0.01, '#ffffff', 0, 0.08, 0.02, clipboard); box(0.14, 0.05, 0.04, '#c0c4cc', 0, 0.32, 0.01, clipboard); }
const bball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), mat('#e8772e', { roughness: 0.8 })); bball.castShadow = true; scene.add(bball);
const discoMat = new THREE.MeshStandardMaterial({ color: 0xe8eef6, metalness: 0.85, roughness: 0.18, flatShading: true, emissive: 0x8a96a8, emissiveIntensity: 0.6 });
function makeDisco(r) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), discoMat); g.add(b); g.userData.ball = b; return g; }

// heart shape (flat), origin at its centre
const heartShape = new THREE.Shape(); heartShape.moveTo(0, -0.5); heartShape.bezierCurveTo(-0.15, -0.32, -0.6, -0.05, -0.6, 0.22); heartShape.bezierCurveTo(-0.6, 0.48, -0.32, 0.62, -0.15, 0.55); heartShape.bezierCurveTo(-0.06, 0.52, 0, 0.44, 0, 0.36); heartShape.bezierCurveTo(0, 0.44, 0.06, 0.52, 0.15, 0.55); heartShape.bezierCurveTo(0.32, 0.62, 0.6, 0.48, 0.6, 0.22); heartShape.bezierCurveTo(0.6, -0.05, 0.15, -0.32, 0, -0.5);
const heartGeo = new THREE.ShapeGeometry(heartShape, 24);
function makeHeart() { const m = new THREE.Mesh(heartGeo, new THREE.MeshBasicMaterial({ color: 0x1e1828, side: THREE.DoubleSide, transparent: true })); scene.add(m); return m; }
const heartA = makeHeart(), heartB = makeHeart();
// heart lying on a floor: centre (x, y, z), pointing heading h, size s
function heartFloor(m, x, y, z, h, s) { m.visible = true; m.position.set(x, y, z); m.rotation.set(0, 0, 0); m.rotateY(h); m.rotateX(-Math.PI / 2); m.scale.setScalar(Math.max(0.001, s)); }

// ---------- the gym (off in its own corner of the world, x = 300) ----------
const GX = 300, GW = 26, GD = 22, GH = 10;
const G = (x, y, z) => [GX + x, y, z];
const gym = new THREE.Group(); gym.position.set(GX, 0, 0); scene.add(gym); makeInterior(GX, 0, GW, GD);
const gymFloorTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); const r = rng(17);
  for (let y = 0; y < 1024; y += 16) for (let x = -((y / 16) % 4) * 60; x < 1024; x += 240) { const s = 0.92 + r() * 0.12; g.fillStyle = `rgb(${Math.floor(222 * s)},${Math.floor(170 * s)},${Math.floor(108 * s)})`; g.fillRect(x, y, 238, 15); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.strokeRect(70, 70, 884, 884); g.beginPath(); g.moveTo(512, 70); g.lineTo(512, 954); g.stroke(); g.beginPath(); g.arc(512, 512, 110, 0, 7); g.stroke();
  g.strokeStyle = '#d62839'; g.beginPath(); g.arc(512, 512, 40, 0, 7); g.stroke(); for (const x of [70, 954]) { g.beginPath(); g.arc(x, 512, 190, x < 500 ? -Math.PI / 2 : Math.PI / 2, x < 500 ? Math.PI / 2 : Math.PI * 1.5); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const gymWallTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#2f5d8a'; g.fillRect(0, 451, 256, 61); g.fillStyle = '#d62839'; g.fillRect(0, 440, 256, 8);
  g.strokeStyle = 'rgba(0,0,0,0.05)'; g.lineWidth = 2; for (let y = 0; y < 440; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const gymWallMat = new THREE.MeshStandardMaterial({ map: gymWallTex, roughness: 0.9 });
const paneMat = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x9fd4ff, emissiveIntensity: 0.9, roughness: 0.3 });
const WIN = { x: -6.7, y0: 3.9, y1: 5.9, w: 2.0 };   // DJ-side window on the back wall
const STAGE = 0.8;    // DJ stage height (back wall, left)
{ const f = box(GW, 0.2, GD, new THREE.MeshStandardMaterial({ map: gymFloorTex, roughness: 0.55 }), 0, -0.08, 0, gym, { sharp: true }); f.receiveShadow = true;
  box(GW, GH, 0.3, gymWallMat, 0, GH / 2, -GD / 2 - 0.15, gym, { sharp: true }); box(GW, GH, 0.3, gymWallMat, 0, GH / 2, GD / 2 + 0.15, gym, { sharp: true });
  box(0.3, GH, GD, gymWallMat, -GW / 2 - 0.15, GH / 2, 0, gym, { sharp: true }); box(0.3, GH, GD, gymWallMat, GW / 2 + 0.15, GH / 2, 0, gym, { sharp: true });
  box(GW, 0.3, GD, mat('#9aa3b5', { emissive: '#5a6378', emissiveIntensity: 0.5 }), 0, GH + 0.15, 0, gym, { sharp: true }); for (let z = -8; z <= 8; z += 4) box(GW, 0.5, 0.3, '#7a8396', 0, GH - 0.25, z, gym, { sharp: true });
  box(6.6, STAGE, 3.3, '#5b3a1e', -4.8, STAGE / 2, -GD / 2 + 1.65, gym, { sharp: true }); box(6.6, 0.06, 3.3, '#8a5a34', -4.8, STAGE + 0.01, -GD / 2 + 1.65, gym, { sharp: true });
  // back-wall windows (panes sit in front of the shadow layer, so a shadow "goes out" through them)
  for (const x of [WIN.x, -WIN.x]) { box(WIN.w, WIN.y1 - WIN.y0, 0.04, paneMat, x, (WIN.y0 + WIN.y1) / 2, -GD / 2 + 0.06, gym, { sharp: true });
    for (const dx of [-WIN.w / 2, 0, WIN.w / 2]) box(0.12, WIN.y1 - WIN.y0 + 0.12, 0.08, '#8a5a34', x + dx, (WIN.y0 + WIN.y1) / 2, -GD / 2 + 0.08, gym, { sharp: true });
    for (const y of [WIN.y0, WIN.y1]) box(WIN.w + 0.12, 0.14, 0.12, '#8a5a34', x, y, -GD / 2 + 0.09, gym, { sharp: true }); }
  for (const z of [-5, 5]) for (const s of [-1, 1]) { box(0.04, 2.0, 3.0, paneMat, s * (GW / 2 - 0.06), 7.4, z, gym, { sharp: true }); }
  // banner
  const b = sign(['WINTER DANCE'], 4.4, 1.0, { w: 1100, h: 250, bg: '#1d3557', fg: '#ffffff', size: 140, border: '#a8dadc' }); b.position.set(1.6, 5.4, -GD / 2 + 0.05); gym.add(b);
  // paper snowflakes on strings
  const r = rng(23); for (let i = 0; i < 12; i++) { const x = -10 + r() * 20, z = -8 + r() * 16, y = 7.4 + r() * 1.6; const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.25 })); s.scale.z = 0.12; s.position.set(x, y, z); s.rotation.y = r() * 3; gym.add(s); box(0.015, GH - y - 0.3, 0.015, '#dddddd', x, (GH + y) / 2, z, gym); }
}
// DJ booth (back wall, left)
const DJP = [-4.6, -9.45];
{ const bt = new THREE.Group(); bt.position.set(DJP[0], STAGE, DJP[1] + 0.8); gym.add(bt); box(2.4, 1.0, 0.8, '#26262e', 0, 0.52, 0, bt); box(2.5, 0.08, 0.9, '#3a3a46', 0, 1.06, 0, bt);
  box(2.3, 0.12, 0.05, '#39ff14', 0, 0.85, 0.41, bt, { emissive: '#39ff14', emissiveIntensity: 1.2 }); box(2.3, 0.12, 0.05, '#ff4d6d', 0, 0.25, 0.41, bt, { emissive: '#ff4d6d', emissiveIntensity: 1.2 });
  for (const x of [-0.55, 0.55]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 24), mat('#111')); d.position.set(x, 1.13, 0); bt.add(d); bt.userData['disc' + (x < 0 ? 'L' : 'R')] = d; box(0.06, 0.05, 0.06, '#ff4d6d', x, 1.17, 0.1, bt); }
  for (const x of [-1.75, 1.75]) { box(0.7, 1.7, 0.7, '#1b1b22', x, 0.85, -0.1, bt); for (const y of [0.55, 1.25]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20), mat('#444')); s.rotation.x = Math.PI / 2; s.position.set(x, y, 0.26); bt.add(s); } }
  const s = sign(['DJ'], 0.7, 0.32, { w: 256, h: 116, bg: '#26262e', fg: '#39ff14', size: 84 }); s.position.set(0, 0.55, 0.42); bt.add(s); }
// snack table (right wall)
const SNK = { x: 10.9, z: -1.2 };
{ const st = new THREE.Group(); st.position.set(SNK.x, 0, SNK.z); gym.add(st); box(1.0, 0.94, 3.4, '#ffffff', 0, 0.49, 0, st); box(1.04, 0.06, 3.44, '#e63946', 0, 0.98, 0, st); box(0.04, 0.3, 3.42, '#e63946', -0.51, 0.82, 0, st);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.28, 20), mat('#ffffff', { transparent: true, opacity: 0.6 })); bowl.position.set(0, 1.15, -0.9); st.add(bowl); const punch = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 20), mat('#ff4d8d')); punch.position.set(0, 1.25, -0.9); st.add(punch);
  for (const z of [0.1, 0.9]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.04, 20), mat('#ffffff')); p.position.set(0, 1.03, z); st.add(p); for (let i = 0; i < 5; i++) { const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 12), mat('#c8894b')); ck.position.set(Math.cos(i * 1.3) * 0.14, 1.07 + i * 0.012, z + Math.sin(i * 1.3) * 0.14); st.add(ck); } }
  for (let i = 0; i < 6; i++) { const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 10), mat(['#ff4d6d', '#118ab2', '#ffd166'][i % 3])); cp.position.set(-0.25 + (i % 2) * 0.2, 1.08, -0.3 + Math.floor(i / 2) * 0.12); st.add(cp); } }
// disco ball + cord
const disco = makeDisco(0.75); gym.add(disco); const discoCord = box(0.03, 1, 0.03, '#cccccc', 0, 0, 0, gym);
const BALL = { x: 0.6, y: 7.0, z: -3 };
// gym lights
const gymFill = new THREE.PointLight(0xfff2e0, 0, 30, 1.2); scene.add(gymFill);
const gymKeyA = new THREE.PointLight(0xff4fd8, 0, 40, 1.1); gymKeyA.position.set(GX - 9, 6, 6); scene.add(gymKeyA);
const gymKeyB = new THREE.PointLight(0x4fd8ff, 0, 40, 1.1); gymKeyB.position.set(GX + 9, 6, 6); scene.add(gymKeyB);
function gymDay(fx = 0, fz = -6) { setTOD('interior', V(G(fx, 0, fz))); sun.castShadow = false; paneMat.color.set(0xbfe6ff); paneMat.emissive.set(0x9fd4ff); paneMat.emissiveIntensity = 0.9; gymFill.intensity = 0; }
function gymDance(fx, fy, fz, fill = 22) { setTOD('interior', V(G(fx, 0, fz))); sun.castShadow = false; hemi.color.set(0xa898ff); hemi.groundColor.set(0x2a2240); hemi.intensity = 0.5; sun.color.set(0xd8c8ff); sun.intensity = 0.32;
  paneMat.color.set(0x1b2350); paneMat.emissive.set(0x0d1440); paneMat.emissiveIntensity = 0.6; gymKeyA.intensity = 38; gymKeyB.intensity = 38; gymFill.position.set(GX + fx, fy, fz); gymFill.intensity = fill; }

// disco light spots: one instanced pool, cast from the ball onto the gym walls/floor/ceiling
const SPOT_N = 760;
const spotMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }), SPOT_N);
spotMesh.frustumCulled = false; spotMesh.renderOrder = -2; scene.add(spotMesh);
const spotDir = []; { const r = rng(31), col = new THREE.Color(); const cols = ['#ffffff', '#ffffff', '#ffffff', '#ff8ad8', '#8ae8ff', '#fff38a', '#c39bff'];
  for (let i = 0; i < SPOT_N; i++) { const y = -1 + r() * 1.55, a = r() * Math.PI * 2, s = Math.sqrt(1 - y * y); spotDir.push([Math.cos(a) * s, y, Math.sin(a) * s, 0.7 + r() * 0.6]); col.set(cols[Math.floor(r() * cols.length)]); spotMesh.setColorAt(i, col); } }
let spotI = 0; const _sp = new THREE.Vector3(), _sn = new THREE.Vector3();
function discoSpots(spin, k = 1) {
  const cx = BALL.x, cy = BALL.y, cz = BALL.z, cs = Math.cos(spin), sn = Math.sin(spin);
  const n = Math.round(SPOT_N * k);
  for (let i = 0; i < n; i++) { const [a, y, b, sz] = spotDir[i]; const dx = a * cs - b * sn, dz = a * sn + b * cs, dy = y;
    let best = 1e9, nx = 0, ny = 0, nz = 0;
    const tr = (t, x, yy, z) => { if (t > 0 && t < best) { best = t; nx = x; ny = yy; nz = z; } };
    if (dx) tr(((dx > 0 ? GW / 2 : -GW / 2) - cx) / dx, dx > 0 ? -1 : 1, 0, 0);
    if (dz) tr(((dz > 0 ? GD / 2 : -GD / 2) - cz) / dz, 0, 0, dz > 0 ? -1 : 1);
    if (dy) tr(((dy > 0 ? GH : 0.02) - cy) / dy, 0, dy > 0 ? -1 : 1, 0);
    _sp.set(GX + cx + dx * best + nx * 0.025, cy + dy * best + ny * 0.025, cz + dz * best + nz * 0.025);
    dummy.position.copy(_sp); _sn.copy(_sp).add(V([nx, ny, nz])); dummy.lookAt(_sn); dummy.rotation.z = 0; dummy.scale.setScalar(best * 0.022 * sz); dummy.updateMatrix(); spotMesh.setMatrixAt(spotI++, dummy.matrix); }
}
// little floor shadows for every dancer (one instanced pool of flat kid silhouettes)
const silTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 340; const g = c.getContext('2d'); g.fillStyle = '#fff';
  g.fillRect(30, 230, 30, 110); g.fillRect(68, 230, 30, 110); g.fillRect(22, 130, 84, 104); g.save(); g.translate(22, 136); g.rotate(0.35); g.fillRect(-26, 0, 24, 88); g.restore(); g.save(); g.translate(106, 136); g.rotate(-0.35); g.fillRect(2, 0, 24, 88); g.restore();
  g.beginPath(); g.roundRect(34, 42, 60, 84, 14); g.fill(); g.fillRect(52, 30, 24, 16);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const LS_N = 320;
const lsGeo = new THREE.PlaneGeometry(0.9, 2.4); lsGeo.translate(0, 1.2, 0); lsGeo.rotateX(-Math.PI / 2);
const lsMesh = new THREE.InstancedMesh(lsGeo, new THREE.MeshBasicMaterial({ map: silTex, color: 0x140f1e, transparent: true, opacity: 0.42, depthWrite: false, alphaTest: 0.05 }), LS_N);
lsMesh.frustumCulled = false; lsMesh.renderOrder = -1; scene.add(lsMesh);
let lsI = 0;
function littleShadows(x, z, n, base, s = 0.82, len = 0.75, y = 0.035) {
  for (let j = 0; j < n && lsI < LS_N; j++) { const h = base + j * Math.PI * 2 / n; dummy.position.set(x, y, z); dummy.rotation.set(0, h + Math.PI, 0); dummy.scale.set(s, 1, s * len * (0.8 + 0.4 * ((j * 7) % 5) / 5)); dummy.updateMatrix(); lsMesh.setMatrixAt(lsI++, dummy.matrix); }
}
// dancing students on the gym floor (core crowd, kid sized)
const DANCERS = [[-3.5, -4.6], [-1.2, -6.4], [1.4, -5.0], [3.9, -6.6], [-5.2, -1.8], [-2.6, -2.4], [0.4, -2.8], [2.8, -2.0], [-4.0, 1.2], [-1.4, 0.4], [1.2, 0.9], [3.6, 0.2], [-2.8, 3.2], [0.2, 3.4]];
function dancers(t, n = 14, spin = 0, faceRy = null, little = true) {
  for (let i = 0; i < n; i++) { const k = crowd[i], [x, z] = DANCERS[i]; const ry = faceRy === null ? (crowdSeed[i][0] - 0.5) * 2.4 + Math.PI * (i % 2) : (typeof faceRy === 'function' ? faceRy(i) : faceRy);
    place(k, GX + x, 0.02, z, ry, KID); bob(k, t + i * 0.13, 1.2); const a = Math.sin((t + i * 0.37) * Math.PI * 2); if (i % 3 === 0) { k.armR.rotation.z = 2.3 + a * 0.4; k.armL.rotation.z = -2.3 + a * 0.4; } else if (i % 3 === 1) { k.armR.rotation.x = -0.8 + a * 0.5; k.armL.rotation.x = -0.8 - a * 0.5; } else { k.armR.rotation.z = 0.6 + a * 0.3; k.armL.rotation.z = -0.6 + a * 0.3; }
    k.setExpr(i % 2 ? 'happy' : 'grin'); if (little) littleShadows(GX + x, z, 6, spin + i, KID, 0.7); }
}

// ---------- the living room (x = 400): grandma's table on the left, party couch on the right ----------
const RX = 400;
const room = new THREE.Group(); room.position.set(RX, 0, 0); scene.add(room); makeInterior(RX, 2, 16, 12);
const wallpaper = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f6e7c8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#efd9ae'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 3); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const roomWallMat = new THREE.MeshStandardMaterial({ map: wallpaper, roughness: 0.9 });
const DOOR = { x: 5.9, w: 1.3, h: 2.5 };
const door = new THREE.Group(); room.add(door); door.position.set(DOOR.x - DOOR.w / 2, 0, -3.94);
{ box(16, 0.2, 12, '#9c6b45', 0, -0.08, 2, room, { sharp: true }); box(16, 6, 0.3, roomWallMat, 0, 3, -4.15, room, { sharp: true }); box(0.3, 6, 12, roomWallMat, -8.15, 3, 2, room, { sharp: true }); box(0.3, 6, 12, roomWallMat, 8.15, 3, 2, room, { sharp: true });
  box(16, 0.3, 0.06, '#8a5a34', 0, 0.15, -3.98, room, { sharp: true });
  box(DOOR.w, DOOR.h, 0.02, '#2b2230', DOOR.x, DOOR.h / 2, -3.99, room, { sharp: true }); box(DOOR.w + 0.2, 0.12, 0.08, '#8a5a34', DOOR.x, DOOR.h + 0.06, -3.96, room); for (const s of [-1, 1]) box(0.1, DOOR.h, 0.08, '#8a5a34', DOOR.x + s * (DOOR.w / 2 + 0.05), DOOR.h / 2, -3.96, room);
  box(DOOR.w, DOOR.h, 0.08, '#b5651d', DOOR.w / 2, DOOR.h / 2, 0, door); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat('#f1c40f', { metalness: 0.6 })); kn.position.set(DOOR.w - 0.15, 1.1, 0.07); door.add(kn);
  // dining table (left)
  box(3.2, 0.1, 1.2, '#7a4a2a', -3.3, 0.95, -1.6, room); for (const [x, z] of [[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]]) box(0.1, 0.9, 0.1, '#5b3a1e', -3.3 + x, 0.45, -1.6 + z, room); box(3.3, 0.02, 1.3, '#ffffff', -3.3, 1.01, -1.6, room);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.03, 16), mat('#ffffff')); for (const x of [-4.3, -3.3, -2.3]) { const p = pl.clone(); p.position.set(x, 1.04, -1.3); room.add(p); }
  // couch (right)
  const cc = '#4f6d7a'; box(3.4, 0.5, 1.0, cc, 2.2, 0.35, -1.7, room); box(3.4, 1.0, 0.3, cc, 2.2, 0.85, -2.25, room); for (const s of [-1, 1]) box(0.3, 0.75, 1.0, cc, 2.2 + s * 1.7, 0.47, -1.7, room); box(3.0, 0.15, 0.85, '#6b8f9c', 2.2, 0.65, -1.62, room);
  const lamp = inst('lampRoundFloor', 2.4); lamp.position.set(7, 0, -3.2); room.add(lamp); const plant = inst('pottedPlant', 2.2); plant.position.set(-7.2, 0, -3.3); room.add(plant);
  const rug = inst('rugRectangle', 3.5); rug.position.set(1.8, 0.03, 0.6); room.add(rug);
  // framed pictures (thin, so shadows on the wall stay in front of them)
  for (const [x, c] of [[-6.4, '#7fb3d5'], [-0.2, '#f5b7b1']]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), mat('#8a5a34')); f.position.set(x, 3.6, -3.985); room.add(f); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.52), mat(c)); p.position.set(x, 3.6, -3.982); room.add(p); }
}
const partyDecor = new THREE.Group(); room.add(partyDecor);
{ const s = sign(['SURPRISE!'], 3.6, 0.8, { w: 900, h: 200, bg: '#ffd166', fg: '#d62839', size: 150 }); s.position.set(2.4, 4.55, -3.975); partyDecor.add(s);
  const r = rng(41); for (let i = 0; i < 9; i++) { const x = i < 5 ? -0.4 + i * 0.25 : 4.6 + (i - 5) * 0.28, y = 2.4 + r() * 1.2, z = -3.3 + r() * 0.4; const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), mat(['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5'][i % 5], { roughness: 0.35 })); b.scale.y = 1.2; b.position.set(x, y, z); partyDecor.add(b); box(0.012, y - 0.3, 0.012, '#eeeeee', x, (y - 0.3) / 2, z, partyDecor); } }
const roomLight = new THREE.PointLight(0xffe2b8, 0, 22, 1.2); scene.add(roomLight);
function roomTOD(fx) { setTOD('interior', V([RX + fx, 0, -1])); sun.castShadow = false; roomLight.position.set(RX + fx + 0.8, 3.2, 4.5); roomLight.intensity = 26; }
const RWALL = -3.965;   // shadow layer on the living-room back wall

// ---------- town sets ----------
// café on the north side of the plaza
const cafe = new THREE.Group(); cafe.position.set(0, 0.03, -12); town.add(cafe);
{ box(8, 4.4, 0.4, '#f4e1c1', 0, 2.2, -0.2, cafe, { sharp: true }); box(8.2, 0.25, 0.6, '#c97b4a', 0, 4.45, -0.2, cafe);
  for (let i = 0; i < 8; i++) { const a = box(1.0, 0.06, 1.3, i % 2 ? '#ffffff' : '#d62839', -3.5 + i, 3.25, 0.6, cafe); a.rotation.x = 0.35; }
  const s = sign(['CAFE'], 1.8, 0.55, { w: 512, h: 156, bg: '#3d2b1f', fg: '#ffd166', size: 110 }); s.position.set(0, 3.95, 0.02); cafe.add(s);
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 20), mat('#ffffff')); tb.position.set(0, 0.78, 1.4); cafe.add(tb); box(0.08, 0.78, 0.08, '#333', 0, 0.39, 1.4, cafe);
  for (const x of [-0.95, 0.95]) box(0.5, 0.4, 0.5, '#8a5a34', x, 0.2, 1.4, cafe);
  const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 10), mat('#ffffff')); cn.position.set(0, 0.92, 1.4); cafe.add(cn); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mat('#ffb347', { emissive: '#ff8a00', emissiveIntensity: 2 })); fl.position.set(0, 1.06, 1.4); fl.scale.y = 1.6; cafe.add(fl);
  for (const x of [-2.6, 2.6]) { const pot = inst('pottedPlant', 2.0); pot.position.set(x, 0, 0.5); cafe.add(pot); } }
const CAFE_WALL = -11.965;
// the "NO DISCO BALLS. EVER." sign where main street meets the plaza
const ruleSign = new THREE.Group(); ruleSign.position.set(0, 0.03, 17.6); town.add(ruleSign);
{ for (const x of [-1.6, 1.6]) box(0.16, 3.4, 0.16, '#5b3a1e', x, 1.7, 0, ruleSign); const s = sign(['NO DISCO BALLS.', 'EVER.'], 3.6, 1.7, { w: 900, h: 425, bg: '#ffffff', fg: '#c1121f', size: [118, 150], border: '#c1121f' }); s.position.set(0, 2.55, 0.1); ruleSign.add(s); box(3.75, 1.85, 0.08, '#5b3a1e', 0, 2.55, 0.04, ruleSign);
  const ic = new THREE.Group(); ic.position.set(0, 4.35, 0.1); ruleSign.add(ic); ruleSign.userData.icon = ic; const b = makeDisco(0.42); ic.add(b); ruleSign.userData.ball = b.userData.ball;
  const rr = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.08, 10, 36), mat('#c1121f')); ic.add(rr); const sl = box(1.3, 0.14, 0.12, '#c1121f', 0, 0, 0.1, ic); sl.rotation.z = -Math.PI / 4; }
// the shade tree in the schoolyard corner of the plaza
const TREE = [-10.4, 5.2];
const shadeTree = inst('tree_oak', 6.5); shadeTree.position.set(TREE[0], 0, TREE[1]); shadeTree.traverse(m => { if (m.isMesh) m.castShadow = false; }); town.add(shadeTree);
const shadeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.72, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); return t; })();
const SHADE_OUT = '#4d5a3c';
const shadeDisc = new THREE.Mesh(new THREE.CircleGeometry(3.0, 48), new THREE.MeshBasicMaterial({ color: SHADE_OUT, alphaMap: shadeTex, transparent: true, depthWrite: false })); shadeDisc.rotation.x = -Math.PI / 2; shadeDisc.scale.y = 0.8; shadeDisc.position.set(TREE[0] + 1.0, 0.05, TREE[1] + 0.2); shadeDisc.renderOrder = 2; town.add(shadeDisc);
// a big rain cloud for "cloudy days"
const bigCloud = new THREE.Group(); scene.add(bigCloud);
{ const r = rng(31); const m = new THREE.MeshStandardMaterial({ color: 0x8a92a3, roughness: 1, emissive: 0x4a5163, emissiveIntensity: 0.6 }); for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(4 + r() * 4, 2), m); s.position.set((r() - 0.5) * 70, r() * 4, (r() - 0.5) * 60); s.scale.y = 0.6; bigCloud.add(s); } }
function darken(k) { hemi.intensity *= 1 - 0.45 * k; sun.intensity *= 1 - 0.92 * k; skyMat.uniforms.top.value.lerp(new THREE.Color(0x59627a), k); skyMat.uniforms.bot.value.lerp(new THREE.Color(0xa3abba), k); scene.fog.color.lerp(new THREE.Color(0xa3abba), k); }
function setSun(focus, off) { sun.target.position.copy(focus); sun.position.copy(focus).add(V(off)); }

// ---------- shot helpers ----------
// DJ at his booth, scratching and bobbing to the beat
function djPlay(t, thumbs = 0) { place(dj, GX + DJP[0], 0.02, DJP[1], 0, KID); dj.setExpr('grin'); bob(dj, t, 1.3); dj.armR.rotation.set(-1.25 + Math.sin(t * 9) * 0.18, 0, 0.35 + Math.sin(t * 9) * 0.15);
  if (thumbs > 0) { thumbsUp(dj, 'L', thumbs); dj.armL.rotation.z -= 0.2; } else dj.armL.rotation.set(-1.1, 0, -0.3);
  const bt = gym.children.find(o => o.userData.discL); if (bt) { bt.userData.discL.rotation.y = t * 7; bt.userData.discR.rotation.y = -t * 6; } }
const BW = -GD / 2 + 0.035;   // shadow layer on the gym back wall
const DJS = 1.25;              // DJ shadow scale on the wall
// the DJ's shadow climbing out of the window; p: 0 standing under it, 1 gone
function djClimb(p, t) {
  const c = djSh, pa = ph(p, 0, 0.22), pb = ph(p, 0.22, 0.62), pc = ph(p, 0.62, 1);
  const handH = 2.25 * DJS;    // hand height above feet with arms straight up
  const y = lerp(0, WIN.y0 - handH + 0.15, easeOutBack(pa, 1.4)) + lerp(0, 1.25, easeInOutBack(pb, 1.2)) + lerp(0, 1.5, ease(pc));
  const x = WIN.x + 0.55 - 0.5 * ease(pc);
  onWall(c, GX + x, 0.02 + y, BW, 0, DJS, -0.9 * ease(pc)); c.g.rotation.y = -Math.PI / 2;
  const up = ease(pa * 1.6); c.armR.rotation.x = c.armL.rotation.x = lerp(0, -3.05, up) + pb * 0.3;
  c.hips.rotation.x = 1.35 * easeInOutBack(pb, 1.2); c.legL.rotation.x = Math.sin(t * 13) * 0.55 * (pa > 0.9 ? 1 : 0) - 0.4 * pb; c.legR.rotation.x = -Math.sin(t * 13) * 0.55 * (pa > 0.9 ? 1 : 0) - 0.9 * pb;
  shade(c, 0x3a3046);
}
const HOOK_CAM = [G(-5.3, 2.2, -2.6), G(-5.5, 2.3, -3.1), G(-6.1, 3.35, -10.5), G(-6.2, 3.45, -10.5)];
function hookDJ(lt) { gymDay(DJP[0], DJP[1]); djPlay(lt + 3, 1); djClimb(0.28 + lt * 0.3, lt); cam(HOOK_CAM[0], HOOK_CAM[1], HOOK_CAM[2], HOOK_CAM[3], clamp(lt / 1.5), 50); }

function frameReset() {
  genI = 0; spotI = 0; lsI = 0;
  for (const s of SHADOWS) shade(s, 0x2a2238, 1);
  heartA.visible = heartB.visible = false; bball.visible = false; bigCloud.visible = false; partyDecor.visible = false;
  sun.castShadow = true; gymFill.intensity = 0; gymKeyA.intensity = gymKeyB.intensity = 0; roomLight.intensity = 0;
  disco.visible = false; discoCord.visible = false; ground.visible = true; cake.scale.setScalar(1);
}
function afterShot() { moon.position.copy(camera.position).add(V(-380, 460, -1050)); sunDisk.position.copy(camera.position).add(V(-700, 90, -900));
  spotMesh.count = spotI; spotMesh.instanceMatrix.needsUpdate = true; lsMesh.count = lsI; lsMesh.instanceMatrix.needsUpdate = true; }
const specials = [cafe, ruleSign, shadeTree, shadeDisc];
let FLASH = 0;
function postDraw() { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
// disco ball hung in place (y offset for the drop)
function hangBall(t, drop = 0) { disco.visible = discoCord.visible = true; disco.position.set(BALL.x, BALL.y + drop, BALL.z); disco.userData.ball.rotation.y = t * 0.9; discoCord.position.set(BALL.x, (GH + BALL.y + drop + 0.75) / 2, BALL.z); discoCord.scale.y = Math.max(0.01, GH - (BALL.y + drop + 0.75)); }

const PUNCH = [6.74, 10.9, 14.96, 17.4, 24.8, 27.3, 30.36, 34.0, 39.6, 41.96, 44.52, 46.04, 48.24, 53.36, 56.94, 59.28, 62.78, 66.36];
const SHOTS = [
  // 1. HOOK: the school DJ grins and gives a thumbs-up while his shadow climbs out the gym window
  { s: 0, e: 1.5, f(lt, u, t) { hookDJ(lt); } },
  // 2. "...whatever you're really thinking": a man waves to his neighbour; his shadow shakes its fist at hers
  { s: 1.5, e: 3.06, f(lt, u, t) { setTOD('morning', V([5, 0, 45])); setSun(V([5, 0, 45]), [0, 30, 40]);
    place(waveGuy, 5.4, 0.16, 46.6, -Math.PI / 2 - 0.5); waveGuy.setExpr('grin'); wave(waveGuy, t);
    place(neighbor, 5.0, 0.16, 43.2, -Math.PI / 2 + 0.6); neighbor.setExpr('smile'); wave(neighbor, t + 0.4, 'L');
    const a = onGround(gen(), 5.4, 0.18, 46.6, Math.PI, 1.3); fist(a, t); a.armL.rotation.z = -0.5; shade(a, 0x4a443c);
    const b = onGround(gen(), 5.0, 0.18, 43.2, Math.PI, 1.3); copyPose(neighbor, b); shade(b, 0x4a443c);
    cam([-0.6, 4.6, 47.2], [-0.2, 4.4, 46.6], [5.2, 0.9, 44.6], [5.2, 0.9, 44.6], u, 50); } },
  // 3. "See this guy? He says he loves being the school DJ. His shadow is climbing out the window."
  { s: 3.06, e: 8.02, f(lt, u, t) { gymDay(DJP[0], DJP[1]); djPlay(t, ease(ph(t, 3.9, 4.3)) * (1 - ease(ph(t, 5.8, 6.1))));
    if (t < 6.1) { const c = onWall(djSh, GX - 5.5, 0.02, BW, 0, DJS); bob(c, t * 0.5, 0.4); c.headG.rotation.x = 0.35; c.hips.rotation.z = 0.05; c.armL.rotation.z = -0.08; c.armR.rotation.z = 0.08; shade(c, 0x3a3046);
      if (t > 5.4) { c.headG.rotation.y = -0.9 * ease(ph(t, 5.4, 5.8)); } }
    else if (t < 6.66) { const k = ph(t, 6.1, 6.66); const c = onWall(djSh, GX + lerp(-5.5, WIN.x + 0.55, ease(k)), 0.02, BW, 0, DJS); c.g.rotation.y = -Math.PI / 2; walk(c, k * 9, 0.7); shade(c, 0x3a3046); }
    else djClimb(ph(t, 6.66, 7.95) * 0.98, t);
    if (t < 6.0) cam(G(-4.5, 1.85, -4.4), G(-4.7, 1.85, -5.4), G(-4.95, 1.75, -9.3), G(-5.0, 1.8, -9.3), ph(t, 3.06, 6.0), 46);
    else cam(G(-4.7, 1.85, -5.4), HOOK_CAM[1], G(-5.0, 1.8, -9.3), HOOK_CAM[3], ease(ph(t, 6.0, 6.9)), lerp(46, 50, ph(t, 6.0, 6.9))); } },
  // 4. Grandma's fruitcake: everyone smiles... and every shadow gags
  { s: 8.02, e: 12.36, f(lt, u, t) { roomTOD(-3.4);
    place(grandma, RX - 5.6, 0.02, -1.4, Math.PI / 2 - 0.25); grandma.setExpr('happy'); grandma.armR.rotation.x = -1.45 + settle(lt, 7, 3) * 0.1; grandma.hold(cake, 'R'); cake.position.set(0, -0.05, 0.05); cake.rotation.set(1.45, 0, 0);
    const fam = [[dad, -4.4, 1], [mom, -3.3, 1], [cousin, -2.2, KID]];
    fam.forEach(([c, x, s], i) => { place(c, RX + x, 0.02, -2.6, 0, s); c.setExpr(t > 9.36 ? 'grin' : 'smile'); thumbsUp(c, i % 2 ? 'L' : 'R', ease(ph(t, 9.3 + i * 0.1, 9.7 + i * 0.1))); c.headG.rotation.z = Math.sin(t * 2 + i) * 0.06;
      const sh = onWall(gen(), RX + x - 0.45, 0.02, RWALL, 0, 1.3 * s); shade(sh, 0x5a4a3c); const k = ease(ph(t, 10.7 + i * 0.08, 11.05 + i * 0.08));
      if (k <= 0) copyPose(c, sh); else { sh.g.rotation.y = -Math.PI / 2 * easeOutBack(k); gag(sh, t + i, easeInOutBack(k)); } });
    const gs = onWall(gen(), RX - 6.1, 0.02, RWALL, 0, 1.3); copyPose(grandma, gs); gs.g.rotation.y = Math.PI / 2 - 0.25; shade(gs, 0x5a4a3c);
    if (t < 10.6) cam([RX - 3.5, 1.75, 3.2], [RX - 3.6, 1.8, 2.6], [RX - 3.9, 1.7, -2.4], [RX - 3.9, 1.7, -2.4], ph(t, 8.02, 10.6), 48);
    else cam([RX - 3.6, 1.8, 2.6], [RX - 3.6, 2.2, 4.2], [RX - 3.9, 1.7, -2.4], [RX - 3.9, 2.3, -3.6], ease(ph(t, 10.6, 11.4)), 50); } },
  // 5. Surprise parties never work: the shadows jump out before the guests do
  { s: 12.36, e: 16.08, f(lt, u, t) { roomTOD(3); partyDecor.visible = true;
    const op = easeOutBack(ph(t, 12.9, 13.5)); door.rotation.y = -1.6 * op;
    const bw = walkLine(uncle, RX + DOOR.x, -3.7, RX + 5.4, -1.8, Math.max(0, t - 13.1) * 1.6, 0.02); uncle.setExpr(t > 14.4 ? 'deadpan' : 'smile'); if (bw) uncle.g.rotation.y = -Math.PI / 2 - 0.4;
    const pop = easeOutBack(ph(t, 15.45, 15.75));
    [[dad, 1.1, 1], [mom, 2.2, 1], [cousin, 3.2, KID]].forEach(([c, x, s], i) => { place(c, RX + x, lerp(-1.25, 0.02, pop), -2.85, 0, s); c.setExpr(pop > 0.5 ? 'nervous' : 'grin'); if (pop > 0) armsUp(c, t, 0.5 * pop);
      const sh = onWall(gen(), RX + x - 0.4, 0.02, RWALL, 0, 1.25 * s); shade(sh, 0x5a4a3c); const k = ph(t, 14.25 + i * 0.07, 14.6 + i * 0.07);
      sh.g.position.y = lerp(-2.1, 0, easeOutBack(k)) + (k >= 1 ? Math.abs(Math.sin((t - 14.6) * 7 + i)) * 0.35 : 0); armsUp(sh, t + i, 1); sh.legL.rotation.z = -0.3 * k; sh.legR.rotation.z = 0.3 * k; });
    cam([RX + 2.8, 1.9, 4.6], [RX + 3.0, 1.95, 4.0], [RX + 3.2, 1.9, -2.6], [RX + 3.1, 2.0, -2.8], u, 50); } },
  // 6. First dates last about four seconds: her shadow bolts first, then she follows
  { s: 16.08, e: 18.35, f(lt, u, t) { setTOD('day', V([0, 0, -11])); setSun(V([0, 0, -11]), [26, 60, 40]); cafe.visible = true;
    place(dateBoy, -0.95, 0.03, -10.6, Math.PI / 2); sit(dateBoy); dateBoy.setExpr(t > 17.7 ? 'shock' : 'happy'); dateBoy.armR.rotation.x = -0.9; dateBoy.armL.rotation.x = -0.9;
    const bs = onWall(gen(), -1.55, 0.03, CAFE_WALL, 0, 1.15); bs.g.rotation.y = Math.PI / 2; sit(bs); heartArms(bs, ease(ph(t, 16.3, 16.7)), t); shade(bs, 0x6a5a48);
    const gs = gen(); const run = ph(t, 16.75, 17.6);
    if (run <= 0) { onWall(gs, 0.35, 0.03, CAFE_WALL, 0, 1.15); gs.g.rotation.y = -Math.PI / 2; sit(gs); }
    else { onWall(gs, 0.35 + Math.pow(run, 1.4) * 4.5, 0.03, CAFE_WALL, 0, 1.15); gs.g.rotation.y = Math.PI / 2; walk(gs, run * 16, 0.95); gs.hips.rotation.x = 0.25; }
    shade(gs, 0x6a5a48);
    const leave = ph(t, 17.55, 18.35); if (leave <= 0) { place(dateGirl, 0.95, 0.03, -10.6, -Math.PI / 2); sit(dateGirl); dateGirl.setExpr(t > 16.8 ? 'nervous' : 'smile'); dateGirl.armR.rotation.x = -0.9; dateGirl.armL.rotation.x = -0.9; }
    else { walkLine(dateGirl, 0.95, -10.4, 4.0, -9.6, leave * 2.8, 0.03); dateGirl.setExpr('nervous'); }
    cam([0.15, 1.55, -5.2], [0.1, 1.6, -5.6], [0.0, 1.45, -11.2], [0.0, 1.5, -11.2], u, 48); } },
  // 7. That's why everyone loves cloudy days: a cloud covers the sun and the shadows go away
  { s: 18.35, e: 22.73, f(lt, u, t) { setTOD('morning', V([5, 0, 46])); setSun(V([5, 0, 46]), [0, 30, 40]);
    const k = ease(ph(t, 19.4, 20.7)); bigCloud.visible = true; bigCloud.position.set(lerp(-80, 8, k), 46, 30); darken(k);
    const fade = 1 - ease(ph(t, 20.6, 21.3)); const happy = t > 21.0;
    const P = [[waveGuy, 5.3, 49.6], [neighbor, 5.6, 46.0], [dad, 5.2, 42.4]];
    P.forEach(([c, x, z], i) => { place(c, x, 0.16, z, -Math.PI / 2); c.setExpr(happy ? 'happy' : 'nervous'); c.headG.rotation.y = happy ? 0 : Math.sin(t * 3 + i) * 0.25; if (t > 21.85) armsUp(c, t + i, 0.6 * ease(ph(t, 21.85, 22.2)));
      const s = onGround(gen(), x, 0.18, z, Math.PI, 1.3); shade(s, 0x4a443c, fade); if (fade <= 0) s.g.visible = false;
      if (i === 0) { armsUp(s, t, 1); s.hips.rotation.z = Math.sin(t * 9) * 0.25; s.legL.rotation.z = -0.3 + Math.sin(t * 9) * 0.2; }
      else if (i === 1) { fist(s, t); }
      else { s.armR.rotation.z = 2.4 + Math.sin(t * 6) * 0.2; s.armL.rotation.z = -0.3; s.headG.rotation.z = 0.3; s.hips.rotation.z = Math.sin(t * 4) * 0.15; } });
    cam([-2.6, 5.4, 47.0], [-2.0, 5.0, 46.4], [5.2, 0.8, 46.0], [5.2, 1.4, 46.0], u, 56); } },
  // 8. But there's one rule: NO DISCO BALLS. EVER.
  { s: 22.73, e: 25.37, f(lt, u, t) { setTOD('day', V([0, 0, 18])); ruleSign.visible = true; ruleSign.userData.ball.rotation.y = t; const sk = settle(t - 24.8, 14, 5) * 0.06; ruleSign.rotation.z = sk;
    if (t < 23.8) cam([0.6, 2.4, 31.0], [0.4, 2.8, 28.4], [0, 3.0, 17.6], [0, 3.1, 17.6], ph(t, 22.73, 23.8), 48);
    else cam([0.4, 2.8, 28.4], [0.2, 2.9, 26.6], [0, 3.1, 17.6], [0, 3.15, 17.6], ease(ph(t, 23.8, 24.6)), 48); } },
  // 9. My name is June, and I have a crush on Theo Park.
  { s: 25.37, e: 28.19, f(lt, u, t) { setTOD('morning', V([-8, 0, 3])); setSun(V([-8, 0, 3]), [-40, 30, 6]); shadeTree.visible = true; shadeDisc.visible = true;
    place(june, TREE[0] + 1.3, 0.03, TREE[1] + 0.3, Math.PI / 2 - 0.5, KID); june.setExpr(t > 26.6 ? 'happy' : 'smile'); if (t < 26.4) wave(june, t, 'R'); else { june.armL.rotation.set(-0.4, 0, 0.5); june.armR.rotation.set(-0.4, 0, -0.5); june.headG.rotation.z = Math.sin(t * 2.4) * 0.1; }
    const js = onGround(juneSh[0], june.g.position.x, 0.05, june.g.position.z, Math.PI / 2, 1.33, KID); copyPose(june, js); shade(js, SHADE_OUT);
    const tx = -3.6, tz = -1.2; place(theo, tx, 0.03, tz, -Math.PI / 2 + 0.7, KID); theo.setExpr('grin'); const d = Math.abs(Math.sin(t * 5.2)); theo.armR.rotation.set(-0.9 + d * 0.3, 0, 0.1);
    theo.g.updateMatrixWorld(true); const hp = new THREE.Vector3(); theo.handR.getWorldPosition(hp); bball.visible = true; bball.position.set(hp.x, lerp(0.2, hp.y - 0.15, d), hp.z);
    const ts = onGround(theoSh[0], tx, 0.05, tz, Math.PI / 2, 1.33, KID); copyPose(theo, ts); shade(ts, 0x5d574c);
    if (t < 26.48) cam([TREE[0] + 3.9, 1.45, TREE[1] + 1.6], [TREE[0] + 3.6, 1.45, TREE[1] + 1.4], [TREE[0] + 1.3, 1.3, TREE[1] + 0.3], [TREE[0] + 1.3, 1.3, TREE[1] + 0.3], ph(t, 25.37, 26.48), 44);
    else cam([TREE[0] + 0.2, 1.6, TREE[1] + 2.2], [TREE[0] - 0.2, 1.7, TREE[1] + 2.0], [tx + 0.4, 1.0, tz], [tx, 1.0, tz], ease(ph(t, 26.48, 27.2)), 44); } },
  // 10. Nobody knows. Because I always stand in the shade. (one step into the sun and her shadow makes hearts)
  { s: 28.19, e: 31.0, f(lt, u, t) { setTOD('morning', V([-8, 0, 3])); setSun(V([-8, 0, 3]), [-40, 30, 6]); shadeTree.visible = true; shadeDisc.visible = true;
    const out = ease(ph(t, 29.3, 29.75)) * (1 - ease(ph(t, 30.35, 30.8))); const x = TREE[0] + 1.3 + out * 1.9;
    place(june, x, 0.03, TREE[1] + 0.3, Math.PI / 2 - 0.3, KID); june.setExpr(t < 29.3 ? 'smile' : t < 30.3 ? 'shock' : 'nervous'); if (t < 29.2) { june.armL.rotation.z = -0.5; june.armR.rotation.z = 0.5; june.headG.rotation.z = 0.15 * Math.sin(t * 3); }
    const js = onGround(juneSh[0], x, 0.05, TREE[1] + 0.3, Math.PI / 2, 1.33, KID); shade(js, SHADE_OUT); if (out > 0.05) { heartArms(js, ease(out * 1.5), t); js.hips.rotation.z = Math.sin(t * 8) * 0.12; } else copyPose(june, js);
    place(theo, -3.6, 0.03, -1.2, -Math.PI / 2 + 0.7, KID); theo.setExpr('smile'); const ts = onGround(theoSh[0], -3.6, 0.05, -1.2, Math.PI / 2, 1.33, KID); copyPose(theo, ts); shade(ts, 0x5d574c);
    cam([TREE[0] + 3.4, 1.7, TREE[1] + 5.4], [TREE[0] + 3.2, 4.4, TREE[1] + 7.4], [TREE[0] + 2.2, 0.9, TREE[1] + 0.2], [TREE[0] + 2.0, 0.5, TREE[1] + 0.2], ease(ph(t, 28.3, 29.3)), 50); } },
  // 11. The new gym teacher planned the winter dance... and hung a disco ball
  { s: 31.0, e: 34.72, f(lt, u, t) { gymDay(0, -8);
    place(coach, GX + 1.4, 0.02, -8.4, -0.25); coach.setExpr('grin'); coach.armL.rotation.x = -1.1; coach.hold(clipboard, 'L'); clipboard.position.set(0, -0.05, 0.08); clipboard.rotation.set(1.1, 0, 0);
    if (t < 33.2) { coach.armR.rotation.z = lerp(0.2, 2.5, easeInOutBack(ph(t, 31.4, 31.9))); coach.armR.rotation.x = -0.3; }
    else { coach.armR.rotation.x = lerp(-0.3, -3.0, easeInOutBack(ph(t, 33.2, 33.5))); coach.armR.rotation.z = 0.2; lookUp(coach, 0.5 * ease(ph(t, 33.3, 33.7))); }
    const drop = t < 33.4 ? 6 : lerp(3.2, 0, easeOutBack(ph(t, 33.4, 34.0), 2.2)); hangBall(t, Math.min(drop, 3.2)); disco.visible = t > 33.4; discoCord.visible = t > 33.4; disco.rotation.z = settle(t - 34.0, 6, 2.5) * 0.25;
    if (t < 33.3) cam(G(2.6, 2.2, -2.2), G(2.2, 2.6, -2.9), G(0.9, 3.4, -9.6), G(0.6, 4.6, -10), ph(t, 31.0, 33.3), 54);
    else cam(G(2.2, 2.6, -2.9), G(1.6, 2.4, 1.6), G(0.6, 4.6, -10), G(0.2, 6.6, -1.2), ease(ph(t, 33.3, 34.1)), 54); } },
  // 12. A thousand little lights. A thousand little shadows.
  { s: 34.72, e: 37.59, f(lt, u, t) { gymDance(0, 5, -2, 14); hangBall(t); discoSpots(t * 0.35, ease(ph(t, 34.72, 35.2)));
    djPlay(t); dancers(t, 14, t * 0.35); littleShadows(GX + DJP[0], DJP[1], 6, t * 0.35, KID, 0.7);
    if (t < 36.1) cam(G(10.5, 7.8, 9.5), G(9.8, 7.2, 8.6), G(-1.5, 4.2, -6), G(-1.2, 3.4, -5.5), ph(t, 34.72, 36.1), 56);
    else cam(G(9.8, 7.2, 8.6), G(4.6, 6.4, 5.2), G(-1.2, 3.4, -5.5), G(-0.6, 0, -2.2), ease(ph(t, 36.1, 36.9)), 56); } },
  // 13. Theo walked right up to me and said, "Hi."
  { s: 37.59, e: 40.03, f(lt, u, t) { gymDance(6.5, 3, 1.5); hangBall(t); discoSpots(t * 0.35); dancers(t, 12, t * 0.35);
    const J = [6.6, 1.6]; place(june, GX + J[0], 0.02, J[1], -Math.PI / 2 - 0.3, KID); june.setExpr(t > 39.6 ? 'shock' : 'nervous'); june.armL.rotation.set(-0.5, 0, 0.45); june.armR.rotation.set(-0.5, 0, -0.45);
    const done = walkLine(theo, GX + 1.6, -0.4, GX + 5.2, 1.1, (t - 37.59) * 1.9, 0.02); theo.g.scale.setScalar(KID); theo.setExpr('smile'); if (done) { theo.g.rotation.y = Math.PI / 2 + 0.3; if (t > 39.5) wave(theo, t, 'R'); }
    const jn = 6, sp = t * 0.35; for (let j = 0; j < jn; j++) { const s = onGround(juneSh[j], GX + J[0], 0.045, J[1], sp + j * Math.PI * 2 / jn, 0.72, KID); copyPose(june, s); shade(s, 0x2a1d24); }
    for (let j = 0; j < 4; j++) { const p = theo.g.position; const s = onGround(theoSh[j], p.x, 0.045, p.z, sp + 0.4 + j * Math.PI / 2, 0.72, KID); copyPose(theo, s); shade(s, 0x2a1d24); }
    cam(G(4.4, 2.0, 5.6), G(4.7, 2.0, 5.2), G(5.9, 1.3, 1.2), G(6.0, 1.3, 1.3), u, 46); } },
  // 14. And my shadows, all of them: the robot, cartwheels, a giant heart
  { s: 40.03, e: 45.13, f(lt, u, t) { gymDance(6.5, 4, 1.5); hangBall(t); discoSpots(t * 0.35); dancers(t, 12, t * 0.35);
    const J = [6.6, 1.6]; place(june, GX + J[0], 0.02, J[1], -Math.PI / 2 - 0.3, KID); june.setExpr('shock'); june.armL.rotation.set(-0.5, 0, 0.45); june.armR.rotation.set(-0.5, 0, -0.45);
    place(theo, GX + 5.2, 0.02, 1.1, Math.PI / 2 + 0.3, KID); theo.setExpr(t > 44.4 ? 'happy' : 'shock'); for (let j = 0; j < 4; j++) { const s = onGround(theoSh[j], GX + 5.2, 0.045, 1.1, 0.4 + j * Math.PI / 2, 0.72, KID); copyPose(theo, s); shade(s, 0x2a1d24); }
    const jn = 8, hk = easeOutBack(ph(t, 43.9, 44.45), 1.6);
    for (let j = 0; j < jn; j++) { const base = j * Math.PI * 2 / jn; let s;
      if (t < 42.72) { s = onGround(juneSh[j], GX + J[0], 0.045, J[1], base, 0.8, KID); robot(s, t - 40.2 + (t > 41.0 ? 0 : 0)); if (t < 40.4) copyPose(june, s); }
      else if (t < 43.88) { const k = ph(t, 42.72, 43.88); s = onGround(juneSh[j], GX + J[0], 0.045, J[1], base + k * 2.2, 0.8, KID); cartwheel(s, -k * Math.PI * 4 * easeInOutBack(clamp(k * 1.2), 0.8)); }
      else { const hp = [Math.sin(j / jn * Math.PI * 2) * 1.9 * hk, 0]; const ang = j / jn * Math.PI * 2; const px = J[0] - 2.2 + Math.sin(ang) * 1.6, pz = J[1] + Math.cos(ang) * 1.4;
        s = onGround(juneSh[j], GX + lerp(J[0], px, ease(ph(t, 43.88, 44.3))), 0.05, lerp(J[1], pz, ease(ph(t, 43.88, 44.3))), Math.PI / 2 + ang, 0.75, KID); heartArms(s, 1, t); }
      shade(s, 0x2a1d24); }
    if (t > 43.9) { heartFloor(heartA, GX + J[0] - 2.25, 0.04, J[1], Math.PI / 2, 3.6 * hk); heartA.material.color.set(0x2a1d24); }
    if (t < 42.72) cam(G(8.6, 5.6, 5.2), G(8.4, 5.9, 4.8), G(6.4, 0.4, 1.0), G(6.4, 0.4, 1.0), ph(t, 40.03, 42.72), 50);
    else cam(G(8.4, 5.9, 4.8), G(7.4, 7.4, 5.4), G(6.4, 0.4, 1.0), G(5.4, 0.2, 1.0), ease(ph(t, 42.72, 44.0)), 52); } },
  // 15. The whole gym turned around. Every shadow in the room started slow-clapping.
  { s: 45.13, e: 49.22, f(lt, u, t) { gymDance(-2, 4, -1, 18); hangBall(t); discoSpots(t * 0.35);
    const turn = i => lerp(-Math.PI / 2, Math.PI / 2, easeInOutBack(ph(t, 45.6 + (i % 5) * 0.08, 46.15 + (i % 5) * 0.08), 1.6));
    dancers(t < 45.6 ? t : 45.6, 14, t * 0.35, turn); for (let i = 0; i < 14; i++) { const k = crowd[i]; if (t > 45.7) { k.setExpr('shock'); k.armL.rotation.set(0, 0, 0); k.armR.rotation.set(0, 0, 0); k.hips.position.y = 0.8; k.headG.rotation.z = 0; } }
    for (let i = 0; i < 10; i++) { const [x, z] = DANCERS[i]; const s = onWall(gen(), GX - GW / 2 + 0.035, 0.02, z * 1.25 - 0.6, Math.PI / 2, 2.1); shade(s, 0x221a2c);
      if (t < 46.9) { s.armR.rotation.z = 0.2; s.armL.rotation.z = -0.2; } else slowClap(s, t - 46.9, 1.05, 0); }
    place(june, GX + 7.2, 0.02, 1.4, -Math.PI / 2, KID); june.setExpr('nervous');
    if (t < 46.8) cam(G(9.6, 2.4, 3.4), G(9.2, 2.5, 3.1), G(-2, 1.6, -1.2), G(-2, 1.7, -1.2), ph(t, 45.13, 46.8), 46);
    else cam(G(9.2, 2.5, 3.1), G(10.6, 3.2, 4.6), G(-2, 1.7, -1.2), G(-6, 3.8, -1.6), ease(ph(t, 46.8, 47.6)), 52); } },
  // 16. I wanted to melt into the floor. I hid behind the snack table. My shadows did not.
  { s: 49.22, e: 54.01, f(lt, u, t) { gymDance(SNK.x - 2, 3, SNK.z, 22); hangBall(t); discoSpots(t * 0.35);
    const mk = ease(ph(t, 49.6, 50.3)) * (1 - ease(ph(t, 50.8, 51.1)));
    const hide = ph(t, 51.0, 51.85); const jz = lerp(SNK.z - 2.4, SNK.z - 0.2, ease(hide)), jx = lerp(SNK.x - 0.4, SNK.x + 1.3, ease(hide));
    if (hide <= 0) { place(june, GX + SNK.x - 0.4, 0.02, SNK.z - 2.4, -Math.PI / 2, KID); melt(june, mk); june.setExpr('nervous'); }
    else { walkLine(june, GX + SNK.x - 0.4, SNK.z - 2.4, GX + SNK.x + 1.3, SNK.z - 0.2, hide * 3.0, 0.02); june.g.scale.setScalar(KID); june.setExpr('nervous'); june.g.position.y -= 0.75 * ease(ph(t, 51.6, 51.95)); }
    littleShadows(june.g.position.x, june.g.position.z, 5, t * 0.35, KID, 0.6);
    const wx = GX + GW / 2 - 0.035, out = easeOutBack(ph(t, 52.6, 53.0));
    for (let j = 0; j < 6; j++) { const s = onWall(juneSh[j], wx, 0.02, SNK.z - 2.3 + j * 0.92, -Math.PI / 2, 1.2); shade(s, 0x2a1d24);
      if (t < 52.6) { if (hide <= 0) { copyPose(june, s); melt(s, mk); } else { s.g.position.y = -2.4 * ease(ph(t, 51.6, 51.95)); } }
      else { if (j % 3 === 0) jumpingJack(s, t + j * 0.1); else if (j % 3 === 1) { heartArms(s, 1, t); s.hips.rotation.z = Math.sin(t * 7 + j) * 0.2; } else { wave(s, t + j, 'R'); wave(s, t + j + 0.3, 'L'); s.g.position.y = Math.abs(Math.sin(t * 8 + j)) * 0.25; } s.g.position.y += lerp(-2.4, 0, out); } }
    if (t < 50.85) cam(G(SNK.x - 3.6, 1.55, SNK.z - 2.6), G(SNK.x - 3.0, 1.5, SNK.z - 2.5), G(SNK.x - 0.4, 1.2, SNK.z - 2.4), G(SNK.x - 0.4, 1.05, SNK.z - 2.4), ph(t, 49.22, 50.85), 46);
    else if (t < 52.5) cam(G(SNK.x - 3.0, 1.5, SNK.z - 2.5), G(SNK.x - 4.2, 1.7, SNK.z - 1.4), G(SNK.x - 0.4, 1.05, SNK.z - 2.4), G(SNK.x + 0.8, 1.1, SNK.z - 0.4), ease(ph(t, 50.85, 51.8)), 48);
    else cam(G(SNK.x - 4.2, 1.7, SNK.z - 1.4), G(SNK.x - 6.2, 2.4, SNK.z - 0.6), G(SNK.x + 0.8, 1.1, SNK.z - 0.4), G(SNK.x + 1.6, 2.1, SNK.z), ease(ph(t, 52.5, 53.3)), 54); } },
  // 17. Then I looked down at Theo's shadow.
  { s: 54.01, e: 55.79, f(lt, u, t) { gymDance(SNK.x - 2, 3, SNK.z, 22); hangBall(t); discoSpots(t * 0.35);
    place(june, GX + SNK.x + 1.3, lerp(-0.75, -0.42, ease(ph(t, 54.05, 54.4))), SNK.z - 0.2, -Math.PI / 2, KID); june.setExpr('nervous'); june.headG.rotation.x = 0.35 * ease(ph(t, 54.3, 54.8));
    const T = [SNK.x - 2.4, SNK.z - 0.3]; place(theo, GX + T[0], 0.02, T[1], Math.PI / 2, KID); theo.setExpr('smile'); theo.armL.rotation.set(0.3, 0, 0); theo.armR.rotation.set(0.3, 0, 0); theo.headG.rotation.z = Math.sin(t * 2) * 0.06;
    for (let j = 0; j < 5; j++) { const s = onGround(theoSh[j], GX + T[0], 0.045, T[1], t * 0.35 + j * Math.PI * 2 / 5, 0.8, KID); copyPose(theo, s); shade(s, 0x2a1d24); }
    cam(G(SNK.x + 2.1, 2.3, SNK.z + 0.6), G(SNK.x + 2.0, 2.7, SNK.z + 0.5), G(T[0] + 0.4, 1.0, T[1]), G(T[0], 0.2, T[1]), ease(ph(t, 54.3, 55.5)), 50); } },
  // 18. It was making the exact same heart.
  { s: 55.79, e: 57.61, f(lt, u, t) { gymDance(SNK.x - 2.5, 3, SNK.z, 22); hangBall(t); discoSpots(t * 0.35);
    const T = [SNK.x - 2.4, SNK.z - 0.3]; place(theo, GX + T[0], 0.02, T[1], Math.PI / 2, KID); theo.setExpr(t > 56.6 ? 'happy' : 'smile'); theo.armR.rotation.set(-2.6, 0, 0); theo.headG.rotation.z = 0.12;
    place(june, GX + SNK.x + 1.3, -0.42, SNK.z - 0.2, -Math.PI / 2, KID); june.setExpr(t > 56.9 ? 'happy' : 'nervous');
    const hk = easeOutBack(ph(t, 56.1, 56.7), 1.6), cx = T[0] - 2.1;
    for (let j = 0; j < 5; j++) { const ang = j / 5 * Math.PI * 2; const px = cx + Math.sin(ang) * 1.5, pz = T[1] + Math.cos(ang) * 1.3, m = ease(ph(t, 55.85, 56.3));
      const s = onGround(theoSh[j], GX + lerp(T[0], px, m), 0.05, lerp(T[1], pz, m), lerp(t * 0.35 + j * Math.PI * 2 / 5, Math.PI / 2 + ang, m), 0.8, KID); if (m < 0.05) copyPose(theo, s); else heartArms(s, m, t); shade(s, 0x2a1d24); }
    if (t > 56.1) heartFloor(heartB, GX + cx, 0.04, T[1], Math.PI / 2, 3.4 * hk); heartB.material.color.set(0x2a1d24);
    cam(G(T[0] + 1.6, 6.4, T[1] + 3.0), G(T[0] + 1.4, 6.8, T[1] + 2.8), G(T[0] - 1.2, 0.3, T[1]), G(T[0] - 1.3, 0.3, T[1]), u, 50); } },
  // 19. So we danced. Our shadows danced better.
  { s: 57.61, e: 59.99, f(lt, u, t) { gymDance(2.5, 3, -7, 22); hangBall(t); discoSpots(t * 0.35); dancers(t, 6, t * 0.35);
    const sw = Math.sin(t * Math.PI * 2 * 0.5) * 0.12;
    place(june, GX + 2.0 + sw, 0.02, -8.4, Math.PI / 2, KID); june.setExpr('happy'); june.armR.rotation.set(-1.2, 0, 0); june.armL.rotation.set(-0.2, 0, 0.2);
    place(theo, GX + 3.0 + sw, 0.02, -8.4, -Math.PI / 2, KID); theo.setExpr('happy'); theo.armL.rotation.set(-1.2, 0, 0); theo.armR.rotation.set(-0.2, 0, -0.2);
    littleShadows(GX + 2.0, -8.4, 5, t * 0.35, KID, 0.6); littleShadows(GX + 3.0, -8.4, 5, t * 0.35 + 1, KID, 0.6);
    const fancy = ph(t, 58.45, 59.95), S = 1.5;
    const ts = onWall(theoSh[0], GX + 3.1, 0.02, BW, 0, S); ts.g.rotation.y = -Math.PI / 2; shade(ts, 0x2a1d24);
    const js = juneSh[0]; shade(js, 0x2a1d24);
    if (fancy <= 0) { onWall(js, GX + 1.9, 0.02, BW, 0, S); js.g.rotation.y = Math.PI / 2; copyPose(june, js); copyPose(theo, ts); }
    else { const lift = easeInOutBack(ph(t, 58.5, 59.0), 1.3); ts.armR.rotation.x = ts.armL.rotation.x = lerp(-0.4, -3.1, lift); ts.legR.rotation.x = 0.3 * lift; ts.legL.rotation.x = -0.3 * lift;
      const spin = ease(ph(t, 59.05, 59.9)) * Math.PI * 2; const hx = lerp(1.9, 3.1, lift), hy = lerp(0, 2.25 * S + 0.1, lift);
      onWall(js, GX + hx, 0.02 + hy, BW, 0, S, lerp(0, Math.PI / 2, lift) + spin); js.g.rotation.y = Math.PI / 2; js.armR.rotation.x = js.armL.rotation.x = -3.0 * lift; js.legR.rotation.x = 0.4 * lift; }
    if (t < 58.45) cam(G(2.5, 1.7, -4.6), G(2.5, 1.7, -5.0), G(2.5, 1.4, -8.4), G(2.5, 1.45, -8.4), ph(t, 57.61, 58.45), 46);
    else cam(G(2.5, 1.7, -5.0), G(2.5, 2.4, -3.2), G(2.5, 1.45, -8.4), G(2.5, 3.6, -10.5), ease(ph(t, 58.45, 59.1)), 52); } },
  // 20. Even the principal was smiling. His shadow was doing the worm.
  { s: 59.99, e: 63.39, f(lt, u, t) { gymDance(-11, 3, 3, 24); hangBall(t); discoSpots(t * 0.35);
    place(principal, GX - 11.9, 0.02, 4.2, Math.PI / 2 + 0.35); crossArms(principal); principal.setExpr(t > 60.9 ? 'happy' : 'smile'); principal.headG.rotation.z = Math.sin(t * 2.2) * 0.07;
    littleShadows(GX - 11.9, 4.2, 5, t * 0.35, 1, 0.6);
    const wx = GX - GW / 2 + 0.035;
    if (t < 61.7) { const s = onWall(prinSh, wx, 0.02, 3.2, Math.PI / 2, 1.15); copyPose(principal, s); s.g.rotation.y = 0.35; shade(s, 0x221a2c); }
    else { const k = ph(t, 61.7, 63.39); const s = onWall(prinSh, wx, 0.02 + 0.45 + Math.abs(Math.sin(t * 7)) * 0.08, lerp(3.4, 1.4, k), Math.PI / 2, 1.15, -Math.PI / 2 * easeOutBack(ph(t, 61.7, 62.0))); s.g.rotation.y = Math.PI / 2; s.g.position.y = -0.0; worm(s, t); shade(s, 0x221a2c); }
    if (t < 61.7) cam(G(-6.2, 1.9, 6.4), G(-6.6, 1.9, 6.0), G(-12, 1.75, 3.9), G(-12, 1.75, 3.8), ph(t, 59.99, 61.7), 46);
    else cam(G(-6.6, 1.9, 6.0), G(-6.0, 1.9, 4.6), G(-12, 1.75, 3.8), G(-12.6, 1.2, 2.6), ease(ph(t, 61.7, 62.4)), 50); } },
  // 21. Then Theo said, "You're a really good dancer."
  { s: 63.39, e: 65.83, f(lt, u, t) { gymDance(2.5, 3, -7, 22); hangBall(t); discoSpots(t * 0.35);
    place(theo, GX + 3.0, 0.02, -8.4, -Math.PI / 2 + 0.35, KID); theo.setExpr('grin'); thumbsUp(theo, 'R', ease(ph(t, 64.5, 64.9))); theo.headG.rotation.z = Math.sin(t * 2.4) * 0.06;
    place(june, GX + 2.0, 0.02, -8.4, Math.PI / 2, KID); june.setExpr(t > 64.9 ? 'happy' : 'smile');
    littleShadows(GX + 3.0, -8.4, 5, t * 0.35, KID, 0.6);
    const ts = onWall(theoSh[0], GX + 3.3, 0.02, BW, 0, 1.5); ts.g.rotation.y = -Math.PI / 2 + 0.35; copyPose(theo, ts); shade(ts, 0x2a1d24);
    cam(G(1.2, 1.55, -6.2), G(1.35, 1.55, -6.6), G(2.95, 1.5, -8.5), G(2.95, 1.5, -8.5), u, 40); } },
  // 22. And his shadow covered its eyes.
  { s: 65.83, e: 67.32, f(lt, u, t) { gymDance(2.5, 3, -7, 22); hangBall(t); discoSpots(t * 0.35);
    place(theo, GX + 3.0, 0.02, -8.4, -Math.PI / 2 + 0.35, KID); theo.setExpr('grin'); thumbsUp(theo, 'R', 1); theo.headG.rotation.z = Math.sin(t * 2.4) * 0.06;
    place(june, GX + 2.0, 0.02, -8.4, Math.PI / 2, KID); june.setExpr('happy');
    littleShadows(GX + 3.0, -8.4, 5, t * 0.35, KID, 0.6); littleShadows(GX + 2.0, -8.4, 5, t * 0.35 + 1, KID, 0.6);
    const ts = onWall(theoSh[0], GX + 3.3, 0.02, BW, 0, 1.5); ts.g.rotation.y = -Math.PI / 2; shade(ts, 0x2a1d24); coverEyes(ts, t, easeInOutBack(ph(t, 66.1, 66.5), 1.6));
    const js = onWall(juneSh[0], GX + 1.8, 0.02, BW, 0, 1.5); js.g.rotation.y = Math.PI / 2; copyPose(june, js); shade(js, 0x2a1d24);
    cam(G(1.35, 1.55, -6.6), G(2.1, 2.2, -3.6), G(2.95, 1.5, -8.5), G(2.8, 2.9, -10.5), ease(ph(t, 65.83, 66.4)), lerp(40, 50, ease(ph(t, 65.83, 66.4)))); } },
  // 23. loop: rise toward the window, white-out, land back on the hook
  { s: 67.32, e: END, f(lt, u, t) {
    if (lt < 0.5) { gymDance(2.5, 3, -7, 22); hangBall(t); discoSpots(t * 0.35); place(theo, GX + 3.0, 0.02, -8.4, -Math.PI / 2 + 0.35, KID); theo.setExpr('grin'); thumbsUp(theo, 'R', 1); place(june, GX + 2.0, 0.02, -8.4, Math.PI / 2, KID); june.setExpr('happy');
      const ts = onWall(theoSh[0], GX + 3.3, 0.02, BW, 0, 1.5); ts.g.rotation.y = -Math.PI / 2; shade(ts, 0x2a1d24); coverEyes(ts, t, 1);
      FLASH = ease((lt - 0.25) / 0.25); cam(G(2.1, 2.2, -3.6), G(0.4, 4.6, -4.2), G(2.8, 2.9, -10.5), G(-3, 5.6, -10.5), ease(lt / 0.5), 50); }
    else { const l2 = t - END; hookDJ(l2); FLASH = 1 - ease((lt - 0.5) / 0.25);
      const k = 1 - ease((lt - 0.5) / 0.28); cam(HOOK_CAM[0], [HOOK_CAM[0][0] + 1.2 * k, HOOK_CAM[0][1] + 1.6 * k, HOOK_CAM[0][2] + 1.8 * k], HOOK_CAM[2], HOOK_CAM[2], 1, 50); } } },
];
const _shotF = SHOTS.map(s => s.f); SHOTS.forEach((s, i) => { s.f = (lt, u, t) => { FLASH = 0; door.rotation.y = 0; _shotF[i](lt, u, t); }; });
