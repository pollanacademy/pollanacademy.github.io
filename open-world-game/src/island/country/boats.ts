/** Boats of the floating market. Bow to +x, water at y = 0, metres. */
import { rng } from '../../core/noise.ts';
import { coconut, dragonFruit, mango, melon, melonHalf, pineapple, bananas } from '../../town/cart.ts';
import { plasticStool } from '../../town/bits.ts';
import { panels, qrStand } from '../../town/south.ts';
import { L } from '../../world/bake.ts';
import type { Kit, V3 } from '../../world/kit.ts';
import type { Out } from './farm.ts';

const flat = { b: 0 }, off = { weather: 0, vary: 0.05 } as const, two = { two: true } as const;
interface Hull { l: number; w: number; /** height of the side amidships, of the bow over it, of the stern */ side: number; bow: number; stern: number; draft: number; color: number; rail: number; red?: boolean }
const beam = (h: Hull, q: number) => (h.w / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), q > 0 ? 2.5 : 5)), q > 0 ? 0.72 : 0.6), sheer = (h: Hull, q: number) => h.side + h.bow * Math.pow(Math.max(0, q), 2.6) + h.stern * Math.pow(Math.max(0, -q), 3);
function hull(k: Kit, h: Hull, near: number) {
  const nu = near === 2 ? 8 : near ? 12 : 28, nv = near === 2 ? 4 : near ? 6 : 14, f = (o: number, q0 = -1, q1 = 1, low = 0) => (u: number, v: number): V3 => { const q = q0 + (q1 - q0) * u, s = v * 2 - 1, w = low + (1 - low) * Math.abs(s), top = sheer(h, q), keel = -h.draft + (top * 0.8 + h.draft) * Math.pow(Math.max(0, q), 4.5) + (top * 0.5 + h.draft) * Math.pow(Math.max(0, -q), 9), z = (beam(h, q) + o) * Math.pow(w, 0.5) * Math.sign(s); return [(q * h.l) / 2 + 0.25 * w * w * Math.pow(Math.max(0, q), 4), keel + (top - keel) * Math.pow(w, 1.7), z]; };
  k.mat(L.wood, h.color, { weather: 4, vary: 0.03 }).sheet(nu, nv, f(0), { flip: true }); if (near < 2) k.mat(L.wood, 0x8a6a48, { weather: 4 }).sheet(nu, nv, f(-0.05));
  for (const s of [0, 1]) k.mat(L.wood, h.rail, { weather: 3 }).tube(Array.from({ length: near ? 9 : 25 }, (_, i, n = near ? 8 : 24): V3 => { const p = f(0.01)(0.004 + (i / n) * 0.992, s); return [p[0], p[1] + 0.01, p[2]]; }), h.l * 0.0075, near ? 4 : 6);
  if (h.red && near < 2) { // the red bow with its two eyes, which find the way
    for (const s of [0, 1]) k.mat(L.paint, 0xb8261e, { weather: 2 }).sheet(near ? 3 : 7, near ? 2 : 6, (u, v) => { const g = f(0.022, 0.7, 0.985)(u, s ? 0.78 + 0.215 * v : 0.22 - 0.215 * v); return g; }, two);
    for (const s of [-1, 1]) { const q = 0.835, y = sheer(h, q) * 0.72, a = 0.62; k.push((q * h.l) / 2 + 0.1, y, s * (beam(h, q) * 0.93 + 0.03), s > 0 ? a - 0.05 : Math.PI - a + 0.05, -0.32); const oval = (r: number, z: number, c: number) => k.mat(L.plain, c, off).poly(Array.from({ length: near ? 8 : 18 }, (_, i, n = near ? 8 : 18): [number, number] => [Math.cos((i / n) * 6.283) * r * 1.5, Math.sin((i / n) * 6.283) * r]), 0.012, flat).pop; k.push(0, 0, 0.03); oval(0.13, 0, 0xf6f4ea); k.pop(); k.push(0, 0, 0.045); oval(0.066, 0, 0x14161a); k.pop(); k.pop(); }
  }
}
const deck = (k: Kit, h: Hull, y: number, q0: number, q1: number, near: number) => { const n = near ? 3 : Math.round(((q1 - q0) * h.l) / 2 / 0.32), d = (q1 - q0) / n; k.mat(L.wood, 0xa98660, { weather: 4 }); for (let i = 0; i < n; i++) { const q = q0 + d * (i + 0.5); k.box((d * h.l) / 2 - (near ? 0 : 0.012), 0.035, Math.max(0.1, beam(h, q) * 2 * 0.86), (q * h.l) / 2, y, 0, flat); } };

export type Goods = 'pineapple' | 'melon' | 'pumpkin' | 'coconut' | 'cabbage' | 'dragon' | 'mango' | 'banana';
const SIZE: Record<Goods, [r: number, high: number, color: number]> = { pineapple: [0.105, 0.24, 0xd9902e], melon: [0.17, 0.3, 0x3f7a36], pumpkin: [0.19, 0.2, 0xe08a2c], coconut: [0.115, 0.19, 0x74a242], cabbage: [0.14, 0.2, 0xb5d08a], dragon: [0.085, 0.13, 0xd92c6c], mango: [0.075, 0.09, 0xf0b32c], banana: [0.13, 0.2, 0xf2c832] };
/** One piece, as cheap as it may be and still be what it is. */
export function piece(k: Kit, what: Goods, x: number, y: number, z: number, a: number, s = 1) {
  const full = k.detail; k.detail = Math.min(full, full < 0.9 ? 0.3 : 0.5); k.push(x, y, z, a, 0, 0, s);
  if (what === 'pineapple') { k.push(0, 0.075, 0, 0, 0, a % 2 > 1 ? 1.25 : -1.25); pineapple(k, 0, -0.08, 0, 1.25, a); k.pop(); } else if (what === 'melon') melon(k, 0, 0, 0, 0.165, a); else if (what === 'coconut') coconut(k, 0, 0, 0, false, 0, 1.2); else if (what === 'dragon') dragonFruit(k, 0, 0, 0, a); else if (what === 'mango') mango(k, 0, 0, 0, a, true);
  else if (what === 'banana') { k.push(0, 0.2, 0, 0, 0.5); bananas(k, 0, 0, 0, a); k.pop(); }
  else if (what === 'pumpkin') { k.mat(L.plain, 0xe08a2c, off).sheet(12, 5, (u, v) => { const t = v * Math.PI, w = u * 6.2832, r = 0.19 * (0.86 + 0.14 * Math.abs(Math.cos(w * 3))) * Math.sin(t) ** 0.8; return [Math.cos(w) * r, 0.1 - Math.cos(t) * 0.1 - 0.03 * (1 - Math.sin(t)) * Math.sign(-Math.cos(t)), Math.sin(w) * r]; }, { flip: true }); k.mat(L.wood, 0x6b7a35, off).cyl([0, 0.17, 0], [0.02, 0.24, 0.01], 0.018, 0.012, 5); }
  else { k.mat(L.leafy, 0xc2d99a, off).rock(0.11, 0.1, 0.11, 0, 0.1, 0, { det: 1, rough: 0.12, sq: 0 }); k.mat(L.leafy, 0x86ae5a, off); for (let i = 0; i < 5; i++) { const w = i * 1.257; k.sheet(2, 2, (u, v) => { const e = (u - 0.5) * 1.3, r = 0.125 + v * 0.03; return [Math.cos(w + e) * r, 0.02 + v * 0.13, Math.sin(w + e) * r]; }, two); } }
  k.pop(); k.detail = full;
}
/** A load in layers between two boards. `w` along the boat, `d` across. */
export function load(k: Kit, what: Goods, x: number, y: number, z: number, w: number, d: number, layers: number, near: number) {
  const [r, high, color] = SIZE[what], R = rng(what.length * 7 + layers), s = k.detail < 0.6 ? 1.5 : k.detail < 0.9 ? 1.3 : 1, step = r * 2 * s * 0.98; if (near === 2) { k.mat(L.plain, color, off).box(w, high * layers * 0.9, d, x, y + high * layers * 0.42, z, { top: [w * 0.75, d * 0.7], b: 0 }); return; }
  for (let j = 0; j < layers; j++) { const W = w - j * step * 0.95, D = d - j * step * 0.95, a = Math.max(1, Math.round(W / step)), b = Math.max(1, Math.round(D / step)); for (let i = 0; i < a; i++) for (let q = 0; q < b; q++) { if (j < layers - 1 && i > 0 && i < a - 1 && q > 0 && q < b - 1) continue; const X = x + (i - (a - 1) / 2) * step + (R() - 0.5) * 0.03, Z = z + (q - (b - 1) / 2) * step + (R() - 0.5) * 0.03, Y = y + j * high * s * 0.8; if (near) k.mat(L.plain, color, { weather: 0, vary: 0.12 }).rock(r * s, high * s * 0.5, r * s, X, Y + high * s * 0.5, Z, { det: 0, rough: 0.1, sq: 0 }); else piece(k, what, X, Y, Z, R() * 6.28, s); } }
}
/** Cây bẹo: whatever hangs from the pole at the bow is for sale on this boat. */
export function pole(k: Kit, what: readonly Goods[], x: number, y: number, h: number, near: number) {
  k.mat(L.wood, 0xc9a55e, { weather: 2 }).cyl([x, y, 0], [x + 0.25, y + h, 0.04], 0.04, 0.022, near ? 4 : 7); if (near === 2) return; what.forEach((g, i) => { const Y = y + h * (0.93 - i * 0.15), X = x + 0.25 * (0.93 - i * 0.15), s = i % 2 ? -1 : 1; k.mat(L.plain, 0xe9e2cc, off).cyl([X, Y, 0], [X, Y - 0.16, s * 0.12], 0.008, 0.008, 3, false); if (near) { const [r, q, c] = SIZE[g]; k.mat(L.plain, c, off).rock(r * 1.3, q * 0.65, r * 1.3, X, Y - 0.3, s * 0.13, { det: 0, rough: 0.05, sq: 0 }); } else piece(k, g, X, Y - 0.16 - SIZE[g][1] * 1.35, s * 0.13, i * 1.7, 1.35); });
}
export interface Trader { color: number; rail: number; cabin: number; trim: number; roof: number; goods: readonly [Goods, Goods]; name: string; wash: boolean }
export const TRADERS: readonly Trader[] = [
  { color: 0x2f7a5a, rail: 0xe2c24a, cabin: 0x8fcab4, trim: 0xf1ead6, roof: 0x3f6b8a, goods: ['pineapple', 'pumpkin'], name: 'ÚT KHÓM', wash: true },
  { color: 0x2c5f96, rail: 0xd9d2bc, cabin: 0xe9cf7a, trim: 0x2f6fa8, roof: 0x8a4a38, goods: ['melon', 'cabbage'], name: 'BA DƯA', wash: false },
  { color: 0x7b4a2c, rail: 0xc9a06a, cabin: 0x9fc3d8, trim: 0xf4efe0, roof: 0x5f7a4a, goods: ['coconut', 'dragon'], name: 'TƯ DỪA', wash: true },
];
/** A trader's boat, 10.5 m: the family lives behind, the goods lie in front. */
export const DECK = 0.5, GHE = { l: 10.5, w: 2.7 };
export function* ghe(o: Out, t: Trader): Generator<void> {
  const { k, sg, near } = o, h: Hull = { ...GHE, side: 0.78, bow: 0.85, stern: 0.35, draft: 0.4, color: t.color, rail: t.rail, red: true }; hull(k, h, near); deck(k, h, DECK, -0.86, 0.66, near); yield;
  // cabin with a bent roof of sheet metal
  const x0 = -4.25, x1 = -0.35, hw = 1.02, y1 = 1.95; k.mat(L.wood, t.cabin, { weather: 2, vary: 0.02 }); for (const s of [-1, 1]) { if (near === 2) { k.box(x1 - x0, y1 - 0.5, 0.05, (x0 + x1) / 2, (y1 + 0.5) / 2, s * hw, flat); continue; } k.box(x1 - x0, 0.62, 0.05, (x0 + x1) / 2, 0.82, s * hw, flat); k.box(x1 - x0, 0.2, 0.05, (x0 + x1) / 2, y1 - 0.1, s * hw, flat); for (let i = 0; i < 4; i++) k.box(0.34, 0.66, 0.05, x0 + 0.17 + i * ((x1 - x0 - 0.34) / 3), 1.45, s * hw, flat); k.mat(L.wood, t.trim, { weather: 2 }); for (const y of [1.13, 1.76]) k.box(x1 - x0 + 0.04, 0.05, 0.08, (x0 + x1) / 2, y, s * hw, flat); k.mat(L.wood, t.cabin, { weather: 2, vary: 0.02 }); }
  k.box(0.05, y1 - 0.5, hw * 2, x0, (y1 + 0.5) / 2, 0, flat); if (near < 2) { k.mat(L.wood, t.trim, { weather: 2 }).box(0.03, 1.32, 0.84, x0 - 0.03, 1.2, -0.42, flat); k.box(0.03, 0.56, 0.62, x0 - 0.03, 1.46, 0.5, flat); k.mat(L.plain, 0x2b2018, { weather: 0 }).box(0.03, 0.46, 0.52, x0 - 0.04, 1.46, 0.5, flat); k.mat(L.wood, t.roof, { weather: 2 }).box(0.03, 1.22, 0.72, x0 - 0.045, 1.18, -0.42, flat); k.mat(L.wood, t.cabin, { weather: 2, vary: 0.02 }); } for (const s of [-1, 1]) k.box(0.05, y1 - 0.5, 0.55, x1, (y1 + 0.5) / 2, s * 0.75, flat);
  k.mat(L.metal, t.roof, { metal: 0.2, rough: 0.55, weather: 5 }).sheet(near ? 2 : 40, near ? 4 : 10, (u, v) => { const a = (v - 0.5) * 2; return [x0 - 0.3 + (x1 - x0 + 1.0) * u, y1 + 0.42 - 0.42 * a * a + (near ? 0 : 0.014 * Math.cos(u * 40 * Math.PI)), a * (hw + 0.2)]; }, { two: true, flip: true }); if (near === 2) { load(k, t.goods[0], 1.4, DECK, 0, 2.6, 1.7, 3, 2); pole(k, [], 3.3, 0.7, 4.3, 2); return; }
  yield; panels(k, 1.6, 0.9, -2.9, y1 + 0.47, 0, 0); k.mat(L.plain, 0x2f6fc0, { weather: 1, rough: 0.4 }).lathe([[0.001, 0], [0.24, 0], [0.26, 0.3], [0.24, 0.62], [0.15, 0.68], [0.001, 0.68]], near ? 6 : 14, -4.65, DECK, 0.35);
  for (const s of [-1, 1]) sg.face(k.push((x0 + x1) / 2, 0.82, s * (hw + 0.027), s > 0 ? 0 : Math.PI), 1.9, 0.42, 0, 0, 0, t.name, '', { bg: '#f4efe0', ink: '#b8261e' }), k.pop();
  // the load between boards, the pole, old tyres along the side, the motor
  k.mat(L.wood, 0x8f6d48, { weather: 4 }); for (const x of [0.25, 1.95, 3.1]) k.box(0.05, 0.36, 1.9 - (x > 3 ? 0.5 : 0), x, DECK + 0.18, 0, flat); load(k, t.goods[0], 1.1, DECK + 0.02, 0, 1.55, 1.75, 3, near); yield; load(k, t.goods[1], 2.52, DECK + 0.02, 0, 1.05, 1.4, 2, near); yield; pole(k, [t.goods[0], t.goods[1], t.goods[0], t.goods[1]], 3.45, 0.55, 4.3, near);
  k.mat(L.plain, 0x23252a, { weather: 3, rough: 0.9 }); for (const s of [-1, 1]) for (const x of [-2.6, 0, 2.2]) { const z = beam(h, (x / h.l) * 2) + 0.09; k.tube(Array.from({ length: near ? 7 : 15 }, (_, i, n = near ? 6 : 14): V3 => [x + Math.cos((i / n) * 6.283) * 0.24, 0.4 + Math.sin((i / n) * 6.283) * 0.24, s * z]), 0.075, near ? 4 : 7); }
  k.mat(L.metal, 0x3a3d3e, { metal: 0.5, weather: 3 }).box(0.5, 0.32, 0.36, -4.75, 0.98, -0.3, { b: 0.03 }); k.cyl([-4.95, 0.9, -0.3], [-6.6, -0.12, -0.2], 0.035, 0.03, 6); if (near) return;
  k.push(0, DECK + 0.02, 0); plasticStool(k, -0.1, 0.62, 0xd8443a); k.pop(); qrStand(k, sg, 0.25, DECK + 0.37, 0.78, Math.PI / 2);
  if (t.wash) { k.mat(L.plain, 0xe6e6e0, off).cyl([x1 + 0.4, 1.9, -0.95], [3.5, 2.3, 0], 0.006, 0.006, 3, false); const c = [0xd8604c, 0x5f8fc4, 0xf0e2b0]; c.forEach((q, i) => { const u = 0.1 + i * 0.11, x = x1 + 0.4 + (3.5 - x1 - 0.4) * u, z = -0.95 + 0.95 * u, y = 1.9 + 0.4 * u; k.mat(L.plain, q, off).sheet(4, 4, (a, b) => [x + a * 0.36, y - b * 0.46 + a * 0.04, z + a * 0.09 + 0.03 * Math.sin(a * 7 + i) * b], two); }); }
}
const small: Hull = { l: 5.4, w: 1.3, side: 0.36, bow: 0.34, stern: 0.24, draft: 0.16, color: 0x7a5a3e, rail: 0xb98d5e };
export const LOWDECK = 0.16;
/** Sampans that go from boat to boat: `food` cooks hủ tiếu and coffee, `fruit` sells from baskets. */
export function* peddler(o: Out, kind: 'food' | 'fruit'): Generator<void> {
  const { k, sg, near } = o, off2 = { weather: 0, vary: 0.02 }; hull(k, { ...small, color: kind === 'food' ? 0x3f7d8a : 0x7a5a3e }, near); deck(k, small, LOWDECK, -0.8, 0.74, near); if (near === 2) { k.mat(L.plain, kind === 'food' ? 0xd8443a : 0xe0a63a, off).box(1.4, 0.3, 0.7, 0.5, 0.35, 0, flat); return; } yield;
  const tray = (x: number, z: number, r: number) => k.mat(L.thatch, 0xc9a468, { weather: 1 }).lathe([[0.001, 0.03], [r * 0.8, 0.03], [r, 0.16], [r * 1.03, 0.16], [r * 0.84, 0], [0.001, 0]], near ? 8 : 18, x, LOWDECK + 0.02, z);
  if (kind === 'fruit') { const l: [Goods, number, number][] = [['dragon', 1.35, 0], ['mango', 0.7, 0.24], ['banana', 0.66, -0.26], ['pineapple', 0.05, 0.22], ['mango', 0.02, -0.26], ['dragon', -0.55, 0.05]]; for (const [g, x, z] of l) { tray(x, z, 0.29); const n = near ? 3 : g === 'banana' ? 3 : g === 'pineapple' ? 5 : 11; for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.21 * Math.sqrt(i / n), [r, high, c] = SIZE[g]; if (near) k.mat(L.plain, c, off).rock(r * 1.4, high * 0.6, r * 1.4, x + Math.cos(a) * q, LOWDECK + 0.18, z + Math.sin(a) * q, { det: 0, rough: 0.1, sq: 0 }); else piece(k, g, x + Math.cos(a) * q, LOWDECK + 0.05 + (1 - q / 0.21) * 0.09, z + Math.sin(a) * q, a); } } if (!near) melonHalf(k, -1.0, LOWDECK + 0.2, 0.1, 0.16, 0.6, 0.5); }
  else { // two steel pots on the boil, bowls, bottles, glasses in ice
    k.mat(L.metal, 0xc9ced0, { metal: 0.8, rough: 0.3, weather: 1 }); for (const [x, r, h] of [[0.75, 0.24, 0.4], [0.2, 0.19, 0.32]]) { k.lathe([[0.001, 0], [r, 0], [r, h], [r * 1.06, h], [r * 1.06, h + 0.02], [0.001, h + 0.05]], near ? 8 : 20, x, LOWDECK + 0.14, 0.1); k.box(r * 1.7, 0.12, r * 1.7, x, LOWDECK + 0.08, 0.1, flat); } k.mat(L.wood, 0xa07a4c, { weather: 2 }).box(0.75, 0.05, 0.85, 1.55, 0.5, 0, flat); k.box(0.6, 0.32, 0.6, 1.55, 0.33, 0, flat);
    if (!near) { for (let i = 0; i < 4; i++) k.mat(L.tile, 0xf4f4ee, { weather: 0, rough: 0.25 }).lathe([[0.03, 0], [0.08, 0.05], [0.09, 0.075], [0.082, 0.075], [0.03, 0.02], [0.001, 0.02]], 14, 1.38, 0.53 + i * 0.022, -0.26); for (let i = 0; i < 5; i++) { k.mat(L.plain, i % 2 ? 0x4a2a18 : 0x7a4a26, { weather: 0, rough: 0.15 }).lathe([[0.001, 0], [0.028, 0], [0.036, 0.11], [0.001, 0.11]], 10, 1.5 + (i % 3) * 0.1, 0.526, 0.12 + Math.floor(i / 3) * 0.12); } k.mat(L.leafy, 0x5f9a3c, off2); for (let i = 0; i < 8; i++) k.rock(0.05, 0.03, 0.05, 1.7 + (i % 3) * 0.06, 0.55, -0.26 + (i % 4) * 0.05, { det: 0, rough: 0.5, sq: 0 }); qrStand(k, sg, 1.82, 0.53, 0.36, Math.PI / 2); }
    k.push(0, 0.62, 0.68).mat(L.plain, 0xc8352b, { weather: 1 }); k.pop(); sg.face(k.push(0.6, 0.3, 0.665), 1.5, 0.24, 0, 0, 0, 'HỦ TIẾU · CÀ PHÊ', '', { bg: '#c8352b', ink: '#fff3c8' }); k.pop(); k.mat(L.metal, 0xb9bfc0, { metal: 0.6, weather: 1 }).cyl([-0.45, 0.1, 0], [-0.45, 2.15, 0], 0.018, 0.018, 6); k.push(-0.45, 1.85, 0, 0, 0, 0.12); for (let i = 0; i < 8; i++) k.mat(L.plain, i % 2 ? 0xf3efe2 : 0x2f8f8a, off2).sheet(near ? 1 : 3, near ? 1 : 3, (u, v) => { const a = ((i + u) / 8) * 6.2832, r = 1.05 * v; return [Math.cos(a) * r, 0.34 - 0.34 * v * v, Math.sin(a) * r]; }, two); k.pop(); }
  k.mat(L.wood, 0xb08a5c, { weather: 2 }).cyl([-0.9, 0.5, 0.45], [-3.3, -0.05, 0.75], 0.022, 0.02, 5); k.box(0.62, 0.02, 0.16, -3.5, -0.1, 0.78, { r: [0, -0.12, 0.23], b: 0 });
}
/** The sampan of a village: fruit in baskets, what it sells on the pole, a small motor at the stern. */
export function* motorSampan(o: Out): Generator<void> {
  const { k, near } = o; yield* peddler(o, 'fruit'); pole(k, ['mango', 'dragon', 'pineapple', 'banana'], 1.9, 0.25, 3.4, near); if (near === 2) return;
  k.mat(L.plain, 0xb8342a, { weather: 2, rough: 0.4 }).box(0.42, 0.26, 0.3, -2.45, 0.72, 0, { b: 0.03 }); k.mat(L.metal, 0x3a3d3e, { metal: 0.5, weather: 3 }).cyl([-2.6, 0.7, 0], [-4.1, -0.05, 0.1], 0.03, 0.025, 6); k.cyl([-2.3, 0.8, 0], [-1.75, 0.95, 0.12], 0.018, 0.018, 5);
}
/** A boat for visitors: roof with a frill, rows of seats, a life jacket on each. */
export function* tourBoat(o: Out): Generator<void> {
  const { k, sg, near } = o, h: Hull = { l: 9, w: 2.3, side: 0.62, bow: 0.6, stern: 0.2, draft: 0.32, color: 0xf0ede2, rail: 0x2f6fa8, red: false }; hull(k, h, near); deck(k, h, 0.36, -0.86, 0.72, near); k.mat(L.metal, 0xdfe3e2, { metal: 0.4, weather: 1 }); for (const x of [-3.2, -0.7, 1.9]) for (const s of [-1, 1]) k.cyl([x, 0.5, s * 0.98], [x, 2.25, s * 0.98], 0.028, 0.028, near ? 4 : 8); yield;
  k.mat(L.plain, 0x2f6fa8, { weather: 2, rough: 0.6 }).sheet(near ? 1 : 10, near ? 2 : 8, (u, v) => { const a = v * 2 - 1; return [-3.5 + 5.8 * u, 2.42 - 0.17 * a * a, a * 1.2]; }, { two: true, flip: true }); if (near === 2) return;
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = -2.6 + i * 0.9; k.mat(L.plain, 0x2f7fb8, { weather: 1, rough: 0.45 }).box(0.42, 0.04, 0.6, x, 0.76, s * 0.55, { b: 0.01 }); k.box(0.04, 0.44, 0.6, x - 0.2, 1.0, s * 0.55, { r: [0, 0, 0.14], b: 0.01 }); k.box(0.3, 0.36, 0.05, x, 0.57, s * 0.55, flat); k.mat(L.plain, 0xf0701e, { weather: 0, rough: 0.8 }); for (const q of [-0.1, 0.1]) k.box(0.1, 0.36, 0.17, x - 0.27, 1.06, s * 0.55 + q, { r: [0, 0, 0.14], b: 0.03 }); if (!near) { k.mat(L.plain, 0xe9ecec, off); for (const y of [0.97, 1.12]) k.box(0.105, 0.025, 0.38, x - 0.275 - (y - 1) * 0.14, y, s * 0.55, flat); } }
  yield; for (const s of [-1, 1]) sg.face(k.push(-0.6, 2.08, s * 1.21, s > 0 ? 0 : Math.PI), 3.2, 0.34, 0, 0, 0, 'THAM QUAN CHỢ NỔI', '', { bg: '#2f6fa8', ink: '#ffffff' }), k.pop(); k.mat(L.metal, 0x3a3d3e, { metal: 0.5, weather: 2 }).box(0.45, 0.4, 0.4, -3.75, 0.72, 0, { b: 0.04 }); k.cyl([-4.0, 0.7, 0], [-5.3, -0.1, 0], 0.035, 0.03, 6);
}
