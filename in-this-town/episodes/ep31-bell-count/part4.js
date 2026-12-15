const SPOT = LT;
// ===================== the shots =====================
const SHOTS_A = [
  /* 1. hook: the bell tower glows, the bell rings once at "eight" 0-3.4 */
  { s: 0, e: 3.4, f(lt, u, t) { HANDHELD = 0; hookScene(t); cmHook(t, t); HANDHELD = sm(0.1, 0.9, t) * 0.8; } },
  /* 2. once for every person who's home: lit street, neighbours at their doors 3.4-5.1 */
  { s: 3.4, e: 5.1, f(lt, u, t) { nightTown([0, 2, 46]); wind(0.8); villagers(t, 4, true); CM('S', [4.0, 1.5, 34.0], [3.2, 1.5, 38.5], [-7.5, 2.0, 46], [-7.5, 2.0, 52], u, 46); } },
  /* 3. bell rings: a few chimes 5.1-6.33 */
  { s: 5.1, e: 6.33, f(lt, u, t) { const R = [5.25, 5.62, 5.99]; towerNight(t, R, 85, 0.7); wind(0.8); for (const r of R) if (t > r - 0.02) ringFx(r, 1.6); CM('S', [-4, 6.5, 17], [-3, 8.5, 15], [0, 15.2, 0], [0, 15.4, 0], u, 44); } },
  /* 4. 212 rings, a blurred fast run 6.33-8.81 */
  { s: 6.33, e: 8.81, f(lt, u, t) { const k = sm(6.45, 6.9, t) * (1 - sm(8.3, 8.8, t)); towerNight(t, [], 90, 0.8, 0.5 * k * Math.sin(t * 17)); wind(0.8); for (let r = 6.5; r < 8.4; r += 0.38) if (t > r - 0.02 && t < r + 0.3) ringFx(r, 1.9); CM('S', [2.6, 3.0, 17.5], [1.6, 4.0, 15.0], [0, 14.4, 0], [0, 15.0, 0], u, 50); } },
  /* 5. and I'm the one who counts them 8.81-10.78 */
  { s: 8.81, e: 10.78, f(lt, u, t) { roomScene(t, { num: '212' }); owen.setExpr('smile'); owen.headG.rotation.y = 0.35 * (1 - ease(LT(t, 8.9, 9.6))) + 0.15; owen.headG.rotation.x = -0.15 * Math.sin(Math.PI * LT(t, 8.9, 10.2)); ropeJig(t, [9.05, 9.5, 10.0]); CM('R', [1.5, 1.35, 1.5], [1.2, 1.32, 1.3], [0.2, 1.2, -2.0], [0.2, 1.22, -2.0], u, 38); } },
  /* 6. I'm Owen, the official bell counter 10.78-13.4 */
  { s: 10.78, e: 13.4, f(lt, u, t) { roomScene(t, {}); owen.setExpr(t < 11.7 ? 'happy' : 'smile'); owen.headG.rotation.y = 0.1; owen.armR.rotation.z = t > 10.9 && t < 11.7 ? -0.05 : -0.05; ropeJig(t, [12.0]); CM('R', [1.6, 1.4, 0.4], [0.9, 1.38, 0.0], [0.25, 1.28, -2.2], [0.25, 1.28, -2.2], u, 32); } },
  /* 7. I write the number in the big book 13.4-16.44 */
  { s: 13.4, e: 16.44, f(lt, u, t) { roomScene(t, { write: true, day: 'TODAY', num: '212', frac: LT(t, 14.4, 15.9) }); owen.setExpr('smile'); pencilToHand(owen, 'L'); BOOKCAM(u); } },
  /* 8. two hundred and twelve 16.44-18.64 (the page), then everyone's home (Owen) */
  { s: 16.44, e: 18.64, f(lt, u, t) { roomScene(t, { write: true, num: '212' }); owen.setExpr('smile'); owen.armL.rotation.z = -0.5; pencilToHand(owen, 'L'); BOOKCAM(u); } },
  { s: 18.64, e: 19.21, f(lt, u, t) { roomScene(t, {}); owen.setExpr('happy'); owen.headG.rotation.y = 0.1; CM('R', [1.6, 1.4, 0.4], [1.4, 1.38, 0.2], [0.25, 1.28, -2.2], [0.25, 1.28, -2.2], u, 34); } },
  /* 9. the night I was born 19.21-21.1: the tower under stars */
  { s: 19.21, e: 21.1, f(lt, u, t) { towerNight(t, [], 70, 0.5); wind(1); CM('S', [-6, 1.3, 20], [-3, 1.8, 18], [0, 8, 0], [0, 12.5, 0], u, 46); } },
  /* 10. it rang one extra time 21.1-22.65 */
  { s: 21.1, e: 22.65, f(lt, u, t) { roomScene(t, {}); owen.setExpr(t < 21.5 ? 'nervous' : 'happy'); owen.armR.rotation.x = t > 21.0 ? -1.6 : -1.0; owen.armR.rotation.z = -0.1; owen.headG.rotation.x = -0.1; ropeJig(t, [21.52]); if (t > 21.5) fx.ripples(21.52, Wz('R', 2.7, 3.4, -2.2), { source: 'center', size: 1.2, color: '#ffe9a8', n: 2, life: 0.8 }); CM('R', [1.4, 1.45, 0.5], [1.1, 1.4, 0.3], [0.5, 1.4, -2.2], [0.5, 1.4, -2.2], u, 34); } },
  /* 11. Monday: 213 22.65-25.6 */
  { s: 22.65, e: 25.6, f(lt, u, t) { roomScene(t, { write: true, day: 'MON', num: '213', frac: LT(t, 23.9, 25.2) }); owen.setExpr('smile'); pencilToHand(owen, 'L'); BOOKCAM(u); } },
  /* 12. Owen frowns 25.6-26.83 */
  { s: 25.6, e: 26.83, f(lt, u, t) { roomScene(t, { write: true, day: 'MON', num: '213' }); owen.setExpr('nervous'); owen.armL.rotation.x = -0.6; owen.armL.rotation.z = 0.0; pencilToHand(owen, 'L'); owen.headG.rotation.z = 0.12; CM('R', [1.4, 1.42, 0.5], [1.1, 1.4, 0.2], [0.4, 1.35, -2.2], [0.4, 1.35, -2.2], u, 32); } },
  /* 13. Tuesday: 215 26.83-29.18 */
  { s: 26.83, e: 29.18, f(lt, u, t) { roomScene(t, { write: true, day: 'TUE', num: '215', frac: LT(t, 27.9, 28.8) }); owen.setExpr(t < 28.4 ? 'smile' : 'shock'); pencilToHand(owen, 'L'); BOOKCAM(u); } },
  /* 14. Wednesday: twenty extra, 232 29.18-31.57 */
  { s: 29.18, e: 31.57, f(lt, u, t) { roomScene(t, { write: true, day: 'WED', num: '232', frac: LT(t, 29.9, 31.0) }); owen.setExpr(t < 30.0 ? 'smile' : 'shock'); pencilToHand(owen, 'L'); ropeJig(t, [29.5, 29.7, 29.9, 30.1, 30.3, 30.5]); BOOKCAM(u); } },
  /* 15. nobody new had moved in 31.57-33.7: Owen thinks */
  { s: 31.57, e: 33.7, f(lt, u, t) { roomScene(t, {}); owen.setExpr('nervous'); owen.armL.rotation.x = -1.9; owen.armL.rotation.z = -0.1; earPencil.visible = true; owen.headG.rotation.z = 0.1 * ease(LT(t, 31.7, 32.4)); owen.headG.rotation.y = 0.2 * Math.sin(t * 1.2); CM('R', [1.6, 1.4, 0.4], [1.2, 1.4, 0.2], [0.25, 1.28, -2.2], [0.25, 1.28, -2.2], u, 33); } },
  /* 16. nobody had a baby: the quiet street 33.7-35.21 */
  { s: 33.7, e: 35.21, f(lt, u, t) { nightTown([0, 2, 52]); wind(0.9); villagers(t, 3, false); CM('S', [5.5, 1.7, 36], [3.5, 1.7, 40], [-4, 2.4, 60], [-1.5, 2.4, 64], u, 42); } },
];
