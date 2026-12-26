/** The quarters that are finished. Data only: the city's batches, the traffic, the map and the tests read it too. */
import type { Collider } from '../core/collide.ts';
import { ISLAND } from '../core/config.ts';
import { along } from '../island/plan.ts';
import { rowColliders } from '../city/rows.ts';
import { roadOf } from './grid.ts';
import type { Quarter } from './quarter.ts';
import { NORTH } from './north.ts';
import { DOCKS } from './docks.ts';
import { SOUTH } from './south.ts';
import { WEST } from './west.ts';

export const QUARTERS: readonly Quarter[] = ISLAND.on ? [WEST, NORTH, SOUTH, DOCKS] : [];
/** Streets with a name plate, and the ward below it. */
export const WARDS: Record<string, string> = Object.fromEntries(QUARTERS.flatMap(q => q.g.ways.filter(w => w.half > 3).map(w => [w.vi, q.g.ward])));
/** Metres onto the asphalt or the lane where a place lies in the frame of a quarter, below 0 beside it; undefined elsewhere. */
export function asphaltIn(x: number, z: number): number | undefined { for (const { g } of QUARTERS) { if (Math.abs(x - g.l.x) > 340 || Math.abs(z - g.l.z) > 340) continue; const { u, v } = g.own2(x, z), m = g.own; if (u > m.u0 && u < m.u1 && v > m.v0 && v < m.v1) return g.kerb(u, v); } return undefined; }
/** The pavement before the fronts, `off` metres from them, for whoever walks there: along every street, and along the roads of the island where a quarter has houses. */
export const fronts = (off: number) => QUARTERS.flatMap(({ g }) => [
  ...g.ways.filter(w => w.half > 3).flatMap(w => [1, -1].map(e => ({ g, length: w.b - w.a, at: (s: number) => { const o = w.at + e * (w.half + g.walk - off), U = w.axis === 'u', p = U ? g.out(w.a + s, o) : g.out(o, w.a + s), n = U ? g.out(w.a + s, o + e) : g.out(o + e, w.a + s); return { x: p.x, z: p.z, nx: n.x - p.x, nz: n.z - p.z }; } }))),
  ...g.parts.flatMap(p => 'road' in p ? [1, -1].map(e => ({ g, length: p.s1 - p.s0, at: (s: number) => { const q = along(roadOf(p.road), p.s0 + s, 0), o = e * (q.half + 3.6 - off); return { x: q.x - q.dz * o, z: q.z + q.dx * o, nx: -q.dz * e, nz: q.dx * e }; } })) : []),
]);
/** All that is solid there. */
export const quarterSolid = (): Collider[] => QUARTERS.flatMap(q => [...q.houses.flatMap((h, i) => rowColliders(h, q.rows[i])), ...q.all()]);
