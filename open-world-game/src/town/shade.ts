/** Street trees of a southern town: tall sao along the pavements, and phượng, which flower red over the square. Where they stand; src/env/trees.ts draws them. */
import type { Collider } from '../core/collide.ts';

export interface Shade { kind: 'phượng' | 'sao'; x: number; z: number; height: number; trunk: number; seed: number }
const S: Shade[] = [], put = (kind: Shade['kind'], x: number, z: number, height: number, trunk = kind === 'sao' ? 0.3 : 0.34) => S.push({ kind, x, z, height, trunk, seed: S.length * 5 + 3 });
// the square: one flame tree over the pavement coffee, two trees in the beds that frame the way in, two by the side streets
put('phượng', -8.7, -87, 7.8); put('sao', -17.9, -81.2, 11.6, 0.25); put('sao', 17.9, -81.2, 10.9, 0.25); put('sao', 17.4, -95.6, 10.8); put('phượng', -17.3, -96.7, 7.2);
// along Palm Road, before the backs of the houses and the market
for (const [x, h] of [[-22.2, 7.4], [-31, 10.8], [-39.8, 11.6], [-48.4, 7.8], [-57, 11], [22.4, 7.6], [30.8, 11.4], [39, 10.6], [48.6, 7.7], [57.4, 11.2]] as const) put(h < 8 ? 'phượng' : 'sao', x, -77.15, h);
export const SHADE: readonly Shade[] = S;
export const shadeColliders = (): Collider[] => SHADE.map(t => ({ t: 'c', x: t.x, z: t.z, r: t.trunk * 1.15 }));
