/**
 * Every road one can drive on, as lanes: the ring of the town, the roads of the island (island/plan.ts) and the streets of the
 * city (city/grid.ts). Right-hand traffic. A lane runs from one junction to the next; inside a junction a short curve joins two
 * lanes. Two sets lie side by side, one for bikes and buses near the kerb and one for cars. Data only, no graphics.
 */
import { ISLAND } from '../core/config.ts';
import { ROADS as TOWN } from '../core/town.ts';
import { QUARTERS } from '../quarters/all.ts';
import { CROSSINGS, HALF_STREET, MOUTHS, STREETS, beyond } from '../city/grid.ts';
import { ROADS, along, type Road } from '../island/plan.ts';

export type Area = 'town' | 'city' | 'land';
export interface Lane {
  readonly i: number; /** points at even distances, and how many metres lie between two */ x: Float32Array; z: Float32Array; y?: Float32Array; step: number; length: number;
  /** the short curve inside a junction */ turn: boolean; /** in a junction: + to the left, - to the right, in radians */ bend: number; /** the lane a curve comes from */ from?: Lane; car: boolean; /** where a lane leads to, and where a curve lies */ node: Node;
  /** which phase of the lights it obeys */ axis: 0 | 1; next: Lane[]; /** m/s */ v: number; /** smallest radius */ r: number; /** a wide road goes before a narrow one */ rank: number; area: Area; /** ends in the open: nobody turns in there who can help it */ dead: boolean; /** room to the left before the middle of the road, for going past somebody slow */ room: number; road: string;
}
export interface Node { i: number; x: number; z: number; /** traffic lights, and how far they are shifted */ lit: boolean; shift: number; area: Area }
interface Point { x: number; z: number; dx: number; dz: number; half: number }
interface Line { id: string; area: Area; rank: number; length: number; at(s: number, side: number): Point; stops: { s: number; node: number }[]; v: [bike: number, car: number]; axis: 0 | 1 }
interface Arm { line: Line; /** place on the line, and which way it leaves the junction */ s: number; way: 1 | -1; dx: number; dz: number; half: number; out: Lane[]; in: Lane[]; cut: number }

/** Lanes on the way to one place, `side` metres right of the middle: the outer lane for bikes, the inner one for cars. */
const OFFSET = (half: number, car: boolean): number => half > 5 ? (car ? 1.75 : 5.1) - Math.min(1, (7 - half) / 2) * (car ? 0 : 1.6) : half > 4 ? (car ? 2.05 : 3.05) : half > 3 ? (car ? 1.6 : 1.8) : half < 2.2 ? 0.75 : 1.4;
const CAN = { country: [10, 12.5], lane: [8.2, 8.6], avenue: [8.6, 9.8], street: [7.2, 7.4], town: [6, 7] } as Record<string, [number, number]>;

export interface Net { lanes: readonly Lane[]; nodes: readonly Node[]; /** lanes that come within `r` metres of a place */ near(x: number, z: number, r: number, out: Lane[]): void }
function make(city: boolean): Net {
  const nodes: Node[] = [], lines: Line[] = [], lanes: Lane[] = [];
  const node = (x: number, z: number, area: Area, lit = false, shift = 0, gap = 3): Node => { let n = nodes.find(n => Math.hypot(n.x - x, n.z - z) < gap); if (!n) nodes.push(n = { i: nodes.length, x, z, lit, shift, area }); else if (lit) { n.lit = true; n.shift = shift; n.area = area; } return n; };
  const put = (l: Line, s: number, n: Node) => { if (!l.stops.some(q => q.node === n.i)) l.stops.push({ s, node: n.i }); };
  const straight = (id: string, area: Area, ax: number, az: number, bx: number, bz: number, half: number, v: [number, number], rank: number, axis: 0 | 1): Line => { const length = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / length, dz = (bz - az) / length, l: Line = { id, area, rank, length, v, axis, stops: [], at: (s, side) => ({ x: ax + dx * s - dz * side, z: az + dz * s + dx * side, dx, dz, half }) }; lines.push(l); return l; };

  // ---- the town: four roads round the block, and the way in from the south
  const ring = TOWN.filter(r => Math.abs(r.b - r.a) > 40), xs = ring.filter(r => r.axis === 'z').map(r => r.c).sort((a, b) => a - b), zs = ring.filter(r => r.axis === 'x').map(r => r.c).sort((a, b) => b - a), entry = TOWN.find(r => !ring.includes(r))!, [w, e] = xs, [s0, n0] = zs, h = ring[0].half;
  const town = (id: string, ax: number, az: number, bx: number, bz: number, half = h, axis: 0 | 1 = 0) => { const l = straight(id, 'town', ax, az, bx, bz, half, CAN.town, 1, axis); put(l, 0, node(ax, az, 'town')); put(l, l.length, node(bx, bz, 'town')); return l; };
  put(town('ring s', w, s0, e, s0), entry.c - w, node(entry.c, s0, 'town')); node(e, s0, 'town', true); /* the lights of src/police/place.ts */ town('ring e', e, s0, e, n0, h, 1); town('ring n', e, n0, w, n0); town('ring w', w, n0, w, s0); town('entry', entry.c, s0, entry.c, entry.b, entry.half);

  // ---- the island
  const land = new Map<Road, Line>(); for (const r of ROADS) { const main = r.kind === 'main', l: Line = { id: r.id, area: 'land', rank: main ? 3 : 1, length: r.length, v: main ? CAN.country : CAN.lane, axis: 0, stops: [], at: (s, side) => along(r, s, side) }; if (r.id === 'avenue') l.v = CAN.avenue; land.set(r, l); lines.push(l); }
  for (const [r, l] of land) for (const end of [0, 1] as const) {
    const s = end ? r.length : 0, p = along(r, s), j = r.joins.find(q => q.end === end), corner = !j && Math.abs(p.x) < 76 && p.z > -186 && p.z < -52 ? node(p.x, p.z, 'town', false, 0, 6) : undefined;
    if (corner) { put(l, s, corner); continue; } if (!j) { put(l, s, node(p.x, p.z, 'land')); continue; }
    const to = ROADS[j.to], q = along(to, j.s), at = j.s < 6 ? 0 : j.s > to.length - 6 ? to.length : j.s, n = node(q.x, q.z, 'land'); put(l, s, n); put(land.get(to)!, at, n);
  }

  // ---- the city
  if (city) {
    const byName = new Map<string, Line>(); for (const [r, l] of land) byName.set(r.vi, l);
    for (const s of STREETS) byName.set(s.vi, s.axis === 'x' ? straight(s.id, 'city', s.a, s.at, s.b, s.at, HALF_STREET, CAN.street, 2, 0) : straight(s.id, 'city', s.at, s.a, s.at, s.b, HALF_STREET, CAN.street, 2, 1));
    const find = (l: Line, x: number, z: number) => { if (l.area === 'city') { const p = l.at(0, 0); return (x - p.x) * p.dx + (z - p.z) * p.dz; } let best = 0, d = 1e9; for (let s = 0; s <= l.length; s += 2) { const p = l.at(s, 0), e = Math.hypot(p.x - x, p.z - z); if (e < d) { d = e; best = s; } } const p = l.at(best, 0); return best + (x - p.x) * p.dx + (z - p.z) * p.dz; };
    for (const c of CROSSINGS) { const n = node(c.x, c.z, 'city', c.lights, c.shift), a = byName.get(c.a)!, b = byName.get(c.b)!; for (const l of [a, b]) put(l, Math.min(l.length, Math.max(0, find(l, c.x, c.z))), n); }
    // and where a street opens into one of the island's roads
    for (const m of MOUTHS) { const n = node(m.x, m.z, 'city', false, 0, 9), street = lines.find(l => l.area === 'city' && STREETS.some(s => s.id === l.id && Math.abs((s.axis === 'x' ? m.z : m.x) - s.at) < 0.01) && (p => Math.abs((m.x - p.x) * -p.dz + (m.z - p.z) * p.dx) < 0.1)(l.at(0, 0))), road = [...land.values()].map(l => { const s = find(l, m.x, m.z), p = l.at(Math.min(l.length, Math.max(0, s)), 0); return { l, s, d: Math.hypot(p.x - m.x, p.z - m.z) }; }).sort((a, b) => a.d - b.d)[0]; if (street && road.d < 4) { put(street, Math.min(street.length, Math.max(0, find(street, m.x, m.z))), n); put(road.l, road.s, n); } }
  }

  // ---- the quarters round the city
  for (const { g } of QUARTERS) {
    const id = (w: { id: string }) => `${g.l.id} ${w.id}`, ways = new Map(g.ways.map(w => { const U = w.axis === 'u', a = U ? g.out(w.a, w.at) : g.out(w.at, w.a), b = U ? g.out(w.b, w.at) : g.out(w.at, w.b); return [w, straight(id(w), 'land', a.x, a.z, b.x, b.z, w.half, w.half > 3 ? CAN.street : CAN.lane, w.half > 3 ? 1 : 0, U ? 0 : 1)] as const; }));
    for (const c of g.crossings) { const p = g.out(c.u, c.v), n = node(p.x, p.z, 'land'); put(ways.get(c.a)!, c.u - c.a.a, n); put(ways.get(c.b)!, c.v - c.b.a, n); }
    for (const m of g.mouths) { const l = land.get(m.road)!; let s = 0, d = 1e9; for (let q = 0; q <= l.length; q += 1) { const p = l.at(q, 0), e = Math.hypot(p.x - m.x, p.z - m.z); if (e < d) { d = e; s = q; } } const n = node(m.x, m.z, 'land', false, 0, 9); put(ways.get(m.way)!, m.q - m.way.a, n); put(l, s, n); }
    for (const [w, l] of ways) for (const s of [0, l.length]) if (!l.stops.some(q => Math.abs(q.s - s) < 12)) { const p = l.at(s, 0); put(l, s, node(p.x, p.z, 'land')); }
  }

  // ---- arms of every junction, how far each keeps clear of the others, then lanes and curves
  const arms: Arm[][] = nodes.map(() => []), pieces: [Line, Arm, Arm][] = [];
  for (const l of lines) {
    l.stops.sort((a, b) => a.s - b.s); const at = (s: number, way: 1 | -1): Arm => { const p = l.at(s, 0), q = l.at(Math.min(l.length, Math.max(0, s + way * 12)), 0), k = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { line: l, s, way, dx: (q.x - p.x) / k, dz: (q.z - p.z) / k, half: q.half, out: [], in: [], cut: 0 }; };
    for (let i = 0; i + 1 < l.stops.length; i++) { const a = l.stops[i], b = l.stops[i + 1]; if (b.s - a.s < 1) continue; if (l.area === 'city') { const m = l.at((a.s + b.s) / 2, 0); if (beyond(m.x, m.z) > 0) continue; } const p = at(a.s, 1), q = at(b.s, -1); arms[a.node].push(p); arms[b.node].push(q); pieces.push([l, p, q]); }
  }
  const through = (a: Arm[]) => a.length === 2 && a[0].dx * a[1].dx + a[0].dz * a[1].dz < -0.9995 && Math.abs(a[0].half - a[1].half) < 0.05;
  arms.forEach((A, n) => { if (through(A)) return; for (const a of A) { let c = 0; for (const o of A) { if (o === a) continue; const sin = Math.abs(a.dx * o.dz - a.dz * o.dx), cos = a.dx * o.dx + a.dz * o.dz; if (sin < 0.35) continue; c = Math.max(c, o.half / Math.max(0.5, sin) + a.half * Math.abs(cos) / Math.max(0.5, sin)); } a.cut = A.length < 2 ? 6 : c + (nodes[n].lit ? 5.1 : nodes[n].area === 'town' ? 2.4 : 4.2); } });
  const lane = (o: Partial<Lane> & Pick<Lane, 'node' | 'turn'>, P: number[][]): Lane => {
    let L = 0; const S = [0]; for (let i = 1; i < P.length; i++) S.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const n = o.turn ? Math.max(4, Math.ceil(L / 0.8)) : P.length === 2 ? 1 : Math.max(1, Math.ceil(L / 4)), x = new Float32Array(n + 1), z = new Float32Array(n + 1); let j = 0; for (let i = 0; i <= n; i++) { const s = (L * i) / n; while (j < P.length - 2 && S[j + 1] < s) j++; const t = (s - S[j]) / (S[j + 1] - S[j] || 1); x[i] = P[j][0] + (P[j + 1][0] - P[j][0]) * t; z[i] = P[j][1] + (P[j + 1][1] - P[j][1]) * t; }
    let r = 1e3; for (let i = 1; i < n; i++) { const a = x[i] - x[i - 1], b = z[i] - z[i - 1], c = x[i + 1] - x[i], d = z[i + 1] - z[i], k = Math.abs(Math.atan2(a * d - b * c, a * c + b * d)); if (k > 1e-4) r = Math.min(r, L / n / k); }
    const l: Lane = { i: lanes.length, x, z, step: L / n, length: L, bend: 0, car: false, axis: 0, next: [], v: 7, r, rank: 1, area: 'land', dead: false, room: 0, road: '', ...o }; l.v = Math.min(l.v, Math.sqrt(2.7 * r)); lanes.push(l); return l;
  };
  for (const [l, a, b] of pieces) {
    const long = b.s - a.s; if (a.cut + b.cut > long - 6) { const k = Math.max(0.1, (long - 6) / (a.cut + b.cut)); a.cut *= k; b.cut *= k; }
    const s0 = a.s + a.cut, s1 = b.s - b.cut, bent = l.area === 'land', m = bent ? Math.max(1, Math.ceil((s1 - s0) / 4)) : 1;
    for (const way of [1, -1] as const) for (const car of l.at(a.s, 0).half < 2.2 ? [false] : [false, true]) { // no cars in the lanes between the houses
      const P: number[][] = []; for (let i = 0; i <= m; i++) { const s = way > 0 ? s0 + ((s1 - s0) * i) / m : s1 - ((s1 - s0) * i) / m, h = l.at(s, 0).half, p = l.at(s, way * OFFSET(h, car)); P.push([p.x, p.z]); }
      const from = way > 0 ? a : b, to = way > 0 ? b : a, N = nodes[arms.findIndex(A => A.includes(to))], mid = l.at((s0 + s1) / 2, 0), area: Area = l.area === 'land' && city && beyond(mid.x, mid.z) < 4 ? 'city' : l.area;
      const q = lane({ node: N, turn: false, car, axis: l.axis, v: (area === 'city' && l.rank === 3 ? CAN.avenue : l.v)[car ? 1 : 0], rank: l.rank, area, room: Math.max(0, OFFSET(mid.half, car) - (car ? 1.2 : 0.55)), road: l.id }, P); from.out.push(q); to.in.push(q);
    }
  }
  arms.forEach((A, n) => {
    if (A.length === 1) { for (const l of A[0].in) l.dead = true; return; } const flat = through(A);
    for (const a of A) for (const b of A) if (a !== b) for (const i of a.in) for (const o of b.out) {
      if (i.car !== o.car) continue; if (flat) { i.next.push(o); continue; }
      const k = i.x.length - 1, ax = i.x[k], az = i.z[k], bx = o.x[0], bz = o.z[0], ux = (ax - i.x[k - 1]) / i.step, uz = (az - i.z[k - 1]) / i.step, vx = (o.x[1] - bx) / o.step, vz = (o.z[1] - bz) / o.step, sin = ux * vz - uz * vx, cos = ux * vx + uz * vz, bend = -Math.atan2(sin, cos); if (Math.abs(bend) > 2.6) continue;
      const D = Math.hypot(bx - ax, bz - az), h = D * (0.334 + 0.075 * Math.min(1, Math.abs(bend) / 1.57)), P: number[][] = []; for (let q = 0; q <= 24; q++) { const t = q / 24, u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; P.push([c[0] * ax + c[1] * (ax + ux * h) + c[2] * (bx - vx * h) + c[3] * bx, c[0] * az + c[1] * (az + uz * h) + c[2] * (bz - vz * h) + c[3] * bz]); }
      const t = lane({ node: nodes[n], turn: true, from: i, bend: Math.abs(bend) < 0.4 ? 0 : bend, car: i.car, axis: i.axis, v: Math.min(i.v, o.v), rank: i.rank, area: i.area, road: i.road }, P); i.next.push(t); t.next.push(o);
    }
  });
  // a lane from which every way ends in the open is as good as a dead end
  for (let more = true; more;) { more = false; for (const l of lanes) if (!l.dead && l.next.every(n => n.dead)) l.dead = more = true; }
  const box = lanes.map(l => [Math.min(...l.x), Math.min(...l.z), Math.max(...l.x), Math.max(...l.z)]);
  return { lanes, nodes, near(x, z, r, out) { out.length = 0; for (let i = 0; i < lanes.length; i++) { const b = box[i], l = lanes[i]; if (l.turn || x < b[0] - r || x > b[2] + r || z < b[1] - r || z > b[3] + r) continue; out.push(l); } } };
}
let net: Net | undefined;
/** All lanes there are now. Made on first use. */
export const streets = (): Net => net ??= make(ISLAND.parts.includes('city'));
