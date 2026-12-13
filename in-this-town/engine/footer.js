
// ---------- engine frame loop (episode defines SHOTS, PUNCH, specials, optional frameReset/afterShot) ----------
function renderAt(t) {
  for (const c of chars) c.reset();
  for (const s of specials) s.visible = false;
  for (const p of puffs) p.visible = false; for (const r of rings) r.visible = false; for (const c of cans) { c.visible = false; c.scale.set(1, 1, 1); } for (const p of pigeons) p.visible = false;
  confetti.visible = false; puffI = ringI = canI = pigI = 0;
  if (typeof frameReset === 'function') frameReset(t);
  const shot = SHOTS.find(s => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  shot.f(t - shot.s, (t - shot.s) / (shot.e - shot.s), t);
  { const p = PUNCH.filter(q => q > shot.s && q <= t && q < shot.e).pop(); if (p !== undefined) { const k = clamp((t - p) / 0.07); camera.fov *= lerp(1, 0.74, k); const sh = 0.05 * Math.exp(-(t - p) * 9); camera.position.x += Math.sin(t * 70) * sh; camera.position.y += Math.cos(t * 55) * sh; camera.updateProjectionMatrix(); } }
  if (typeof afterShot === 'function') afterShot(t);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  if (typeof postDraw === 'function') postDraw(t);
  drawCaption(t);
  return out.toDataURL('image/jpeg', 0.9);
}
window.renderAt = renderAt;
fetch(`/episodes/${EP}/words.json`).then(r => r.json()).then(w => { WORDS = w; return document.fonts.load('900 100px Inter'); }).then(() => { window.READY = true; });
