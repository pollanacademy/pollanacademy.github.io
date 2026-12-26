/** Square planting holes in the paving, one round the foot of every palm and tree that grows out of it. */
import { BEDS, BIG_TREE, KERB, PALMS, TOWN_TREES } from '../core/town.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { SHADE } from './shade.ts';

export interface Pit { x: number; z: number; r: number }
const bedded = (x: number, z: number) => BEDS.some(b => Math.abs(x - b.x) < b.hx && Math.abs(z - b.z) < b.hz);
export const PITS: readonly Pit[] = [
  ...PALMS.filter(p => p.z > -143 && !bedded(p.x, p.z)).map(p => ({ x: p.x, z: p.z, r: 0.5 })),
  ...TOWN_TREES.filter(t => t.z < -70 && (t.x !== BIG_TREE.x || t.z !== BIG_TREE.z) && !bedded(t.x, t.z)).map(t => ({ x: t.x, z: t.z, r: 0.7 })),
  ...SHADE.filter(t => !bedded(t.x, t.z)).map(t => ({ x: t.x, z: t.z, r: 0.6 })),
];
export function pits(k: Kit) {
  for (const { x, z, r } of PITS) {
    k.mat(L.dirt, 0xe0cfb8, { weather: 0 }).box(2 * r, 0.03, 2 * r, x, KERB + 0.004, z, { b: 0, g: 'x' }); k.mat(L.stone, 0xcfc4b0, { weather: 5 });
    for (const s of [-1, 1]) { k.box(2 * r + 0.2, 0.09, 0.1, x, KERB + 0.01, z + s * (r + 0.05), { b: 0 }); k.box(0.1, 0.09, 2 * r, x + s * (r + 0.05), KERB + 0.01, z, { b: 0 }); }
  }
}
