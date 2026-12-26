/**
 * The streets of Pollan City. One grid for the whole city; Đại lộ Pollan, Đại lộ Cánh Cụt and Đường Dấu Chân (roads of the
 * island) cut through it or close it off, and the blocks beside them follow their line.
 */
import { along, eachRoad, ROADS, type Road } from '../island/plan.ts';

/** Height of the ground, kerb over the asphalt, pavement from kerb to fronts, radius of the kerb round a corner. */
export const GROUND = 2.6, KERB = .16, WALK = 3.6, ROUND = 4.5, HALF_STREET = 4.5;
export interface Street { id: string; vi: string; /** runs along x or z */ axis: 'x' | 'z'; at: number; a: number; b: number }
const st = (id: string, vi: string, axis: 'x' | 'z', at: number, a: number, b: number): Street => ({ id, vi, axis, at, a, b });
export const STREETS: readonly Street[] = [
  st('v1', 'Hoa Phượng', 'z', 756, -154.5, 355.5), st('v2', 'Sen Hồng', 'z', 830, -150, 351), st('v3', 'Bằng Lăng', 'z', 904, -150, 351), st('v4', 'Hoa Mai', 'z', 978, -150, 351), st('v5', 'Hoa Sứ', 'z', 1036, -150, 351), st('v6', 'Dạ Lý Hương', 'z', 1094, -150, 351), st('v7', 'Hướng Dương', 'z', 1152, -98, 351),
  st('h1', 'Chim Én', 'x', -150, 751.5, 1149), st('h2', 'Cánh Diều', 'x', -98, 756, 1186), st('h3', 'Lúa Vàng', 'x', -46, 756, 1219), st('h4', 'Mây Trắng', 'x', 6, 756, 1211), st('h5', 'Nắng Mai', 'x', 58, 756, 1208), st('h6', 'Sao Mai', 'x', 210, 756, 1201), st('h7', 'Trăng Rằm', 'x', 257, 756, 1200), st('h8', 'Đom Đóm', 'x', 304, 756, 1200), st('h9', 'Gió Biển', 'x', 351, 751.5, 1201),
];
const RIM = HALF_STREET + 3.6, BOX = { x0: 756 - RIM, z0: -150 - RIM, x1: 1212, z1: 351 + RIM };
export const CITY = BOX;
const road = (id: string): Road => { const r = ROADS.find(o => o.id === id); if (!r) throw new Error(`no road ${id}`); return r; };
export const AVENUE = road('avenue'), PALM = road('palm'), PENGUIN = road('penguin'), KEYS = road('keys');
/** Metres inside the asphalt of the island's own roads (below 0: outside). */
export function onRoads(x: number, z: number): number { let m = -30; eachRoad(x, z, (r, i, t, d) => { m = Math.max(m, r.half[i] + (r.half[i + 1] - r.half[i]) * t - d); }); return m; }
const EAST = [PENGUIN, KEYS].flatMap(r => Array.from({ length: r.n - 1 }, (_, i) => ({ ax: r.x[i], az: r.z[i], vx: r.x[i + 1] - r.x[i], vz: r.z[i + 1] - r.z[i], s: r === PENGUIN ? 1 : -1 }))), hop = (e: (typeof EAST)[number], x: number, z: number) => { const t = Math.min(1, Math.max(0, ((x - e.ax) * e.vx + (z - e.az) * e.vz) / (e.vx * e.vx + e.vz * e.vz))); return Math.hypot(x - e.ax - e.vx * t, z - e.az - e.vz * t); };
/** The pieces of those roads that can be the nearest within a cell of 16 m. */
const nearest = new Map<number, typeof EAST>(); function pieces(x: number, z: number): typeof EAST {
  const i = Math.floor(x / 16), j = Math.floor(z / 16), k = i * 4096 + j, l = nearest.get(k); if (l) return l; const cx = i * 16 + 8, cz = j * 16 + 8, d = EAST.map(e => hop(e, cx, cz)), m = Math.min(...d) + 23, o = EAST.filter((_, q) => d[q] <= m); nearest.set(k, o); return o;
}
/** Metres past the eastern roads, which are the end of the city (above 0: outside). */
export function beyond(x: number, z: number): number {
  if (x < 1000) return Math.max(BOX.x0 - x, BOX.z0 - z, z - BOX.z1); let best = 1e9, side = -1; for (const e of pieces(x, z)) { if (Math.abs(e.ax - x) > 160 || Math.abs(e.az - z) > 160) continue; const d = hop(e, x, z); if (d < best) { best = d; side = ((x - e.ax) * e.vz - (z - e.az) * e.vx) * e.s >= 0 ? 1 : -1; } }
  return Math.max(BOX.x0 - x, BOX.z0 - z, z - BOX.z1, best > 1e8 ? -1e3 : side * best);
}
/** Metres inside the asphalt of the city's own streets. */
export function onStreet(x: number, z: number): [number, number] {
  let a = -99, b = -99; for (const s of STREETS) { const u = s.axis === 'x' ? x : z, v = s.axis === 'x' ? z : x, past = Math.max(s.a - u, u - s.b, 0), d = past > 0 ? Math.min(HALF_STREET - Math.abs(v - s.at), -past) : HALF_STREET - Math.abs(v - s.at); if (d > a) { b = a; a = d; } else if (d > b) b = d; } return [a, b];
}
/** Metres from the kerb: above 0 on asphalt, below 0 on the pavement and in the blocks. Kerbs turn corners in a quarter circle. */
export function kerb(x: number, z: number): number {
  let [a, b] = onStreet(x, z); const r = onRoads(x, z); if (r > a) { b = a; a = r; } else if (r > b) b = r;
  return a > 0 || a < -ROUND || b < -ROUND ? a : Math.hypot(ROUND + a, ROUND + b) - ROUND;
}
/** Flagstones the island's roads bring along, level with their asphalt; our pavement rises from there to the height of the kerb. */
export const FLAGS = 1.6;
/** Where a street opens into one of the island's roads: kerb and flagstones of the road are left out there, `half` metres to both sides. */
export interface Mouth { x: number; z: number; /** the way the road runs */ dx: number; dz: number; half: number; /** if the street ends here: square to the road, towards the city in the west */ to?: readonly [number, number] }
export const MOUTHS: readonly Mouth[] = STREETS.flatMap(s => [AVENUE, PALM, PENGUIN, KEYS].flatMap(r => { const o: Mouth[] = [], ax = s.axis === 'x', P = ax ? r.z : r.x, Q = ax ? r.x : r.z; for (let i = 0; i + 1 < r.n; i++) { if ((P[i] - s.at) * (P[i + 1] - s.at) > 0 || P[i] === P[i + 1]) continue; const t = (s.at - P[i]) / (P[i + 1] - P[i]), q = Q[i] + (Q[i + 1] - Q[i]) * t; if (q < s.a - 12 || q > s.b + 12) continue; const dx = r.x[i + 1] - r.x[i], dz = r.z[i + 1] - r.z[i], l = Math.hypot(dx, dz), across = Math.abs(ax ? dx : dz) / l, along = Math.sqrt(1 - across * across); o.push({ x: ax ? q : s.at, z: ax ? s.at : q, dx: dx / l, dz: dz / l, half: (HALF_STREET + 7 * across) / along + ROUND, to: r === PENGUIN || r === KEYS ? (dz > 0 ? [-dz / l, dx / l] : [dz / l, -dx / l]) : undefined }); break; } return o; }));
/** Metres inside the strip along the island's roads that the road paves itself. */
export function verge(x: number, z: number, road = onRoads(x, z)): number { let v = road + FLAGS; if (v > -3) for (const m of MOUTHS) { const a = x - m.x, b = z - m.z; if (a * a + b * b < 900) v = Math.min(v, Math.abs(a * m.dx + b * m.dz) - m.half); } return v; }
export const lift = (road: number): number => KERB * Math.min(1, Math.max(0, (-road - FLAGS) / 1.4));
/** Height of the asphalt, `road` as from onRoads: clear of the ground below it, but level with the island's roads where it meets them. */
export const asphalt = (road: number): number => GROUND + .012 + .05 * Math.min(1, Math.max(0, -road / 3));
export const FLOOR = GROUND + .062 + KERB;
/** For the land under the city: how far it may lie lower than the ground, so that it never shows through. */
export function under(x: number, z: number): number { return x < BOX.x0 || x > BOX.x1 || z < BOX.z0 || z > BOX.z1 ? 0 : .5 * Math.min(1, Math.max(0, Math.min(-beyond(x, z) - 1, -onRoads(x, z) - 3) / 5)); }
/** Height of asphalt or pavement in the city, or -1e9 outside. */
export function cityDeck(x: number, z: number): number { return x < BOX.x0 || x > BOX.x1 || z < BOX.z0 || z > BOX.z1 || beyond(x, z) > 0 ? -1e9 : deck(x, z); }
const deck = (x: number, z: number) => { const r = onRoads(x, z); return r > .25 ? -1e9 : asphalt(r) + (kerb(x, z) < 0 ? lift(r) : 0); };

/** One side of a street or road as a line of fronts: point at `s` metres and the way a house there faces. */
export interface Side { id: string; name: string; length: number; /** first choice of the ground: 0 the avenue, then main roads, streets of the centre, the rest */ rank: number; at(s: number): { x: number; z: number; rot: number } }
export function sides(): Side[] {
  const o: Side[] = []; const main = (r: Road, a: number, b: number, sgn: 1 | -1, rank: number) => { o.push({ id: `${r.id}${sgn > 0 ? 'R' : 'L'}`, name: r.vi, length: b - a, rank, at: s => { const p = along(r, a + s, 0), q = sgn * (p.half + WALK), nx = -p.dz * sgn, nz = p.dx * sgn; return { x: p.x + nx * Math.abs(q), z: p.z + nz * Math.abs(q), rot: Math.atan2(-nx, -nz) }; } }); };
  const span = (r: Road): [number, number] => { let a = Infinity, b = -Infinity; for (let i = 0; i < r.n; i++) if (r.x[i] > BOX.x0 && r.x[i] < 1226 && r.z[i] > BOX.z0 && r.z[i] < BOX.z1) { a = Math.min(a, r.s[i]); b = Math.max(b, r.s[i]); } return [a, b]; };
  for (const sgn of [1, -1] as const) { main(AVENUE, ...span(AVENUE), sgn, 0); main(PALM, ...span(PALM), sgn, 0); main(PENGUIN, ...span(PENGUIN), sgn, 1); main(KEYS, ...span(KEYS), sgn, 1); }
  for (const s of STREETS) for (const e of [1, -1]) o.push({ id: s.id + (e > 0 ? '+' : '-'), name: s.vi, length: s.b - s.a, rank: s.axis === 'x' ? 2 : 3, at: q => s.axis === 'x' ? { x: s.a + q, z: s.at + e * (HALF_STREET + WALK), rot: e > 0 ? Math.PI : 0 } : { x: s.at + e * (HALF_STREET + WALK), z: s.a + q, rot: e > 0 ? -Math.PI / 2 : Math.PI / 2 } });
  return o.sort((a, b) => a.rank - b.rank);
}
/** Where two streets, or a street and the avenue, cross. `rot`: the way the first of them runs. */
export interface Crossing { x: number; z: number; a: string; b: string; /** half widths along x and z */ hx: number; hz: number; rot: number; lights: boolean; shift: number }
export const CROSSINGS: readonly Crossing[] = (() => {
  const o: Crossing[] = []; for (const v of STREETS.filter(s => s.axis === 'z')) {
    for (const h of STREETS.filter(s => s.axis === 'x')) if (v.at >= h.a - 1 && v.at <= h.b + 1 && h.at >= v.a - 1 && h.at <= v.b + 1 && beyond(v.at, h.at) < -8) o.push({ x: v.at, z: h.at, a: h.vi, b: v.vi, hx: HALF_STREET, hz: HALF_STREET, rot: 0, lights: v.at > 960 && h.at > -60 && h.at < 270 && h.at !== 257, shift: 0 });
    for (const r of [AVENUE, PALM]) { let i = 0; while (i + 1 < r.n && (r.x[i] - v.at) * (r.x[i + 1] - v.at) > 0) i++; if (i + 1 >= r.n) continue; const t = (v.at - r.x[i]) / (r.x[i + 1] - r.x[i]), z = r.z[i] + (r.z[i + 1] - r.z[i]) * t; o.push({ x: v.at, z, a: r.vi, b: v.vi, hx: HALF_STREET, hz: r.half[i], rot: Math.atan2(r.z[i + 1] - r.z[i], r.x[i + 1] - r.x[i]), lights: true, shift: 0 }); }
  } o.forEach((c, i) => { c.shift = (i * .37) % 1; }); return o;
})();
