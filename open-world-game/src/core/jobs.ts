/** Things to do in town: parcels, fishing and the hidden golden starfish. Rules only, no drawing. */
import { bonus, jobLevel } from './levels.ts';
import { BUILDINGS, PIER, POST, SEA_Y, deckAt } from './town.ts';

/** `fares`: people taken by motorbike; `happy`: the stars they gave, added up. */
export interface TownSave { runs: number; fish: Record<string, number>; stars: number[]; fares: number; happy: number; /** picked up from the sea floor, by kind */ shells?: Record<string, number> }
export const newTown = (): TownSave => ({ runs: 0, fish: {}, stars: [], fares: 0, happy: 0 });

/** How rare: 0 every day, 1 now and then, 2 rare, 3 very rare, 4 a story to tell. */
export type Tier = 0 | 1 | 2 | 3 | 4;
/** `odds` in ten thousand, weight in kilograms, coins. Somebody who throws the line fifty times a day meets the rarest about once in forty days. */
export const FISH = [
  { id: 'scad', tier: 0, odds: 2370, kg: [0.2, 0.5], pay: 12 }, { id: 'sardine', tier: 0, odds: 2163, kg: [0.1, 0.3], pay: 9 }, { id: 'mullet', tier: 0, odds: 1690, kg: [0.4, 1.2], pay: 18 },
  { id: 'crab', tier: 0, odds: 1080, kg: [0.3, 0.9], pay: 28 }, { id: 'squid', tier: 0, odds: 900, kg: [0.3, 1.1], pay: 34 },
  { id: 'snapper', tier: 1, odds: 540, kg: [0.8, 2.6], pay: 55 }, { id: 'mackerel', tier: 1, odds: 360, kg: [1.5, 4], pay: 75 }, { id: 'rabbitfish', tier: 1, odds: 200, kg: [0.3, 0.9], pay: 48 },
  { id: 'grouper', tier: 2, odds: 110, kg: [3, 9], pay: 130 }, { id: 'pomfret', tier: 2, odds: 50, kg: [0.5, 2], pay: 90 }, { id: 'tuna', tier: 2, odds: 60, kg: [8, 24], pay: 260 }, { id: 'puffer', tier: 2, odds: 30, kg: [0.4, 1.6], pay: 30 },
  { id: 'cobia', tier: 3, odds: 14, kg: [5, 22], pay: 220 }, { id: 'barracuda', tier: 3, odds: 11, kg: [3, 14], pay: 260 },
  { id: 'sailfish', tier: 4, odds: 10, kg: [25, 60], pay: 500 }, { id: 'sunfish', tier: 4, odds: 7, kg: [60, 240], pay: 600 }, { id: 'oarfish', tier: 4, odds: 5, kg: [30, 110], pay: 700 },
  { id: 'sandal', tier: 0, odds: 400, kg: [0.2, 0.3], pay: 1 },
] as const satisfies readonly { id: string; tier: Tier; odds: number; kg: readonly [number, number]; pay: number }[];
export type FishId = (typeof FISH)[number]['id'];
const ALL_ODDS = FISH.reduce((a, f) => a + f.odds, 0);
/** One in how many pulls brings this one up. */
export const oneIn = (id: FishId) => ALL_ODDS / FISH.find(f => f.id === id)!.odds;
/** What is on the hook. The odds are the ones in the list, always: nothing moves them. The very first catch is a real fish. */
export function hooked(rnd: () => number, first = false): (typeof FISH)[number] {
  const pool = first ? FISH.filter(f => f.id !== 'sandal') : FISH; let r = rnd() * pool.reduce((a, f) => a + f.odds, 0); for (const f of pool) if ((r -= f.odds) < 0) return f; return FISH[0];
}

/** Where the golden starfish lie. Every one is checked by the walking test. */
export const STARS: readonly (readonly [number, number])[] = [
  [-64, -147], [-40, -151], [-22, -158], [3, -150], [22, -146.5], [50, -156], [68, -148], [38.2, -202.6], [35.2, -168], [-39, -104.8],
  [-52.5, -115.5], [0.3, -121], [-70, -139], [70.5, -133], [35.5, -84.2], [35, -109], [-10.6, -88.4], [18.6, -100.6], [-32, -66.8], [-12.6, -60.4],
];
export const STAR_PAY = 25, STARS_BONUS = 500;

/** The step in front of a house where a parcel is handed over. */
export const door = (i: number) => { const b = BUILDINGS[i]; return { x: b.x, z: b.z + (b.face === 's' ? 1.5 : -1.5) }; };
export const FISH_SPOT = { x: PIER.x, z: -203.2 };

/** Metres from the desk a parcel is carried without a box. */
export const LIGHT = 45;
export interface Carry { to: number; pay: number; tip: number; left: number; par: number }
export type FishPhase = 'off' | 'wait' | 'bite';
export interface Catch { id: FishId; kg: number; pay: number; first: boolean; /** heavier than any before it */ record?: boolean }

export class Jobs {
  readonly save: TownSave;
  carry: Carry | null = null;
  phase: FishPhase = 'off';
  /** The float on the water, and seconds since the last change. */
  float = { x: 0, z: 0 }; t = 0;
  private wait = 0; private from = { x: 0, z: 0 }; private recent: number[] = []; private rnd: () => number;
  /** A box on the bike: without one only light parcels for the streets near the desk, and those always. */ box: () => boolean = () => true;
  /** A carbon rod shortens the wait, a landing net gives twice the time to pull. What is caught and what it pays stay the same. */ tackle: () => { carbon: boolean; net: boolean } = () => ({ carbon: false, net: false });
  constructor(save: TownSave, rnd: () => number = Math.random) { this.save = save; this.rnd = rnd; }

  nearPost(x: number, z: number) { return Math.hypot(x - POST.x, z - POST.z) < 2.6; }
  take(): Carry {
    const all = BUILDINGS.map((_, i) => i).filter(i => !this.recent.includes(i)), d = (i: number) => { const p = door(i); return Math.hypot(p.x - POST.x, p.z - POST.z); };
    // the first run is a short one, so nobody gets lost
    const pool = this.save.runs === 0 ? all.filter(i => d(i) > 14 && d(i) < 30) : all.filter(i => d(i) > 14 && (d(i) < LIGHT || this.box())), to = pool[Math.min(pool.length - 1, Math.floor(this.rnd() * pool.length))];
    this.recent = [...this.recent, to].slice(-6); return (this.carry = this.parcel(to));
  }
  private parcel(to: number): Carry { const p = door(to), m = Math.hypot(p.x - POST.x, p.z - POST.z), par = Math.round(18 + m * 0.72), pay = Math.round((18 + m * 0.7) * bonus(jobLevel(this.save, 'parcel'))); return { to, pay, tip: Math.round(pay * 0.6), left: par, par }; }
  /** The parcel in hand when the page was closed. What it pays is worked out anew, never read. */
  resume(c: unknown) { const { to, left } = (c ?? {}) as Carry; if (!Number.isInteger(to) || to < 0 || to >= BUILDINGS.length || typeof left !== 'number' || !(left >= 0)) return; const p = this.parcel(to); p.left = Math.min(p.par, left); this.carry = p; }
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
    this.float = p; this.from = { x, z }; this.phase = 'wait'; this.t = 0; this.wait = 3 + this.rnd() * (this.tackle().carbon ? 3.2 : 5); return true;
  }
  /** Pull the line in: a fish if it was biting, nothing if it was too early. */
  pull(): Catch | null {
    const bit = this.phase === 'bite'; this.phase = 'off'; this.t = 0; if (!bit) return null;
    const f = hooked(this.rnd, !Object.keys(this.save.fish).length);
    const u = this.rnd(), kg = Math.round((f.kg[0] + (f.kg[1] - f.kg[0]) * u * u) * 10) / 10, first = !this.save.fish[f.id];
    this.save.fish[f.id] = (this.save.fish[f.id] ?? 0) + 1;
    return { id: f.id, kg, pay: Math.round(f.pay * (0.85 + 0.5 * u * u) * (f.id === 'sandal' ? 1 : bonus(jobLevel(this.save, 'fish')))), first };
  }
  /** Returns what happened: a bite began, the fish got away, or the player walked off. */
  tick(dt: number, x: number, z: number): 'bite' | 'gone' | 'left' | null {
    if (this.carry) this.carry.left = Math.max(0, this.carry.left - dt);
    if (this.phase === 'off') return null;
    this.t += dt;
    if (Math.hypot(x - this.from.x, z - this.from.z) > 1.2) { this.phase = 'off'; return 'left'; }
    if (this.phase === 'wait' && this.t > this.wait) { this.phase = 'bite'; this.t = 0; return 'bite'; }
    if (this.phase === 'bite' && this.t > (this.tackle().net ? 3 : 1.5)) { this.phase = 'off'; return 'gone'; }
    return null;
  }
  /** Picks up a starfish underfoot. Returns its number, or -1. */
  star(x: number, z: number): number {
    for (let i = 0; i < STARS.length; i++) if (Math.hypot(x - STARS[i][0], z - STARS[i][1]) < 1.1 && !this.save.stars.includes(i)) { this.save.stars.push(i); return i; }
    return -1;
  }
}
