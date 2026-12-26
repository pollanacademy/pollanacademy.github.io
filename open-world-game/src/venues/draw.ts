/** What airport, stadium and race track are drawn with: surfaces on the ground, rounded bodies, cars, fences, masts. */
import type { Brush, Model } from '../city/library.ts';
import { TREES } from '../coast/trees.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';

export const { PI, cos, sin, min, max, abs, hypot, sqrt } = Math, TAU = PI * 2;
export const flat = { b: 0 }, clean = { weather: 0, vary: 0 }, steel = { metal: 0.5, rough: 0.7, weather: 1, vary: 0.02 }, gloss = { metal: 0.15, rough: 0.45, weather: 0, vary: 0 }, STEEL = 0xb9bfc1, WHITE = 0xf3f5f6, css = (h: number) => '#' + h.toString(16).padStart(6, '0');
export type P2 = readonly [number, number];
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- flat on the ground, seen from above; the texture lies in metres of the place, so pieces join without a seam
export function area(k: Kit, p: readonly P2[], y: number, du = 0, dv = 0): void { let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); const q = s > 0 ? [...p].reverse() : p, id = q.map(a => k.v(a[0], y, a[1], 0, 1, 0, a[0] + du, a[1] + dv)); for (let i = 1; i + 1 < id.length; i++) k.tri(id[0], id[i], id[i + 1]); }
export const rect = (k: Kit, x0: number, z0: number, x1: number, z1: number, y: number, du = 0, dv = 0) => area(k, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, du, dv);
export const disc = (k: Kit, x: number, z: number, r: number, y: number, n = 24) => area(k, Array.from({ length: n }, (_, i): P2 => [x + cos((i / n) * TAU) * r, z + sin((i / n) * TAU) * r]), y);
/** Line of width w round an arc. */
export function arcLine(k: Kit, x: number, z: number, r: number, a0: number, a1: number, w: number, y: number, n = 24) { for (let i = 0; i < n; i++) { const a = mix(a0, a1, i / n), b = mix(a0, a1, (i + 1) / n); area(k, [[x + cos(a) * (r - w / 2), z + sin(a) * (r - w / 2)], [x + cos(a) * (r + w / 2), z + sin(a) * (r + w / 2)], [x + cos(b) * (r + w / 2), z + sin(b) * (r + w / 2)], [x + cos(b) * (r - w / 2), z + sin(b) * (r - w / 2)]], y); } }
/** Low block with straight sides: kerbs, islands, platforms. */
export const step = (k: Kit, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, b = 0) => k.box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { b });
/** Upright panel between two points on the ground, seen from both sides. */
export function wall(k: Kit, a: P2, b: P2, y0: number, y1: number): void { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const s of [1, -1]) { const i = [k.v(a[0], y0, a[1], nx * s, 0, nz * s, 0, y0), k.v(b[0], y0, b[1], nx * s, 0, nz * s, l, y0), k.v(b[0], y1, b[1], nx * s, 0, nz * s, l, y1), k.v(a[0], y1, a[1], nx * s, 0, nz * s, 0, y1)]; if (s > 0) k.quad(i[0], i[1], i[2], i[3]); else k.quad(i[0], i[3], i[2], i[1]); } }
/** A pane, with thin dark frames when near. */
export function pane(gl: Kit, a: P2, b: P2, y0: number, y1: number) { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, i = [gl.v(a[0], y0, a[1], nx, 0, nz, 0, 0), gl.v(b[0], y0, b[1], nx, 0, nz, 1, 0), gl.v(b[0], y1, b[1], nx, 0, nz, 1, 1), gl.v(a[0], y1, a[1], nx, 0, nz, 0, 1)]; gl.quad(i[0], i[1], i[2], i[3]); const j = [gl.v(a[0], y0, a[1], -nx, 0, -nz, 0, 0), gl.v(b[0], y0, b[1], -nx, 0, -nz, 1, 0), gl.v(b[0], y1, b[1], -nx, 0, -nz, 1, 1), gl.v(a[0], y1, a[1], -nx, 0, -nz, 0, 1)]; gl.quad(j[0], j[3], j[2], j[1]); }

// ---- bodies: rings of a rounded section, one after the other along x
export interface Ring { x: number; /** middle */ y: number; /** half width */ w: number; up: number; down: number; /** 2 = ellipse, more = boxier */ n?: number }
const val = (l: readonly Ring[], x: number): Ring => { let i = 0; while (i < l.length - 2 && l[i + 1].x < x) i++; const a = l[i], b = l[i + 1], t = min(1, max(0, (x - a.x) / (b.x - a.x || 1))), m = (p: number, q: number) => mix(p, q, t); return { x, y: m(a.y, b.y), w: m(a.w, b.w), up: m(a.up, b.up), down: m(a.down, b.down), n: m(a.n ?? 2, b.n ?? 2) }; };
/** Point of a body at x, angle a from the top (+ to +z), `off` metres outside its skin. */
export function skin(l: readonly Ring[], x: number, a: number, off = 0): V3 { const r = val(l, x), c = cos(a), s = sin(a), e = 2 / r.n!; return [x, r.y + Math.sign(c) * abs(c) ** e * ((c > 0 ? r.up : r.down) + off), Math.sign(s) * abs(s) ** e * (r.w + off)]; }
/** Part of the skin: x0..x1 may depend on the angle. */
export function hull(k: Kit, l: readonly Ring[], nx: number, na: number, o: { x0?: number | ((a: number) => number); x1?: number | ((a: number) => number); a0?: number; a1?: number; off?: number } = {}) {
  const { a0 = -PI, a1 = PI, off = 0 } = o, q = (v: number | ((a: number) => number) | undefined, d: number, a: number) => (v === undefined ? d : typeof v === 'number' ? v : v(a)), first = l[0].x, last = l[l.length - 1].x;
  return k.sheet(na, nx, (u, v) => { const a = mix(a0, a1, u); return skin(l, mix(q(o.x0, first, a), q(o.x1, last, a), v), a, off); });
}
/** Wing: rings of an aerofoil between stations [x of the leading edge, y, z, chord, thickness]; `up` turns a station towards the vertical. */
export type Rib = readonly [x: number, y: number, z: number, chord: number, thick: number, up?: number];
export function wing(k: Kit, ribs: readonly Rib[], ns: number, na: number, flip = false) {
  k.sheet(na, ns, (u, v) => { const t = v * (ribs.length - 1), i = min(ribs.length - 2, Math.floor(t)), f = t - i, a = ribs[i], b = ribs[i + 1], g = (j: 0 | 1 | 2 | 3 | 4) => mix(a[j], b[j], f), up = mix(a[5] ?? 0, b[5] ?? 0, f), w = u * TAU, c = g(3), h = c * g(4) * sin(w) * sqrt((1 + cos(w)) / 2 + 0.004) * 1.25; return [g(0) - c * (0.5 - 0.5 * cos(w)), g(1) + h * cos(up), g(2) - h * sin(up)]; }, { flip });
}
/** Tyre and rim, axle along z. */
export function wheel(k: Kit, x: number, y: number, z: number, r: number, w: number, lod: number) { const n = [18, 10, 7][lod]; k.mat(L.plain, 0x1b1c1d, { ...clean, rough: 1.5 }).cyl([x, y, z - w / 2], [x, y, z + w / 2], r, r, n); if (lod < 2) k.mat(L.plain, 0xc3c7c9, steel).cyl([x, y, z - w / 2 - 0.012], [x, y, z + w / 2 + 0.012], r * 0.58, r * 0.58, lod ? 8 : 14); }

// ---- parked cars, 4.4 m long, nose to +x
const BODY: Ring[] = [{ x: -2.16, y: 0.72, w: 0.6, up: 0.16, down: 0.3, n: 3.4 }, { x: -2.06, y: 0.7, w: 0.79, up: 0.27, down: 0.4, n: 3.8 }, { x: -1.5, y: 0.68, w: 0.875, up: 0.33, down: 0.42, n: 4.2 }, { x: 0, y: 0.66, w: 0.89, up: 0.31, down: 0.42, n: 4.4 }, { x: 1.2, y: 0.64, w: 0.88, up: 0.28, down: 0.4, n: 4.2 }, { x: 1.85, y: 0.6, w: 0.82, up: 0.2, down: 0.36, n: 3.6 }, { x: 2.14, y: 0.55, w: 0.66, up: 0.1, down: 0.26, n: 3.2 }];
const cabin = (tall: number, back: number): Ring[] => [{ x: back, y: 0.86, w: 0.74, up: 0.06, down: 0.05, n: 3 }, { x: back + 0.55, y: 0.86, w: 0.75, up: tall - 0.08, down: 0.05, n: 3 }, { x: -0.5, y: 0.86, w: 0.755, up: tall, down: 0.05, n: 3.2 }, { x: 0.25, y: 0.86, w: 0.755, up: tall - 0.05, down: 0.05, n: 3.2 }, { x: 1.12, y: 0.86, w: 0.75, up: 0.05, down: 0.05, n: 3 }];
export const CARS: Record<string, { c: number; tall: number; back: number; taxi?: string }> = { 'xe trắng': { c: 0xeef0ef, tall: 0.62, back: -1.85 }, 'xe đỏ': { c: 0xa81f24, tall: 0.6, back: -1.85 }, 'xe bạc': { c: 0xaeb4b8, tall: 0.78, back: -2.02 }, 'xe đen': { c: 0x23272b, tall: 0.78, back: -2.02 }, 'xe xanh': { c: 0x2c5f93, tall: 0.62, back: -1.85 }, 'taxi lục': { c: 0x159a6c, tall: 0.6, back: -1.85, taxi: '#159a6c' }, 'taxi vàng': { c: 0xf2b61e, tall: 0.78, back: -2.02, taxi: '#d28e00' } };
export function car({ k, sg, lod }: Brush, id: string) {
  const { c, tall, back, taxi } = CARS[id], na = [22, 14, 8][lod], cab = cabin(tall, back); k.push(0, tall > 0.7 ? 0.08 : 0, 0);
  k.mat(L.plain, c, { ...gloss, rough: 0.35 }); hull(k, BODY, [26, 12, 6][lod], na); for (const s of [-1, 1]) for (const x of [BODY[0].x, BODY[6].x]) if (s * x > 0) hull(k, [{ ...BODY[x < 0 ? 0 : 6], x: x - 0.001 * s }, { ...BODY[x < 0 ? 0 : 6], x: x + 0.03 * s, w: 0.02, up: 0.02, down: 0.02 }].sort((a, b) => a.x - b.x), 1, na); // rounded ends
  k.mat(L.plain, 0x10171c, { metal: 0.3, rough: 0.14, weather: 0, vary: 0 }); hull(k, cab, [16, 8, 4][lod], na, { a0: -PI * 0.56, a1: PI * 0.56 }); k.mat(L.plain, c, { ...gloss, rough: 0.35 }); hull(k, cab, lod ? 3 : 8, lod ? 6 : 10, { x0: back + 0.5, x1: 0.28, a0: -0.72, a1: 0.72, off: 0.008 });
  if (lod < 2) for (const s of [-1, 1]) { for (const x of [-0.42, 0.62 - (lod ? 0.1 : 0)]) k.beam(skin(cab, x - 0.06, s * 1.5, 0.004), skin(cab, x - (x > 0 ? 0.3 : 0.12), s * 0.78, 0.004), 0.05, 0.02, flat); k.box(0.16, 0.11, 0.18, 0.72, 0.98, s * 0.9, { b: 0.03 }); }
  for (const x of [-1.32, 1.34]) for (const s of [-1, 1]) wheel(k, x, tall > 0.7 ? 0.25 : 0.32, s * 0.79, 0.325, 0.2, lod);
  if (lod < 2) { for (const s of [-1, 1]) { k.mat(L.plain, 0xf4f7f8, { ...clean, rough: 0.2, glow: 0.12 }).box(0.16, 0.12, 0.32, 2.0, 0.68, s * 0.56, { b: 0.03, r: [0, -s * 0.35, 0] }); k.mat(L.plain, 0xb3161b, { ...clean, rough: 0.3 }).box(0.08, 0.16, 0.3, -2.1, 0.8, s * 0.55, { b: 0.02, r: [0, s * 0.25, 0] }); } k.mat(L.plain, 0x17191b, clean).box(0.06, 0.14, 0.9, 2.12, 0.48, 0, flat); if (!lod) k.mat(L.plain, STEEL, steel).box(0.05, 0.03, 0.8, 2.165, 0.6, 0, flat); }
  if (!lod) for (const s of [1, -1]) { k.push(s * 2.175, 0.5, 0, (s * PI) / 2); k.mat(L.plain, 0xf4f4ee, clean).box(0.46, 0.13, 0.02, 0, 0, 0, flat); sg.face(k, 0.44, 0.11, 0, 0, 0.012, `64-L2 0${(c % 8999) + 1000}`, '', { bg: '#f7f7f2', ink: '#15181a' }); k.pop(); }
  if (taxi) { k.mat(L.plain, 0xf8f6ea, { ...clean, glow: 0.2 }).box(0.2, 0.16, 0.62, -0.25, 0.92 + tall, 0, lod ? flat : { b: 0.03 }); if (lod < 2) for (const s of [1, -1]) { k.push(-0.25 + s * 0.102, 0.92 + tall, 0, (s * PI) / 2); sg.face(k, 0.56, 0.13, 0, 0, 0.001, 'TAXI', '', { bg: '#f8f6ea', ink: taxi }); k.pop(); k.push(-0.2, 0.72, s * 0.9, s > 0 ? 0 : PI); sg.face(k, 1.5, 0.24, 0, 0, 0.004, 'TAXI CÁNH CỤT', '', { bg: '#fbfaf3', ink: taxi }); k.pop(); } }
  k.pop();
}
export const CAR_MODELS: Record<string, Model> = Object.fromEntries(Object.keys(CARS).map(id => [id, { draw: b => car(b, id), reach: [13, 42, 220] } satisfies Model]));

// ---- fences, masts, flags
/** 8 m of security fence, 2.4 m high, posts at its start and half way; `barb`: leaning arms with wire. */
export const fence = (c: number, H = 2.4, barb = true): Model => ({ reach: [18, 55, 230], draw({ k, lod }) {
  k.mat(L.plain, c, steel); for (const x of lod > 1 ? [-4] : [-4, 0]) { k.box(0.07, H + 0.2, 0.07, x, H / 2 - 0.1, 0, flat); if (barb && lod < 2) k.beam([x, H, 0], [x, H + 0.32, 0.22], 0.05, 0.05, flat); } for (const y of lod > 1 ? [H] : [0.12, H / 2, H]) k.beam([-4, y, 0], [4, y, 0], 0.045, 0.045, flat);
  const n = [54, 26, 9][lod]; for (let i = 1; i < n; i++) wall(k, [-4 + (8 * i) / n - 0.012 * (lod + 1), 0], [-4 + (8 * i) / n + 0.012 * (lod + 1), 0], 0.12, H); if (barb && lod < 2) { k.mat(L.plain, 0x8f9699, steel); for (const t of lod ? [1] : [0.35, 0.7, 1]) k.beam([-4, H + 0.32 * t, 0.22 * t], [4, H + 0.32 * t, 0.22 * t], 0.018, 0.018, flat); } if (!lod) k.mat(L.stone, 0xb9b4a8, { weather: 4 }).box(8, 0.24, 0.16, 0, 0, 0, flat); } });
/** Flagpole with a cloth; two colours and a mark. The flag of Vietnam: red with the yellow star. */
export const flagpole = (a: number, star: boolean): Model => ({ reach: [22, 80, 320], draw({ k, lod }) {
  const H = 9; k.mat(L.stone, 0xc9c5ba, { weather: 3 }).cyl([0, 0, 0], [0, 0.35, 0], 0.42, 0.38, [16, 9, 6][lod]); k.mat(L.plain, 0xd6dadc, steel).cyl([0, 0.3, 0], [0, H, 0], 0.06, 0.035, [10, 6, 4][lod]); k.mat(L.plain, 0xe0b23a, steel).lathe([[0.001, 0], [0.08, 0.08], [0.001, 0.17]], 8, 0, H, 0);
  const F = (u: number, v: number, o = 0): V3 => [0.05 + u * 2.1, H - 0.1 - v * 1.4 - 0.12 * u * u, 0.13 * sin(u * 7) * u ** 0.5 + 0.05 * sin(u * 13 + v) + o]; k.mat(L.plain, a, { ...clean, rough: 1.4 }).sheet([12, 6, 3][lod], lod > 1 ? 1 : 3, (u, v) => F(u, v), { two: true });
  if (star && lod < 2) { k.mat(L.plain, 0xffd91a, clean); for (const o of [0.012, -0.012]) { const p = Array.from({ length: 10 }, (_, i): V3 => { const g = (i / 10) * TAU, r = i % 2 ? 0.17 : 0.43; return F(0.5 + (sin(g) * r) / 2.1, 0.5 - (cos(g) * r) / 1.4, o); }), m = F(0.5, 0.5, o * 1.5), nz = Math.sign(o), c = k.v(...m, 0, 0, nz, 0, 0), q = p.map(e => k.v(...e, 0, 0, nz, 0, 0)); q.forEach((e, i) => { const f = q[(i + 1) % 10]; if (nz > 0) k.tri(c, f, e); else k.tri(c, e, f); }); } }
} });
/** Bed of flowers with a kerb of stone, 6 by 1.6 m. */
export const bed = (cols: readonly number[]): Model => ({ reach: [18, 60, 180], draw({ k, pl, lod }) {
  k.mat(L.stone, 0xcfcabd, { weather: 3 }).box(6, 0.32, 1.6, 0, 0.16, 0, lod ? flat : { b: 0.03 }); k.mat(L.plain, 0x4b3a2a, clean).box(5.7, 0.02, 1.3, 0, 0.325, 0, flat); k.mat(L.leafy, 0x4f7a32, clean).box(5.6, 0.2, 1.2, 0, 0.42, 0, flat);
  const n = [420, 110, 26][lod], big = [1, 1.9, 3.8][lod]; for (let i = 0; i < n; i++) { const x = pl.r(-2.75, 2.75), z = pl.r(-0.6, 0.6), y = 0.5 + pl.rnd() * 0.22, f = i % 5 < 2; pl.leaf([x, y, z], [pl.r(-1, 1), pl.r(0.2, 1), pl.r(-1, 1)], [0, 1, 0.2], 0.12 * big, 0.08 * big, f ? cols[i % cols.length] : [0x4f7a32, 0x678f3e, 0x3f6a2a][i % 3], { sway: 0.05 }); } } });
/** Traffic sign on a post: round, or a board. */
export const board = (w: number, h: number, a: string, t: string, bg: string, ink = '#ffffff', y = 2.2, two = false): Model => ({ reach: [22, 70, 220], boards: true, draw({ k, sg, lod }) {
  k.mat(L.plain, STEEL, steel); for (const x of w > 1.6 ? [-w / 2 + 0.2, w / 2 - 0.2] : [0]) k.cyl([x, -0.1, -0.05], [x, y + h / 2, -0.05], 0.045, 0.045, [8, 5, 4][lod], false); k.box(w + 0.06, h + 0.06, 0.04, 0, y, 0, flat); sg.face(k, w, h, 0, y, 0.026, a, t, { bg, ink }); k.push(0, y, -0.026, PI); if (two) sg.face(k, w, h, 0, 0, 0, a, t, { bg, ink }); k.pop(); } });
export const cone: Model = { reach: [14, 40, 80], draw({ k, lod }) { k.mat(L.plain, 0xe8541c, clean).box(0.36, 0.04, 0.36, 0, 0.02, 0, flat).cyl([0, 0.03, 0], [0, 0.7, 0], 0.13, 0.03, [12, 7, 5][lod]); if (lod < 2) k.mat(L.plain, 0xf6f6f2, clean).cyl([0, 0.36, 0], [0, 0.5, 0], 0.087, 0.067, lod ? 7 : 12, false); } };
/** The coconut palms of the coast, sooner simple: here they stand in rows. */
export const PALMS: Record<string, Model> = Object.fromEntries([1, 2, 3].map(i => [`dừa ${i}`, { ...TREES[`dừa ${i}`], reach: [11, 32, 420] } satisfies Model]));
