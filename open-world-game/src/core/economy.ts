import { readHour } from './clock.ts';
import { newBank, parseBank } from './bank.ts';
import { FISH, STARS, newTown } from './jobs.ts';
import { CLEAR_BONUS, ISLAND, MAX_LEVEL, PRICES, LUSH_MAX, STATS, UPGRADE_IDS, lushValue, toolForWidth, type UpgradeId } from './config.ts';
import { AREAS, AREA_BY_ID, type AreaId } from './layout.ts';
import { SHOWROOM } from './town.ts';
import { firmSpot } from './ground.ts';
import { SHELLS } from './swim.ts';
import { FIRST, giveFirst, newGarage, parseGarage } from '../vehicles/garage.ts';
import { newHomes, parseHomes } from '../home/home.ts';
import { newRecord, parseRecord } from '../police/rules.ts';
import { newWardrobe, parseWardrobe } from '../people/wardrobe.ts';
import { newBook, parseBook } from './book.ts';
import { newGear, parseGear } from './gear.ts';
import type { GameState } from './types.ts';

export function earn(s: GameState, n: number) { s.money += n; s.totalEarned += n; }
export function newState(): GameState {
  const per = <T>(v: T) => Object.fromEntries(AREAS.map(a => [a.id, v])) as Record<AreaId, T>;
  const garage = newGarage(); giveFirst(garage, FIRST);
  return {
    money: 0, bag: 0, bagValue: 0, capacity: STATS.storage[0],
    levels: { speed: 0, width: 0, storage: 0, efficiency: 0 },
    unlocked: { ...per(false), garden: true }, progress: per(0), cleared: per(false), rounds: per(0),
    here: null, tool: 'trimmer', totalEarned: 0, totalCut: 0, town: newTown(), garage, home: newHomes(), wardrobe: newWardrobe(), book: newBook(), bank: newBank(), police: newRecord(), gear: newGear(),
  };
}
export function priceOf(s: GameState, id: UpgradeId): number | null {
  return s.levels[id] >= MAX_LEVEL ? null : PRICES[id][s.levels[id]];
}
/** Derived values, after loading or buying. */
export function refresh(s: GameState) {
  s.capacity = STATS.storage[s.levels.storage];
  s.tool = toolForWidth(s.levels.width);
}
/** Put freshly cut grass in the bag. Its worth is fixed when it is cut. */
export function collect(s: GameState, byArea: Partial<Record<AreaId, number>>) {
  const mult = STATS.efficiency[s.levels.efficiency];
  for (const id in byArea) {
    const u = byArea[id as AreaId]!;
    s.bag += u; s.totalCut += u;
    s.bagValue += u * AREA_BY_ID[id as AreaId].value * mult * lushValue(s.rounds[id as AreaId]);
  }
  if (isFull(s)) { s.bag = s.capacity; s.bagValue = Math.round(s.bagValue); }
}
export const isFull = (s: GameState) => s.capacity - s.bag < 0.05;
export function sell(s: GameState): { units: number; money: number } | null {
  if (s.bag < 0.5) return null;
  const units = s.bag, money = Math.max(1, Math.round(s.bagValue));
  s.money += money; s.totalEarned += money; s.bag = s.bagValue = 0;
  return { units, money };
}
export function buy(s: GameState, id: UpgradeId): 'ok' | 'max' | 'money' {
  const p = priceOf(s, id);
  if (p === null) return 'max';
  if (s.money < p) return 'money';
  s.money -= p; s.levels[id]++; refresh(s);
  return 'ok';
}
export function unlock(s: GameState, id: AreaId): boolean {
  const price = AREA_BY_ID[id].price;
  if (s.unlocked[id] || s.money < price) return false;
  s.money -= price; s.unlocked[id] = true;
  return true;
}
export function clearBonus(s: GameState, id: AreaId): number {
  if (s.cleared[id]) return 0;
  s.cleared[id] = true;
  const b = Math.round(CLEAR_BONUS[id] * lushValue(s.rounds[id]));
  s.money += b; s.totalEarned += b;
  return b;
}

/** A finished area may grow back. The next clearing pays its bonus again. */
export function regrow(s: GameState, id: AreaId): boolean {
  if (!s.cleared[id]) return false;
  s.cleared[id] = false; s.rounds[id] = Math.min(LUSH_MAX, s.rounds[id] + 1); s.progress[id] = 0;
  return true;
}
export const regrowGain = (s: GameState, id: AreaId) => lushValue(s.rounds[id] + 1) / lushValue(s.rounds[id]);

export interface SaveData { v: 1; s: GameState; mask: string; pos: [number, number, number]; /** an older game that was given the first bicycle just now */ gift?: boolean; /** the parcel in hand */ carry?: { to: number; left: number }; /** time of day in town; missing in older games */ hour?: number }
const num = (v: unknown, d: number, lo: number, hi: number) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
/** Read a saved game defensively: anything odd falls back to a default. */
export function parseSave(raw: string | null): SaveData | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as SaveData;
    if (d?.v !== 1 || typeof d.s !== 'object' || typeof d.mask !== 'string') return null;
    const s = newState();
    s.money = Math.floor(num(d.s.money, 0, 0, 1e12));
    for (const id of UPGRADE_IDS) s.levels[id] = Math.floor(num(d.s.levels?.[id], 0, 0, MAX_LEVEL));
    refresh(s);
    s.bag = num(d.s.bag, 0, 0, s.capacity); s.bagValue = num(d.s.bagValue, 0, 0, 1e9);
    for (const a of AREAS) { s.unlocked[a.id] = a.price === 0 || d.s.unlocked?.[a.id] === true; s.cleared[a.id] = d.s.cleared?.[a.id] === true; s.rounds[a.id] = Math.floor(num(d.s.rounds?.[a.id], 0, 0, LUSH_MAX)); }
    s.totalEarned = Math.max(s.money, num(d.s.totalEarned, 0, 0, 1e12)); s.totalCut = num(d.s.totalCut, 0, 0, 1e12);
    const w = d.s.town, whole = (v: unknown) => Math.floor(num(v, 0, 0, 1e9));
    if (w && typeof w === 'object') { s.town.runs = whole(w.runs); s.town.fares = whole(w.fares); s.town.happy = Math.min(s.town.fares * 5, whole(w.happy)); for (const f of FISH) { const n = whole(w.fish?.[f.id]); if (n) s.town.fish[f.id] = n; } for (const q of SHELLS) { const n = whole(w.shells?.[q.id]); if (n) (s.town.shells ??= {})[q.id] = n; } if (Array.isArray(w.stars)) s.town.stars = [...new Set(w.stars)].filter(i => Number.isInteger(i) && i >= 0 && i < STARS.length); }
    s.wardrobe = parseWardrobe(d.s.wardrobe); s.book = parseBook(d.s.book); s.bank = parseBank(d.s.bank); s.police = parseRecord(d.s.police); s.gear = parseGear(d.s.gear, s.town);
    s.home = parseHomes(d.s.home);
    s.garage = parseGarage(d.s.garage, (x, z) => firmSpot(x, z) && (ISLAND.on || Math.abs(x) < 73 && z > -205));
    const gift = giveFirst(s.garage, SHOWROOM.spawn), p = Array.isArray(d.pos) ? d.pos : [], edge = ISLAND.on ? [2300, -1400, 1900] : [73, -205, 56];
    return { v: 1, s, mask: d.mask, carry: d.carry, ...(readHour(d.hour) !== null && { hour: d.hour }), pos: [num(p[0], NaN, -edge[0], edge[0]), num(p[1], NaN, edge[1], edge[2]), num(p[2], 0, -1e4, 1e4)], ...(gift && { gift }) };
  } catch { return null; }
}
