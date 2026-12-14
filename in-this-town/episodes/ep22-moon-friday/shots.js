const END = 59.46;
const specials = [];
for (const n of ['tree_oak','tree_fat','sedan','bush','building-small-a']) { const o = inst(n, 1); const b = new THREE.Box3().setFromObject(o); console.log(n, JSON.stringify(b.min), JSON.stringify(b.max)); }
const sf = new THREE.Box3().setFromObject(fountain); console.log('fountain', JSON.stringify(sf.min), JSON.stringify(sf.max));
for (const o of town.children) { if (o.geometry && o.geometry.parameters && o.geometry.parameters.depth === 120) console.log('sidewalk', o.position.x, o.position.y); }
console.log('three', THREE.REVISION);
const PUNCH = []; const SHOTS = [{ s: 0, e: END, f(lt) { setTOD('night', V([0,0,0])); cam([0,2,-5],[0,2,-5],[0,1,0],[0,1,0],0,50); } }];
