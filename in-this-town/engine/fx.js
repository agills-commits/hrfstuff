// ===================== engine/fx.js: the In This World effects library =====================
// Bundled by render.js between core.js and the episode's shots.js, so every episode can call `fx.*`.
// The footer calls fx.begin(t) / fx.update(t) / fx.draw2d(ctx, t) every frame; episodes never call those.
//
// RULES
// - Every effect is a pure function of t and its own arguments (seeded randomness, no state between frames),
//   so chunked renders and loop frames match.
// - t0 is always THE MOMENT of the effect (the sound, the pop, the hit): sync the sfx in audio.py to t0.
//   A few effects wind up just before t0 (vanish squashes from t0 - 0.2, transform swirls from t0 - 0.5).
// - Call an effect from a shot function (it then exists only while that shot is on screen; best for anything that
//   touches a character), or once at the top level of shots.js (it then exists in every shot whose camera sees it).
// - Anchors: a character from makeChar (pops sit above the head, sounds come from its feet or mouth),
//   any Object3D, a THREE.Vector3, or an [x, y, z] array. A character or object that is hidden this frame shows no effect.
// - Sounds (squeak, hiccup, honk, boo, burp) = fx.sound: ripples + a pop-up word. NEVER a coloured gas cloud.
//   Gas (fx.smell, weather 'smoke') is only for smells, steam and smoke.
// - Bright effects glow by themselves under the Look v2 bloom at night and sunset. Day shots need nothing.
// - Size 1 suits a character 4 to 7 m from the camera; use 0.6 to 0.8 in close-ups.
//
// QUICK EXAMPLES (inside a shot's f(lt, u, t); the sfx goes at the same t0 in audio.py)
//   fx.sound(5.16, 'SQUEAK!', baker);                          squeaky shoe: ripples from the feet + pop-up word
//   fx.sound(8.5, 'HIC!', max, { size: 0.8 });                  hiccup: ripples from the mouth + pop-up word
//   fx.teleport(8.78, max, { mode: 'out' }); fx.teleport(9.4, max, { mode: 'in' });
//   fx.impact(12.0, [x, 0.03, z], { kind: 'crash' });           dust + bricks + impact star + speed lines + shake
//   fx.pop(12.04, 'CRASH!', V([x, 1.4, z]));                     a word for a thing (not a character)
//   fx.weather('snow', { density: 1.2 });                        fills the view of this shot
//
// POP-UP WORDS (comic burst, drawn on the 2D canvas. Auto layout: out of the caption band, inside the frame, stepping
//   aside from other pops and from the speaker's face. Slots are fixed from the list of pops, so layout depends only on t)
//   fx.pop(t0, 'SQUEAK!', anchor, { size: 1, color, color2, text, life: 0.95, lines: true, tilt, side: 0 })
//       color = burst fill, color2 = outer burst, text = letter fill. Known words (SQUEAK HONK ACHOO BOO SPLAT POP HIC
//       BURP BONK WHOOSH ZAP CRASH BOOM...) get a curated palette. side -1/1 nudges it left/right of the anchor.
// SOUNDS
//   fx.ripples(t0, anchor, { source: 'feet'|'mouth'|'head'|'center', size: 1, color: '#fff', n: 3, dir: 'both'|'left'|'right'|'up', life: 0.6 })
//   fx.sound(t0, 'SQUEAK!', char, { source, size, color..., ripples: {...} })   ripples at the source + the pop-up word.
//       source defaults: SQUEAK -> feet, HIC/ACHOO/BURP/BOO/HA -> mouth, otherwise center.
//   fx.smell(t0, anchor, { color: '#9be35a', dur: 1.6, size: 1 })   wavy stink lines + a faint cloud (smells only).
// MAGIC AND TELEPORTS (character effects: place the character as usual in the shot, fx does the scale and visibility)
//   fx.teleport(t0, char, { mode: 'out'|'in', size: 1, color })   full kit: squash/stretch, flash, rings, star burst,
//       sparkles, colourful cartoon smoke balls. 'out' hides the char from t0 (until a later 'in' on it);
//       'in' hides it before t0 and pops it in with overshoot. The burst follows the character's current spot: if it
//       reappears elsewhere within ~1 s in the same shot, pass at: [x, y, z] (the vanish spot, feet) to the 'out' call.
//   fx.vanish(t0, char, opts) / fx.appear(t0, char, opts)   lighter: squash/stretch + flash + ring + sparkles.
//   fx.transform(t0, char, { color })   sparkle swirl from t0 - 0.5, flash + boing at t0: swap the look at t >= t0.
//   Pieces: fx.flash(t0, pos, { size, color, screen: 0 }), fx.rings(t0, pos, { size, color, n: 2, flat: false }),
//       fx.sparkles(t0, pos, { size, color, n: 14, life: 0.9 }), fx.puff(t0, pos, { size, colors, n: 24, life: 0.9 }),
//       fx.stars(t0, pos, { size, color, n: 6 }), fx.screenFlash(t0, { alpha: 0.6, color: '#fff' })
// IMPACTS
//   fx.impact(t0, pos, { kind: 'dust'|'debris'|'splat'|'crash'|'land', size: 1, shake, color, colors, star, lines })
//       dust = billowing dust ring; debris = chunky brick bits with gravity and a bounce; splat = decal + droplets
//       (color = splat colour, stay: 2.5 s, normal for walls); crash = dust + debris + impact star + speed lines + shake;
//       land = small dust ring for a landing. shake defaults: crash 0.5, debris 0.3, splat/land 0.15, dust 0.
//   Pieces: fx.dust, fx.debris, fx.splat (same args as impact), fx.shake(t0, amount = 0.3, dur = 0.45),
//       fx.speedLines(t0, anchorOrNull, { dur: 0.45, color: '#fff', n: 56 }), fx.impactStar(t0, pos, { size })
// WEATHER AND PARTICLES (fill the camera's view wherever it looks; nothing passes through the lens)
//   fx.weather(kind, { density: 1, wind: [x, z], color, from, to, center, radius, top })
//       kinds: 'snow' | 'petals' | 'confetti' | 'embers' | 'lava' (needs center) | 'smoke' (needs center).
//       Call it inside a shot for that shot, or at the top level with from/to (seconds) for a time window.
//       center = [x, y, z] (or an anchor) makes embers/smoke/lava a local emitter (chimney, volcano, campfire);
//       radius / height / size scale the emitter (lava size 0.4 = a table-top volcano).
// =============================================================================================
const fx = (() => {
  const TAU = Math.PI * 2, FR = 1 / 24;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  // ---------- seeded, stateless randomness ----------
  function hs(...a) { let h = 2166136261; for (const v of a) { const s = String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h = Math.imul(h ^ 0x5bd1, 16777619); } return h >>> 0; }
  function rr(seed, i) { let x = (seed ^ Math.imul(i + 1, 0x9E3779B1)) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
  const mod = (a, n) => ((a % n) + n) % n;

  // ---------- registry: load-time calls persist, calls made during a frame live for that frame only ----------
  const PERM = [], FRM = []; let inFrame = false, ALL = [], frameNo = 0;
  function keyOf(a) { if (!a) return 'none'; if (Array.isArray(a)) return a.map(v => (+v).toFixed(2)).join(','); if (a.isVector3) return a.x.toFixed(2) + ',' + a.y.toFixed(2) + ',' + a.z.toFixed(2); if (a.g && a.headG) return 'c' + (a.name || chars.indexOf(a)); if (a.isObject3D) return 'o' + (a.name || a.id); return '?'; }
  function add(type, t0, a, o = {}, extra = {}) {
    init();
    const e = { type, t0: +t0, a, o, ...extra }; e.seed = hs(type, (+t0).toFixed(3), keyOf(a), extra.text || '', o.seed || 0);
    const L = inFrame ? FRM : PERM; e.seq = (inFrame ? 1e6 : 0) + L.length; L.push(e); return e;
  }

  // ---------- anchors ----------
  const isChar = a => a && a.g && a.headG;
  function shown(o) { while (o) { if (!o.visible && o.userData._fxHid !== frameNo) return false; o = o.parent; } return true; }
  function anchor(a, where, out) {
    if (!a) return null;
    if (Array.isArray(a)) return out.set(a[0], a[1], a[2]);
    if (a.isVector3) return out.copy(a);
    if (isChar(a)) { if (!shown(a.g)) return null; a.g.updateMatrixWorld(true);
      if (where === 'feet') return a.g.localToWorld(out.set(0, 0.1, 0.12));
      if (where === 'mouth') return a.headG.localToWorld(out.set(0, -0.1, 0.32));
      if (where === 'head') return a.headG.localToWorld(out.set(0, 0.42, 0));
      return a.hips.localToWorld(out.set(0, 0.35, 0)); }
    if (a.isObject3D) { if (!shown(a)) return null; a.updateMatrixWorld(true); return a.getWorldPosition(out); }
    return null;
  }
  const _sp = new THREE.Vector3();
  function toScreen(p, out) { _sp.copy(p).project(camera); if (_sp.z > 1 || _sp.z < -1) return null; out[0] = (_sp.x * 0.5 + 0.5) * W; out[1] = (-_sp.y * 0.5 + 0.5) * H; return out; }
  // pixels per metre at a world point (for 2D effects that should shrink with distance)
  const _cd = new THREE.Vector3();
  function ppm(p) { _cd.copy(p).sub(camera.position); const d = Math.max(0.3, _cd.dot(camera.getWorldDirection(_v9))); return H / (2 * Math.tan(camera.fov * Math.PI / 360) * d); }
  const _v9 = new THREE.Vector3();

  // ---------- GPU resources: created lazily (first fx call, or the first frame), after every load-time object of the
  // episode, so old episodes keep their object ids and render exactly as before ----------
  const POOLS = []; let P = null, splats = null, splatTex = null, ready = false;
  function init() { if (ready) return; ready = true;
    // ---------- textures and geometry ----------
    function canvasTex(s, draw) { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
    const haloTex = canvasTex(64, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
    const dotTex = canvasTex(32, (g, s) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.42, 0, TAU); g.fill(); });
    const softTex = canvasTex(128, (g, s) => { for (let k = 0; k < 6; k++) { const x = s / 2 + Math.cos(k * 1.1) * (k ? s * 0.16 : 0), y = s / 2 + Math.sin(k * 1.1) * (k ? s * 0.13 : 0), r = k ? s * 0.25 : s * 0.33; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
    // splat decal shapes: blob + arms + droplets (white, tinted by colour)
    splatTex = [0, 1, 2].map(k => canvasTex(256, (g, s) => { const r = rng(101 + k * 17), c = s / 2; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round';
      g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, rad = s * (0.24 + 0.035 * Math.sin(a * 5 + k) + 0.02 * Math.sin(a * 11)); i ? g.lineTo(c + Math.cos(a) * rad, c + Math.sin(a) * rad) : g.moveTo(c + Math.cos(a) * rad, c + Math.sin(a) * rad); } g.fill();
      const n = 9 + k * 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.5, d = s * (0.3 + r() * 0.13), w = s * (0.03 + r() * 0.04);
        g.lineWidth = w * 1.4; g.beginPath(); g.moveTo(c + Math.cos(a) * s * 0.2, c + Math.sin(a) * s * 0.2); g.lineTo(c + Math.cos(a) * d, c + Math.sin(a) * d); g.stroke();
        g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, w * 1.25, 0, TAU); g.fill();
        if (r() < 0.7) { const d2 = d + s * (0.05 + r() * 0.06); g.beginPath(); g.arc(c + Math.cos(a + 0.12) * d2, c + Math.sin(a + 0.12) * d2, w * 0.6, 0, TAU); g.fill(); } }
      // glossy highlight (slightly brighter than the tint) and a darker rim, baked as grey levels
      const d = g.getImageData(0, 0, s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = (y * s + x) * 4; if (!d.data[i + 3]) continue; const rr2 = Math.hypot(x - c, y - c) / (s * 0.5); const v = 235 - 40 * sm(0.35, 0.95, rr2); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; } g.putImageData(d, 0, 0);
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(c - s * 0.07, c - s * 0.08, s * 0.07, s * 0.035, -0.6, 0, TAU); g.fill(); }));
    const TOONG = new THREE.DataTexture(new Uint8Array([105, 180, 255]), 3, 1, THREE.RedFormat); TOONG.minFilter = TOONG.magFilter = THREE.NearestFilter; TOONG.needsUpdate = true;
    function toon(glow, o = {}) { const m = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOONG, ...o });
      m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * ' + glow.toFixed(3) + ';'); };
      m.customProgramCacheKey = () => 'fxtoon' + glow; return m; }
    function glowStd(glow, o = {}) { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, ...o });
      m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * ' + glow.toFixed(3) + ';'); };
      m.customProgramCacheKey = () => 'fxstd' + glow; return m; }
    function starShape(n, ro, ri) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + Math.PI / 2, r = i % 2 ? ri : ro; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; }
    const starGeo = new THREE.ExtrudeGeometry(starShape(5, 1, 0.5), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 2, curveSegments: 1 }); starGeo.center();
    const twShape = new THREE.Shape(); twShape.moveTo(0, 1); twShape.quadraticCurveTo(0.1, 0.1, 1, 0); twShape.quadraticCurveTo(0.1, -0.1, 0, -1); twShape.quadraticCurveTo(-0.1, -0.1, -1, 0); twShape.quadraticCurveTo(-0.1, 0.1, 0, 1);
    const twGeo = new THREE.ShapeGeometry(twShape, 5);
    // a little toy brick (2 studs) for debris
    function mergeGeos(list) { const pos = [], nor = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g; }
    const brickGeo = (() => { const b = new THREE.BoxGeometry(1, 0.6, 0.5); const s1 = new THREE.CylinderGeometry(0.16, 0.16, 0.16, 10); s1.translate(-0.25, 0.38, 0); const s2 = s1.clone(); s2.translate(0.5, 0, 0); return mergeGeos([b, s1, s2]); })();
    const petalGeo = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(0.45, -0.25, 0.4, 0.3, 0, 0.5); s.bezierCurveTo(-0.4, 0.3, -0.45, -0.25, 0, -0.5); const g = new THREE.ShapeGeometry(s, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.35 * p.getX(i) * p.getX(i) - 0.08 * p.getY(i)); g.computeVertexNormals(); return g; })();

    // ---------- pools (instanced, hidden when unused, so an episode that never calls fx renders exactly as before) ----------
    function pool(geo, material, max, extraAttr) { const m = new THREE.InstancedMesh(geo, material, max); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
      if (extraAttr) geo.setAttribute(extraAttr, new THREE.InstancedBufferAttribute(new Float32Array(max), 1));
      m.frustumCulled = false; m.visible = false; m.count = 0; m.castShadow = m.receiveShadow = false; scene.add(m); const P = { m, n: 0, max, ex: extraAttr ? geo.attributes[extraAttr] : null }; POOLS.push(P); return P; }
    const ringMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
      vertexShader: 'attribute float iT; varying vec2 vUv; varying vec3 vC; varying float vT; void main(){ vUv = uv; vC = instanceColor; vT = iT; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv; varying vec3 vC; varying float vT; void main(){ float r = length(vUv * 2.0 - 1.0); if (r > 1.0 || r < 1.0 - vT) discard; float e = (r - (1.0 - vT)) / max(vT, 1e-3); float core = 1.0 - abs(e * 2.0 - 1.0); gl_FragColor = vec4(mix(vC, vec3(max(vC.r, max(vC.g, vC.b))), 0.55 * smoothstep(0.3, 1.0, core)), 1.0); }' });
    const smokeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: softTex } },
      vertexShader: 'attribute float iA; varying vec2 vUv; varying vec3 vC; varying float vA; void main(){ vUv = uv; vC = instanceColor; vA = iA; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 vUv; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(vC * t.rgb, t.a * vA); }' });
    P = {
      smoke: pool(new THREE.IcosahedronGeometry(1, 2), toon(0.42), 700),            // cartoon smoke balls (magic puffs)
      dust: pool(new THREE.IcosahedronGeometry(1, 2), toon(0.16), 700),             // dust clouds
      debris: pool(brickGeo, glowStd(0.06, { roughness: 0.45 }), 320),
      stars: pool(starGeo, toon(0.55), 200),
      tw: pool(twGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 800), // twinkle cores (solid, crisp)
      halo: pool(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 800),
      ring: pool(new THREE.PlaneGeometry(2, 2), ringMat, 48, 'iT'),
      drops: pool(new THREE.IcosahedronGeometry(1, 1), glowStd(0.1, { roughness: 0.25 }), 400),
      blobs: pool(new THREE.IcosahedronGeometry(1, 2), toon(0.55), 160),            // lava blobs
      dots: pool(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dotTex, alphaTest: 0.4 }), 4500), // snow, embers
      petals: pool(petalGeo, glowStd(0.3, { side: THREE.DoubleSide, roughness: 0.8 }), 1600),
      conf: pool(new THREE.PlaneGeometry(1, 0.55), glowStd(0.45, { side: THREE.DoubleSide, roughness: 0.5 }), 2000),
      gas: pool(new THREE.PlaneGeometry(1, 1), smokeMat, 400, 'iA'),
    };
    P.halo.m.renderOrder = 5; P.gas.m.renderOrder = 4;
    // splat decals: separate meshes (own colour each)
    splats = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: splatTex[i % 3], alphaTest: 0.5, roughness: 0.22, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.visible = false; m.receiveShadow = true; scene.add(m); splats.push(m); }
  }
  let splatI = 0;

  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _o = new THREE.Vector3(), _o2 = new THREE.Vector3();
  const ZAX = new THREE.Vector3(0, 0, 1);
  let GLOW = 1, camNear = 0.9;
  function put(Pl, pos, q, sx, sy, sz, col, k = 1, ex) {
    if (Pl.n >= Pl.max) return;
    const d = pos.distanceTo(camera.position), r = Math.max(sx, sy, sz); if (d < camNear + r) return; // never through the lens
    _s.set(sx, sy, sz); _m4.compose(pos, q, _s); Pl.m.setMatrixAt(Pl.n, _m4); Pl.m.instanceColor.setXYZ(Pl.n, col.r * k, col.g * k, col.b * k); if (Pl.ex) Pl.ex.setX(Pl.n, ex); Pl.n++;
  }
  const faceCam = ang => _q.copy(camera.quaternion).multiply(_q2.setFromAxisAngle(ZAX, ang));
  const eul = (x, y, z) => _q.setFromEuler(_e.set(x, y, z));
  const col = h => _c.set(h);

  // ---------- 3D effect primitives (origin o, age since t0) ----------
  const MAGIC = ['#ffffff', '#efe6ff', '#ffffff', '#d9c7ff', '#ffd0f0', '#ffffff', '#c7f4ff', '#fff3b8'];
  function smokeBalls(o, age, size, seed, colors = MAGIC, n = 24, life = 0.9, spread = 1) {
    if (age < 0 || age > life * 1.25) return;
    for (let i = 0; i < n; i++) { const a = rr(seed, i * 7), b = rr(seed, i * 7 + 1), c = rr(seed, i * 7 + 2), d = rr(seed, i * 7 + 3);
      const li = life * (0.65 + 0.55 * c), u = (age - d * 0.05) / li; if (u < 0 || u > 1) continue;
      // a lumpy cloud: puffs on a squashed shell, popping out to full size, drifting out and up, then shrinking away
      const th = a * TAU, el = (b * 2 - 1) * 1.1, r0 = (0.28 + 0.5 * Math.sqrt(c)) * spread * size, dist = r0 * (0.45 + 0.55 * (1 - Math.pow(1 - u, 3)) + 0.25 * u);
      _p.set(o.x + Math.cos(th) * Math.cos(el) * dist, o.y + Math.sin(el) * dist * 0.75 + 0.3 * size * u, o.z + Math.sin(th) * Math.cos(el) * dist);
      const s = size * (0.12 + 0.16 * d) * (1.25 - 0.5 * c) * easeOutBack(clamp(u / 0.16), 2.4) * (1 - sm(0.5, 1, u));
      if (s <= 0.002) continue; put(P.smoke, _p, eul(a * 6, b * 6, 0), s, s * 0.9, s, col(colors[(i * 7 + (seed & 3)) % colors.length]));
    }
  }
  function flash(o, age, size = 1, color = '#ffffff') {
    if (age < 0 || age > 0.2) return;
    // the one-frame flash (exactly one frame at 24 fps sees age < 1/24), then a short fading glow
    const k = age < FR ? 1 : 0.4 * Math.pow(1 - (age - FR) / (0.2 - FR), 2), hs = 2.6 * size * (age < FR ? 1 : 0.85 + age * 1.5);
    put(P.halo, o, faceCam(0), hs, hs, 1, col(color), k * (GLOW > 1 ? 0.75 : 1.3));
    if (age < 0.12) { const s = size * (age < FR ? 0.6 : 0.45 * (1 - age / 0.12)); put(P.tw, o, faceCam(0.785), s, s, 1, col('#ffffff'), GLOW > 1 ? 1.15 : 1.4); }
  }
  function rings(o, age, size = 1, color = '#ffffff', n = 2, flat = false, life = 0.55) {
    for (let i = 0; i < n; i++) { const a = age - i * 0.09, u = a / life; if (u < 0 || u > 1) continue;
      const r = size * (0.25 + 1.45 * (1 - Math.pow(1 - u, 2.4))) * (1 - i * 0.22); const th = (0.16 * Math.pow(1 - u, 1.5) + 0.025) / Math.max(0.4, r / size);
      const q = flat ? eul(-Math.PI / 2, 0, 0) : faceCam(0);
      put(P.ring, o, q, r, r, r, col(i % 2 ? '#ffffff' : color), GLOW > 1 ? 1.5 : 1.15, th);
    }
  }
  function sparkles(o, age, size = 1, color = '#fff27a', n = 14, life = 0.9, seed = 1, spread = 1.2) {
    if (age < 0 || age > life) return;
    for (let i = 0; i < n; i++) { const a = rr(seed, i * 5 + 100), b = rr(seed, i * 5 + 101), c = rr(seed, i * 5 + 102), d = rr(seed, i * 5 + 103);
      const de = d * 0.25, u = (age - de) / (life - de); if (u < 0 || u > 1) continue;
      const th = a * TAU, el = (b - 0.35) * 1.6, dist = size * spread * (0.3 + 0.8 * c) * (1 - Math.pow(1 - u, 2));
      _o2.set(o.x + Math.cos(th) * Math.cos(el) * dist, o.y + Math.sin(el) * dist + 0.25 * size * u, o.z + Math.sin(th) * Math.cos(el) * dist);
      const tw = Math.pow(Math.max(0, Math.sin(u * Math.PI * (1.5 + c * 2) + a * 6)), 0.6) * (1 - u * u);
      const s = size * (0.07 + 0.09 * c) * (0.4 + 0.9 * tw); if (s < 0.004) continue;
      put(P.tw, _o2, faceCam(age * 3 * (c - 0.5)), s, s, 1, col(i % 3 ? color : '#ffffff'), GLOW > 1 ? 1.8 : 1.25);
      put(P.halo, _o2, faceCam(0), s * 3.5, s * 3.5, 1, col(color), GLOW > 1 ? 0.22 : 0.45);
    }
  }
  function stars3(o, age, size = 1, color = '#ffd23f', n = 6, life = 0.85, seed = 1) {
    if (age < 0 || age > life) return;
    for (let i = 0; i < n; i++) { const a = (i + rr(seed, i + 300) * 0.6) / n * TAU, b = rr(seed, i + 320), u = age / life;
      const dist = size * (0.5 + 0.7 * b) * (1 - Math.pow(1 - u, 2.4)); const up = (0.6 + b * 0.9) * size;
      _o2.set(o.x + Math.cos(a) * dist, o.y + up * u - 1.2 * size * u * u + 0.1, o.z + Math.sin(a) * dist);
      const s = size * 0.13 * easeOutBack(clamp(u / 0.15), 2.5) * (1 - sm(0.6, 1, u)); if (s < 0.004) continue;
      _q.copy(camera.quaternion).multiply(_q2.setFromEuler(_e.set(0, Math.sin(age * 9 + i) * 0.8, age * 7 * (i % 2 ? 1 : -1) + i)));
      put(P.stars, _o2, _q, s, s, s, col(i % 3 === 2 ? '#ffffff' : color), 1);
    }
  }
  function dust(o, age, size = 1, seed = 1, color = '#eadcc0', n = 26, life = 1.1, ringy = true) {
    if (age < 0 || age > life * 1.3) return;
    const cs = [color, '#fff8ea', '#d8c6a2', '#f4ead6'];
    for (let i = 0; i < n; i++) { const a = rr(seed, i * 6 + 500), b = rr(seed, i * 6 + 501), c = rr(seed, i * 6 + 502), d = rr(seed, i * 6 + 503);
      const li = life * (0.6 + 0.6 * c), u = (age - d * 0.06) / li; if (u < 0 || u > 1) continue;
      // two layers: a fast low ring that rolls outward, and slower puffs that billow up from the middle
      const low = ringy === 'ring' || (ringy && i % 3 !== 0), th = (i + a * 0.8) / n * TAU * 1.0 + b;
      const dist = size * (low ? 0.45 + (0.9 + 0.6 * b) : 0.15 + 0.6 * b) * (1 - Math.pow(1 - u, 3));
      _p.set(o.x + Math.cos(th) * dist, o.y + size * (low ? 0.08 + 0.1 * b + 0.2 * u : 0.15 + 0.25 * b + 0.75 * u), o.z + Math.sin(th) * dist);
      const s = size * (low ? 0.1 + 0.1 * c : 0.14 + 0.14 * c) * easeOutBack(clamp(u / 0.14), 2) * (1 - sm(0.45, 1, u)) * (1 + 0.6 * u);
      if (s > 0.003) put(P.dust, _p, eul(a * 5, b * 5, 0), s, s * 0.85, s, col(cs[i % 4]));
    }
  }
  const GR = 14;
  function debris(o, age, size = 1, seed = 1, colors = ['#e53935', '#ffd23f', '#1e88e5', '#43a047', '#ffffff'], n = 12, life = 1.6, dir = null, floorY = null) {
    if (age < 0 || age > life) return;
    const fy = floorY == null ? o.y : floorY;
    for (let i = 0; i < n; i++) { const a = rr(seed, i * 7 + 700), b = rr(seed, i * 7 + 701), c = rr(seed, i * 7 + 702), d = rr(seed, i * 7 + 703);
      let th = a * TAU; if (dir) th = Math.atan2(dir[2], dir[0]) + (a - 0.5) * 1.6;
      const vh = (1.6 + 2.6 * b) * Math.sqrt(size), vy = (3 + 3.5 * c) * Math.sqrt(size), vx = Math.cos(th) * vh, vz = Math.sin(th) * vh;
      // ballistic arc, one damped bounce, then slide to rest
      let tt = age, x = 0, z = 0, y = o.y + 0.1, spin = age; const h0 = y - fy;
      const t1 = (vy + Math.sqrt(vy * vy + 2 * GR * Math.max(0, h0))) / GR;
      if (tt < t1) { x = vx * tt; z = vz * tt; y = y + vy * tt - 0.5 * GR * tt * tt; }
      else { const vy2 = 0.32 * (GR * t1 - vy), t2 = 2 * vy2 / GR, k = tt - t1; x = vx * t1; z = vz * t1;
        if (k < t2) { x += vx * 0.5 * k; z += vz * 0.5 * k; y = fy + vy2 * k - 0.5 * GR * k * k; } else { const sl = Math.min(k - t2, 0.25); x += vx * 0.5 * t2 + vx * 0.3 * sl; z += vz * 0.5 * t2 + vz * 0.3 * sl; y = fy; spin = t1 + t2 + sl; } }
      _p.set(o.x + x, Math.max(fy, y) + 0.04 * size, o.z + z);
      const s = size * (0.13 + 0.11 * d) * (1 - sm(life - 0.3, life, age)) * easeOutBack(clamp(age / 0.08), 2);
      if (s > 0.003) put(P.debris, _p, eul(a * 6 + spin * (6 + 6 * c), b * 6 + spin * 5, spin * 4 * (d - 0.5)), s, s, s, col(colors[i % colors.length]));
    }
  }
  function drops(o, age, size, seed, color, n = 14, life = 0.9, floorY = null) {
    if (age < 0 || age > life) return; const fy = floorY == null ? o.y : floorY;
    for (let i = 0; i < n; i++) { const a = rr(seed, i * 5 + 900), b = rr(seed, i * 5 + 901), c = rr(seed, i * 5 + 902);
      const th = a * TAU, vh = (1.5 + 2.8 * b) * size, vy = (2 + 3 * c) * Math.sqrt(size);
      const y = o.y + 0.05 + vy * age - 0.5 * 12 * age * age; if (y < fy && age > 0.05) continue;
      _p.set(o.x + Math.cos(th) * vh * age, Math.max(fy, y), o.z + Math.sin(th) * vh * age);
      const s = size * (0.05 + 0.06 * c) * (1 - age / life * 0.5); const st = 1 + Math.min(1.2, Math.abs(vy - 12 * age) * 0.12);
      put(P.drops, _p, eul(0, th, 0), s, s * st, s, col(color));
    }
  }
  function splatDecal(o, age, size, seed, color, stay = 2.5, normal = null) {
    if (age < 0 || age > stay + 0.3 || splatI >= splats.length) return;
    const m = splats[splatI++]; m.visible = true; m.material.color.set(color); m.material.map = splatTex[seed % 3];
    const k = easeOutBack(clamp(age / 0.12), 2.6) * (1 - sm(stay, stay + 0.3, age)); const wob = 1 + 0.12 * settle(age, 22, 9);
    m.position.copy(o); if (normal) { m.position.addScaledVector(_p.set(normal[0], normal[1], normal[2]).normalize(), 0.02); m.lookAt(_o2.copy(m.position).add(_p)); } else { m.position.y += 0.025; m.rotation.set(-Math.PI / 2, 0, (seed % 628) / 100); }
    m.scale.set(1.8 * size * k * wob, 1.8 * size * k / wob, 1);
  }

  // ---------- character modifiers: teleport / vanish / appear / transform ----------
  const HIDDEN = [];
  function hideChar(c) { c.g.visible = false; c.g.userData._fxHid = frameNo; }
  function scaleChar(c, sx, sy, lift = 0) { const b = c.g.scale.x; c.g.scale.set(b * sx, b * sy, b * sx); c.g.position.y += lift * b; if (sx < 0.35) for (const q of c.held) if (q.visible) { q.visible = false; HIDDEN.push(q); } }
  const BODY = 1.15;
  function charMods(t) {
    const by = new Map();
    for (const e of ALL) if (e.type === 'tp') { if (!by.has(e.a)) by.set(e.a, []); by.get(e.a).push(e); }
    for (const [c, list] of by) {
      for (const e of list) e._o = null;
      if (!c.g.visible) continue;
      list.sort((x, y) => x.t0 - y.t0 || x.seq - y.seq);
      let act = null; for (const e of list) if (t >= e.t0 - (e.o.mode === 'out' ? 0.2 : 0)) act = e;
      const first = list[0];
      e0: {
        const b = c.g.scale.x; const o = { x: c.g.position.x, y: c.g.position.y + BODY * b, z: c.g.position.z, b };
        for (const e of list) e._o = e.o.at ? { x: e.o.at[0], y: e.o.at[1] + BODY * b, z: e.o.at[2], b } : o;
        if (!act) { if (first.o.mode === 'in' && (first.seq >= 1e6 || t >= first.t0 - 0.5)) hideChar(c); break e0; }
        const age = t - act.t0;
        if (act.o.mode === 'out') {
          if (age >= 0) { hideChar(c); break e0; }
          const k = age + 0.2; // 0..0.2: squash, then stretch up thin
          if (k < 0.11) { const q = easeOutBack(k / 0.11, 1.5); scaleChar(c, 1 + 0.2 * q, 1 - 0.24 * q); }
          else { const q = (k - 0.11) / 0.09; scaleChar(c, (1.2 - 1.2 * Math.pow(q, 0.7)) + 0.02, 0.76 + 1.0 * q, 0.35 * q * q); }
        } else if (act.o.mode === 'in') {
          if (age < 0.5) { const q = clamp(age / 0.32), s = easeOutBack(q, 2.4); const sx = Math.max(0.02, 0.15 + 0.85 * s), sy = 1.7 - 0.7 * s + 0.12 * settle(age - 0.32, 18, 9) * (q >= 1 ? 1 : 0); scaleChar(c, sx, Math.max(0.05, sy), 0.4 * Math.pow(1 - q, 2)); }
        } else if (act.o.mode === 'boing') {
          if (age < 0.6) { const w = settle(age, 20, 7); scaleChar(c, 1 + 0.18 * w, 1 - 0.22 * w); }
        }
      }
    }
  }

  // ---------- 3D handlers per entry type ----------
  const H3 = {
    tp(e, t) { const age = t - e.t0, o = e._o; if (!o || age < -0.5 || age > 1.2) return; const s = (e.o.size || 1) * (o.b || 1), sd = e.seed, c = e.o.color;
      _o.set(o.x, o.y, o.z);
      if (e.o.mode === 'boing') { // transform: swirl before, burst at the swap
        if (age < 0) for (let i = 0; i < 34; i++) { const u = (age + 0.5) / 0.5, a = i / 34 * TAU * 2 + age * 10, h = (i / 34) * 2.3 * s * (1 - u * 0.3); const r = 0.8 * s * (1 - 0.45 * u);
          _o2.set(o.x + Math.cos(a) * r, o.y - BODY * s + h, o.z + Math.sin(a) * r); const ss = s * 0.13 * (0.65 + 0.5 * Math.sin(i * 1.7 + age * 20)) * sm(0, 0.2, u);
          if (ss > 0.004) { put(P.tw, _o2, faceCam(age * 4 + i), ss, ss, 1, col(i % 2 ? '#ffffff' : (c || '#fff27a')), 1.3 * GLOW); put(P.halo, _o2, faceCam(0), ss * 3.5, ss * 3.5, 1, col(c || '#fff27a'), GLOW > 1 ? 0.25 : 0.45); } }
        flash(_o, age, 0.8 * s); rings(_o, age, 0.9 * s, c || '#ffe14d', 2); sparkles(_o, age, s, c || '#fff27a', 16, 0.8, sd); return; }
      const light = e.o.light;
      flash(_o, age, s, c || '#ffffff');
      rings(_o, age, 1.0 * s, c || '#b69cff', light ? 1 : 2);
      sparkles(_o, age, s, c ? '#ffffff' : '#fff27a', light ? 10 : 16, 0.85, sd);
      if (!light) { smokeBalls(_p.set(o.x, o.y - 0.15 * s, o.z).clone(), age, 1.15 * s, sd, e.o.colors || (c ? [c, '#ffffff', '#ffffff', mixHex(c, '#ffffff', 0.5)] : MAGIC), 26, 0.95); stars3(_o, age, s, '#ffd23f', 6, 0.85, sd); rings(_o2.set(o.x, o.y - BODY * s + 0.05, o.z), age - 0.02, 1.1 * s, c || '#8ff0ff', 1, true, 0.5); }
    },
    flash(e, t) { const o = anchor(e.a, 'center', _o); if (o) flash(o, t - e.t0, e.o.size || 1, e.o.color); },
    rings(e, t) { const o = anchor(e.a, 'center', _o); if (o) rings(o, t - e.t0, e.o.size || 1, e.o.color || '#ffffff', e.o.n || 2, e.o.flat, e.o.life); },
    sparkles(e, t) { const o = anchor(e.a, 'center', _o); if (o) sparkles(o, t - e.t0, e.o.size || 1, e.o.color || '#fff27a', e.o.n || 14, e.o.life || 0.9, e.seed); },
    puff(e, t) { const o = anchor(e.a, 'center', _o); if (o) smokeBalls(o, t - e.t0, e.o.size || 1, e.seed, e.o.colors || (e.o.color ? [e.o.color, '#ffffff', mixHex(e.o.color, '#ffffff', 0.5)] : MAGIC), e.o.n || 24, e.o.life || 0.9); },
    stars(e, t) { const o = anchor(e.a, 'center', _o); if (o) stars3(o, t - e.t0, e.o.size || 1, e.o.color || '#ffd23f', e.o.n || 6, 0.85, e.seed); },
    impact(e, t) { const age = t - e.t0; if (age < 0 || age > 4) return; const o = anchor(e.a, 'feet', _o); if (!o) return; const k = e.o.kind || 'dust', s = e.o.size || 1, sd = e.seed;
      if (k === 'dust' || k === 'crash') dust(o, age, s * (k === 'crash' ? 1.2 : 1), sd, e.o.dustColor, k === 'crash' ? 34 : 26, 1.15, true);
      if (k === 'land') dust(o, age, 0.5 * s, sd, e.o.dustColor, 20, 0.65, 'ring');
      if (k === 'debris' || k === 'crash') { debris(o, age, s, sd, e.o.colors, k === 'crash' ? 16 : 12, 1.6, e.o.dir, e.o.floorY); if (k === 'debris') dust(o, age, 0.6 * s, sd + 1, e.o.dustColor, 12, 0.8, false); }
      if (k === 'splat') { splatDecal(o, age, s, sd, e.o.color || '#ff3d5a', e.o.stay == null ? 2.5 : e.o.stay, e.o.normal); drops(o, age, s, sd, e.o.color || '#ff3d5a', 16, 0.9, e.o.floorY); }
    },
    smell(e, t) { const age = t - e.t0, dur = e.o.dur || 1.6; if (age < 0 || age > dur) return; const o = anchor(e.a, 'center', _o); if (!o) return; const s = e.o.size || 1;
      for (let i = 0; i < 8; i++) { const ph = mod(age / 1.2 + i / 8, 1), a = rr(e.seed, i) * TAU; _p.set(o.x + Math.cos(a) * 0.3 * s + Math.sin(ph * 6 + i) * 0.15 * s, o.y + ph * 1.2 * s, o.z + Math.sin(a) * 0.3 * s);
        const al = Math.sin(ph * Math.PI) * 0.35 * sm(0, 0.2, age) * (1 - sm(dur - 0.3, dur, age)); put(P.gas, _p, faceCam(i), s * (0.5 + ph * 0.8), s * (0.5 + ph * 0.8), 1, col(e.o.color || '#9be35a'), 1, al); } },
    weather(e, t) { if (e.o.from != null && t < e.o.from) return; if (e.o.to != null && t >= e.o.to) return; WEATHER[e.a] && WEATHER[e.a](e, t); },
  };

  // ---------- weather ----------
  const _f = new THREE.Vector3();
  function field(e, t, n, S, fall, sizeF, colF, Pl, rotF, top0) {
    camera.getWorldDirection(_f); _f.y = 0; if (_f.lengthSq() < 1e-6) _f.set(0, 0, -1); _f.normalize();
    const cp = camera.position, cx = cp.x + _f.x * S * 0.42, cz = cp.z + _f.z * S * 0.42;
    const gy = e.o.floor == null ? 0 : e.o.floor, top = e.o.top == null ? Math.max(gy + 12, cp.y + 8) : e.o.top, Hh = top - gy;
    const w = e.o.wind == null ? [0.4, 0.15] : (typeof e.o.wind === 'number' ? [e.o.wind, 0] : e.o.wind); const sd = e.seed;
    for (let i = 0; i < n; i++) { const a = rr(sd, i * 6), b = rr(sd, i * 6 + 1), c = rr(sd, i * 6 + 2), d = rr(sd, i * 6 + 3), f = rr(sd, i * 6 + 4);
      const v = fall * (0.75 + 0.5 * d), sway = (0.25 + 0.35 * f) * Math.sin(t * (0.6 + 0.9 * d) + a * 40);
      let X = a * S + w[0] * t + sway, Z = c * S + w[1] * t + sway * 0.6 * Math.cos(t * 0.7 + b * 30);
      X = cx - S / 2 + mod(X - (cx - S / 2), S); Z = cz - S / 2 + mod(Z - (cz - S / 2), S);
      const Y = gy + (v > 0 ? Hh - mod(v * t + b * Hh, Hh) : mod(-v * t + b * Hh, Hh));
      _p.set(X, Y, Z); const dc = _p.distanceTo(cp); if (dc < 1.1) continue;
      const edge = Math.min(X - (cx - S / 2), cx + S / 2 - X, Z - (cz - S / 2), cz + S / 2 - Z);
      const s = sizeF(f, d) * sm(0, 1.5, edge) * sm(1.1, 2.4, dc) * sm(0, 0.6, Y - gy + 0.3); if (s < 0.003) continue;
      put(Pl, _p, rotF(i, t, a, b, c, d), s, s, s, colF(i, f, d), 1);
    }
  }
  const SNOWC = ['#ffffff', '#f2f6ff', '#e6eeff'], PETALC = ['#ffb3c7', '#ff8fb1', '#ffd6e2', '#ffffff', '#ff6f9c'], CONFC = ['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2', '#c77dff', '#ff9f1c', '#ffffff', '#3a86ff'];
  const WEATHER = {
    snow(e, t) { const n = Math.round(2600 * (e.o.density || 1)); const cs = e.o.color ? [e.o.color] : SNOWC;
      field(e, t, n, 24, 1.1, (f, d) => 0.05 + 0.12 * f * f * f + 0.03 * d, (i) => col(cs[i % cs.length]), P.dots, () => faceCam(0)); },
    petals(e, t) { const n = Math.round(1100 * (e.o.density || 1)); const cs = e.o.colors || (e.o.color ? [e.o.color, '#ffffff'] : PETALC); if (e.o.wind == null) e.o.wind = [1.1, 0.3];
      field(e, t, n, 15, 0.55, (f) => 0.12 + 0.1 * f, (i) => col(cs[i % cs.length]), P.petals, (i, t, a, b, c, d) => eul(t * (1 + 2 * c) + a * 9, t * (0.8 + d) + b * 9, Math.sin(t * 2.5 + i) * 0.9)); },
    confetti(e, t) { const n = Math.round(2400 * (e.o.density || 1)); const cs = e.o.colors || CONFC; if (e.o.wind == null) e.o.wind = [0.3, 0.1];
      field(e, t, n, 13, 1.5, (f) => 0.1 + 0.08 * f, (i) => col(cs[i % cs.length]), P.conf, (i, t, a, b, c, d) => eul(t * (3 + 5 * c) + a * 9, t * (2 + 3 * d) + b * 9, t * 2 + i)); },
    embers(e, t) { const n = Math.round(260 * (e.o.density || 1)); const sd = e.seed;
      if (!e.a2) { field(e, t, n * 3, 20, -0.9, (f) => 0.03 + 0.04 * f, (i, f, d) => col(f < 0.5 ? '#ff7a1a' : '#ffc23d'), P.dots, () => faceCam(0)); return; }
      const o = anchor(e.a2, 'center', _o); if (!o) return; const R = e.o.radius || 1.2, Hh = e.o.height || 5;
      for (let i = 0; i < n; i++) { const a = rr(sd, i * 4), b = rr(sd, i * 4 + 1), c = rr(sd, i * 4 + 2), d = rr(sd, i * 4 + 3);
        const L = 1.6 + 1.6 * d, u = mod(t / L + a, 1), r = Math.sqrt(b) * R * (1 + u * 0.8), th = c * TAU + u * 2;
        _p.set(o.x + Math.cos(th) * r + Math.sin(t * 2 + i) * 0.25 * u, o.y + u * Hh * (0.6 + 0.6 * d), o.z + Math.sin(th) * r);
        const fl = 0.55 + 0.45 * Math.sin(t * 17 + i * 3.1); const s = (0.035 + 0.05 * c) * (1 - u) * sm(0, 0.08, u);
        if (s > 0.003) { put(P.dots, _p, faceCam(0), s, s, s, col(d < 0.5 ? '#ff7a1a' : '#ffc23d'), GLOW > 1 ? 1.2 + fl : 1.3 + 0.5 * fl); if (i % 5 === 0) put(P.halo, _p, faceCam(0), s * 5, s * 5, 1, col('#ff6a00'), (GLOW > 1 ? 0.15 : 0.3) * fl); } } },
    lava(e, t) { const o = anchor(e.a2, 'center', _o); if (!o) return; const sd = e.seed, n = Math.round(14 * (e.o.density || 1)), R = e.o.radius || 1, S = e.o.size || 1, SV = Math.sqrt(S);
      for (let i = 0; i < n; i++) { const a = rr(sd, i * 5 + 50), b = rr(sd, i * 5 + 51), c = rr(sd, i * 5 + 52), d = rr(sd, i * 5 + 53);
        const L = (1.3 + 1.2 * a) * SV, age = mod(t + b * L, L), th = c * TAU, vh = (0.4 + 0.9 * d) * SV, vy = (5 + 3.5 * a) * SV;
        const y = o.y + vy * age - 0.5 * 9.8 * age * age; if (y < o.y - 0.2 * S) continue;
        _p.set(o.x + Math.cos(th) * (R * 0.4 * b + vh * age), y, o.z + Math.sin(th) * (R * 0.4 * b + vh * age));
        const s = Math.sqrt(S) * (0.09 + 0.13 * d) * easeOutBack(clamp(age / 0.15), 2); const vyn = vy - 9.8 * age; const st = 1 + Math.min(0.6, Math.abs(vyn) * 0.06);
        put(P.blobs, _p, eul(0, th, 0), s / Math.sqrt(st), s * st, s / Math.sqrt(st), col(c < 0.5 ? '#ff4a12' : '#ff8a1a'), 1); }
      WEATHER.embers({ a2: e.a2, o: { density: (e.o.density || 1) * 0.8, radius: R, height: 6 * S }, seed: e.seed + 9 }, t); },
    smoke(e, t) { const o = anchor(e.a2, 'center', _o); if (!o) return; const sd = e.seed, n = Math.round(26 * (e.o.density || 1)), Hh = e.o.height || 6, cl = e.o.color || '#9aa0a8';
      const w = e.o.wind == null ? [0.5, 0.1] : (typeof e.o.wind === 'number' ? [e.o.wind, 0] : e.o.wind);
      for (let i = 0; i < n; i++) { const a = rr(sd, i * 4 + 70), b = rr(sd, i * 4 + 71), c = rr(sd, i * 4 + 72); const L = 2.6 + 1.4 * b, u = mod(t / L + a, 1), ag = u * L;
        _p.set(o.x + w[0] * ag + Math.sin(t * 0.9 + i) * 0.3 * u, o.y + u * Hh, o.z + w[1] * ag + Math.cos(t * 0.7 + i) * 0.3 * u);
        const s = (e.o.size || 1) * (0.5 + 1.8 * u) * (0.8 + 0.4 * c); const al = Math.pow(Math.sin(u * Math.PI), 0.8) * 0.75 * sm(0, 0.12, u);
        put(P.gas, _p, faceCam(a * 6 + t * 0.3 * (c - 0.5)), s, s, 1, col(cl), 1 - 0.25 * u, al); } },
  };

  // ---------- screen shake (applied after the episode's afterShot, before anything is drawn) ----------
  const _r = new THREE.Vector3(), _u = new THREE.Vector3();
  function applyShake(t) {
    let x = 0, y = 0, roll = 0;
    for (const e of ALL) { const amt = e.type === 'shake' ? e.o.amount : e.type === 'impact' ? e.o.shake : 0; if (!amt) continue;
      const age = t - e.t0, dur = e.type === 'shake' ? (e.o.dur || 0.45) : 0.45 + amt * 0.3; if (age < 0 || age > dur) continue;
      const env = Math.exp(-age * 7) * (1 - sm(dur * 0.7, dur, age)), s = e.seed % 97;
      x += amt * env * (Math.sin(age * 71 + s) * 0.65 + Math.sin(age * 133 + 2 * s) * 0.35); y += amt * env * (Math.sin(age * 63 + 3 * s) * 0.65 + Math.sin(age * 119 + s) * 0.35); roll += amt * env * Math.sin(age * 47 + s) * 0.035; }
    if (!x && !y && !roll) return;
    const d = Math.min(8, camera.position.distanceTo(look)), k = 0.09 * Math.max(1.5, d);
    camera.updateMatrixWorld(); _r.setFromMatrixColumn(camera.matrixWorld, 0); _u.setFromMatrixColumn(camera.matrixWorld, 1);
    camera.position.addScaledVector(_r, x * k).addScaledVector(_u, y * k); camera.rotateZ(roll);
  }

  // ---------- per-frame driver (called by the footer) ----------
  function begin(t) {
    init();
    FRM.length = 0; inFrame = true; frameNo++;
    for (const q of HIDDEN) q.visible = true; HIDDEN.length = 0;
  }
  function update(t) {
    ALL = PERM.length ? PERM.concat(FRM) : FRM;
    for (const Pl of POOLS) Pl.n = 0; for (const m of splats) m.visible = false; splatI = 0;
    if (ALL.length) {
      GLOW = BLOOM > 0 ? 1.7 : 1;
      applyShake(t); camera.updateMatrixWorld();
      charMods(t);
      for (const e of ALL) { const h = H3[e.type]; if (h) h(e, t); }
    }
    for (const Pl of POOLS) { const m = Pl.m; m.count = Pl.n; m.visible = Pl.n > 0; if (Pl.n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; if (Pl.ex) Pl.ex.needsUpdate = true; } }
  }

  // ---------- 2D: pop-up words ----------
  const PAL = { // burst, outer burst, letters
    SQUEAK: ['#ffe14d', '#ff8a00', '#ff2d78'], HONK: ['#ffe14d', '#ff3b30', '#ff3b30'], BEEP: ['#ffe14d', '#ff3b30', '#ffffff'], ACHOO: ['#9ff5ff', '#2f80ff', '#ffe14d'],
    BOO: ['#e0c2ff', '#7b2ff7', '#ffffff'], SPLAT: ['#b6ff3b', '#14b85a', '#ff2d78'], POP: ['#ff9de2', '#ff2fa0', '#ffe14d'], HIC: ['#c8f7ff', '#8a5cff', '#8a5cff'],
    BURP: ['#d4ff6b', '#58b400', '#ffffff'], BONK: ['#ffe14d', '#ff6a00', '#3a86ff'], CRASH: ['#ffe14d', '#ff3b30', '#ffffff'], BOOM: ['#ffd23f', '#ff3b30', '#ffffff'],
    ZAP: ['#fff27a', '#00b4ff', '#ffffff'], WHOOSH: ['#bdf6ff', '#00a8e8', '#ffffff'], POOF: ['#f3e8ff', '#b388ff', '#7b2ff7'], BANG: ['#ffe14d', '#ff3b30', '#ffffff'],
    THUD: ['#ffd9a8', '#c46a1b', '#ffffff'], WOW: ['#ffe14d', '#ff2d78', '#ffffff'], HA: ['#ffe14d', '#ff8a00', '#ffffff'], SNIFF: ['#c8f7ff', '#2f80ff', '#ffffff'], DING: ['#fff27a', '#ffb400', '#ffffff'],
  };
  const PALS = Object.values(PAL), PALK = Object.keys(PAL).sort((a, b) => b.length - a.length);
  function palette(text) { const k = text.toUpperCase().replace(/[^A-Z]/g, ''); for (const w of PALK) if (k.startsWith(w) || k.replace(/(.)\1+/g, '$1').startsWith(w)) return PAL[w]; return PALS[hs(k) % PALS.length]; }
  const POPF = 66; // base font px at size 1
  function popGeom(e) { // full-size box and burst shape, cached on the entry
    if (e._g) return e._g;
    const fs = POPF * (e.o.size || 1); ctx.save(); ctx.font = `900 ${fs}px Inter`; const tw = ctx.measureText(e.text).width; const adv = []; let acc = 0; for (const ch of e.text) { const w = ctx.measureText(ch).width; adv.push([acc, w]); acc += w; } ctx.restore();
    const sc = tw > acc * 0.5 ? tw / acc : 1; for (const a of adv) { a[0] *= sc; a[1] *= sc; }
    const rx = tw / 2 + fs * 0.3, ry = fs * 0.78, n = 14 + (e.seed % 4), sd = e.seed, spikes = [];
    for (let i = 0; i < n * 2; i++) { const a = (i + (rr(sd, i) - 0.5) * 0.3) / (n * 2) * TAU, out = i % 2 === 0; spikes.push([a, out ? 1.14 + 0.24 * rr(sd, i + 50) : 0.9 + 0.04 * rr(sd, i + 90)]); }
    const tilt = e.o.tilt != null ? e.o.tilt : ((rr(sd, 7) - 0.5) * 0.22 + (e.seed % 2 ? 0.06 : -0.06));
    const rot = (w, h) => [w * Math.cos(tilt) + h * Math.abs(Math.sin(tilt)), h * Math.cos(tilt) + w * Math.abs(Math.sin(tilt))];
    const [w, h] = rot(2 * rx * 1.18, 2 * ry * 1.18), [cw, ch] = rot(2 * rx * 1.4, 2 * ry * 1.4); // w/h: full-size box for layout; cw/ch: incl. spike tips and overshoot, kept inside the frame
    return (e._g = { fs, tw, adv, rx, ry, spikes, tilt, w, h, cw, ch, pal: palette(e.text) });
  }
  function burstPath(g, rx, ry, spikes, k = 1, rot = 0) { ctx.beginPath(); spikes.forEach(([a, r], i) => { const x = Math.cos(a + rot) * rx * r * k, y = Math.sin(a + rot) * ry * r * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); }
  const INK = '#1b1030';
  function drawPopAt(e, x, y, age) {
    const g = popGeom(e), life = e.o.life || 0.95, fs = g.fs, [c1, c2, c3] = [e.o.color || g.pal[0], e.o.color2 || g.pal[1], e.o.text || g.pal[2]];
    let s = age < 0.16 ? easeOutBack(age / 0.16, 2.6) : 1 + 0.025 * Math.sin((age - 0.16) * 9);
    const out = life - age; if (out < 0.16) { const k = 1 - out / 0.16; s *= k < 0.35 ? 1 + 0.16 * (k / 0.35) : 1.16 * Math.pow(1 - (k - 0.35) / 0.65, 1.4); }
    if (s <= 0.01) return;
    const q = -0.26 * Math.cos(age * 30) * Math.exp(-age * 9); const sx = s * (1 - q), sy = s * (1 + q);
    const sh = 7 * Math.exp(-age * 7), jx = sh * (Math.sin(age * 93 + e.seed) + 0.5 * Math.sin(age * 157)), jy = sh * 0.6 * Math.sin(age * 81 + 2 * e.seed);
    const rot = g.tilt + 0.09 * Math.sin(age * 38) * Math.exp(-age * 6);
    ctx.save(); ctx.translate(x + jx, y + jy - 16 * age); ctx.rotate(rot);
    // motion lines: short strokes bursting out from behind the star
    if (e.o.lines !== false && age < 0.42) { const u = age / 0.42; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.globalAlpha = 1 - u * u;
      for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU + (rr(e.seed, i + 200) - 0.5) * 0.3, r0 = (1.2 + 0.5 * u) , r1 = r0 + 0.32 * (1 - u) + 0.08;
        ctx.lineWidth = fs * 0.09 * (1 - 0.6 * u); ctx.beginPath(); ctx.moveTo(Math.cos(a) * g.rx * r0 * s, Math.sin(a) * g.ry * r0 * s); ctx.lineTo(Math.cos(a) * g.rx * r1 * s, Math.sin(a) * g.ry * r1 * s); ctx.stroke(); }
      ctx.restore(); }
    ctx.scale(sx, sy);
    // burst: drop shadow, outer burst, inner burst, all with a thick ink outline
    ctx.lineJoin = 'miter'; ctx.miterLimit = 6;
    ctx.save(); ctx.translate(fs * 0.08, fs * 0.12); burstPath(ctx, g.rx, g.ry, g.spikes); ctx.fillStyle = 'rgba(20,10,40,0.28)'; ctx.fill(); ctx.restore();
    burstPath(ctx, g.rx, g.ry, g.spikes); ctx.fillStyle = c2; ctx.fill(); ctx.lineWidth = fs * 0.1; ctx.strokeStyle = INK; ctx.stroke();
    burstPath(ctx, g.rx, g.ry, g.spikes, 0.82, 0.11); const gr = ctx.createRadialGradient(-g.rx * 0.25, -g.ry * 0.3, 0, 0, 0, g.rx * 0.9); gr.addColorStop(0, mixHex(c1, '#ffffff', 0.55)); gr.addColorStop(0.45, c1); gr.addColorStop(1, mixHex(c1, c2, 0.25)); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = fs * 0.05; ctx.stroke();
    // letters: staggered pop-in, a little wave; ink extrusion, ink outline, white inner stroke, gradient fill
    ctx.font = `900 ${fs}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const L = g.adv.map(([x0, w], i) => { const k = clamp((age - i * 0.012) / 0.09); const ls = k <= 0 ? 0 : easeOutBack(k, 3); return { ch: e.text[i], x: -g.tw / 2 + x0 + w / 2, y: Math.sin(i * 1.25 + e.seed) * fs * 0.05 + fs * 0.04, r: (rr(e.seed, i + 400) - 0.5) * 0.16, s: ls }; });
    const pass = fn => { for (const l of L) { if (l.s <= 0.01) continue; ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.r); ctx.scale(l.s, l.s); fn(l); ctx.restore(); } };
    ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = fs * 0.26;
    pass(l => { ctx.strokeText(l.ch, 0, fs * 0.09); ctx.fillText(l.ch, 0, fs * 0.09); });
    pass(l => ctx.strokeText(l.ch, 0, 0));
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = fs * 0.12; pass(l => ctx.strokeText(l.ch, 0, 0));
    const tg = ctx.createLinearGradient(0, -fs * 0.4, 0, fs * 0.45); tg.addColorStop(0, mixHex(c3, '#ffffff', 0.45)); tg.addColorStop(0.55, c3); tg.addColorStop(1, mixHex(c3, '#000000', 0.18)); ctx.fillStyle = tg;
    pass(l => ctx.fillText(l.ch, 0, 0));
    ctx.restore();
  }
  function mixHex(a, b, k) { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, k).getHexString(); }
  // safe area for pops: the top region above the caption band, or the strip below it
  const TOP0 = 0.045 * H, TOP1 = 0.565 * H, BOT0 = 0.735 * H, BOT1 = 0.955 * H, XM = 14;
  const SLOTS = [[0, 0], [-0.55, -1.0], [0.55, -1.0], [0, -2.0], [-0.6, 0.55], [0.6, 0.55], [-1.05, 0], [1.05, 0], [0, 1.05]];
  const _ap = new THREE.Vector3(), _s2 = [0, 0];
  function popBase(e, out) { // screen point the pop sits on (above a character's head, or at a point)
    const isC = isChar(e.a); const p = anchor(e.a, isC ? 'head' : 'center', _ap); if (!p) return null;
    if (!toScreen(p, out)) return null; const g = popGeom(e); out[1] -= g.h * 0.5 + (isC ? 14 : 0); out[0] += (e.o.side || 0) * g.w * 0.45; return out;
  }
  function layoutPops(t, list) {
    // slots are fixed from the list of pops alone (first slot not used by an earlier pop still alive at its start)
    const L = list.slice().sort((a, b) => a.t0 - b.t0 || a.seq - b.seq);
    for (let i = 0; i < L.length; i++) { const q = L[i], used = new Set(); for (let j = 0; j < i; j++) { const p = L[j]; if (p.t0 + (p.o.life || 0.95) > q.t0) used.add(p._slot); } let n = 0; while (used.has(n)) n++; q._slot = n; }
    // keep-out boxes: the heads of the characters that are talking or squeaking, so a pop never covers a face
    const placed = [], heads = new Set();
    for (const e of L) { const age = t - e.t0; if (age < 0 || age > (e.o.life || 0.95) || !isChar(e.a) || heads.has(e.a) || !shown(e.a.g)) continue; heads.add(e.a);
      e.a.g.updateMatrixWorld(true); const hp = e.a.headG.localToWorld(_ap.set(0, 0.1, 0)); const k = ppm(hp) * e.a.g.scale.x; if (toScreen(hp, _s2)) placed.push([_s2[0], _s2[1], 0.62 * k, 0.74 * k, 1]); }
    for (const e of L) { const age = t - e.t0; if (age < 0 || age > (e.o.life || 0.95)) continue;
      const b = popBase(e, [0, 0]); if (!b) continue; const g = popGeom(e);
      const fit = (sl) => { const o = SLOTS[sl % SLOTS.length]; let x = b[0] + o[0] * g.w, y = b[1] + o[1] * g.h;
        const bottom = b[1] > BOT0 + g.h * 0.2 && e.o.region !== 'top'; const y0 = bottom ? BOT0 : TOP0, y1 = bottom ? BOT1 : TOP1;
        x = clamp(x, XM + g.cw / 2, Math.max(XM + g.cw / 2, W - XM - g.cw / 2)); y = clamp(y, y0 + g.ch / 2, Math.max(y0 + g.ch / 2, y1 - g.ch / 2)); return [x, y]; };
      const hit = ([x, y]) => placed.some(r => { const m = r[4] ? 1 : 1.12; return Math.abs(r[0] - x) < (r[2] + g.w) / 2 * m && Math.abs(r[1] - y) < (r[3] + g.h) / 2 * m; });
      // preferred slot first, then the others in order; if every slot collides, take the one that overlaps least
      const over = ([x, y]) => placed.reduce((a, r) => a + Math.max(0, (r[2] + g.w) / 2 - Math.abs(r[0] - x)) * Math.max(0, (r[3] + g.h) / 2 - Math.abs(r[1] - y)), 0);
      let pos = fit(e._slot); if (hit(pos)) { let best = pos, bo = over(pos), ok = false; for (let k = 1; k < SLOTS.length; k++) { const p2 = fit(e._slot + k); if (!hit(p2)) { pos = p2; ok = true; break; } const o2 = over(p2); if (o2 < bo) { bo = o2; best = p2; } } if (!ok) pos = best; }
      placed.push([pos[0], pos[1], g.w, g.h]); e._pos = pos; }
    return L;
  }

  // ---------- 2D: ripples, speed lines, impact star, screen flash ----------
  const SRC = w => /^SQUEA|^SQUEE|^CREAK|^STOMP|^TAP/.test(w) ? 'feet' : /^HIC|^ACHOO|^BURP|^BOO|^HA|^SNIFF|^AH|^YAWN|^HMM|^GULP|^SLURP|^WAH/.test(w) ? 'mouth' : 'center';
  function drawRipples(e, t, o2) {
    const life = o2.life || 0.6, n = o2.n || 3, age = t - e.t0; if (age < 0 || age > life + n * 0.11) return;
    const src = o2.source || 'center', p = anchor(e.a, src, _ap); if (!p) return; const sc = toScreen(p, _s2); if (!sc) return;
    const k = Math.min(ppm(p), H * 0.5) * (o2.size || 1), color = o2.color || '#ffffff', dir = o2.dir || (src === 'mouth' ? 'both' : 'both');
    const sides = dir === 'left' ? [Math.PI] : dir === 'right' ? [0] : dir === 'up' ? [-Math.PI / 2] : dir === 'ring' ? [0, Math.PI / 2, Math.PI, -Math.PI / 2] : [0, Math.PI];
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const a = age - i * 0.11, u = a / life; if (u < 0 || u > 1) continue;
      const r0 = src === 'mouth' || src === 'head' ? 0.4 : 0.24, r = clamp((r0 + 0.75 * (1 - Math.pow(1 - u, 1.8))) * k, 10, H * 0.32), lw = Math.max(3, Math.min(14, 0.07 * k)) * (1 - 0.55 * u), span = 0.62 - 0.12 * u;
      const al = (1 - u * u) * sm(0, 0.06, a);
      for (const s of sides) { ctx.globalAlpha = al * 0.85; ctx.strokeStyle = INK; ctx.lineWidth = lw + 5; ctx.beginPath(); ctx.arc(sc[0], sc[1], r, s - span, s + span); ctx.stroke();
        ctx.globalAlpha = al; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(sc[0], sc[1], r, s - span, s + span); ctx.stroke(); } }
    ctx.restore();
  }
  function drawSpeedLines(e, t) {
    const dur = e.o.dur || 0.45, age = t - e.t0; if (age < 0 || age > dur) return;
    let cx = W / 2, cy = H * 0.42; if (e.a) { const p = anchor(e.a, 'center', _ap); if (p && toScreen(p, _s2)) { cx = clamp(_s2[0], 0, W); cy = clamp(_s2[1], 0, H); } }
    const al = (e.o.alpha || 0.8) * (1 - sm(dur * 0.5, dur, age)) * sm(0, 0.03, age), fl = Math.floor(age * 12), n = e.o.n || 56, sd = e.seed + fl * 131;
    ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = e.o.color || '#ffffff'; const R = Math.hypot(W, H);
    for (let i = 0; i < n; i++) { const a = (i + rr(sd, i) * 0.8) / n * TAU, rin = H * (e.o.inner || 0.24) * (0.75 + 0.7 * rr(sd, i + 77)) * (1 + age * 0.4), w = H * (0.004 + 0.01 * rr(sd, i + 33));
      const ca = Math.cos(a), sa = Math.sin(a); ctx.beginPath(); ctx.moveTo(cx + ca * rin, cy + sa * rin); ctx.lineTo(cx + ca * R - sa * w * 2, cy + sa * R + ca * w * 2); ctx.lineTo(cx + ca * R + sa * w * 2, cy + sa * R - ca * w * 2); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function drawImpactStar(e, t, size) {
    const age = t - e.t0; if (age < 0 || age > 0.2) return; const p = anchor(e.a, 'feet', _ap); if (!p || !toScreen(p, _s2)) return;
    const k = Math.min(ppm(p), H * 0.4) * size, s = age < 2.5 * FR ? 1 + age * 1.2 : 1.1 * (1 - (age - 2.5 * FR) / (0.2 - 2.5 * FR));
    const rx = clamp(0.95 * k, 40, W * 0.42), ry = rx * 0.78, sd = e.seed, sp = []; const fl = Math.floor(age * 24);
    for (let i = 0; i < 22; i++) sp.push([(i + (rr(sd + fl, i) - 0.5) * 0.4) / 22 * TAU, i % 2 ? 0.45 + 0.1 * rr(sd, i + 9) : 1 + 0.35 * rr(sd + fl, i + 40)]);
    ctx.save(); ctx.translate(_s2[0], _s2[1] - ry * 0.25); ctx.lineJoin = 'miter';
    burstPath(ctx, rx * s, ry * s, sp); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    burstPath(ctx, rx * s, ry * s, sp, 0.6, 0.15); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  }
  function draw2d(g, t) {
    if (!ALL.length) { inFrame = false; return; }
    camera.updateMatrixWorld();
    const pops = []; let flashA = 0, flashC = '#ffffff';
    for (const e of ALL) {
      const age = t - e.t0;
      if (e.type === 'speed') drawSpeedLines(e, t);
      else if (e.type === 'impact') { const k = e.o.kind || 'dust'; if (e.o.lines || (k === 'crash' && e.o.lines !== false)) drawSpeedLines({ t0: e.t0, a: e.a, o: { dur: 0.4 }, seed: e.seed }, t); if (e.o.star || (k === 'crash' && e.o.star !== false)) drawImpactStar(e, t, e.o.size || 1); }
      else if (e.type === 'istar') drawImpactStar(e, t, e.o.size || 1);
    }
    for (const e of ALL) { if (e.type === 'ripples') drawRipples(e, t, e.o); else if (e.type === 'sound' && e.o.ripples !== false) drawRipples(e, t, { source: e.o.source || SRC(e.text.toUpperCase()), size: e.o.size, color: e.o.rippleColor, ...(e.o.ripples || {}) });
      if (e.type === 'smell') drawStink(e, t); }
    for (const e of ALL) if (e.type === 'pop' || e.type === 'sound') pops.push(e);
    if (pops.length) for (const e of layoutPops(t, pops)) { const age = t - e.t0; if (e._pos && age >= 0 && age <= (e.o.life || 0.95)) { drawPopAt(e, e._pos[0], e._pos[1], age); e._pos = null; } }
    for (const e of ALL) { const age = t - e.t0; if (e.type === 'sflash' && age >= 0 && age < FR) { flashA = Math.max(flashA, e.o.alpha == null ? 0.6 : e.o.alpha); flashC = e.o.color || flashC; }
      if (e.type === 'flash' && e.o.screen && age >= 0 && age < FR) flashA = Math.max(flashA, e.o.screen); }
    if (flashA > 0) { ctx.save(); ctx.globalAlpha = flashA; ctx.fillStyle = flashC; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    inFrame = false;
  }
  function drawStink(e, t) {
    const age = t - e.t0, dur = e.o.dur || 1.6; if (age < 0 || age > dur) return; const p = anchor(e.a, 'center', _ap); if (!p || !toScreen(p, _s2)) return;
    const k = Math.min(ppm(p), H * 0.4) * (e.o.size || 1), al = sm(0, 0.15, age) * (1 - sm(dur - 0.3, dur, age));
    ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = al;
    for (let i = 0; i < 3; i++) { const x0 = _s2[0] + (i - 1) * 0.35 * k, ph = age * 5 + i * 2;
      for (const [cl, lw] of [[INK, 9], [e.o.color || '#9be35a', 5]]) { ctx.strokeStyle = cl; ctx.lineWidth = lw; ctx.beginPath();
        for (let j = 0; j <= 16; j++) { const v = j / 16, y = _s2[1] - (0.2 + v * 1.1 + mod(age * 0.4, 0.25)) * k, x = x0 + Math.sin(v * 9 + ph) * 0.09 * k; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } }
    ctx.restore();
  }

  // ---------- public API ----------
  const api = {
    // pop-up words and sounds
    pop(t0, text, anchorObj, o = {}) { return void add('pop', t0, anchorObj, o, { text: String(text) }); },
    sound(t0, text, anchorObj, o = {}) { return void add('sound', t0, anchorObj, o, { text: String(text) }); },
    ripples(t0, anchorObj, o = {}) { return void add('ripples', t0, anchorObj, o); },
    smell(t0, anchorObj, o = {}) { return void add('smell', t0, anchorObj, o); },
    // magic
    teleport(t0, c, o = {}) { if (!isChar(c)) return; add('tp', t0, c, { mode: 'out', ...o }); },
    vanish(t0, c, o = {}) { if (!isChar(c)) return; add('tp', t0, c, { ...o, mode: 'out', light: true }); },
    appear(t0, c, o = {}) { if (!isChar(c)) return; add('tp', t0, c, { ...o, mode: 'in', light: true }); },
    transform(t0, c, o = {}) { if (!isChar(c)) return; add('tp', t0, c, { ...o, mode: 'boing' }); },
    flash(t0, pos, o = {}) { add('flash', t0, pos, o); },
    rings(t0, pos, o = {}) { add('rings', t0, pos, o); },
    sparkles(t0, pos, o = {}) { add('sparkles', t0, pos, o); },
    puff(t0, pos, o = {}) { add('puff', t0, pos, o); },
    stars(t0, pos, o = {}) { add('stars', t0, pos, o); },
    screenFlash(t0, o = {}) { add('sflash', t0, null, o); },
    // impacts
    impact(t0, pos, o = {}) { const k = o.kind || 'dust'; const sh = o.shake != null ? o.shake : { crash: 0.5, debris: 0.3, splat: 0.15, land: 0.15 }[k] || 0; add('impact', t0, pos, { ...o, kind: k, shake: sh }); },
    dust(t0, pos, o = {}) { api.impact(t0, pos, { shake: 0, ...o, kind: 'dust' }); },
    debris(t0, pos, o = {}) { api.impact(t0, pos, { shake: 0, ...o, kind: 'debris' }); },
    splat(t0, pos, o = {}) { api.impact(t0, pos, { shake: 0, ...o, kind: 'splat' }); },
    shake(t0, amount = 0.3, dur = 0.45) { add('shake', t0, null, { amount, dur }); },
    speedLines(t0, anchorObj = null, o = {}) { add('speed', t0, anchorObj, o); },
    impactStar(t0, pos, o = {}) { add('istar', t0, pos, o); },
    // weather
    weather(kind, o = {}) { const e = add('weather', 0, kind, o, { text: kind }); e.a2 = o.center || null; },
    // engine hooks (the footer calls these; episodes don't)
    begin, update, draw2d,
    // timing constants for builders
    VANISH_WINDUP: 0.2, TRANSFORM_WINDUP: 0.5,
  };
  return api;
})();
