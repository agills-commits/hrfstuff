// ---------- Ep 27: Snowball Mail (every shot is a pure function of t) ----------
KEY = new Set(['SNOWBALL', 'MESSAGE', 'READ', 'GRANDPA\'S', 'HAT', 'MAYOR\'S', 'VOTE', 'SISTER\'S', 'HI', 'FINN', 'MEAN', 'KAI', 'SORRY', 'THREW', 'MAILMAN', 'ACCEPTED', 'ANOTHER', 'DOG', 'ATE', 'TOWN', 'EVERYONE', 'BIGGEST', 'HOUSE', 'HILL', 'DOOR', 'WATCH', 'PORCH', 'GIANT', 'WORD', 'TINY', 'FACE', 'TOO', 'BEST', 'ANYWAY', 'HARD', 'COULD', 'KAI\'S', 'ME']);
const END = 56.66;
const KID = 0.8, SM = 0.62, OX = 900;
HANDHELD = 1;
const specials = [];

// ---------- small helpers (all local coordinates; OX shifts the whole set far from the old town) ----------
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (t, a, b) => clamp((t - a) / (b - a));
const Wv = (x, y, z) => new THREE.Vector3(x + OX, y, z);
const WA = p => [p[0] + OX, p[1], p[2]];
function place(c, x, y, z, ry, s = 1) { c.at(x + OX, y, z, ry); c.g.scale.setScalar(s); c.sc = s; return c; }
function CM(p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { cam(WA(p0), WA(p1), WA(l0), WA(l1), u, fov, shake, t); }
const hillY = z => 9 * sm(28, 68, z);
const HEAD = (y, s) => y + 1.88 * s; /* head centre height for a character at height y and scale s */
function face2(x, z, tx, z2, cx, cz, w = 0.55) { /* yaw: look at a partner, turned toward the camera by w */
  const a = [tx - x, z2 - z], b = [cx - x, cz - z]; const la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1;
  return Math.atan2(a[0] / la * (1 - w) + b[0] / lb * w, a[1] / la * (1 - w) + b[1] / lb * w); }
const LERP3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function idle(c, t, a = 1, ph = 0) { c.headG.rotation.z += Math.sin(t * 1.7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 1.1 + ph) * 0.06 * a; c.armL.rotation.z += Math.sin(t * 1.3 + ph) * 0.03 * a; c.hips.position.y += Math.sin(t * 2.1 + ph) * 0.006; }

// ---------- the snowy world ----------
function snowDay(fx_) { setTOD('day', Wv(...fx_)); skyMat.uniforms.top.value.set(0x9fb6d2); skyMat.uniforms.bot.value.set(0xe6eef7); scene.fog.color.set(0xe3ecf6); hemi.color.set(0xffffff); hemi.groundColor.set(0xdbe6f4); hemi.intensity = 1.75; sun.intensity = 2.0; sun.color.set(0xfff6e8); }
const gGeo = new THREE.PlaneGeometry(340, 300, 170, 150); gGeo.rotateX(-Math.PI / 2);
{ const p = gGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hillY(p.getZ(i) + 40)); gGeo.computeVertexNormals(); }
const groundM = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: noiseTex('#f6f9ff', ['#e6eef9', '#ffffff', '#dce7f6'], 256, 70, 8), roughness: 0.95 }));
groundM.position.set(OX, 0, 40); groundM.receiveShadow = true; scene.add(groundM);
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 40), new THREE.MeshStandardMaterial({ color: 0xdfe8f4, roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.set(OX, 0.03, 16); road.receiveShadow = true; scene.add(road); }
function snowRoof(h, kind) { /* a white cap on the roof ridge, measured from the model */ }
const HSE = [];
function house(x, z, ry, kind, y = 0) { const h = makeHouse(0, kind); h.position.set(x + OX, y, z); h.rotation.y = ry; scene.add(h); HSE.push(h); return h; }
house(-13, 14, Math.PI / 2, 0); house(13, 14, -Math.PI / 2, 3);
const kaiHouse = house(0, -6, 0, 3);
const finnHouse = house(-8.5, 88, Math.PI / 2, 0, 9);
{ const r = rng(27); const kinds = ['tree_pine', 'tree_pine', 'tree_oak', 'tree_pine']; for (let i = 0; i < 70; i++) { let x = (r() < 0.5 ? -1 : 1) * (19 + r() * 50), z = -20 + r() * 150; if (z > 74 && Math.abs(x) < 24) continue; if (Math.abs(x) > 19 && Math.abs(x) < 42 && z < 62) continue; if (Math.abs(x) < 45 && z > 62 && z < 110 && x > 15) continue;
  const tr = inst(kinds[i % 4], 4.2 + r() * 2.4); tr.position.set(x + OX, hillY(z) - 0.1, z); tr.rotation.y = r() * 6; scene.add(tr); } }
/* snow piles by the houses and in the street */
const pileMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x8899bb, emissiveIntensity: 0.22 });
function pile(x, z, r, h = r * 0.6, y = null) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), pileMat); m.scale.set(r, h, r); m.position.set(x + OX, y == null ? hillY(z) : y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
for (const [x, z, r] of [[-8.3, 8, 1.2], [8.6, 9, 1.4], [-8.4, 20, 1.0], [8.5, 21, 1.3], [-8.3, 33, 1.2], [-6.2, 3, 0.9], [6.5, 3.5, 1.1], [8.5, 32, 1.0]]) pile(x, z, r);
const snowPileF = pile(-3.4, 15.4, 0.7, 0.45); /* Finn's ball pile */

// ---------- cast ----------
function scarf(c, col) { box(0.88, 0.17, 0.5, col, 0, 0.84, 0, c.hips); box(0.17, 0.5, 0.1, col, 0.22, 0.58, 0.25, c.hips); }
const finn = makeChar({ name: 'Finn', shirt: '#e63946', sleeve: '#e63946', pants: '#2c3e63', hair: '#5b3a1e', hairStyle: 'short', expr: 'smile', skin: '#f1c27d', shoes: '#3b2a20' });
const kai = makeChar({ name: 'Kai', shirt: '#2f80ed', sleeve: '#2f80ed', pants: '#2c2f4a', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'smile', skin: '#a8703c', shoes: '#d62839' });
const grandpa = makeChar({ name: 'Grandpa', shirt: '#8d6e63', sleeve: '#8d6e63', pants: '#4a4e69', hair: '#dcdcdc', hairStyle: 'neat', glasses: true, expr: 'smile', skin: '#f1c7a0', shoes: '#4a3a30' });
const mayor = makeChar({ name: 'Mayor', shirt: '#7a1f3d', sleeve: '#7a1f3d', pants: '#22222a', sash: '#ffd23f', hair: '#9b9b9b', hairStyle: 'neat', expr: 'smug', skin: '#f3c79f', shoes: '#15151a', faceExtra: { mustache: true } });
const sister = makeChar({ name: 'Sister', shirt: '#ff8fab', sleeve: '#ff8fab', pants: '#6d597a', hair: '#7a4a28', hairStyle: 'bun', expr: 'happy', skin: '#f1c27d', shoes: '#f4f4f4' });
const mailman = makeChar({ name: 'Mailman', shirt: '#4a78c4', sleeve: '#4a78c4', pants: '#2c3e63', hat: 'cap', hatColor: '#2f4f9a', hair: '#3b2b20', expr: 'smile', skin: '#e0ac69', shoes: '#1d1d1d' });
box(0.55, 0.42, 0.2, '#8a5a34', 0.1, 0.1, 0.3, mailman.hips); box(0.62, 0.1, 0.24, '#6d4c41', 0.1, 0.3, 0.3, mailman.hips);
scarf(finn, '#ffd23f'); scarf(kai, '#ffffff'); scarf(grandpa, '#c0392b'); scarf(sister, '#8fc7e6'); scarf(mailman, '#d9d9d9');
/* the mayor's hat is its own object so it can be knocked off */
const mHat = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 16), mat('#1b1b22')); c.position.y = 0.25; mHat.add(c); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), mat('#1b1b22')); mHat.add(br); box(0.53, 0.08, 0.53, '#c0392b', 0, 0.07, 0, mHat); mHat.traverse(m => { if (m.isMesh) m.castShadow = true; }); }
scene.add(mHat); mHat.visible = false; specials.push(mHat);
/* snow blobs that stick to a character after a hit */
function addSnow(c) { const g = new THREE.Group(); const mk = (r, sx, sy, sz, x, y, z, par) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), pileMat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  c.snowBody = []; c.snowHead = []; c.snowFace = mk(0.1, 1.1, 0.9, 0.45, 0.15, -0.1, 0.29, c.headG); c.snowFace.visible = false;
  c.snowBody.push(mk(0.2, 1.2, 0.5, 0.5, 0.0, 0.62, 0.23, c.hips), mk(0.15, 1, 0.6, 0.5, -0.22, 0.34, 0.23, c.hips), mk(0.2, 1.3, 0.5, 1.1, -0.44, 0.88, 0, c.hips), mk(0.2, 1.3, 0.5, 1.1, 0.44, 0.88, 0, c.hips), mk(0.16, 1, 0.6, 0.8, 0.0, 0.88, -0.22, c.hips));
  c.snowHead.push(mk(0.22, 1.2, 0.45, 1.05, 0, 0.34, -0.04, c.headG), mk(0.12, 1, 0.6, 1, 0.2, 0.3, 0.1, c.headG)); for (const m of [...c.snowBody, ...c.snowHead]) m.visible = false; }
for (const c of [finn, kai, grandpa, sister, mailman, mayor]) addSnow(c); for (let i = 0; i < 40; i++) addSnow(crowd[i]);
function snowOn(c, head = false, body = 2, face = false) { c.snowFace.visible = face; c.snowBody.forEach((m, i) => { m.visible = i < body; }); c.snowHead.forEach(m => { m.visible = head; }); }
/* the dog */
function makeDog(fur, earC, snoutC) {
  const g = new THREE.Group(); scene.add(g);
  const piv = new THREE.Group(); piv.position.set(0, 0.42, -0.35); g.add(piv);
  box(0.5, 0.46, 0.95, fur, 0, 0.08, 0.45, piv);
  const head = new THREE.Group(); head.position.set(0, 0.42, 1.0); piv.add(head);
  box(0.42, 0.4, 0.42, fur, 0, 0.1, 0, head); box(0.22, 0.17, 0.24, snoutC, 0, 0.02, 0.3, head); box(0.09, 0.07, 0.07, '#222', 0, 0.09, 0.43, head);
  for (const s of [-1, 1]) { box(0.07, 0.08, 0.04, '#1d1d1d', s * 0.11, 0.2, 0.21, head); }
  const tongue = box(0.07, 0.02, 0.14, '#ff7a93', 0, -0.07, 0.36, head);
  const ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.22, 0.3, -0.02); head.add(e); box(0.1, 0.3, 0.2, earC, s * 0.04, -0.12, 0, e); return e; });
  const tail = new THREE.Group(); tail.position.set(0, 0.26, -0.04); piv.add(tail); box(0.09, 0.09, 0.42, fur, 0, 0.0, -0.2, tail); tail.rotation.x = -0.7;
  const legs = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const l = new THREE.Group(); l.position.set(s * 0.17, -0.1, f ? 0.72 : 0.12); piv.add(l); box(0.14, 0.34, 0.14, fur, 0, -0.17, 0, l); box(0.15, 0.05, 0.19, snoutC, 0, -0.34, 0.02, l); return l; });
  g.userData = { piv, head, tail, ears, legs, tongue }; g.visible = false; specials.push(g); return g;
}
function dogReset(d) { const u = d.userData; u.piv.rotation.set(0, 0, 0); u.piv.position.y = 0.42; u.head.rotation.set(0, 0, 0); u.head.position.set(0, 0.42, 1.0); u.tail.rotation.set(-0.7, 0, 0); for (const l of u.legs) l.rotation.set(0, 0, 0); for (const e of u.ears) e.rotation.set(0, 0, 0); u.tongue.visible = false; d.scale.setScalar(1); d.rotation.set(0, 0, 0); }
function dogIdle(d, t, wag = 1) { const u = d.userData; u.tail.rotation.y = Math.sin(t * 13) * 0.7 * wag; u.ears[0].rotation.z = Math.sin(t * 4) * 0.12; u.ears[1].rotation.z = -Math.sin(t * 4 + 1) * 0.12; }
function dogAt(d, x, y, z, ry, s = 1) { d.visible = true; d.position.set(x + OX, y, z); d.rotation.y = ry; d.scale.setScalar(s); return d; }
const dog = makeDog('#c98a4b', '#7a4a28', '#f6e3c0');

// ---------- snowballs and their messages ----------
const ballMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x8899bb, emissiveIntensity: 0.25 });
const balls = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), ballMat); m.castShadow = true; m.visible = false; scene.add(m); m.userData.free = true; balls.push(m); specials.push(m); }
let ballI = 0;
function ballFree(x, y, z, r = 0.15) { const m = balls[ballI++ % balls.length]; if (m.parent !== scene) scene.add(m); m.visible = true; m.scale.setScalar(r); m.position.set(x + OX, y, z); m.rotation.set(0, 0, 0); return m; }
function ballHeld(c, side = 'R', r = 0.15) { const m = balls[ballI++ % balls.length]; m.visible = true; m.scale.setScalar(r / c.sc); m.userData.free = false; c.hold(m, side); m.position.set(0, -0.04, 0.09); m.rotation.set(0, 0, 0); return m; }
const gBall = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ map: noiseTex('#f7faff', ['#e3ecf8', '#ffffff', '#d5e1f2'], 256, 3, 16), roughness: 1, emissive: 0x7f90b0, emissiveIntensity: 0.22 }));
gBall.castShadow = true; gBall.receiveShadow = true; gBall.visible = false; scene.add(gBall); specials.push(gBall);
const GR = 4.0;
/* message labels: a paper tag that unrolls from the snowball and always faces the camera (placed in afterShot) */
const LBP = {}; const ACTL = [];
function mkLabels(key, lines, w, h, o, n = 1) { LBP[key] = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTex(lines, o), toneMapped: false, fog: false })); m.visible = false; m.userData.free = true; scene.add(m); specials.push(m); LBP[key].push(m); } }
const PAPER = { bg: '#fff3c8', fg: '#9c1c1c', border: '#7a4a22', weight: 900 };
mkLabels('HAT', ['WEAR A HAT'], 2.0, 0.62, { ...PAPER, w: 640, h: 200, size: 104 }, 2);
mkLabels('VOTE', ['VOTE FOR ME'], 2.2, 0.62, { ...PAPER, w: 704, h: 200, size: 100 }, 2);
mkLabels('HI', ['HI'], 1.2, 0.7, { ...PAPER, w: 384, h: 224, size: 150 }, 2);
mkLabels('SORRY', ['SORRY'], 1.7, 0.62, { ...PAPER, w: 544, h: 200, size: 118 }, 10);
mkLabels('GSORRY', ['SORRY'], 6.4, 2.1, { ...PAPER, w: 1024, h: 336, size: 250 }, 1);
mkLabels('METOO', ['ME TOO'], 1.9, 0.62, { ...PAPER, w: 608, h: 200, size: 112 }, 2);
/* lbl(key, slot, x, y, z, size, k): k 0..1 is the unroll (paper grows from a line to full height) */
function lbl(key, i, x, y, z, s = 1, k = 1) { const m = LBP[key][i]; if (k <= 0.01) return m; m.visible = true; m.position.set(x + OX, y, z); const e = easeOutBack(k, 1.3); m.scale.set(s * (0.55 + 0.45 * clamp(k * 1.6)), Math.max(0.02, s * e), 1); ACTL.push(m); return m; }

// ---------- motion helpers ----------
const easeIn = u => { u = clamp(u); return u * u; };
/* overhand throw: arm winds back from tw, whips forward and releases at tr, then follows through */
function throwArm(c, t, tw, tr) {
  const a = t < tw ? 0 : t < tr - 0.2 ? lerp(0, 1.15, easeInOutBack(LT(t, tw, tr - 0.2), 1.0)) : t < tr ? lerp(1.15, -2.2, easeIn(LT(t, tr - 0.2, tr))) : lerp(-2.2, -1.6, ease(LT(t, tr, tr + 0.5)));
  c.armR.rotation.x = a; c.hips.rotation.y += (t < tr - 0.2 ? 0.35 * ease(LT(t, tw, tr - 0.2)) : 0.35 * (1 - ease(LT(t, tr - 0.2, tr + 0.15)))) * 0.8; c.hips.rotation.x += (a < 0 ? -0.1 : 0.05); c.legL.rotation.x = 0.15; c.legR.rotation.x = -0.25; return a; }
function releasePos(c, t, tw, tr) { const sv = [c.armR.rotation.x, c.hips.rotation.y, c.hips.rotation.x]; const hy = c.hips.rotation.y, hx = c.hips.rotation.x; c.hips.rotation.y = 0; c.hips.rotation.x = 0; throwArm(c, tr, tw, tr); c.g.updateMatrixWorld(true); const p = new THREE.Vector3(); c.handR.getWorldPosition(p); c.armR.rotation.x = sv[0]; c.hips.rotation.y = hy; c.hips.rotation.x = hx; return [p.x - OX, p.y, p.z]; }
function flyBall(S, T, u, arc = 0.4, r = 0.15) { const p = LERP3(S, T, u); p[1] += arc * Math.sin(Math.PI * u); const b = ballFree(p[0], p[1], p[2], r); b.rotation.set(u * 9, 0, u * 5); return b; }
/* catmull-rom through [t, v] keys (smooth rolling speed) */
function catmull(keys, t) { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[keys.length - 1][0]) return keys[keys.length - 1][1]; let i = 0; while (t > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)]; const u = (t - k1[0]) / (k2[0] - k1[0]);
  const m1 = (k2[1] - k0[1]) / (k2[0] - k0[0]) * (k2[0] - k1[0]), m2 = (k3[1] - k1[1]) / (k3[0] - k1[0]) * (k2[0] - k1[0]);
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * k1[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * k2[1] + (u3 - u2) * m2; }
const GZ = [[36.2, 88], [36.8, 77], [37.3, 59], [37.75, 42], [38.3, 27], [38.9, 14], [39.8, 7.5], [40.78, 3.5], [41.35, 2.2], [42.0, 2.0], [60, 2.0]];
const gz = t => catmull(GZ, t);
function giantAt(t, x = 0) { const z = gz(t); gBall.visible = true; gBall.scale.setScalar(GR); gBall.position.set(x + OX, hillY(z) + GR * (z > 28 ? 1.04 : 1), z); gBall.rotation.set(-z / GR, 0, 0); return z; }

// ---------- Kai's porch (broken apart when the giant snowball arrives, 40.72) ----------
const TC = 40.78;
const porch = { deck: new THREE.Group(), roof: new THREE.Group(), pl: new THREE.Group(), pr: new THREE.Group(), steps: new THREE.Group() };
{ const wood = '#9a6a3e', dark = '#6d4a2a';
  box(5.0, 0.3, 2.6, wood, 0, 0.15, 0, porch.deck); box(5.1, 0.06, 2.7, '#f4f8ff', 0, 0.33, 0, porch.deck); box(4.8, 0.25, 0.1, dark, 0, 0.45, 1.25, porch.deck);
  box(5.6, 0.22, 3.1, '#b5543a', 0, 0, 0, porch.roof); box(5.7, 0.16, 3.2, '#f4f8ff', 0, 0.19, 0, porch.roof);
  box(0.25, 2.3, 0.25, dark, 0, 1.15, 0, porch.pl); box(0.25, 2.3, 0.25, dark, 0, 1.15, 0, porch.pr);
  box(2.0, 0.16, 0.6, wood, 0, 0.08, 0, porch.steps); box(2.0, 0.16, 0.6, wood, 0, 0.24, -0.5, porch.steps); }
const porchParts = Object.values(porch); for (const p of porchParts) { scene.add(p); p.visible = false; specials.push(p); p.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
const KZ = -2.75; /* Kai's house front wall */
const kaiDoor = new THREE.Group(); box(1.5, 2.4, 0.1, '#2f6fb5', 0, 1.2, 0, kaiDoor); box(0.14, 0.14, 0.14, '#ffd23f', 0.5, 1.2, 0.1, kaiDoor); box(1.8, 0.2, 0.14, '#f4f8ff', 0, 2.5, 0, kaiDoor); kaiDoor.position.set(OX, 0.1, KZ + 0.05); scene.add(kaiDoor);
function porchAt(t) { const tau = t - TC; for (const p of porchParts) { p.visible = true; p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); }
  porch.deck.position.set(OX, 0.1, KZ + 1.35); porch.roof.position.set(OX, 2.75, KZ + 1.5); porch.pl.position.set(OX - 2.3, 0.4, KZ + 2.2); porch.pr.position.set(OX + 2.3, 0.4, KZ + 2.2); porch.steps.position.set(OX, 0.0, KZ + 3.0);
  if (tau <= 0) return;
  const e = ease(tau / 0.5), er = easeOutBack(tau / 0.9, 1.1);
  /* roof: blasted up and over to the left, lands on its side */
  { const tt = Math.min(tau, 1.15); const x = 8.6 * (1 - Math.exp(-tt * 2.2)); const y0 = 2.75 + 7.0 * tt - 0.5 * 20 * tt * tt; const y = Math.max(y0, 0.55 + 0.35 * Math.abs(Math.cos(tt * 4)) * Math.max(0, 1.15 - tt));
    porch.roof.position.set(OX + x * 0.78, tau < 1.15 ? y : 0.55, KZ + 1.5 - 2.4 * e); porch.roof.rotation.z = 0.5 * Math.min(1, tau / 1.1) + (tau < 1.1 ? 2.4 * tau : 0); porch.roof.rotation.z = tau < 1.1 ? 2.6 * tau * (1 - tau / 1.6) : 0.52 * 0.2; }
  /* posts topple outward */
  porch.pl.rotation.z = 1.5 * easeIn(tau / 0.8) * (tau < 0.8 ? 1 : 1) + (tau > 0.8 ? 0.04 * settle(tau - 0.8, 14, 6) : 0); porch.pr.rotation.z = -1.5 * easeIn((tau - 0.1) / 0.8) + (tau > 0.9 ? 0.04 * settle(tau - 0.9, 14, 6) : 0);
  porch.pl.position.x -= 0.5 * e; porch.pr.position.x += 0.5 * e;
  /* deck cracks and tips, steps hop away */
  porch.deck.rotation.z = -0.22 * e; porch.deck.rotation.x = 0.1 * e + 0.02 * settle(tau, 12, 5); porch.deck.position.y = 0.1 - 0.1 * e; porch.deck.position.x += 0.4 * e;
  { const h = Math.max(0, Math.sin(Math.min(1, tau / 0.7) * Math.PI)) * 1.2; porch.steps.position.set(OX + 4.2 * e, h * 0.8, KZ + 3.0 - 1.0 * e); porch.steps.rotation.set(0.4 * e, 0.6 * e, 0.3 * e); } }

// ---------- per-frame reset and post ----------
const _cp = new THREE.Vector3(), _wp = new THREE.Vector3();
function frameReset(t) {
  ACTL.length = 0; ballI = 0; dogReset(dog); mHat.visible = false;
  for (const c of chars) { if (c.snowBody) { for (const m of c.snowBody) m.visible = false; for (const m of c.snowHead) m.visible = false; c.snowFace.visible = false; } }
  for (const m of balls) { m.userData.free = true; }
  kaiDoor.visible = true; HSE[0].visible = HSE[1].visible = true;
}
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld();
  for (const m of ACTL) { m.lookAt(camera.position); m.renderOrder = 999; m.material.depthTest = false; m.material.transparent = true; }
  /* nothing comes within 1.3 m of the lens */
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.3) c.g.visible = false; }
  for (const m of [...balls, ...ACTL]) { if (!m.visible) continue; m.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.3) m.visible = false; }
}
/* snow near the lens crosses faces and tags: after fx.update fills the instance pools, zero every dot within 3 m of the camera */
{ const _fu = fx.update, _m = new THREE.Matrix4(), _q = new THREE.Vector3(); let DOTM = null;
  fx.update = function (t) { _fu.call(fx, t);
    if (!DOTM) DOTM = scene.children.filter((o) => o.isInstancedMesh && o.material && o.material.alphaTest === 0.4 && o.geometry.type === 'PlaneGeometry');
    camera.updateMatrixWorld(); const cp = camera.position; const cull = Math.min(8, cp.distanceTo(look) + 0.5), c2 = cull * cull, foc = (H / 2) / Math.tan(camera.fov * Math.PI / 360);
    for (const m of DOTM) { if (!m.visible) continue; let ch = false; const a = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) { const o = i * 16; const dx = a[o + 12] - cp.x, dy = a[o + 13] - cp.y, dz = a[o + 14] - cp.z; const d2 = dx * dx + dy * dy + dz * dz; if (d2 < c2) { for (let k = 0; k < 12; k++) a[o + k] = 0; ch = true; } else { const sx = Math.hypot(a[o], a[o + 1], a[o + 2]), px = sx * foc / Math.sqrt(d2); if (px > 16) { const f = 16 / px; for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) a[o + k] *= f; ch = true; } } }
      if (ch) m.instanceMatrix.needsUpdate = true; } }; }

// ===================== staging helpers =====================
const wind = () => fx.weather('snow', { density: 1 });
function hatOn() { mHat.visible = true; mayor.g.updateMatrixWorld(true); mayor.headG.localToWorld(mHat.position.set(0, 0.3, 0)); mayor.headG.getWorldQuaternion(mHat.quaternion); mHat.scale.setScalar(mayor.g.scale.x); mHat.rotation.order = 'XYZ'; }
function handOf(c) { c.g.updateMatrixWorld(true); const p = new THREE.Vector3(); c.handR.getWorldPosition(p); return [p.x - OX, p.y, p.z]; }

// ===================== the hook (also the loop tail): Grandpa's snowball flies to Finn, WEAR A HAT unrolled above it =====================
const HK = { p: [-7.2, 1.55, 16.1], l: [0, 0.95, 16.1], fov: 46 };
const HTR = -0.3, HTH = 0.45;
function hookScene(h, T0) {
  place(grandpa, 0, 0, 15.0, face2(0, 15.0, 0, 16.7, -7.2, 15.85, 0.55), 1); place(finn, 0, 0, 16.7, face2(0, 16.7, 0, 15.0, -7.2, 15.85, 0.55), KID);
  throwArm(grandpa, h, -0.85, HTR); grandpa.setExpr('smug'); finn.setExpr(h > HTH ? 'shock' : 'smile');
  const S = releasePos(grandpa, h, -0.85, HTR), T = [-0.25, 1.22, 16.4]; let bp;
  if (h < HTR) { ballHeld(grandpa, 'R', 0.2); bp = handOf(grandpa); } else if (h < HTH) { const b = flyBall(S, T, (h - HTR) / (HTH - HTR), 0.25, 0.2); bp = [b.position.x - OX, b.position.y, b.position.z]; } else bp = T;
  if (h > HTH) { snowOn(finn, false, 1); finn.hips.rotation.x = -0.18 * Math.sin(Math.min(1, (h - HTH) / 0.2) * Math.PI) * 0.8; finn.g.position.z += 0.12 * ease((h - HTH) / 0.15); }
  let L; if (h < HTH) L = [bp[0], bp[1] + 0.66, bp[2]]; else L = LERP3([T[0], T[1] + 0.66, T[2]], [0, 2.4, 16.5], ease(LT(h, HTH, HTH + 0.55)));
  lbl('HAT', 0, L[0], L[1], L[2], 0.72, LT(h, -0.5, -0.2));
  fx.sound(T0 + HTH, 'SPLAT!', Wv(-0.25, 1.6, 16.0), { size: 0.55 });
}
const hookCam = (u, t) => CM(HK.p, [HK.p[0] + 0.8, HK.p[1] - 0.05, HK.p[2] + 0.05], HK.l, HK.l, u, HK.fov);
// ===================== the shots =====================
const PUNCH = [40.85];
const CAMS = {};
const SHOTS = [
  /* 1. hook 0-1.5 */
  { s: 0, e: 1.5, f(lt, u, t) { HANDHELD = sm(0, 0.9, t); snowDay([0, 0, 15]); wind(); hookScene(t, 0); hookCam(ease(u * 0.8), t); } },
  /* 2. Finn reads it 1.5-4.24 */
  { s: 1.5, e: 4.24, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(finn, 0, 0, 16.7, face2(0, 16.7, 0, 15.0, -5.6, 16.8, 0.7), KID); place(grandpa, 0, 0, 15.0, 0, 1);
      finn.setExpr(lt < 0.6 ? 'shock' : 'nervous'); snowOn(finn, false, 1); lookUp(finn, 0.38 * ease(LT(lt, 0.3, 0.8))); finn.hips.rotation.x = -0.05 + settle(lt, 9, 4) * 0.05; idle(finn, t, 0.7);
      const k = lt < 0.2 ? 0 : 1; lbl('HAT', 0, 0, 2.38, 16.5, 0.82, 1);
      CM([-5.6, 1.5, 16.9], [-5.1, 1.5, 16.9], [0, 1.15, 16.6], [0, 1.15, 16.6], u, 40); } },
  /* 3. Grandpa's snowballs say WEAR A HAT 4.24-6.15 */
  { s: 4.24, e: 6.15, f(lt, u, t) { snowDay([0, 0, 14]); wind(); const ry = lerp(-1.25, -0.25, ease(LT(t, 5.45, 5.72))); place(grandpa, 0, 0, 14.4, ry, 1); grandpa.setExpr(t < 5.4 ? 'smile' : 'smug');
      const tr = 5.98; if (t < 5.0) { grandpa.armL.rotation.x = -0.9; grandpa.armR.rotation.x = -0.9 + Math.sin(t * 9) * 0.12; grandpa.armR.rotation.z = -0.2; } else if (t < 5.55) { grandpa.armR.rotation.x = lerp(-0.9, -1.3, ease(LT(t, 5.0, 5.2))); grandpa.armR.rotation.z = -0.3; } else throwArm(grandpa, t, 5.55, tr);
      grandpa.headG.rotation.y = -(ry + 1.25) * 0.85; idle(grandpa, t, 0.5);
      if (t < tr) ballHeld(grandpa, 'R'); else { const S = releasePos(grandpa, t, 5.55, tr); flyBall(S, [S[0], S[1] - 0.3, S[2] + 7], (t - tr) / 0.3, 0.1); }
      lbl('HAT', 1, 0, 2.78, 14.4, 0.7 * (t < tr ? 1 : 1 - ease(LT(t, tr, tr + 0.12))), LT(t, 4.9, 5.3));
      CM([-5.3, 1.7, 13.4], [-4.9, 1.7, 13.6], [0, 1.6, 14.4], [0, 1.6, 14.4], u, 40); } },
  /* 4. the mayor's say VOTE FOR ME 6.15-7.88 */
  { s: 6.15, e: 7.88, f(lt, u, t) { snowDay([0, 0, 14]); wind(); const ry = lerp(1.35, 2.95, ease(LT(t, 7.2, 7.55))); place(mayor, 0, 0, 14.4, ry, 1); mayor.setExpr('smug');
      if (t < 7.1) { mayor.armR.rotation.x = -1.2; mayor.armR.rotation.z = -0.2; mayor.armL.rotation.x = -0.3; } else throwArm(mayor, t, 7.1, 7.62);
      mayor.headG.rotation.y = -(ry - 1.35) * 0.85; idle(mayor, t, 0.5); hatOn();
      if (t < 7.62) ballHeld(mayor, 'R'); else { const S = releasePos(mayor, t, 7.1, 7.62); flyBall(S, [S[0], S[1] - 0.3, S[2] - 7], (t - 7.62) / 0.3, 0.1); }
      lbl('VOTE', 0, 0, 3.5, 14.4, 0.82 * (t < 7.62 ? 1 : 1 - ease(LT(t, 7.62, 7.75))), LT(t, 6.3, 6.7));
      CM([6.0, 1.9, 13.2], [5.6, 1.9, 13.4], [0, 1.75, 14.4], [0, 1.75, 14.4], u, 44); } },
  /* 5. sister's just say HI 7.88-9.79 */
  { s: 7.88, e: 9.79, f(lt, u, t) { snowDay([0, 0, 14]); wind(); place(sister, 0, 0, 14.4, -1.0, SM); sister.setExpr(t < 8.9 ? 'happy' : 'grin'); ballHeld(sister, 'R', 0.13); sister.armR.rotation.x = -1.1; sister.armR.rotation.z = -0.15;
      sister.armL.rotation.z = t > 9.05 ? -2.4 + Math.sin(t * 14) * 0.35 : -0.15; idle(sister, t, 0.8); sister.g.position.y += Math.abs(Math.sin(t * 5)) * 0.03;
      lbl('HI', 0, 0, 1.85, 14.4, 0.7, LT(t, 8.0, 8.4));
      CM([-4.5, 1.0, 13.3], [-4.2, 1.0, 13.45], [0, 0.98, 14.55], [0, 0.98, 14.55], u, 42); } },
];
const SHOTS2 = [
  /* 6. I'm Finn 9.79-11.4 */
  { s: 9.79, e: 11.4, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(finn, 0, 0, 16.9, face2(0, 16.9, 0, 16.9, -4.0, 15.6, 1), KID); finn.setExpr(t < 10.5 ? 'happy' : 'nervous');
      if (t < 10.5) { finn.armR.rotation.z = 2.3 + Math.sin(t * 11) * 0.3; finn.armR.rotation.x = -0.2; } else { finn.headG.rotation.y = 0.5 * ease(LT(t, 10.5, 10.9)); finn.headG.rotation.x = -0.1 * ease(LT(t, 10.5, 10.9)); }
      idle(finn, t, 1); CM([-3.9, 1.45, 15.5], [-3.5, 1.45, 15.6], [0, 1.3, 16.9], [0, 1.3, 16.9], u, 40); } },
  /* 7a. said something mean to my best friend Kai 11.4-13.1 */
  { s: 11.4, e: 13.1, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(finn, 0, 0, 16.4, face2(0, 16.4, 0, 17.6, -6.0, 17.0, 0.5), KID); place(kai, 0, 0, 17.6, face2(0, 17.6, 0, 16.4, -6.0, 17.0, 0.7), KID);
      const m = LT(t, 11.9, 12.3); finn.setExpr(t > 11.8 ? 'yell' : 'smug'); finn.armR.rotation.z = 1.0 * ease(m) + Math.sin(t * 12) * 0.1 * m; finn.armL.rotation.z = -1.0 * ease(m); finn.hips.rotation.x = 0.12 * ease(m);
      kai.setExpr('nervous'); kai.hips.rotation.x = 0.1 + 0.1 * ease(LT(t, 12.0, 12.6)); kai.headG.rotation.x = 0.25 * ease(LT(t, 12.0, 12.6)); idle(kai, t, 0.6, 2); idle(finn, t, 0.4);
      CM([-6.0, 1.4, 17.0], [-5.6, 1.4, 17.0], [0, 0.95, 17.0], [0, 0.95, 17.0], u, 44); } },
  /* 7b. Kai 13.1-13.84 */
  { s: 13.1, e: 13.84, f(lt, u, t) { snowDay([0, 0, 17]); wind(); place(kai, 0, 0, 17.6, face2(0, 17.6, 0, 16.0, -4.0, 16.8, 0.75), KID); kai.setExpr('nervous'); kai.headG.rotation.x = 0.28; kai.hips.rotation.x = 0.12; idle(kai, t, 0.6, 1);
      CM([-3.9, 1.45, 16.5], [-3.7, 1.45, 16.6], [0, 1.2, 17.6], [0, 1.2, 17.6], u, 38); } },
  /* 8. Today, I made a snowball that said SORRY 13.84-16.12 */
  { s: 13.84, e: 16.12, f(lt, u, t) { snowDay([0, 0, 16]); wind(); place(finn, 0, 0, 15.6, face2(0, 15.6, 0, 18, -4.2, 14.9, 0.8), KID); const sc = ease(LT(t, 13.9, 14.2)) * (1 - ease(LT(t, 14.6, 14.9))); const raise = ease(LT(t, 14.6, 15.0));
      finn.hips.rotation.x = 0.55 * sc; finn.hips.position.y -= 0.14 * sc; finn.legL.rotation.x = -0.4 * sc; finn.legR.rotation.x = -0.5 * sc; finn.armL.rotation.x = -0.6 * sc; finn.armR.rotation.x = -0.7 * sc + (-1.5) * raise; finn.armR.rotation.z = -0.15 * raise;
      finn.setExpr(t < 14.6 ? 'strain' : 'grin'); idle(finn, t, 0.6);
      if (t > 14.3) ballHeld(finn, 'R', t < 14.6 ? lerp(0.06, 0.15, LT(t, 14.3, 14.6)) : 0.15);
      lbl('SORRY', 0, 0, 2.2, 15.6, 0.7, LT(t, 15.0, 15.4)); CM([-4.2, 1.5, 14.6], [-3.8, 1.5, 14.7], [0, 1.25, 15.7], [0, 1.25, 15.7], u, 40); } },
  /* 9. I threw it as hard as I could 16.12-17.77 */
  { s: 16.12, e: 17.77, f(lt, u, t) { snowDay([0, 0, 16]); wind(); const TR = 17.4; place(finn, 0, 0, 14.8, face2(0, 14.8, 0, 19.5, -6.5, 15.2, 0.45), KID); finn.setExpr(t < TR - 0.2 ? 'strain' : 'yell');
      if (t < 16.5) { finn.armR.rotation.x = -1.5 + 0.8 * ease(LT(t, 16.2, 16.5)); } else throwArm(finn, t, 16.5, TR); finn.armL.rotation.x = -0.4;
      const S = releasePos(finn, t, 16.5, TR); const T = [0, 1.25, 19.1];
      if (t < TR) ballHeld(finn, 'R'); else flyBall(S, T, (t - TR) / 0.44, 0.3);
      lbl('SORRY', 1, 0, 2.5, 14.8, 0.8 * (1 - ease(LT(t, 16.2, 16.4))), 1);
      fx.sound(17.42, 'WHOOSH!', Wv(0.0, 1.9, 15.3), { size: 0.65 });
      CM([-5.6, 1.55, 15.1], [-5.3, 1.55, 15.2], [0, 1.3, 15.3], [0, 1.3, 15.3], u, 42); } },
  /* 10. it hit the mailman 17.77-19.0 */
  { s: 17.77, e: 19.0, f(lt, u, t) { snowDay([0, 0, 19]); wind(); const HIT = 17.84; place(mailman, 0, 0, 19.6, face2(0, 19.6, 0, 15, -5.4, 19.2, 0.55), 1); place(finn, 0, 0, 14.8, 0, KID); const S = [0.0, 1.55, 15.5], T = [0, 1.25, 19.1];
      if (t < HIT) flyBall(S, T, (t - 17.4) / 0.44, 0.3); const a = t - HIT; if (a > 0) { snowOn(mailman, false, 1); mailman.hips.rotation.x = -0.3 * Math.sin(Math.min(1, a / 0.25) * Math.PI) - 0.04; mailman.g.position.z += 0.1 * ease(a / 0.2); mailman.headG.rotation.x = -0.25 * Math.exp(-a * 3); }
      mailman.setExpr(a < 0 ? 'smile' : a < 0.6 ? 'shock' : 'nervous'); idle(mailman, t, 0.6);
      fx.sound(HIT, 'SPLAT!', mailman, { size: 0.75, source: 'center' }); lbl('SORRY', 0, 0, 2.55, 19.7, 0.7, LT(t, 18.75, 19.0));
      CM([-5.4, 1.75, 19.0], [-5.1, 1.75, 19.1], [0, 1.55, 19.6], [0, 1.55, 19.6], u, 40); } },
  /* 11. He read it, and said, "Apology accepted?" 19.0-21.86 */
  { s: 19.0, e: 21.86, f(lt, u, t) { snowDay([0, 0, 19]); wind(); place(mailman, 0, 0, 19.7, face2(0, 19.7, 0, 15, -4.3, 19.2, 0.6), 1); snowOn(mailman, false, 1); const sh = ease(LT(t, 20.3, 20.7));
      mailman.setExpr(t < 20.3 ? 'nervous' : 'smile'); mailman.armL.rotation.z = -0.9 * sh; mailman.armR.rotation.z = 0.9 * sh; mailman.armL.rotation.x = -0.4 * sh; mailman.armR.rotation.x = -0.4 * sh; mailman.headG.rotation.z = 0.2 * sh; mailman.headG.rotation.x = -0.12 * ease(LT(t, 19.0, 19.5)); idle(mailman, t, 0.8);
      lbl('SORRY', 0, 0, 2.55, 19.7, 0.7, 1); CM([-4.3, 1.7, 19.0], [-4.0, 1.7, 19.1], [0, 1.52, 19.7], [0, 1.52, 19.7], u, 40); } },
  /* 12. I threw another 21.86-22.9 */
  { s: 21.86, e: 22.9, f(lt, u, t) { snowDay([0, 0, 16]); wind(); const TR = 22.55; place(finn, 0, 0, 14.8, face2(0, 14.8, 0, 19.5, -6.5, 15.2, 0.45), KID); finn.setExpr(t < TR - 0.2 ? 'strain' : 'grin');
      if (t < 22.0) { finn.armR.rotation.x = -1.2 + 0.4 * ease(LT(t, 21.86, 22.0)); } else throwArm(finn, t, 22.0, TR); finn.armL.rotation.x = -0.4;
      const S = releasePos(finn, t, 22.0, TR); const T = [0, 2.3, 19.2]; if (t < TR) ballHeld(finn, 'R'); else flyBall(S, T, (t - TR) / 0.45, 0.3);
      CM([-5.6, 1.55, 15.1], [-5.3, 1.55, 15.2], [0, 1.3, 15.3], [0, 1.3, 15.3], u, 42); } },
  /* 13. it knocked off the mayor's hat 22.9-24.44 */
  { s: 22.9, e: 24.44, f(lt, u, t) { snowDay([0, 0, 19]); wind(); const HIT = 23.0; place(mayor, 0, 0, 19.5, face2(0, 19.5, 0, 15, -6.4, 19.2, 0.55), 1); const a = t - HIT;
      if (a < 0) { flyBall([0, 1.5, 15.5], [0, 2.3, 19.2], (t - 22.55) / 0.45, 0.3); hatOn(); mayor.setExpr('smug'); }
      else { mayor.setExpr(a < 0.9 ? 'shock' : 'nervous'); mayor.headG.rotation.x = -0.3 * Math.exp(-a * 3); mayor.headG.rotation.z = 0.15 * Math.exp(-a * 2); mayor.hips.rotation.x = -0.1 * Math.exp(-a * 3);
        mHat.visible = true; const y0 = 2.2, tl = 0.872; const tau = Math.min(a, tl); const z = 19.5 + 0.7 * tau, y = a < tl ? y0 + 4.5 * tau - 7.5 * tau * tau : 0.42; mHat.position.set(OX, y, z); mHat.rotation.set(lerp(0, 2.5 * Math.PI, ease(tau / tl)), 0, 0); mHat.scale.setScalar(1); }
      mayor.armL.rotation.z = a > 0 ? -0.5 * Math.exp(-a * 2) : 0; idle(mayor, t, 0.5);
      fx.sound(HIT, 'BONK!', Wv(0, 2.35, 19.6), { size: 0.75, side: 1 }); CM([-6.4, 1.8, 19.3], [-6.0, 1.8, 19.4], [0, 1.6, 19.9], [0, 1.6, 19.9], u, 42); } },
  /* 14. He read it, and said, "Vote for me anyway." 24.44-27.21 */
  { s: 24.44, e: 27.21, f(lt, u, t) { snowDay([0, 0, 19]); wind(); place(mayor, 0, 0, 19.5, face2(0, 19.5, 0, 15, -5.2, 19.3, 0.6), 1); mHat.visible = true; mHat.position.set(OX, 0.42, 20.11); mHat.rotation.set(2.5 * Math.PI, 0, 0);
      const v = ease(LT(t, 25.9, 26.2)); mayor.setExpr(t < 25.9 ? 'nervous' : 'smug'); mayor.armR.rotation.x = -0.9 * v; mayor.armR.rotation.z = 0.5 * v; mayor.headG.rotation.x = -0.1 * ease(LT(t, 24.5, 25.0)); snowOn(mayor, false, 1); idle(mayor, t, 0.7);
      lbl('SORRY', 0, 0, 2.5, 19.5, 0.78, t < 25.9 ? LT(t, 24.9, 25.2) : 0); lbl('VOTE', 1, 0, 2.5, 19.5, 0.74, LT(t, 25.9, 26.3));
      CM([-5.4, 1.7, 19.1], [-5.0, 1.7, 19.2], [0, 1.45, 19.65], [0, 1.45, 19.65], u, 40); } },
];
const SHOTS3 = [
  /* 15. Another one hit a dog, who ate it 27.21-29.3 */
  { s: 27.21, e: 29.3, f(lt, u, t) { snowDay([0, 0, 16.6]); wind(); const dz = 16.6, ry = -1.7; dogAt(dog, 0, 0, dz, ry, 1); const du = dog.userData; dogIdle(dog, t, 1);
      const dir = [Math.sin(ry), Math.cos(ry)], HIT = 27.82; const F = [dir[0] * 0.85, 0.14, dz + dir[1] * 0.85];
      if (t < HIT) { flyBall([-0.3, 1.5, 12.8], [0, 0.65, 16.3], (t - 27.45) / (HIT - 27.45), 0.3); du.head.rotation.x = -0.1 * Math.sin(t * 3); }
      else if (t < 28.65) { du.head.rotation.x = 0.55 * ease(LT(t, 28.0, 28.4)) + 0.3 * Math.sin(clamp(LT(t, 28.35, 28.65)) * Math.PI); du.head.rotation.y = 0.0; const a = t - HIT; const k = clamp(a / 0.3); const p = [lerp(0, F[0], k), 0.65 * (1 - k) + 0.14 * k + 0.25 * Math.sin(k * Math.PI), lerp(16.3, F[2], k)]; if (t >= 28.4) { dog.updateMatrixWorld(true); const q = du.head.localToWorld(new THREE.Vector3(0, 0.02, 0.42)); const w = ease(LT(t, 28.4, 28.65)); p[0] = lerp(F[0], q.x - OX, w); p[1] = lerp(F[1], q.y, w); p[2] = lerp(F[2], q.z, w); } flyBall(p, p, 0, 0, 0.15);
        du.head.rotation.x = 0.55 * ease(LT(t, 28.0, 28.4)) + 0.3 * Math.sin(clamp(LT(t, 28.35, 28.65)) * Math.PI); du.head.rotation.y = 0.0; }
      else { const a = t - 28.62; du.head.rotation.x = 0.55 + 0.1 * Math.sin(a * 24); du.tongue.visible = a > 0.5; if (a > 0.4) du.head.rotation.x = 0.1 + 0.08 * Math.sin(a * 16); du.piv.rotation.x = 0; const e = clamp(a / 0.3); du.tongue.visible = a > 0.45 && Math.sin(a * 22) > -0.2;
        if (a < 0.4) { dog.updateMatrixWorld(true); const q = du.head.localToWorld(new THREE.Vector3(0, 0.02, 0.42)); const b = ballFree(q.x - OX, q.y, q.z, 0.15 * (1 - ease(a / 0.35))); } }
      du.tail.rotation.y = Math.sin(t * 16) * 0.8; if (t > 27.85 && t < 28.0) du.head.rotation.x = 0.2;
      const lk = LT(t, 27.95, 28.25) * (1 - LT(t, 28.55, 28.8)); lbl('SORRY', 0, 0, 1.3, dz, 0.5, lk);
      fx.sound(HIT, 'SPLAT!', Wv(0, 0.6, 16.0), { size: 0.55 });
      CM([-3.5, 0.8, 16.5], [-3.2, 0.8, 16.55], [0, 0.5, 16.6], [0, 0.5, 16.6], u, 42); } },
  /* 16. the whole town had my sorry 29.3-31.8 */
  { s: 29.3, e: 31.8, f(lt, u, t) { snowDay([2, 0, 16]); wind(); const P = [[-0.4, 15.5], [0.0, 16.7], [-0.3, 17.9], [1.5, 14.8], [1.6, 16.1], [1.4, 17.3], [1.6, 18.5], [3.0, 15.4], [3.1, 16.9], [3.0, 18.3]];
      P.forEach(([x, z], i) => { const c = crowd[i]; place(c, x, 0, z, face2(x, z, x, z, -6.5, 16.3, 1) + (i % 3 - 1) * 0.15, 0.85); const th = 29.4 + 0.2 * i; c.setExpr(t > th ? 'happy' : 'smile');
        if (t > th) { snowOn(c, i % 2 === 0, 2 + (i % 3)); c.hips.rotation.x = -0.15 * Math.exp(-(t - th) * 5); } if (t > th - 0.25 && t < th) flyBall([-0.2, 1.5, 12.2], [x, 1.2, z - 0.35], (t - th + 0.25) / 0.25, 0.25, 0.14); idle(c, t, 0.6, i); });
      [[0, 29.7], [1, 30.4], [2, 31.0]].forEach(([i, tl]) => lbl('SORRY', 2 + i, P[i][0], 2.24, P[i][1], 0.56, LT(t, tl, tl + 0.35)));
      CM([-6.5, 2.0, 12.6], [-6.0, 2.0, 12.9], [0, 1.2, 16.7], [0, 1.2, 16.7], u, 46); } },
  /* 17. Everyone except Kai 31.8-33.1 */
  { s: 31.8, e: 33.1, f(lt, u, t) { snowDay([2, 0, 17]); wind(); place(kai, 0, 0, 17.0, face2(0, 17.0, 0, 20, -4.4, 16.2, 0.75), KID); crossArms(kai); kai.setExpr('deadpan'); kai.headG.rotation.y = 0.35; idle(kai, t, 0.4);
      [[3.0, 15.6], [3.6, 17.6], [4.3, 16.6], [3.3, 14.6], [5.0, 18.4], [4.6, 15.2]].forEach(([x, z], i) => { const c = crowd[12 + i]; place(c, x, 0, z, face2(x, z, x, z, -4.4, 16.2, 1), 0.85); c.setExpr(i % 2 ? 'grin' : 'happy'); snowOn(c, i % 2 === 0, 3); c.armR.rotation.z = 0.4 + Math.sin(t * 5 + i) * 0.2; idle(c, t, 0.8, i); });
      CM([-4.4, 1.45, 16.0], [-4.1, 1.45, 16.1], [0, 1.2, 17.0], [0, 1.2, 17.0], u, 40); } },
];
function gLabel(t, k, gs = 0.82, dy = 0.7, dz = 0) { /* the giant SORRY hangs on the side of the ball that faces the camera */ gBall.getWorldPosition(_wp); _cp.copy(camera.position).sub(_wp); _cp.y = 0; _cp.normalize(); const x = _wp.x - OX + _cp.x * (GR + 0.15), z = _wp.z + _cp.z * (GR + 0.15) + dz; lbl('GSORRY', 0, x, _wp.y + dy, z, gs, k); }
const SHOTS4 = [
  /* 18. Then I built the biggest snowball ever 33.1-34.95 */
  { s: 33.1, e: 34.95, f(lt, u, t) { const fz = lerp(80.0, 84.6, ease(LT(t, 33.1, 34.9))); snowDay([0, 9, fz]); wind(); const r = 0.45 + 1.95 * ease(LT(t, 33.2, 34.8)); const bz = fz + 0.55 + r;
      place(finn, 0, 9, fz, 0.55, KID); walk(finn, (t - 33.1) * 4.2, 0.5); finn.armL.rotation.x = -1.35; finn.armR.rotation.x = -1.35; finn.armL.rotation.z = 0; finn.hips.rotation.x = 0.3; finn.setExpr('strain'); finn.hips.position.y -= 0.05; finn.headG.rotation.y = 0.3;
      gBall.visible = true; gBall.scale.setScalar(r); gBall.position.set(OX, 9 + r, bz); gBall.rotation.set(bz / r, 0, 0); CM([8.0, 10.9, fz + 1.4], [8.0, 10.9, fz + 1.4], [0, 10.4, fz + 1.4], [0, 10.4, fz + 1.4], 0, 50); } },
  /* 19. taller than my house 34.95-36.19 */
  { s: 34.95, e: 36.19, f(lt, u, t) { snowDay([0, 9, 86]); wind(); gBall.visible = true; gBall.scale.setScalar(GR); gBall.position.set(OX, 9 + GR, 88); gBall.rotation.set(0.5, 0, 0);
      place(finn, -4.4, 9, 84.0, Math.PI, KID); armsUp(finn, t, 0.5); finn.setExpr('grin'); finn.g.position.y += Math.abs(Math.sin(t * 6)) * 0.08;
      CM([-4, 12.2, 59.5], [-4, 12.2, 60.5], [-4, 11.6, 88], [-4, 11.6, 88], u, 60); } },
  /* 20. I rolled it down the hill 36.19-37.5 */
  { s: 36.19, e: 37.5, f(lt, u, t) { const z = giantAt(t); snowDay([0, hillY(z), z]); wind(); place(finn, 0, 9, 93.2, Math.PI, KID);
      const gone = ease(LT(t, 36.45, 37.2)); finn.hips.rotation.x = 0.35 * (1 - gone) + 0.5 * gone; finn.armL.rotation.x = -1.4 * (1 - gone * 0.6); finn.armR.rotation.x = -1.4 * (1 - gone * 0.6); finn.setExpr('yell');
      const zc = z + 2.0 - 6.5 * ease(LT(t, 36.45, 37.3)), yb = hillY(z) + GR; CM([32, yb + 3, zc], [32, yb + 3, zc], [0, yb - 1.4, zc], [0, yb - 1.4, zc], 0, 50); } },
  /* 21. right to Kai's front door 37.5-39.04 */
  { s: 37.5, e: 39.04, f(lt, u, t) { giantAt(t); snowDay([0, 0, 24]); wind(); porchAt(0); HSE[0].visible = HSE[1].visible = false; CM([5, 17, 58], [3, 12, 34], [0, 2, -2], [0, 2, -2], u, 36); } },
  /* 22. The whole street came out to watch 39.04-40.55 */
  { s: 39.04, e: 40.55, f(lt, u, t) { snowDay([6, 0, 20]); wind(); HSE[0].visible = false;
      for (let i = 0; i < 13; i++) { const c = crowd[i]; const z = 16.6 + i * 0.62 + (i % 2) * 0.1, x = 5.4 + (i % 3) * 0.7; place(c, x, 0, z, -Math.PI / 2 + (i % 3 - 1) * 0.3 - 0.35, 0.9); cheerP(c, t, i); }
      CM([-6.5, 1.6, 20], [-6.0, 1.6, 20.5], [6, 0.7, 20.2], [6, 0.7, 20.5], u, 50); } },
];
function cheerP(c, t, i) { c.setExpr(['happy', 'grin', 'shock'][i % 3]); c.armL.rotation.z = -2.5 + Math.sin(t * 9 + i) * 0.3; c.armR.rotation.z = (i % 2 ? 2.5 : 0.3) + Math.sin(t * 9 + i * 2) * 0.3; c.g.position.y += Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.1; c.headG.rotation.z = Math.sin(t * 3 + i) * 0.1; }
const SHOTS5 = [
  /* 23. It knocked his whole porch over 40.55-42.55 */
  { s: 40.55, e: 42.55, f(lt, u, t) { giantAt(t); snowDay([0, 0, 3]); wind(); porchAt(t); const kd = t >= TC + 0.5; kaiDoor.visible = true;
      fx.impact(TC, Wv(0.0, 1.2, -0.3), { kind: 'crash', size: 2.2, shake: 0.35, colors: ['#9a6a3e', '#6d4a2a', '#ffffff', '#f4f8ff', '#b5543a'], dustColor: '#f4f8ff' });
      fx.sound(TC + 0.02, 'BOOM!', Wv(0, 7.6, 1.5), { size: 1.7, source: 'center' });
      CM([-16, 3.5, 1.0], [-16, 3.5, 1.0], [0, 1.0, -1.8], [0, 1.0, -1.8], u, 54); } },
  /* 24. Kai came out, covered in snow 42.55-44.5 */
  { s: 42.55, e: 44.5, f(lt, u, t) { giantAt(t); snowDay([-4, 0, 2]); wind(); porchAt(t); const w = ease(LT(t, 42.55, 44.1)); const kx = lerp(-4.6, -5.6, w), kz = lerp(0.6, 2.4, w);
      place(kai, kx, 0, kz, Math.atan2(-1.0, 1.8), KID); walk(kai, (t - 42.55) * 4.3 * (1 - ease(LT(t, 43.9, 44.3))), 0.5); kai.setExpr('deadpan'); snowOn(kai, true, 5); kai.headG.rotation.y = -0.85; kai.armR.rotation.z += 0.15; idle(kai, t, 0.5);
      CM([-9.2, 1.5, kz + 0.4], [-9.0, 1.5, kz + 0.5], [kx, 1.36, kz], [kx, 1.36, kz], u, 40); } },
  /* 25. and read the giant sorry 44.5-46.03 */
  { s: 44.5, e: 46.03, f(lt, u, t) { giantAt(t); snowDay([-3, 0, 4]); wind(); porchAt(t); place(kai, -6.3, 0, 3.6, face2(-6.3, 3.6, -2.5, 2.2, -16, 8, 0.55), KID); kai.setExpr('deadpan'); snowOn(kai, true, 5); kai.headG.rotation.x = -0.3 * ease(LT(t, 44.5, 44.9)); idle(kai, t, 0.4);
      place(finn, -5.0, 0, 9.6, face2(-5.0, 9.6, -6.3, 3.6, -16, 8, 0.4), KID); finn.setExpr('nervous'); idle(finn, t, 0.6, 3);
      CM([-12.5, 1.2, 7.5], [-12.5, 1.2, 7.5], [-4.5, 1.55, 3.6], [-4.5, 1.55, 3.6], u, 46); gLabel(t, LT(t, 44.45, 44.8), 0.56, 0.3, -0.3); } },
  /* 26. He didn't say a word. He just made a tiny snowball 46.03-49.1 */
  { s: 46.03, e: 49.1, f(lt, u, t) { giantAt(t); snowDay([-4.5, 0, 6]); wind(); const up = ease(LT(t, 47.5, 48.1)); place(kai, -4.5, 0, 6.4, face2(-4.5, 6.4, -4.5, 8.4, -9, 5.5, 0.62), KID); kai.setExpr('deadpan'); snowOn(kai, true, 4);
      kai.armL.rotation.x = -0.55 * Math.sin(Math.min(1, LT(t, 47.2, 47.8)) * Math.PI) - 0.3 * up; kai.armR.rotation.x = -0.5 * Math.sin(Math.min(1, LT(t, 47.2, 47.8)) * Math.PI) - 1.6 * up; kai.armR.rotation.z = -0.15 * up; kai.hips.rotation.x = 0.2 * Math.sin(Math.min(1, LT(t, 47.2, 47.8)) * Math.PI); idle(kai, t, 0.4);
      if (t > 47.7) ballHeld(kai, 'R', t < 48.0 ? lerp(0.03, 0.09, LT(t, 47.7, 48.0)) : 0.09);
      place(finn, -4.5, 0, 8.4, face2(-4.5, 8.4, -4.5, 6.4, -9, 5.5, 0.5), KID); finn.setExpr('nervous'); idle(finn, t, 0.6, 3);
      CM([-9.0, 1.5, 5.4], [-8.2, 1.5, 5.6], [-4.5, 1.25, 6.4], [-4.5, 1.25, 6.4], u, 40); } },
  /* 27. It hit me right in the face 49.1-50.62 */
  { s: 49.1, e: 50.62, f(lt, u, t) { giantAt(t); snowDay([-4.5, 0, 7.4]); wind(); const TR = 49.3, HIT = 50.0, a = t - HIT;
      place(kai, -4.5, 0, 6.4, face2(-4.5, 6.4, -4.5, 8.4, -14, 7.4, 0.5), KID); kai.setExpr('deadpan'); snowOn(kai, true, 4); throwArm(kai, t, 49.12, TR); kai.armL.rotation.x = -0.3;
      place(finn, -4.5, 0, 8.4, face2(-4.5, 8.4, -4.5, 6.4, -14, 7.4, 0.5), KID);
      if (a < 0) { finn.setExpr('smile'); if (t < TR) ballHeld(kai, 'R', 0.09); else { const S = releasePos(kai, t, 49.12, TR); flyBall(S, [-4.55, 1.5, 8.2], (t - TR) / (HIT - TR), 0.3, 0.09); } }
      else { finn.setExpr(a < 0.35 ? 'shock' : 'nervous'); snowOn(finn, false, 0, true); finn.headG.rotation.x = -0.35 * Math.exp(-a * 5) * Math.cos(a * 10); finn.headG.rotation.y = -0.4 * Math.exp(-a * 6); finn.g.position.z += 0.12 * ease(a / 0.15); finn.hips.rotation.x = -0.12 * Math.exp(-a * 4); }
      fx.sound(HIT, 'SPLAT!', Wv(-4.5, 1.9, 9.3), { size: 0.55, side: 1 });
      CM([-15, 1.6, 7.6], [-14.5, 1.6, 7.7], [-4.5, 1.2, 7.6], [-4.5, 1.2, 7.6], u, 44); } },
  /* 28. It said, ME TOO 50.62-52.12 */
  { s: 50.62, e: 52.12, f(lt, u, t) { giantAt(t); snowDay([-4.5, 0, 8]); wind(); place(finn, -4.5, 0, 8.4, face2(-4.5, 8.4, -4.5, 6.4, -10, 7.8, 0.72), KID); snowOn(finn, false, 0, true); const h = LT(t, 51.0, 51.5);
      finn.setExpr(t < 51.05 ? 'nervous' : 'happy'); finn.headG.rotation.z = 0.12 * ease(h); finn.headG.rotation.x = -0.1 * ease(h); idle(finn, t, 0.6);
      lbl('METOO', 0, -4.5, 2.3, 8.4, 0.8, LT(t, 50.9, 51.25)); CM([-10, 1.5, 7.7], [-9.6, 1.5, 7.9], [-4.5, 1.15, 8.4], [-4.5, 1.15, 8.4], u, 40); } },
];

const SHOTS6 = [
  /* 29. In this town, every snowball carries a message, and that one was the best 52.12-55.76 */
  { s: 52.12, e: 55.76, f(lt, u, t) { endScene(t); CM([-12.0, 1.5, 8.4], [-11.0, 1.5, 8.5], [-4.5, 1.12, 8.55], [-4.5, 1.12, 8.55], u, 42); } },
  /* 30. loop tail: up, white-out, land on the hook 55.76-END */
  { s: 55.76, e: END, f(lt, u, t) { const T0 = END - 0.04;
      if (lt < 0.45) { HANDHELD = 1 - ease(LT(lt, 0, 0.3)); endScene(t); const k = ease(lt / 0.45); CM([-11.0, 1.5, 8.5], [-9.8, 3.4, 9.2], [-4.5, 1.12, 8.55], [-4.5, 1.12, 8.55], k, 42); FLASH = ease(LT(lt, 0.2, 0.45)); }
      else { HANDHELD = 0; snowDay([0, 0, 15]); wind(); hookScene(t - T0, T0); hookCam(0, t); FLASH = 1 - ease(LT(lt, 0.45, 0.7)); } } },
];
function endScene(t) { giantAt(t); snowDay([-4.5, 0, 8]); wind(); porchAt(t); place(finn, -4.5, 0, 8.05, face2(-4.5, 8.05, -4.5, 9.05, -11.5, 8.55, 0.8), KID); place(kai, -4.5, 0, 9.05, face2(-4.5, 9.05, -4.5, 8.05, -11.5, 8.55, 0.8), KID);
  finn.setExpr('happy'); kai.setExpr('smile'); snowOn(finn, false, 0, true); snowOn(kai, true, 2); finn.headG.rotation.z = 0.08 * Math.sin(t * 2.4); kai.headG.rotation.z = -0.08 * Math.sin(t * 2.2 + 1); finn.armL.rotation.z = -0.2 + Math.sin(t * 3) * 0.05; idle(finn, t, 0.8); idle(kai, t, 0.8, 2);
  const pop = 1 + 0.18 * Math.exp(-Math.max(0, t - 55.4) * 8) * (t > 55.4 ? 1 : 0); lbl('METOO', 0, -4.5, 2.4, 8.55, 0.8 * pop, LT(t, 52.12, 52.4)); fx.sparkles(55.4, Wv(-4.5, 1.9, 7.3), { size: 0.7 }); fx.sparkles(55.42, Wv(-4.5, 1.9, 9.8), { size: 0.7 }); }
SHOTS.push(...SHOTS2, ...SHOTS3, ...SHOTS4, ...SHOTS5, ...SHOTS6);
