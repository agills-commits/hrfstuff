// ---------- the reveal, the morning, the loop ----------
function pillowRest() { pillow.position.set(-2.4, 0.78, -3.58); pillow.rotation.set(0, 0, 0); noteM.visible = true; noteM.position.set(-2.4, 0.675, -3.05); noteM.rotation.set(-Math.PI / 2, 0, 0.04); }
function noteScene(t) { morningRoom(BZ, [-2.2, 0, -2.6]); pillowRest(); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('happy'); theo.hips.rotation.x = 0.3; theo.armR.rotation.set(-1.0, 0, 0.1); theo.armL.rotation.z = -0.1; theo.headG.rotation.x = 0.2; idle(theo, t, 0.6); }
const S5 = [
  /* 42. REVEAL "Far away, the sky turned gold." 78.59-81.45: wide, from behind Theo at the crank */
  { s: 78.59, e: 81.45, f(lt, u, t) { DOF = 0; const k = ease(LT(t, 78.7, 81.0)); const th = crankScene(t, { gold: k, lamp: 130 * (1 - 0.6 * k) }); chainM.visible = true; REVV.visible = true; FLOORB.scale.z = 0.5; FLOORB.position.z = -4.4; SWALLS.forEach(w => w.visible = false); SUNON = true; SUNPOS.set(0, lerp(-35, 80, ease(LT(t, 78.8, 81.2))), 250); CHAINSUN.copy(SUNPOS);
      theoAtBar(t, th, 1); theo.setExpr('strain'); theo.hips.rotation.x = 0.3;
      CK([1.0, FY + 5.2 - 0.6 * u, -7.2 + 1.2 * u], [1.0, FY + 5.2 - 0.6 * u, -6.0 + 1.0 * u], [0.5, FY - 6, 40], [0.5, FY - 6, 40], u, 72); } },
  /* 43. "At four, the town woke up," 81.45-83.02: the tower at four o'clock, in gold light */
  { s: 81.45, e: 83.02, f(lt, u, t) { dayT([0, 0, -10]); setClock(4, 0, '4:00'); folk(t - 81.45, 6); const f = t - 81.45;
      BIRDS.slice(0, 3).forEach((b, i) => { birds[i].visible = true; birds[i].position.set(-14 + f * 9 + i * 3.2, 9 + 1.5 * i + Math.sin(f * 6 + i) * 0.4, -14 + i * 1.5); birds[i].rotation.set(0, 0.6, Math.sin(f * 7 + i) * 0.3); });
      CT([0, 1.8, 6], [0, 2.6, 3], [0, 12.5, -25], [0, 12.5, -25], u, 48); } },
  /* 44. "like nothing happened." 83.02-85.14: Ava finishes her yawn, the plaza walks on */
  { s: 83.02, e: 85.14, f(lt, u, t) { dayT([0, 0, -6]); setClock(4, 0, '4:00'); folk(t - 81.45, 5, false, 1); const k = ease(LT(t, 83.2, 84.0)); pT(ava, -7.5, 0, -3.0, 0.4); ava.setExpr(k < 0.6 ? 'sleep' : 'smile'); ava.armL.rotation.z = -2.7 * (1 - k); ava.armR.rotation.z = 2.7 * (1 - k); ava.headG.rotation.x = -0.3 * (1 - k); idle(ava, t, 0.6 * k);
      CT([-6.6, 1.2, 1.4], [-7.0, 1.25, 1.0], [-7.5, 1.1, -3.0], [-7.5, 1.1, -3.0], u, 40); } },
  /* 45. "And under my pillow, I left a new note." 85.14-87.52 */
  { s: 85.14, e: 87.52, f(lt, u, t) { morningRoom(BZ, [-2.8, 0, -3.0]); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('smile'); const a = ease(LT(t, 85.5, 86.1)), c = ease(LT(t, 86.8, 87.2));
      theo.hips.rotation.x = 0.5 * a; theo.armL.rotation.set(-1.45 * a, 0, 0); theo.armR.rotation.set(-1.45 * a, 0, 0); theo.headG.rotation.x = 0.1 * a;
      pillow.position.set(-2.4, 0.78 + 0.18 * (a - c), -3.58); pillow.rotation.set(0, 0, -0.55 * (a - c));
      CB([-0.6, 2.8, -0.5], [-0.8, 2.8, -0.6], [-3.0, 0.8, -3.4], [-3.0, 0.8, -3.4], u, 46);
      if (t < 86.6) holdNote(theo, 'R', 0.0, 0.1, 0.12); else { noteM.visible = true; noteM.position.set(-2.4, 0.675, lerp(-2.7, -3.05, ease(LT(t, 86.6, 87.1)))); noteM.rotation.set(-Math.PI / 2, 0, 0.04); } } },
  /* 46. "Don't be late." 87.52-88.70: the new note, in his handwriting */
  { s: 87.52, e: 88.7, f(lt, u, t) { noteScene(t); CB([-2.4, 3.0, -0.8], [-2.4, 2.9, -1.0], [-2.4, 0.55, -3.0], [-2.4, 0.55, -3.0], u, 38); } },
  /* 47. loop tail 88.70-END: rise, white-out, land on the hook */
  { s: 88.7, e: END, f(lt, u, t) { const T0 = END - 0.04;
      if (t < 89.1) { HANDHELD = 1 - ease(LT(t, 88.7, 88.95)); noteScene(t); const k = ease(LT(t, 88.7, 89.1)); CB([-2.4, 3.0, -0.8], [-2.4, 4.4, -0.2], [-2.4, 0.55, -3.0], [-2.4, 0.9, -3.4], k, 38); FLASH = ease(LT(t, 88.85, 89.1)); }
      else { HANDHELD = 0; hookScene(t - T0); FLASH = 1 - ease(LT(t, 89.1, 89.35)); } } },
];
SHOTS.push(...S1, ...S2, ...S3, ...S4, ...S5);
