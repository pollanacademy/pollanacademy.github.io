/** Where the townspeople leave their motorbikes and bicycles. Data only, so that the game, the paths and the tests all see the same ones. */
import type { Collider } from '../core/collide.ts';
import { BIKES } from '../city/lots.ts';
import { unfold } from '../city/squeeze.ts';
import { ISLAND } from '../core/config.ts';
import { beachBikes } from '../coast/beach.ts';
import { open } from '../coast/open.ts';
import { airportBikes } from '../venues/airport.ts';
import { trackBikes } from '../venues/circuit.ts';
import { stadiumBikes } from '../venues/stadium.ts';
import { QUARTERS } from '../quarters/all.ts';
import { EXTRAS, FARE, SCHOOL_FARE, SNACKS } from './scenes.ts';
import { STANDS } from './stands.ts';
import type { VehicleId } from '../vehicles/types.ts';

export interface Parked { id: VehicleId; /** number in the list of its paints */ paint: number; x: number; z: number; yaw: number; /** a little more or less on its stand than the next one */ lean: number; /** in a shop window, where nobody walks into it */ inside?: true }
const { PI } = Math, TOP = 1.2, HALF = { x: 0.34, z: 0.92 }, SLIM = { x: 0.3, z: 0.88 };
/** Middle of a row of `n` along X, and which way the bikes point. */
const ROWS: [x: number, z: number, n: number, yaw: number][] = [
  // the square: café, phở, bakery and ice cream
  [-18.45, -106.55, 3, PI], [-11.5, -106.5, 3, PI], [11.7, -106.45, 4, PI],
  // market street and the kerb behind the market
  [27.1, -94.2, 4, 0], [48.85, -94.45, 2, 0.12], [57.6, -94.35, 2, 0], [27.6, -78.7, 4, PI], [44.2, -78.7, 5, PI], [33.9, -78.7, 3, PI],
  // lantern street
  [-48, -94.45, 2, 0], [-47.35, -89.6, 2, PI],
  // under the houses by the sea, and across the road from them
  [-9.84, -125.86, 2, 0], [51.45, -126.05, 2, 0], [-37.6, -138.05, 4, 0], [-20.4, -138.05, 4, 0], [20, -138.05, 4, 0], [43.8, -138.05, 4, 0],
  // villas
  [15.3, -65.05, 3, 0], [-22.9, -65.05, 2, 0.1],
  // the xe ôm by the gate, its driver on the saddle: see scenes.ts
  [FARE.x, FARE.z, 1, FARE.yaw],
  // the school street on the island: the driver's, then parents at the wall and guests of the shops
  ...(ISLAND.on ? [[SCHOOL_FARE.x, SCHOOL_FARE.z, 1, SCHOOL_FARE.yaw], [418.6, 227.1, 4, 0], [381.6, 228.95, 3, PI], [379.2, 241.1, 4, 0], [427.6, 241.1, 4, 0.1]] as [number, number, number, number][] : []),
];
/** What people here ride, by how often one sees it. */
const RIDDEN: VehicleId[] = ['wavealpha110', 'vision110', 'vario160', 'wavealpha110', 'exciter155', 'sirius', 'vision110', 'vario160'];
/** The same for the island, where there are more kinds. */
const ISLANDERS: VehicleId[] = ['wavealpha110', 'vision110', 'vario160', 'lead125', 'sirius', 'vision110', 'exciter155', 'janus', 'wavealpha110', 'sh160i', 'vario160'];
/** Bicycles, by how often one sees them. */
export const PEDALLED: VehicleId[] = ['bicycle', 'phuonghoang', 'bicycle', 'coreline'];
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export const PARKED: Parked[] = [];
const times = new Map<VehicleId, number>();
for (const [x, z, many, yaw] of ROWS) for (let i = 0; i < many; i++) {
  const k = PARKED.length, id = RIDDEN[(k * 3 + (k >> 3)) % RIDDEN.length], n = times.get(id) ?? 0, s = rnd(k) - 0.5, t = rnd(k + 90) - 0.5;
  times.set(id, n + 1); PARKED.push({ id, paint: n * 2 + (n >> 2), x: x + (i - (many - 1) / 2) * 0.84 + s * 0.06, z: z + t * 0.16, yaw: yaw + s * 0.16, lean: t * 0.03 });
}
/** What stands at a place of the island: 0 any motorbike, 1 the delivery service's, with its box in src/city/things.ts, 2 a bicycle. */
const stand = ([x, z, yaw, what]: readonly [number, number, number, number]) => { const k = PARKED.length, id = what === 1 ? 'vision110' : what === 2 ? PEDALLED[k % PEDALLED.length] : ISLANDERS[(k * 3 + (k >> 3)) % ISLANDERS.length], n = times.get(id) ?? 0; times.set(id, n + 1); PARKED.push({ id, paint: n * 2 + (n >> 2), x, z, yaw, lean: what === 1 ? 0 : (rnd(k + 90) - 0.5) * 0.03 }); };
if (ISLAND.on) unfold(STANDS).forEach(stand);
// on the pavements of Pollan City, see src/city/furnish.ts
if (ISLAND.parts.includes('city')) unfold(BIKES).forEach(stand);
// under the roof at the beach, see src/coast/beach.ts
if (open('beach')) beachBikes.forEach(b => stand([b.x, b.z, b.rot, 0]));
if (ISLAND.on) [...airportBikes, ...stadiumBikes, ...trackBikes, ...QUARTERS.flatMap(q => q.bikes)].forEach(b => stand([b.x, b.z, b.rot, 0]));
/** Bicycles of the town, one by one: which, number of its paint, where, turned how. The last two are in the window of the bicycle shop. */
const PEDALS: [id: VehicleId, paint: number, x: number, z: number, yaw: number][] = [
  // the two ends of the square and lantern street
  ['bicycle', 1, -16.4, -78.3, -1.67], ['phuonghoang', 0, 16.4, -78.3, -1.47], ['bicycle', 0, -31.1, -94.45, 0.12],
  // for sale at the kerb of the bicycle shop
  ['coreline', 0, 43.55, -94.1, -0.22], ['bicycle', 6, 44.3, -94.1, -0.22], ['phuonghoang', 2, 45.05, -94.1, -0.22],
  ['bicycle', 2, 45.15, -96.35, -0.32], ['coreline', 1, 47.85, -96.35, -0.32],
];
PEDALS.forEach(([id, paint, x, z, yaw], i) => PARKED.push({ id, paint, x, z, yaw, lean: (rnd(i + 60) - 0.5) * 0.02, ...(i > 5 ? { inside: true as const } : {}) }));
// at the top of Penguin Mountain, along the kerb of the terrace: see src/island/summit.ts
if (ISLAND.on) { const a = -8 * PI / 180, u = 8.3; for (const i of [0, 1, 2, 4, 5, 7, 8]) { const v = -1.72 + i * 0.95; stand([-1462 + u * Math.cos(a) + v * Math.sin(a), -536 - u * Math.sin(a) + v * Math.cos(a), PI / 2 + a, 0]); } }
export const parkedColliders = (): Collider[] => PARKED.filter(p => !p.inside).map(p => { const h = PEDALLED.includes(p.id) ? SLIM : HALF; return { t: 'b', x: p.x, z: p.z, hx: h.x, hz: h.z, rot: p.yaw, top: TOP }; });
/** The snack cart before the school and the bins of the street cleaners. */
export const wareColliders = (): Collider[] => [...EXTRAS.filter(e => e.does === 'sweep').map((e): Collider => ({ t: 'c', x: e.x + 1.5, z: e.z - 0.6, r: 0.5, top: 1.1 })), ...(ISLAND.on ? [{ t: 'b' as const, ...SNACKS, hx: 0.78, hz: 0.36, rot: 0 }] : [])];
