/** Cảng Băng: a small port in the lee of the headland. Two gates, an office, stacks of containers, two cranes, one ship, ice for the fishing boats. u east to the sea, v south. */
import { SEA_Y } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { Grid, way, type Rect } from './grid.ts';
import { Quarter, type Mix } from './quarter.ts';
import { BOX, SLAB } from './sizes.ts';
import { SOLIDS } from './solids.ts';

const { PI } = Math, H = PI / 2, F = 6.25;
/** Quay edge, its ends, and the fence line on the land side. */
export const EDGE = 96, Q0 = -24, Q1 = 88, FENCE = -2, WEST_GATE = 43, NORTH_GATE = -50;
export const PIER: Rect = [EDGE - SLAB.d, Q0, EDGE, Q1];
export const GRID = new Grid('docks', 'P. Cảng Băng', {
  ways: [way('p1', 'Bến Băng', 'u', WEST_GATE, -11, 40), way('p2', 'Mỏ Neo', 'v', 34, NORTH_GATE, WEST_GATE), way('p3', 'Hải Đăng', 'u', NORTH_GATE, -98, 62), way('p4', 'Cánh Buồm', 'v', -20, NORTH_GATE, 37)],
  parts: [{ u0: FENCE - 2, v0: -89, u1: 73, v1: Q0 }, { u0: FENCE - 2, v0: Q0 - 1, u1: PIER[0] + 0.3, v1: 89 }, { u0: -62, v0: -70, u1: -3, v1: -30 }, { u0: -40, v0: -31, u1: -3, v1: 15 }, { u0: -30, v0: 14, u1: -3, v1: 52 }, { u0: -100, v0: -59, u1: -60, v1: -41 }], piers: [PIER] });
export const DOCKS = new Quarter(GRID, 113, SOLIDS); const q = DOCKS;
q.keep(FENCE - 2, -89, 73, 89);
{ const mix: Mix = { shops: 0.8, low: 0.6, near: 0.85, firms: ['cơm tấm', 'hủ tiếu', 'cà phê', 'tạp hóa', 'điện nước', 'sửa xe', 'phở', 'bánh mì', 'in ấn', 'giặt ủi'] }; q.rowV(-20 - F, NORTH_GATE + F, 14, 1, mix); q.rowU(NORTH_GATE - F, -61, -5, 1, mix); q.rowU(NORTH_GATE + F, -61, -39, -1, mix); }
// ---- the quay, what lies at it and works on it
for (let v = Q0 + SLAB.w / 2, i = 0; v < Q1; v += SLAB.w, i++) q.put(`cầu cảng ${i === 0 ? 1 : v + SLAB.w > Q1 ? 2 : 0}`, EDGE, v, H, { y: GRID.l.y + 0.222 }); q.put('tàu hàng', EDGE + 7.2, 18, H, { y: SEA_Y }); q.put('cầu thang tàu', EDGE - 0.6, 44.4, 0); q.put('cẩu 0', EDGE - 2.5, 25, H); q.put('cẩu 1', EDGE - 2.5, -1, H); for (const v of [-14, 12, 38, 64]) q.thing('lamp', 74.4, v, H, 0.16); q.put('vạch cảng', 71, 6, H);
q.put('ghe xanh', 66, Q1 + 2.6, 0, { y: SEA_Y }); q.put('tàu mực', 82, Q1 + 3.2, PI, { y: SEA_Y }); q.put('ghe lục', EDGE + 2.6, 76, H, { y: SEA_Y });
// ---- the stacks: a column of boxes is one thing to walk round
{
  const R = rng(41), stack = (u: number, v: number, r: number, n: number) => { const c = Math.floor(R() * 6); for (let i = 0; i < n; i++) q.put(`công ${(c + i * (1 + Math.floor(R() * 3))) % 6}`, u, v, r + (R() < 0.5 ? PI : 0), { up: 0.01 + i * BOX.h }); const [a, b] = r ? [BOX.w, BOX.l] : [BOX.l, BOX.w]; q.block(u - a / 2, v - b / 2, u + a / 2, v + b / 2); };
  for (const [g, v] of [-38, -19, 0, 19].entries()) for (let i = 0; i < 5; i++) for (const u of [8, 20.6]) { const n = [3, 4, 3, 2, 1][(i + g) % 5] - (u > 9 ? 1 : 0); if (n > 0) stack(u, v + i * 2.54, 0, n); }
  for (const [g, u] of [44.2, 57.4].entries()) for (let i = 0; i < 3; i++) for (const [j, v] of [-34, -20.8, -7.6, 5.6, 18.8].entries()) { const n = [3, 2, 4, 3, 2][(i + j + g * 2) % 5] - (i === 2 ? 1 : 0); stack(u + i * 2.54, v, H, n); }
}
// ---- office, ice, cold store, fences and gates
q.put('văn phòng cảng', 16, 50.4, PI); q.put('nhà máy đá', 50.6, 69.6, H); q.put('kho 0', 13, -58, 0); q.put('kho 2', 48, -58, 0); q.put('tượng cánh cụt', 48.6, WEST_GATE, -H); q.put('coi chừng', 40.4, 49, -H); q.put('coi chừng', 30, -42.4, -H); q.put('cờ cảng', 32.6, 51.6); q.put('bầy cánh cụt', 91.6, 58, -H); q.put('bầy cánh cụt', 52.4, 46.6, -H); q.put('bầy cánh cụt', 61.4, 84.4, -2);
{
  const run = (u: number, a: number, b: number, V: boolean, r: number) => { const n = Math.max(1, Math.round((b - a) / 8)); for (let i = 0; i < n; i++) { const s = a + ((b - a) * (i + 0.5)) / n; q.put('rào cảng', V ? u : s, V ? s : u, r, { s: [(b - a) / n / 8, 1, 1] }); } if (V) q.block(u - 0.06, a, u + 0.06, b); else q.block(a, u - 0.06, b, u + 0.06); };
  run(FENCE, -88, NORTH_GATE - 6.9, true, -H); run(FENCE, NORTH_GATE + 6.9, WEST_GATE - 6.9, true, -H); run(FENCE, WEST_GATE + 6.9, 88, true, -H); run(-88, FENCE, 72, false, PI); run(88, FENCE, PIER[0], false, 0); run(72, -88, Q0 + 0.4, true, H);
  for (const v of [WEST_GATE, NORTH_GATE]) { q.put('cổng cảng', FENCE, v, -H); q.put('chốt cảng', FENCE + 2, v + 4.95, PI); q.put('cần cảng', FENCE + 2.2, v - 3.7, H); }
}
q.put('xe tải 1', 58, 58.6, H); q.put('xe đá', 58.4, 74, 0.2); q.put('xe đá', 70, 84.2, 0.1); q.put('xe đá', 89, 80, H); q.put('xe tải 0', 6.4, -52 - F + 2.8, 0.02); q.put('xe tải 2', 70.6, 30, H); q.put('xe nâng', 53, 36, 0.4); q.put('xe nâng', 28.6, -58.6 + 1.6, 0.2); q.put('hàng 1', 24, -56.6, 0.1); q.put('hàng 0', 59.4, -56.7, 0); q.put('hàng 1', 36.4, -56.8, 0.2); q.put('hàng 0', 77, 50, 0.1); q.put('hàng 0', 77, 51.8, 0); q.put('hàng 1', 77.2, 53.6, -0.1);
q.bikeRow(8, 66, 0, 9); q.bikeRow(18, 66, 0, 8); q.put('ghế đá', 24, 72, PI); q.put('ghế đá', 14, 72, PI); for (const [i, u] of [4, 14, 24].entries()) q.thing(['me 1', 'dầu 1', 'me 3'][i], u, 77, i, 0.26);
for (const u of [8, 20.6]) for (const v of [81.5, 84.1]) { q.put(`công ${(Math.round(u) + Math.round(v)) % 6}`, u, v, 0, { up: 0.01 }); q.block(u - 6.1, v - 1.22, u + 6.1, v + 1.22); }
q.furnish({ lamps: true, trees: ['me 2', 'dầu 2'], bikes: 0.3, skip: [[FENCE - 9, 30, FENCE + 9, 56], [FENCE - 9, -64, FENCE + 9, -36], [38, -58, 75, -42], [30, 47, 60, 50]] }); q.sides();
