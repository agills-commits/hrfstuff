// ---------- Ep 23: Happy Glow (every shot is a pure function of t) ----------
KEY = new Set(['GLOWS', 'ORANGE.', 'BLUE.', 'DISCO', 'WALK.', 'ME.', 'NOAH,', 'GLOWED,', 'PIZZA.', 'FLICKER.', 'TRAMPOLINE.', 'DIZZY.', 'BEE.', 'DARK.', 'WHISPER.', 'BROKEN', 'PARTY.', 'OUT.', 'GLOWED.', 'GLASSES.', 'FACE.', 'HUGGED', 'GOLD.', 'TOWN.', 'CHEERED.', 'AGAIN.', 'HAPPY.', 'HAPPY.']);
const END = 56.64;
let FLASH = 0;
HANDHELD = 1;
const KIDS = 0.82, GRM = 0.95, PI = Math.PI;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
const ST = 0.62;                       /* stage top */
const FACE = PI / 2, STAGEF = -PI / 2; /* audience faces +x (toward the stage); performers face -x */
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// hide the plaza lamp posts that would poke through the stage (east side)
for (const o of town.children) if (o.userData.lamp && o.position.x > 10) o.visible = false;

// ===== glow system: outline shells + body tint + soft halo + coloured light =====
const HALO = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.35, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const addMat = (side) => new THREE.MeshBasicMaterial({ color: 0xffffff, side, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
function ensureGlow(c) {
  if (c.gl) return c.gl;
  const back = addMat(THREE.BackSide), front = addMat(THREE.FrontSide), solid = addMat(THREE.FrontSide), list = []; solid.blending = THREE.NormalBlending; solid.polygonOffset = true; solid.polygonOffsetFactor = -1;
  c.g.traverse(m => { if (m.isMesh && !['PlaneGeometry', 'ConeGeometry', 'TorusGeometry'].includes(m.geometry.type)) list.push(m); });
  for (const m of list) {
    const inHead = (() => { let o = m; while (o) { if (o === c.headG) return true; o = o.parent; } return false; })();
    const b = new THREE.Mesh(m.geometry, back); b.position.copy(m.position); b.quaternion.copy(m.quaternion); b.scale.copy(m.scale).multiplyScalar(1.16); b.castShadow = false; b.renderOrder = 4; m.parent.add(b);
    if (!inHead) { const f = new THREE.Mesh(m.geometry, front); f.position.copy(m.position); f.quaternion.copy(m.quaternion); f.scale.copy(m.scale).multiplyScalar(1.025); f.castShadow = false; f.renderOrder = 4; m.parent.add(f); const q = new THREE.Mesh(m.geometry, solid); q.position.copy(m.position); q.quaternion.copy(m.quaternion); q.scale.copy(m.scale).multiplyScalar(1.03); q.castShadow = false; q.renderOrder = 5; m.parent.add(q); }
  }
  c.gl = { back, front, solid }; return c.gl;
}
const GL = [];
/* glow(c, colour, k): c = a character (or {pos: Vector3, mats: [...]}); k 0..1 */
function glow(c, col, k, o = {}) { if (k <= 0.001) return; if (c.headG) ensureGlow(c); GL.push({ c, col, k, size: o.size || 3.0, li: o.li === undefined ? 1 : o.li, solid: o.solid }); }
const HALOS = []; for (let i = 0; i < 8; i++) { const h = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: HALO, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, toneMapped: false })); h.renderOrder = 3; h.visible = false; scene.add(h); HALOS.push(h); }
const GLIGHTS = []; for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffffff, 0, 10, 1.5); scene.add(l); GLIGHTS.push(l); }
const goldL = new THREE.PointLight(0xfff0b8, 0, 80, 1.0); scene.add(goldL);
const fill = new THREE.PointLight(0xaec0ff, 0, 20, 1.4); scene.add(fill);
const _c = new THREE.Color(), _p = new THREE.Vector3(), _d = new THREE.Vector3();
function applyGlow() {
  for (const c of chars) if (c.gl) { c.gl.back.opacity = 0; c.gl.front.opacity = 0; c.gl.solid.opacity = 0; }
  const live = GL.filter(e => e.c.headG ? e.c.g.visible : true);
  live.forEach((e, i) => {
    _c.set(e.col);
    const s = e.c.headG ? e.c.g.scale.x : 1;
    if (e.c.headG) { e.c.gl.back.color.copy(_c); e.c.gl.front.color.copy(_c); e.c.gl.back.opacity = Math.min(1, 0.85 * e.k); e.c.gl.front.opacity = 0.1 * e.k; if (e.solid) { e.c.gl.solid.color.set(e.solid); e.c.gl.solid.opacity = 0.75 * e.k; } e.c.g.getWorldPosition(_p); _p.y += 0.95 * s; }
    else { _p.copy(e.c.pos); }
    e.p = _p.clone();
    if (i < HALOS.length) { const h = HALOS[i]; _d.copy(camera.position).sub(_p).normalize(); h.position.copy(_p).addScaledVector(_d, -0.35 * s); h.quaternion.copy(camera.quaternion); h.scale.setScalar(e.size * s * (0.9 + 0.1 * e.k)); h.material.color.copy(_c); h.material.opacity = 0.2 * e.k; h.visible = true; }
  });
  const near = live.filter(e => !e.noLight).sort((a, b) => a.p.distanceTo(camera.position) - b.p.distanceTo(camera.position)).slice(0, 3);
  near.forEach((e, i) => { const l = GLIGHTS[i]; const s = e.c.headG ? e.c.g.scale.x : 0.8; l.color.set(e.col); l.position.copy(e.p).add(V3(0, 0.3, 0)).addScaledVector(_d.copy(camera.position).sub(e.p).normalize(), 1.2); l.intensity = 7 * e.k * e.li * s; });
}
const discoCol = t => '#' + new THREE.Color().setHSL((t * 0.9) % 1, 1, 0.62).getHexString();
const pulse = (t, ph = 0) => 0.9 + 0.1 * Math.sin(t * 6 + ph);

// ===== lighting moods =====
function dusk(fx0, fz) { setTOD('night', V3(fx0, 0, fz)); hemi.intensity = 1.55; hemi.color.set(0xa8b8f0); partyLights.visible = true; moon.visible = false; BLOOM = 0.5; for (const c of clouds) c.visible = false; }
function dark(fx0, fz) { setTOD('night', V3(fx0, 0, fz)); hemi.intensity = 0.36; hemi.color.set(0x6f86d0); sun.intensity = 1.2; lampMat.emissiveIntensity = 0; winMat.emissiveIntensity = 0; BLOOM = 0.4; for (const c of clouds) c.visible = false; }
function lit(x, y, z, i = 16) { fill.position.set(x, y, z); fill.intensity = i; }

// ===== cast =====
const noah = makeChar({ name: 'Noah', shirt: '#2fa36b', sleeve: '#2fa36b', pants: '#2c2f4a', hair: '#4a2f1b', hairStyle: 'short', expr: 'smile', skin: '#f1c27d', shoes: '#f4f4f4' });
const baker = makeChar({ name: 'Baker', shirt: '#ffffff', sleeve: '#ffffff', pants: '#6c584c', hair: '#5b3a1e', hairStyle: 'short', hat: 'chef', expr: 'happy', skin: '#e0ac69', shoes: '#3a2a1a', faceExtra: { mustache: true } });
const mailman = makeChar({ name: 'Mailman', shirt: '#4d6f9e', sleeve: '#4d6f9e', pants: '#2d3a55', hair: '#2a2a2a', hairStyle: 'neat', hat: 'cap', hatColor: '#2f5fa8', expr: 'happy', skin: '#c68642', shoes: '#222222' });
const grandma = makeChar({ name: 'Grandma', shirt: '#c58fe6', sleeve: '#c58fe6', pants: '#6d597a', hair: '#dcdcdc', hairStyle: 'bun', expr: 'happy', skin: '#f1c7a0', shoes: '#ff8fab' });
const kid = makeChar({ name: 'Kid', shirt: '#f4a261', sleeve: '#f4a261', pants: '#3d5a80', hair: '#a52a2a', hairStyle: 'spiky', expr: 'happy', skin: '#8d5524', shoes: '#e63946' });

// ===== props =====
function mkGlasses(sc = 1) { const g = new THREE.Group(); for (const x of [-0.13, 0.13]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 20), mat('#1d1d1d')); r.position.x = x; g.add(r); const l = new THREE.Mesh(new THREE.CircleGeometry(0.095, 16), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.35, roughness: 0.1 })); l.position.set(x, 0, 0); g.add(l); } box(0.1, 0.025, 0.025, '#1d1d1d', 0, 0.02, 0, g); g.scale.setScalar(sc); return g; }
const gFace = mkGlasses(0.78); gFace.position.set(0, 0.05, 0.3); grandma.headG.add(gFace);
const gHand = mkGlasses(1.5);
const gFall = mkGlasses(0.9); /* about 1/1.7 of the old size: matches the face glasses */ scene.add(gFall);
function pizzaSlice() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 20, 1, false, 0, 1.0), mat('#f0b44c')); b.rotation.y = -0.5; g.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 20, 1, false, 0.08, 0.84), mat('#e8b84a', { emissive: 0x222200 })); c.rotation.y = -0.5; c.position.y = 0.01; g.add(c); for (const [r, a] of [[0.2, 0.3], [0.3, 0.55], [0.28, 0.8]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.07, 10), mat('#a32727')); p.position.set(Math.sin(a - 0.5 + 0.5) * r, 0.03, Math.cos(a - 0.5 + 0.5) * r); g.add(p); } return g; }
const slice = pizzaSlice();
function pizzaBox() { const g = new THREE.Group(); box(0.7, 0.09, 0.7, '#d9b98a', 0, 0.045, 0, g, { sharp: true }); box(0.66, 0.02, 0.66, '#f0d7a6', 0, 0.095, 0, g, { sharp: true }); g.visible = false; scene.add(g); return g; }
const pboxes = [pizzaBox(), pizzaBox(), pizzaBox()];
const trophy = new THREE.Group();
{ const gold = new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: 0.8, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.5 }); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 0.3, 14), gold); cup.position.y = 0.3; trophy.add(cup); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 8), gold); st.position.y = 0.07; trophy.add(st); const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 12), gold); bs.position.y = 0.0; trophy.add(bs); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12), gold); h.position.set(s * 0.22, 0.3, 0); trophy.add(h); } }
const baguette = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 10), mat('#d89b4a')); b.position.y = 0.38; baguette.add(b); }
const letter = new THREE.Group(); { box(0.34, 0.22, 0.03, '#ffffff', 0, 0.0, 0, letter); box(0.34, 0.02, 0.035, '#d33', 0, 0.0, 0, letter); }
const leash = new THREE.Group(); { box(0.03, 0.03, 0.9, '#d62828', 0, -0.0, 0.35, leash); }
const cookie = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16), mat('#b8743a')); c.rotation.x = 1.57; cookie.add(c); for (const [x, y] of [[-0.06, 0.04], [0.06, -0.02], [0, -0.09]]) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), mat('#3a2010')); ch.position.set(x, y, 0.03); cookie.add(ch); } }

// dog with its own materials, so it can glow
const dogMats = []; const dm = (c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }); dogMats.push(m); return m; };
const dogG = new THREE.Group(); scene.add(dogG); dogG.visible = false;
const dogHead = new THREE.Group(), dogTail = new THREE.Group();
{ const bodyM = dm('#c8915a'), snoutM = dm('#ecd0a8'), earM = dm('#7a5230'); const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.04), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  bx(0.46, 0.4, 0.84, bodyM, 0, 0.52, 0, dogG); dogHead.position.set(0, 0.86, 0.4); dogG.add(dogHead); bx(0.4, 0.38, 0.38, bodyM, 0, 0, 0, dogHead); bx(0.22, 0.16, 0.2, snoutM, 0, -0.07, 0.24, dogHead); bx(0.09, 0.07, 0.05, new THREE.MeshStandardMaterial({ color: 0x222222 }), 0, -0.02, 0.35, dogHead);
  for (const s of [-1, 1]) { bx(0.06, 0.08, 0.02, new THREE.MeshStandardMaterial({ color: 0x111111 }), s * 0.1, 0.06, 0.2, dogHead); const e = bx(0.1, 0.24, 0.08, earM, s * 0.22, 0.05, -0.02, dogHead); e.rotation.z = s * 0.25; }
  for (const [x, z] of [[-0.14, 0.3], [0.14, 0.3], [-0.14, -0.3], [0.14, -0.3]]) bx(0.13, 0.36, 0.13, bodyM, x, 0.18, z, dogG);
  dogTail.position.set(0, 0.66, -0.42); dogG.add(dogTail); const tb = bx(0.08, 0.08, 0.34, bodyM, 0, 0.08, -0.12, dogTail); tb.rotation.x = 0.6; }
function dogAt(x, z, ry, s = 1.2) { dogG.visible = true; dogG.position.set(x, 0, z); dogG.rotation.y = ry; dogG.scale.setScalar(s); }
function dogGlow(k, col = '#ffe14a') { for (const m of dogMats) { m.emissive.set(col); m.emissiveIntensity = 0.3 * k; } glow({ pos: dogG.position.clone().add(V3(0, 0.7, 0)) }, col, k, { size: 2.2 }); }

// trampoline
const tramp = new THREE.Group(); scene.add(tramp);
{ const ringM = mat('#2a63c9'); const r = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 8, 28), ringM); r.rotation.x = PI / 2; r.position.y = 0.62; tramp.add(r); const net = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.03, 28), mat('#17171d')); net.position.y = 0.6; tramp.add(net); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; box(0.08, 0.6, 0.08, '#555a66', Math.sin(a) * 1.3, 0.3, Math.cos(a) * 1.3, tramp); } const pad = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.09, 6, 28), mat('#e63946')); pad.rotation.x = PI / 2; pad.position.y = 0.66; tramp.add(pad); }
tramp.visible = false;

// broken lamp
const lampObj = inst('lampRoundFloor', 2.0); scene.add(lampObj); lampObj.visible = false;

// ===== the stage (east side of the plaza, facing the fountain) =====
const stage = new THREE.Group(); scene.add(stage);
const SX = 16.2;
{ box(4.2, ST, 8.4, '#8a6a45', SX, ST / 2, 0, stage, { sharp: true }); box(4.24, 0.06, 8.44, '#a07a50', SX, ST + 0.0, 0, stage, { sharp: true });
  for (const z of [-2.2, 2.2]) box(0.1, 5.4, 0.1, '#ffffff', SX + 1.9, 3.3, z, stage);
  box(0.1, 0.12, 5.0, '#ffffff', SX + 1.9, 6.0, 0, stage);
  /* podium */ box(0.45, 1.0, 0.7, '#5a3a22', SX - 1.85, ST + 0.5, 2.3, stage); box(0.04, 0.3, 0.04, '#aaaaaa', SX - 1.85, ST + 1.15, 2.3, stage); box(0.1, 0.1, 0.1, '#222', SX - 1.9, ST + 1.32, 2.3, stage); }
function bannerMake(txt, bg) { const g = new THREE.Group(); const s = sign([txt], 4.0, 0.95, { w: 1280, h: 304, bg, fg: '#ffffff', size: 190 }); s.rotation.y = STAGEF; s.position.set(SX + 1.84, 4.55, 0); g.add(s); box(0.06, 1.05, 4.1, '#ffffff', SX + 1.88, 4.55, 0, g, { sharp: true }); g.visible = false; scene.add(g); return g; }
const bannerBee = bannerMake('SPELLING BEE', '#ff4d6d'), bannerParty = bannerMake('TOWN PARTY', '#ffb000');
// string lights over the stage (party only)
const partyLights = new THREE.Group(); scene.add(partyLights);
{ const cols = [0xff4d6d, 0xffd23f, 0x4dd0e1, 0x7cff6b, 0xff8fd0]; for (let i = 0; i < 17; i++) { const z = -4 + i * 0.5; const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: cols[i % 5], toneMapped: false })); b.position.set(SX + 1.9, 5.7 - 0.45 * Math.sin((i / 16) * PI), z); partyLights.add(b); const h = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: HALO, color: cols[i % 5], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6, toneMapped: false })); h.position.copy(b.position); h.userData.billboard = true; partyLights.add(h); } }
function stageOn(which) { stage.visible = true; bannerBee.visible = which === 'bee'; bannerParty.visible = which === 'party'; }

// ===== shared bits =====
const specials = [stage, bannerBee, bannerParty, partyLights, tramp, dogG, lampObj, gFall, ...pboxes, ...HALOS];
function frameReset() { FLASH = 0; MOON = false; GL.length = 0; for (const l of GLIGHTS) l.intensity = 0; goldL.intensity = 0; fill.intensity = 0; for (const m of dogMats) m.emissiveIntensity = 0; gFace.visible = true; moon.visible = false; }
function afterShot(t) {
  for (const h of partyLights.children) if (h.userData.billboard) h.quaternion.copy(camera.quaternion);
  /* cull glow on crowd members that stand just off-screen (a point light hopping onto the edge crowd member made a 1-frame bloom blob at 2.25) */
  camera.updateMatrixWorld(); for (let i = GL.length - 1; i >= 0; i--) { const e = GL[i]; if (!e.c.headG || !crowd.includes(e.c)) continue; e.c.g.getWorldPosition(_p); _p.y += 0.9; const q = _p.project(camera); if (q.z > 1 || Math.abs(q.x) > 1.12) GL.splice(i, 1); else if (Math.abs(q.x) > 0.8) e.noLight = true; /* edge-of-frame lights blow out under bloom */ }
  applyGlow(); gFace.visible = !(t >= 34.34 && t < 39.28);
  if (moon.visible || MOON) { camera.getWorldDirection(_d); const r = _d.clone().cross(V3(0, 1, 0)).normalize(); moon.visible = true; moon.position.copy(camera.position).addScaledVector(_d, 1100).addScaledVector(r, -260).add(V3(0, 420, 0)); }
  for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - camera.position.x, k.g.position.z - camera.position.z) < 1.4) k.g.visible = false;
}
let MOON = false;
const faceTo = (c, x, z) => Math.atan2(x - c.g.position.x, z - c.g.position.z);
function sway(c, t, a = 1, ph = 0) { c.headG.rotation.z = Math.sin(t * 1.7 + ph) * 0.05 * a; c.headG.rotation.y += Math.sin(t * 1.1 + 1 + ph) * 0.05 * a; c.armL.rotation.z = Math.max(c.armL.rotation.z, -0.08) - 0.04 + Math.sin(t * 1.3 + ph) * 0.03; c.armR.rotation.z = Math.min(c.armR.rotation.z, 0.08) + 0.04 - Math.sin(t * 1.5 + ph) * 0.03; }
function aud(i, x, z, t, ex = 'happy', ry = FACE) { const k = crowd[i]; place(k, x, 0, z, ry, i % 3 === 0 ? 0.85 : 1); k.setExpr(ex); sway(k, t, 1, i); return k; }
function onGround(c, x, z, ry, t, ex, s = 1) { place(c, x, 0, z, ry, s); c.setExpr(ex); sway(c, t, 1, x); return c; }
function onStage(c, x, z, ry, t, ex, s = 1) { place(c, x, ST, z, ry, s); c.setExpr(ex); sway(c, t, 1, x + 2); return c; }
const PAL = ['#ff7ac8', '#7aff9c', '#ffe14a', '#62d3ff', '#c58fff', '#ff9a4a', '#ff6b6b', '#6bffd8'];
function crowdGlow(idxs, t, k = 1) { idxs.forEach((i, n) => { if (crowd[i].g.visible) glow(crowd[i], PAL[(i + n) % PAL.length], k * pulse(t, i), { size: 2.6, li: 0.6 }); }); }
const ptsA = [[0, 11.2, -3.4], [1, 12.4, -1.6], [2, 11.0, 1.9], [3, 13.2, 0.5], [4, 13.9, -3.0], [5, 12.6, 3.0], [6, 10.2, -0.3], [7, 14.2, 2.0], [8, 10.4, 4.0], [9, 12.4, -5.0], [10, 14.4, -0.8], [11, 10.0, -2.2], [12, 11.4, 5.2], [13, 14.0, 4.2]];
const ptsB = [[0, 4.2, -2.4], [1, 4.0, -0.6], [2, 3.6, 1.4], [3, 4.6, 2.6], [4, 3.2, -1.6], [5, 3.4, 0.3], [6, 4.4, 1.0], [7, 4.8, -1.4]];
const ptsN = [[0, 6.2, -3.4], [1, 7.4, -1.6], [2, 6.0, 1.9], [3, 8.2, 0.5], [4, 9.0, -3.0], [5, 8.6, 3.0], [6, 10.2, -1.0], [7, 10.4, 2.0], [8, 7.0, 4.4], [9, 9.4, -5.0], [10, 11.4, 0.6], [11, 5.4, 3.7], [12, 11.0, -3.6], [13, 11.8, 3.6]];
function crowdAt(list, t, ex = 'happy', ry = FACE) { for (const [i, x, z] of list) aud(i, x, z, t, ex, ry); }
function party(t, ex = 'happy') { crowdAt(ptsA, t, ex); }
function hands(c, t, a = 1) { c.armL.rotation.z = -2.5 + Math.sin(t * 9) * 0.3 * a; c.armR.rotation.z = 2.5 - Math.sin(t * 9 + 1) * 0.3 * a; }
const HC = (x, z) => [x, 1.5, z];

// ===== hook (also the loop tail): the glowing line-up, Noah the only dark one =====
function lineup(t, off) {
  dusk(5, 0); BLOOM = 1;
  const k = sm(off - 0.4, off + 0.01, t);   /* glow already on at frame 0 */
  onGround(baker, 5, 1.5, FACE, t, 'happy'); baker.armR.rotation.x = -0.4; baker.hold(baguette, 'R'); baguette.rotation.x = 0.0; baguette.position.set(0, 0, 0.05); baguette.rotation.set(1.35, 0, 0);
  onGround(mailman, 5, 0.5, FACE, t, 'happy', 1);
  onGround(grandma, 5, -0.5, FACE, t, 'happy', GRM); grandma.headG.rotation.z += Math.sin(t * 3) * 0.05;
  onGround(noah, 5, -1.5, FACE, t, 'deadpan', KIDS);
  dogAt(6.3, -1.2, FACE - 0.3, 1.0); dogHead.rotation.set(Math.sin(t * 2) * 0.05, 0, 0); dogTail.rotation.z = Math.sin(t * 14) * 0.5;
  glow(baker, '#ff7a00', 0.6 * pulse(t), { size: 2.6 }); glow(mailman, '#2f7bff', pulse(t, 1)); glow(grandma, discoCol(t), 0.65 * pulse(t, 2));
  fx.sparkles(off + 0.1, [5, 2.6, -0.6], { size: 0.7, color: '#ffffff', n: 10 });
  lit(9, 2.5, 0, 14);
}
const HOOK_CAM = [[13.2, 1.5, 0.0], [12.9, 1.5, 0.0], [5, 1.05, 0.0], [5, 1.05, 0.0]];

// ===== the shots =====
const NRX = -1.45, KLX = -1.4; /* arm swings for the cookie handover (tuned by stills) */
const PUNCH = [2.65, 5.54, 9.64, 42.18];
const SHOTS = [
  // 1. HOOK 0-1.5: the glowing line-up, Noah dark
  { s: 0, e: 1.5, f(lt, u, t) { lineup(t, 0); cam(...HOOK_CAM, u, 52); FOCUS = V3(5, 1.5, 0.5); } },
  // 2. "everyone glows when they're happy": a crowd of glowing townsfolk
  { s: 1.5, e: 2.65, f(lt, u, t) { dusk(6, 0); crowdAt(ptsN, t); crowd[5].g.visible = false; /* edge-of-frame extra: its glow bloomed into a white blob at 2.25 */ crowdGlow(ptsN.map(a => a[0]), t, sm(1.5, 2.1, t)); lit(10, 3, 0, 12);
    for (const [x, z, c] of [[7.0, 0.2, 'ff8fd0']]) fx.sparkles(1.9, [x, 2.2, z], { size: 0.8, color: '#' + c, n: 12 });
    cam([17.0, 3.2, 3.5], [16.0, 4.4, 2.0], [5.5, 1.3, 0], [5.5, 1.3, 0], u, 50); FOCUS = V3(7, 1.5, 0); } },
  // 3. "The baker glows orange."
  { s: 2.65, e: 4.08, f(lt, u, t) { dusk(5, 0.6); onGround(baker, 5, 0.6, FACE, t, 'happy'); baker.hold(baguette, 'R'); baker.armR.rotation.x = -0.9; baguette.rotation.set(0.6, 0, 0); baguette.position.set(0, 0, 0);
    glow(baker, '#ff8a1a', sm(2.95, 3.4, t) * pulse(t), { size: 3.4 }); fx.sparkles(3.38, [5, 2.5, 0.6], { size: 0.8, color: '#ffb347', n: 16 }); lit(7, 2, 1.5, 6);
    cam([8.7, 1.55, 1.1], [8.4, 1.55, 0.9], [5, 1.6, 0.6], [5, 1.6, 0.6], u, 40); FOCUS = V3(5, 1.9, 0.6); } },
  // 4. "The mailman glows blue."
  { s: 4.08, e: 5.54, f(lt, u, t) { dusk(5, 0.6); onGround(mailman, 5, 0.6, FACE, t, 'happy'); mailman.hold(letter, 'L'); mailman.armL.rotation.x = -1.3; mailman.armL.rotation.z = -0.1; letter.rotation.set(0, 0, 0.3); letter.position.set(0, 0, 0.1);
    glow(mailman, '#2f7bff', sm(4.5, 4.95, t) * pulse(t), { size: 3.4 }); fx.sparkles(4.92, [5, 2.5, 0.6], { size: 0.8, color: '#7fb6ff', n: 16 }); lit(7, 2, 1.5, 6);
    cam([8.7, 1.55, 1.1], [8.4, 1.55, 0.9], [5, 1.6, 0.6], [5, 1.6, 0.6], u, 40); FOCUS = V3(5, 1.9, 0.6); } },
  // 5. "Grandma glows like a disco ball." (colour-cycling aura, sparkles, moving light spots)
  { s: 5.54, e: 7.54, f(lt, u, t) { dusk(5, 0.6); onGround(grandma, 5, 0.6, FACE, t, 'happy', GRM); grandma.headG.rotation.z += Math.sin(t * 4) * 0.08; hands(grandma, t, 0.5); grandma.armL.rotation.z = -1.4 + Math.sin(t * 5) * 0.3; grandma.armR.rotation.z = 1.4 - Math.sin(t * 5 + 1) * 0.3;
    glow(grandma, discoCol(t), sm(5.85, 6.3, t) * pulse(t), { size: 3.8 });
    for (let i = 0; i < 9; i++) { const a = 6.1 + i * 0.22; if (t > a - 0.05) fx.sparkles(a, [5 + Math.sin(i * 2.1) * 0.8, 1.3 + (i % 3) * 0.5, 0.6 + Math.cos(i * 1.7) * 0.9], { size: 0.5, color: ['#ff7ac8', '#62d3ff', '#ffe14a', '#7aff9c'][i % 4], n: 6 }); }
    lit(7, 2, 1.5, 6);
    cam([8.8, 1.5, 1.4], [8.4, 1.5, 0.9], [5, 1.5, 0.6], [5, 1.5, 0.6], u, 42); FOCUS = V3(5, 1.7, 0.6); } },
  // 6. "My dog glows when somebody says walk."
  { s: 7.54, e: 9.64, f(lt, u, t) { dusk(5, 0.6); const k = sm(9.08, 9.4, t);
    dogAt(5.2, 0.2, FACE, 1.25); dogHead.rotation.set(0.1 + Math.sin(t * 3) * 0.05, 0.25 * Math.sin(t * 1.5) * (1 - k), 0.2 * (1 - k)); dogTail.rotation.z = k * Math.sin(t * 22) * 0.7;
    onGround(kid, 4.3, 0.5, FACE + 0.2, t, 'happy', 0.85); kid.armR.rotation.x = -0.5; if (t > 8.7) { kid.setExpr('grin'); kid.armR.rotation.z = 2.5; }
    dogGlow(0.6 * k * pulse(t)); if (k > 0) { dogG.position.y = 0.25 * Math.abs(Math.sin((t - 9.08) * 9)) * Math.min(1, (t - 9.08) * 2); }
    fx.sparkles(9.4, [5.2, 1.4, 0.2], { size: 0.7, color: '#ffe14a', n: 14 }); lit(8, 2, 1.5, 6);
    cam([8.9, 1.0, 1.4], [8.7, 1.0, 1.2], [5.0, 0.8, -0.2], [5.0, 0.8, -0.2], u, 42); FOCUS = V3(5.2, 0.9, 0.2); } },
  // 7. "Everyone glows, except me."
  { s: 9.64, e: 11.66, f(lt, u, t) { dusk(5, 0); const k = sm(9.8, 10.3, t); crowdAt(ptsB, t); crowdGlow(ptsB.map(a => a[0]), t, k);
    onGround(noah, 6.2, -0.1, FACE, t, t > 10.68 ? 'deadpan' : 'smile', KIDS); lit(9, 2.4, 0, 10);
    cam([10.2, 1.3, 0.2], [9.6, 1.3, 0.2], [6.2, 1.3, -0.1], [6.2, 1.3, -0.1], u, 44); FOCUS = V3(6.2, 1.3, -0.1); } },
  // 8a. "I'm Noah, and I've never glowed,"
  { s: 11.66, e: 13.62, f(lt, u, t) { dusk(5, 0); onGround(noah, 5, 0, FACE, t, lt > 1.3 ? 'strain' : 'smile', KIDS); lit(8, 2.4, 0.6, 12); if (lt > 1.3) { noah.headG.rotation.z = Math.sin(t * 25) * 0.05; noah.armL.rotation.z = -0.4; noah.armR.rotation.z = 0.4; fx.sparkles(12.98, [5, 2.3, 0], { size: 0.25, color: '#cfd8ff', n: 4, life: 0.5 }); }
    cam([8.3, 1.2, 0.5], [8.0, 1.2, 0.4], [5, 1.15, 0], [5, 1.15, 0], u, 38); FOCUS = V3(5, 1.45, 0); } },
  // 8b. "not even once."
  { s: 13.62, e: 14.70, f(lt, u, t) { dusk(5, 0); onGround(noah, 5, 0, FACE, t, 'deadpan', KIDS); noah.headG.rotation.y = Math.sin(t * 3) * 0.2; lit(8, 2.4, -0.4, 12);
    cam([8.0, 1.25, -0.5], [8.1, 1.25, -0.2], [5, 1.15, 0], [5, 1.15, 0], u, 38); FOCUS = V3(5, 1.45, 0); } },
  // 9a. "I ate a whole pizza."
  { s: 14.70, e: 16.0, f(lt, u, t) { dusk(5, 0); onGround(noah, 5, 0, FACE, t, 'eat', KIDS); noah.hold(slice, 'R'); noah.armR.rotation.set(-1.95 + Math.sin(t * 6) * 0.1, 0, -0.45); noah.armL.rotation.x = -0.3; slice.rotation.set(0.9, 0, 0); slice.position.set(0, 0.05, 0.1); slice.scale.setScalar(1.35);
    pboxes.forEach((b, i) => { b.visible = true; b.position.set(4.6, 0.0 + i * 0.12, 0.8); b.rotation.set(0, 0.2 * i, 0); }); lit(8, 2.4, 0.6, 12);
    cam([8.4, 1.2, 0.3], [8.0, 1.2, 0.1], [5, 1.05, 0.15], [5, 1.05, 0.0], u, 40); FOCUS = V3(5, 1.3, 0.0); } },
  // 9b. "Not one flicker."
  { s: 16.0, e: 17.21, f(lt, u, t) { dusk(5, 0); onGround(noah, 5, 0, FACE, t, lt > 0.45 ? 'deadpan' : 'smile', KIDS); noah.armL.rotation.x = -0.2; noah.armR.rotation.x = -0.2;
    pboxes.forEach((b, i) => { b.visible = true; b.position.set(4.6, 0.0 + i * 0.12, 0.8); b.rotation.set(0, 0.2 * i, 0); });
    fx.sparkles(16.44, [5, 1.3, 0.2], { size: 0.25, color: '#cfd8ff', n: 4, life: 0.5 }); lit(8, 2.4, 0.6, 12);
    cam([8.4, 1.3, 0.3], [8.0, 1.3, 0.1], [5, 1.1, 0.15], [5, 1.1, 0.0], u, 40); FOCUS = V3(5, 1.3, 0); } },
  // 10a. "I jumped on a trampoline."
  { s: 17.21, e: 18.74, f(lt, u, t) { dusk(5, 0); tramp.visible = true; tramp.position.set(5, 0, 0); const ph = (lt / 0.5), n = Math.floor(ph), fr = ph - n; const hgt = 0.8 * 4 * fr * (1 - fr);
    place(noah, 5, 0.62 + hgt, 0, FACE, KIDS); noah.setExpr('happy'); armsUp(noah, t, 0.4); noah.legL.rotation.x = 0.5 * Math.sin(fr * PI); noah.legR.rotation.x = 0.5 * Math.sin(fr * PI); squash(noah, fr < 0.15 ? fr : 0, 0.6);
    if (fr < 0.06 && n > 0) fx.impact(17.21 + n * 0.5, [5, 0.66, 0], { kind: 'land', size: 0.5 }); lit(8, 2.4, 0.6, 12);
    cam([11.0, 1.6, 0.0], [10.8, 1.9, 0.0], [5, 1.5, 0], [5, 1.8, 0], u, 48); FOCUS = V3(5, 1.9, 0); } },
  // 10b. "Just dizzy."
  { s: 18.74, e: 19.72, f(lt, u, t) { dusk(5, 0); onGround(noah, 5, 0, FACE, t, 'nervous', KIDS); const w = Math.sin(lt * 7); noah.hips.rotation.z = w * 0.18; noah.headG.rotation.y = Math.sin(lt * 9) * 0.7; noah.headG.rotation.z = Math.cos(lt * 7) * 0.2; noah.armL.rotation.z = -0.5 - w * 0.3; noah.armR.rotation.z = 0.5 - w * 0.3; noah.g.position.x += w * 0.15;
    for (const a of [18.8, 19.1, 19.4]) fx.stars(a, [5 + w * 0.15, 2.0, 0], { size: 0.5, color: '#ffe066', n: 5 }); lit(8, 2.4, 0.4, 12);
    cam([8.2, 1.2, 0.5], [8.0, 1.2, 0.3], [5, 1.25, 0], [5, 1.25, 0], u, 40); FOCUS = V3(5, 1.45, 0); } },
  // 11a. "I won the spelling bee." stage wide, banner fully in frame
  { s: 19.72, e: 21.08, f(lt, u, t) { dusk(14, 0); stageOn('bee'); onStage(noah, SX - 1.0, 2.3, STAGEF, t, 'happy', KIDS); noah.hold(trophy, 'R'); noah.armR.rotation.x = -0.4; noah.armR.rotation.z = 0.3 + 0.5 * sm(20.1, 20.4, t); trophy.rotation.set(0, 0, 0); trophy.position.set(0, -0.1, 0.05); if (t > 20.4) { noah.armR.rotation.z = 2.3; noah.armR.rotation.x = 0; trophy.position.set(0, 0, 0); }
    const ab = [[0, 12.6, -3.4], [1, 12.0, 3.0], [2, 13.2, 4.2], [3, 12.8, -4.6]]; crowdAt(ab, t); crowdGlow([0, 1, 2, 3], t, 1); fx.sparkles(20.4, [SX - 0.9, 2.6, 0], { size: 0.9, color: '#ffe066', n: 14 }); lit(9, 3, 0, 14);
    cam([5.5, 3.0, 0.9], [5.9, 3.2, 0.9], [SX + 1, 2.0, 0.9], [SX + 1, 2.0, 0.9], u, 52); FOCUS = V3(SX + 1, 3.2, 0); } },
  // 11b. "Still dark." close-up, trophy in hand
  { s: 21.08, e: 21.95, f(lt, u, t) { dusk(14, 0); onStage(noah, SX - 1.0, 2.3, STAGEF, t, 'deadpan', KIDS); noah.hold(trophy, 'R'); noah.armR.rotation.x = -0.9; noah.armR.rotation.z = 0.15; trophy.rotation.set(0.2, 0, 0); trophy.position.set(0, 0, 0.0); noah.headG.rotation.x = 0.1; lit(SX - 3, 3, 0.8, 14);
    cam([SX - 4.5, 2.1, 2.8], [SX - 4.2, 2.1, 2.6], [SX - 1.0, 1.95, 2.65], [SX - 1.0, 1.95, 2.65], u, 38); FOCUS = V3(SX - 1.0, 2.1, 2.3); } },
  // 12a. "People started to whisper."
  { s: 21.95, e: 23.54, f(lt, u, t) { dusk(6, 0); aud(1, 6.3, 0.75, t, 'smile', FACE + 0.7); aud(2, 6.3, -0.55, t, 'smile', FACE - 0.7); crowd[1].armR.rotation.set(-2.0, 0, -0.5); crowd[2].armL.rotation.set(-2.0, 0, 0.5);
    onGround(noah, 3.6, -1.5, FACE, t, 'nervous', KIDS); noah.headG.rotation.x = 0.2; glow(crowd[1], PAL[0], pulse(t), { size: 2.4, li: 0.5 }); glow(crowd[2], PAL[3], pulse(t, 2), { size: 2.4, li: 0.5 }); lit(8, 2.4, 0.4, 10);
    cam([13.2, 1.9, 0.2], [12.8, 1.9, 0.2], [6.3, 1.45, 0.0], [6.3, 1.45, 0.0], u, 40); FOCUS = V3(6.3, 1.6, 0.1); } },
  // 12b. "Poor Noah, he's like a broken lamp." Noah beside a broken, tilted lamp
  { s: 23.54, e: 25.60, f(lt, u, t) { dusk(5, 0); onGround(noah, 5, -0.1, FACE + 0.3, t, 'deadpan', KIDS); noah.headG.rotation.x = 0.25; lampObj.visible = true; lampObj.position.set(4.7, 0, 1.0); lampObj.rotation.set(0, 0, 0.25 * sm(24.55, 24.8, t));
    if (t > 24.62 && t < 25.3) fx.sound(24.7, 'ZZT!', V3(4.6, 1.9, 1.0), { size: 0.7 }); const fl = (t > 24.62 && Math.sin(t * 40) > 0) ? 1 : 0; lit(4.6, 2.0, 1.0, 12 * fl + 2);
    cam([9.8, 1.3, 0.8], [9.4, 1.3, 0.5], [4.9, 1.1, 0.35], [4.9, 1.1, 0.35], u, 44); FOCUS = V3(4.9, 1.2, 0.35); } },
  // 13. "Then came the big town party." stage wide, TOWN PARTY banner, glowing crowd, confetti
  { s: 25.60, e: 27.30, f(lt, u, t) { dusk(14, 0); stageOn('party'); party(t); crowdGlow(ptsA.map(a => a[0]), t, 1); onGround(noah, 6.6, 3.4, FACE, t, 'smile', KIDS); lit(9, 3, 0, 14);
    onStage(grandma, SX, 0.8, STAGEF, t, 'happy', GRM); glow(grandma, discoCol(t), pulse(t), { size: 3.4 }); onStage(baker, SX + 0.3, -1.4, STAGEF, t, 'happy'); glow(baker, '#ff8a1a', pulse(t, 1)); fx.weather('confetti', { density: 0.5, top: 3.0 }); /* below the camera so it never crosses the TOWN PARTY banner */
    cam([7.0, 3.2, 0.0], [7.4, 3.7, 0.0], [SX + 1, 2.0, 0], [SX + 1, 2.2, 0], u, 52); FOCUS = V3(SX + 1, 3.2, 0); } },
  // 14a. "[Click.] Right in the middle, the power went out." lights flutter after the click
  { s: 27.30, e: 28.50, f(lt, u, t) { const on = !(t > 27.38 && t < 27.5) && !(t > 27.7 && t < 27.78) && !(t > 28.0 && t < 28.2); dusk(14, 0); stageOn('party'); party(t, on ? 'happy' : 'nervous'); if (on) crowdGlow(ptsA.map(a => a[0]), t, 1); onGround(noah, 6.6, 3.4, FACE, t, 'smile', KIDS);
    onStage(grandma, SX, 0.8, STAGEF, t, 'happy', GRM); if (on) glow(grandma, discoCol(t), 1, { size: 3.4 }); onStage(baker, SX + 0.3, -1.4, STAGEF, t, on ? 'happy' : 'nervous'); if (on) glow(baker, '#ff8a1a', 1);
    if (!on) { dark(14, 0); partyLights.visible = false; } fx.sound(27.30, 'CLICK!', V3(SX + 1.9, 2.6, 3.8), { size: 0.8 }); if (on) lit(9, 3, 0, 14); else lit(9, 3, 0, 5);
    cam([7.0, 3.2, 0.0], [7.2, 3.4, 0.0], [SX + 1, 2.0, 0], [SX + 1, 2.0, 0], u, 52); FOCUS = V3(SX + 1, 3.2, 0); } },
  // 14b. dark: the plaza goes black (moon only)
  { s: 28.50, e: 29.35, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; party(t, 'shock'); onGround(noah, 6.6, 3.4, FACE, t, 'nervous', KIDS); onStage(grandma, SX, 0.8, STAGEF, t, 'shock', GRM); onStage(baker, SX + 0.3, -1.4, STAGEF, t, 'shock'); lit(8, 3, 0, 9);
    fx.sound(28.55, 'KLUNK!', V3(SX + 1.9, 2.6, 3.8), { size: 0.7 });
    cam([7.0, 3.2, 0.0], [7.1, 3.35, 0.0], [SX + 1, 2.0, 0], [SX + 1, 2.0, 0], u, 52); FOCUS = V3(SX + 1, 3.2, 0); } },
  // 15a. "Everyone panicked," crowd running, arms up, dark
  { s: 29.35, e: 30.42, f(lt, u, t) { dark(9, 0); MOON = true; for (const [i, x, z] of ptsN.slice(0, 10)) { const k = aud(i, x + Math.sin(t * 7 + i) * 0.3, z + Math.cos(t * 6 + i * 2) * 0.3, t, 'shock', FACE + Math.sin(t * 5 + i)); hands(k, t + i, 0.8); k.g.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.12; } lit(9, 3, 0, 10);
    cam([13.0, 1.6, 0.0], [12.0, 1.7, 0.0], [7, 1.3, 0], [7, 1.3, 0], u, 52, 0.01, t); FOCUS = V3(8, 1.4, 0); } },
  // 15b. "nobody was happy," worried faces, no glow
  { s: 30.42, e: 31.48, f(lt, u, t) { dark(7, 0); MOON = true; aud(3, 7.0, 0.6, t, 'nervous'); aud(4, 7.0, -0.4, t, 'shock'); crowd[3].armL.rotation.z = -2.0; crowd[4].armR.rotation.z = 2.0; lit(10, 2.6, 0, 18);
    cam([11.5, 1.8, 0.2], [11.1, 1.8, 0.2], [7.0, 1.7, 0.1], [7.0, 1.7, 0.1], u, 40); FOCUS = V3(7, 1.8, 0.1); } },
  // 15c. "and nobody glowed." wide dark plaza
  { s: 31.48, e: 32.76, f(lt, u, t) { dark(9, 0); MOON = true; crowdAt(ptsN.slice(0, 12), t, 'nervous'); onGround(noah, 6.2, -0.1, FACE, t, 'nervous', KIDS); lit(10, 3, 0, 10);
    cam([17.5, 2.4, 0.0], [17.0, 2.6, 0.0], [6, 1.2, 0], [6, 1.2, 0], u, 50, 0, t); FOCUS = V3(8, 1.4, 0); } },
  // 16a. "Up on stage," tilt up to the stage in the dark
  { s: 32.76, e: 33.86, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; onStage(grandma, SX - 0.4, 0.4, STAGEF, t, 'shock', GRM); lit(SX - 3, 3, 0.5, 7);
    gFall.visible = false; cam([6.0, 1.3, 0.0], [7.0, 1.5, 0.0], [SX, 1.5, 0.3], [SX, 2.0, 0.3], u, 44); FOCUS = V3(SX, 1.9, 0.3); } },
  // 16b. "Grandma had dropped her glasses." the glasses fall
  { s: 33.86, e: 35.48, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; onStage(grandma, SX - 0.4, 0.4, STAGEF, t, 'shock', GRM); lit(SX - 3.5, 3, 0.5, 7);
    const a = t - 34.34; gFace.visible = a < 0; if (a >= 0) { const y0 = 2.45, fl = ST + 0.06, tf = Math.sqrt(2 * (y0 - fl) / 9.8); let y = y0 - 4.9 * a * a; if (a > tf) y = fl + Math.abs(Math.sin((a - tf) * 14)) * 0.12 * Math.exp(-(a - tf) * 6); gFall.visible = true; gFall.position.set(lerp(SX - 0.69, SX - 1.0, Math.min(1, a / tf)), y, lerp(0.4, 0.7, Math.min(1, a / tf))); gFall.rotation.set(a < tf ? a * 5 : 1.5, STAGEF, 0.3); if (a > tf + 0.02 && a < tf + 0.06) fx.sound(34.34 + tf, 'CLINK!', V3(SX - 1.0, ST + 0.3, 0.7), { size: 0.7 }); }
    cam([SX - 5.2, 1.9, -0.1], [SX - 4.9, 1.9, 0.0], [SX - 0.8, 1.6, 0.4], [SX - 0.8, 1.5, 0.5], u, 40); FOCUS = V3(SX - 0.6, 1.6, 0.4); } },
  // 17. "She couldn't see a thing." groping
  { s: 35.48, e: 36.78, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; onStage(grandma, SX - 0.4, 0.4, STAGEF + 0.3 * Math.sin(lt * 4), t, 'nervous', GRM); grandma.armL.rotation.x = -1.5; grandma.armR.rotation.x = -1.4 + Math.sin(lt * 5) * 0.2; grandma.armL.rotation.z = -0.3; grandma.armR.rotation.z = 0.3; grandma.headG.rotation.y = Math.sin(lt * 3) * 0.5; grandma.g.position.x -= 0.0;
    gFall.visible = true; gFall.position.set(SX - 1.0, ST + 0.06, 0.7); gFall.rotation.set(1.5, STAGEF, 0.3); lit(SX - 3.2, 3, 0.5, 7);
    cam([SX - 4.4, 1.9, 0.8], [SX - 4.1, 1.9, 0.7], [SX - 0.5, 1.7, 0.4], [SX - 0.5, 1.7, 0.4], u, 44); FOCUS = V3(SX - 0.5, 1.8, 0.4); } },
  // 18a. "I crawled up in the dark," crawling across the stage to where the glasses lie
  { s: 36.78, e: 38.0, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; const k = ease(clamp(lt / 1.15)); const z = lerp(-3.8, -0.2, k);
    place(noah, SX - 1.0, ST, z, 0, KIDS); noah.setExpr('nervous'); crawl(noah, lt * 7); onStage(grandma, SX - 0.4, 0.4, STAGEF + 0.3, t, 'nervous', GRM); grandma.armL.rotation.x = -1.4; grandma.armR.rotation.x = -1.4;
    gFall.visible = true; gFall.position.set(SX - 1.0, ST + 0.06, 0.7); gFall.rotation.set(1.5, STAGEF, 0.3); lit(SX - 4, 3, -1.5, 7);
    cam([SX - 5.5, 1.2, -4.8], [SX - 5.5, 1.2, -1.2], [SX - 1.0, 0.9, -3.4], [SX - 1.0, 0.9, 0.2], u, 44); FOCUS = V3(SX - 1.0, 1.0, z + 0.5); } },
  // 18b. "found them," holds the glasses up
  { s: 38.0, e: 38.6, f(lt, u, t) { dark(14, 0); MOON = true; stageOn(null); partyLights.visible = false; onStage(noah, SX - 1.0, 0.2, STAGEF, t, 'happy', KIDS); noah.hold(gHand, 'R'); noah.armR.rotation.x = -2.2 * easeOutBack(clamp(lt / 0.3), 1.5); gHand.rotation.set(0, 0, 0); gHand.position.set(0, 0, 0);
    onStage(grandma, SX - 0.4, -0.6, STAGEF + 0.3, t, 'nervous', GRM); lit(SX - 4, 3, 1.6, 7);
    cam([SX - 4.8, 1.6, 1.4], [SX - 4.5, 1.7, 1.2], [SX - 1.0, 1.9, 0.3], [SX - 1.0, 2.1, 0.3], u, 40); FOCUS = V3(SX - 1.0, 1.9, 0.2); } },
  // 18c. "and put them on her face." Noah reaches up; the glasses land on her face at "face"
  { s: 38.6, e: 39.97, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; const k = ease(clamp((t - 38.6) / 0.45));
    onStage(noah, lerp(SX - 1.0, SX - 0.75, k), lerp(0.2, 0.0, k), FACE, t, 'happy', KIDS);
    onStage(grandma, SX - 0.15, 0.0, STAGEF, t, 'nervous', GRM); grandma.headG.rotation.x = 0.3; grandma.armL.rotation.x = -0.4; grandma.armR.rotation.x = -0.4;
    const on = t >= 39.28; gFace.visible = on; if (!on) { noah.hold(gHand, 'R'); noah.armR.rotation.x = -2.4 * easeOutBack(clamp((t - 38.7) / 0.4), 1.2); noah.armR.rotation.z = 0.0; gHand.position.set(0, 0.0, 0.0); gHand.rotation.set(-1.0, 0, 0); } else { noah.armR.rotation.x = -2.4; grandma.setExpr('happy'); grandma.headG.rotation.x = 0.1; }
    if (on) fx.sparkles(39.28, [SX - 0.5, 2.3, 0], { size: 0.5, color: '#ffffff', n: 8 }); lit(SX - 4, 3, 1.0, 7);
    cam([SX - 1.6, 1.5, -4.8], [SX - 1.3, 1.55, -4.5], [SX - 0.45, 1.6, 0], [SX - 0.45, 1.65, 0], u, 36); FOCUS = V3(SX - 0.45, 1.6, 0); } },
  // 19a. "She laughed," three-quarter front medium close-up of Grandma
  { s: 39.97, e: 40.66, f(lt, u, t) { dark(14, 0); MOON = true; stageOn(null); partyLights.visible = false; onStage(noah, SX - 0.75, -1.0, FACE, t, 'happy', KIDS); onStage(grandma, SX - 0.15, 0.2, STAGEF, t, 'grin', GRM); grandma.headG.rotation.z = Math.sin(t * 22) * 0.07; grandma.headG.rotation.x = 0.1 + Math.sin(t * 22) * 0.05;
    fx.sound(40.12, 'HA HA!', grandma, { source: 'mouth', size: 1.0, side: 1 }); lit(SX - 4, 3, 1.6, 7);
    cam([SX - 3.4, 1.9, 1.8], [SX - 3.2, 1.9, 1.7], [SX - 0.15, 2.3, 0.2], [SX - 0.15, 2.3, 0.2], u, 38); FOCUS = V3(SX - 0.15, 2.4, 0.2); } },
  // 19b. "and hugged me." hug
  { s: 40.66, e: 41.49, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; hug(t, lt, 0); lit(SX - 4, 3, 1.0, 7);
    cam([SX - 1.0, 1.5, -4.8], [SX - 0.7, 1.55, -4.5], [SX - 0.45, 1.6, 0], [SX - 0.45, 1.65, 0], u, 36); FOCUS = V3(SX - 0.45, 1.6, 0); } },
  // 20a. "And then, I glowed." the hug, gold floods in
  { s: 41.49, e: 42.30, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; hug(t, lt + 1, 0); const k = sm(41.86, 42.22, t);
    glow(noah, '#ffcc33', k * pulse(t), { size: 4.5, li: 1.4, solid: '#ffcf3a' }); goldL.position.set(SX - 0.5, 3.0, 0); goldL.intensity = 110 * k; fx.screenFlash(42.18, { alpha: 0.7, color: '#ffe9a0' }); fx.sparkles(42.18, [SX - 0.5, 2.5, 0], { size: 1.0, color: '#ffd25a', n: 26 }); fx.rings(42.18, [SX - 0.5, 1.5, 0], { size: 1.4, color: '#ffd25a', n: 3 }); lit(SX - 4, 3, 1.0, 14);
    cam([SX - 0.7, 1.5, -4.8], [SX - 0.5, 1.55, -4.2], [SX - 0.45, 1.6, 0], [SX - 0.45, 1.65, 0], u, 36); FOCUS = V3(SX - 0.45, 1.6, 0); } },
  // 20b. glowing Noah face
  { s: 42.30, e: 42.95, f(lt, u, t) { dark(14, 0); MOON = true; stageOn('party'); partyLights.visible = false; onStage(noah, SX - 0.5, -0.5, STAGEF, t, 'happy', KIDS); onStage(grandma, SX - 0.5, 0.5, STAGEF, t, 'happy', GRM); noah.armL.rotation.z = -0.3; noah.armR.rotation.z = 0.3;
    glow(noah, '#ffcc33', pulse(t), { size: 4.5, li: 1.4, solid: '#ffcf3a' }); goldL.position.set(SX - 0.5, 3.0, 0); goldL.intensity = 90; fx.sparkles(42.5, [SX - 0.75, 2.4, 0], { size: 0.8, color: '#ffd25a', n: 16 });
    cam([SX - 3.8, 1.55, -0.5], [SX - 3.4, 1.6, -0.5], [SX - 0.5, 1.45, -0.4], [SX - 0.5, 1.5, -0.4], u, 36); FOCUS = V3(SX - 0.5, 1.6, -0.5); } },
  // 21a. "Not orange," the baker, un-glowing, gold light on his face
  { s: 42.95, e: 43.8, f(lt, u, t) { dark(12, 0); MOON = true; aud(0, 9.0, 0.0, t, 'shock'); baker.hold(baguette, 'R'); onGround(baker, 9.0, 0.0, FACE, t, 'shock'); baker.armR.rotation.x = -0.4; baguette.rotation.set(1.3, 0, 0); baguette.position.set(0, 0, 0.05); crowd[0].g.visible = false;
    goldL.position.set(SX - 0.5, 3.0, 0); goldL.intensity = 30; lit(13, 2.4, 0.5, 14);
    cam([12.4, 1.9, 0.6], [12.0, 1.9, 0.4], [9.0, 1.7, 0], [9.0, 1.7, 0], u, 38); FOCUS = V3(9, 1.9, 0); } },
  // 21b. "not blue," the mailman
  { s: 43.8, e: 44.48, f(lt, u, t) { dark(12, 0); MOON = true; onGround(mailman, 9.0, 0.0, FACE, t, 'shock'); mailman.hold(letter, 'L'); mailman.armL.rotation.x = -1.0; letter.rotation.set(0, 0, 0.3); letter.position.set(0, 0, 0.1);
    goldL.position.set(SX - 0.5, 3.0, 0); goldL.intensity = 30; lit(13, 2.4, 0.5, 14);
    cam([12.4, 1.9, 0.6], [12.0, 1.9, 0.4], [9.0, 1.7, 0], [9.0, 1.7, 0], u, 38); FOCUS = V3(9, 1.9, 0); } },
  // 21c. "but bright gold." Noah, low hero angle, gold flood
  { s: 44.48, e: 45.70, f(lt, u, t) { dark(14, 0); MOON = true; stageOn(null); partyLights.visible = false; onStage(noah, SX - 0.6, -0.4, STAGEF, t, 'happy', KIDS); noah.armL.rotation.z = -0.5; noah.armR.rotation.z = 0.5; onStage(grandma, SX - 0.5, 0.8, STAGEF, t, 'happy', GRM);
    const k = 1 + 0.4 * sm(44.64, 45.0, t); glow(noah, '#ffcc33', pulse(t), { size: 5 * k, li: 1.4, solid: '#ffcf3a' }); goldL.position.set(SX - 0.8, 3.0, 0); goldL.intensity = 110 * k; fx.sparkles(44.88, [SX - 0.9, 2.5, 0], { size: 1.1, color: '#ffe066', n: 24 });
    cam([SX - 4.6, 0.55, -1.8], [SX - 4.3, 0.7, -1.4], [SX - 0.9, 1.55, 0], [SX - 0.9, 1.7, 0], u, 46); FOCUS = V3(SX - 0.9, 1.5, 0); } },
  // 22. "Brighter than the whole town." wide: gold light floods the plaza
  { s: 45.70, e: 47.18, f(lt, u, t) { dark(12, 0); MOON = true; stageOn('party'); partyLights.visible = false; party(t, 'happy'); onStage(noah, SX - 0.9, 0.0, STAGEF, t, 'happy', KIDS); noah.armL.rotation.z = -0.9; noah.armR.rotation.z = 0.9; onStage(grandma, SX - 0.5, 0.8, STAGEF, t, 'happy', GRM); onStage(baker, SX + 0.4, -1.5, STAGEF, t, 'shock'); onStage(mailman, SX + 0.4, 1.5, STAGEF, t, 'shock');
    const k = sm(45.7, 46.3, t); glow(noah, '#ffcc33', pulse(t), { size: 5, solid: '#ffcf3a' }); goldL.position.set(SX - 0.9, 3.5, 0); goldL.intensity = 70 + 20 * k; hemi.intensity = 0.45; BLOOM = 0.3; crowd[6].g.visible = crowd[11].g.visible = false; fx.rings(45.8, [SX - 0.9, 1.0, 0], { size: 2.5, color: '#ffd25a', n: 3, flat: true }); fx.sparkles(46.3, [SX - 0.9, 2.2, 0], { size: 1.1, color: '#ffe066', n: 30 }); fx.screenFlash(46.26, { alpha: 0.05, color: '#ffe9a0' });
    cam([7.0, 3.0, 0.0], [7.3, 3.2, 0.0], [SX - 0.9, 1.8, 0], [SX - 0.9, 1.8, 0], u, 54); FOCUS = V3(SX - 0.9, 2.0, 0); } },
  // 23a. "The party lit back up," the lights come on again
  { s: 47.18, e: 48.44, f(lt, u, t) { const on = t >= 47.54; dusk(14, 0); stageOn('party'); if (!on) { dark(14, 0); partyLights.visible = false; } party(t, 'happy'); crowd[6].g.visible = crowd[11].g.visible = false; onStage(noah, SX - 0.9, 0.0, STAGEF, t, 'happy', KIDS); onStage(grandma, SX - 0.5, 0.8, STAGEF, t, 'happy', GRM); onStage(baker, SX + 0.4, -1.5, STAGEF, t, 'happy'); onStage(mailman, SX + 0.4, 1.5, STAGEF, t, 'happy');
    const gk = 1 - sm(47.2, 48.2, t); glow(noah, '#ffcc33', gk, { size: 5, solid: '#ffcf3a' }); goldL.position.set(SX - 0.9, 3.5, 0); goldL.intensity = 120 * gk; if (on) { crowdGlow(ptsA.map(a => a[0]), t, sm(47.54, 47.9, t)); glow(grandma, discoCol(t), sm(47.54, 47.9, t)); glow(baker, '#ff8a1a', sm(47.6, 47.9, t)); glow(mailman, '#2f7bff', sm(47.6, 47.9, t)); fx.sparkles(47.54, [SX, 5.5, 0], { size: 1.6, color: '#ffffff', n: 24 }); lit(9, 3, 0, 14); }
    cam([7.0, 3.0, 0.0], [7.3, 3.2, 0.0], [SX - 0.9, 1.8, 0], [SX - 0.9, 1.8, 0], u, 54); FOCUS = V3(SX - 0.9, 2.0, 0); } },
  // 23b. "and everyone cheered." arms up, confetti
  { s: 48.44, e: 49.56, f(lt, u, t) { dusk(14, 0); stageOn('party'); party(t, 'grin'); for (const [i] of ptsA) hands(crowd[i], t + i, 0.8), crowd[i].g.position.y = Math.abs(Math.sin(t * 8 + i)) * 0.15; crowdGlow(ptsA.map(a => a[0]), t, 1);
    onStage(grandma, SX - 0.5, 0.8, STAGEF, t, 'grin', GRM); hands(grandma, t, 0.7); glow(grandma, discoCol(t), 1); onStage(baker, SX + 0.4, -1.5, STAGEF, t, 'grin'); hands(baker, t + 1); glow(baker, '#ff8a1a', 1); onStage(mailman, SX + 0.4, 1.5, STAGEF, t, 'grin'); hands(mailman, t + 2); glow(mailman, '#2f7bff', 1);
    onStage(noah, SX - 0.9, 0.0, STAGEF, t, 'happy', KIDS); hands(noah, t + 3, 0.7); fx.weather('confetti', { density: 0.6, top: 3.6 }); fx.pop(48.74, 'YAY!', V3(SX, 5.0, 0), { size: 1.1 }); lit(9, 3, 0, 14);
    cam([7.0, 3.2, 0.0], [7.3, 3.5, 0.0], [SX + 1, 2.0, 0], [SX + 1, 2.1, 0], u, 54); FOCUS = V3(SX + 1, 3.2, 0); } },
  // 24. "Grandma glowed like a disco ball again." close
  { s: 49.56, e: 51.82, f(lt, u, t) { dusk(14, 0); stageOn(null); onStage(grandma, SX - 0.5, 0.0, STAGEF, t, 'happy', GRM); gFace.visible = true; hands(grandma, t, 0.4); grandma.armL.rotation.z = -1.4 + Math.sin(t * 5) * 0.3; grandma.armR.rotation.z = 1.4 - Math.sin(t * 5 + 1) * 0.3;
    glow(grandma, discoCol(t), sm(49.9, 50.4, t) * pulse(t), { size: 3.8 }); for (let i = 0; i < 9; i++) { const a = 50.2 + i * 0.22; if (t > a - 0.05) fx.sparkles(a, [SX - 0.5 + Math.sin(i * 2.1) * 0.8, 1.9 + (i % 3) * 0.5, Math.cos(i * 1.7) * 0.9], { size: 0.5, color: ['#ff7ac8', '#62d3ff', '#ffe14a', '#7aff9c'][i % 4], n: 6 }); }
    lit(SX - 3.5, 2.5, 0.6, 8); cam([SX - 4.4, 2.0, 0.5], [SX - 4.0, 2.0, 0.4], [SX - 0.5, 1.95, 0], [SX - 0.5, 1.95, 0], u, 40); FOCUS = V3(SX - 0.5, 2.0, 0); } },
  // 25a. "Turns out, I don't glow when I'm happy." Noah smiling, plain, crowd glowing behind
  { s: 51.82, e: 53.4, f(lt, u, t) { dusk(8, 0); crowdAt(ptsB, t, 'grin'); crowdGlow(ptsB.map(a => a[0]), t, 1);
    onGround(noah, 6.4, 0.0, FACE, t, lt > 0.7 ? 'happy' : 'smile', KIDS); noah.armL.rotation.z = -0.3 - 0.2 * Math.sin(t * 2); noah.armR.rotation.z = 0.3 + 0.2 * Math.sin(t * 2); fx.weather('confetti', { density: 0.6 }); lit(9.6, 2.6, 0.4, 12);
    cam([10.0, 1.3, 0.9], [9.4, 1.3, 0.5], [6.4, 1.2, 0.0], [6.4, 1.25, 0.0], u, 40); FOCUS = V3(6.4, 1.4, 0); } },
  // 25b. "I don't glow when I'm happy." (Noah looks at his hands: nothing)
  { s: 53.4, e: 54.06, f(lt, u, t) { dusk(8, 0); onGround(noah, 6.4, 0.0, FACE, t, 'happy', KIDS); noah.armL.rotation.x = -0.9; noah.armR.rotation.x = -0.9; noah.headG.rotation.x = 0.35; fx.weather('confetti', { density: 0.5 }); lit(9.6, 2.6, 0.4, 12);
    cam([9.6, 1.2, 0.3], [9.2, 1.2, 0.2], [6.4, 1.1, 0.0], [6.4, 1.1, 0.0], u, 38); FOCUS = V3(6.4, 1.3, 0); } },
  // 26. "I glow when I make someone else happy." Noah passes the kid a cookie at 55.12; both glow
  { s: 54.06, e: 55.94, f(lt, u, t) { dusk(8, 0);
    const ap = ease(clamp((t - 54.7) / 0.3));           /* step in + reach: 54.7 to 55.0 */
    onGround(noah, lerp(6.4, 6.55, ap), lerp(-0.2, 0.05, ap), lerp(0.55, 0.3, ap), t, 'happy', KIDS);
    onGround(kid, lerp(6.7, 6.65, ap), lerp(1.0, 0.85, ap), PI - 0.5, t, t > 55.0 ? 'grin' : 'smile', 0.85);
    const drop = ease(clamp((t - 55.12) / 0.2));         /* Noah lowers his arm after the handover */
    noah.armR.rotation.z = 0.35 * ap * (t < 55.12 ? 1 : 1 - drop); noah.armR.rotation.x = t < 55.12 ? lerp(-1.2, NRX, ap) : lerp(NRX, -0.3, drop);
    kid.armL.rotation.x = lerp(-0.25, KLX, ap); kid.armL.rotation.z = 0;
    if (t < 55.12) { noah.hold(cookie, 'R'); cookie.position.set(0, 0, 0.08); } else { kid.hold(cookie, 'L'); cookie.position.set(0, 0, 0.08); }
    cookie.visible = true; cookie.rotation.set(0, 0, 0); cookie.scale.setScalar(1.6);
    glow(kid, '#7aff9c', sm(55.12, 55.45, t) * pulse(t), { size: 2.8, li: 0.7 }); glow(noah, '#ffcc33', sm(55.2, 55.55, t) * pulse(t), { size: 4.0, li: 1.1, solid: '#ffcf3a' });
    if (t > 55.2) fx.sparkles(55.2, [6.4, 2.5, -0.2], { size: 0.9, color: '#ffd25a', n: 20 }); lit(9.0, 2.6, -1.0, 10);
    cam([10.8, 1.3, 0.4], [10.7, 1.3, 0.4], [6.55, 1.2, 0.4], [6.55, 1.2, 0.4], u, 42); FOCUS = V3(6.55, 1.3, 0.4); } },
  // 27. loop tail (0.70 s): white flash up over 0.22 s / down over 0.25 s from the first frame, rise, then hold the hook camera
  { s: 55.94, e: END, f(lt, u, t) { const hk = t - END; lineup(hk, END);
    const A = HOOK_CAM, ez = lt < 0.47 ? 1 - ease(lt / 0.47) : 0;
    FLASH = lt < 0.22 ? 0.25 + 0.75 * ease(lt / 0.22) : Math.max(0, 1 - ease((lt - 0.22) / 0.25));
    cam([A[0][0] - 0.3 * ez, A[0][1] + 2.0 * ez, A[0][2] + 1.2 * ez], A[0], [5, 2.2 * ez + A[2][1] * (1 - ez), 0], A[2], 0, 52);
    FOCUS = V3(5, 1.5, 0.5); } },
];
function postDraw(t) { if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }

// ---------- poses ----------
function crawl(c, ph) { c.hips.position.y = 0.62; c.hips.rotation.x = 1.25; c.legL.rotation.x = -0.5 + Math.sin(ph) * 0.3; c.legR.rotation.x = -0.5 - Math.sin(ph) * 0.3; c.armL.rotation.x = -1.25 - 0.2 + Math.sin(ph) * 0.5; c.armR.rotation.x = -1.25 - 0.2 - Math.sin(ph) * 0.5; c.headG.rotation.x = -1.0; }
function hug(t, lt, k) { /* Noah (screen-left in the side camera) and Grandma hugging, both on the stage */
  onStage(noah, SX - 0.62, 0.0, FACE, t, 'happy', KIDS); onStage(grandma, SX - 0.15, 0.0, STAGEF, t, 'happy', GRM);
  const a = easeOutBack(clamp(lt / 0.35), 1.2);
  noah.armL.rotation.set(-1.3 * a, 0, 0.45 * a); noah.armR.rotation.set(-1.3 * a, 0, -0.45 * a); grandma.armL.rotation.set(-1.3 * a, 0, 0.45 * a); grandma.armR.rotation.set(-1.3 * a, 0, -0.45 * a);
  noah.headG.rotation.z = 0.12; grandma.headG.rotation.z = -0.1; grandma.headG.rotation.x = 0.25; noah.headG.rotation.x = -0.1; noah.headG.rotation.y = 0.0;
}
