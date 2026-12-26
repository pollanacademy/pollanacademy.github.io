/** Sân vận động Pollan: a ground for youth football between two covered stands. u east, v south; the gate is in the west, where the road ends. */
import { rng } from '../core/noise.ts';
import { CARS } from './draw.ts';
import { Site, type Pave } from './place.ts';
import { BAY, standAt, standSolid } from './stand.ts';

const { PI } = Math, E = PI / 2;
/** Middle and half sizes of the pitch; front edge of the stands; line of the gate. */
export const PITCH = { u: 8, hu: 40, hv: 26 } as const, FRONT = 32.2, GATE = { u: -37.5, v: 2 } as const, WORD = 'POLLAN', TAR = 0.05, FLAG = 0.06;
export const FIRMS = ['TẠP HÓA CÔ SÁU', 'CƠM TẤM CHÚ TÁM', 'TRÁI CÂY MIỆT VƯỜN', 'XE ĐẠP TUỔI XANH', 'CÁNH CỤT AIR', 'CHÈ DÌ BA', 'BÁNH XÈO DÌ CHÍN', 'GẠO BẢY HIỀN'] as const;
const SOLID = {
  ...Object.fromEntries(Object.keys(CARS).map(id => [id, [[0, 0, 2.2, 0.92, 1.5]]])), ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => [`khán đài ${i}`, standSolid(i === 0, i === 5)])),
  'khung thành': [[-2.56, 0, 0.09], [2.56, 0, 0.09], [0, -1.5, 2.5, 0.08, 1.6], [-2.56, -0.8, 0.06, 0.75, 1.6], [2.56, -0.8, 0.06, 0.75, 1.6]], 'khung nhỏ': [[-1, 0, 0.06], [1, 0, 0.06], [0, -0.7, 1, 0.06, 0.9]], 'biển sân': [[0, 0, 2.98, 0.14, 0.95]], 'ghế huấn luyện': [[0, -0.55, 2.9, 0.4, 2.1], [-2.95, 0, 0.06, 0.9, 2.1], [2.95, 0, 0.06, 0.9, 2.1]],
  'cột đèn': [[0, 0, 0.55, 0.55, 20]], 'bảng tỉ số': [[-3.8, 0, 0.3, 0.3, 9], [3.8, 0, 0.3, 0.3, 9]], 'cổng sân': [...[-10, 10].flatMap(x => [[x, 1.5, 3, 0.1, 4], [x, -1.5, 3, 0.1, 4], [x - 2.9, 0, 0.1, 1.6, 4], [x + 2.9, 0, 0.1, 1.6, 4]]), ...[-4.2, -1.4, 1.4, 4.2].map(x => [x, 0, 0.16, 0.7, 1.1])], 'rào sân': [[0, 0, 4, 0.1, 2.2]], 'dừa': [[0, 0, 0.24]], 'cột': [[0, 0, 0.12]], bins: [[0, 0, 0.8, 0.24, 0.9]], 'cờ đỏ': [[0, 0, 0.42]], 'cờ xanh': [[0, 0, 0.42]], 'bồn': [[0, 0, 3, 0.8, 0.7]], 'nước giải khát': [[0, 0.5, 1.7, 0.35, 1.1], [0, -0.82, 1.7, 0.25, 2]],
};
export const STADIUM = new Site('stadium', SOLID); const { put, lay } = { put: STADIUM.put.bind(STADIUM), lay: STADIUM.lay.bind(STADIUM) }, P = (...p: Pave) => STADIUM.paves.push(p);
P(-47.5, 0, 8.5, 45, TAR); for (const s of [-1, 1]) P(8.5, s * 37.4, 46.5, 7.6, FLAG); P(-36.2, 0, 2.2, 29.8, FLAG); P(53, 0, 2, 29.8, FLAG);
/** The two stands: middle of their front edge. */
STADIUM.extra = (u, v) => (Math.abs(v) < FRONT || Math.abs(v) > 41 ? 0 : standAt(v < 0 ? u - PITCH.u : PITCH.u - u, FRONT - Math.abs(v), BAY * 6));
lay('mặt sân', 0, 0); lay('lối vào', -47.5, 0); lay('cỏ', 0, 0);
for (let i = 0; i < 6; i++) for (const s of [-1, 1]) lay(`khán đài ${i}`, PITCH.u - s * (i - 2.5) * BAY, s * FRONT, s < 0 ? 0 : PI);
for (const s of [-1, 1]) lay('khung thành', PITCH.u + s * PITCH.hu, 0, -s * E, 0.03); for (const s of [-1, 1]) for (let i = 0; i < 13; i++) if (s > 0 || (i !== 5 && i !== 7)) { const u = PITCH.u - 36 + i * 6; lay('biển sân', u, s * 28.9, s < 0 ? 0 : PI, 0); STADIUM.spots[STADIUM.spots.length - 1].id = `biển sân ${(i * 3 + (s > 0 ? 1 : 0)) % 8}`; }
for (const s of [-1, 1]) for (let i = 0; i < 9; i++) if (s > 0 || i < 2 || i > 6) { lay(`biển sân ${(i * 5 + 2) % 8}`, PITCH.u + s * 43, -24 + i * 6, -s * E); }
lay('ghế huấn luyện', PITCH.u - 6, -28.6); lay('ghế huấn luyện', PITCH.u + 6, -28.6); for (const [u, v] of [[-36, -42.6], [52.6, -42.6], [-36, 42.6], [52.6, 42.6]]) lay('cột đèn', u, v, Math.atan2(PITCH.u - u, -v), FLAG); lay('bảng tỉ số', 53, 0, -E, FLAG); lay('cổng sân', GATE.u, GATE.v, -E, FLAG);
for (const [u, v, r] of [[-8, 8, 0.3], [-14, -14, -E], [0, -14, E]]) lay('khung nhỏ', u, v, r, 0.03); export const BALLS = [[-7.1, 4.6], [-6, 12.2], [-3.2, 6.4], [12.3, 2.2], [20.4, -9.2], [21.6, -8.4], [25, 6], [-8.4, -13.2]] as const; for (const [u, v] of BALLS) lay('bóng', u, v, u, 0.03); for (let i = 0; i < 7; i++) lay('nón tập', 14 + i * 1.8, 12 + (i % 2) * 1.2, 0, 0.03); for (let i = 0; i < 6; i++) lay('nón tập', 16 + (i % 3) * 5, -12 + Math.floor(i / 3) * 7, 0, 0.03);
const run = (u0: number, v0: number, u1: number, v1: number) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / 8)); for (let i = 0; i < n; i++) { lay('rào sân', u0 + ((u1 - u0) * (i + 0.5)) / n, v0 + ((v1 - v0) * (i + 0.5)) / n, Math.atan2(v0 - v1, u1 - u0)); STADIUM.spots[STADIUM.spots.length - 1].s = [l / n / 8, 1, 1]; } };
run(-38.5, -45, 55, -45); run(-38.5, 45, 55, 45); run(55, -45, 55, 45); run(-38.5, -45, -38.5, GATE.v - 13); run(-38.5, GATE.v + 13, -38.5, 45);
for (const s of [-1, 1]) put('cờ đỏ', -41.4, GATE.v + s * 15.4, 0), STADIUM.spots[STADIUM.spots.length - 1].id = s < 0 ? 'cờ đỏ' : 'cờ xanh'; put('nước giải khát', -36.1, -19, -E); put('nước giải khát', -36.1, 22, -E); for (const v of [-13, 17]) put('bins', -38, v, E);
{ const R = rng(482), ids = ['xe đỏ', 'xe trắng', 'xe bạc', 'xe xanh', 'xe trắng']; let n = 0; for (const [a, b] of [[-41, -17], [21, 41]]) for (let v = a + 1.35; v < b; v += 2.7) if (R() < 0.45) put(ids[n++ % 5], -42.2, v, R() < 0.8 ? 0 : PI); }
for (const [u, v] of [[-52.4, -43.4], [-46, -43.6], [-52.4, 43.4], [-46, 43.6]]) lay(`dừa ${1 + (n0(u, v) % 3)}`, u, v, u * v, 0); function n0(u: number, v: number) { return Math.abs(Math.round(u + v)); } for (const v of [-28, 30]) put('cột', -54.8, v, E);
/** Motorbikes in a row before the fence, on the map. */
export const stadiumBikes = Array.from({ length: 11 }, (_, i) => i).filter(i => i % 4 !== 2).map(i => { const p = STADIUM.at(-54.6 + i * 0.86, -37.4); return { x: p.x, z: p.z, rot: STADIUM.turn(0) }; });
