/** Khu Bắc: newer town houses, two blocks of flats, a supermarket with its car park, a clinic and a park, between the old quarter, the city and Đường Dấu Chân. u east, v south. */
import { DISTRICTS } from '../island/plan.ts';
import { CARS } from '../venues/draw.ts';
import { Grid, passes, way, type Rect } from './grid.ts';
import { Quarter, type Mix } from './quarter.ts';
import { SHELVES, TILLS } from './sizes.ts';
import { SOLIDS } from './solids.ts';

const { PI } = Math, H = PI / 2, l = DISTRICTS.find(d => d.id === 'homesN')!, W = -58, M = -4, A = -88, B = -40, C = 10;
const K0 = passes(l, 'keys', 41, -92), K1 = passes(l, 'keys', 118, 20), S0 = Math.min(K0, K1), S1 = Math.max(K0, K1), SEA = passes(l, 'seaEast', 4, -110);
export const LAWNS: Rect[] = [[-50, -32, -35.4, -19], [-50, -11, -35.4, 2], [-26.6, -11, -12, 2], [18.4, -78, 27.4, -50]];
export const GRID = new Grid('homesN', 'P. Khu Bắc', {
  ways: [way('n1', 'Hướng Dương', 'u', B, W, 56), way('n2', 'Đào Phai', 'u', A, W, 27), way('n5', 'Cúc Quỳ', 'u', C, W, 108), way('n3', 'Lan Rừng', 'v', W, A, C), way('n4', 'Mai Vàng', 'v', M, A, C)],
  parts: [{ u0: -76.8, v0: -106.8, u1: 0, v1: 16.9 }, { u0: -10, v0: -96, u1: 34, v1: 28.8 }, { u0: 25, v0: -46, u1: 46, v1: 37 }, { u0: 40, v0: -30, u1: 62, v1: 37 }, { u0: 56, v0: -12, u1: 80, v1: 37 }, { u0: 76, v0: 2, u1: 97, v1: 30 }, { road: 'keys', s0: S0, s1: S1, reach: 15 }], holes: LAWNS });
export const NORTH = new Quarter(GRID, 83, SOLIDS); const q = NORTH;
export const MART = { u: 22, v: -16 } as const, PLAY = { u: -19.4, v: -25.6 } as const, PAVILION = { u: -31, v: -15 } as const;
q.keep(3, -33, 41, 3.6); q.keep(-52, -34, -10, 4);
q.lot('chung cư', -35.6, B - 6.3, 0); q.lot('chung cư', 44, C + 6.4, PI); q.lot('clinic', 54, C - 6.4, 0);
{
  const town: Mix = { shops: 0.62, low: 0.1, near: 0.8, firms: ['nhà thuốc', 'trà sữa', 'tiện lợi', 'cà phê', 'giặt ủi', 'bánh mì', 'tiệm tóc', 'chè', 'thời trang', 'cây kiểng', 'bánh kem', 'mắt kính', 'quà tặng', 'đồ chơi', 'thú cưng', 'phở', 'sách', 'rèm', 'bông tươi', 'xe đạp'] }, home: Mix = { ...town, shops: 0.3 }, F = 6.25;
  q.rowU(A - F, W - F - 12, 14, 1, home); q.rowU(A + F, W + F, M - F, -1, home); q.rowU(B - F, W + F, M - F, 1, town); q.rowV(W - F, A - F, C + 5, 1, home); q.rowV(M + F, A + F, B - F, -1, town); q.rowV(M - F, A + F, B - F, 1, town); q.rowV(W + F, A + F, B - F, -1, home); q.rowU(A + F, M + F, 30, -1, home); q.rowU(B - F, M + F, 34, 1, town); q.rowU(C + F, M - 6, 96, -1, town);
}
// ---- the supermarket: shell, shelves, tills; trolleys and cars before it
{
  const { u, v } = MART, on = (id: string, x: number, z: number, t = 0) => q.put(id, u - x, v - z, PI + t); q.put('siêu thị', u, v, PI); for (const s of SHELVES) on(`${s.id} ${s.n}`, s.x, s.z, s.rot); for (const [i, x] of TILLS.entries()) on(`quầy tính tiền ${i % 2}`, x, -3.6);
  on('xe siêu thị', 12.6, 1.5); on('xe siêu thị', 14, 1.5); q.put('bãi xe', u, v - 9.6, PI); const cars = Object.keys(CARS).filter(c => !CARS[c].taxi); for (const [i, x] of [-12.6, -9.8, -7, 4.2, 9.8, 12.6].entries()) on(cars[i % cars.length], x, 13.2, H + (i % 2) * PI); q.bikeRow(u - 13.6, v - 4.1, 0, 9); q.put('bảng siêu thị', 1.2, -30.4, -H * 0.5);
}
// ---- the park
q.put('chòi', PAVILION.u, PAVILION.v); q.put('thảm chơi', PLAY.u, PLAY.v); q.put('cầu trượt', -23.4, -25, H); q.put('xích đu', -15, -26.4, H); q.put('bập bênh', -19.4, -29.6, 0); q.put('thú nhún', -19.8, -22.6, 0.3); q.put('thú nhún', -17.8, -22, -0.4);
for (let i = 0; i < 4; i++) q.put(`máy tập ${(i % 3) + 1}`, -33.4 + (i % 2) * 4.8, -31.4 + i * 2.4, i % 2 ? -H : H); for (const [a, b, r] of [[-30.9, -5.4, PI], [-44.6, -13.6, 0], [-39.4, -13.6, 0], [-44.6, -16.4, PI], [-20.6, -13.6, 0], [-15.6, -13.6, 0], [-19.4, -17.6, PI]] as const) q.put('ghế đá', a, b, r);
q.put('bồn hoa 0', -31, -1.6); q.put('bồn hoa 1', -31, 1.4); q.put('biển công viên', -31, 3.1); LAWNS.slice(0, 3).forEach(([a, b, c, d], i) => { for (let j = 0; j < 3; j++) q.thing(j === 1 ? 'dầu 1' : `me ${(i + j) % 3 + 1}`, a + 2.6 + j * 4.7, (b + d) / 2 + [-3.4, 3.2, -2.4][j], i + j * 2, 0.26, { s: [0.95, 0.9 + j * 0.05, 0.95] }); });
for (const [a, b] of [[43.6, -26], [49, -26.6], [47, -18.4]] as const) if (q.g.beyond(a, b) < -1) q.thing('me 2', a, b, a, 0.26);
for (const [i, v] of [-74, -66, -58, -52].entries()) q.thing(`me ${(i % 3) + 1}`, 21 + (i % 2) * 3.6, v, i, 0.26); q.put('ghế đá', 29.4, -62, H); q.put('ghế đá', 29.4, -70, H);
q.furnish({ lamps: true, trees: ['dầu 1', 'me 2', 'dầu 2', 'me 3'], bikes: 0.4 }); q.sides();
