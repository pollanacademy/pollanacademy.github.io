/** What townspeople wear. Five cuts, any colours: the cut decides the mesh, the colours cost nothing. */
import { rng } from '../core/noise.ts';
import type { Look } from '../people/types.ts';

type Cut = Pick<Look, 'build' | 'hair' | 'top' | 'bottom' | 'shoes'>;
const cut = (build: Cut['build'], hair: Cut['hair'], top: Cut['top'], bottom: Cut['bottom'], shoes: Cut['shoes']): Cut => ({ build, hair, top, bottom, shoes });
/** Nobody has short hair with a tee: that is the player as they start out. */
export const CUTS: Cut[] = [
  cut('a', 'short', 'shirt', 'jeans', 'sneakers'), cut('b', 'long', 'tee', 'skirt', 'sandals'), cut('a', 'curly', 'tee', 'shorts', 'sneakers'), cut('b', 'bun', 'shirt', 'jeans', 'sandals'), cut('b', 'bob', 'tee', 'shorts', 'sneakers'),
];
const SKIN = [0xe3b48c, 0xd9a47c, 0xc98f66, 0xb87d55, 0x9c6844], HAIR = [0x14100e, 0x1d1613, 0x2b1d15, 0x3d281a, 0x8d8780];
const TOP = [0xb8483a, 0x2f7f78, 0xe0a33a, 0x35566f, 0xd98c9a, 0x6f8f5a, 0xf0d98a, 0x7a4a6a, 0x9dbfd2], LOW = [0x2a2f38, 0x8a7a62, 0x4a5a48, 0x6a4a3a, 0xd9cdb8], SHOE = [0xf1efe9, 0x2a2826, 0x7a5a3e, 0xb04a3a];
/** The same number always gives the same clothes; neighbours share neither cut nor colours, and the first thirty have no two alike. */
export function townLook(i: number): Look {
  const r = rng(i * 13 + 5), pick = (a: number[]) => a[Math.floor(r() * a.length)], grey = r() < 0.16;
  return { ...CUTS[i % CUTS.length], skin: pick(SKIN), hairColor: grey ? HAIR[4] : HAIR[Math.floor(r() * 4)], topColor: TOP[(i * 4 + Math.floor(i / 9)) % TOP.length], bottomColor: LOW[(i * 2 + Math.floor(i / 5)) % LOW.length], shoeColor: pick(SHOE) };
}
