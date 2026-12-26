/** What gives the square its life and its street ends something to look at: pavement coffee, flowers, balloons, banners, the name of the town by the sea, a clock tower and a water tower. */
import { FOUNTAIN, KERB, type Zone } from '../core/town.ts';
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { GREEN, type Plants } from '../world/plants.ts';
import { plasticStool, potPlant } from './bits.ts';
import { wheel } from './cart.ts';
import type { Look, Signs } from './signs.ts';

const COFFEE: [number, number][] = [[-10.9, -85.6], [-7.6, -84.7], [-6.5, -87.4]], CART = { x: -9.9, z: -89.3, rot: 2.75 }, BALLOONS = { x: 5.9, z: -81.7 }, FLOWERS = { x: -6, z: -80.1 }, NAME = { x: 0, z: -141.3 }, CLOCK = { x: 74.1, z: -92 }, WATER = { x: -74.6, z: -92 };
export const squareColliders = (): Collider[] => [
  ...COFFEE.map(([x, z]): Collider => ({ t: 'c', x, z, r: 0.45 })), { t: 'b', x: CART.x, z: CART.z, hx: 0.75, hz: 0.4, rot: CART.rot }, { t: 'c', x: BALLOONS.x, z: BALLOONS.z, r: 0.45 }, { t: 'b', x: FLOWERS.x, z: FLOWERS.z, hx: 0.95, hz: 0.45, rot: 0 },
  { t: 'b', x: NAME.x, z: NAME.z, hx: 4.7, hz: 0.4, rot: 0, top: 1.9 }, { t: 'b', x: CLOCK.x, z: CLOCK.z, hx: 1.75, hz: 1.75, rot: 0 }, { t: 'c', x: WATER.x, z: WATER.z, r: 2.2 }, ...[-1, 1].map((s): Collider => ({ t: 'c', x: s * 7.3, z: -77.25, r: 0.12 })),
];
type Z = Record<Zone, { k: Kit; f: Kit; pl: Plants }>;
const flat = { b: 0 }, PLASTIC = [0xc9402f, 0x2f6fb0, 0x2f8f6a, 0xe0a03a];

/** Letters as strokes on a field one high, `w` its width. */
const ABC: Record<string, { w: number; s: [number, number][][] }> = {
  P: { w: 0.6, s: [[[0, 0], [0, 1]], [[0, 1], [0.38, 1], [0.56, 0.88], [0.56, 0.6], [0.38, 0.46], [0, 0.46]]] },
  O: { w: 0.76, s: [[[0.38, 1], [0.14, 0.9], [0, 0.64], [0, 0.36], [0.14, 0.1], [0.38, 0], [0.62, 0.1], [0.76, 0.36], [0.76, 0.64], [0.62, 0.9], [0.38, 1]]] },
  L: { w: 0.5, s: [[[0, 1], [0, 0]], [[0, 0], [0.5, 0]]] },
  A: { w: 0.76, s: [[[0, 0], [0.38, 1], [0.76, 0]], [[0.14, 0.34], [0.62, 0.34]]] },
  N: { w: 0.66, s: [[[0, 0], [0, 1]], [[0, 1], [0.64, 0]], [[0.64, 0], [0.64, 1]]] },
  W: { w: 0.96, s: [[[0, 1], [0.24, 0], [0.48, 0.8], [0.72, 0], [0.96, 1]]] },
  R: { w: 0.6, s: [[[0, 0], [0, 1]], [[0, 1], [0.38, 1], [0.56, 0.88], [0.56, 0.62], [0.38, 0.5], [0, 0.5]], [[0.3, 0.5], [0.6, 0]]] },
  D: { w: 0.66, s: [[[0, 0], [0, 1]], [[0, 1], [0.32, 1], [0.56, 0.88], [0.66, 0.64], [0.66, 0.36], [0.56, 0.12], [0.32, 0], [0, 0]]] },
};
function letters(k: Kit, pl: Plants, text: string, h: number) {
  const gap = 0.24, wide = [...text].reduce((a, c) => a + (c === ' ' ? 0.42 : ABC[c].w + gap), -gap) * h; k.mat(L.granite, 0xd8d2c6, { weather: 4 }).box(wide + 0.7, 0.34, 0.78, 0, 0.17, 0, { b: 0.02 }); let x = -wide / 2;
  for (const c of text) { if (c === ' ') { x += 0.42 * h; continue; } const g = ABC[c]; for (const [col, t, d, z] of [[0xf7f3ea, 0.25, 0.2, -0.03], [0xe23b2e, 0.17, 0.24, 0.02]] as const) for (const line of g.s) { k.mat(L.plain, col, { weather: 1, vary: 0, rough: 0.5 }); for (const p of line) k.cyl([x + p[0] * h, 0.42 + p[1] * h, z - d / 2 + 0.004], [x + p[0] * h, 0.42 + p[1] * h, z + d / 2 - 0.004], t / 2, t / 2, 12); for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = 0, ux = ((b[0] - a[0]) / l) * e, uy = ((b[1] - a[1]) / l) * e, P = (p: [number, number], s: number): V3 => [x + (p[0] + s * ux) * h, 0.42 + (p[1] + s * uy) * h, z]; k.beam(P(a, -1), P(b, 1), t, d, flat); } } x += (g.w + gap) * h; }
  for (let i = pl.count(90); i--;) { const q = (pl.rnd() - 0.5) * (wide + 0.5), s = pl.rnd() < 0.7 ? 1 : -1, o: V3 = [NAME.x + q, KERB, NAME.z + s * (0.46 + pl.rnd() * 0.14)]; pl.tuft(o[0], o[2], 0.24 + pl.rnd() * 0.16, 5, [GREEN.mid, GREEN.fresh], { y: KERB, wid: 0.02, spread: 0.1, tilt: 0.4, sway: 0.1 }); pl.flower([o[0], KERB + 0.24 + pl.rnd() * 0.12, o[2]], [0, 1, 0.4 * s], 0.07, 5, [0xe8503a, 0xf0b63a, 0xe0559a][i % 3], 0xf6e8b8, { cup: 0.4, sway: 0.08 }); }
}

function clockTower(k: Kit) {
  const Y = 0xeabb5c, W = 0xf6efdf, box = (w: number, h: number, y: number, c = Y, b = 0.03) => k.mat(L.plaster, c, { weather: 4, vary: 0.01 }).box(w, h, w, 0, y + h / 2, 0, { b, uv: 'local' });
  k.push(CLOCK.x, 0, CLOCK.z, -Math.PI / 2); k.mat(L.granite, 0xbdb8ae, { weather: 5 }).box(3.9, 0.6, 3.9, 0, 0.3, 0, { b: 0.04 }); box(3.3, 5.2, 0.6); box(3.6, 0.3, 5.7, W); box(2.7, 6.2, 6); box(3.0, 0.24, 6, W); box(3.1, 0.34, 12.1, W); box(2.9, 3.0, 12.44); box(3.5, 0.32, 15.44, W);
  for (let i = 0; i < 4; i++) { k.push(0, 0, 0, (i * Math.PI) / 2); const face = (w: number, h: number, x: number, y: number, z: number, c: number, layer: number = L.plaster, d = 0.12) => k.mat(layer, c, { weather: 3, vary: 0.01 }).box(w, h, d, x, y, z, { b: 0.012, uv: 'local' });
    for (const s of [-1, 1]) { face(0.36, 5.0, s * 1.5, 3.2, 1.68, W); face(0.3, 6.0, s * 1.24, 9.1, 1.38, W); face(0.3, 2.9, s * 1.32, 13.9, 1.48, W); }
    face(1.5, 3.3, 0, 2.3, 1.66, W); k.mat(L.louvre, 0x2f6b66, { weather: 2, vary: 0 }).box(1.2, 3.0, 0.08, 0, 2.15, 1.72, { b: 0, uv: 'local', g: 'x' });
    for (const y of [7.7, 10.2]) { face(1.16, 1.9, 0, y, 1.38, W); k.mat(L.louvre, 0x2f6b66, { weather: 2, vary: 0 }).box(0.9, 1.64, 0.08, 0, y, 1.43, { b: 0, uv: 'local', g: 'x' }); }
    k.push(0, 13.95, 1.5, 0, Math.PI / 2); k.mat(L.plaster, 0xc8a24a, { weather: 1, rough: 0.6 }).lathe([[0.001, 0], [1.14, 0], [1.14, 0.06], [1.02, 0.09], [0.001, 0.09]], 28); k.mat(L.plain, 0xfbf8ee, { weather: 0, vary: 0, glow: 0.12 }).lathe([[1.0, 0.09], [0.98, 0.1], [0.001, 0.101]], 28); k.pop();
    k.mat(L.plain, 0x22262a, { weather: 0, vary: 0 }); for (let h = 0; h < 12; h++) { const a = (h / 12) * 6.2832, r = 0.84; k.box(h % 3 ? 0.05 : 0.09, h % 3 ? 0.14 : 0.22, 0.02, Math.sin(a) * r, 13.95 + Math.cos(a) * r, 1.612, { b: 0, r: [0, 0, -a] }); } for (const [a, l, w] of [[-0.95, 0.52, 0.09], [1.05, 0.78, 0.06]]) k.beam([-Math.sin(a) * 0.12, 13.95 - Math.cos(a) * 0.12, 1.63], [Math.sin(a) * l, 13.95 + Math.cos(a) * l, 1.63], w, 0.02, flat);
    k.mat(L.tile, 0xb35a3c, { weather: 4 }).sheet(4, 1, (u, v) => [(u - 0.5) * 3.9 * (1 - v), 15.76 + v * 2.3, 1.95 * (1 - v)], { two: true }); k.pop(); }
  k.mat(L.metal, 0xd9b04a, { metal: 0.7, weather: 1 }).lathe([[0.12, 17.9], [0.2, 18.15], [0.06, 18.35], [0.03, 19.3], [0.001, 19.35]], 10); k.pop();
}
/** Eight-sided water tower, white and brick red, as the old towns by the southern sea have one. */
function waterTower(k: Kit) {
  k.push(WATER.x, 0, WATER.z); const o = (p: [number, number][], c: number, w = 4) => k.mat(L.plaster, c, { weather: w, vary: 0.01 }).lathe(p, 8);
  o([[2.5, 0], [2.5, 0.8], [2.2, 0.9]], 0xb9b2a4, 6); o([[2.15, 0.8], [1.75, 11.2]], 0xf6f1e4); o([[1.75, 11.1], [2.1, 11.5], [2.7, 12.4], [2.7, 12.7]], 0xe9e0cc); o([[2.6, 12.7], [2.6, 15.5], [2.85, 15.6], [2.85, 15.85]], 0xf6f1e4);
  k.mat(L.tile, 0xb04a34, { weather: 4 }).lathe([[3.05, 15.8], [1.6, 17.0], [0.35, 17.7], [0.3, 18.2], [0.001, 18.8]], 8); for (const y of [4.2, 7.9]) o([[2.15 - y * 0.036, y], [2.2 - y * 0.036, y + 0.06], [2.2 - y * 0.036, y + 0.3], [2.1 - y * 0.036, y + 0.36]], 0xb5543f);
  for (let i = 0; i < 8; i++) { k.push(0, 0, 0, ((i + 0.5) / 8) * 6.2832); k.mat(L.plaster, 0xb5543f, { weather: 3, vary: 0.02 }).box(1.35, 0.9, 0.06, 0, 13.4, 2.42, { b: 0, uv: 'local' }); k.mat(L.deco, 0x2f7f8a, { weather: 2, vary: 0 }).box(1.35, 0.6, 0.06, 0, 14.4, 2.42, { b: 0, uv: 'local' }); if (!(i % 2)) for (const y of [2.6, 6.2, 9.8]) { const z = (2.15 - y * 0.036) * 0.924; k.mat(L.plaster, 0xb5543f, { weather: 3 }).box(0.62, 1.3, 0.12, 0, y, z, { b: 0 }); k.mat(L.plain, 0x2b3a40, { weather: 0 }).box(0.4, 1.05, 0.06, 0, y, z + 0.05, flat); } k.pop(); }
  k.pop();
}

export function square(z: Z, sg: Signs) {
  const { k, f, pl } = z.plaza, r = rng(515), print = (bg: string, ink: string, sub = ink, band?: string): Look => ({ bg, ink, sub, band });
  // iced coffee under the flame tree: a cart with its filters and glasses, low tables, stools left as people sat
  COFFEE.forEach(([x, y], i) => { f.push(x, KERB, y, i * 0.7 + 0.3); f.mat(L.plain, PLASTIC[i], { weather: 0, vary: 0.02, rough: 0.6 }).box(0.56, 0.03, 0.56, 0, 0.44, 0, { b: 0.008 }); for (const a of [-1, 1]) for (const b of [-1, 1]) f.beam([a * 0.26, 0, b * 0.26], [a * 0.235, 0.43, b * 0.235], 0.045, 0.045, flat); for (const [a, b] of [[-0.12, 0.08], [0.13, -0.09]]) { f.mat(L.plain, 0x6b3a20, { weather: 0, rough: 0.3 }).lathe([[0.001, 0.456], [0.032, 0.456], [0.04, 0.55], [0.001, 0.552]], 9, a, 0, b); f.mat(L.plain, 0xf3ead6, { weather: 0, rough: 0.3 }).lathe([[0.04, 0.55], [0.042, 0.59], [0.001, 0.585]], 9, a, 0, b); } f.pop(); for (let j = 0; j < 4; j++) { const a = j * 1.57 + i + (r() - 0.5) * 0.7; plasticStool(f, x + Math.sin(a) * (0.66 + r() * 0.2), y + Math.cos(a) * (0.66 + r() * 0.2), PLASTIC[(i + j) % 4]); } });
  f.push(CART.x, KERB, CART.z, CART.rot); for (const z of [-0.37, 0.4]) wheel(f, 0.42, z, 0.23); f.mat(L.metal, 0x8f9694, { metal: 0.5, weather: 1 }).cyl([0.42, 0.23, -0.36], [0.42, 0.23, 0.39], 0.014, 0.014, 8, false); for (const z of [-0.27, 0.27]) f.box(0.045, 0.2, 0.045, -0.62, 0.09, z, { b: 0 }).box(0.09, 0.015, 0.09, -0.62, 0.008, z, { b: 0 }); f.box(1.36, 0.04, 0.62, 0, 0.17, 0, { b: 0 }).tube([[-0.7, 0.86, 0.26], [-0.98, 0.88, 0.26], [-1.01, 0.88, 0.2], [-1.01, 0.88, -0.2], [-0.98, 0.88, -0.26], [-0.7, 0.86, -0.26]], 0.017, 7); f.mat(L.metal, 0xd5dad9, { metal: 0.6, weather: 1, vary: 0.02 }).box(1.4, 0.78, 0.66, 0, 0.55, 0, { b: 0.015 }); f.box(1.5, 0.04, 0.76, 0, 0.96, 0, { b: 0.01 }); f.mat(L.plain, 0x7a4a2c, { weather: 1 }).box(1.42, 0.5, 0.02, 0, 0.56, 0.345, flat); sg.face(f, 1.36, 0.36, 0, 0.67, 0.36, 'CÀ PHÊ GỐC PHƯỢNG', 'Cà phê sữa đá · Bạc xỉu · Trà tắc', print('#5a2f1c', '#ffe9c4', '#f2c46a')); for (const s of [-1, 1]) f.mat(L.metal, 0x8f9694, { metal: 0.5 }).cyl([s * 0.68, 0.96, -0.3], [s * 0.68, 2.1, -0.3], 0.018, 0.018, 6, false); f.mat(L.plain, 0xd9402f, { weather: 1, vary: 0.02 }).sheet(4, 2, (u, v) => [(u - 0.5) * 1.8, 2.12 - v * 0.2, -0.5 + v * 1.3], { two: true }); for (let i = 0; i < 9; i++) f.mat(L.plain, [0x4a2a18, 0xf0e9da, 0xd9b04a][i % 3], { weather: 0, rough: 0.4 }).lathe([[0.001, 0], [0.045, 0], [0.05, 0.16 + (i % 3) * 0.05], [0.001, 0.17 + (i % 3) * 0.05]], 9, -0.55 + i * 0.137, 0.98, i % 2 ? 0.12 : -0.12); f.pop();
  // steel buckets of cut flowers on two steps
  f.push(FLOWERS.x, KERB, FLOWERS.z); f.mat(L.wood, 0x9a7a54, { weather: 3 }); f.box(1.8, 0.05, 0.4, 0, 0.42, -0.22, flat); for (const s of [-1, 1]) f.box(0.05, 0.42, 0.38, s * 0.8, 0.21, -0.22, flat); const C = [0xe8503a, 0xf0c04a, 0xf6efe6, 0xe0559a, 0xf08a3a, 0xc94a9a, 0xf4d6de]; for (let i = 0; i < 9; i++) { const up = i < 5, x = up ? -0.72 + i * 0.36 : -0.6 + (i - 5) * 0.4, y = up ? 0.445 : 0, q = up ? -0.22 : 0.2; f.mat(L.metal, 0xb9c0bf, { metal: 0.6, weather: 1 }).lathe([[0.001, 0], [0.1, 0], [0.135, 0.28], [0.12, 0.28], [0.001, 0.24]], 11, x, y, q); for (let j = pl.count(20); j--;) { const a = j * 2.4, s = Math.sqrt((j + 0.5) / 20) * 0.17, p: V3 = [FLOWERS.x + x + Math.cos(a) * s, KERB + y + 0.5 - s * 0.5 + r() * 0.05, FLOWERS.z + q + Math.sin(a) * s]; pl.blade([p[0], p[1] - 0.24, p[2]], [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3], 0.24, 0.02, GREEN.mid, { bend: 0.1, seg: 1, sway: 0.03 }); pl.rose(p, [Math.cos(a) * s * 3, 1, Math.sin(a) * s * 3], 0.055, C[i % 7], 0.05); } } f.pop();
  // the balloon seller's bicycle rack
  k.push(BALLOONS.x, KERB, BALLOONS.z); for (const z of [-0.25, 0.25]) wheel(k, 0.16, z, 0.21); k.mat(L.metal, 0x6a6f6c, { metal: 0.5 }).cyl([0.16, 0.21, -0.25], [0.16, 0.21, 0.25], 0.012, 0.012, 7, false); for (const z of [-0.16, 0.16]) k.box(0.035, 0.2, 0.035, -0.24, 0.1, z, { b: 0 }); k.mat(L.plain, 0x3f7f8a, { weather: 1 }).box(0.6, 0.5, 0.42, 0, 0.42, 0, { b: 0.015 }); k.mat(L.metal, 0x6a6f6c, { metal: 0.5 }).cyl([0, 0, 0], [0, 1.9, 0], 0.022, 0.018, 7, false); const B = [0xe8402f, 0xf3c02e, 0x2f8fd0, 0xf28ab2, 0x46b06a, 0xf6f1e6, 0xf08030]; for (let i = 0; i < 17; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / 17), x = Math.cos(a) * q * 0.72, z0 = Math.sin(a) * q * 0.72, y = 3.05 - q * q * 0.5 + (i % 3) * 0.12; k.mat(L.plain, B[i % 7], { weather: 0, vary: 0.02, rough: 0.35, glow: 0.05 }).lathe([[0.012, -0.27], [0.03, -0.25], [0.12, -0.14], [0.19, 0.0], [0.195, 0.09], [0.14, 0.19], [0.06, 0.235], [0.001, 0.24]], 11, x, y, z0); f.push(BALLOONS.x, KERB, BALLOONS.z); f.mat(L.plain, 0xe9e6de, { weather: 0 }).cyl([x, y - 0.27, z0], [0, 1.8, 0], 0.004, 0.004, 3, false); f.pop(); } k.pop();
  // a ring of marigolds and roses at the foot of the fountain
  { const F = FOUNTAIN; k.push(F.x, KERB, F.z); k.mat(L.granite, 0xd8d2c6, { weather: 4 }).lathe([[3.62, 0], [3.62, 0.13], [3.5, 0.13], [3.48, 0.02]], 48); k.mat(L.dirt, 0xb9a48c, { weather: 0, vary: 0 }).lathe([[3.5, 0.08], [3.08, 0.09]], 40); k.pop(); for (let i = pl.count(420); i--;) { const a = r() * 6.2832, q = 3.14 + r() * 0.34, x = F.x + Math.sin(a) * q, w = F.z + Math.cos(a) * q, h = 0.12 + r() * 0.14, sec = Math.floor((a / 6.2832) * 12) % 3; if (i % 3 === 0) pl.tuft(x, w, 0.2, 4, [GREEN.mid, GREEN.fresh], { y: KERB + 0.08, wid: 0.022, spread: 0.1, tilt: 0.4, sway: 0.08 }); pl.flower([x, KERB + 0.1 + h, w], [Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5], 0.062, 5, [0xf0a02e, 0xe8503a, 0xf3ce4a][sec], 0xb5601e, { cup: 0.35, sway: 0.06 }); } }
  // cloth banners on both sides of the way in
  for (const s of [-1, 1]) { k.push(s * 7.3, KERB, -77.25); k.mat(L.metal, 0xe4e6e4, { metal: 0.3, weather: 1 }).cyl([0, 0, 0], [0, 5.2, 0], 0.045, 0.035, 9, false); k.box(0.9, 0.035, 0.035, s * -0.42, 5.0, 0, flat); k.mat(L.concrete, 0xd0cdc6).box(0.42, 0.2, 0.42, 0, 0.1, 0, { b: 0.02 }); for (const e of [-1, 1]) { k.push(s * -0.44, 0, 0, e > 0 ? 0 : Math.PI); sg.face(k, 0.8, 2.3, 0, 3.8, 0.012, s < 0 ? 'Pollan\nWorld' : 'Xin\nchào', '', print(s < 0 ? '#c8322a' : '#0f7f86', '#fff3cf')); k.pop(); } k.pop(); }
  for (const [x, q, s] of [[-12.6, -78.7, 0.9], [-8.4, -78.6, 0.8], [12.4, -78.7, 0.9], [7.9, -78.7, 0.8], [15.6, -86.9, 1], [15.9, -88, 0.8]]) potPlant(f, pl, x, KERB, q, s, [0xb5643c, 0x4f7a86, 0xd9cbb0][Math.abs(Math.round(x)) % 3], Math.abs(Math.round(q * 3)) % 4);
  z.front.k.push(NAME.x, KERB, NAME.z); letters(z.front.k, z.front.pl, 'POLLAN WORLD', 0.86); z.front.k.pop(); clockTower(z.east.k); waterTower(z.west.k);
}
