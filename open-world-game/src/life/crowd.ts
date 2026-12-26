/** How townspeople and traffic behave. No graphics, and the same seed always gives the same day. They belong to the town: nobody here is, or may be shown as, another player. */
import type { Collider, Collision } from '../core/collide.ts';
import { floorAt } from '../core/ground.ts';
import { rng } from '../core/noise.ts';
import { INDOORS } from '../core/town.ts';
import type { Emote } from '../people/types.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { CYCLO } from './cyclo.ts';
import { CHAIRS, CROSSINGS, CROSS_AT, CROSS_HALF, LANES, Paths, offRoad, onRoad, type Edge, type Stop, type StopKind } from './paths.ts';

/** Where one can walk: paths.ts for the old town, ways.ts for the rest. `pool` and `around` are the way points and stops round the player, when there are too many to look at all. */
export interface Walks {
  readonly x: number[]; readonly z: number[]; readonly n: number; readonly stops: Stop[]; readonly pool?: number[]; readonly around?: number[]; readonly zone?: string[]; readonly shut?: number; zoneOf?(stop: number): string; gather?(x: number, z: number, r: number): void;
  step(node: number, stop: number): number; dist(node: number, stop: number): number; usable(node: number, stop: number): boolean; edge(a: number, b: number): Edge; reach(x: number, z: number): number; close(things: readonly Collider[]): void;
}
/** Another place than the old town for people to be in. */
export interface Realm { paths: Walks; crossings: readonly { x: number; z: number; alongZ: boolean; half?: number }[]; onRoad(x: number, z: number): number; offRoad(p: { x: number; z: number }, room: number): void; /** height of the ground */ floor(x: number, z: number): number }
export interface Watcher { x: number; z: number; y: number; vx: number; vz: number }
/** What the player is riding, if anything: `r` is half its width, so about 0.4 for a scooter and 1 for a car. */
export interface Ridden { x: number; z: number; yaw: number; v: number; r?: number }
/** Half a person's width, and with the shoulders turned to squeeze past. */
export const BODY = 0.27, SLIM = 0.2;
/** How far to the left a bike keeps while it goes past a cyclo. */
const OVER = 0.55;
/** Up to here `Person.seat` is the step back to the bench, from here on it is sitting down. */
const EDGE = 0.35;
const LONG: Record<StopKind, [number, number]> = { bench: [28, 85], stall: [6, 17], keeper: [45, 120], window: [4, 11], view: [10, 34], talk: [20, 55] };
const LIKE: Record<StopKind, number> = { bench: 1, stall: 1.3, keeper: 0.9, window: 1.1, view: 1, talk: 0.45 };
/** Plaza, market and seafront always have somebody: x0, x1, z0, z1. */
export const PLACES = [[-22, 22, -103, -76], [25, 57, -89, -79], [-34, 34, -156, -127]] as const;
export const placeAt = (x: number, z: number) => PLACES.findIndex(p => x > p[0] && x < p[1] && z > p[2] && z < p[3]);
/** Metres from the player within which the others are kept, and the closest anybody is put down unseen. */
const ROUND = 48, SHY = 14;
/** What somebody does back, and for how long. */
const ANSWER: Partial<Record<Emote, Emote>> = { wave: 'wave', bow: 'bow', dance: 'cheer' }, LASTS: Partial<Record<Emote, number>> = { wave: 2.6, bow: 2.5, cheer: 2.6 };
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), turn = (a: number) => { a %= 6.283185307; return a > Math.PI ? a - 6.283185307 : a < -Math.PI ? a + 6.283185307 : a; };

export class Person {
  readonly i: number;
  x = 0; z = 0; y = 0; yaw = 0; vx = 0; vz = 0; r = BODY; /** Ground really covered, m/s: less than vx, vz when something is in the way. The legs follow this. */ mx = 0; mz = 0;
  /** wait: at the kerb. stay: busy at a stop. sit: on a bench, or getting on or off it. idle: shut in by something left in the way, looking about. */
  mode: 'walk' | 'wait' | 'stay' | 'sit' | 'idle' = 'walk';
  /** 0 standing before the bench .. EDGE right up against it .. 1 seated. */ seat = 0;
  /** Way the head is turned, to the left of the body. */ look = 0;
  /** What they are heading for or busy with: index into Paths.stops. */ stop = -1;
  /** Crossing they are on, else -1. */ cross = -1;
  /** Goes round with a carrying pole and never sits down. */ sells = false; /** Dressed for standing only. */ upright = false; pace = 1.25; lane = 0.35; to = 0; t = 0; clock = 0;
  sx = 0; sz = 0; ex = 0; ez = 0; len = 0; room = 0; over = -1; best = 0; jam = 0; tries = 0; bias = 0; wx = 0; wz = 0; quick = false; last = -1; /** Part of town they keep to, else -1: those go about near the player. */ home = -1; /** Stepping back to their place. */ back = false; /** Side they jump to, and for how long yet. */ side = 0; keep = 0; /** Seconds since they were last put somewhere else. */ since = 0;
  /** Gesture they are making. */ emote: Emote | null = null; /** What they mean to answer the player with. */ reply: Emote | null = null; /** Seconds before they notice the player's gesture, how long they then watch, and how much longer they gesture. */ delay = 0; heed = 0; act = 0;
  /** A child never goes alone: whom it goes with. */ with: Person | null = null; /** Which part of the world they were last put in: it decides what they wear. */ zone = '';
  constructor(i: number) { this.i = i; }
}
export class Mover {
  readonly i: number; id: VehicleId = 'vario160'; lane = 0; /** metres along the lane */ s = 0; v = 0; /** metres off the lane toward the middle of the road */ left = 0;
  x = 0; z = 0; y = 0.03; yaw = 0; steer = 0; roll = 0; pitch = 0; rolled = 0; braking = false; half = 0.4; nose = 0.95; tail = 0.95; base = 1.3; cruise = 8; look = 0;
  held = 0; aside = 0; passing = false; /** Usual place in the lane, as `left`: a cyclo keeps to the edge. */ rest = 0; cyclo = false; /** circles along the body, [z, radius] */ body: readonly (readonly [number, number])[] = [];
  constructor(i: number) { this.i = i; }
}
interface Block { s: number; left: number; wide: number; long: number }

export class Crowd {
  readonly people: Person[] = []; readonly traffic: Mover[] = []; readonly paths: Walks;
  /** One circle for each person and four for each vehicle, for whoever has to keep out of their way. Those not in use are far off. */
  readonly solids: { t: 'c'; x: number; z: number; r: number }[] = [];
  /** A driver has been kept waiting by the player. */ onHorn: (x: number, z: number) => void = () => {};
  /** 2 where the player can see somebody standing, 1 where a house or the haze hides them ahead, 0.5 just out of the picture, 0 behind. Without a camera: whatever is close is seen. */
  view: (x: number, z: number) => number = (x, z) => (Math.hypot(x - this.pl.x, z - this.pl.z) < 30 ? 2 : 0);
  /** Does a house stand between two places? */ hides: (ax: number, az: number, bx: number, bz: number) => boolean = () => false;
  /** How many are out now. */ count = 0; moving = 0;
  /** How many there should be, when that changes with where the player is; -1: always the same number. They come and go unseen. */ want = -1; /** They are kept this near the player. */ round = ROUND;
  /** May one step onto this crossing? In place of the drivers this crowd has itself. */ gate?: (crossing: number, waited: number) => boolean;
  private realm?: Realm; private marks: Realm['crossings'] = CROSSINGS; private onRoad = onRoad; private offRoad = offRoad; private floor = floorAt; private atX = 1e5; private atZ = 1e5;
  private col: Collision; private walls: Collision; private mine = new Set<Collider>(); private R: () => number; private who: Int16Array; private kept: Uint8Array; private groups: Uint8Array; private p = { x: 0, z: 0 }; private o = { s: 0, left: 0 };
  private f = { x: 0, z: 0, yaw: 0 }; private b = { x: 0, z: 0, yaw: 0 }; private blocks: Block[][] = [[], []]; private check = 0; private sum = 0; private weights: Float64Array; private pl: Watcher = { x: 1e4, z: 1e4, y: 0, vx: 0, vz: 0 }; private pv = 0; private wide = 0.33; private long = 0; private nx = 0; private nz = 0; private zone: Int8Array; private wasX = 1e4; private wasZ = 1e4; private beat = 0; private lure = 1.7; private turnOf = 0; /** Stop where the player sits, else -1. */ private held = -1;

  constructor(col: Collision, most: number, cars: readonly (VehicleId | 'cyclo')[], seed = 11, vendor = false, realm?: Realm) {
    this.col = col; this.R = rng(seed); this.realm = realm; if (realm) { this.marks = realm.crossings; this.onRoad = realm.onRoad; this.offRoad = realm.offRoad; this.floor = realm.floor; }
    // the same walls, but with a list of loose things that leaves out the people themselves
    this.walls = Object.create(col, { loose: { value: [...CHAIRS] } }) as Collision; this.paths = realm?.paths ?? new Paths(this.walls);
    const S = this.paths.stops; this.who = new Int16Array(S.length).fill(-1); this.kept = new Uint8Array(S.length); this.groups = new Uint8Array(S.length + 1); this.weights = new Float64Array(S.length); this.zone = Int8Array.from(S, q => (realm ? -1 : placeAt(q.x, q.z)));
    for (let i = 0; i < most; i++) { const p = new Person(i); p.pace = 1.02 + this.R() * 0.42; p.lane = 0.15 + this.R() * 0.75; this.people.push(p); } if (vendor && most) { const p = this.people[0]; p.sells = true; p.pace = 1.05; }
    cars.forEach((id, i) => {
      const m = new Mover(i); if (id === 'cyclo') { Object.assign(m, { id: 'bicycle', cyclo: true, body: CYCLO.body, base: CYCLO.base, half: CYCLO.half, nose: CYCLO.nose, tail: CYCLO.tail, lane: 1, rest: -0.85, cruise: 2.5 }); this.traffic.push(m); return; }
      const d = VEHICLES[id].drive, car = d.kind === 'car'; m.id = id; m.body = d.body; m.base = d.wheelbase; m.half = Math.max(...d.body.map(b => b[1])); m.nose = Math.max(...d.body.map(b => b[1] - b[0])); m.tail = Math.max(...d.body.map(b => b[1] + b[0])); m.lane = car ? 0 : i % 2; m.cruise = (car ? 6.6 : 5.2) + this.R() * 1.5; this.traffic.push(m);
    });
    for (let i = 0; i < most + cars.length * 4; i++) { const c = { t: 'c' as const, x: 1e5, z: 1e5, r: 0.1 }; this.solids.push(c); this.mine.add(c); }
  }

  /** Somebody of the street scenes stands here from now on, or no longer: the places right there are not for others. */
  keep(x: number, z: number, on: boolean) { const S = this.paths.stops; for (let s = 0; s < S.length; s++) if (!S[s].seat && Math.hypot(S[s].x - x, S[s].z - z) < 1) this.kept[s] = on ? 1 : 0; }
  /** Nobody is there or on the way there. */
  free(x: number, z: number, r: number): boolean { for (let i = 0; i < this.count; i++) if (Math.hypot(this.people[i].x - x, this.people[i].z - z) < r + BODY) return false; const S = this.paths.stops; for (let s = 0; s < S.length; s++) if (this.who[s] >= 0 && Math.hypot(S[s].x - x, S[s].z - z) < 1) return false; return true; }
  /** Everybody finds a new place at the next step, as after a jump. */ afresh() { this.wasX = 1e4; }
  /** What has been left about: parked vehicles and the like. */ get left(): readonly Collider[] { return this.walls.loose; }
  /** Solid things that move by themselves: they shut no path. */
  /** Loose things that run about by themselves: no path is shut for them. */ readonly roaming = new Set<Collider>();
  ignore(list: readonly Collider[]) { for (const c of list) this.mine.add(c); }
  /** How many people and vehicles to have out. */
  populate(people: number, cars: number) {
    people = Math.min(people, this.people.length); cars = Math.min(cars, this.traffic.length); this.parked(true);
    const locals = 3 * (people < 10 ? 1 : people < 20 ? 2 : 3); for (const p of this.people) p.home = p.i < locals && !p.sells && !this.realm ? p.i % 3 : -1;
    while (this.count > people) { const p = this.people[--this.count]; this.quit(p); this.hide(p.i, 1); }
    for (; this.count < people; this.count++) this.place(this.people[this.count]);
    while (this.moving > cars) this.hide(this.people.length + --this.moving * 4, 4);
    for (; this.moving < cars; this.moving++) { const m = this.traffic[this.moving], L = LANES[m.lane].length; m.v = m.held = 0; m.left = m.aside = 0; m.passing = false; let gap = 0; for (let k = 0; k < 40 && gap < 14; k++) { m.s = this.R() * L; gap = 1e9; for (let i = 0; i < this.moving; i++) { const o = this.traffic[i]; if (o.lane === m.lane) { const d = Math.abs(turn(((o.s - m.s) / L) * 6.283185307)) / 6.283185307 * L; gap = Math.min(gap, d); } } for (const s of CROSS_AT[m.lane]) if (Math.abs(s - m.s) < 6) gap = 0; } this.pose(m, 0); }
    this.report();
  }
  private hide(i: number, n: number) { while (n--) this.solids[i + n].x = this.solids[i + n].z = 1e5; }
  /** Starts at some stop, half of them already busy there, the others about to leave. */
  private place(p: Person) {
    const S = this.paths.stops; this.quit(p); const s = this.pick(p, true); if (this.paths.zoneOf && s >= 0) p.zone = this.paths.zoneOf(s); if (s < 0) { if (p.x === 0) p.x = p.z = 1e4; this.set(p, Math.max(0, this.spot(p))); return; } this.put(p, s);
  }
  private put(p: Person, s: number) {
    const S = this.paths.stops; p.stop = s; this.who[s] = p.i; this.groups[S[s].group]++; this.calm(p);
    this.arrive(p); if (S[s].seat) { p.seat = 1; p.x = S[s].seat!.x; p.z = S[s].seat!.z; } else { p.seat = 0; p.x = S[s].x; p.z = S[s].z; } p.yaw = S[s].yaw; p.y = this.floor(p.x, p.z); p.t *= this.R() < 0.35 ? 0.1 : this.R();
  }
  /** Settle somebody at a place the player does not see yet, but is coming to. */
  private nook(p: Person): boolean {
    const { stops: S, around: L } = this.paths, pl = this.pl; let best = -1, top = 0; if (L) for (let k = 0; k < 14 && L.length; k++) { const s = L[Math.floor(this.R() * L.length)], q = S[s], d = Math.hypot(q.x - pl.x, q.z - pl.z); if (this.who[s] >= 0 || this.kept[s] || s === this.held || d < SHY || d > this.round - 4 || (p.upright && q.seat)) continue; const w = (1.2 - d / this.round) * LIKE[q.kind] * (q.kind === 'talk' ? (this.groups[q.group] ? 2 : 0.4) : 1); if (w > top && this.view(q.x, q.z) === 1 && !(q.seat && this.view(q.seat.x, q.seat.z) === 2)) { top = w; best = s; } }
    if (best < 0) return false; this.quit(p); if (this.paths.zoneOf) p.zone = this.paths.zoneOf(best); this.put(p, best); return true;
  }
  private calm(p: Person) { p.vx = p.vz = p.jam = p.bias = p.tries = p.seat = p.side = p.keep = p.since = p.look = p.heed = 0; p.emote = p.reply = null; p.r = BODY; p.cross = p.over = -1; }
  /** A way point near the player where nobody would be seen turning up, best round a corner ahead, or with `open` one in plain sight; -1 when there is none. */
  private spot(p: Person, open = false): number {
    const P = this.paths, pl = this.pl; let best = -1, top = 0; if (P.pool && !P.pool.length) return -1;
    for (let k = 0; k < 48; k++) {
      const n = this.any(), x = P.x[n], z = P.z[n], d = Math.hypot(x - pl.x, z - pl.z); if (d < (open ? 5 : SHY) || d > this.round - 4) continue; const v = this.view(x, z); if (v === 2 !== open) continue;
      const w = (1 + v) * (1.2 - d / this.round); if (w <= top) continue; let free = true; for (let i = 0; i < this.count; i++) { const q = this.people[i]; if (q !== p && Math.abs(q.x - x) < 1.5 && Math.abs(q.z - z) < 1.5) free = false; } if (free) { best = n; top = w; }
    }
    return best;
  }
  private any() { const q = this.paths.pool; return q ? q[Math.floor(this.R() * q.length)] : Math.floor(this.R() * this.paths.n); }
  /** Put somebody on a way point, if nobody sees that. */
  private shift(p: Person, n: number, open = false) { const x = this.paths.x[n], z = this.paths.z[n]; if (!open && this.view(x, z) === 2) return; this.quit(p); this.calm(p); p.last = -1; if (this.paths.zone) p.zone = this.paths.zone[n]; p.x = x; p.z = z; p.y = this.floor(x, z); this.set(p, n); p.yaw = Math.atan2(-p.ex, -p.ez); }
  /** Those the player has left behind turn up again round the next corner, one at a time and never in sight. After a jump to another part of town everybody is there at once. */
  private gather(dt: number) {
    const pl = this.pl, A = this.people, jump = Math.hypot(pl.x - this.wasX, pl.z - this.wasZ) > 15; this.wasX = pl.x; this.wasZ = pl.z; if (pl.x > 9e3) return;
    if (this.paths.gather && (jump || Math.hypot(pl.x - this.atX, pl.z - this.atZ) > 12)) { this.atX = pl.x; this.atZ = pl.z; this.paths.gather(pl.x, pl.z, this.round + 8); }
    if (this.want >= 0 && this.flow(jump, dt)) return;
    if (jump) { for (let i = 0; i < this.count; i++) if (A[i].home < 0) { const n = i % 2 ? this.spot(A[i], true) : -1; if (n >= 0) { this.shift(A[i], n, true); continue; } const s = this.pick(A[i], true); if (s >= 0) this.place(A[i]); } return; }
    if ((this.beat -= dt) > 0) return; this.beat = 0.35; let seen = 0; for (let i = 0; i < this.count; i++) if (Math.hypot(A[i].x - pl.x, A[i].z - pl.z) < this.round && this.view(A[i].x, A[i].z) === 2) seen++;
    const few = seen < this.count * 0.4, far = few ? 24 : this.round + 4; if (few) this.lure = 12;
    for (let k = 0; k < this.count; k++) {
      const p = A[(this.turnOf = (this.turnOf + 1) % this.count)], d = Math.hypot(p.x - pl.x, p.z - pl.z); if (p.home >= 0 || p.with || p.cross >= 0 || p.since < 9 || p.seat > 0 && d < (this.realm && few ? 40 : this.round) || this.view(p.x, p.z) === 2) continue;
      // too few to be seen: one of those near by gets going, toward where the player looks
      if (d > far) { if (this.realm && k % 2 && this.nook(p)) break; const n = this.spot(p); if (n < 0) { if (this.realm) break; continue; } this.shift(p, n); break; } if (!few) continue; const s = p.stop >= 0 ? this.paths.stops[p.stop] : null; if (s && this.view(s.x, s.z) === 2) continue; p.since = 0;
      if (p.mode === 'stay') this.leave(p); else if (p.mode === 'walk' && s) { this.quit(p); this.go(p, p.to); } else continue; break;
    }
    this.lure = 1.7;
  }
  /** The number of people follows `want`. True when that was all there is to do now. */
  private flow(jump: boolean, dt: number): boolean {
    const A = this.people, most = Math.min(this.want, A.length); if (jump) {
      const had = this.count; for (let i = most; i < had; i++) { this.quit(A[i]); this.hide(i, 1); } this.count = 0; for (let i = 0; i < had; i++) if (A[i].home < 0) this.quit(A[i]);
      for (let i = 0; i < most; i++) { const p = A[i]; if (p.home >= 0 && i < had) { this.count = i + 1; continue; } if (p.with) { this.beside(p, true); this.count = i + 1; continue; } const n = i % 2 ? this.spot(p, true) : -1; if (n >= 0) this.shift(p, n, true); else { const s = this.pick(p, true); if (s < 0) { const m = this.spot(p); if (m < 0) break; this.shift(p, m); } else this.place(p); } this.count = i + 1; }
      for (let i = this.count; i < had; i++) this.hide(i, 1); return true;
    }
    if (this.count === most || this.beat - dt > 0) return false; const p = A[this.count > most ? this.count - 1 : this.count];
    if (this.count > most) { if (this.view(p.x, p.z) === 2 || p.cross >= 0) return false; this.quit(p); this.hide(--this.count, 1); }
    else if (p.with) { if (!this.beside(p)) { if (this.count + 1 < most && this.R() < 0.02) this.shiftFrom(p.with); return false; } this.count++; } else { const n = this.spot(p); if (n < 0) return false; this.shift(p, n); this.count++; }
    this.beat = 0.35; return true;
  }
  /** Their parent stays in sight, so nobody can join them there. Next time perhaps. */ private shiftFrom(p: Person) { p.since = 99; }
  /** A child starts next to whom it goes with. */
  private beside(p: Person, open = false): boolean { const q = p.with!; if (!open && (this.view(q.x, q.z) === 2 || this.view(q.x + Math.cos(q.yaw) * 0.55, q.z - Math.sin(q.yaw) * 0.55) === 2)) return false; this.calm(p); p.stop = -1; p.zone = q.zone; p.mode = 'stay'; p.x = q.x + Math.cos(q.yaw) * 0.55; p.z = q.z - Math.sin(q.yaw) * 0.55; p.yaw = q.yaw; p.y = q.y; p.bias = 0; p.clock = 0; return true; }
  /** Keeps to the side of the houses, holds back at the kerb with the grown-up and crosses with them. */
  private follow(p: Person, dt: number): number {
    const q = p.with!; p.t -= dt; if (p.t <= 0) { p.t = 0.6; const cx = Math.cos(q.yaw) * 0.6, cz = -Math.sin(q.yaw) * 0.6; p.bias = this.onRoad(q.x + cx, q.z + cz) > this.onRoad(q.x - cx, q.z - cz) + 0.05 ? -1 : 1; } if (p.zone !== q.zone) p.zone = q.zone;
    const go = Math.hypot(q.vx, q.vz), s = Math.sin(q.yaw), c = Math.cos(q.yaw), off = q.seat > 0 ? 0.62 : 0.5, x = q.x + c * p.bias * off + s * 0.12 - p.x, z = q.z - s * p.bias * off + c * 0.12 - p.z, d = Math.hypot(x, z); if (d > 9 && this.view(p.x, p.z) !== 2 && this.beside(p)) return p.yaw; p.jam = d > 0.9 ? p.jam + dt : 0;
    const v = Math.min(2.6, d * 2.4); if (d > (go > 0.2 ? 0.02 : 0.12)) { p.wx = (x / d) * v + (go > 0.2 ? q.vx * 0.8 : 0); p.wz = (z / d) * v + (go > 0.2 ? q.vz * 0.8 : 0); } if (p.jam > 0.9) { const k = Math.floor(p.jam / 1.4) % 2 ? 1.1 : -1.1; p.wx += (z / d) * k; p.wz -= (x / d) * k; } // something thin stands in between
    if (q.cross >= 0) p.cross = p.over = q.cross; else if (p.cross >= 0 && this.onRoad(p.x, p.z) < -0.1) p.cross = p.over = -1;
    p.mode = Math.hypot(p.wx, p.wz) > 0.15 ? 'walk' : 'stay'; return d > 0.9 && v > 0.5 ? Math.atan2(-x, -z) : q.yaw;
  }
  private quit(p: Person) { if (p.stop >= 0) { this.who[p.stop] = -1; this.groups[this.paths.stops[p.stop].group]--; p.last = this.paths.stops[p.stop].group; p.stop = -1; } }

  /** Somewhere to go next: not far, something they like, in their own part of town or near the player, and groups that are already talking draw others in. */
  private pick(p: Person, start = false, away = false): number {
    const { stops: S, around: L } = this.paths, W = this.weights, node = p.to, n = L ? L.length : S.length; let sum = 0;
    for (let k = 0; k < n; k++) {
      const s = L ? L[k] : k, q = S[s]; let w = 0;
      if (this.who[s] < 0 && !this.kept[s] && s !== this.held && q.group !== p.last && !(p.upright && q.seat) && !(p.sells && (q.seat || q.kind === 'talk' || q.kind === 'keeper'))) {
        const far = start ? 25 : this.paths.dist(node, s); if (far < 150 && far > 5 && (start || this.realm || this.paths.usable(node, s))) { const g = this.groups[q.group], d = Math.hypot(q.x - this.pl.x, q.z - this.pl.z); w = LIKE[q.kind] * Math.exp(-far / 42) * (q.kind === 'talk' ? (g ? 9 : 0.55) : g ? 0.7 : 1); if (p.home >= 0) w *= this.zone[s] === p.home || away ? 1 : 0; else if (this.pl.x < 9e3) w *= d < this.round ? (d < 5 ? 0.2 : d < 28 ? 3 : 1.5) * (this.view(q.x, q.z) === 2 ? (start ? 3 : this.lure) : 1) : start ? 0 : 0.04; if (start && w > 0) for (let i = 0; i < this.count; i++) if (Math.hypot(this.people[i].x - q.x, this.people[i].z - q.z) < 0.75) w = 0; }
      }
      W[k] = sum += w;
    }
    if (sum === 0 && p.home >= 0 && !start && !away) return this.pick(p, false, true);
    const v = this.R() * sum; for (let k = 0; k < n; k++) if (v < W[k]) return L ? L[k] : k; return -1;
  }
  private go(p: Person, node: number) {
    p.to = node; p.t = 0; const s = this.pick(p); if (s < 0) { p.mode = 'idle'; p.last = -1; return false; } p.stop = s; this.who[s] = p.i; this.groups[this.paths.stops[s].group]++; p.mode = 'walk'; return true;
  }
  /** Begin the straight piece from where they are to a node. */
  private leg(p: Person, from: number, to: number) {
    const P = this.paths, e = from >= 0 ? P.edge(from, to) : null; p.to = to; p.sx = p.x; p.sz = p.z; const dx = P.x[to] - p.x, dz = P.z[to] - p.z, l = Math.hypot(dx, dz) || 1e-3;
    p.ex = dx / l; p.ez = dz / l; p.len = l; p.room = e ? e.room : 0; p.over = e ? e.cross : -1; p.best = l; p.jam = 0; if (p.over >= 0) { p.mode = 'wait'; p.t = 0; }
  }
  private leave(p: Person) { const n = this.paths.n + p.stop; this.quit(p); this.set(p, n); }
  /** Choose where to go from this node and start walking there. */
  private set(p: Person, n: number) { if (this.go(p, n)) this.leg(p, n, this.paths.step(n, p.stop)); }
  private arrive(p: Person) { const s = this.paths.stops[p.stop], [a, b] = LONG[s.kind]; p.mode = s.seat ? 'sit' : 'stay'; p.t = (a + (b - a) * this.R()) * (p.sells ? 0.4 : 1); p.clock = this.R() * 9; p.seat = 0; p.to = this.paths.n + p.stop; p.tries = 0; }

  private seatAt(x: number, z: number): number { const S = this.paths.stops; for (let s = 0; s < S.length; s++) { const b = S[s].seat; if (b && Math.abs(b.x - x) < 0.3 && Math.abs(b.z - z) < 0.3) return s; } return -1; }
  /** Somebody sits on this place, is getting on or off it, or has almost reached it. Those still further off go elsewhere once the player has it. */
  seatTaken(x: number, z: number): boolean { const s = this.seatAt(x, z); if (s < 0 || this.who[s] < 0) return false; const p = this.people[this.who[s]]; return p.mode === 'sit' || Math.hypot(p.x - x, p.z - z) < 4; }
  /** Nobody else may have the place the player sits on. */
  private hold(seat?: { x: number; z: number } | null) {
    const s = seat ? this.seatAt(seat.x, seat.z) : -1, pl = this.pl; if (seat && Math.hypot(pl.x - seat.x, pl.z - seat.z) < 0.9) { pl.x = (pl.x + seat.x) / 2; pl.z = (pl.z + seat.z) / 2; } if (s === this.held) return; // seated, the knees are what others walk round
    this.held = s; if (s < 0 || this.who[s] < 0) return;
    const p = this.people[this.who[s]]; if (p.mode === 'sit') { p.t = 0; return; }
    const m = p.mode; this.quit(p); if (p.cross >= 0 || m === 'wait') { if (this.go(p, p.to)) p.mode = m; return; }
    const n = this.paths.reach(p.x, p.z); if (n < 0) { p.mode = 'idle'; p.t = 0; } else if (this.go(p, n)) this.leg(p, -1, n);
  }
  /** The player makes a gesture: those near who can see it look over, and one or two of them answer. */
  greet(emote: Emote): number[] {
    const saw: number[] = []; if (emote === 'think' || emote === 'phone') return saw; const pl = this.pl, back = ANSWER[emote]; let left = back ? (this.R() < 0.5 ? 1 : 2) : 0;
    for (let i = 0; i < this.count; i++) { const p = this.people[i], dx = pl.x - p.x, dz = pl.z - p.z; if (dx * dx + dz * dz > 64 || p.emote || Math.abs(turn(Math.atan2(-dx, -dz) - p.yaw - p.look)) > 1.75 || this.hides(p.x, p.z, pl.x, pl.z)) continue; p.delay = 0.2 + this.R() * 0.5; p.heed = 2.6 + this.R() * 1.6; p.reply = null; saw.push(p.i); }
    for (; left > 0; left--) {
      let best: Person | null = null, d = 1e9; for (let i = 0; i < this.count; i++) { const p = this.people[i], e = Math.hypot(pl.x - p.x, pl.z - p.z); if (p.heed > 0 && !p.sells && !p.reply && !p.emote && e < d && p.cross < 0 && p.mode !== 'wait' && (p.mode === 'sit' ? p.seat === 1 && p.t > 3 : p.seat === 0)) { best = p; d = e; } }
      if (!best) return saw; best.reply = back!; best.heed = 6; if (left === 1 && back) best.delay += 0.2;
    }
    return saw;
  }
  /** Answering: stand still, turn to the player, then make the gesture. False when there is nothing to answer, or no time for it. */
  private answers(p: Person, dt: number, to: number): boolean {
    if (p.emote && (p.act -= dt) <= 0) { p.emote = p.reply = null; p.heed = 0.7; } if (!p.reply || p.delay > 0) return false; if (p.heed <= 0 || p.cross >= 0 || p.mode === 'wait' || p.quick) { p.emote = p.reply = null; return false; }
    p.t = Math.max(p.t, p.mode === 'sit' ? 1.5 : 0.2); if (!p.emote && (p.seat === 1 || (Math.abs(turn(to - p.yaw)) < 0.45 && p.mx * p.mx + p.mz * p.mz < 0.008))) { p.emote = p.reply; p.act = LASTS[p.reply]!; } if (p.emote) p.heed = Math.max(p.heed, 1); return true;
  }

  /** `on` is the vehicle under the player; leave it out on foot. `seat` is where the player sits, or is about to. */
  update(dt: number, player: Watcher, on?: Ridden | null, seat?: { x: number; z: number } | null) {
    if (dt <= 0) return; dt = Math.min(dt, 0.05); const pl = this.pl; pl.x = player.x; pl.z = player.z; pl.y = player.y; pl.vx = player.vx; pl.vz = player.vz; this.wide = 0.33; this.long = 0; if (pl.x > INDOORS) pl.x = pl.z = 1e4;
    if (on) { this.nx = -Math.sin(on.yaw); this.nz = -Math.cos(on.yaw); pl.x = on.x; pl.z = on.z; pl.vx = this.nx * on.v; pl.vz = this.nz * on.v; this.wide = on.r ?? 0.4; this.long = this.wide * 1.35; } this.pv = Math.hypot(pl.vx, pl.vz); this.parked(false); this.hold(seat); this.gather(dt);
    for (let i = 0; i < this.moving; i++) this.drive(this.traffic[i], dt);
    for (let i = 0; i < this.count; i++) { const p = this.people[i]; this.think(p, dt); p.mx = p.x; p.mz = p.z; }
    for (let i = 0; i < this.count; i++) this.move(this.people[i], dt);
    this.apart(); for (let i = 0; i < this.count; i++) { const p = this.people[i]; this.settle(p, dt); if (p.seat > 0) { p.mx = p.vx; p.mz = p.vz; } else { p.mx = (p.x - p.mx) / dt; p.mz = (p.z - p.mz) / dt; } }
    this.report();
  }

  private think(p: Person, dt: number) {
    const P = this.paths, pl = this.pl, dx = pl.x - p.x, dz = pl.z - p.z, near = dx * dx + dz * dz, to = Math.atan2(-dx, -dz), busy = p.heed > 0 || p.emote ? this.answers(p, dt, to) : false; p.clock += dt; p.since += dt; p.wx = p.wz = 0; p.quick = false; if (p.heed > 0) { p.heed -= dt; p.delay -= dt; }
    let face = p.yaw, eyes = 0;
    if (p.with) { face = busy ? to : this.follow(p, dt); eyes = Math.sin(p.clock * 0.9 + p.i) * 0.6; }
    else if (p.mode === 'sit') {
      const s = P.stops[p.stop], b = s.seat!; face = b.yaw;
      if (p.t > 0) { const ox = s.x - p.x, oz = s.z - p.z, o = Math.hypot(ox, oz); if (p.seat === 0 && o > 0.05) { const v = Math.min(0.8, 0.1 + o * 2) / o; p.wx = ox * v; p.wz = oz * v; if (o > 0.5) face = Math.atan2(-ox, -oz); } else if (p.seat > 0 || Math.abs(turn(p.yaw - face)) < 0.25) p.seat = Math.min(1, p.seat + dt / 1.5); p.t -= dt; } else { p.seat = Math.max(0, p.seat - dt / 1.4); if (p.seat === 0) { this.leave(p); return; } }
      if (p.seat > EDGE) { p.x = b.x; p.z = b.z; p.vx = p.vz = 0; } else if (p.seat > 0) { const u = p.seat / EDGE, k = u * u * (3 - 2 * u) * 0.475, x = s.x + (b.x - s.x) * k, z = s.z + (b.z - s.z) * k; if (p.x !== b.x || p.z !== b.z) { p.vx = (x - p.x) / dt; p.vz = (z - p.z) / dt; } p.x = x; p.z = z; } eyes = Math.sin(p.clock * 0.31 + p.i) * 0.5;
    } else if (busy) { face = to;
    } else if (p.mode === 'stay') {
      const s = P.stops[p.stop]; face = s.yaw; p.t -= dt; const ox = s.x - p.x, oz = s.z - p.z, o = Math.hypot(ox, oz); p.back = o > (p.back ? 0.04 : 0.14); if (p.back) { const v = Math.min(0.8, 0.1 + o * 2); p.wx = (ox / o) * v; p.wz = (oz / o) * v; }
      if (s.kind === 'talk') { const g = this.groups[s.group]; if (g < 2 && p.clock > 8) p.t = Math.min(p.t, 9); if (p.clock > 6 && p.t > 0) eyes = 0.45 * Math.sin(p.clock * 0.7 + p.i * 2); } else eyes = Math.sin(p.clock * 0.55 + p.i) * (s.kind === 'view' ? 0.55 : 0.35);
      if (p.t <= 0) { this.leave(p); return; }
      // make room for somebody walking right at them
      if (near < 1.7 && this.pv > 0.5) { const c = (pl.vx * -dx + pl.vz * -dz); if (c > 0) { const q = pl.vx * dz - pl.vz * dx > 0 ? 1 : -1, v = (this.long ? 1.15 : 0.7) / this.pv; p.wx = pl.vz * -q * v; p.wz = pl.vx * q * v; p.quick = true; } }
    } else if (p.mode === 'idle') { eyes = Math.sin(p.clock * 0.6 + p.i) * 0.7; p.t += dt; if (p.t > 4) { const n = P.reach(p.x, p.z); if (n < 0) { if (++p.tries > 2 && this.view(p.x, p.z) !== 2 && !(P.pool && !P.pool.length)) { let n = 0; for (let k = 0; k < 20; k++) { n = this.any(); if (p.home < 0 || placeAt(P.x[n], P.z[n]) === p.home) break; } this.shift(p, n); } else this.set(p, p.to); } else if (this.go(p, n)) this.leg(p, -1, n); return; }
    } else if (p.mode === 'wait') {
      face = Math.atan2(-p.ex, -p.ez); eyes = Math.sin(p.clock * 1.5) * 0.85; p.t += dt; const ox = p.sx - p.x, oz = p.sz - p.z, off = this.realm ? Math.hypot(ox, oz) : 0; if (off > 0.35) { p.wx = ox * 1.4; p.wz = oz * 1.4; } /* jostled away from the kerb */
      if (off < 1 && this.clear(p.over, p.t)) { p.mode = 'walk'; p.cross = p.over; p.best = p.len; p.jam = 0; }
      for (let i = 0; i < this.count; i++) { const q = this.people[i], ax = p.x - q.x, az = p.z - q.z, d = Math.hypot(ax, az); if (q !== p && d < 0.7 && d > 0.01) { p.wx += (ax / d) * (0.7 - d) * 1.5; p.wz += (az / d) * (0.7 - d) * 1.5; } }
    } else { this.walk(p, dt); if (p.mode !== 'walk') return; face = p.vx * p.vx + p.vz * p.vz > 0.04 ? Math.atan2(-p.vx, -p.vz) : p.yaw; }
    // out of the way of a vehicle, whatever they were doing. Nobody minds a person who runs
    p.keep -= dt; if (this.long > 0 && this.pv > 3.6 && near < 700 && p.seat === 0) {
      const t = clamp((pl.vx * -dx + pl.vz * -dz) / (this.pv * this.pv), 0, 1.9), cx = -dx - pl.vx * t, cz = -dz - pl.vz * t, need = this.wide + p.r;
      if (t > 0.01 && t < 1.9 && cx * cx + cz * cz < (need + 1) ** 2) {
        if (p.keep <= 0) { p.side = this.side(p, need); p.keep = 0.3; } const nx = (pl.vz / this.pv) * p.side, nz = (-pl.vx / this.pv) * p.side, v = t < 0.9 ? 4.8 : 3.4, on = nx * cx + nz * cz < need + 0.2 ? 0 : 0.5; p.wx = nx * v + (pl.vx / this.pv) * on; p.wz = nz * v + (pl.vz / this.pv) * on; p.quick = true; face = Math.atan2(-p.wx, -p.wz);
      }
    }
    p.yaw += turn(face - p.yaw) * (1 - Math.exp(-dt * (p.mode === 'walk' ? 7 : 4.5)));
    // a glance at the player who comes close
    if (near < 20 && near > 0.04) { const a = turn(Math.atan2(-dx, -dz) - p.yaw); if (Math.abs(a) < 1.9 && p.heed <= 0 && (near < 7 || (p.clock + p.i) % 7 < 3)) eyes = clamp(a, -1.15, 1.15); }
    if (p.heed > 0 && p.delay <= 0) eyes = clamp(turn(to - p.yaw), -1.15, 1.15);
    p.look += (eyes - p.look) * (1 - Math.exp(-dt * 4));
  }

  /** Which way to jump, 1 or -1: where there is room to get clear of the line the player is on, sooner the side they are on already. */
  private side(p: Person, need: number): number {
    const pl = this.pl, nx = pl.vz / this.pv, nz = -pl.vx / this.pv, at = (p.x - pl.x) * nx + (p.z - pl.z) * nz, q = this.p; let best = 1, top = -9;
    for (let s = 1; s > -2; s -= 2) {
      let got = 0; for (let l = 0.6; l < 2.6; l += 0.6) { q.x = p.x + nx * s * l; q.z = p.z + nz * s * l; if (p.cross < 0) this.offRoad(q, 0.12); this.walls.resolve(q, SLIM); const g = ((q.x - p.x) * nx + (q.z - p.z) * nz) * s; if (g < l - 0.35) { got = Math.max(got, g); break; } got = g; }
      const clear = at * s + got, w = Math.min(clear, need + 0.4) * 3 + at * s + (p.keep > -0.1 && p.side === s ? 0.4 : 0); if (w > top) { top = w; best = s; }
    }
    return best;
  }

  private walk(p: Person, dt: number) {
    const P = this.paths, goal = P.n + p.stop; let u = (p.x - p.sx) * p.ex + (p.z - p.sz) * p.ez, gap = Math.hypot(P.x[p.to] - p.x, P.z[p.to] - p.z); const last = p.to === goal;
    if (last ? gap < 0.12 || (gap < 0.45 && p.jam > 0.5) : u > p.len - 0.45 || gap < 0.5) {
      if (last) { this.arrive(p); return; } const at = p.to; if (!P.usable(at, p.stop)) { this.quit(p); this.set(p, at); return; } this.leg(p, at, P.step(at, p.stop)); if ((p.mode as string) === 'wait') { p.vx = p.vz = 0; return; } u = 0; gap = p.len;
    }
    // are they getting anywhere?
    const left = p.len - u; if (left < p.best - 0.12) { p.best = left; p.jam = Math.max(0, p.jam - 0.5); if (p.jam === 0) p.bias = 0; } else p.jam += dt;
    if (p.jam > 1.1 && p.bias === 0) p.bias = this.R() < 0.6 ? 1 : -1;
    if (this.realm && p.jam > 3 && p.cross >= 0 && this.onRoad(p.x, p.z) < -0.1) p.cross = p.over = -1;
    if (p.jam > 5 && p.cross < 0) { p.bias = -p.bias; const n = P.reach(p.x, p.z); if (n >= 0) { if (++p.tries > 1 || !P.usable(n, p.stop)) { this.quit(p); p.tries = 0; if (!this.go(p, n)) return; } this.leg(p, -1, n); } else p.jam = 2; }
    const ahead = Math.min(p.len, u + 1.3), side = last ? 0 : Math.min(p.room, p.lane), ax = p.sx + p.ex * ahead - p.ez * side - p.x, az = p.sz + p.ez * ahead + p.ex * side - p.z, al = Math.hypot(ax, az) || 1; let dx = ax / al, dz = az / al, v = p.pace * (p.cross >= 0 ? 1.25 : 1); if (last) { v = Math.min(v, 0.25 + gap * 1.6); if (gap < 1) { dx = (P.x[p.to] - p.x) / gap; dz = (P.z[p.to] - p.z) / gap; } }
    if (p.jam > 1.1) { const q = p.bias, k = p.jam > 2.4 ? 1.5 : 0.8; const nx = dx - dz * q * k, nz = dz + dx * q * k, l = Math.hypot(nx, nz); dx = nx / l; dz = nz / l; }
    let wx = dx * v, wz = dz * v, slow = 1, sx = 0, sz = 0;
    for (let i = -1; i < this.count; i++) {
      const q = i < 0 ? null : this.people[i]; if (q === p) continue; const o = q ?? this.pl, ox = o.x - p.x, oz = o.z - p.z, d2 = ox * ox + oz * oz; if (d2 > 14) continue;
      const d = Math.sqrt(d2) || 1e-3, front = (ox * dx + oz * dz) / d, wide = q ? 0.78 : 0.62 + this.wide; if (d < wide) { const k = (wide - d) * 1.6; sx -= (ox / d) * k; sz -= (oz / d) * k; }
      if (front < 0.1) continue; const rx = wx - o.vx, rz = wz - o.vz, r2 = rx * rx + rz * rz, t = (ox * rx + oz * rz) / (r2 || 1); if (t <= 0 || t > (!q && !this.long && this.pv > 2.5 ? 0.7 : 3.2)) continue;
      const cx = ox - rx * t, cz = oz - rz * t, c = Math.hypot(cx, cz); if (c > wide) continue;
      // pass on the side they are not on; straight on, everybody keeps right
      const across = cx * -dz + cz * dx, s = across > 0.08 ? -1 : 1, k = (1 - c / wide) * (1 - t / 3.4) * 1.5; sx += -dz * s * k; sz += dx * s * k; if (d < 1.3 && front > 0.75) slow = Math.min(slow, 0.35 + 0.5 * d);
    }
    wx = wx * slow + sx; wz = wz * slow + sz; const l = Math.hypot(wx, wz), m = v * 1.25; if (l > m) { wx *= m / l; wz *= m / l; } p.wx = wx; p.wz = wz;
  }

  private move(p: Person, dt: number) {
    if (p.mode === 'sit' && p.seat > 0) return; const k = 1 - Math.exp(-dt * (p.quick ? 14 : 6)); p.vx += (p.wx - p.vx) * k; p.vz += (p.wz - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt;
    const want = p.jam > 1.1 ? SLIM : p.sells ? 0.34 : BODY; p.r += clamp(want - p.r, -0.25 * dt, 0.12 * dt);
  }
  /** Nobody stands in anybody else, and the player is never pushed. */
  private apart() {
    const n = this.count, A = this.people, pl = this.pl;
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      const p = A[i], ps = p.mode === 'sit' && p.seat > 0;
      if (!ps) { const u = this.long ? clamp((p.x - pl.x) * this.nx + (p.z - pl.z) * this.nz, -this.long, this.long) : 0, x = p.x - pl.x - this.nx * u, z = p.z - pl.z - this.nz * u, d = x * x + z * z, m = p.r + this.wide; if (d < m * m && d > 1e-6) { const l = Math.sqrt(d), f = (this.long ? m - l : Math.min(0.12, m - l)) / l; p.x += x * f; p.z += z * f; } }
      for (let j = i + 1; j < n; j++) {
        const q = A[j], x = q.x - p.x; if (x > 0.6 || x < -0.6) continue; const z = q.z - p.z, d = x * x + z * z, m = p.r + q.r; if (d >= m * m) continue; const qs = q.mode === 'sit' && q.seat > 0; if (ps && qs) continue;
        const l = Math.sqrt(d) || 1e-3, f = (m - l) / l, a = ps ? 0 : qs ? 1 : 0.5; p.x -= x * f * a; p.z -= z * f * a; q.x += x * f * (1 - a); q.z += z * f * (1 - a);
      }
    }
  }
  private settle(p: Person, dt: number) {
    if (!(p.mode === 'sit' && p.seat > 0)) {
      const q = this.p; q.x = p.x; q.z = p.z; if (p.cross >= 0) { const c = this.marks[p.cross], w = (c.half ?? CROSS_HALF) - 0.35, k = this.realm ? 0.05 : 1e9; if (c.alongZ) q.x += clamp(clamp(q.x, c.x - w, c.x + w) - q.x, -k, k); else q.z += clamp(clamp(q.z, c.z - w, c.z + w) - q.z, -k, k); if (p.over !== p.cross && this.onRoad(q.x, q.z) < -0.1) p.cross = -1; } else this.offRoad(q, 0.12);
      this.walls.resolve(q, p.r); p.x = q.x; p.z = q.z;
    }
    if (p.vx * p.vx + p.vz * p.vz > 1e-3 || p.quick || p.seat > 0) { const y = this.floor(p.x, p.z); p.y += (y - p.y) * (1 - Math.exp(-dt * 14)); }
  }

  /** May one step onto this crossing now? After a while anybody is content with a driver who has room to stop. */
  private clear(k: number, waited: number): boolean {
    if (this.gate) return this.gate(k, waited);
    for (let i = 0; i < this.moving; i++) {
      const m = this.traffic[i], L = LANES[m.lane].length, d = (((CROSS_AT[m.lane][k] - CROSS_HALF - m.s - m.nose) % L) + L) % L;
      if (d > L - (m.nose + m.tail + 2 * CROSS_HALF + 0.8)) return false; if (m.v < 0.25 && d > 0.5) continue;
      if (d < (m.v * m.v) / 5 + m.v * 0.5 + 3 || (waited < 2.5 && d < m.v * 5.5)) return false;
    }
    const c = CROSSINGS[k], p = this.pl, x = c.x - p.x, z = c.z - p.z; if (this.pv > 3 && onRoad(p.x, p.z) > -1) { const t = (x * p.vx + z * p.vz) / (this.pv * this.pv); if (t > -0.6 && t < 3.6 && Math.hypot(x - p.vx * t, z - p.vz * t) < 5) return false; }
    return true;
  }

  /** Vehicles and other loose things left on or beside the road, as each lane sees them. */
  private parked(now: boolean) {
    const from = this.col.loose, to = this.walls.loose, first = CHAIRS.length; let n = first; for (let i = 0; i < from.length; i++) if (!this.mine.has(from[i])) to[n++] = from[i]; to.length = n; let sum = n; for (let i = first; i < n; i++) { const c = to[i]; if (!this.roaming.has(c)) sum += c.x * 3.1 + c.z * 7.7 + (c.t === 'b' ? c.rot : 0); } const changed = sum !== this.sum; if (changed) { this.sum = sum; this.paths.close(to.slice(first).filter(c => !this.roaming.has(c))); }
    if (this.realm || (!now && !changed && --this.check > 0)) return; this.check = 30;
    for (let l = 0; l < 2; l++) { const B = this.blocks[l]; let k = 0; for (let i = first; i < n; i++) { const c = to[i]; if (onRoad(c.x, c.z) < -2.4) continue; const o = this.o, f = this.f; LANES[l].find(c.x, c.z, o); LANES[l].at(o.s, 0, f); const hx = c.t === 'c' ? c.r : c.hx, hz = c.t === 'c' ? c.r : c.hz, a = c.t === 'c' ? 0 : c.rot - f.yaw, co = Math.abs(Math.cos(a)), si = Math.abs(Math.sin(a)); const b = (B[k++] ??= { s: 0, left: 0, wide: 0, long: 0 }); b.s = o.s; b.left = o.left; b.wide = hx * co + hz * si; b.long = hx * si + hz * co; } B.length = k; }
  }

  private top = 0;
  /** Go no faster than still stops `gap` metres on, or falls in behind something doing `v`. */
  private cap(m: Mover, gap: number, v: number) { const g = gap - m.v * 0.35, a = Math.max(0, g > 0 ? Math.sqrt(Math.max(0, v) ** 2 + 5.6 * g) : Math.min(v, m.v) * 0.6); if (a >= this.top) return false; this.top = a; return true; }
  /** Metres from this vehicle to a place on its lane; negative behind it. */
  private ahead(m: Mover, s: number) { const L = LANES[m.lane].length, d = (s - m.s) % L; return d < -L / 2 ? d + L : d > L / 2 ? d - L : d; }
  private drive(m: Mover, dt: number) {
    const lane = LANES[m.lane], pl = this.pl, o = this.o; this.top = m.cruise * (m.passing ? 0.3 : 1); let still = false, player = false, aside = 0, busy = false, over = false; const mid = m.passing ? m.aside : m.left;
    const bend = lane.bend(m.s + m.base * 0.5), vc = Math.sqrt(2.9 * lane.r); this.top = Math.min(this.top, Math.sqrt(vc * vc + 3.6 * bend)); if (lane.bend(m.s - m.base * 0.5) === 0) this.top = Math.min(this.top, vc);
    for (let i = 0; i < this.moving; i++) {
      const q = this.traffic[i]; if (q === m) continue;
      if (q.lane === m.lane) {
        // a cyclo is slow and leaves room: bikes go past it inside the lane
        const d = this.ahead(m, q.s); if (q.cyclo && m.half < 0.5 && !m.passing && d > -(q.nose + m.tail + 0.6) && d < 18 && (d < 1 + q.tail + m.nose || bend > 26)) { over = true; if (m.left - q.left > m.half + q.half + 0.22) continue; } if (d > 0 && d < 60) this.cap(m, d - q.tail - m.nose - 1.6, q.v); }
      else if (mid > 0.3 || q.left > 0.3) { lane.find(q.x, q.z, o); const d = this.ahead(m, o.s); if (d > -1 && d < 34 && Math.abs(o.left - Math.max(mid, m.left)) < m.half + q.half + 0.45) this.cap(m, d / 2 - q.nose - m.nose, 0); }
    }
    // people crossing: wait until they have left this lane
    for (let i = 0; i < this.count; i++) {
      const p = this.people[i]; if (p.cross < 0) continue; const d = this.ahead(m, CROSS_AT[m.lane][p.cross]) - CROSS_HALF - m.nose; if (d < -0.6 || d > 40) continue; lane.find(p.x, p.z, o); const c = CROSSINGS[p.cross], w = c.alongZ ? p.ez : p.ex; lane.at(CROSS_AT[m.lane][p.cross], 0, this.f);
      const away = c.alongZ ? w * Math.sin(this.f.yaw) : -w * Math.cos(this.f.yaw); if (Math.abs(o.left - m.left) > m.half + 0.75 && (o.left - m.left) * away > 0) continue; this.cap(m, d - 0.7, 0);
    }
    // the player, on foot or at the wheel, now and a moment from now
    const out = onRoad(pl.x, pl.z); if (out > -5) {
      lane.find(pl.x, pl.z, o); const d = this.ahead(m, o.s), r = this.wide + 0.07; if (o.left > -7 && o.left < 10 && d < 45) {
        lane.at(o.s, 0, this.f); const fx = -Math.sin(this.f.yaw), fz = -Math.cos(this.f.yaw), al = pl.vx * fx + pl.vz * fz, sd = (pl.vx * fz - pl.vz * fx) * clamp(d / Math.max(2, m.v), 0.3, 1.6), give = r + m.half + (this.pv < 0.3 ? 0.08 : 0.4), lo = Math.min(o.left, o.left + sd) - give, hi = Math.max(o.left, o.left + sd) + give, g = d - m.nose - 0.5 - this.long * 1.75;
        // beside the road but coming, or at a crossing: ease off early
        if (out < 0 && d > 0 && g < 24) { const come = o.left < 0 ? sd > 0.4 : sd < -0.4; let zebra = false; for (let i = 0; i < CROSSINGS.length; i++) if (Math.abs(CROSSINGS[i].x - pl.x) + Math.abs(CROSSINGS[i].z - pl.z) < 9) zebra = true; if (come || (zebra && out > -2.5)) this.top = Math.min(this.top, Math.sqrt(9 + 5 * Math.max(0, g - 3))); }
        if (out > -1.2 && g > -m.nose - m.tail) { if (mid > lo && mid < hi && g > -0.6) { if (this.cap(m, g - 1.4, al)) player = true; } if (0 > lo && 0 < hi && this.pv < 0.6 && g < 12) { still = true; busy = true; aside = o.left + r + m.half + 0.55; } }
      }
    }
    const B = this.blocks[m.lane]; for (let i = 0; i < B.length; i++) { const b = B[i], d = this.ahead(m, b.s), g = d - b.long - m.nose; if (d < -(b.long + m.tail + 0.5) || g > 30 || Math.abs(b.left) > b.wide + m.half + 0.3) continue; busy = true; aside = Math.max(aside, b.left + b.wide + m.half + 0.45); if (Math.abs(mid - b.left) < b.wide + m.half + 0.25 && g > -0.5) { this.cap(m, g - (m.half > 0.6 ? 3.6 : 2.4), 0); if (g < 7) still = true; } }

    // held up by something that is not going to move: go round it when nothing comes the other way
    m.held = still && m.v < 0.4 ? m.held + dt : Math.max(0, m.held - dt * 0.5); if (player && m.v < 0.4 && m.held > 2 && m.held - dt <= 2) this.onHorn(m.x, m.z);
    if (!busy) { m.passing = false; m.aside = over ? OVER : m.cyclo && (bend < 9 || lane.bend(m.s - 5) < 5) ? 0.25 : m.rest; } else if (m.passing) m.aside = Math.max(m.aside, aside);
    else if (m.held > 2.6 && aside < 4.3) { let free = true; for (let i = 0; i < this.moving; i++) { const q = this.traffic[i]; if (q === m || (q.lane === m.lane && !q.passing)) continue; lane.find(q.x, q.z, o); const d = this.ahead(m, o.s); if (d > -4 && d < 34) free = false; } if (bend < 9) free = false; if (free) { m.passing = true; m.aside = aside; m.held = 0; } }
    if (Math.abs(m.aside - m.left) > 0.25 && m.passing) this.top = Math.min(this.top, 1.5);

    const a = clamp((this.top - m.v) / dt, -7.5, m.half > 0.6 ? 2.6 : 2.1), v = Math.max(0, m.v + a * dt); m.braking = a < -0.6 || (v < 0.1 && this.top < 0.3); m.pitch += (clamp(a, -4, 3) * 0.006 - m.pitch) * Math.min(1, dt * 6); m.v = v < 0.02 && this.top < 0.05 ? 0 : v;
    const rate = m.passing ? 1.4 : 0.7; m.left += clamp(m.aside - m.left, -rate * dt, rate * dt) * Math.min(1, m.v / 1.2); this.pose(m, dt);
  }
  /** Both wheels follow the lane, so the body turns in late like a real one. */
  private pose(m: Mover, dt: number) {
    const lane = LANES[m.lane], L = lane.length, d = m.v * dt; m.s = (m.s + d) % L; m.rolled = d; const h = m.base / 2; lane.at(m.s + h, m.left, this.f); lane.at(m.s - h, m.left, this.b); const { f, b } = this, dx = f.x - b.x, dz = f.z - b.z; m.x = (f.x + b.x) / 2; m.z = (f.z + b.z) / 2; const yaw = Math.atan2(-dx, -dz);
    const veer = m.v > 0.3 ? Math.atan2(clamp(m.aside - m.left, m.passing ? -1.4 : -0.7, m.passing ? 1.4 : 0.7) * Math.min(1, m.v / 1.2), m.v) * 0.8 : 0; m.yaw += dt ? turn(yaw + veer - m.yaw) * (1 - Math.exp(-dt * 12)) : turn(yaw - m.yaw); const st = turn(f.yaw - yaw); m.steer += (st + veer * 0.3 - m.steer) * (dt ? 1 - Math.exp(-dt * 10) : 1);
    const lean = m.half < 0.6 && !m.cyclo ? Math.atan((m.v * m.v * Math.tan(m.steer)) / m.base / 9.81) : -m.steer * m.v * 0.004; m.roll += (lean - m.roll) * (1 - Math.exp(-dt * 7)); m.look = m.steer * 1.2;
  }

  private report() {
    const S = this.solids; for (let i = 0; i < this.count; i++) { const p = this.people[i], c = S[i]; c.x = p.x; c.z = p.z; c.r = p.r; }
    for (let i = 0; i < this.moving; i++) { const m = this.traffic[i], B = m.body, sn = Math.sin(m.yaw), cs = Math.cos(m.yaw); for (let k = 0; k < B.length && k < 4; k++) { const c = S[this.people.length + i * 4 + k]; c.x = m.x + sn * B[k][0]; c.z = m.z + cs * B[k][0]; c.r = B[k][1]; } }
  }
}
