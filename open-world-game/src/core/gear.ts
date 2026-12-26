/** Things one needs before some of the work: a rod before fishing, a second helmet before passengers. Rules only, no drawing. Prices in coins of 500 đ. */
import type { TownSave } from './jobs.ts';
import { BUILDINGS, TACKLE } from './town.ts';

export const GEAR = {
  rod: { price: 300 }, /** casts in one box */ bait: { price: 30, casts: 10 }, helmet: { price: 360 }, box: { price: 700 },
  /** fish bite sooner */ carbon: { price: 4400 }, /** and stay on the hook longer */ net: { price: 900 }, /** meals in one bag, for cats and dogs */ petfood: { price: 60, casts: 5 },
  /** mask and snorkel, to look and dive below the surface */ snorkel: { price: 900 },
} as const satisfies Record<string, { price: number; casts?: number }>;
export type GearId = keyof typeof GEAR;
export const GEAR_IDS = Object.keys(GEAR) as GearId[];
export const isGear = (v: unknown): v is GearId => typeof v === 'string' && Object.hasOwn(GEAR, v);
/** What is owned for good, the casts left in the bait box and the meals left for cats and dogs. */
export interface GearSave { own: GearId[]; bait: number; food: number }
export const newGear = (): GearSave => ({ own: [], bait: 0, food: 0 });
export const hasRod = (s: GearSave) => s.own.includes('rod') || s.own.includes('carbon');
/** What is used up: how much is left, and how much fits in the bag. */
export const LEFT: Partial<Record<GearId, 'bait' | 'food'>> = { bait: 'bait', petfood: 'food' };
export const isFull = (s: GearSave, g: GearId): boolean => { const k = LEFT[g]; return !!k && s[k] + (GEAR[g] as { casts?: number }).casts! > MOST[k]; };
/** More bait than this does not fit in the bag. */
export const BAIT_MAX = 100; const MOST = { bait: BAIT_MAX, food: 50 };

export type CounterId = 'tackle' | 'minimart' | 'bikes' | 'floats';
export interface Counter { id: CounterId; /** where one stands to buy */ x: number; z: number; name: readonly [string, string]; sells: readonly GearId[] }
const front = (id: CounterId, sells: readonly GearId[]): Counter => { const b = BUILDINGS.find(q => q.id === id)!; return { id, x: b.x, z: b.z + 1.5, name: b.sign!, sells }; };
export const COUNTERS: readonly Counter[] = [
  { id: 'tackle', x: TACKLE.x, z: TACKLE.z + 1.4, name: ['Đồ Câu Cầu Tàu', 'Pier Tackle'], sells: ['rod', 'carbon', 'net', 'bait', 'snorkel'] },
  { id: 'floats', x: 1495.4, z: 226.4, name: ['Thuê Phao Bơi', 'Floats and Masks'], sells: ['snorkel'] },
  front('minimart', ['rod', 'bait', 'petfood']), front('bikes', ['helmet', 'box']),
];
export const counterOf = (id: CounterId): Counter => COUNTERS.find(c => c.id === id)!;
export const counterAt = (x: number, z: number): Counter | null => COUNTERS.find(c => Math.hypot(x - c.x, z - c.z) < 2.2) ?? null;
/** The nearest place that sells it. */
export function sellerOf(g: GearId, x: number, z: number): Counter { const d = (c: Counter) => Math.hypot(x - c.x, z - c.z); return COUNTERS.filter(c => c.sells.includes(g)).reduce((a, b) => (d(b) < d(a) ? b : a)); }

export type Activity = 'fish' | 'taxi' | 'far';
/** What still has to be bought before this, or null. Parcels near the desk are not in the list: they never need anything. */
export function lacks(s: GearSave, what: Activity): GearId | null {
  if (what === 'fish') return !hasRod(s) ? 'rod' : s.bait < 1 ? 'bait' : null;
  const g = what === 'taxi' ? 'helmet' : 'box'; return s.own.includes(g) ? null : g;
}
export function buyGear(s: { money: number; gear: GearSave }, g: GearId): 'ok' | 'have' | 'money' {
  const { gear } = s, p = GEAR[g].price; const k = LEFT[g]; if (k ? isFull(gear, g) : gear.own.includes(g)) return 'have';
  if (s.money < p) return 'money'; s.money -= p; if (k) gear[k] += (GEAR[g] as { casts?: number }).casts!; else gear.own.push(g); return 'ok';
}
/** A saved bag, read defensively. A game from before there was gear gets what its player has been working with all along, and one box of bait. */
export function parseGear(v: unknown, town: TownSave): GearSave {
  const s = newGear();
  if (!v || typeof v !== 'object') { if (Object.keys(town.fish).length) { s.own.push('rod'); s.bait = GEAR.bait.casts; } if (town.fares) s.own.push('helmet'); if (town.runs) s.own.push('box'); return s; }
  const q = v as Partial<GearSave>; if (Array.isArray(q.own)) for (const g of GEAR_IDS) if (!LEFT[g] && q.own.includes(g)) s.own.push(g);
  for (const k of ['bait', 'food'] as const) { const n = q[k]; if (typeof n === 'number' && Number.isFinite(n)) s[k] = Math.min(MOST[k], Math.max(0, Math.floor(n))); } return s;
}
