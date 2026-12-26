/** Where the townspeople leave their motorbikes and bicycles. Data only, so that the game, the paths and the tests all see the same ones. */
import type { Collider } from '../core/collide.ts';
import type { CycleId } from '../vehicles/cycles.ts';
import type { VehicleId } from '../vehicles/types.ts';

export interface Parked { id: VehicleId | CycleId; /** number in the list of its paints */ paint: number; x: number; z: number; yaw: number; /** a little more or less on its stand than the next one */ lean: number; /** in a shop window, where nobody walks into it */ inside?: true }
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
/** Bicycles, one by one: which, number of its paint, where, turned how. The last two are in the window of the bicycle shop. */
const PEDALS: [id: CycleId, paint: number, x: number, z: number, yaw: number][] = [
  // the two ends of the square and lantern street
  ['bicycle', 1, -16.4, -78.3, -1.67], ['phuonghoang', 0, 16.4, -78.3, -1.47], ['bicycle', 0, -31.1, -94.45, 0.12],
  // for sale at the kerb of the bicycle shop
  ['coreline', 0, 43.55, -94.1, -0.22], ['bicycle', 6, 44.3, -94.1, -0.22], ['phuonghoang', 2, 45.05, -94.1, -0.22],
  ['bicycle', 2, 45.15, -96.35, -0.32], ['coreline', 1, 47.85, -96.35, -0.32],
];
PEDALS.forEach(([id, paint, x, z, yaw], i) => PARKED.push({ id, paint, x, z, yaw, lean: (rnd(i + 60) - 0.5) * 0.02, ...(i > 5 ? { inside: true as const } : {}) }));
export const parkedColliders = (): Collider[] => PARKED.filter(p => !p.inside).map(p => { const h = PEDALS.some(q => q[0] === p.id) ? SLIM : HALF; return { t: 'b', x: p.x, z: p.z, hx: h.x, hz: h.z, rot: p.yaw, top: TOP }; });
