
// ---------- engine frame loop (episode defines SHOTS, PUNCH, specials, optional frameReset/afterShot; engine/fx.js effects are driven from here) ----------
const _hl = new THREE.Vector3();
// soft vignette drawn over every frame (darkens corners ~18%, pulls the eye to the middle)
const VIG = document.createElement('canvas'); VIG.width = W; VIG.height = H;
{ const g = VIG.getContext('2d'), r = g.createRadialGradient(W / 2, H * 0.45, H * 0.28, W / 2, H * 0.45, H * 0.72); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
// prop check: every held prop must sit at one of its holder's hands (set prop.userData.free = true to exempt one)
const PROPLOG = []; window.PROPLOG = PROPLOG; const _pa = new THREE.Vector3(), _pb = new THREE.Vector3(), _pc = new THREE.Vector3();
function propCheck(t) {
  for (let i = 0; i < chars.length; i++) { const c = chars[i]; if (!c.g.visible || !c.held.length) continue; c.g.updateMatrixWorld(true);
    for (const p of c.held) { if (!p.visible || p.userData.free || !p.parent) continue; p.getWorldPosition(_pa); c.handR.getWorldPosition(_pb); c.handL.getWorldPosition(_pc);
      const d = Math.min(_pa.distanceTo(_pb), _pa.distanceTo(_pc)) / c.g.scale.x; if (d > 0.3) PROPLOG.push({ t: +t.toFixed(2), char: c.name || 'char' + i, dist: +d.toFixed(2) }); } }
}
// face check: a named character's face that sits behind the caption word (advisory, printed by `render.js check`)
const FACELOG = []; window.FACELOG = FACELOG; const _fa = new THREE.Vector3(), _fb = new THREE.Vector3(); const _fc = new THREE.Vector3(), _fd = new THREE.Vector3(), _fe = new THREE.Vector3(), _rc = new THREE.Raycaster();
function faceCheck(t) {
  let w = null; for (let i = 0; i < WORDS.length; i++) { const x = WORDS[i], nx = WORDS[i + 1], end = nx ? Math.min(nx.s, x.e + 0.35) : x.e + 0.4; if (t >= x.s && t < end) { w = x; break; } }
  if (!w) return;
  ctx.font = '900 104px Inter'; const half = Math.min(ctx.measureText(w.w.toUpperCase()).width, W * 0.74) / 2 / W + 0.02;
  for (let i = 0; i < chars.length; i++) { const c = chars[i]; if (!c.name || !c.g.visible || /shadow/i.test(c.name)) continue; c.g.updateMatrixWorld(true);
    c.headG.localToWorld(_fa.set(0, -0.02, 0.29)); c.headG.localToWorld(_fb.set(0, 0.26, 0.29));
    const a = _fa.clone().project(camera), b = _fb.clone().project(camera); if (a.z > 1 || Math.abs(a.x) > 1 || Math.abs(a.y) > 1) continue;
    const px = Math.abs(b.y - a.y) * H / 2; if (px < 16) continue;          // tiny far-off faces are fine
    const fy = (1 - a.y) / 2, fx = (a.x + 1) / 2;
    if (fy < 0.575 || fy > 0.71 || Math.abs(fx - 0.5) >= half) continue;
    // skip the back of a head, and faces hidden behind something
    c.headG.getWorldPosition(_fc); if (_fd.copy(_fa).sub(_fc).dot(_fe.copy(camera.position).sub(_fa)) < 0) continue;
    _fe.copy(_fa).sub(camera.position); const dist = _fe.length(); _rc.set(camera.position, _fe.normalize()); _rc.camera = camera; _rc.far = dist - 0.05;
    const hit = _rc.intersectObjects(scene.children, true).find(h => h.object.visible && h.object.isMesh && !h.object.isInstancedMesh && !(h.object.material && h.object.material.transparent));
    if (hit) { let o = hit.object, own = false; while (o) { if (o === c.g) { own = true; break; } o = o.parent; } if (!own) continue; }
    if (true) FACELOG.push({ t: +t.toFixed(2), char: c.name, word: w.w, y: Math.round(fy * 100) });
  }
}
function renderAt(t) {
  DOF = 1; GRADE = 1; FOCUS = null;
  fx.begin(t);
  for (const c of chars) c.reset();
  for (const s of specials) s.visible = false;
  for (const p of puffs) p.visible = false; for (const r of rings) r.visible = false; for (const c of cans) { c.visible = false; c.scale.set(1, 1, 1); } for (const p of pigeons) p.visible = false;
  confetti.visible = false; puffI = ringI = canI = pigI = 0;
  if (typeof frameReset === 'function') frameReset(t);
  const shot = SHOTS.find(s => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  shot.f(t - shot.s, (t - shot.s) / (shot.e - shot.s), t);
  // punch: snap zoom on the beat, hold briefly, then ease back out (it used to stay zoomed until the cut)
  { const p = PUNCH.filter(q => q > shot.s && q <= t && q < shot.e).pop(); if (p !== undefined) { const k = clamp((t - p) / 0.07) * (1 - ease(clamp((t - p - 0.3) / 0.7))); camera.fov *= lerp(1, 0.78, k); const sh = 0.05 * Math.exp(-(t - p) * 9); camera.position.x += Math.sin(t * 70) * sh; camera.position.y += Math.cos(t * 55) * sh; camera.updateProjectionMatrix(); } }
  // handheld drift: slow, layered sway of position and aim (smooth, never jittery)
  if (HANDHELD) { const h = HANDHELD, d = camera.position.distanceTo(look), a = 0.012 * h * Math.min(d, 8);
    camera.position.x += (Math.sin(t * 0.83) + 0.5 * Math.sin(t * 1.91 + 2)) * a; camera.position.y += (Math.sin(t * 0.67 + 1) + 0.5 * Math.sin(t * 1.53)) * a * 0.7;
    _hl.copy(look); _hl.x += Math.sin(t * 0.71 + 3) * a * 0.8; _hl.y += Math.sin(t * 0.59 + 4) * a * 0.6; camera.lookAt(_hl); }
  if (typeof afterShot === 'function') afterShot(t);
  fx.update(t); // engine/fx.js: screen shake, character squash, 3D effects (no-op when the episode calls no fx)
  if (INTERIORS.length) ground.visible = !inInterior(camera.position);
  propCheck(t); if (window.CHECKING) faceCheck(t);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  lookPost(); composer.render();
  ctx.filter = GRADE ? 'contrast(1.06) saturate(0.94) brightness(1.02)' : 'none'; ctx.drawImage(renderer.domElement, 0, 0); ctx.filter = 'none';
  ctx.drawImage(VIG, 0, 0);
  fx.draw2d(ctx, t); // ripples, speed lines, pop-up words, screen flash
  if (typeof postDraw === 'function') postDraw(t);
  drawCaption(t);
  return out.toDataURL('image/jpeg', 0.9);
}
window.renderAt = renderAt; window.CHARS = chars; window.CAM = camera;
// a word shown for under 0.12 s (or zero length) flashes or vanishes: merge it with the next word ("THE WHOLE", "KAI LET")
function mergeShortWords(w) { const out = []; for (let i = 0; i < w.length; i++) { const x = { ...w[i] }; const nx = w[i + 1];
    const j = x.w + ' ' + nx?.w; if (nx && nx.s - x.s < 0.18 && j.length <= (/[.!?]$/.test(x.w) ? 12 : 16)) { w[i + 1] = { w: x.w + ' ' + nx.w, s: x.s, e: nx.e }; continue; } out.push(x); } return out; }
fetch(`/episodes/${EP}/words.json`).then(r => r.json()).then(w => { WORDS = mergeShortWords(w); return document.fonts.load('900 100px Inter'); }).then(() => { window.READY = true; });
