import { COTTAGE } from '../core/layout.ts';
import type { Kit, V3 } from './kit.ts';
import { GREEN, type Plants } from './plants.ts';
import { L } from './bake.ts';
import { gable, gutter, lantern, quoins, ridge, shutter, tiledSlope, verge, wall, wallBox, windowUnit, type Hole } from './joinery.ts';

const T = 1.15;                                   // roof pitch, rise over run
const ZF = 3.0, ZB = -3.6, X0 = -7, X1 = 7;       // main block
const EY = 2.85, OV = 0.42, RZ = (ZF + ZB) / 2, RY = EY + (ZF - RZ) * T;
const WX0 = 2.0, WX1 = 6.4, WZ = 3.6, WC = 4.2, WE = 3.05, WY = WE + 2.2 * T; // gabled wing
const mainY = (z: number) => EY + (ZF - z) * T, wingY = (x: number) => WY - Math.abs(x - WC) * T;
const DORM = [-5.0, -1.55], DW = 0.74, DZ = 2.62, DE = 4.28, DT = 1.05, DR = DE + DW * DT;
const dormY = (x: number, c: number) => DR - Math.abs(x - c) * DT;
const CREAM = 0xf3e6c8, SAGE = 0x7f9a83, TRIM = 0xf2ecdd, OAK = 0x8a7359, STONE = 0xf0e5d0;
const S = Math.hypot(1, T);

export function cottage(k: Kit, pl: Plants, gl: Kit) {
  k.push(COTTAGE.x, 0, COTTAGE.z);
  const eave = (top: number) => (_x: number, y: number) => 0.55 + 0.45 * Math.min(1, Math.max(0, (top - y) / 0.75));

  // ---- walls
  const front: Hole[] = [{ x0: -5.85, y0: 0.98, x1: -4.35, y1: 2.16 }, { x0: -3.35, y0: 0.98, x1: -1.85, y1: 2.16 }, { x0: -0.52, y0: 0.16, x1: 0.52, y1: 2.24 }];
  k.push(0, 0, ZF); k.mat(L.plaster, CREAM, { weather: 4, vary: 0 }); wall(k, X0, 0, WX0 + 0.1, EY + 0.1, front, 0.16, 0.5, eave(EY)); wall(k, WX1 - 0.05, 0, X1, EY + 0.1, [], 0, 0.6, eave(EY)); k.pop();
  k.push(0, 0, WZ); k.mat(L.brick, 0xffffff, { weather: 4, vary: 0 });
  const bay: Hole[] = [{ x0: WC - 1.05, y0: 0.86, x1: WC + 1.05, y1: 2.18 }];
  wall(k, WX0, 0, WX1, 2.62, bay, 0.16, 0.55, (_x, y) => 0.7 + 0.3 * Math.min(1, (2.62 - y) / 0.4)); k.pop();
  for (const s of [-1, 1]) { // wing cheeks
    k.push(s < 0 ? WX0 : WX1, 0, 0, (s * Math.PI) / 2); k.mat(L.brick, 0xffffff, { weather: 4, vary: 0 });
    wall(k, s < 0 ? ZF : -WZ, 0, s < 0 ? WZ : -ZF, WE, [], 0, 0.6, eave(WE)); k.pop();
  }
  for (const s of [-1, 1]) { // main gable ends
    k.push(s * X1, 0, RZ, (s * Math.PI) / 2); k.mat(L.plaster, CREAM, { weather: 5, vary: 0 });
    const h: Hole[] = s > 0 ? [{ x0: -0.6, y0: 1, x1: 0.6, y1: 2.15 }] : [{ x0: -2.7, y0: 1, x1: -1.6, y1: 2.15 }];
    wall(k, -3.3, 0, 3.3, EY, h, 0.16, 0.7, (_x, y) => 0.75 + 0.25 * Math.min(1, y)); gable(k, 0, 3.3, EY, RY - 0.05, { x0: -0.42, y0: 3.7, x1: 0.42, y1: 4.6 });
    k.push((h[0].x0 + h[0].x1) / 2, 1, 0); windowUnit(k, gl, h[0].x1 - h[0].x0, 1.15, { curtain: 0xe9dfca }); k.pop(); k.push(0, 3.7, 0); windowUnit(k, gl, 0.84, 0.9, { rows: 2, curtain: 0xd9c9ae }); k.pop();
    k.mat(L.brick, 0xffffff, { weather: 4, vary: 0.08 }); quoins(k, -3.3, 0.45, EY, 1); quoins(k, 3.3, 0.45, EY, -1);
    k.mat(L.rubble, 0xffffff, { weather: 7 }); for (const x of [-1.65, 1.65]) wallBox(k, x, 0.2, 0.03, 3.36, 0.5, 0.14);
    k.pop();
  }
  k.push(0, 0, ZB, Math.PI); k.mat(L.plaster, CREAM, { weather: 5, vary: 0 }); wall(k, -X1, 0, X1, EY, [], 0, 1.5); k.pop();

  // ---- plinth, quoins and window dressings
  k.push(0, 0, ZF); k.mat(L.rubble, 0xffffff, { weather: 7, vary: 0.04 });
  for (const [a, b] of [[X0 - 0.06, -3.9], [-3.9, -1.0], [1.0, WX0], [WX1, X1 + 0.06]]) { wallBox(k, (a + b) / 2, 0.2, 0.035, b - a, 0.52, 0.15); k.mat(L.stone, STONE, { weather: 6 }).box(b - a, 0.05, 0.19, (a + b) / 2, 0.48, 0.03, { r: [0.12, 0, 0] }); k.mat(L.rubble, 0xffffff, { weather: 7, vary: 0.04 }); }
  k.mat(L.brick, 0xffffff, { weather: 4, vary: 0.1 }); quoins(k, X0, 0.5, EY - 0.05, 1); quoins(k, X1, 0.5, EY - 0.05, -1);
  for (const h of front.slice(0, 2)) { quoins(k, h.x0, 0.9, h.y1, -1, 0.03, 0.225, 0.11); quoins(k, h.x1, 0.9, h.y1, 1, 0.03, 0.225, 0.11); soldier(k, (h.x0 + h.x1) / 2, h.y1, h.x1 - h.x0 + 0.3); }
  k.pop();
  k.push(0, 0, WZ); k.mat(L.rubble, 0xffffff, { weather: 7, vary: 0.04 }); wallBox(k, WC, 0.2, 0.03, WX1 - WX0 + 0.14, 0.52, 0.16); k.mat(L.stone, STONE, { weather: 6 }).box(WX1 - WX0 + 0.16, 0.05, 0.2, WC, 0.48, 0.03, { r: [0.12, 0, 0] });
  k.mat(L.stone, STONE, { weather: 4 });
  for (const s of [-1, 1]) { let i = 0; for (let y = 0.52; y < 2.5; y += 0.3, i++) k.box(i % 2 ? 0.42 : 0.26, 0.292, 0.05, WC + s * (2.2 - (i % 2 ? 0.21 : 0.13)) + s * 0.012, y + 0.15, 0.0, { b: 0.01 }); }
  soldier(k, WC, 2.18, 2.5); k.pop();

  // ---- windows and shutters
  for (const h of front.slice(0, 2)) {
    const c = (h.x0 + h.x1) / 2; k.push(c, h.y0, ZF); windowUnit(k, gl, 1.5, 1.18, { curtain: 0xf0e4cf, pot: c < -4, glow: 0.14 });
    for (const s of [-1, 1]) { k.push(s * 0.985, -0.02, 0.012, s * -0.05); shutter(k, 0.43, 1.24, SAGE, -s); k.pop(); }
    trough(k, pl, c, h.y0, ZF, 1.42); k.pop();
  }
  k.push(WC, 0.86, WZ); windowUnit(k, gl, 2.1, 1.32, { lights: 3, curtain: 0xf0e4cf, pot: true, glow: 0.18 });
  for (const s of [-1, 1]) { k.push(s * 1.275, -0.02, 0.012, s * -0.04); shutter(k, 0.42, 1.36, SAGE, -s); k.pop(); }
  trough(k, pl, WC, 0.86, WZ, 1.95); k.pop();

  // ---- timber-framed gable over the wing
  k.push(WC, 0, WZ + 0.02);
  k.mat(L.plaster, CREAM, { weather: 3, vary: 0 }); k.ao = 0.9; wall(k, -2.2, 2.6, 2.2, WE, [], 0, 0.8); gable(k, 0, 2.2, WE, WY - 0.02, { x0: -0.55, y0: 3.24, x1: 0.55, y1: 4.2 }); k.ao = 1;
  k.mat(L.wood, OAK, { weather: 3 });
  k.box(4.62, 0.2, 0.16, 0, 2.7, 0.04, { b: 0.014 }); for (let i = -4; i <= 4; i++) k.box(0.1, 0.1, 0.12, i * 0.5, 2.55, 0.03);
  const bm = (x0: number, y0: number, x1: number, y1: number, w = 0.12) => k.beam([x0, y0, 0.02], [x1, y1, 0.02], w, 0.06, { b: 0.01 });
  bm(-1.9, 2.98, 1.9, 2.98, 0.13); bm(-1.05, 4.28, 1.05, 4.28, 0.13); for (const s of [-1, 1]) { bm(s * 0.62, 3.0, s * 0.62, 4.28); bm(s * 1.55, 3.03, s * 1.55, 3.7); brace(k, s * 0.7, 3.06, s * 1.5, 3.62, 0.1); bm(s * 0.32, 4.34, s * 0.32, 5.0, 0.1); }
  k.push(0, 3.24, 0); windowUnit(k, gl, 1.1, 0.96, { curtain: 0xe7d6bd, glow: 0.12 }); k.pop();
  k.pop();

  // ---- roofs
  const inStack = (p: V3) => p[0] < -6.62 && p[2] > -0.86 && p[2] < 0.26;
  const hid = (p: V3) => (p[0] > WX0 - OV && p[0] < WX1 + OV && p[1] < wingY(p[0]) - 0.02) || DORM.some(c => Math.abs(p[0] - c) < DW && p[2] < DZ && p[1] < dormY(p[0], c)) || inStack(p);
  tiledSlope(k, [X0 - 0.32, EY - OV * T + 0.12, ZF + OV], [1, 0, 0], [0, T / S, -1 / S], X1 - X0 + 0.64, (ZF - RZ + OV) * S, { keep: p => !hid(p) });
  k.mat(L.tile, 0xa95535, { weather: 5 }); // the far slope is never seen up close
  k.sheet(12, 6, (u, v) => { const z = RZ - v * (RZ - ZB + OV); return [X1 + 0.32 - u * (X1 - X0 + 0.64), RY + 0.13 - (RZ - z) * T, z]; }, { flip: true });
  const wz0 = ZF - (WY - EY) / T - 0.25, wLen = WZ + 0.36 - wz0, above = (p: V3) => p[2] > ZF + OV || p[1] > mainY(p[2]) + 0.10;
  tiledSlope(k, [WX0 - OV, WE - OV * T + 0.12, wz0], [0, 0, 1], [1 / S, T / S, 0], wLen, (2.2 + OV) * S, { keep: above });
  tiledSlope(k, [WX1 + OV, WE - OV * T + 0.12, WZ + 0.36], [0, 0, -1], [-1 / S, T / S, 0], wLen, (2.2 + OV) * S, { keep: above });
  ridge(k, [X0 - 0.3, RY + 0.15, RZ], [X1 + 0.3, RY + 0.15, RZ]); ridge(k, [WC, WY + 0.15, WZ + 0.34], [WC, WY + 0.15, wz0 + 0.1]);
  // eaves: boarded soffit, rafter feet, gutters
  k.mat(L.wood, 0xb09c80, { weather: 1 }); k.ao = 0.5;
  k.sheet(8, 1, (u, v) => [X0 - 0.3 + u * (WX0 - X0 + 0.3), EY + 0.02 - v * OV * T, ZF + v * OV], { flip: false, two: true }); k.sheet(2, 1, (u, v) => [WX1 + u * 0.9, EY + 0.02 - v * OV * T, ZF + v * OV], { two: true });
  for (let x = X0 + 0.15; x < WX0 - 0.3; x += 0.48) k.beam([x, EY + 0.03, ZF - 0.02], [x, EY - (OV - 0.03) * T + 0.03, ZF + OV - 0.03], 0.055, 0.1);
  for (const s of [-1, 1]) k.sheet(2, 1, (u, v) => [WC + s * (2.2 + v * OV), WE + 0.02 - v * OV * T, ZF + u * 0.95], { two: true });
  k.ao = 1;
  gutter(k, [X0 - 0.3, EY - OV * T + 0.11, ZF + OV + 0.055], [WX0 - 0.45, EY - OV * T + 0.09, ZF + OV + 0.055], [0, 0, 1]); gutter(k, [WX1 + 0.4, EY - OV * T + 0.09, ZF + OV + 0.055], [X1 + 0.3, EY - OV * T + 0.10, ZF + OV + 0.055], [0, 0, 1]);
  k.mat(L.metal, 0x3a3a36, { metal: 0.35, weather: 2 });
  k.tube([[X0 + 0.12, EY - OV * T + 0.07, ZF + OV + 0.05], [X0 + 0.12, EY - OV * T - 0.06, ZF + OV + 0.02], [X0 + 0.12, EY - OV * T - 0.3, ZF + 0.13], [X0 + 0.12, EY - OV * T - 0.42, ZF + 0.09], [X0 + 0.12, 1.05, ZF + 0.09], [X0 + 0.12, 0.95, ZF + 0.18]], 0.036, 10);
  // bargeboards
  const barge = (cx: number, z: number, half: number, yTop: number, t: number, w: number, flip = 1) => { for (const s of [-1, 1]) { k.mat(L.paint, TRIM, { weather: 2, vary: 0.02 }).beam([cx, yTop, z], [cx + s * half, yTop - half * t, z], 0.045, w, { b: 0.008 }); k.beam([cx, yTop + w * 0.55, z + 0.02 * flip], [cx + s * half, yTop + w * 0.55 - half * t, z + 0.02 * flip], 0.07, 0.03, { b: 0.006 }); } };
  verge(k, WC, 2.2 + OV, WY + 0.075, T, WZ - 0.05, WZ + 0.34);
  barge(WC, WZ + 0.33, 2.2 + OV - 0.02, WY + 0.0, T, 0.2);
  k.mat(L.paint, TRIM, { weather: 2 }).box(0.09, 0.62, 0.09, WC, WY + 0.02, WZ + 0.33, { b: 0.012 }); k.lathe([[0.001, 0], [0.05, 0], [0.028, 0.04], [0.055, 0.1], [0.035, 0.16], [0.001, 0.24]], 12, WC, WY + 0.32, WZ + 0.33); k.lathe([[0.001, 0.1], [0.045, 0.09], [0.05, 0.05], [0.03, 0], [0.001, 0]].reverse() as [number, number][], 10, WC, WY - 0.38, WZ + 0.33);
  for (const s of [-1, 1]) { k.push(s * (X1 + 0.31), 0, RZ, (s * Math.PI) / 2); verge(k, 0, 3.3 + OV, RY + 0.075, T, -0.36, 0); barge(0, 0, 3.3 + OV - 0.02, RY - 0.02, T, 0.2); k.pop(); }

  // ---- dormers
  for (const c of DORM) dormer(k, gl, c);

  // ---- chimneys
  chimney(k, -7.12, -0.3, 0.72, 0.9, 4.3, 7.95, 2);
  k.mat(L.brick, 0xffffff, { weather: 5, vary: 0.02 });
  k.push(-7.3, 0, -0.3); k.box(0.68, 3.5, 1.8, 0, 1.75, 0, { g: 'x', uv: 'local' }); k.box(0.66, 0.9, 1.8, 0, 3.95, 0, { g: 'x', uv: 'local', top: [0.94, 0.52], b: 0 }); k.pop();
  chimney(k, 5.35, -1.5, 0.62, 0.62, 5.2, 7.35, 1);

  porch(k, pl);
  door(k, gl);

  // ---- water butt, log pile, pots
  k.push(X0 + 0.12, 0, ZF + 0.42); k.mat(L.wood, 0x9b8567, { weather: 5 });
  k.lathe([[0.001, 0.02], [0.25, 0.02], [0.29, 0.25], [0.305, 0.45], [0.29, 0.68], [0.255, 0.92], [0.235, 0.92], [0.24, 0.8], [0.001, 0.8]], 18); k.mat(L.metal, 0x4b4a46, { metal: 0.7, weather: 4 }); for (const [y, r] of [[0.14, 0.276], [0.36, 0.304], [0.62, 0.302], [0.84, 0.272]]) k.lathe([[r, y], [r + 0.006, y + 0.004], [r + 0.004, y + 0.04], [r - 0.004, y + 0.044]], 18); k.pop();

  k.pop();
  pl.ao = 1; garden(k, pl);
}

function soldier(k: Kit, cx: number, y: number, w: number) {
  const n = Math.round(w / 0.078); k.mat(L.tile, 0xa04c30, { weather: 3, vary: 0.16 });
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; k.box(w / n - 0.011, 0.22, 0.05, cx + t * w * 1.02, y + 0.115 + 0.03 * (1 - 4 * t * t), 0.005, { r: [0, 0, -t * 0.42], b: 0.006 }); }
  k.mat(L.plaster, 0xd8cbb0, { weather: 3 }).box(w, 0.2, 0.024, cx, y + 0.12, 0.004, { b: 0 });
}
function brace(k: Kit, x0: number, y0: number, x1: number, y1: number, w: number) {
  const n = 6; for (let i = 0; i < n; i++) { const f = (t: number): V3 => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * (t + 0.28 * Math.sin(t * Math.PI)), 0.02]; k.beam(f(i / n), f((i + 1.08) / n), w, 0.055, { b: 0.006 }); }
}
function trough(k: Kit, pl: Plants, cx: number, y: number, z: number, w: number) {
  k.mat(L.wood, 0x9a8266, { weather: 3 }); k.box(w, 0.16, 0.02, 0, -0.17, 0.33); k.box(w, 0.16, 0.02, 0, -0.17, 0.13); for (const s of [-1, 1]) { k.box(0.02, 0.16, 0.2, s * (w / 2 - 0.01), -0.17, 0.23); k.mat(L.metal, 0x24231f, { metal: 0.5, weather: 1 }); k.beam([s * w * 0.36, -0.42, 0.02], [s * w * 0.36, -0.26, 0.3], 0.02, 0.02); k.box(0.02, 0.014, 0.33, s * w * 0.36, -0.258, 0.17); k.mat(L.wood, 0x9a8266, { weather: 3 }); }
  k.mat(L.dirt, 0xffffff, { weather: 0 }).box(w - 0.04, 0.02, 0.19, 0, -0.11, 0.23, { b: 0 });
  const col = [0xd8402f, 0xe8607c, 0xf3ebe4, 0xd8402f, 0xc93a5a], wx = COTTAGE.x + cx, wz = COTTAGE.z + z + 0.23;
  for (let i = 0; i < Math.round(w / 0.2); i++) pl.geranium(wx - w / 2 + 0.12 + i * 0.2, y - 0.11, wz + (i % 2 ? 0.02 : -0.02), 0.11, col[(i * 2 + Math.round(cx * 3 + 90)) % col.length], 3);
}
function chimney(k: Kit, x: number, z: number, w: number, d: number, y0: number, y1: number, pots: number) {
  k.push(x, 0, z); k.mat(L.brick, 0xf2ddd0, { weather: 4, vary: 0.02 }); const h = y1 - y0;
  k.box(w, h, d, 0, y0 + h / 2, 0, { g: 'x', uv: 'local' });
  const course = (y: number, o: number, t = 0.075) => k.box(w + o * 2, t, d + o * 2, 0, y, 0, { g: 'x', uv: 'local', b: 0.008 });
  course(y1 - 0.62, 0.03); course(y1 - 0.18, 0.035); course(y1 - 0.105, 0.07); course(y1 - 0.03, 0.10);
  k.mat(L.plaster, 0xb8ab95, { weather: 6 }).box(w + 0.1, 0.1, d + 0.1, 0, y1 + 0.05, 0, { top: [0.72, 0.72], b: 0.02 });
  for (let i = 0; i < pots; i++) { const pz = pots > 1 ? (i - 0.5) * d * 0.46 : 0; k.mat(L.tile, i ? 0xc07048 : 0xb5623c, { weather: 3 }).lathe([[0.13, 0], [0.12, 0.05], [0.105, 0.36 + i * 0.08], [0.13, 0.40 + i * 0.08], [0.13, 0.45 + i * 0.08], [0.10, 0.46 + i * 0.08], [0.085, 0.40], [0.08, 0.1]], 16, 0, y1 + 0.07, pz); }
  k.pop();
}
function dormer(k: Kit, gl: Kit, c: number) {
  const y0 = mainY(DZ) - 0.12;
  k.push(c, 0, DZ); k.mat(L.plaster, CREAM, { weather: 2, vary: 0 }); k.ao = 0.92;
  const h: Hole = { x0: -0.5, y0: 3.42, x1: 0.5, y1: 4.2 }; wall(k, -DW, y0, DW, DE, [h], 0.12, 0.5); gable(k, 0, DW, DE, DR - 0.02); k.ao = 1;
  k.mat(L.wood, OAK, { weather: 3 }); for (const s of [-1, 1]) k.box(0.1, DE - y0, 0.08, s * (DW - 0.04), (DE + y0) / 2, 0.01); k.box(DW * 2 + 0.06, 0.1, 0.09, 0, DE + 0.02, 0.015);
  k.push(0, h.y0, 0); windowUnit(k, gl, 1, 0.78, { rows: 2, curtain: 0xefe2cc, glow: 0.13 }); k.pop();
  k.mat(L.metal, 0x8a8d8c, { metal: 0.4, weather: 5, rough: 1.4 }).box(DW * 2 + 0.24, 0.02, 0.3, 0, y0 + 0.03, 0.12, { r: [Math.atan(T), 0, 0] }); k.pop();
  k.mat(L.plaster, CREAM, { weather: 3, vary: 0 });
  const zb = ZF - (DE - EY) / T;
  for (const s of [-1, 1]) { const x = c + s * DW, a = k.v(x, y0, DZ, s, 0, 0, 0, 0, 0.8), b = k.v(x, DE, DZ, s, 0, 0, 0, 1, 0.8), d = k.v(x, DE, zb - 0.1, s, 0, 0, 1, 1, 0.6); if (s > 0) k.tri(a, d, b); else k.tri(a, b, d); }
  const q = Math.hypot(1, DT), ov = 0.17, z0 = ZF - (DR - EY) / T - 0.1, len = DZ + 0.24 - z0, keep = (p: V3) => p[1] > mainY(p[2]) + 0.08;
  tiledSlope(k, [c - DW - ov, DE - ov * DT + 0.08, z0], [0, 0, 1], [1 / q, DT / q, 0], len, (DW + ov) * q, { keep }); tiledSlope(k, [c + DW + ov, DE - ov * DT + 0.08, DZ + 0.24], [0, 0, -1], [-1 / q, DT / q, 0], len, (DW + ov) * q, { keep });
  ridge(k, [c, DR + 0.1, DZ + 0.22], [c, DR + 0.1, z0 + 0.1], 0.1);
  verge(k, c, DW + ov, DR + 0.045, DT, DZ - 0.05, DZ + 0.22);
  k.mat(L.paint, TRIM, { weather: 2 }); for (const s of [-1, 1]) k.beam([c, DR + 0.01, DZ + 0.21], [c + s * (DW + ov), DE - ov * DT + 0.01, DZ + 0.21], 0.035, 0.13, { b: 0.006 });
}
function porch(k: Kit, pl: Plants) {
  const zf = ZF + 1.18, e = 2.28, t = 0.98, hw = 1.12, ry = e + hw * t, q = Math.hypot(1, t), ov = 0.2;
  // flagged floor and step
  k.mat(L.stone, STONE, { weather: 5 }); k.box(2.5, 0.15, 1.42, 0, 0.075, ZF + 0.72, { b: 0.02 }); k.box(1.7, 0.08, 0.42, 0, 0.035, ZF + 1.62, { b: 0.02 });
  k.mat(L.plain, 0x8a7350, { weather: 1 }).box(0.8, 0.02, 0.45, 0, 0.16, ZF + 0.4, { b: 0.006 });
  k.mat(L.wood, OAK, { weather: 3 });
  for (const s of [-1, 1]) {
    k.mat(L.stone, STONE, { weather: 5 }).box(0.24, 0.14, 0.24, s * hw, 0.2, zf, { top: [0.8, 0.8], b: 0.012 }); k.mat(L.wood, OAK, { weather: 3 });
    k.box(0.13, e - 0.27, 0.13, s * hw, 0.27 + (e - 0.27) / 2, zf, { b: 0.014 }); k.box(0.12, 0.13, zf - ZF + 0.1, s * hw, e, (ZF + zf) / 2, { b: 0.012 });
    for (let i = 0; i < 5; i++) { const f = (u: number): V3 => [s * (hw - 0.06 - 0.42 * u), e - 0.5 + 0.44 * Math.sin((u * Math.PI) / 2), zf]; k.beam(f(i / 5), f((i + 1.1) / 5), 0.07, 0.08); }
    for (let i = 0; i < 4; i++) k.box(0.03, 0.62, 0.03, s * hw, 0.56, ZF + 0.2 + i * 0.24); k.box(0.055, 0.05, 1.05, s * hw, 0.88, ZF + 0.58);
  }
  k.box(hw * 2 + 0.3, 0.14, 0.13, 0, e + 0.02, zf, { b: 0.014 }); k.box(0.1, ry - e - 0.05, 0.08, 0, (ry + e) / 2, zf); for (const s of [-1, 1]) k.beam([s * 0.62, e + 0.05, zf], [s * 0.1, e + 0.5, zf], 0.08, 0.07);
  const O = 0.09, z0 = ZF - (ry - EY) / T - 0.15, len = zf + 0.28 - z0, keep = (p: V3) => p[2] > ZF + OV + 0.02 || p[1] > mainY(p[2]) + 0.08;
  tiledSlope(k, [-hw - ov, e - ov * t + O, z0], [0, 0, 1], [1 / q, t / q, 0], len, (hw + ov) * q, { keep }); tiledSlope(k, [hw + ov, e - ov * t + O, zf + 0.28], [0, 0, -1], [-1 / q, t / q, 0], len, (hw + ov) * q, { keep });
  ridge(k, [0, ry + O + 0.02, zf + 0.26], [0, ry + O + 0.02, z0], 0.1);
  k.mat(L.wood, 0xb09c80, { weather: 1 }); k.ao = 0.55; for (const s of [-1, 1]) k.sheet(3, 1, (u, v) => [s * (hw + ov) * v, ry + 0.045 - v * (hw + ov) * t, ZF + u * (len + z0 - ZF)], { two: true }); k.ao = 1;
  k.mat(L.paint, TRIM, { weather: 2 }); for (const s of [-1, 1]) k.beam([0, ry + 0.0, zf + 0.25], [s * (hw + ov), e - ov * t + 0.0, zf + 0.25], 0.035, 0.15, { b: 0.007 });
  k.push(0.78, 1.72, ZF + 0.13); lantern(k, 0, -0.1, 0.02, 1.05); k.mat(L.metal, 0x23221f, { metal: 0.6, weather: 1 }).tube([[0, 0.0, -0.13], [0, 0.26, -0.12], [0, 0.33, -0.05], [0, 0.3, 0.02], [0, 0.2, 0.02]], 0.011, 6); k.pop();
  // pots by the step
  for (const s of [-1, 1]) { const x = s * 1.52, z = ZF + 1.42; k.mat(L.tile, 0xb8694a, { weather: 5 }).lathe([[0.001, 0], [0.15, 0], [0.2, 0.3], [0.225, 0.3], [0.23, 0.36], [0.195, 0.37], [0.19, 0.32], [0.001, 0.32]], 18, x, 0, z); k.mat(L.leafy, 0xffffff, { weather: 0 }).rock(0.23, 0.24, 0.23, x, 0.6, z, { det: 3, rough: 0.05, sq: 0 }); pl.bushy(COTTAGE.x + x, COTTAGE.z + z, 0.27, 0.56, 330, [GREEN.deep, GREEN.mid], 0.034, 0.34, { sway: 0.02 }); }
  // boots and a milk churn
  k.mat(L.plain, 0x35503c, { rough: 0.6, weather: 2 }); for (const x of [-0.92, -0.78]) { k.lathe([[0.001, 0], [0.05, 0], [0.048, 0.1], [0.055, 0.32], [0.05, 0.32], [0.045, 0.2]], 10, x, 0.155, ZF + 0.2); k.rock(0.047, 0.045, 0.11, x, 0.19, ZF + 0.27, { det: 2, rough: 0.05 }); }
}
function door(k: Kit, gl: Kit) {
  k.push(0, 0.16, ZF - 0.1); k.mat(L.wood, OAK, { weather: 3 }); for (const s of [-1, 1]) k.box(0.08, 2.08, 0.12, s * 0.48, 1.04, 0.02); k.box(1.2, 0.13, 0.16, 0, 2.1, 0.06, { b: 0.012 });
  k.mat(L.paint, SAGE, { weather: 2, vary: 0.05 }); for (let i = 0; i < 6; i++) { const x = -0.44 + (i + 0.5) * 0.1467; if (i > 0 && i < 5) { k.box(0.142, 1.18, 0.045, x, 0.59, 0, { b: 0.007 }); k.box(0.142, 0.2, 0.045, x, 1.93, 0, { b: 0.007 }); } else k.box(0.142, 2.03, 0.045, x, 1.015, 0, { b: 0.007 }); }
  k.box(0.6, 0.05, 0.05, 0, 1.2, 0.006); k.box(0.6, 0.05, 0.05, 0, 1.81, 0.006); k.box(0.03, 0.62, 0.035, 0, 1.5, 0); k.box(0.6, 0.026, 0.035, 0, 1.5, 0);
  k.mat(L.plain, 0x6a4a28, { glow: 0.24, weather: 0 }).box(0.6, 0.64, 0.01, 0, 1.5, -0.03, { b: 0 });
  gl.m.copy(k.m); gl.quad(gl.v(-0.3, 1.2, -0.005, 0, 0, 1, 0, 0), gl.v(0.3, 1.2, -0.005, 0, 0, 1, 1, 0), gl.v(0.3, 1.8, -0.005, 0, 0, 1, 1, 1), gl.v(-0.3, 1.8, -0.005, 0, 0, 1, 0, 1));
  k.mat(L.metal, 0x24231f, { metal: 0.6, weather: 1 }); for (const y of [0.3, 1.02]) { k.box(0.62, 0.045, 0.008, -0.12, y, 0.028, { b: 0.003 }); k.cyl([-0.44, y - 0.04, 0.03], [-0.44, y + 0.04, 0.03], 0.012, 0.012, 8); }
  k.mat(L.metal, 0xc9a25a, { metal: 0.9, weather: 0, rough: 0.6 }); k.cyl([0.36, 0.98, 0.02], [0.36, 0.98, 0.07], 0.012); k.rock(0.03, 0.03, 0.03, 0.36, 0.98, 0.085, { det: 2, rough: 0, sq: 0 }); k.box(0.16, 0.04, 0.008, 0, 0.72, 0.026); k.lathe([[0.001, 0], [0.03, 0.004], [0.03, 0.012], [0.001, 0.016]], 12, 0, 1.96, 0.02);
  k.pop();
}

/** Borders in front of the house, climbing roses and the flagged walk. */
function garden(k: Kit, pl: Plants) {
  const ox = COTTAGE.x, oz = COTTAGE.z, r = k.rnd;
  const beds = [{ x0: -6.7, x1: -1.45, z0: ZF + 0.08, z1: ZF + 1.32 }, { x0: 1.45, x1: 6.75, z0: WZ + 0.08, z1: WZ + 1.12 }];
  for (const b of beds) {
    k.push(ox, 0, oz); k.mat(L.dirt, 0xc9b8a8, { weather: 0 }).sheet(26, 7, (u, v) => { const e = Math.min(u * 6, (1 - u) * 6, (1 - v) * 3, 1); return [b.x0 + (b.x1 - b.x0) * u, -0.03 + 0.15 * Math.max(0, e) + 0.02 * Math.sin(u * 40 + v * 9), b.z1 - (b.z1 - b.z0) * v]; });
    for (let x = b.x0; x < b.x1; x += 0.27) { k.mat(L.stone, [0xe8dcc4, 0xd8cdb8, 0xf4ead6][Math.floor(r() * 3)], { weather: 7 }).rock(0.15, 0.085, 0.1, x + r() * 0.04, 0.05, b.z1 + 0.02 + (r() - 0.5) * 0.04, { det: 1, sq: 0.6, ry: (r() - 0.5) * 0.4 }); }
    for (const x of [b.x0 - 0.02, b.x1 + 0.02]) for (let z = b.z0 + 0.1; z < b.z1; z += 0.27) k.mat(L.stone, 0xe8dcc4, { weather: 7 }).rock(0.1, 0.085, 0.15, x, 0.05, z, { det: 1, sq: 0.6 });
    k.pop();
    const W = b.x1 - b.x0, at = (t: number, d: number): [number, number] => [ox + b.x0 + 0.25 + (W - 0.5) * t, oz + b.z0 + (b.z1 - b.z0) * d];
    const tall = [0xe7a0b4, 0xf0d9c8, 0xb23a5c, 0xe98fa8, 0xf3e3a6], sp = [0x6f79c9, 0xb06fb4, 0xe2c6e0, 0x5867bd];
    for (let i = 0; i < 13; i++) { const [x, z] = at((i + 0.3 + r() * 0.4) / 13, 0.16 + r() * 0.12), win = (x - ox > -5.95 && x - ox < -4.2) || (x - ox > -3.45 && x - ox < -1.7) || (x - ox > 3.1 && x - ox < 5.3); if (i % 3 === 0 && !win) pl.hollyhock(x, z, 1.55 + r() * 0.65, tall[Math.floor(r() * 5)], 0.1); else pl.spire(x, z, win ? 0.62 + r() * 0.15 : 0.95 + r() * 0.3, sp[Math.floor(r() * 4)], 0.1); }
    for (let i = 0; i < 12; i++) { const [x, z] = at((i + 0.5) / 12 + (r() - 0.5) * 0.04, 0.48 + r() * 0.1), t = Math.floor(r() * 3); if (t === 0) pl.roseBush(x, z, 0.85, [0xe58aa0, 0xf4e2d4, 0xc53b50][Math.floor(r() * 3)], 0.1); else if (t === 1) pl.lavender(x, z, 1.25, 0.1); else pl.daisies(x, z, 1.35, 0xf6f3e8, 0xe0a821, 0.1); }
    for (let i = 0; i < 16; i++) { const [x, z] = at((i + 0.5) / 16, 0.78 + r() * 0.08), t = r(); if (t < 0.36) pl.lavender(x, z, 0.8, 0.09); else if (t < 0.6) pl.hosta(x, z, 0.95, r() < 0.5 ? GREEN.fresh : 0x6d9468, 0.08); else pl.carpet(x, z + 0.05, 0.24, [0x9a8fe0, 0xf2f0fa, 0xe8b4d0][Math.floor(r() * 3)], 0.07); }
  }
  // climbing rose: trunk beside the porch, then over the porch roof and along the eaves
  k.push(ox, 0, oz); k.mat(L.bark, 0xd8c8b0, { weather: 3 });
  const stem = (p: V3[], w: number) => k.tube(p, t => w * (1 - 0.7 * t), 6);
  stem([[1.42, 0, ZF + 0.22], [1.36, 0.6, ZF + 0.12], [1.5, 1.3, ZF + 0.1], [1.3, 1.95, ZF + 0.3], [1.2, 2.35, ZF + 0.9]], 0.03); stem([[1.45, 0, ZF + 0.2], [1.62, 0.8, ZF + 0.08], [1.55, 1.7, ZF + 0.08], [1.75, 2.35, ZF + 0.1]], 0.024);
  stem([[-1.3, 0, ZF + 0.2], [-1.24, 0.9, ZF + 0.9], [-1.18, 1.7, ZF + 1.1], [-1.2, 2.2, ZF + 1.05]], 0.018); k.pop();
  const cols = [GREEN.mid, GREEN.deep, GREEN.fresh, 0x4a6e30], pink = [0xf0a3b4, 0xf5c4cb, 0xe8879f, 0xfae6df];
  const W = (x: number, y: number, z: number): V3 => [ox + x, y, oz + z];
  const wallPatch = (cx: number, cy: number, rx: number, ry: number, z: number) => () => { const a = r() * 6.283, q = Math.pow(r(), 0.6); return { p: W(cx + Math.cos(a) * q * rx, Math.max(0.1, cy + Math.sin(a) * q * ry), z), n: [0, 0, 1] as V3 }; };
  pl.climber(900, 40, wallPatch(1.52, 1.35, 0.44, 1.3, ZF + 0.02), cols, pink);
  const roofPatch = (s: number, n: number) => () => { const u = Math.pow(r(), 1.2), zz = r(); const x = s * (1.36 - u * 0.95 * (0.6 + 0.4 * Math.sin(zz * 5))), y = 2.28 + 1.12 * 0.98 - Math.abs(x) * 0.98 + 0.13; void n; return { p: W(x, y, ZF + 0.35 + zz * 1.02), n: [s * 0.7, 0.71, 0.1] as V3 }; };
  pl.climber(820, 52, roofPatch(1, 0), cols, pink); pl.climber(420, 24, roofPatch(-1, 0), cols, pink);
  pl.climber(620, 34, () => { const t = r(); return { p: W(-1.36 + (r() - 0.5) * 0.2 + 0.1 * Math.sin(t * 7), 0.15 + t * 2.1, ZF + 1.08 + (r() - 0.5) * 0.22), n: [-0.5, 0.1, 0.86] }; }, cols, pink);
  pl.climber(420, 28, () => { const t = r(); return { p: W(-1.3 + t * 2.7, 2.42 + 0.04 * Math.sin(t * 20) + (r() - 0.5) * 0.12, ZF + 1.26), n: [0, 0.2, 1] }; }, cols, pink);
  // creeper round the wing window, on the brick
  k.push(ox, 0, oz); k.mat(L.bark, 0xc8b8a0, { weather: 3 }); stem([[6.55, 0, WZ + 0.12], [6.32, 0.9, WZ + 0.05], [6.2, 2.0, WZ + 0.05], [5.9, 2.7, WZ + 0.1], [5.0, 2.86, WZ + 0.1]], 0.03); k.pop();
  const vine = [0x4f7a34, 0x3f6a2c, 0x6b8f3c, 0x86903c];
  pl.climber(1150, 0, () => { const t = r(); if (t < 0.6) { const y = r() * 3.0, w = 0.36 + 0.3 * Math.sin(y * 2.1 + 1); return { p: W(6.42 - Math.pow(r(), 1.3) * w, y, WZ + 0.03), n: [0, 0, 1] }; } const u = r(); return { p: W(6.3 - u * 2.6, 2.74 + (r() - 0.5) * 0.4 * (1 - u * 0.75), WZ + 0.1), n: [0, 0.1, 1] }; }, vine, pink, 0.072);
  pl.climber(300, 0, () => ({ p: W(6.44, r() * 2.9, WZ - r() * 0.6), n: [1, 0, 0] }), vine, pink, 0.072);
}
