/** Street trees of the south: the wide feathery tamarind (cây me) and the tall straight dầu. Grown once, planted many times. */
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { V3 } from '../world/kit.ts';
import type { Brush, Model } from './library.ts';

const norm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
interface Puff { c: V3; r: V3 }
/** Leaves on the skin of rounded masses of foliage, dark below and inside; the gaps between them let the sky through. */
function foliage({ pl, lod, tier }: Brush, puffs: Puff[], cols: number[], len: number, wide: number, many: number, hang: number) {
  const area = puffs.reduce((a, p) => a + p.r[0] * p.r[2] + p.r[1] * (p.r[0] + p.r[2]), 0), big = [1, 2.8, 6][lod], n = Math.round(many * [1, .16, .045][lod] * (lod ? 1 : [.4, .7, 1][tier])), top = Math.max(...puffs.map(p => p.c[1] + p.r[1])), low = Math.min(...puffs.map(p => p.c[1] - p.r[1]));
  for (const p of puffs) for (let i = Math.round(n * (p.r[0] * p.r[2] + p.r[1] * (p.r[0] + p.r[2])) / area); i-- > 0;) {
    const a = pl.rnd() * 6.283, u = pl.r(-.75, 1), q = Math.sqrt(1 - u * u), o: V3 = [Math.cos(a) * q, u, Math.sin(a) * q], deep = pl.rnd() ** 2 * .45, k = 1 - deep, at: V3 = [p.c[0] + o[0] * p.r[0] * k, p.c[1] + o[1] * p.r[1] * k, p.c[2] + o[2] * p.r[2] * k]; let hidden = false;
    for (const e of puffs) if (e !== p && Math.hypot((at[0] - e.c[0]) / e.r[0], (at[1] - e.c[1]) / e.r[1], (at[2] - e.c[2]) / e.r[2]) < .62) hidden = true; if (hidden) { if (pl.rnd() < .85) continue; }
    const h = (at[1] - low) / (top - low), d = norm([o[0] + pl.r(-.9, .9), o[1] * .5 + pl.r(-.5, .35) - hang, o[2] + pl.r(-.9, .9)]), out = norm([o[0], o[1] + .55, o[2]]);
    pl.leaf(at, d, out, len * big * pl.r(.75, 1.3), wide * big, cols[Math.floor(pl.rnd() * cols.length)], { ao: (.34 + .66 * h) * (1 - deep * 1.1), k: .72 + .42 * h, sway: .05 + .12 * h, droop: .3 + hang * .6, soft: out });
  }
}
/** Trunk that forks into limbs reaching for the masses of foliage. */
function limbs({ k, lod }: Brush, fork: V3, r: number, puffs: Puff[], bark: number, flare: number, lean: number) {
  const seg = [12, 7, 5][lod], o = { weather: 5, vary: .05 }; k.mat(L.bark, bark, o).tube([[0, -.15, 0], [lean * .1, fork[1] * .3, lean * .04], [lean * .5, fork[1] * .7, -lean * .1], fork], t => r * (1 + flare * (1 - Math.min(1, t * 5)) ** 2) * (1 - .28 * t), seg);
  if (lod === 2) return; for (const p of puffs) { const e: V3 = [p.c[0], p.c[1] - p.r[1] * .1, p.c[2]], m: V3 = [fork[0] + (e[0] - fork[0]) * .5, fork[1] + (e[1] - fork[1]) * .62, fork[2] + (e[2] - fork[2]) * .42]; k.mat(L.bark, bark, o).tube([[fork[0], fork[1] - .18, fork[2]], m, e], t => r * .5 * (1 - .78 * t), lod ? 5 : 8);
    if (!lod) for (let i = 0; i < 3; i++) { const a = i * 2.1 + p.c[0], q: V3 = [e[0] + Math.cos(a) * p.r[0] * .7, e[1] + p.r[1] * (.2 + .2 * i), e[2] + Math.sin(a) * p.r[2] * .7]; k.tube([m, [(m[0] + q[0]) / 2, (m[1] + q[1]) / 2 + .2, (m[2] + q[2]) / 2], q], t => r * .2 * (1 - .7 * t), 5); } }
}
/** The bed it stands in: a square of earth in the pavement with a stone rim, and the white band of lime on the trunk. */
function bed({ k, lod }: Brush, r: number, lime: boolean) {
  if (lod < 2) { k.mat(L.stone, 0xa8a49a, { weather: 5 }); for (const s of [-1, 1]) { k.box(1.24, .1, .1, 0, .05, s * .57, { b: lod ? 0 : .012 }); k.box(.1, .1, 1.04, s * .57, .05, 0, { b: lod ? 0 : .012 }); } k.mat(L.stone, 0x5d4a38, { weather: 7, vary: .1 }).box(1.04, .05, 1.04, 0, .02, 0, { b: 0 }); }
  if (lime && lod < 2) k.mat(L.plaster, 0xeeeae0, { weather: 5 }).tube([[0, .12, 0], [0, 1.05, 0]], t => r * (1.16 - .1 * t), lod ? 8 : 12);
}
/** Houses are at -z, the street at +z: the crown leans out over the street, where the light is. */
function tamarind(seed: number): Model['draw'] {
  return b => { const R = rng(seed * 31 + 5), r = .19 + R() * .06, lean = R() * .3 - .1, fork: V3 = [lean, 2.7 + R() * .5, .15], puffs: Puff[] = [], n = 6; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(), d = 1.5 + R() * .7; puffs.push({ c: [Math.cos(a) * d, 5.1 + R() * 1.3, .75 + Math.sin(a) * d * .82], r: [1.35 + R() * .4, .85 + R() * .3, 1.2 + R() * .3] }); } puffs.push({ c: [lean, 6.8 + R() * .5, .7], r: [1.7, 1.05, 1.5] });
    bed(b, r, true); limbs(b, fork, r, puffs, 0x9a8a78, .55, lean); foliage(b, puffs, [0x5f8a34, 0x6e9a3c, 0x4f7a2f, 0x7fa648, 0x58812f], .34, .15, 3000, .25); };
}
/** Three props with a strap: how the wards hold a tree that was planted a year or two ago. */
function props({ k, lod }: Brush) { if (lod > 1) return; for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, c = Math.cos(a), s = Math.sin(a); k.mat(L.wood, 0xb08a58, { weather: 4 }).cyl([c * .5, .04, s * .5], [c * .17, 1.95, s * .17], .032, .028, lod ? 4 : 7, false); } k.mat(L.plain, 0x3f7f5a, { weather: 2 }).cyl([0, 1.8, 0], [0, 1.9, 0], .26, .26, lod ? 6 : 12, false); }
function dipterocarp(seed: number): Model['draw'] {
  return b => { const R = rng(seed * 57 + 9), r = .2 + R() * .05, H = 13 + R() * 2.5, fork: V3 = [.1, H * .6, 0], puffs: Puff[] = []; for (let i = 0; i < 6; i++) { const a = i * 2.4 + seed, y = H * (.62 + .06 * i), d = 1.15 - .13 * i; puffs.push({ c: [Math.cos(a) * d, y, .3 + Math.sin(a) * d], r: [1.3 - .06 * i, 1.05, 1.25 - .06 * i] }); } puffs.push({ c: [0, H, .2], r: [.95, 1.05, .95] });
    bed(b, r, true); if (seed === 2) props(b); limbs(b, fork, r, puffs, 0xa19685, .4, .1); foliage(b, puffs, [0x4c7534, 0x5b8439, 0x3f682e, 0x688f42], .42, .23, 2100, .1); };
}
export const TREES: Record<string, Model> = Object.fromEntries([...[1, 2, 3].map(i => [`me ${i}`, { draw: tamarind(i), reach: [26, 75] }] as const), ...[1, 2].map(i => [`dầu ${i}`, { draw: dipterocarp(i), reach: [26, 85] }] as const)]);
