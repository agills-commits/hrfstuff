// ---------- per-frame reset and post ----------
const _wp = new THREE.Vector3();
function frameReset(t) {
  for (const L of [lampA, lampB]) L.intensity = 0; scene.fog.near = 70; scene.fog.far = 380; hemi.color.set(0xffffff); camKey.intensity = 0.35;
  ACTL.length = 0; shop.userData.door.rotation.y = -1.25; for (const h of nbH) h.visible = true; LINE.forEach(g => { g.visible = false; });
  HANDHELD = 1; FLASH = 0; setSigns(false, false); HR.userData.door.rotation.y = 1.2; IR.userData.door.rotation.y = 0.0; pimFist.visible = false; tagG.userData.pivot.rotation.set(0, Math.PI, 0); tagG.userData.pivot.position.set(0, 0, 0);
}
const ACTL = [];
function afterShot(t) {
  moon.visible = false; sunDisk.visible = false; camera.updateMatrixWorld();
  for (const c of chars) { if (!c.g.visible) continue; c.g.getWorldPosition(_wp); if (_wp.distanceTo(camera.position) < 0.9) c.g.visible = false; }
}
/* ---------- the hook (also the loop tail): Miss Pim's shop with its line of lost things ---------- */
const HKC = { p: [0.2, 2.35, 9.2], l: [0, 2.3, 0], fov: 56 };
function hookScene(tt) { setSigns(true, true); streetBase([0, 0, 4]); lineItems(0, [1, 1, 1, 1, 1, 1, 1, 1, 1], tt); }
const hookCam = (u, t) => CM('S', HKC.p, [HKC.p[0] + 0.45, HKC.p[1] - 0.04, HKC.p[2] - 0.7], HKC.l, HKC.l, u, HKC.fov);

// ---------- staging helpers ----------
const _hv = new THREE.Vector3();
function handPos(c, side = 'R') { c.g.updateMatrixWorld(true); (side === 'R' ? c.handR : c.handL).getWorldPosition(_hv); return _hv.clone(); }
function showAt(obj, p, s = 1, off = [0, 0, 0], faceCam = true) { obj.visible = true; obj.position.set(p.x + off[0], p.y + off[1], p.z + off[2]); obj.scale.setScalar(s); if (faceCam) { camera.updateMatrixWorld(); obj.lookAt(camera.position); } return obj; }
function runPath(c, pts, d, y = 0) { const done = walkPath(c, pts, d, y); if (!done) { c.armL.rotation.x *= 1.7; c.armR.rotation.x *= 1.7; c.hips.rotation.x = 0.14; c.legL.rotation.x *= 1.4; c.legR.rotation.x *= 1.4; } return done; }
function walkZ(c, zn, pts, d, y = 0, s = 1, run = false) { const sh = pts.map(p => [p[0] + ZX[zn], p[1]]); const done = run ? runPath(c, sh, d, y) : walkPath(c, sh, d, y); c.g.scale.setScalar(s); c.sc = s; return done; }
const _sm = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xf4f0e6 })); scene.add(_sm); _sm.visible = false; specials.push(_sm);
function strand(a, b) { _sm.visible = true; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const L = Math.hypot(dx, dy, dz); _sm.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); _sm.scale.set(0.012, 0.012, L); _sm.lookAt(b.x, b.y, b.z); }
const pimFist = box(0.34, 0.2, 0.34, '#f6cfa8', 0, -0.62, 0.16, pim.armR); pimFist.visible = false; specials.push(pimFist);
const TALK = (c, t, a = 1) => { nodTalk(c, t, a); };
