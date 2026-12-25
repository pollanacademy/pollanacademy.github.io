/** What townspeople wear. Eight cuts, any colours: the cuts decide the meshes, the colours cost nothing. */
import { rng } from '../core/noise.ts';
import type { Look } from '../people/types.ts';

type Cut = Pick<Look, 'build' | 'hair' | 'top' | 'bottom' | 'shoes' | 'hat'>;
const cut = (build: Cut['build'], hair: Cut['hair'], top: Cut['top'], bottom: Cut['bottom'], shoes: Cut['shoes'], hat?: Cut['hat']): Cut => ({ build, hair, top, bottom, shoes, hat });
/** All tops have a collar: they then share one head for each build, by far the slowest piece to make. It also means that nobody wears a tee, which is what the player starts in. */
export const CUTS: Cut[] = [
  cut('a', 'short', 'shirt', 'chinos', 'sneakers'), cut('b', 'long', 'linen', 'skirt', 'sandals'), cut('a', 'curly', 'polo', 'shorts', 'sneakers'), cut('b', 'bun', 'linen', 'wide', 'sandals', 'nonla'),
  cut('a', 'curtain', 'shirt', 'chinos', 'sneakers'), cut('b', 'bob', 'polo', 'shorts', 'sandals'), cut('a', 'short', 'polo', 'shorts', 'sneakers'), cut('b', 'ponytail', 'linen', 'wide', 'sandals'),
];
const SKIN = [0xe3b48c, 0xd9a47c, 0xc98f66, 0xb87d55, 0x9c6844], HAIR = [0x14100e, 0x1d1613, 0x2b1d15, 0x3d281a, 0x8d8780];
const TOP = [0xb8483a, 0x2f7f78, 0xe0a33a, 0x35566f, 0xd98c9a, 0x6f8f5a, 0xf0d98a, 0x7a4a6a, 0x9dbfd2], LOW = [0x2a2f38, 0x8a7a62, 0x4a5a48, 0x6a4a3a, 0xd9cdb8], SHOE = [0xf1efe9, 0x2a2826, 0x7a5a3e, 0xb04a3a];
/** The same number always gives the same clothes; neighbours share neither cut nor colours. Riders go without a hat, for the helmet. */
export function townLook(i: number, rides = false): Look {
  const r = rng(i * 13 + 5), pick = (a: number[]) => a[Math.floor(r() * a.length)], grey = r() < 0.16, c = CUTS[i % CUTS.length];
  return { ...c, hat: rides ? undefined : c.hat, skin: pick(SKIN), hairColor: grey ? HAIR[4] : HAIR[Math.floor(r() * 4)], topColor: TOP[(i * 4 + Math.floor(i / 9)) % TOP.length], trim: 0xe9e4d8, bottomColor: LOW[(i * 2 + Math.floor(i / 5)) % LOW.length], shoeColor: pick(SHOE) };
}

/** elder: at the board or at morning exercise; aunt: a woman of the town; guest: at the café or the phở shop; driver: xe ôm; rider, sunny: on a motorbike, the second wrapped up against the sun; cyclist: of the cyclo; vendor: with the carrying pole. */
export type Role = 'elder' | 'aunt' | 'guest' | 'driver' | 'rider' | 'sunny' | 'cyclist' | 'vendor' | 'child';
/** Somebody for a job, a different one for each number. */
export function roleLook(role: Role, i: number, rides = false): Look {
  const l = townLook(i, rides), as = (c: number): Look => ({ ...l, ...CUTS[c], hat: undefined });
  if (role === 'vendor') return { ...as(3), hat: 'nonla', topColor: 0x6b4a7a, bottomColor: 0x1d1c20 }; if (role === 'cyclist') return { ...as(0), hat: 'nonla', topColor: 0x9dbfd2, bottomColor: 0x3a4048 };
  if (role === 'elder') return { ...as(i % 2 ? 0 : 6), hairColor: HAIR[4], topColor: [0xdfe3e0, 0x8fa9b8, 0xcfc6ae][i % 3] }; if (role === 'aunt') return as(i % 2 ? 3 : 7); return l;
}
