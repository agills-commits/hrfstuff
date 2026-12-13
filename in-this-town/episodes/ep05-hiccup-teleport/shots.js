const END = 10; const specials = []; const PUNCH = []; KEY = new Set();
for (const n of ['van', 'sedan', 'taxi', 'pottedPlant', 'pavement-fountain']) { const o = inst(n, n === 'pavement-fountain' ? 7 : n === 'pottedPlant' ? 2 : 1.6, n === 'pavement-fountain' ? 5 : undefined, n === 'pavement-fountain' ? 7 : undefined); const b = new THREE.Box3().setFromObject(o); console.log('BOX', n, JSON.stringify(b.min), JSON.stringify(b.max)); }
// van roof by raycast
{ const o = inst('van', 1.6); scene.add(o); o.updateMatrixWorld(true); const rc = new THREE.Raycaster(); for (const [x, z] of [[0, 0], [0, 0.5], [0, -0.5], [0, 1], [0, -1], [0.4, 0], [-0.4, 0], [0, 1.4], [0, -1.4]]) { rc.set(new THREE.Vector3(x, 20, z), new THREE.Vector3(0, -1, 0)); const h = rc.intersectObject(o, true)[0]; console.log('VAN', x, z, h ? h.point.y.toFixed(3) : 'miss'); } scene.remove(o); }
const SHOTS = [{ s: 0, e: 10, f() { setTOD('day', V([0, 0, 0])); cam([0, 5, 20], [0, 5, 20], [0, 0, 0], [0, 0, 0], 0); } }];
