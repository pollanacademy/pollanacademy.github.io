/**
 * Traffic on any net of streets (streets.ts), only round the player: vehicles turn up and go where nobody sees it. No graphics.
 * They keep right, stop for red, for people crossing, for each other and for the player, and go round what is left in the way.
 */
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { signal } from '../city/street.ts';
import { groupOf, VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { BUS } from './bus.ts';
import { Mover, type Person } from './crowd.ts';
import { CYCLO } from './cyclo.ts';
import type { Lane, Net } from './streets.ts';

/** `town`: only in the old town, `road`: only outside it. */
export interface Kind { id: VehicleId | 'cyclo' | 'bus'; where?: 'town' | 'road' }
/** The player as the others see them: how fast they move, half their width, and half the length of what they drive (0 on foot). */
export interface Seen { x: number; z: number; vx: number; vz: number; yaw: number; wide: number; long: number }
export interface Crossing { x: number; z: number; alongZ: boolean }
interface Spot { x: number; z: number; y: number; dx: number; dz: number }
/** Something in the way: where it is, how fast it goes and what it is. */
interface Thing { x: number; z: number; r: number; vx: number; vz: number; kind: 'mover' | 'person' | 'player' | 'still'; of: Rover | null }

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), turn = (a: number) => { a %= 6.283185307; return a > Math.PI ? a - 6.283185307 : a < -Math.PI ? a + 6.283185307 : a; };
/** Metres of way kept planned ahead. */ const AHEAD = 75;

export class Rover extends Mover {
  readonly kind: Kind; readonly bus: boolean; readonly car: boolean; on = false; way: Lane[] = []; was?: Lane; /** junctions it has leave to drive into, by their curve */ hold: Lane[] = [];
  /** m/s of those who pedal, 0 for all others */ easy = 0; /** a friend in front whom it follows */ mate?: Rover; pace = 1; /** seconds out of sight, and at a stand */ hid = 0; still = 0; /** seconds yet at a bus stop, and the last one served */ halt = 0; served = -1; nod = 0; /** stands at a red light */ red = false; cx: number[] = []; cz: number[] = []; fx = 0; fz = -1;
  /** waved in by the police: where to stop, and whether they look at the officer */ pull: { lane: Lane; s: number; /** metres left */ gap?: number; /** the engine is off */ off?: boolean } | null = null; heed = 0;
  constructor(i: number, k: Kind) {
    super(i); this.kind = k; this.bus = k.id === 'bus';
    if (k.id === 'cyclo') { Object.assign(this, { id: 'bicycle', cyclo: true, body: CYCLO.body, base: CYCLO.base, half: CYCLO.half, nose: CYCLO.nose, tail: CYCLO.tail, rest: -0.5, easy: 2.5 }); this.car = false; }
    else if (k.id === 'bus') { Object.assign(this, { id: 'ranger', body: BUS.body, base: BUS.base, half: BUS.half, nose: BUS.nose, tail: BUS.tail }); this.car = false; }
    else { const d = VEHICLES[k.id].drive; this.id = k.id; this.car = d.kind === 'car'; if (groupOf(k.id) === 'bicycle') { this.easy = 4.1; this.rest = -0.35; } this.body = d.body; this.base = d.wheelbase; this.half = Math.max(...d.body.map(b => b[1])); this.nose = Math.max(...d.body.map(b => b[1] - b[0])); this.tail = Math.max(...d.body.map(b => b[1] + b[0])); }
  }
}

export class Traffic {
  readonly fleet: Rover[]; readonly net: Net; /** four circles for each, for whoever has to keep out of their way */ readonly solids: { t: 'c'; x: number; z: number; r: number }[] = [];
  /** How many may be out. */ most = 0; /** They turn up within this many metres. */ reach = 200;
  /** 2 where the player can see a vehicle, 1 hidden ahead, 0.5 just out of the picture, 0 behind. */ view: (x: number, z: number) => number = (x, z) => (Math.hypot(x - this.pl.x, z - this.pl.z) < 60 ? 2 : 0);
  /** Height of the ground. */ ground: (x: number, z: number) => number = () => 0.03; onHorn: (x: number, z: number) => void = () => {};
  /** Everybody on foot. */ people: () => readonly Person[] = () => []; /** Loose things such as a parked vehicle. */ loose: readonly Collider[] = [];
  private R: () => number; private pl: Seen = { x: 1e4, z: 1e4, vx: 0, vz: 0, yaw: 0, wide: 0.33, long: 0 }; private t = 0; private close: Lane[] = []; private beat = 0; private turnOf = 0; private wait = 0; private lastBus = -40; private at: Spot = { x: 0, z: 0, y: 0, dx: 0, dz: -1 }; private o: Spot = { ...this.at }; private things: Thing[] = []; private n = 0; private gaps = new Map<number, number>(); private halts: { lane: Lane; s: number }[] = []; private pv = 0; private was = { x: 1e4, z: 1e4 };
  constructor(net: Net, fleet: readonly Kind[], seed = 5) { this.net = net; this.R = rng(seed); this.fleet = fleet.map((k, i) => new Rover(i, k)); for (let i = 0; i < fleet.length * 4; i++) this.solids.push({ t: 'c', x: 1e5, z: 1e5, r: 0.1 }); }
  /** Where an officer holds them up. */ readonly stopped: { x: number; z: number }[] = [];
  /** The police wave somebody in who comes toward an officer at x, z on that side of the road: they stop just before, or a few steps on where a junction is in the way, at the kerb. */
  flag(x: number, z: number): Rover | null {
    let best: Rover | null = null, top = 1e9, at: Rover['pull'] = null; const o = this.o;
    for (const m of this.fleet) {
      if (!m.on || m.bus || m.cyclo || m.easy || m.pull || m.v < 0.6 || m.red || m.passing) continue; let L = -m.s;
      for (const l of m.way) { if (L > 45) break; if (!l.turn) for (let s = m.tail + 2.5; s < l.length - m.nose - 2; s += 1) { const d = L + s; if (d < 9 + m.v * m.v / 4 || d > 45) continue; this.point(l, s, o); const a = (x - o.x) * o.dx + (z - o.z) * o.dz, r = -(x - o.x) * o.dz + (z - o.z) * o.dx; const far = Math.abs(a - 2.5) + Math.max(0, r - 6) * 2; if (r > 0.4 && r < 9 && far < 19 && far + d * 0.12 < top) { best = m; top = far + d * 0.12; at = { lane: l, s }; } } L += l.length; }
    }
    if (best) { best.pull = at; best.heed = 0; best.mate = undefined; } return best;
  }
  /** Stands where it was told to. */ parked(m: { i: number }) { const q = this.fleet[m.i]; return !!q.pull && (q.pull.off ||= q.v < 0.1 && (q.pull.gap ?? 9) < 1.5); }
  release(m: { i: number }) { const q = this.fleet[m.i]; q.pull = null; q.heed = 0; }
  /** Out now. */ get out(): number { let n = 0; for (const m of this.fleet) if (m.on) n++; return n; }
  /** Where a bus stops: the shelters, wherever one is beside a lane. */
  stops(at: readonly { x: number; z: number }[]) { this.halts = []; for (const p of at) { let best: { lane: Lane; s: number } | undefined, d = 7; for (const l of this.net.lanes) { if (l.turn || l.car) continue; for (let s = 6; s < l.length - 4; s += 1) { this.point(l, s, this.o); const x = p.x - this.o.x, z = p.z - this.o.z, e = Math.hypot(x, z); if (e < d && x * -this.o.dz + z * this.o.dx > 0) { d = e; best = { lane: l, s }; } } } if (best) this.halts.push(best); } }

  // ---- places along the way
  private point(l: Lane, s: number, o: Spot) {
    const n = l.x.length - 1, u = clamp(s / l.step, 0, n), i = Math.min(n - 1, Math.floor(u)), f = u - i, ax = l.x[i], az = l.z[i], dx = l.x[i + 1] - ax, dz = l.z[i + 1] - az, j = f < 0.5 ? i - 1 : i + 1; let ex = dx, ez = dz;
    if (j >= 0 && j < n) { const k = Math.abs(f - 0.5); ex = dx * (1 - k) + (l.x[j + 1] - l.x[j]) * k; ez = dz * (1 - k) + (l.z[j + 1] - l.z[j]) * k; } const q = Math.hypot(ex, ez) || 1, over = s < 0 ? s : s > l.length ? s - l.length : 0; o.dx = ex / q; o.dz = ez / q; o.x = ax + dx * f + o.dx * over; o.z = az + dz * f + o.dz * over;
    if (!l.y) { l.y = new Float32Array(n + 1); for (let k = 0; k <= n; k++) l.y[k] = l.area === 'town' ? 0.03 : this.ground(l.x[k], l.z[k]); } o.y = l.y[i] + (l.y[i + 1] - l.y[i]) * f;
  }
  /** `d` metres ahead of the middle of a vehicle, `left` of its lane. */
  private place(m: Rover, d: number, left: number, o: Spot) { let s = m.s + d, k = 0; const W = m.way; if (s < 0 && m.was) this.point(m.was, s + m.was.length, o); else { while (k + 1 < W.length && s > W[k].length) s -= W[k++].length; this.point(W[k], s, o); } o.x += o.dz * left; o.z -= o.dx * left; }
  private plan(m: Rover) { let L = -m.s; for (const l of m.way) L += l.length; while (L < AHEAD) { const l = m.way[m.way.length - 1], q = this.choose(m, l); if (!q) return; m.way.push(q); L += q.length; } }
  /** Which way at a junction: mostly straight on, sooner a wide road, never into a dead end, and back toward the player when far off. */
  private choose(m: Rover, l: Lane): Lane | undefined {
    const N = l.next, f = m.mate; if (N.length < 2) return N[0]; if (f) { if (!f.on || Math.hypot(f.x - m.x, f.z - m.z) > 45) m.mate = undefined; else for (const c of N) if (f.way.includes(c) || f.was === c) return c; } let sum = 0, pick: Lane | undefined; const pl = this.pl;
    for (const c of N) {
      const to = c.turn ? c.next[0] : c; let w = c.bend === 0 ? 3 : c.bend < 0 ? 1.2 : 0.9; if (to.rank > 2) w *= 1.6; if (m.cyclo) w = to.road.startsWith('ring') ? w : 1e-6; else if (m.bus) w *= (to.rank > 2 ? 1 : 0.01) * (c.r < 5.5 && c.bend ? 0.02 : 1); else if (m.car && c.r < 3) w *= 0.5; if (to.dead) w *= 1e-4;
      if (this.town && to.road.startsWith('ring')) w *= 3; const x = pl.x - to.x[0], z = pl.z - to.z[0], d = Math.hypot(x, z); if (d > 45 && d < 5e3) { const e = Math.min(1, 30 / to.length), k = to.x.length - 1; w *= 1 + 0.75 * (((to.x[k] - to.x[0]) * x + (to.z[k] - to.z[0]) * z) / (to.length * d)) + 0.05 * e; }
      sum += w; if (this.R() * sum < w) pick = c;
    } return pick;
  }
  private get town() { const p = this.pl; return Math.abs(p.x) < 95 && p.z > -210 && p.z < -45; }

  // ---- junctions
  /** How near two curves of a junction come to each other. */
  private apart(a: Lane, b: Lane): number { const k = Math.min(a.i, b.i) * 65536 + Math.max(a.i, b.i); let d = this.gaps.get(k); if (d === undefined) { d = 1e9; for (let i = 0; i < a.x.length; i++) for (let j = 0; j < b.x.length; j++) d = Math.min(d, (a.x[i] - b.x[j]) ** 2 + (a.z[i] - b.z[j]) ** 2); d = Math.sqrt(d); this.gaps.set(k, d); } return d; }
  private clash(a: Lane, m: Rover, b: Lane, q: Rover): boolean {
    if (a === b || a.from === b.from) return false; const f = a.from!, g = b.from!, e = f.x.length - 1, h = g.x.length - 1, beside = f.road === g.road && Math.hypot(f.x[e] - g.x[h], f.z[e] - g.z[h]) < 4.6 && (f.x[e] - f.x[0]) * (g.x[h] - g.x[0]) + (f.z[e] - f.z[0]) * (g.z[h] - g.z[0]) > 0;
    return this.apart(a, b) < (beside ? 0.6 : m.half + q.half + 0.45);
  }
  /** What the lights say to somebody `g` metres before the line. */
  private go(m: Rover, c: Lane, g: number): boolean { if (!c.node.lit) return true; const s = signal(this.t, c.axis, c.node.shift); if (s.lamp === 'green') return true; const stop = (m.v * m.v) / (s.lamp === 'red' ? 15 : 7); return stop > g + 0.1 && m.v > 1; }
  private curve(m: Rover, from = 0): [Lane, number] | null { let L = -m.s - m.nose; for (let k = 0; k < m.way.length; k++) { const l = m.way[k]; if (k >= from && l.turn && L > -0.01) return [l, L]; L += l.length; } return null; }
  private may(m: Rover, c: Lane, g: number): boolean {
    if (!this.go(m, c, g)) { m.red = true; return false; } const exit = c.next[0], mine = c.rank * 4 + (c.bend === 0 ? 2 : c.bend < 0 ? 1 : 0), need = (g + c.length + m.tail) / 5.5 + 0.8;
    for (const q of this.fleet) {
      if (!q.on || q === m) continue; let has = false; for (const h of q.hold) if (h.node === c.node) { has = true; if (this.clash(c, m, h, q)) return false; }
      if (exit && q.way[0] === exit && q.v < 1.5 && q.s - q.tail < m.nose + m.tail + 1.6) return false; if (has || m.still > 9) continue;
      const n = this.curve(q); if (!n || n[0].node !== c.node || n[1] > 60 || !this.clash(c, m, n[0], q)) continue; if (c.node.lit && signal(this.t, n[0].axis, c.node.shift).lamp !== 'green') continue;
      const his = (c.node.lit ? 0 : n[0].rank * 4) + (n[0].bend === 0 ? 2 : n[0].bend < 0 ? 1 : 0), own = c.node.lit ? mine - c.rank * 4 : mine; if (his > own && n[1] / Math.max(q.v, 2.5) < need && !(q.v < 0.3 && q.still > 3)) return false;
    }
    return true;
  }

  // ---- what lies ahead
  private thing(x: number, z: number, r: number, vx: number, vz: number, kind: Thing['kind'], of: Rover | null) { const T = this.things, o = (T[this.n++] ??= { x, z, r, vx, vz, kind, of }); o.x = x; o.z = z; o.r = r; o.vx = vx; o.vz = vz; o.kind = kind; o.of = of; }
  private look(m: Rover, far: number) {
    this.n = 0; const pl = this.pl, R = far + 9, near = (x: number, z: number, r = 0) => Math.abs(x - m.x) < R + r && Math.abs(z - m.z) < R + r, front = m.x * m.fx + m.z * m.fz + m.nose;
    for (const q of this.fleet) { if (!q.on || q === m || !near(q.x, q.z)) continue; const cos = q.fx * m.fx + q.fz * m.fz; if (cos > 0.3) { const f = q.x * m.fx + q.z * m.fz + q.nose; if (f < front - 0.02 || (f < front + 0.02 && m.i < q.i)) continue; } for (let k = 0; k < q.body.length; k++) this.thing(q.cx[k], q.cz[k], q.body[k][1], q.fx * q.v, q.fz * q.v, 'mover', q); }
    for (const p of this.people()) if (p.cross >= 0 && near(p.x, p.z)) this.thing(p.x, p.z, 0.45, p.vx, p.vz, 'person', null);
    for (const p of this.stopped) if (near(p.x, p.z)) this.thing(p.x, p.z, 0.45, 0, 0, 'person', null);
    if (near(pl.x, pl.z)) { const n = pl.long ? 1 : 0, nx = -Math.sin(pl.yaw), nz = -Math.cos(pl.yaw); for (let k = -n; k <= n; k++) this.thing(pl.x + nx * k * pl.long * 0.7, pl.z + nz * k * pl.long * 0.7, pl.wide + 0.1, pl.vx, pl.vz, 'player', null); }
    for (const c of this.loose) { if (!near(c.x, c.z)) continue; if (c.t === 'c') { this.thing(c.x, c.z, c.r, 0, 0, 'still', null); continue; } const long = c.hx > c.hz, a = long ? c.hx : c.hz, b = long ? c.hz : c.hx, ux = long ? Math.cos(c.rot) : Math.sin(c.rot), uz = long ? -Math.sin(c.rot) : Math.cos(c.rot), n = Math.max(1, Math.ceil(a / Math.max(0.3, b) - 0.5)); for (let k = 0; k < n; k++) { const e = n < 2 ? 0 : ((k / (n - 1)) * 2 - 1) * Math.max(0, a - b); this.thing(c.x + ux * e, c.z + uz * e, b * 1.05, 0, 0, 'still', null); } }
  }
  /** First of the things on the way, looking from `a` to `b` metres ahead at `left`: calls `f` once for each. */
  private each(m: Rover, a: number, b: number, left: number, f: (t: Thing, d: number, o: Spot) => void) {
    const o = this.at, T = this.things, done = this.done; done.length = 0; for (let i = 0; i < this.n; i++) done.push(false);
    for (let d = a; d <= b; d += 0.8) {
      this.place(m, d, d < m.nose + 3 ? m.left + (left - m.left) * clamp((d - m.nose + 1) / 4, 0, 1) : left, o); const when = Math.min(2.6, Math.max(0, d - m.nose) / Math.max(m.v, 3));
      for (let i = 0; i < this.n; i++) {
        if (done[i]) continue; const t = T[i], w = m.half + t.r + (t.kind === 'person' ? 0.35 : t.kind === 'player' ? (this.pv < 0.3 ? 0.1 : 0.4) : 0.2); let x = t.x - o.x, z = t.z - o.z;
        // whoever moves by themselves is kept clear of all the way from where they are now to where they will be
        if (t.kind === 'person' || t.kind === 'player') { const k = t.kind === 'person' ? 2.6 : when, sx = t.vx * k, sz = t.vz * k, l = sx * sx + sz * sz, u = l > 1e-4 ? clamp(-(x * sx + z * sz) / l, 0, 1) : 0; x += sx * u; z += sz * u; }
        if (x * x + z * z < w * w) { done[i] = true; f(t, d, o); }
      }
    }
  }
  private done: boolean[] = []; /** blue lights: whoever is near slows down and keeps to the kerb */ sirens: readonly { x: number; z: number }[] = [];
  private top = 0;
  /** No faster than still stops `gap` metres on, or falls in behind something doing `v`. */
  private cap(m: Rover, gap: number, v: number) { const g = gap - m.v * 0.35, a = Math.max(0, g > 0 ? Math.sqrt(Math.max(0, v) ** 2 + 5.6 * g) : Math.min(v, m.v) * 0.6); if (a < this.top) this.top = a; }

  private drive(m: Rover, dt: number) {
    const pl = this.pl, W = m.way; if (W[0].turn && !m.hold.includes(W[0])) m.hold.push(W[0]); m.red = false; const base = m.bus ? 0.85 : m.easy ? 1 : m.pace, v0 = (l: Lane) => (m.easy ? Math.min(m.easy * m.pace, l.v) : l.v * base); let L = -m.s; this.top = v0(W[0]);
    for (const l of W) { if (L > 0 && L < 50) this.top = Math.min(this.top, Math.sqrt(v0(l) ** 2 + 4 * Math.max(0, L - m.base / 2))); L += l.length; } if (!W[W.length - 1].next.length) this.cap(m, L - m.nose - 2, 0);
    if (m.passing) this.top = Math.min(this.top, 2.4);
    // junctions
    const far = (m.v * m.v) / 5 + m.v + 7; for (let k = 0; k < W.length; k++) { const c = this.curve(m, k); if (!c || c[1] > far + 6) break; const [l, g] = c, i = m.hold.indexOf(l); if (i >= 0) { if (!this.go(m, l, g)) { m.hold.splice(i, 1); m.red = true; this.cap(m, g - 0.2, 0); break; } } else if (this.may(m, l, g)) m.hold.push(l); else { this.cap(m, g - 0.2, 0); break; } k = W.indexOf(l); }
    // a bus stop: only the bus has one
    if (m.bus) { if (m.halt > 0) { m.halt -= dt; this.top = 0; } else { let s = -m.s; for (const l of W) { for (let i = 0; i < this.halts.length; i++) { const h = this.halts[i], g = s + h.s; if (h.lane !== l || m.served === i || g < -1 || g > far + 10) continue; this.cap(m, g, 0); if (g < 1.4 && m.v < 0.4) { m.halt = 7; m.served = i; } } s += l.length; } } }
    if (m.pull) { let s = -m.s, on = false; for (const l of W) { if (l === m.pull.lane) { this.cap(m, m.pull.gap = s + m.pull.s, 0); if (m.pull.off) this.top = 0; on = true; break; } s += l.length; } if (!on) m.pull = null; else m.aside = m.rest - (m.car ? 0.5 : 0.95); }
    // everybody and everything on the way
    this.look(m, far + m.nose); let player = false, stuck = 0, slow: Rover | null = null; const back = m.x * m.fx + m.z * m.fz;
    this.each(m, m.nose - 0.4, m.nose + far, m.aside, (t, d, o) => {
      const g = d - m.nose, along = t.vx * o.dx + t.vz * o.dz; if (t.kind === 'player' && (t.x * m.fx + t.z * m.fz < back || (along > m.v && g < 1))) return; // coming up from behind: their business
      this.cap(m, g - (t.kind === 'still' ? (m.half > 0.6 ? 2.6 : 1.8) : t.kind === 'mover' ? 1.5 : 1.3), Math.max(0, along)); if (g > 14) return; if (t.kind === 'player') { player = true; if (this.pv < 0.5) stuck = 1; } if (t.kind === 'still') stuck = 1; if (t.of?.easy && !m.bus && m.easy !== t.of.easy && t.of.fx * m.fx + t.of.fz * m.fz > 0.7) slow = t.of; if (t.of && t.of.v < 0.1 && (t.of.still > 14 || t.of.pull) && !t.of.red) stuck = 1;
    });
    const lazy = stuck && m.v < 0.4; m.held = lazy ? m.held + dt : Math.max(0, m.held - dt * 0.5); if (player && lazy && m.held > 2 && m.held - dt <= 2) this.onHorn(m.x, m.z);
    if (m.pull) m.held = 0; else if (m.aside !== m.rest) { let free = true; this.each(m, -m.tail - 1.5, m.nose + 9, m.rest, t => { if (t.kind !== 'person' && (t.kind !== 'mover' || t.of!.easy || t.of!.still > 14 || t.of!.pull)) free = false; }); if (free) { m.aside = m.rest; m.passing = false; } }
    else if (slow || m.held > 2.6) for (const e of slow ? (m.car ? [1.1, 1.45, 1.8] : [0.45, 0.7, 0.95]) : [0.6, 1.2, 1.9, 2.6, 3.3, 4.1, -0.6]) { const room = W[0].room + 0.1; if (slow && e > room && !m.car) break; if (W[0].turn && (!slow || m.car)) break; let free = true; this.each(m, m.nose - 0.4, m.nose + 13, m.rest + e, () => { free = false; }); if (!free || (e > room && !this.empty(m, m.rest + e))) continue; m.aside = m.rest + e; m.passing = !slow; m.held = 0; break; }

    for (const s of this.sirens) if (!m.passing && Math.abs(s.x - m.x) + Math.abs(s.z - m.z) < 42) { this.top = Math.min(this.top, 2.6); if (!W[0].turn && m.aside === m.rest) m.aside = m.rest - 0.5; }
    const a = clamp((this.top - m.v) / dt, -7.5, m.half > 0.6 ? 2.6 : 2.3), v = Math.max(0, m.v + a * dt); m.braking = a < -0.6 || (v < 0.1 && this.top < 0.3); m.nod += (clamp(a, -4, 3) * 0.006 - m.nod) * Math.min(1, dt * 6); m.v = v < 0.02 && this.top < 0.05 ? 0 : v; m.still = m.v < 0.1 ? m.still + dt : 0;
    const rate = m.passing ? 1.4 : 0.7; m.left += clamp(m.aside - m.left, -rate * dt, rate * dt) * Math.min(1, m.v / 1.2); this.pose(m, dt);
  }
  /** Nobody comes the other way for as long as it takes to go past. */
  private empty(m: Rover, left: number): boolean { for (const q of this.fleet) { if (!q.on || q === m || q.fx * m.fx + q.fz * m.fz > 0.3 || Math.hypot(q.x - m.x, q.z - m.z) > 70) continue; for (let d = -q.nose; d < q.v * 6 + 8; d += 2) { this.place(q, d, q.left, this.o); const x = this.o.x, z = this.o.z; for (let e = 0; e < 20; e += 2.5) { this.place(m, e, left, this.at); if (Math.hypot(this.at.x - x, this.at.z - z) < m.half + q.half + 0.6) return false; } } } return true; }
  /** Both axles follow the lane, so the body turns in late like a real one. */
  private pose(m: Rover, dt: number) {
    const d = m.v * dt; m.s += d; m.rolled = d; while (m.s > m.way[0].length && m.way.length > 1) { m.s -= m.way[0].length; m.was = m.way.shift(); } this.plan(m); for (let i = m.hold.length; i--;) { const h = m.hold[i]; if (h !== m.way[0] && !(h === m.was && m.s < m.tail + 0.5) && !m.way.includes(h)) m.hold.splice(i, 1); }
    const h = m.base / 2, f = this.at, b = this.o; this.place(m, h, m.left, f); this.place(m, -h, m.left, b); const dx = f.x - b.x, dz = f.z - b.z, l = Math.hypot(dx, dz) || 1; m.x = (f.x + b.x) / 2; m.z = (f.z + b.z) / 2; m.y = (f.y + b.y) / 2; const yaw = Math.atan2(-dx, -dz), slope = Math.atan((f.y - b.y) / l);
    const veer = m.v > 0.3 ? Math.atan2(clamp(m.aside - m.left, m.passing ? -1.4 : -0.7, m.passing ? 1.4 : 0.7) * Math.min(1, m.v / 1.2), m.v) * 0.8 : 0; m.yaw += dt ? turn(yaw + veer - m.yaw) * (1 - Math.exp(-dt * 12)) : turn(yaw - m.yaw); const st = turn(Math.atan2(-f.dx, -f.dz) - yaw); m.steer += (st + veer * 0.3 - m.steer) * (dt ? 1 - Math.exp(-dt * 10) : 1);
    const lean = m.half < 0.6 && !m.cyclo ? Math.atan((m.v * m.v * Math.tan(m.steer)) / m.base / 9.81) : -m.steer * m.v * 0.004; m.roll += (lean - m.roll) * (1 - Math.exp(-dt * 7)); m.look = m.pull && m.heed && m.v < 0.1 ? -0.95 : m.steer * 1.2; m.pitch = m.nod + slope; this.circles(m);
  }
  private circles(m: Rover) { m.fx = -Math.sin(m.yaw); m.fz = -Math.cos(m.yaw); for (let k = 0; k < m.body.length; k++) { m.cx[k] = m.x - m.fx * m.body[k][0]; m.cz[k] = m.z - m.fz * m.body[k][0]; } }

  // ---- coming and going
  private sees(x: number, z: number, m: Rover, dx: number, dz: number): boolean { return this.view(x, z) === 2 || this.view(x + dx * m.nose, z + dz * m.nose) === 2 || this.view(x - dx * m.tail, z - dz * m.tail) === 2; }
  /** Set one down out of sight, best just round the corner ahead and coming this way. `open`: after a jump, also in plain sight. */
  private down(m: Rover, l: Lane, s: number) {
    m.on = true; m.pull = null; m.way = [l]; m.was = undefined; m.mate = undefined; m.hold.length = 0; m.s = s; m.left = m.aside = m.rest; m.passing = false; m.held = m.still = m.hid = m.halt = m.nod = m.roll = m.steer = 0; m.served = -1; m.pace = 0.88 + this.R() * 0.2; m.v = (m.easy || l.v) * 0.7; this.plan(m); m.yaw = 0; this.pose(m, 0); return true;
  }
  /** A friend on another scooter, right behind. */
  private join(m: Rover, to: Rover, open: boolean): Rover | null {
    const l = to.way[0], s = to.s - to.tail - m.nose - 3 - this.R() * 3, o = this.o; if (s < m.tail + 1) return null; this.point(l, s, o); if (Math.hypot(this.pl.x - o.x, this.pl.z - o.z) < (open ? 11 : 24) || (!open && this.sees(o.x, o.z, m, o.dx, o.dz)) || this.fleet.some(q => q.on && q !== to && Math.hypot(q.x - o.x, q.z - o.z) < 7 + q.tail)) return null;
    this.down(m, l, s); m.mate = to; m.pace = to.pace; m.v = to.v; return m;
  }
  /** Metres until one coming down lane `l` from `s` drives into the picture, straight on at every junction; 1e9 if not soon. */
  private shows(l: Lane, s: number): number { const o = this.at; for (let e = 0; e < 110; e += 11) { while (s > l.length) { const n: Lane | undefined = l.next.find(c => !c.bend) ?? l.next[0]; if (!n) return 1e9; s -= l.length; l = n; } this.point(l, s, o); if (this.view(o.x, o.z) === 2) return e; s += 11; } return 1e9; }
  private enter(m: Rover, open: boolean): boolean {
    const pl = this.pl, L = this.close; if (!L.length) return false; const o = this.o; let best: Lane | undefined, at = 0, top = -9; let sum = 0; for (const l of L) sum += l.length;
    for (let k = 0; k < 18; k++) {
      let u = this.R() * sum, l = L[0]; for (const c of L) { l = c; if ((u -= c.length) < 0) break; } const s = m.nose + 1 + this.R() * (l.length - m.nose - m.tail - 6); if (l.car !== m.car || l.dead || l.length < m.nose + m.tail + 6) continue; if (m.cyclo && !l.road.startsWith('ring') || m.bus && (l.area === 'town' || l.rank < 3)) continue;
      this.point(l, s, o); const x = pl.x - o.x, z = pl.z - o.z, d = Math.hypot(x, z); if (d < (open ? 11 : 24) || d > this.reach) continue; if (m.cyclo && (0 - o.x) * -o.dz + (-102.5 - o.z) * o.dx < 0) continue; if (l.y === undefined && l.area !== 'town') this.point(l, s, o);
      const v = this.view(o.x, o.z); if (!open && this.sees(o.x, o.z, m, o.dx, o.dz)) continue; let free = true; for (const q of this.fleet) if (q.on && q !== m && Math.hypot(q.x - o.x, q.z - o.z) < 12 + q.tail + m.nose) free = false; if (!free) continue;
      const w = this.R() * 0.5 + (v > 0 ? 0.6 : 0) + 0.5 * ((x * o.dx + z * o.dz) / d) - 0.7 * (d / this.reach) + (pl.vx * -x + pl.vz * -z > 0 ? 0.4 : 0) + Math.max(0, 1.7 - this.shows(l, s) / 70); if (w > top) { top = w; best = l; at = s; }
    }
    return !!best && this.down(m, best, at);
  }
  private leave(m: Rover) { m.on = false; m.pull = null; m.hold.length = 0; m.way = []; m.x = m.z = 1e4; if (m.bus) this.lastBus = this.t; }
  private fill(open: boolean): boolean {
    if (this.out >= this.most) return false; const cars = this.fleet.reduce((n, m) => n + (m.on && m.half > 0.6 ? 1 : 0), 0), list = this.fleet.filter(m => !m.on && m.i < this.kinds && (m.kind.where !== 'town' || this.town) && (m.kind.where !== 'road' || !this.town) && !(m.bus && this.t - this.lastBus < 50) && !(m.car && cars >= Math.max(1, this.most * 0.3)));
    if (!list.length) return false; const first = list.find(m => m.bus || m.cyclo), m = first && this.R() < 0.4 ? first : list[Math.floor(this.R() * list.length)]; if (!this.enter(m, open)) return false; const two = (q: Rover) => q.half < 0.5 && !q.easy; if (two(m)) { let to: Rover | null = m; for (const q of list) if (to && q !== m && two(q) && this.out < this.most && this.R() < 0.6) to = this.join(q, to, open); } return true;
  }
  /** Of the fleet only the first so many are used. */ kinds = 1e9;
  private bubble(dt: number) {
    const pl = this.pl, jump = Math.hypot(pl.x - this.was.x, pl.z - this.was.z) > 25; this.was.x = pl.x; this.was.z = pl.z; if (pl.x > 5e3) return; if (jump || (this.beat -= dt) <= 0) { this.beat = 0.7; this.net.near(pl.x, pl.z, this.reach, this.close); }
    if (jump) { for (const m of this.fleet) if (m.on) this.leave(m); this.lastBus = Math.min(this.lastBus, this.t - 60); for (let k = 0; k < this.most * 4; k++) this.fill(k % 3 > 0); return; }
    const m = this.fleet[(this.turnOf = (this.turnOf + 1) % this.fleet.length)]; if (m.on) {
      const x = pl.x - m.x, z = pl.z - m.z, d = Math.hypot(x, z), seen = this.sees(m.x, m.z, m, m.fx, m.fz); m.hid = seen ? 0 : m.hid + dt * this.fleet.length; const away = m.fx * x + m.fz * z < 0;
      if (!seen && d > 24 && (d > this.reach * 1.2 || (d > 45 && m.hid > 2 && away) || m.hid > 14 || this.out > this.most || m.still > 40)) this.leave(m);
    }
    if ((this.wait -= dt) < 0) { this.wait = 0.35; this.fill(false); }
  }

  /** May one step onto this crossing now? After a while anybody is content with a driver who has room to stop. */
  clear(c: Crossing, waited: number, lit = false): boolean {
    const o = this.o, p = this.pl; for (const m of this.fleet) {
      if (!m.on || Math.hypot(m.x - c.x, m.z - c.z) > 70) continue; const end = Math.max(m.nose, m.nose + (lit ? 0.5 : (m.v * m.v) / 5 + m.v * (waited < 2.5 ? 5.5 : 0.5) + 3));
      for (let d = -m.tail; d <= end; d += 1.2) { this.place(m, d, m.left, o); const x = Math.abs(o.x - c.x), z = Math.abs(o.z - c.z); if ((c.alongZ ? x : z) > 3 + m.half || (c.alongZ ? z : x) > 5.4) continue; if (d < m.nose + 0.5 || m.v >= 0.25) return false; }
    }
    if (this.pv > 3) { const x = c.x - p.x, z = c.z - p.z, t = (x * p.vx + z * p.vz) / (this.pv * this.pv); if (t > -0.6 && t < 3.6 && Math.hypot(x - p.vx * t, z - p.vz * t) < 5) return false; } return true;
  }
  /** `t` is the clock the traffic lights run by. */
  update(dt: number, t: number, player: Seen) {
    if (dt <= 0) return; dt = Math.min(dt, 0.05); Object.assign(this.pl, player); this.t = t; this.pv = Math.hypot(player.vx, player.vz); this.bubble(dt); for (const m of this.fleet) if (m.on) this.drive(m, dt);
    for (const m of this.fleet) for (let k = 0; k < 4; k++) { const c = this.solids[m.i * 4 + k], on = m.on && k < m.body.length; c.x = on ? m.cx[k] : 1e5; c.z = on ? m.cz[k] : 1e5; if (on) c.r = m.body[k][1]; }
  }
}
