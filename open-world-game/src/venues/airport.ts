/** Sân bay Cánh Cụt: what stands where. Data only, in the frame of the place: u along the runway to the east, v to the south; the town side is in the north. */
import { rng } from '../core/noise.ts';
import { CARS } from './draw.ts';
import { Site, type Pave } from './place.ts';
import { AIRLINES, SHAPE } from './planes.ts';

const { PI } = Math, E = PI / 2;
/** The hall: ends, glass to the town and to the apron; bays of 15 m; which of them have a door. */
export const HALL = { u0: -55, u1: 35, front: -60, back: -32, bay: 15, doors: [1, 4], floor: 0.2 } as const;
export const RUNWAY = { v: 70, half: 15, end: 300 } as const, GATE = { u: -72, v: -30 } as const, PARK = { u0: 48, u1: 150, v0: -62, v1: -34 } as const;
const car = [[0, 0, 2.2, 0.92, 1.5]], jet = [[0, 0, 21, 2, 6], [-1, 6.5, 2.6, 6, 6], [-1, -6.5, 2.6, 6, 6], [3.2, 5.75, 2.4, 1.2, 3], [3.2, -5.75, 2.4, 1.2, 3]], SOLID = {
  ...Object.fromEntries(Object.keys(CARS).map(id => [id, car])), 'máy bay cánh cụt': jet, 'máy bay sen hồng': jet, 'máy bay cò trắng': [[0, 0, 13, 1.45, 4], [0, 0, 1.6, 2.4, 4]],
  'rào sân bay': [[0, 0, 4, 0.1, 2.4]], 'thang cao': [[-2.6, 0, 2.6, 1.05, 3]], 'thang thấp': [[-1.5, 0, 1.5, 0.9, 1.5]], 'xe hành lý': [[-3.6, 0, 6, 0.8, 1.5]], 'xe nhiên liệu': [[0, 0, 4.4, 1.3, 3]], 'băng tải': [[0, 0, 3.4, 0.9, 1.6]], 'đài không lưu': [[0, 0, 9.2, 5.2, 8]], 'chốt gác': [[0, 0, 1.25, 1.25]], 'chắn mở': [[0, 0, 0.3, 0.3]], 'túi gió': [[0, 0, 0.12]],
  'quầy': [[0, 0.1, 1.35, 0.5, 1.1]], 'vách quầy': [[0, 0, 15, 0.2, 3.4]], 'ghế chờ': [[0, 0, 1.6, 0.4, 0.8]], 'cửa an ninh': [[-1.9, 0, 0.7, 1.3, 1.4], [1.05, 0, 0.16, 0.3, 2.2], [2.65, 0, 0.16, 0.3, 2.2]], 'quà lưu niệm': [[0, 0.5, 2.2, 0.35, 1.1], [0, -0.95, 2.2, 0.3, 2.4]], 'băng chuyền': [[0, 0, 4.6, 1.5, 0.8]], 'vali': [[0, 0, 0.3]], 'xe đẩy': [[0, 0, 0.5, 0.35, 1]], 'nhà ga cột': [[0, 0, 0.32]],
  cột: [[0, 0, 0.12]], 'cờ đỏ': [[0, 0, 0.42]], 'cờ xanh': [[0, 0, 0.42]], bồn: [[0, 0, 3, 0.8, 0.7]], 'dừa': [[0, 0, 0.24]], bins: [[0, 0, 0.8, 0.24, 0.9]], carport: [[-7.6, 0, 0.1], [-2.5, 0, 0.1], [2.5, 0, 0.1], [7.6, 0, 0.1], [0, 0, 7.3, 0.14, 1], [9.1, 0.6, 0.52, 0.32]], penguin: [[0, 0, 0.9]], 'cổng chào': [[-9.6, 0, 0.5, 0.5], [9.6, 0, 0.5, 0.5]], 'hướng dẫn': [[-1.6, -0.05, 0.08], [1.6, -0.05, 0.08]],
};
export const AIRPORT = new Site('airport', SOLID);
const { paves, lay, put, block } = { paves: AIRPORT.paves, lay: AIRPORT.lay.bind(AIRPORT), put: AIRPORT.put.bind(AIRPORT), block: AIRPORT.block.bind(AIRPORT) };
export const TAR = 0.05;
const P = (...p: Pave) => paves.push(p);
P(0, RUNWAY.v, RUNWAY.end, RUNWAY.half, TAR); P(0, 32, 292, 7, TAR); for (const u of [-284, 0, 284]) P(u, 40, 8, 15.5, TAR); P(-28, -1.75, 110, 27, TAR);
P(86, -79, 164, 13, TAR); P(238, -82, 18, 16, TAR); P(GATE.u, -47, 4, 20, TAR); P(99, -48, 51, 14, TAR); for (const u of [60, 140]) P(u, -64, 4, 3, TAR); P(180, -56, 12, 11, TAR);
P(-10, -48, 48.5, 18, HALL.floor); // hall with the walk in front of it
// ---- ground
lay('cỏ', 0, 0); for (let i = 0; i < 10; i++) lay(i % 9 ? 'đường băng' : 'đầu băng', -270 + i * 60, RUNWAY.v, i === 9 ? PI : 0); lay('số 08', -275, RUNWAY.v, 0); lay('số 26', 275, RUNWAY.v, PI); for (let i = 0; i < 9; i++) lay('đường lăn', -260 + i * 65, 32); for (const u of [-284, 0, 284]) lay('nối băng', u, 47); lay('sân đỗ', -28, -1.5); lay('sân trước', 86, -79); lay('bãi xe', 99, -48); lay('lối cổng', GATE.u, -47);
// ---- hall
const mid = (HALL.u0 + HALL.u1) / 2; for (let i = 0; i < 6; i++) { const u = HALL.u1 - (i + 0.5) * HALL.bay; lay((HALL.doors as readonly number[]).includes(i) ? 'nhà ga cửa' : i === 2 || i === 3 ? `nhà ga giữa ${i - 1}` : 'nhà ga', u, -46, PI); }
lay('đầu hồi', HALL.u1, -46, PI); lay('đầu hồi', HALL.u0, -46, PI, 0); AIRPORT.spots[AIRPORT.spots.length - 1].s = [-1, 1, 1]; lay('bảng hiệu', mid, -46, PI);
for (let i = 0; i <= 6; i++) { const p = AIRPORT.at(HALL.u1 - i * HALL.bay, -65.2); AIRPORT.walls.push({ t: 'c', x: p.x, z: p.z, r: 0.34, top: 8 }); }
{ // front wall with its two open doors, the other three sides closed
  let a: number = HALL.u0; for (const i of [...HALL.doors].reverse()) { const m = HALL.u1 - (i + 0.5) * HALL.bay; block(a, HALL.front - 0.1, m - 1.7, HALL.front + 0.1, 8); a = m + 1.7; } block(a, HALL.front - 0.1, HALL.u1, HALL.front + 0.1, 8);
  block(HALL.u0, HALL.back - 0.12, HALL.u1, HALL.back + 0.12, 7); for (const u of [HALL.u0, HALL.u1]) block(u - 0.15, HALL.front, u + 0.15, HALL.back, 9);
}
export const DESKS = Array.from({ length: 9 }, (_, i) => -36 + i * 3.4); put('vách quầy', -22.4, -40, PI); for (const u of DESKS) put('quầy', u, -44, PI);
put('bảng bay', -10, -52.5, PI); put('cửa an ninh', 6, -41, PI); put('cửa an ninh', 12, -41, PI); for (const v of [-55.5, -53, -50.5, -48]) for (const u of [16.5, 20.5, 24.5, 28.5]) if (!(v === -48 && u < 18)) put('ghế chờ', u, v, v % 5 ? PI : 0); put('băng chuyền', -47, -40.5, 0); put('quà lưu niệm', -50.5, -53.6, E);
export const BAGS: readonly (readonly [number, number, number])[] = [[-28.6, -47.2, 0.4], [-18.2, -47.4, 1.2], [18.5, -54.2, 0.2], [-13.4, -57.2, 2], [22.6, -51.8, 0.7], [-23, -63.4, 0.5], [20.9, -63.2, 2.2], [-8.3, -63.6, 0.1]]; BAGS.forEach(([u, v, r], i) => put(`vali ${1 + (i % 3)}`, u, v, r));
for (const [u, v, r] of [[-4.5, -63, 0.3], [-31.5, -63.6, 1.4], [4.2, -57.4, 0.1]]) put('xe đẩy', u, v, r); for (const u of [-46, 6.5]) put('bins', u, -61.1, PI);
// ---- drop-off, car park, taxis
for (const u of [-40, 26]) put('bồn', u, -78.5, 0, { y: AIRPORT.l.y + TAR + 0.12 }); put('penguin', -7, -78.5, PI, { y: AIRPORT.l.y + TAR + 0.14 }); for (const [u, id] of [[-15, 'cờ đỏ'], [1, 'cờ xanh']] as const) put(id, u, -78.5, 0, { y: AIRPORT.l.y + TAR + 0.12 });
for (const u of [84, 116, 178, 200]) put('bồn', u, -78.5, 0, { y: AIRPORT.l.y + TAR + 0.12 }); for (const u of [-50, -24, 14, 38, 72, 100, 130, 166, 190, 212]) put('cột', u, -78.5, u % 4 ? 0 : PI, { y: AIRPORT.l.y + TAR + 0.12 });
for (const u of [12.4, 18.2, 24, 29.8]) put(u < 20 ? 'taxi lục' : 'taxi vàng', u, -75.4, PI); lay('bến taxi', 34.6, -76.4, E, TAR + 0.12); lay('cổng chào', 214, -79, E, TAR); lay('hướng dẫn', 156, -93.6, E + 0.001, 0);
{ const R = rng(1062), ids = ['xe trắng', 'xe bạc', 'xe đỏ', 'xe trắng', 'xe đen', 'xe xanh', 'xe bạc']; let n = 0; for (const [v, a, b, r] of [[-59.2, 67, 133, -E], [-48, 67, 133, E], [-36.8, 53, 147, E]]) for (let u = a + 1.35; u < b; u += 2.7) if (R() < 0.52) put(ids[(n++ * 3) % 7], u, v, R() < 0.8 ? r : -r); }
put('carport', 180, -52, PI); lay('biển bãi xe', 66.2, -65.2, PI, 0);
// ---- apron
const Y = 0.05; export const STANDS = [['máy bay cánh cụt', -40, -5.4], ['máy bay sen hồng', 0, -5.4], ['máy bay cò trắng', 37, -8.8]] as const;
for (const [id, u, v] of STANDS) { const p = AIRLINES[id].prop ? SHAPE.prop : SHAPE.jet; put(id, u, v, E); put(AIRLINES[id].prop ? 'thang thấp' : 'thang cao', u - p.R - 0.02, v - (p.nose - p.R * 2.48), 0); }
put('xe hành lý', -32.4, 6, E); put('xe hành lý', 14, -23.4, 0); put('băng tải', -35.2, 0.5, PI); put('xe nhiên liệu', 13.5, 8, -0.3); put('xe nhiên liệu', -104, -20, 0); put('xe hành lý', -84, -22, 0); put('băng tải', -120, -20.5, 0.1); put('thang cao', -92, -8, 0);
for (const [u, v] of [[-40, -22.4], [-37.6, -21], [-42.4, -21], [0, -22.4], [2.4, -21], [-2.4, -21], [37, -22.4], [-59.4, 1.5], [-20.6, 1.5], [19.4, 1.5], [51.8, -4]]) put('chóp', u, v);
put('đài không lưu', -108, -50, PI); lay('túi gió', -190, 48); lay('túi gió', 190, 48); for (const u of [-130, -70, -20, 30, 78]) put('đèn sân', u, -28.4, 0, { y: AIRPORT.l.y }); put('chốt gác', -66.4, -33, PI, { y: AIRPORT.l.y }); put('chắn mở', -67.4, -30.6, 0, { y: AIRPORT.l.y });
// ---- fence, open at the service gate, where a guard stands
const run = (u0: number, v0: number, u1: number, v1: number) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / 8)); for (let i = 0; i < n; i++) lay('rào sân bay', u0 + ((u1 - u0) * (i + 0.5)) / n, v0 + ((v1 - v0) * (i + 0.5)) / n, Math.atan2(v0 - v1, u1 - u0)); for (let i = AIRPORT.spots.length - n; i < AIRPORT.spots.length; i++) AIRPORT.spots[i].s = [l / n / 8, 1, 1]; };
run(GATE.u - 4.2, GATE.v, -318, GATE.v); run(HALL.u0, GATE.v, GATE.u + 4.2, GATE.v); run(318, GATE.v, HALL.u1, GATE.v); run(-318, GATE.v, -318, 92); run(-318, 92, 318, 92); run(318, 92, 318, GATE.v);
{ const R = rng(735); let n = 0; const palm = (u: number, v: number) => lay(`dừa ${1 + (n++ % 3)}`, u, v, R() * 6.28, -0.05); for (let u = -70; u < 205; u += 12.5) palm(u + R() * 2, -95.4 + R()); for (const u of [-66, -61.5, 41.5, 45]) palm(u, -56 + R() * 8); for (const u of [54, 76, 98, 120]) palm(u, -64.4); for (const [u, v] of [[-92, -62], [-124, -60], [-126, -40], [-140, -52], [156, -40], [170, -39], [196, -42], [206, -58], [214, -46]]) palm(u, v); }
/** Motorbikes under the roof, noses to the rail, on the map. */
export const airportBikes: readonly { x: number; z: number; rot: number }[] = [-1, 1].flatMap(s => Array.from({ length: 9 }, (_, i) => ({ s, u: -6.7 + i * 1.62 + (s > 0 ? 0.28 : 0), out: (i * 5 + (s > 0 ? 2 : 0)) % 4 === 0 })).filter(b => !b.out).map(b => { const p = AIRPORT.at(180 + b.u, -52 + b.s * 1.2); return { x: p.x, z: p.z, rot: AIRPORT.turn(b.s > 0 ? 0 : PI) }; }));
