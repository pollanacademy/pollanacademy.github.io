/** Motorbike taxi: somebody calls from the pavement, gets on behind, and is taken across town. Rules only, no drawing. */
import type { TownSave } from './jobs.ts';
import { BUILDINGS } from './town.ts';

/** Where people wait and get off: on the pavement, an arm's length from the kerb. `yaw` faces the road. */
export interface Stop { x: number; z: number; yaw: number; /** the house it is in front of */ by: number }
const N = 0, S = Math.PI, W = Math.PI / 2, E = -Math.PI / 2; // looking along -z, +z, -x, +x
const line = (list: number[], at: (v: number) => [number, number, number]) => list.map(at);
export const STOPS: readonly Stop[] = [
  ...line([-54, -39, -23, -8, 8, 23, 39, 54], x => [x, -77.1, S]), ...line([-52, -31, -11, 9.8, 31, 51.5], x => [x, -67.8, N]),
  ...line([-53, -38, -22, -7, 9, 24, 38.6, 55], x => [x, -128.2, N]), ...line([-55, -33, -10, 12, 34, 57], x => [x, -137.4, S]),
  ...line([-122, -103, -84], z => [-60.9, z, W]), ...line([-124, -104, -84], z => [60.9, z, E]),
].map(([x, z, yaw]) => { let by = 0, best = 1e9; BUILDINGS.forEach((b, i) => { const d = Math.hypot(Math.max(0, Math.abs(b.x - x) - b.w / 2), b.z - z) + (b.sign ? 0 : 6); if (d < best) { best = d; by = i; } }); return { x, z, yaw, by }; });

const RX = 66, RZ0 = -72, RZ1 = -133, SIDE = RZ0 - RZ1, AROUND = 4 * RX + 2 * SIDE;
/** Where on the ring road somebody is, in metres from its north-west corner. */
function ring(x: number, z: number) {
  const q = Math.max(-RX, Math.min(RX, x)), u = Math.max(RZ1, Math.min(RZ0, z));
  const d = [Math.abs(z - RZ1), Math.abs(x - RX), Math.abs(z - RZ0), Math.abs(x + RX)], i = d.indexOf(Math.min(...d));
  return i === 0 ? q + RX : i === 1 ? 2 * RX + u - RZ1 : i === 2 ? 2 * RX + SIDE + RX - q : 4 * RX + SIDE + RZ0 - u;
}
/** Metres to ride from one place to another, the shorter way round the ring. */
export function byRoad(a: { x: number; z: number }, b: { x: number; z: number }) { const d = Math.abs(ring(a.x, a.z) - ring(b.x, b.z)); return Math.min(d, AROUND - d); }

/** Rides needed for each step up. Every step adds 6 % to the pay. */
export const LEVELS = [0, 3, 8, 16, 30, 50, 80, 120, 180, 260, 400, 600] as const;
export const levelOf = (rides: number) => { let n = 0; while (n + 1 < LEVELS.length && rides >= LEVELS[n + 1]) n++; return n + 1; };

export interface Bike { x: number; z: number; v: number; /** hardest knock this step, m/s */ hit: number }
export interface Fare { from: number; to: number; /** picks the clothes */ who: number; pay: number; tip: number; par: number; left: number; /** 1 a smooth ride, down to 0 */ calm: number }
export interface Paid { to: number; pay: number; tip: number; stars: number; level: number; up: boolean }
export type FarePhase = 'none' | 'calls' | 'boards' | 'rides' | 'leaves';
export type FareEvent = 'calls' | 'on' | 'off' | 'lost' | null;
const NEAR = 5, STILL = 0.6, REST = 3.5;

export class Fares {
  readonly save: TownSave; phase: FarePhase = 'none'; fare: Fare | null = null;
  /** The last one who was brought somewhere. */ paid: Paid | null = null;
  private rest = 1.5; private away = 0; private last = -1; private v = 0; private rnd: () => number;
  constructor(save: TownSave, rnd: () => number = Math.random) { this.save = save; this.rnd = rnd; }

  /** The bike has to stand still while somebody climbs on or off. */
  get hold() { return this.phase === 'boards' || this.phase === 'leaves'; }
  /** Where to go now. */
  get goal(): Stop | null { const f = this.fare; return !f || this.phase === 'none' || this.phase === 'leaves' ? null : STOPS[this.phase === 'rides' ? f.to : f.from]; }
  get tipNow() { const f = this.fare; return f ? Math.ceil(f.tip * Math.min(1, f.left / f.par * 1.5) * f.calm) : 0; }

  private call(b: Bike): void {
    const pick = (ok: (s: Stop) => boolean) => { const all = STOPS.map((_, i) => i).filter(i => i !== this.last && ok(STOPS[i])); return all.length ? all[Math.min(all.length - 1, Math.floor(this.rnd() * all.length))] : -1; };
    const from = pick(s => { const d = byRoad(b, s); return d > 24 && d < 80 && Math.hypot(s.x - b.x, s.z - b.z) > 22; }); if (from < 0) return;
    // the first rides are short, later ones may go right across town
    const lv = levelOf(this.save.fares), far = 90 + lv * 22, to = pick(s => { const d = byRoad(STOPS[from], s); return d > 55 && d < far; }); if (to < 0) return;
    const m = byRoad(STOPS[from], STOPS[to]), pay = Math.round((14 + m * 0.36) * (1 + 0.06 * (lv - 1))), par = Math.round(12 + m / 4.2);
    this.fare = { from, to, who: 40 + Math.floor(this.rnd() * 16), pay, tip: Math.round(pay * 0.5), par, left: par, calm: 1 }; this.phase = 'calls'; this.away = 0;
  }
  private stop(rest = REST) { this.phase = 'none'; this.fare = null; this.rest = rest; }
  /** The player got off, or went elsewhere. True if somebody was sitting behind. */
  drop(): boolean { const lost = this.phase === 'boards' || this.phase === 'rides'; if (this.phase !== 'none' && this.phase !== 'calls') this.stop(); return lost; }

  /** `b` is the motorbike being ridden, null on foot. */
  tick(dt: number, b: Bike | null): FareEvent {
    if (!b) { const lost = this.drop(); if (this.phase === 'calls' && (this.away += dt) > 25) this.stop(); return lost ? 'lost' : null; }
    this.away = 0; const f = this.fare, slow = Math.abs(b.v) < STILL, jolt = dt > 0 ? Math.abs(b.v - this.v) / dt : 0; this.v = b.v;
    if (this.phase === 'none') { if ((this.rest -= dt) <= 0) { this.call(b); if (this.phase !== 'none') return 'calls'; this.rest = 1; } return null; }
    if (!f) return null;
    if (this.phase === 'calls') { const s = STOPS[f.from]; if (slow && Math.hypot(b.x - s.x, b.z - s.z) < NEAR) this.phase = 'boards'; }
    else if (this.phase === 'rides') {
      f.left = Math.max(0, f.left - dt); if (b.hit > 1.2) f.calm = Math.max(0, f.calm - 0.08 - b.hit * 0.03); else if (jolt > 9) f.calm = Math.max(0, f.calm - dt * 0.35);
      const s = STOPS[f.to]; if (slow && Math.hypot(b.x - s.x, b.z - s.z) < NEAR) { this.phase = 'leaves'; return this.pay(f); }
    }
    return null;
  }
  private pay(f: Fare): FareEvent {
    const tip = this.tipNow, was = levelOf(this.save.fares), stars = Math.max(1, Math.min(5, Math.round(1 + 2 * Math.min(1, (f.left / f.par) * 2) + 2 * f.calm)));
    this.save.fares++; this.save.happy += stars; const level = levelOf(this.save.fares); this.paid = { to: f.to, pay: f.pay + tip, tip, stars, level, up: level > was }; this.last = f.to; return 'off';
  }
  /** Drawing says: seated behind the rider now. */
  seated() { if (this.phase === 'boards') this.phase = 'rides'; }
  /** Drawing says: standing on the pavement again. */
  gone() { if (this.phase === 'leaves') this.stop(); }
}
