const PUNCH = [];
const SHOTS = [
  { s: 0, e: 10, f(lt, u, t) { snowDay([0, 0, 10]); fx.weather('snow', { density: 1 }); CM([-14, 6, 20], [-14, 6, 20], [0, 2, 0], [0, 2, 0], 0, 50);
     place(finn, 0, 0, 14, 0, KID); } },
  { s: 10, e: 20, f(lt, u, t) { snowDay([0, 9, 85]); CM([-30, 14, 70], [-30, 14, 70], [0, 11, 87], [0, 11, 87], 0, 50); giantAt(10); finn.at(OX + 0, 0, 0, 0); place(finn, 5, 9, 88, 0, KID); } },
  { s: 20, e: END, f(lt, u, t) { snowDay([0, 0, 0]); CM([-22, 4, 8], [-22, 4, 8], [0, 3, 0], [0, 3, 0], 0, 50); porchAt(t < 30 ? 20 : 45); gBall.visible = true; gBall.position.set(OX, 3.6, 2.5); gBall.scale.setScalar(GR); lbl('GSORRY', 0, -4, 4.2, 2.5, 1, 1); } },
];
