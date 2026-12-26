/** The large set for the villa: a corner sofa in two parts, stone, walnut, a wide screen, an island with stools. New and calm; the old carved pieces stand beside it. */
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { BRASS, S, books, chrome, cloth, cool, creased, cushion, gloss, leaf, soft, wood } from './craft.ts';

const OAT = 0xbfb09a, WALNUT = 0x5f3d28, DARK = 0x2a2420, STONE = 0xd9ccb4, SAGE = 0x7f8f7b, CLAY = 0xb0654a, INDIGO = 0x3d5263;
const stone = (k: Kit, c = STONE, rough = 0.5) => k.mat(L.plain, c, { weather: 0, vary: 0.03, rough });
const lit = (k: Kit, c: number, glow: number) => k.mat(L.plain, cool(c), { weather: 0, vary: 0, glow, rough: 0.3 });
/** The body both parts of the sofa share: a dark plinth set back, a low base, a back from `x0` to `x1`. */
function base(k: Kit, w: number, d: number, x0: number, x1: number) {
  k.mat(L.plain, DARK, { weather: 0, rough: 0.8 }).box(w - 0.12, 0.09, d - 0.12, 0, 0.045, 0, { b: 0 }); cloth(k, OAT); soft(k, w, 0.17, d, 0, 0.17, 0, { r: 0.03, n: 5 });
  soft(k, x1 - x0, 0.5, 0.2, (x0 + x1) / 2, 0.48, -d / 2 + 0.1, { r: 0.07, puff: 0.004, n: 7 });
}
const seat = (k: Kit, w: number, d: number, x: number, z: number, s: number) => { cloth(k, 0xc9bba5); soft(k, w - 0.012, 0.18, d, x, 0.335, z, { r: 0.055, puff: 0.014, n: 8, f: creased(0.003, s) }); };
/** Loose cushion leaning on the back. */
const back = (k: Kit, w: number, x: number, z: number, s: number) => cushion(k, 0xc9bba5, w, 0.4, 0.17, x, 0.6, z, [-0.2, 0, 0], s);
/** Thin band between two lines, in the plane of a picture. */
const band = (k: Kit, w: number, z: number, lo: (u: number) => number, hi: (u: number) => number, n = 26) => k.sheet(n, 1, (u, v) => [(u - 0.5) * w, lo(u) + (hi(u) - lo(u)) * v, z], { uv: (u, v) => [u, v] });

/** What a screen shows, `pw` by `H` round x 0 at height y, on the plane e: a river at dusk. */
export function dusk(k: Kit, pw: number, H: number, y: number, e: number) {
  const lo = y - H / 2, q = pw / 1.63, flat = (t: number) => () => lo + H * t, wave = (t: number, a: number, f: number, p: number) => (u: number) => lo + H * (t + a * Math.sin(u * f + p) + a * 0.5 * Math.sin(u * f * 2.7 + p * 2)), mix = (C: number[], t: number) => { const x = Math.min(C.length - 1.001, t * (C.length - 1)), i = Math.floor(x), f = x - i; return [16, 8, 0].reduce((s, b) => s * 256 + Math.round(((C[i] >> b) & 255) * (1 - f) + ((C[i + 1] >> b) & 255) * f), 0); };
  const n = k.detail < 0.6 ? 8 : 40, sky = [0xffd48a, 0xf6a868, 0xd9806a, 0x8f6a8a, 0x4a5a86, 0x2a4066], sea = [0xf0b070, 0xb98078, 0x6a6a86, 0x35506e, 0x24405a]; for (let i = 0; i < n; i++) { lit(k, mix(sky, (i + 0.5) / n), 0.56 - 0.2 * (i / n)); band(k, pw, e, flat(0.46 + (0.54 * i) / n), flat(0.46 + (0.54 * (i + 1)) / n), 1); lit(k, mix(sea, 1 - (i + 0.5) / n), 0.3 + 0.22 * (i / n)); band(k, pw, e, flat((0.46 * i) / n), flat((0.46 * (i + 1)) / n), 1); }
  const X = 0.3 * q; for (const [r, g] of [[0.15, 0.62], [0.11, 0.7], [0.075, 0.95]]) { lit(k, r > 0.1 ? 0xffcf88 : 0xfff0c8, g); k.push(X, lo + H * 0.56, e + 0.0006 + (0.15 - r) * 0.004); k.sheet(24, 1, (u, v) => [Math.cos(u * 6.2832) * r * q * v, Math.sin(u * 6.2832) * r * q * v, 0], {}); k.pop(); }
  for (const [t, a, f, p, c, g, z] of [[0.55, 0.03, 9, 1, 0x7a5a78, 0.36, 0.0014], [0.5, 0.022, 14, 4, 0x4a4566, 0.3, 0.002]]) { lit(k, c, g); band(k, pw, e + z, flat(0.455), wave(t, a, f, p)); } lit(k, 0xffd08a, 0.72); for (let i = 0; i < 12; i++) k.box((0.06 + ((i * 37) % 5) * 0.022) * 2 * q * (0.5 + i / 14), 0.006 * q, 0.001, X + (((i * 13) % 5) - 2) * 0.012 * q, lo + H * (0.435 - i * 0.02), e + 0.0014, { b: 0 });
  k.mat(L.plain, 0x0a0d10, { weather: 0, vary: 0, rough: 1.6 }); band(k, pw, e + 0.0026, flat(0), wave(0.13, 0.03, 7, 2)); for (const [x, t, b] of [[-0.64, 0.8, 0.09], [-0.5, 0.6, -0.05], [0.7, 0.66, -0.07]]) { const top: V3 = [(x + b) * q, lo + H * t, e + 0.003]; k.tube([[x * q, lo + H * 0.1, e + 0.003], [(x + b * 0.35) * q, lo + H * t * 0.55, e + 0.003], top], 0.009 * q, 4); for (let i = 0; i < 11; i++) { const a = -0.75 + i * 0.47, l = 0.17 * q, m = l * 0.09; k.sheet(6, 1, (u, v) => [top[0] + Math.cos(a) * l * u, top[1] + (Math.sin(a) * l * u) * 0.7 - 0.42 * l * u * u + (v - 0.5) * m * 2 * Math.sin(Math.PI * (0.15 + 0.85 * u)), e + 0.0034], { two: true }); } }
}
export const GRAND: Record<string, (k: Kit) => void> = {
  bigsofa(k) {
    // the arm is on the right of whoever sits, the other end meets the corner piece
    const W = 2, D = 0.98; base(k, W, D, -W / 2, W / 2); cloth(k, OAT); soft(k, 0.2, 0.42, D - 0.02, -W / 2 + 0.1, 0.4, 0.01, { r: 0.07, puff: 0.004, n: 7 });
    for (const [x, s] of [[-0.35, 1], [0.55, 2]]) { seat(k, 0.9, 0.78, x, 0.1, s); back(k, 0.86, x, -0.2, s * 3); }
    cushion(k, CLAY, 0.46, 0.42, 0.15, -0.55, 0.61, -0.02, [-0.3, 0.28, 0.05], 5); cushion(k, SAGE, 0.5, 0.32, 0.13, 0.66, 0.57, 0.0, [-0.32, -0.14, 0], 6, 0xece3d2);
    // a throw over the arm
    cloth(k, 0x8a9a90); k.sheet(8, 14, (u, v) => { const s = (v - 0.5) * 0.86, a = Math.max(-1, Math.min(1, s / 0.13)), e = Math.max(0, Math.abs(s) - 0.13); return [-W / 2 + 0.1 + a * 0.108, 0.619 - (1 - Math.sqrt(1 - a * a * 0.96)) * 0.05 - e * 0.97 + 0.002 * Math.sin(u * 30), 0.22 + (u - 0.5) * 0.42 + 0.012 * Math.sin(v * 9)]; }, { two: true });
  },
  chaise(k) {
    const W = 0.98, D = 1.72; base(k, W, D, -W / 2, W / 2); cloth(k, OAT); soft(k, 0.2, 0.42, 0.96, W / 2 - 0.1, 0.4, -D / 2 + 0.49, { r: 0.07, puff: 0.004, n: 7 });
    cloth(k, 0xc9bba5); soft(k, 0.77, 0.18, 0.72, -0.1, 0.335, -0.31, { r: 0.055, puff: 0.01, n: 8, f: creased(0.003, 7) }); soft(k, 0.965, 0.18, 0.79, 0, 0.335, 0.45, { r: 0.055, puff: 0.012, n: 8, f: creased(0.003, 9) });
    back(k, 0.74, -0.1, -0.56, 11); cushion(k, INDIGO, 0.46, 0.42, 0.15, -0.16, 0.61, -0.36, [-0.3, -0.2, 0.04], 12);
  },
  stonetable(k) {
    // one long slab on two rounded blocks, a smaller round one tucked against it
    stone(k); for (const s of S) soft(k, 0.16, 0.28, 0.44, s * 0.36, 0.14, 0, { r: 0.06, n: 6 }); stone(k, 0xe2d7c2, 0.36); soft(k, 1.2, 0.06, 0.68, 0, 0.31, 0, { r: 0.028, n: 9, f: p => { const q = Math.max(0, Math.abs(p[0]) - 0.36) / 0.24; return [p[0], p[1], p[2] * (1 - 0.34 * q * q)]; } });
    k.mat(L.plain, 0xc7b79b, { weather: 0, rough: 0.6 }); for (const [z, a] of [[-0.14, 0.05], [0.06, -0.04], [0.18, 0.03]]) k.box(0.92, 0.0008, 0.004, 0, 0.3402, z, { b: 0, r: [0, a, 0] });
  },
  cinema(k) {
    // a long low console, the wood in quiet drawers, and a wide flat screen showing a river at dusk
    const W = 2.6, D = 0.42, T = 0.44; k.mat(L.plain, DARK, { weather: 0, rough: 0.9 }).box(W - 0.24, 0.09, D - 0.12, 0, 0.045, -0.02, { b: 0 }); wood(k, WALNUT, 0.03).box(W, 0.3, D, 0, 0.24, 0, { b: 0.006 }); stone(k, 0xe2d7c2, 0.34).box(W + 0.02, 0.03, D + 0.02, 0, T - 0.035, 0, { b: 0.006 });
    for (let i = 0; i < 4; i++) { k.mat(L.wood, i % 2 ? 0x6a4630 : 0x654129, { weather: 0, vary: 0.02, rough: 0.7 }).box(0.632, 0.26, 0.016, -0.966 + i * 0.644, 0.232, D / 2 + 0.004, { b: 0.003 }); k.mat(L.plain, DARK, { weather: 0 }).box(0.632, 0.012, 0.012, -0.966 + i * 0.644, 0.375, D / 2 + 0.002, { b: 0 }); }
    lit(k, 0xffd9a0, 0.8).box(W - 0.2, 0.008, 0.01, 0, 0.082, D / 2 - 0.07, { b: 0 });
    const w = 1.66, h = 0.94, y = 0.52 + h / 2, z = -0.05; gloss(k, 0x17191b, 0.35).box(w, h, 0.03, 0, y, z, { b: 0.005 }); chrome(k, 0x3a3d40, 0.5); for (const s of S) k.box(0.03, 0.1, 0.16, s * 0.52, 0.475, z, { b: 0.004 }).box(0.05, 0.012, 0.24, s * 0.52, 0.427, z, { b: 0.003 });
    dusk(k, w - 0.03, h - 0.036, y, z + 0.0165);
    // a sound bar and two pots
    gloss(k, 0x25282a, 0.7); soft(k, 0.9, 0.055, 0.08, 0, 0.452, 0.13, { r: 0.022, n: 5 }); gloss(k, 0xb0654a, 0.6).lathe([[0.001, 0], [0.05, 0], [0.085, 0.07], [0.07, 0.15], [0.03, 0.2], [0.034, 0.225], [0.024, 0.225], [0.02, 0.19]], 22, 1.08, 0.42, 0); gloss(k, 0xe9e2d2, 0.6).lathe([[0.001, 0], [0.06, 0], [0.07, 0.04], [0.06, 0.09], [0.05, 0.09], [0.055, 0.045], [0.001, 0.02]], 22, 1.2, 0.42, 0.07); books(k, -1.24, -1.02, 0.42, -0.02, 0.24, 8);
  },
  bigrug(k) {
    // thick wool, warm grey with a pale line drawn round it twice and the flow of a river across
    const W = 3.4, D = 2.6, y = 0.012, at = (x0: number, x1: number, z0: number, z1: number, c: number, h: number) => { k.mat(L.plain, c, { weather: 0, vary: 0.01, rough: 1.4 }); const n = k.detail > 0.6 ? 8 : 3, a = k.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) k.v(x0 + ((x1 - x0) * i) / n, h, z0 + ((z1 - z0) * j) / n, 0, 1, 0, i / n, j / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = a + j * (n + 1) + i; k.quad(q, q + n + 1, q + n + 2, q + 1); } };
    k.mat(L.plain, 0xe6dcc8, { weather: 0, rough: 1.4 }).box(W, y, D, 0, y / 2, 0, { b: 0.004 }); at(-W / 2 + 0.05, W / 2 - 0.05, -D / 2 + 0.05, D / 2 - 0.05, 0xb09c86, y + 0.0012); cloth(k, 0xe6dcc8); for (const [e, t] of [[0.17, 0.014], [0.215, 0.006]]) { for (const s of S) { k.box(W - 2 * e, 0.002, t, 0, y + 0.0014, s * (D / 2 - e), { b: 0 }); k.box(t, 0.002, D - 2 * e, s * (W / 2 - e), y + 0.0014, 0, { b: 0 }); } }
    for (const [i, c, t] of [[0, 0xc4b39c, 0.09], [1, 0x8a7a6a, 0.05], [2, 0xd9cbb4, 0.03], [3, 0x6f7f7a, 0.022]] as const) { cloth(k, c); k.sheet(k.detail > 0.6 ? 36 : 18, 1, (u, v) => { const x = (u - 0.5) * (W - 0.5), q = 0.42 * Math.sin(u * 4.6 + 0.5 + i * 0.16) + (i - 1.4) * 0.24 + 0.05 * Math.sin(u * 11 + i); return [x, y + 0.002, q + (0.5 - v) * t * 2 * (0.6 + 0.4 * Math.sin(u * 3.1))]; }); }
  },
  areca(k) {
    // a cluster of golden cane in a tall pot of dark clay
    gloss(k, 0x4a423b, 0.8).lathe([[0.001, 0], [0.13, 0], [0.19, 0.16], [0.2, 0.36], [0.185, 0.4], [0.17, 0.4], [0.175, 0.35], [0.001, 0.34]], 26); const r = rng(12), n = 15;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, q = 0.02 + 0.07 * Math.sqrt(i / n), h = 1.95 - 0.95 * (i / n) + r() * 0.1, out = 0.3 + 0.34 * (i / n) + r() * 0.08, dx = Math.sin(a), dz = Math.cos(a), at = (t: number): V3 => [dx * (q + out * t ** 2.1), 0.34 + (h - 0.34) * Math.sin(t * 1.75) / 0.985 * (t < 0.9 ? 1 : 1 - (t - 0.9) * 0.5), dz * (q + out * t ** 2.1)];
      k.mat(L.plain, 0xa9a45a, { weather: 0, vary: 0.05, rough: 0.6 }).tube([0, 0.25, 0.5, 0.75, 1].map(at), t => 0.011 - 0.008 * t, 6);
      const m = k.detail > 0.9 ? 15 : k.detail > 0.6 ? 11 : 7; for (let j = 0; j < m; j++) { const t = 0.42 + (0.58 * (j + 0.5)) / m, p = at(t), l = (0.3 - 0.17 * Math.abs(t - 0.62) * 2) * (0.9 + r() * 0.2); for (const s of S) { const ang = a + s * (1.15 - 0.55 * (t - 0.42)); k.mat(L.plain, [0x5f8a3e, 0x6f9a48, 0x4f7a38][(i + j) % 3], { weather: 0, vary: 0.06, rough: 0.55 }); k.sheet(1, 2, (u, v) => { const w = (u - 0.5) * 0.034 * (1 - v ** 2.2) * (k.detail > 0.9 ? 1 : 1.35); return [p[0] + Math.sin(ang) * l * v + Math.cos(ang) * w, p[1] + 0.06 * v - 0.17 * v * v, p[2] + Math.cos(ang) * l * v - Math.sin(ang) * w]; }, { two: true }); } }
    }
  },
  fiddle(k) {
    // a broad-leaved fig on a bare stem, in a woven basket
    k.mat(L.plain, 0xb98e58, { weather: 0, vary: 0.05, rough: 1 }).lathe([[0.001, 0], [0.15, 0], [0.19, 0.12], [0.185, 0.3], [0.172, 0.3], [0.17, 0.26], [0.001, 0.25]], 24); k.mat(L.plain, 0x8f6a3c, { weather: 0, rough: 1 }); for (let i = 1; i < 6; i++) k.lathe([[0.163 + 0.026 * Math.min(1, i / 2.4), i * 0.05 - 0.004], [0.169 + 0.026 * Math.min(1, i / 2.4), i * 0.05], [0.163 + 0.026 * Math.min(1, i / 2.4), i * 0.05 + 0.004]], 24);
    const stem = (P: V3[], a: number) => k.mat(L.plain, 0x75604a, { weather: 0, rough: 0.9 }).tube(P, t => a * (1 - 0.45 * t), 8), r = rng(5); stem([[0, 0.24, 0], [0.03, 0.8, 0.01], [-0.01, 1.3, 0], [0.02, 1.72, 0.02]], 0.02); stem([[0.02, 0.95, 0], [0.13, 1.2, 0.06], [0.17, 1.5, 0.08]], 0.013); stem([[0, 1.1, 0], [-0.12, 1.32, -0.05], [-0.15, 1.56, -0.06]], 0.012);
    for (const [x, z, y0, y1, n] of [[0.01, 0.01, 1.2, 1.76, 15], [0.16, 0.08, 1.24, 1.54, 9], [-0.14, -0.06, 1.3, 1.6, 9]]) for (let i = 0; i < n; i++) { const t = i / n; leaf(k, [x, y0 + (y1 - y0) * t, z], i * 2.4 + x * 9, 0.35 + t * 0.75, 0.3 + r() * 0.07 - t * 0.06, 0.1, [0x3f6b36, 0x4d7a3e, 0x355c31][i % 3], { droop: 0.7, n: 6 }); }
  },
  island(k) {
    // a slab that runs down to the floor at both ends, fluted wood between, set back where one sits
    const W = 1.9, D = 0.9, H = 0.92; stone(k, 0xe4dccd, 0.3); k.box(W, 0.05, D, 0, H - 0.025, 0, { b: 0.006 }); for (const s of S) k.box(0.05, H - 0.05, D, s * (W / 2 - 0.025), (H - 0.05) / 2, 0, { b: 0.005, g: 'y' }); k.mat(L.plain, 0xb9ab95, { weather: 0, rough: 0.5 }); for (const [z, a, l] of [[-0.2, 0.09, 1.5], [0.12, -0.06, 1.2], [0.26, 0.05, 0.9]]) k.box(l, 0.0008, 0.005, z, H + 0.0002, z, { b: 0, r: [0, a, 0] });
    k.mat(L.plain, 0x3a2a20, { weather: 0 }).box(W - 0.1, H - 0.05, 0.55, 0, (H - 0.05) / 2, -0.155, { b: 0 }); const n = k.detail > 0.6 ? 44 : 22; wood(k, 0x8a5f3f, 0.05); for (let i = 0; i < n; i++) k.box(((W - 0.12) / n) * 0.72, H - 0.12, 0.02, -W / 2 + 0.06 + ((i + 0.5) * (W - 0.12)) / n, (H + 0.02) / 2, 0.128, { b: k.detail > 0.9 ? 0.004 : 0, g: 'y' });
    wood(k, 0x8a5f3f, 0.03); for (let i = 0; i < 3; i++) for (const [y, h] of [[0.27, 0.34], [0.66, 0.36]]) k.box((W - 0.14) / 3 - 0.006, h, 0.018, (i - 1) * ((W - 0.1) / 3), y, -0.438, { b: 0.003 }); lit(k, 0xffd9a0, 0.75).box(W - 0.14, 0.008, 0.008, 0, H - 0.058, 0.15, { b: 0 });
  },
  barstool(k) {
    // turned legs, a woven seat, a low bent back
    const H = 0.66; wood(k, WALNUT, 0.03); for (const x of S) for (const z of S) k.cyl([x * 0.15, H - 0.02, z * 0.14], [x * 0.19, 0, z * 0.18], 0.015, 0.011, 8); for (const [y, q] of [[0.24, 0.98], [0.3, 0.94]]) for (const s of S) if (y < 0.26) k.cyl([-0.176 * q, y, s * 0.166], [0.176 * q, y, s * 0.166], 0.008, 0.008, 6, false); else k.cyl([s * 0.172, y, -0.16], [s * 0.172, y, 0.16], 0.008, 0.008, 6, false);
    k.mat(L.plain, 0xc79f66, { weather: 0, vary: 0.04, rough: 0.9 }); soft(k, 0.4, 0.05, 0.38, 0, H, 0, { r: 0.022, puff: -0.006, n: 6 }); k.mat(L.plain, 0xa47d48, { weather: 0, rough: 1 }); if (k.detail > 0.6) for (let i = -5; i <= 5; i++) k.box(0.36, 0.002, 0.004, 0, H + 0.0225, i * 0.03, { b: 0 }); wood(k, WALNUT, 0.03); for (const s of S) k.cyl([s * 0.16, H, -0.17], [s * 0.18, H + 0.2, -0.2], 0.01, 0.009, 7); k.tube(Array.from({ length: 9 }, (_, i): V3 => { const t = i / 4 - 1; return [t * 0.2, H + 0.2, -0.205 + 0.05 * t * t]; }), 0.016, 8, true);
  },
  bigart(k) {
    // the delta from above: arms of the river between fields
    const W = 1.7, H = 1.1; wood(k, WALNUT, 0.02); for (const s of S) { k.box(W, 0.02, 0.04, 0, s * (H / 2 - 0.01), 0, { b: 0.003 }); k.box(0.02, H - 0.04, 0.04, s * (W / 2 - 0.01), 0, 0, { b: 0.003 }); } k.mat(L.plain, 0xefe7d6, { weather: 0, rough: 1 }).box(W - 0.04, H - 0.04, 0.02, 0, 0, -0.004, { b: 0 });
    const C = [0xe9dcc0, 0x8d9a86, 0x3d5263, 0xc9b48a, 0x6f8a78, 0xb0654a, 0xe2cfa6, 0x4f6f7a, 0xa7ab8c, 0xd9b98a], n = C.length, w = W - 0.16, h = H - 0.16, y = (i: number, u: number) => (i === 0 ? -h / 2 : i === n ? h / 2 : -h / 2 + (h * i) / n + (h / n) * (0.95 * Math.sin(u * 5.2 + i * 0.35) * Math.sin(u * 3.14 + 0.2) + 0.35 * Math.sin(u * 13 + i * 1.3)));
    C.forEach((c, i) => { k.mat(L.plain, c, { weather: 0, vary: 0.02, rough: 1 }); band(k, w, 0.0072, u => y(i, u), u => Math.min(h / 2, Math.max(y(i, u), y(i + 1, u))), 30); }); k.mat(L.plain, BRASS, { metal: 0.8, weather: 0, rough: 0.45 }); for (const i of [2, 5, 7]) k.tube(Array.from({ length: 24 }, (_, j): V3 => { const u = j / 23; return [(u - 0.5) * w, y(i, u), 0.0075]; }), 0.0022, 4);
  },
  lotus(k) {
    // two books and a jar with lotus
    k.mat(L.plain, INDIGO, { weather: 0, rough: 0.7 }).box(0.3, 0.028, 0.23, -0.07, 0.015, 0.0, { b: 0.003, r: [0, 0.08, 0] }); k.mat(L.plain, 0xe2cfa6, { weather: 0, rough: 0.7 }).box(0.26, 0.024, 0.2, -0.075, 0.042, 0.005, { b: 0.003, r: [0, -0.1, 0] }); gloss(k, 0x7fa39a, 0.3).lathe([[0.001, 0], [0.045, 0], [0.066, 0.05], [0.06, 0.11], [0.032, 0.15], [0.036, 0.165], [0.026, 0.165], [0.024, 0.14]], 24, 0.14, 0, 0);
    for (const [x, z, h, o] of [[0.02, 0.0, 0.46, 1], [-0.07, 0.03, 0.38, 0.55], [0.09, -0.03, 0.35, 0.8], [0.05, 0.06, 0.3, 0.4]]) {
      const t: V3 = [0.14 + x, h, z]; k.mat(L.plain, 0x6a8a4a, { weather: 0, rough: 0.7 }).tube([[0.14, 0.13, 0], [0.14 + x * 0.4, h * 0.65, z * 0.4], t], 0.0035, 5); for (const [m, q, l] of o > 0.5 ? [[7, 0.95 * o, 0.075], [6, 0.5 * o, 0.07]] : [[5, 0.16, 0.065]]) for (let i = 0; i < m; i++) { const a = (i / m) * 6.283 + q; k.mat(L.plain, i % 2 ? 0xe98fa8 : 0xf2b3c2, { weather: 0, vary: 0.03, rough: 0.8 }); k.sheet(2, 3, (u, v) => { const w = (u - 0.5) * 0.045 * Math.sin(Math.PI * (0.12 + 0.86 * v)), r = l * Math.sin(q) * Math.sin(v * 1.5), up = l * v * Math.cos(q * 0.75); return [t[0] + Math.sin(a) * r + Math.cos(a) * w, t[1] + up, t[2] + Math.cos(a) * r - Math.sin(a) * w]; }, { two: true }); }
      if (o > 0.5) k.mat(L.plain, 0xe8c85a, { weather: 0, rough: 0.8 }).lathe([[0.004, 0], [0.013, 0.016], [0.001, 0.018]], 10, ...t);
    }
    leaf(k, [0.14, 0.15, 0], 2.3, 1.0, 0.2, 0.07, 0x5f8a52, { droop: 0.8, n: 6 });
  },
};
