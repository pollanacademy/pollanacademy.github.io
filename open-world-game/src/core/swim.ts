/** Swimming and diving: how deep, how far out, and the shells on the sea floor. Rules only, no drawing. */
import { heightAt } from './ground.ts';
import { hash2 } from './noise.ts';
import { INDOORS, SEA_Y } from './town.ts';

/** From this depth on one swims, m, and stands again a little before it, so that nobody flickers between the two. */
export const FLOAT = 1.25, STAND = 1.1;
/** Nobody swims out over deeper water than this: some 25 to 30 metres from a beach. */
export const OUT = 5.2;
/** How deep the feet of a swimmer are who keeps upright: the water comes up to the shoulders. */
export const CHIN = 1.34;
/** Headroom above the water that lets one swim under a bridge or a pier. */
export const UNDER = 1.6;
/** Seconds under water with one breath, and how fast it comes back at the surface. */
export const BREATH = 35, GASP = 5;
export const PACE = { swim: 1.15, fast: 1.95, dive: 1.35 };

export const depthAt = (x: number, z: number) => (x > INDOORS ? -9 : SEA_Y - heightAt(x, z));
/** What somebody else is doing who is seen at (x, y, z): nothing about it has to be sent. */
export function swimming(x: number, y: number, z: number): 'top' | 'under' | null { return y > SEA_Y - CHIN + 0.2 || depthAt(x, z) < STAND ? null : y < SEA_Y - CHIN - 0.4 ? 'under' : 'top'; }

/** `odds` in a thousand, coins of 500 đ. */
export const SHELLS = [
  { id: 'cockle', odds: 340, pay: 9 }, { id: 'scallop', odds: 270, pay: 14 }, { id: 'cowrie', odds: 185, pay: 22 }, { id: 'conch', odds: 130, pay: 38 }, { id: 'nautilus', odds: 58, pay: 80 }, { id: 'pearl', odds: 17, pay: 260 },
] as const;
export type ShellId = (typeof SHELLS)[number]['id'];
export interface Shell { key: string; id: ShellId; x: number; z: number; turn: number }
/** One place in so many metres either way, and how close the hand has to come. */
const CELL = 7; export const GRAB = 1.35;
/** Shells lie where the sea is deep enough to need a dive. The place says where, `round` which one it is this time. */
export function shellIn(i: number, j: number, round: number): Shell | null {
  if (hash2(i * 3 + 11, j * 5 - 7) > 0.62) return null; const x = (i + 0.15 + 0.7 * hash2(i + 71, j)) * CELL, z = (j + 0.15 + 0.7 * hash2(i, j + 37)) * CELL, d = depthAt(x, z); if (d < 1.7 || d > OUT - 0.3) return null;
  let r = hash2(i * 7 + round * 131, j * 13 + round * 17) * 1000, id: ShellId = SHELLS[0].id; for (const s of SHELLS) if ((r -= s.odds) < 0) { id = s.id; break; }
  return { key: `${i},${j}`, id, x, z, turn: hash2(i + 5, j + 9) * 6.28 };
}
/** What lies on the floor around the diver, and what is left once it has been picked up. */
export class Beds {
  /** When a place was emptied, in seconds of play; something new lies there after `AGAIN`. */ private took = new Map<string, { at: number; round: number }>(); private t = 0; private start: number;
  static AGAIN = 900;
  constructor(seed = Math.floor(Math.random() * 997)) { this.start = seed; }
  tick(dt: number) { this.t += dt; }
  private at(i: number, j: number) { const w = this.took.get(`${i},${j}`); return w && this.t - w.at < Beds.AGAIN ? null : shellIn(i, j, this.start + (w?.round ?? 0)); }
  near(x: number, z: number, r: number): Shell[] {
    const o: Shell[] = []; for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) { const s = this.at(i, j); if (s && Math.hypot(s.x - x, s.z - z) < r) o.push(s); } return o;
  }
  take(x: number, z: number): Shell | null { const s = this.near(x, z, GRAB)[0] ?? null; if (s) this.took.set(s.key, { at: this.t, round: (this.took.get(s.key)?.round ?? 0) + 1 }); return s; }
}
export const payOf = (id: ShellId) => SHELLS.find(s => s.id === id)!.pay;
