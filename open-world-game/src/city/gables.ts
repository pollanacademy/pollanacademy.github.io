/** Side walls of corner houses: paint up to the third floor, bare concrete above, with windows, a board, a mural or a climbing plant. Looks along +z, 12 m wide, origin at its foot. */
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { FOOT } from './blocks.ts';
import { kerb } from './grid.ts';
import type { Lot } from './index.ts';
import type { Brush, Model } from './library.ts';
import type { Spot } from './library.ts';
import { flat, SHOPS, UPPER } from './towers.ts';

const W = 12, H = 10.62;
type P = [number, number];
/** Flat painted shape, corners against the clock. */
function shape(k: Kit, c: number, z: number, pts: P[]) { k.mat(L.plaster, c, { weather: 1, vary: .02 }); const v = pts.map(p => k.v(p[0], p[1], z, 0, 0, 1, p[0], p[1])); for (let i = 1; i < v.length - 1; i++) k.tri(v[0], v[i], v[i + 1]); }
const rect = (k: Kit, c: number, z: number, x0: number, x1: number, y0: number, y1: number) => shape(k, c, z, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
/** Everything under a line that goes from left to right. */
function under(k: Kit, c: number, z: number, y0: number, n: number, f: (x: number) => number) { k.mat(L.plaster, c, { weather: 1, vary: .02 }); let a = k.v(-W / 2, y0, z, 0, 0, 1, 0, 0), b = k.v(-W / 2, f(-W / 2), z, 0, 0, 1, 0, 1); for (let i = 1; i <= n; i++) { const x = -W / 2 + W * i / n, p = k.v(x, y0, z, 0, 0, 1, x, 0), q = k.v(x, Math.max(y0 + .01, f(x)), z, 0, 0, 1, x, 1); k.quad(a, p, q, b); a = p; b = q; } }
function base(b: Brush, paint: number, foot: number, trim: number) { const { k, lod } = b; k.mat(L.plaster, paint, { weather: 5, vary: 0 }).box(W, H, .04, 0, H / 2, .02, flat); if (lod === 2) return; rect(k, foot, .055, -W / 2, W / 2, 0, .95); k.mat(L.plaster, trim, { weather: 4 }).box(W + .02, .12, .1, 0, 3.55, .05, flat).box(W + .02, .14, .12, 0, H - .05, .06, flat); }
/** Window with shutters or a cage, a tin hood over it. */
function window({ k, lod }: Brush, x: number, y: number, w: number, trim: number, tin: number, cage: boolean, lit: boolean) {
  k.mat(L.plain, lit ? 0x8f866a : 0x26313a, { weather: 0, rough: .15, vary: 0, glow: lit ? .25 : 0 }).box(w, 1.35, .03, x, y, .05, flat); if (lod === 2) return; k.mat(L.plain, trim, { weather: 3, vary: 0 }); for (const s of [-1, 1]) k.box(.08, 1.5, .1, x + s * (w / 2 + .03), y, .07, flat).box(w + .22, .08, .1 + (s < 0 ? .08 : 0), x, y + s * .72, .07, flat); k.box(.05, 1.35, .05, x, y, .07, flat);
  k.mat(L.metal, tin, { metal: .1, weather: 6 }); k.sheet(1, 1, (u, v) => [x + (u - .5) * (w + .5), y + 1.05 - v * .22, .05 + v * .62], { two: true }); if (cage && !lod) { k.mat(L.metal, 0xb9b6a8, { metal: .3, weather: 5 }); const n = Math.round(w / .16); for (let i = 0; i <= n; i++) k.box(.014, 1.4, .014, x + (i / n - .5) * w, y, .26, flat); for (const e of [-.7, 0, .7]) k.box(w + .02, .02, .02, x, y + e, .26, flat); }
}
function unit({ k, lod }: Brush, x: number, y: number) { if (lod === 2) return; k.mat(L.metal, 0xe9e8e2, { metal: .1, weather: 4 }).box(.82, .56, .3, x, y, .24, lod ? flat : { b: .02 }); k.mat(L.plain, 0x4c504f, { weather: 1 }).cyl([x - .12, y, .39], [x - .12, y, .4], .21, .21, lod ? 8 : 16); k.mat(L.plain, 0xd9d6cc, { weather: 3 }).box(.05, y - 1, .04, x + .5, (y - 1) / 2 + .9, .06, flat); }
/** Painted house wall, windows on both upper floors, on the ground floor a wide one and a board. */
const plainSide = (paint: number, foot: number, trim: number, tin: number, seed: number, name?: (typeof SHOPS)[number]): Model['draw'] => b => {
  const r = rng(seed * 91 + 7); base(b, paint, foot, trim); for (const y of [5.3, 8.5]) for (const x of [-3.5, 0, 3.4]) if (r() < .8) window(b, x + (r() - .5) * .4, y, x ? 1.3 : 1, trim, tin, r() < .6, r() < .25); unit(b, -1.8, 4.7); if (r() < .7) unit(b, 1.8, 7.7);
  if (name) { b.k.mat(L.metal, 0x3a3d40, { metal: .4 }).box(6.2, 1.24, .12, .6, 2.85, .1, flat); if (b.lod < 2) b.sg.face(b.k, 6.1, 1.14, .6, 2.85, .165, name.a, name.b, { bg: name.bg, ink: name.ink, sub: name.sub, line: name.ink }); }
};
/** Picture of the ward: morning over the sea, a boat, waves, bông sen in front, and the words every ward writes on its walls. */
const mural: Model['draw'] = b => {
  const { k, lod } = b, n = lod ? 14 : 30, ring = (x: number, y: number, r: number, m: number, a0 = 0, a1 = 6.2832): P[] => Array.from({ length: m }, (_, i) => [x + Math.cos(a0 + (a1 - a0) * i / (m - (a1 - a0 > 6 ? 0 : 1))) * r, y + Math.sin(a0 + (a1 - a0) * i / (m - (a1 - a0 > 6 ? 0 : 1))) * r]);
  base(b, 0xf6dfa6, 0x2f7f8f, 0xf3efe2); if (lod === 2) { rect(k, 0x3f9fb0, .06, -W / 2, W / 2, .9, 4.6); return; } rect(k, 0xf3c07e, .06, -W / 2, W / 2, 4.2, 6.4); shape(k, 0xe8694a, .075, ring(2.3, 5.2, 1.55, lod ? 16 : 34)); under(k, 0x6fae8c, .09, 3.7, n, x => 5.1 + .8 * Math.sin(x * .55 + 1) + .35 * Math.sin(x * 1.3)); under(k, 0x3f9fb0, .105, .95, n, () => 4.45); for (let j = 0; j < 3; j++) under(k, [0x58b6bf, 0x2f8a9f, 0x24728a][j], .12 + j * .015, .95, n, x => 3.7 - j * .85 + .16 * Math.sin(x * (2.1 - j * .3) + j * 1.7));
  shape(k, 0x9c3f2e, .165, [[-3.6, 3.7], [-3.1, 3.25], [-1.3, 3.25], [-.7, 3.85], [-1.4, 3.65], [-3.0, 3.65]]); shape(k, 0xf5efe0, .165, [[-2.2, 3.8], [-1.05, 4.1], [-2.2, 6.3]]); shape(k, 0xf2c53d, .165, [[-2.32, 6.0], [-3.25, 4.1], [-2.32, 3.8]]);
  for (const [x, y, s] of [[-4.2, 1.5, 1], [3.6, 1.6, 1.2], [4.9, 1.2, .8]]) { shape(k, 0x2f7a4a, .18, ring(x - .5 * s, y - .25 * s, .75 * s, lod ? 10 : 22, .15, 6.1)); for (const [a, c] of [[-1, 0xd95f8a], [1, 0xd95f8a], [-.5, 0xec8fae], [.5, 0xec8fae], [0, 0xf7bfd0]]) { const q = a * .75 + Math.PI / 2, u = Math.cos(q), v = Math.sin(q); shape(k, c, .195 + (1 - Math.abs(a)) * .03, [[x, y], [x + (u * .5 + v * .2) * s, y + (v * .5 - u * .2) * s], [x + u * 1.05 * s, y + v * 1.05 * s], [x + (u * .5 - v * .2) * s, y + (v * .5 + u * .2) * s]]); } }
  b.sg.face(k, 7.4, 1.1, 0, 8.6, .07, 'PHƯỜNG HOA SỨ', 'Xanh · Sạch · Đẹp', { bg: '#f6dfa6', ink: '#1f6f7f', sub: '#b8452e' });
};
/** Climbing bougainvillea on wires, thick at the foot and round the windows. */
const green: Model['draw'] = b => {
  base(b, 0xf0ece0, 0xb9a88f, 0xdcd3c0); for (const [x, y] of [[-3.4, 8.5], [3.2, 8.5], [3.2, 5.3]]) window(b, x, y, 1.3, 0x6b4a30, 0x8a5a3f, false, false); const { pl, lod, k } = b; k.mat(L.stone, 0xb5573c, { weather: 4 }).box(6.4, .55, .5, -1.6, .275, .28, lod ? flat : { b: .02 }); if (lod < 2) for (const x of [-4, -2.2, -.4]) k.mat(L.bark, 0x7a6a58, { weather: 4 }).tube([[x, .5, .3], [x + .3, 2.2, .12], [x - .2, 4.4, .12], [x + .5, 6.6, .12]], t => .045 - .03 * t, 5);
  const n = [2600, 700, 130][lod], s = [1.35, 2.5, 5.4][lod]; for (let i = 0; i < n; i++) { const t = pl.rnd(), y = .6 + t * 7.6, half = 3.1 * (1 - t ** 3) * (.72 + .28 * Math.sin(y * 1.9)), x = -1.6 + pl.r(-1, 1) * half + t * .8, pink = pl.rnd() < .2 + .35 * t; pl.leaf([x, y, .1 + pl.rnd() * .28], [pl.r(-1, 1), pl.r(-.9, .5), .5], [0, .3, 1], .15 * s, .085 * s, pink ? [0xd23a7a, 0xe0559a, 0xc22c66][i % 3] : [0x4f7f33, 0x639440, 0x426d2c][i % 3], { ao: .55 + .45 * pl.rnd(), sway: .05 }); }
};
const reach: Model['reach'] = [22, 80];
export const GABLES: Record<string, Model> = { 'gable 0': { draw: plainSide(0xa9cbd2, 0x6f8f98, 0xf4f1e6, 0x3f6b8a, 1), reach }, 'gable 1': { draw: plainSide(0xe8c06a, 0xa86a3c, 0xf6efdc, 0xb5523c, 2, SHOPS[0]), reach }, 'gable 2': { draw: mural, reach }, 'gable 3': { draw: green, reach }, 'gable 4': { draw: plainSide(0xe0a48c, 0x8c5a4a, 0xf6efe4, 0x3f7f6a, 5, UPPER[1]), reach }, 'gable 5': { draw: plainSide(0xbcd0a6, 0x6d8260, 0xf6f3e6, 0x8a9a96, 9), reach } };

/** The open side walls that can be seen from a street, each with its picture; the numbers of their houses go into `open`. */
export function gables(...a: Parameters<typeof gabling>): Spot[] { const g = gabling(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } }
/** The same with pauses. `onto`: more than 0 on asphalt; `kinds`: which pictures, one after the other. */
export function* gabling(houses: readonly { x: number; y?: number; z: number; rot: number; w: number }[], lots: readonly Lot[], open?: Set<number>, onto = kerb, kinds: readonly number[] = [1, 0, 5, 3, 4, 0, 2, 5, 1, 4]): Generator<void, Spot[]> {
  const all = [...houses.map(h => ({ ...h, d: 12 })), ...lots.map(l => ({ ...l, ...FOOT[l.kind] }))], out: Spot[] = []; let n = 0;
  for (const [i, h] of all.slice(0, houses.length).entries()) { if (i % 50 === 49) yield; const near = all.filter(b => b !== h && Math.abs(b.x - h.x) < 45 && Math.abs(b.z - h.z) < 45); for (const e of [-1, 1]) {
    const c = Math.cos(h.rot), s = Math.sin(h.rot), at = (u: number, v: number): P => { const a = e * (h.w / 2 + u); return [h.x + a * c + v * s, h.z - a * s + v * c]; }, free = (u: number, v: number) => { const [x, z] = at(u, v); return near.every(b => { const dx = x - b.x, dz = z - b.z, C = Math.cos(b.rot), S = Math.sin(b.rot), q = dx * C - dz * S, t = dx * S + dz * C; return !(Math.abs(q) < b.w / 2 && t < 0 && t > -b.d); }); };
    if (![-.8, -4, -8, -11.5].every(v => free(1.2, v)) || ![4, 8, 13].some(u => onto(...at(u, -5)) > 0)) continue; const [x, z] = at(.005, -6); open?.add(i); out.push({ id: `gable ${kinds[n++ % kinds.length]}`, x, y: h.y ?? 0, z, rot: h.rot + e * Math.PI / 2 });
  } }
  return out;
}
