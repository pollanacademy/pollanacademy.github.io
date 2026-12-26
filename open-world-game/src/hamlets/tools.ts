/** What the four places share: walls with openings, roofs, windows, lanterns, tables, a penguin. In the manner of world/kit.ts. */
import { hex, type Kit, type V3 } from '../world/kit.ts';
import { L } from '../world/bake.ts';
import type { Brush } from '../city/library.ts';
import type { Signs } from '../town/signs.ts';
import { clean, edge, flat, ringOf, steel } from '../coast/pieces.ts';

export { clean, edge, flat, ringOf, steel, L };
export const { PI, cos, sin, min, max, abs, sqrt } = Math; export const tau = 2 * PI;
export const by = (lod: number, a: number, b: number, c: number) => [a, b, c][lod];
/** An even wall: no change of tone between its pieces. */
export const even = (weather = 4) => ({ weather, vary: 0 });
export type Hole = readonly [x0: number, x1: number, y0: number, y1: number];
/** A wall in x and y with openings, `t` thick, its front at z. */
export function wall(k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, t: number, holes: Hole[] = []) {
  const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[1]])])].filter(x => x >= x0 && x <= x1).sort((a, b) => a - b); let from = xs[0];
  const cut = (x: number) => holes.filter(h => h[0] < x && h[1] > x).sort((a, b) => a[2] - b[2]), same = (a: Hole[], b: Hole[]) => a.length === b.length && a.every((h, i) => h === b[i]);
  for (let i = 1; i < xs.length; i++) { const here = cut((xs[i - 1] + xs[i]) / 2); if (i + 1 < xs.length && same(here, cut((xs[i] + xs[i + 1]) / 2))) continue; let y = y0; for (const h of [...here, [0, 0, y1, y1] as Hole]) { if (h[2] - y > 0.01) k.box(xs[i] - from, h[2] - y, t, (xs[i] + from) / 2, (y + h[2]) / 2, z - t / 2, { b: 0, uv: 'local' }); y = max(y, h[3]); } from = xs[i]; }
}
/** An upright slab with a convex outline in x and y, from z0 back to z1. */
export function plate(k: Kit, pts: readonly (readonly [number, number])[], z0: number, z1: number) {
  k.fresh1(); const n = pts.length, area = pts.reduce((a, p, i) => { const q = pts[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), P = area > 0 ? pts : [...pts].reverse();
  for (const s of [1, -1]) { const v = P.map(p => k.v(p[0], p[1], s > 0 ? z0 : z1, 0, 0, s, p[0], p[1])); for (let i = 1; i + 1 < n; i++) if (s > 0) k.tri(v[0], v[i], v[i + 1]); else k.tri(v[0], v[i + 1], v[i]); }
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l; k.quad(k.v(a[0], a[1], z0, nx, ny, 0, 0, 0), k.v(a[0], a[1], z1, nx, ny, 0, 0, z0 - z1), k.v(b[0], b[1], z1, nx, ny, 0, l, z0 - z1), k.v(b[0], b[1], z0, nx, ny, 0, l, 0)); }
}
/** Yin-yang tiles: rows of round tiles from the ridge `a` (y, z) down to the eave `b`, from x0 to x1, with the edge of every course showing near by. */
export function tiles(k: Kit, x0: number, x1: number, a: readonly [number, number], b: readonly [number, number], lod: number, color = 0x8c4a34) {
  const w = x1 - x0, rows = Math.round(w / 0.27), len = Math.hypot(b[0] - a[0], b[1] - a[1]), courses = lod ? 1 : Math.round(len / 0.42), ny = abs(b[1] - a[1]) / len, nz = (a[0] - b[0]) / len * Math.sign(b[1] - a[1]); k.mat(L.plain, color, { weather: 5, vary: 0.06 });
  if (lod > 1) { k.sheet(1, 1, (u, v) => [x0 + u * w, a[0] + (b[0] - a[0]) * v + 0.05, a[1] + (b[1] - a[1]) * v], { two: true }); return; }
  for (let c = 0; c < courses; c++) { const t0 = c / courses, t1 = min(1, (c + 1.12) / courses); k.sheet(rows * (lod ? 2 : 4), 1, (u, v) => { const t = t0 + (t1 - t0) * v, q = abs(sin(u * rows * PI)), h = 0.075 * sqrt(q) + 0.035 * v; return [x0 + u * w, a[0] + (b[0] - a[0]) * t + ny * h, a[1] + (b[1] - a[1]) * t + nz * h]; }, { flip: b[1] > a[1] }); }
  k.mat(L.plain, 0x5f3426, { weather: 4 }).sheet(1, 1, (u, v) => [x0 + u * w, a[0] + (b[0] - a[0]) * v - 0.05, a[1] + (b[1] - a[1]) * v], { two: true }); // the boards under them
}
/** A silk lantern hanging with its middle at y. Shapes: 0 round, 1 garlic, 2 long, 3 like a top. */
const SHAPES: [number, number][][] = [[[0.34, -0.88], [0.68, -0.68], [0.92, -0.36], [1, 0], [0.92, 0.36], [0.68, 0.68], [0.34, 0.88]], [[0.3, -0.95], [0.8, -0.62], [1, -0.2], [0.86, 0.2], [0.5, 0.62], [0.3, 1.1]], [[0.4, -1.25], [0.62, -1.05], [0.72, 0], [0.62, 1.05], [0.4, 1.25]], [[0.26, -1.15], [0.95, 0.12], [1, 0.3], [0.34, 0.8]]];
export const SILK = [0xd62b26, 0xf2a51e, 0xe0568a, 0x2f8fb0, 0x3f9a4a, 0xf4e6c4, 0x7a4aa8, 0xf07a26];
export function lantern(k: Kit, lod: number, x: number, y: number, z: number, r: number, color: number, shape = 0, from = 0) {
  const p = SHAPES[shape % 4], t = p[p.length - 1], f = p[0]; if (from > y && lod < 2) k.mat(L.plain, 0x2b2320, clean).cyl([x, from, z], [x, y + t[1] * r, z], 0.006, 0.006, 4, false);
  k.mat(L.plain, color, { glow: 0.36, weather: 0, vary: 0.03 }).lathe((lod > 1 ? [f, p[p.length >> 1], t] : p).map(q => [q[0] * r, q[1] * r]), by(lod, 12, 8, 6), x, y, z); if (lod > 1) return;
  k.mat(L.plain, 0x3a2218, clean); for (const [q, s] of [[t, 1], [f, -1]] as const) k.cyl([x, y + q[1] * r - 0.02, z], [x, y + q[1] * r + 0.03, z], q[0] * r * 1.08, q[0] * r * 1.08, 6, true); if (!lod) k.mat(L.plain, color, { ...clean, glow: 0.1 }).cyl([x, y + (f[1] - 0.12) * r, z], [x, y + (f[1] - 1.15) * r, z], r * 0.05, r * 0.15, 5, false);
}
/** A cord from a to b that hangs `sag` low in the middle: its points. */
export const cord = (a: V3, b: V3, sag: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] as V3; });
/** A pane that is dark by day and lit at night in some of the rooms; `warm`: lit all day. */
export const pane = (k: Kit, w: number, h: number, x: number, y: number, z: number, warm = false) => k.mat(L.plain, warm ? 0xffc06a : 0x4b5a60, { weather: 0, vary: 0, rough: 0.25, metal: warm ? 0 : 0.2, glow: warm ? 0.3 : 0.08 }).box(w, h, 0.03, x, y, z, flat);
/** A board with a sign on it and a frame round it. */
export function board(k: Kit, sg: Signs, lod: number, w: number, h: number, x: number, y: number, z: number, a: string, b: string, bg: string, ink: string, sub: string, rim = 0x4a2c1a) {
  k.mat(L.wood, rim, { weather: 1 }).box(w + 0.1, h + 0.1, 0.06, x, y, z, edge(lod, 0.012)); if (lod > 1) { k.mat(L.plain, parseInt(bg.slice(1), 16), clean).box(w, h, 0.02, x, y, z + 0.03, flat); return; } sg.face(k, w, h, x, y, z + 0.034, a, b, { bg, ink, sub });
}
/** Four-legged table with its top at h. */
export function table(k: Kit, lod: number, x: number, z: number, w: number, d: number, h: number, c: number, y = 0) {
  k.mat(L.wood, c, { weather: 2 }).box(w, 0.05, d, x, y + h - 0.025, z, edge(lod, 0.01)); if (lod > 1) { k.box(w * 0.86, h - 0.05, d * 0.8, x, y + h / 2 - 0.025, z, flat); return; } for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.06, h - 0.05, 0.06, x + a * (w / 2 - 0.07), y + h / 2 - 0.025, z + b * (d / 2 - 0.07), flat);
}
export function seat(k: Kit, lod: number, x: number, z: number, c: number, y = 0, h = 0.44) { k.mat(L.wood, c, { weather: 2 }).box(0.34, 0.04, 0.34, x, y + h - 0.02, z, flat); if (lod < 2) for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.035, h - 0.04, 0.035, x + a * 0.13, y + h / 2 - 0.02, z + b * 0.13, flat); }
/** Our penguin, 1 m high for s = 1, looking along +z. `ice`: carved out of ice. `wing`: the right one lifted. */
export function penguin(k: Kit, lod: number, s: number, o: { ice?: boolean; wing?: boolean; scarf?: number } = {}) {
  const n = by(lod, 22, 12, 8), m = o.ice ? { weather: 0, vary: 0.02, rough: 0.14, metal: 0.1 } : { weather: 1, vary: 0.02, rough: 0.55 }, dark = o.ice ? 0x74b8d6 : 0x1f3a52, pale = o.ice ? 0xeefaff : 0xf8f4ea, gold = o.ice ? 0x4a9cc2 : 0xf2a12a; k.push(0, 0, 0, 0, 0, 0, s);
  k.mat(L.plain, dark, m).lathe([[0.001, 0.05], [0.2, 0.06], [0.29, 0.18], [0.31, 0.34], [0.27, 0.52], [0.2, 0.64], [0.215, 0.74], [0.2, 0.86], [0.13, 0.96], [0.001, 1]], n); k.mat(L.plain, pale, m).rock(0.235, 0.27, 0.2, 0, 0.34, 0.125, { det: lod ? 1 : 2, rough: 0, sq: 0 }); for (const a of [-1, 1]) k.rock(0.095, 0.105, 0.07, a * 0.072, 0.79, 0.15, { det: lod ? 1 : 2, rough: 0, sq: 0 });
  k.mat(L.plain, gold, m).lathe([[0.05, 0], [0.034, 0.07], [0.001, 0.12]], 8, 0, 0, 0).rock(0.055, 0.028, 0.1, 0, 0.735, 0.24, { det: 1, rough: 0, sq: 0 }); for (const a of [-1, 1]) k.rock(0.095, 0.035, 0.14, a * 0.13, 0.035, 0.09, { det: 1, rough: 0, sq: 0 });
  if (lod < 2) { k.mat(L.plain, o.ice ? 0x2f6f92 : 0x16181a, { ...clean, rough: 0.2 }); for (const a of [-1, 1]) k.rock(0.026, 0.032, 0.02, a * 0.075, 0.81, 0.215, { det: 1, rough: 0, sq: 0 }); }
  k.mat(L.plain, dark, m); for (const a of [-1, 1]) { const up = o.wing && a > 0; k.push(a * 0.27, 0.56, 0, 0, 0, up ? 2.3 : a * 0.32); k.rock(0.05, 0.2, 0.1, 0, -0.17, 0, { det: lod ? 0 : 1, rough: 0, sq: 0 }); k.pop(); }
  if (o.scarf !== undefined) { k.mat(L.plain, o.scarf, { weather: 0, vary: 0.05 }).tube(ringOf(0.215, by(lod, 18, 10, 6), 0.65), 0.05, by(lod, 8, 5, 4)).box(0.1, 0.28, 0.04, 0.1, 0.5, 0.29, { r: [-0.15, 0, 0.12], b: 0 }); } k.pop();
}
/** A tree of the cold hills, 6 m for s = 1; `snow`: how much lies on it. */
export function pine(b: Brush, seed: number, snow: number) {
  const { k, pl, lod } = b, n = by(lod, 9, 7, 4); k.mat(L.bark, 0x6a5240, { weather: 5 }).cyl([0, -0.2, 0], [0, 5.6, 0], 0.16, 0.03, by(lod, 8, 5, 4), false); const R = k.rnd;
  if (lod > 1) { const d = k.detail; k.detail = 1; for (let i = 0; i < 4; i++) { const y = 0.8 + 1.4 * i, r = 1.75 - 0.4 * i; k.mat(L.plain, 0x55805c, { weather: 0, vary: 0.05 }).lathe([[r, y], [0.001, y + 1.9]], 6); if (snow) k.mat(L.plain, 0xf4f8fb, { weather: 0, vary: 0.01, rough: 0.8 }).lathe([[r * 0.86, y + 0.42], [0.001, y + 2]], 6); } k.detail = d; return; }
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 1 + 4.5 * t, r = (1.75 - 1.5 * t) * (0.92 + 0.12 * sin(seed + i * 2.3)), h = lod > 1 ? 1.9 : 0.95, seg = by(lod, 14, 9, 6), wob = (u: number) => 1 + 0.13 * sin(u * tau * 5 + i * 1.7 + seed) + 0.07 * sin(u * tau * 9 + i); 
    k.mat(lod ? L.plain : L.leafy, lod ? [0x55805c, 0x5e8a62, 0x4d7654][i % 3] : [0x5f9068, 0x68986c, 0x568460][i % 3], { weather: 0, vary: 0.05 }).sheet(seg, lod ? 1 : 2, (u, v) => { const a = u * tau, q = r * v * wob(u); return [cos(a) * q, y + h * (1 - v) - 0.16 * v * v - 0.14 * v * abs(sin(u * tau * 5 + i)), sin(a) * q]; }, { two: lod < 2 });
    if (snow) k.mat(L.plain, 0xf4f8fb, { weather: 0, vary: 0.01, rough: 0.8 }).sheet(seg, lod ? 1 : 2, (u, v) => { const a = u * tau, q = r * (0.72 + 0.12 * snow + 0.16 * abs(sin(u * tau * 2.5 + i))) * v * wob(u + 0.03) * (0.88 + 0.12 * sin(u * tau * 3 + i * 2)); return [cos(a) * q, y + h * (1 - v * 0.8) + 0.07 * (1 - v) + 0.035 - 0.12 * v * v, sin(a) * q]; }); }
  if (!lod) for (let i = 0; i < 90; i++) { const t = R(), a = R() * tau, r = (1.75 - 1.5 * t) * 0.93; pl.blade([cos(a) * r, 0.86 + 4.5 * t, sin(a) * r], [cos(a), -0.35, sin(a)], 0.3, 0.05, 0x3f6a48, { seg: 1, sway: 0.05, dir: [0, -1, 0], bend: 0.2 }); }
}
export const css = (h: number) => '#' + h.toString(16).padStart(6, '0'); export { hex };
