/** Trường đua Trượt Bụng: the track along CIRCUIT of plan.ts and what stands beside it. One drives with the clock: east along the start, then south. u east, v south. */
import { rng } from '../core/noise.ts';
import { CIRCUIT } from '../island/plan.ts';
import { CARS, ease } from './draw.ts';
import { Site, type Pave } from './place.ts';
import { BAY, standAt, standSolid } from './stand.ts';

const { PI, hypot, atan2, cos, sin, abs, floor, round, min, max } = Math, E = PI / 2;
export const HALF = 5.75, TAR = 0.05, STEP = 4;
const SOLID = {
  ...Object.fromEntries(Object.keys(CARS).map(id => [id, [[0, 0, 2.2, 0.92, 1.5]]])), ...Object.fromEntries([0, 1, 2].map(i => [`khán đài ${i}`, standSolid(i === 0, i === 2)])), 'hộ lan': [[0, 0, 2.05, 0.12, 0.95]], 'tường lốp': [[0, 0, 1.5, 0.42, 1.1]], 'xe kart': [[0, 0, 0.98, 0.66, 0.7]], 'cổng xuất phát': [[-9.4, 0, 0.4, 0.5], [9.4, 0, 0.4, 0.5]],
  'cổng trường đua': [[-6.2, 0, 0.6, 0.6], [6.2, 0, 0.6, 0.6]], 'nhà pit': [[-24, -4.5, 0.15, 4.5, 8], [24, -4.5, 0.15, 4.5, 8], [0, -9, 24, 0.15, 8], ...[-16, -8, 0, 8, 16].map(x => [x, -4.5, 0.15, 4.5, 8])], 'tường pit': [[0, 0, 2.05, 0.14, 1]], 'cánh cụt trượt': [[0, 0, 3.4, 1.7, 3]], 'chốt cờ': [[0, 0, 0.12], [0.9, 0, 0.12]], 'quầy vé': [[0, 0.95, 1.7, 0.25, 1.1], [0, -1.12, 1.7, 0.1], [-1.62, 0, 0.1, 1.2, 1.1], [1.62, 0, 0.1, 1.2, 1.1]], 'chắn mở': [[0, 0, 0.3, 0.3]], 'rào sân': [[0, 0, 4, 0.1, 2.2]], 'dừa': [[0, 0, 0.24]], 'cột': [[0, 0, 0.12]], 'cột đèn': [[0, 0, 0.55, 0.55, 20]], bins: [[0, 0, 0.8, 0.24, 0.9]], 'bồn': [[0, 0, 3, 0.8, 0.7]], 'cờ đỏ': [[0, 0, 0.42]], 'cờ xanh': [[0, 0, 0.42]], 'mũi tên': [[-1, -0.05, 0.08], [1, -0.05, 0.08]], 'biển lớn': [[-2.2, -0.05, 0.1], [2.2, -0.05, 0.1]],
};
export const TRACK = new Site('circuit', SOLID); const { put, lay } = { put: TRACK.put.bind(TRACK), lay: TRACK.lay.bind(TRACK) }, P = (...p: Pave) => TRACK.paves.push(p);
export interface Point { u: number; v: number; /** the way one drives */ dx: number; dz: number; /** 1 / radius, + to the right */ bend: number; s: number }
/** The middle line, a point every four metres or a little less, closed. */
export const LINE: readonly Point[] = (() => {
  const c = CIRCUIT.map(([x, z]) => [x - TRACK.l.x, z - TRACK.l.z]), n = c.length, o: number[][] = []; for (let i = 0; i < n; i++) { const [a, b, d, e] = [-1, 0, 1, 2].map(k => c[(i + k + n) % n]); for (let k = 0; k < 40; k++) { const t = k / 40; o.push([0, 1].map(q => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t))); } }
  const s = [0]; for (let i = 0; i < o.length; i++) { const b = o[(i + 1) % o.length]; s.push(s[i] + hypot(b[0] - o[i][0], b[1] - o[i][1])); } const L = s[o.length], m = Math.ceil(L / STEP), p: number[][] = []; let j = 0; for (let i = 0; i < m; i++) { const q = (L * i) / m; while (s[j + 1] < q) j++; const t = (q - s[j]) / (s[j + 1] - s[j]), a = o[j], b = o[(j + 1) % o.length]; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return p.map((q, i) => { const a = p[(i + m - 1) % m], b = p[(i + 1) % m], x = b[0] - a[0], z = b[1] - a[1], l = hypot(x, z), h0 = atan2(q[1] - a[1], q[0] - a[0]), h1 = atan2(b[1] - q[1], b[0] - q[0]), d = atan2(sin(h1 - h0), cos(h1 - h0)); return { u: q[0], v: q[1], dx: x / l, dz: z / l, bend: (d / l) * 2, s: (L * i) / m }; });
})();
export const N = LINE.length, LAP = LINE[N - 1].s + hypot(LINE[0].u - LINE[N - 1].u, LINE[0].v - LINE[N - 1].v);
export const point = (i: number): Point => LINE[((i % N) + N) % N];
/** Beside the track at step i, `side` metres to the right of its middle (right is the infield). */
export const beside = (i: number, side: number): [number, number] => { const p = point(i); return [p.u - p.dz * side, p.v + p.dx * side]; };
/** How far the nearest part of the middle line is. */
export const toLine = (u: number, v: number): number => { let d = 1e9; for (let i = 0; i < N; i++) { const a = LINE[i], b = LINE[(i + 1) % N], x = b.u - a.u, z = b.v - a.v, t = min(1, max(0, ((u - a.u) * x + (v - a.v) * z) / (x * x + z * z))); d = min(d, hypot(u - a.u - x * t, v - a.v - z * t)); } return d; };
const at = (s: number) => round((s / LAP) * N);
/** The start line, the lane of the pits (from, to: steps), the way in from the road. */
export const START = at(100), PIT = { a: at(38), b: at(172), side: 12.6, half: 2.6 } as const, WAY = { i: at(246), v: -29.5, half: 4 } as const;
/** How far the middle of the pit lane lies beside the middle of the track. */
export const pitSide = (i: number): number => 3 + (PIT.side - 3) * ease(PIT.a, PIT.a + 7, i) * (1 - ease(PIT.b - 7, PIT.b, i));
const START_P = point(START), PIT_TURN = -atan2(START_P.dz, START_P.dx); /** Front of the garages, in the middle of the building. */ export const GARAGES = beside(START, 20.6);
/** Asphalt and the like by squares of one metre: 1 track, 2 pit lane and yard. */
const W = 2 * TRACK.l.hx, H = 2 * TRACK.l.hz; let grid: Uint8Array | undefined; const paint = () => { const g = new Uint8Array(W * H), dab = (u: number, v: number, r: number) => { for (let a = floor(u - r); a <= u + r; a++) for (let b = floor(v - r); b <= v + r; b++) if (hypot(a + 0.5 - u, b + 0.5 - v) <= r) { const x = a + TRACK.l.hx, z = b + TRACK.l.hz; if (x >= 0 && z >= 0 && x < W && z < H) g[z * W + x] = 1; } }; for (let i = 0; i < N; i++) for (const t of [0, 0.5]) { const a = point(i), b = point(i + 1); dab(a.u + (b.u - a.u) * t, a.v + (b.v - a.v) * t, HALF + 0.9); if (i >= PIT.a && i < PIT.b) { const [x, z] = beside(i, pitSide(i)), [x2, z2] = beside(i + 1, pitSide(i + 1)); dab(x + (x2 - x) * t, z + (z2 - z) * t, PIT.half + 0.6); } } return g; };
/** Middle of the front edge of the stand, turn, and the frame of it. */
const S = at(18), sp = point(S); export const STAND = { u: beside(S, -11.4)[0], v: beside(S, -11.4)[1], rot: -atan2(sp.dz, sp.dx) } as const;
const inFrame = (u: number, v: number, u0: number, v0: number, rot: number): [number, number] => { const c = cos(rot), s = sin(rot), a = u - u0, b = v - v0; return [a * c - b * s, a * s + b * c]; };
P(142.5, -73, 10.5, 28, TAR); P(148.2, WAY.v, 11.8, 4, TAR); P(142, -41, 10, 8, TAR);
TRACK.extra = (u, v) => {
  if (u > 153.5) { if (abs(v - WAY.v) > WAY.half) return 0; return u < 162 ? TAR : 0; } // the land itself goes down to the road
  grid ??= paint(); const x = floor(u + TRACK.l.hx), z = floor(v + TRACK.l.hz); let h = x >= 0 && z >= 0 && x < W && z < H && grid[z * W + x] ? TAR : 0;
  if (u < -30 && v < -60) { const [a, b] = inFrame(u, v, STAND.u, STAND.v, STAND.rot); h = max(h, standAt(a, b, BAY * 3)); } else if (abs(u - GARAGES[0]) < 26 && v > GARAGES[1] - 9 && v < GARAGES[1] + 12) { const [a, b] = inFrame(u, v, GARAGES[0], GARAGES[1], PIT_TURN); if (abs(a) < 24.2 && b > -5.4 && b < 9.2) h = max(h, 0.06); } return h;
};
lay('cỏ', 0, 0); export const PARTS = Math.ceil(N / 7); for (let i = 0; i < PARTS; i++) { const p = point(i * 7 + 3); lay(`đường đua ${i}`, p.u, p.v); } for (const id of ['đường pit', 'bãi xe', 'lối vào']) lay(id, id === 'đường pit' ? START_P.u : 148, id === 'đường pit' ? START_P.v : WAY.v);
// ---- start and pits
{ const r = PIT_TURN, u = (s: number, d: number): [number, number] => [START_P.u + START_P.dx * s - START_P.dz * d, START_P.v + START_P.dz * s + START_P.dx * d]; lay('cổng xuất phát', ...u(2, 0), r - E); lay('nhà pit', GARAGES[0], GARAGES[1], r + PI); let n = 0; for (let j = 0; j < 8; j++) lay(`xe kart ${n++ % 5}`, ...u(-4.6 - j * 3.4, j % 2 ? 2.2 : -2.2), r, TAR); for (const [a, d] of [[-20, 23], [-11.6, 24], [-3.6, 23.4], [4.4, 24.2], [12.2, 23], [19.6, 24]]) lay(`xe kart ${n++ % 5}`, ...u(a, d), r + E, 0.06); for (const [a, d] of [[-14, 17.6], [9, 17.8]]) lay(`xe kart ${n++ % 5}`, ...u(a, d), r, 0.06); }
for (let i = PIT.a + 7; i < PIT.b - 7; i++) { const p = point(i), [a, b] = beside(i + 0, 8.2); lay('tường pit', a + p.dx * 2, b + p.dz * 2, -atan2(p.dz, p.dx)); }
for (const i of [0, 1, 2]) { const c = cos(STAND.rot), s = sin(STAND.rot), x = (i - 1) * BAY; lay(`khán đài ${i}`, STAND.u + x * c, STAND.v - x * s, STAND.rot); }
// ---- barriers on both sides, tyres where one would leave the track, open at the way in and at the stand's side of nothing else
const OUT = 8.8; export const openAt = (i: number): boolean => abs(i - WAY.i) < 3; const turned = (dx: number, dz: number) => -atan2(dz, dx);
for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
  const p = point(i), q = point(i + 1), [a, b] = beside(i, side * OUT), [c, d] = beside(i + 1, side * OUT), l = hypot(c - a, d - b), k = (p.bend + q.bend) / 2; if (side < 0 && openAt(i)) continue; if (side > 0 && i >= PIT.a - 2 && i < PIT.b + 2) continue; if (l < 1.7 || toLine((a + c) / 2, (b + d) / 2) < 8) continue;
  lay('hộ lan', (a + c) / 2, (b + d) / 2, turned(c - a, d - b) + (side > 0 ? PI : 0)); TRACK.spots[TRACK.spots.length - 1].s = [(l + 0.02) / STEP, 1, 1];
  if (-side * k > 0.02) for (const t of [0.25, 0.75]) lay('tường lốp', a + (c - a) * t + p.dz * side * 0.62, b + (d - b) * t - p.dx * side * 0.62, turned(c - a, d - b)), TRACK.spots[TRACK.spots.length - 1].s = [l / 2 / 3, 1, 1];
}
// ---- signs, marshals' posts, the penguin that slides on its belly
for (const [s, side] of [[272, -1], [281, -1], [366, -1], [374, -1], [582, -1], [590, -1], [663, -1], [441, 1], [518, 1]] as const) { const i = at(s), p = point(i), [a, b] = beside(i, side * 10.6), back = point(i - 5); lay(side * p.bend < 0 ? (p.bend > 0 ? 'mũi tên phải' : 'mũi tên trái') : 'mũi tên phải', a, b, atan2(back.u - a, back.v - b)); }
export const POSTS = [64, 226, 345, 430, 552, 632, 775].map(s => { const i = at(s), p = point(i), side = p.bend > 0 || s === 64 ? -1 : 1, [a, b] = beside(i, side * 10.4); return { u: a, v: b, rot: atan2(p.u - a, p.v - b) }; }); for (const p of POSTS) lay('chốt cờ', p.u, p.v, p.rot);
[118, 136, 154, 176, 196, 398, 416, 472, 494, 604, 620, 686, 706, 762, 780, 806].forEach((s, n) => { const i = at(s), p = point(i), side = n % 3 === 1 && s > 200 ? 1 : -1, [a, b] = beside(i, side * 10.3); if (toLine(a, b) > 9.6) lay(`biển lớn ${n % 8}`, a, b, atan2(p.u - a, p.v - b)); });
lay('cánh cụt trượt', 26, -30, 0.5); for (const [u, v, r] of [[20, -26.6, 0.5], [30, -24.6, 0.5], [22, -35.6, 0.5], [32.4, -33.2, 0.5], [151, -25.2, 0]]) lay('bồn', u, v, r); lay('cổng trường đua', 160, WAY.v, E); lay('quầy vé', 157, WAY.v + 7, -E); lay('chắn mở', 154.6, WAY.v + 4.9, 0); for (const [u, v] of [[86, -14], [-88, -44], [-70, 50], [30, 0], [-20, -12]]) lay('cột đèn', u, v, atan2(-u, -v)); put('cờ đỏ', 157, WAY.v - 7.4); put('cờ xanh', 157, WAY.v - 10); put('bins', 131.2, -92, E); for (const v of [-88, -62]) put('cột', 131.4, v, E);
{ const R = rng(650), ids = ['xe đỏ', 'xe bạc', 'xe trắng', 'xe đen', 'xe xanh']; let n = 0; for (const [u, r] of [[150.4, PI], [135.2, 0]]) for (let v = -95.6; v < -48; v += 2.7) if (R() < 0.42) put(ids[(n++ * 2) % 5], u, v, R() < 0.8 ? r : PI - r); let g = 0; for (const [u, v] of [[60, -40], [66, -34], [-52, -36], [-60, -30], [-6, 6], [44, 8], [-112, 34], [-104, 42], [128, 60], [136, 52], [30, 62], [40, 70], [8, 60], [-10, 70], [-130, -84], [-138, -76], [-142, -52], [146, 90], [84, 92], [-146, 88], [-150, 4], [-80, -30], [-74, -38], [-116, -6], [-108, -14], [-96, 14], [-84, 24], [-78, 60], [-90, 70], [96, 14], [104, 4], [92, -4], [70, 14], [62, 6], [14, -4], [6, 4], [20, 6], [-36, -20], [-44, -10], [52, -56], [-20, 86], [20, 84], [140, 20], [138, 36]]) if (toLine(u, v) > 13) lay(`dừa ${1 + (g++ % 3)}`, u, v, R() * 6.28, -0.03); }
const run = (u0: number, v0: number, u1: number, v1: number) => { const l = hypot(u1 - u0, v1 - v0), n = max(1, round(l / 8)); for (let i = 0; i < n; i++) { lay('rào sân', u0 + ((u1 - u0) * (i + 0.5)) / n, v0 + ((v1 - v0) * (i + 0.5)) / n, turned(u1 - u0, v1 - v0)); TRACK.spots[TRACK.spots.length - 1].s = [l / n / 8, 1, 1]; } };
run(-152.5, -104.5, 153.4, -104.5); run(-152.5, 104.5, 153.4, 104.5); run(-152.5, -104.5, -152.5, 104.5); run(153.4, -104.5, 153.4, WAY.v - 5); run(153.4, WAY.v + 9, 153.4, 104.5);
/** Motorbikes by the fence of the car park, on the map. */
export const trackBikes = Array.from({ length: 9 }, (_, i) => i).filter(i => i % 4 !== 1).map(i => { const p = TRACK.at(139 + i * 0.86, -99.4); return { x: p.x, z: p.z, rot: TRACK.turn(0) }; });
