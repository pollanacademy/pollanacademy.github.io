/** Trees of the shore: the casuarina (phi lao), feathery and grey-green, its long needles hanging like horsetails, and the coconut palm leaning to the sea. */
import type { Brush, Model } from '../city/library.ts';
import { rng } from '../core/noise.ts';
import { palmCrown, palmTrunk } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import type { V3 } from '../world/kit.ts';
import type { Plants } from '../world/plants.ts';

const GREENS = [0x7a9560, 0x688553, 0x8ea474, 0x5c7748, 0x839a68];
function casuarina(seed: number): Model['draw'] {
  return ({ k, pl, lod, tier }: Brush) => {
    const R = rng(seed * 71 + 3), H = 9.5 + R() * 2.5, lean = 0.4 + R() * 0.9, la = R() * 6.28, r0 = 0.17 + R() * 0.05, at = (t: number): V3 => [Math.cos(la) * lean * t * t, H * t, Math.sin(la) * lean * t * t], bark = { weather: 5, vary: 0.05 }, n = [9, 5, 3][lod];
    k.mat(L.bark, 0x8d8274, bark).tube(Array.from({ length: n }, (_, i) => { const p = at(i / (n - 1)); return [p[0], i ? p[1] : -0.2, p[2]] as V3; }), t => r0 * (1 + 0.7 * (1 - Math.min(1, t * 9)) ** 2) * (1 - 0.86 * t), [10, 6, 4][lod]);
    const limbs = [46, 42, 34][lod], tufts = [7, 5, 3][lod], hairs = [[13, 17, 22][tier], 9, 5][lod], wide = [[0.075, 0.062, 0.05][tier], 0.125, 0.3][lod], long = [0.62, 0.85, 1.25][lod];
    for (let i = 0; i < limbs; i++) {
      const t = 0.17 + 0.82 * (i / (limbs - 1)) ** 0.85, a = i * 2.4 + R() * 0.6, len = (0.3 + 1.75 * Math.sin(Math.PI * Math.min(1, (1 - t) * 0.8 + 0.1)) ** 0.8) * (0.75 + R() * 0.5), p = at(t), up = 0.5 + 0.35 * t, C = Math.cos(a), S = Math.sin(a), P = (u: number): V3 => [p[0] + C * len * u, p[1] + len * up * u * (1.3 - 0.6 * u), p[2] + S * len * u];
      if (!lod || (lod === 1 && i % 2 === 0)) k.mat(L.bark, 0x857a6c, bark).tube([P(0), P(0.5), P(1)], q => 0.04 * (1 - t * 0.55) * (1 - 0.8 * q), lod ? 3 : 4);
      for (let j = 0; j < tufts; j++) { // plumes of needles: they spring up a little at the end of the limb and hang everywhere else
        const u = 0.12 + 0.95 * ((j + R() * 0.8) / tufts), c = P(u), sp = 0.22 + 0.24 * u, ao = 0.4 + 0.6 * Math.min(1, u * 0.7 + t * 0.45);
        for (let h = 0; h < hairs; h++) { const b = R() * 6.28, e = -0.25 - R() * 1.5 + (R() < 0.2 ? 1.6 : 0), X = C * 0.35 + Math.cos(b) * 0.6, Z = S * 0.35 + Math.sin(b) * 0.6, l = Math.hypot(X, e, Z), q = Math.sqrt(R()) * sp, g = R() * 6.28; pl.blade([c[0] + Math.cos(g) * q, c[1] + (R() - 0.2) * sp * 1.3, c[2] + Math.sin(g) * q], [X / l, e / l, Z / l], long * (0.6 + R() * 0.7), wide, GREENS[(i + h * 3 + j) % 5], { bend: 0.8, dir: [0, -1, 0], seg: 1, sway: 0.12 + 0.18 * t, ao, tip: 0.12, face: [-Math.sin(b), 0, Math.cos(b)] }); }
      }
    }
  };
}
/** The crown is grown at the origin and lifted onto its trunk. */
const palm = (seed: number, h: number, turn: number): Model => ({ reach: [15, 55, 420], draw({ k, pl, lod }) {
  const lean = 0.10 + 0.13 * Math.abs(Math.sin(turn * 7)), top: V3 = [Math.cos(turn) * lean * h, h, Math.sin(turn) * lean * h]; if (lod < 2) { if (lod) k.detail = 0.45; palmTrunk(k, 0, 0, 0, h, turn, true); } else k.mat(L.plaster, 0x9c8a72, { weather: 3 }).tube([[0, -0.2, 0], [top[0] * 0.31, h * 0.5, top[2] * 0.31], top], 0.14, 4);
  const up = Object.create(pl) as Plants; up.blade = (p, ...o) => pl.blade([p[0] + top[0], p[1] + top[1], p[2] + top[2]], ...o); palmCrown(up, seed, lod ? 0.5 : 0.8, lod);
} });
export const TREES: Record<string, Model> = { ...Object.fromEntries([1, 2, 3].map(i => [`phi lao ${i}`, { draw: casuarina(i), reach: [16, 56, 420] } satisfies Model])), 'dừa 1': palm(3, 7.6, 0.8), 'dừa 2': palm(8, 6.4, 2.9), 'dừa 3': palm(5, 8.8, 0.35) };
