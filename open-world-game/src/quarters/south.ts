/** Khu Nam: workshops, warehouses, the bus yard and rows of rented rooms between Đường Sân Vận Động and Đại lộ Cánh Cụt. u east, v south. */
import { DISTRICTS } from '../island/plan.ts';
import { Grid, LANE, passes, way, type Rect } from './grid.ts';
import { Quarter, type Mix } from './quarter.ts';
import { SOLIDS } from './solids.ts';

const { PI } = Math, H = PI / 2, l = DISTRICTS.find(d => d.id === 'homesS')!, W = -120, M = -20, E = 80, N = -64, S = 64, F = 6.25;
const at = (id: string, u0: number, v0: number, u1: number, v1: number) => { const a = passes(l, id, u0, v0), b = passes(l, id, u1, v1); return { s0: Math.min(a, b), s1: Math.max(a, b) }; };
export const LAWNS: Rect[] = [[92, -54, 112, -34], [120, -54, 160, -34], [92, 34, 124, 54]];
export const GRID = new Grid('homesS', 'P. Khu Nam', {
  ways: [way('s1', 'Thợ Rèn', 'u', 0, -187, 186), way('s2', 'Thợ Mộc', 'u', S, W, 161), way('s3', 'Con Thoi', 'u', N, W, 199), way('s4', 'Bánh Răng', 'v', W, N, S), way('s5', 'Tay Nghề', 'v', M, N, S), way('s6', 'Cờ Lê', 'v', E, N, S), way('sa', 'Hẻm 7', 'u', 20, W, M, LANE), way('sb', 'Hẻm 15', 'u', 44, W, M, LANE)],
  parts: [{ u0: W - 18.6, v0: N - 18.6, u1: E + 10, v1: S + 18.6 }, { u0: E, v0: N - 9, u1: 190, v1: -30 }, { u0: E, v0: -34, u1: 172, v1: 20 }, { u0: E, v0: 10, u1: 146, v1: S + 9 }, { u0: -178, v0: -9, u1: W - 10, v1: 9 }, { road: 'penguin', ...at('penguin', 203, -84, 148, 82), reach: 13 }], holes: LAWNS });
export const SOUTH = new Quarter(GRID, 97, SOLIDS); const q = SOUTH;
/** Gates over the ends of the lanes. */
export const GATES: readonly (readonly [string, string, string])[] = GRID.ways.filter(w => w.half === LANE).map(w => [`cổng hẻm ${w.vi.slice(4)}`, w.vi.toUpperCase(), 'Khu nhà trọ']);
/** Bus yard: its gate, middle of the roof. */
export const YARD = { u0: -112, u1: -29, v0: -55, v1: -7.4, gate: -42, shed: { u: -80, v: -46 } } as const;
q.keep(-114, -58, -26, -6); q.keep(-14, -58, 74, -6); q.keep(-114, 8, -26, 56); q.keep(-14, 6, 74, 58);
{
  const mix: Mix = { shops: 0.7, low: 0.55, near: 0.8, firms: ['sửa xe', 'điện nước', 'cơm tấm', 'tạp hóa', 'phở', 'hủ tiếu', 'cà phê', 'gạo', 'xe đạp', 'bánh mì', 'in ấn', 'rèm', 'giặt ủi', 'bánh xèo', 'điện thoại'] }, home: Mix = { ...mix, shops: 0.35 };
  for (const [a, b] of [[W, M], [M, E]] as const) { q.rowU(N - F, a + (a === W ? -12 : 4), b - (b === E ? -8 : 4), 1, mix); q.rowU(S + F, a + (a === W ? -12 : 4), b - (b === E ? -8 : 4), -1, home); } q.rowV(W - F, N - 5, -F, 1, mix); q.rowV(W - F, F, S + 5, 1, home); q.rowV(E + F, N + F, -F, -1, mix); q.rowV(E + F, F, 33, -1, mix);
  q.lot('petrol', 132, -6.4, 0); q.rowU(F, 104, 160, -1, home);
}
// ---- the bus yard: fence, gate with its booth, roof over the buses, office
{
  const { u0, u1, v0, v1, gate, shed } = YARD; for (let u = u0 + 10; u < u1; u += 20) for (let v = v0 + 10; v < v1 + 6; v += 20) q.put('nền bãi', Math.min(u, u1 - 10), Math.min(v, v1 - 10));
  const run = (a: number, b: number, f: (s: number) => [number, number, number]) => { const n = Math.max(1, Math.round((b - a) / 8)); for (let i = 0; i < n; i++) { const [u, v, r] = f(a + ((b - a) * (i + 0.5)) / n); q.put('rào bãi', u, v, r, { s: [(b - a) / n / 8, 1, 1] }); } };
  run(u0, gate - 6.4, s => [s, v1, 0]); run(gate + 6.4, u1, s => [s, v1, 0]); run(u0, u1, s => [s, v0, PI]); run(v0, v1, s => [u0, s, -H]); run(v0, v1, s => [u1, s, H]); q.block(u0, v1 - 0.06, gate - 6.4, v1 + 0.06); q.block(gate + 6.4, v1 - 0.06, u1, v1 + 0.06); q.block(u0, v0 - 0.06, u1, v0 + 0.06); q.block(u0 - 0.06, v0, u0 + 0.06, v1); q.block(u1 - 0.06, v0, u1 + 0.06, v1);
  q.put('cổng bến', gate, v1); q.put('chốt gác', gate + 4.6, v1 - 2.6, PI); q.put('cần chắn', gate - 5.2, v1 - 1.4); q.put('mái xe buýt', shed.u, shed.v); q.put('vạch bãi', shed.u, shed.v); for (const i of [0, 1, 3, 4, 6, 7, 8]) q.put(`buýt ${i % 3}`, shed.u - 18.9 + i * 4.2, shed.v + (i % 2) * 0.3, -H);
  q.put('buýt 2', -106.6, -24, -H); q.put('buýt 0', -102.2, -23.6, -H); q.put('buýt 1', -70, -20, 0.06); q.put('văn phòng bến', -40, -44); q.put('ghế đá', -47.4, -42.6, 0); q.put('ghế đá', -32.4, -42.6, 0); q.bikeRow(-39.6, -26, 0, 9); q.bikeRow(-39.6, -23.4, 0, 7); q.put('bàn thấp', -50, -38);
}
// ---- warehouses with their yard
for (const [i, u] of [1, 30, 59].entries()) { q.put(`kho ${i}`, u, -27.6); q.put(`hàng ${i % 2}`, u - 10.8, -25.6, 0.1); q.put(`hàng ${i % 2}`, u - 9.4, -25.8, -0.06); q.put(`hàng ${(i + 1) % 2}`, u + 10.9, -25.4, 0.2); }
for (const [u, v] of [[-3.4, -17], [16.6, -17], [36.6, -17], [56.6, -17], [63.6, -17]] as const) q.put('nền bãi', u, v); q.put('xe tải 0', 7.4, -21.8, H); q.put('xe tải 1', 23.6, -21.8, H); q.put('xe tải 2', 47, -13.4, 0.04); q.put('xe nâng', 66, -20.4, H); q.put('xe nâng', -5, -20.2, 0.5); q.put('hàng 1', 61.4, -14, 0); q.put('hàng 0', 63, -14.1, 0.1); q.put('hàng 1', 62.2, -12.6, 0.2);
// ---- workshops, back to back with a yard between
for (let i = 0; i < 8; i++) { q.put(`xưởng ${i}`, -7.6 + i * 10.6, F + 0.1, PI); q.put(`xưởng ${(i + 3) % 8}`, -7.6 + i * 10.6, S - F - 0.1, 0); } q.put('xe đỏ', 22.2, 11.2, H); q.put('xe bạc', -11.3, 51.2, -H); q.put('tháp nước', 29, 32);
// ---- rented rooms along two lanes
for (const [j, v] of [20, 44].entries()) for (const [i, u] of [-93, -47].entries()) for (const e of [1, -1]) q.put(`dãy trọ ${(i + j + (e > 0 ? 1 : 0)) % 3}`, u, v + e * (LANE + 1.95), e > 0 ? PI : 0);
for (const [u, v] of [[-104, 32], [-96, 32], [-86, 32], [-58, 32], [-48, 32], [-38, 32]] as const) q.put('dây phơi', u, v); for (const u of [-91, -53]) q.thing('me 2', u, 32, u, 0.26); for (const v of [16.2, 40.2, 47.8]) q.thing(`me ${(Math.round(v) % 3) + 1}`, -70, v, v, 0.26); q.put('xe cơm tấm', -70, 24.6, PI); q.put('bàn thấp', -72.4, 25.4); q.put('bàn thấp', -67.6, 25.6);
for (const w of GRID.ways) if (w.half === LANE) for (const [u, r] of [[w.a + 5.9, H], [w.b - 5.9, -H]]) q.put(`cổng hẻm ${w.vi.slice(4)}`, u, w.at, r);
LAWNS.forEach(([a, b, c, d], i) => { for (let j = 0; j < 5; j++) q.thing(j % 2 ? 'dầu 1' : `me ${(i + j) % 3 + 1}`, a + 3 + (j * (c - a - 6)) / 4, (b + d) / 2 + (j % 2 ? 5 : -5), i * 3 + j, 0.26); });
q.furnish({ trees: ['me 1', 'dầu 2', 'me 3'], bikes: 0.36 }); q.laneBikes(0.2); q.sides();
