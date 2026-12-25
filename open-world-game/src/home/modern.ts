/** What a southern home of 2026 has beside its old wood: cold air, a screen, a signal, a socket. Also the painted glass of the delta and the fruit for Tết. */
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { BRASS, S, cool, gloss, metal, paper, soft, wood, type P2 } from './craft.ts';

const WHITE = 0xf5f6f4, DARK = 0x1d1f21, ring = (n: number, f: (a: number) => P2): P2[] => Array.from({ length: n }, (_, i) => f((i / n) * 6.283));
const disc = (x: number, y: number, r: number, n = 18, q = 1): P2[] => ring(n, a => [x + Math.cos(a) * r, y + Math.sin(a) * r * q]);
const lit = (k: Kit, c: number, glow = 0.5) => k.mat(L.plain, cool(c), { weather: 0, vary: 0, glow, rough: 0.4 });
const led = (k: Kit, x: number, y: number, z: number, c = 0x7fe0a0) => lit(k, c, 0.9).box(0.007, 0.007, 0.003, x, y, z, { b: 0 });
const cord = (k: Kit, P: V3[], c = 0xe9e9e6, r = 0.0028) => k.mat(L.plain, c, { weather: 0, vary: 0, rough: 0.7 }).tube(P, r, 5);
/** Plate with slightly rounded corners, lying on its back. */
const slab = (w: number, h: number, r: number): P2[] => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([u, v], q) => [0, 1, 2].map((i): P2 => { const a = (q + i / 2) * 1.5708; return [u * (w / 2 - r) + Math.cos(a) * r, v * (h / 2 - r) + Math.sin(a) * r]; }));
/** An open laptop, the hinge at the back: a page of words and a picture on it. */
export function laptop(k: Kit) {
  const c = 0xb9bdc1; k.push(0, 0.004, 0.02, 0, -Math.PI / 2); metal(k, c, 0.5).poly(slab(0.32, 0.22, 0.012), 0.013, { b: 0.002 }); k.pop(); gloss(k, 0x26282b, 0.7); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) k.box(0.0195, 0.002, 0.0165, -0.121 + i * 0.022, 0.0188, -0.052 + j * 0.0195, { b: 0 }); k.mat(L.plain, 0xa4a8ac, { weather: 0, rough: 0.4 }).box(0.1, 0.001, 0.058, 0, 0.0182, 0.076, { b: 0 });
  k.push(0, 0.014, -0.09, 0, -0.3); metal(k, c, 0.5).box(0.32, 0.21, 0.006, 0, 0.106, 0, { b: 0.002 }); gloss(k, DARK, 0.3).box(0.312, 0.202, 0.002, 0, 0.106, 0.004, { b: 0 }); lit(k, 0xe9eef2, 0.5).box(0.296, 0.176, 0.001, 0, 0.11, 0.0056, { b: 0 }); lit(k, 0x2f7a8a, 0.4).box(0.296, 0.022, 0.001, 0, 0.187, 0.0062, { b: 0 }); lit(k, 0xf0b63a, 0.45).box(0.1, 0.07, 0.001, -0.08, 0.125, 0.0062, { b: 0 }); lit(k, 0x4f9a5c, 0.4).box(0.1, 0.022, 0.001, -0.08, 0.1, 0.0066, { b: 0 }); for (let i = 0; i < 6; i++) lit(k, 0x7a858c, 0.3).box(0.13 - (i % 3) * 0.025, 0.006, 0.001, 0.058 - (i % 3) * 0.0125, 0.156 - i * 0.017, 0.0062, { b: 0 }); lit(k, 0x9aa5ab, 0.3).box(0.24, 0.006, 0.001, 0, 0.05, 0.0062, { b: 0 }); k.pop();
}
/** A phone lying down, its battery filling on the screen. */
export function phone(k: Kit, x: number, y: number, z: number, yaw: number, c = 0x35566f) { k.push(x, y, z, yaw); gloss(k, c, 0.3).box(0.074, 0.008, 0.156, 0, 0.004, 0, { b: 0.003 }); gloss(k, DARK, 0.2).box(0.068, 0.001, 0.15, 0, 0.0084, 0, { b: 0 }); lit(k, 0x5fd08a, 0.7).box(0.03, 0.001, 0.012, 0, 0.009, 0, { b: 0 }); k.pop(); }
export function router(k: Kit, x = 0, y = 0, z = 0) { k.push(x, y, z); gloss(k, WHITE, 0.45); soft(k, 0.22, 0.03, 0.14, 0, 0.018, 0, { r: 0.012, n: 5 }); for (const u of [-0.095, -0.035, 0.035, 0.095]) k.beam([u, 0.02, -0.068], [u * 1.12, 0.17, -0.085], 0.013, 0.007, { b: 0.002 }); for (let i = 0; i < 5; i++) led(k, -0.03 + i * 0.015, 0.02, 0.0705); k.pop(); }

export const MODERN: Record<string, (k: Kit) => void> = {
  aircon(k) {
    // hangs by its back; the flap stands a little open
    gloss(k, WHITE, 0.4); soft(k, 0.86, 0.27, 0.2, 0, 0.012, 0, { r: 0.045, n: 7, f: p => [p[0], p[1], p[2] > 0 ? p[2] * (1 - 0.3 * Math.max(0, -p[1] / 0.135)) : p[2]] }); k.mat(L.plain, 0x3a3f42, { weather: 0, rough: 0.9 }).box(0.76, 0.02, 0.07, 0, -0.118, 0.035, { b: 0 }); gloss(k, WHITE, 0.4).box(0.77, 0.008, 0.075, 0, -0.132, 0.07, { b: 0.003, r: [0.75, 0, 0] });
    k.mat(L.plain, 0xd3d7d8, { weather: 0, rough: 0.5 }).box(0.8, 0.003, 0.004, 0, -0.045, 0.099, { b: 0 }); lit(k, 0xbfeaf5, 0.75); for (const [x, a, b] of [[0.29, 1, 0], [0.316, 1, 1]]) { k.box(0.013, 0.003, 0.002, x, 0.03, 0.1005, { b: 0 }); k.box(0.013, 0.003, 0.002, x, 0.014, 0.1005, { b: 0 }); k.box(0.013, 0.003, 0.002, x, -0.002, 0.1005, { b: 0 }); k.box(0.003, 0.016, 0.002, x + 0.006, 0.022, 0.1005, { b: 0 }); k.box(0.003, 0.016, 0.002, x + (b ? 0.006 : -0.006) * a, 0.006, 0.1005, { b: 0 }); }
    // pipe along the wall into a white cover
    gloss(k, 0xeeefec, 0.6).box(0.12, 0.05, 0.05, -0.48, -0.06, -0.07, { b: 0.008 });
  },
  router(k) { router(k); cord(k, [[0.06, 0.012, -0.07], [0.07, 0.006, -0.1], [0.13, 0.004, -0.1], [0.15, 0.004, -0.05]], 0x2c2f30); },
  laptop(k) { laptop(k); gloss(k, 0x2c2f33, 0.5).rock(0.028, 0.017, 0.046, 0.21, 0.012, 0.06, { det: 2, rough: 0, sq: 0.1 }); },
  charger(k) {
    // a socket board, two chargers in it, two phones filling up
    gloss(k, WHITE, 0.45).box(0.26, 0.032, 0.065, 0, 0.016, -0.07, { b: 0.006 }); k.mat(L.plain, 0x33383a, { weather: 0 }); for (let i = 0; i < 4; i++) for (const s of S) k.box(0.004, 0.001, 0.011, -0.085 + i * 0.05 + s * 0.008, 0.0326, -0.07, { b: 0 }); lit(k, 0xe0523a, 0.6).box(0.014, 0.004, 0.02, 0.112, 0.033, -0.07, { b: 0 });
    for (const [x, u, a, c] of [[-0.085, -0.075, 0.15, 0x35566f], [0.015, 0.06, -0.12, 0xc97a8a]]) { gloss(k, WHITE, 0.4).box(0.03, 0.035, 0.036, x, 0.05, -0.07, { b: 0.005 }); cord(k, [[x, 0.055, -0.05], [x + 0.005, 0.04, -0.022], [u + 0.02, 0.006, -0.012], [u - 0.012, 0.005, 0.004], [u - Math.sin(a) * 0.08, 0.005, 0.066 - Math.cos(a) * 0.08 + 0.004]]); phone(k, u, 0, 0.07, a, c); }
  },
  hob(k) {
    gloss(k, 0x17191b, 0.18).box(0.3, 0.05, 0.36, 0, 0.03, 0, { b: 0.008 }); k.mat(L.plain, 0x7d8386, { weather: 0, rough: 0.4 }); k.push(0, 0.0555, -0.045).lathe([[0.1, 0], [0.103, 0.0004], [0.106, 0]], 32).lathe([[0.05, 0], [0.052, 0.0004], [0.054, 0]], 24).pop(); for (let i = 0; i < 4; i++) k.box(0.018, 0.0006, 0.018, -0.06 + i * 0.032, 0.0555, 0.145, { b: 0 }); lit(k, 0xe0523a, 0.8).box(0.034, 0.0008, 0.014, 0.095, 0.0556, 0.145, { b: 0 });
    metal(k, 0xc9cdcd, 0.45).lathe([[0.001, 0], [0.09, 0], [0.098, 0.012], [0.1, 0.1], [0.104, 0.104]], 28, 0, 0.056, -0.045); gloss(k, 0xbfd0d0, 0.15).lathe([[0.102, 0.104], [0.085, 0.122], [0.03, 0.138], [0.001, 0.14]], 28, 0, 0.056, -0.045); k.mat(L.plain, DARK, { weather: 0, rough: 0.5 }).lathe([[0.012, 0.138], [0.012, 0.15], [0.02, 0.158], [0.001, 0.165]], 12, 0, 0.056, -0.045); for (const s of S) k.tube([[s * 0.098, 0.13, -0.065], [s * 0.132, 0.134, -0.06], [s * 0.132, 0.134, -0.03], [s * 0.098, 0.13, -0.025]], 0.006, 6);
  },
  ledstrip(k) { gloss(k, WHITE, 0.6).box(1.6, 0.02, 0.012, 0, 0, -0.008, { b: 0.002 }); lit(k, 0xc79cff, 0.85).box(1.58, 0.011, 0.006, 0, 0, 0.001, { b: 0 }); cord(k, [[-0.8, 0, -0.006], [-0.83, -0.02, -0.006], [-0.83, -0.2, -0.008]]); },
  minifridge(k) {
    gloss(k, 0xd9dcdc, 0.42); soft(k, 0.46, 0.8, 0.42, 0, 0.42, -0.03, { r: 0.03, n: 5 }); gloss(k, 0xe6e8e7, 0.35); soft(k, 0.464, 0.77, 0.05, 0, 0.42, 0.205, { r: 0.02, n: 6 }); k.mat(L.plain, 0x565c5e, { weather: 0 }).box(0.44, 0.74, 0.012, 0, 0.42, 0.18, { b: 0 }); metal(k, 0x9aa0a2, 0.5).box(0.016, 0.24, 0.018, -0.2, 0.58, 0.238, { b: 0.005, g: 'y' }); k.mat(L.plain, DARK, { weather: 0 }); for (const x of S) for (const z of S) k.box(0.04, 0.03, 0.04, x * 0.18, 0.015, z * 0.15 - 0.03, { b: 0 });
    // two notes and a magnet
    for (const [x, y, c, r] of [[0.05, 0.62, 0xf6e08a, 0.08], [0.13, 0.55, 0xa9d5c0, -0.06]]) k.mat(L.plain, c, { weather: 0, rough: 1 }).box(0.07, 0.07, 0.001, x, y, 0.2312, { b: 0, r: [0, 0, r] }); gloss(k, 0xd9402f, 0.5).box(0.016, 0.016, 0.006, 0.05, 0.65, 0.234, { b: 0.003 });
  },
  water(k) {
    // hot and cold drinking water, the bottle upside down on top
    gloss(k, WHITE, 0.4); soft(k, 0.32, 0.98, 0.32, 0, 0.5, 0, { r: 0.028, n: 6 }); gloss(k, 0x2a2e31, 0.35).box(0.25, 0.27, 0.012, 0, 0.75, 0.155, { b: 0.006 }); for (const [x, c] of [[-0.06, 0x3f86c0], [0.06, 0xd0483a]]) { gloss(k, 0xe9ebea, 0.4).cyl([x, 0.83, 0.155], [x, 0.83, 0.2], 0.014, 0.014, 10).cyl([x, 0.835, 0.192], [x, 0.795, 0.192], 0.008, 0.007, 8); gloss(k, c, 0.4).box(0.026, 0.012, 0.03, x, 0.85, 0.185, { b: 0.004 }); } k.mat(L.plain, 0x4a4f52, { weather: 0, rough: 0.6 }).box(0.22, 0.012, 0.05, 0, 0.625, 0.172, { b: 0.003 }); led(k, 0, 0.865, 0.1625);
    gloss(k, 0xb9d8ea, 0.12).lathe([[0.05, 0], [0.05, 0.05], [0.13, 0.1], [0.135, 0.13], [0.13, 0.15], [0.135, 0.17], [0.135, 0.25], [0.13, 0.27], [0.135, 0.29], [0.13, 0.355], [0.1, 0.375], [0.001, 0.375]], 26, 0, 0.985, 0); k.mat(L.plain, 0x3f86c0, { weather: 0, rough: 0.6 }).lathe([[0.1362, 0.18], [0.1366, 0.185], [0.1366, 0.235], [0.1362, 0.24]], 26, 0, 0.985, 0);
  },
  banhtet(k) {
    // two rolls of rice in banana leaf, bound with string, one cut open, and a melon with a red paper on it
    const roll = (x: number, y: number, z: number, a: number, l: number) => { k.push(x, y, z, a, 0, Math.PI / 2); k.mat(L.plain, 0x4f7a34, { weather: 0, vary: 0.06, rough: 0.7 }).lathe([[0.001, -l / 2 - 0.006], [0.03, -l / 2], [0.037, -l / 2 + 0.012], [0.037, l / 2 - 0.012], [0.03, l / 2], [0.001, l / 2 + 0.006]], 16); k.mat(L.plain, 0xd9c48a, { weather: 0 }); for (let i = 0; i < 7; i++) k.lathe([[0.037, -0.0018], [0.0388, 0], [0.037, 0.0018]], 16, 0, -l / 2 + 0.03 + (i * (l - 0.06)) / 6, 0); k.pop(); };
    gloss(k, 0xf2efe4, 0.35).lathe([[0.001, 0.004], [0.15, 0], [0.185, 0.018], [0.18, 0.021], [0.14, 0.008], [0.001, 0.01]], 30); roll(-0.05, 0.046, -0.045, 0.12, 0.24); roll(-0.04, 0.046, 0.035, 0.05, 0.22);
    for (let i = 0; i < 3; i++) { k.push(-0.06 + i * 0.055, 0.02 + i * 0.004, 0.115, 0.2, -1.15); k.mat(L.plain, 0x4f7a34, { weather: 0 }).lathe([[0.001, 0], [0.036, 0], [0.036, 0.016], [0.001, 0.0162]], 16); for (const [r, y, c] of [[0.0335, 0.0166, 0xdfe6b8], [0.021, 0.017, 0xe8c04a], [0.009, 0.0174, 0xb5654a]]) k.mat(L.plain, c, { weather: 0, rough: 0.9 }).lathe([[r, y], [0.001, y]], 14); k.pop(); }
    k.mat(L.plain, 0x2f6b35, { weather: 0, vary: 0.05, rough: 0.35 }).rock(0.095, 0.09, 0.095, 0.275, 0.09, -0.01, { det: 3, rough: 0, sq: 0 }); k.mat(L.plain, 0x1c4a26, { weather: 0, rough: 0.4 }); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.tube(Array.from({ length: 9 }, (_, j): V3 => { const t = 0.35 + (j / 8) * 2.4, w = 0.05 * Math.sin(j * 2.3 + i); return [0.275 + Math.sin(t) * Math.cos(a + w) * 0.0935, 0.09 + Math.cos(t) * 0.0895, -0.01 + Math.sin(t) * Math.sin(a + w) * 0.0935]; }), 0.0032, 4); }
    k.push(0.275, 0.1, 0.082, 0, -0.05); paper(k, [[0, -0.034], [0.034, 0], [0, 0.034], [-0.034, 0]], 0xc4281e, 0.004); paper(k, disc(0, 0, 0.013, 5), 0xd9a63c, 0.0046, 0.6, 0.5); k.pop();
  },
  kieng(k) {
    // painted behind glass, as they make it in the delta: a river at evening, palms, a boat with a lantern
    wood(k, 0x5c2a18, 0.03); for (const s of S) { k.box(0.94, 0.045, 0.034, 0, s * 0.3175, 0, { b: 0.007 }); k.box(0.045, 0.59, 0.034, s * 0.4475, 0, 0, { b: 0.007 }); } k.mat(L.plain, BRASS, { metal: 0.7, weather: 0, rough: 0.5 }); for (const s of S) { k.box(0.852, 0.006, 0.004, 0, s * 0.293, 0.012, { b: 0 }); k.box(0.006, 0.59, 0.004, s * 0.423, 0, 0.012, { b: 0 }); }
    let z = 0; const P = (p: P2[], c: number, m = 0) => { paper(k, p, c, z, m, 0.16); z += 0.0005; }, band = (y0: number, y1: number, c: number) => P([[-0.42, y0], [0.42, y0], [0.42, y1], [-0.42, y1]], c);
    [[0.18, 0.29, 0x2f6f8f], [0.11, 0.18, 0x5f9aa0], [0.05, 0.11, 0xe8b060], [0, 0.05, 0xf0c878], [-0.29, 0, 0x2f7f86]].forEach(([a, b, c]) => band(a, b, c)); P(disc(0.1, 0.045, 0.05, 24), 0xf6e4a0); band(-0.29, 0.0, 0x35858a); for (let i = 0; i < 7; i++) P([[0.1 - 0.05 + i * 0.004, -0.02 - i * 0.022], [0.1 + 0.05 - i * 0.004, -0.02 - i * 0.022], [0.1 + 0.045 - i * 0.004, -0.026 - i * 0.022], [0.1 - 0.045 + i * 0.004, -0.026 - i * 0.022]], 0xf0c878);
    P([[-0.42, 0], [0.42, 0], [0.42, 0.03], [0.3, 0.042], [0.2, 0.02], [0.02, 0.012], [-0.12, 0.034], [-0.27, 0.022], [-0.42, 0.05]], 0x2a5a48);
    const palm = (x: number, y: number, h: number, b: number, s: number) => { P([[x - 0.007, y], [x + 0.009, y], [x + b + 0.005, y + h], [x + b - 0.004, y + h]], 0x4a3020); for (let i = 0; i < 9; i++) { const a = -0.35 + i * 0.48, l = s * (0.8 + 0.2 * Math.sin(i * 2)), d = Math.cos(a), u = Math.sin(a), X = x + b, Y = y + h; P([[X, Y], [X + d * l * 0.5 - u * 0.012, Y + u * l * 0.5 + d * 0.012 + 0.012], [X + d * l, Y + u * l - 0.035], [X + d * l * 0.5 + u * 0.01, Y + u * l * 0.5 - 0.012]], i % 2 ? 0x1f4a34 : 0x2f6b40); } };
    palm(-0.31, 0.02, 0.17, 0.03, 0.1); palm(-0.24, 0.015, 0.12, -0.015, 0.08); palm(0.34, 0.02, 0.15, -0.025, 0.09);
    P([[-0.4, 0.03], [-0.3, 0.03], [-0.3, 0.07], [-0.4, 0.07]], 0xe9d0a0); P([[-0.415, 0.068], [-0.285, 0.068], [-0.315, 0.108], [-0.385, 0.108]], 0xa8502f); P([[-0.36, 0.03], [-0.34, 0.03], [-0.34, 0.06], [-0.36, 0.06]], 0x7a4a2c);
    P([[-0.13, -0.1], [-0.09, -0.135], [0.12, -0.135], [0.18, -0.092], [0.1, -0.112], [-0.06, -0.112]], 0x4a2a1c); P([[-0.02, -0.113], [0.09, -0.113], [0.085, -0.075], [0.035, -0.062], [-0.015, -0.075]], 0xb98a4a); P([[-0.075, -0.112], [-0.05, -0.112], [-0.052, -0.06], [-0.07, -0.06]], 0x7a3a5a); P([[-0.085, -0.058], [-0.037, -0.058], [-0.061, -0.036]], 0xf0dcae); P([[-0.1, -0.02], [-0.097, -0.02], [-0.03, -0.17], [-0.034, -0.17]], 0x2a1a12);
    for (let i = 0; i < 5; i++) { const x = -0.36 + i * 0.17 + (i % 2) * 0.04, y = -0.235 + (i % 3) * 0.02; P(disc(x, y, 0.045, 14, 0.36), i % 2 ? 0x2f7a4a : 0x3f8f58); if (i % 2 === 0) for (let j = -1; j <= 1; j++) P([[x + j * 0.012, y + 0.012], [x + j * 0.026 + 0.011, y + 0.04], [x + j * 0.03, y + 0.062 - Math.abs(j) * 0.012], [x + j * 0.026 - 0.011, y + 0.04]], j ? 0xe88aa0 : 0xf4b4c0); }
    gloss(k, 0xf2efe4, 0.4).tube([[-0.3, 0.33, -0.012], [0, 0.352, -0.017], [0.3, 0.33, -0.012]], 0.0015, 4);
  },
};
