// ---------- globe attachment (the whole town can be lifted by Maya's hands) ----------
const GLO = { x: 0, y: 0, z: 0 };
function glo(y = 0, z = 0) { GLO.y = y; GLO.z = z; world.position.set(0, y, z); }
function placeG(c, x, y, z, ry, s = 1) { c.at(x + OX + GLO.x, y + GLO.y, z + GLO.z, ry); c.g.scale.setScalar(s); c.sc = s; return c; } /* inside the globe: follows the lift */
function CMG(p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { const o = [0, GLO.y, GLO.z]; cam(WA([p0[0] + o[0], p0[1] + o[1], p0[2] + o[2]]), WA([p1[0] + o[0], p1[1] + o[1], p1[2] + o[2]]), WA([l0[0] + o[0], l0[1] + o[1], l0[2] + o[2]]), WA([l1[0] + o[0], l1[1] + o[1], l1[2] + o[2]]), u, fov, shake, t); }
world.add(glints); world.add(frostBand);
function GL(x, y, z) { return Wv(x, y + GLO.y, z + GLO.z); }

// custom winking face (engine has none)
function winkTex(c) { const k = 'wink' + c.skin; if (faceCache[k]) return faceCache[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.lineCap = 'round'; const ink = '#1d1d1d';
  g.fillStyle = ink; g.beginPath(); g.ellipse(44, 56, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(41, 52, 2.8, 0, 7); g.fill();
  g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(72, 58); g.quadraticCurveTo(84, 44, 96, 58); g.stroke();
  g.beginPath(); g.arc(64, 70, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.fillStyle = 'rgba(255,90,90,0.5)'; g.beginPath(); g.arc(30, 80, 10, 0, 7); g.fill(); g.beginPath(); g.arc(98, 80, 10, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; faceCache[k] = t; return t; }
function setFace(c, e) { if (e === 'wink') { if (c.expr !== 'wink') { c.expr = 'wink'; c.faceMat.map = winkTex(c); c.faceMat.needsUpdate = true; } } else c.setExpr(e); }

// aim a character's arm at a world point (hand ends along the line); twist spins the palm about the arm axis
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
function aimArm(c, arm, target, palmW) { /* point the arm at a world point; palmW = world direction the palm faces */
  c.g.updateMatrixWorld(true); arm.getWorldPosition(_v1); _v2.copy(target).sub(_v1).normalize();
  arm.parent.getWorldQuaternion(_q1); _q1.invert(); _v2.applyQuaternion(_q1);
  _q2.setFromUnitVectors(_v3.set(0, -1, 0), _v2); let phi = 0;
  if (palmW) { const n = _v3.copy(palmW).normalize().applyQuaternion(_q1); const q0i = _q2.clone().invert(); n.applyQuaternion(q0i); phi = Math.atan2(n.x, n.z); }
  arm.quaternion.copy(_q2); const qt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), phi); arm.quaternion.multiply(qt); }
function handAt(c, arm, out) { c.g.updateMatrixWorld(true); arm.localToWorld(out.set(0, -0.62, 0)); return out; }

// ---------- props ----------
function makeRuler() { const g = new THREE.Group(); const b = box(0.1, 1.0, 0.025, '#f6d046', 0, 0.3, 0, g, { sharp: true }); b.castShadow = false;
  for (let i = 0; i < 11; i++) { const m = box(i % 5 === 0 ? 0.075 : 0.045, 0.012, 0.03, '#222222', -0.012, -0.18 + i * 0.1, 0, g, { sharp: true }); m.castShadow = false; } return g; }
const rulerHeld = makeRuler(); rulerHeld.visible = false; scene.add(rulerHeld); specials.push(rulerHeld);
const rulerStuck = makeRuler(); scene.add(rulerStuck); specials.push(rulerStuck);
function holdRuler(c, side = 'R') { const r = makeRuler(); c.hold(r, side); r.position.set(0, -0.04, 0.1); r.rotation.set(0, 0, 0); return r; }
function makeFlashlight() { const g = new THREE.Group(); box(0.12, 0.12, 0.38, '#3a3f4a', 0, 0, 0.05, g); box(0.2, 0.2, 0.14, '#9aa3b0', 0, 0, 0.3, g);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), new THREE.MeshBasicMaterial({ color: 0xcfc8a0 })); lens.position.z = 0.375; g.add(lens);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.rotation.x = -Math.PI / 2; beam.position.z = 3.38; g.add(beam); g.userData.beam = beam; return g; }
function holdFlash(c, side = 'R', on = true) { const f = makeFlashlight(); f.userData.beam.visible = on; c.hold(f, side); f.position.set(0, -0.06, 0.12); f.rotation.set(0, 0, 0); return f; }

// ---------- falling-up snow, and the swirl inside the globe ----------
function makePoints(n, size) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, fog: false })); p.frustumCulled = false; scene.add(p); specials.push(p); return p; }
const upSnow = makePoints(320, 3.2), swirl = makePoints(260, 2.6);
const UPR = rng(81), UP = []; for (let i = 0; i < 320; i++) UP.push([UPR() * 2 - 1, UPR() * 2 - 1, 4 + UPR() * 10, UPR() * 0.5, UPR()]);
function upSnowAt(t, t0, cx, cz, rad, y0) { const a = upSnow.geometry.attributes.position.array; upSnow.visible = true;
  for (let i = 0; i < 320; i++) { const u = UP[i]; const dt = t - t0 - u[3]; let y = -999; if (dt > 0) { y = y0 + u[2] * dt - 3.2 * dt * dt; if (y < y0) y = -999; } a[i * 3] = OX + cx + u[0] * rad; a[i * 3 + 1] = y; a[i * 3 + 2] = cz + u[1] * rad; } upSnow.geometry.attributes.position.needsUpdate = true; }
const SWR = rng(82), SW = []; for (let i = 0; i < 260; i++) SW.push([SWR() * 6.28, 8 + SWR() * 32, 4 + SWR() * 30, 0.2 + SWR() * 0.6, SWR() * 6.28]);
function swirlAt(t, amp = 1) { const a = swirl.geometry.attributes.position.array; swirl.visible = true;
  for (let i = 0; i < 260; i++) { const s = SW[i], ang = s[0] + t * s[3] * (0.5 + amp), r = s[1] * (0.8 + 0.2 * Math.sin(t * 0.9 + s[4])); a[i * 3] = OX + Math.cos(ang) * r; a[i * 3 + 1] = GLO.y + s[2] + Math.sin(t * 1.3 + s[4]) * 2.5 * amp; a[i * 3 + 2] = GLO.z + Math.sin(ang) * r; } swirl.geometry.attributes.position.needsUpdate = true; }

// ---------- the frosted glass pane (3D, so Sam can wipe it) ----------
const FC = document.createElement('canvas'); FC.width = 256; FC.height = 448; const fctx = FC.getContext('2d');
const FBASE = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 448; const g = c.getContext('2d'); const r = rng(5);
  g.fillStyle = 'rgba(205,225,248,0.7)'; g.fillRect(0, 0, 256, 448);
  for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 448, rr = 6 + r() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, rr); const w = r() < 0.5; gr.addColorStop(0, w ? 'rgba(255,255,255,0.6)' : 'rgba(120,160,215,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = r() * 256, y = r() * 448, a = r() * 6.28, l = 12 + r() * 26; for (let k = 0; k < 3; k++) { const aa = a + k * 1.047; g.beginPath(); g.moveTo(x - Math.cos(aa) * l, y - Math.sin(aa) * l); g.lineTo(x + Math.cos(aa) * l, y + Math.sin(aa) * l); g.stroke(); } }
  return c; })();
const frostTex = new THREE.CanvasTexture(FC); frostTex.colorSpace = THREE.SRGBColorSpace;
const frostPane = new THREE.Mesh(new THREE.PlaneGeometry(8, 14), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false, fog: false, color: 0x93a4c4 })); frostPane.position.set(OX, 8.5, 44.85); frostPane.rotation.y = Math.PI; frostPane.renderOrder = 8; scene.add(frostPane); specials.push(frostPane);
let _fk = -1;
const WIPE_C = [128, 238]; /* texture px of the wipe centre = world (0, 9.6 - (238/448 - 0.5)*14 ... ) */
function wipePt(k) { const a = k * 15.5, r = 8 + k * 50; return [WIPE_C[0] + Math.cos(a) * r * 1.1, WIPE_C[1] + Math.sin(a) * r * 0.95]; }
function drawFrost(k) { k = Math.round(k * 200) / 200; if (k === _fk) return; _fk = k; fctx.globalCompositeOperation = 'source-over'; fctx.clearRect(0, 0, 256, 448); fctx.drawImage(FBASE, 0, 0);
  fctx.globalCompositeOperation = 'destination-out'; fctx.lineCap = 'round'; fctx.lineJoin = 'round'; fctx.strokeStyle = 'rgba(0,0,0,1)'; fctx.lineWidth = 50; fctx.beginPath(); const n = Math.floor(k * 120); if (n > 0) for (let i = 0; i <= n; i++) { const p = wipePt(i / 120); if (i === 0) fctx.moveTo(p[0], p[1]); else fctx.lineTo(p[0], p[1]); } fctx.stroke();
  fctx.globalCompositeOperation = 'source-over'; frostTex.needsUpdate = true; }
function wipeWorld(k) { const p = wipePt(k); return Wv(-(p[0] / 256 - 0.5) * 8, 8.5 - (p[1] / 448 - 0.5) * 14, 44.5); }

// ---------- the little bedroom for "ties their beds to the floor" ----------
const bedroom = new THREE.Group(); bedroom.position.set(OX, 0, -300); scene.add(bedroom); specials.push(bedroom);
{ const wm = '#f1e3c8'; box(14, 0.2, 11, '#a8794a', 0, -0.1, 0, bedroom, { sharp: true }); box(14, 5, 0.3, wm, 0, 2.5, -5.5, bedroom, { sharp: true }); box(0.3, 5, 11, wm, -7, 2.5, 0, bedroom, { sharp: true }); box(0.3, 5, 11, wm, 7, 2.5, 0, bedroom, { sharp: true });
  box(2.2, 1.9, 0.12, '#3a5aa0', 0.3, 3.0, -5.3, bedroom, { sharp: true }); const wd = box(1.9, 1.6, 0.06, '#d8ecff', 0.3, 3.0, -5.22, bedroom, { sharp: true }); wd.material = new THREE.MeshStandardMaterial({ color: 0xd8ecff, emissive: 0xaad0ff, emissiveIntensity: 0.6 });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.8, 0.02, 0.6); bedroom.add(rug); }
const bedM = inst('bedDouble', 1); { const bb = new THREE.Box3().setFromObject(bedM); const sx = 3.4 / Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); bedM.scale.setScalar(sx); bb.setFromObject(bedM); bedM.position.set(-(bb.max.x + bb.min.x) / 2 + 2.2, -bb.min.y + 0.02, -(bb.max.z + bb.min.z) / 2 - 0.9); bedroom.add(bedM); bedroom.userData.bed = bb.clone(); }
const strapM = new THREE.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.9 });
for (const z of [-1.9, -0.6]) { box(3.3, 0.1, 0.18, '#d9b36c', 2.2, 0.82, z, bedroom, { sharp: true }); for (const x of [0.62, 3.78]) { box(0.14, 0.86, 0.18, '#d9b36c', x, 0.42, z, bedroom, { sharp: true }); box(0.34, 0.1, 0.34, '#555a66', x, 0.06, z, bedroom, { sharp: true }); } }

// ---------- the giant bedroom (visible only in outside shots) ----------
const roomG = new THREE.Group(); roomG.position.set(OX, 0, 0); scene.add(roomG); specials.push(roomG);
const FL = -382;
function rb(w, h, d, col, x, y, z, o) { const m = box(w, h, d, col, x, y, z, roomG, { sharp: true, ...(o || {}) }); m.castShadow = false; m.receiveShadow = false; return m; }
function stripeTex(c1, c2, rep) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 128, 64); g.fillStyle = c2; g.fillRect(0, 0, 32, 64); g.fillRect(64, 0, 8, 64); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, 1); t.colorSpace = THREE.SRGBColorSpace; return t; }
{ const floor = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshStandardMaterial({ map: noiseTex('#b0824f', ['#a1743f', '#bb8e5a', '#9b6c3a'], 256, 30, 16), roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, FL, 0); roomG.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(5000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 36), roughness: 0.95 })); wall.position.set(0, FL + 1000, 850); wall.rotation.y = Math.PI; roomG.add(wall);
  const wallE = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 28), roughness: 0.95 })); wallE.position.set(1500, FL + 1000, 0); wallE.rotation.y = -Math.PI / 2; roomG.add(wallE);
  const wallW = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 28), roughness: 0.95 })); wallW.position.set(-1700, FL + 1000, 0); wallW.rotation.y = Math.PI / 2; roomG.add(wallW);
  const wallS = new THREE.Mesh(new THREE.PlaneGeometry(5000, 2000), new THREE.MeshStandardMaterial({ map: stripeTex('#f3ead8', '#bcd7ee', 36), roughness: 0.95 })); wallS.position.set(0, FL + 1000, -2600); roomG.add(wallS);
  rb(5000, 60, 14, '#ffffff', 0, FL + 30, 842);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(520, 40), new THREE.MeshStandardMaterial({ color: 0xc0505a, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(80, FL + 1.5, -140); roomG.add(rug);
  const rug2 = new THREE.Mesh(new THREE.CircleGeometry(340, 40), new THREE.MeshStandardMaterial({ color: 0xf1e6cf, roughness: 1 })); rug2.rotation.x = -Math.PI / 2; rug2.position.set(80, FL + 2.2, -140); roomG.add(rug2); }
/* nightstand: z -180 .. 80, top at y -14 */
rb(480, 368, 260, '#8b5a2b', 0, -198, -50); rb(500, 14, 280, '#a06a35', 0, -21, -50);
rb(210, 112, 8, '#6f4521', -110, -90, -183); rb(210, 112, 8, '#6f4521', 110, -90, -183); rb(210, 112, 8, '#6f4521', -110, -220, -183); rb(210, 112, 8, '#6f4521', 110, -220, -183);
for (const [x, y] of [[-110, -90], [110, -90], [-110, -220], [110, -220]]) { const k = new THREE.Mesh(new THREE.SphereGeometry(10, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe5b94a, metalness: 0.6, roughness: 0.3 })); k.position.set(x, y, -192); roomG.add(k); }
/* the lamp: its shade is the sun (sunBall) */
{ const m = new THREE.MeshStandardMaterial({ color: 0xcfa24a, metalness: 0.5, roughness: 0.35 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(26, 30, 8, 24), m); b.position.set(SUNP[0], -10, SUNP[2]); roomG.add(b);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, SUNP[1] + 8, 12), m); s.position.set(SUNP[0], (SUNP[1] - 14) / 2 - 2, SUNP[2]); roomG.add(s);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(10, 8, 8, 16), m); cap.position.set(SUNP[0], SUNP[1] - 20, SUNP[2]); roomG.add(cap); }
/* the Christmas tree (a mountain next to the nightstand) */
const TREE = { x: 330, z: 580 };
{ const tg = new THREE.Group(); tg.position.set(TREE.x, FL, TREE.z); tg.scale.setScalar(0.72); roomG.add(tg);
  const gm = new THREE.MeshStandardMaterial({ color: 0x1f7a45, roughness: 0.85, flatShading: true }); const tk = new THREE.Mesh(new THREE.CylinderGeometry(34, 40, 200, 12), mat('#5a3a1e')); tk.position.set(0, 100, 0); tg.add(tk);
  const L = [[330, 520, 160], [270, 480, 480], [210, 420, 780], [150, 360, 1060], [95, 300, 1300]]; const tr = rng(77);
  for (const [r, h, y] of L) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), gm); c.position.set(0, y + h / 2, 0); tg.add(c); }
  const oc = [0xd62839, 0xf2c230, 0x2f80ed, 0xffffff, 0xe85d9b, 0x3ccf91]; const bm = oc.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.4 }));
  for (let i = 0; i < 70; i++) { const li = Math.floor(tr() * 5), [r, h, y] = L[li], u = 0.12 + tr() * 0.55, a = tr() * 6.28, rad = r * (1 - u) * 0.96; const o = new THREE.Mesh(new THREE.SphereGeometry(18 + tr() * 8, 10, 8), bm[i % 6]); o.position.set(Math.cos(a) * rad, y + u * h, Math.sin(a) * rad); tg.add(o); }
  const lm = [0xfff2b0, 0xff8a8a, 0x9ad0ff].map(c => new THREE.MeshBasicMaterial({ color: c, fog: false }));
  for (let i = 0; i < 90; i++) { const li = Math.floor(tr() * 5), [r, h, y] = L[li], u = 0.1 + tr() * 0.7, a = tr() * 6.28, rad = r * (1 - u); const o = new THREE.Mesh(new THREE.SphereGeometry(9, 6, 5), lm[i % 3]); o.position.set(Math.cos(a) * rad, y + u * h, Math.sin(a) * rad); tg.add(o); }
  const star = new THREE.Group(); const sm2 = new THREE.MeshBasicMaterial({ color: 0xffd84a, fog: false }); const s1 = new THREE.Mesh(new THREE.BoxGeometry(110, 110, 24), sm2), s2 = s1.clone(); s2.rotation.z = Math.PI / 4; star.add(s1, s2); star.position.set(0, 1640, 0); tg.add(star);
  const gc = [0xd62839, 0x2f80ed, 0xf2c230, 0x3ccf91, 0xe85d9b]; for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.6, g = new THREE.Group(); const s = 90 + tr() * 70; g.position.set(Math.cos(a) * 400 - 60, s / 2, -160 + Math.sin(a) * 330); const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ color: gc[i % 5], roughness: 0.5 })); g.add(b); const rb1 = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, 14), mat('#ffffff')); g.add(rb1); const rb2 = new THREE.Mesh(new THREE.BoxGeometry(14, s * 1.02, s * 1.02), mat('#ffffff')); g.add(rb2); tg.add(g); } }
/* the bed (right of the nightstand when you look north) with pillows */
rb(780, 110, 1050, '#6a4a2e', -740, FL + 55, 330); rb(760, 90, 1030, '#f4f0e8', -740, FL + 155, 330); rb(764, 60, 760, '#d65a5a', -740, FL + 210, 200); for (let i = 0; i < 6; i++) rb(764, 62, 70, '#ffffff', -740, FL + 211, -50 + i * 130);
rb(330, 70, 190, '#ffffff', -940, FL + 235, 700); rb(330, 70, 190, '#e9f1ff', -560, FL + 235, 700); rb(780, 560, 40, '#6a4a2e', -740, FL + 340, 835);
/* window with a snowy night and a moon */
{ const wx = -700, wy = FL + 980; rb(380, 460, 10, '#f4f4f4', wx, wy, 838); const sk = new THREE.Mesh(new THREE.PlaneGeometry(330, 410), new THREE.MeshBasicMaterial({ color: 0x1b2c66, fog: false })); sk.position.set(wx, wy, 832); sk.rotation.y = Math.PI; roomG.add(sk);
  const mo = new THREE.Mesh(new THREE.CircleGeometry(48, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); mo.position.set(wx + 60, wy + 90, 830); mo.rotation.y = Math.PI; roomG.add(mo);
  rb(8, 460, 12, '#f4f4f4', wx, wy, 830); rb(380, 8, 12, '#f4f4f4', wx, wy, 830); rb(110, 520, 24, '#ee8aa8', wx + 250, wy, 826); rb(110, 520, 24, '#ee8aa8', wx - 250, wy, 826); }
/* shelf with other snow globes */
function miniGlobe(kind) { const g = new THREE.Group(); const cols = ['#2f80ed', '#d62839', '#3ccf91', '#9b59b6']; const b = new THREE.Mesh(new THREE.CylinderGeometry(50, 52, 14, 28), new THREE.MeshStandardMaterial({ color: cols[kind % 4], roughness: 0.5 })); b.position.y = 7; g.add(b);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(44, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe4f2ff, transparent: true, opacity: 0.2, roughness: 0.03, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 14; g.add(gl);
  const gd = new THREE.Mesh(new THREE.CircleGeometry(43, 24), new THREE.MeshStandardMaterial({ color: kind === 1 ? 0x3d8fd6 : 0xf2f6ff, roughness: 0.9 })); gd.rotation.x = -Math.PI / 2; gd.position.y = 14.5; g.add(gd);
  const hc = ['#e8574a', '#f2c230', '#8fd0e8', '#f08fb0']; const addHouse = (x, z, w, h, c) => { const hb = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat(c)); hb.position.set(x, 14.5 + h / 2, z); g.add(hb); const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.85, h * 0.6, 4), mat('#6a3d2a')); rf.rotation.y = Math.PI / 4; rf.position.set(x, 14.5 + h + h * 0.3, z); g.add(rf); };
  const addTree = (x, z, s) => { const c = new THREE.Mesh(new THREE.ConeGeometry(7 * s, 24 * s, 8), mat('#1f6b3a')); c.position.set(x, 14.5 + 12 * s, z); g.add(c); };
  if (kind === 1) { const lh = new THREE.Mesh(new THREE.CylinderGeometry(5, 8, 36, 10), mat('#ffffff')); lh.position.set(0, 14.5 + 18, 0); g.add(lh); const top = new THREE.Mesh(new THREE.ConeGeometry(7, 9, 10), mat('#d62839')); top.position.set(0, 14.5 + 40, 0); g.add(top); addTree(-22, 10, 0.9); }
  else if (kind === 2) { for (let i = 0; i < 5; i++) addTree(-24 + i * 12, (i % 2) * 14 - 7, 1 + (i % 3) * 0.2); addHouse(10, -14, 12, 12, '#f2c230'); }
  else { addHouse(-14, 0, 14, 14, hc[kind % 4]); addHouse(12, -6, 12, 11, hc[(kind + 1) % 4]); addTree(2, 18, 1); addTree(-20, -18, 0.8); }
  return g; }
const SHELF_Y = 40, SHELF = [];
{ rb(620, 16, 90, '#8b5a2b', -150, SHELF_Y - 8, 790); rb(30, 70, 70, '#6f4521', -400, SHELF_Y - 51, 800); rb(30, 70, 70, '#6f4521', 100, SHELF_Y - 51, 800);
  for (let i = 0; i < 4; i++) { const m = miniGlobe(i); m.position.set(-330 + i * 125, SHELF_Y, 790); roomG.add(m); SHELF.push(m); } }
/* shimmer of the glass globe on the nightstand: a soft glow so it reads as lit */
const globeGlow = new THREE.PointLight(0xfff0d0, 0, 0, 2); scene.add(globeGlow);
const fillL = new THREE.PointLight(0xfff2cc, 0, 0, 2); scene.add(fillL);
const lampL = new THREE.PointLight(0xffd9a0, 0, 0, 2); scene.add(lampL);
function mayaHands(open, lift) { /* pose Maya; open 0 = arms raised away, 1 = holding; returns nothing, sets GLO from the real hands */
  const s = 217; place(maya, 0, -230 - 24 * (1 - open), 140 + 70 * (1 - open), Math.PI, s);
  maya.g.updateMatrixWorld(true);
  const tgt = (sd) => { const base = [sd * (74 + 90 * (1 - open)), 22 + lift + 230 * (1 - open), 0 - 20 * lift / 70 - 40 * (1 - open)]; return Wv(base[0], base[1], base[2]); };
  /* viewed from outside, Maya's own left arm is at world +x */
  aimArm(maya, maya.armL, tgt(+1), new THREE.Vector3(-1, 0.15 * (1 - open), 0)); aimArm(maya, maya.armR, tgt(-1), new THREE.Vector3(1, 0.15 * (1 - open), 0));
  for (const arm of [maya.armL, maya.armR]) for (const f of arm.userData.fingers) f.rotation.x = -lerp(0.0, 0.95, sm(0.55, 1, open));
  const hL = handAt(maya, maya.armL, new THREE.Vector3()), hR = handAt(maya, maya.armR, new THREE.Vector3());
  const my = (hL.y + hR.y) / 2, mz = (hL.z + hR.z) / 2;
  glo(lift, -0.3 * lift);
  maya.headG.rotation.x = 0.22; maya.headG.rotation.y = 0; maya.hips.rotation.x = 0.0; }

/* the hands come down over the dome (palms down, fingers open), then slide to the sides and grip: b 0 = above, 1 = gripping */
function reachPos(t) { const a = ease(LT(t, 73.3, 74.8)), b = ease(LT(t, 74.9, 76.2)); return LERP3(LERP3([164, 300, -40], [24, 110, -12], a), [74, 22, 0], b); }
function mayaReach(t) { const a = ease(LT(t, 73.3, 74.8)), b = ease(LT(t, 74.9, 76.2)); const A = [164, 300, -40], B = [24, 110, -12], Cc = [74, 22, 0];
  place(maya, 0, -230, 140, Math.PI, 217); glo(0, 0);
  for (const sd of [1, -1]) { const p = LERP3(LERP3(A, B, a), Cc, b); const pal = new THREE.Vector3(-sd * b, -(1 - b), 0).normalize(); aimArm(maya, sd > 0 ? maya.armL : maya.armR, Wv(sd * p[0], p[1], p[2]), pal); }
  for (const arm of [maya.armL, maya.armR]) for (const f of arm.userData.fingers) f.rotation.x = -lerp(0.05, 0.95, b);
  maya.headG.rotation.x = 0.22; maya.headG.rotation.y = 0; }

/* debug helper for the bed */
