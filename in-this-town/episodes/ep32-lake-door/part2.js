// ---------- per-frame reset, post and poses ----------
let MOON = null, UNDER = false;
const _wp = new THREE.Vector3(), _hp = new THREE.Vector3();
function hideSigns() { for (const m of SIGNS) if (m.parent && m.parent.parent && m.parent.parent.position.x === OB) m.visible = false; }
function frameReset(t) { for (const m of SIGNS) m.visible = true; ROLL = 0; FLASH = 0; GLOW = 0; DOORA = 0; DOORBUMP = 0; MOON = null; UNDER = false; scene.fog.near = 80; scene.fog.far = 420; warmLight.intensity = 0; reflLight.intensity = 0; silverMat.emissive.set(0x6a7380); for (const d of drips) d.visible = false; puddle.visible = false; }
function afterShot(t) {
  camera.updateMatrixWorld(); moon.visible = !!MOON; sunDisk.visible = false;
  if (MOON) { const d = V(MOON).normalize(); moon.position.copy(camera.position).add(d.multiplyScalar(1100)); moon.scale.setScalar(1.5); }
  if (UNDER) { scene.fog.color.set(0x14667a); scene.fog.near = 2; scene.fog.far = 32; BLOOM = 0; glowDisc.visible = false; }
  hinge.rotation.x = -DOORA * 1.75 - DOORBUMP; holeLight.visible = DOORA > 0.02;
  const gl = GLOW; glowCol.visible = gl > 0; glowDisc.visible = gl > 0; glowCol.material.opacity = 0.12 * gl; glowDisc.material.opacity = 0.42 * gl; glowLight.intensity = (UNDER ? 25 : 70) * gl; glowCol.material.opacity *= UNDER ? 0.4 : 1;
  if (ROLL) camera.rotateZ(ROLL);
  camera.updateMatrixWorld();
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 1.2) c.g.visible = false; }
}
/* drips of water off the twin */
const drips = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, roughness: 0.1, emissive: 0x6aa8c8, emissiveIntensity: 0.4 })); m.visible = false; scene.add(m); drips.push(m); specials.push(m); }
const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), new THREE.MeshStandardMaterial({ color: 0x8a7a50, roughness: 0.2, transparent: true, opacity: 0.7 })); puddle.rotation.x = -Math.PI / 2; scene.add(puddle); puddle.visible = false; specials.push(puddle);
function dripOn(c, t, y0 = 0.02) {
  c.g.updateMatrixWorld(true); const s = c.sc || 1; const src = [[-0.54, 1.55, 0.0], [0.54, 1.55, 0.0], [-0.45, 0.95, 0.1], [0.45, 0.95, 0.1], [0, 2.1, -0.4], [0.2, 1.1, 0.25], [-0.2, 1.1, 0.25], [0, 1.9, -0.35], [0.3, 0.6, 0.2], [-0.3, 0.6, 0.2]];
  drips.forEach((m, i) => { const ph = ((t * 1.1 + i * 0.37) % 1 + 1) % 1; const [x, y, z] = src[i]; _hp.set(x * s, y * s, z * s).applyAxisAngle(V([0, 1, 0]), c.g.rotation.y).add(c.g.position); const fall = Math.min(1.7, 3.2 * ph * ph); m.position.set(_hp.x, Math.max(y0 + 0.02, _hp.y - fall * 0.9), _hp.z); m.scale.set(1, 1.6, 1); m.visible = ph < 0.9; });
  puddle.position.set(c.g.position.x, y0 + 0.012, c.g.position.z); puddle.visible = true;
}
function tread(c, t, ph = 0, k = 1) { const a = Math.sin(t * 5 + ph); c.armL.rotation.set(-1.0 + 0.5 * a * k, 0, -0.9); c.armR.rotation.set(-1.0 - 0.5 * a * k, 0, 0.9); c.hips.position.y += 0.035 * Math.sin(t * 3 + ph); c.headG.rotation.z += 0.05 * Math.sin(t * 2.2 + ph); }
function ripples(x, z, t0, t1, size = 0.8) { for (let q = t0; q < t1; q += 0.5) fx.rings(q, Wv(x, WL + 0.03, z), { flat: true, size: size * 0.55, color: '#cfeffa', n: 1 }); }
/* move a character so one of its hands lands exactly on a world point (pure function of the pose) */
function grip(c, side, target) { c.g.updateMatrixWorld(true); const h = side === 'R' ? c.handR : c.handL; h.getWorldPosition(_hp); c.g.position.add(target.clone().sub(_hp)); }
function handlePos(out) { hinge.updateMatrixWorld(true); doorG.updateMatrixWorld(true); const b = doorG.userData.bar; return b.getWorldPosition(out); }
function setDoor(a, bump = 0) { DOORA = a; DOORBUMP = bump; hinge.rotation.x = -a * 1.75 - bump; doorG.updateMatrixWorld(true); }
function wave(c, t, t0, side = 'R', k = 1) { const u = ease(LT(t, t0, t0 + 0.3)); const sgn = side === 'R' ? 1 : -1; const arm = side === 'R' ? c.armR : c.armL; arm.rotation.z = sgn * (0.25 + (2.4 + 0.3 * Math.sin((t - t0) * 12)) * u) * k; arm.rotation.x = 0; c.headG.rotation.z += 0.08 * u * sgn; }
function night() { inA(); setTOD('night', Wv(0, 0, 0)); }
function dayA() { inA(); setTOD('day', Wv(0, 0, 5)); }
function dayB() { inB(); setTOD('morning', Wv(0, 0, 15)); skyMat.uniforms.top.value.set(0x55a8ff); skyMat.uniforms.bot.value.set(0xffe6c8); }
function boost(k) { camKey.intensity = Math.max(camKey.intensity, k); }

// ---------- hook (also the loop tail): the lake from above, the door far below, Elsie at the red rope ----------
function hookScene(h) {
  dayA(); P(elsie, 1.7, -1.15, 4.3, 0, -1.5); tread(elsie, h, 0, 0.6); elsie.headG.rotation.x = 0.55; elsie.setExpr('smile');
}
function hookCam(h) {
  const u = ease(clamp(h / 3.3)); let p = LERP3([0.8, 11, 8], [0.4, 9.6, 7], u); if (h < 0) { const k = -h / 0.4; p = [p[0] + 3 * k, p[1] + 7 * k, p[2] + 4 * k]; }
  CM(p, p, [0, -3.3, -1.2], [0, -3.3, -1.2], 0, 42);
}

// ---------- reusable shop-sign shot ----------
function signShot(idx, u, hi = 2.6, dz = 15.5) { const s = shopDefs[idx]; const x = s[4]; CM([x, hi, dz], [x, hi + 0.05, dz + 0.9], [x, 3.4, SHOPZ], [x, 3.4, SHOPZ], u, 38); }
