// ---------- lighting states, frame hooks ----------
const roomL = new THREE.PointLight(0xffc880, 0, 45, 2); scene.add(roomL);
const lampL = new THREE.PointLight(0xffb060, 0, 25, 2); scene.add(lampL);
const RZ = z => z - 30; /* tower-space z to world z */
const Col = c => new THREE.Color(c);
function nightT(f = [0, 0, 0]) { setTOD('night', Vv(...f)); hemi.intensity = 1.55; hemi.color.set(0x9fb0ee); sun.intensity = 1.1; }
function goldT(k, f = [0, 0, -30]) { /* 0 = night, 1 = gold morning */
  nightT(f); const e = (a, b) => Col(a).lerp(Col(b), k);
  skyMat.uniforms.top.value.copy(e(0x0a1236, 0xff9f43)); skyMat.uniforms.bot.value.copy(e(0x2b3f8f, 0xffdc92));
  hemi.color.copy(e(0x9fb0ee, 0xffe6b8)); hemi.groundColor.copy(e(0x2a3050, 0x8a7a50)); hemi.intensity = lerp(1.55, 1.9, k);
  sun.color.copy(e(0xb8c8ff, 0xffc27a)); sun.intensity = lerp(1.1, 2.6, k); scene.fog.color.copy(e(0x18204a, 0xf4bb7a));
  sun.position.set(f[0], 60, f[2] + 150); sun.target.position.set(f[0], 0, f[2]); stars.visible = k < 0.35; moon.visible = k < 0.2; }
function dayT(f = [0, 0, 0]) { setTOD('morning', Vv(...f)); skyMat.uniforms.top.value.set(0x6fb4ff); skyMat.uniforms.bot.value.set(0xffe2a8); hemi.intensity = 1.7; sun.position.set(f[0] + 20, 55, f[2] + 90); sun.intensity = 2.5; }
function roomT(oz, f, lamp = 1, cool = 1) { setTOD('interior', Vv(f[0], f[1], f[2] + oz)); hemi.intensity = 0.8; hemi.color.set(0xa7b5ea); hemi.groundColor.set(0x6a5a4a); sun.intensity = 0.35; skyMat.uniforms.top.value.set(0x0a1236); skyMat.uniforms.bot.value.set(0x2b3f8f);
  roomL.color.set(0xb5c5ff); roomL.position.set(f[0], 2.8, f[2] + oz); roomL.intensity = 18 * cool; lampL.color.set(0xffb060); lampL.position.set(-0.95, 1.5, -3.3 + oz); lampL.intensity = 16 * lamp; }
function morningRoom(oz, f) { setTOD('interior', Vv(f[0], f[1], f[2] + oz)); hemi.intensity = 1.5; hemi.color.set(0xfff0d0); hemi.groundColor.set(0x8a7a60); sun.intensity = 1.2; sun.color.set(0xffd9a0); sun.position.set(2, 8, -2 + oz); sun.target.position.set(0, 0, oz);
  roomL.color.set(0xffe2b0); roomL.position.set(f[0], 2.8, f[2] + oz); roomL.intensity = 14; lampL.intensity = 0; }
function frameReset(t) { REVV.visible = false; FLOORB.scale.z = 1; FLOORB.position.z = 0; SWALLS.forEach(w => w.visible = true); roomL.intensity = 0; lampL.intensity = 0; chainM.visible = false; SUNON = false; HANDHELD = 1; noteHeld.visible = false; MD.set(-0.35, 0.42, -0.85).normalize(); for (const a of alarms) a.visible = false; noteM.visible = false; setClock(2, 59, '2:59'); setBedDig('2:59'); bars.rotation.y = 0.4; crankDoor.rotation.y = -1.45; pillow.position.set(-2.4, 0.78, -3.4); pillow.rotation.set(0, 0, 0); FLASH = 0;
  for (const b of BF.userData.bells) { b.rotation.set(0, 0, 0); } bfDoor.rotation.y = 0; doorGlow.visible = false; }
function afterShot(t) {
  camera.updateMatrixWorld(); moon.position.copy(camera.position).addScaledVector(MD, 1100); moon.scale.setScalar(1.7);
  sunDisk.visible = SUNON; if (SUNON) { sunDisk.position.copy(SUNPOS); sunDisk.scale.setScalar(0.8); sunDisk.material.color.set(0xffe29a); }
  if (chainM.visible) chainAt(CHAINSUN); }

// ---------- the town folk (unnamed crowd characters) ----------
const FOLK = [[-5, -9, 0], [-2, -6.5, 1], [3.5, -10, 0], [6.5, -7.5, 1], [-8, -12.5, 0], [1.5, -13.5, 1], [9, -11, 0], [-10.5, -8, 1]];
function folk(ht, n, frozen = false, base = 0) { /* people strolling across the plaza, or standing frozen mid-step */
  for (let i = 0; i < n; i++) { const c = crowd[base + i], [x, z, d] = FOLK[i]; const dir = d ? -1 : 1; const px = frozen ? x : x + dir * ((ht * 1.0 + i * 1.7) % 9 - 4.5) * 0 + dir * ht * 1.1;
    c.at(px, 0, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); c.g.scale.setScalar(1); if (frozen) { frozenPose(c, i); c.setExpr(i % 2 ? 'smile' : 'nervous'); } else { walk(c, ht * 3.2 + i, 0.5); c.setExpr(i % 3 ? 'smile' : 'deadpan'); } } }
function hookScene(ht) { nightT([0, 0, -10]); setClock(ht < 0.9 ? 2 : 4, ht < 0.9 ? 59 : 0, ht < 0.9 ? '2:59' : '4:00'); folk(ht, 6);
  if (ht >= 0.9) { fx.sparkles(0.9, Vv(0, 11.2, -25), { size: 5, color: '#ffe08a', n: 18 }); fx.rings(0.9, Vv(0, 11.2, -25), { size: 5, color: '#ffe08a', n: 2 }); }
  const k = clamp(ht / 2.86); CT([0, 4.5, 14 - 4 * k], [0, 4.5, 14 - 4 * k], [0, 6.3, -25], [0, 6.3, -25], 0, 48); }
const SHOTS = [], PUNCH = [];
const S1 = [
  /* 1. hook + "In this town, there is no three o'clock" 0-2.86 */
  { s: 0, e: 2.86, f(lt, u, t) { HANDHELD = 0; hookScene(t); } },
  /* 2. "Every clock jumps from two fifty-nine" 2.86-4.72: the digital sign reads 2:59 */
  { s: 2.86, e: 4.72, f(lt, u, t) { nightT([0, 0, -10]); setClock(2, 59, '2:59'); folk(t, 4); CT([0, 7.5, -5], [0, 8.2, -8], [0, 9.9, -25], [0, 10.2, -25], u, 38); } },
  /* 3. "straight to four" 4.72-6.49: the sign and the clock jump to 4:00 */
  { s: 4.72, e: 6.49, f(lt, u, t) { nightT([0, 0, -10]); const j = t >= 5.62; setClock(j ? 4 : 2, j ? 0 : 59, j ? '4:00' : '2:59'); if (j) { fx.sparkles(5.62, Vv(0, 11.2, -25), { size: 5, color: '#ffe08a', n: 18 }); fx.rings(5.62, Vv(0, 13.5, -25), { size: 7, color: '#ffe08a', n: 2 }); fx.flash(5.62, Vv(0, 13.5, -25), { size: 5, color: '#ffe9a8' }); }
      CT([0, 3.5, 0], [0, 3.8, -2], [0, 9.4, -25], [0, 9.6, -25], u, 52); } },
  /* 4. "Nobody remembers that hour" 6.49-8.58: townsfolk stroll under the clock */
  { s: 6.49, e: 8.58, f(lt, u, t) { nightT([0, 0, -10]); setClock(4, 0, '4:00'); folk(t, 7); CT([-9, 3.5, 12], [-4, 3.5, 12], [0, 8, -22], [0, 8, -22], u, 50); } },
  /* 5. "Nobody even talks about it" 8.58-10.43: two neighbours at the plaza, one points up at the clock, the other shrugs */
  { s: 8.58, e: 10.43, f(lt, u, t) { nightT([0, 0, -10]); setClock(4, 0, '4:00'); const a = crowd[0], b = crowd[1];
      a.at(-0.9, 0, -8, 0.8); b.at(0.9, 0, -8, -0.8); const p = ease(LT(t, 8.9, 9.3)), q = ease(LT(t, 9.4, 9.8));
      a.armR.rotation.set(-1.4 * p, 0, 0.5 * p); a.setExpr(p > 0.5 ? 'smile' : 'deadpan'); b.setExpr(q > 0.5 ? 'deadpan' : 'smile'); b.armL.rotation.z = -0.9 * q; b.armR.rotation.z = 0.9 * q; b.headG.rotation.z = 0.2 * q; idle(a, t, 0.8); idle(b, t, 0.8, 2);
      folk(t, 3, false, 2); CT([-2.5, 1.7, 1.0], [-1.6, 1.8, 0.2], [0, 1.4, -8], [0, 1.3, -8], u, 34); } },
  /* 6. "There's only one rule." 10.43-12.20: Theo hurries along the plaza edge, the clock reads 2:55 */
  { s: 10.43, e: 12.2, f(lt, u, t) { nightT([6, 0, -6]); setClock(2, 55, '2:55'); const d = (t - 10.43); pT(theo, 7.6, 0, -10 + d * 4.4, 0.0); theo.setExpr('nervous'); walk(theo, d * 11, 0.9); theo.armL.rotation.x *= 1.4; theo.armR.rotation.x *= 1.4;
      CT([4.8, 1.3, 3.2], [5.0, 1.3, 2.8], [7.6, 1.1, -6], [7.6, 1.1, -4.0], u, 44); } },
  /* 7. "Be in bed before three." 12.20-13.87: bedroom, Theo dives into bed, the bedside clock reads 2:58 */
  { s: 12.2, e: 13.87, f(lt, u, t) { roomT(BZ, [-1.5, 0, -2]); setBedDig('2:58'); const k = ease(LT(t, 12.35, 13.0)); theo.g.rotation.order = 'YXZ';
      pB(theo, lerp(-1.1, -2.4, k), lerp(0, 0.82, k), lerp(-1.2, -1.95, k), 0); theo.g.rotation.x = lerp(0, -Math.PI / 2, k); theo.setExpr(k > 0.9 ? 'sleep' : 'nervous');
      CB([-0.3, 2.8, 1.6], [-0.4, 2.7, 1.5], [-1.9, 0.7, -1.7], [-2.1, 0.6, -1.9], u, 52); } },
];
