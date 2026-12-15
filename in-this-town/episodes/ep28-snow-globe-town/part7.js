// ===================== part 4: the hand, the lift, the reveal, Grandpa =====================
const LIFT = t => 40 * ease(LT(t, 76.4, 78.3));
function lifted(t, op = 1) { warm(); roomG.visible = true; mayaHands(op, op >= 1 ? LIFT(t) : 0); sunHalo.visible = true; }
const SHOTS4 = [
  /* 27. a giant hand reached for us 73.28-76.05 */
  { s: 73.28, e: 76.05, f(lt, u, t) { warm(); roomG.visible = true; mayaReach(t); maya.setExpr('smile'); glints.visible = true; swirlAt(t, 0.3); fx.shake(74.9, 0.25, 0.6);
      place(nora, 8, hillY(4), 4, -2.3, KID); place(sam, 9.5, hillY(-3), -3, -2.0, SAMK); nora.headG.rotation.x = -0.5; sam.headG.rotation.x = -0.5; nora.setExpr('shock'); sam.setExpr('shock'); idle(nora, t, 0.4); idle(sam, t, 0.4, 2);
      { const rp = reachPos(t); cam(WA([-6, 5.0, 8]), WA([-5, 5.5, 8]), WA([rp[0] * 0.85, rp[1] * 0.85 + 4, rp[2]]), WA([rp[0] * 0.85, rp[1] * 0.85 + 4, rp[2]]), u, 64); } } },
  /* 28. it lifted our whole town 76.05-77.4 */
  { s: 76.05, e: 77.4, f(lt, u, t) { warm(); roomG.visible = true; if (t < 76.25) mayaReach(t); else mayaHands(1, LIFT(t)); maya.setExpr('smile'); glints.visible = true; swirlAt(t, 1.3);
      placeG(nora, 8, hillY(4), 4, -2.3, KID); placeG(sam, 9.5, hillY(-3), -3, -2.0, SAMK); nora.headG.rotation.x = -0.4; sam.headG.rotation.x = -0.4; nora.setExpr('shock'); sam.setExpr('happy'); idle(nora, t, 0.5); idle(sam, t, 0.5, 2);
      CMG([-14, 6, 6], [-16, 7, 6], [52, 26, 2], [62, 32, 0], u, 66, 0.03, t); } },
  /* 29. the reveal: pull out through the glass 77.4-78.5 */
  { s: 77.4, e: 78.5, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr('smile'); swirlAt(t, 1.0); placeG(nora, 4, hillY(-10), -10, Math.PI, KID); placeG(sam, 6, hillY(-10), -9, Math.PI, SAMK); nora.setExpr('shock'); sam.setExpr('happy'); DOF = 0;
      const o = [0, 40, -12]; cam(WA([0, 49, -44]), WA([0, 100, -1000]), WA([0, 168, 140]), WA([0, 40, 100]), u, 52); } },
  /* 30. THE REVEAL, held: the whole town is a snow globe on a nightstand 78.5-80.6 (2.1 s) */
  { s: 78.5, e: 80.6, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr(t > 79.5 ? 'happy' : 'smile'); swirlAt(t, 1.0); DOF = 0; HANDHELD = 0.4;
      cam(WA([0, 100, -1000]), WA([3, 110, -1060]), WA([0, 40, 100]), WA([0, 44, 100]), u, 50, 0, t); } },
  /* 31. a girl whispered, Merry Christmas, little town 80.6-82.63 */
  { s: 80.6, e: 82.63, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr(t > 81.5 ? 'happy' : 'smile'); maya.headG.rotation.x = 0.2; swirlAt(t, 0.8); fx.sparkles(80.62, GL(0, 30, 20), { size: 2.0, color: '#fff3b0' });
      cam(WA([0, 70, -36]), WA([0, 74, -40]), WA([0, 166, 140]), WA([0, 168, 140]), u, 64); } },
  /* 32. Grandpa winked 82.63-86.37 */
  { s: 82.63, e: 86.37, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr('happy'); swirlAt(t, 0.5);
      placeG(grandpa, -0.3, 0, 3.4, 0, 1); const w = t > 83.05 && t < 83.9; setFace(grandpa, w ? 'wink' : 'smile'); grandpa.headG.rotation.z = 0.12 * sm(82.9, 83.3, t); grandpa.headG.rotation.y = -0.1; idle(grandpa, t, 0.4);
      CMG([0.2, 1.75, 11.4], [0.2, 1.75, 10.2], [-0.1, 1.55, 3.4], [-0.1, 1.55, 3.4], u, 38); } },
  /* 33. it's just the weather, he said 86.37-88.2 */
  { s: 86.37, e: 88.2, f(lt, u, t) { warm(); roomG.visible = true; mayaHands(1, LIFT(t)); maya.setExpr('happy'); swirlAt(t, 0.5);
      placeG(grandpa, 0, 0, 3.0, 0, 1); setFace(grandpa, 'smile'); idle(grandpa, t, 0.5); const w = sm(86.5, 87.0, t); grandpa.armR.rotation.set(-0.6 * w, 0, 0.5 * w);
      placeG(nora, -1.9, 0, 2.3, 0.35, KID); nora.setExpr('smile'); idle(nora, t, 0.5, 1); placeG(sam, 1.7, 0, 2.5, -0.35, SAMK); sam.setExpr('happy'); idle(sam, t, 0.5, 2);
      CMG([0.2, 1.7, 11.6], [0.1, 1.72, 10.8], [-0.1, 1.45, 3.0], [-0.1, 1.45, 3.0], u, 40); } },
  /* 34. loop tail: rise, white-out, land on the hook 88.2-END */
  { s: 88.2, e: END, f(lt, u, t) { const D = END - 88.2;
      if (lt < 0.45) { HANDHELD = 1 - ease(LT(lt, 0, 0.3)); warm(); roomG.visible = true; mayaHands(1, 40); maya.setExpr('happy'); swirlAt(t, 0.5); placeG(grandpa, 0, 0, 3.0, 0, 1); setFace(grandpa, 'smile'); const w = 1; grandpa.armR.rotation.set(-0.6, 0, 0.5); placeG(nora, -1.9, 0, 2.3, 0.35, KID); placeG(sam, 1.7, 0, 2.5, -0.35, SAMK);
        const k = ease(lt / 0.45); CMG([0.1, 1.72, 10.8], [0.1, 6.5, 12.5], [-0.1, 1.45, 3.0], [-0.1, 3.0, 3.0], k, 40); FLASH = ease(LT(lt, 0.2, 0.45)); }
      else { HANDHELD = 0; hookScene(t - (END - 1 / 24)); hookCam(0, t); FLASH = 1 - ease(LT(lt, 0.45, 0.7)); } } },
];
const SHOTS = [...SHOTS1, ...SHOTS2, ...SHOTS3, ...SHOTS4];
