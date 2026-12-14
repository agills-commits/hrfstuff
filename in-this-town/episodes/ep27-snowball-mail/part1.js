// ---------- Ep 27: Snowball Mail (every shot is a pure function of t) ----------
KEY = new Set(['SNOWBALL', 'MESSAGE', 'READ', 'GRANDPA\'S', 'HAT', 'MAYOR\'S', 'VOTE', 'SISTER\'S', 'HI', 'FINN', 'MEAN', 'KAI', 'SORRY', 'THREW', 'MAILMAN', 'ACCEPTED', 'ANOTHER', 'DOG', 'ATE', 'TOWN', 'EVERYONE', 'BIGGEST', 'HOUSE', 'HILL', 'DOOR', 'WATCH', 'PORCH', 'GIANT', 'WORD', 'TINY', 'FACE', 'TOO', 'BEST', 'ANYWAY', 'HARD', 'COULD', 'KAI\'S', 'ME']);
const END = 56.66;
const KID = 0.8, SM = 0.62, OX = 900;
HANDHELD = 1;
const specials = [];

// ---------- small helpers (all local coordinates; OX shifts the whole set far from the old town) ----------
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const LT = (t, a, b) => clamp((t - a) / (b - a));
const Wv = (x, y, z) => new THREE.Vector3(x + OX, y, z);
const WA = p => [p[0] + OX, p[1], p[2]];
function place(c, x, y, z, ry, s = 1) { c.at(x + OX, y, z, ry); c.g.scale.setScalar(s); c.sc = s; return c; }
function CM(p0, p1, l0, l1, u, fov = 46, shake = 0, t = 0) { cam(WA(p0), WA(p1), WA(l0), WA(l1), u, fov, shake, t); }
const hillY = z => 9 * sm(28, 68, z);
const HEAD = (y, s) => y + 1.88 * s; /* head centre height for a character at height y and scale s */
function face2(x, z, tx, z2, cx, cz, w = 0.55) { /* yaw: look at a partner, turned toward the camera by w */
  const a = [tx - x, z2 - z], b = [cx - x, cz - z]; const la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1;
  return Math.atan2(a[0] / la * (1 - w) + b[0] / lb * w, a[1] / la * (1 - w) + b[1] / lb * w); }
const LERP3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
let FLASH = 0;
function postDraw(t) { camera.updateMatrixWorld(); if (FLASH > 0) { ctx.fillStyle = `rgba(255,255,255,${FLASH})`; ctx.fillRect(0, 0, W, H); } }
function idle(c, t, a = 1, ph = 0) { c.headG.rotation.z += Math.sin(t * 1.7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 1.1 + ph) * 0.06 * a; c.armL.rotation.z += Math.sin(t * 1.3 + ph) * 0.03 * a; c.hips.position.y += Math.sin(t * 2.1 + ph) * 0.006; }

// ---------- the snowy world ----------
function snowDay(fx_) { setTOD('day', Wv(...fx_)); skyMat.uniforms.top.value.set(0x9fb6d2); skyMat.uniforms.bot.value.set(0xe6eef7); scene.fog.color.set(0xe3ecf6); hemi.color.set(0xffffff); hemi.groundColor.set(0xdbe6f4); hemi.intensity = 1.75; sun.intensity = 2.0; sun.color.set(0xfff6e8); }
const gGeo = new THREE.PlaneGeometry(340, 300, 170, 150); gGeo.rotateX(-Math.PI / 2);
{ const p = gGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hillY(p.getZ(i) + 40)); gGeo.computeVertexNormals(); }
const groundM = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: noiseTex('#f6f9ff', ['#e6eef9', '#ffffff', '#dce7f6'], 256, 70, 8), roughness: 0.95 }));
groundM.position.set(OX, 0, 40); groundM.receiveShadow = true; scene.add(groundM);
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 40), new THREE.MeshStandardMaterial({ color: 0xdfe8f4, roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.set(OX, 0.03, 16); road.receiveShadow = true; scene.add(road); }
function snowRoof(h, kind) { /* a white cap on the roof ridge, measured from the model */ }
const HSE = [];
function house(x, z, ry, kind, y = 0) { const h = makeHouse(0, kind); h.position.set(x + OX, y, z); h.rotation.y = ry; scene.add(h); HSE.push(h); return h; }
house(-13, 14, Math.PI / 2, 0); house(13, 14, -Math.PI / 2, 3);
const kaiHouse = house(0, -6, 0, 3);
const finnHouse = house(-8.5, 88, Math.PI / 2, 0, 9);
{ const r = rng(27); const kinds = ['tree_pine', 'tree_pine', 'tree_oak', 'tree_pine']; for (let i = 0; i < 70; i++) { let x = (r() < 0.5 ? -1 : 1) * (19 + r() * 50), z = -20 + r() * 150; if (z > 74 && Math.abs(x) < 24) continue; if (Math.abs(x) > 19 && Math.abs(x) < 42 && z < 62) continue; if (Math.abs(x) < 45 && z > 62 && z < 110 && x > 15) continue;
  const tr = inst(kinds[i % 4], 4.2 + r() * 2.4); tr.position.set(x + OX, hillY(z) - 0.1, z); tr.rotation.y = r() * 6; scene.add(tr); } }
/* snow piles by the houses and in the street */
const pileMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x8899bb, emissiveIntensity: 0.22 });
function pile(x, z, r, h = r * 0.6, y = null) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), pileMat); m.scale.set(r, h, r); m.position.set(x + OX, y == null ? hillY(z) : y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
for (const [x, z, r] of [[-8.3, 8, 1.2], [8.6, 9, 1.4], [-8.4, 20, 1.0], [8.5, 21, 1.3], [-8.3, 33, 1.2], [-6.2, 3, 0.9], [6.5, 3.5, 1.1], [8.5, 32, 1.0]]) pile(x, z, r);
const snowPileF = pile(-3.4, 15.4, 0.7, 0.45); /* Finn's ball pile */
