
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
  c.snowBody = []; c.snowHead = []; c.snowFace = mk(0.13, 1.1, 0.95, 0.45, 0.13, -0.06, 0.29, c.headG); c.snowFace.visible = false;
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
