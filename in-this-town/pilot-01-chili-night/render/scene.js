// "In This Town: Chili Night" — every shot is a pure function of time t (seconds).
import * as THREE from 'three';

const W = 720, H = 1280;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const out = document.createElement('canvas');
out.width = W; out.height = H;
const ctx = out.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 2500);

// ---------- helpers ----------
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const V = a => new THREE.Vector3(a[0], a[1], a[2]);
const matCache = {};
function mat(color, opts = {}) {
  const k = color + JSON.stringify(opts);
  if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...opts });
  return matCache[k];
}
function box(w, h, d, color, x, y, z, parent, opts) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'string' || typeof color === 'number' ? mat(color, opts) : color);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
function textTex(lines, { w = 512, h = 256, bg = '#ffffff', fg = '#222222', size = 64, border = null, weight = 900 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lh = h / (lines.length + 1);
  lines.forEach((l, i) => {
    const s = Array.isArray(size) ? size[i] : size;
    g.font = `${weight} ${s}px Inter, 'DejaVu Sans', sans-serif`;
    g.fillText(l, w / 2, lh * (i + 1));
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function sign(lines, w, h, opts) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: textTex(lines, opts), roughness: 0.8 }));
}

// ---------- sky, sun, moon, stars ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = clamp(vp.y*1.6+0.2,0.0,1.0); gl_FragColor = vec4(mix(bot,top,h),1.0);\n#include <colorspace_fragment>\n}'
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMat);
sky.renderOrder = -1; scene.add(sky);
const starGeo = new THREE.BufferGeometry();
{ const r = rng(7), p = []; for (let i = 0; i < 1200; i++) { const th = r() * Math.PI * 2, ph = Math.acos(r() * 0.95); p.push(1200 * Math.sin(ph) * Math.cos(th), 1200 * Math.cos(ph), 1200 * Math.sin(ph) * Math.sin(th)); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false }));
scene.add(stars);
const moon = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false }));
scene.add(moon);
const sunDisk = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffb35c, fog: false }));
scene.add(sunDisk);

const hemi = new THREE.HemisphereLight(0xffffff, 0x7aa860, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog(0xcfeaff, 80, 420);

const winMat = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, emissive: 0xffc35a, emissiveIntensity: 0, roughness: 0.3 });
const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffd27a, emissiveIntensity: 0, roughness: 0.4 });

const TOD = {
  day: { top: 0x2f8cff, bot: 0xbfe8ff, hs: 0xffffff, hg: 0x86b56a, hi: 1.5, sc: 0xfff2dc, si: 2.7, fog: 0xcfeaff, win: 0, sunOffset: [40, 70, 30] },
  morning: { top: 0x4aa6ff, bot: 0xffe2c4, hs: 0xfff3e0, hg: 0x86b56a, hi: 1.5, sc: 0xffe0b8, si: 2.6, fog: 0xffe8d4, win: 0, sunOffset: [-50, 45, 40] },
  sunset: { top: 0x4a3a8f, bot: 0xff8a50, hs: 0xffc0a0, hg: 0x6a5a50, hi: 1.05, sc: 0xff9a4a, si: 2.2, fog: 0xf7a27a, win: 0.8, sunOffset: [-80, 18, -60] },
  night: { top: 0x070d2e, bot: 0x2b3f8f, hs: 0x8fa0e0, hg: 0x2a3050, hi: 1.05, sc: 0xb8c8ff, si: 1.4, fog: 0x18204a, win: 1.4, sunOffset: [30, 60, -40] },
  interior: { top: 0x2f8cff, bot: 0xbfe8ff, hs: 0xfff6e8, hg: 0x8a7a66, hi: 1.7, sc: 0xfff2dc, si: 1.6, fog: 0xcfeaff, win: 0, sunOffset: [10, 30, 25] },
};
function setTOD(name, focus) {
  const o = TOD[name];
  skyMat.uniforms.top.value.set(o.top); skyMat.uniforms.bot.value.set(o.bot);
  hemi.color.set(o.hs); hemi.groundColor.set(o.hg); hemi.intensity = o.hi;
  sun.color.set(o.sc); sun.intensity = o.si;
  scene.fog.color.set(o.fog);
  winMat.emissiveIntensity = o.win; lampMat.emissiveIntensity = o.win;
  sun.target.position.copy(focus);
  sun.position.copy(focus).add(V(o.sunOffset));
  stars.visible = name === 'night'; moon.visible = name === 'night'; sunDisk.visible = name === 'sunset';
}

// ---------- faces ----------
const faceCache = {};
function faceTex(expr, skin, extra = {}) {
  const key = expr + skin + JSON.stringify(extra);
  if (faceCache[key]) return faceCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = skin; g.fillRect(0, 0, 128, 128);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ink = '#1d1d1d';
  const eye = (x, y, r) => { g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, r * 0.75, r, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.22, y - r * 0.38, r * 0.3, 0, 7); g.fill(); };
  const line = (pts, w = 6) => { g.strokeStyle = ink; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const arc = (x, y, r, a0, a1, w = 6) => { g.strokeStyle = ink; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); };
  const cheeks = () => { g.fillStyle = 'rgba(255,90,90,0.55)'; g.beginPath(); g.arc(30, 80, 11, 0, 7); g.fill(); g.beginPath(); g.arc(98, 80, 11, 0, 7); g.fill(); };
  switch (expr) {
    case 'smile': eye(44, 56, 9); eye(84, 56, 9); arc(64, 72, 20, 0.2 * Math.PI, 0.8 * Math.PI); break;
    case 'grin':
      eye(44, 54, 9); eye(84, 54, 9);
      g.fillStyle = ink; g.beginPath(); g.moveTo(40, 78); g.quadraticCurveTo(64, 112, 88, 78); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(46, 79, 36, 7); break;
    case 'shock':
      g.fillStyle = '#fff'; g.beginPath(); g.arc(44, 54, 13, 0, 7); g.fill(); g.beginPath(); g.arc(84, 54, 13, 0, 7); g.fill();
      g.fillStyle = ink; g.beginPath(); g.arc(44, 54, 6, 0, 7); g.fill(); g.beginPath(); g.arc(84, 54, 6, 0, 7); g.fill();
      g.beginPath(); g.ellipse(64, 92, 10, 14, 0, 0, 7); g.fill(); break;
    case 'smug':
      line([32, 40, 54, 44]); line([74, 36, 96, 42]);
      eye(44, 58, 8); eye(84, 58, 8);
      g.fillStyle = skin; g.fillRect(32, 46, 26, 9); g.fillRect(72, 46, 26, 9);
      line([34, 54, 56, 54], 5); line([72, 54, 94, 54], 5);
      line([50, 86, 66, 88, 84, 78]); break;
    case 'strain':
      line([34, 48, 50, 56, 34, 64], 6); line([94, 48, 78, 56, 94, 64], 6);
      cheeks(); cheeks();
      line([42, 90, 50, 86, 58, 92, 66, 86, 74, 92, 82, 86, 88, 90], 5);
      g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(104, 20); g.quadraticCurveTo(114, 36, 104, 42); g.quadraticCurveTo(94, 36, 104, 20); g.fill(); break;
    case 'yell':
      line([30, 38, 54, 48]); line([98, 38, 74, 48]);
      eye(44, 58, 8); eye(84, 58, 8);
      g.fillStyle = ink; g.beginPath(); g.ellipse(64, 92, 18, 13, 0, 0, 7); g.fill();
      g.fillStyle = '#e84a5f'; g.beginPath(); g.ellipse(64, 98, 10, 5, 0, 0, 7); g.fill(); break;
    case 'eat':
      arc(44, 58, 9, Math.PI * 1.1, Math.PI * 1.9); arc(84, 58, 9, Math.PI * 1.1, Math.PI * 1.9);
      g.fillStyle = ink; g.beginPath(); g.ellipse(64, 88, 8, 6, 0, 0, 7); g.fill(); cheeks(); break;
    case 'nervous':
      eye(44, 56, 8); eye(84, 56, 8);
      line([40, 90, 50, 86, 60, 90, 70, 86, 80, 90, 88, 87], 5);
      g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(104, 24); g.quadraticCurveTo(114, 40, 104, 46); g.quadraticCurveTo(94, 40, 104, 24); g.fill(); break;
    case 'happy':
      arc(44, 60, 9, Math.PI * 1.1, Math.PI * 1.9); arc(84, 60, 9, Math.PI * 1.1, Math.PI * 1.9);
      g.fillStyle = ink; g.beginPath(); g.moveTo(42, 78); g.quadraticCurveTo(64, 108, 86, 78); g.closePath(); g.fill(); cheeks(); break;
    case 'deadpan':
      eye(44, 58, 8); eye(84, 58, 8);
      g.fillStyle = skin; g.fillRect(32, 44, 26, 12); g.fillRect(72, 44, 26, 12);
      line([34, 54, 56, 54], 5); line([72, 54, 94, 54], 5);
      line([50, 88, 78, 88], 5); break;
    case 'sleep':
      arc(44, 56, 9, 0.1 * Math.PI, 0.9 * Math.PI); arc(84, 56, 9, 0.1 * Math.PI, 0.9 * Math.PI);
      g.fillStyle = ink; g.beginPath(); g.ellipse(64, 88, 6, 7, 0, 0, 7); g.fill(); break;
  }
  if (extra.mustache) { g.fillStyle = '#3a2a1a'; g.beginPath(); g.ellipse(52, 76, 14, 6, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(76, 76, 14, 6, 0.2, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  faceCache[key] = t; return t;
}

// ---------- characters ----------
const chars = [];
function makeChar(o = {}) {
  const skin = o.skin || '#f3c79f', shirt = o.shirt || '#3a7bd5', pants = o.pants || '#2c2f4a';
  const g = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.8; g.add(hips);
  const legL = new THREE.Group(); legL.position.set(-0.19, 0, 0); hips.add(legL);
  const legR = new THREE.Group(); legR.position.set(0.19, 0, 0); hips.add(legR);
  box(0.36, 0.8, 0.4, pants, 0, -0.4, 0, legL); box(0.36, 0.8, 0.4, pants, 0, -0.4, 0, legR);
  box(0.38, 0.12, 0.46, o.shoes || '#2a2a2a', 0, -0.76, 0.03, legL); box(0.38, 0.12, 0.46, o.shoes || '#2a2a2a', 0, -0.76, 0.03, legR);
  box(0.8, 0.82, 0.42, shirt, 0, 0.41, 0, hips);
  if (o.sash) { const s = box(0.14, 0.95, 0.44, o.sash, 0, 0.42, 0.005, hips); s.rotation.z = 0.7; }
  if (o.stripe) box(0.82, 0.12, 0.44, o.stripe, 0, 0.5, 0, hips);
  const armL = new THREE.Group(); armL.position.set(-0.54, 0.74, 0); hips.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.54, 0.74, 0); hips.add(armR);
  for (const a of [armL, armR]) { box(0.28, 0.5, 0.32, o.sleeve || shirt, 0, -0.2, 0, a); box(0.26, 0.3, 0.3, skin, 0, -0.6, 0, a); }
  const headG = new THREE.Group(); headG.position.y = 1.08; hips.add(headG);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(o.expr || 'smile', skin, o.faceExtra), roughness: 0.6 });
  const sk = mat(skin);
  const headTopColor = o.hair && o.hairStyle !== 'bald' ? mat(o.hair) : sk;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), [sk, sk, headTopColor, sk, faceMat, sk]);
  head.castShadow = true; headG.add(head);
  if (o.hair) {
    if (o.hairStyle === 'bald') { box(0.58, 0.2, 0.3, o.hair, 0, 0.0, -0.16, headG); }
    else {
      box(0.6, 0.16, 0.6, o.hair, 0, 0.3, -0.01, headG);
      box(0.6, 0.42, 0.14, o.hair, 0, 0.1, -0.25, headG);
      if (o.hairStyle === 'bun') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(o.hair)); b.position.set(0, 0.42, -0.18); headG.add(b); }
      if (o.hairStyle === 'spiky') for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 4), mat(o.hair)); c.position.set(-0.22 + i * 0.11, 0.46, 0.05 - (i % 2) * 0.1); headG.add(c); }
    }
  }
  if (o.glasses) { const gm = '#1d1d1d'; box(0.18, 0.12, 0.02, gm, -0.12, 0.05, 0.28, headG); box(0.18, 0.12, 0.02, gm, 0.12, 0.05, 0.28, headG); }
  if (o.hat === 'cap') { box(0.6, 0.18, 0.6, o.hatColor || '#e23b3b', 0, 0.34, 0, headG); box(0.5, 0.05, 0.32, o.hatColor || '#e23b3b', 0, 0.27, 0.4, headG); }
  if (o.hat === 'tophat') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 16), mat('#1b1b22')); c.position.y = 0.55; headG.add(c); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), mat('#1b1b22')); br.position.y = 0.3; headG.add(br); box(0.53, 0.08, 0.53, '#c0392b', 0, 0.36, 0, headG); }
  if (o.hat === 'band') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 14), mat('#f4f1e8')); c.position.y = 0.52; headG.add(c); const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat('#f1c40f')); p.position.y = 0.85; headG.add(p); }
  if (o.hat === 'chef') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.4, 14), mat('#ffffff')); c.position.y = 0.5; headG.add(c); }
  const extras = {};
  if (o.instrument === 'drum') { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.4, 16), mat('#e9e2d0')); d.rotation.x = Math.PI / 2; d.position.set(0, 0.25, 0.45); hips.add(d); box(0.78, 0.1, 0.1, '#c0392b', 0, 0.42, 0.45, hips); }
  if (o.instrument === 'trumpet') { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.7, 12, 1, true), mat('#f1c40f', { metalness: 0.6, roughness: 0.3 })); tr.rotation.x = -Math.PI / 2; tr.position.set(0, -0.62, 0.35); armR.add(tr); extras.trumpet = tr; }
  if (o.instrument === 'tuba') { const tb = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.1, 8, 20), mat('#f1c40f', { metalness: 0.6, roughness: 0.3 })); tb.position.set(0, 0.5, 0.3); hips.add(tb); const bell = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 14, 1, true), mat('#f1c40f', { metalness: 0.6, roughness: 0.3 })); bell.position.set(0.3, 1.0, 0.3); hips.add(bell); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  scene.add(g);
  const c = {
    g, hips, legL, legR, armL, armR, headG, faceMat, skin, faceExtra: o.faceExtra, extras, expr: o.expr || 'smile',
    setExpr(e) { if (e !== this.expr) { this.expr = e; this.faceMat.map = faceTex(e, this.skin, this.faceExtra); this.faceMat.needsUpdate = true; } },
    reset() { this.g.visible = false; this.g.rotation.set(0, 0, 0); this.g.scale.setScalar(1); this.hips.position.y = 0.8; this.hips.rotation.set(0, 0, 0); for (const p of [this.legL, this.legR, this.armL, this.armR, this.headG]) p.rotation.set(0, 0, 0); },
    at(x, y, z, ry = 0) { this.g.visible = true; this.g.position.set(x, y, z); this.g.rotation.y = ry; return this; },
  };
  chars.push(c); return c;
}
// poses
function walk(c, ph, amt = 0.6) { c.legL.rotation.x = Math.sin(ph) * amt; c.legR.rotation.x = -Math.sin(ph) * amt; c.armL.rotation.x = -Math.sin(ph) * amt; c.armR.rotation.x = Math.sin(ph) * amt; c.hips.position.y = 0.8 + Math.abs(Math.cos(ph)) * 0.05; }
function floaty(c, t, flail = 1) { c.legL.rotation.x = 0.35 + Math.sin(t * 3.1) * 0.3; c.legR.rotation.x = 0.35 - Math.sin(t * 3.1) * 0.3; c.armL.rotation.z = -1.9 - Math.sin(t * 4 + 1) * 0.5 * flail; c.armR.rotation.z = 1.9 + Math.sin(t * 4) * 0.5 * flail; }
function armsUp(c, t, wave = 1) { c.armL.rotation.z = -2.6 + Math.sin(t * 9) * 0.25 * wave; c.armR.rotation.z = 2.6 - Math.sin(t * 9 + 1) * 0.25 * wave; }
function sit(c) { c.legL.rotation.x = -Math.PI / 2; c.legR.rotation.x = -Math.PI / 2; c.hips.position.y = 0.45; }
function eat(c, t) { c.armR.rotation.x = -1.5 + Math.sin(t * 7) * 0.45; c.armL.rotation.x = -0.6; }
function crossArms(c) { c.armL.rotation.set(-1.35, 0, 0.75); c.armR.rotation.set(-1.35, 0, -0.75); }
function fist(c, t) { c.armR.rotation.z = 2.7; c.armR.rotation.x = Math.sin(t * 14) * 0.35; c.armL.rotation.z = -0.4; }
function lookUp(c, a = 0.6) { c.headG.rotation.x = -a; }

// ---------- pools: puffs, rings, cans, pigeons ----------
const puffs = []; for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshStandardMaterial({ color: 0xc3e88a, transparent: true, roughness: 1, flatShading: true, depthWrite: false })); scene.add(m); puffs.push(m); }
const rings = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 8, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); scene.add(m); rings.push(m); }
const canGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.36, 14);
const canMats = ['#e53935', '#43a047', '#1e88e5', '#fdd835'].map(c => mat(c, { metalness: 0.4, roughness: 0.35 }));
const cans = []; for (let i = 0; i < 120; i++) { const m = new THREE.Mesh(canGeo, canMats[i % 4]); m.castShadow = true; scene.add(m); cans.push(m); }
const pigeons = []; for (let i = 0; i < 8; i++) { const p = new THREE.Group(); box(0.35, 0.25, 0.55, '#8b93a1', 0, 0, 0, p); box(0.2, 0.2, 0.2, '#6d7480', 0, 0.15, 0.32, p); box(0.06, 0.05, 0.12, '#f39c12', 0, 0.12, 0.47, p); const wl = new THREE.Group(); wl.position.set(-0.17, 0.08, 0); box(0.5, 0.04, 0.3, '#9aa2b0', -0.25, 0, 0, wl); p.add(wl); const wr = new THREE.Group(); wr.position.set(0.17, 0.08, 0); box(0.5, 0.04, 0.3, '#9aa2b0', 0.25, 0, 0, wr); p.add(wr); p.userData = { wl, wr }; scene.add(p); pigeons.push(p); }
let puffI = 0, ringI = 0, canI = 0, pigI = 0;
function puff(x, y, z, age, size = 1, color = 0xc3e88a, n = 5, life = 1.1) {
  if (age < 0 || age > life) return;
  const u = age / life;
  for (let k = 0; k < n && puffI < puffs.length; k++) {
    const m = puffs[puffI++]; const a = k * 2.399 + x * 0.37;
    m.visible = true; m.material.color.set(color); m.material.opacity = 0.85 * (1 - u);
    const r = (0.25 + u * 0.9) * size;
    m.position.set(x + Math.cos(a) * r * 0.9, y + Math.sin(k * 1.7) * 0.25 * size - u * 0.3 * size, z + Math.sin(a) * r * 0.9);
    m.scale.setScalar((0.35 + u * 0.9) * size);
  }
}
function ring(x, y, z, age, size = 1, life = 0.7) {
  if (age < 0 || age > life || ringI >= rings.length) return;
  const u = age / life, m = rings[ringI++];
  m.visible = true; m.position.set(x, y, z); m.lookAt(camera.position); m.scale.setScalar(size * (0.3 + u * 2.2)); m.material.opacity = 0.9 * (1 - u);
}
function can(x, y, z, rx = 0, rz = 0) { if (canI >= cans.length) return; const m = cans[canI++]; m.visible = true; m.position.set(x, y, z); m.rotation.set(rx, 0, rz); }
function pigeon(x, y, z, ry, t, flap = 1) { if (pigI >= pigeons.length) return; const p = pigeons[pigI++]; p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); const f = Math.sin(t * 22) * 0.8 * flap; p.userData.wl.rotation.z = f; p.userData.wr.rotation.z = -f; }

// ---------- confetti ----------
const confN = 500;
const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 0.12), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), confN);
{ const r = rng(3), cols = ['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2', '#c77dff', '#ffffff']; const col = new THREE.Color(); for (let i = 0; i < confN; i++) { col.set(cols[Math.floor(r() * cols.length)]); confetti.setColorAt(i, col); } }
scene.add(confetti);
const confSeed = []; { const r = rng(11); for (let i = 0; i < confN; i++) confSeed.push([r(), r(), r(), r()]); }
const dummy = new THREE.Object3D();
function drawConfetti(t, cx, cz, spread, top) {
  confetti.visible = true;
  for (let i = 0; i < confN; i++) {
    const [a, b, c, d] = confSeed[i];
    const y = top - ((t * (1.2 + c) + d * 20) % 16);
    dummy.position.set(cx + (a - 0.5) * spread + Math.sin(t * 2 + i) * 0.4, y, cz + (b - 0.5) * spread);
    dummy.rotation.set(t * 3 + i, t * 2 + i * 0.3, 0); dummy.updateMatrix();
    confetti.setMatrixAt(i, dummy.matrix);
  }
  confetti.instanceMatrix.needsUpdate = true;
}

// ---------- town ----------
const town = new THREE.Group(); scene.add(town);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), mat('#7cc35a')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; town.add(ground);
const plaza = new THREE.Mesh(new THREE.CircleGeometry(15, 48), mat('#d9cdb8')); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; plaza.receiveShadow = true; town.add(plaza);
{ const ringPath = new THREE.Mesh(new THREE.RingGeometry(15, 19, 48), mat('#8e8e96')); ringPath.rotation.x = -Math.PI / 2; ringPath.position.y = 0.015; ringPath.receiveShadow = true; town.add(ringPath); }
const street = new THREE.Mesh(new THREE.PlaneGeometry(8, 120), mat('#8e8e96')); street.rotation.x = -Math.PI / 2; street.position.set(0, 0.016, 78); street.receiveShadow = true; town.add(street);
for (let z = 22; z < 136; z += 6) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 2.4), mat('#f5f0dc')); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.02, z); town.add(s); }
for (const x of [-5.2, 5.2]) { const sw = box(2.4, 0.15, 120, '#cfc8bb', x, 0.075, 78, town); sw.castShadow = false; }

const houseColors = ['#f4a259', '#5b8def', '#ef6f6c', '#9b5de5', '#00bbf9', '#f15bb5', '#fee440', '#00f5d4', '#ff8c42', '#6bcB77', '#4d96ff', '#ff6b6b'];
const roofColors = ['#8d3b2c', '#3d405b', '#6b2737', '#2b2d42', '#5c3d2e'];
function makeHouse(ci, ri, wid = 6, hei = 5, dep = 6, fridge = true) {
  const h = new THREE.Group();
  box(wid, hei, dep, houseColors[ci % houseColors.length], 0, hei / 2, 0, h);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(wid * 0.78, 2.8, 4), mat(roofColors[ri % roofColors.length], { flatShading: true }));
  roof.rotation.y = Math.PI / 4; roof.scale.z = dep / wid; roof.position.y = hei + 1.4; roof.castShadow = true; h.add(roof);
  box(1.2, 2.1, 0.12, '#5a3a22', 0, 1.05, dep / 2 + 0.03, h);
  box(0.12, 0.12, 0.08, '#f1c40f', 0.4, 1.05, dep / 2 + 0.1, h);
  for (const [x, y] of [[-1.8, 1.6], [1.8, 1.6], [-1.8, 3.6], [1.8, 3.6], [0, 3.6]]) { box(1.0, 1.0, 0.1, winMat, x, y, dep / 2 + 0.04, h); box(1.16, 0.12, 0.14, '#ffffff', x, y - 0.56, dep / 2 + 0.06, h); }
  box(0.7, 1.4, 0.7, '#7a6f66', wid * 0.25, hei + 1.6, -dep * 0.15, h);
  if (fridge) {
    const f = new THREE.Group(); f.position.set(1.25, 0, dep / 2 + 0.55);
    box(0.95, 1.8, 0.8, '#e53935', 0, 0.9, 0, f);
    box(0.06, 0.6, 0.06, '#dddddd', 0.36, 1.1, 0.43, f);
    const s = sign(['SODA'], 0.8, 0.35, { w: 256, h: 112, bg: '#ffffff', fg: '#e53935', size: 70 }); s.position.set(0, 1.5, 0.41); f.add(s);
    h.add(f); h.userData.fridge = f;
  }
  h.userData.hei = hei;
  return h;
}
const houses = [];
for (let i = 0; i < 12; i++) {
  const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
  if (Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) > 0) continue; // gap for main street (south)
  const hs = makeHouse(i, i, 6.5, 5 + (i % 3), 6);
  const r = 26; hs.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
  hs.lookAt(0, 0, 0); town.add(hs); houses.push(hs);
}
const streetHouses = [];
for (let k = 0; k < 9; k++) {
  for (const side of [-1, 1]) {
    const hs = makeHouse(k * 2 + (side > 0 ? 1 : 0) + 3, k + (side > 0 ? 2 : 0), 6, 5 + ((k + side) % 2), 6);
    hs.position.set(side * 11, 0, 30 + k * 11); hs.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; town.add(hs); streetHouses.push(hs);
  }
}
// clock tower (north of plaza)
const tower = new THREE.Group(); tower.position.set(0, 0, -30); town.add(tower);
box(5, 20, 5, '#e8d5b0', 0, 10, 0, tower); box(5.6, 0.6, 5.6, '#b5651d', 0, 20.3, 0, tower);
{ const r = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6, 4), mat('#8d3b2c', { flatShading: true })); r.rotation.y = Math.PI / 4; r.position.y = 23.6; r.castShadow = true; tower.add(r); }
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 10; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#333'; g.fillRect(128 + Math.sin(a) * 100 - 5, 128 - Math.cos(a) * 100 - 5, 10, 10); } g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); g.beginPath(); g.moveTo(128, 128); g.lineTo(180, 128); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.Mesh(new THREE.CircleGeometry(1.9, 32), new THREE.MeshStandardMaterial({ map: t, emissive: 0xfff2c0, emissiveMap: t, emissiveIntensity: 0.15 })); f.position.set(0, 16.5, 2.52); tower.add(f); }
// trees
{ const r = rng(5); for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 90; const x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 16 && z > 15) continue; const tr = new THREE.Group(); box(0.5, 2, 0.5, '#7a4e2d', 0, 1, 0, tr); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8 + r(), 0), mat(['#3f9b4a', '#4caf50', '#2e8b57'][i % 3], { flatShading: true })); f.position.y = 3.3; f.castShadow = true; tr.add(f); tr.position.set(x, 0, z); town.add(tr); } }
// lamps around plaza
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const lp = new THREE.Group(); box(0.2, 4, 0.2, '#333333', 0, 2, 0, lp); box(0.6, 0.6, 0.6, lampMat, 0, 4.2, 0, lp); lp.position.set(Math.sin(a) * 15.5, 0, Math.cos(a) * 15.5); town.add(lp); }
// fountain
const fountain = new THREE.Group();
{ const fo = fountain; const b = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 0.8, 24), mat('#b8b2a6')); b.position.y = 0.4; b.castShadow = b.receiveShadow = true; fo.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.1, 24), mat('#5fb8ff', { roughness: 0.2 })); w.position.y = 0.78; fo.add(w); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 2.2, 12), mat('#b8b2a6')); p.position.y = 1.4; fo.add(p); fo.position.set(0, 0, 0); town.add(fo); }
// clouds
const clouds = [];
{ const r = rng(9); for (let i = 0; i < 40; i++) { const cg = new THREE.Group(); const n = 5 + Math.floor(r() * 4); for (let k = 0; k < n; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + r() * 2.5, 1), mat('#ffffff', { flatShading: true, roughness: 1 })); s.position.set((k - n / 2) * 2.6 + r(), r() * 1.5, r() * 2); cg.add(s); } const a = r() * Math.PI * 2, d = 20 + r() * 150; cg.position.set(Math.sin(a) * d, 45 + r() * 45, Math.cos(a) * d); scene.add(cg); clouds.push(cg); } }

// ---------- festival props ----------
const fest = new THREE.Group(); town.add(fest);
{ for (const x of [-7, 7]) box(0.3, 7, 0.3, '#6d4c41', x, 3.5, -10, fest);
  const ban = sign(['HAPPY 100TH BIRTHDAY!'], 13, 1.8, { w: 1300, h: 180, bg: '#ffd166', fg: '#c1121f', size: 110, border: '#c1121f' }); ban.position.set(0, 6.2, -10); fest.add(ban);
  const flagCols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 18; i++) { const u = i / 17; const fl = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 3), mat(flagCols[i % 4])); fl.rotation.x = Math.PI; const ang = k * 1.05 + 0.5; const R = 15; fl.position.set(Math.sin(ang) * R * (1 - u) + Math.sin(ang + 2.1) * R * u, 6.8 - Math.sin(u * Math.PI) * 1.6, Math.cos(ang) * R * (1 - u) + Math.cos(ang + 2.1) * R * u); fest.add(fl); }
}
// tables with bowls
const tables = new THREE.Group(); town.add(tables);
const bowlPos = [];
for (const tz of [-3, 1, 5]) { box(20, 0.25, 1.8, '#a0522d', 0, 1.1, tz, tables); for (const x of [-9, 9]) { box(0.25, 1.1, 0.25, '#6d3b1f', x, 0.55, tz - 0.7, tables); box(0.25, 1.1, 0.25, '#6d3b1f', x, 0.55, tz + 0.7, tables); } for (let i = 0; i < 26; i++) for (const s of [-0.45, 0.45]) bowlPos.push([-9.5 + i * 0.76, 1.32, tz + s]); }
const bowls = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.18, 0.2, 12), mat('#ffffff'), bowlPos.length);
const chili = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 12), mat('#9e2a12', { roughness: 0.5 }), bowlPos.length);
bowlPos.forEach((p, i) => { dummy.position.set(p[0], p[1], p[2]); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); bowls.setMatrixAt(i, dummy.matrix); dummy.position.y += 0.1; dummy.updateMatrix(); chili.setMatrixAt(i, dummy.matrix); });
bowls.castShadow = true; tables.add(bowls); tables.add(chili);
// giant pot
const pot = new THREE.Group(); pot.position.set(0, 0, -7.5); town.add(pot);
{ const p = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.5, 2.2, 24), mat('#333338', { metalness: 0.5, roughness: 0.4 })); p.position.y = 1.1; p.castShadow = true; pot.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.1, 24), mat('#a52a12', { roughness: 0.4 })); c.position.y = 2.16; pot.add(c); const sp = box(0.12, 3, 0.12, '#8d6e63', 0.5, 2.6, 0, pot); sp.rotation.z = -0.4; pot.userData.spoon = sp; }
// rule sign
const ruleSign = new THREE.Group(); ruleSign.position.set(-8, 0, 8); ruleSign.rotation.y = 0.5; town.add(ruleSign);
{ box(0.3, 3.2, 0.3, '#6d4c41', -1.6, 1.6, 0, ruleSign); box(0.3, 3.2, 0.3, '#6d4c41', 1.6, 1.6, 0, ruleSign); const s = sign(['TOWN RULE', 'NEVER EAT THE', "MAYOR'S CHILI"], 4.2, 2.6, { w: 840, h: 520, bg: '#fff3d6', fg: '#b3001b', size: [90, 92, 92], border: '#b3001b' }); s.position.set(0, 3.2, 0.2); ruleSign.add(s); box(4.4, 2.8, 0.15, '#6d4c41', 0, 3.2, 0.05, ruleSign); }
// soda pile (night)
const sodaPile = new THREE.Group(); sodaPile.position.set(3, 0, 6); town.add(sodaPile);
{ const r = rng(21); for (let i = 0; i < 6; i++) { const f = box(0.95, 1.8, 0.8, '#e53935', -2 + (i % 3) * 1.1, 0.9 + Math.floor(i / 3) * 1.85, -0.5, sodaPile); f.rotation.y = (r() - 0.5) * 0.3; }
  const pileGeo = canGeo; const n = 260; const im = new THREE.InstancedMesh(pileGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.4 }), n); const col = new THREE.Color(); const cc = ['#e53935', '#43a047', '#1e88e5', '#fdd835'];
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 3; const hgt = Math.max(0, 1.6 - d * 0.5) * r(); dummy.position.set(Math.cos(a) * d + 0.5, 0.18 + hgt, Math.sin(a) * d + 1); dummy.rotation.set(r() * 3, r() * 3, r() * 3); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.set(cc[i % 4]); im.setColorAt(i, col); }
  im.castShadow = true; sodaPile.add(im); }
// LEO DAY banner (parade)
const leoBanner = new THREE.Group(); leoBanner.position.set(0, 0, 70); town.add(leoBanner);
{ for (const x of [-4.6, 4.6]) box(0.3, 7, 0.3, '#6d4c41', x, 3.5, 0, leoBanner); const s = sign(['LEO DAY!'], 8.6, 1.8, { w: 860, h: 180, bg: '#06d6a0', fg: '#ffffff', size: 120 }); s.position.set(0, 6.2, 0); leoBanner.add(s); }

// ---------- interior sets ----------
const bedroom = new THREE.Group(); bedroom.position.set(-400, 0, 0); scene.add(bedroom);
{ box(12, 0.2, 10, '#c49a6c', 0, -0.1, 0, bedroom); box(12, 8, 0.3, '#a8d8ea', 0, 4, -5, bedroom); box(0.3, 8, 10, '#a8d8ea', -6, 4, 0, bedroom); box(0.3, 8, 10, '#a8d8ea', 6, 4, 0, bedroom);
  box(2.4, 2, 0.1, winMat, 2.5, 4.5, -4.8, bedroom); box(2.6, 0.15, 0.2, '#ffffff', 2.5, 3.45, -4.75, bedroom);
  box(3.2, 0.8, 5.4, '#7b4b2a', -1, 0.4, -1.8, bedroom); box(3.0, 0.4, 5.2, '#ffffff', -1, 1.0, -1.8, bedroom); box(1.6, 1.4, 0.3, '#7b4b2a', -1, 1.1, -4.5, bedroom); box(1.2, 0.3, 0.7, '#ffffff', -1, 1.35, -3.9, bedroom);
  box(1.2, 1.2, 1.2, '#8d6e63', 2.2, 0.6, -3.6, bedroom); box(0.4, 0.6, 0.4, '#ffd166', 2.2, 1.5, -3.6, bedroom);
  for (const x of [-1.5, -0.5]) { box(0.6, 0.5, 0.6, '#2b2b2b', x, 0.25, 1.6, bedroom); const s = sign(['50 LB'], 0.5, 0.3, { w: 160, h: 96, bg: '#2b2b2b', fg: '#ffffff', size: 54 }); s.position.set(x, 0.3, 1.91); bedroom.add(s); }
}
const chains = [box(0.08, 1, 0.08, '#9e9e9e', 0, 0, 0, bedroom), box(0.08, 1, 0.08, '#9e9e9e', 0, 0, 0, bedroom)];
const library = new THREE.Group(); library.position.set(400, 0, 0); scene.add(library);
{ box(14, 0.2, 12, '#8d6e63', 0, -0.1, 0, library); box(14, 10, 0.3, '#f3e5c8', 0, 5, -6, library); box(0.3, 10, 12, '#f3e5c8', -7, 5, 0, library); box(0.3, 10, 12, '#f3e5c8', 7, 5, 0, library);
  const ceil = box(14, 0.3, 12, '#efe3cf', 0, 10, 0, library); ceil.castShadow = false;
  const bookCols = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#f39c12', '#16a085', '#d35400'];
  const r = rng(31);
  for (const sx of [-4.5, 0, 4.5]) { box(4, 7, 1, '#6d4c41', sx, 3.5, -5.3, library); for (let row = 0; row < 5; row++) { box(3.8, 0.12, 0.9, '#5d4037', sx, 0.8 + row * 1.35, -5.2, library); let x = sx - 1.8; while (x < sx + 1.7) { const bw = 0.15 + r() * 0.12, bh = 0.7 + r() * 0.4; box(bw, bh, 0.6, bookCols[Math.floor(r() * bookCols.length)], x + bw / 2, 0.86 + row * 1.35 + bh / 2, -5.0, library); x += bw + 0.02; } } }
  const qs = sign(['QUIET PLEASE'], 4, 0.8, { w: 800, h: 160, bg: '#2e4057', fg: '#ffffff', size: 90 }); qs.position.set(0, 8.4, -5.8); library.add(qs);
  box(5, 1.1, 1.6, '#795548', 0, 0.55, 1.5, library);
}
// floating-in-sky helper: nothing extra needed (clouds already in sky)

// ---------- cast ----------
const leo = makeChar({ shirt: '#2f6fe0', sleeve: '#2f6fe0', pants: '#3b3b55', hair: '#5b3a1e', hat: 'cap', hatColor: '#e23b3b', expr: 'smug', shoes: '#ffffff' });
const leoPack = new THREE.Group(); leo.hips.add(leoPack); leoPack.position.set(0, 0.45, -0.55);
{ for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(canGeo, canMats[(i + j + k) % 4]); m.position.set(-0.45 + i * 0.3, -0.5 + j * 0.38, -k * 0.3); m.castShadow = true; leoPack.add(m); } box(1.3, 0.1, 0.1, '#5d4037', 0, 0.35, 0.28, leoPack); box(1.3, 0.1, 0.1, '#5d4037', 0, -0.25, 0.28, leoPack); }
const grandma = makeChar({ shirt: '#8b4fc7', pants: '#5a3d7a', hair: '#ececec', hairStyle: 'bun', glasses: true, expr: 'yell', skin: '#f1c7a0' });
const grandpa = makeChar({ shirt: '#7fa6c9', pants: '#7fa6c9', stripe: '#ffffff', hair: '#dddddd', hairStyle: 'bald', glasses: true, expr: 'sleep', skin: '#efc39c' });
const mayor = makeChar({ shirt: '#2d2d3a', pants: '#1f1f28', sash: '#c0392b', hat: 'tophat', expr: 'grin', faceExtra: { mustache: true }, skin: '#f0c08f' });
const beansGuy = makeChar({ shirt: '#e8a33a', pants: '#45628a', hair: '#222222', expr: 'eat', skin: '#c68642' });
const burpGuy = makeChar({ shirt: '#3fb06b', pants: '#2c3e50', hair: '#c47a2c', hairStyle: 'spiky', expr: 'nervous', skin: '#f3c79f' });
const band = ['drum', 'trumpet', 'tuba', 'trumpet'].map((ins, i) => makeChar({ shirt: '#c0392b', pants: '#f4f1e8', sleeve: '#c0392b', stripe: '#f1c40f', hat: 'band', instrument: ins, expr: 'happy', skin: ['#f3c79f', '#8d5524', '#e0ac69', '#c68642'][i] }));
const librarians = [0, 1, 2, 3].map(i => makeChar({ shirt: ['#6d597a', '#355070', '#b56576', '#457b9d'][i], pants: '#3d3d3d', hair: ['#3b2b20', '#b5651d', '#1d1d1d', '#d9c39a'][i], hairStyle: i % 2 ? 'bun' : 'short', glasses: i !== 1, expr: i === 0 ? 'smile' : 'deadpan', skin: ['#f3c79f', '#8d5524', '#e0ac69', '#f1c7a0'][i] }));
const crowd = [];
{ const r = rng(42); const skins = ['#f3c79f', '#e0ac69', '#c68642', '#8d5524', '#f1c27d', '#ffdbac']; const shirts = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5', '#00bbf9', '#fb8500', '#8ac926', '#ff595e']; const hairs = ['#1d1d1d', '#5b3a1e', '#b5651d', '#e6c27a', '#a52a2a', '#7f7f7f'];
  const exprs = ['smile', 'happy', 'grin', 'nervous', 'eat'];
  for (let i = 0; i < 40; i++) crowd.push(makeChar({ skin: skins[Math.floor(r() * 6)], shirt: shirts[Math.floor(r() * 10)], pants: ['#2c2f4a', '#3d5a80', '#4a4e69', '#6c584c'][Math.floor(r() * 4)], hair: hairs[Math.floor(r() * 6)], hairStyle: ['short', 'bun', 'spiky', 'short'][Math.floor(r() * 4)], hat: r() < 0.15 ? 'cap' : null, hatColor: shirts[Math.floor(r() * 10)], expr: exprs[Math.floor(r() * 5)] })); }
const crowdSeed = []; { const r = rng(77); for (let i = 0; i < 40; i++) crowdSeed.push([r(), r(), r(), r()]); }

// ---------- camera ----------
const look = new THREE.Vector3();
function cam(p0, p1, l0, l1, u, fov = 50, shake = 0, t = 0) {
  const e = ease(u);
  camera.position.lerpVectors(V(p0), V(p1), e);
  look.lerpVectors(V(l0), V(l1), e);
  if (shake) { camera.position.x += Math.sin(t * 61) * shake; camera.position.y += Math.sin(t * 47 + 1) * shake; }
  camera.fov = fov; camera.updateProjectionMatrix();
  camera.lookAt(look);
}

// ---------- shots ----------
const SHOTS = [
  // 1. establishing + first fart
  { s: 0, e: 3.0, f(lt, u, t) {
    setTOD('day', V([0, 0, 0]));
    cam([30, 32, 50], [4, 3.0, 13], [0, 2, 3], [0, 1.6, 6], u, 50);
    crowdIdle(t, 0, 24, 0, 7);
    const c = burpGuy; c.at(0, 0, 6, 0.4); c.setExpr(lt < 1.9 ? 'smile' : 'shock');
    const rise = ease((lt - 1.9) / 0.5) * 0.9; c.g.position.y = rise + (lt > 2.4 ? Math.sin(lt * 5) * 0.06 : 0);
    if (lt > 1.9) { floaty(c, t, 0.6); puff(0, 0.6, 5.6, lt - 1.9, 1.2); }
  } },
  // 2. beans guy on roof
  { s: 3.0, e: 6.11, f(lt, u, t) {
    const hs = houses[1]; const p = hs.position; const ry = hs.userData.hei + 2.35; const top = V([p.x, ry, p.z]);
    setTOD('day', top);
    const ang0 = Math.atan2(-p.x, -p.z); const c = beansGuy; c.at(p.x, ry + Math.sin(t * 2) * 0.08, p.z, ang0); sit(c); eat(c, t); c.setExpr(lt > 2.2 ? 'happy' : 'eat');
    const bc = cans[canI]; can(p.x + Math.cos(ang0) * 0.75, ry + 0.75, p.z - Math.sin(ang0) * 0.75, 0, 0); if (bc) { bc.material = mat('#d35400'); bc.scale.set(1.4, 1.2, 1.4); }
    if (lt > 1.6) puff(p.x, ry + 0.3, p.z, lt - 1.6, 0.9, 0xc3e88a, 4);
    const ang = ang0;
    cam([p.x + Math.sin(ang + 0.9) * 7, ry + 4.5, p.z + Math.cos(ang + 0.9) * 7], [p.x + Math.sin(ang + 0.35) * 5, ry + 3.0, p.z + Math.cos(ang + 0.35) * 5], [p.x, ry + 0.9, p.z], [p.x, ry + 1.0, p.z], u, 48);
  } },
  // 3. grandpa ankle weights
  { s: 6.11, e: 8.3, f(lt, u, t) {
    const o = bedroom.position; setTOD('interior', V([o.x, 1, o.z]));
    const c = grandpa; c.at(o.x - 1, 1.75 + Math.sin(t * 1.6) * 0.12, o.z + 1.0); c.g.rotation.x = -Math.PI / 2; c.setExpr('sleep');
    c.legL.rotation.x = 0.1; c.legR.rotation.x = 0.1;
    // chains from feet to weights
    for (let i = 0; i < 2; i++) { const x = o.x - 1.5 + i; const fy = c.g.position.y; chains[i].visible = true; chains[i].position.set(x - o.x, (fy + 0.5) / 2, 1.3); chains[i].scale.y = fy - 0.3; chains[i].rotation.x = -0.45; }
    cam([o.x + 4, 6, o.z + 7.5], [o.x + 2.8, 4.6, o.z + 5.8], [o.x - 1, 1.2, o.z + 0.2], [o.x - 1, 1.4, o.z + 0.3], u, 55);
    pigI = 0;
  } },
  // 4. librarians on the ceiling
  { s: 8.3, e: 10.41, f(lt, u, t) {
    const o = library.position; setTOD('interior', V([o.x, 2, o.z]));
    librarians.forEach((c, i) => { c.at(o.x - 4.5 + i * 3, 9.85, o.z - 1 + (i % 2) * 2, 0.3 - i * 0.2); c.g.rotation.z = Math.PI; c.legL.rotation.x = Math.sin(t * 2 + i) * 0.15; c.armR.rotation.x = -1.3; c.armL.rotation.x = -1.3; if (i === 1) { c.armR.rotation.x = -2.3; } });
    cam([o.x, 2.2, o.z + 7], [o.x, 2.4, o.z + 6], [o.x, 3, o.z - 4], [o.x, 9, o.z - 1], u, 60);
  } },
  // 5. burp brings you down
  { s: 10.41, e: 13.25, f(lt, u, t) {
    setTOD('day', V([0, 0, 10]));
    const c = burpGuy; const y = lt < 1.5 ? 3.2 + Math.sin(t * 2) * 0.15 : lerp(3.2, 0, ease((lt - 1.5) / 0.6));
    c.at(2, y, 10, -0.3); if (lt < 1.5) { floaty(c, t, 0.4); c.armR.rotation.set(-2.2, 0, 0); c.setExpr('nervous'); } else { c.setExpr('happy'); }
    if (lt < 1.4) { const m = cans[canI]; can(2.34, y + 2.05, 10.73, -0.6, 0); if (m) m.material = canMats[0]; }
    ring(2, y + 2.1, 10.4, lt - 1.4, 0.9);
    crowdIdle(t, 0, 10);
    cam([6, 3.5, 18], [5, 2.6, 16], [2, 3, 10], [2, 1.6, 10], u, 45);
  } },
  // 6. soda fridges dolly
  { s: 13.25, e: 15.86, f(lt, u, t) {
    setTOD('day', V([0, 0, 50]));
    cam([1.5, 3.0, 26], [1.5, 3.0, 66], [-7.5, 1.3, 36], [-7.5, 1.3, 76], u, 48);
    crowdStreet(t, 30, 80);
  } },
  // 7. the rule sign
  { s: 15.86, e: 18.11, f(lt, u, t) {
    setTOD('day', V([-8, 0, 8]));
    const p = ruleSign.position; const d = V([Math.sin(0.5), 0, Math.cos(0.5)]);
    cam([p.x + d.x * 11, 3.4, p.z + d.z * 11], [p.x + d.x * 7.2, 3.3, p.z + d.z * 7.2], [p.x, 2.3, p.z], [p.x, 2.4, p.z], u, 46);
  } },
  // 8. Leo intro
  { s: 18.11, e: 21.78, f(lt, u, t) {
    setTOD('day', V([0, 0, 40]));
    const c = leo; c.at(0, 0, 40, Math.PI); c.setExpr('smug'); crossArms(c);
    crowdFloatBack(t, 40);
    cam([0, 1.8, 33], [0, 1.9, 35.6], [0, 1.6, 40], [0, 1.9, 40], u, 44);
  } },
  // 9a. legend / 9b. holding it in
  { s: 21.78, e: 24.75, f(lt, u, t) {
    setTOD('day', V([0, 0, 40]));
    const c = leo; c.at(0, 0, 40, Math.PI);
    if (lt < 1.45) {
      c.setExpr('grin'); armsUp(c, t, 0.4);
      crowd.slice(0, 8).forEach((k, i) => { const a = -1.2 + i * 0.34; k.at(Math.sin(a) * 3.4, 0, 40 + Math.cos(a) * 3.4, Math.atan2(-Math.sin(a), -Math.cos(a))); armsUp(k, t + i, 1); k.g.position.y = Math.abs(Math.sin(t * 6 + i)) * 0.3; k.setExpr('happy'); });
      cam([0, 2.6, 33.5], [0, 2.4, 34], [0, 1.4, 40], [0, 1.5, 40], lt / 1.45, 46);
    } else {
      c.setExpr('strain'); c.armL.rotation.set(-0.3, 0, -0.2); c.armR.rotation.set(-0.3, 0, 0.2); c.legL.rotation.z = -0.08; c.legR.rotation.z = 0.08;
      cam([0, 1.95, 37.6], [0, 1.95, 38.1], [0, 1.9, 40], [0, 1.9, 40], (lt - 1.45) / 1.5, 40, 0.012, t);
    }
  } },
  // 10. 100th birthday, mayor cooks
  { s: 24.75, e: 27.99, f(lt, u, t) {
    setTOD('day', V([0, 0, -6]));
    fest.visible = true; pot.visible = true;
    const m = mayor; m.at(-2.9, 0, -6.4, 1.15); m.armR.rotation.set(-1.2 + Math.sin(t * 4) * 0.3, 0, 0); m.armL.rotation.z = -2.4; m.setExpr('grin');
    pot.userData.spoon.rotation.x = Math.sin(t * 4) * 0.4;
    for (let i = 0; i < 6; i++) puff(Math.sin(i * 2) * 0.9, 2.6 + ((lt * 0.8 + i * 0.3) % 1.6), -7.5 + Math.cos(i * 2) * 0.9, ((lt + i * 0.25) % 1.2), 0.7, 0xffffff, 1, 1.2);
    drawConfetti(t, 0, -6, 16, 12);
    crowdIdle(t, 2, 12, -2);
    cam([5, 5.5, 7], [2.5, 4.2, 1.5], [-1, 3.2, -8], [-1.5, 2.6, -7.5], u, 50);
  } },
  // 11. ten thousand bowls
  { s: 27.99, e: 29.41, f(lt, u, t) {
    setTOD('day', V([0, 0, 1])); fest.visible = true; tables.visible = true; pot.visible = true;
    cam([0, 6, 12], [0, 22, 9], [0, 1, 1], [0, 0, -1], u, 52);
  } },
  // 12. everybody ate
  { s: 29.41, e: 31.79, f(lt, u, t) {
    setTOD('day', V([0, 0, 1])); fest.visible = true; tables.visible = true; pot.visible = true;
    seatCrowd(t, true);
    grandma.at(-3.2, 0, 6.25, Math.PI); sit(grandma); eat(grandma, t + 1); grandma.setExpr('nervous');
    cam([-8, 3.2, 10], [-4, 2.8, 9], [0, 1.6, 2], [-1, 1.5, 3], u, 45);
  } },
  // 13. sunset, square drifting, band floats away
  { s: 31.79, e: 36.33, f(lt, u, t) {
    setTOD('sunset', V([0, 0, 0])); fest.visible = true; tables.visible = true; pot.visible = true;
    sunDisk.position.set(-700, 90, -900);
    crowd.forEach((k, i) => { const [a, b, c] = crowdSeed[i]; const st = a * 2.2; const h = Math.max(0, (lt - st)) * (1.6 + b * 1.4); k.at(-12 + (i % 10) * 2.6, h, -6 + Math.floor(i / 10) * 4 + c, (b - 0.5) * 1.2); k.setExpr(h > 0.2 ? (i % 3 ? 'shock' : 'happy') : 'nervous'); if (h > 0.05) floaty(k, t + i, 1); if (lt - st > 0 && lt - st < 1.1) puff(k.g.position.x, 0.5, k.g.position.z, lt - st, 0.8, 0xc3e88a, 3); });
    band.forEach((k, i) => { const h = 1 + lt * 2.2 + i * 0.3; k.at(-3 + i * 2, h, 9, 0.2); floaty(k, t + i, 0.2); if (i === 1 || i === 3) { k.armR.rotation.set(-1.5, 0, 0); } k.setExpr('happy'); });
    cam([0, 4, 26], [0, 10, 30], [0, 4, 0], [0, 10, 0], u, 55);
  } },
  // 14. grandma past the clock tower, pigeons
  { s: 36.33, e: 39.41, f(lt, u, t) {
    setTOD('sunset', V([0, 14, -30])); sunDisk.position.set(-700, 90, -900);
    const gx = lerp(-4, 3, lt / 3.1); const g = grandma; g.at(gx, 15.5 + Math.sin(t * 2) * 0.3, -25.8, 0.5); g.setExpr('yell'); fist(g, t); g.legL.rotation.x = 0.3; g.legR.rotation.x = 0.1;
    for (let i = 0; i < 5; i++) { const a = t * 1.6 + i * 1.25; pigeon(g.g.position.x + Math.cos(a) * 2.6, 16.5 + Math.sin(a * 1.3) * 1, -26.5 + Math.sin(a) * 2.6, -a, t + i); }
    camera.position.set(gx + 2.2, 15.6, -19.8); camera.fov = 50; camera.updateProjectionMatrix(); camera.lookAt(gx + 0.2, 16.4, -26);
  } },
  // 15a. town 100 ft up at midnight (low angle)
  { s: 39.41, e: 42.1, f(lt, u, t) {
    setTOD('night', V([0, 0, 0])); fest.visible = true; tables.visible = true; pot.visible = true;
    moon.position.set(150, 880, -420);
    crowd.forEach((k, i) => { const [a, b, c] = crowdSeed[i]; k.at(-9 + a * 18, 17 + b * 11, 4 + c * 10, a * 6); floaty(k, t + i, 0.6); k.setExpr(i % 2 ? 'shock' : 'nervous'); });
    band.forEach((k, i) => { k.at(-4.5 + i * 3, 21 + i, 9, 0); floaty(k, t, 0.2); });
    grandma.at(3, 24, 7, 0); fist(grandma, t);
    mayor.at(-2.5, 19, 10, 0.3); floaty(mayor, t, 1); mayor.setExpr('shock');
    moon.position.set(120, 700, -500);
    cam([0, 1.5, 30], [0, 2.5, 27], [0, 12, 10], [0, 21, 8], u, 52);
  } },
  // 15b. Leo + all the soda, looking up
  { s: 42.1, e: 44.67, f(lt, u, t) {
    setTOD('night', V([3, 0, 6])); sodaPile.visible = true; fest.visible = true;
    const c = leo; c.at(0, 0, 9, 0.3); lookUp(c, 0.75); c.setExpr('nervous');
    cam([-3, 0.9, 15], [-2.4, 0.9, 13.6], [0.6, 2.4, 8], [0.4, 2.8, 8], u, 50);
  } },
  // 16. eleven years + three bowls (strain close-up, stomach rumble)
  { s: 44.67, e: 48.17, f(lt, u, t) {
    setTOD('night', V([0, 0, 9])); sodaPile.visible = true;
    const c = leo; c.at(0, 0, 9, 0); c.setExpr('strain'); c.armL.rotation.set(-0.9, 0, 0.5); c.armR.rotation.set(-0.9, 0, -0.5);
    // three empty bowls stacked beside him
    for (let i = 0; i < 3; i++) { const b = cans[canI]; can(1.1, 0.2 + i * 0.25, 9.6, Math.PI / 2, 0); if (b) b.material = mat('#ffffff'); b && b.scale.set(2.2, 0.6, 2.2); }
    const sh = lt > 2.0 ? 0.03 : 0.008;
    cam([0.8, 2.0, 12.5], [0.5, 1.95, 11.6], [0, 1.85, 9], [0, 1.9, 9], u, 42, sh, t);
  } },
  // 17. strap sodas, aim, let go
  { s: 48.17, e: 52.79, f(lt, u, t) {
    setTOD('night', V([0, 0, 9])); sodaPile.visible = true;
    const c = leo; c.at(0, 0, 9, -0.15); leoPack.visible = true;
    if (lt < 2.6) { c.setExpr('smug'); c.armL.rotation.set(-0.6, 0, 0.3); c.armR.rotation.x = Math.sin(t * 6) * 0.5 - 0.5; }
    else { c.setExpr('strain'); c.hips.position.y = 0.6; c.legL.rotation.x = -0.6; c.legR.rotation.x = -0.6; c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; lookUp(c, 0.5); }
    if (lt > 4.15) puff(0, 0.5, 9, lt - 4.15, 2.2, 0xd8ff6a, 8, 1.2);
    cam([5, 2.2, 14], [4.2, 1.4, 13], [0, 1.8, 9], [0, 2.4, 9], u, 46);
  } },
  // 18. rocket
  { s: 52.79, e: 54.04, f(lt, u, t) {
    setTOD('night', V([0, 0, 9]));
    const c = leo; const y = Math.pow(lt / 1.25, 1.6) * 55; c.at(0, y, 9, -0.6); leoPack.visible = true; c.setExpr('yell'); c.armL.rotation.z = -3.0; c.armR.rotation.z = 3.0; c.legL.rotation.x = 0.1; c.legR.rotation.x = 0.1;
    for (let k = 0; k < 12; k++) { const ty = y - k * (y / 12 + 0.6); if (ty > 0) puff(0, ty, 9, 0.12 + k * 0.07, 1.1, 0xd8ff6a, 2, 1.2); }
    puff(0, 0.4, 9, 0.6 + lt, 2.4, 0xd8ff6a, 8, 2.2);
    camera.position.set(6, Math.max(2, y - 4), 18); camera.fov = 52; camera.updateProjectionMatrix(); camera.lookAt(0, y + 1, 9);
  } },
  // 19. can after can, pop fizz burp
  { s: 54.04, e: 57.81, f(lt, u, t) {
    setTOD('night', V([0, 60, 0])); moon.position.set(-300, 700, -1000);
    const L = leo; L.at(0, 62 + Math.sin(t * 2) * 0.3, 0, 0); leoPack.visible = true; L.setExpr('grin'); floaty(L, t, 0.2);
    const targets = [[-4, 63, -3], [3.5, 64, -4], [-2, 66, -6], [5, 61.5, -1.5], [-5.5, 61, 0.5]];
    const tt = [0.25, 1.15, 1.9, 2.5, 3.1];
    L.armR.rotation.set(-2.6 + ((lt * 1.6) % 1) * 1.8, 0, 0);
    targets.forEach((p, i) => {
      const k = crowd[i]; const caught = lt > tt[i] + 0.55;
      const dy = caught ? -ease((lt - tt[i] - 0.95) / 1.2) * 14 : 0;
      k.at(p[0], p[1] + dy + Math.sin(t * 2 + i) * 0.2, p[2], Math.atan2(-p[0], -p[2])); floaty(k, t + i, caught ? 0.2 : 1);
      k.setExpr(caught ? 'happy' : 'shock');
      if (lt > tt[i] && !caught) { const u2 = (lt - tt[i]) / 0.55; can(lerp(0.6, p[0], u2), lerp(L.g.position.y + 1.6, p[1] + 1.8, u2) + Math.sin(u2 * Math.PI) * 1.5, lerp(0, p[2], u2), u2 * 9, u2 * 5); }
      if (caught) { k.armR.rotation.set(-2.2, 0, 0); ring(p[0], p[1] + dy + 2.1, p[2], lt - tt[i] - 0.75, 0.9); }
    });
    for (let i = 5; i < 22; i++) { const [a, b, c] = crowdSeed[i]; crowd[i].at(-14 + a * 28, 57 + b * 12, -16 + c * 12, a * 5); floaty(crowd[i], t + i, 0.6); crowd[i].setExpr('nervous'); }
    cam([2, 64.5, 9.5], [-1, 64, 8.5], [0, 63, -2], [0, 63, -2], u, 56);
  } },
  // 20. one by one, floated home
  { s: 57.81, e: 59.87, f(lt, u, t) {
    setTOD('night', V([0, 0, 0])); fest.visible = true; tables.visible = true; pot.visible = true;
    crowd.forEach((k, i) => { const [a, b, c] = crowdSeed[i]; const h = Math.max(0, lerp(40 + b * 15, 0, ease((lt + a * 0.6) / 2.2))); k.at(-16 + a * 32, h, -14 + c * 26, a * 6); if (h > 0.1) floaty(k, t + i, 0.2); k.setExpr('happy'); });
    cam([0, 70, 30], [0, 45, 26], [0, 10, 0], [0, 4, 0], u, 55);
  } },
  // 21. parade next morning
  { s: 59.87, e: 61.74, f(lt, u, t) {
    setTOD('morning', V([0, 0, 64])); leoBanner.visible = true;
    band.forEach((k, i) => { k.at(-2.4 + (i % 2) * 4.8, 0, 58 + lt * 2.2 + Math.floor(i / 2) * 2.5, 0); walk(k, t * 7 + i, 0.5); if (i === 1 || i === 3) k.armR.rotation.set(-1.5, 0, 0); k.setExpr('happy'); });
    crowd.forEach((k, i) => { if (i > 27) return; const side = i % 2 ? 1 : -1; k.at(side * (5 + (i % 3) * 0.7), 0.15, 50 + Math.floor(i / 2) * 2.1, side > 0 ? -Math.PI / 2 : Math.PI / 2); armsUp(k, t + i, 1); k.g.position.y = 0.15 + Math.abs(Math.sin(t * 5 + i)) * 0.25; k.setExpr('happy'); });
    grandma.at(-4.6, 0.15, 63, Math.PI / 2); armsUp(grandma, t, 1); grandma.setExpr('happy');
    drawConfetti(t, 0, 64, 14, 14);
    cam([0, 2.2, 80], [0, 2.5, 77], [0, 3, 62], [0, 4.5, 62], u, 50);
  } },
  // 22. tilt up: "I watched it from up here"
  { s: 61.74, e: 62.99, f(lt, u, t) {
    setTOD('morning', V([0, 0, 64])); leoBanner.visible = true;
    band.forEach((k, i) => { k.at(-2.4 + (i % 2) * 4.8, 0, 62 + lt * 2.2 + Math.floor(i / 2) * 2.5, 0); walk(k, t * 7 + i, 0.5); });
    drawConfetti(t, 0, 64, 14, 14);
    const L = leo; L.at(2, 34, 62, Math.PI * 0.9); leoPack.visible = false; crossArms(L); L.setExpr('deadpan'); L.legL.rotation.x = 0.2; L.legR.rotation.x = 0.1;
    cam([0, 3, 78], [0, 6, 76], [0, 6, 62], [1.5, 34.5, 62], u, 50);
  } },
  // 23. never burped (close-up in clouds) + pigeon lands
  { s: 62.99, e: 99, f(lt, u, t) {
    setTOD('morning', V([2, 34, 62]));
    const L = leo; L.at(2, 34 + Math.sin(t * 1.5) * 0.15, 62, Math.PI * 0.9); crossArms(L); L.setExpr('deadpan'); L.legL.rotation.x = 0.2; L.legR.rotation.x = 0.1;
    const hx = 2, hy = L.g.position.y + 2.55, hz = 62;
    const pu = ease((lt - 1.2) / 0.9);
    pigeon(lerp(hx + 5, hx, pu), lerp(hy + 3, hy, pu), lerp(hz - 3, hz - 0.1, pu), -1.2, t, pu < 1 ? 1 : 0.05);
    const dirx = Math.sin(Math.PI * 0.9), dirz = Math.cos(Math.PI * 0.9);
    cam([hx + dirx * 4.2, 36.2, hz + dirz * 4.2], [hx + dirx * 3.6, 36.1, hz + dirz * 3.6], [hx, 35.9, hz], [hx, 36.0, hz], clamp(lt / 3), 42);
  } },
];

// crowd helpers
function crowdIdle(t, from, to, zShift = 0, zMax = 99) {
  for (let i = from; i < to; i++) { const k = crowd[i]; const [a, b, c, d] = crowdSeed[i]; const ang = a * Math.PI * 2, r = 6 + b * 8; if (Math.cos(ang) * r + zShift > zMax) continue; k.at(Math.sin(ang) * r, 0, Math.cos(ang) * r + zShift, ang + Math.PI + (c - 0.5)); if (d < 0.4) walk(k, t * 6 + i * 2, 0.5); }
}
function crowdStreet(t, z0, z1) {
  for (let i = 0; i < 14; i++) { const k = crowd[i]; const [a, b, c] = crowdSeed[i]; const z = z0 + a * (z1 - z0); const side = 1; k.at(side * (5 + c * 0.6), 0.15, z + Math.sin(t * 0.5 + i) * 0.5, c < 0.5 ? 0 : Math.PI); walk(k, t * 6 + i, 0.5); }
  // a couple floating with the fridges in frame
  const f1 = crowd[20]; f1.at(-7.5, 2.2 + Math.sin(t * 2) * 0.2, 41, Math.PI / 2); floaty(f1, t, 0.5); f1.setExpr('nervous');
  const f2 = crowd[21]; f2.at(-7.5, 0.15, 63, Math.PI / 2); f2.armR.rotation.set(-2.0, 0, 0); f2.setExpr('happy');
}
function crowdFloatBack(t, zc) {
  for (let i = 0; i < 12; i++) { const k = crowd[i]; const [a, b, c] = crowdSeed[i]; k.at(-7 + a * 14, 1.5 + b * 7, zc + 6 + c * 8, Math.PI + (a - 0.5)); floaty(k, t + i * 0.7, 0.6); k.setExpr(i % 2 ? 'nervous' : 'happy'); }
}
function seatCrowd(t, eating) {
  let n = 0;
  for (const tz of [-3, 1, 5]) for (const s of [-1, 1]) for (let i = 0; i < 6 && n < crowd.length; i++) { const k = crowd[n++]; const x = -8 + i * 3.2 + (s > 0 ? 1.6 : 0); if (tz === 5 && s > 0 && i === 1) continue; k.at(x, 0, tz + s * 1.25, s > 0 ? Math.PI : 0); sit(k); if (eating) eat(k, t + n * 0.7); k.setExpr(n % 3 ? 'nervous' : 'eat'); }
}

// ---------- captions ----------
let WORDS = [];
const KEY = new Set(['FART', 'BURP', 'CHILI', 'ROCKET', 'BURP.', 'SODA', 'FLOATED', 'LEGEND', 'MIDNIGHT', 'POP', 'FIZZ']);
function drawCaption(t) {
  let w = null;
  for (let i = 0; i < WORDS.length; i++) { const x = WORDS[i]; const next = WORDS[i + 1]; const end = next ? Math.min(next.s, x.e + 0.35) : x.e + 0.4; if (t >= x.s && t < end) { w = x; break; } }
  if (!w) return;
  const txt = w.w.toUpperCase().replace(/[.,!?"]/g, '');
  const pop = 1 + 0.22 * clamp(1 - (t - w.s) / 0.12);
  let size = 104;
  ctx.font = `900 ${size}px Inter`;
  const mw = ctx.measureText(txt).width;
  if (mw > W * 0.86) size = Math.floor(size * W * 0.86 / mw);
  ctx.save(); ctx.translate(W / 2, H * 0.64); ctx.scale(pop, pop);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 20; ctx.strokeStyle = '#111111'; ctx.strokeText(txt, 0, 0);
  ctx.fillStyle = KEY.has(txt) ? '#ffd23f' : '#ffffff'; ctx.fillText(txt, 0, 0);
  ctx.restore();
}

// ---------- frame ----------
const specials = [fest, tables, pot, sodaPile, leoPack, leoBanner, ...chains];
function renderAt(t) {
  for (const c of chars) c.reset();
  for (const s of specials) s.visible = false;
  for (const p of puffs) p.visible = false; for (const r of rings) r.visible = false; for (const c of cans) { c.visible = false; c.scale.set(1, 1, 1); c.material = canMats[cans.indexOf(c) % 4]; } for (const p of pigeons) p.visible = false;
  confetti.visible = false; puffI = ringI = canI = pigI = 0;
  const shot = SHOTS.find(s => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  shot.f(t - shot.s, (t - shot.s) / (shot.e - shot.s), t);
  fountain.visible = !tables.visible && !sodaPile.visible;
  for (const cg of clouds) cg.position.x += 0; // static clouds
  sky.position.copy(camera.position);
  stars.position.copy(camera.position);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  drawCaption(t);
  return out.toDataURL('image/jpeg', 0.9);
}

window.renderAt = renderAt;
fetch('./words.json').then(r => r.json()).then(w => { WORDS = w; return document.fonts.load('900 100px Inter'); }).then(() => { window.READY = true; });
