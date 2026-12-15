// ---------- cast ----------
const frTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = rng(11); g.fillStyle = 'rgba(150,80,40,0.8)'; for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 64 + sx * (14 + r() * 28), y = 74 + r() * 12 - (i % 2) * 6 - Math.abs(x - 64) * 0.0; g.beginPath(); g.arc(x, y, 2.3 + r() * 1.2, 0, 7); g.fill(); } for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(56 + r() * 16, 72 + r() * 6, 2.2, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function addFreckles(c) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: frTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false })); m.position.set(0, -0.02, 0.284); c.headG.add(m); }
function addPony(c, col, scrunch = '#ff4f8b') { const g = new THREE.Group(); g.position.set(0, 0.16, -0.38); c.headG.add(g); g.userData.pony = true; const hm = hairMat(col); const p1 = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.2, 0.16, 3, 0.06), new THREE.MeshStandardMaterial({ color: scrunch, roughness: 0.6 })); p1.position.set(0, 0.03, 0.0); g.add(p1); const p2 = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.46, 0.18, 3, 0.07), hm); p2.position.set(0, -0.26, -0.04); p2.rotation.x = 0.12; g.add(p2); const p3 = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.2, 0.14, 3, 0.06), hm); p3.position.set(0, -0.55, -0.07); p3.rotation.x = 0.2; g.add(p3); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
const HAIRC = '#b5532a';
const lily = makeChar({ name: 'Lily', shirt: '#f2a33a', sleeve: '#f2a33a', pants: '#2c4a7a', hair: HAIRC, hairStyle: 'short', expr: 'smile', skin: '#f6cfa8', shoes: '#e63946' }); addFreckles(lily); addPony(lily, HAIRC);
box(0.82, 0.14, 0.44, '#ffffff', 0, 0.12, 0, lily.hips); /* hem stripe */
const max = makeChar({ name: 'Max', shirt: '#3aa0a8', sleeve: '#3aa0a8', pants: '#5b4a3a', hair: '#2b1b12', hairStyle: 'spiky', expr: 'smile', skin: '#9a6a40', shoes: '#f4f4f4', glasses: true }); box(0.84, 0.12, 0.44, '#ffd23f', 0, 0.55, 0, max.hips);
const pim = makeChar({ name: 'Pim', shirt: '#7aa889', sleeve: '#7aa889', pants: '#5b4466', hair: HAIRC, hairStyle: 'bun', expr: 'smile', skin: '#f6cfa8', shoes: '#4a3a30', glasses: true }); addFreckles(pim);
box(0.8, 0.1, 0.44, '#e8d8a0', 0, 0.82, 0, pim.hips);
/* Miss Pim's name tag on a string: swings and spins (back side blank until it turns) */
const tagG = new THREE.Group(); pim.hips.add(tagG); tagG.position.set(0, 0.8, 0.3);
const tagPivot = new THREE.Group(); tagPivot.position.set(0, 0, 0); tagG.add(tagPivot);
{ box(0.012, 0.3, 0.012, '#3a2a1a', 0.0, -0.15, 0, tagPivot, { sharp: true }); const tagF = labelPlane('LILY', 0.5, 0.25, { w: 512, h: 256, bg: '#fff8e0', fg: '#1d3a8a', size: 190, border: '#c0392b' }); tagF.position.set(0, -0.43, 0.012); tagPivot.add(tagF); const tagB = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ color: 0xf2ead0, roughness: 0.8 })); tagB.rotation.y = Math.PI; tagB.position.set(0, -0.43, -0.012); tagPivot.add(tagB); box(0.52, 0.27, 0.02, '#c0392b', 0, -0.43, 0, tagPivot, { sharp: true }); tagG.userData.pivot = tagPivot; }
const grandma = makeChar({ name: 'Grandma', shirt: '#b39ddb', sleeve: '#b39ddb', pants: '#5b4a6a', hair: '#e8e8ee', hairStyle: 'bun', expr: 'smile', skin: '#f1c7a0', shoes: '#4a3a30', glasses: true });
const walker = makeChar({ name: 'Walker', shirt: '#4a8a5a', sleeve: '#4a8a5a', pants: '#3a3a4a', hair: '#3b2b20', hairStyle: 'short', expr: 'smile', skin: '#e0ac69', shoes: '#2a2a2a' });
const kid1 = makeChar({ name: 'Kid1', shirt: '#ff6b9a', sleeve: '#ff6b9a', pants: '#3d5a80', hair: '#e6c27a', hairStyle: 'short', expr: 'grin', skin: '#c68642', shoes: '#fff' });
const kid2 = makeChar({ name: 'Kid2', shirt: '#2f80ed', sleeve: '#2f80ed', pants: '#4a4e69', hair: '#1d1d1d', hairStyle: 'spiky', expr: 'happy', skin: '#8d5524', shoes: '#f4a300' });
/* Lily's pony swings a little */
function ponySwing(c, t, a = 0.12) { c.headG.children.forEach(o => { if (o.userData.pony) { o.rotation.x = Math.sin(t * 2.1) * a * 0.5 + c.hips.rotation.x * -0.3; o.rotation.z = Math.sin(t * 1.7 + 1) * a; } }); }
function nodTalk(c, t, a = 1, ph = 0) { c.headG.rotation.x += Math.sin(t * 7 + ph) * 0.04 * a; c.headG.rotation.y += Math.sin(t * 3.1 + ph) * 0.05 * a; }
function setHandOpen(c) { c.armR.rotation.x = -1.35; c.armR.rotation.z = -0.2; }
/* hand-held prop helper: orients a prop in a character's hand (position local to the hand) */
function holdAt(c, obj, side, x = 0, y = -0.06, z = 0.1, rx = 0, ry = 0, rz = 0, s = 1) { c.hold(obj, side); obj.visible = true; obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.setScalar(s / c.sc); return obj; }
const heldRing = mkRing(1); scene.add(heldRing); heldRing.visible = false; specials.push(heldRing);
