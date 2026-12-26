/**
 * Tháp Pollan, the tall tower everybody finds the way by. Its shape stands like a penguin: slim at the shoulders, a dark coat of glass round
 * the back, a pale front of upright fins under an arch, a golden seam that widens at the neck, two long fins along the sides, and a golden
 * canopy over the viewing floor. Nothing is drawn on it: from close by it is an office tower.
 */
import * as THREE from 'three';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { potPlant } from '../town/bits.ts';
import { CELL, F, paint, rounded, skin, slab, wrap, type Skin } from './facade.ts';
import { board, flat, shelf, type Site } from './towers.ts';

/** Height, half width, half depth and how far the middle leans to the front. */
const SHAPE: [y: number, w: number, d: number, z: number][] = [[8.6, 13.2, 11.2, 0], [35, 15.8, 13.2, 1], [62, 16.6, 13.8, 1.5], [95, 15.3, 12.9, 1.3], [125, 12.4, 10.9, .5], [146, 10.6, 9.6, 0], [160, 10.4, 9.5, .2], [178, 11.4, 10.3, .5], [202, 12.4, 11.2, .6]];
/** Highest point; the crown is cut off at a slant, lower in front. */
export const TOP = 199; const BACK = -19, FOOT_Y = 8.6, ARCH = Math.PI * .36, GOLD = 0xd9a441, WHITE = 0xf1f0ea, COAT = 0x1b242d, FLOOR = 3.9;
/** Half width, half depth and lean at height y, as a soft curve through SHAPE. */
export function shape(y: number): [number, number, number] {
  let i = 0; while (i < SHAPE.length - 2 && SHAPE[i + 1][0] < y) i++; const a = SHAPE[Math.max(0, i - 1)], b = SHAPE[i], c = SHAPE[i + 1], d = SHAPE[Math.min(SHAPE.length - 1, i + 2)], t = Math.min(1, Math.max(0, (y - b[0]) / (c[0] - b[0]))), H = c[0] - b[0];
  return ([1, 2, 3] as const).map(n => { const m = (c[n] - a[n]) / (c[0] - a[0]) * H, q = (d[n] - b[n]) / (d[0] - b[0]) * H, u = t * t, v = u * t; return (2 * v - 3 * u + 1) * b[n] + (v - 2 * u + t) * m + (3 * u - 2 * v) * c[n] + (v - u) * q; }) as [number, number, number];
}
/** A point of the wall, `f` round from the front, `out` metres in front of it, and the way it faces. */
function at(f: number, y: number, out = 0): [V3, V3] {
  const [w, d, z] = shape(y), [w1] = shape(y + .5), [w0] = shape(y - .5), s = Math.sin(f), c = Math.cos(f), nx = s / w, nz = c / d, l = Math.hypot(nx, nz), up = (w0 - w1) , m = Math.hypot(1, up); return [[s * w + nx / l * out, y, BACK + z + c * d + nz / l * out], [nx / l / m, up / m, nz / l / m]];
}
/** Top of the pale front, `f` round from the middle. */
const crown = (f: number) => TOP - 9 - 9 * Math.cos(f), arch = (f: number) => 108 + 46 * Math.sqrt(Math.max(0, 1 - (f / ARCH) ** 2));
const quad = (k: Kit, p: [V3, V3][], uv: [number, number][]) => { const i = p.map(([a, n], j) => k.v(a[0], a[1], a[2], n[0], n[1], n[2], uv[j][0], uv[j][1])); k.quad(i[0], i[1], i[2], i[3]); };
/** Wall between two directions and two heights each, `n` steps high. */
function strip(k: Kit, f0: number, f1: number, y0: [number, number], y1: [number, number], n: number, u0: number, u1: number, out = 0) {
  const h = (e: 0 | 1, t: number) => y0[e] + (y1[e] - y0[e]) * t; for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, c: [number, number][] = [[f0, h(0, a)], [f1, h(1, a)], [f1, h(1, b)], [f0, h(0, b)]]; quad(k, c.map(([f, y]) => at(f, y, out)), c.map(([f, y]) => [f === f0 ? u0 : u1, (y - FOOT_Y) / FLOOR])); }
}
/** Rib that follows the wall from y0 to y1: `w` radians wide, `d` metres deep. */
function rib(k: Kit, f: number, w: number, y0: number, y1: number, d: (t: number) => number, n: number) {
  for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, ya = y0 + (y1 - y0) * a, yb = y0 + (y1 - y0) * b, P = (e: number, y: number, o: number) => at(f + e * w / 2, y, o)[0], da = d(a), db = d(b), front = at(f, (ya + yb) / 2)[1], side = (e: number): V3 => [front[2] * e, 0, -front[0] * e];
    const q = (p: V3[], m: V3) => quad(k, p.map(v => [v, m]), p.map((v, i) => [i === 1 || i === 2 ? w * 12 : 0, v[1]])); q([P(-1, ya, da), P(1, ya, da), P(1, yb, db), P(-1, yb, db)], front); q([P(1, ya, da), P(1, ya, -.1), P(1, yb, -.1), P(1, yb, db)], side(1)); q([P(-1, ya, -.1), P(-1, ya, da), P(-1, yb, db), P(-1, yb, -.1)], side(-1)); }
}
const coat = (k: Kit) => k.mat(L.metal, COAT, { metal: .55, rough: .5, weather: 0, vary: 0 }), gold = (k: Kit) => k.mat(L.metal, GOLD, { metal: .7, rough: .6, weather: 0, vary: 0 }), white = (k: Kit) => k.mat(L.plain, WHITE, { weather: 1, vary: 0, rough: .7 });
/** Everything above the podium. `w` takes walls of glass; without it (from far away) they are plain paint. */
function* body(k: Kit, w: Kit | undefined, lod: 0 | 1 | 2) {
  const nb = [20, 12, 8][lod], ns = [24, 14, 10][lod], rows = [22, 12, 6][lod], full = Math.PI * 2, df = ARCH * 2 / nb, ds = (full - ARCH * 2) / ns, glass: Skin = { kind: F.curtain, color: 0x39444e, v: 4, age: .1 }, pale: Skin = { kind: F.curtain, color: 0xdfe3e2, v: 3, age: .1 }, cols = (f: number) => f * 11 / 1.6;
  const wall = (s: Skin, plain: () => Kit) => { if (w) paint(w, s, 1.6, FLOOR); else plain(); return w ?? k; };
  { const o = wall(pale, () => k.mat(L.plain, 0xa9b4ba, { weather: 0, vary: 0, rough: .4 })); for (let i = 0; i < nb; i++) { const a = -ARCH + i * df, b = a + df; strip(o, a, b, [FOOT_Y, FOOT_Y], [arch(a), arch(b)], rows, cols(a), cols(b)); } } yield;
  { const o = wall(glass, () => coat(k)), high = Math.ceil(rows * .5); for (let i = 0; i < nb; i++) { const a = -ARCH + i * df, b = a + df; strip(o, a, b, [arch(a), arch(b)], [crown(a), crown(b)], high, cols(a), cols(b)); } yield; for (let i = 0; i < ns; i++) { const a = ARCH + i * ds, b = a + ds; strip(o, a, b, [FOOT_Y, FOOT_Y], [108, 108], rows, cols(a), cols(b)); strip(o, a, b, [108, 108], [crown(a), crown(b)], high, cols(a), cols(b)); } yield;
    // the slanted roof behind its golden rim
    const n = [28, 16, 10][lod]; k.mat(L.stone, 0x8f948f, { weather: 3 }); const c = k.v(0, TOP - 11, BACK, 0, 1, 0, 0, 0), e = Array.from({ length: n + 1 }, (_, i) => { const p = at(full * i / n, crown(full * i / n) - 2)[0]; return k.v(p[0], p[1], p[2], 0, 1, 0, p[0], p[2]); }); for (let i = 0; i < n; i++) k.tri(c, e[i], e[i + 1]);
    gold(k); for (let i = 0; i < n; i++) { const a = full * i / n, b = full * (i + 1) / n, y: [number, number] = [crown(a), crown(b)]; strip(k, a, b, [y[0] - .9, y[1] - .9], [y[0] + .5, y[1] + .5], 1, 0, 1, .25); const q = (f: number, o: number, u: number): [V3, V3] => [at(f, crown(f) + u, o)[0], [0, 1, 0]]; quad(k, [q(a, .25, .5), q(b, .25, .5), q(b, -.6, .5), q(a, -.6, .5)], [[0, 0], [1, 0], [1, 1], [0, 1]]); if (lod < 2) { const w = (f: number, u: number): [V3, V3] => { const p = at(f, crown(f) + u, -.6); return [p[0], [-p[1][0], 0, -p[1][2]]]; }; quad(k, [w(b, -2.1), w(a, -2.1), w(a, .5), w(b, .5)], [[0, 0], [1, 0], [1, 1], [0, 1]]); } } }
  // the pale front: fins that stand close and hide most of the glass from the side
  white(k); { const n = [40, 20, 8][lod]; for (let i = 0; i < n; i++) { const f = -ARCH + (i + .5) * ARCH * 2 / n; rib(k, f, ARCH * 2 / n * [.42, .46, .62][lod], FOOT_Y, arch(f) - .3, () => .55, [14, 8, 5][lod]); if (i % 10 === 9) yield; } }
  // the golden seam, wide at the neck and thin at the foot
  gold(k); { const n = [26, 16, 8][lod], m = [12, 8, 4][lod], wide = (y: number) => .04 + .10 * Math.exp(-(((y - 124) / 22) ** 2)); for (const e of [-1, 1]) { for (let j = 0; j < m; j++) { const y = (t: number) => FOOT_Y + (108 - FOOT_Y) * t / m, p = (t: number, o: number) => at(e * ARCH * (1 + o * wide(y(t))), y(t), .8), q = [p(j, 0), p(j, 1), p(j + 1, 1), p(j + 1, 0)]; quad(k, e > 0 ? q : [q[1], q[0], q[3], q[2]], [[0, 0], [1, 0], [1, 1], [0, 1]]); } for (let i = 0; i < n; i++) { const f0 = e * ARCH * Math.sin(Math.PI / 2 * i / n), f1 = e * ARCH * Math.sin(Math.PI / 2 * (i + 1) / n), p = (f: number, o: number): [V3, V3] => { const y = arch(f), g = wide(y); return at(f * (1 + o * g), y + o * g * 30 * Math.sqrt(Math.max(0, 1 - (f / ARCH) ** 2)) + (o - 1) * .3, .8); }, q = [p(f0, 0), p(f1, 0), p(f1, 1), p(f0, 1)], uv: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]]; quad(k, e > 0 ? q : [q[1], q[0], q[3], q[2]], uv); } } } yield;
  // the long fins at the sides, free of the wall below
  { const n = [16, 9, 5][lod]; for (const e of [-1, 1]) for (const s of [0, 1]) { if (s) gold(k); else coat(k); const edge = (t: number) => .5 + 2.9 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .8 * (1 - .35 * t), y0 = 40, y1 = 128; for (let j = 0; j < n; j++) { const f = e * Math.PI * .54, P = (t: number, o: number, g: number): V3 => at(f + g * (.5 + .06 * Math.sin(Math.PI * t)) * .07, y0 + (y1 - y0) * t, o)[0], a = j / n, b = (j + 1) / n, N = at(f, 90)[1], A: V3 = [N[2], 0, -N[0]];
    if (s) { const m = (o: V3[]) => quad(k, o.map(v => [v, N]), [[0, 0], [.5, 0], [.5, 1], [0, 1]]); m([P(a, edge(a) + .04, -1), P(a, edge(a) + .04, 1), P(b, edge(b) + .04, 1), P(b, edge(b) + .04, -1)]); } else for (const g of [-1, 1]) { const q: V3[] = [P(a, -.2, g), P(a, edge(a), g), P(b, edge(b), g), P(b, -.2, g)]; quad(k, (g > 0 ? [q[1], q[0], q[3], q[2]] : q).map(v => [v, [A[0] * g, 0, A[2] * g]]), [[0, a * 20], [2, a * 20], [2, b * 20], [0, b * 20]]); } } } } yield;
  // viewing floor: a ring of light, and the golden canopy in front of it
  k.mat(L.plain, 0xffe9bd, { weather: 0, vary: 0, glow: .55 }); { const n = [32, 18, 10][lod]; for (let i = 0; i < n; i++) strip(k, full * i / n, full * (i + 1) / n, [167.6, 167.6], [169.8, 169.8], 1, 0, 1, .14); }
  gold(k); { const n = [14, 8, 4][lod], half = .62, tip = (f: number) => .35 + 7.6 * Math.max(0, 1 - Math.abs(f / half)) ** .72, droop = (f: number) => 1.9 * Math.max(0, 1 - Math.abs(f / half)) ** 1.2; const P = (f: number, o: number, y: number): V3 => at(f, y, o)[0]; for (let i = 0; i < n * 2; i++) { const a = -half + half * i / n, b = a + half / n, up = (o: V3[], m: V3) => quad(k, o.map(v => [v, m]), [[0, 0], [1, 0], [1, 1], [0, 1]]), T = 174.2;
    const a0 = P(a, -.3, T), b0 = P(b, -.3, T), a1 = P(a, tip(a), T - droop(a)), b1 = P(b, tip(b), T - droop(b)), th = .55; up([a1, b1, b0, a0], [0, .97, .24]); const lo = (v: V3, d: number): V3 => [v[0], v[1] - d, v[2]]; up([lo(a0, 2.4), lo(b0, 2.4), lo(b1, th), lo(a1, th)], [0, -.9, .43]); up([lo(a1, th), lo(b1, th), b1, a1], at((a + b) / 2, T)[1]); } }
}
/** The tower with its podium, as MAKE in blocks.ts wants it. */
export function* beacon(o: Site, seed: number, W: number, D: number) {
  const { k, f, lod } = o; void seed; yield* body(k, o.w, lod);
  const pod = rounded(W - 4, D - 5, 0, -4, 7, lod === 2 ? 2 : 6), rim = rounded(W - 3, D - 4, 0, -3.5, 7.5, lod === 2 ? 2 : 6); wrap(o.w, pod, .3, FOOT_Y - .6, { kind: F.lobby, color: 0x6b5a3c, cell: [CELL[F.lobby][0], FOOT_Y - .9] }); slab(white(k), rim, FOOT_Y - .7, FOOT_Y + .5); slab(k.mat(L.stone, 0xb9b0a0, { weather: 3 }), rounded(W - 1, D - 2, 0, -1.6, 7.5, lod === 2 ? 2 : 5), 0, .3, false); gold(k); slab(k, rounded(W - 2.8, D - 3.8, 0, -3.4, 7.5, lod === 2 ? 2 : 6), FOOT_Y - .95, FOOT_Y - .7);
  // two canopies with three round toes each
  for (const s of [-1, 1]) { const x = s * 6.6, toes: [number, number][] = [], n = lod === 2 ? 3 : 7; toes.push([x - 3.4, -4]); for (let t = -1; t <= 1; t++) for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); toes.push([x + t * 2.5 + Math.cos(a) * 1.25 + t * .25, -.55 + (t ? 0 : .75) + Math.sin(a) * 1.35]); } toes.push([x + 3.4, -4]); slab(gold(k), toes, 4.5, 4.95); if (lod < 2) { f.mat(L.metal, 0xe2e0d8, { metal: .6, weather: 0 }); for (const e of [-2.4, 2.4]) f.cyl([x + e, .3, -.9], [x + e, 4.5, -.9], .13, .13, 12, false); shelf(k.mat(L.plain, 0xfff1cf, { weather: 0, glow: .5 }), x - 2.6, x + 2.6, 4.47, -3.8, -1.2, -1); } }
  board(o, { a: 'Tháp Pollan', b: 'Đài ngắm cảnh · Văn phòng · Thư viện', bg: '#14202a', ink: '#f3d79a', sub: '#ffffff' }, 9.4, 1.5, 0, 6.35, -3.95);
  if (lod === 0) for (const x of [-15.5, -12.4, 12.4, 15.5]) potPlant(f, o.pl, x, .3, -2.9, 1.7, 0xe6e1d6, Math.abs(x) > 14 ? 0 : 1);
}
/** One light shape for the far view, seen from all over the island. */
export function distant(): THREE.BufferGeometry { const k = new Kit(() => 0, .45, 5); k.lean = true; k.far = true; for (const _ of body(k, undefined, 2)); slab(white(k), rounded(35, 30, 0, -4, 7, 2), 0, FOOT_Y); return k.build(); }
