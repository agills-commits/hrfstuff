// "In This Town: Chili Night" — every shot is a pure function of time t (seconds).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- free CC0/MIT assets (Kenney City Builder kit, Kenney/Quaternius props) ----------
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const ASSET_NAMES = ['town/building-small-a', 'town/building-small-b', 'town/building-small-c', 'town/building-small-d', 'town/pavement-fountain', 'town/road-straight', 'town/road-straight-lightposts', 'town/road-intersection',
  'town/tree_oak', 'town/tree_fat', 'town/tree_pine', 'town/tree_autumn', 'town/bush', 'town/bush_large', 'town/sedan', 'town/van', 'town/taxi', 'town/hatchback_sports', 'town/flower_red',
  'furniture/bedDouble', 'furniture/cabinetBedDrawerTable', 'furniture/lampRoundTable', 'furniture/rugRound', 'furniture/bear', 'furniture/bookcaseOpen', 'furniture/bookcaseClosedWide', 'furniture/books', 'furniture/tableRound', 'furniture/chairDesk', 'furniture/pottedPlant', 'furniture/lampRoundFloor', 'furniture/rugRectangle'];
const A = {};
await Promise.all(ASSET_NAMES.map(n => loader.loadAsync('./assets/' + n + '.glb').then(g => {
  g.scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.material.map) m.material.map.anisotropy = 4; } });
  A[n.split('/')[1]] = g.scene;
})));
function inst(name, sx, sy = sx, sz = sx) { const o = A[name].clone(); o.scale.set(sx, sy, sz); return o; }

const W = 720, H = 1280;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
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
const geoCache = {}; let FORCE_SHARP = false;
function boxGeo(w, h, d, sharp) {
  const mn = Math.min(w, h, d), mx = Math.max(w, h, d);
  const r = sharp || FORCE_SHARP || mx > 7 || mn < 0.03 ? 0 : Math.min(0.15, mn * 0.32);
  const k = [w, h, d, r].map(v => v.toFixed(3)).join('_');
  if (!geoCache[k]) geoCache[k] = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  return geoCache[k];
}
function box(w, h, d, color, x, y, z, parent, opts) {
  const m = new THREE.Mesh(boxGeo(w, h, d, opts && opts.sharp), typeof color === 'string' || typeof color === 'number' ? mat(color, opts && (({ sharp, ...o }) => o)(opts)) : color);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
const SIGN_TEXT = []; window.SIGN_TEXT = SIGN_TEXT;
function textTex(lines, { w = 512, h = 256, bg = '#ffffff', fg = '#222222', size = 64, border = null, weight = 900 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lh = h / (lines.length + 1);
  lines.forEach((l, i) => {
    const s = Array.isArray(size) ? size[i] : size;
    let fs = s; g.font = `${weight} ${fs}px Inter, 'DejaVu Sans', sans-serif`;
    const maxW = w * (border ? 0.86 : 0.92);
    while (g.measureText(l).width > maxW && fs > 10) { fs -= 2; g.font = `${weight} ${fs}px Inter, 'DejaVu Sans', sans-serif`; }
    if (fs !== s) console.log('SIGN-FIT', JSON.stringify(l), s, '->', fs);
    SIGN_TEXT.push(l);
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
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(2.6, 1); t.offset.set(-0.8, 0);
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
  const handL = new THREE.Object3D(); handL.position.set(0, -0.74, 0.04); armL.add(handL);
  const handR = new THREE.Object3D(); handR.position.set(0, -0.74, 0.04); armR.add(handR);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(o.expr || 'smile', skin, o.faceExtra), roughness: 0.6 });
  const sk = mat(skin);
  const headTopColor = o.hair && o.hairStyle !== 'bald' ? mat(o.hair) : sk;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.52, 28, 1, false, Math.PI), [faceMat, headTopColor, sk]);
  { const chin = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.25, 0.06, 28), sk); chin.position.y = -0.29; headG.add(chin); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.06, 28), headTopColor); top.position.y = 0.29; headG.add(top); }
  if (!o.hair || o.hairStyle === 'bald') { const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 20), sk); stud.position.y = 0.36; headG.add(stud); }
  head.castShadow = true; headG.add(head);
  if (o.hair) {
    if (o.hairStyle === 'bald') { const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.2, 24, 1, true, Math.PI / 2 + 0.3, Math.PI - 0.6), mat(o.hair)); ring.material.side = THREE.DoubleSide; headG.add(ring); }
    else {
      { const hm = mat(o.hair); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hm); cap.scale.y = 0.62; cap.position.y = 0.24; cap.castShadow = true; headG.add(cap);
        const back = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.46, 24, 1, false, Math.PI / 2 + 0.25, Math.PI - 0.5), hm); back.position.set(0, 0.04, 0); back.material.side = THREE.DoubleSide; back.castShadow = true; headG.add(back);
        const fringe = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.1, 24, 1, true, -Math.PI / 2 - 0.15, Math.PI + 0.3), hm); fringe.position.y = 0.23; headG.add(fringe); }
      if (o.hairStyle === 'bun') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(o.hair)); b.position.set(0, 0.42, -0.18); headG.add(b); }
      if (o.hairStyle === 'spiky') for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 4), mat(o.hair)); c.position.set(-0.22 + i * 0.11, 0.46, 0.05 - (i % 2) * 0.1); headG.add(c); }
    }
  }
  if (o.glasses) { for (const x of [-0.11, 0.11]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 6, 18), mat('#1d1d1d')); r.position.set(x, 0.05, 0.3); headG.add(r); } box(0.08, 0.02, 0.02, '#1d1d1d', 0, 0.06, 0.305, headG); }
  if (o.hat === 'cap') { const hc = mat(o.hatColor || '#e23b3b'); const cp = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hc); cp.scale.y = 0.7; cp.position.y = 0.26; cp.castShadow = true; headG.add(cp); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20, 1, false, -Math.PI / 2, Math.PI), hc); br.position.set(0, 0.27, 0.28); headG.add(br); }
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
    g, hips, legL, legR, armL, armR, headG, handL, handR, held: [], faceMat, skin, faceExtra: o.faceExtra, extras, expr: o.expr || 'smile',
    setExpr(e) { if (e !== this.expr) { this.expr = e; this.faceMat.map = faceTex(e, this.skin, this.faceExtra); this.faceMat.needsUpdate = true; } },
    reset() { for (const p of this.held) { if (p.parent) p.parent.remove(p); } this.held.length = 0; this.g.visible = false; this.g.rotation.set(0, 0, 0); this.g.scale.setScalar(1); this.hips.position.y = 0.8; this.hips.rotation.set(0, 0, 0); for (const p of [this.legL, this.legR, this.armL, this.armR, this.headG]) p.rotation.set(0, 0, 0); },
    hold(obj, side = 'R') { (side === 'R' ? this.handR : this.handL).add(obj); this.held.push(obj); return obj; },
    at(x, y, z, ry = 0) { this.g.visible = true; this.g.position.set(x, y, z); this.g.rotation.y = ry; return this; },
  };
  chars.push(c); return c;
}
// poses
function walk(c, ph, amt = 0.6) { c.legL.rotation.x = Math.sin(ph) * amt; c.legR.rotation.x = -Math.sin(ph) * amt; c.armL.rotation.x = -Math.sin(ph) * amt * 0.8; c.armR.rotation.x = Math.sin(ph) * amt * 0.8; c.hips.position.y = 0.8 - (1 - Math.cos(Math.sin(ph) * amt)) * 0.8 + Math.abs(Math.sin(ph)) * 0.04; c.hips.rotation.y = Math.sin(ph) * 0.06; c.headG.rotation.y = -Math.sin(ph) * 0.05; }
const STRIDE = 1.8;
// walk along a polyline at `speed`, starting `offset` units in; the gait phase comes from distance, so feet don't slide
function walkPath(c, pts, dist, y = 0) {
  let segs = [], tot = 0; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(L); tot += L; }
  let d = Math.max(0, Math.min(dist, tot)), i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
  const a = pts[i], b = pts[i + 1], u = segs[i] ? d / segs[i] : 0;
  c.at(lerp(a[0], b[0], u), y, lerp(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1]));
  if (dist < tot) walk(c, dist / STRIDE * Math.PI * 2, 0.6); return dist >= tot;
}
function walkLine(c, x0, z0, x1, z1, dist, y = 0) { return walkPath(c, [[x0, z0], [x1, z1]], dist, y); }
function floaty(c, t, flail = 1) { c.legL.rotation.x = 0.35 + Math.sin(t * 3.1) * 0.3; c.legR.rotation.x = 0.35 - Math.sin(t * 3.1) * 0.3; c.armL.rotation.z = -1.9 - Math.sin(t * 4 + 1) * 0.5 * flail; c.armR.rotation.z = 1.9 + Math.sin(t * 4) * 0.5 * flail; }
function armsUp(c, t, wave = 1) { c.armL.rotation.z = -2.6 + Math.sin(t * 9) * 0.25 * wave; c.armR.rotation.z = 2.6 - Math.sin(t * 9 + 1) * 0.25 * wave; }
function sit(c) { c.legL.rotation.x = -Math.PI / 2; c.legR.rotation.x = -Math.PI / 2; c.hips.position.y = 0.45; }
function eat(c, t) { c.armR.rotation.x = -1.5 + Math.sin(t * 7) * 0.45; c.armL.rotation.x = -0.6; }
function crossArms(c) { c.armL.rotation.set(-1.35, 0, 0.75); c.armR.rotation.set(-1.35, 0, -0.75); }
function fist(c, t) { c.armR.rotation.z = 2.7; c.armR.rotation.x = Math.sin(t * 14) * 0.35; c.armL.rotation.z = -0.4; }
function lookUp(c, a = 0.6) { c.headG.rotation.x = -a; }

// ---------- pools: puffs, rings, cans, pigeons ----------
// soft gas clouds (billboard sprites with a fuzzy radial texture)
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let k = 0; k < 7; k++) { const x = 64 + Math.cos(k * 0.9) * (k ? 22 : 0), y = 64 + Math.sin(k * 0.9) * (k ? 18 : 0), r = k ? 30 : 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const puffs = []; for (let i = 0; i < 140; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xc3e88a, transparent: true, depthWrite: false })); m.renderOrder = 3; scene.add(m); puffs.push(m); }
const rings = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); scene.add(m); rings.push(m); }
// soda cans: rounded body, silver lid, printed label
const canGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.36, 18, 1);
const lidGeo = new THREE.CylinderGeometry(0.115, 0.13, 0.04, 18);
const canLabel = (col, txt) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 22, 256, 10); g.fillStyle = '#fff'; g.font = '900 54px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 72); g.fillText(txt, 192, 72); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const canMats = [['#e53935', 'FIZZ'], ['#2e9d4f', 'POP'], ['#1e78d5', 'FIZZ'], ['#f2b705', 'POP']].map(([c, t]) => new THREE.MeshStandardMaterial({ map: canLabel(c, t), metalness: 0.35, roughness: 0.35 }));
const lidMat = new THREE.MeshStandardMaterial({ color: 0xd6d9de, metalness: 0.7, roughness: 0.3 });
function makeCan(mi) { const g = new THREE.Group(); const b = new THREE.Mesh(canGeo, canMats[mi % 4]); b.castShadow = true; g.add(b); const l = new THREE.Mesh(lidGeo, lidMat); l.position.y = 0.2; g.add(l); const l2 = l.clone(); l2.rotation.x = Math.PI; l2.position.y = -0.2; g.add(l2); return g; }
const cans = []; for (let i = 0; i < 120; i++) { const m = makeCan(i); scene.add(m); cans.push(m); }
// bowls of chili
const bowlGeo = new THREE.LatheGeometry([[0, 0], [0.16, 0], [0.2, 0.03], [0.28, 0.16], [0.3, 0.2], [0.27, 0.2], [0.25, 0.16], [0, 0.16]].map(p => new THREE.Vector2(p[0], p[1])), 20);
const chiliTopGeo = new THREE.CylinderGeometry(0.255, 0.255, 0.02, 20);
const pigeons = []; for (let i = 0; i < 8; i++) { const p = new THREE.Group(); box(0.35, 0.25, 0.55, '#8b93a1', 0, 0, 0, p); box(0.2, 0.2, 0.2, '#6d7480', 0, 0.15, 0.32, p); box(0.06, 0.05, 0.12, '#f39c12', 0, 0.12, 0.47, p); const wl = new THREE.Group(); wl.position.set(-0.17, 0.08, 0); box(0.5, 0.04, 0.3, '#9aa2b0', -0.25, 0, 0, wl); p.add(wl); const wr = new THREE.Group(); wr.position.set(0.17, 0.08, 0); box(0.5, 0.04, 0.3, '#9aa2b0', 0.25, 0, 0, wr); p.add(wr); p.userData = { wl, wr }; scene.add(p); pigeons.push(p); }
let puffI = 0, ringI = 0, canI = 0, pigI = 0;
function puff(x, y, z, age, size = 1, color = 0xc3e88a, n = 5, life = 1.1) {
  if (age < 0 || age > life) return;
  const u = age / life, eo = 1 - Math.pow(1 - u, 2.2);
  for (let k = 0; k < n && puffI < puffs.length; k++) {
    const m = puffs[puffI++]; const a = k * 2.399 + x * 0.37;
    m.visible = true; m.material.color.set(color); m.material.opacity = 0.8 * (1 - u) * Math.min(1, u * 8 + 0.3); m.material.rotation = a + u * 0.8;
    const r = (0.2 + eo * 1.0) * size;
    m.position.set(x + Math.cos(a) * r * 0.9, y + Math.sin(k * 1.7) * 0.2 * size + eo * 0.35 * size, z + Math.sin(a) * r * 0.9);
    m.scale.setScalar((0.6 + eo * 1.5) * size);
  }
}
function ring(x, y, z, age, size = 1, life = 0.7) {
  if (age < 0 || age > life || ringI >= rings.length) return;
  const u = age / life, m = rings[ringI++];
  m.visible = true; m.position.set(x, y, z); m.lookAt(camera.position); m.scale.setScalar(size * (0.3 + u * 2.2)); m.material.opacity = 0.9 * (1 - u);
}
function can(x, y, z, rx = 0, rz = 0) { if (canI >= cans.length) return; const m = cans[canI++]; scene.add(m); m.visible = true; m.position.set(x, y, z); m.rotation.set(rx, 0, rz); return m; }
// put a can in a character's hand (upright in the fist)
function handCan(c, side = 'R', tilt = 0) { if (canI >= cans.length) return; const m = cans[canI++]; m.visible = true; m.position.set(0, -0.06, 0.06); m.rotation.set(tilt, 0, 0); c.hold(m, side); return m; }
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
function noiseTex(base, vary, size = 256, rep = 40, cell = 4) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, size, size); const r = rng(13); for (let i = 0; i < size * size / (cell * cell) * 0.6; i++) { g.fillStyle = vary[Math.floor(r() * vary.length)]; g.globalAlpha = 0.35; g.fillRect(Math.floor(r() * size / cell) * cell, Math.floor(r() * size / cell) * cell, cell, cell); } g.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: noiseTex('#7cc35a', ['#86cc62', '#72b852', '#8fd46a', '#6cb04e'], 256, 150), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; town.add(ground);
const plazaTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#cbbfa8'; g.fillRect(0, 0, 256, 256); const r = rng(4); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const s = 0.9 + r() * 0.12; g.fillStyle = `rgb(${Math.floor(222 * s)},${Math.floor(210 * s)},${Math.floor(188 * s)})`; g.fillRect(x * 32 + 2 + (y % 2) * 16, y * 32 + 2, 28, 28); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
const plaza = new THREE.Mesh(new THREE.CircleGeometry(15, 64), new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.9 })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.03; plaza.receiveShadow = true; town.add(plaza);
{ const ringPath = new THREE.Mesh(new THREE.RingGeometry(15, 19, 64), new THREE.MeshStandardMaterial({ map: noiseTex('#7d7f88', ['#868892', '#73757e'], 128, 30, 2), roughness: 0.9 })); ringPath.rotation.x = -Math.PI / 2; ringPath.position.y = 0.02; ringPath.receiveShadow = true; town.add(ringPath);
  const curb = new THREE.Mesh(new THREE.TorusGeometry(15, 0.12, 6, 64), mat('#e9e4d8')); curb.rotation.x = Math.PI / 2; curb.position.y = 0.05; town.add(curb); }
// main street: Kenney road tiles (7 x 7), lamp-post tiles every third
for (let k = 0, z = 22.5; z < 140; z += 7, k++) { const rd = inst(k % 3 === 1 ? 'road-straight-lightposts' : 'road-straight', 7, 4, 7); rd.position.set(0, 0.06, z); town.add(rd); }
for (const x of [-5.3, 5.3]) { const sw = box(3.6, 0.16, 120, '#d8d1c3', x, 0.08, 79, town, { sharp: true }); sw.castShadow = false; }

const HOUSES = ['building-small-a', 'building-small-b', 'building-small-c', 'building-small-d'];
const HS = 6.5;
const raycaster = new THREE.Raycaster();
function makeHouse(ci, kind, fridge = true) {
  const h = new THREE.Group();
  const m = inst(HOUSES[kind % 4], HS); m.position.y = 0.04; h.add(m);
  const bb = new THREE.Box3().setFromObject(m);
  if (fridge) {
    const f = new THREE.Group(); f.position.set(HS * 0.27, 0, bb.max.z + 0.55);
    box(0.95, 1.8, 0.8, '#e53935', 0, 0.9, 0, f, { roughness: 0.4 });
    box(0.06, 0.6, 0.06, '#eeeeee', 0.36, 1.1, 0.43, f, { metalness: 0.5, roughness: 0.3 });
    box(0.85, 0.04, 0.02, '#b71c1c', 0, 0.62, 0.41, f);
    const s = sign(['SODA'], 0.8, 0.35, { w: 256, h: 112, bg: '#ffffff', fg: '#e53935', size: 70 }); s.position.set(0, 1.5, 0.415); f.add(s);
    h.add(f); h.userData.fridge = f;
  }
  h.userData.model = m; h.userData.hei = bb.max.y;
  return h;
}
// roof height under a point (world), for things that sit on roofs
function roofAt(h, x, z) { h.updateMatrixWorld(true); raycaster.set(new THREE.Vector3(x, 60, z), new THREE.Vector3(0, -1, 0)); const hit = raycaster.intersectObject(h.userData.model, true)[0]; return hit ? hit.point.y : h.userData.hei; }
const houses = [];
for (let i = 0; i < 12; i++) {
  const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
  if (Math.abs(Math.sin(a)) < 0.3 && Math.cos(a) > 0) continue; // gap for main street (south)
  const hs = makeHouse(i, i === 1 ? 0 : (i * 7) % 4);
  const r = 26; hs.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
  hs.lookAt(0, 0, 0); town.add(hs); houses.push(hs);
}
const streetHouses = [];
for (let k = 0; k < 9; k++) {
  for (const side of [-1, 1]) {
    const hs = makeHouse(k * 2 + (side > 0 ? 1 : 0) + 3, k * 3 + (side > 0 ? 1 : 2));
    hs.position.set(side * 11, 0, 30 + k * 11); hs.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; town.add(hs); streetHouses.push(hs);
    // little front garden
    const bsh = inst(k % 2 ? 'bush' : 'bush_large', 2.6); bsh.position.set(side * 7.9, 0, 30 + k * 11 - 2.6); town.add(bsh);
    const fl = inst('flower_red', 1.6); fl.position.set(side * 7.9, 0, 30 + k * 11 + 3.2); town.add(fl);
  }
}
// clock tower (north of plaza)
const tower = new THREE.Group(); tower.position.set(0, 0, -30); town.add(tower);
box(5.2, 0.8, 5.2, '#cbb894', 0, 0.4, 0, tower); box(5, 20, 5, '#ecdcb8', 0, 10, 0, tower); box(5.6, 0.6, 5.6, '#b5651d', 0, 20.3, 0, tower); box(5.4, 0.4, 5.4, '#d7c29a', 0, 13, 0, tower);
for (const [x, z] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) box(0.6, 20, 0.6, '#d9c7a1', x, 10, z, tower);
{ const r = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6, 4), mat('#a5432f')); r.rotation.y = Math.PI / 4; r.position.y = 23.6; r.castShadow = true; tower.add(r); }
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 10; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#333'; g.fillRect(128 + Math.sin(a) * 100 - 5, 128 - Math.cos(a) * 100 - 5, 10, 10); } g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); g.beginPath(); g.moveTo(128, 128); g.lineTo(180, 128); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.Mesh(new THREE.CircleGeometry(1.9, 32), new THREE.MeshStandardMaterial({ map: t, emissive: 0xfff2c0, emissiveMap: t, emissiveIntensity: 0.15 })); f.position.set(0, 16.5, 2.52); tower.add(f); }
// trees (Kenney/Quaternius low-poly trees)
{ const r = rng(5); const kinds = ['tree_oak', 'tree_fat', 'tree_pine', 'tree_oak', 'tree_autumn']; for (let i = 0; i < 80; i++) { const a = r() * Math.PI * 2, d = 36 + r() * 90; const x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 17 && z > 15) continue; if (Math.abs(x) < 6 && z < -20 && z > -40) continue; const tr = inst(kinds[i % kinds.length], 4.2 + r() * 2.2); tr.position.set(x, 0, z); tr.rotation.y = r() * 6; town.add(tr); } }
// parked cars on the ring road
for (const [n, a] of [['sedan', 2.2], ['van', 3.6], ['taxi', -2.0], ['hatchback_sports', -3.3]]) { const c = inst(n, 1.6); c.position.set(Math.sin(a) * 18, 0, Math.cos(a) * 18); c.rotation.y = a + Math.PI / 2; town.add(c); }
// lamps around plaza
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; const lp = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 4, 10), mat('#2f3238', { metalness: 0.4, roughness: 0.5 })); pole.position.y = 2; pole.castShadow = true; lp.add(pole); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), lampMat); bulb.position.y = 4.25; lp.add(bulb); box(0.5, 0.12, 0.5, '#2f3238', 0, 4.6, 0, lp); lp.position.set(Math.sin(a) * 15.6, 0, Math.cos(a) * 15.6); lp.userData.lamp = true; town.add(lp); }
// fountain (Kenney tile)
const fountain = inst('pavement-fountain', 7, 5, 7); fountain.position.y = 0.05; town.add(fountain);
// clouds
const clouds = [];
{ const r = rng(9); const cm = mat('#ffffff', { roughness: 1 }); for (let i = 0; i < 40; i++) { const cg = new THREE.Group(); const n = 5 + Math.floor(r() * 4); for (let k = 0; k < n; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + r() * 2.5, 2), cm); s.position.set((k - n / 2) * 2.6 + r(), r() * 1.5, r() * 2); s.scale.y = 0.75; cg.add(s); } const a = r() * Math.PI * 2, d = 20 + r() * 150; cg.position.set(Math.sin(a) * d, 45 + r() * 45, Math.cos(a) * d); scene.add(cg); clouds.push(cg); } }

// ---------- festival props ----------
const fest = new THREE.Group(); town.add(fest);
{ for (const x of [-3.4, 1.8]) box(0.3, 9.6, 0.3, '#6d4c41', x, 4.8, -10, fest);
  const ban = sign(['HAPPY', '100TH!'], 4.9, 2.7, { w: 700, h: 386, bg: '#ffd166', fg: '#c1121f', size: 110, border: '#c1121f' }); ban.position.set(-0.8, 8.3, -10); fest.add(ban);
  const flagCols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 18; i++) { const u = i / 17; const fl = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 3), mat(flagCols[i % 4])); fl.rotation.x = Math.PI; const ang = k * 1.05 + 0.5; const R = 15; fl.position.set(Math.sin(ang) * R * (1 - u) + Math.sin(ang + 2.1) * R * u, 6.8 - Math.sin(u * Math.PI) * 1.6, Math.cos(ang) * R * (1 - u) + Math.cos(ang + 2.1) * R * u); fest.add(fl); }
}
// tables with benches and bowls
const tables = new THREE.Group(); town.add(tables);
const bowlPos = [];
const TABLE_Z = [-3, 1, 5];
for (const tz of TABLE_Z) {
  box(20, 0.2, 1.8, '#b5703f', 0, 1.1, tz, tables, { sharp: true }); box(20, 0.04, 1.84, '#f3ece0', 0, 1.215, tz, tables, { sharp: true }); // table + cloth
  for (const x of [-9, -3, 3, 9]) { box(0.22, 1.0, 0.22, '#7a4424', x, 0.5, tz - 0.7, tables); box(0.22, 1.0, 0.22, '#7a4424', x, 0.5, tz + 0.7, tables); }
  for (const s of [-1, 1]) { box(20, 0.12, 0.5, '#9a5a30', 0, 0.42, tz + s * 1.3, tables, { sharp: true }); for (const x of [-9, -3, 3, 9]) box(0.16, 0.38, 0.4, '#7a4424', x, 0.19, tz + s * 1.3, tables); }
  for (let i = 0; i < 26; i++) for (const s of [-0.45, 0.45]) bowlPos.push([-9.5 + i * 0.76, 1.235, tz + s]);
}
const bowls = new THREE.InstancedMesh(bowlGeo, mat('#ffffff', { roughness: 0.4 }), bowlPos.length);
const chili = new THREE.InstancedMesh(chiliTopGeo, mat('#a3301a', { roughness: 0.5 }), bowlPos.length);
bowlPos.forEach((p, i) => { dummy.position.set(p[0], p[1], p[2]); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); bowls.setMatrixAt(i, dummy.matrix); dummy.position.y += 0.17; dummy.updateMatrix(); chili.setMatrixAt(i, dummy.matrix); });
bowls.castShadow = true; tables.add(bowls); tables.add(chili);
// seat slots (x, z, facing) shared by every table shot so people sit on benches, never in tables
const SEATS = []; for (const tz of TABLE_Z) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) SEATS.push([-8.6 + i * 2.85 + (s > 0 ? 1.0 : 0), tz + s * 1.3, s > 0 ? Math.PI : 0]);
// giant pot
const pot = new THREE.Group(); pot.position.set(0, 0, -7.5); town.add(pot);
{ const p = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [1.4, 0], [1.75, 0.3], [1.85, 1.9], [1.98, 2.1], [1.98, 2.22], [1.8, 2.22], [1.7, 2.0], [0, 2.0]].map(q => new THREE.Vector2(q[0], q[1])), 32), mat('#3a3a40', { metalness: 0.55, roughness: 0.35 })); for (const sx of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.08, 8, 16, Math.PI), mat('#3a3a40', { metalness: 0.55, roughness: 0.35 })); hd.position.set(sx * 2.0, 1.7, 0); hd.rotation.set(0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, -Math.PI / 2); pot.add(hd); } p.castShadow = true; pot.add(p); { const fire = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.25, 16), mat('#6d4c41')); fire.position.y = -0.05; pot.add(fire); } const c = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.1, 32), mat('#a52a12', { roughness: 0.4 })); c.position.y = 2.06; pot.add(c); const sp = box(0.12, 3, 0.12, '#8d6e63', 0.5, 2.6, 0, pot); sp.rotation.z = -0.4; pot.userData.spoon = sp; }
// rule sign
const ruleSign = new THREE.Group(); ruleSign.position.set(-8, 0, 8); ruleSign.rotation.y = 0.5; town.add(ruleSign);
{ box(0.3, 3.2, 0.3, '#6d4c41', -1.6, 1.6, 0, ruleSign); box(0.3, 3.2, 0.3, '#6d4c41', 1.6, 1.6, 0, ruleSign); const s = sign(['TOWN RULE', 'NEVER EAT THE', "MAYOR'S CHILI"], 4.2, 2.6, { w: 840, h: 520, bg: '#fff3d6', fg: '#b3001b', size: [90, 92, 92], border: '#b3001b' }); s.position.set(0, 3.2, 0.2); ruleSign.add(s); box(4.4, 2.8, 0.15, '#6d4c41', 0, 3.2, 0.05, ruleSign); }
// soda pile (night)
const sodaPile = new THREE.Group(); sodaPile.position.set(3, 0, 6); town.add(sodaPile);
{ const r = rng(21); for (let i = 0; i < 6; i++) { const f = box(0.95, 1.8, 0.8, '#e53935', -2 + (i % 3) * 1.1, 0.9 + Math.floor(i / 3) * 1.85, -0.5, sodaPile); f.rotation.y = (r() - 0.5) * 0.3; }
  const pileGeo = canGeo; const n = 260; const im = new THREE.InstancedMesh(pileGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.4 }), n); const col = new THREE.Color(); const cc = ['#e53935', '#43a047', '#1e88e5', '#fdd835'];
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 3; const hgt = Math.max(0, 1.6 - d * 0.5) * r(); dummy.position.set(Math.cos(a) * d + 0.5, 0.18 + hgt, Math.sin(a) * d + 1); dummy.rotation.set(r() * 3, r() * 3, r() * 3); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.set(cc[i % 4]); im.setColorAt(i, col); }
  im.castShadow = true; sodaPile.add(im); }
// three empty bowls (shot 16)
const emptyBowls = new THREE.Group(); town.add(emptyBowls);
for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(bowlGeo, mat('#ffffff', { roughness: 0.4 })); b.position.set(0, i * 0.17, 0); b.rotation.z = (i - 1) * 0.08; b.castShadow = true; emptyBowls.add(b); const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 16), mat('#8a2a14')); sm.position.set(0, i * 0.17 + 0.165, 0); emptyBowls.add(sm); }
emptyBowls.scale.setScalar(1.3);
// can of beans (shot 2)
const beanTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f08a24'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffffff'; g.font = '900 44px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('BEANS', 64, 80); g.fillText('BEANS', 192, 80); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const beanCan = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.32, 18), new THREE.MeshStandardMaterial({ map: beanTex, metalness: 0.3, roughness: 0.4 })); b.castShadow = true; beanCan.add(b); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 18), mat('#7a3b16')); top.position.y = 0.165; beanCan.add(top); const spoon = box(0.04, 0.42, 0.04, '#cfd3d8', 0.05, 0.3, 0, beanCan, { metalness: 0.7, roughness: 0.3 }); spoon.rotation.z = -0.3; }
// LEO DAY banner (parade)
const leoBanner = new THREE.Group(); leoBanner.position.set(0, 0, 70); town.add(leoBanner);
{ for (const x of [-4.6, 4.6]) box(0.3, 7, 0.3, '#6d4c41', x, 3.5, 0, leoBanner); const s = sign(['LEO DAY!'], 8.6, 1.8, { w: 860, h: 180, bg: '#06d6a0', fg: '#ffffff', size: 120 }); s.position.set(0, 6.2, 0); leoBanner.add(s); }

// ---------- interior sets ----------
const bedroom = new THREE.Group(); bedroom.position.set(-400, 0, 0); scene.add(bedroom);
{ box(12, 0.2, 10, '#c49a6c', 0, -0.1, 0, bedroom); box(12, 8, 0.3, '#a8d8ea', 0, 4, -5, bedroom); box(0.3, 8, 10, '#a8d8ea', -6, 4, 0, bedroom); box(0.3, 8, 10, '#a8d8ea', 6, 4, 0, bedroom);
  box(2.4, 2, 0.1, winMat, 2.5, 4.5, -4.8, bedroom); box(2.6, 0.15, 0.2, '#ffffff', 2.5, 3.45, -4.75, bedroom);
  { const bed = inst('bedDouble', 3.4); bed.position.set(-2.63, 0, 0.12); bedroom.add(bed); const ns = inst('cabinetBedDrawerTable', 3.2); ns.position.set(1.2, 0, -3.2); bedroom.add(ns); const lmp = inst('lampRoundTable', 3.2); lmp.position.set(1.35, 1.3, -3.4); bedroom.add(lmp); const rug = inst('rugRound', 4); rug.position.set(-1, 0.01, 2.5); bedroom.add(rug); const bear = inst('bear', 2.6); bear.position.set(3.6, 0, -2.0); bear.rotation.y = -0.6; bedroom.add(bear); }
  if (0) box(3.2, 0.8, 5.4, '#7b4b2a', -1, 0.4, -1.8, bedroom); 
  box(12, 0.35, 0.12, '#ffffff', 0, 0.17, -4.84, bedroom); box(0.12, 0.35, 10, '#ffffff', -5.84, 0.17, 0, bedroom);
  for (const x of [-1.5, -0.5]) { box(0.6, 0.5, 0.6, '#2b2b2b', x, 0.25, 1.6, bedroom); const s = sign(['50 LB'], 0.5, 0.3, { w: 160, h: 96, bg: '#2b2b2b', fg: '#ffffff', size: 54 }); s.position.set(x, 0.3, 1.91); bedroom.add(s); }
}
// chain links (pooled) for grandpa's ankle weights
const linkGeo = new THREE.TorusGeometry(0.07, 0.024, 6, 12), linkMat = mat('#a7adb5', { metalness: 0.7, roughness: 0.35 });
const links = []; for (let i = 0; i < 40; i++) { const l = new THREE.Mesh(linkGeo, linkMat); l.castShadow = true; scene.add(l); links.push(l); }
let linkI = 0;
const _ca = new THREE.Vector3(), _cb = new THREE.Vector3(), _cd = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
function chain(a, b) { _cd.subVectors(b, a); const L = _cd.length(), n = Math.max(2, Math.round(L / 0.11)); const q = new THREE.Quaternion().setFromUnitVectors(_up, _cd.clone().normalize());
  for (let k = 0; k < n && linkI < links.length; k++) { const l = links[linkI++]; l.visible = true; l.position.copy(a).addScaledVector(_cd, (k + 0.5) / n); l.quaternion.copy(q); l.rotateY(k % 2 ? Math.PI / 2 : 0); l.rotateX(Math.PI / 2); l.scale.set(1, 1.5, 1); } }
const chains = [];
const library = new THREE.Group(); library.position.set(400, 0, 0); scene.add(library);
{ box(14, 0.2, 12, '#8d6e63', 0, -0.1, 0, library); box(14, 10, 0.3, '#f3e5c8', 0, 5, -6, library); box(0.3, 10, 12, '#f3e5c8', -7, 5, 0, library); box(0.3, 10, 12, '#f3e5c8', 7, 5, 0, library);
  const ceil = box(14, 0.3, 12, '#efe3cf', 0, 10, 0, library); ceil.castShadow = false;
  const bookCols = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#f39c12', '#16a085', '#d35400'];
  const r = rng(31); FORCE_SHARP = true;
  for (const sx of [-4.5, 0, 4.5]) { box(4, 7, 1, '#6d4c41', sx, 3.5, -5.3, library); for (let row = 0; row < 5; row++) { box(3.8, 0.12, 0.9, '#5d4037', sx, 0.8 + row * 1.35, -5.2, library); let x = sx - 1.8; while (x < sx + 1.7) { const bw = 0.15 + r() * 0.12, bh = 0.7 + r() * 0.4; box(bw, bh, 0.6, bookCols[Math.floor(r() * bookCols.length)], x + bw / 2, 0.86 + row * 1.35 + bh / 2, -5.0, library); x += bw + 0.02; } } }
  FORCE_SHARP = false;
  const qs = sign(['QUIET PLEASE'], 4, 0.8, { w: 800, h: 160, bg: '#2e4057', fg: '#ffffff', size: 90 }); qs.position.set(0, 8.4, -5.8); library.add(qs);
  box(5, 1.1, 1.6, '#795548', 0, 0.55, 1.5, library); for (const x of [-3.2, 3.2]) { const pl = inst('pottedPlant', 3.5); pl.position.set(x * 1.75, 0, -4.2); library.add(pl); } { const lm = inst('lampRoundFloor', 3.4); lm.position.set(-6, 0, 2); library.add(lm); }
  for (const x of [-3.5, -1.5, 0.5, 2.5]) box(0.12, 0.12, 0.12, '#f1c40f', x, 9.8, 0, library);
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

// ---------- hook / loop helpers ----------
const HOOK_CAM = [[2.3, 2.1, 11.4], [1.75, 2.0, 10.0], [0, 1.6, 6], [0, 1.7, 6]];
function hookGuy(lt) {
  const c = burpGuy; c.at(0, 0, 6, 0.4); c.setExpr(lt < 0.22 ? 'smile' : 'shock');
  if (lt > 0.22) { c.g.position.y = ease((lt - 0.22) / 0.5) * 0.9 + (lt > 0.72 ? Math.sin(lt * 5) * 0.06 : 0); floaty(c, lt, 0.6); puff(0, 0.6, 5.6, lt - 0.22, 1.2); }
}
// snap zooms on key words so the frame changes roughly every 2 seconds
const PUNCH = [4.60, 11.78, 14.42, 20.02, 30.54, 33.86, 38.06, 40.72, 43.78, 46.56, 49.50, 56.04];
// ---------- shots ----------
const SHOTS = [
  // 1a. HOOK: close on a guy who farts and floats in the first quarter second
  { s: 0, e: 1.45, f(lt, u, t) {
    setTOD('day', V([0, 0, 6]));
    crowdIdle(t, 0, 24, 0, 7);
    hookGuy(lt);
    cam(HOOK_CAM[0], HOOK_CAM[1], HOOK_CAM[2], HOOK_CAM[3], u, 50);
  } },
  // 1b. wide reveal of the town, a second person floats on "one foot"
  { s: 1.45, e: 3.0, f(lt, u, t) {
    setTOD('day', V([0, 0, 0]));
    cam([16, 13, 30], [7, 5, 17], [0, 2.5, 4], [0, 1.8, 5], u, 50);
    crowdIdle(t, 0, 24, 0, 7);
    hookGuy(t);
    const k = crowd[30]; k.at(-3, 0, 4.5, 0.7); const l2 = t - 1.88; k.setExpr(l2 < 0 ? 'smile' : 'shock');
    if (l2 > 0) { k.g.position.y = ease(l2 / 0.5) * 0.9 + (l2 > 0.5 ? Math.sin(l2 * 5) * 0.06 : 0); floaty(k, t, 0.6); puff(-3, 0.6, 4.2, l2, 1.2); }
  } },
  // 2. beans guy on roof
  { s: 3.0, e: 6.11, f(lt, u, t) {
    const hs = houses[1]; const p = hs.position; const ry = roofAt(hs, p.x, p.z) + 0.02; const top = V([p.x, ry, p.z]);
    setTOD('day', top);
    const ang0 = Math.atan2(-p.x, -p.z); const c = beansGuy; c.at(p.x, ry, p.z, ang0); sit(c); eat(c, t); c.armL.rotation.x = -1.0; c.armL.rotation.z = 0.25; c.hold(beanCan, 'L'); beanCan.position.set(0, -0.05, 0.12); c.setExpr(lt > 2.2 ? 'happy' : 'eat');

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
    c.g.updateMatrixWorld(true); [c.legL, c.legR].forEach((lg, i) => { const foot = lg.localToWorld(V([0, -0.7, 0])); chain(foot, V([o.x - 1.5 + i, 0.5, o.z + 1.6])); });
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
    if (lt < 1.4) handCan(c, 'R', 0.5);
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
    cam([1.6, 5.2, 8], [0.4, 4.4, 3], [-0.9, 3.8, -8], [-1.0, 3.6, -7.5], u, 50);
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
    crowd.forEach((k, i) => { const [a, b, c] = crowdSeed[i]; const st = a * 2.2; const h = Math.max(0, (lt - st)) * (1.6 + b * 1.4); const sp = SEATS[i % SEATS.length]; k.at(sp[0], h, sp[1], sp[2]); if (h < 0.05) sit(k); k.setExpr(h > 0.2 ? (i % 3 ? 'shock' : 'happy') : 'nervous'); if (h > 0.05) floaty(k, t + i, 1); if (lt - st > 0 && lt - st < 1.1) puff(k.g.position.x, 0.5, k.g.position.z, lt - st, 0.8, 0xc3e88a, 3); });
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
    emptyBowls.visible = true; emptyBowls.position.set(1.15, 0, 9.5);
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
    L.armR.rotation.set(-2.6 + ((lt * 1.6) % 1) * 1.8, 0, 0); if (((lt * 1.6) % 1) < 0.45) handCan(L, 'R', 0);
    targets.forEach((p, i) => {
      const k = crowd[i]; const caught = lt > tt[i] + 0.55;
      const dy = caught ? -ease((lt - tt[i] - 0.95) / 1.2) * 14 : 0;
      k.at(p[0], p[1] + dy + Math.sin(t * 2 + i) * 0.2, p[2], Math.atan2(-p[0], -p[2])); floaty(k, t + i, caught ? 0.2 : 1);
      k.setExpr(caught ? 'happy' : 'shock');
      if (lt > tt[i] && !caught) { const u2 = (lt - tt[i]) / 0.55; can(lerp(0.6, p[0], u2), lerp(L.g.position.y + 1.6, p[1] + 1.8, u2) + Math.sin(u2 * Math.PI) * 1.5, lerp(0, p[2], u2), u2 * 9, u2 * 5); }
      if (caught) { k.armR.rotation.set(-2.2, 0, 0); handCan(k, 'R', 0.4); ring(p[0], p[1] + dy + 2.1, p[2], lt - tt[i] - 0.75, 0.9); }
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
    band.forEach((k, i) => { k.at(-2.4 + (i % 2) * 4.8, 0, 58 + lt * 2.2 + Math.floor(i / 2) * 2.5, 0); walk(k, lt * 2.2 / STRIDE * Math.PI * 2 + i * 0.4, 0.55); if (i === 1 || i === 3) k.armR.rotation.set(-1.5, 0, 0); k.setExpr('happy'); });
    crowd.forEach((k, i) => { if (i > 27) return; const side = i % 2 ? 1 : -1; k.at(side * (5 + (i % 3) * 0.7), 0.15, 50 + Math.floor(i / 2) * 2.1, side > 0 ? -Math.PI / 2 : Math.PI / 2); armsUp(k, t + i, 1); k.g.position.y = 0.15 + Math.abs(Math.sin(t * 5 + i)) * 0.25; k.setExpr('happy'); });
    grandma.at(-4.6, 0.15, 63, Math.PI / 2); armsUp(grandma, t, 1); grandma.setExpr('happy');
    drawConfetti(t, 0, 64, 14, 14);
    cam([0, 2.2, 80], [0, 2.5, 77], [0, 3, 62], [0, 4.5, 62], u, 50);
  } },
  // 22. tilt up: "I watched it from up here"
  { s: 61.74, e: 62.99, f(lt, u, t) {
    setTOD('morning', V([0, 0, 64])); leoBanner.visible = true;
    band.forEach((k, i) => { k.at(-2.4 + (i % 2) * 4.8, 0, 62 + lt * 2.2 + Math.floor(i / 2) * 2.5, 0); walk(k, lt * 2.2 / STRIDE * Math.PI * 2 + i * 0.4, 0.55); });
    drawConfetti(t, 0, 64, 14, 14);
    const L = leo; L.at(2, 34, 62, Math.PI * 0.9); leoPack.visible = false; crossArms(L); L.setExpr('deadpan'); L.legL.rotation.x = 0.2; L.legR.rotation.x = 0.1;
    cam([0, 3, 78], [0, 6, 76], [0, 6, 62], [1.5, 34.5, 62], u, 50);
  } },
  // 23. never burped (close-up in clouds) + pigeon lands
  { s: 62.99, e: 65.3, f(lt, u, t) {
    setTOD('morning', V([2, 34, 62]));
    const L = leo; L.at(2, 34 + Math.sin(t * 1.5) * 0.15, 62, Math.PI * 0.9); crossArms(L); L.setExpr('deadpan'); L.legL.rotation.x = 0.2; L.legR.rotation.x = 0.1;
    const hx = 2, hy = L.g.position.y + 2.55, hz = 62;
    const pu = ease((lt - 1.2) / 0.9);
    pigeon(lerp(hx + 5, hx, pu), lerp(hy + 3, hy, pu), lerp(hz - 3, hz - 0.1, pu), -1.2, t, pu < 1 ? 1 : 0.05);
    const dirx = Math.sin(Math.PI * 0.9), dirz = Math.cos(Math.PI * 0.9);
    cam([hx + dirx * 4.2, 36.2, hz + dirz * 4.2], [hx + dirx * 3.6, 36.1, hz + dirz * 3.6], [hx, 35.9, hz], [hx, 36.0, hz], clamp(lt / 3), 42);
  } },
  // 24. LOOP: drop from the sky straight back into the opening frame
  { s: 65.3, e: 99, f(lt, u, t) {
    const L = leo; L.at(2, 34 + Math.sin(t * 1.5) * 0.15, 62, Math.PI * 0.9); crossArms(L); L.setExpr('deadpan');
    pigeon(2, L.g.position.y + 2.55, 61.9, -1.2, t, 0.05);
    const tau = t - 66.2; // negative, reaching the frame before t = 0
    crowdIdle(tau, 0, 24, 0, 7); hookGuy(0);
    const dirx = Math.sin(Math.PI * 0.9), dirz = Math.cos(Math.PI * 0.9), e0 = ease(2.31 / 3);
    const p0 = [2 + dirx * lerp(4.2, 3.6, e0), lerp(36.2, 36.1, e0), 62 + dirz * lerp(4.2, 3.6, e0)], l0 = [2, lerp(35.9, 36.0, e0), 62];
    const k = clamp(lt / 0.86);
    setTOD(k < 0.5 ? 'morning' : 'day', V([0, 0, 6]));
    cam(p0, HOOK_CAM[0], l0, HOOK_CAM[2], k, lerp(42, 50, ease(k)));
  } },
];

// crowd helpers
function crowdIdle(t, from, to, zShift = 0, zMax = 99) {
  for (let i = from; i < to; i++) { const k = crowd[i]; const [a, b, c, d] = crowdSeed[i]; const ang = a * Math.PI * 2, r = 7 + b * 7;
    if (d < 0.4) { const dist = t * 1.4 + i * 3, a2 = ang + dist / r * (c < 0.5 ? 1 : -1); const x = Math.sin(a2) * r, z = Math.cos(a2) * r + zShift; if (z > zMax) continue; k.at(x, 0, z, a2 + (c < 0.5 ? Math.PI / 2 : -Math.PI / 2)); walk(k, dist / STRIDE * Math.PI * 2, 0.6); }
    else { if (Math.cos(ang) * r + zShift > zMax) continue; k.at(Math.sin(ang) * r, 0, Math.cos(ang) * r + zShift, ang + Math.PI + (c - 0.5)); if (d > 0.85) k.armR.rotation.z = 0.25 + Math.sin(t * 3 + i) * 0.1; } }
}
function crowdStreet(t, z0, z1) {
  for (let i = 0; i < 14; i++) { const k = crowd[i]; const [a, b, c] = crowdSeed[i]; const dir = c < 0.5 ? 1 : -1; const dist = t * 1.4 + b * 5; const side = i % 3 === 0 ? -1 : 1;
    k.at(side * (4.6 + c * 0.9), 0.16, z0 + a * (z1 - z0) + dir * dist, dir > 0 ? 0 : Math.PI); walk(k, dist / STRIDE * Math.PI * 2, 0.6); }
  const f1 = crowd[20]; f1.at(-6.6, 2.2 + Math.sin(t * 2) * 0.2, 41, Math.PI / 2); floaty(f1, t, 0.5); f1.setExpr('nervous');
  const f2 = crowd[21]; f2.at(-6.4, 0.16, 61.6, Math.PI / 2); f2.armR.rotation.set(-2.0, 0, 0); handCan(f2, 'R', 0.5); f2.setExpr('happy');
}
function crowdFloatBack(t, zc) {
  for (let i = 0; i < 12; i++) { const k = crowd[i]; const [a, b, c] = crowdSeed[i]; k.at(-7 + a * 14, 1.5 + b * 7, zc + 6 + c * 8, Math.PI + (a - 0.5)); floaty(k, t + i * 0.7, 0.6); k.setExpr(i % 2 ? 'nervous' : 'happy'); }
}
function seatCrowd(t, eating) {
  for (let n = 0; n < crowd.length && n < SEATS.length; n++) { const k = crowd[n], sp = SEATS[n]; if (Math.abs(sp[0] + 3.2) < 1.2 && sp[1] > 6) continue; k.at(sp[0], 0, sp[1], sp[2]); sit(k); if (eating) eat(k, t + n * 0.7); k.setExpr(n % 3 ? 'nervous' : 'eat'); }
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
const specials = [fest, tables, pot, sodaPile, leoPack, leoBanner, emptyBowls];
// ---------- channel profile pic: welcome sign in front of the town (renderAt(-1)) ----------
const pfpSign = new THREE.Group(); town.add(pfpSign); pfpSign.visible = false;
{ const wood = '#8a5a34';
  for (const x of [-2.6, 2.6]) box(0.36, 4.6, 0.36, wood, x, 2.3, -0.1, pfpSign);
  box(6.4, 3.4, 0.3, wood, 0, 3.3, -0.05, pfpSign);
  const face = sign(['IN THIS', 'WORLD...'], 5.9, 2.9, { w: 1180, h: 580, bg: '#fff4d9', fg: '#d62839', size: [150, 230], border: '#d62839' }); face.position.set(0, 3.3, 0.12); pfpSign.add(face);
  const tag = sign(['WELCOME!'], 2.6, 0.62, { w: 520, h: 124, bg: '#2a9d8f', fg: '#ffffff', size: 92 }); tag.position.set(0, 5.35, 0.02); pfpSign.add(tag);
  box(2.8, 0.75, 0.2, wood, 0, 5.35, -0.1, pfpSign);
}
function renderPfp() {
  for (const c of chars) c.reset(); for (const sp of specials) sp.visible = false;
  for (const p of puffs) p.visible = false; for (const r of rings) r.visible = false; for (const c of cans) c.visible = false; for (const p of pigeons) p.visible = false; for (const l of links) l.visible = false; confetti.visible = false;
  setTOD('day', V([0, 0, 10])); pfpSign.visible = true; const hid = town.children.filter(o => o.userData.lamp && o.position.z > 5); hid.forEach(o => o.visible = false); pfpSign.position.set(0, 0, 9); pfpSign.rotation.y = 0;
  fountain.visible = true; camera.position.set(0, 4.2, 33); camera.fov = 40; camera.updateProjectionMatrix(); camera.lookAt(0, 4.6, 9);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  renderer.render(scene, camera); pfpSign.visible = false; hid.forEach(o => o.visible = true);
  return renderer.domElement.toDataURL('image/png');
}
function renderAt(t) {
  if (t < 0) return renderPfp();
  for (const c of chars) c.reset();
  for (const s of specials) s.visible = false;
  for (const p of puffs) p.visible = false; for (const r of rings) r.visible = false; for (const c of cans) { c.visible = false; c.scale.set(1, 1, 1); } for (const l of links) l.visible = false; linkI = 0; for (const p of pigeons) p.visible = false;
  confetti.visible = false; puffI = ringI = canI = pigI = 0;
  const shot = SHOTS.find(s => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  shot.f(t - shot.s, (t - shot.s) / (shot.e - shot.s), t);
  { const p = PUNCH.filter(q => q > shot.s && q <= t && q < shot.e).pop(); if (p !== undefined) { const k = clamp((t - p) / 0.07); camera.fov *= lerp(1, 0.74, k); const sh = 0.05 * Math.exp(-(t - p) * 9); camera.position.x += Math.sin(t * 70) * sh; camera.position.y += Math.cos(t * 55) * sh; camera.updateProjectionMatrix(); } }
  fountain.visible = !tables.visible && !sodaPile.visible && !fest.visible;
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
