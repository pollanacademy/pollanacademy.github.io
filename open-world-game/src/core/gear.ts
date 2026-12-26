/** Things one needs before some of the work: a rod before fishing, a second helmet before passengers. Rules only, no drawing. Prices in coins of 500 đ. */
import type { TownSave } from './jobs.ts';
import { BUILDINGS, TACKLE } from './town.ts';

export const GEAR = {
  rod: { price: 300 }, /** casts in one box */ bait: { price: 30, casts: 10 }, helmet: { price: 360 }, box: { price: 700 },
} as const satisfies Record<string, { price: number; casts?: number }>;
export type GearId = keyof typeof GEAR;
export const GEAR_IDS = Object.keys(GEAR) as GearId[];
export const isGear = (v: unknown): v is GearId => typeof v === 'string' && Object.hasOwn(GEAR, v);
/** What is owned for good, and the casts left in the bait box. */
export interface GearSave { own: GearId[]; bait: number }
export const newGear = (): GearSave => ({ own: [], bait: 0 });
/** More bait than this does not fit in the bag. */
export const BAIT_MAX = 100;

export type CounterId = 'tackle' | 'minimart' | 'bikes';
export interface Counter { id: CounterId; /** where one stands to buy */ x: number; z: number; name: readonly [string, string]; sells: readonly GearId[] }
const front = (id: CounterId, sells: readonly GearId[]): Counter => { const b = BUILDINGS.find(q => q.id === id)!; return { id, x: b.x, z: b.z + 1.5, name: b.sign!, sells }; };
export const COUNTERS: readonly Counter[] = [
  { id: 'tackle', x: TACKLE.x, z: TACKLE.z + 1.4, name: ['Đồ Câu Cầu Tàu', 'Pier Tackle'], sells: ['rod', 'bait'] },
  front('minimart', ['rod', 'bait']), front('bikes', ['helmet', 'box']),
];
export const counterOf = (id: CounterId): Counter => COUNTERS.find(c => c.id === id)!;
export const counterAt = (x: number, z: number): Counter | null => COUNTERS.find(c => Math.hypot(x - c.x, z - c.z) < 2.2) ?? null;
/** The nearest place that sells it. */
export function sellerOf(g: GearId, x: number, z: number): Counter { const d = (c: Counter) => Math.hypot(x - c.x, z - c.z); return COUNTERS.filter(c => c.sells.includes(g)).reduce((a, b) => (d(b) < d(a) ? b : a)); }

export type Activity = 'fish' | 'taxi' | 'far';
/** What still has to be bought before this, or null. Parcels near the desk are not in the list: they never need anything. */
export function lacks(s: GearSave, what: Activity): GearId | null {
  if (what === 'fish') return !s.own.includes('rod') ? 'rod' : s.bait < 1 ? 'bait' : null;
  const g = what === 'taxi' ? 'helmet' : 'box'; return s.own.includes(g) ? null : g;
}
export function buyGear(s: { money: number; gear: GearSave }, g: GearId): 'ok' | 'have' | 'money' {
  const { gear } = s, p = GEAR[g].price; if (g === 'bait' ? gear.bait + GEAR.bait.casts > BAIT_MAX : gear.own.includes(g)) return 'have';
  if (s.money < p) return 'money'; s.money -= p; if (g === 'bait') gear.bait += GEAR.bait.casts; else gear.own.push(g); return 'ok';
}
/** A saved bag, read defensively. A game from before there was gear gets what its player has been working with all along, and one box of bait. */
export function parseGear(v: unknown, town: TownSave): GearSave {
  const s = newGear();
  if (!v || typeof v !== 'object') { if (Object.keys(town.fish).length) { s.own.push('rod'); s.bait = GEAR.bait.casts; } if (town.fares) s.own.push('helmet'); if (town.runs) s.own.push('box'); return s; }
  const q = v as Partial<GearSave>; if (Array.isArray(q.own)) for (const g of GEAR_IDS) if (g !== 'bait' && q.own.includes(g)) s.own.push(g);
  if (typeof q.bait === 'number' && Number.isFinite(q.bait)) s.bait = Math.min(BAIT_MAX, Math.max(0, Math.floor(q.bait))); return s;
}
