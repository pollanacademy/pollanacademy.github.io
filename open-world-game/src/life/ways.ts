/**
 * Where people walk outside the old town: the pavements of the city, the school street and the old quarter, and the side path along
 * the roads of the island. Same questions as paths.ts answers for the town, but far too big to work out in advance, so the way to a
 * place is found when somebody wants to go there. Data only, no graphics.
 */
import { Collision, type Collider } from '../core/collide.ts';
import { ISLAND } from '../core/config.ts';
import { rng } from '../core/noise.ts';
import { floorAt } from '../core/ground.ts';
import { asphalt as level, CITY, CROSSINGS, HALF_STREET, WALK, beyond, kerb, lift, onRoads, sides } from '../city/grid.ts';
import { unfold } from '../city/squeeze.ts';
import { signal } from '../city/street.ts';
import { VILLAGE_LANE } from '../island/country/hamlet.ts';
import { ROADS, VERGE, along, onBridge, roadAt } from '../island/plan.ts';
import { ashore } from '../island/shore.ts';
import type { Edge, Stop, StopKind } from './paths.ts';
import { STANDS } from './stands.ts';
import { QUARTERS, asphaltIn, fronts, quarterSolid } from '../quarters/all.ts';

export type Zone = 'city' | 'quarter' | 'school' | 'land';
/** A zebra with lights: middle, whether one walks along z, half its width, and what the lights go by. */
export interface Zebra { x: number; z: number; alongZ: boolean; half: number; len: number; axis: 0 | 1; shift: number; /** no lights: the traffic police stop the traffic */ led?: true }
/** The one before the school. */ export const SCHOOL_ZEBRA: Zebra = { x: 400, z: 235.2, alongZ: true, half: 1.6, len: 9, axis: 0, shift: 0, led: true };
/** Low table with two stools facing the street, in front of a shop. */
export interface Table { x: number; z: number; rot: number }
/** A line of nodes: `at` a point `s` metres on, with the way to the houses (nx, nz), and where one may walk on it. */
interface Line { zone: Zone; length: number; step: number; at(s: number): { x: number; z: number; nx: number; nz: number }; ok(x: number, z: number): boolean; shops: number; from?: number }

const CELL = 24, FAR = 170, TREES = 48, key = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
/** Metres the usual line is off the fronts, and the room to its right. */ const OFF = 0.8, ROOM = 0.3;
/** Does this place belong to the city? Asked all the time, so what was found is kept by squares of 2 m: the border is the middle of a road, where both answers are the same. */
const GRID = Math.ceil((CITY.x1 - CITY.x0) / 2) + 1; let known: Uint8Array | undefined;
function ours(x: number, z: number): boolean { if (!(x > CITY.x0 && x < CITY.x1 && z > CITY.z0 && z < CITY.z1) || !ISLAND.parts.includes('city')) return false; known ??= new Uint8Array(GRID * Math.ceil((CITY.z1 - CITY.z0) / 2 + 1)); const k = Math.floor((z - CITY.z0) / 2) * GRID + Math.floor((x - CITY.x0) / 2); return (known[k] ||= beyond(x, z) < 0 ? 1 : 2) === 1; }
/** Metres onto the asphalt of any road out here; below 0 beside it. */
export function asphalt(x: number, z: number): number { if (ours(x, z)) return kerb(x, z); const q = asphaltIn(x, z); if (q !== undefined) return q; const r = roadAt(x, z, 4); return r ? r.half - Math.abs(r.side) : -9; }
/** Height of the ground: floorAt, by a shorter way in the city. */
export function height(x: number, z: number): number { const r = ours(x, z) ? onRoads(x, z) : 1; return r > 0.25 ? floorAt(x, z) : level(r) + (kerb(x, z) < 0 ? lift(r) : 0); }
/** Push a point off the asphalt, the shortest way. */
export function offAsphalt(p: { x: number; z: number }, room: number) { const d = asphalt(p.x, p.z); if (d <= -room) return; const e = 0.2, gx = asphalt(p.x + e, p.z) - d, gz = asphalt(p.x, p.z + e) - d, l = Math.hypot(gx, gz); if (l < 1e-6) return; p.x -= (gx / l) * (d + room); p.z -= (gz / l) * (d + room); }

interface Tree { root: number; far: Float32Array; next: Int32Array; seen: number[] }
/** Milliseconds of work before the next frame may come. */
const STEP = 4;
export class Ways {
  readonly x: number[] = []; readonly z: number[] = []; readonly links: Edge[][] = []; readonly zone: Zone[] = []; readonly stops: Stop[] = []; n = 0; readonly crossings: Zebra[] = []; readonly tables: Table[] = [];
  /** Near the player: way points, and places to go. */ pool: number[] = []; around: number[] = []; /** which stops have a stool of 0.27 m */ readonly low = new Set<number>(); /** shelters of the bus, for the traffic */ readonly shelters: { x: number; z: number }[] = [];
  private cells = new Map<number, number[]>(); private atStop = new Map<number, number[]>(); private trees: Tree[] = []; private shutBy: Edge[] = []; private groups = 0; private hard: Collision; private zones: Zone[] = [];
  private constructor(solid: Collider[]) { this.hard = new Collision(solid.filter(c => c.t === 'b' || c.r > 0.2)); /* one steps round a post */ }

  /** Takes a while with the city on, so it gives way now and then. */
  static async build(wait: () => Promise<void> = async () => {}): Promise<Ways> {
    let since = performance.now(); const pause = async () => { if (performance.now() - since > STEP) { await wait(); since = performance.now(); } };
    const solid: Collider[] = [], city = ISLAND.parts.includes('city'), [{ quarterSolids }, { streetSolids }] = await Promise.all([import('../town/oldquarter.ts'), import('../town/academy.ts')]); solid.push(...quarterSolids(), ...streetSolids(), ...unfold(STANDS).map(([x, z]): Collider => ({ t: 'c', x, z, r: 0.8 }))); let spots: { id: string; x: number; z: number; rot: number }[] = [], doors: { x: number; z: number; kind: string }[] = [];
    if (city) { const [{ furnishing }, { lots }] = await Promise.all([import('../city/furnish.ts'), import('../city/district.ts')]), run = furnishing(lots); for (let k = 0; ; k++) { const r = run.next(); if (r.done) { spots = r.value.spots; solid.push(...r.value.solid, ...r.value.bikes.map((b): Collider => ({ t: 'c', x: b.x, z: b.z, r: 0.8 }))); break; } await pause(); } doors = lots.map(l => ({ x: l.x, z: l.z, kind: l.kind })); }
    solid.push(...quarterSolid(), ...QUARTERS.flatMap(q => q.bikes.map((b): Collider => ({ t: 'c', x: b.x, z: b.z, r: 0.8 })))); await pause(); const w = new Ways(solid), L: Line[] = []; await pause();
    if (city) for (const s of sides()) L.push({ zone: 'city', length: s.length, step: 7, shops: s.rank < 2 ? 0.7 : 1, at: q => { const p = s.at(q), nx = Math.sin(p.rot), nz = Math.cos(p.rot); return { x: p.x + nx * OFF, z: p.z + nz * OFF, nx: -nx, nz: -nz }; }, ok: (x, z) => { if (x < CITY.x0 || x > CITY.x1 || z < CITY.z0 || z > CITY.z1) return false; const k = kerb(x, z); return k < -0.5 && k > -WALK - 0.4 && beyond(x, z) < -1; } });
    for (const f of fronts(OFF)) L.push({ zone: 'quarter', length: f.length, step: 7, shops: 0.8, at: f.at, ok: (x, z) => { const p = f.g.own2(x, z); return f.g.beyond(p.u, p.v) < -1 && asphalt(x, z) < -0.5; } });
    for (const r of ROADS) for (const side of [-1, 1]) {
      const paved: [number, number, Zone][] = r.id === 'school' ? [[25, 98, 'school'], [146, 232, 'school']] : r.id === 'oldQuarter' ? [[236, 432, 'quarter']] : [], at = (off: number) => (s: number) => { const p = along(r, s, 0), o = (p.half + off) * side; return { x: p.x - p.dz * o, z: p.z + p.dx * o, nx: -p.dz * side, nz: p.dx * side }; };
      const dry = { x: 0, z: 0 }, ok = (x: number, z: number) => { dry.x = x; dry.z = z; if (ashore(dry)) return false; const q = roadAt(x, z, 2); if (q && q.half - Math.abs(q.side) > -0.35 || (asphaltIn(x, z) ?? -1) > -0.35) return false; if (q && onBridge(q.road, q.s, 3)) return false; return !(city && x > CITY.x0 - 2 && x < CITY.x1 + 2 && z > CITY.z0 - 2 && z < CITY.z1 + 2 && beyond(x, z) < 2) && !(Math.abs(x) < 74 && z > -150 && z < -40); };
      for (const [a, b, zone] of paved) L.push({ zone, from: a, length: b - a, step: 7, shops: 0.8, at: s => at(VERGE + 1.75)(a + s), ok });
      L.push({ zone: 'land', length: r.length, step: 10, shops: 0, at: at(0.85), ok: (x, z) => { if (paved.length) { const q = roadAt(x, z, 2); if (q?.road === r && paved.some(p => q.s > p[0] - 2 && q.s < p[1] + 2)) return false; } return ok(x, z); } });
    }
    { const { from: f, to: t, half } = VILLAGE_LANE, d = Math.hypot(t[0] - f[0], t[1] - f[1]), x = (t[0] - f[0]) / d, z = (t[1] - f[1]) / d; L.push({ zone: 'land', length: d, step: 9, shops: 0, at: s => ({ x: f[0] + x * s - z * half * 0.4, z: f[1] + z * s + x * half * 0.4, nx: z, nz: -x }), ok: () => true }); } // through the first village: no road, only walked
    for (const l of L) await w.lay(l, pause); await w.join(pause); await w.places(L, spots, doors, pause); return w;
  }

  // ---- the net
  private node(x: number, z: number, zone: Zone) { const i = this.x.length; this.x.push(x); this.z.push(z); this.links.push([]); this.zone.push(zone); const k = key(x, z), c = this.cells.get(k); if (c) c.push(i); else this.cells.set(k, [i]); return i; }
  private link(a: number, b: number, cross = -1) { if (this.links[a].some(e => e.to === b)) return; const len = Math.hypot(this.x[a] - this.x[b], this.z[a] - this.z[b]); for (const [p, q] of [[a, b], [b, a]]) this.links[p].push({ to: q, len, cross, room: cross < 0 ? ROOM : 0.4 }); }
  private ends: { i: number; line: number; s: number }[] = []; private lines = 0;
  private async lay(l: Line, pause: () => Promise<void>) {
    const line = this.lines++; let prev = -1, start = -1, from = 0; const stop = (s: number) => { if (prev >= 0 && s - from > 0.9) { const p = l.at(s), n = this.node(p.x, p.z, l.zone); this.link(prev, n); prev = n; from = s; } if (prev >= 0) this.ends.push({ i: prev, line, s: from }); prev = start = -1; };
    let ok = false, was = 0, nx = 0, nz = 0; for (let s = 0; s <= l.length; s++) { if (s % 8 === 7) await pause(); const p = l.at(s), good = l.ok(p.x, p.z) && this.free(p.x, p.z, 0.27); if (good && !ok) { start = prev = this.node(p.x, p.z, l.zone); from = s; nx = p.nx; nz = p.nz; this.ends.push({ i: start, line, s }); } else if (good && (s - from >= l.step || (s - from > 2 && nx * p.nx + nz * p.nz < 0.995))) { nx = p.nx; nz = p.nz; const n = this.node(p.x, p.z, l.zone); this.link(prev, n); prev = n; from = s; } else if (!good && ok) stop(was); ok = good; was = s; } if (ok) stop(was);
  }
  private free(x: number, z: number, r: number) { const p = { x, z }; this.hard.resolve(p, r); return p.x === x && p.z === z; }
  private open(ax: number, az: number, bx: number, bz: number, r = 0.27, off = -0.42) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.35); for (let i = 0; i <= n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n; if (!this.free(x, z, r) || ((i & 1 || i === n) && asphalt(x, z) > off)) return false; } return true; }
  /** Everybody within `r` of a place. */
  private round(x: number, z: number, r: number, f: (i: number) => void) { const n = Math.ceil(r / CELL), i = Math.floor(x / CELL), j = Math.floor(z / CELL); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const v of this.cells.get((i + a) * 4096 + j + b) ?? []) if (Math.hypot(this.x[v] - x, this.z[v] - z) <= r) f(v); }
  /** Round the corners from one front to the next, and over the zebras. */
  private async join(pause: () => Promise<void>) {
    const E = this.ends, lit = CROSSINGS.filter(c => c.lights && ISLAND.parts.includes('city')); for (const e of E) { await pause(); this.round(this.x[e.i], this.z[e.i], 5.2, v => { if (v !== e.i && this.open(this.x[e.i], this.z[e.i], this.x[v], this.z[v])) this.link(e.i, v); }); }
    for (let k = 0; k + 1 < E.length; k++) {
      const a = E[k], b = E[k + 1]; if (a.line !== b.line || this.zone[a.i] !== 'city' || b.s - a.s < 8 || b.s - a.s > 14.5) continue; const x = (this.x[a.i] + this.x[b.i]) / 2, z = (this.z[a.i] + this.z[b.i]) / 2;
      for (const c of lit) { const alongZ = Math.abs(this.z[a.i] - this.z[b.i]) > Math.abs(this.x[a.i] - this.x[b.i]); if (alongZ ? Math.abs(z - c.z) > 1 || Math.abs(x - c.x) > 9 || c.hz > HALF_STREET + 0.1 : Math.abs(x - c.x) > 1 || Math.abs(z - c.z) > c.hz + 7) continue; this.link(a.i, b.i, this.crossings.length); this.crossings.push({ x: alongZ ? x : c.x, z: alongZ ? c.z : z, alongZ, half: 1.5, len: b.s - a.s, axis: alongZ ? 0 : 1, shift: c.shift }); break; }
    }
    { const c = SCHOOL_ZEBRA, side = [-1, 1].map(s => { let b = -1, d = 9; for (let i = 0; i < this.x.length; i++) { if (this.zone[i] !== 'school' || (this.z[i] - c.z) * s < 3) continue; const e = Math.abs(this.x[i] - c.x) * 2 + Math.abs(this.z[i] - c.z); if (e < d + 9 && (b < 0 || e < d)) { d = e; b = i; } } return b; }); if (side[0] >= 0 && side[1] >= 0) { const ends = [-1, 1].map((s, i) => { const n = this.node(c.x, c.z + s * c.len / 2, 'school'); this.link(side[i], n); return n; }); this.link(ends[0], ends[1], this.crossings.length); this.crossings.push(c); } }
    this.n = this.x.length; this.ends = [];
  }
  private place(kind: StopKind, x: number, z: number, yaw: number, links: number[], seat?: Stop['seat']): number { const i = this.stops.length, m = this.n + i; this.stops.push({ kind, group: this.groups, x, z, yaw, seat }); this.x.push(x); this.z.push(z); this.links.push(links.map(to => ({ to, len: Math.hypot(this.x[to] - x, this.z[to] - z), cross: -1, room: 0 }))); const k = key(x, z), c = this.atStop.get(k); if (c) c.push(i); else this.atStop.set(k, [i]); this.zones.push(this.zone[links[0]]); return m; }
  /** Way points one can walk to straight from here. */
  private by(x: number, z: number, r = 7): number[] { const o: number[] = []; this.round(x, z, r, v => { if (v < this.n && this.open(x, z, this.x[v], this.z[v], 0.27, -0.3)) o.push(v); }); return o; }
  private async places(L: Line[], spots: { id: string; x: number; z: number; rot: number }[], doors: { x: number; z: number; kind: string }[], pause: () => Promise<void>) {
    const out = (x: number, z: number, rot: number, a: number, b: number) => ({ x: x + Math.cos(rot) * a + Math.sin(rot) * b, z: z - Math.sin(rot) * a + Math.cos(rot) * b });
    // round the shelter: a way point at each end of it, then the places on its bench and beside it
    for (const s of spots) if (s.id.startsWith('stop ')) {
      this.shelters.push({ x: s.x, z: s.z }); const door = [-2.75, 2.75].map(a => out(s.x, s.z, s.rot, a, 0.3)).flatMap(p => { const l = this.by(p.x, p.z, 8); return l.length ? [{ p, l }] : []; }); if (!door.length) continue;
      for (const a of [-1.55, -0.75, 0.55]) { const b = out(s.x, s.z, s.rot, a, -0.22), p = out(s.x, s.z, s.rot, a, 0.58); this.via('bench', p, s.rot + Math.PI, door, { ...b, yaw: s.rot + Math.PI }); } for (const [a, b] of [[1.75, 0.35], [2.55, 0.75]]) this.via('view', out(s.x, s.z, s.rot, a, b), s.rot + Math.PI, door); this.groups++;
    }
    // along the fronts, by turns: a window to look into, stools at a low table, a few friends
    const seats = 1.85, r = rng(77), gate = (x: number, z: number) => doors.some(d => Math.hypot(d.x - x, d.z - z) < 7.5), busy = (x: number, z: number, d: number) => this.stops.some(s => Math.hypot(s.x - x, s.z - z) < d);
    for (const l of L) {
      await pause(); if (l.zone === 'land') { for (let s = 10 + r() * 20; s < l.length - 8; s += 24 + r() * 18) { await pause(); const p = l.at(s), x = p.x + p.nx * 0.35, z = p.z + p.nz * 0.35; if (!l.ok(x, z)) continue; const w = this.by(x, z, 9); if (w.length) { this.place('view', x, z, Math.atan2(-p.nx, -p.nz), w); this.groups++; } } continue; }
      let i = Math.floor(r() * 3); for (let s = 6 + r() * 5; s < l.length - 6; s += (l.zone === 'city' ? 10 : 8) / l.shops, i++) {
        const p = l.at(s); await pause(); if (!l.ok(p.x, p.z)) continue; const rot = Math.atan2(-p.nx, -p.nz), at = (a: number, b: number) => out(p.x, p.z, rot, a, b - OFF), big = l.zone === 'city' && gate(p.x, p.z), what = l.zone === 'school' ? ['talk', 'window', 'talk'][i % 3] : ['window', 'table', 'window', 'table', 'talk'][i % 5];
        if (what === 'window') { const q = at(0, 0.62), w = this.by(q.x, q.z); if (w.length && !busy(q.x, q.z, 3)) { this.place('window', q.x, q.z, rot, w); this.groups++; } }
        else if (what === 'table') {
          const t = at(0, seats + 0.12), A = [-0.58, 0.58].map(a => ({ b: at(a, seats), p: at(a, seats + 0.8) })); if (big || !this.free(t.x, t.z, 0.75) || A.some(q => !this.free(q.p.x, q.p.z, 0.3)) || busy(t.x, t.z, 4) || asphalt(t.x, t.z) > -1.1 || A.some(q => asphalt(q.p.x, q.p.z) > -0.45)) continue;
          const ends = [-1.35, 1.35].map(a => at(a, seats + 0.55)).flatMap(p => { if (!this.free(p.x, p.z, 0.27) || asphalt(p.x, p.z) > -0.45) return []; const l = this.by(p.x, p.z, 8); return l.length ? [{ p, l }] : []; }); if (!ends.length) continue;
          { const q = at(0, seats); this.tables.push({ x: q.x, z: q.z, rot }); } for (const q of A) this.low.add(this.via('bench', q.p, rot + Math.PI, ends, { ...q.b, yaw: rot + Math.PI }) - 1e6); this.groups++;
        } else { const q = at(0, 1.75), a0 = r() * 6; if (big || !this.free(q.x, q.z, 1.15) || busy(q.x, q.z, 5) || asphalt(q.x, q.z) > -1.4) continue; const w = this.by(q.x, q.z, 8); if (!w.length) continue; for (let j = 0; j < 3; j++) { const a = a0 + j * 2.0944; this.place('talk', q.x + Math.sin(a) * 0.62, q.z + Math.cos(a) * 0.62, a, w); } this.groups++; }
      }
    }
    // the places round a shelter or table were kept apart until every way point had its number
    const N = this.n, more = this.doors.length; if (more) {
      const S = this.stops.length, sx = this.x.splice(N, S), sz = this.z.splice(N, S), sl = this.links.splice(N, S); for (const d of this.doors) { const i = this.node(d.p.x, d.p.z, this.zone[d.l[0]]); d.i = i; for (const v of d.l) this.link(i, v); } this.n = this.x.length;
      sx.forEach((x, i) => { this.x.push(x); this.z.push(sz[i]); this.links.push(sl[i]); }); const moved = new Set<number>(); for (const v of this.vias) { const l = this.links[this.n + v.s]; l.length = 0; for (const d of v.doors) { const i = d.i!; l.push({ to: i, len: Math.hypot(this.x[i] - this.stops[v.s].x, this.z[i] - this.stops[v.s].z), cross: -1, room: 0 }); } moved.add(v.s); } this.doors = []; this.vias = [];
    }
    const low = [...this.low].map(m => m + 1e6 - N); this.low.clear(); for (const s of low) this.low.add(s);
  }
  private doors: { p: { x: number; z: number }; l: number[]; i?: number }[] = []; private vias: { s: number; doors: { p: { x: number; z: number }; l: number[]; i?: number }[] }[] = [];
  private via(kind: StopKind, p: { x: number; z: number }, yaw: number, doors: { p: { x: number; z: number }; l: number[]; i?: number }[], seat?: Stop['seat']): number { for (const d of doors) if (!this.doors.includes(d)) this.doors.push(d); const m = this.place(kind, p.x, p.z, yaw, [doors[0].l[0]], seat); this.vias.push({ s: this.stops.length - 1, doors }); return m; }
  zoneOf(s: number): Zone { return this.zones[s]; }

  /** What lies within `r` metres of the player. */
  gather(x: number, z: number, r: number) { this.pool.length = this.around.length = 0; this.round(x, z, r, v => { if (v < this.n && this.links[v].length) this.pool.push(v); }); const n = Math.ceil(r / CELL), i = Math.floor(x / CELL), j = Math.floor(z / CELL); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const s of this.atStop.get((i + a) * 4096 + j + b) ?? []) if (Math.hypot(this.stops[s].x - x, this.stops[s].z - z) <= r) this.around.push(s); }
  get total() { return this.x.length; }

  // ---- the way to a place
  private heap: number[] = []; private cost: number[] = [];
  private tree(root: number): Tree {
    const T = this.trees; for (let i = 0; i < T.length; i++) if (T[i].root === root) { const t = T[i]; if (i) { T.splice(i, 1); T.unshift(t); } return t; }
    let t: Tree; if (T.length < TREES) t = { root, far: new Float32Array(this.total).fill(1e9), next: new Int32Array(this.total).fill(-1), seen: [] }; else { t = T.pop()!; for (const v of t.seen) { t.far[v] = 1e9; t.next[v] = -1; } t.seen.length = 0; t.root = root; } T.unshift(t);
    const H = this.heap, C = this.cost, push = (v: number, k: number) => { let i = H.length; H.push(v); C.push(k); while (i) { const p = (i - 1) >> 1; if (C[p] <= k) break; H[i] = H[p]; C[i] = C[p]; i = p; } H[i] = v; C[i] = k; }; t.far[root] = 0; t.seen.push(root); push(root, 0);
    while (H.length) { const v = H[0], d = C[0], l = H.pop()!, k = C.pop()!; if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && C[c + 1] < C[c]) c++; if (C[c] >= k) break; H[i] = H[c]; C[i] = C[c]; i = c; } H[i] = l; C[i] = k; } if (d > t.far[v]) continue; for (const e of this.links[v]) { if (e.shut) continue; const c = Math.fround(d + e.len + (e.cross < 0 ? 0 : 6)); if (c > FAR || c >= t.far[e.to]) continue; if (t.far[e.to] > 1e8) t.seen.push(e.to); t.far[e.to] = c; t.next[e.to] = v; push(e.to, c); } }
    return t;
  }
  /** Metres from any node to a stop, by way of the node: one search does for all stops. */
  dist(node: number, s: number): number { const t = this.tree(node), m = this.n + s; let d = 1e9; if (node === m) return 0; for (const e of this.links[m]) if (!e.shut) d = Math.min(d, e.len + t.far[e.to]); return d; }
  /** Next node on the way from `node` to stop `s`; -1 when there is none. */
  step(node: number, s: number): number { const t = this.tree(this.n + s); if (node < this.n) return t.next[node]; let b = -1, d = 1e9; for (const e of this.links[node]) { const c = e.len + t.far[e.to]; if (!e.shut && c < d) { d = c; b = e.to; } } return b; }
  usable(node: number, s: number): boolean { return this.step(node, s) >= 0; }
  edge(a: number, b: number): Edge { const stop = b >= this.n, l = this.links[stop ? b : a], t = stop ? a : b; for (let i = 0; i < l.length; i++) if (l[i].to === t) return l[i]; return l[0]; }
  reach(x: number, z: number): number { let b = -1, d = 1e9; this.round(x, z, 9, v => { const e = Math.hypot(this.x[v] - x, this.z[v] - z); if (v < this.n && e < d && this.open(x, z, this.x[v], this.z[v], 0.2, -0.05)) { d = e; b = v; } }); return b; }
  /** Shut what a parked vehicle stands on. */
  close(things: readonly { x: number; z: number; t?: string; r?: number; hx?: number; hz?: number; rot?: number }[]) {
    for (const e of this.shutBy) e.shut = false; const had = this.shutBy.length; this.shutBy = []; const p = { x: 0, z: 0 };
    for (const t of things) { const c = new Collision([]); c.loose.push(t as Collider); const seen = new Set<number>(); this.round(t.x, t.z, 13, v => { if (v < this.n) seen.add(v); }); const S = this.atStop, look = (from: number, e: Edge) => { const ax = this.x[from], az = this.z[from], dx = this.x[e.to] - ax, dz = this.z[e.to] - az, u = Math.min(1, Math.max(0, ((t.x - ax) * dx + (t.z - az) * dz) / (e.len * e.len))); if (Math.hypot(t.x - ax - dx * u, t.z - az - dz * u) > 3.2) return; for (let k = 0; k <= e.len; k += 0.3) { const x = (p.x = ax + (dx * k) / e.len), z = (p.z = az + (dz * k) / e.len); c.resolve(p, 0.26); if (p.x !== x || p.z !== z) { e.shut = true; this.shutBy.push(e); return; } } }; for (const v of seen) for (const e of this.links[v]) look(v, e); for (const s of S.get(key(t.x, t.z)) ?? []) for (const e of this.links[this.n + s]) look(this.n + s, e); }
    if (had || this.shutBy.length) { for (const t of this.trees) { for (const v of t.seen) { t.far[v] = 1e9; t.next[v] = -1; } t.seen.length = 0; t.root = -2; } }
  }
  /** Do the lights give somebody on foot the time to get over? Only while the traffic that crosses the zebra has red, and long enough. */
  static go(c: Zebra, t: number): boolean { const s = signal(t, c.axis, c.shift); return s.lamp === 'red' && s.left > c.len / 1.3 + 1.5 && s.left < 29; }
}
