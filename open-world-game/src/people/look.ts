/** Looks as data: what there is to choose from, the one everybody starts with, and reading a saved one. No graphics. */
import { rng } from '../core/noise.ts';
import type { Look } from './types.ts';

/** Every choice there is, the plain one first. */
export const CHOICES = {
  build: ['a', 'b'], hair: ['short', 'curtain', 'curly', 'bob', 'long', 'ponytail', 'braid', 'bun', 'crew'], top: ['tee', 'shirt', 'polo', 'hoodie', 'linen', 'jersey', 'aodai', 'baba', 'dobo', 'office', 'star', 'nguthan', 'sunjacket', 'champion', 'supreme', 'offwhite', 'levents', 'dirtycoins'],
  bottom: ['jeans', 'shorts', 'chinos', 'skirt', 'wide', 'slacks', 'silk', 'bo'], shoes: ['sneakers', 'sandals', 'boots', 'flipflops', 'honeycomb', 'rainboots'], hat: ['none', 'nonla', 'cap', 'bucket', 'helmet', 'khandong'], glasses: ['none', 'round', 'square', 'sun'], bag: ['none', 'backpack'],
  neck: ['none', 'khanran', 'redscarf'], mask: ['none', 'cloth'], age: ['adult', 'child', 'teen', 'mid', 'old'], beard: ['none', 'stubble', 'moustache'],
} as const satisfies { [K in 'build' | 'hair' | 'top' | 'bottom' | 'shoes' | 'hat' | 'glasses' | 'bag' | 'neck' | 'mask' | 'age' | 'beard']: readonly Look[K][] };
export type Choice = keyof typeof CHOICES;
export const COLOURS = ['skin', 'hairColor', 'topColor', 'trim', 'bottomColor', 'shoeColor', 'hatColor', 'glassesColor', 'bagColor', 'neckColor', 'maskColor'] as const;
export type Tint = (typeof COLOURS)[number];

export const DEFAULT_LOOK: Required<Omit<Look, 'duty'>> = {
  build: 'a', skin: 0xd9a47c, hair: 'short', hairColor: 0x1d1613, top: 'tee', topColor: 0xe9e4d8, trim: 0xf0ead8, bottom: 'jeans', bottomColor: 0x42464e, shoes: 'sneakers', shoeColor: 0xf1efe9,
  hat: 'none', hatColor: 0xb9a27a, glasses: 'none', glassesColor: 0x1b1a1a, bag: 'none', bagColor: 0x4a5a48, neck: 'none', neckColor: 0x24262b, mask: 'none', maskColor: 0x8fb3c9, age: 'adult', face: 0, girth: 0, beard: 'none',
};
const LONG = { aodai: 1, nguthan: 1 } as Partial<Record<Look['top'], 1>>;
/** An ao dai goes over long trousers. */
export const fits = (l: Pick<Look, 'top' | 'bottom'>) => !LONG[l.top] || l.bottom !== 'shorts' && l.bottom !== 'skirt';
/** Printed cloth: the colour decides the print and its ink, so that blouse and trousers of a set always match. 1 small blossoms, 2 dots, 3 leaves, 4 stripes, 5 large blossoms. */
export const PRINTS: Record<number, [number, number]> = { 0xb7476b: [1, 0xf3dfe0], 0x3f6f9c: [2, 0xe8eef2], 0x2f7a5f: [3, 0xcfe3b4], 0x7d9cb8: [4, 0xf0f2f2], 0x6a4585: [5, 0xd9b8dc], 0xe7b9c1: [1, 0xb8476a], 0xe5a94a: [5, 0xfbeec6], 0x3b3f63: [2, 0xd8c27a], 0xc9d8c4: [3, 0x5f8a62], 0xb9b2a4: [4, 0x6d5f50] };
/** Size against a grown person. */
export const stature = (l: Pick<Look, 'age' | 'build'>) => (l.age === 'child' ? 0.745 : l.age === 'teen' ? (l.build === 'a' ? 0.945 : 0.955) : l.age === 'old' ? 0.965 : 1);
/** Whatever was saved, field by field: what is missing or damaged becomes the default, the rest stays. */
export function parseLook(v: unknown): Required<Omit<Look, 'duty'>> {
  const l = { ...DEFAULT_LOOK }; if (!v || typeof v !== 'object') return l; const o = v as Record<string, unknown>;
  const pick = <K extends Choice>(k: K) => { const x = o[k]; if (Object.hasOwn(o, k) && (CHOICES[k] as readonly unknown[]).includes(x)) l[k] = x as Required<Omit<Look, 'duty'>>[K]; };
  for (const k of Object.keys(CHOICES) as Choice[]) pick(k);
  for (const k of COLOURS) { const x = o[k]; if (Object.hasOwn(o, k) && typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 0xffffff) l[k] = x; }
  if (Object.hasOwn(o, 'face') && Number.isInteger(o.face) && (o.face as number) >= 0 && (o.face as number) < 1e6) l.face = o.face as number;
  if (Object.hasOwn(o, 'girth') && typeof o.girth === 'number' && Math.abs(o.girth) <= 1) l.girth = o.girth;
  if (!fits(l)) l.bottom = 'wide'; return l;
}
/** The same seed always gives the same person. */
export function randomLook(seed: number): Required<Omit<Look, 'duty'>> {
  const r = rng(seed * 7 + 11), of = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length) % l.length], build = of(['a', 'b'] as const), b = build === 'b', top = of(['tee', 'tee', 'shirt', 'shirt', 'polo', 'linen', 'hoodie', 'jersey', ...(b ? ['aodai', 'aodai'] as const : ['aodai'] as const)] as const), low = of(b ? ['jeans', 'chinos', 'shorts', 'skirt', 'wide'] as const : ['jeans', 'jeans', 'chinos', 'shorts', 'wide'] as const), bottom = fits({ top, bottom: low }) ? low : 'wide';
  return {
    ...DEFAULT_LOOK, build, face: 1 + Math.floor(r() * 9999), girth: (Math.round(r() * 130) - 60) / 100, skin: of([0xe8bd98, 0xdcab82, 0xd9a47c, 0xc98f66, 0xb67c55, 0x8f5d3f]), hair: of(b ? ['long', 'long', 'bob', 'bun', 'curly', 'ponytail', 'braid'] as const : ['short', 'short', 'curtain', 'curly'] as const), hairColor: of([0x15110f, 0x1d1613, 0x1d1613, 0x2b1d15, 0x3d281a, 0x8d8983]),
    top, topColor: top === 'aodai' ? of([0xf1ebdf, 0x9fc4d4, 0xb23a48, 0xe3b7c0, 0x3f7f77]) : top === 'linen' ? of([0xece3cf, 0xb9c4b0, 0x9fb4c0, 0xd0b394]) : of([0xe9e4d8, 0xc8473a, 0x3d6f8f, 0xd8a63f, 0x5f8a68, 0x2f3540, 0xc98a94, 0xb9cbd6, 0x7a5a86]), trim: of([0xf0ead8, 0xd9a441, 0x24303f]),
    bottom, bottomColor: bottom === 'jeans' ? of([0x42464e, 0x2b313d, 0x66717e, 0x26282c]) : top === 'aodai' ? 0xf0ebe0 : of([0xb89a70, 0x2f3b33, 0x34405a, 0x6e4638, 0x3b3a3d]), shoes: of(['sneakers', 'sneakers', 'sandals', 'boots'] as const), shoeColor: of([0xf1efe9, 0x2b2d31, 0x8f4a38, 0x4a5f78, 0x6a4a33]),
    hat: of(['none', 'none', 'none', 'nonla', 'cap', 'bucket'] as const), hatColor: of([0xb9a27a, 0x2f3b4a, 0xa8483a, 0xe6dfcf]), glasses: of(['none', 'none', 'none', 'none', 'round', 'square', 'sun'] as const), glassesColor: of([0x1b1a1a, 0x5a3a24]), bag: of(['none', 'none', 'none', 'backpack'] as const), bagColor: of([0x4a5a48, 0x35485c, 0x8a5a3a]),
  };
}
