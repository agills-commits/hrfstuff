// ===================== the shots (part 1: the lake, the rule, the signs) =====================
const PUNCH = [];
const glowAt = t => ease(LT(t, 22.3, 24.0)) * (0.93 + 0.07 * Math.sin(t * 3));
function elsieStand(t, x = 0, z = 13.4, y = 0.2) { P(elsie, x, y, z, x, 0); }
const SHOTS = [
  /* 1. hook: In this town there's a door at the bottom of the lake 0-3.32 */
  { s: 0, e: 3.32, f(lt, u, t) { hookScene(t); hookCam(t); } },
  /* 2. Nobody knows who built it 3.32-5.4 */
  { s: 3.32, e: 5.4, f(lt, u, t) { dayA(); CM([4, 9, 8], [2.4, 7.6, 5.8], [0, -5.3, -1.5], [0, -5.3, -1.5], u, 40); } },
  /* 3. And nobody has ever opened it 5.4-7.56 */
  { s: 5.4, e: 7.56, f(lt, u, t) { dayA(); CM([-6, 3.4, 3.8], [-3.6, 2.4, 2.6], [0, -5.0, -1.2], [0, -5.0, -1.2], u, 36); fx.sparkles(6.9, Wv(0, -4.85, -1.5), { size: 1.3 }); } },
  /* 4. There's only one rule 7.56-9.9 */
  { s: 7.56, e: 9.9, f(lt, u, t) { dayA(); elsieStand(t); crossArms(elsie); elsie.headG.rotation.y = 0.3 * Math.sin(t * 0.9); CM([1.3, 2.0, 19.6], [0.6, 1.8, 18.2], [0, 0.2, 5], [0, 0.2, 5], u, 44); } },
  /* 5. Never swim past the red rope 9.9-11.37 */
  { s: 9.9, e: 11.37, f(lt, u, t) { dayA(); CM([-9, 1.7, 5], [-7.4, 1.5, 4.5], [7, 0.2, 3], [7, 0.2, 3], u, 40); } },
  /* 6. I'm Elsie, best swimmer in town 11.37-14.41 */
  { s: 11.37, e: 14.41, f(lt, u, t) { dayA(); elsieStand(t); elsie.setExpr('happy'); const k = ease(LT(t, 12.9, 13.3)); elsie.armR.rotation.z = 0.2 + 2.2 * k * (t > 14.0 ? 0 : 1); elsie.armR.rotation.x = -0.2 * k; elsie.headG.rotation.x = -0.12 * k; idle(elsie, t, 1); dripOn(elsie, t, 0.2); CM([0.6, 1.75, 9.3], [0.3, 1.8, 10.0], [0, 1.45, 13.4], [0, 1.45, 13.4], u, 36); } },
  /* 7. Every summer I swim out to the rope 14.41-16.6 */
  { s: 14.41, e: 16.6, f(lt, u, t) { dayA(); const z = lerp(10.5, 4.9, ease(u)); P(elsie, 0, -1.15, z, 0, 0); tread(elsie, t, 0, 1.3); elsie.headG.rotation.y = -0.5; ripples(0, z, 14.2, 16.6, 1.0); CM([-7.5, 1.5, 10.5], [-6.5, 1.4, 7.0], [0, 0.4, 10.2], [0, 0.4, 5.6], u, 42); } },
  /* 8. ... and look down 16.6-17.94 */
  { s: 16.6, e: 17.94, f(lt, u, t) { dayA(); P(elsie, 0.2, -1.15, 4.3, 0.2, -3); tread(elsie, t, 0, 0.5); elsie.headG.rotation.x = 0.75 * ease(LT(t, 16.7, 17.3)); CM([-0.6, 2.4, 8.4], [-0.2, 2.8, 7.2], [0, -3.4, -0.6], [0, -3.4, -0.9], u, 40); } },
  /* 9. Old stone, and a silver handle 17.94-20.3 */
  { s: 17.94, e: 20.3, f(lt, u, t) { dayA(); CM([3, 3.2, 3.4], [1.4, 2.8, 1.4], [0, -5.1, -1.5], [0, -5.1, -1.5], u, 30); fx.sparkles(19.5, Wv(0, -4.85, -1.5), { size: 1.5 }); silverMat.emissive.set(0xaab4c4); } },
  /* 10. every night at exactly midnight 20.3-22.7 */
  { s: 20.3, e: 22.7, f(lt, u, t) { night(); MOON = [-0.3, 0.2, -1]; GLOW = glowAt(t); CM([0, 1.8, 17], [0, 2.3, 15], [0, -1.2, -2], [0, -1.2, -1], u, 48); } },
  /* 11. the water above it glows 22.7-25 */
  { s: 22.7, e: 25.0, f(lt, u, t) { night(); GLOW = glowAt(t); CM([0, 13, 5], [0, 10.5, 2.5], [0, -3, -1.5], [0, -3, -1.5], u, 44); } },
  /* 12. But some things about our town are strange 25-27.36 */
  { s: 25.0, e: 27.36, f(lt, u, t) { dayA(); P(elsie, 0.3, 0.12, 24.6, 0.3, 10); elsie.setExpr('nervous'); elsie.headG.rotation.z = 0.15 * ease(LT(t, 25.8, 26.4)); elsie.headG.rotation.y = 0.25 * Math.sin(t * 1.3); idle(elsie, t, 1); dripOn(elsie, t, 0.12); CM([-0.6, 1.8, 19.2], [-0.1, 1.8, 20.2], [0.3, 1.6, 24.6], [0.3, 1.6, 24.6], u, 34); } },
  /* 13a. every sign in every shop window: BAKERY 27.36-28.8 */
  { s: 27.36, e: 28.8, f(lt, u, t) { dayA(); signShot(0, u); } },
  /* 13b. BOOKS 28.8-30.2 */
  { s: 28.8, e: 30.2, f(lt, u, t) { dayA(); signShot(1, u); } },
  /* 13c. CAFE 30.2-31.67 */
  { s: 30.2, e: 31.67, f(lt, u, t) { dayA(); signShot(2, u); } },
  /* 14. Grandma reads them perfectly 31.67-33.8 */
  { s: 31.67, e: 33.8, f(lt, u, t) { dayA(); P(grandma, -12, 0.12, 26.6, -12, 10, 0.95); grandma.setExpr('happy'); grandma.armR.rotation.z = 2.55 + 0.12 * Math.sin(t * 3); grandma.headG.rotation.x = -0.3; grandma.headG.rotation.y = 0.15 * Math.sin(t * 1.5); idle(grandma, t, 0.6); CM([-12, 2.0, 15.0], [-12, 2.0, 15.9], [-12, 1.7, 28], [-12, 1.7, 28], u, 38); } },
  /* 15. She says she grew up on the other side 33.8-35.72 */
  { s: 33.8, e: 35.72, f(lt, u, t) { dayA(); P(grandma, -12, 0.12, 26.6, -9, 10, 0.95); grandma.setExpr('smile'); grandma.headG.rotation.y = 0.25 + 0.15 * ease(LT(t, 34.4, 35.2)); idle(grandma, t, 0.7); CM([-13.6, 1.75, 21.8], [-13.0, 1.8, 22.6], [-12, 1.85, 26.6], [-12, 1.85, 26.6], u, 34); } },
  /* 16. my reflection waves a little late 35.72-40.52 */
  { s: 35.72, e: 40.52, f(lt, u, t) { dayA();
      const pose = (c, tt) => { c.setExpr(tt > 38.6 ? 'happy' : 'smile'); c.headG.rotation.x = 0.35 * (1 - ease(LT(tt, 37.6, 38.2))); wave(c, tt, 38.7, 'R'); idle(c, tt, 0.8); };
      P(elsie, 0, 0.2, 13.4, 0, 0); pose(elsie, t);
      P(refl, 0, 2 * WL - 0.2, 13.4, 0, 0); refl.g.scale.set(KID, -KID, KID); pose(refl, t - 0.5);
      reflLight.intensity = 24; CM([0, 1.4, 5.6], [0, 1.2, 6.8], [0, -0.1, 13.4], [0, -0.1, 13.4], u, 46); } },
];
