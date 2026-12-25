/** Sitting down on the benches of the town. No graphics. */
import { ITEMS } from './town.ts';
import type { Seat } from '../vehicles/types.ts';

/** `own`: on furniture instead of a town bench. How one sits there, where one stands before and after, and whether that spot is too narrow to walk away from: then one goes back to where one came from. */
export interface Place { x: number; z: number; /** the way one looks from there */ yaw: number; own?: { seat: Seat; stand: { x: number; z: number }; back: boolean } }
/** Two places on every bench. A bench faces its own +Z, a person looks along -Z. */
export const PLACES: readonly Place[] = ITEMS.filter(i => i.kind === 'bench').flatMap(i => [-0.44, 0.44].map(o => ({ x: i.x + Math.cos(i.rot) * o, z: i.z - Math.sin(i.rot) * o, yaw: i.rot + Math.PI })));
/** How far in front of it one stands before sitting down and after getting up. */
const FRONT = 0.8, REACH = 1.35, NEAR = 0.85, DOWN = 1.1, UP = 0.9;
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Bench {
  at: Place | null = null;
  /** What there is to sit on here. */
  places: readonly Place[] = PLACES;
  /** 0 standing in front of it, 1 seated. */
  t = 0;
  private step: 'go' | 'down' | 'up' | 'back' = 'go'; private w = 0; private from = { x: 0, z: 0, yaw: 0 };

  /** The nearest free place within reach. Furniture stands close together, so there one also has to look at it: `look` is the player's yaw. */
  near(x: number, z: number, taken: (p: Place) => boolean = () => false, look = 0): Place | null {
    let best: Place | null = null, d = REACH; for (const p of this.places) { const f = this.front(p), a = Math.hypot(p.x - x, p.z - z), e = Math.min(Math.hypot(f.x - x, f.z - z), a); if (e >= d || (p.own && (e > NEAR || (x - p.x) * Math.sin(look) + (z - p.z) * Math.cos(look) < 0.35 * a)) || taken(p)) continue; d = e; best = p; } return best;
  }
  front(p: Place) { return p.own?.stand ?? { x: p.x - Math.sin(p.yaw) * FRONT, z: p.z - Math.cos(p.yaw) * FRONT }; }
  sit(p: Place, x: number, z: number, yaw: number) { if (this.at) return; this.at = p; this.step = 'go'; this.t = this.w = 0; this.from = { x, z, yaw }; }
  leave() { if (!this.at) return; if (this.step === 'go') this.at = null; else if (this.step === 'down') this.step = 'up'; }
  get seated() { return !!this.at && (this.step === 'go' || this.step === 'down'); }
  /** Moves `who` to the front of the bench and turns the body; afterwards only `t` changes. False once it is over. */
  update(dt: number, who: { x: number; z: number; yaw: number }): boolean {
    const p = this.at; if (!p) return false; const f = this.front(p);
    if (this.step === 'go') {
      const far = Math.hypot(f.x - this.from.x, f.z - this.from.z); this.w = Math.min(1, this.w + dt / Math.max(0.3, far / 1.8)); const k = this.w * this.w * (3 - 2 * this.w);
      who.x = this.from.x + (f.x - this.from.x) * k; who.z = this.from.z + (f.z - this.from.z) * k; who.yaw = this.from.yaw + turn(p.yaw - this.from.yaw) * k; if (this.w >= 1) this.step = 'down'; return true;
    }
    if (this.step === 'back') {
      const o = this.from, far = Math.hypot(f.x - o.x, f.z - o.z), k = this.w = Math.min(1, this.w + dt / Math.max(0.15, far / 1.8)); who.x = f.x + (o.x - f.x) * k; who.z = f.z + (o.z - f.z) * k;
      if (far > 0.2) who.yaw = p.yaw + turn(Math.atan2(f.x - o.x, f.z - o.z) - p.yaw) * Math.min(1, k * 2.5); if (k >= 1) { this.at = null; return false; } return true;
    }
    who.x = f.x; who.z = f.z; who.yaw = p.yaw; this.t = Math.min(1, Math.max(0, this.t + (this.step === 'up' ? -dt / UP : dt / DOWN)));
    if (this.step === 'up' && this.t <= 0) { if (p.own?.back) { this.step = 'back'; this.w = 0; return true; } this.at = null; return false; } return true;
  }
}
