/** Casuarina (phi lao), the tree of every southern beach: a straight grey trunk, thin limbs reaching up, long needles hanging from them. */
import type { Brush, Model } from '../city/library.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { V3 } from '../world/kit.ts';

const GREENS = [0x6f8a56, 0x5f7a4a, 0x82996a, 0x536d42];
function casuarina(seed: number): Model['draw'] {
  return ({ k, pl, lod, tier }: Brush) => {
    const R = rng(seed * 71 + 3), H = 9.5 + R() * 3, lean = 0.5 + R() * 0.9, la = R() * 6.28, r0 = 0.17 + R() * 0.05, at = (t: number): V3 => [Math.cos(la) * lean * t * t, H * t, Math.sin(la) * lean * t * t], bark = { weather: 5, vary: 0.05 };
    k.mat(L.bark, 0x8d8274, bark).tube(Array.from({ length: [9, 5, 3][lod] }, (_, i, a = [9, 5, 3][lod]) => at(i / (a - 1)).map((v, q) => (q === 1 && !i ? -0.2 : v)) as V3), t => r0 * (1 + 0.7 * (1 - Math.min(1, t * 9)) ** 2) * (1 - 0.86 * t), [10, 6, 4][lod]);
    const limbs = 30, tufts = [9, 5, 3][lod], hairs = lod ? [0, 4, 3][lod] : [7, 9, 13][tier], wide = [0.032, 0.1, 0.27][lod];
    for (let i = 0; i < limbs; i++) {
      const t = 0.24 + 0.74 * (i / (limbs - 1)) ** 0.9, a = i * 2.4 + R() * 0.5, len = (0.5 + 2.3 * Math.sin(Math.PI * Math.min(1, (1 - t) * 0.86 + 0.13)) ** 1.1) * (0.8 + R() * 0.4), p = at(t), up = 0.35 + 0.5 * t, C = Math.cos(a), S = Math.sin(a), P = (u: number): V3 => [p[0] + C * len * u, p[1] + len * up * u * (1.25 - 0.45 * u), p[2] + S * len * u];
      if (lod < 2 && (!lod || i % 2 === 0)) k.mat(L.bark, 0x857a6c, bark).tube([P(0), P(0.5), P(1)], q => 0.042 * (1 - t * 0.55) * (1 - 0.8 * q), lod ? 3 : 5);
      for (let j = 0; j < tufts; j++) {
        const u = 0.22 + 0.8 * ((j + R() * 0.6) / tufts), c = P(u), ao = 0.5 + 0.5 * Math.min(1, u * 0.65 + t * 0.45);
        for (let h = 0; h < hairs; h++) { const b = R() * 6.28, e = 0.15 + R() * 0.75, out: V3 = [C * 0.55 + Math.cos(b) * 0.75, e, S * 0.55 + Math.sin(b) * 0.75], l = Math.hypot(...out), o = 0.12 * (lod + 1); pl.blade([c[0] + Math.cos(b) * o, c[1] + R() * 0.1, c[2] + Math.sin(b) * o], [out[0] / l, out[1] / l, out[2] / l], (0.55 + R() * 0.5) * (1 + lod * 0.2), wide, GREENS[(i + h + j) % 4], { bend: 1.5 + R() * 0.9, dir: [C * 0.3, -1, S * 0.3], seg: lod ? 1 : 2, sway: 0.16 + 0.2 * t, ao, tip: lod ? 0.5 : 0.25 }); }
      }
    }
  };
}
export const TREES: Record<string, Model> = Object.fromEntries([1, 2, 3].map(i => [`phi lao ${i}`, { draw: casuarina(i), reach: [20, 62, 420] } satisfies Model]));
