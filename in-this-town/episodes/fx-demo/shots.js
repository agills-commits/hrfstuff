// ---------- fx demo: one shot per effects family from engine/fx.js (day and night, town set). Every shot is a pure function of t. ----------
KEY = new Set(['SQUEAKY', 'TELEPORT', 'CRASH', 'TOMATO', 'SUPER', 'VOLCANO', 'PARTY']);
const END = 13.4;
const KID = 0.78;
for (const o of town.children.filter(o => o.userData.lampTile)) { o.visible = false; const r = inst('road-straight', 7, 4, 7); r.position.copy(o.position); town.add(r); }
function place(c, x, y, z, ry, s = 1) { c.at(x, y, z, ry); c.g.scale.setScalar(s); return c; }
function clearNear(x, z, r) { for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - x, k.g.position.z - z) < r) k.g.visible = false; }

const kid = makeChar({ name: 'Kid', shirt: '#2f80ed', pants: '#2c2f4a', hair: '#5b3a1e', hairStyle: 'short', skin: '#f1c27d', shoes: '#ff4d6d', expr: 'grin' });
const kidB = makeChar({ name: 'KidB', shirt: '#e63946', sleeve: '#e63946', stripe: '#ffd23f', pants: '#1d3557', hair: '#5b3a1e', hairStyle: 'short', skin: '#f1c27d', shoes: '#ffd23f', expr: 'grin', hat: 'cap', hatColor: '#ffd23f' });
const wiz = makeChar({ name: 'Wiz', shirt: '#6a4c93', sleeve: '#6a4c93', pants: '#22223b', hat: 'tophat', hair: '#dcdcdc', skin: '#f3c79f', expr: 'smug', faceExtra: { mustache: true } });

// props: a wooden crate, a tomato, a table-top volcano on a table
const crate = new THREE.Group(); { box(1, 1, 1, '#c08a4a', 0, 0.5, 0, crate); for (const y of [0.12, 0.88]) box(1.04, 0.14, 1.04, '#8a5a2b', 0, y, 0, crate); box(0.14, 1.02, 1.04, '#8a5a2b', 0, 0.5, 0, crate); } scene.add(crate);
const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat('#e8302a', { roughness: 0.35 })); { const st = box(0.1, 0.05, 0.1, '#2e8b3a', 0, 0.16, 0, tomato); } scene.add(tomato);
const VX = -3.2, VZ = 6.6;
const volcano = new THREE.Group(); { box(1.6, 0.08, 1.0, '#8d6e63', 0, 0.9, 0, volcano); for (const [x, z] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) box(0.08, 0.9, 0.08, '#6d4c41', x, 0.45, z, volcano);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.42, 0.55, 18), mat('#7b4a2d', { roughness: 0.95 })); cone.position.y = 1.215; volcano.add(cone);
  const lava = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xff5a00, emissiveIntensity: 1.6 })); lava.position.y = 1.5; volcano.add(lava);
  const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.3, 8), lava.material); drip.position.set(0.15, 1.36, 0.12); drip.rotation.z = -0.55; volcano.add(drip); }
volcano.position.set(VX, 0.03, VZ); scene.add(volcano);
const fill = new THREE.PointLight(0xffc890, 0, 14, 1.6); scene.add(fill);
const specials = [crate, tomato, volcano];

function frameReset() { fill.intensity = 0; HANDHELD = 1; }
function afterShot() { moon.position.copy(camera.position).add(V([-380, 460, -1050])); for (const k of crowd) if (k.g.visible && Math.hypot(k.g.position.x - camera.position.x, k.g.position.z - camera.position.z) < 2.2) k.g.visible = false; }
const PUNCH = [5.1, 10.3];

// squeaky walk: a squeak on every footfall (walk phase from distance: a foot lands every 0.9 m)
const STEP_T = [0.62, 1.24, 1.86];
// teleport: HIC, vanish at A, appear at B
const WA = [3.05, 0.03, 5.6], WB = [4.95, 0.03, 5.2], T_HIC = 2.55, T_OUT = 3.2, T_IN = 3.95;
// crash + splat
const T_CRASH = 5.1, T_SPLAT = 6.05, CR = [4.2, 0.03, 5.6], SP = [3.7, 0.03, 7.2];
// night: sneeze then transform
const T_ACHOO = 7.35, T_TRANS = 8.45;
const T_BOOM = 10.3, T_LAND = 12.1;

const SHOTS = [
  // 1. DAY, sounds: squeaky shoes (ripples from the feet + SQUEAK! pop) with petals drifting
  { s: 0, e: 2.2, f(lt, u, t) { setTOD('day', V([3.6, 0, 5]));
    walkLine(kid, 3.6, 3.2, 3.6, 6.4, lt * 1.45, 0.03); kid.g.scale.setScalar(KID); kid.setExpr(lt > 0.7 ? 'grin' : 'smile');
    STEP_T.forEach((ts, i) => fx.sound(ts, 'SQUEAK!', kid, { size: 0.8 + i * 0.12 }));
    fx.weather('petals', { density: 1 });
    crowdIdle(t, 0, 18); clearNear(3.6, 6, 5); cam([4.4, 1.2, 11.0], [4.2, 1.15, 10.6], [3.6, 1.0, 5.4], [3.6, 0.95, 5.6], u, 40); } },
  // 2. DAY, magic: HIC! then teleport out (smoke balls, rings, stars, sparkles) and back in a few metres away
  { s: 2.2, e: 4.6, f(lt, u, t) { setTOD('day', V([4, 0, 5]));
    const P = t < T_IN ? WA : WB; place(wiz, P[0], P[1], P[2], t < T_IN ? 0.35 : -0.35); wiz.setExpr(t < T_HIC ? 'smug' : t < T_IN ? 'shock' : 'grin');
    if (t > T_IN + 0.3) armsUp(wiz, t, 0.5);
    if (t > T_HIC - 0.05 && t < T_HIC + 0.25) { const k = Math.exp(-Math.pow((t - T_HIC - 0.06) / 0.06, 2)); wiz.hips.position.y += 0.12 * k; wiz.headG.rotation.x -= 0.35 * k; }
    fx.sound(T_HIC, 'HIC!', wiz, { size: 0.85 });
    fx.teleport(T_OUT, wiz, { mode: 'out', at: WA });
    fx.teleport(T_IN, wiz, { mode: 'in' });
    crowdIdle(t, 0, 18); clearNear(4, 5.3, 5); cam([3.95, 1.6, 12.4], [3.95, 1.55, 12.0], [3.95, 1.15, 5.4], [3.95, 1.15, 5.4], u, 48); } },
  // 3. DAY, impacts: a crate crashes down (debris, dust, impact star, speed lines, shake), then a tomato SPLAT
  { s: 4.6, e: 6.8, f(lt, u, t) { setTOD('day', V([4, 0, 6]));
    if (t < T_CRASH) { crate.visible = true; const k = (T_CRASH - t); crate.position.set(CR[0], CR[1] + 0.5 * 14 * k * k, CR[2]); crate.rotation.set(0, 0.4 + k * 0.6, k * 0.3); }
    place(kid, 2.5, 0.03, 6.6, 0.6, KID); kid.setExpr(t < T_CRASH ? 'smile' : 'shock'); if (t > T_CRASH) { const k = settle(t - T_CRASH, 14, 5); kid.hips.position.y += Math.abs(k) * 0.12; armsUp(kid, t, 0.4); }
    fx.impact(T_CRASH, CR, { kind: 'crash', colors: ['#c08a4a', '#8a5a2b', '#d9a066', '#6b4423'] });
    fx.pop(T_CRASH + 0.04, 'CRASH!', V([CR[0], CR[1] + 1.4, CR[2]]), { size: 1.05 });
    if (t < T_SPLAT && t > T_SPLAT - 0.6) { tomato.visible = true; const k = (t - (T_SPLAT - 0.6)) / 0.6; tomato.position.set(lerp(6.6, SP[0], k), SP[1] + 0.16 + 2.2 * 4 * k * (1 - k), lerp(8.4, SP[2], k)); tomato.rotation.set(k * 9, k * 4, 0); }
    fx.impact(T_SPLAT, SP, { kind: 'splat', color: '#e8302a', size: 0.7 });
    fx.pop(T_SPLAT + 0.03, 'SPLAT!', V([SP[0], SP[1] + 0.8, SP[2]]), { size: 0.9 });
    crowdIdle(t, 0, 18); clearNear(3.6, 6, 5.5); cam([3.6, 1.75, 12.2], [3.6, 1.7, 11.8], [3.6, 0.9, 6.0], [3.6, 0.9, 6.0], u, 48); } },
  // 4. NIGHT, weather + sound + magic: heavy snow, ACHOO! (ripples from the mouth), then a transform sparkle swirl
  { s: 6.8, e: 9.2, f(lt, u, t) { setTOD('night', V([4, 0, 6])); fill.position.set(5, 3, 9); fill.intensity = 10;
    const c = t < T_TRANS ? kid : kidB; place(c, 4, 0.03, 6, 0.2, KID);
    if (c === kid) { kid.setExpr(t < T_ACHOO - 0.4 ? 'nervous' : t < T_ACHOO + 0.5 ? 'shock' : 'nervous'); const a = t - T_ACHOO;
      if (a > -0.4 && a < 0) { kid.headG.rotation.x = -0.35 * (a + 0.4) / 0.4; kid.hips.rotation.x = -0.1 * (a + 0.4) / 0.4; } else if (a >= 0 && a < 0.5) { const k = Math.exp(-a * 8); kid.headG.rotation.x = 0.45 * k; kid.hips.rotation.x = 0.18 * k; }
      kid.armL.rotation.set(-0.9, 0, 0.5); kid.armR.rotation.set(-0.9, 0, -0.5); }
    else { kidB.setExpr('grin'); armsUp(kidB, t, 0.6); }
    fx.sound(T_ACHOO, 'ACHOO!', kid, { size: 0.95 });
    fx.transform(T_TRANS, kid, { color: '#ffd23f' }); fx.transform(T_TRANS, kidB, { color: '#ffd23f' });
    fx.weather('snow', { density: 1.2 });
    cam([4.5, 1.45, 9.6], [4.45, 1.4, 9.3], [4.0, 1.2, 6.0], [4.0, 1.2, 6.0], u, 42); } },
  // 5. NIGHT, lava blobs + embers + smoke from a table-top volcano; the big one goes BOOM (flash + shake)
  { s: 9.2, e: 11.4, f(lt, u, t) { setTOD('night', V([VX, 0, VZ])); fill.position.set(VX + 0.5, 2.2, VZ + 1.2); fill.intensity = 6 + 4 * Math.max(0, Math.sin(t * 13)) * 0.3;
    volcano.visible = true; const top = [VX, 1.55, VZ];
    fx.weather('lava', { center: top, size: t > T_BOOM ? 0.5 : 0.32, radius: 0.12, density: t > T_BOOM ? 1.6 : 0.7 });
    fx.weather('smoke', { center: [VX, 1.7, VZ], size: 0.45, height: 3.5, color: '#6f6a70', density: 0.8 });
    fx.flash(T_BOOM, V([VX, 1.7, VZ]), { size: 0.9, color: '#ffb347' }); fx.rings(T_BOOM, V([VX, 1.6, VZ]), { size: 0.8, color: '#ff7a1a' }); fx.shake(T_BOOM, 0.35);
    fx.pop(T_BOOM + 0.02, 'BOOM!', V([VX, 2.4, VZ]), { size: 1.1 });
    place(wiz, VX + 1.4, 0.03, VZ + 0.6, -1.2); wiz.setExpr(t > T_BOOM ? 'shock' : 'smug'); if (t > T_BOOM) armsUp(wiz, t, 1);
    cam([VX + 0.2, 1.45, VZ + 4.2], [VX + 0.35, 1.4, VZ + 3.8], [VX + 0.3, 1.45, VZ], [VX + 0.35, 1.5, VZ], u, 44); } },
  // 6. NIGHT party: confetti, a jump that lands with a dust puff, WOW!
  { s: 11.4, e: END, f(lt, u, t) { setTOD('night', V([4, 0, 6])); fill.position.set(5, 3, 9); fill.intensity = 8;
    const a = t - (T_LAND - 0.55); let y = 0.03; if (a > 0 && a < 0.55) y += 4.6 * a * (0.55 - a) * 2.2;
    place(kidB, 4, y, 6, 0.15, KID); kidB.setExpr('grin'); armsUp(kidB, t, 1); if (t > T_LAND) squash(kidB, t - T_LAND, 0.2);
    fx.impact(T_LAND, [4, 0.03, 6], { kind: 'land' }); fx.pop(T_LAND + 0.05, 'WOW!', kidB, { size: 0.95 });
    fx.weather('confetti', { density: 1.1 });
    crowdIdle(t, 0, 22); clearNear(4, 6.5, 2.6); for (const k of crowd) if (k.g.visible) armsUp(k, t + k.g.position.x, 0.7);
    cam([4.4, 1.4, 10.4], [4.35, 1.35, 10.0], [4.0, 1.25, 6.0], [4.0, 1.25, 6.0], u, 44); } },
];
