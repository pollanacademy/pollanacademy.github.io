/** Who stands behind the carts and stalls. Nothing is sold by nobody: every one of them has its seller, on every level of detail. There are far more places than people for them, so those nearest to the player are staffed. No graphics. */
import { ITEMS, STALLS, TACKLE } from '../core/town.ts';
import { ISLAND } from '../core/config.ts';
import { SERVING, SNACKS, type Extra } from './scenes.ts';
import { FRUIT_CART, type Ware } from './talk.ts';

const PI = Math.PI, ROLES = ['aunt', 'keeper', 'keeper', 'aunt'] as const;
/** The number tells one from another: it picks who it is. */
export interface Seller extends Extra { n: number }
let count = 0;
/** (u, v) in the frame of a cart or stall at x, z whose front looks along (sin rot, cos rot); `turn` away from looking to the front. */
export function seller(x: number, z: number, rot: number, u: number, v: number, sells?: Ware, turn = 0): Seller {
  const s = Math.sin(rot), c = Math.cos(rot), n = count++; return { does: 'serve', role: ROLES[n % 4], x: x + u * c + v * s, z: z - u * s + v * c, yaw: Math.atan2(Math.sin(rot + PI + turn), Math.cos(rot + PI + turn)), scene: -1, n, sells };
}
/** x, z and turn of what stands in the old quarter: carts, then the stalls of the hall. Worked out by town/oldquarter.ts; tests/sellers.test.ts compares. */
const QUARTER: [number, number, number, Ware | undefined][] = [
  [749.12, -203.27, -0.39, undefined], [753.1, -201.65, -0.39, undefined], [757.08, -200.03, -0.39, undefined], [761.07, -198.41, -0.39, undefined], [765.05, -196.79, -0.39, undefined],
  [747.61, -199.57, -0.39, 'fruit'], [751.59, -197.95, -0.39, 'fruit'], [755.58, -196.33, -0.39, undefined], [759.56, -194.71, -0.39, undefined], [763.54, -193.09, -0.39, undefined],
  [745.09, -193.36, -3.53, undefined], [749.07, -191.74, -3.53, 'fruit'], [753.05, -190.12, -3.53, undefined], [757.03, -188.5, -3.53, undefined], [761.02, -186.88, -3.53, undefined],
  [743.58, -189.65, -3.53, undefined], [747.56, -188.03, -3.53, undefined], [751.54, -186.41, -3.53, 'fruit'], [755.53, -184.79, -3.53, undefined], [759.51, -183.17, -3.53, undefined],
  [749.92, -210.56, -1.61, 'fruit'], [739.07, -183.88, -2.31, undefined], [744.63, -182.16, -3.53, undefined],
];
/** Fruit stands by the roads of the island, see island/stops.ts. */
const ROADSIDE: [number, number, number][] = [
  [311.35, 600.79, 2.74], [-125.52, 571.03, -3.04], [-1428.3, 336.33, -0.72], [983.09, -313.77, 1.06], [1423.84, -751.34, -2.48],
  [-1665.41, 499.25, 1.76], [-1701.27, 255.84, 1.61], [-459.5, -304.29, -0.67], [-850.4, -519.9, -0.52], [-1786.19, -312.07, -1.81],
  [-1795.79, -96.54, -1.36], [-46.42, 99.77, -0.38], [-1222.88, -241.01, 0.88], [1474.5, 194.86, 1.55], [-1402.34, 859.47, 0.9],
  [-1148.67, 791.15, -2.52], [-812.77, 925.12, 3.05], [782.62, -317.64, -1.97],
];
/** Hammock shops and tyre menders by the same roads: behind the counter, and among the tools. */
const RESTS: [number, number, number][] = [
  [1092.15, 770.58, 0.39], [92.94, 566.5, 3.08], [-1234.44, 416.87, -2.77], [1252.09, -614.56, -2.44], [-245.45, 1.68, -2.57], [1477.2, -25.01, 1.57], [826.7, 622.29, -1.57],
], MENDERS: [number, number, number][] = [
  [476.11, 740.99, 2.47], [1794.77, -985.39, 0.24], [-709.54, 1484.3, -3.11], [265.47, -206.1, -2.41], [11.91, 427.16, 2.25], [1475.25, 415.06, 1.6],
];
const town = (): Seller[] => [
  ...ITEMS.filter(i => i.kind === 'cart').map(i => seller(i.x, i.z, i.rot, 0, -1.2, i.c === FRUIT_CART ? 'fruit' : undefined)), ...STALLS.map(s => seller(s.x, s.z, s.z < -84 ? PI : 0, 0.2, -1.3, s.goods === 'fruit' ? 'fruit' : undefined)),
  seller(-9.9, -89.3, 2.75, 0, -0.85, 'coffee'), seller(-6, -80.1, 0, 0.1, -0.95), seller(TACKLE.x, TACKLE.z, TACKLE.rot, 0.2, -1.05), seller(SNACKS.x, SNACKS.z, 0, 0, -0.75),
];
const island = (): Seller[] => [...QUARTER.map(([x, z, rot, sells], i) => seller(x, z, rot, 0.2, i >= 20 ? -1.2 : -1.15, sells)), ...ROADSIDE.map(([x, z, rot]) => seller(x, z, rot, 0.1, -2.95, 'fruit'))];
/** Those who are always at the same place. */
export const SELLERS: readonly Seller[] = [...town(), ...(ISLAND.on ? island() : []), ...SERVING.map(e => ({ ...e, always: undefined, scene: -1, n: count++ })),
  ...(ISLAND.on ? [...RESTS.map(([x, z, rot]) => seller(x, z, rot, 3.2, -5.95)), ...MENDERS.map(([x, z, rot]) => seller(x, z, rot, 0.35, -2.95))] : [])];

/** The city puts up its houses square by square, and with them who sells before their doors. */
const streets = new Set<readonly Seller[]>();
export function openStreet(l: readonly Seller[]): () => void { streets.add(l); return () => { streets.delete(l); }; }

/** Who is there now. */
export class Shift {
  /** Whom each figure plays, or null. */ readonly at: (Seller | null)[]; /** A figure takes a place, or leaves it (null). */ onPlace: (figure: number, s: Seller | null) => void = () => {};
  private beat = 0; private list: { s: Seller; d: number }[] = [];
  constructor(most: number) { this.at = Array.from({ length: most }, () => null); }
  /** Once in a while; the nearest within `reach` get somebody. */
  update(dt: number, x: number, z: number, reach: number): void {
    if ((this.beat -= dt) > 0) return; this.beat = 0.25; const L = this.list, at = this.at; L.length = 0;
    const look = (s: Seller) => { const on = at.includes(s), d = Math.hypot(s.x - x, s.z - z) - (on ? 4 : 0); if (d < reach) L.push({ s, d }); }; for (const s of SELLERS) if (Math.abs(s.x - x) < reach + 4) look(s); for (const l of streets) for (const s of l) if (Math.abs(s.x - x) < reach + 4) look(s);
    L.sort((a, b) => a.d - b.d); L.length = Math.min(L.length, at.length); for (let f = 0; f < at.length; f++) if (at[f] && !L.some(q => q.s === at[f])) { at[f] = null; this.onPlace(f, null); }
    for (const { s } of L) if (!at.includes(s)) { const f = at.indexOf(null); at[f] = s; this.onPlace(f, s); }
  }
}
