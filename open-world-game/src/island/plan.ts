/**
 * Penguin Island: where everything lies. Data only, no drawing; whoever builds a part of the island starts here.
 * Metres, x = east, z = south, one to one with the approved map. The town lies in the middle of the north coast
 * (x -74..74, z -186..-52) and keeps its own plan in core/town.ts.
 *
 *   ROADS ....... the lines of all roads with their heights; roadAt() finds the nearest one
 *   DISTRICTS ... level building ground: middle, half sizes, turn, size of a block, height
 *   SITES ....... level ground for one big thing: school, airport, stadium, circuit ...
 *   PLACES ...... names in both languages for signs, maps and jobs
 *   RIVERS, SHORES
 *
 * The height of the ground anywhere is heightAt() in core/ground.ts. It follows the roads and is flat on districts and sites.
 */
import { RIVER_LINES, ROAD_LINES, SHORE_LINES } from './data.ts';

/** Size of a square that is built and taken away as the player moves (./squares.ts). */
export const SQUARE = 64;
export const BOUNDS = { x0: -2320, z0: -1420, x1: 2256, z1: 1984 };

export type RoadKind = 'main' | 'minor';
export interface Road {
  id: string; kind: RoadKind; vi: string; en: string;
  /** Points down the middle about every 5 m: x, y, z and metres from the start, one after the other in each list. */
  x: Float64Array; y: Float64Array; z: Float64Array; s: Float64Array; n: number; length: number;
  /** Half the width of the asphalt at each point. Main roads narrow where they become a street of the town. */
  half: Float64Array;
  /** From and to, in metres from the start. Between them the road lies on a bridge and the ground below is water. */
  bridges: readonly (readonly number[])[];
  /** Roads this one ends on: at which end, on which road, how far along it. */
  joins: { end: 0 | 1; to: number; s: number }[];
}
/** Half widths of the asphalt: four lanes of 3.5 m, or two lanes as in the town. */
export const HALF: Record<RoadKind, number> = { main: 7, minor: 3.2 };
/** Level ground beside the asphalt, before the land goes its own way. */
export const VERGE = 1.6;

const ends: Record<string, 0 | 1> = { palm: 1, sprout: 1 }; // these two run into Palm Road of the town
function steps(l: readonly number[], k: number): number[][] {
  const o: number[][] = [], p = new Array<number>(k).fill(0);
  for (let i = 0; i < l.length; i += k) { for (let j = 0; j < k; j++) p[j] += l[i + j]; o.push([...p]); }
  return o;
}
/** A smooth line through points; every number of a point is carried along. */
function smooth(p: number[][], each: number): number[][] {
  const o: number[][] = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / each));
    for (let k = 0; k < n; k++) { const t = k / n; o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
  }
  o.push(p[p.length - 1]); return o;
}
export const ROADS: readonly Road[] = ROAD_LINES.map(([id, kind, vi, en, line, bridges]) => {
  const p = smooth(steps(line, 3).map(q => q.map(v => v / 10)), 5), n = p.length;
  const x = Float64Array.from(p, q => q[0]), z = Float64Array.from(p, q => q[1]), y = Float64Array.from(p, q => q[2]), s = new Float64Array(n), half = new Float64Array(n);
  for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]);
  const length = s[n - 1], town = ends[id];
  for (let i = 0; i < n; i++) { const d = town === undefined ? 1e3 : town ? length - s[i] : s[i], t = Math.min(1, Math.max(0, (d - 12) / 70)); half[i] = HALF[kind] - (HALF[kind] - HALF.minor) * (1 - t * t * (3 - 2 * t)); }
  return { id, kind, vi, en, x, y, z, s, n, length, half, bridges, joins: [] };
});

// ---- finding the nearest road: pieces filed by squares of 32 m
const CELL = 32, REACH = 24, filed = new Map<number, number[]>(), key = (i: number, j: number) => (i + 512) * 1024 + j + 512;
ROADS.forEach((r, k) => {
  for (let i = 0; i + 1 < r.n; i++) {
    const e = REACH + r.half[i], v = k * 4096 + i;
    for (let a = Math.floor((Math.min(r.x[i], r.x[i + 1]) - e) / CELL); a <= Math.floor((Math.max(r.x[i], r.x[i + 1]) + e) / CELL); a++) for (let b = Math.floor((Math.min(r.z[i], r.z[i + 1]) - e) / CELL); b <= Math.floor((Math.max(r.z[i], r.z[i + 1]) + e) / CELL); b++) { const q = key(a, b), l = filed.get(q); if (l) l.push(v); else filed.set(q, [v]); }
  }
});
export interface OnRoad { road: Road; /** metres from its start */ s: number; /** metres from its middle, + to the right when looking along it */ side: number; /** height of the asphalt */ y: number; half: number; /** the way it runs, as sin and cos: dx, dz */ dx: number; dz: number; /** on a bridge */ bridge: boolean }
/** Calls `f` for every road whose edge is less than about 24 m away, at its nearest point. */
export function eachRoad(x: number, z: number, f: (r: Road, i: number, t: number, d: number) => void): void {
  const l = filed.get(key(Math.floor(x / CELL), Math.floor(z / CELL))); if (!l) return;
  let road = -1, bi = 0, bt = 0, bd = 1e9;
  for (const v of l) {
    const k = v >> 12, i = v & 4095, r = ROADS[k];
    if (k !== road) { if (road >= 0) f(ROADS[road], bi, bt, bd); road = k; bd = 1e9; }
    const ax = r.x[i], az = r.z[i], vx = r.x[i + 1] - ax, vz = r.z[i + 1] - az, t = Math.min(1, Math.max(0, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))), ex = x - ax - vx * t, ez = z - az - vz * t, d = Math.sqrt(ex * ex + ez * ez); // asked thousands of times a second, and Math.hypot is slow
    if (d < bd) { bd = d; bi = i; bt = t; }
  }
  if (road >= 0) f(ROADS[road], bi, bt, bd);
}
export const onBridge = (r: Road, s: number, more = 0): boolean => { for (const b of r.bridges) if (s >= b[0] - more && s <= b[1] + more) return true; return false; };
/** The road whose asphalt is nearest, if its edge is less than `reach` metres away (at most 24; 0 = standing on it). */
export function roadAt(x: number, z: number, reach = 0): OnRoad | undefined {
  let best: OnRoad | undefined, gap = reach + 1e-6;
  eachRoad(x, z, (r, i, t, d) => {
    const half = r.half[i] + (r.half[i + 1] - r.half[i]) * t, g = d - half; if (g > gap) return;
    gap = g; const vx = r.x[i + 1] - r.x[i], vz = r.z[i + 1] - r.z[i], l = Math.hypot(vx, vz), s = r.s[i] + l * t, dx = vx / l, dz = vz / l;
    best = { road: r, s, side: -(x - r.x[i]) * dz + (z - r.z[i]) * dx, y: r.y[i] + (r.y[i + 1] - r.y[i]) * t, half, dx, dz, bridge: onBridge(r, s) };
  });
  return best;
}
/** Is this on the asphalt that rounds the corner between two roads? */
export function atCorner(x: number, z: number): boolean {
  let a = 9, b = 9; eachRoad(x, z, (r, i, t, d) => { const g = Math.max(0, d - r.half[i] - (r.half[i + 1] - r.half[i]) * t); if (r === cornerOf) a = Math.min(a, g); else if (g < a) { b = a; a = g; cornerOf = r; } else b = Math.min(b, g); }); cornerOf = undefined;
  return a < 6 && b < 6 && (6 - a) ** 2 + (6 - b) ** 2 > 33;
}
let cornerOf: Road | undefined;
/** The point at `s` metres along a road, `side` metres to the right of its middle. */
export function along(r: Road, s: number, side = 0): { x: number; y: number; z: number; dx: number; dz: number; half: number } {
  let a = 0, b = r.n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (r.s[m] <= s) a = m; else b = m; }
  const l = r.s[b] - r.s[a], t = Math.min(1, Math.max(0, (s - r.s[a]) / l)), dx = (r.x[b] - r.x[a]) / l, dz = (r.z[b] - r.z[a]) / l;
  return { x: r.x[a] + (r.x[b] - r.x[a]) * t - dz * side, y: r.y[a] + (r.y[b] - r.y[a]) * t, z: r.z[a] + (r.z[b] - r.z[a]) * t + dx * side, dx, dz, half: r.half[a] + (r.half[b] - r.half[a]) * t };
}
ROADS.forEach((r, me) => {
  for (const end of [0, 1] as const) {
    const i = end ? r.n - 1 : 0, x = r.x[i], z = r.z[i]; let bd = 4;
    eachRoad(x, z, (o, j, t, d) => { if (o === r || d >= bd) return; const to = ROADS.indexOf(o); if (to > me && o.joins.some(q => q.to === me)) return; bd = d; const s = o.s[j] + (o.s[j + 1] - o.s[j]) * t; r.joins = [...r.joins.filter(q => q.end !== end), { end, to, s }]; });
  }
});

export type DistrictKind = 'city' | 'core' | 'homes' | 'docks' | 'port' | 'works';
export interface Level { id: string; x: number; z: number; /** half sizes */ hx: number; hz: number; /** turn in degrees as on the map: + turns east towards south */ angle: number; /** height of the ground, the same all over */ y: number }
export interface District extends Level { kind: DistrictKind; vi: string; en: string; /** middle of one street to the middle of the next */ block: readonly [number, number]; /** width of its streets */ street: number }
const d = (id: string, kind: DistrictKind, vi: string, en: string, x: number, z: number, hx: number, hz: number, angle: number, block: readonly [number, number], y: number): District =>
  ({ id, kind, vi, en, x, z, hx, hz, angle, block, y, street: kind === 'city' || kind === 'core' ? 9 : 6.5 });
/** Building ground. Until somebody builds there it is a meadow with trees; `claim()` in ./squares.ts takes a piece of it. */
export const DISTRICTS: readonly District[] = [
  d('city', 'city', 'Thành phố Pollan', 'Pollan City', 985, 120, 240, 280, 0, [74, 52], 2.6),
  d('core', 'core', 'Trung tâm Pollan', 'Pollan Centre', 1110, 150, 105, 190, 0, [62, 58], 2.6), // lies inside the city
  d('homesW', 'homes', 'Khu Tây', 'Westside', 640, 190, 140, 250, -8, [92, 56], 2.6),
  d('oldQuarter', 'homes', 'Chợ Cũ', 'Old Quarter', 720, -180, 170, 130, -14, [88, 54], 2.6),
  d('homesN', 'homes', 'Khu Bắc', 'Northside', 960, -190, 130, 90, -14, [80, 52], 2.6),
  d('homesS', 'homes', 'Khu Nam', 'Southside', 1010, 645, 170, 104, 2, [84, 54], 1.8),
  d('docks', 'docks', 'Cảng Băng', 'Ice Port', 1150, 860, 75, 95, 14, [74, 66], 1.2),
  d('harbour', 'port', 'Cảng Cá Cơm', 'Anchovy Harbour', -1790.6, 371.2, 49, 58, -17, [76, 50], 0.3),
  d('redDune', 'homes', 'Biển Đồi Đỏ', 'Red Dune Beach', -1627.2, 1327.9, 130, 62, -38, [78, 50], 2.2),
  d('market', 'port', 'Chợ Nổi', 'Floating Market', -640, 1450, 80, 105, 6, [74, 48], 0.2),
  d('fishing', 'port', 'Làng Chài', 'Fishing Village', 20, 1440, 140, 80, 6, [80, 50], 0.6),
  d('lantern', 'homes', 'Làng Đèn Lồng', 'Lantern Village', -280, 470, 150, 95, -10, [80, 50], 2.2),
  d('scouts', 'homes', 'Trại Cánh Cụt Con', 'Scout Camp', -640, 380, 130, 70, 6, [76, 50], 6.5),
  d('snowflake', 'homes', 'Thị trấn Bông Tuyết', 'Snowflake Town', -1180, -690, 120, 75, 32, [74, 48], 42),
  d('farm', 'homes', 'Nông trại Từ vựng', 'Pollan Farm', -9, 1038, 48, 36, 18.335, [96, 72], -0.36), // along a track of the rice plain, see ./fields.ts
  d('works', 'works', 'Nhà máy Kem', 'Ice Cream Factory', 210, 430, 110, 110, 8, [74, 56], 5),
];
/** Level ground for one big thing. Homes on the keys have no level ground: build them on stilts. */
export const SITES: readonly Level[] = [
  { id: 'academy', x: 432, z: 235, hx: 66, hz: 120, angle: 0, y: 2.6 },
  { id: 'airport', x: 735, z: 1062, hx: 330, hz: 98, angle: -9, y: 0.6 },
  { id: 'stadium', x: 915, z: 482, hx: 56, hz: 46, angle: 0, y: 2.2 },
  { id: 'circuit', x: 650, z: 585, hx: 154, hz: 106, angle: 0, y: 2.6 },
  { id: 'light', x: -1608, z: -832, hx: 16, hz: 12, angle: 0, y: 6 },
  { id: 'lookout', x: -1322, z: -288, hx: 20, hz: 13, angle: -36.87, y: 64 },
  { id: 'summit', x: -1462, z: -536, hx: 26, hz: 15, angle: 8, y: 162 },
];
/** Middle line of the Belly Slide Circuit, closed; 11.5 m wide. */
export const CIRCUIT: readonly (readonly [number, number])[] = [[560, 520], [650, 492], [750, 520], [785, 600], [730, 660], [680, 612], [610, 620], [590, 680], [520, 660], [508, 580]];
/** The little train round the west and north of the city. */
export const RAILWAY: readonly (readonly [number, number])[] = [[-1640, 150], [-1500, 420], [-1290, 520], [-1090, 480], [-1000, 470], [-700, 440], [-420, 420], [-200, 400], [-60, 410], [330, 480], [560, 360], [840, 330], [1010, 300]];

/** Where a point lies inside a piece of level ground, measured along its own two sides from its middle. */
export function inside(l: Level, x: number, z: number): { u: number; v: number } { const a = l.angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), p = x - l.x, q = z - l.z; return { u: p * c + q * s, v: -p * s + q * c }; }
export function outside(l: Level, u: number, v: number): { x: number; z: number } { const a = l.angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: l.x + u * c - v * s, z: l.z + u * s + v * c }; }
const holds = (l: Level, x: number, z: number, more: number) => { const p = inside(l, x, z); return Math.abs(p.u) <= l.hx + more && Math.abs(p.v) <= l.hz + more; };
/** The district a point lies in; the city centre before the city round it. */
export function districtAt(x: number, z: number, more = 0): District | undefined { return holds(DISTRICTS[1], x, z, more) ? DISTRICTS[1] : DISTRICTS.find(l => holds(l, x, z, more)); }
export function siteAt(x: number, z: number, more = 0): Level | undefined { return SITES.find(l => holds(l, x, z, more)); }

/** Districts, sites and places that can be visited. Until its builder calls ready('…') a place is open country: no name, no sign, no kerb, not on the map, and trees grow there. */
export const READY = new Set<string>(['town', 'academy', 'lookout', 'summit', /* land that needs nobody to build it */ 'pass', 'egg', 'rocks', 'lastStep', 'terraces', 'mountain', 'delta', 'lake', 'keys', 'hills']);
export function ready(...ids: string[]): void { for (const i of ids) READY.add(i); }
/** Finished places that fill only a part of their ground: round what they claim() the trees go on as in open country. */
export const WILD = new Set<string>();
export function wild(id: string): void { WILD.add(id); }
/** The finished district or site a point lies in. */
export function settledAt(x: number, z: number, more = 0): Level | undefined { const l = districtAt(x, z, more) ?? siteAt(x, z, more); return l && READY.has(l.id) ? l : undefined; }

export interface River { x: Float64Array; z: Float64Array; /** height of the water */ y: Float64Array; half: Float64Array; n: number; /** runs down from the mountain; the others lie at sea level */ falls: boolean }
export const RIVERS: readonly River[] = RIVER_LINES.map((l, k) => {
  const p = steps(l, 4).map(q => q.map(v => v / 10));
  return { x: Float64Array.from(p, q => q[0]), z: Float64Array.from(p, q => q[1]), y: Float64Array.from(p, q => q[2]), half: Float64Array.from(p, q => q[3]), n: p.length, falls: k === 0 || k === 6 };
});
/** Lines where land meets water, closed, x and z in turn. The first is the main island; then islets, lake and ponds. */
export const SHORES: readonly (readonly number[])[] = SHORE_LINES.map(l => steps(l, 2).flat());
/** Low green islands in the bay: middle, reach and height in metres; `wide` as a part of the length, which way it lies, and where a lighthouse stands. Drawn by isles.ts and on the map. The middle of the view from the beach stays open. */
export const ISLES: readonly { x: number; z: number; r: number; h: number; wide?: number; turn?: number; light?: number }[] = [
  { x: -215, z: -482, r: 84, h: 30, wide: 0.42, turn: 0.12, light: 0.1 }, { x: -84, z: -428, r: 50, h: 13 }, { x: -52, z: -372, r: 11, h: 2 }, { x: 104, z: -452, r: 62, h: 17 }, { x: 160, z: -398, r: 17, h: 4 }, { x: -330, z: -590, r: 40, h: 10 }, { x: 330, z: -720, r: 66, h: 19 },
  { x: -170, z: -760, r: 100, h: 30 }, { x: -430, z: -680, r: 70, h: 20 }, { x: -580, z: -760, r: 88, h: 26 },
];
/** Wind turbines far out in the shallow sea. */
export const TURBINES: readonly (readonly [number, number])[] = Array.from({ length: 9 }, (_, i) => [176 + i * 27, -640 - (i % 2) * 34 - i * 3] as const);

export interface Place { id: string; vi: string; en: string; x: number; z: number; /** how far its name reaches */ r: number; kind: 'area' | 'spot' }
const spot = (id: string, vi: string, en: string, x: number, z: number, r: number, kind: Place['kind'] = 'spot'): Place => ({ id, vi, en, x, z, r, kind });
export const PLACES: readonly Place[] = [
  spot('zoo', 'Thảo Cầm Viên', 'Saigon Zoo', 306, -15, 62), spot('benThanh', 'Chợ Bến Thành', 'Bến Thành Market', 932.6, 14.1, 34), spot('cathedral', 'Nhà thờ Đức Bà', 'Notre-Dame Cathedral', 986, 97, 26), spot('postOffice', 'Bưu điện Thành phố', 'Central Post Office', 1028, 97, 22),
  spot('opera', 'Nhà hát Thành phố', 'Opera House', 879, 148, 28), spot('cityHall', 'UBND Thành phố', 'City Hall', 858, -90, 30), spot('palace', 'Dinh Độc Lập', 'Independence Palace', 1006, 249, 32), spot('bitexco', 'Tháp Búp Sen', 'Lotus Tower', 1002, 160, 26), spot('landmark81', 'Tháp Bó Tre', 'Bamboo Tower', 1065, 131, 30),
  spot('town', 'Thị trấn Pollan', 'Pollan Town', 0, -100, 110), spot('academy', 'Trường Pollan', 'Pollan Academy', 432, 78, 146), spot('beach', 'Bãi Cánh Cụt', 'Penguin Beach', 1482, 210, 110), spot('port', 'Cảng Băng', 'Ice Port', 1140, 890, 150),
  spot('airport', 'Sân bay Cánh Cụt', 'Penguin Airport', 735, 1062, 300), spot('circuit', 'Trường đua Trượt Bụng', 'Belly Slide Circuit', 650, 585, 170), spot('stadium', 'Sân vận động Pollan', 'Pollan Stadium', 915, 482, 80), spot('factory', 'Nhà máy Kem', 'Ice Cream Factory', 210, 430, 150),
  spot('pass', 'Đèo Lạch Bạch', 'Waddle Pass', 60, 180, 130), spot('egg', 'Đảo Trứng Vàng', 'Golden Egg Island', 40, -640, 110), spot('harbour', 'Cảng Cá Cơm', 'Anchovy Harbour', -1800, 374, 120), spot('snowflake', 'Thị trấn Bông Tuyết', 'Snowflake Town', -1180, -690, 150),
  spot('light', 'Hải đăng Mỏ Vàng', 'Yellow Beak Light', -1608, -832, 100), spot('terraces', 'Ruộng bậc thang', 'Rice Terraces', -830, 130, 170), spot('scouts', 'Trại Cánh Cụt Con', 'Scout Camp', -640, 380, 140), spot('lantern', 'Làng Đèn Lồng', 'Lantern Village', -280, 470, 160),
  spot('market', 'Chợ Nổi', 'Floating Market', -640, 1450, 130), spot('fishing', 'Làng Chài', 'Fishing Village', 20, 1440, 150), spot('redDune', 'Biển Đồi Đỏ', 'Red Dune Beach', -1610, 1350, 180), spot('farm', 'Nông trại Từ vựng', 'Pollan Farm', -9, 1038, 90),
  spot('homesW', 'Khu Tây', 'Westside', 640, 190, 250), spot('homesN', 'Khu Bắc', 'Northside', 960, -190, 130), spot('homesS', 'Khu Nam', 'Southside', 1010, 645, 180),
  spot('oldQuarter', 'Chợ Cũ', 'Old Quarter', 720, -180, 190), spot('rocks', 'Hòn Cánh Cụt Con', 'Baby Penguin Rocks', -700, -650, 160), spot('lastStep', 'Bước Chân Cuối', 'Last Step', 1960, -1010, 110),
  spot('city', 'Thành phố Pollan', 'Pollan City', 985, 120, 420, 'area'), spot('mountain', 'Núi Cánh Cụt', 'Penguin Mountain', -1380, -330, 480, 'area'), spot('delta', 'Đồng bằng Sông Nắng', 'Rice Delta', -420, 1250, 520, 'area'), spot('mangrove', 'Mê cung Rừng Đước', 'Mangrove Maze', 600, 1330, 380, 'area'),
  spot('lake', 'Hồ Tập Bơi', 'Swim School Lake', -720, 690, 270, 'area'), spot('keys', 'Chuỗi Dấu Chân', 'Footprint Keys', 1560, -860, 560, 'area'), spot('hills', 'Đồi Mầm Xanh', 'Sprout Hills', -535, 95, 400, 'area'),
];
/** The name to show for a point: the spot it is in, else the wider area, else nothing (open country). */
export function placeNear(x: number, z: number): Place | undefined {
  let best: Place | undefined, b = 1;
  for (const p of PLACES) { if (!READY.has(p.id)) continue; const q = Math.hypot(x - p.x, z - p.z) / p.r + (p.kind === 'area' ? 1 : 0); if (q < (p.kind === 'area' ? 2 : 1) && (!best || q < b)) { best = p; b = q; } }
  return best;
}
