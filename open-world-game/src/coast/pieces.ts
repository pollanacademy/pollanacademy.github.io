/** Things of the coast for city/library.ts. The front is +z; what lies on the sand has the sea at +x, so that it can tilt with the beach. */
import type { Brush, Model } from '../city/library.ts';
import { bench, fishingBoat } from '../town/bits.ts';
import { coconut, cup, dragonFruit, mango, melon, melonHalf, pineapple } from '../town/cart.ts';
import { camera, qrStand } from '../town/south.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';

const { PI, cos, sin } = Math;
export const flat = { b: 0 }, steel = { metal: 0.5, rough: 0.7, weather: 1, vary: 0.02 }, clean = { weather: 0, vary: 0.02 }, STEEL = 0xb9bfc1;
const TEAK = 0xb1814f, near: Model['reach'] = [16, 48, 130], mid: Model['reach'] = [22, 70, 260];
export const edge = (lod: number, b: number) => (lod ? flat : { b });
/** A closed ring of points for a tube. */
export const ringOf = (r: number, n: number, y = 0): V3[] => Array.from({ length: n + 1 }, (_, i) => [cos((i / n) * 2 * PI) * r, y, sin((i / n) * 2 * PI) * r]);

/** ---- the sand: a parasol, two loungers and what stands between them */
function lounger(k: Kit, z: number, lod: number, cloth: number) {
  k.push(0, 0, z); k.mat(L.wood, TEAK, { weather: 2 }); for (const s of [-1, 1]) k.box(1.95, 0.07, 0.05, 0, 0.3, s * 0.31, edge(lod, 0.01)); if (lod < 2) for (const x of [-0.8, 0.75]) for (const s of [-1, 1]) k.box(0.06, 0.32, 0.05, x, 0.13, s * 0.31, flat);
  if (!lod) for (let i = 0; i < 9; i++) k.box(0.09, 0.02, 0.6, -0.2 + i * 0.14, 0.34, 0, flat);
  k.mat(L.plain, cloth, clean).box(1.22, 0.07, 0.58, 0.34, 0.385, 0, edge(lod, 0.025)); k.push(-0.27, 0.36, 0, 0, 0, -0.62).box(0.74, 0.07, 0.58, -0.36, 0.03, 0, edge(lod, 0.025)); if (lod < 2) k.mat(L.plain, 0xf6f1e4, clean).box(0.2, 0.08, 0.44, -0.6, 0.09, 0, edge(lod, 0.03)); if (!lod) { k.mat(L.wood, TEAK, { weather: 2 }); for (const s of [-1, 1]) k.box(0.78, 0.05, 0.04, -0.36, -0.03, s * 0.31, flat); } k.pop(); k.pop();
}
function parasol(k: Kit, lod: number, a: number, b: number, thatch: boolean) {
  const n = lod === 2 ? 6 : 8, R = 1.5, top = 2.62, low = 2.06; k.mat(L.wood, thatch ? 0x9c7b52 : 0xe8dcc4, { weather: 1 }).cyl([0, -0.35, 0], [0, top, 0], 0.03, 0.026, [10, 6, 4][lod], false);
  if (thatch) { // coconut leaf, laid in rings
    const rows = [5, 3, 1][lod]; for (let j = 0; j < rows; j++) { const v0 = j / rows, v1 = Math.min(1, (j + 1.25) / rows), S = [22, 14, 7][lod]; k.mat(L.thatch, [0xb49765, 0xa98a59, 0xbea271][j % 3], { weather: 2, vary: 0.07 }).sheet(S, 1, (u, v) => { const g = u * 2 * PI, w = v0 + (v1 - v0) * v, e = v > 0.5 && !lod ? 0.05 * sin(g * 23 + j * 2) : 0; return [sin(g) * R * w * 1.05, top + 0.05 - (top - low) * w ** 1.15 + 0.03 * (1 - v) + e, cos(g) * R * w * 1.05]; }, { two: true }); }
    return;
  }
  for (let i = 0; i < n; i++) {
    const g0 = (i / n) * 2 * PI, g1 = ((i + 1) / n) * 2 * PI, P = (u: number, v: number): V3 => { const g = g0 + (g1 - g0) * u, r = R * v * (1 - 0.035 * sin(u * PI)); return [sin(g) * r, top - (top - low) * v ** 1.2 - 0.06 * sin(u * PI) * v, cos(g) * r]; };
    k.mat(L.plain, i % 2 ? b : a, clean).sheet(lod ? 1 : 3, lod > 1 ? 1 : lod ? 2 : 4, P, { two: true }); if (lod < 2) k.sheet(lod ? 1 : 3, 1, (u, v) => { const p = P(u, 1); return [p[0], p[1] - v * (0.12 + 0.03 * sin(u * PI)), p[2]]; }, { two: true });
    if (!lod) k.mat(L.wood, 0xe8dcc4, clean).beam([0, top - 0.06, 0], [sin(g0) * R * 0.97, low - 0.01, cos(g0) * R * 0.97], 0.013, 0.013, flat);
  }
}
const COLOURS: Record<string, [number, number, number, boolean]> = { 'dù xanh': [0x1f8fa6, 0xf7f3e6, 0x2f9cb0, false], 'dù vàng': [0xf0b52c, 0xfaf5e8, 0xf2c14a, false], 'dù lá': [0, 0, 0xf4ead2, true] };
const shade = (id: string): Model => ({ reach: [15, 46, 220], draw({ k, lod }) {
  const [a, b, c, t] = COLOURS[id]; for (const s of [-1, 1]) lounger(k, s * 0.86, lod, c); k.push(-0.35, 0, 0); parasol(k, lod, a, b, t); k.pop(); if (lod > 1) return;
  k.mat(L.wood, TEAK, { weather: 2 }).cyl([0.1, 0.36, 0], [0.1, 0.4, 0], 0.23, 0.23, lod ? 8 : 16).cyl([0.1, -0.1, 0], [0.1, 0.36, 0], 0.035, 0.035, 6, false); if (!lod) { coconut(k, 0.04, 0.4, 0.05, true); k.mat(L.plain, 0xf28a6a, clean).box(0.15, 0.012, 0.08, 0.18, 0.41, -0.08, { r: [0, 0.4, 0], b: 0 }); }
} });

/** Lifeguards' tower: legs, deck, hut, ladder, red over yellow. */
function tower({ k, sg, lod }: Brush) {
  const W = 1.15, H = 2.2, e = edge(lod, 0.012); k.mat(L.wood, 0xf0ece0, { weather: 2 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.beam([x * (W + 0.35), -0.7, z * (W + 0.35)], [x * (W - 0.05), H, z * (W - 0.05)], 0.13, 0.13, e);
  if (lod < 2) for (const s of [-1, 1]) { k.beam([-W - 0.2, 0.4, s * (W + 0.22)], [W, 1.9, s * W], 0.06, 0.09, flat); k.beam([s * (W + 0.22), 0.4, -W - 0.2], [s * W, 1.9, W], 0.06, 0.09, flat); }
  k.mat(L.wood, 0xc69a63, { weather: 3 }).box(3.4, 0.1, 2.9, 0.2, H + 0.05, 0, e); const y = H + 0.1;
  // hut: open to the sea, boards below, glass above
  k.mat(L.paint, 0xd8402f, { weather: 2, vary: 0.02 }); k.box(0.07, 1.0, 2.1, -1.2, y + 0.5, 0, e).box(1.7, 1.0, 0.07, -0.37, y + 0.5, -1.05, e).box(1.7, 1.0, 0.07, -0.37, y + 0.5, 1.05, e); k.mat(L.paint, 0xf4f0e4, { weather: 2, vary: 0.02 }); for (const x of [-1.2, 0.46]) for (const z of [-1.05, 1.05]) k.box(0.09, 2.15, 0.09, x, y + 1.07, z, flat);
  k.box(0.07, 0.3, 2.1, -1.2, y + 2, 0, flat); for (const s of [-1, 1]) { k.box(1.7, 0.14, 0.07, -0.37, y + 2.08, s * 1.05, flat); }
  for (const s of [-1, 1]) k.mat(L.paint, 0xf2b92a, { weather: 2, vary: 0.02 }).sheet(1, 1, (u, v) => [-1.65 + u * 2.65, y + 2.72 - v * 0.58, s * v * 1.45], { two: true }); k.mat(L.paint, 0xd8402f, { weather: 2 }).beam([-1.68, y + 2.74, 0], [1.03, y + 2.74, 0], 0.12, 0.05, flat);
  k.mat(L.plain, STEEL, steel); if (lod < 2) { for (const h of [0.5, 1]) { k.tube([[0.55, y + h, 1.4], [1.85, y + h, 1.4], [1.85, y + h, -1.4], [0.55, y + h, -1.4]], 0.02, lod ? 4 : 7, false, true); } for (const z of [-1.4, 0, 1.4]) k.cyl([1.85, y, z], [1.85, y + 1, z], 0.022, 0.022, 6, false); }
  k.mat(L.wood, 0xf0ece0, { weather: 2 }); for (const s of [-1, 1]) k.beam([-2.9, -0.35, s * 0.32], [-1.45, H + 0.1, s * 0.32], 0.05, 0.12, flat); if (lod < 2) for (let i = 0; i < 9; i++) { const t = (i + 0.7) / 9; k.box(0.17, 0.035, 0.62, -2.9 + 1.45 * t, -0.35 + 2.45 * t, 0, flat); }
  k.mat(L.plain, STEEL, steel).cyl([-1.2, y + 2, -1.05], [-1.2, y + 4.6, -1.05], 0.025, 0.02, 6, false); for (const [c, h] of [[0xd8402f, 4.35], [0xf2b92a, 4]] as const) k.mat(L.plain, c, clean).sheet(lod ? 2 : 7, 1, (u, v) => [-1.2 + 0.03 * sin(u * 6), y + h + 0.17 - v * 0.35, -1.05 - u * 1.05 + 0.03 * sin(u * 8)], { two: true });
  if (lod > 1) return; for (const s of [1, -1]) { k.push(-0.35, y + 0.52, s * 1.13, s > 0 ? 0 : PI); sg.face(k, 1.3, 0.42, 0, 0, 0.004, 'CỨU HỘ', 'Lifeguard', { bg: '#d8402f', ink: '#ffffff', sub: '#ffe3b0' }); k.pop(); }
  k.push(-1.27, y + 0.5, 0, -PI / 2); sg.face(k, 1.7, 0.5, 0, 0, 0, 'CỨU HỘ', 'Lifeguard', { bg: '#d8402f', ink: '#ffffff', sub: '#ffe3b0' }); k.pop(); k.push(1.88, y + 0.62, 0.75, PI / 2); buoy(k, lod); k.pop(); k.push(-0.9, y, 0.5); k.mat(L.plain, 0xf6f4ee, clean).box(0.46, 0.05, 0.46, 0.9, 0.46, -0.4, e).box(0.05, 0.5, 0.46, 0.68, 0.72, -0.4, e); k.pop();
}
/** Life belt, standing up in the plane of x and y. */
function buoy(k: Kit, lod: number, r = 0.29) { for (let i = 0; i < 8; i++) k.mat(L.plain, i % 2 ? 0xfaf6ea : 0xe5482f, clean).tube([0, 0.5, 1].map(t => { const a = ((i + t) / 8) * 2 * PI; return [cos(a) * r, sin(a) * r, 0] as V3; }), 0.055, lod ? 5 : 9, false); }

/** ---- boats: round basket boats of bamboo and pitch, or of blue plastic; the big ones lie out at anchor */
const basket = (c: number, rim: number, afloat = false): Model => ({ reach: [20, 60, 260], draw({ k, lod }) {
  const s = [30, 16, 9][lod]; if (!afloat) k.push(0, 0, 0); else k.push(0, -0.16, 0, 0.6, 0.03, -0.04); k.mat(L.thatch, c, { weather: 3, vary: 0.05 }).lathe([[0.001, 0.02], [0.55, 0.03], [0.86, 0.16], [1.0, 0.4], [1.05, 0.68]], s).lathe([[1.0, 0.68], [0.95, 0.4], [0.82, 0.2], [0.52, 0.09], [0.001, 0.08]], s);
  if (lod < 2) { k.mat(L.wood, rim, { weather: 2 }).tube(ringOf(1.03, lod ? 16 : 30, 0.69), 0.036, lod ? 4 : 7); k.mat(L.wood, 0xb58a58, { weather: 2 }).box(1.9, 0.03, 0.24, 0, 0.42, 0.1, flat); k.beam([-0.85, 0.72, -0.5], [1.05, 0.8, 0.2], 0.035, 0.035, flat).box(0.42, 0.02, 0.15, 1.2, 0.81, 0.25, { r: [0, -0.35, 0], b: 0 }); }
  if (!lod) { k.mat(L.wood, 0xd6bd8d, { weather: 1 }).tube(ringOf(1.06, 30, 0.58), 0.012, 4); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; k.beam([cos(a) * 1.065, 0.52, sin(a) * 1.065], [cos(a + 0.13) * 1.065, 0.7, sin(a + 0.13) * 1.065], 0.008, 0.012, flat); } k.mat(L.plain, 0x2f7f9a, { weather: 0 }); for (let i = 0; i < 7; i++) k.tube(ringOf(0.28 + (i % 3) * 0.05, 12, 0.12 + i * 0.022), 0.012, 4); }
  k.pop();
} });
const anchored = (c: number): Model => ({ reach: [40, 130, 700], draw({ k, lod }) { if (lod < 2) { k.push(0, -0.35, 0); fishingBoat(k, c); k.pop(); return; } k.mat(L.paint, c, { weather: 3 }).box(5.6, 0.8, 1.9, 0, 0.25, 0, flat); k.mat(L.paint, 0xf2ead6, { weather: 3 }).box(1.7, 1.2, 1.25, -1.5, 0.9, 0, flat); } });

/** ---- stalls: a steel frame with a printed roof, a counter, and the plate to pay by phone */
type Goods = 'dừa' | 'nước' | 'phao' | 'kem';
const SHOPS: Record<string, { w: number; goods: Goods; a: string; b: string; c: number; hexed: string; menu: [string, string][] }> = {
  'dừa tươi': { w: 3.2, goods: 'dừa', a: 'DỪA TƯƠI CÔ ÚT', b: 'Fresh coconut', c: 0x2f8a55, hexed: '#1f7a48', menu: [['Dừa tươi 25.000 đ', 'Fresh coconut'], ['Dừa tắc 25.000 đ', 'Coconut, kumquat'], ['Rau câu dừa 15.000 đ', 'Coconut jelly']] },
  'nước mía': { w: 3.2, goods: 'nước', a: 'NƯỚC MÍA BA HƯNG', b: 'Sugarcane & fruit', c: 0xe3a52b, hexed: '#d98a14', menu: [['Nước mía 12.000 đ', 'Sugarcane juice'], ['Sinh tố xoài 30.000 đ', 'Mango smoothie'], ['Trà tắc 15.000 đ', 'Kumquat tea']] },
  'thuê phao': { w: 4, goods: 'phao', a: 'THUÊ PHAO BƠI', b: 'Floats & life vests', c: 0x1f86b4, hexed: '#17719c', menu: [['Phao tròn 20.000 đ', 'Ring'], ['Áo phao 20.000 đ', 'Life vest'], ['Ván lướt 60.000 đ', 'Bodyboard']] },
  'kem chè': { w: 3.2, goods: 'kem', a: 'KEM DỪA · CHÈ', b: 'Coconut ice cream', c: 0xe5688a, hexed: '#cf4a70', menu: [['Kem dừa 30.000 đ', 'Coconut ice cream'], ['Chè ba màu 20.000 đ', 'Three-colour chè'], ['Dâu lắc 25.000 đ', 'Strawberry']] },
};
export function frame(b: Brush, w: number, d: number, c: number, text: string, sub: string, bg: string, h = 2.5) {
  const { k, sg, lod } = b, e = edge(lod, 0.008); k.mat(L.plain, 0xe9eceb, { ...steel, metal: 0.25 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.06, h, 0.06, (x * w) / 2, h / 2, (z * d) / 2, flat); if (lod < 2) { for (const z of [-1, 1]) k.box(w, 0.05, 0.05, 0, h, (z * d) / 2, flat); for (const x of [-1, 1]) k.box(0.05, 0.05, d, (x * w) / 2, h, 0, flat); }
  // roof of striped canvas with a hanging edge
  const n = Math.round(w / 0.4), o = 0.45, D = d / 2 + o, ridge = h + 0.62; for (let i = 0; i < (lod > 1 ? 1 : n); i++) { const q = lod > 1 ? w + 0.5 : (w + 0.5) / n, x0 = -(w + 0.5) / 2 + i * q; k.mat(L.plain, i % 2 ? 0xf8f3e6 : c, clean); for (const s of [-1, 1]) { k.sheet(1, lod ? 1 : 3, (u, v) => [x0 + u * q, ridge - (ridge - h + 0.02) * v - (lod ? 0 : 0.05 * sin(v * PI)), s * v * D], { two: true }); if (lod < 2) k.sheet(lod ? 1 : 2, 1, (u, v) => [x0 + u * q, h - 0.02 - v * (0.2 + 0.05 * sin(u * PI)), s * D], { two: true }); } }
  k.mat(L.plain, c, clean).box(w * 0.86, 0.5, 0.05, 0, h + 0.3, d / 2 + 0.42, e); if (lod < 2) sg.face(k, w * 0.84, 0.47, 0, h + 0.3, d / 2 + 0.447, text, sub, { bg, ink: '#ffffff', sub: '#fff3d2' }); else k.mat(L.plain, 0xfbf4e2, clean).box(w * 0.5, 0.14, 0.01, 0, h + 0.33, d / 2 + 0.447, flat);
}
const shop = (id: string): Model => ({ reach: mid, draw(b) {
  const { k, sg, lod } = b, s = SHOPS[id], w = s.w, e = edge(lod, 0.012); frame(b, w, 2.2, s.c, s.a, s.b, s.hexed);
  k.mat(L.plain, 0xf7f2e6, clean).box(w - 0.1, 0.92, 0.62, 0, 0.46, 0.75, e); k.mat(L.wood, 0xc3935a, { weather: 1 }).box(w, 0.05, 0.76, 0, 0.945, 0.77, e); k.mat(L.plain, s.c, clean).box(w - 0.09, 0.16, 0.63, 0, 0.1, 0.75, flat); if (lod > 1) { k.mat(L.plain, s.c, clean).box(w * 0.7, 0.4, 0.4, 0, 1.15, 0.7, flat); return; }
  sg.face(k, w - 0.4, 0.42, 0, 0.55, 1.065, s.a, s.b, { bg: '#f7f2e6', ink: s.hexed, sub: '#6d6250' }); qrStand(k, sg, w / 2 - 0.32, 0.97, 0.98);
  // menu on the back frame, a freezer, a cold box under it, a fan and a camera
  s.menu.forEach(([a, t], i) => sg.face(k, 1.24, 0.3, -w / 2 + 0.85, 2.05 - i * 0.33, -1.06, a, t, { bg: '#fbf6e8', ink: '#3b3a36', sub: '#8a7a5c' })); k.mat(L.plain, 0xfbf6e8, clean).box(1.34, 1.06, 0.03, -w / 2 + 0.85, 1.72, -1.08, flat); k.push(-w / 2 + 0.85, 1.72, -1.1, PI); sg.face(k, 1.3, 0.5, 0, 0.2, 0, s.a, s.b, { bg: '#f7f2e6', ink: s.hexed, sub: '#6d6250' }); k.pop(); k.mat(L.plain, 0xf4f6f6, { ...clean, rough: 0.5 }).box(1.05, 0.86, 0.6, w / 2 - 0.62, 0.46, -0.72, e); k.mat(L.plain, s.c, clean).box(1.06, 0.18, 0.61, w / 2 - 0.62, 0.62, -0.72, flat);
  camera(k, w / 2 - 0.12, 2.3, 1.05, 0.4); if (s.goods === 'dừa') {
    for (let i = 0; i < (lod ? 9 : 22); i++) coconut(k, -w / 2 + 0.3 + (i % 8) * 0.17, 0.97 + (i > 15 ? 0.15 : 0), 0.66 + (Math.floor(i / 8) % 2) * 0.18 + (i > 15 ? 0.09 : 0)); for (let i = 0; i < 3; i++) coconut(k, 0.35 + i * 0.26, 0.97, 0.98, true); // a heap on the ground, still on their stalks
    for (let i = 0; i < (lod ? 10 : 26); i++) { const a = i * 2.4, q = 0.5 * Math.sqrt(i / 26); k.mat(L.plain, [0x7da345, 0x6a9238, 0x93ad54][i % 3], { weather: 0, vary: 0.08 }).rock(0.12, 0.14, 0.12, w / 2 + 0.75 + cos(a) * q, 0.12 + (0.5 - q) * 0.75, 0.2 + sin(a) * q, { det: 1, rough: 0.04, sq: 0 }); }
  } else if (s.goods === 'nước') {
    k.mat(L.plain, 0xc9cfd0, { ...steel, metal: 0.6 }).box(0.6, 0.55, 0.42, -0.9, 1.25, 0.72, e); for (const y of [1.18, 1.34]) k.cyl([-1.16, y, 0.95], [-0.64, y, 0.95], 0.065, 0.065, lod ? 6 : 12); k.mat(L.plain, 0x9fae4a, clean); for (let i = 0; i < 9; i++) k.beam([w / 2 + 0.3 + (i % 3) * 0.06, 0, 0.5 + i * 0.05], [w / 2 + 0.12 + (i % 3) * 0.05, 2, 0.4 + i * 0.05], 0.035, 0.035, flat);
    if (lod) k.detail = 0.45; pineapple(k, -0.32, 0.97, 0.62, 1.25); pineapple(k, -0.12, 0.97, 0.56, 1.25, 1); melon(k, 0.16, 0.97, 0.6, 0.13, 0.4); melonHalf(k, 0.45, 1.1, 0.66, 0.13, 0, 0.9); for (let i = 0; i < 6; i++) mango(k, 0.72 + (i % 3) * 0.12, 0.97 + (i > 2 ? 0.06 : 0), 0.56 + (i > 2 ? 0.07 : (i % 2) * 0.1), i, i % 3 !== 1); for (let i = 0; i < 4; i++) dragonFruit(k, 1.14 + (i % 2) * 0.13, 0.97, 0.55 + (i >> 1) * 0.13, i); [0xd8e08a, 0xf6b83a, 0xf27a8a, 0xd8e08a, 0xf0e6cc].forEach((c, i) => cup(k, -0.3 + i * 0.14, 0.97, 1.0, c, [0x3aa65a, 0xe8486a, 0xf0b52c][i % 3], i % 2 ? [0xfaf6ee, 0xf6b83a] : []));
  } else if (s.goods === 'phao') {
    const C = [0xf0b52c, 0xe5502f, 0x37a9c9, 0xf28ab0, 0x6fbf5a]; for (let i = 0; i < 5; i++) { const c = C[i]; for (const [y, z] of [[1.55, 1.02], [2.06, 1.02]].slice(0, i % 2 ? 1 : 2)) { const x = -1.6 + i * 0.8; k.mat(L.plain, c, { ...clean, rough: 0.45 }).tube(ringOf(0.27, lod ? 10 : 18).map(p => [x + p[0], y + p[2], z] as V3), 0.095, lod ? 6 : 10); k.mat(L.plain, 0xfbf6ea, clean); if (!lod) for (let j = 0; j < 4; j++) { const a = j * PI / 2 + 0.4; k.tube([0, 1].map(t => [x + cos(a + t * 0.28) * 0.27, y + sin(a + t * 0.28) * 0.27, z] as V3), 0.0965, 10); } } }
    for (let i = 0; i < 4; i++) { k.push(w / 2 + 0.25, 0, -0.75 + i * 0.32, PI / 2, -0.16); k.mat(L.plain, C[(i + 2) % 5], { ...clean, rough: 0.4 }).box(0.52, 1.15, 0.05, 0, 0.6, 0, edge(lod, 0.024)); k.pop(); } // boards against the frame, vests on a rail
    for (let i = 0; i < 5; i++) { k.mat(L.plain, i % 2 ? 0xf28a1f : 0xe5482f, clean).box(0.06, 0.5, 0.4, -w / 2 - 0.12, 1.62, -0.8 + i * 0.38, edge(lod, 0.02)); k.mat(L.plain, 0xf6e24a, clean).box(0.065, 0.05, 0.41, -w / 2 - 0.12, 1.66, -0.8 + i * 0.38, flat); }
  } else {
    k.mat(L.plain, 0xfafbfa, { ...clean, rough: 0.35 }).box(1.5, 0.42, 0.6, -0.65, 1.17, 0.72, e); [0xf6efe0, 0xf6a9bd, 0x9ed09a, 0xf5cf6a, 0xb98a5e, 0xc9a7dd].forEach((c, i) => k.mat(L.plain, c, clean).lathe([[0.001, 0.06], [0.07, 0.05], [0.1, 0]], 9, -1.27 + (i % 3) * 0.24 + (i > 2 ? 0.72 : 0), 1.38, i % 2 ? 0.82 : 0.6));
    for (let i = 0; i < 4; i++) { const x = 0.32 + i * 0.17; [0x7a3b2a, 0xf0d36a, 0x7fb35a, 0xf6f1e4].forEach((c, j) => k.mat(L.plain, c, { ...clean, rough: 0.4 }).lathe([[0.034 + j * 0.004, 0], [0.038 + j * 0.004, 0.045], [0.001, 0.045]], 8, x, 0.97 + j * 0.045, 0.99)); } k.mat(L.plain, 0xf6a9bd, clean).lathe([[0.001, 0], [0.13, 0.42]], 12, w / 2 + 0.35, 0.6, 0.9); k.mat(L.plain, 0xfbf4e6, clean).rock(0.17, 0.17, 0.17, w / 2 + 0.35, 1.12, 0.9, { det: 2, rough: 0.05, sq: 0 }); k.mat(L.plain, STEEL, steel).cyl([w / 2 + 0.35, 0, 0.9], [w / 2 + 0.35, 0.62, 0.9], 0.03, 0.03, 6, false);
  }
} });

/** Seafood kitchen: a long roof of coconut leaf on posts, tanks, a grill, low tables under it. */
function kitchen(b: Brush) {
  const { k, sg, lod } = b, W = 11, D = 6, e = edge(lod, 0.015), C = '#15688c'; k.mat(L.wood, 0x8f6c46, { weather: 3 }); for (const x of [-5.2, -1.75, 1.75, 5.2]) for (const z of [-2.7, 2.7]) k.cyl([x, -0.1, z], [x, 2.55, z], 0.09, 0.08, [9, 6, 4][lod], false); for (const z of [-2.7, 2.7]) k.beam([-5.6, 2.55, z], [5.6, 2.55, z], 0.1, 0.13, flat);
  const rows = [9, 5, 1][lod]; for (const s of [-1, 1]) for (let j = 0; j < rows; j++) { const v0 = j / rows, v1 = Math.min(1.03, (j + 1.3) / rows); k.mat(L.thatch, [0xae9160, 0xa28452, 0xb99d6b][j % 3], { weather: 3, vary: 0.06 }).sheet([26, 12, 1][lod], 1, (u, v) => { const w = v0 + (v1 - v0) * v; return [-W / 2 - 0.4 + u * (W + 0.8), 4.15 - 1.75 * w + 0.05 * (1 - v) + (v && !lod ? 0.035 * sin(u * 97 + j) : 0), s * (0.02 + w * 3.45)]; }, { two: true }); }
  k.mat(L.thatch, 0x9a7d4d, { weather: 3 }).beam([-W / 2 - 0.42, 4.18, 0], [W / 2 + 0.42, 4.18, 0], 0.34, 0.12, flat); k.mat(L.concrete, 0xc9c3b6, { weather: 4 }).box(W + 0.4, 0.2, D + 0.4, 0, 0, 0, e);
  k.mat(L.wood, 0x24566b, { weather: 1 }).box(5.2, 0.72, 0.06, 0, 2.35, 3.12, e); if (lod > 1) return; sg.face(k, 5.1, 0.66, 0, 2.35, 3.155, 'HẢI SẢN BA LÀNH', 'Tôm, cua, cá, mực nướng tại chỗ', { bg: C, ink: '#ffffff', sub: '#ffe5a8' }); for (const s of [-1, 1]) k.mat(L.plain, STEEL, steel).cyl([s * 2, 2.55, 3.05], [s * 2, 2.72, 3.05], 0.015, 0.015, 4, false);
  k.push(-5.62, 1.6, 0, -PI / 2); k.mat(L.plain, 0x15688c, clean).box(2.4, 1.1, 0.05, 0, 0, 0, e); sg.face(k, 2.3, 0.6, 0, 0.18, 0.03, 'HẢI SẢN BA LÀNH', 'Grilled seafood', { bg: C, ink: '#ffffff', sub: '#ffe5a8' }); k.pop();
  // the back: tanks with the catch of the morning, a wall of tiles, the board with today's prices
  k.mat(L.deco, 0x6fb3bd, { weather: 2 }).box(W - 0.8, 1.15, 0.12, 0, 0.67, -2.6, flat); k.mat(L.plain, 0x1f4f63, clean).box(3.8, 1.2, 0.05, -3, 1.95, -2.6, flat); ([['Cá nướng muối ớt 149.000 đ', 'Fish grilled with salt and chilli'], ['Mực nướng sa tế 129.000 đ', 'Grilled squid'], ['Nghêu hấp sả 69.000 đ', 'Clams with lemongrass'], ['Cơm chiên hải sản 79.000 đ', 'Seafood fried rice']] as const).forEach(([a, t], i) => sg.face(k, 1.8, 0.45, -3.93 + (i % 2) * 1.86, 2.2 - (i >> 1) * 0.5, -2.565, a, t, { bg: '#1f4f63', ink: '#ffffff', sub: '#bfe0e6' }));
  for (let i = 0; i < 3; i++) { const x = 0.4 + i * 1.5; k.mat(L.plain, STEEL, steel).box(1.4, 0.62, 0.7, x, 0.41, -2.1, e); k.mat(L.plain, 0x5fa9b5, { weather: 0, vary: 0.03, rough: 0.2 }).box(1.28, 0.42, 0.56, x, 0.94, -2.1, flat); k.mat(L.plain, 0xdfe6e6, clean).box(1.4, 0.05, 0.7, x, 1.19, -2.1, flat); for (const a of [-1, 1]) k.box(0.05, 0.5, 0.05, x + a * 0.67, 0.95, -1.78, flat); if (!lod) for (let j = 0; j < 6; j++) k.mat(L.metal, i === 1 ? 0xd9683f : 0x9fb2b8, { metal: 0.3, weather: 0 }).rock(0.11, 0.045, 0.04, x - 0.42 + (j % 3) * 0.4, 0.95 + (j > 2 ? 0.14 : 0), -1.805, { det: 1, rough: 0, sq: 0 }); }
  k.mat(L.plain, 0x3a3d3e, { metal: 0.3, weather: 1 }).box(1.6, 0.16, 0.55, 4.2, 0.92, 1.6, e); for (const x of [3.5, 4.9]) k.box(0.06, 0.76, 0.5, x, 0.46, 1.6, flat); k.mat(L.plain, 0xe5562a, { weather: 0, vary: 0.2, glow: 0.35 }).box(1.44, 0.02, 0.42, 4.2, 0.995, 1.6, flat); k.mat(L.plain, 0x777c7d, steel); for (let i = 0; i < (lod ? 5 : 13); i++) k.box(0.014, 0.014, 0.52, 3.54 + (i * 1.32) / (lod ? 4 : 12), 1.05, 1.6, flat);
  for (let i = 0; i < 5; i++) k.mat(L.plain, [0xc98a4a, 0xe09a7a, 0xb9743c][i % 3], { weather: 0, vary: 0.1 }).rock(0.05, 0.025, 0.17, 3.62 + i * 0.29, 1.085, 1.6, { det: 1, rough: 0.03, sq: 0 });
  // a counter, tables with steel tops, stools
  k.mat(L.plain, 0xf7f2e6, clean).box(1.5, 0.9, 0.6, 4.2, 0.55, 0.1, e); k.mat(L.wood, 0xb9854f, { weather: 1 }).box(1.6, 0.05, 0.7, 4.2, 1.02, 0.1, e); qrStand(k, sg, 3.7, 1.045, 0.25); for (const [x, z] of SEATS) table(k, x, z, lod); for (const x of [-3, 0, 3]) { k.mat(L.plain, 0x2a2c2d, clean).cyl([x, 2.9, 0], [x, 3.7, 0], 0.008, 0.008, 4, false); k.mat(L.thatch, 0xd9b77f, { weather: 0, glow: 0.18 }).lathe([[0.05, 0.3], [0.2, 0.16], [0.27, 0]], lod ? 8 : 16, x, 2.62, 0); }
  camera(k, 5.1, 2.3, 2.75, -0.5);
}
/** Middles of the tables in the kitchen, in its own frame. */
export const SEATS: readonly (readonly [number, number])[] = [[-4.1, 1.5], [-1.9, 1.5], [0.3, 1.5], [-3.3, -0.55], [-0.9, -0.55]];
function table(k: Kit, x: number, z: number, lod: number) {
  k.push(x, 0.1, z); k.mat(L.plain, 0xcfd4d5, { ...steel, metal: 0.55 }).box(1.0, 0.03, 0.62, 0, 0.55, 0, edge(lod, 0.01)); k.mat(L.plain, 0x8d9395, steel); for (const a of [-0.42, 0.42]) for (const b of [-0.24, 0.24]) k.box(0.03, 0.54, 0.03, a, 0.27, b, flat);
  for (const [a, b] of [[-0.75, 0], [0.75, 0], [-0.28, 0.55], [0.28, -0.55]]) { k.mat(L.plain, 0x2c7fb8, { ...clean, rough: 0.5 }); if (lod) k.box(0.26, 0.3, 0.26, a, 0.15, b, { top: [0.86, 0.86] }); else { k.lathe([[0.001, 0.31], [0.14, 0.31], [0.15, 0.29], [0.135, 0.27]], 4, a, 0, b); for (const s of [-1, 1]) for (const t of [-1, 1]) k.beam([a + s * 0.14, 0, b + t * 0.14], [a + s * 0.1, 0.29, b + t * 0.1], 0.035, 0.035, flat); } }
  if (!lod) { k.mat(L.plain, 0xf6f3ea, { ...clean, rough: 0.4 }); k.lathe([[0.001, 0.01], [0.09, 0.01], [0.15, 0.03]], 14, -0.1, 0.565, 0.02); for (const a of [-0.36, 0.34]) k.lathe([[0.001, 0.01], [0.04, 0.01], [0.06, 0.05]], 10, a, 0.565, -0.08); k.mat(L.plain, 0xd9824a, { weather: 0 }).rock(0.05, 0.02, 0.11, -0.1, 0.6, 0.02, { det: 1, rough: 0.02, sq: 0, ry: 0.7 }); k.mat(L.plain, 0x4f9a5a, clean).cyl([0.15, 0.565, 0.18], [0.15, 0.66, 0.18], 0.035, 0.035, 8); k.mat(L.wood, 0xc99a62, clean); for (let i = 0; i < 6; i++) k.beam([0.15, 0.6, 0.18], [0.14 + 0.01 * i, 0.79, 0.16 + 0.008 * i], 0.006, 0.006, flat); } k.pop();
}

/** ---- the promenade, in lengths of 8 m along z with the sea at +x; `gap`: steps down to the sand instead of the seat wall */
export const WALK = { len: 8, half: 2.3, top: 0.13, gap: 2 } as const;
const walk = (gap: boolean): Model => ({ reach: [30, 90], draw({ k, lod }) {
  const H = WALK.half, T = WALK.top, n = lod ? 1 : 4, e = edge(lod, 0.012); k.mat(L.concrete, 0xbdb6a8, { weather: 4 }).box(2 * H, 0.9, 8, 0, T - 0.47, 0, flat); for (let i = 0; i < n; i++) { const l = 8 / n, z = -4 + (i + 0.5) * l; k.mat(L.flags, 0xe2d6bf, { weather: 3, vary: 0.02 }).box(2 * H - 0.9, 0.04, l, 0.05, T, z, flat); }
  k.mat(L.granite, 0x8f9696, { weather: 2 }).box(0.42, 0.07, 8, -H + 0.2, T, 0, flat); k.mat(L.deco, 0x2f8f9c, { weather: 2 }).box(0.3, 0.045, 8, -H + 0.62, T, 0, flat);
  const wall = (z: number, l: number) => { k.mat(L.plaster, 0xf0ead9, { weather: 3 }).box(0.34, 1.05, l, H + 0.12, T - 0.1, z, e); k.mat(L.granite, 0xa9aba6, { weather: 1 }).box(0.46, 0.06, l + (lod ? 0 : -0.01), H + 0.12, T + 0.45, z, e); }; if (!gap) { wall(0, 8); return; }
  for (const s of [-1, 1]) wall(s * 3, 2); for (let i = 0; i < 2; i++) k.mat(L.granite, 0xb9bab4, { weather: 2 }).box(0.42, 0.8, 4, H + 0.1 + i * 0.4, T - 0.42 - i * 0.12, 0, e);
} });
function lamp({ k, lod }: Brush) { // LED post with its own solar panel, as the province sets them up now
  k.mat(L.plain, 0xeef0ee, { ...steel, metal: 0.2 }).cyl([0, 0, 0], [0, 4.7, 0], 0.07, 0.045, [12, 7, 4][lod], false); k.box(0.26, 0.05, 0.26, 0, 0.02, 0, flat); k.beam([0, 4.45, 0], [0, 4.75, 1.0], 0.05, 0.05, flat).box(0.2, 0.06, 0.5, 0, 4.78, 1.15, edge(lod, 0.02)); k.mat(L.plain, 0xfff2d2, { weather: 0, vary: 0, glow: 0.5 }).box(0.15, 0.012, 0.4, 0, 4.745, 1.15, flat); k.push(0, 4.95, -0.1, 0, 0.32); k.mat(L.plain, 0x1d2f4a, { metal: 0.4, rough: 0.35, weather: 0, vary: 0 }).box(0.85, 0.035, 0.55, 0, 0, 0, flat); k.pop();
  if (lod < 2) for (const s of [-1, 1]) k.mat(L.plain, s > 0 ? 0x1f8fa6 : 0xf0b52c, clean).sheet(lod ? 1 : 4, 1, (u, v) => [s * (0.08 + u * 0.42), 3.6 - v * 1.05, 0.03 * sin(u * 5)], { two: true });
}
/** ---- the name of the beach, to have one's picture taken in front of, and the penguin next to it */
const G = (...p: number[]): [number, number][] => Array.from({ length: p.length / 2 }, (_, i) => [p[i * 2], p[i * 2 + 1]]), arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 9): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + cos(t) * rx, cy + sin(t) * ry]; });
const FONT: Record<string, [w: number, ...lines: [number, number][][]]> = {
  B: [0.78, G(0, 0, 0, 1.4), [[0, 1.4], ...arc(0.36, 1.06, 0.3, 0.34, PI / 2, -PI / 2), [0, 0.72]], [[0.36, 0.72], ...arc(0.38, 0.36, 0.36, 0.36, PI / 2, -PI / 2), [0, 0]]], A: [0.92, G(0, 0, 0.44, 1.4, 0.88, 0), G(0.16, 0.46, 0.72, 0.46)], I: [0.12, G(0.04, 0, 0.04, 1.4)], C: [0.86, arc(0.46, 0.7, 0.46, 0.7, 0.85, 2 * PI - 0.85, 14)], N: [0.8, G(0, 0, 0, 1.4), G(0, 1.4, 0.74, 0), G(0.74, 0, 0.74, 1.4)], H: [0.8, G(0, 0, 0, 1.4), G(0.74, 0, 0.74, 1.4), G(0, 0.72, 0.74, 0.72)], U: [0.8, [[0, 1.4], ...arc(0.37, 0.4, 0.37, 0.4, PI, 2 * PI), [0.74, 1.4]]], T: [0.84, G(0.4, 0, 0.4, 1.4), G(0, 1.4, 0.8, 1.4)],
};
const MARK: Record<string, [number, number][]> = { '~': [...arc(0.32, 1.68, 0.13, 0.09, PI, 0, 4), ...arc(0.58, 1.68, 0.13, 0.09, PI, 2 * PI, 4)], '/': G(0.38, 1.6, 0.62, 1.84) };
const NAME = [['B'], ['A', '~'], ['I'], [' '], ['C'], ['A', '/'], ['N'], ['H'], [' '], ['C'], ['U', '.'], ['T']];
export const NAME_W = NAME.reduce((a, [c]) => a + (c === ' ' ? 0.55 : FONT[c][0] + 0.3), -0.3);
function letters({ k, lod }: Brush) {
  k.mat(L.granite, 0xa9aba6, { weather: 2 }).box(NAME_W + 0.9, 0.62, 0.9, 0, 0, 0, edge(lod, 0.02)); let x = -NAME_W / 2, n = 0; const Y = 0.44, w = 0.17, d = 0.26;
  const line = (p: [number, number][], c: number) => {
    const q = p.filter((a, i) => (!i || Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) > 0.01) && (lod < 2 || p.length < 7 || i % 3 === 0 || i === p.length - 1)), n = q.length - 1, dir = (i: number) => { const a = q[Math.max(0, Math.min(n - 1, i))], b = q[Math.max(0, Math.min(n - 1, i)) + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    // both edges of the stroke, mitred at the corners
    const E = q.map((a, i) => { const [ax, ay] = dir(i - 1), [bx, by] = dir(i), mx = -(ay + by), my = ax + bx, l = Math.hypot(mx, my) || 1, m = Math.min(2.4, 1 / Math.max(0.2, (mx * -by + my * bx) / l)) * w / 2; return [-1, 1].map(s => [x + a[0] + (mx / l) * m * s, Y + a[1] + (my / l) * m * s]); });
    k.mat(L.plain, c, { weather: 1, vary: 0, rough: 0.6 }); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const z = (s * d) / 2; k.sheet(1, 1, (u, v) => { const e = E[i + u][v]; return [e[0], e[1], z]; }, { two: true }); k.sheet(1, 1, (u, v) => { const e = E[i + u][s > 0 ? 1 : 0]; return [e[0], e[1], (v - 0.5) * d]; }, { two: true }); } for (const i of [0, n]) k.sheet(1, 1, (u, v) => { const e = E[i][u]; return [e[0], e[1], (v - 0.5) * d]; }, { two: true });
  };
  for (const [c, m] of NAME) { if (c === ' ') { x += 0.55; continue; } const [wide, ...lines] = FONT[c], col = [0xfbf8ee, 0xf6b62b, 0xfbf8ee, 0x25a0b8][n++ % 4]; for (const l of lines) line(l, col); if (m === '.') k.cyl([x + 0.37, Y - 0.1, -d / 2], [x + 0.37, Y - 0.1, d / 2], 0.075, 0.075, 10); else if (m) line(MARK[m], col); x += wide + 0.3; }
}
function penguin({ k, lod }: Brush) {
  const s = [28, 16, 9][lod], det = lod ? 1 : 2; k.mat(L.granite, 0xa9aba6, { weather: 2 }).lathe([[0.001, 0.3], [0.85, 0.3], [0.88, 0.27], [0.88, -0.3]], s); k.push(0, 0.3, 0); const gloss = { weather: 1, vary: 0, rough: 0.5 }; k.mat(L.plain, 0x1e2326, gloss).lathe([[0.001, 0.05], [0.42, 0.08], [0.62, 0.35], [0.66, 0.75], [0.56, 1.2], [0.4, 1.5], [0.36, 1.68], [0.38, 1.88], [0.31, 2.1], [0.16, 2.22], [0.001, 2.25]], s, 0, 0, 0, 1, 0.92);
  k.mat(L.plain, 0xfaf7ee, gloss).rock(0.52, 0.78, 0.42, 0, 0.92, 0.25, { det, rough: 0, sq: 0 }); for (const e of [-1, 1]) { k.rock(0.17, 0.2, 0.12, e * 0.13, 1.88, 0.27, { det, rough: 0, sq: 0 }); k.mat(L.plain, 0x1e2326, gloss).rock(0.09, 0.42, 0.2, e * 0.68, 0.98, 0.04, { det, rough: 0, sq: 0 }); k.mat(L.plain, 0xf2992a, gloss).rock(0.2, 0.07, 0.28, e * 0.24, 0.06, 0.3, { det: 1, rough: 0, sq: 0 }); if (lod < 2) { k.mat(L.plain, 0x14181a, { ...gloss, rough: 0.2 }).rock(0.115, 0.085, 0.03, e * 0.14, 1.93, 0.385, { det: 1, rough: 0, sq: 0.3 }); } k.mat(L.plain, 0xfaf7ee, gloss); }
  k.mat(L.plain, 0x14181a, gloss).box(0.12, 0.03, 0.03, 0, 1.95, 0.4, flat); k.mat(L.plain, 0xf2992a, gloss).lathe([[0.1, 0], [0.07, 0.12], [0.001, 0.24]], lod ? 7 : 12); k.push(0, 1.76, 0.33, 0, PI / 2); k.lathe([[0.1, 0], [0.06, 0.13], [0.001, 0.22]], lod ? 6 : 12); k.pop();
  for (let i = 0; i < 10; i++) k.mat(L.plain, i % 2 ? 0xfaf6ea : 0x25a0b8, gloss).tube([0, 0.5, 1].map(t => { const a = ((i + t) / 10) * 2 * PI; return [cos(a) * 0.7, 0.62, sin(a) * 0.68] as V3; }), 0.15, lod ? 5 : 10); k.pop();
}

/** ---- small things */
function rules({ k, sg, lod }: Brush) { k.mat(L.plain, 0xeceeed, steel); for (const x of [-0.75, 0.75]) k.cyl([x, -0.2, 0], [x, 2.35, 0], 0.035, 0.035, 7, false); k.mat(L.plain, 0xf6f4ec, clean).box(1.8, 1.42, 0.05, 0, 1.6, 0, edge(lod, 0.015)); if (lod > 1) return; ([['AN TOÀN TẮM BIỂN', 'Swim safely', '#15688c', '#ffffff', '#ffe5a8'], ['Bơi giữa hai cờ đỏ vàng', 'Swim between the flags', '#f6f4ec', '#2f3a3f', '#6d6250'], ['Trẻ em đi cùng người lớn', 'Children with a grown-up', '#f6f4ec', '#2f3a3f', '#6d6250'], ['Bỏ rác đúng nơi, giữ biển sạch', 'Keep our sea clean', '#f6f4ec', '#1f7a48', '#6d6250']] as const).forEach(([a, b, bg, ink, sub], i) => sg.face(k, 1.72, i ? 0.3 : 0.4, 0, i ? 1.95 - i * 0.32 : 2.05, 0.03, a, b, { bg, ink, sub })); }
function flag({ k, lod }: Brush) { k.mat(L.plain, STEEL, steel).cyl([0, -0.4, 0], [0, 3, 0], 0.025, 0.02, 6, false); [0xd8402f, 0xf2b92a].forEach((c, i) => k.mat(L.plain, c, clean).sheet(lod ? 2 : 7, 1, (u, v) => [0.05 * sin(u * 7), 2.95 - i * 0.36 - v * 0.36, -u * 1.05 + 0.03 * sin(u * 9)], { two: true })); }
function bins({ k, sg, lod }: Brush) { [[0x2f8a4e, 'Hữu cơ'], [0xe0a62a, 'Tái chế'], [0x5d6468, 'Khác']].forEach(([c, t], i) => { const x = (i - 1) * 0.52; k.mat(L.plain, c as number, { weather: 2, vary: 0, rough: 0.6 }).box(0.44, 0.82, 0.42, x, 0.44, 0, edge(lod, 0.03)).box(0.46, 0.06, 0.46, x, 0.87, -0.01, edge(lod, 0.02)); if (lod < 2) sg.face(k, 0.36, 0.16, x, 0.6, 0.214, t as string, '', { bg: '#f3f1e8', ink: '#2b2b28' }); }); }
function toys({ k, lod }: Brush) { // a castle of wet sand, a bucket, a spade, a ball
  k.mat(L.sand, 0xc7ab7c, { weather: 0, vary: 0.04 }).lathe([[0.62, -0.06], [0.45, 0.06], [0.001, 0.09]], lod ? 9 : 18); for (const [x, z, r, h] of [[0, 0, 0.13, 0.42], [-0.26, 0.2, 0.1, 0.27], [0.27, 0.17, 0.1, 0.27], [-0.24, -0.24, 0.1, 0.27], [0.26, -0.22, 0.1, 0.27]]) { k.lathe([[r * 1.15, 0.02], [r, h], [0.001, h]], lod ? 7 : 12, x, 0, z); k.lathe([[r * 0.9, h], [0.001, h + r * 1.1]], lod ? 6 : 10, x, 0, z); } if (!lod) for (const [x, z, a] of [[0, 0.2, 0], [0, -0.23, 0], [0.27, 0, PI / 2], [-0.25, 0, PI / 2]]) k.box(0.4, 0.15, 0.06, x, 0.1, z, { r: [0, a, 0], b: 0.01 });
  k.mat(L.plain, 0xe5482f, clean).lathe([[0.001, 0], [0.09, 0], [0.125, 0.2], [0.115, 0.2], [0.08, 0.02]], lod ? 7 : 14, 0.95, 0.02, 0.3); k.mat(L.plain, 0x2f9cc4, clean).beam([0.8, 0.02, -0.25], [1.1, 0.05, -0.5], 0.03, 0.03, flat).box(0.13, 0.02, 0.17, 1.17, 0.05, -0.56, { r: [0, 0.8, 0], b: 0 }); [0xfaf6ea, 0xe5482f, 0xfaf6ea, 0xf0b52c, 0xfaf6ea, 0x2f9cc4].forEach((c, i) => k.mat(L.plain, c, { ...clean, rough: 0.4 }).sheet(lod ? 1 : 3, lod ? 4 : 9, (u, v) => { const a = ((i + u) / 6) * 2 * PI, b = v * PI; return [-1.15 + 0.2 * sin(b) * cos(a), 0.2 + 0.2 * cos(b), 0.35 + 0.2 * sin(b) * sin(a)]; }, { two: true }));
}
/** Ten metres of the line that ends the swimming water. */
function floats({ k, lod }: Brush) { for (let i = 0; i < 5; i++) k.mat(L.plain, i % 2 ? 0xf2c22e : 0xf0602c, { ...clean, rough: 0.4 }).rock(0.2, 0.17, 0.26, 0, 0.03, -4 + i * 2, { det: lod ? 0 : 1, rough: 0, sq: 0 }); if (lod < 2) k.mat(L.plain, 0xf4efe0, clean).tube([[0, 0, -5], [0, 0, 5]], 0.015, 3); }

/** ---- by the road: roof over the motorbikes with the panels that light the beach, the keeper's desk; showers and toilets */
function carport({ k, sg, lod }: Brush) {
  const e = edge(lod, 0.01); k.mat(L.plain, 0xe6e9e8, { ...steel, metal: 0.3 }); for (const x of [-7.6, -2.5, 2.5, 7.6]) { k.box(0.12, 2.5, 0.12, x, 1.25, 0, e).beam([x, 2.35, -2.5], [x, 2.75, 2.5], 0.08, 0.12, flat); } for (const z of [-1.9, 1.9]) k.beam([-8, 2.55 + z * 0.08, z], [8, 2.55 + z * 0.08, z], 0.06, 0.08, flat);
  k.push(0, 2.68, 0, 0, -0.08); k.mat(L.plain, 0x1d2f4a, { metal: 0.45, rough: 0.3, weather: 0, vary: 0.03 }); const n = lod ? 1 : 8; for (let i = 0; i < n; i++) for (let j = 0; j < (lod ? 1 : 3); j++) k.box(16 / n - (lod ? 0 : 0.05), 0.045, lod ? 5.2 : 1.7, -8 + (i + 0.5) * (16 / n), 0, lod ? 0 : (j - 1) * 1.75, flat); if (!lod) { k.mat(L.plain, 0x7f8f9d, { ...clean, metal: 0.3 }); for (let i = 0; i < 24; i++) k.box(0.012, 0.004, 5.2, -7.66 + i * 0.667, 0.025, 0, flat); } k.pop();
  k.mat(L.plain, 0x1f6fb5, clean).box(3.4, 0.5, 0.06, 0, 2.62, 2.66, e); if (lod < 2) { sg.face(k, 3.3, 0.46, 0, 2.62, 2.695, 'GIỮ XE · 5.000 đ', 'Motorbike parking', { bg: '#1f6fb5', ink: '#ffffff', sub: '#dcecff' }); k.push(9.1, 0, 0.6); k.mat(L.plain, 0x2c7fb8, clean).box(1, 0.05, 0.6, 0, 0.72, 0, e); for (const x of [-0.42, 0.42]) k.box(0.05, 0.7, 0.5, x, 0.35, 0, flat); k.mat(L.plain, 0xf3f1ea, clean).box(0.24, 0.12, 0.2, -0.25, 0.8, 0, e); qrStand(k, sg, 0.25, 0.745, 0.12); k.pop(); }
  k.mat(L.plain, STEEL, steel); if (lod < 2) for (const s of [-1, 1]) k.box(14.6, 0.05, 0.05, 0, 0.62, s * 0.12, flat);
}
function washroom({ k, sg, lod }: Brush) {
  const e = edge(lod, 0.02); k.mat(L.plaster, 0xf1ebdc, { weather: 3 }).box(7, 2.9, 3.6, 0, 1.45, -0.4, e); k.mat(L.tile, 0x49a5b2, { weather: 2 }).box(7.04, 1.1, 3.64, 0, 0.55, -0.4, flat); k.mat(L.concrete, 0xd9d4c8, { weather: 4 }).box(7.8, 0.16, 4.8, 0, 2.96, 0, e).box(7.4, 0.12, 4.6, 0, 0.03, 0, flat); for (const x of [-3.6, 3.6]) k.box(0.14, 2.9, 0.14, x, 1.45, 2.1, flat);
  for (const [x, c, a, b] of [[-2.2, 0x2f6f96, 'NAM', 'Men'], [0, 0xc65a78, 'NỮ', 'Women'], [2.2, 0x2f8a6a, 'GIA ĐÌNH', 'Family']] as const) { k.mat(L.plain, c, { weather: 1, vary: 0 }).box(0.95, 2.05, 0.06, x, 1.12, 1.41, e); if (lod < 2) { sg.face(k, 0.8, 0.24, x, 2.36, 1.43, a, b, { bg: '#f7f3e6', ink: '#2c4a55', sub: '#6d6250' }); k.mat(L.plain, STEEL, steel).box(0.03, 0.2, 0.05, x + 0.36, 1.1, 1.46, flat); } } if (lod < 2) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.mat(L.louvre, 0xe9ecea, { weather: 1 }).box(0.04, 0.4, 0.8, s * 3.51, 2.3, -1.5 + i * 1.0, flat);
  k.mat(L.plain, 0xd5dbdc, { ...steel, metal: 0.6 }).lathe([[0.001, 1.5], [0.35, 1.45], [0.5, 1.35], [0.5, 0.2], [0.001, 0.15]], [18, 10, 6][lod], -2.2, 3.05, -0.8); k.push(1.2, 3.12, -0.5, 0, 0.18); k.mat(L.plain, 0x1d2f4a, { metal: 0.45, rough: 0.3, weather: 0, vary: 0.02 }).box(3.6, 0.05, 2, 0, 0.12, 0, flat); k.pop();
  if (lod < 2) { k.push(5.1, 0, 0.6); k.mat(L.concrete, 0xcfc9bb, { weather: 4 }).box(2.6, 0.1, 2.4, 0, 0.02, 0, e); for (const x of [-0.7, 0.7]) { k.mat(L.plain, 0xd5dbdc, { ...steel, metal: 0.65 }).tube([[x, 0, -0.6], [x, 2.15, -0.6], [x, 2.3, -0.45], [x, 2.3, -0.2]], 0.03, lod ? 5 : 8); k.cyl([x, 2.3, -0.2], [x, 2.24, -0.2], 0.03, 0.09, 10); } sg.face(k, 1.5, 0.34, 0, 1.5, -0.56, 'TẮM NƯỚC NGỌT', 'Freshwater shower', { bg: '#2f8f9c', ink: '#ffffff', sub: '#e8f6f4' }); k.mat(L.plain, 0x2f8f9c, clean).box(1.56, 0.4, 0.03, 0, 1.5, -0.58, flat); k.pop(); }
}
/** ---- the quiet side: hammocks on steel frames under a roof of leaf, as at every rest stop of the south */
const SLINGS = [0xd9543a, 0x2f86a8, 0xe3a52b, 0x4f9a5a];
function hammocks({ k, sg, lod }: Brush) {
  k.mat(L.wood, 0x8f6c46, { weather: 3 }); for (const x of [-4.8, 0, 4.8]) for (const z of [-2.1, 2.1]) k.cyl([x, -0.2, z], [x, 2.35, z], 0.08, 0.07, [9, 6, 4][lod], false); for (const z of [-2.1, 2.1]) k.beam([-5.1, 2.35, z], [5.1, 2.35, z], 0.09, 0.11, flat);
  const rows = [8, 4, 1][lod]; for (const s of [-1, 1]) for (let j = 0; j < rows; j++) { const v0 = j / rows, v1 = Math.min(1.03, (j + 1.3) / rows); k.mat(L.thatch, [0xae9160, 0xa28452, 0xb99d6b][j % 3], { weather: 3, vary: 0.06 }).sheet([24, 10, 1][lod], 1, (u, v) => { const w = v0 + (v1 - v0) * v; return [-5.5 + u * 11, 3.7 - 1.5 * w + 0.05 * (1 - v) + (v && !lod ? 0.035 * sin(u * 91 + j) : 0), s * (0.02 + w * 2.75)]; }, { two: true }); } if (lod > 1) return;
  for (let i = 0; i < 6; i++) { const x = -4 + i * 1.6; k.mat(L.plain, 0x3f6f86, { ...steel, metal: 0.3 }); for (const s of [-1, 1]) { k.tube([[x - 0.32, 0, s * 1.3], [x, 1.18, s * 1.42], [x + 0.32, 0, s * 1.3]], 0.02, lod ? 4 : 6, false, true); } k.beam([x, 0.1, -1.35], [x, 0.1, 1.35], 0.03, 0.03, flat);
    k.mat(L.plain, SLINGS[i % 4], { weather: 0, vary: 0.05 }).sheet(lod ? 3 : 8, lod ? 6 : 16, (u, v) => { const q = 1 - (2 * v - 1) ** 2, w = 0.06 + 0.4 * q ** 0.6, a = (u - 0.5) * 2; return [x + a * w, 1.14 - 0.74 * q ** 0.75 + 0.2 * a * a * q, (v - 0.5) * 2.8]; }, { two: true }); }
  sg.face(k, 3, 0.44, 0, 2.1, 2.2, 'VÕNG · NƯỚC DỪA · CÀ PHÊ', 'Hammocks & drinks', { bg: '#2f6b4a', ink: '#ffffff', sub: '#ffe9b8' }); k.mat(L.plain, 0x2f6b4a, clean).box(3.1, 0.5, 0.04, 0, 2.1, 2.17, flat);
}
/** Paved yard between the road and the promenade: 13 m to the sea, 16 m along it. */
function yard({ k, lod }: Brush) { const n = lod ? 1 : 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) k.mat(L.flags, 0xdccfb7, { weather: 4, vary: 0.03 }).box(YARD.hx * 2 / n, 0.3, YARD.hz * 2 / n, -YARD.hx + (i + 0.5) * 2 * YARD.hx / n, -0.07, -YARD.hz + (j + 0.5) * 2 * YARD.hz / n, flat); k.mat(L.granite, 0x9ea19d, { weather: 3 }); for (const s of [-1, 1]) k.box(YARD.hx * 2, 0.32, 0.18, 0, -0.07, s * (YARD.hz + 0.05), edge(lod, 0.01)); if (lod < 2) { k.mat(L.setts, 0x7f8a8c, { weather: 3 }); k.box(YARD.hx * 2, 0.305, 0.4, 0, -0.07, -3, flat).box(YARD.hx * 2, 0.305, 0.4, 0, -0.07, 3, flat); } }
export const YARD = { hx: 6.2, hz: 8, top: 0.08 } as const;

export const PIECES: Record<string, Model> = {
  ...Object.fromEntries(Object.keys(COLOURS).map(id => [id, shade(id)])), ...Object.fromEntries(Object.keys(SHOPS).map(id => [id, shop(id)])),
  tower: { draw: tower, reach: [26, 80, 420] }, 'thúng tre': basket(0x6b5237, 0xc9a26a), 'thúng xanh': basket(0x2b7fa0, 0xe9dcc0), 'thúng nổi': basket(0x6b5237, 0xc9a26a, true), 'ghe xanh': anchored(0x2c8ca0), 'ghe lục': anchored(0x3a9a78),
  kitchen: { draw: kitchen, reach: [26, 80, 320] }, walk: walk(false), steps: walk(true), lamp: { draw: lamp, reach: mid }, letters: { draw: letters, reach: [28, 80, 360] }, penguin: { draw: penguin, reach: mid }, rules: { draw: rules, reach: near }, flag: { draw: flag, reach: [16, 60, 200] }, bins: { draw: bins, reach: near }, toys: { draw: toys, reach: [14, 36, 70] }, floats: { draw: floats, reach: [30, 90, 300] },
  carport: { draw: carport, reach: [24, 80, 320] }, washroom: { draw: washroom, reach: [24, 80, 320] }, hammocks: { draw: hammocks, reach: [22, 70, 280] }, yard: { draw: yard, reach: [30, 90] },
  bench: { draw: ({ k, lod }) => { if (lod < 2) bench(k); else k.mat(L.wood, 0xb07c4c, { weather: 2 }).box(1.8, 0.05, 0.5, 0, 0.46, 0, flat).box(1.8, 0.35, 0.05, 0, 0.72, -0.27, flat); }, reach: near },
};
