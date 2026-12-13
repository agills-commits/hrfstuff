const END = 65.9;
for (const n of ['sedan','van','taxi','hatchback_sports','building-small-a','building-small-b','pavement-fountain','tree_oak']) { const o = inst(n, 1); const b = new THREE.Box3().setFromObject(o); console.log('BB', n, JSON.stringify(b.min), JSON.stringify(b.max)); }
const sam = makeChar({ name: 'sam', hair: '#5b3a1e' }); { sam.at(0,0,0); sam.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(sam.g); console.log('SAM', JSON.stringify(b.min), JSON.stringify(b.max)); }
console.log('HOUSE0', JSON.stringify(streetHouses[0].position), streetHouses[0].userData.hei);
const PUNCH = []; const specials = [];
const SHOTS = [{ s: 0, e: END, f(lt, u, t) { setTOD('day', V([0,0,0])); cam([30, 40, 60], [30,40,60], [0, 0, 10], [0,0,10], 0, 60); } }];
