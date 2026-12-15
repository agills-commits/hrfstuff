// ---------- shots 8 onward: Theo's room, the freeze ----------
const noteHeld = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x332a18, emissiveMap: noteTex, emissiveIntensity: 0.5 })); noteHeld.visible = false; specials.push(noteHeld);
function holdNote(c, side, lx = 0, ly = 0.12, lz = 0.12) { c.hold(noteHeld, side); noteHeld.visible = true; noteHeld.userData.free = true; c.g.updateMatrixWorld(true); const hand = side === 'R' ? c.handR : c.handL, wp = new THREE.Vector3(); hand.getWorldPosition(wp); wp.add(new THREE.Vector3(lx, ly, lz)); noteHeld.position.copy(hand.worldToLocal(wp)); const q = new THREE.Quaternion(); noteHeld.parent.getWorldQuaternion(q); noteHeld.quaternion.copy(q.invert().multiply(camera.quaternion)); noteHeld.scale.setScalar(1 / (c.sc || 1)); }
const alarmCol = i => i < 5 ? { x: 0.25 + i * 0.5, z: -1.0 } : { x: 0.5 + (i - 5) * 0.5, z: -0.4 };
function placeAlarms(t, t0, step, ring = 0) { alarms.forEach((a, i) => { const p = alarmCol(i), tt = t0 + i * step, k = LT(t, tt, tt + 0.25); if (k <= 0) return; a.visible = true; const sq = easeOutBack(k, 2.2); a.position.set(p.x, 0.84 + (1 - sq) * 0.25, p.z); a.scale.setScalar(0.85 * (0.4 + 0.6 * sq)); a.rotation.z = ring ? Math.sin(t * 38 + i) * 0.09 : 0; a.rotation.y = 0; }); }
const S2 = [
  /* 8. "I'm Theo, and I'm" 13.87-15.32 */
  { s: 13.87, e: 15.32, f(lt, u, t) { roomT(BZ, [-1.0, 0, -2]); setBedDig('2:58'); pB(theo, -0.95, 0, -1.7, 0.45); theo.setExpr('deadpan'); theo.headG.rotation.z = 0.12; theo.headG.rotation.x = 0.18; theo.armR.rotation.set(-1.7, 0, 0.3); theo.armL.rotation.z = -0.1; idle(theo, t, 1);
      CB([0.3, 1.5, 1.7], [0.0, 1.5, 1.3], [-0.95, 1.1, -1.7], [-0.95, 1.1, -1.7], u, 38); } },
  /* 9. "the tiredest kid in school" 15.32-17.38: asleep at the school desk */
  { s: 15.32, e: 17.38, f(lt, u, t) { roomT(BZ, [14, 0, 0], 0.2, 1.6); pB(theo, 14, 0.27, 0.45, Math.PI); sit(theo); theo.hips.position.y = 0.45; theo.setExpr('sleep'); theo.headG.rotation.x = 0.55 + 0.05 * Math.sin(t * 2.2); theo.armL.rotation.set(-1.3, 0, 0.3); theo.armR.rotation.set(-1.3, 0, -0.3);
      fx.pop(16.0, 'ZZZ', Vv(14.5, 1.9, 0.45 + BZ), { size: 0.7, side: 1 }); CB([15.0, 1.7, -3.0], [14.6, 1.6, -2.6], [14, 1.0, 0.4], [14, 1.0, 0.4], u, 42); } },
  /* 10. "Every morning, my boots are muddy" 17.38-20.16 */
  { s: 17.38, e: 20.16, f(lt, u, t) { DOF = 0; morningRoom(BZ, [-1.2, 0, -2.3]); pB(theo, -1.75, 0.2, -2.3, Math.PI / 2); sit(theo); theo.hips.position.y = 0.58; theo.setExpr('deadpan'); theo.headG.rotation.x = 0.3; theo.armL.rotation.set(-0.3, 0, 0.1); theo.armR.rotation.set(-0.3, 0, -0.1); idle(theo, t, 0.5);
      CB([1.9, 1.8, 0.2], [1.5, 1.6, -0.3], [-1.2, 0.45, -2.4], [-1.2, 0.55, -2.4], u, 52); } },
  /* 11. "My hands smell like rust" 20.16-22.09 */
  { s: 20.16, e: 22.09, f(lt, u, t) { morningRoom(BZ, [0.8, 0, 1]); pB(theo, 0.8, 0, 0.8, 0.0); const k = ease(LT(t, 20.25, 20.75)); theo.setExpr(k > 0.5 ? 'nervous' : 'deadpan');
      theo.armL.rotation.set(-2.0 * k, 0, 0.5 * k); theo.armR.rotation.set(-2.0 * k, 0, -0.5 * k); theo.headG.rotation.x = 0.25 * k; idle(theo, t, 0.5);
      fx.smell(20.64, Vv(0.8, 1.6, 1.25 + BZ), { color: '#c0623a', dur: 1.5, size: 0.6 }); CB([0.8, 1.45, 3.2], [0.8, 1.5, 2.8], [0.8, 1.1, 0.8], [0.8, 1.1, 0.8], u, 38); } },
  /* 12. "And under my pillow" 22.09-23.76: he lifts the pillow */
  { s: 22.09, e: 23.76, f(lt, u, t) { roomT(BZ, [-2.8, 0, -3.0]); const k = ease(LT(t, 22.5, 23.2)); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('deadpan'); theo.hips.rotation.x = 0.5 * k; theo.armR.rotation.set(-1.45 * k, 0, 0); theo.armL.rotation.set(-1.45 * k, 0, 0); theo.headG.rotation.x = 0.1 * k;
      pillow.position.set(-2.4 - 1.5 * k, 0.78 + 0.25 * k, -3.4); pillow.rotation.z = -0.7 * k; noteM.visible = true; noteM.position.set(-2.4, 0.67, -3.35); noteM.rotation.set(-Math.PI / 2, 0, 0.1);
      CB([-0.4, 1.8, -0.9], [-0.6, 1.8, -1.0], [-3.0, 0.9, -3.4], [-3.0, 0.9, -3.4], u, 48); } },
  /* 13. "there's a note in my own handwriting" 23.76-25.62: the note, close */
  { s: 23.76, e: 25.62, f(lt, u, t) { roomT(BZ, [-2.4, 0, -3.2], 1.2); pB(theo, -3.75, 0, -3.4, Math.PI / 2); theo.setExpr('nervous'); theo.hips.rotation.x = 0.5; theo.armR.rotation.set(-1.45, 0, 0); theo.armL.rotation.set(-1.45, 0, 0); theo.headG.rotation.x = 0.2;
      pillow.position.set(-3.9, 1.03, -3.4); pillow.rotation.set(0, 0, -0.7); noteM.visible = true; noteM.position.set(-2.4, 0.67, -3.35); noteM.rotation.set(-Math.PI / 2, 0, 0.1);
      CB([-2.4, 2.9, -0.9], [-2.4, 2.7, -1.2], [-2.4, 0.4, -3.4], [-2.4, 0.4, -3.4], u, 42); } },
  /* 14. "It always says, Don't be late." 25.62-28.16: he holds the note up in front of his face */
  { s: 25.62, e: 28.16, f(lt, u, t) { roomT(BZ, [-0.5, 0, -1.2], 0.6, 1.4); CB([-0.4, 1.6, 1.5], [-0.4, 1.6, 1.3], [-0.25, 1.42, -1.2], [-0.25, 1.42, -1.2], u, 46);
      pB(theo, -0.5, 0, -1.2, 0.0); theo.setExpr('deadpan'); const k = ease(LT(t, 25.7, 26.2)); theo.armR.rotation.set(-2.3 * k, 0, -0.5 * k); theo.armL.rotation.z = -0.15; theo.headG.rotation.z = -0.08 + Math.sin(t * 1.4) * 0.03; holdNote(theo, 'R', 0, 0.27, 0.12); } },
  /* 15. "Late for what?" 28.16-28.95 */
  { s: 28.16, e: 28.95, f(lt, u, t) { roomT(BZ, [-0.5, 0, -1.2], 0.6, 1.4); CB([-0.6, 1.5, 1.8], [-0.55, 1.5, 1.6], [-0.5, 1.3, -1.2], [-0.5, 1.32, -1.2], u, 38);
      pB(theo, -0.5, 0, -1.2, 0.0); theo.setExpr('nervous'); const k = ease(LT(t, 28.2, 28.5)); theo.armR.rotation.set(-2.3 + 2.3 * k, 0, -0.5 + 1.5 * k); theo.armL.rotation.set(0, 0, -1.0 * k); theo.headG.rotation.z = 0.22 * k; theo.headG.rotation.x = -0.1; holdNote(theo, 'R', 0, 0.27, 0.12); } },
  /* 16. "Last night, my friend Ava and I set" 28.95-31.42 */
  { s: 28.95, e: 31.42, f(lt, u, t) { roomT(BZ, [1.25, 0, -0.5], 1.0, 1.3); placeAlarms(t, 29.6, 0.2); pB(theo, 0.15, 0, -1.8, 0.2); pB(ava, 2.35, 0, -1.8, -0.2); theo.setExpr('smile'); ava.setExpr('happy');
      const w = Math.sin(t * 5); theo.armL.rotation.set(-0.9 + 0.2 * w, 0, 0.2); ava.armR.rotation.set(-0.9 - 0.2 * w, 0, -0.2); idle(theo, t, 1); idle(ava, t, 1, 2);
      CB([1.25, 1.6, 3.7], [1.25, 1.55, 3.2], [1.25, 0.75, -1.0], [1.25, 0.75, -1.0], u, 58); } },
  /* 17. "nine alarms" 31.42-33.18: all nine clocks ring */
  { s: 31.42, e: 33.18, f(lt, u, t) { roomT(BZ, [1.25, 0, -0.5], 1.0, 1.3); placeAlarms(t, 0, 0, 1); pB(theo, 0.15, 0, -1.8, 0.2); pB(ava, 2.35, 0, -1.8, -0.2); theo.setExpr('smile'); ava.setExpr('happy'); idle(theo, t, 1); idle(ava, t, 1, 2);
      fx.sound(31.75, 'RING!', Vv(1.25, 1.55, -0.7 + BZ), { size: 0.9 }); fx.sparkles(31.75, Vv(1.25, 1.3, -0.7 + BZ), { size: 1.2, color: '#ffe08a', n: 16 });
      CB([1.25, 1.4, 2.7], [1.25, 1.3, 2.3], [1.25, 0.7, -0.8], [1.25, 0.7, -0.8], u, 58); } },
  /* 18. "At two fifty-nine," 33.18-34.54: the bedside clock */
  { s: 33.18, e: 34.54, f(lt, u, t) { roomT(BZ, [-1.0, 0, -3.3], 1.4, 0.6); setBedDig('2:59'); pB(theo, -2.4, 0.82, -1.95, 0); theo.g.rotation.order = 'YXZ'; theo.g.rotation.x = -Math.PI / 2; theo.setExpr('deadpan');
      CB([-0.2, 1.25, -1.4], [-0.5, 1.2, -1.9], [-0.95, 0.85, -3.3], [-0.95, 0.85, -3.3], u, 38); } },
  /* 19. "I pinched my arm, hard." 34.54-37.11 */
  { s: 34.54, e: 37.11, f(lt, u, t) { roomT(BZ, [-1.0, 0, -1.5], 0.6, 1.4); pB(theo, -1.0, 0, -1.5, 0.0); const k = ease(LT(t, 34.7, 35.2)), hurt = t > 35.68; theo.setExpr(hurt ? 'strain' : 'nervous');
      theo.armL.rotation.set(-1.2 * k, 0, 0.5 * k); theo.armR.rotation.set(-1.15 * k, 0, -0.65 * k); theo.headG.rotation.x = 0.15 * k; theo.headG.rotation.z = hurt ? 0.15 : 0; theo.hips.rotation.x = hurt ? 0.12 : 0;
      fx.pop(35.68, 'OW!', Vv(-0.3, 1.9, -1.5 + BZ), { size: 0.7, side: 1 }); CB([0.5, 1.45, 1.3], [0.2, 1.45, 1.1], [-0.95, 1.2, -1.5], [-0.95, 1.2, -1.5], u, 38); } },
];
// ---------- the freeze ----------
const STREET = [[-3.4, 46, 0], [3.5, 49, 1], [-4.1, 53, 1], [2.9, 56, 0], [-3.0, 59, 0], [4.0, 62, 1], [-4.2, 65, 1], [3.1, 68, 0]];
function frozenFolk(n, base = 0, street = false) { for (let i = 0; i < n; i++) { const c = crowd[base + i], [x, z, d] = street ? STREET[i] : FOLK[i]; c.at(x, 0, z, street ? (d ? Math.PI : 0) : (d ? -Math.PI / 2 : Math.PI / 2)); c.g.scale.setScalar(1); frozenPose(c, i); c.setExpr(i % 2 ? 'smile' : 'nervous'); } }
function iceFx(t0, x = 0, z = -4) { fx.rings(t0, Vv(x, 0.3, z), { size: 16, color: '#9fd8ff', n: 3, flat: true }); }
function freezeSky(t) { nightT([0, 0, -8]); setClock(2, 59, '2:59'); }
const BIRDS = [[-6, 11, -14, 0.6], [-2, 13.5, -18, -0.3], [3, 9.5, -12, 0.9], [7, 12.5, -16, 2.3], [-9, 14, -22, 0.2], [1, 15.5, -24, 1.4], [10, 10.5, -20, -1.0], [-4, 8.8, -9, 2.9], [5, 14.8, -28, 0.5]];
const S3 = [
  /* 20. "Then, the whole town froze." 37.11-40.04 */
  { s: 37.11, e: 40.04, f(lt, u, t) { freezeSky(t); frozenFolk(7); pT(theo, 0.8, 0, 5.5, 3.3); theo.setExpr('shock'); theo.armL.rotation.z = -0.3; theo.armR.rotation.z = 0.3; idle(theo, t, 0.6);
      BIRDS.slice(0, 5).forEach((b, i) => { birds[i].visible = true; birds[i].position.set(b[0], b[1], b[2]); birds[i].rotation.set(0, b[3], 0.2); });
      iceFx(38.54, 0, -2); fx.sparkles(38.54, Vv(0, 4, -6), { size: 6, color: '#bfe8ff', n: 30, life: 1.4 });
      CT([-7, 9, 17], [-3, 5.5, 15], [0, 4.5, -10], [0, 5.5, -12], u, 56); } },
  /* 21. "Birds stopped in the air." 40.04-41.64 */
  { s: 40.04, e: 41.64, f(lt, u, t) { freezeSky(t); MD.set(0.0, 0.5, -0.86).normalize(); BIRDS.forEach((b, i) => { birds[i].visible = true; birds[i].position.set(b[0] * 0.7, b[1] * 0.75 + 1, b[2] * 0.5 - 6); birds[i].rotation.set(0, b[3], 0.25); });
      fx.sparkles(40.2, Vv(0, 9, -14), { size: 4, color: '#bfe8ff', n: 24, life: 1.2 }); CT([2.5, 1.8, 6], [0.5, 2.2, 5], [0, 9.5, -16], [-0.5, 9.5, -16], u, 56); } },
  /* 22. "The river stopped flowing." 41.64-43.80 */
  { s: 41.64, e: 43.8, f(lt, u, t) { nightT([40, 0, 18]); MD.set(-0.9, 0.35, 0.2).normalize(); CT([34.0, 1.2, 12.5], [35.2, 1.3, 14.5], [41.2, 1.5, 22], [41.5, 1.7, 22], u, 50);
      fx.sparkles(41.9, Vv(41.5, 2.2, 22), { size: 2.5, color: '#bfe8ff', n: 20, life: 1.2 }); } },
  /* 23. "Ava stopped in the middle of a yawn." 43.80-45.97 */
  { s: 43.8, e: 45.97, f(lt, u, t) { freezeSky(t); frozenFolk(3); pT(ava, -7.5, 0, -3.0, 0.4, KID); ava.setExpr('sleep'); ava.armL.rotation.z = -2.7; ava.armR.rotation.z = 2.7; ava.headG.rotation.x = -0.3; ava.hips.rotation.x = -0.1;
      fx.sparkles(44.5, Vv(-7.5, 1.7, -3.0), { size: 1.2, color: '#bfe8ff', n: 16, life: 1.2 }); CT([-6.6, 1.1, 1.4], [-7.0, 1.1, 1.0], [-7.5, 1.35, -3.0], [-7.5, 1.35, -3.0], u, 40); } },
  /* 24. "Everything stopped," 45.97-47.42: dolly down the street between frozen people */
  { s: 45.97, e: 47.42, f(lt, u, t) { freezeSky(t); frozenFolk(8, 0, true); CT([0.4, 1.7, 76], [0.2, 1.7, 68], [0, 3.5, 20], [0, 3.5, 20], u, 52); } },
  /* 25. "except me." 47.42-48.41: Theo alone, moving */
  { s: 47.42, e: 48.41, f(lt, u, t) { freezeSky(t); frozenFolk(8, 0, true); const d = (t - 47.42); pT(theo, 0.4, 0, 50.5 + d * 1.2, 0.0); theo.setExpr('nervous'); walk(theo, d * 7, 0.6); theo.headG.rotation.y = 0.35 * Math.sin(t * 3);
      CT([-0.6, 1.4, 58.2], [-0.2, 1.4, 57.2], [0.4, 1.0, 51.5], [0.4, 1.0, 51.5], u, 40); } },
];
