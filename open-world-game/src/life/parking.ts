/** Where the townspeople leave their motorbikes. Data only, so that the game, the paths and the tests all see the same ones. */
import type { Collider } from '../core/collide.ts';
import { BIKES } from '../city/lots.ts';
import { unfold } from '../city/squeeze.ts';
import { ISLAND } from '../core/config.ts';
import { FARE, SCHOOL_FARE } from './scenes.ts';
import type { VehicleId } from '../vehicles/types.ts';

export interface Parked { id: VehicleId; /** number in the list of its paints */ paint: number; x: number; z: number; yaw: number; /** a little more or less on its stand than the next one */ lean: number }
const { PI } = Math, TOP = 1.2, HALF = { x: 0.34, z: 0.92 };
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
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export const PARKED: Parked[] = [];
const times = new Map<VehicleId, number>();
for (const [x, z, many, yaw] of ROWS) for (let i = 0; i < many; i++) {
  const k = PARKED.length, id = RIDDEN[(k * 3 + (k >> 3)) % RIDDEN.length], n = times.get(id) ?? 0, s = rnd(k) - 0.5, t = rnd(k + 90) - 0.5;
  times.set(id, n + 1); PARKED.push({ id, paint: n * 2 + (n >> 2), x: x + (i - (many - 1) / 2) * 0.84 + s * 0.06, z: z + t * 0.16, yaw: yaw + s * 0.16, lean: t * 0.03 });
}
// on the pavements of Pollan City, see src/city/furnish.ts
if (ISLAND.parts.includes('city')) for (const [x, z, yaw] of unfold(BIKES)) { const k = PARKED.length, id = RIDDEN[(k * 3 + (k >> 3)) % RIDDEN.length], n = times.get(id) ?? 0; times.set(id, n + 1); PARKED.push({ id, paint: n * 2 + (n >> 2), x, z, yaw, lean: (rnd(k + 90) - 0.5) * 0.03 }); }
export const parkedColliders = (): Collider[] => PARKED.map(p => ({ t: 'b', x: p.x, z: p.z, hx: HALF.x, hz: HALF.z, rot: p.yaw, top: TOP }));
