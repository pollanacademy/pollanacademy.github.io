/**
 * The way from one place to another, along streets. Rules only, no drawing.
 * Streets are polylines in metres (north = -Z). The town's are below; with ISLAND.on the roads of src/island/plan.ts join them; addWays() takes any others.
 */
import { ROADS as LAND, along } from '../island/plan.ts';
import { ISLAND } from './config.ts';
import { BUILDINGS, FOUNTAIN, MARKET, PIER, PROM, ROADS, SHOWROOM, STAIRS, STAIR_RUN, WALLS } from './town.ts';

type Pt = readonly [x: number, z: number];
export type Going = 'foot' | 'drive';
/** One street. Ways that touch or cross are joined there by themselves; one that goes `over` others (a bridge) only at its ends. */
export interface Way { pts: readonly Pt[]; /** a road without a pavement is for 'both' */ use: Going | 'both'; over?: boolean }
/** A corner of the way. `foot`: from here on one walks, the vehicle stays behind. */
export interface Turn { x: number; z: number; foot?: true }
/** From where one is to where one wants to be, both ends included. */
export type Route = readonly Turn[];

const BIT = 8, NEAR = 7.5, WALK = 3; // longest piece of a pavement, how far a pavement lies from its road, and how much walking counts while driving
/** Cuts the corners of a line. */
function soft(p: Pt[], r: number): Pt[] {
  return p.flatMap((c, i): Pt[] => {
    if (!i || i === p.length - 1) return [c]; const to = (q: Pt): Pt => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]), k = Math.min(0.5, r / l); return [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]; };
    const a = to(p[i - 1]), b = to(p[i + 1]); return [a, [0.25 * a[0] + 0.5 * c[0] + 0.25 * b[0], 0.25 * a[1] + 0.5 * c[1] + 0.25 * b[1]], b];
  });
}

const [ENTRY, PALM, SEA, SW, SE] = ROADS, X0 = SW.c, X1 = SE.c, KERB_N = -129.3, SIDE = 61.5, OUT = 69.8, F = FOUNTAIN, FR = F.r + 1.9, PZ = -140.5, SAND = PROM.z0 - STAIR_RUN - 2.9;
const round = Array.from({ length: 13 }, (_, i): Pt => [F.x + Math.sin(i * Math.PI / 6) * FR, F.z + Math.cos(i * Math.PI / 6) * FR]);
const foot = (...pts: Pt[]): Way => ({ pts, use: 'foot' });
/** The town that stands today. */
export const TOWN_WAYS: readonly Way[] = [
  { use: 'drive', pts: soft([[0, PALM.c], [X1, PALM.c], [X1, SEA.c], [X0, SEA.c], [X0, PALM.c], [0, PALM.c]], 4.5) },
  { use: 'drive', pts: [[ENTRY.c, PALM.c], [ENTRY.c, ENTRY.b - 1.4]] }, { use: 'drive', pts: [[X1, SHOWROOM.z], [SHOWROOM.x + 4, SHOWROOM.z]] },
  // pavements round the block and across the roads
  foot([-SIDE, -76.4], [SIDE, -76.4], [SIDE, KERB_N], [-SIDE, KERB_N], [-SIDE, -76.4]), foot([-OUT, -68.35], [OUT, -68.35], [OUT, PZ], [-OUT, PZ], [-OUT, -68.35]), foot([0, -76.4], [0, ENTRY.b - 1]),
  foot([0, KERB_N], [1.2, -130.6], [1.2, PZ]), foot([-45, KERB_N], [-45, PZ]), foot([PIER.x, KERB_N], [PIER.x, PIER.head.z0 - 4]), foot([PIER.x - 4, PIER.head.z0 - 4], [PIER.x + 4, PIER.head.z0 - 4]),
  // the square, lantern street to the west, market street to the east, and the ways through to the sea
  { use: 'foot', pts: round }, foot([0, -76.4], [0, F.z + FR]), foot([0, F.z - FR], [0, KERB_N]),
  foot([-OUT, -92], [-22, -92], [-14, -90.8], [F.x - FR, F.z]), foot([F.x + FR, F.z], [9.5, -93], [18, -93], [22, -92], [OUT, -92]),
  foot([0, -101.5], [-17, -101.5], [-18.4, -99], [-18.4, -91.4]), foot([0, -101.5], [13.5, -101.6], [18.3, -99], [18.3, -92.9]), foot([0, -80.4], [2.6, -81], [6.2, -83.4], [6.2, -88], round[2]),
  foot([-22, -92], [-22.2, -104], [-22.6, -113], [-19.6, -119], [-19.6, KERB_N]), foot([19.4, -92.7], [19.9, -104], [22, -110], [21, -115.6], [19.2, -118.8], [19, KERB_N]), foot([-22.4, -116], [-37.4, -116], [-54, -116]),
  foot([19.8, -92.5], [21.6, -84.2], [59.2, -84.2], [SIDE, -84.2]), foot([MARKET.x0 - 3.4, -84.2], [21.6, -76.4]),
  // showroom: to the desk and to the workshop
  foot([SIDE, SHOWROOM.z], [54, SHOWROOM.z], [48.6, SHOWROOM.z], [SHOWROOM.dealer.x, SHOWROOM.dealer.z]), foot([54, SHOWROOM.z], [53.4, SHOWROOM.garage.z], [SHOWROOM.garage.x, SHOWROOM.garage.z]),
  // down to the sand, which the pier divides
  ...STAIRS.map(x => foot([x, PZ], [x, SAND])), foot([-56, SAND], [PIER.x - 3, SAND]), foot([PIER.x + 3, SAND], [62, SAND]),
];

/** The roads of the island, without the points that lie on a straight line. They have no pavement, so one walks and drives on them; a bridge crosses what is below without a turning. */
export function islandWays(): Way[] {
  const keep: Set<number>[] = LAND.map(() => new Set()), out: Way[] = [], mid = (i: number, s: number): Pt => { const p = along(LAND[i], s); return [p.x, p.z]; };
  LAND.forEach((r, i) => { keep[i].add(0).add(r.length); for (const b of r.bridges) keep[i].add(b[0]).add(b[1]); for (const j of r.joins) keep[j.to].add(j.s); });
  LAND.forEach((r, i) => {
    const s = [...keep[i]].filter(v => v >= 0 && v <= r.length).sort((a, b) => a - b), ends = [0, 1].map(e => r.joins.find(j => j.end === e)), at = (v: number): Pt => { const j = v === 0 ? ends[0] : v === r.length ? ends[1] : undefined; return j ? mid(j.to, j.s) : mid(i, v); };
    let run: Pt[] = [at(s[0])], over = false; const done = () => { if (run.length > 1) out.push({ pts: run, use: 'both', ...(over && { over }) }); run = run.slice(-1); };
    const thin = (a: number, b: number): Pt[] => { const p = at(a), q = at(b), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let far = 0.5, m = -1; for (let v = a + 5; v < b - 2; v += 5) { const c = mid(i, v), d = Math.abs((c[0] - p[0]) * (q[1] - p[1]) - (c[1] - p[1]) * (q[0] - p[0])) / l; if (d > far) { far = d; m = v; } } return m < 0 ? [q] : [...thin(a, m), ...thin(m, b)]; };
    for (let k = 0; k + 1 < s.length; k++) { if (s[k + 1] - s[k] < 0.05) continue; const b = r.bridges.some(q => (s[k] + s[k + 1]) / 2 > q[0] && (s[k] + s[k + 1]) / 2 < q[1]); if (b !== over || b) { done(); over = b; } run.push(...thin(s[k], s[k + 1])); }
    done();
  });
  // from the edge of the town onto its streets
  for (const [x, z, to, on] of [[69.2, PALM.c, 61.5, PALM.c], [-69.2, PALM.c, -61.5, PALM.c], [69.2, SEA.c, 61.5, SEA.c], [-69.2, SEA.c, -61.5, SEA.c], [ENTRY.c, ENTRY.b, ENTRY.c, ENTRY.b - 2]]) out.push({ pts: [[x, z], [to, on]], use: 'both' });
  // and round the outside of its corners, so that nobody drives past the turning and comes back
  for (const x of [X0, X1]) for (const [z, q] of [[PALM.c, -1], [SEA.c, 1]]) out.push({ pts: soft([[Math.sign(x) * 69.2, z], [x, z], [x, z + q * 6]], 2.4), use: 'both' });
  return out;
}

type Box = [x0: number, z0: number, x1: number, z1: number];
/** Boxes no line may cut through: houses and the walls between them. */
const SOLID: Box[] = [
  ...BUILDINGS.map((b): Box => { const s = b.face === 's' ? -1 : 1, i = b.style === 'arcade' ? 2.1 : 0; return [b.x - b.w / 2, Math.min(b.z + s * i, b.z + s * b.d), b.x + b.w / 2, Math.max(b.z + s * i, b.z + s * b.d)]; }),
  ...WALLS.map((w): Box => [Math.min(w[0], w[2]) - 0.1, Math.min(w[1], w[3]) - 0.1, Math.max(w[0], w[2]) + 0.1, Math.max(w[1], w[3]) + 0.1]),
  [F.x - 2.6, F.z - 2.6, F.x + 2.6, F.z + 2.6], [SHOWROOM.x - SHOWROOM.d - 0.3, SHOWROOM.z - SHOWROOM.w / 2, SHOWROOM.x - SHOWROOM.d, SHOWROOM.z + SHOWROOM.w / 2], ...[-1, 1].map((q): Box => [SHOWROOM.x - SHOWROOM.d, SHOWROOM.z + q * 5.65 - 0.15, SHOWROOM.x, SHOWROOM.z + q * 5.65 + 0.15]),
  [PIER.x - 1.9, PIER.z1, PIER.x - 1.7, PIER.z0], [PIER.x + 1.7, PIER.z1, PIER.x + 1.9, PIER.z0],
];
/** Can one see from a to b past the houses? */
export function clear(ax: number, az: number, bx: number, bz: number): boolean {
  const dx = bx - ax, dz = bz - az;
  for (const [x0, z0, x1, z1] of SOLID) {
    if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(az, bz) < z0 || Math.min(az, bz) > z1) continue;
    let a = 0, b = 1; const cut = (p: number, d: number, lo: number, hi: number) => { if (Math.abs(d) < 1e-9) return p > lo && p < hi; const s = (lo - p) / d, t = (hi - p) / d; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)); return a < b; };
    if (cut(ax, dx, x0, x1) && cut(az, dz, z0, z1)) return false;
  }
  return true;
}

// ---- the net: points, and pieces of street between them
interface Net { x: number[]; z: number[]; /** pieces: ends, length, and who may use them (1 foot, 2 drive) */ a: number[]; b: number[]; len: number[]; use: number[]; links: number[][]; /** the road next to a pavement: [point on the road, metres], and the other way round */ kerb: ([number, number] | null)[]; curbs: [number, number][][] }
function build(ways: readonly Way[]): Net {
  interface Seg { ax: number; az: number; bx: number; bz: number; use: number; over: boolean; end: number; cut: number[]; /** its two corners, for a bridge with bends */ own: string[] }
  const S: Seg[] = [], N: Net = { x: [], z: [], a: [], b: [], len: [], use: [], links: [], kerb: [], curbs: [] }, at = new Map<string, number[]>();
  for (const [m, w] of ways.entries()) for (let i = 0; i + 1 < w.pts.length; i++) {
    const [ax, az] = w.pts[i], [bx, bz] = w.pts[i + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; const n = w.use === 'foot' ? Math.ceil(l / BIT) : 1;
    S.push({ ax, az, bx, bz, use: w.use === 'both' ? 3 : w.use === 'foot' ? 1 : 2, over: !!w.over, end: (i ? 0 : 1) + (i + 2 < w.pts.length ? 0 : 2), cut: Array.from({ length: n + 1 }, (_, k) => k / n), own: [`${m}:${i}`, `${m}:${i + 1}`] });
  }
  const long = (s: Seg) => Math.hypot(s.bx - s.ax, s.bz - s.az), onto = (s: Seg, x: number, z: number) => { const dx = s.bx - s.ax, dz = s.bz - s.az, t = Math.min(1, Math.max(0, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz))); return [t, Math.hypot(s.ax + dx * t - x, s.az + dz * t - z)]; };
  for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) {
    const s = S[i], t = S[j], g = s.use & t.use ? 0.6 : NEAR; if (Math.max(s.ax, s.bx) + g < Math.min(t.ax, t.bx) || Math.max(t.ax, t.bx) + g < Math.min(s.ax, s.bx) || Math.max(s.az, s.bz) + g < Math.min(t.az, t.bz) || Math.max(t.az, t.bz) + g < Math.min(s.az, s.bz)) continue;
    if (!(s.use & t.use)) { const [f, r] = s.use === 1 ? [s, t] : [t, s]; if (!r.over) for (const k of f.cut) { const [u, d] = onto(r, f.ax + (f.bx - f.ax) * k, f.az + (f.bz - f.az) * k); if (d < NEAR) r.cut.push(u); } continue; }
    for (const [p, q] of [[s, t], [t, s]]) for (const e of [0, 1]) { if (p.over && !(p.end & (e + 1))) continue; const [u, d] = onto(q, e ? p.bx : p.ax, e ? p.bz : p.az); if (d < 0.6 && (!q.over || (u < 0.01 && q.end & 1) || (u > 0.99 && q.end & 2))) q.cut.push(u); }
    if (s.over || t.over) continue;
    const ux = s.bx - s.ax, uz = s.bz - s.az, vx = t.bx - t.ax, vz = t.bz - t.az, k = ux * vz - uz * vx; if (Math.abs(k) < 1e-6) continue; const p = ((t.ax - s.ax) * vz - (t.az - s.az) * vx) / k, q = ((t.ax - s.ax) * uz - (t.az - s.az) * ux) / k; if (p > 0 && p < 1 && q > 0 && q < 1) { s.cut.push(p); t.cut.push(q); }
  }
  const key = (i: number, j: number) => `${i},${j}`, point = (x: number, z: number, over: boolean, own = '') => {
    const o = own && at.get(own); if (o) return o[0];
    const i = Math.round(x), j = Math.round(z); if (!over) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const n of at.get(key(i + a, j + b)) ?? []) if (Math.hypot(N.x[n] - x, N.z[n] - z) < 0.65) return n;
    const n = N.x.length; N.x.push(x); N.z.push(z); N.links.push([]); if (own) at.set(own, [n]); if (!over) { const k = key(i, j), l = at.get(k); if (l) l.push(n); else at.set(k, [n]); } return n;
  };
  for (const s of S) {
    let was = -1; for (const k of s.cut.sort((a, b) => a - b)) { const free = s.over && !(k < 0.01 && s.end & 1) && !(k > 0.99 && s.end & 2), n = point(s.ax + (s.bx - s.ax) * k, s.az + (s.bz - s.az) * k, free, free ? (k < 0.01 ? s.own[0] : k > 0.99 ? s.own[1] : '') : ''); if (was >= 0 && n !== was) { const e = N.a.length; N.a.push(was); N.b.push(n); N.len.push(Math.hypot(N.x[n] - N.x[was], N.z[n] - N.z[was])); N.use.push(s.use); N.links[was].push(e); N.links[n].push(e); } was = n; }
  }
  // where a pavement runs beside a road one can stop and get off
  const has = N.links.map(l => l.reduce((u, e) => u | N.use[e], 0)), cells = new Map<string, number[]>(); N.curbs = has.map(() => []);
  has.forEach((u, n) => { if (u & 2) { const k = key(Math.round(N.x[n] / NEAR), Math.round(N.z[n] / NEAR)), l = cells.get(k); if (l) l.push(n); else cells.set(k, [n]); } });
  N.kerb = has.map((u, n) => { if (!(u & 1)) return null; if (u & 2) return [n, 0]; let best = NEAR, to: [number, number] | null = null; const i = Math.round(N.x[n] / NEAR), j = Math.round(N.z[n] / NEAR); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const m of cells.get(key(i + a, j + b)) ?? []) { const d = Math.hypot(N.x[m] - N.x[n], N.z[m] - N.z[n]); if (d < best) { best = d; to = [m, d]; } } return to; });
  N.kerb.forEach((k, n) => { if (k) N.curbs[k[0]].push([n, k[1]]); });
  return N;
}

let net: Net | null = null, more: Way[] = [], whole = false;
/** Streets from somewhere else. They join the town's where they touch. Call it before the game starts; the net is made on first use. */
export function addWays(ways: readonly Way[]): void { more = [...more, ...ways]; net = null; }
const network = (): Net => { if (!net || whole !== ISLAND.on) { whole = ISLAND.on; net = build([...TOWN_WAYS, ...(whole ? islandWays() : []), ...more]); } return net; };

// ---- the search. Three stages: riding back to a road (0), on the road (1), and walking (2). On foot there is only the last.
let D = new Float64Array(0), from = new Int32Array(0); const HEAP: number[] = [], KEY: number[] = [];
const push = (v: number, k: number) => { let i = HEAP.length; HEAP.push(v); KEY.push(k); while (i) { const p = (i - 1) >> 1; if (KEY[p] <= k) break; HEAP[i] = HEAP[p]; KEY[i] = KEY[p]; i = p; } HEAP[i] = v; KEY[i] = k; };
const pop = () => { const v = HEAP[0], l = HEAP.pop()!, k = KEY.pop()!; if (HEAP.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= HEAP.length) break; if (c + 1 < HEAP.length && KEY[c + 1] < KEY[c]) c++; if (KEY[c] >= k) break; HEAP[i] = HEAP[c]; KEY[i] = KEY[c]; i = c; } HEAP[i] = l; KEY[i] = k; } return v; };

interface Door { e: number; x: number; z: number; d: number }
/** The best few places to get onto the net from a point. */
function doors(N: Net, x: number, z: number, use: number, reach = 60): Door[] {
  const all: Door[] = [], seen: Door[] = [];
  for (let e = 0; e < N.a.length; e++) { if (!(N.use[e] & use)) continue; const a = N.a[e], b = N.b[e], ax = N.x[a], az = N.z[a], dx = N.x[b] - ax, dz = N.z[b] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z); if (d < reach) all.push({ e, x: px, z: pz, d }); }
  if (!all.length) return reach < 1e4 && reach > 9 ? doors(N, x, z, use, 1e5) : [];
  all.sort((a, b) => a.d - b.d); for (const o of all) { if (seen.length && (seen.length >= 8 || o.d > seen[0].d + 14)) break; if (clear(x, z, o.x, o.z)) seen.push(o); }
  return seen.length ? seen : [all[0]];
}

/**
 * The way from `a` to `b`. On foot it keeps to pavements and crossings; driving keeps to roads and ends with the walk from the kerb.
 * Pure: the same places always give the same line.
 */
export function route(a: { x: number; z: number }, b: { x: number; z: number }, going: Going): Route {
  const drive = going === 'drive', S: Turn = { x: a.x, z: a.z }, E: Turn = { x: b.x, z: b.z }; if (Math.hypot(a.x - b.x, a.z - b.z) < 9 && clear(a.x, a.z, b.x, b.z)) return [S, E];
  const N = network(), n = N.x.length; if (D.length < n * 3) { D = new Float64Array(n * 3); from = new Int32Array(n * 3); } D.fill(1e12); HEAP.length = KEY.length = 0; const air = (v: number) => Math.hypot(N.x[v] - b.x, N.z[v] - b.z); // no way is shorter than that
  const first: Door[] = [], seed = (list: Door[], stage: number, w: number, off: number) => { for (const o of list) { first.push(o); for (const v of [N.a[o.e], N.b[o.e]]) { const c = o.d * off + Math.hypot(N.x[v] - o.x, N.z[v] - o.z) * w, s = v + stage * n; if (c < D[s]) { D[s] = c; from[s] = -first.length; push(s, c + air(v)); } } } };
  if (!drive) seed(doors(N, a.x, a.z, 1), 2, 1, 1.4); else { const near = doors(N, a.x, a.z, 2, 5); if (near.length) seed(near.slice(0, 2), 1, 1, 1); else { const l = doors(N, a.x, a.z, 3); seed(l, 0, WALK, WALK); seed(l.filter(o => N.use[o.e] === 3), 1, 1, WALK); } }
  // the ways in at the other end
  const last = new Map<number, { door: Door; c: number }[]>(), goal = (list: Door[], stage: number, w: number, off: number) => { for (const o of list) for (const v of [N.a[o.e], N.b[o.e]]) { const s = v + stage * n, l = last.get(s) ?? []; l.push({ door: o, c: Math.hypot(N.x[v] - o.x, N.z[v] - o.z) * w + o.d * off }); last.set(s, l); } };
  const w2 = drive ? WALK : 1, by = doors(N, b.x, b.z, 1); goal(by, 2, w2, w2 * 1.4); if (drive) { goal(doors(N, b.x, b.z, 2, 9).slice(0, 2), 1, 1, WALK); goal(by.filter(o => N.use[o.e] === 3), 1, 1, w2 * 1.4); }
  let best = 1e12, stop = -1, same: Door | null = null, out: Door | null = null;
  // both ends beside the same piece of street
  for (const f of first) for (const l of last.values()) for (const o of l) if (o.door.e === f.e && (N.use[f.e] & (drive ? 2 : 1))) { const c = f.d * 1.4 + Math.hypot(f.x - o.door.x, f.z - o.door.z) + o.door.d * w2 * 1.4; if (c < best) { best = c; same = f; out = o.door; } }
  while (HEAP.length) {
    const f = KEY[0], s = pop(), k = D[s]; if (f >= best) break; const st = Math.floor(s / n), v = s - st * n; if (f > k + air(v) + 1e-9) continue;
    for (const o of last.get(s) ?? []) if (k + o.c < best) { best = k + o.c; stop = s; out = o.door; same = null; }
    const go = (t: number, c: number) => { if (c < D[t] - 1e-9) { D[t] = c; from[t] = s + 1; push(t, c + air(t % n)); } };
    const use = st === 1 ? 2 : st ? 1 : 3, w = st === 1 ? 1 : w2; for (const e of N.links[v]) if (N.use[e] & use) go((N.a[e] === v ? N.b[e] : N.a[e]) + st * n, k + N.len[e] * w);
    const c = N.kerb[v]; if (!st && c) go(c[0] + n, k + c[1] * WALK); if (st === 1) for (const m of N.curbs[v]) go(m[0] + 2 * n, k + m[1] * WALK + 2);
  }
  if (!out) return drive ? [{ ...S, foot: true }, E] : [S, E];
  const back: Turn[] = [E, { x: out.x, z: out.z }];
  if (same) { back.push({ x: same.x, z: same.z }); if (drive) back[1].foot = true; }
  else { if (drive && stop < 2 * n) back[1].foot = true; for (let s = stop; ;) { const st = Math.floor(s / n), t: Turn = { x: N.x[s - st * n], z: N.z[s - st * n] }, p = from[s]; back.push(t); if (p < 0) { back.push({ x: first[-p - 1].x, z: first[-p - 1].z }); break; } s = p - 1; if (drive && st === 2 && s < 2 * n) { const v = s % n; back.push({ x: N.x[v], z: N.z[v], foot: true }); } } }
  back.push(S);
  // turned round, without points that lie on a straight line or on top of each other
  const pts: Turn[] = []; for (const p of back.reverse()) {
    const m = pts.length, v = pts[m - 1], u = pts[m - 2]; if (v && Math.hypot(v.x - p.x, v.z - p.z) < 0.05) { if (p.foot) v.foot = true; if (p === E) { v.x = p.x; v.z = p.z; } continue; }
    if (u && !v.foot && Math.abs((v.x - u.x) * (p.z - v.z) - (v.z - u.z) * (p.x - v.x)) < 0.02 * Math.hypot(p.x - u.x, p.z - u.z) && (v.x - u.x) * (p.x - v.x) + (v.z - u.z) * (p.z - v.z) > 0) pts[m - 1] = p; else pts.push(p);
  }
  return pts;
}
export function lengthOf(r: Route): number { let l = 0; for (let i = 1; i < r.length; i++) l += Math.hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z); return l; }

// ---- one target at a time
export type TargetBy = 'job' | 'place' | 'map' | 'vehicle' | 'friend';
export interface Target { x: number; z: number; by: TargetBy; /** what it is, for a label: a place, a house, a vehicle */ id?: string; /** a friend's name */ name?: string }
/** Keeps the line to the target up to date. It is worked out again only when one leaves it, gets on or off, or wants to go elsewhere. */
export class Guide {
  target: Target | null = null; /** Metres still to go along the line. */ left = 0;
  /** The same array until the way really changes. */ line: Route | null = null;
  private going: Going = 'foot'; private wait = 0;
  set(t: Target | null) { this.target = t; this.line = null; this.left = 0; this.wait = 0; }
  /** True once, when the target is reached. */
  tick(dt: number, at: { x: number; z: number }, going: Going): boolean {
    const t = this.target; if (!t) return false; const near = Math.hypot(t.x - at.x, t.z - at.z);
    if (t.by !== 'job' && near < (going === 'drive' ? 7 : 3)) { this.set(null); return true; }
    this.wait -= dt; let off = 1e9, i = 0, nx = at.x, nz = at.z, l = this.line; if (l && going === this.going) for (let k = 0; k + 1 < l.length; k++) { const dx = l[k + 1].x - l[k].x, dz = l[k + 1].z - l[k].z, u = Math.min(1, Math.max(0, ((at.x - l[k].x) * dx + (at.z - l[k].z) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(l[k].x + dx * u - at.x, l[k].z + dz * u - at.z); if (d <= off) { off = d; i = k; nx = l[k].x + dx * u; nz = l[k].z + dz * u; } }
    if (!l || (this.wait <= 0 && (going !== this.going || off > (going === 'drive' ? 8 : 5) || (off > 1.5 && !clear(at.x, at.z, nx, nz))))) { l = this.line = route(at, t, going); this.going = going; this.wait = 0.6; i = 0; }
    this.left = Math.hypot(l[i + 1].x - at.x, l[i + 1].z - at.z); for (let k = i + 1; k + 1 < l.length; k++) this.left += Math.hypot(l[k + 1].x - l[k].x, l[k + 1].z - l[k].z);
    return false;
  }
}
