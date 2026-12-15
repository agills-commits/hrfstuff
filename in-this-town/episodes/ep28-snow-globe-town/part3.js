// ---------- per-frame reset, post, helpers shared by shots ----------
const _cp = new THREE.Vector3(), _wp = new THREE.Vector3();
let POV = 0; /* 0..1: how much of the frosty frame border shows in 2D (1 = tiny hole, 0 = none) */
let POVR = 0.9, POVY = 0.46;
function frameReset(t) {
  glo(0, 0); FLASH = 0; POV = 0; SUNK = 1; fx; sun.shadow.camera.far = 220;
  for (const h of HSE) { h.rotation.set(0, h.userData.ry, 0); h.visible = true; }
  fillL.intensity = 0; lampL.intensity = 0; globeGlow.intensity = 0; sunBall.visible = true; sunHalo.visible = true; sunHalo.scale.set(150, 150, 1); sunHalo.material.opacity = 1;
  dome.visible = true; groundM.visible = true; letterA.visible = false; scene.fog.near = 60; scene.fog.far = 300; HANDHELD = 1;
}
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld(); baseG.visible = roomG.visible;
  sunBall.material.color.setRGB(lerp(0.16, 1, SUNK), lerp(0.16, 0.94, SUNK), lerp(0.2, 0.7, SUNK)); sunHalo.material.opacity *= SUNK;
  for (const c of chars) { if (!c.g.visible || c === maya) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.1) c.g.visible = false; }
  /* mid-air lights ride with the camera */
  if (fillL.intensity > 0 && fillL.userData.near) { fillL.position.copy(camera.position).add(fillL.userData.near); }
}
function postDraw(t) { camera.updateMatrixWorld();
  if (POV > 0) drawPOV(POV);
  if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
/* the frosted window frame around the "outside" shots: a frosty border that melts back as the wipe grows */
const POVC = document.createElement('canvas'); POVC.width = W; POVC.height = H; const pctx = POVC.getContext('2d');
function drawPOV(k) { pctx.globalCompositeOperation = 'source-over'; pctx.clearRect(0, 0, W, H); pctx.drawImage(FBASE, 0, 0, W, H);
  pctx.globalCompositeOperation = 'destination-out'; const cx = W / 2, cy = H * POVY, rx = W * 0.62, ry = H * 0.5; const sc = lerp(0.3, 1, 1 - k * 0.0);
  pctx.save(); pctx.translate(cx, cy); pctx.scale(1, (ry / rx) * 1.0); const g = pctx.createRadialGradient(0, 0, rx * POVR * 0.6, 0, 0, rx * POVR); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.72, 'rgba(0,0,0,0.95)'); g.addColorStop(1, 'rgba(0,0,0,0)'); pctx.fillStyle = g; pctx.beginPath(); pctx.arc(0, 0, rx, 0, 7); pctx.fill(); pctx.restore();
  pctx.globalCompositeOperation = 'source-over'; ctx.drawImage(POVC, 0, 0); }

/* snow near the lens crosses faces: after fx.update fills the instance pools, zero every dot near the camera and cap dot size (ep27 recipe) */
{ const _fu = fx.update; let DOTM = null;
  fx.update = function (t) { _fu.call(fx, t);
    if (!DOTM) DOTM = scene.children.filter((o) => o.isInstancedMesh && o.material && o.material.alphaTest === 0.4 && o.geometry.type === 'PlaneGeometry');
    camera.updateMatrixWorld(); const cp = camera.position; const cull = Math.min(8, cp.distanceTo(look) + 0.5), c2 = cull * cull, foc = (H / 2) / Math.tan(camera.fov * Math.PI / 360);
    for (const m of DOTM) { if (!m.visible) continue; let ch = false; const a = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) { const o = i * 16; const dx = a[o + 12] - cp.x, dy = a[o + 13] - cp.y, dz = a[o + 14] - cp.z; const d2 = dx * dx + dy * dy + dz * dz; if (d2 < c2) { for (let k = 0; k < 12; k++) a[o + k] = 0; ch = true; } else { const sx = Math.hypot(a[o], a[o + 1], a[o + 2]), px = sx * foc / Math.sqrt(d2); if (px > 16) { const f = 16 / px; for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) a[o + k] *= f; ch = true; } } }
      if (ch) m.instanceMatrix.needsUpdate = true; } }; }

// ---------- shared scene pieces ----------
function snowTown(k, focus, dens = 1) { mood(k, focus); fx.weather('snow', { density: dens, wind: [0.6, 0.2] }); }
function quake(t, amp, lean = 0) { HSE.forEach((h, i) => { const s = i % 2 ? 1 : -1; h.rotation.z = amp * (0.05 * Math.sin(t * 17 + i * 1.9) + lean * s * 0.9); h.rotation.x = amp * 0.04 * Math.sin(t * 13 + i * 2.7); h.position.y = hillY(h.position.z) + amp * 0.07 * Math.abs(Math.sin(t * 15 + i)); }); }
function wobble(c, t, a) { c.g.position.x += Math.sin(t * 31) * 0.03 * a; c.g.position.z += Math.sin(t * 27 + 1) * 0.03 * a; c.hips.rotation.z += Math.sin(t * 23) * 0.06 * a; }
function standNora(c, x, z, ry, s = KID) { return place(c, x, hillY(z), z, ry, s); }
function ruler(c, k = 1.25, side = 'R', z = 0.15) { /* ruler held upright: arm pitched forward by k, the ruler turned back by k */ const r = holdRuler(c, side); (side === 'R' ? c.armR : c.armL).rotation.set(-k, 0, side === 'R' ? z : -z); r.rotation.x = k; return r; }

const wallOn = () => { frostBand.visible = true; frostBand.userData.streaks.visible = true; frostBand.userData.drift.visible = true; glints.visible = true; };
/* warm night: dark sky, the town windows lit, everything lit by the bedside lamp (outside and inside shots after the reveal) */
function warm(focus = [0, 0, 0]) { mood(1, focus); hemi.color.set(0xffe4c8); hemi.groundColor.set(0x6a5a60); hemi.intensity = 1.45; sun.color.set(0xffdcb0); sun.intensity = 1.2; camKey.intensity = 1.1; camKey.color.set(0xfff0dc); SUNK = 1; scene.fog.near = 2500; scene.fog.far = 9000; BLOOM = 1; stars.visible = false; }
const lookZ = (c, t, k = 0.4) => { c.headG.rotation.x = k; };
