/* debug-only shots at t >= 200 (not in the final build) */
const DBGS = {
  0: () => { snowTown(0, [0, 6, 44]); frostBand.visible = true; glints.visible = true; standNora(nora, 6, 43.5, 0.4, KID); CM([-16, 9.0, 36], [-16, 9.0, 36], [8, 7.5, 44], [8, 7.5, 44], 0, 46); },
  1: () => { snowTown(0, [8, 0, 0]); standNora(nora, 8, 0, 0, 0.6, KID); CM([1.5, 0.8, -4.2], [1.5, 0.8, -4.2], [18.5, 4.6, 3.2], [18.5, 4.6, 3.2], 0, 54); },
  2: () => { snowTown(0, [12, 2, 32]); standNora(nora, 9.7, 30.6, 1, KID); CM([5, 2.5, 22], [5, 2.5, 22], [12, hillY(32) + 1.5, 32], [12, hillY(32) + 1.5, 32], 0, 46); },
};
DBGS[3] = () => { warm(); roomG.visible = true; mayaHands(1, 0); cam(WA([0, 40, -330]), WA([0, 40, -330]), WA([0, 20, 60]), WA([0, 20, 60]), 0, 55); DOF = 0; };
DBGS[4] = () => { warm(); roomG.visible = true; mayaHands(0.55, 0); cam(WA([-60, 60, -300]), WA([-60, 60, -300]), WA([30, 30, 60]), WA([30, 30, 60]), 0, 55); DOF = 0; };
DBGS[5] = () => { warm(); roomG.visible = true; mayaHands(0.7, 0); cam(WA([-8, 12, 0]), WA([-8, 12, 0]), WA([60, 26, 0]), WA([60, 26, 0]), 0, 58); DOF = 0.3; };
DBGS[6] = () => { warm(); roomG.visible = true; mayaHands(1, 70); cam(WA([0, 120, -1100]), WA([0, 120, -1100]), WA([0, 40, 100]), WA([0, 40, 100]), 0, 50); DOF = 0; };
DBGS[7] = () => { warm(); roomG.visible = true; mayaHands(0.3, 0); cam(WA([180, 60, -330]), WA([180, 60, -330]), WA([70, 60, 40]), WA([70, 60, 40]), 0, 55); DOF = 0; };
DBGS[8] = () => { warm(); roomG.visible = true; mayaHands(0.6, 0); cam(WA([-40, 20, 0]), WA([-40, 20, 0]), WA([80, 38, 0]), WA([80, 38, 0]), 0, 62); DOF = 0; };
DBGS[9] = () => { mood(0, [0, 0, -300]); bedroom.visible = true; CM([-6, 6, -296], [-6, 6, -296], [1, 1, -300], [1, 1, -300], 0, 60); };
DBGS[10] = () => { mood(0, [0, 0, -300]); bedroom.visible = true; CM([0, 8, -290], [0, 8, -290], [1, 0, -300], [1, 0, -300], 0, 70); };
let DBGI = 0;
SHOTS.push({ s: 200, e: 400, f(lt, u, t) { DBGS[Math.round(t - 200)](); } });
