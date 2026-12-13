// In This World engine core: shared town, characters, effects and captions.
// Each episode bundle = core.js + episodes/<ep>/shots.js + footer.js (concatenated by render.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---------- free CC0/MIT assets (Kenney City Builder kit, Kenney/Quaternius props) ----------
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const ASSET_NAMES = ['town/building-small-a', 'town/building-small-b', 'town/building-small-c', 'town/building-small-d', 'town/pavement-fountain', 'town/road-straight', 'town/road-straight-lightposts', 'town/road-intersection',
  'town/tree_oak', 'town/tree_fat', 'town/tree_pine', 'town/tree_autumn', 'town/bush', 'town/bush_large', 'town/sedan', 'town/van', 'town/taxi', 'town/hatchback_sports', 'town/flower_red',
  'furniture/bedDouble', 'furniture/cabinetBedDrawerTable', 'furniture/lampRoundTable', 'furniture/rugRound', 'furniture/bear', 'furniture/bookcaseOpen', 'furniture/bookcaseClosedWide', 'furniture/books', 'furniture/tableRound', 'furniture/chairDesk', 'furniture/pottedPlant', 'furniture/lampRoundFloor', 'furniture/rugRectangle'];
const A = {};
await Promise.all(ASSET_NAMES.map(n => loader.loadAsync('/engine/assets/' + n + '.glb').then(g => {
  g.scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.material.map) m.material.map.anisotropy = 4; } });
  A[n.split('/')[1]] = g.scene;
})));
function inst(name, sx, sy = sx, sz = sx) { const o = A[name].clone(); o.scale.set(sx, sy, sz); return o; }

const W = 720, H = 1280;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // PCF honours shadow.radius = soft edges
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const out = document.createElement('canvas');
out.width = W; out.height = H;
const ctx = out.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 2500);

// ---------- LOOK v2: cinematic post (depth of field, bloom, grade). Episodes may set DOF / BLOOM / GRADE per shot (reset every frame). ----------
let DOF = 1, BLOOM = 0, GRADE = 1, FOCUS = null; // FOCUS: optional Vector3 to focus on instead of the camera's look point
const _rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
_rt.depthTexture = new THREE.DepthTexture(W, H); _rt.depthTexture.type = THREE.FloatType;
const composer = new EffectComposer(renderer, _rt);
composer.addPass(new RenderPass(scene, camera));
// depth of field: blur gathered at half resolution (cheap on the CPU renderer), then blended over the sharp frame by circle of confusion
const DOF_GLSL = `#include <packing>
  uniform sampler2D tDiffuse, tDepth; uniform float focus, aperture, maxblur, near, far, aspect; varying vec2 vUv;
  float vz(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, near, far); }
  float coc(float z){ return clamp(aperture * abs(z - focus) / (z * focus), 0.0, maxblur); }`;
class DofPass extends Pass {
  constructor() { super();
    this.u = { tDiffuse: { value: null }, tDepth: { value: null }, tBlur: { value: null }, focus: { value: 5 }, aperture: { value: 0.05 }, maxblur: { value: 0.012 }, near: { value: 0.1 }, far: { value: 2500 }, aspect: { value: W / H } };
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
    this.half = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType });
    this.blurQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vs, fragmentShader: DOF_GLSL + `
      void main(){ float z0 = vz(vUv); float k0 = coc(z0); vec3 acc = texture2D(tDiffuse, vUv).rgb; float ws = 1.0;
        for (int i = 0; i < 24; i++) { float fi = float(i) + 0.5; float r = sqrt(fi / 24.0) * maxblur; float a = fi * 2.39996;
          vec2 uv = vUv + vec2(cos(a) / aspect, sin(a)) * r; float zi = vz(uv); float ki = coc(zi); if (zi > z0) ki = min(ki, k0);
          float w = smoothstep(r - 0.002, r + 0.0005, ki); acc += texture2D(tDiffuse, uv).rgb * w; ws += w; }
        gl_FragColor = vec4(acc / ws, 1.0); }` }));
    this.mixQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vs, fragmentShader: DOF_GLSL + `
      uniform sampler2D tBlur;
      void main(){ vec4 c = texture2D(tDiffuse, vUv); float k = coc(vz(vUv)); gl_FragColor = vec4(mix(c.rgb, texture2D(tBlur, vUv).rgb, smoothstep(0.0006, 0.003, k)), c.a); }` }));
  }
  render(renderer, writeBuffer, readBuffer) {
    this.u.tDiffuse.value = readBuffer.texture; this.u.tDepth.value = readBuffer.depthTexture;
    renderer.setRenderTarget(this.half); this.blurQ.render(renderer);
    this.u.tBlur.value = this.half.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.mixQ.render(renderer);
  }
}
const dofPass = new DofPass(); dofPass.uniforms = dofPass.u;
composer.addPass(dofPass);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.45, 0.82); composer.addPass(bloomPass);
composer.addPass(new OutputPass());
// soft key light that rides with the camera so faces never go dark (strength set per time of day)
const camKey = new THREE.DirectionalLight(0xfff1e0, 0.35); scene.add(camKey); scene.add(camKey.target);
function lookPost() {
  const f = FOCUS ? camera.position.distanceTo(FOCUS) : camera.position.distanceTo(look);
  dofPass.enabled = DOF > 0; dofPass.uniforms.focus.value = Math.max(0.5, f); dofPass.uniforms.aperture.value = 0.05 * DOF;
  dofPass.uniforms.maxblur.value = 0.012 * Math.min(1, DOF);
  bloomPass.enabled = BLOOM > 0; bloomPass.strength = 0.55 * BLOOM;
  camKey.position.copy(camera.position).add(_ck.set(0.6, 1.2, 0).applyQuaternion(camera.quaternion)); camKey.target.position.copy(FOCUS || look);
}
const _ck = new THREE.Vector3();
// fabric weave for clothes, strand streaks for hair (multiplied with the base colour, also used as bump)
function grainTex(kind) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(kind === 'hair' ? 5 : 9);
  g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, 256, 256);
  if (kind === 'hair') { for (let i = 0; i < 900; i++) { const x = r() * 256, v = 150 + r() * 105 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 30, 90, x + (r() - 0.5) * 30, 170, x + (r() - 0.5) * 20, 256); g.stroke(); } }
  else { const d = g.getImageData(0, 0, 256, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4, w = ((x + y) % 4 < 2 ? 6 : -6) + ((x % 3) ? 0 : -5), v = 222 + (r() - 0.5) * 34 + w; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; } g.putImageData(d, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(kind === 'hair' ? 2 : 3, kind === 'hair' ? 1 : 3); t.anisotropy = 4; return t; }
const FABRIC = grainTex('cloth'), STRANDS = grainTex('hair');
const clothCache = {};
function cloth(color) { return clothCache[color] || (clothCache[color] = new THREE.MeshStandardMaterial({ color, map: FABRIC, bumpMap: FABRIC, bumpScale: 1.2, roughness: 0.9 })); }
function hairMat(color) { const k = 'h' + color; return clothCache[k] || (clothCache[k] = new THREE.MeshStandardMaterial({ color, map: STRANDS, bumpMap: STRANDS, bumpScale: 2, roughness: 0.55 })); }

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
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 220 });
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
  BLOOM = o.win > 0 ? 1 : 0; camKey.intensity = name === 'night' ? 1.3 : name === 'sunset' ? 0.7 : 0.35; camKey.color.set(name === 'night' ? 0xc8d4ff : 0xfff1e0);
  sun.target.position.copy(focus);
  sun.position.copy(focus).add(V(o.sunOffset));
  stars.visible = name === 'night'; moon.visible = name === 'night'; sunDisk.visible = name === 'sunset';
}

// ---------- faces ----------
const faceCache = {};
function faceTex(expr, skin, extra = {}, decal = false) {
  const key = expr + skin + JSON.stringify(extra) + decal;
  if (faceCache[key]) return faceCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!decal) { g.fillStyle = skin; g.fillRect(0, 0, 128, 128); }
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
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (!decal) { t.repeat.set(2.6, 1); t.offset.set(-0.8, 0); }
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
  box(0.36, 0.8, 0.4, cloth(pants), 0, -0.4, 0, legL); box(0.36, 0.8, 0.4, cloth(pants), 0, -0.4, 0, legR);
  box(0.38, 0.12, 0.46, o.shoes || '#2a2a2a', 0, -0.76, 0.03, legL); box(0.38, 0.12, 0.46, o.shoes || '#2a2a2a', 0, -0.76, 0.03, legR);
  box(0.8, 0.82, 0.42, cloth(shirt), 0, 0.41, 0, hips);
  if (o.sash) { const s = box(0.14, 0.95, 0.44, o.sash, 0, 0.42, 0.005, hips); s.rotation.z = 0.7; }
  if (o.stripe) box(0.82, 0.12, 0.44, o.stripe, 0, 0.5, 0, hips);
  const armL = new THREE.Group(); armL.position.set(-0.54, 0.74, 0); hips.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.54, 0.74, 0); hips.add(armR);
  for (const a of [armL, armR]) { box(0.28, 0.5, 0.32, cloth(o.sleeve || shirt), 0, -0.2, 0, a); box(0.26, 0.3, 0.3, skin, 0, -0.6, 0, a); }
  const headG = new THREE.Group(); headG.position.y = 1.08; hips.add(headG);
  const handL = new THREE.Object3D(); handL.position.set(0, -0.74, 0.04); armL.add(handL);
  const handR = new THREE.Object3D(); handR.position.set(0, -0.74, 0.04); armR.add(handR);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(o.expr || 'smile', skin, o.faceExtra, true), roughness: 0.6, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const sk = mat(skin);
  const headTopColor = o.hair && o.hairStyle !== 'bald' ? mat(o.hair) : sk;
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.56, 0.56, 4, 0.15), sk);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), faceMat); face.position.set(0, -0.02, 0.281); headG.add(face);
  head.castShadow = true; headG.add(head);
  if (o.hair) {
    if (o.hairStyle === 'bald') { const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.2, 24, 1, true, Math.PI / 2 + 0.3, Math.PI - 0.6), mat(o.hair)); ring.material.side = THREE.DoubleSide; headG.add(ring); }
    else {
      { const hm = hairMat(o.hair); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hm); cap.scale.set(0.97, 0.62, 0.86); cap.position.set(0, 0.24, -0.02); /* fit the head: no brim over the face */ cap.castShadow = true; headG.add(cap);
        const back = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.46, 24, 1, false, Math.PI / 2 + 0.25, Math.PI - 0.5), hm); back.position.set(0, 0.04, 0); back.material.side = THREE.DoubleSide; back.castShadow = true; headG.add(back);
        const fringe = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.08, 24, 1, true, -Math.PI / 2 - 0.15, Math.PI + 0.3), hm); fringe.position.y = 0.25; fringe.scale.z = 0.94; headG.add(fringe);
        // clumps: tapered tufts around the crown and a ragged fringe, so hair reads as hair, not a helmet
        if (o.hairStyle !== 'bun' && o.hairStyle !== 'neat') { const hr = rng(o.hair.length * 13 + (o.name || '').length * 7 + (o.shirt || '').charCodeAt(2)); const tg = new THREE.ConeGeometry(0.1, 0.19, 4); tg.translate(0, 0.07, 0);
          const up = V([0, 1, 0]), d = new THREE.Vector3();
          for (let i = 0; i < 30; i++) { const az = (i / 22) * Math.PI * 2 + hr() * 0.3, el = 0.25 + hr() * 0.9; d.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
            if (d.z > 0.3 && d.y < 0.85) continue; /* no crown tufts jutting out over the forehead */ const t = new THREE.Mesh(tg, hm); t.position.set(d.x * 0.27, 0.2 + d.y * 0.16, d.z * 0.27 - 0.02); d.y += 0.5; d.z -= 0.15; t.quaternion.setFromUnitVectors(up, d.normalize()); t.scale.set(0.8 + hr() * 0.5, 0.7 + hr() * 0.6, 0.6 + hr() * 0.3); t.rotateY(hr() * 3); headG.add(t); }
          for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(tg, hm); const x = -0.24 + i * 0.096 + (hr() - 0.5) * 0.03; t.position.set(x, 0.3, 0.255); d.set(x * 0.6, -1, 0.28).normalize(); t.quaternion.setFromUnitVectors(up, d); t.scale.set(1.0, 0.4 + hr() * 0.2, 0.55); /* fringe hugs the forehead, ends above the eyes */ headG.add(t); } } }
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
    name: o.name || '', g, hips, legL, legR, armL, armR, headG, handL, handR, held: [], faceMat, skin, faceExtra: o.faceExtra, extras, expr: o.expr || 'smile',
    setExpr(e) { if (e !== this.expr) { this.expr = e; this.faceMat.map = faceTex(e, this.skin, this.faceExtra, true); this.faceMat.needsUpdate = true; } },
    reset() { for (const p of this.held) { if (p.parent) p.parent.remove(p); } this.held.length = 0; this.g.visible = false; this.g.rotation.set(0, 0, 0); this.g.scale.setScalar(1); this.hips.position.y = 0.8; this.hips.rotation.set(0, 0, 0); this.hips.scale.set(1, 1, 1); for (const p of [this.legL, this.legR, this.armL, this.armR, this.headG]) p.rotation.set(0, 0, 0); },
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
for (let k = 0, z = 22.5; z < 140; z += 7, k++) { const rd = inst(k % 3 === 1 ? 'road-straight-lightposts' : 'road-straight', 7, 4, 7); rd.position.set(0, 0.06, z); rd.userData.lampTile = k % 3 === 1; town.add(rd); }
for (const x of [-5.3, 5.3]) { const sw = box(3.6, 0.16, 120, '#d8d1c3', x, 0.08, 79, town, { sharp: true }); sw.castShadow = false; }

const HOUSES = ['building-small-a', 'building-small-b', 'building-small-c', 'building-small-d'];
const HS = 6.5;
const raycaster = new THREE.Raycaster();
function makeHouse(ci, kind, fridge = false) {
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


const crowd = [];
{ const r = rng(42); const skins = ['#f3c79f', '#e0ac69', '#c68642', '#8d5524', '#f1c27d', '#ffdbac']; const shirts = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5', '#00bbf9', '#fb8500', '#8ac926', '#ff595e']; const hairs = ['#1d1d1d', '#5b3a1e', '#b5651d', '#e6c27a', '#a52a2a', '#7f7f7f'];
  const exprs = ['smile', 'happy', 'grin', 'nervous', 'eat'];
  for (let i = 0; i < 40; i++) crowd.push(makeChar({ skin: skins[Math.floor(r() * 6)], shirt: shirts[Math.floor(r() * 10)], pants: ['#2c2f4a', '#3d5a80', '#4a4e69', '#6c584c'][Math.floor(r() * 4)], hair: hairs[Math.floor(r() * 6)], hairStyle: ['short', 'bun', 'spiky', 'short'][Math.floor(r() * 4)], hat: r() < 0.15 ? 'cap' : null, hatColor: shirts[Math.floor(r() * 10)], expr: exprs[Math.floor(r() * 5)] })); }
const crowdSeed = []; { const r = rng(77); for (let i = 0; i < 40; i++) crowdSeed.push([r(), r(), r(), r()]); }

// ---------- camera ----------
const look = new THREE.Vector3();
// ---------- motion helpers: easing with wind-up and overshoot ----------
// easeOutBack: overshoots then settles (pops, arms landing). easeInOutBack: small wind-up, then overshoot.
function easeOutBack(x, s = 1.7) { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }
function easeInOutBack(x, s = 1.5) { x = clamp(x); const c = s * 1.525; return x < 0.5 ? (Math.pow(2 * x, 2) * ((c + 1) * 2 * x - c)) / 2 : (Math.pow(2 * x - 2, 2) * ((c + 1) * (2 * x - 2) + c) + 2) / 2; }
// settle: damped wobble after an impact, 0 at t=0 and fading out (use as an added offset)
function settle(t, freq = 9, damp = 5) { return t <= 0 ? 0 : Math.sin(t * freq) * Math.exp(-t * damp); }
// act: blend from pose a to pose b with wind-up + overshoot; a/b = {part: [x, y, z]} on a character
function act(c, a, b, k, s = 1.4) { const e = easeInOutBack(k, s); for (const part of Object.keys(b)) { const A = a[part] || [0, 0, 0], B = b[part]; c[part].rotation.set(lerp(A[0], B[0], e), lerp(A[1], B[1], e), lerp(A[2], B[2], e)); } }
// squash: quick squash-and-stretch on landing (scale y down, x/z out, then settle)
function squash(c, t, amt = 0.12) { const w = settle(t, 16, 7) * amt; c.hips.scale.set(1 + w * 0.5, 1 - w, 1 + w * 0.5); }

// ---------- interiors: a room in the town scene hides the town grass while the camera is inside it ----------
const INTERIORS = [];
function makeInterior(x, z, w, d) { const r = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }; INTERIORS.push(r); return r; }
function inInterior(p) { return INTERIORS.some(r => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1); }

// handheld camera drift, on by default; an episode can set HANDHELD = 0 (or more for a shakier feel)
let HANDHELD = 1;

function cam(p0, p1, l0, l1, u, fov = 50, shake = 0, t = 0) {
  const e = ease(u);
  camera.position.lerpVectors(V(p0), V(p1), e);
  look.lerpVectors(V(l0), V(l1), e);
  if (shake) { camera.position.x += Math.sin(t * 61) * shake; camera.position.y += Math.sin(t * 47 + 1) * shake; }
  camera.fov = fov; camera.updateProjectionMatrix();
  camera.lookAt(look);
}

// crowd helpers
function crowdIdle(t, from, to, zShift = 0, zMax = 99) {
  for (let i = from; i < to; i++) { const k = crowd[i]; const [a, b, c, d] = crowdSeed[i]; const ang = a * Math.PI * 2, r = 7 + b * 7;
    if (d < 0.4) { const dist = t * 1.4 + i * 3, a2 = ang + dist / r * (c < 0.5 ? 1 : -1); const x = Math.sin(a2) * r, z = Math.cos(a2) * r + zShift; if (z > zMax) continue; k.at(x, 0, z, a2 + (c < 0.5 ? Math.PI / 2 : -Math.PI / 2)); walk(k, dist / STRIDE * Math.PI * 2, 0.6); }
    else { if (Math.cos(ang) * r + zShift > zMax) continue; k.at(Math.sin(ang) * r, 0, Math.cos(ang) * r + zShift, ang + Math.PI + (c - 0.5)); if (d > 0.85) k.armR.rotation.z = 0.25 + Math.sin(t * 3 + i) * 0.1; } }
}
function crowdStreet(t, z0, z1) {
  for (let i = 0; i < 14; i++) { const k = crowd[i]; const [a, b, c] = crowdSeed[i]; const dir = c < 0.5 ? 1 : -1; const dist = t * 1.4 + b * 5; const side = i % 3 === 0 ? -1 : 1;
    k.at(side * (4.6 + c * 0.9), 0.16, z0 + a * (z1 - z0) + dir * dist, dir > 0 ? 0 : Math.PI); walk(k, dist / STRIDE * Math.PI * 2, 0.6); }
}
function crowdFloatBack(t, zc) {
  for (let i = 0; i < 12; i++) { const k = crowd[i]; const [a, b, c] = crowdSeed[i]; k.at(-7 + a * 14, 1.5 + b * 7, zc + 6 + c * 8, Math.PI + (a - 0.5)); floaty(k, t + i * 0.7, 0.6); k.setExpr(i % 2 ? 'nervous' : 'happy'); }
}


// ---------- captions ----------
let WORDS = [];
let KEY = new Set(); // episodes add their own keywords
function drawCaption(t) {
  let w = null;
  for (let i = 0; i < WORDS.length; i++) { const x = WORDS[i]; const next = WORDS[i + 1]; const end = next ? Math.min(next.s, x.e + 0.35) : x.e + 0.4; if (t >= x.s && t < end) { w = x; break; } }
  if (!w) return;
  const txt = w.w.toUpperCase().replace(/[.,!?"]/g, '');
  const pop = 1 + 0.22 * clamp(1 - (t - w.s) / 0.12);
  let size = 104;
  ctx.font = `900 ${size}px Inter`;
  const mw = ctx.measureText(txt).width;
  if (mw > W * 0.74) size = Math.floor(size * W * 0.74 / mw); // room for the outline and the pop-in scale
  ctx.save(); ctx.translate(W / 2, H * 0.64); ctx.scale(pop, pop);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 20; ctx.strokeStyle = '#111111'; ctx.strokeText(txt, 0, 0);
  ctx.fillStyle = txt.split(' ').some(k => KEY.has(k)) ? '#ffd23f' : '#ffffff'; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
