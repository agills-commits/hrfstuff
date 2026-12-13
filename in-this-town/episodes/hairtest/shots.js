const HA = makeChar({ name: 'a', shirt: '#4a7bd0', hair: '#2b2b2b', hairStyle: 'short', skin: '#f3c79f', expr: 'smile' });
const HB = makeChar({ name: 'b', shirt: '#d04a7b', hair: '#6b3e1e', hairStyle: 'spiky', skin: '#c68642', expr: 'smile' });
const HC = makeChar({ name: 'c', shirt: '#7b4ad0', hair: '#7a4a2a', hairStyle: 'bun', skin: '#f1c27d', expr: 'smile' });
const HD = makeChar({ name: 'd', shirt: '#4ad07b', hair: '#d9b44a', hairStyle: 'neat', skin: '#8d5524', expr: 'smile' });
const PUNCH = [];
const CH = [HA, HB, HC, HD];
function pose() { CH.forEach((c, i) => c.at(-1.5 + i, 0, 74.55, 0)); }
const SHOTS = [
  { s: 5, e: 6, f(lt, u) { setTOD('day', V([1.5, 1.8, 74.55])); pose(); cam([4.2, 1.9, 74.55], [4.2, 1.9, 74.55], [1.5, 1.8, 74.55], [1.5, 1.8, 74.55], u, 30); } },
  { s: 6, e: 7, f(lt, u) { setTOD('day', V([-1.5, 1.8, 74.55])); pose(); cam([-4.2, 1.9, 74.55], [-4.2, 1.9, 74.55], [-1.5, 1.8, 74.55], [-1.5, 1.8, 74.55], u, 30); } },
  { s: 7, e: 8, f(lt, u) { setTOD('day', V([-1.5, 1.8, 74.55])); pose(); cam([-3.4, 2.2, 72.4], [-3.4, 2.2, 72.4], [-1.5, 1.8, 74.55], [-1.5, 1.8, 74.55], u, 30); } },
  { s: 0, e: 1, f(lt, u) { setTOD('day', V([0, 1.8, 74.55])); pose(); cam([0, 1.9, 77.75], [0, 1.9, 77.75], [0, 1.8, 74.55], [0, 1.8, 74.55], u, 42); } },
  { s: 1, e: 2, f(lt, u) { setTOD('day', V([0, 1.8, 74.55])); pose(); cam([2.2, 2.3, 76.75], [2.2, 2.3, 76.75], [0, 1.8, 74.55], [0, 1.8, 74.55], u, 42); } },
  { s: 2, e: 3, f(lt, u) { setTOD('day', V([0, 1.8, 74.55])); pose(); cam([0, 4.6, 76.15], [0, 4.6, 76.15], [0, 1.7, 74.55], [0, 1.7, 74.55], u, 42); } },
  { s: 4, e: 5, f(lt, u) { setTOD('day', V([0, 1.8, 0])); pose(); cam([1.2, 3.6, 76.4], [1.2, 3.6, 76.4], [0, 1.5, 74.55], [0, 1.5, 74.55], u, 38); } },
  { s: 3, e: 4, f(lt, u) { setTOD('day', V([0, 1.8, 74.55])); pose(); cam([0.2, 2.25, 75.45], [0.2, 2.25, 75.45], [-0.5, 2, 74.55], [-0.5, 2, 74.55], u, 36); } },
];
const specials = []; HANDHELD = 0;
