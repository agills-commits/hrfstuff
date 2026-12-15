// ---------- snowmen choreography ----------
const MV0 = i => 62.95 + 0.05 * i;
function snowHeading(i) { const [px, pz] = SP(i), [qx, qz] = QP(i); return Math.atan2(qx - px, qz - pz); }
const angD = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/* where the camera is now (xz, local to the town) */
function camXZ() { return [camera.position.x - OX, camera.position.z]; }
function snowMove(i, t, o = {}) {
  const [px, pz] = SP(i), [qx, qz] = QP(i); const u = LT(t, MV0(i), ARR(i)); const e = sm(0, 1, u);
  const x = lerp(px, qx, e), z = lerp(pz, qz, e); const ry0 = snowHeading(i); const moving = u > 0 && u < 1;
  const tf = u >= 1 ? ease(LT(t, ARR(i) + 0.05, ARR(i) + 0.45)) : 0; const ryT = Math.atan2(0.2 - qx, 22.0 - qz); const ry = ry0 + angD(ryT - ry0) * tf;
  const hop = u >= 1 ? 0.3 * Math.max(0, Math.sin(Math.PI * LT(t, ARR(i) + 0.3, ARR(i) + 0.75))) : 0;
  const wake = t > 62.0 && t < MV0(i) ? Math.max(0, Math.sin(Math.PI * LT(t, 62.0 + 0.1 * i, MV0(i) + 0.3))) * 0.25 : 0;
  return snowAt(i, x, z, ry, t, moving ? 1 : wake, 0, hop);
}
function snowStill(i, t, ry, headYaw = 0) { const [px, pz] = SP(i); return snowAt(i, px, pz, ry, t, 0, headYaw, 0); }
function bookHold(c, t, s = 0.9, tilt = -0.6) {
  c.armL.rotation.set(-0.95, 0, 0.5); c.armR.rotation.set(-0.95, 0, -0.5); const a = handPos(c, 'L'), b = handPos(c, 'R'); const m = a.clone().add(b).multiplyScalar(0.5); m.y -= 0.02; const ry = c.g.rotation.y;
  handBook.visible = true; handBook.position.copy(m); handBook.scale.setScalar(s * (c.sc || 1) / 0.8); handBook.rotation.set(tilt, ry + Math.PI, 0, 'YXZ'); return m; }
const SIGN_W = () => { bakery.updateMatrixWorld(true); return bakery.userData.sign.getWorldPosition(new THREE.Vector3()); };
const KIDS = { o: [-12.4, 23.0], j: [-12.5, 24.3] };
const kidRy = 1.75;
function kidsCorner(t, o = {}) {
  place(owen, 'S', KIDS.o[0], 0, KIDS.o[1], kidRy + 0.0, KID); place(june, 'S', KIDS.j[0], 0, KIDS.j[1], kidRy + 0.1, KID);
  owen.setExpr(o.oe || 'nervous'); june.setExpr(o.je || 'nervous');
  owen.hips.rotation.x = 0.12; june.hips.rotation.x = 0.12; owen.headG.rotation.x = o.oHx || 0; june.headG.rotation.x = 0; idle(owen, t, 0.5); idle(june, t, 0.5, 1.5);
  if (o.book) bookHold(owen, t, 0.55, -0.9); else { owen.armR.rotation.x = -0.3; june.armL.rotation.x = -0.2; }
}
/* the last kind of flash: tower hook after white-out */
const SHOTS_B = [
  /* 17. strange things were happening: a dawn mist, dark windows 35.21-37.52 */
  { s: 35.21, e: 37.52, f(lt, u, t) { dayTown([0, 2, 52], true); scene.fog.near = 16; scene.fog.far = 150; scene.fog.color.set(0xd9dcec); hemi.intensity = 1.2; wind(0.7); CM('S', [2.0, 0.55, 33], [0.7, 0.75, 47], [-1, 1.2, 60], [0, 1.4, 66], u, 48); } },
  /* 18. carrots vanishing from fridges 37.52-38.9: fridge one */
  { s: 37.52, e: 38.9, f(lt, u, t) { fridgeShot(t, [0, 1, 2, 3, 4, 5], [38.0, 38.22, 38.44, 99, 99, 99]); CM('K', [0.5, 1.35, 2.3], [0.3, 1.35, 2.0], [0.0, 0.95, -1.7], [0.0, 1.0, -1.7], u, 44); } },
  /* 19. and the other fridge 38.9-40.24 */
  { s: 38.9, e: 40.24, f(lt, u, t) { fridgeMat.color.set(0x8fb0a0); fridgeShot(t, [3, 4, 5], [0, 0, 0, 39.3, 39.55, 39.8]); CM('K', [-0.9, 1.35, 2.2], [-0.5, 1.35, 1.9], [0.1, 0.95, -1.7], [0.0, 1.0, -1.7], u, 44); } },
  /* 20. scarves vanishing from clotheslines 40.24-41.4 */
  { s: 40.24, e: 41.4, f(lt, u, t) { lineShot(t, 0, [40.7, 40.92, 41.12, 41.3]); CM('S', [-39.0, 2.0, 71.0], [-36.2, 2.0, 71.0], [-37.6, 1.7, 62], [-35.2, 1.7, 62], u, 50); } },
  { s: 41.4, e: 42.61, f(lt, u, t) { lineShot(t, 3.2, [41.65, 41.85, 42.05, 42.25]); CM('S', [-32.6, 2.0, 74.0], [-35.2, 2.0, 74.0], [-34.0, 1.7, 65.2], [-36.6, 1.7, 65.2], u, 50); } },
  /* 21. round little footprints 42.61-46.23 */
  { s: 42.61, e: 46.23, f(lt, u, t) { dayTown([0, 0, 50], true); printM.visible = true; wind(0.8); CM('S', [4.4, 1.8, 66], [1.8, 2.0, 54], [3.0, 0.0, 57], [0.6, 0.0, 44], u, 46); } },
  /* 22. June and I followed them 46.23-50.18 */
  { s: 46.23, e: 50.18, f(lt, u, t) { dayTown([0, 0, 38], true); printM.visible = true; wind(0.8); const d = (t - 46.23) * 1.9; walkPath(owen, [[1.15, 44.5], [0.35, 36.6]], d); owen.g.position.x += OX; walkPath(june, [[2.15, 44.5], [1.35, 36.6]], d); june.g.position.x += OX; owen.g.scale.setScalar(KID); june.g.scale.setScalar(KID);
      owen.setExpr('nervous'); june.setExpr('smile'); owen.headG.rotation.y = 0.25 * Math.sin(t * 0.9); june.headG.rotation.y = -0.2 * Math.sin(t * 0.8 + 1);
      CM('S', [1.9, 1.3, 38.2], [1.1, 1.3, 30.8], [1.6, 0.75, 44.5], [0.8, 0.75, 36.6], u, 40); } },
  /* 23. every kid builds their snowman 50.18-52.5 */
  { s: 50.18, e: 52.5, f(lt, u, t) { dayTown([0, 0, 22]); wind(0.9); for (let i = 0; i < 8; i++) snowStill(i, t, SYAW[i]); CM('S', [-5.5, 1.5, 37], [-2.5, 1.5, 35], [0.0, 1.2, 19], [0.5, 1.2, 20], u, 50); } },
  { s: 52.5, e: 53.8, f(lt, u, t) { dayTown([0, 0, 28]); DOF = 0; wind(0.9); for (let i = 0; i < 8; i++) snowStill(i, t, i === 7 ? 0.2 : SYAW[i]); const [sx, sz] = SP(7); CM('S', [sx + 0.9, 1.4, sz + 3.4], [sx + 0.6, 1.4, sz + 3.0], [sx, 1.6, sz], [sx, 1.6, sz], u, 36); } },
  /* 24. all of them facing the tower 53.8-57.19 */
  { s: 53.8, e: 57.19, f(lt, u, t) { dayTown([0, 0, 20]); wind(0.9); for (let i = 0; i < 8; i++) snowStill(i, t, snowHeading(i)); CM('S', [9.5, 1.2, 33], [8.2, 1.2, 26], [0.5, 1.6, 17], [0.0, 2.2, 13], u, 46); } },
  /* 25. on Christmas Eve we hid behind the bakery 57.19-58.6 (sign) */
  { s: 57.19, e: 58.6, f(lt, u, t) { duskTown([-6, 0, 20]); wind(0.9); lamp(lampA, 'S', -8.0, 3.2, 21, 5, 0xffd9a0, 14); FOCUS = SIGN_W(); CM('S', [3.0, 1.9, 22.0], [2.0, 1.9, 22.8], [-11.4, 3.2, 18.2], [-11.4, 3.2, 18.2], u, 42); } },
  { s: 58.6, e: 59.4, f(lt, u, t) { duskTown([-6, 0, 22]); wind(0.9); lamp(lampA, 'S', -8.0, 2.2, 22, 4, 0xffd9a0, 12); bakery.userData.sign.visible = false; const d = (t - 58.6) * 3.0; walkPath(owen, [[-7.4, 25.4], [-12.4, 23.0]], d); owen.g.position.x += OX; walkPath(june, [[-6.6, 26.7], [-12.5, 24.3]], d); june.g.position.x += OX; owen.g.scale.setScalar(KID); june.g.scale.setScalar(KID); owen.setExpr('nervous'); june.setExpr('nervous'); bookHold(owen, t, 0.55, -0.9);
      CM('S', [-3.0, 1.3, 20.0], [-3.6, 1.3, 20.6], [-9.2, 1.0, 24.6], [-10.2, 1.0, 24.0], u, 40); } },
  /* 26. and waited 59.4-61.38 */
  { s: 59.4, e: 61.38, f(lt, u, t) { duskTown([-8, 0, 20]); wind(1); bakery.userData.sign.visible = false; lamp(lampA, 'S', -9.4, 2.2, 21.0, 4, 0xffd9a0, 10); kidsCorner(t, { book: true, oe: t < 60.4 ? 'nervous' : 'smile', je: t < 60.4 ? 'nervous' : 'smile', oHx: 0.1 * Math.sin(t * 2) });
      owen.headG.rotation.y = -0.12 + 0.1 * Math.sin(t * 0.9); CM('S', [-6.0, 1.25, 23.2], [-6.6, 1.25, 23.5], [-12.4, 1.0, 23.65], [-12.4, 1.0, 23.65], u, 36); } },
];
