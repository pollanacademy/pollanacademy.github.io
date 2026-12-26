/** What the phone in the player's pocket can see and do. Implemented in src/core/game.ts, drawn in src/ui/phone. */
import type { Emote } from '../people/types.ts';
import type { Station } from '../audio/music.ts';
import { PLACES, READY } from '../island/plan.ts';
import { ISLAND } from './config.ts';
import { BUILDINGS, POST, SHOWROOM, TRAVEL, type PlaceId } from './town.ts';
import { HOMES, streetDoor } from '../home/home.ts';
import { FISH, door } from './jobs.ts';
import { bonus } from './levels.ts';
import type { Target } from './route.ts';
import type { GameState } from './types.ts';

/** What is on the phone. */
/** `friends` is shown only where one can play with friends. */
export const APPS = ['map', 'friends', 'bank', 'jobs', 'book', 'garage', 'camera', 'music', 'moves', 'settings'] as const;
export type App = (typeof APPS)[number];

export interface PhoneLink {
  /** Where the player is and which way they face; in a home, its street door. */
  at(): { x: number; z: number; face: number };
  riding(): boolean;
  /** Where the job in hand leads, or null without one. */
  job(): Target | null;
  /** The camera: opens and closes the view, turns it by radians, zooms (1 to 4), looks back at oneself, strikes a pose, and takes the picture. */
  photo(on: boolean): void; aim(dx: number, dy: number): void; zoom(k: number): void; selfie(on: boolean): void; pose(e: Emote | null): void; shoot(): Promise<Blob | null>;
  /** The music in the player's ears; null is silence. */
  station: Station | null;
}
export type SpotKind = 'place' | 'shop' | 'home' | 'work' | 'food' | 'vehicle';
/** Somewhere worth going, for the map. `name` is a shop sign; the others are named by the interface. */
export interface MapSpot { id: string; kind: SpotKind; x: number; z: number; name?: [string, string]; place?: PlaceId }
const FOOD = ['cafe', 'noodles', 'bakery', 'icecream', 'seafood', 'tea'];
const FIXED: readonly MapSpot[] = [
  { id: 'post', kind: 'work', x: POST.x - 0.9, z: POST.z + 1.5 }, { id: 'showroom', kind: 'work', x: SHOWROOM.dealer.x, z: SHOWROOM.dealer.z, place: 'showroom' },
  ...([['plaza', 0, -85.6], ['lanternStreet', -40, -92], ['market', 41, -84.2], ['beach', -16, -152], ['pier', TRAVEL.pier.x, -199], ['courtyard', -43, -115]] as [PlaceId, number, number][]).map(([place, x, z]): MapSpot => ({ id: place, kind: 'place', x, z, place })),
  ...BUILDINGS.filter(b => b.sign?.[0]).map((b): MapSpot => ({ id: b.id, kind: FOOD.includes(b.trade) ? 'food' : 'shop', x: b.x, z: b.z + (b.face === 's' ? 1.5 : -1.5), name: b.sign! })),
];
/** Everything on the map now: places, shops, homes (`mine:` when they are the player's) and the vehicle left outside. */
export function spotsOf(s: Pick<GameState, 'home' | 'garage'>): MapSpot[] {
  const o = s.garage.out;
  return [...FIXED, ...(ISLAND.on ? PLACES.filter(p => p.id !== 'town' && READY.has(p.id)).map((p): MapSpot => ({ id: `isle:${p.id}`, kind: 'place', x: p.x, z: p.z, name: [p.vi, p.en] })) : []), ...HOMES.map((h): MapSpot => { const d = streetDoor(h); return { id: `${s.home.owned.includes(h.id) ? 'mine' : 'home'}:${h.id}`, kind: 'home', x: d.x, z: d.z }; }), ...(o ? [{ id: `vehicle:${o.id}`, kind: 'vehicle' as const, x: o.x, z: o.z }] : [])];
}

/** What a job pays at this level, from the shortest to the longest way, in coins; the tip comes on top. Reckoned from the same rules as the jobs themselves. */
export function payOf(job: 'parcel' | 'taxi' | 'fish', level: number): [number, number] {
  const b = bonus(level), r = (v: number) => Math.round(v * b);
  if (job === 'parcel') { const d = BUILDINGS.map((_, i) => door(i)).map(p => Math.hypot(p.x - POST.x, p.z - POST.z)).filter(m => m > 14); return [r(18 + Math.min(...d) * 0.7), r(18 + Math.max(...d) * 0.7)]; }
  if (job === 'taxi') return [r(14 + 55 * 0.36), r(14 + Math.min(90 + level * 8, 193) * 0.36)];
  const f = FISH.filter(x => x.id !== 'sandal').map(x => x.pay); return [r(Math.min(...f) * 0.85), r(Math.max(...f) * 1.35)];
}
