/** Where the police stand, where the lights of the old town are, and what the player's vehicle is doing on the road. No graphics. */
import { ISLAND } from '../core/config.ts';
import { signal, type Post } from '../city/street.ts';
import { onRoad } from '../life/paths.ts';
import { streets, type Lane, type Net } from '../life/streets.ts';
import { asphalt } from '../life/ways.ts';
import { roadAt } from '../island/plan.ts';
import type { Place } from './rules.ts';

const { PI } = Math;
/** The busiest crossing: where the road over the island comes into the town. */
export const CROSS = { x: 66, z: -72 };
/** Far side of the crossing, right of the lane, so that a driver at the stop line has the lamps straight ahead. */
export const POSTS: readonly Post[] = [{ x: 74.6, z: -67.3, rot: -PI / 2, axis: 0, arm: 3.4 }, { x: 57.2, z: -76.9, rot: PI / 2, axis: 0, arm: 3.4 }, { x: 61, z: -67.3, rot: PI, axis: 1, arm: 3.4 }];
/** Round signs with the 50 of a town, facing whoever comes in. */
export const SIGNS: readonly { x: number; z: number; rot: number }[] = [{ x: 88, z: -76.3, rot: PI / 2 + 0.35 }, { x: 61.6, z: -101, rot: PI }, { x: 40, z: -67.2, rot: -PI / 2 }];
export interface Spot { x: number; z: number; yaw: number }
/** Who directs the traffic, and what stands beside them. A yaw of 0 looks to -z. */
export const OFFICER: Spot = { x: 66.4, z: -68.1, yaw: 0 }, BIKE: Spot = { x: 69.6, z: -65.6, yaw: PI / 2 + 0.25 }, CAR: Spot = { x: 80.6, z: -78.6, yaw: PI / 2 + 0.3 };
/** The station with its yard, by the road out of the town: middle of the house, and which way its door looks (sin, cos). */
export const STATION = { x: 91, z: -84.5, rot: 0.36, w: 9, d: 6.4 };

export interface Stop { x: number; z: number; /** the way one drives over it */ dx: number; dz: number; half: number; axis: 0 | 1; shift: number; town: boolean }
let lines: Stop[] | undefined;
/** Every stop line at a light: the end of each lane that leads to one. */
export function stops(net: Net = streets()): readonly Stop[] {
  if (lines) return lines; lines = []; for (const l of net.lanes) if (l.car && !l.turn && l.node.lit) { const n = l.x.length - 1, d = Math.hypot(l.x[n] - l.x[n - 1], l.z[n] - l.z[n - 1]) || 1, dx = (l.x[n] - l.x[n - 1]) / d, dz = (l.z[n] - l.z[n - 1]) / d; lines.push({ x: l.x[n] + dx * 0.5, z: l.z[n] + dz * 0.5, dx, dz, half: 1.75, axis: l.axis, shift: l.node.shift, town: l.area !== 'city' }); } return lines;
}
export const GATE = { x: 400, z: 226 };
/** m/s allowed: 40 within 80 m of the school gate, 50 in the town, the city and by the school, 60 on small roads, 80 on the main ones. */
export function limitAt(x: number, z: number): number { const k = 1 / 3.6; if (Math.hypot(x - GATE.x, z - GATE.z) < 80) return 40 * k; if ((Math.abs(x) < 95 && z > -160 && z < -45) || (x > 700 && x < 1300 && z > -220 && z < 420) || (x > 350 && x < 470 && z > 190 && z < 270)) return 50 * k; const r = roadAt(x, z, 4); return (r?.road.kind === 'main' ? 80 : 60) * k; }
/** Where people walk and nobody drives: pavements and squares of the town, and before the school. */
const walked = (x: number, z: number) => (Math.abs(x) < 63 && z > -142 && z < -62) || (x > 372 && x < 452 && z > 224 && z < 262);

/** Follows one vehicle over lanes, lights and pavements. */
export class Road {
  private net: Net; private near: Lane[] = []; private wait = 0; private x = NaN; private z = NaN; private against = 0; private off = 0; private limit = 14; readonly now: Place = { v: 0, limit: 14, lamp: null, against: 0, off: 0, pedal: false };
  constructor(net: Net = streets()) { this.net = net; stops(net); }
  /** (fx, fz) is the way it moves, `t` the clock of the lights. */
  step(dt: number, t: number, x: number, z: number, fx: number, fz: number, v: number, pedal: boolean): Place {
    const n = this.now, far = !(Math.hypot(x - this.x, z - this.z) < 5); n.v = v; n.pedal = pedal; n.lamp = null;
    if (!far) for (const s of stops()) { if (Math.abs(s.x - x) + Math.abs(s.z - z) > 14) continue; const a = (this.x - s.x) * s.dx + (this.z - s.z) * s.dz, b = (x - s.x) * s.dx + (z - s.z) * s.dz; if (a < 0 && b >= 0 && Math.abs((x - s.x) * s.dz - (z - s.z) * s.dx) < s.half + 0.6 && fx * s.dx + fz * s.dz > 0.5) n.lamp = signal(t, s.axis, s.shift).lamp; }
    this.x = x; this.z = z; if ((this.wait -= dt) <= 0 || far) {
      this.wait = 0.2; this.limit = limitAt(x, z); const deep = Math.max(asphalt(x, z), onRoad(x, z)); this.off = deep < 0 && walked(x, z) ? Math.min(9, -deep) : 0; this.near.length = 0; this.against = 0; let best = 1.6; if (deep > 0) this.net.near(x, z, 6, this.near);
      for (const l of this.near) { if (l.turn) { if (Math.hypot(l.x[0] - x, l.z[0] - z) < 9) { this.against = 0; best = 0; } continue; } let d = 1e9, k = 0; for (let i = 0; i < l.x.length; i++) { const e = (l.x[i] - x) ** 2 + (l.z[i] - z) ** 2; if (e < d) { d = e; k = i; } } k = Math.min(k, l.x.length - 2); const L = Math.hypot(l.x[k + 1] - l.x[k], l.z[k + 1] - l.z[k]) || 1, dx = (l.x[k + 1] - l.x[k]) / L, dz = (l.z[k + 1] - l.z[k]) / L, side = Math.abs((x - l.x[k]) * dz - (z - l.z[k]) * dx); if (Math.sqrt(d) > l.step + 2) continue; if (side < best) { best = side; this.against = Math.max(0, -(fx * dx + fz * dz)); } }
    }
    n.limit = this.limit; n.against = this.against; n.off = this.off; return n;
  }
}
export const posted = ISLAND.on;
