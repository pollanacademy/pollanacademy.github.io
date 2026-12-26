/** Khu Tây: an old low quarter between Đường Hàng Dừa and the academy. Tube houses with shops on the streets, lanes behind them, a ward market, a park and the community house. u east, v south. */
import { DISTRICTS } from '../island/plan.ts';
import { Grid, LANE, passes, way, type Rect } from './grid.ts';
import { Quarter, type Mix } from './quarter.ts';
import { STANDS } from './sizes.ts';
import { SOLIDS } from './solids.ts';

const { PI } = Math, H = PI / 2, l = DISTRICTS.find(d => d.id === 'homesW')!, W = -110, M = -20, E = 60, PITCH = 66, S = [-56, 10, 76, 142, 208] as const;
const palm = (u: number, v: number) => passes(l, 'palm', u, v), P0 = palm(104, -48), P1 = palm(-127, -122), OLD = passes(l, 'oldQuarter', 68, -185);
/** Lawns of the park; what lies between them is paved. */
export const LAWNS: Rect[] = [[-12, -58, 7, -41], [11, -57, 29, -41], [33, -52, 53, -41], [-12, -37, 7, -26], [44, -37, 53, -13], [24, -9, 53, 1.4]];
const lane = (id: string, n: number, at: number, a: number, b: number) => way(id, `Hẻm ${n}`, 'u', at, a, b, LANE);
export const GRID = new Grid('homesW', 'P. Khu Tây', {
  ways: [way('w1', 'Hoa Giấy', 'v', W, -118, S[4]), way('w2', 'Cây Bàng', 'v', M, -90, S[4]), way('w3', 'Hoa Cau', 'v', E, -66, S[4]), way('w4', 'Trạng Nguyên', 'u', S[0], W, M), way('w5', 'Bông Súng', 'u', S[1], W, E), way('w6', 'Me Tây', 'u', S[2], W, E), way('w7', 'Hoa Ngâu', 'u', S[3], W, E), way('w8', 'Cỏ May', 'u', S[4], W, E),
    lane('wa', 12, S[0] + 33, W, M), lane('wb', 28, S[1] + 33, W, M), lane('wc', 46, S[2] + 33, W, M), lane('wd', 47, S[2] + 33, M, E), lane('we', 64, S[3] + 33, W, M)],
  parts: [{ u0: -129, v0: -100, u1: -14, v1: S[4] + 18.6 }, { u0: -14, v0: -75, u1: 78.6, v1: S[4] + 18.6 }, { road: 'palm', s0: P0, s1: P1, reach: 23 }, { road: 'oldQuarter', s0: 4, s1: OLD, reach: 19.2 }], holes: LAWNS });
export const WEST = new Quarter(GRID, 71, SOLIDS); const q = WEST;
/** Street food: carts, and low tables to eat at. */
export const FOOD = [['xe hủ tiếu', 4, 19.3, PI], ['xe cơm tấm', 35, 19.3, PI], ['quầy nước mía', 12, 18.4, PI], ['quầy trái cây', 28, 18.4, PI], ['xe bánh mì', -12.6, 3.4, 0], ['quầy bánh tráng', 50, 3.6, 0]] as const, TABLES = [[2.6, 22.6], [5.6, 21.8], [34.4, 21.8], [37.4, 22.6], [46.6, 3.6]] as const;
/** Gates over the ends of the lanes. */
export const GATES: (readonly [id: string, a: string, b: string])[] = [];
q.keep(0, 14, 40, 56); q.keep(49.6, -80, 58, -71); /* a stop to look at the view */ q.keep(-16, 145, 56, 205); q.keep(-14, -76, 54, 4);
{
  const main: Mix = { shops: 0.95, low: 0.08, near: 0.85 }, street: Mix = { shops: 0.74, low: 0.34, near: 0.8 }, back: Mix = { shops: 0.07, low: 0.6, near: 0.5, gaps: 0.03 }, F = 6.25, K = LANE + 0.36;
  q.rowRoad('palm', P0, P1, 1, main); q.rowRoad('palm', P0, P1, -1, main); q.rowRoad('oldQuarter', 16, OLD, 1, street); q.rowRoad('oldQuarter', 16, OLD, -1, street);
  for (const v of S) for (const [a, b] of [[W, M], [M, E]] as const) { if (a === M && v === S[0]) continue; q.rowU(v - F, a + F, b - F, 1, street); q.rowU(v + F, a + F, b - F, -1, street); }
  for (const w of GRID.ways) if (w.half === LANE) { q.rowU(w.at - K, w.a + F, w.b - F, 1, back); q.rowU(w.at + K, w.a + F, w.b - F, -1, back); }
  for (const [u, f, v0] of [[W - F, 1, -110], [W + F, -1, -110], [M - F, 1, -80], [M + F, -1, 14], [E - F, 1, 14], [E + F, -1, -60]] as const) { q.rowV(u, v0, S[4] + 18, f, street); }
}
for (const w of GRID.ways) if (w.half === LANE) { const id = `cổng hẻm ${w.vi.slice(4)}`; GATES.push([id, w.vi.toUpperCase(), 'Khu phố văn hoá']); q.put(id, w.a + 5.9, w.at, H); q.put(id, w.b - 5.9, w.at, -H); }
// ---- the market: hall, stalls, food before it
{
  const u = 20, v = 36, r = PI, on = (id: string, x: number, z: number, t = 0) => q.put(id, u - x, v - z, r + t); q.put('chợ', u, v, r); for (const s of STANDS) on(`sạp ${s.goods}`, s.x, s.z, s.rot);
}
FOOD.forEach(([id, a, b, r]) => q.put(id, a, b, r)); TABLES.forEach(([a, b]) => q.put('bàn thấp', a, b)); for (const [a, b] of [[1.2, 20.4], [38.8, 20.4]]) q.put('dù', a, b);
q.bikeRow(12, 23.6, 0, 8); q.bikeRow(28, 23.6, 0, 8); for (const [a, b] of [[8, 20], [25, 19.6], [32, 20], [6, 52], [16, 51], [27, 52], [36, 51]]) q.thing(`me ${(a % 3) + 1}`, a, b, a, 0.26); q.thing('bins', 21, 55.6, PI); q.thing('delivery canh', 11, 49.6, H); q.block(9, 48.6, 13, 50.6); q.bikeRow(-0.2, 40, H, 7); q.bikeRow(40.2, 40, -H, 7);
// ---- the park: community house, playground, badminton, machines to exercise on
q.put('nhà văn hoá', 4, -9); q.put('cờ tổ quốc', -8.6, 1); q.put('bảng tin', 17.5, 0.6); q.put('thảm chơi', 20, -31); q.put('cầu trượt', 16.4, -30.4, H); q.put('xích đu', 24.4, -31.6, H); q.put('bập bênh', 20.6, -35, 0); q.put('thú nhún', 20, -28, 0.4); q.put('thú nhún', 22, -27.4, -0.3); q.put('sân cầu lông', 35.6, -32.4);
for (let i = 0; i < 6; i++) q.put(`máy tập ${(i % 3) + 1}`, 18.6 + i * 3.1, -18.6, i % 2 ? 0.2 : -0.1); for (const [a, b, r] of [[10.4, -33, H], [10.4, -29, H], [20, -23.2, PI], [31.4, -27.2, PI], [39.8, -27.2, PI], [20.4, -12.4, 0], [30, -12.4, 0]] as const) q.put('ghế đá', a, b, r);
q.put('bồn hoa 0', -4, 1.6); q.put('bồn hoa 1', 12, 1.6); q.put('bồn hoa 0', 48.5, -39.6); q.put('bồn hoa 1', 16, -40);
LAWNS.forEach(([a, b, c, d], i) => { const n = Math.max(1, Math.round((c - a) / 9)); for (let j = 0; j < n; j++) q.thing(`me ${(i + j) % 3 + 1}`, a + ((j + 0.5) * (c - a)) / n, (b + d) / 2 + (j % 2 ? 1.6 : -1.6), i + j * 2, 0.26, { s: [0.95, 0.95 + j * 0.06, 0.95] }); });
q.furnish({ skip: [[0, 9, 40, 20]], bikes: 0.42 }); q.laneBikes(0.24); q.sides();
