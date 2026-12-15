// ---------- up the tower, the crank room ----------
const CK = CM(-30); /* camera in tower space (x, y, z), z measured from the tower centre */
const pK = (c, x, y, z, ry, s) => put(c, -30, x, y, z, ry, s);
const CR = 3.4; /* Theo's radius round the capstan */
const THETA0 = 0.93, OMEGA = 0.33;
function theta(t) { /* bar angle: still until 76.3, a fast time-lapse of the nightly routine, then the real pull */
  if (t < 74.6) return THETA0 + 0.0; if (t < 76.3) { const u = (t - 74.6) / 1.7; return THETA0 + 18.8 * Math.pow(1 - u, 1.5); }
  const s = t - 76.3, r = 0.8; return THETA0 - OMEGA * (s < r ? s * s / (2 * r) : s - r / 2); }
function crankScene(t, o = {}) { /* sets night light for the crank room and turns the bars; returns Theo's bar angle */
  goldT(o.gold || 0, [0, FY, -30]); roomL.color.set(0xffc880); roomL.position.set(0, FY + 8, -30); roomL.intensity = o.lamp === undefined ? 130 : o.lamp; lampL.color.set(0xffb060); lampL.position.set(5, FY + 3, -34); lampL.intensity = o.lamp === undefined ? 30 : o.lamp * 0.25;
  const th = theta(t); bars.rotation.y = th; return th; }
function theoAtBar(t, th, strain = 0) { /* Theo behind the bar tip, hands on the bar, walking round (decreasing angle) */
  const ph = th + 0.55 / CR; const x = CX + CR * Math.cos(ph), z = CZ - CR * Math.sin(ph); pK(theo, x, FY, z, ph);
  theo.armL.rotation.set(-1.4, 0, 0.05); theo.armR.rotation.set(-1.4, 0, -0.05); theo.hips.rotation.x = 0.18 + 0.22 * strain; theo.headG.rotation.x = -0.1; const moving = t >= 76.3 || (t >= 74.6 && t < 76.3); if (moving) walk(theo, t * 4.2, 0.45); theo.armL.rotation.x = -1.4; theo.armR.rotation.x = -1.4; return [x, z, ph]; }
const BELLS = () => BF.userData.bells;
function frontCam(P, dist, lat, y, ly, fov) { /* camera ahead of Theo along his heading, hands and face in view */
  const [x, z, ph] = P, hx = Math.sin(ph), hz = Math.cos(ph), lx = Math.cos(ph), lz = -Math.sin(ph); const cx = x + hx * dist + lx * lat, cz = z + hz * dist + lz * lat;
  CK([cx, y, cz], [cx, y, cz], [x + hx * 0.3, ly, z + hz * 0.3], [x + hx * 0.3, ly, z + hz * 0.3], 0, fov); }
const S4 = [
  /* 26. "Up the clock tower," 48.41-49.70 */
  { s: 48.41, e: 49.7, f(lt, u, t) { freezeSky(t); const k = LT(t, 48.6, 49.5); pT(theo, 0, 0, -26 + 2.2 * (1 - k), Math.PI); theo.setExpr('deadpan'); walk(theo, t * 5, 0.55); if (k >= 1) theo.g.visible = false;
      CT([-1.2, 1.0, -9.5], [-0.8, 3.0, -12], [0, 2.8, -25], [0, 19, -28], u, 52); } },
  /* 27. "past the bells," 49.70-50.92: climbing the ladder in the belfry */
  { s: 49.7, e: 50.92, f(lt, u, t) { roomT(FZ, [0, 4, 0], 0.2, 1.8); lampL.position.set(1.5, 5, 1.5 + FZ); lampL.intensity = 40; const k = ease(LT(t, 49.7, 50.8)); const ty = 0.4 + 8.0 * k; pF(theo, 3.0, ty, -0.45, Math.PI / 2); const sw = Math.sin(t * 9) > 0; theo.armL.rotation.set(-2.6 * (sw ? 1 : 0.5), 0, 0); theo.armR.rotation.set(-2.6 * (sw ? 0.5 : 1), 0, 0); theo.legL.rotation.x = -0.7 * (sw ? 1 : 0.2); theo.legR.rotation.x = -0.7 * (sw ? 0.2 : 1);
      BELLS().forEach((b, i) => { b.rotation.z = 0.4 * (i ? -1 : 1); });
      CF([-2.9, ty + 1.3, 3.1], [-2.6, ty + 1.3, 3.1], [2.4, ty + 1.1, -0.6], [2.4, ty + 1.1, -0.6], u, 54); } },
  /* 28. "through a door I didn't remember." 50.92-52.91 */
  { s: 50.92, e: 52.91, f(lt, u, t) { roomT(FZ, [0, 9, -2], 0.2, 1.4); doorGlow.visible = true; lampL.position.set(0.6, 10.4, -0.4 + FZ); lampL.intensity = 40; const k = ease(LT(t, 51.2, 51.9)); bfDoor.rotation.y = 1.45 * k;
      pF(theo, -1.3, 8.6, -2.2, Math.PI + 0.2); theo.setExpr(t < 51.9 ? 'deadpan' : 'nervous'); theo.headG.rotation.y = -1.0 * ease(LT(t, 51.8, 52.2)); theo.armR.rotation.set(-1.3 * (1 - ease(LT(t, 51.8, 52.2))), 0, 0);
      BELLS().forEach((b, i) => { b.rotation.z = 0.4 * (i ? -1 : 1); });
      CF([2.6, 9.8, -1.2], [2.3, 9.8, -1.5], [-1.3, 9.7, -2.7], [-1.4, 9.7, -2.7], u, 46); } },
  /* 29. "Inside was a crank," 52.91-54.38: from the doorway */
  { s: 52.91, e: 54.38, f(lt, u, t) { const th = crankScene(t, { gold: 0 }); chainM.visible = true; SUNON = false; pK(theo, 5.4 - 0.5 * u, FY, 1.3, -Math.PI / 2 + 0.3); theo.setExpr('shock'); crankDoor.rotation.y = -1.45; walk(theo, t * 3, 0.3);
      CK([7.2, FY + 1.6, 4.9], [6.9, FY + 1.7, 4.4], [-1.0, FY + 4.5, -1.5], [-1.5, FY + 5.5, -1.5], u, 62); } },
  /* 30. "taller than a house." 54.38-55.94: low angle up the capstan */
  { s: 54.38, e: 55.94, f(lt, u, t) { crankScene(t); chainM.visible = true; pK(theo, -0.3, FY, 1.4, Math.PI * 0.9); theo.setExpr('shock'); theo.headG.rotation.x = -0.5; theo.armL.rotation.z = -0.2; theo.armR.rotation.z = 0.2; idle(theo, t, 0.4);
      CK([0.8, FY + 0.5, 3.6], [0.6, FY + 0.8, 3.2], [-1.6, FY + 5.5, -1.5], [-2.0, FY + 8.5, -1.5], u, 62); } },
  /* 31. "And a chain, going up into the sky." 55.94-58.20 */
  { s: 55.94, e: 58.2, f(lt, u, t) { crankScene(t); chainM.visible = true; CK([-1.0, FY + 1.0, 3.0], [-1.5, FY + 3, 1.0], [-2.0, FY + 10, -1.5], [-1.0, FY + 36, -8], u, 64); } },
  /* 32. "On the wall, there were names carved into the wood." 58.20-61.94: pan along the wall */
  { s: 58.2, e: 61.94, f(lt, u, t) { crankScene(t); pK(theo, -1.0, FY, -5.6, Math.PI); theo.setExpr('smile'); theo.headG.rotation.x = -0.15; theo.headG.rotation.y = 0.3 * Math.sin(t * 1.2); theo.armL.rotation.z = -0.2; theo.armR.rotation.z = 0.2; idle(theo, t, 0.4);
      CK([-2.8, FY + 4.5, -2.2], [3.2, FY + 4.5, -2.2], [-3.5, FY + 4.5, -7.6], [3.8, FY + 4.5, -7.6], u, 56); } },
  /* 33. "Hundreds of them." 61.94-63.01: pull back to show the whole wall */
  { s: 61.94, e: 63.01, f(lt, u, t) { crankScene(t); pK(theo, 4.4, FY, -4.4, Math.PI); theo.setExpr('shock'); theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; CK([1.5, FY + 4.6, 5.2], [1.5, FY + 4.0, 7.0], [0.2, FY + 6.0, -7.6], [0.2, FY + 6.0, -7.6], u, 64); } },
  /* 34. "At the bottom was my name." 63.01-64.80 */
  { s: 63.01, e: 64.8, f(lt, u, t) { crankScene(t, { lamp: 85 }); pK(theo, 4.0, FY, -6.3, Math.PI + 0.2); theo.setExpr('deadpan'); theo.headG.rotation.x = 0.25; theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; idle(theo, t, 0.4);
      CK([6.0, FY + 0.35, -3.5], [6.0, FY + 0.35, -3.9], [6.0, FY + 0.1, -7.6], [6.0, FY + 0.1, -7.6], u, 42); } },
  /* 35. "Right above it, my dad's." 64.80-66.85: tilt up to SAM */
  { s: 64.8, e: 66.85, f(lt, u, t) { crankScene(t, { lamp: 85 }); pK(theo, 4.0, FY, -6.3, Math.PI + 0.2); theo.setExpr('shock'); const k = ease(LT(t, 65.4, 66.0)); theo.armR.rotation.set(-1.0 - 0.5 * k, 0, -0.5 * k); theo.headG.rotation.x = -0.1 * k;
      CK([6.0, FY + 0.35, -3.9], [6.0, FY + 0.35, -3.9], [6.0, FY + 0.1, -7.6], [6.0, FY + 0.75, -7.6], u, 42); } },
  /* 36. "Then I understood." 66.85-68.44 */
  { s: 66.85, e: 68.44, f(lt, u, t) { crankScene(t, { lamp: 85 }); pK(theo, 4.6, FY, -5.9, -0.32); theo.setExpr(t < 67.3 ? 'deadpan' : 'shock'); theo.headG.rotation.x = -0.12 * ease(LT(t, 67.2, 67.7)); theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; idle(theo, t, 0.5);
      CK([3.5, FY + 1.75, -2.6], [3.9, FY + 1.75, -3.2], [4.6, FY + 1.3, -5.9], [4.6, FY + 1.3, -5.9], u, 36); } },
  /* 37. "The sun doesn't rise by itself." 68.44-70.72: Theo looks out over the dark town */
  { s: 68.44, e: 70.72, f(lt, u, t) { crankScene(t); chainM.visible = true; pK(theo, 1.2, FY, 4.2, 0.0); theo.armL.rotation.z = -0.15; theo.armR.rotation.z = 0.15; theo.headG.rotation.x = -0.2; idle(theo, t, 0.5);
      CK([2.6, FY + 1.8, 0.2], [1.6, FY + 2.0, 0.6], [0.2, FY + 5.0, 14], [0.2, FY + 6.0, 20], u, 58); } },
  /* 38. "Someone has to pull it up." 70.72-72.37 */
  { s: 70.72, e: 72.37, f(lt, u, t) { const th = crankScene(t); const k = ease(LT(t, 70.9, 71.7)); const ph = THETA0 + 0.55 / CR; const w = 0.6 * (1 - k); const x = CX + CR * Math.cos(ph) + 1.5 * w, z = CZ - CR * Math.sin(ph) - 1.2 * w; pK(theo, x, FY, z, ph); theo.setExpr('deadpan');
      theo.armL.rotation.set(-1.4 * k, 0, 0.05); theo.armR.rotation.set(-1.4 * k, 0, -0.05); theo.hips.rotation.x = 0.18 * k; walk(theo, t * 4, 0.4 * (1 - k)); frontCam([x, z, ph], 3.3, 0.4, FY + 2.5, FY + 1.0, 44); } },
  /* 39. "My hands already knew the crank." 72.37-74.60: close on the hands */
  { s: 72.37, e: 74.6, f(lt, u, t) { const th = crankScene(t); const P = theoAtBar(t, th, 0); theo.setExpr('deadpan'); frontCam(P, 2.6 - 0.4 * u, 0.35, FY + 2.4, FY + 1.0, 46); } },
  /* 40. "I'd done this every night." 74.60-76.29: time-lapse of the routine */
  { s: 74.6, e: 76.29, f(lt, u, t) { const th = crankScene(t); theoAtBar(t, th, 0.3); theo.setExpr('deadpan'); const a = lerp(0.0, 0.75, u); CK([CX + 9 * Math.sin(a), FY + 9.5, CZ + 9 * Math.cos(a)], [CX + 9 * Math.sin(a), FY + 9.5, CZ + 9 * Math.cos(a)], [CX, FY + 1.0, CZ], [CX, FY + 1.0, CZ], 0, 54); } },
  /* 41. "I pulled with everything I had." 76.29-78.59 */
  { s: 76.29, e: 78.59, f(lt, u, t) { const th = crankScene(t); const P = theoAtBar(t, th, 1); theo.setExpr('strain'); fx.speedLines(76.4, null, { dur: 0.5, color: '#ffe9b0', n: 30 }); frontCam(P, 2.9, -0.7, FY + 2.4, FY + 1.0, 46); } },
];
