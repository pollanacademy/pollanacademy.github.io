/** Bicycles that only stand about for now: nobody rides or buys them yet. */
import { BICYCLE, bicycle } from './bicycle.ts';
import { CORELINE, coreline } from './coreline.ts';
import { PHUONGHOANG, phuonghoang } from './phuonghoang.ts';
import type { Build } from './types.ts';

export type CycleId = 'bicycle' | 'phuonghoang' | 'coreline';
const p = (body: number, accent: number) => ({ body, accent });
export const CYCLES: Record<CycleId, { build: Build; paints: { body: number; accent: number }[] }> = {
  // Thống Nhất: coffee, red, pink, cream, purple, white, blue
  bicycle: { build: { make: bicycle, ...BICYCLE }, paints: [0x3b2717, 0xa51a22, 0xe8a5b5, 0xefe4c4, 0x8f7fb8, 0xf1f1ee, 0x6fa9c9].map(c => p(c, 0x8d4b3a)) },
  // Phượng Hoàng: black, moss, dark red, dark blue, grey
  phuonghoang: { build: { make: phuonghoang, ...PHUONGHOANG }, paints: [0x141517, 0x1f3a2c, 0x5c1218, 0x16264a, 0x6f757a].map(c => p(c, 0x2a1c14)) },
  // State Core-Line: turquoise, yellow, pink, white, black, purple
  coreline: { build: { make: coreline, ...CORELINE }, paints: [p(0x12a5a8, 0xf07818), p(0xf4c414, 0x1a1b1d), p(0xf0468a, 0xf2f3f2), p(0xf2f3f2, 0xd81e28), p(0x17181a, 0xc99a3a), p(0x6a3fb0, 0xa6d82a)] },
};
