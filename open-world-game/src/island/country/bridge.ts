/** Plank bridge over a canal between the fields, with a bamboo rail on one side. It runs along z, `y` 0 is the higher bank. */
import { L } from '../../world/bake.ts';
import type { Kit, V3 } from '../../world/kit.ts';

export const LONG = 5.4, WIDE = 1.3;
/** Height of the planks above the higher bank, `z` from the middle. */
export const deckAt = (z: number): number => { const t = Math.min(1, Math.abs(z) / (LONG / 2)); return 0.30 * (1 - t * t) + 0.04; };
export function bridge(k: Kit, near: 0 | 1 | 2) {
  const n = near === 2 ? 1 : near ? 14 : 30, R = k.rnd, step = LONG / n;
  if (near === 2) k.mat(L.wood, 0x9a7f5e, { weather: 4 }).sheet(1, 4, (u, v) => { const z = (v - 0.5) * LONG; return [(u - 0.5) * WIDE, deckAt(z), z]; }, { two: true });
  else for (let i = 0; i < n; i++) { const z = -LONG / 2 + (i + 0.5) * step, e = deckAt(z + 0.05) - deckAt(z - 0.05), c = [0x9a7f5e, 0x8b7355, 0xa88c68, 0x7f6a50][Math.floor(R() * 4)]; k.mat(L.wood, c, { weather: 4, vary: 0.08 }).push((R() - 0.5) * 0.05, deckAt(z) - 0.022, z, (R() - 0.5) * 0.03, -Math.atan2(e, 0.1)).box(WIDE + (R() - 0.5) * 0.08, 0.045, step - 0.018, 0, 0, 0, { b: near ? 0 : 0.006 }).pop(); }
  k.mat(L.wood, 0x6d563d, { weather: 5 }); const arc = (x: number, y: number): V3[] => Array.from({ length: near ? 5 : 11 }, (_, i, l = near ? 4 : 10) => { const z = (i / l - 0.5) * LONG; return [x, deckAt(z) + y, z]; });
  if (near < 2) for (const s of [-1, 1]) k.tube(arc(s * (WIDE / 2 - 0.16), -0.11), 0.065, near ? 5 : 8, true);
  for (const z of [-1.15, 1.15]) for (const s of [-1, 1]) { const x = s * (WIDE / 2 + 0.02); k.cyl([x + s * 0.06, -1.1, z], [x, s > 0 ? deckAt(z) + 0.95 : deckAt(z) + 0.05, z], 0.05, 0.042, near === 2 ? 3 : near ? 5 : 8); if (near < 2 && s > 0) k.cyl([-x, deckAt(z) - 0.2, z], [x, deckAt(z) - 0.2, z], 0.045, 0.045, near ? 5 : 8); }
  k.mat(L.plain, 0xb8a65c, { weather: 1, rough: 0.5, vary: 0.05 }).tube(arc(WIDE / 2 + 0.03, 0.9), 0.034, near === 2 ? 3 : near ? 4 : 7, true); for (const z of [-LONG / 2 + 0.15, LONG / 2 - 0.15]) k.cyl([WIDE / 2 + 0.03, -0.35, z], [WIDE / 2 + 0.03, deckAt(z) + 0.98, z], 0.034, 0.03, near ? 4 : 7);
  if (!near) { k.mat(L.thatch, 0xc9a765, { weather: 0 }); for (const z of [-LONG / 2 + 0.15, -1.15, 1.15, LONG / 2 - 0.15]) for (let i = 0; i < 3; i++) k.cyl([WIDE / 2 + 0.03, deckAt(z) + 0.865 + i * 0.024, z - 0.035], [WIDE / 2 + 0.03, deckAt(z) + 0.875 + i * 0.024, z + 0.035], 0.044, 0.044, 8, false); }
}
/** Small concrete bridge of a hamlet, with steel rails on both sides; same length, width and arch. */
export function slab(k: Kit, near: 0 | 1 | 2) {
  const n = near === 2 ? 4 : near ? 8 : 18, w = WIDE / 2, P = (v: number, y: number): [number, number] => { const z = (v - 0.5) * LONG; return [deckAt(z) + y, z]; };
  k.mat(L.stone, 0xdad6cc, { weather: 1, vary: 0 }).sheet(1, n, (u, v) => { const [y, z] = P(v, 0); return [(u - 0.5) * WIDE, y, z]; }, { two: true }); k.mat(L.stone, 0xc6c1b5, { weather: 3, vary: 0 }); for (const s of [-1, 1]) k.sheet(1, n, (u, v) => { const [y, z] = P(v, -0.2 * u + 0.02); return [s * (w + 0.03), y, z]; }, { two: true });
  for (const z of [-1.5, 1.5]) for (const s of [-1, 1]) k.box(0.18, 1.5, 0.18, s * (w - 0.12), deckAt(z) - 0.9, z, { b: 0 });
  k.mat(L.metal, 0x2f6f9f, { metal: 0.3, weather: 3, rough: 0.5 }); for (const s of [-1, 1]) { for (const h of near === 2 ? [0.95] : [0.5, 0.95]) k.tube(Array.from({ length: n + 1 }, (_, i): V3 => { const [y, z] = P(i / n, h); return [s * w, y, z]; }), 0.024, near === 2 ? 3 : near ? 4 : 7, true); for (let i = 0; i <= (near === 2 ? 2 : 4); i++) { const [y, z] = P(0.02 + 0.96 * i / (near === 2 ? 2 : 4), 0); k.cyl([s * w, y - 0.15, z], [s * w, y + 0.95, z], 0.024, 0.024, near ? 4 : 7, false); } }
}
