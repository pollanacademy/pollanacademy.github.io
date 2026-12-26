/** What sets the dearer homes apart: a tray ceiling with a line of light, large polished slabs, a wall of timber fins, framed walls, glass globes. */
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { LAMP, WALLS, type Home, type Wall } from './home.ts';
import type { Light } from './light.ts';

const S = [-1, 1], BRASS = 0xc9a55c, LINE = 0xffe2ae;
const edge = (d: number, r: number, lo: number) => lo + (1 - lo) * Math.min(1, Math.max(0, d) / r) ** 0.7;
const cuts = (a: number, b: number, step: number) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
/** A flat run facing up or down, lit corner by corner. `more` adds to the warm light. */
function run(k: Kit, X: number[], Z: number[], y: number, up: 1 | -1, lit: Light, shade: (x: number, z: number) => number, more: (x: number, z: number) => number, jitter = 0, grain = 1) {
  const g = k.glowFn, a = k.aoFn, s = k.n, w = X.length, n: V3 = [0, up, 0]; k.aoFn = null;
  for (const z of Z) for (const x of X) { k.glowFn = () => lit.warm(x, y, z, n) + more(x, z); k.v(x, y, z, 0, up, 0, x * grain + jitter, z * grain + jitter, lit.day(x, y, z, n) * shade(x, z)); }
  k.glowFn = g; k.aoFn = a; for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < w; i++) { const q = s + j * w + i; if (up > 0) k.quad(q + w, q + w + 1, q + 1, q); else k.quad(q, q + 1, q + w + 1, q + w); }
}
/** A border lowered all round, the light hidden behind its lip and washing over the raised middle. */
export function tray(k: Kit, h: Home, lit: Light, step: number) {
  const hw = h.w / 2, B = 0.75, y0 = h.h - 0.2, y1 = h.h, x1 = hw - B, z0 = -h.d + B, z1 = -B, near = (x: number, z: number) => Math.min(x1 - Math.abs(x), z1 - z, z - z0), shade = (x: number, z: number) => edge(Math.min(hw - Math.abs(x), -z, h.d + z), 0.6, 0.62), none = () => 0;
  k.mat(L.plain, 0xf7f0e2, { weather: 0, vary: 0, rough: 1.3 }); run(k, cuts(-x1, x1, step), cuts(z0, z1, step), y1, -1, lit, () => 1, (x, z) => 0.2 * Math.exp(-Math.max(0, near(x, z)) / 0.42));
  for (const s of S) { run(k, cuts(s > 0 ? x1 : -hw - 0.03, s > 0 ? hw + 0.03 : -x1, 0.4), cuts(-h.d - 0.03, 0.03, step), y0, -1, lit, shade, none); run(k, cuts(-x1, x1, step), s > 0 ? cuts(z1, 0.03, 0.4) : cuts(-h.d - 0.03, z0, 0.4), y0, -1, lit, shade, none); }
  const g = k.glowFn; for (const s of S) {
    k.box(0.05, 0.26, z1 - z0 + 0.1, s * (x1 + 0.025), y0 + 0.13, (z0 + z1) / 2, { b: 0 }); k.box(2 * x1, 0.26, 0.05, 0, y0 + 0.13, s > 0 ? z1 + 0.025 : z0 - 0.025, { b: 0 });
    k.glowFn = null; k.mat(L.plain, LINE, { weather: 0, vary: 0, glow: 0.86 }); k.box(0.022, 0.018, z1 - z0 - 0.06, s * (x1 - 0.012), y0 + 0.05, (z0 + z1) / 2, { b: 0 }); k.box(2 * x1 - 0.06, 0.018, 0.022, 0, y0 + 0.05, s > 0 ? z1 - 0.012 : z0 + 0.012, { b: 0 }); k.glowFn = g; k.mat(L.plain, 0xf7f0e2, { weather: 0, vary: 0, rough: 1.3 });
  }
  // a plain cornice where wall and ceiling meet
  for (const s of S) { k.box(0.05, 0.09, h.d, s * (hw - 0.025), y0 - 0.045, -h.d / 2, { b: 0.012 }); k.box(h.w, 0.09, 0.05, 0, y0 - 0.045, s > 0 ? -0.025 : -h.d + 0.025, { b: 0.012 }); }
}
/** Porcelain slabs of 1.2 by .6 m with joints of 2 mm, no two quite alike. */
export function slabs(k: Kit, h: Home, lit: Light, color: number, /** 1: the bare stone; less: polished, how rough */ rough = 1) {
  const mirror = rough < 1, r = rng(41), nx = Math.round(h.w / 1.2), nz = Math.round(h.d / 0.6), w = h.w / nx, d = h.d / nz, hw = h.w / 2, c = [color >> 16, (color >> 8) & 255, color & 255];
  k.mat(L.plain, 0x6b655c, { weather: 0, vary: 0, rough: 0.8 }); run(k, [-hw - 0.03, hw + 0.03], [-h.d - 0.03, 0.03], -0.003, 1, lit, () => 0.7, () => 0);
  for (let j = 0; j < nz; j++) for (let i = -1; i < nx; i++) {
    const off = (j % 2) * w * 0.5, x0 = Math.max(-hw, -hw + i * w + off), x1 = Math.min(hw, -hw + (i + 1) * w + off), z1 = -j * d, z0 = z1 - d; if (x1 - x0 < 0.02) continue; const v = 1 + (r() - 0.5) * (mirror ? 0.025 : 0.05), t = (r() - 0.5) * 5 * (c[0] / 230) * (mirror ? 0.4 : 1); k.fresh1();
    k.mat(mirror ? L.plain : L.stone, ((Math.min(255, c[0] * v + t) << 16) | (Math.min(255, c[1] * v) << 8) | Math.max(0, Math.min(255, c[2] * v - t))) >>> 0, { weather: 0, vary: 0, rough: mirror ? rough : 0.8 }); run(k, cuts(x0 + 0.001, x1 - 0.001, 0.4), cuts(z0 + 0.001, z1 - 0.001, 0.4), 0, 1, lit, (x, z) => edge(Math.min(hw - Math.abs(x), -z, h.d + z), 0.5, 0.6), () => 0, mirror ? 0 : r() * 9, mirror ? 0.0005 : 1); // polished: every slab from the same spot, stretched until nothing is left of the grain
  }
}
/** Timber fins from floor to ceiling on a dark ground, between two lines of light. In the frame of the wall. */
export function fins(k: Kit, a: number, w: number, y1: number, color: number) {
  k.push(a, 0, 0); k.mat(L.plain, 0x2a211a, { weather: 0, vary: 0, rough: 1 }).box(w, y1, 0.014, 0, y1 / 2, 0.008, { b: 0 }); const n = Math.round((w - 0.08) / (k.detail < 0.6 ? 0.085 : 0.058)), s = (w - 0.08) / n; k.mat(L.wood, color, { weather: 0, vary: 0.07, rough: 0.8 });
  for (let i = 0; i < n; i++) k.box(s * 0.56, y1, 0.034, -w / 2 + 0.04 + (i + 0.5) * s, y1 / 2, 0.03, { b: k.detail > 0.8 ? 0.003 : 0, g: 'y' }); const g = k.glowFn;
  for (const e of S) { k.mat(L.wood, color, { weather: 0, vary: 0 }).box(0.03, y1, 0.056, e * (w / 2 + 0.015), y1 / 2, 0.028, { b: 0.004, g: 'y' }); k.glowFn = null; k.mat(L.plain, LINE, { weather: 0, vary: 0, glow: 0.8 }).box(0.012, y1 - 0.1, 0.01, e * (w / 2 - 0.012), y1 / 2, 0.02, { b: 0 }); k.glowFn = g; }
  k.pop();
}
/** Thin mouldings that divide what is left of the wall into fields. */
export function fields(k: Kit, h: Home, id: Wall, y0: number, y1: number, color: number) {
  const len = WALLS(h)[id].len / 2, stop = [...h.openings.filter(o => o.wall === id).map(o => [o.a - o.w / 2 - (o.kind === 'open' || o.kind === 'louvre' ? 0.52 : 0.2), o.a + o.w / 2 + (o.kind === 'open' || o.kind === 'louvre' ? 0.52 : 0.2)]), ...(h.fins?.wall === id ? [[h.fins.a - h.fins.w / 2 - 0.1, h.fins.a + h.fins.w / 2 + 0.1]] : [])].sort((p, q) => p[0] - q[0]);
  k.mat(L.plain, color, { weather: 0, vary: 0, rough: 1 }); let a = -len; for (const [p, q] of [...stop, [len, len]]) { const l = p - a; if (l > 0.55) { const n = Math.max(1, Math.round(l / 1.5)), w = l / n; for (let i = 0; i < n; i++) { const c = a + (i + 0.5) * w, W = w / 2 - 0.12, m = (y0 + y1) / 2, H = (y1 - y0) / 2; for (const s of S) { k.box(0.03, 2 * H, 0.016, c + s * W, m, 0.006, { b: 0.006 }); k.box(2 * W + 0.03, 0.03, 0.016, c, m + s * H, 0.006, { b: 0.006 }); } } } a = Math.max(a, q); }
}
/** Five opal globes on brass, hanging at different heights. */
export function globes(k: Kit, h: Home) {
  const { x, z } = LAMP(h), g = k.glowFn, y0 = h.h; k.mat(L.plain, BRASS, { metal: 0.9, weather: 0, rough: 0.5 }).lathe([[0.001, 0], [0.24, 0], [0.24, -0.02], [0.001, -0.022]], 32, x, y0, z);
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.4, q = i ? 0.15 : 0, X = x + Math.sin(a) * q * 1.1, Z = z + Math.cos(a) * q * 1.1, y = 2.32 + [0, 0.34, 0.16, 0.46, 0.24][i], R = [0.1, 0.07, 0.085, 0.062, 0.075][i]; k.glowFn = g; k.mat(L.plain, BRASS, { metal: 0.9, weather: 0, rough: 0.5 }).cyl([X, y0, Z], [X, y + R, Z], 0.004, 0.004, 6, false).lathe([[0.001, 0.05], [0.014, 0.045], [0.03, 0.006], [0.028, -0.004], [0.001, 0]], 14, X, y + R - 0.006, Z); k.glowFn = null; k.mat(L.plain, 0xffecc8, { weather: 0, glow: 0.62, vary: 0 }).rock(R, R, R, X, y, Z, { det: 3, rough: 0, sq: 0 }); }
  k.glowFn = g;
}
