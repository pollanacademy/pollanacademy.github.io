/** The notebook: missions, the three collections and what stamps buy. Rules only, no drawing. Stamps are earned by playing and in no other way. */
import { limitedPaint, LIMITED_PAINTS } from '../vehicles/limited.ts';
import { groupOf, isVehicle, ownedOf } from '../vehicles/garage.ts';
import { colourKey, LIMITED_COLOURS } from '../people/limited.ts';
import { owns, wear } from '../people/wardrobe.ts';
import { FISH, type Catch, type FishId } from './jobs.ts';
import { featDone, featOf, FEATS, LIFE, type Feat, type Life } from './feats.ts';
import { count, dayGift, dayOf, isDone, newMissions, open, parseMissions, weekGift, TASKS, type Able, type Count, type Gift, type Mission, type MissionSave } from './missions.ts';
import { lacks, type GearId } from './gear.ts';
import type { GameState } from './types.ts';

/** `best`: heaviest catch of each kind in kilograms. `marks`: milestones and achievements collected, as 'fish:8' and 'feat:walk1'. `life`: lifetime counts. `title`: the achievement whose title the player goes by. */
export interface BookSave { missions: MissionSave; stamps: number; best: Partial<Record<FishId, number>>; marks: string[]; life: Partial<Record<Life, number>>; title?: string }
export const newBook = (): BookSave => ({ missions: newMissions(), stamps: 0, best: {}, marks: [], life: {} });

export type Shelf = 'fish' | 'vehicles' | 'clothes';
export interface Mark extends Gift { at: number }
const m = (at: number, coins: number, stamps: number): Mark => ({ at, coins, stamps });
/** So many different things, and what the book gives for it, once. */
export const MARKS: Record<Shelf, readonly Mark[]> = {
  fish: [m(8, 300, 5), m(12, 800, 10), m(14, 2000, 15), m(16, 4000, 25), m(18, 9000, 50)],
  // everybody starts with the bicycle, so the first page is for the first one bought
  vehicles: [m(2, 200, 5), m(3, 1500, 10), m(5, 4000, 15), m(8, 10000, 30), m(12, 18000, 50)],
  clothes: [m(3, 300, 5), m(8, 1000, 10), m(14, 2500, 15), m(20, 5000, 30)],
};
export const SHELVES = Object.keys(MARKS) as Shelf[];
/** How many different things the player has on a shelf of the book. */
export function have(s: GameState, shelf: Shelf): number {
  return shelf === 'fish' ? FISH.filter(f => s.town.fish[f.id]).length : shelf === 'vehicles' ? s.garage.owned.filter(o => isVehicle(o.id)).length : s.wardrobe.owned.filter(k => k.split(':').length === 2).length;
}
export const ableOf = (s: GameState): Able => ({ bike: s.garage.owned.some(o => isVehicle(o.id) && groupOf(o.id) === 'bike'), wheels: s.garage.owned.some(o => isVehicle(o.id)), town: s.town, rod: s.gear.own.includes('rod'), helmet: s.gear.own.includes('helmet') });
/** What has to be bought before this task can be done, or null. */
export const gearFor = (s: GameState, id: Count): GearId | null => (TASKS[id].kind === 'sea' ? lacks(s.gear, 'fish') : TASKS[id].needs === 'bike' ? lacks(s.gear, 'taxi') : null)

/** Something to collect: 'day:0' to 'day:2', 'week', 'due' for what an earlier day left, a milestone such as 'fish:8', or an achievement such as 'feat:walk1'. */
export function giftOf(s: GameState, key: string): Gift | null {
  const b = s.book, q = b.missions, [kind, n] = key.split(':');
  if (key === 'due') return q.due.coins || q.due.stamps ? { ...q.due } : null;
  if (key === 'week') return q.week && !q.week.got && isDone(q.week, true) ? weekGift(s.town) : null;
  if (kind === 'day') { const x = q.day[+n]; return x && !x.got && isDone(x) ? dayGift(q, s.town, x) : null; }
  if (kind === 'feat') { const x = featOf(n); return x && !b.marks.includes(key) && featDone(s, x) ? { coins: 0, stamps: x.stamps } : null; }
  if (!Object.hasOwn(MARKS, kind)) return null; const k = MARKS[kind as Shelf].find(x => String(x.at) === n);
  return k && !b.marks.includes(key) && have(s, kind as Shelf) >= k.at ? { coins: k.coins, stamps: k.stamps } : null;
}
/** Everything waiting to be collected. */
export function waiting(s: GameState): string[] { return ['due', 'day:0', 'day:1', 'day:2', 'week', ...SHELVES.flatMap(k => MARKS[k].map(x => `${k}:${x.at}`)), ...FEATS.map(q => `feat:${q.id}`)].filter(k => giftOf(s, k)); }
export function claim(s: GameState, key: string): Gift | null {
  const g = giftOf(s, key); if (!g) return null; const b = s.book, q = b.missions;
  if (key === 'due') q.due = { coins: 0, stamps: 0 }; else if (key === 'week') q.week!.got = true; else if (key.startsWith('day:')) q.day[+key.slice(4)].got = true; else { b.marks.push(key); if (!b.title && featOf(key.slice(5))?.title && key.startsWith('feat:')) b.title = key.slice(5); }
  s.money += g.coins; s.totalEarned += g.coins; b.stamps += g.stamps; return g;
}

/** `ok`, or why not. `first`: the vehicle or the piece of clothing itself is needed first. */
export type StampDeal = 'ok' | 'missing' | 'owned' | 'first' | 'stamps';
/** 'paint:vario160:tem-hoanghon' or 'colour:top:tee:hoanghon'. */
export function canStamp(s: GameState, key: string): StampDeal {
  const [kind, a, b, c] = key.split(':'), p = kind === 'paint' ? limitedPaint(a, b) : undefined, q = kind === 'colour' ? LIMITED_COLOURS.find(x => colourKey(x) === `${a}:${b}:${c}`) : undefined;
  if (p) return s.garage.paints?.includes(`${a}:${b}`) ? 'owned' : !ownedOf(s.garage, p.vehicle) ? 'first' : s.book.stamps < p.stamps ? 'stamps' : 'ok';
  if (q) return s.wardrobe.owned.includes(colourKey(q)) ? 'owned' : !owns(s.wardrobe, q.slot, q.item) ? 'first' : s.book.stamps < q.stamps ? 'stamps' : 'ok';
  return 'missing';
}
/** Pays the stamps and puts the colour on at once; this first coat is free. */
export function stamp(s: GameState, key: string): StampDeal {
  const r = canStamp(s, key); if (r !== 'ok') return r; const [kind, a, b] = key.split(':'), rest = key.slice(kind.length + 1);
  if (kind === 'paint') { const p = limitedPaint(a, b)!; s.book.stamps -= p.stamps; s.garage.paints = [...(s.garage.paints ?? []), rest]; ownedOf(s.garage, p.vehicle)!.paint = p.id; }
  else { const q = LIMITED_COLOURS.find(x => colourKey(x) === rest)!; s.book.stamps -= q.stamps; s.wardrobe.owned.push(rest); wear(s.wardrobe, q.slot, q.item, q.hex); }
  return r;
}
export const STAMPS_IN_ALL = [...LIMITED_PAINTS, ...LIMITED_COLOURS].reduce((a, q) => a + q.stamps, 0);

/** Watches what the player does and writes it down. `today` can be replaced by a test. */
export class Book {
  private state: () => GameState; private today: () => number; private wait = 0; private met = new Map<number, number>(); private t = 0; private look = 0; private told = new Set<string>(); private of: GameState | null = null;
  /** A mission was just finished. */ onDone: (m: Mission, week: boolean) => void = () => {};
  /** An achievement was just reached. */ onFeat: (q: Feat) => void = () => {};
  constructor(state: () => GameState, today: () => number = () => dayOf(new Date())) { this.state = state; this.today = today; }
  /** Look at the calendar. True if new missions came. */
  open(): boolean { const s = this.state(); this.wait = 20; return open(s.book.missions, this.today(), ableOf(s)); }
  /** Every frame of play. Metres walked and ridden, seconds on a bench. */
  tick(dt: number, walked: number, ridden: number, rested: number): void { this.t += dt; if ((this.wait -= dt) <= 0) this.open(); this.add('walk', walked); this.add('ride', ridden); this.add('rest', rested); if ((this.look -= dt) <= 0) this.feats(); }
  /** What was reached before the game was opened is not news. */
  private feats(): void {
    const s = this.state(), fresh = this.of !== s; this.look = 1.5; if (fresh) { this.of = s; this.told.clear(); } if (s.home.pieces.length > (s.book.life.placed ?? 0)) s.book.life.placed = s.home.pieces.length;
    for (const q of FEATS) if (!this.told.has(q.id) && featDone(s, q)) { this.told.add(q.id); if (!fresh && !s.book.marks.includes(`feat:${q.id}`)) this.onFeat(q); }
  }
  private live(id: Life, n: number): void { const l = this.state().book.life; l[id] = (l[id] ?? 0) + n; }
  add(id: Count, n = 1): void {
    if (!(n > 0)) return; if (id === 'quick' || id === 'kilo' || id === 'walk' || id === 'ride' || id === 'greet' || id === 'rest') this.live(id, n);
    for (const d of count(this.state().book.missions, id, n)) { this.live(d.week ? 'week' : 'small', 1); this.onDone(d.mission, d.week); }
  }
  /** `pay` holds the tip, as Jobs.hand gives it. Quick is with half of the most it could have been. */
  parcel(r: { pay: number; tip: number }): void { this.add('parcel'); this.add('tips', r.tip); if (r.tip >= (r.pay - r.tip) * 0.3) this.add('quick'); }
  fare(p: { tip: number; stars: number }): void { if (p.stars === 5) this.live('perfect', 1); this.add('fare'); this.add('tips', p.tip); this.add('smiles', p.stars); }
  /** Notes the weight, and marks the catch if it is the heaviest of its kind so far. */
  weigh(c: Catch): void { const best = this.state().book.best, was = best[c.id] ?? 0; if (c.kg > was) { best[c.id] = c.kg; c.record = was > 0; } }
  caught(c: Catch): void {
    if (c.id === 'sandal') return;
    this.add('fish'); this.add('kilo', c.kg); if (c.kg >= 1) this.add('big'); if (c.id === 'scad' || c.id === 'sardine' || c.id === 'mullet' || c.id === 'crab' || c.id === 'squid') this.add(c.id);
  }
  starfish(): void { this.add('star'); }
  /** Townspeople who saw a gesture. The same one counts again after a minute and a half. */
  greet(who: readonly number[]): void { let n = 0; for (const i of who) if (this.t - (this.met.get(i) ?? -1e9) > 90) { this.met.set(i, this.t); n++; } this.add('greet', n); }
}

/** Read a saved notebook defensively. Saves from before there was one start with an empty page; what the player has caught and bought is counted all the same. */
export function parseBook(v: unknown): BookSave {
  const b = newBook(); if (!v || typeof v !== 'object') return b; const o = v as Record<string, unknown>;
  b.missions = parseMissions(o.missions); if (typeof o.stamps === 'number' && Number.isFinite(o.stamps)) b.stamps = Math.min(1e6, Math.max(0, Math.floor(o.stamps)));
  const best = (o.best && typeof o.best === 'object' ? o.best : {}) as Record<string, unknown>; for (const f of FISH) { const kg = Object.hasOwn(best, f.id) ? best[f.id] : 0; if (typeof kg === 'number' && kg >= f.kg[0] && kg <= f.kg[1]) b.best[f.id] = kg; }
  if (Array.isArray(o.marks)) for (const k of SHELVES) for (const x of MARKS[k]) if ((o.marks as unknown[]).includes(`${k}:${x.at}`)) b.marks.push(`${k}:${x.at}`);
  if (Array.isArray(o.marks)) for (const q of FEATS) if ((o.marks as unknown[]).includes(`feat:${q.id}`)) b.marks.push(`feat:${q.id}`);
  const life = (o.life && typeof o.life === 'object' ? o.life : {}) as Record<string, unknown>; for (const k of LIFE) { const n = Object.hasOwn(life, k) ? life[k] : 0; if (typeof n === 'number' && Number.isFinite(n) && n > 0) b.life[k] = Math.min(1e9, n); }
  if (typeof o.title === 'string' && featOf(o.title)?.title && b.marks.includes(`feat:${o.title}`)) b.title = o.title;
  return b;
}
