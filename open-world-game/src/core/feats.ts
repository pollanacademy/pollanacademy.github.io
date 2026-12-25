/** Lifetime achievements: things done over months, each paid once in stamps, never in coins. The longest also give a title to go by. Rules only, no drawing. */
import { HOMES, PIECES } from '../home/home.ts';
import { groupOf, isVehicle } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { FISH, STARS } from './jobs.ts';
import { HIGHEST, doneOf, playerLevel } from './levels.ts';
import type { GameState } from './types.ts';

/** Counted from the day the achievements came, because nothing else in the save remembers them. walk and ride in metres, rest in seconds, placed: the most furniture that ever stood at home at once. */
export const LIFE = ['quick', 'perfect', 'kilo', 'walk', 'ride', 'greet', 'rest', 'small', 'week', 'placed'] as const;
export type Life = (typeof LIFE)[number];
/** The others are read from what the player has. heavy: heaviest catch in kilograms; car: cars of any sort; paint: colours had for stamps; pieces: different furniture. */
export type Measure = Life | 'runs' | 'fares' | 'level' | 'fish' | 'heavy' | 'legend' | 'star' | 'bikes' | 'car' | 'sport' | 'paint' | 'home' | 'pieces';
export type FeatKind = 'work' | 'sea' | 'town' | 'vehicles' | 'home';
export const FEAT_KINDS: readonly FeatKind[] = ['work', 'sea', 'town', 'vehicles', 'home'];
export type TitleId = 'post' | 'driver' | 'legend' | 'sea' | 'tale' | 'stars' | 'friend' | 'road' | 'house';
/** `id` stays the same for good: it is what a save remembers. */
export interface Feat { id: string; kind: FeatKind; of: Measure; at: number; stamps: number; title?: TitleId }

const TALES = FISH.filter(f => f.tier === 4), f = (kind: FeatKind, of: Measure, ...steps: [number, number, TitleId?][]): Feat[] => steps.map(([at, stamps, title], i) => ({ id: `${of}${i + 1}`, kind, of, at, stamps, title }));
export const FEATS: readonly Feat[] = [
  ...f('work', 'runs', [10, 2], [300, 4], [2000, 8], [6000, 20, 'post']), ...f('work', 'quick', [1000, 8]), ...f('work', 'fares', [25, 2], [500, 6], [3000, 20, 'driver']), ...f('work', 'perfect', [1000, 12]), ...f('work', 'level', [75, 10], [HIGHEST, 40, 'legend']),
  ...f('sea', 'fish', [50, 2], [1000, 5], [6000, 12], [15000, 20, 'sea']), ...f('sea', 'kilo', [5000, 12]), ...f('sea', 'heavy', [20, 4], [100, 15]), ...f('sea', 'legend', [1, 10], [TALES.length, 30, 'tale']),
  ...f('town', 'star', [5, 2], [STARS.length, 10, 'stars']), ...f('town', 'walk', [10_000, 3], [300_000, 12]), ...f('town', 'greet', [100, 3], [1500, 15, 'friend']), ...f('town', 'rest', [3600, 6]), ...f('town', 'small', [30, 4], [500, 15]), ...f('town', 'week', [4, 4], [40, 20]),
  ...f('vehicles', 'ride', [50_000, 3], [500_000, 10], [2_000_000, 25, 'road']), ...f('vehicles', 'bikes', [3, 5]), ...f('vehicles', 'car', [1, 8]), ...f('vehicles', 'sport', [1, 15]), ...f('vehicles', 'paint', [4, 8]),
  ...f('home', 'home', [1, 6], ...(HOMES.length > 1 ? [[2, 15]] as [number, number][] : [])), ...f('home', 'placed', [10, 4], [25, 8]), ...f('home', 'pieces', [PIECES.length, 25, 'house']),
];
export const featOf = (id: string): Feat | undefined => FEATS.find(q => q.id === id);
export const FEAT_STAMPS = FEATS.reduce((a, q) => a + q.stamps, 0);
/** Only what this version of the game can give: `sale` are the vehicles in the shop. */
export function featsFor(sale: readonly string[]): readonly Feat[] { const n = (...g: string[]) => sale.filter(id => g.includes(groupOf(id as VehicleId))).length; return FEATS.filter(q => (q.of === 'bikes' ? n('bike') >= q.at : q.of === 'car' ? n('car', 'sport') > 0 : q.of === 'sport' ? n('sport') > 0 : true)); }

const LIVE = new Set<string>(LIFE);
export function reached(s: GameState, of: Measure): number {
  if (LIVE.has(of)) return s.book.life[of as Life] ?? 0; const t = s.town, own = (...g: string[]) => s.garage.owned.filter(o => isVehicle(o.id) && g.includes(groupOf(o.id))).length;
  switch (of) {
    case 'runs': return t.runs; case 'fares': return t.fares; case 'level': return playerLevel(t); case 'fish': return doneOf(t, 'fish') - (t.fish.sandal ?? 0); case 'heavy': return Math.max(0, ...Object.values(s.book.best));
    case 'legend': return TALES.filter(q => t.fish[q.id]).length; case 'star': return t.stars.length; case 'bikes': return own('bike'); case 'car': return own('car', 'sport'); case 'sport': return own('sport');
    case 'paint': return s.garage.paints?.length ?? 0; case 'home': return s.home.owned.length;
    default: return PIECES.filter(q => (s.home.store[q.id] ?? 0) > 0 || s.home.pieces.some(x => x.id === q.id)).length;
  }
}
export const featDone = (s: GameState, q: Feat) => reached(s, q.of) >= q.at;
/** Titles the player has collected, in the order of the list. */
export const titlesOf = (s: GameState): Feat[] => FEATS.filter(q => q.title && s.book.marks.includes(`feat:${q.id}`));
export const titleNow = (s: GameState): TitleId | null => titlesOf(s).find(q => q.id === s.book.title)?.title ?? null;
/** Go by this title, or by none. */
export function goBy(s: GameState, id: string | null): boolean { if (id === null) { delete s.book.title; return true; } if (!titlesOf(s).some(q => q.id === id)) return false; s.book.title = id; return true; }
