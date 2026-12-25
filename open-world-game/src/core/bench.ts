/** Sitting down on the benches of the town. No graphics. */
import { ITEMS } from './town.ts';

export interface Place { x: number; z: number; /** the way one looks from there */ yaw: number }
/** Two places on every bench. A bench faces its own +Z, a person looks along -Z. */
export const PLACES: readonly Place[] = ITEMS.filter(i => i.kind === 'bench').flatMap(i => [-0.44, 0.44].map(o => ({ x: i.x + Math.cos(i.rot) * o, z: i.z - Math.sin(i.rot) * o, yaw: i.rot + Math.PI })));
/** How far in front of it one stands before sitting down and after getting up. */
const FRONT = 0.8, REACH = 1.35, DOWN = 1.1, UP = 0.9;
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Bench {
  at: Place | null = null;
  /** 0 standing in front of it, 1 seated. */
  t = 0;
  private step: 'go' | 'down' | 'up' = 'go'; private w = 0; private from = { x: 0, z: 0, yaw: 0 };

  /** The nearest free place within reach. */
  near(x: number, z: number, taken: (p: Place) => boolean = () => false): Place | null {
    let best: Place | null = null, d = REACH; for (const p of PLACES) { const f = this.front(p), e = Math.min(Math.hypot(f.x - x, f.z - z), Math.hypot(p.x - x, p.z - z)); if (e < d && !taken(p)) { d = e; best = p; } } return best;
  }
  front(p: Place) { return { x: p.x - Math.sin(p.yaw) * FRONT, z: p.z - Math.cos(p.yaw) * FRONT }; }
  sit(p: Place, x: number, z: number, yaw: number) { if (this.at) return; this.at = p; this.step = 'go'; this.t = this.w = 0; this.from = { x, z, yaw }; }
  leave() { if (!this.at) return; if (this.step === 'go') this.at = null; else this.step = 'up'; }
  get seated() { return !!this.at && this.step !== 'up'; }
  /** Moves `who` to the front of the bench and turns the body; afterwards only `t` changes. False once it is over. */
  update(dt: number, who: { x: number; z: number; yaw: number }): boolean {
    const p = this.at; if (!p) return false; const f = this.front(p);
    if (this.step === 'go') {
      const far = Math.hypot(f.x - this.from.x, f.z - this.from.z); this.w = Math.min(1, this.w + dt / Math.max(0.3, far / 1.8)); const k = this.w * this.w * (3 - 2 * this.w);
      who.x = this.from.x + (f.x - this.from.x) * k; who.z = this.from.z + (f.z - this.from.z) * k; who.yaw = this.from.yaw + turn(p.yaw - this.from.yaw) * k; if (this.w >= 1) this.step = 'down'; return true;
    }
    who.x = f.x; who.z = f.z; who.yaw = p.yaw; this.t = Math.min(1, Math.max(0, this.t + (this.step === 'up' ? -dt / UP : dt / DOWN)));
    if (this.step === 'up' && this.t <= 0) { this.at = null; return false; } return true;
  }
}
