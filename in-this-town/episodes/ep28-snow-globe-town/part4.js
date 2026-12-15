// ===================== the shots (part 1: hook to the wall) =====================
const PUNCH = [];
const HK = { p: [-30.0, 1.62, -0.9], l: [-24.2, 1.36, 0.4], fov: 42 };
const hookCam = (u, t) => CM(HK.p, [HK.p[0] + 1.4, HK.p[1] + 0.04, HK.p[2] + 0.1], HK.l, HK.l, u, HK.fov);
function hookScene(t) { snowTown(0, [-20, 0, 0]); standNora(nora, -24.6, 0.4, -1.62); nora.setExpr('smile'); ruler(nora, 0.9, 'R', 0.25); idle(nora, t, 1); nora.armL.rotation.z = -0.15;
  nora.headG.rotation.y = 0.12; }
const SHOTS1 = [
  /* 1. hook: Nora measuring the snow in the snowy town 0-2.4 */
  { s: 0, e: 2.4, f(lt, u, t) { HANDHELD = sm(0, 0.9, t); hookScene(t); hookCam(ease(u * 0.55), t); } },
  /* 2. the whole world shakes (shakes @ 4.84) 2.4-5.96 */
  { s: 2.4, e: 5.96, f(lt, u, t) { snowTown(0, [-14, 0, 0]); const amp = sm(4.7, 5.0, t); quake(t, amp * 0.9, 0);
      standNora(nora, -27.5, -1.6, -1.5); nora.setExpr(t > 4.84 ? 'shock' : 'smile'); wobble(nora, t, amp); nora.armL.rotation.z = -0.5 * amp; nora.armR.rotation.z = 0.5 * amp;
      place(baker, -25.5, 0, 1.3, -1.4); baker.setExpr(t > 4.84 ? 'nervous' : 'smile'); wobble(baker, t, amp); baker.armR.rotation.z = 0.6 * amp; baker.armL.rotation.z = -0.6 * amp;
      place(mayor, -22.5, 0, -0.4, -1.45); mayor.setExpr(t > 4.84 ? 'shock' : 'smile'); wobble(mayor, t, amp); mayor.armL.rotation.set(-2.6 * amp, 0, -0.1);
      fx.shake(4.84, 0.5, 1.1); for (const [x, z] of [[-12, -9], [-4, 9], [6, -9]]) fx.impact(4.9, Wv(x, 0.2, z), { kind: 'dust', size: 1.2 });
      CM([-33.5, 1.9, -0.3], [-31.5, 2.0, -0.2], [-12, 3.4, 0.3], [-12, 3.4, 0.3], u, 50); } },
  /* 3. houses tilt 5.96-7.1 */
  { s: 5.96, e: 7.1, f(lt, u, t) { snowTown(0, [-14, 0, 8]); quake(t, 1, sm(6.1, 6.6, t) * 0.3); fx.shake(6.2, 0.35, 0.8);
      CM([-25, 1.9, -3.6], [-19, 2.2, -3.6], [-10, 3.4, 12.5], [-8, 3.4, 12.5], u, 52); } },
  /* 4. snow flies up 7.1-8.9 */
  { s: 7.1, e: 8.9, f(lt, u, t) { snowTown(0, [-12, 0, 4]); quake(t, 0.7, 0.1); upSnowAt(t, 7.3, -12, 3, 9, 0); fx.shake(7.3, 0.3, 1.0); for (const [x, z] of [[-14, 2], [-9, 5], [-12, -2]]) fx.impact(7.3, Wv(x, 0.1, z), { kind: 'dust', size: 1.0 });
      CM([-21, 0.7, -1.5], [-18, 0.9, -1.5], [-11, 3.2, 5], [-11, 5, 5], u, 58); } },
  /* 5. everyone ties their beds to the floor 8.9-11.22 */
  { s: 8.9, e: 11.22, f(lt, u, t) { mood(0, [0, 0, -300]); bedroom.visible = true; const pull = sm(9.4, 10.5, t);
      place(grandpa, 4.9, 0, -300 - 1.25, -Math.PI / 2 - 0.15, 1); grandpa.setExpr(pull > 0.2 ? 'strain' : 'smile'); grandpa.hips.rotation.x = -0.18 * pull; grandpa.g.updateMatrixWorld(true);
      grandpa.armL.rotation.set(-1.0 * (0.4 + 0.6 * pull), 0, -0.12); grandpa.armR.rotation.set(-1.0 * (0.4 + 0.6 * pull), 0, 0.12); wobble(grandpa, t, 0.3 * pull);
      CM([-1.6, 2.2, -297.0], [-1.0, 2.2, -297.4], [3.0, 0.8, -301.2], [3.2, 0.85, -301.2], u, 54); } },
];
