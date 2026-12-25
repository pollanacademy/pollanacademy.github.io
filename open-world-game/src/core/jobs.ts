/** Things to do in town: parcels, fishing and the hidden golden starfish. Rules only, no drawing. */
import { BUILDINGS, PIER, POST, SEA_Y, deckAt } from './town.ts';

/** `fares`: people taken by motorbike; `happy`: the stars they gave, added up. */
export interface TownSave { runs: number; fish: Record<string, number>; stars: number[]; fares: number; happy: number }
export const newTown = (): TownSave => ({ runs: 0, fish: {}, stars: [], fares: 0, happy: 0 });

/** Chance, weight in kilograms, coins. */
export const FISH = [
  { id: 'scad', odds: 24, kg: [0.2, 0.5], pay: 12 }, { id: 'sardine', odds: 22, kg: [0.1, 0.3], pay: 9 }, { id: 'mullet', odds: 17, kg: [0.4, 1.2], pay: 18 },
  { id: 'crab', odds: 11, kg: [0.3, 0.9], pay: 28 }, { id: 'squid', odds: 9, kg: [0.3, 1.1], pay: 34 }, { id: 'snapper', odds: 6, kg: [0.8, 2.6], pay: 55 },
  { id: 'mackerel', odds: 4, kg: [1.5, 4], pay: 75 }, { id: 'grouper', odds: 2, kg: [3, 9], pay: 130 }, { id: 'tuna', odds: 1, kg: [8, 24], pay: 260 }, { id: 'sandal', odds: 4, kg: [0.2, 0.3], pay: 1 },
] as const;
export type FishId = (typeof FISH)[number]['id'];

/** Where the golden starfish lie. Every one is checked by the walking test. */
export const STARS: readonly (readonly [number, number])[] = [
  [-64, -147], [-40, -151], [-22, -158], [3, -150], [22, -146.5], [50, -156], [68, -148], [38.2, -202.6], [35.2, -168], [-39, -104.8],
  [-52.5, -115.5], [0.3, -121], [-70, -139], [70.5, -133], [35.5, -84.2], [35, -109], [-10.6, -88.4], [18.6, -100.6], [-32, -66.8], [-12.6, -60.4],
];
export const STAR_PAY = 25, STARS_BONUS = 500;

/** The step in front of a house where a parcel is handed over. */
export const door = (i: number) => { const b = BUILDINGS[i]; return { x: b.x, z: b.z + (b.face === 's' ? 1.5 : -1.5) }; };
export const FISH_SPOT = { x: PIER.x, z: -203.2 };

export interface Carry { to: number; pay: number; tip: number; left: number; par: number }
export type FishPhase = 'off' | 'wait' | 'bite';
export interface Catch { id: FishId; kg: number; pay: number; first: boolean }

export class Jobs {
  readonly save: TownSave;
  carry: Carry | null = null;
  phase: FishPhase = 'off';
  /** The float on the water, and seconds since the last change. */
  float = { x: 0, z: 0 }; t = 0;
  private wait = 0; private from = { x: 0, z: 0 }; private recent: number[] = []; private rnd: () => number;
  constructor(save: TownSave, rnd: () => number = Math.random) { this.save = save; this.rnd = rnd; }

  nearPost(x: number, z: number) { return Math.hypot(x - POST.x, z - POST.z) < 2.6; }
  take(): Carry {
    const all = BUILDINGS.map((_, i) => i).filter(i => !this.recent.includes(i)), d = (i: number) => { const p = door(i); return Math.hypot(p.x - POST.x, p.z - POST.z); };
    // the first run is a short one, so nobody gets lost
    const pool = this.save.runs === 0 ? all.filter(i => d(i) > 14 && d(i) < 30) : all.filter(i => d(i) > 14), to = pool[Math.min(pool.length - 1, Math.floor(this.rnd() * pool.length))];
    this.recent = [...this.recent, to].slice(-6);
    const m = d(to), par = Math.round(16 + m * 0.55), pay = Math.round(18 + m * 0.7);
    return (this.carry = { to, pay, tip: Math.round(pay * 0.6), left: par, par });
  }
  atDoor(x: number, z: number) { if (!this.carry) return false; const p = door(this.carry.to); return Math.hypot(x - p.x, z - p.z) < 2.3; }
  /** Coins for being quick right now: all of it at first, then melting away. */
  get tipNow() { const c = this.carry; return c ? Math.ceil(c.tip * Math.max(0, c.left / c.par)) : 0; }
  hand(): { pay: number; tip: number } | null { const c = this.carry; if (!c) return null; const r = { pay: c.pay + this.tipNow, tip: this.tipNow }; this.carry = null; this.save.runs++; return r; }

  /** Open water within a cast of the pier, always where the player is looking. */
  cast(x: number, z: number, yaw: number): { x: number; z: number } | null {
    if (z > -174 || deckAt(x, z) < -1) return null;
    for (const a of [0, 0.25, -0.25, 0.5, -0.5]) for (const r of [15, 17]) {
      const p = { x: x - Math.sin(yaw + a) * r, z: z - Math.cos(yaw + a) * r }; let clear = true;
      for (const [ox, oz] of [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) if (deckAt(p.x + ox, p.z + oz) > SEA_Y) clear = false;
      if (clear && p.z < -172) return p;
    }
    return null;
  }
  throwLine(x: number, z: number, yaw: number): boolean {
    const p = this.cast(x, z, yaw); if (!p || this.phase !== 'off') return false;
    this.float = p; this.from = { x, z }; this.phase = 'wait'; this.t = 0; this.wait = 3 + this.rnd() * 5; return true;
  }
  /** Pull the line in: a fish if it was biting, nothing if it was too early. */
  pull(): Catch | null {
    const bit = this.phase === 'bite'; this.phase = 'off'; this.t = 0; if (!bit) return null;
    const pool = Object.keys(this.save.fish).length ? FISH : FISH.filter(f => f.id !== 'sandal'); // the very first catch is a real fish
    let r = this.rnd() * pool.reduce((a, f) => a + f.odds, 0), f: (typeof FISH)[number] = FISH[0]; for (const q of pool) { f = q; if ((r -= q.odds) < 0) break; }
    const u = this.rnd(), kg = Math.round((f.kg[0] + (f.kg[1] - f.kg[0]) * u * u) * 10) / 10, first = !this.save.fish[f.id];
    this.save.fish[f.id] = (this.save.fish[f.id] ?? 0) + 1;
    return { id: f.id, kg, pay: Math.round(f.pay * (0.85 + 0.5 * u * u)), first };
  }
  /** Returns what happened: a bite began, the fish got away, or the player walked off. */
  tick(dt: number, x: number, z: number): 'bite' | 'gone' | 'left' | null {
    if (this.carry) this.carry.left = Math.max(0, this.carry.left - dt);
    if (this.phase === 'off') return null;
    this.t += dt;
    if (Math.hypot(x - this.from.x, z - this.from.z) > 1.2) { this.phase = 'off'; return 'left'; }
    if (this.phase === 'wait' && this.t > this.wait) { this.phase = 'bite'; this.t = 0; return 'bite'; }
    if (this.phase === 'bite' && this.t > 1.5) { this.phase = 'off'; return 'gone'; }
    return null;
  }
  /** Picks up a starfish underfoot. Returns its number, or -1. */
  star(x: number, z: number): number {
    for (let i = 0; i < STARS.length; i++) if (Math.hypot(x - STARS[i][0], z - STARS[i][1]) < 1.1 && !this.save.stars.includes(i)) { this.save.stars.push(i); return i; }
    return -1;
  }
}
