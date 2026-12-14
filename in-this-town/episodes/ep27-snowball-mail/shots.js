KEY = new Set([]);
const END = 56.66; const PUNCH = [];
{ const h = makeHouse(0, 0); const bb = new THREE.Box3().setFromObject(h); console.log('HOUSE', JSON.stringify(bb.min), JSON.stringify(bb.max));
 for (let k=0;k<4;k++){ const hh=makeHouse(0,k); const b=new THREE.Box3().setFromObject(hh); console.log('H',k,b.min.x.toFixed(2),b.max.x.toFixed(2),b.min.z.toFixed(2),b.max.z.toFixed(2),b.max.y.toFixed(2)); }
 for (const n of ['tree_pine','tree_oak','bush_large']) { const o=inst(n,1); const b=new THREE.Box3().setFromObject(o); console.log(n,b.min.y.toFixed(2),b.max.y.toFixed(2),b.max.x.toFixed(2)); } }
const SHOTS=[{s:0,e:END,f(lt,u,t){setTOD('day',V([0,0,0])); camera.position.set(0,2,10); camera.lookAt(0,1,0);}}];
