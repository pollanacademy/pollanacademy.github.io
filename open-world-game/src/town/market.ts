/** The market hall of Chợ Cũ (nhà lồng chợ): a cement front with arches and a clock tower, and behind it an open hall under two tiers of tiles. Origin in the middle of the front, looking down +Z. */
import type { Collider } from '../core/collide.ts';
import type { Brush } from '../city/library.ts';
import { L } from '../world/bake.ts';
import { ridge, tiledSlope } from '../world/joinery.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { silkLantern } from './bits.ts';

type P2 = [number, number];
const PI = Math.PI, WALL = 0xecc563, TRIM = 0xf7efda, WOOD = 0x2f6b66, flat = { b: 0 };
/** Half its width, and its depth. */
export const HALL = { w: 10, d: 26 };
const ARCHES: { c: number; r: number; spring: number }[] = [{ c: -7.4, r: 1.3, spring: 2.5 }, { c: -4.05, r: 1.3, spring: 2.5 }, { c: 0, r: 1.75, spring: 2.8 }, { c: 4.05, r: 1.3, spring: 2.5 }, { c: 7.4, r: 1.3, spring: 2.5 }];
const ROWS = [-4, -8, -12, -16, -20, -24], TOWER = { w: 4.2, y0: 7.2, y1: 11.6 };
type Goods = 'fruit' | 'veg' | 'fish' | 'spice' | 'baskets' | 'flowers';
/** Stalls stand in four rows and look at the middle aisle. */
export const STANDS: { x: number; z: number; rot: number; goods: Goods }[] = [-7.35, -3.35, 3.35, 7.35].flatMap((x, i) => [-4.6, -8.9, -13.2, -17.5, -21.8].map((z, j) => ({ x, z, rot: x < 0 ? PI / 2 : -PI / 2, goods: ([['spice', 'baskets', 'spice', 'veg', 'veg'], ['fruit', 'fruit', 'veg', 'fish', 'fish'], ['flowers', 'fruit', 'veg', 'veg', 'fish'], ['baskets', 'baskets', 'fruit', 'flowers', 'spice']] as Goods[][])[i][j] })));

function front(k: Kit, main: boolean) {
  const n = k.detail > 0.6 && !k.far ? 14 : k.far ? 5 : 8, W = HALL.w, foot: P2[] = [[-W, 0]]; for (const a of ARCHES) { foot.push([a.c - a.r, 0]); for (let i = 0; i <= n; i++) { const t = PI * (1 - i / n); foot.push([a.c + Math.cos(t) * a.r, a.spring + Math.sin(t) * a.r]); } foot.push([a.c + a.r, 0]); } foot.push([W, 0]);
  const m = k.far ? 4 : 10, curl = (x0: number, y0: number, x1: number, y1: number): P2[] => Array.from({ length: m + 1 }, (_, i) => { const t = i / m; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * (1 - Math.cos((t * PI) / 2))]; });
  const right: P2[] = [[W, 5.9], [5.6, 6.7], ...curl(5.4, 7.7, 2.1, 9.9)], top: P2[] = [...right, ...(main ? [] : [[0, 10.4] as P2]), ...right.map(([x, y]): P2 => [-x, y]).reverse()];
  k.push(0, 0, -0.2); k.mat(L.plaster, WALL, { weather: 5, vary: 0.02 }).poly([...foot, ...top], 0.4, { b: k.far ? 0 : 0.012, uv: 'local' }); k.mat(L.plaster, TRIM, { weather: 5, vary: 0.02 }); for (let i = 0; i + 1 < top.length; i++) k.beam([top[i][0], top[i][1], 0], [top[i + 1][0], top[i + 1][1], 0], 0.56, 0.13, flat); k.pop();
  k.mat(L.plaster, TRIM, { weather: 4, vary: 0.02 }); k.box(2 * W + 0.2, 0.16, 0.3, 0, 4.98, 0.08, flat); k.box(2 * W + 0.3, 0.1, 0.42, 0, 5.1, 0.12, flat); if (k.far) return;
  for (const x of [-W + 0.25, -5.72, -2.3, 2.3, 5.72, W - 0.25]) { k.box(0.44, 4.9, 0.12, x, 2.45, 0.05, { b: 0.012 }); k.box(0.56, 0.6, 0.2, x, 0.3, 0.07, { b: 0.015 }); k.box(0.56, 0.16, 0.2, x, 4.7, 0.07, { b: 0.015 }); }
  for (const a of ARCHES) { const R = a.r + 0.1, q = n, P = (t: number): V3 => [a.c - Math.cos(t) * R, a.spring + Math.sin(t) * R, 0.05]; for (let i = 0; i < q; i++) k.beam(P((PI * i) / q), P((PI * (i + 1.04)) / q), 0.2, 0.12, flat); k.box(0.24, 0.42, 0.2, a.c, a.spring + R + 0.06, 0.08, { top: [1.3, 1], b: 0.012 }); for (const s of [-1, 1]) k.box(0.3, 0.12, 0.5, a.c + s * (a.r + 0.08), a.spring - 0.04, -0.16, { b: 0.012 }); }
  if (main) for (const x of [-7.6, 7.6]) { k.mat(L.deco, 0x5f9a8c, { weather: 1, vary: 0 }).box(2.4, 0.5, 0.05, x, 5.58, 0.02, { b: 0, uv: 'local' }); }
}
/** Square tower with a clock on every side, louvres below it, a tiled cap and the penguin of the town on top. */
function tower(b: Brush) {
  const { k, sg, lod } = b, { w, y0, y1 } = TOWER, h = w / 2, far = lod === 2, zc = -h + 0.35; k.push(0, 0, zc);
  k.mat(L.plaster, WALL, { weather: 5, vary: 0.02 }).box(w, y1 - y0 + 1.6, w, 0, (y0 + y1) / 2 - 0.8, 0, { b: far ? 0 : 0.015, uv: 'local' }); k.mat(L.plaster, TRIM, { weather: 4, vary: 0.02 }); for (const [y, o, t] of [[y0 + 0.5, 0.24, 0.14], [y1 - 0.02, 0.36, 0.18], [y1 + 0.14, 0.6, 0.14]]) k.box(w + o, t, w + o, 0, y, 0, flat);
  for (let i = 0; i < 4; i++) {
    k.push(0, 0, 0, (i * PI) / 2); k.push(0, 0, h); if (!far) for (const s of [-1, 1]) k.mat(L.plaster, TRIM, { weather: 4 }).box(0.4, y1 - y0 - 0.6, 0.1, s * (h - 0.2), (y0 + y1) / 2 + 0.25, 0.03, { b: 0.01 });
    const cy = y1 - 1.35, N = far ? 10 : 28; k.push(0, cy, 0, 0, PI / 2); k.mat(L.plaster, TRIM, { weather: 2 }).lathe([[1.06, 0], [1.06, 0.12], [0.92, 0.12], [0.9, 0.06]], N); k.mat(L.plain, 0xfbf8ec, { weather: 0, vary: 0, glow: 0.12 }).lathe([[0.92, 0.05], [0.001, 0.055]], N); k.pop();
    if (!far) { k.mat(L.plain, 0x27302e, { weather: 0, vary: 0 }); for (let j = 0; j < 12; j++) { const a = (j * PI) / 6; k.box(j % 3 ? 0.04 : 0.075, j % 3 ? 0.12 : 0.2, 0.015, Math.sin(a) * 0.74, cy + Math.cos(a) * 0.74, 0.07, { r: [0, 0, -a], b: 0 }); } for (const [a, l, t] of [[-0.92, 0.42, 0.075], [1.05, 0.64, 0.05]]) k.box(t, l, 0.012, (Math.sin(a) * l) / 2, cy + (Math.cos(a) * l) / 2, 0.082, { r: [0, 0, -a], b: 0 }); k.mat(L.metal, 0xd9a93a, { metal: 0.7, weather: 0 }).box(0.13, 0.13, 0.03, 0, cy, 0.085, { b: 0.01 }); }
    if (i && !far) { k.mat(L.wood, WOOD, { weather: 3 }); for (let j = 0; j < 7; j++) k.box(1.5, 0.1, 0.05, 0, y0 + 0.75 + j * 0.13, 0.03, { r: [0.5, 0, 0], b: 0 }); } k.pop(); k.pop();
  }
  // tiled cap
  const e = h + 0.42, T = 0.72, S = Math.hypot(1, T), yc = y1 + 0.2; for (let i = 0; i < 4; i++) { k.push(0, 0, 0, (i * PI) / 2); if (far) { k.mat(L.tile, 0xa8583a, { weather: 5 }); const v = (x: number, y: number, z: number) => k.v(x, y, z, 0, 1 / S, T / S, x, z); k.tri(v(-e, yc, e), v(e, yc, e), v(0, yc + e * T, 0)); } else tiledSlope(k, [-e, yc, e], [1, 0, 0], [0, T / S, -1 / S], 2 * e, e * S, { w: 0.3, ex: 0.34, keep: p => Math.abs(p[0]) <= p[2] + 0.12 }); k.pop(); }
  const y2 = yc + e * T - 0.12; gold(k, y2, far); k.pop();
  if (!far) sg.face(k, 3.9, 0.92, 0, 6.6, 0.42, 'CHỢ CŨ', 'Phường Chợ Cũ · Pollan', { bg: '#8a3226', ink: '#fff3d4', sub: '#f3cf7a', line: '#e0b04a' }); k.mat(L.plaster, TRIM, { weather: 4 }).box(4.1, 1.1, 0.06, 0, 6.6, 0.38, { b: far ? 0 : 0.012 });
}
/** A golden penguin, wings half open, on a ball. */
function gold(k: Kit, y: number, far: boolean) {
  const n = far ? 6 : 18; k.push(0, y, 0); k.mat(L.metal, 0xe0ab35, { metal: 0.75, rough: 0.55, weather: 0, vary: 0.02 }).lathe([[0.001, 0], [0.34, 0.02], [0.3, 0.16], [0.13, 0.2], [0.12, 0.3], [0.26, 0.34], [0.3, 0.42], [0.42, 0.62], [0.45, 0.86], [0.38, 1.14], [0.27, 1.32], [0.29, 1.46], [0.27, 1.6], [0.16, 1.72], [0.001, 1.76]], n, 0, 0, 0, 1, 0.88);
  if (!far) { for (const s of [-1, 1]) { k.rock(0.09, 0.36, 0.2, s * 0.48, 0.92, 0.04, { det: 2, rough: 0, sq: 0 }); k.rock(0.15, 0.05, 0.2, s * 0.17, 0.36, 0.26, { det: 1, rough: 0, sq: 0 }); } k.mat(L.metal, 0xf2cf6a, { metal: 0.6, rough: 0.5, weather: 0 }).rock(0.07, 0.05, 0.15, 0, 1.5, 0.3, { det: 1, rough: 0, sq: 0 }); } k.pop();
}
export function hall(b: Brush) {
  const { k, sg, lod } = b, far = lod === 2, W = HALL.w, D = HALL.d; k.far = far; front(k, true); k.push(0, 0, -D, PI); front(k, false); k.pop(); tower(b);
  // floor of cement tiles, two greys with a red run down the middle
  const floor = (x0: number, x1: number, c: number) => { k.mat(L.deco, c, { weather: 2, vary: 0 }); const n = far ? 1 : 6, st = k.n; for (let i = 0; i <= n; i++) for (const x of [x0, x1]) k.v(x, 0.02, -(D * i) / n, 0, 1, 0, x, (D * i) / n, 0.72); for (let i = 0; i < n; i++) { const q = st + i * 2; k.quad(q, q + 1, q + 3, q + 2); } }; floor(-W, -1.6, 0xb9b3a4); floor(-1.6, 1.6, 0xb8705a); floor(1.6, W, 0xb9b3a4);
  // two tiers of roof: the lower one runs round the clerestory
  const tier = (s: number, x0: number, y0: number, x1: number, y1: number) => {
    const l = Math.hypot(x1 - x0, y1 - y0), V: V3 = [(-s * (x0 - x1)) / l, (y1 - y0) / l, 0], O: V3 = [s * x0, y0, s > 0 ? -0.35 : -D + 0.35], U: V3 = [0, 0, -s], len = D - 0.7;
    if (far) { k.mat(L.tile, 0xa8583a, { weather: 5, vary: 0 }); const N: V3 = [(s * (y1 - y0)) / l, (x0 - x1) / l, 0], v = (u: number, q: number) => k.v(O[0] + V[0] * q, O[1] + V[1] * q, O[2] + U[2] * u, ...N, u, q); k.quad(v(0, 0), v(len, 0), v(len, l), v(0, l)); }
    else tiledSlope(k, O, U, V, len, l, { w: 0.42, ex: 0.46, moss: 5 });
    k.mat(L.wood, 0x8f6d4c, { weather: 0, vary: 0.02 }); k.sheet(1, far ? 1 : 6, (u, v) => [s * (x0 + (x1 - x0) * u), y0 + (y1 - y0) * u - 0.07, -0.4 - (D - 0.8) * v], { two: true });
  };
  for (const s of [-1, 1]) { tier(s, W + 0.7, 4.0, 4.5, 6.55); tier(s, 5.2, 7.45, 0, 9.75); k.mat(L.wood, WOOD, { weather: 3, vary: 0.02 }); if (far) k.box(0.05, 1.1, D - 0.8, s * 4.6, 7.0, -D / 2, flat); else for (let j = 0; j < 6; j++) k.box(0.05, 0.13, D - 0.8, s * 4.62, 6.68 + j * 0.15, -D / 2, { r: [0, 0, s * 0.6], b: 0 }); }
  if (!far) ridge(k, [0, 9.8, -0.5], [0, 9.8, -D + 0.5], 0.16);
  /** Underside of the tiles over `x`: what hangs here hangs from them. */
  const under = (x: number) => { const a = Math.abs(x); return a > 4.5 ? 4 + (W + 0.7 - a) * 0.411 - 0.05 : 9.75 - a * 0.442 - 0.05; };
  // columns and trusses
  for (const z of ROWS) {
    for (const [x, h] of [[-W + 0.3, 4.2], [-4.6, 7.5], [4.6, 7.5], [W - 0.3, 4.2]]) { k.mat(L.plaster, TRIM, { weather: 4, vary: 0.02 }).box(0.34, h, 0.34, x, h / 2, z, far ? flat : { b: 0.012 }); if (!far) { k.mat(L.plaster, 0x5f9a8c, { weather: 3 }).box(0.38, 1.1, 0.38, x, 0.55, z, { b: 0.012 }); } }
    if (far) continue; k.mat(L.wood, 0x6f523a, { weather: 1 }); k.beam([-4.6, 7.42, z], [4.6, 7.42, z], 0.14, 0.22, flat); k.beam([0, 7.42, z], [0, 9.6, z], 0.12, 0.12, flat); for (const s of [-1, 1]) { k.beam([s * 4.6, 6.2, z], [s * (W - 0.3), 4.12, z], 0.12, 0.18, flat); k.beam([s * 4.6, 7.4, z], [0, 9.55, z], 0.12, 0.18, flat); k.beam([s * 2.3, 7.42, z], [s * 2.3, 8.5, z], 0.1, 0.1, flat); }
    if (lod === 0) for (const x of [-6, 0, 6]) { const y = under(x), d = y - (x ? 3.1 : 4.1); k.mat(L.plain, 0x2a2c2b, { weather: 0 }).cyl([x, y, z - 2], [x, y - d, z - 2], 0.012, 0.012, 4, false); k.mat(L.metal, 0x2f6b66, { metal: 0.3, weather: 1 }).lathe([[0.05, y - d + 0.12], [0.3, y - d - 0.06], [0.28, y - d - 0.07], [0.04, y - d + 0.08]], 14, x, 0, z - 2); k.mat(L.plain, 0xfff0cc, { weather: 0, vary: 0, glow: 0.75 }).rock(0.085, 0.1, 0.085, x, y - d - 0.03, z - 2, { det: 1, rough: 0, sq: 0 }); }
  }
  for (const s of [-1, 1]) { k.mat(L.plaster, WALL, { weather: 6, vary: 0.02 }); for (const [z0, z1] of [[-0.4, -8], [-12, -D + 0.4]]) k.box(0.2, 0.75, z0 - z1, s * (W - 0.3), 0.38, (z0 + z1) / 2, { b: far ? 0 : 0.012, uv: 'local' }); }
  if (far) return;
  for (const [x, z, t, u] of [[0, -3.4, 'Trái cây', 'Fruit'], [0, -11.4, 'Rau cải', 'Vegetables'], [0, -19.4, 'Cá tôm', 'Fish'], [-5.4, -3.4, 'Khô · Gia vị', 'Dried goods'], [5.4, -3.4, 'Đồ đan lát', 'Baskets']] as const) { const y = 3.75; k.mat(L.plain, 0x2a2c2b, { weather: 0 }); for (const e of [-0.8, 0.8]) k.cyl([x + e, y + 0.2, z], [x + e, under(x + e), z], 0.01, 0.01, 4, false); k.mat(L.wood, WOOD, { weather: 1 }).box(2.0, 0.5, 0.05, x, y, z, { b: 0.008 }); for (const f of [1, -1]) { k.push(x, y, z, f > 0 ? 0 : PI); sg.face(k, 1.9, 0.42, 0, 0, 0.032, t, u, { bg: '#2f6b66', ink: '#fff6dc', sub: '#f3cf7a' }); k.pop(); } }
  if (lod === 0) for (const a of ARCHES) if (a.c) { silkLantern(k, a.c, 3.05, 0.35, 0.2, a.c < -5 || a.c > 5 ? 0xf0b63a : 0xd9402f, 0.5, 4.9); k.mat(L.wood, WOOD, { weather: 1 }).beam([a.c, 4.9, -0.05], [a.c, 4.9, 0.4], 0.05, 0.05, flat); }
}
/** Its solid parts in its own frame. */
export function hallSolids(): Collider[] {
  const W = HALL.w, D = HALL.d, o: Collider[] = [], edge = [-W, ...ARCHES.flatMap(a => [a.c - a.r, a.c + a.r]), W], b = (x: number, z: number, hx: number, hz: number, top?: number): Collider => ({ t: 'b', x, z, hx, hz, rot: 0, ...(top ? { top } : {}) });
  for (const z of [-0.2, -D + 0.2]) for (let i = 0; i < edge.length; i += 2) o.push(b((edge[i] + edge[i + 1]) / 2, z, (edge[i + 1] - edge[i]) / 2, 0.24));
  for (const s of [-1, 1]) for (const [z0, z1] of [[-0.4, -8], [-12, -D + 0.4]]) o.push(b(s * (W - 0.3), (z0 + z1) / 2, 0.14, (z0 - z1) / 2)); for (const z of ROWS) for (const x of [-4.6, 4.6]) o.push(b(x, z, 0.19, 0.19)); o.push(b(-W + 0.3, -12, 0.19, 0.19), b(W - 0.3, -12, 0.19, 0.19));
  for (const s of STANDS) o.push(b(s.x, s.z, 0.75, 1.45)); return o;
}
