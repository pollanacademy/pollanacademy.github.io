/** Town houses: arcade shophouses, old timber shopfronts, garden villas and a modern corner shop. */
import { ARCADE, BUILDINGS, KERB, bays, type Building, type Trade } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import type { Plants } from '../world/plants.ts';
import { gutter, ridge, tiledSlope, wall, windowUnit, type Hole } from '../world/joinery.ts';
import { css, type Signs } from './signs.ts';
import { camera, led, qr, south } from './south.ts';
import { TUBES, kindOf, tubes, unitOf, type Kind } from './tube.ts';
import { silkLantern, stool, roundTable, bicycle, potPlant } from './bits.ts';

export interface Out { k: Kit; /** small things, hidden from afar */ f: Kit; gl: Kit; pl: Plants; sg: Signs }
const ROOF = [0xb0573a, 0xa34c33, 0xbd6a48, 0x96432e, 0xb7624a, 0x8a4a3a, 0xc4785a], OLD = [0x8d5a45, 0x7a4c3c, 0x9a6650, 0x6b463a, 0x85604f, 0xa3705a];
const H0 = 3.6, H1 = 3.2;
type P2 = [number, number];

/** Wall with arched openings cut up from the floor. */
function archWall(k: Kit, w: number, h: number, at: { c: number; r: number; spring: number }[], d: number) {
  const p: P2[] = [[-w / 2, 0]], n = k.detail > 0.6 ? 14 : 8;
  for (const a of at) { p.push([a.c - a.r, 0]); for (let i = 0; i <= n; i++) { const t = Math.PI * (1 - i / n); p.push([a.c + Math.cos(t) * a.r, a.spring + Math.sin(t) * a.r * 0.62]); } p.push([a.c + a.r, 0]); }
  p.push([w / 2, 0], [w / 2, h], [-w / 2, h]); k.poly(p, d, { b: 0.012, uv: 'local' });
}
/** Raised moulding round an arch. */
function archivolt(k: Kit, c: number, y: number, r: number, z: number, w = 0.12, d = 0.07, sq = 0.62) {
  const n = k.detail > 0.6 ? 12 : 7, f = (t: number): V3 => [c - Math.cos(t) * r, y + Math.sin(t) * r * sq, z];
  for (let i = 0; i < n; i++) k.beam(f((Math.PI * i) / n), f((Math.PI * (i + 1.04)) / n), w, d, { b: 0.01 });
}
function cornice(k: Kit, w: number, y: number, trim: number, big = 1, x = 0) {
  k.mat(L.plaster, trim, { weather: 3, vary: 0.02 });
  k.box(w, 0.09 * big, 0.12, x, y - 0.13 * big, 0.05, { b: 0.012 }); k.box(w + 0.02, 0.08 * big, 0.22, x, y - 0.045 * big, 0.08, { b: 0.02 }); k.box(w + 0.04, 0.07 * big, 0.32, x, y + 0.03 * big, 0.11, { b: 0.018 });
}
function louvres(k: Kit, w: number, h: number, x: number, y: number, z: number, color: number, ry = 0) {
  k.push(x, y, z, ry); k.mat(L.louvre, color, { weather: 1, vary: 0.05 }).box(w - 0.09, h - 0.1, 0.022, 0, h / 2, 0.018, { g: 'x', uv: 'local', b: 0 });
  k.mat(L.paint, color, { weather: 2, vary: 0.04 }); for (const s of [-1, 1]) k.box(0.055, h, 0.04, s * (w / 2 - 0.028), h / 2, 0.02, { b: 0.006 }); for (const q of [0.03, h * 0.46, h - 0.03]) k.box(w - 0.1, 0.07, 0.04, 0, q, 0.02, { b: 0.006 }); k.pop();
}
/** Tall window with louvred shutters, plaster arch and sill. Origin: bottom middle on the wall face. */
function tallWindow(o: Out, b: Building, w: number, h: number, open: number, arch: boolean, r: () => number) {
  const { k, gl } = o;
  if (open > 0.3) {
    windowUnit(k, gl, w, h, { rows: 4, frame: 0xf0ebdf, curtain: r() < 0.7 ? [0xf0e6d2, 0xe3d3bd, 0xd9e2dc][Math.floor(r() * 3)] : undefined, glow: 0.16 + r() * 0.2, sill: false });
    for (const s of [-1, 1]) louvres(k, w / 2, h, s * (w * 0.745), 0, 0.03, b.wood, s * -0.10);
  } else for (const s of [-1, 1]) louvres(k, w / 2 - 0.006, h, (s * w) / 4, 0, -0.07, b.wood);
  k.mat(L.plaster, b.trim, { weather: 4, vary: 0.02 }).box(w + 0.34, 0.09, 0.2, 0, -0.045, 0.06, { b: 0.015 });
  if (arch) {
    const y = h + 0.04, q = w / 2 + 0.04; k.poly([[-q, 0], [q, 0], ...Array.from({ length: 9 }, (_, i): P2 => { const t = (Math.PI * (i + 1)) / 10; return [Math.cos(t) * q, Math.sin(t) * q * 0.62]; })].map(p => [p[0], p[1] + y] as P2), 0.03, { b: 0.004, back: false });
    archivolt(k, 0, y, q + 0.03, 0.045, 0.11, 0.08);
    k.mat(L.paint, b.wood, { weather: 1 }); for (let i = 1; i < 6; i++) { const t = (Math.PI * i) / 6; k.beam([Math.cos(t) * 0.12, y + 0.05 + Math.sin(t) * 0.09, 0.03], [Math.cos(t) * (q - 0.09), y + Math.sin(t) * (q - 0.09) * 0.62, 0.03], 0.024, 0.02, { b: 0 }); }
    k.mat(L.plaster, b.trim, { weather: 4 }).box(0.17, 0.24, 0.13, 0, y + q * 0.62 + 0.08, 0.05, { top: [1.25, 1], b: 0.012 });
  } else { k.box(w + 0.3, 0.13, 0.1, 0, h + 0.08, 0.045, { b: 0.012 }); k.box(w + 0.44, 0.05, 0.17, 0, h + 0.17, 0.07, { b: 0.012 }); }
}
function railing(k: Kit, x0: number, x1: number, y: number, z: number, color: number, back = 0.0) {
  k.mat(L.metal, color, { metal: 0.3, weather: 1 }); const n = Math.max(2, Math.round((x1 - x0) / 0.125));
  for (const q of [0.06, 0.86, 0.95]) k.box(x1 - x0, q > 0.9 ? 0.045 : 0.022, q > 0.9 ? 0.05 : 0.022, (x0 + x1) / 2, y + q, z, { b: q > 0.9 ? 0.01 : 0 });
  for (let i = 0; i <= n; i++) k.box(0.014, 0.8, 0.014, x0 + ((x1 - x0) * i) / n, y + 0.46, z, { b: 0 });
  if (k.detail > 0.6) for (let i = 0; i < n; i += 2) { const c = x0 + ((x1 - x0) * (i + 1)) / n; k.tube(Array.from({ length: 9 }, (_, j): V3 => { const t = (j / 8) * 6.283; return [c + Math.cos(t) * 0.052, y + 0.46 + Math.sin(t) * 0.1, z]; }), 0.0065, 4); }
  if (back) for (const x of [x0, x1]) { for (const q of [0.06, 0.95]) k.box(0.03, 0.03, back, x, y + q, z - back / 2, { b: 0 }); k.box(0.04, 0.98, 0.04, x, y + 0.49, z, { b: 0.006 }); }
}
function board(o: Out, b: Building, w: number, h: number, x: number, y: number, z: number) {
  if (!b.sign) return; const { k, sg } = o, dark = false, bg = b.wood;
  k.mat(L.wood, dark ? 0x7a4a30 : 0xcdb48c, { weather: 1 }); k.box(w + 0.1, h + 0.1, 0.06, x, y, z, { b: 0.015 });
  sg.face(k, w, h, x, y, z + 0.033, b.sign[0], b.sign[1], { bg: css(bg), ink: dark ? '#f3cf78' : '#fbf3df', sub: dark ? '#e2b872' : '#e9dcc0', line: dark ? '#c99b4b' : '#e4d3ac' });
}

/** The inside of a shop as seen from the street: a warm room with its goods. Opening is w x h, room d deep. */
export function room(o: Out, t: Trade, w: number, h: number, d: number, r: () => number) {
  const { k, f } = o, g = 0.27, q = (k2: Kit, a: V3, b: V3, c: V3, e: V3, n: V3, ao: number[], tw: number, th: number) => k2.quad(k2.v(...a, ...n, 0, 0, ao[0]), k2.v(...b, ...n, tw, 0, ao[1]), k2.v(...c, ...n, tw, th, ao[2]), k2.v(...e, ...n, 0, th, ao[3]));
  const W = w / 2 + 0.05, B2 = -d, wallC = { cafe: 0xd9b98a, noodles: 0xe3c79b, bakery: 0xe8c9a0, clothes: 0xeadccb, minimart: 0xf2f1e6, books: 0x9a7350, flowers: 0xc9d3b0, tailor: 0xd6b48c, lanterns: 0xb9824f, icecream: 0xf1d6cf, seafood: 0xa9c6c4, hotel: 0xe6d4b4, home: 0xdcc6a4, pottery: 0xc99c70, bikes: 0xc4c8c4, tea: 0x9fae84 }[t];
  k.mat(L.plaster, wallC, { weather: 0, vary: 0, glow: g });
  q(k, [-W, 0, B2], [W, 0, B2], [W, h, B2], [-W, h, B2], [0, 0, 1], [0.5, 0.5, 0.75, 0.75], w, h); q(k, [-W, 0, 0], [-W, 0, B2], [-W, h, B2], [-W, h, 0], [1, 0, 0], [0.6, 0.45, 0.6, 0.7], d, h); q(k, [W, 0, B2], [W, 0, 0], [W, h, 0], [W, h, B2], [-1, 0, 0], [0.45, 0.6, 0.7, 0.6], d, h);
  k.mat(L.deco, wallC === 0xf2f1e6 ? 0xb9beb4 : 0xb5714a, { weather: 0, vary: 0, glow: 0.14 }); q(k, [-W, 0.012, 0], [W, 0.012, 0], [W, 0.012, B2], [-W, 0.012, B2], [0, 1, 0], [0.9, 0.9, 0.5, 0.5], w, d);
  k.mat(L.wood, 0xa98660, { weather: 0, vary: 0, glow: 0.18 }); q(k, [-W, h, B2], [W, h, B2], [W, h, 0], [-W, h, 0], [0, -1, 0], [0.5, 0.5, 0.7, 0.7], w, d);
  k.mat(L.wood, 0x8a6242, { weather: 0, vary: 0.02, glow: 0.1 }); k.box(w, 0.9, 0.03, 0, 0.46, B2 + 0.02, { b: 0, g: 'y', uv: 'local' }); k.box(w, 0.06, 0.07, 0, 0.94, B2 + 0.04, { b: 0 }); for (const s of [-1, 1]) k.box(0.03, 0.9, d, s * (w / 2 + 0.03), 0.46, -d / 2, { b: 0, g: 'y', uv: 'local' });
  const G = 0.2, item = (c: number, wd: number, hg: number, dp: number, x: number, y: number, z: number) => {
    f.mat(L.plain, c, { weather: 0, glow: G }); if (f.detail > 0.9) { f.box(wd, hg, dp, x, y + hg / 2, z, { b: 0 }); return; }
    const X = wd / 2, D = dp / 2, face = (a: V3, b: V3, e: V3, g: V3, n: V3) => f.quad(...([a, b, e, g].map((p, i) => f.v(x + p[0], y + p[1], z + p[2], ...n, i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0)) as [number, number, number, number]));
    face([-X, 0, D], [X, 0, D], [X, hg, D], [-X, hg, D], [0, 0, 1]); if (y < 1.6) face([-X, hg, D], [X, hg, D], [X, hg, -D], [-X, hg, -D], [0, 1, 0]); if (x < 0) face([X, 0, D], [X, 0, -D], [X, hg, -D], [X, hg, D], [1, 0, 0]); else face([-X, 0, -D], [-X, 0, D], [-X, hg, D], [-X, hg, -D], [-1, 0, 0]);
  };
  const pick = (a: number[]) => a[Math.floor(r() * a.length)];
  const tag = (c: number, wd: number, hg: number, x: number, y: number, z: number) => { f.mat(L.plain, c, { weather: 0, vary: 0.03, glow: G }); f.quad(f.v(x - wd / 2, y - hg / 2, z, 0, 0, 1, 0, 0), f.v(x + wd / 2, y - hg / 2, z, 0, 0, 1, 1, 0), f.v(x + wd / 2, y + hg / 2, z, 0, 0, 1, 1, 1), f.v(x - wd / 2, y + hg / 2, z, 0, 0, 1, 0, 1)); };
  /** What is printed on a pack: a pale field, a name on it, a stripe at the foot. */
  const label = (c: number, wd: number, hg: number, x: number, y: number, z: number) => { if (f.detail < 0.6) return; const pale = c === 0xe9e3d3 || c === 0xeec35a, a = pale ? pick([0xc9402f, 0x2f6fb0, 0x2f8f5a]) : pick([0xf8f4e8, 0xf8f4e8, 0xffe08a]), u = 0.42 + r() * 0.24; tag(a, wd * 0.84, hg * 0.36, x, y + hg * u, z + 0.001); tag(pale ? 0xfff6dc : pick([0x24405f, 0xb3281f, 0x1f5a38]), wd * 0.6, hg * 0.1, x, y + hg * (u + 0.06), z + 0.002); tag(a, wd, hg * 0.06, x, y + hg * 0.1, z + 0.001); };
  const air = f.detail > 0.9 ? 1 : f.detail > 0.6 ? 1.35 : 1.7; // phones get fewer things on the shelves
  const shelves = (n: number, y0: number, dy: number, fill: (x: number, y: number, z: number) => number) => { for (let i = 0; i < n; i++) { const y = y0 + i * dy; f.mat(L.wood, 0x94704b, { weather: 0, glow: 0.14 }).box(w - 0.2, 0.035, 0.34, 0, y, B2 + 0.2, { b: 0 }); for (let x = -w / 2 + 0.2; x < w / 2 - 0.25;) x += fill(x, y + 0.02, B2 + 0.22) * air; } };
  const pendant = (x: number, z: number, c = 0xf2dfb8) => { f.mat(L.metal, 0x2b2a28).cyl([x, h, z], [x, h - 0.62, z], 0.008, 0.008, 4, false); f.mat(L.plain, c, { weather: 0, glow: 0.75 }).lathe([[0.02, 0.2], [0.17, 0.0], [0.12, -0.03], [0.001, -0.035]], 10, x, h - 0.82, z); };
  const counter = (c: number, cx = 0, cw = w * 0.6) => { f.mat(L.wood, c, { weather: 0, glow: 0.16 }).box(cw, 0.95, 0.5, cx, 0.475, B2 + 0.95, { b: 0.01 }); f.mat(L.stone, 0xf0e6d6, { weather: 0, glow: 0.16 }).box(cw + 0.08, 0.05, 0.58, cx, 0.975, B2 + 0.95, { b: 0.008 }); };
  const bright = [0xd9583f, 0xeec35a, 0x3f8fa8, 0x5b9a5a, 0xe9e3d3, 0xb5527a, 0xe58f3f];
  switch (t) {
    case 'minimart': shelves(4, 0.3, 0.52, (x, y, z) => { if (r() < 0.05) return 0.09; const c = pick(bright), big = r() < 0.22, wd = big ? 0.2 + r() * 0.08 : 0.08 + r() * 0.08, hg = big ? 0.2 + r() * 0.13 : 0.12 + r() * 0.22, X = x + wd / 2, e = r() * 0.05, m = Math.min(1 + Math.floor(r() * 3), Math.floor(0.4 / hg)); if (r() < 0.3) f.mat(L.plain, c, { weather: 0, glow: G }).lathe([[wd / 2, 0], [wd / 2, hg * 0.8], [wd / 2.6, hg * 0.86], [0.001, hg * 0.86]], f.detail > 0.6 ? 8 : 5, X, y, z + e); else for (let q = 0; q < m; q++) item(c, wd, hg - 0.004, 0.16, X, y + q * hg, z + e); label(c, wd, hg, X, y, z + e + (wd > 0.2 ? 0.081 : 0.0815)); return wd + 0.012; });
      for (let i = 0; i < 3; i++) { const x = -w / 2 + 1.2 + i * 1.9; f.mat(L.plain, 0xe9e9e2, { weather: 0, glow: 0.15 }).box(1.2, 1.2, 0.5, x, 0.6, -1.25, { b: 0.01 }); for (const y of [0.42, 0.82, 1.22]) for (let j = 0; j < 7; j++) { const c = pick(bright), hg = 0.16 + r() * 0.12; item(c, 0.13, hg, 0.2, x - 0.5 + j * 0.165, y, -1.05); label(c, 0.13, hg, x - 0.5 + j * 0.165, y, -0.949); } } break;
    case 'books': shelves(5, 0.25, 0.42, (x, y, z) => { const wd = 0.03 + r() * 0.035; const hg = 0.2 + r() * 0.11; item(pick([0x8a3b32, 0x35566f, 0x3f6b4d, 0xd9c79b, 0x5a4636, 0xc48a3f, 0x7a3b5a]), wd, hg, 0.2, x + wd / 2, y, z); if (f.detail > 0.6) tag(0xe9d9a8, wd * 0.7, 0.022, x + wd / 2, y + hg * 0.78, z + 0.101); return wd + (r() < 0.08 ? 0.12 : 0.004); }); counter(0x7a5538, w * 0.12, w * 0.4); for (let i = 0; i < 9; i++) item(pick([0xd9c79b, 0x8a3b32, 0x35566f, 0xe9e3d3]), 0.3, 0.035, 0.22, -w * 0.02 + (i % 3) * 0.36, 1.0 + Math.floor(i / 3) * 0.036, B2 + 0.95); pendant(0, -1); break;
    case 'clothes': for (const s of [-1, 1]) { f.mat(L.metal, 0xc9a55c, { metal: 0.8 }).cyl([s * w * 0.12, 1.62, B2 + 0.5], [s * w * 0.44, 1.62, B2 + 0.5], 0.014); for (let i = 0; i < 8; i++) { const x = s * (w * 0.14 + i * w * 0.04), c = pick([0xf2ece0, 0xd98a78, 0x3b6f94, 0xe6c266, 0x7fa88a, 0x2f3f52, 0xc9a0a8]), l = 0.7 + r() * 0.45; f.mat(L.plain, c, { weather: 0, glow: G }).sheet(3, 4, (u, v) => [x + Math.sin(u * 6 + v * 3) * 0.012, 1.58 - v * l, B2 + 0.5 + (u - 0.5) * (0.36 + v * 0.14)], { two: true }); } }
      for (const s of [-0.24, 0.24]) mannequin(f, s * w, -0.62, pick([0xe9e0cf, 0xd9775f, 0xf0cf7a, 0x5b8f94]), pick([0x35566f, 0xf2ece0, 0x7a3b4a])); pendant(0, -0.8); break;
    case 'flowers': for (let i = 0; i < 9; i++) { const x = -w / 2 + 0.35 + (i % 5) * (w - 0.7) / 4, z = -0.5 - Math.floor(i / 5) * 0.75, y = Math.floor(i / 5) * 0.3; f.mat(L.metal, 0xb9c2bd, { metal: 0.5, weather: 0, glow: 0.08 }).lathe([[0.001, 0], [0.12, 0], [0.16, 0.32], [0.14, 0.32], [0.001, 0.28]], 10, x, y, z); bunch(f, x, y + 0.32, z, pick([0xe58aa0, 0xf0cf5a, 0xf4f0e6, 0xd0496a, 0xb58ad0, 0xe8803f]), r); } shelves(3, 1.05, 0.55, (x, y, z) => { f.mat(L.tile, pick([0xb5643c, 0xd9cbb0, 0x4f7a86]), { weather: 0, glow: 0.1 }).lathe([[0.001, 0], [0.07, 0], [0.1, 0.15], [0.001, 0.15]], 10, x + 0.12, y, z); bunch(f, x + 0.12, y + 0.12, z, pick([0xe58aa0, 0xf0cf5a, 0xf4f0e6, 0xd0496a, 0xb58ad0]), r); return 0.4; }); pendant(0.4, -1.2); break;
    case 'lanterns': for (let i = 0; i < 9; i++) silkLantern(f, -w / 2 + 0.4 + (i % 5) * (w - 0.8) / 4, h - 0.55 - (i % 3) * 0.32, -0.45 - Math.floor(i / 5) * 0.7, 0.17 + (i % 2) * 0.04, pick([0xd9402f, 0xf0b63a, 0x3f9a78, 0xe0723a, 0x3f7fb0, 0xd0496a]), 0.55, h); shelves(3, 1.05, 0.5, (x, y, z) => { silkLantern(f, x + 0.15, y + 0.17, z, 0.12, pick([0xd9402f, 0xf0b63a, 0x3f9a78, 0xe0723a, 0x3f7fb0, 0xf1e6cc]), 0.3); return 0.36; }); counter(0x6b4630, 0, w * 0.5); break;
    case 'pottery': shelves(4, 0.35, 0.5, (x, y, z) => { const s = 0.7 + r() * 0.6; f.mat(L.tile, pick([0xb5643c, 0x8a4a34, 0x4f7a86, 0xd9c7a2, 0x6f7f5a]), { weather: 0, glow: 0.14 }).lathe([[0.001, 0], [0.06 * s, 0], [0.12 * s, 0.1 * s], [0.11 * s, 0.2 * s], [0.05 * s, 0.27 * s], [0.065 * s, 0.3 * s], [0.001, 0.29 * s]], 10, x + 0.12 * s, y, z); return 0.26 * s + 0.03; }); for (const x of [-w * 0.3, w * 0.28]) f.mat(L.tile, 0x9a5236, { weather: 0, glow: 0.12 }).lathe([[0.001, 0], [0.16, 0], [0.3, 0.3], [0.28, 0.55], [0.14, 0.72], [0.18, 0.8], [0.001, 0.76]], 14, x, 0, -0.6); break;
    case 'tailor': shelves(4, 0.4, 0.46, (x, y, z) => { const wd = 0.16 + r() * 0.05; f.mat(L.plain, pick([0xb5303f, 0x3b6f94, 0xe6b84a, 0x3f8a6a, 0xe9dcc8, 0x7a3b6a, 0xd97a4a]), { weather: 0, glow: G }).cyl([x + 0.08, y + 0.08, z + 0.15], [x + 0.08, y + 0.08, z - 0.13], 0.075, 0.075, 8); return wd; }); mannequin(f, -w * 0.26, -0.6, 0xd0303f, 0xd0303f); mannequin(f, w * 0.26, -0.6, 0x3f9a8a, 0xf2ece0); break;
    case 'bikes': for (const s of [-0.22, 0.22]) { f.push(s * w, 0, -0.75, 1.25); bicycle(f, s < 0 ? 0xd9583f : 0x3f8fa8); f.pop(); } shelves(2, 1.3, 0.5, (x, y, z) => { item(pick(bright), 0.2, 0.16, 0.2, x + 0.1, y, z); return 0.3; }); break;
    case 'bakery': case 'icecream': { counter(t === 'bakery' ? 0x9a6b42 : 0xf0c9c0, 0, w * 0.72); const n = Math.floor(w * 0.72 / 0.2); for (let i = 0; i < n; i++) for (const e of [0, 1]) f.mat(L.plain, t === 'bakery' ? pick([0xc98a45, 0xd9a05a, 0xb5753a]) : pick([0xf2ece0, 0xe9a0a8, 0x9ac7a0, 0x8a5a3f, 0xf0cf7a]), { weather: 0, glow: 0.22 }).rock(t === 'bakery' ? 0.13 : 0.075, 0.055, 0.07, -w * 0.34 + i * 0.2, 1.05 + e * 0.02, B2 + 0.8 + e * 0.26, { det: f.detail > 0.9 ? 1 : 0, rough: 0.1 }); shelves(3, 1.3, 0.42, (x, y, z) => { f.mat(L.plain, pick([0xc98a45, 0xd9a05a, 0xe6c79a]), { weather: 0, glow: 0.22 }).rock(0.16, 0.08, 0.1, x + 0.16, y + 0.07, z, { det: f.detail > 0.9 ? 1 : 0, rough: 0.12 }); return 0.36; }); pendant(-w * 0.2, -1); pendant(w * 0.2, -1); break; }
    case 'cafe': case 'noodles': case 'seafood': case 'tea': { counter(t === 'seafood' ? 0x4f7a86 : 0x7d5636, w * 0.1, w * 0.55); shelves(2, 1.55, 0.42, (x, y, z) => { const s = 0.8 + r() * 0.5; f.mat(L.plain, pick([0xe9e0cf, 0x4f7a86, 0x8a5a3f, 0x6f8f5a, 0xc9a55c]), { weather: 0, glow: G }).lathe([[0.001, 0], [0.045 * s, 0], [0.05 * s, 0.14 * s], [0.025 * s, 0.2 * s], [0.001, 0.2 * s]].slice(f.detail > 0.9 ? 0 : 1, f.detail > 0.9 ? 5 : 4) as [number, number][], 8, x, y, z); return 0.15; });
      if (f.detail < 0.6) { for (const x of [-w * 0.27, w * 0.27]) { f.mat(L.wood, 0x8a6240, { weather: 0, glow: 0.12 }).box(0.6, 0.05, 0.6, x, 0.7, -0.85, { b: 0 }); f.box(0.08, 0.68, 0.08, x, 0.34, -0.85, { b: 0 }); for (const s of [-1, 1]) f.box(0.26, 0.42, 0.26, x + s * 0.48, 0.21, -0.9, { b: 0 }); } pendant(0, -0.9); break; }
      for (const x of [-w * 0.3, w * 0.27]) { roundTable(f, x, -0.85, 0.34, 0x8a6240, 0.12); stool(f, x - 0.5, -0.8, 0xc08a50); stool(f, x + 0.42, -1.05, 0xc08a50); } pendant(-w * 0.28, -0.9); pendant(w * 0.05, -0.9); pendant(w * 0.34, -0.9); break; }
    default: { f.mat(L.wood, 0x7a5538, { weather: 0, glow: 0.12 }).box(1.2, 0.8, 0.4, 0, 0.4, B2 + 0.3, { b: 0.01 }); pendant(0, -0.8); potPlant(f, o.pl, w * 0.34, 0, -0.6, 0.7, 0x4f7a86); }
  }
}
function bunch(k: Kit, x: number, y: number, z: number, c: number, r: () => number) {
  k.mat(L.leafy, 0xa9c07a, { weather: 0, glow: 0.08 }).rock(0.15, 0.13, 0.15, x, y + 0.08, z, { det: 1, rough: 0.5 });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt(i / 9) * 0.15; k.mat(L.plain, c, { weather: 0, vary: 0.2, glow: 0.12 }).rock(0.042, 0.032, 0.042, x + Math.cos(a) * q, y + 0.24 - q * 0.5 + r() * 0.05, z + Math.sin(a) * q, { det: 0, rough: 0.2 }); }
}
function mannequin(k: Kit, x: number, z: number, top: number, low: number) {
  k.mat(L.wood, 0x5a4636, { weather: 0, glow: 0.1 }).cyl([x, 0, z], [x, 0.7, z], 0.018, 0.018, 6).lathe([[0.001, 0], [0.16, 0], [0.15, 0.03], [0.001, 0.04]], 12, x, 0, z);
  k.mat(L.plain, low, { weather: 0, glow: 0.2 }).lathe([[0.24, 0.42], [0.17, 0.86], [0.125, 1.04]], 16, x, 0, z, 1, 0.72); k.mat(L.plain, top, { weather: 0, glow: 0.2 }).lathe([[0.125, 1.02], [0.15, 1.16], [0.185, 1.32], [0.19, 1.42], [0.09, 1.5], [0.05, 1.52]], 16, x, 0, z, 1, 0.62);
  k.mat(L.plain, 0xe6cfae, { weather: 0, glow: 0.18 }).lathe([[0.045, 1.5], [0.045, 1.6], [0.001, 1.62]], 10, x, 0, z);
}

/** Timber and glass shopfront w x h with a door; everything behind it is the room. */
function shopfront(o: Out, b: Building, w: number, h: number, r: () => number) {
  const { k, gl } = o, open = ['noodles', 'cafe', 'seafood', 'tea', 'lanterns', 'flowers', 'pottery', 'bikes'].includes(b.trade) || b.style === 'hoian', C = b.wood;
  if (b.trade === 'home') { // a front door between two windows
    const dw = 1.25, side = (w - dw) / 2, holes: Hole[] = [{ x0: -dw / 2, y0: 0, x1: dw / 2, y1: 2.5 }]; if (side > 1.4) for (const s of [-1, 1]) holes.push({ x0: s * (dw / 2 + side / 2) - 0.55, y0: 0.75, x1: s * (dw / 2 + side / 2) + 0.55, y1: 2.35 });
    k.mat(L.plaster, b.wall, { weather: 3, vary: 0 }); wall(k, -w / 2, 0, w / 2, h, holes, 0.16, 0.8, (_x, y) => 0.6 + 0.3 * Math.min(1, y / 2));
    for (const s of [-1, 1]) louvres(k, dw / 2 - 0.01, 2.44, (s * dw) / 4, 0.03, -0.1, C); k.mat(L.metal, 0xc9a55c, { metal: 0.85, weather: 0 }).rock(0.03, 0.03, 0.03, 0.07, 1.1, -0.03, { det: 1, rough: 0 });
    if (side > 1.4) for (const s of [-1, 1]) { k.push(s * (dw / 2 + side / 2), 0.75, 0); gl.m.copy(k.m); windowUnit(k, gl, 1.1, 1.6, { rows: 3, curtain: 0xe9dfca, glow: 0.2, stone: 0xf0e6d6 }); k.pop(); }
    k.mat(L.plaster, b.trim, { weather: 3 }); k.box(dw + 0.3, 0.14, 0.08, 0, 2.58, 0.03); for (const s of [-1, 1]) k.box(0.14, 2.5, 0.08, s * (dw / 2 + 0.08), 1.25, 0.03); return;
  }
  const hh = Math.min(h - 0.25, 2.95); room(o, b.trade, w - 0.1, hh, 2.5, r);
  k.mat(L.plaster, b.wall, { weather: 2, vary: 0 }); if (h > hh) wall(k, -w / 2, hh, w / 2, h, [], 0, 1);
  const post = (x: number) => { k.mat(L.wood, C, { weather: 2, vary: 0.05 }).box(0.13, hh, 0.16, x, hh / 2, 0, { b: 0.012 }); };
  const n = Math.max(3, Math.round(w / 1.35)), s = (w - 0.13) / n; for (let i = 0; i <= n; i++) if (!open || i === 0 || i === n || (w > 6 && i === Math.floor(n / 2))) post(-w / 2 + 0.065 + i * s);
  k.mat(L.wood, C, { weather: 2 }); k.box(w, 0.16, 0.2, 0, hh - 0.04, 0.01, { b: 0.014 }); k.box(w, 0.1, 0.14, 0, 2.34, 0, { b: 0.01 });
  // carved transom
  for (let i = 0; i < n; i++) { const c = -w / 2 + 0.065 + (i + 0.5) * s; for (let j = -2; j <= 2; j++) k.beam([c + j * s * 0.17, 2.4, 0], [c + (j + (j % 2 ? 0.6 : -0.6)) * s * 0.14, hh - 0.12, 0], 0.022, 0.03, { b: 0 }); }
  if (open) { // folded back panels at both ends
    for (const e of [-1, 1]) for (let j = 0; j < 3; j++) { k.push(e * (w / 2 - 0.2 - j * 0.05), 0, 0.08 + (j % 2) * 0.03, e * (1.25 - j * 0.12)); k.mat(L.wood, C, { weather: 2 }).box(0.5, 2.26, 0.04, 0, 1.15, 0.12, { g: 'y', b: 0.008 }); k.pop(); }
    k.mat(L.stone, 0xe6dcc8, { weather: 5 }).box(w - 0.2, 0.1, 0.34, 0, 0.05, 0.02, { b: 0.02 }); return;
  }
  const door = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const c = -w / 2 + 0.065 + (i + 0.5) * s, y0 = i === door ? 0.32 : 0.62; k.mat(L.paint, C, { weather: 3, vary: 0.03 }).box(s - 0.13, y0, 0.07, c, y0 / 2, 0, { b: 0.008 }); k.box(s - 0.32, y0 - 0.2, 0.09, c, y0 / 2, 0, { b: 0.012 });
    for (const e of [-1, 1]) k.box(0.05, 2.3 - y0, 0.07, c + e * (s / 2 - 0.09), (2.3 + y0) / 2, 0, { b: 0.006 }); if (i === door) k.mat(L.metal, 0xc9a55c, { metal: 0.85, weather: 0 }).cyl([c + s / 2 - 0.16, 0.95, 0.07], [c + s / 2 - 0.16, 1.35, 0.07], 0.014);
    gl.m.copy(k.m); gl.quad(gl.v(c - s / 2, y0, 0, 0, 0, 1, 0, 0), gl.v(c + s / 2, y0, 0, 0, 0, 1, 1, 0), gl.v(c + s / 2, 2.3, 0, 0, 0, 1, 1, 1), gl.v(c - s / 2, 2.3, 0, 0, 0, 1, 0, 1));
  }
}
/** Striped cloth awning. */
export function awning(k: Kit, w: number, x: number, y: number, z: number, out: number, drop: number, color: number, pale = 0xf3ecdc) {
  const n = Math.max(4, Math.round(w / 0.32)); for (let i = 0; i < n; i++) {
    const a = x - w / 2 + (w * i) / n, c = a + w / n; k.mat(L.plain, i % 2 ? pale : color, { weather: 1, vary: 0.02 });
    k.sheet(1, 4, (u, v) => [a + (c - a) * u, y - drop * v - 0.05 * Math.sin(v * 3.14), z + out * v], { two: true, flip: true }); k.sheet(2, 1, (u, v) => [a + (c - a) * u, y - drop - v * (0.16 + 0.05 * Math.sin(u * 3.14)), z + out], { two: true, flip: true });
  }
  k.mat(L.metal, 0x4a4a46, { metal: 0.4 }); for (const s of [-1, 1]) k.cyl([x + s * (w / 2 - 0.04), y - drop - 0.02, z + out - 0.02], [x + s * (w / 2 - 0.04), y - drop - 0.35, z], 0.014, 0.014, 6);
}
function pitched(k: Kit, b: Building, top: number, ov: number, T: number) { // ridge along the street
  const W = b.w, D = b.d, S = Math.hypot(1, T), run = D / 2 + ov, ry = top + (D / 2) * T, cols = ROOF, moss = 4;
  tiledSlope(k, [-W / 2 + 0.12, top - ov * T, ov], [1, 0, 0], [0, T / S, -1 / S], W - 0.24, run * S, { w: 0.27, ex: 0.33, colors: cols, moss });
  tiledSlope(k, [W / 2 - 0.12, top - ov * T, -D - ov], [-1, 0, 0], [0, T / S, 1 / S], W - 0.24, run * S, { w: 0.34, ex: 0.42, colors: cols, moss });
  ridge(k, [-W / 2 + 0.1, ry + 0.1, -D / 2], [W / 2 - 0.1, ry + 0.1, -D / 2], 0.15);
  if (ov > 0.3) { k.mat(L.wood, 0x9a7a58, { weather: 1 }); k.ao = 0.5; k.sheet(4, 1, (u, v) => [-W / 2 + W * u, top - 0.05 - v * ov * T, v * ov], { two: true }); k.ao = 1; }
  if (ov > 0.3) for (let x = -W / 2 + 0.3; x < W / 2 - 0.2; x += 0.55) k.beam([x, top - 0.04, 0], [x, top - (ov - 0.03) * T - 0.05, ov - 0.03], 0.06, 0.1, { b: 0 });
  // party walls run up past the tiles, with a coping
  for (const s of [-1, 1]) {
    k.push(s * (W / 2 - 0.09), 0, 0, Math.PI / 2); k.mat(L.plaster, b.wall, { weather: 6, vary: 0.02 });
    const up = 0.32; k.poly([[0, 0], [D, 0], [D, top + up], [D / 2, ry + up + 0.12], [0, top + up]], 0.18, { b: 0.01, uv: 'local' });
    k.mat(L.plaster, b.trim, { weather: 7, vary: 0.03 }); for (const e of [[0, D / 2], [D, D / 2]]) k.beam([e[0] - Math.sign(e[1] - e[0]) * 0.06, top + up, 0], [e[1], ry + up + 0.12, 0], 0.27, 0.09, { b: 0.015 }); k.box(0.3, 0.14, 0.3, 0, top + up + 0.03, 0, { b: 0.02 }); k.pop();
  }
}
function backWall(k: Kit, b: Building, top: number) {
  k.push(0, 0, -b.d, Math.PI); k.mat(L.plaster, b.wall, { weather: 7, vary: 0.02 }); wall(k, -b.w / 2, 0, b.w / 2, top, [], 0, 1.6);
  for (let f = 0; f < b.floors; f++) for (const x of [-b.w * 0.25, b.w * 0.25]) { const y = f ? H0 + (f - 1) * H1 + 0.9 : 0.9; for (const s of [-1, 1]) louvres(k, 0.45, 1.3, x + s * 0.23, y, 0, b.wood); k.mat(L.plaster, b.trim, { weather: 5 }).box(1.1, 0.07, 0.12, x, y - 0.03, 0.04); }
  k.mat(L.metal, 0x8a8a84, { weather: 3 }).cyl([b.w / 2 - 0.3, 0, 0.08], [b.w / 2 - 0.3, top - 0.1, 0.08], 0.045, 0.045, 8, false); k.pop();
}

function arcade(o: Out, b: Building, r: () => number) {
  const { k, f, pl } = o, W = b.w, top = H0 + H1 * (b.floors - 1) + 0.25, P = bays(b), n = P.length - 1, s = (W - 0.5) / n;
  backWall(k, b, top); pitched(k, b, top + 0.16, 0.55, 0.52);
  // covered walk
  k.mat(L.deco, [0x5f7f78, 0xa8573c, 0x4f6f8a, 0x8a6a3a][b.seed % 4], { weather: 1, vary: 0 }); k.quad(k.v(-W / 2, 0.015, 0, 0, 1, 0, 0, 0), k.v(W / 2, 0.015, 0, 0, 1, 0, W, 0), k.v(W / 2, 0.015, -ARCADE, 0, 1, 0, W, ARCADE, 0.55), k.v(-W / 2, 0.015, -ARCADE, 0, 1, 0, 0, ARCADE, 0.55));
  k.mat(L.wood, 0xc2a57c, { weather: 0, vary: 0.02 }); k.ao = 0.6; k.sheet(3, 2, (u, v) => [-W / 2 + W * u, H0 - 0.12, -ARCADE + ARCADE * v], { flip: false, two: true }); k.ao = 1;
  k.push(0, 0, -ARCADE); shopfront(o, b, W - 0.36, H0 - 0.12, r); k.pop();
  k.push(0, 0, -0.2); k.mat(L.plaster, b.wall, { weather: 5, vary: 0.02 }); archWall(k, W, H0, P.slice(1).map((p, i) => ({ c: (p + P[i]) / 2, r: s / 2 - 0.25, spring: 2.5 })), 0.4); k.pop();
  for (let i = 0; i < n; i++) { k.mat(L.plaster, b.trim, { weather: 3, vary: 0.02 }); archivolt(k, (P[i] + P[i + 1]) / 2, 2.5, s / 2 - 0.2, 0.02, 0.12, 0.09); const c = (P[i] + P[i + 1]) / 2; k.box(0.18, 0.3, 0.14, c, 2.5 + (s / 2 - 0.2) * 0.62 + 0.06, 0.03, { top: [1.3, 1], b: 0.015 }); f.push(c, 0, -ARCADE / 2); hangLamp(f, H0 - 0.12); f.pop(); }
  for (const p of P) { const c = Math.max(-W / 2 + 0.25, Math.min(W / 2 - 0.25, p)); k.mat(L.plaster, b.trim, { weather: 6, vary: 0.02 }); k.box(0.56, 0.5, 0.48, c, 0.25, -0.2, { b: 0.02 }); k.box(0.6, 0.07, 0.52, c, 0.53, -0.2, { b: 0.02 }); k.box(0.56, 0.08, 0.48, c, 2.42, -0.2, { b: 0.015 }); k.box(0.62, 0.07, 0.54, c, 2.5, -0.2, { b: 0.02 }); }
  k.push(0, 0, 0); cornice(k, W, H0 + 0.08, b.trim, 1.1); k.pop();
  if (b.awning) awning(f, W - 0.7, 0, 3.05, 0.03, 1.15, 0.5, b.awning);
  board(o, b, Math.min(W * 0.62, 4.4), 0.6, 0, H0 + 0.5, 0.075);
  // upper floors
  for (let fl = 1; fl < b.floors; fl++) {
    const y0 = H0 + (fl - 1) * H1 + (fl > 1 ? 0.25 : 0), y1 = H0 + fl * H1 + 0.25, wy = y0 + (fl === 1 ? 0.95 : 0.62), wh = 1.72, ww = Math.min(1.05, s * 0.44), C = P.slice(1).map((p, i) => (p + P[i]) / 2), arch = (b.seed + fl) % 3 !== 0;
    k.mat(L.plaster, b.wall, { weather: 4, vary: 0 }); wall(k, -W / 2, y0, W / 2, y1, C.map(c => ({ x0: c - ww / 2, y0: wy, x1: c + ww / 2, y1: wy + wh })), 0.16, 0.7, (_x, y) => 0.62 + 0.38 * Math.min(1, (y1 - y) / 0.6));
    for (const c of C) { k.push(c, wy, 0); o.gl.m.copy(k.m); const op = r(); tallWindow(o, b, ww, wh, op, arch, r); k.pop();
      if (fl > 1 || !b.sign) { k.mat(L.deco, b.wood, { weather: 1, vary: 0 }).box(ww + 0.5, 0.36, 0.03, c, wy - 0.34, 0.012, { uv: 'local', b: 0 }); }
      if (r() < 0.4 && op > 0.3) { f.push(c, wy, 0.2); flowerBox(f, pl, b, c, ww + 0.1, r); f.pop(); } }
    k.mat(L.plaster, b.trim, { weather: 4, vary: 0.02 });
    for (const p of P) { const c = Math.max(-W / 2 + 0.17, Math.min(W / 2 - 0.17, p)); k.box(0.26, y1 - y0 - 0.42, 0.09, c, (y0 + y1) / 2 - 0.05, 0.04, { b: 0.012 }); k.box(0.34, 0.14, 0.14, c, y1 - 0.34, 0.06, { b: 0.015 }); k.box(0.32, 0.12, 0.13, c, y0 + 0.24, 0.055, { b: 0.015 }); }
    cornice(k, W, y1, b.trim, fl === b.floors - 1 ? 1.35 : 0.9);
    if (fl === b.floors - 1 && k.detail > 0.6) for (let x = -W / 2 + 0.14; x < W / 2; x += 0.24) k.box(0.1, 0.1, 0.14, x, y1 - 0.28, 0.08, { b: 0 });
  }
  gutter(k, [-W / 2 + 0.1, top - 0.16, 0.62], [W / 2 - 0.1, top - 0.16, 0.62], [0, 0, 1], 0x4f5550);
  k.mat(L.metal, 0x5a605a, { weather: 2 }).tube([[W / 2 - 0.16, top - 0.2, 0.6], [W / 2 - 0.16, top - 0.42, 0.2], [W / 2 - 0.16, top - 0.7, 0.14], [W / 2 - 0.16, H0 + 0.2, 0.14]], 0.036, 7);
}
function hangLamp(k: Kit, h: number) {
  k.mat(L.metal, 0x23221f, { metal: 0.5 }).cyl([0, h, 0], [0, h - 0.4, 0], 0.01, 0.01, 4, false).lathe([[0.02, h - 0.38], [0.1, h - 0.46], [0.11, h - 0.48], [0.02, h - 0.48]], 8); k.mat(L.plain, 0xffdca8, { glow: 0.62, weather: 0 }).lathe([[0.001, h - 0.74], [0.07, h - 0.7], [0.09, h - 0.6], [0.06, h - 0.48]], 10);
}
function flowerBox(k: Kit, pl: Plants, b: Building, x: number, w: number, r: () => number) {
  k.mat(L.wood, 0x8a6a4a, { weather: 3 }).box(w, 0.16, 0.2, 0, 0.02, 0, { b: 0.01 }); const s = b.face === 's' ? 1 : -1, c = [0xd0356a, 0xe85a4a, 0xf3ebe4, 0xe8a03a][Math.floor(r() * 4)];
  const y = k.m.elements[13]; for (let i = -1; i <= 1; i++) pl.geranium(b.x + s * (x + i * w * 0.3), y + 0.08, b.z + s * 0.22, 0.13, c, 5);
}

/** Shophouse of Chợ Lớn or Sa Đéc: coloured cement, arched windows and a shaped gable that hides the roof. */
function shophouse(o: Out, b: Building, r: () => number) {
  const { k, f } = o, W = b.w, top = H0 + 2.75, kind = b.seed % 3, plain = { b: 0 }; backWall(k, b, top); pitched(k, b, top, 0.1, 0.56);
  k.mat(L.plaster, b.wall, { weather: 6, vary: 0 }); const ow = W - 0.75; wall(k, -W / 2, 0, W / 2, H0, [{ x0: -ow / 2, y0: 0, x1: ow / 2, y1: 2.95 }], 0.2, 0.7);
  k.push(0, 0, -0.12); shopfront(o, b, ow, 2.98, r); k.pop();
  // thin concrete canopy, the painted name standing above it
  k.mat(L.plaster, b.trim, { weather: 5, vary: 0.02 }); k.box(W - 0.06, 0.1, 1.2, 0, 3.3, 0.6, { b: 0.01 }); k.box(W - 0.02, 0.2, 0.07, 0, 3.3, 1.2, { b: 0.012 }); for (const x of [-W / 2 + 0.2, W / 2 - 0.2]) k.beam([x, 2.86, 0.0], [x, 3.22, 0.46], 0.08, 0.08, plain);
  board(o, b, W * 0.78, 0.5, 0, 3.72, 0.06); if (b.trade === 'lanterns') for (let i = 0; i < 3; i++) silkLantern(f, (i - 1) * W * 0.3, 2.42 - (i === 1 ? 0.06 : 0), 0.9, 0.19, [0xd9402f, 0xf0b63a, 0x3f9a78][(b.seed + i) % 3], 0.5, 3.24); else { f.push(0, 0, 0.7); hangLamp(f, 3.24); f.pop(); }
  const wy = H0 + 0.5, wh = 1.46, ww = 1.1, C = [-W * 0.24, W * 0.24]; k.mat(L.plaster, b.wall, { weather: 6, vary: 0 });
  wall(k, -W / 2, H0, W / 2, top + 0.02, C.map(c => ({ x0: c - ww / 2, y0: wy, x1: c + ww / 2, y1: wy + wh })), 0.16, 0.6, (_x, y) => 0.7 + 0.3 * Math.min(1, (top - y) / 0.7));
  for (const c of C) { k.push(c, wy, 0); o.gl.m.copy(k.m); tallWindow(o, b, ww, wh, r(), true, r); k.pop(); if (r() < 0.6) { f.push(c, wy + 0.02, 0.2); flowerBox(f, o.pl, b, c, ww, r); f.pop(); } }
  k.mat(L.plaster, b.trim, { weather: 5, vary: 0.02 }); for (const x of [-W / 2 + 0.16, 0, W / 2 - 0.16]) { k.box(0.26, top - H0 - 0.1, 0.08, x, (H0 + top) / 2, 0.03, { b: 0.01 }); k.box(0.36, 0.12, 0.13, x, top - 0.16, 0.05, { b: 0.01 }); }
  for (const [y, h, d] of [[top + 0.02, 0.12, 0.34], [top + 0.13, 0.08, 0.44]]) k.box(W + 0.06, h, d, 0, y, d / 2 - 0.12, { b: 0.012 });
  // gable: a flat arch, two shoulders with an arch between them, or a bell
  const a = W / 2 - 0.02, n = 8, A = (x0: number, x1: number, y: number, h: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [(x0 + x1) / 2 + (Math.cos(t) * (x1 - x0)) / 2, y + Math.sin(t) * h]; }), y0 = top + 0.16;
  const line: P2[] = kind === 0 ? [[-a, y0 + 0.5], ...A(-a + 0.5, a - 0.5, y0 + 0.62, 0.62), [a, y0 + 0.5]] : kind === 1 ? [[-a, y0 + 0.62], [-1.15, y0 + 0.62], ...A(-1.05, 1.05, y0 + 0.74, 0.7), [1.15, y0 + 0.62], [a, y0 + 0.62]] : [[-a, y0 + 0.5], ...Array.from({ length: 13 }, (_, i): P2 => { const x = (i / 6 - 1) * (a - 0.35); return [x, y0 + 0.5 + 0.82 * Math.pow(Math.max(0, Math.cos((x / (a - 0.35)) * 1.5708)), 1.6)]; }), [a, y0 + 0.5]];
  k.push(0, 0, -0.1); k.mat(L.plaster, b.wall, { weather: 6, vary: 0 }).poly([[-a, y0], [a, y0], ...line.slice().reverse()], 0.18, { b: 0, uv: 'local' }); k.mat(L.plaster, b.trim, { weather: 6, vary: 0.02 }); for (let i = 0; i + 1 < line.length; i++) k.beam([line[i][0], line[i][1], 0], [line[i + 1][0], line[i + 1][1], 0], 0.27, 0.08, plain);
  for (const s of [-1, 1]) k.box(0.3, 0.72, 0.3, s * (W / 2 - 0.14), y0 + 0.34, 0, { b: 0.012, top: [0.86, 0.86] }); k.push(0, y0 + 0.62, 0.09, 0, Math.PI / 2); k.lathe([[0.36, 0], [0.36, 0.06], [0.28, 0.06], [0.26, 0.03], [0.001, 0.05]], k.detail > 0.6 ? 18 : 10, 0, 0, 0); k.pop(); k.pop();
  aircon(f, W * 0.5 - 0.62, H0 + 0.24, 0.05); qr(f, o.sg, ow / 2 + 0.17, 1.35, 0.02, 1.1); if (b.seed % 2) camera(f, -W / 2 + 0.4, 3.12, 0.02, 0.5);
}

function modern(o: Out, b: Building) {
  const { k, f, gl } = o, W = b.w, D = b.d, top = H0 + 3.3, r = rng(b.seed);
  backWall(k, b, top); room(o, b.trade, W - 0.5, 3.0, 4.2, r);
  k.mat(L.plaster, b.wall, { weather: 4, vary: 0.01 }); for (const s of [-1, 1]) { k.box(0.3, top + 0.5, D, s * (W / 2 - 0.15), (top + 0.5) / 2, -D / 2, { uv: 'local', g: 'z' }); }
  k.mat(L.stone, 0xcfc9bd, { weather: 4 }).box(W - 0.6, 0.12, 0.4, 0, 0.06, -0.02, { b: 0.02 });
  const n = 7, s = (W - 0.6) / n; k.mat(L.plain, 0x2f3432, { rough: 0.5, weather: 0 }); for (let i = 0; i <= n; i++) k.box(0.06, 2.9, 0.1, -W / 2 + 0.3 + i * s, 1.5, 0, { b: 0.006 }); for (const y of [0.14, 2.25, 2.95]) k.box(W - 0.6, 0.06, 0.1, 0, y, 0, { b: 0.006 });
  gl.m.copy(k.m); gl.quad(gl.v(-W / 2 + 0.3, 0.1, 0, 0, 0, 1, 0, 0), gl.v(W / 2 - 0.3, 0.1, 0, 0, 0, 1, 1, 0), gl.v(W / 2 - 0.3, 3, 0, 0, 0, 1, 1, 1), gl.v(-W / 2 + 0.3, 3, 0, 0, 0, 1, 0, 1));
  k.mat(L.metal, 0xe8ebe6, { metal: 0.6, weather: 0 }); for (const e of [-1, 1]) k.cyl([e * 0.09, 0.9, 0.09], [e * 0.09, 1.5, 0.09], 0.014);
  // fascia
  k.mat(L.plain, b.awning ?? b.wood, { weather: 2, vary: 0 }).box(W + 0.12, 0.9, 0.55, 0, 3.5, 0.1, { b: 0.02 }); k.mat(L.plain, 0xf6f4ea, { weather: 1, glow: 0.2 }).box(W + 0.13, 0.1, 0.56, 0, 3.14, 0.1, { b: 0.01 }); k.mat(L.plain, 0xe9943a, { weather: 1 }).box(W + 0.13, 0.08, 0.56, 0, 3.26, 0.1, { b: 0.01 });
  if (b.sign) o.sg.face(k, 4.6, 0.66, -W * 0.16, 3.58, 0.381, b.sign[0], b.sign[1], { bg: css(b.awning ?? b.wood), ink: '#ffffff', sub: '#ffe6b8' });
  // upper floor: deep-set ribbon windows and planted balcony
  const C = [-W * 0.3, 0, W * 0.3]; k.mat(L.plaster, b.wall, { weather: 4, vary: 0 }); wall(k, -W / 2 + 0.3, 3.9, W / 2 - 0.3, top, C.map(c => ({ x0: c - 1.2, y0: 4.65, x1: c + 1.2, y1: 6.25 })), 0.3, 0.8);
  for (const c of C) { k.push(c, 4.65, 0); gl.m.copy(k.m); windowUnit(k, gl, 2.4, 1.6, { lights: 3, rows: 1, frame: 0x3a3f3c, curtain: 0xe9e4d6, depth: 0.24, glow: 0.2 }); k.pop(); }
  k.mat(L.wood, 0xb98d5e, { weather: 2 }); for (const c of [-W * 0.15, W * 0.15]) for (let i = -4; i <= 4; i++) k.box(0.07, 2.5, 0.08, c + i * 0.12, 5.35, 0.05, { b: 0.006 });
  cornice(k, W, top + 0.5, b.trim, 1); k.mat(L.plaster, b.wall, { weather: 4 }).box(W, 0.5, 0.2, 0, top + 0.25, -0.1, { uv: 'local' }); k.mat(L.stone, 0xb9b2a4, { weather: 5 }).box(W - 0.4, 0.1, D, 0, top - 0.02, -D / 2, { b: 0 });
  for (const x of [-W * 0.38, W * 0.42]) aircon(f, x, 4.2, 0.02);
  led(f, o.sg, 1.9, W * 0.3, 2.86, 0.09, 'MỞ CỬA 24/24'); qr(f, o.sg, 1.05, 1.35, 0.08, 1.2); for (const s of [-1, 1]) camera(f, s * (W / 2 - 0.5), 3.0, 0.3, -s * 0.5);
}
export function aircon(k: Kit, x: number, y: number, z: number) {
  k.mat(L.metal, 0xe6e6de, { weather: 3 }).box(0.8, 0.55, 0.3, x, y, z + 0.2, { b: 0.02 });
  k.mat(L.metal, 0x4a4e4c); if (k.detail > 0.6) for (let i = -3; i <= 3; i++) k.box(0.4, 0.012, 0.012, x - 0.12, y + i * 0.06, z + 0.355, { b: 0 });
}

function villa(o: Out, b: Building, r: () => number) {
  const { k, f, pl } = o, W = b.w, D = b.d, top = H0 + H1 * (b.floors - 1) + 0.1, T = 0.62, ov = 0.7, n = Math.max(3, Math.round(W / 2.9) | 1), s = (W - 0.6) / n, mid = (n - 1) / 2, shop = b.trade !== 'home';
  const sides: [number, number, number, number][] = [[0, 0, 0, W], [W / 2, -D / 2, Math.PI / 2, D], [-W / 2, -D / 2, -Math.PI / 2, D], [0, -D, Math.PI, W]];
  sides.forEach(([x, z, ry, len], si) => {
    k.push(x, 0, z, ry); const m = si === 0 ? n : Math.max(2, Math.round(len / 3)), q = (len - 0.6) / m, front = si === 0;
    for (let fl = 0; fl < b.floors; fl++) {
      const y0 = fl ? H0 + (fl - 1) * H1 : 0, y1 = H0 + fl * H1 + (fl === b.floors - 1 ? 0.1 : 0), wy = y0 + (fl ? 0.5 : 0.75), wh = fl ? 1.85 : 1.9, C = Array.from({ length: m }, (_, i) => -len / 2 + 0.3 + (i + 0.5) * q), hole = (c: number, i: number): Hole => front && i === mid ? { x0: c - 0.75, y0: fl ? y0 + 0.12 : 0, x1: c + 0.75, y1: fl ? y0 + 2.35 : 2.6 } : { x0: c - 0.55, y0: wy, x1: c + 0.55, y1: wy + wh };
      k.mat(L.plaster, b.wall, { weather: 5, vary: 0 }); wall(k, -len / 2, y0, len / 2, y1, C.map(hole), 0.18, 0.8, (_x, y) => 0.6 + 0.4 * Math.min(1, (y1 - y) / 0.7));
      C.forEach((c, i) => {
        if (front && i === mid) { k.push(c, fl ? y0 + 0.12 : 0, -0.04);
          if (!fl && shop) { room(o, b.trade, 1.4, 2.6, 2.4, r); k.mat(L.wood, b.wood); for (const e of [-1, 1]) { k.push(e * 0.72, 0, 0.02, e * -1.2); k.box(0.7, 2.5, 0.05, 0, 1.26, 0.3, { g: 'y' }); k.pop(); } }
          else if (fl) { o.gl.m.copy(k.m); windowUnit(k, o.gl, 1.5, 2.23, { rows: 4, curtain: 0xf0e6d2, glow: 0.24, sill: false }); } else for (const e of [-1, 1]) louvres(k, 0.74, 2.56, e * 0.375, 0.02, -0.05, b.wood);
          k.pop(); k.mat(L.plaster, b.trim, { weather: 3 }); const yy = fl ? y0 + 2.4 : 2.66; archivolt(k, c, yy, 0.84, 0.05, 0.14, 0.1); k.box(1.9, 0.1, 0.12, c, yy, 0.04, { b: 0.012 }); return; }
        k.push(c, wy, 0); o.gl.m.copy(k.m); const op = r(); tallWindow(o, b, 1.1, wh, op, fl > 0 || front, r); k.pop();
        if (front && fl && b.trade === 'hotel') { k.mat(L.plaster, b.trim, { weather: 4 }).box(2.2, 0.12, 0.85, c, y0 + 0.02, 0.42, { b: 0.02 }); railing(k, c - 1.05, c + 1.05, y0 + 0.08, 0.78, 0xf0ede2, 0.7); }
      });
      k.mat(L.plaster, b.trim, { weather: 4 }); if (fl < b.floors - 1) k.box(len + 0.1, 0.16, 0.14, 0, y1 - 0.02, 0.04, { b: 0.02 });
    }
    k.mat(L.stone, 0xe2d8c4, { weather: 7 }); if (front) for (const e of [-1, 1]) k.box((len - 1.7) / 2, 0.5, 0.16, e * (len + 1.7) / 4, 0.25, 0.03, { b: 0.02 }); else k.box(len + 0.12, 0.5, 0.16, 0, 0.25, 0.03, { b: 0.02 });
    k.mat(L.plaster, b.trim, { weather: 4 }); for (const e of [-1, 1]) { let i = 0; for (let y = 0.5; y < top - 0.4; y += 0.36, i++) k.box(i % 2 ? 0.5 : 0.34, 0.34, 0.05, e * (len / 2 - (i % 2 ? 0.25 : 0.17) + 0.02), y + 0.18, 0.012, { b: 0.012 }); }
    cornice(k, len + 0.1, top - 0.02, b.trim, 1.2);
    // hipped roof, one side at a time
    const S = Math.hypot(1, T), half = Math.min(W, D) / 2 + ov, tl = len + 2 * ov;
    tiledSlope(k, [-tl / 2, top + 0.06 - ov * T, ov], [1, 0, 0], [0, T / S, -1 / S], tl, half * S, { w: 0.27, ex: 0.34, colors: ROOF, keep: p => Math.abs(p[0]) < tl / 2 - (ov - p[2]) + 0.1 });
    k.mat(L.wood, 0xf0e8d6, { weather: 1 }); k.ao = 0.6; k.sheet(4, 1, (u, v) => [(-0.5 + u) * (len + 2 * ov * v), top - 0.02 - 0.02 * v, ov * v], { two: true }); k.ao = 1; k.mat(L.wood, 0xf4eee0, { weather: 2 }).box(tl, 0.16, 0.04, 0, top + 0.01 - ov * T + 0.32, ov, { b: 0.006 });
    k.pop();
  });
  const half = Math.min(W, D) / 2, ry = top + 0.16 + half * T, e = Math.abs(W - D) / 2, A: V3 = W > D ? [-e, ry, -D / 2] : [0, ry, -D / 2 - e], Z: V3 = W > D ? [e, ry, -D / 2] : [0, ry, -D / 2 + e]; ridge(k, A, Z, 0.15);
  for (const x of [-1, 1]) for (const z of [0, 1]) ridge(k, [x * (W / 2 + ov - 0.05), top + 0.14 - ov * T, z ? -D - ov + 0.05 : ov - 0.05], W > D ? (x < 0 ? A : Z) : (z ? A : Z), 0.12);
  // porch with columns and a balcony over the door
  const pw = shop && W > 11 ? s * 3 - 0.3 : 3.4, pd = 1.9, py = H0 - 0.35; k.mat(L.stone, 0xe9dfcb, { weather: 5 }); k.box(pw + 0.5, 0.16, pd + 0.4, 0, 0.0, pd / 2, { b: 0.03 }); k.mat(L.deco, b.wood, { weather: 1, vary: 0 }).box(pw + 0.1, 0.02, pd, 0, 0.09, pd / 2, { b: 0, uv: 'local' });
  const cn = pw > 5 ? 4 : 2; for (let i = 0; i < cn; i++) { const x = -pw / 2 + 0.2 + (i * (pw - 0.4)) / (cn - 1); k.mat(L.plaster, b.trim, { weather: 4 }).lathe([[0.001, 0.08], [0.24, 0.08], [0.24, 0.2], [0.19, 0.24], [0.165, 0.32], [0.15, py - 0.35], [0.19, py - 0.28], [0.24, py - 0.2], [0.24, py - 0.1], [0.001, py - 0.1]], 18, x, 0, pd - 0.25); }
  k.mat(L.plaster, b.trim, { weather: 4 }).box(pw + 0.2, 0.34, pd, 0, py + 0.05, pd / 2, { b: 0.025 }); k.box(pw + 0.4, 0.09, pd + 0.12, 0, py + 0.25, pd / 2, { b: 0.025 }); railing(k, -pw / 2 + 0.05, pw / 2 - 0.05, py + 0.28, pd - 0.08, b.trade === 'hotel' ? 0xf0ede2 : 0x2f3a36, pd - 0.1);
  f.push(0, 0, pd / 2); hangLamp(f, py - 0.1); f.pop();
  board(o, b, Math.min(pw, 5.2), 0.66, 0, py + 0.05, pd + 0.04); if (b.awning) for (const e2 of [-1, 1]) awning(f, s * 0.9 + 0.8, e2 * (W / 2 - s * 0.55 - 0.3), 2.95, 0.04, 1.2, 0.5, b.awning);
  for (const e2 of [-1, 1]) { potPlant(f, pl, e2 * (pw / 2 + 0.8), 0, 0.65, 1.1, 0xb5643c); }
}

/** `kind` decides how it is built; a plot of the old town knows its own. */
export function house(o: Out, b: Building, kind: Kind = kindOf(b.id)) {
  b = south(b); const ry = b.face === 's' ? 0 : Math.PI, r = rng(b.seed * 13 + 5), y = b.zone === 'green' ? 0.02 : KERB;
  o.k.push(b.x, y, b.z, ry); o.f.push(b.x, y, b.z, ry);
  if (kind === 'nhà ống') { tubes(o, b, TUBES[b.id] ?? [{ ...unitOf(b.seed, b.w), straight: b.id === '#straight' }], r); o.k.pop(); o.f.pop(); return; } if (kind !== 'old town') throw new Error(`${kind}: not built yet`);
  if (b.style === 'arcade') arcade(o, b, r); else if (b.style === 'hoian') shophouse(o, b, r); else if (b.style === 'modern') modern(o, b); else villa(o, b, r);
  if (b.id[0] !== '#' && (b.style === 'arcade' || b.style === 'hoian')) for (const s of [-1, 1]) sideWall(o, b, s, r);
  o.k.pop(); o.f.pop();
}
/** An end wall nobody has built against: shuttered windows, a string course and a creeper instead of bare plaster. */
function sideWall({ k }: Out, b: Building, s: number, r: () => number) {
  const wx = b.x + (b.face === 's' ? s : -s) * (b.w / 2 + 0.6), fz = b.face === 's' ? 1 : -1;
  if (BUILDINGS.some(o => o.id !== b.id && Math.abs(o.x - wx) < o.w / 2 && Math.abs(o.z - (fz * o.d) / 2 - (b.z - (fz * b.d) / 2)) < (o.d + b.d) / 2 - 1)) return;
  k.push(s * (b.w / 2 + 0.002), 0, -b.d / 2, (s * Math.PI) / 2); k.mat(L.stone, 0xe6d8c0, { weather: 7 }).box(b.d, 0.55, 0.1, 0, 0.27, 0.02, { b: 0.02 }); k.mat(L.plaster, b.trim, { weather: 5 });
  for (let fl = 1; fl < b.floors; fl++) { k.mat(L.plaster, b.trim, { weather: 5 }).box(b.d, 0.13, 0.1, 0, H0 + (fl - 1) * H1 + 0.05, 0.03, { b: 0.015 }); }
  for (let fl = 0; fl < b.floors; fl++) for (const e of [-1, 0, 1]) {
    if (!fl && e === 0) continue;
    const x = e * b.d * 0.29, y = fl ? H0 + (fl - 1) * H1 + 0.9 : 1.05, w = 0.98, h = fl ? 1.62 : 1.45; k.mat(L.plain, 0x1d1b18, { weather: 0 }).box(w, h, 0.02, x, y + h / 2, 0.006, { b: 0 });
    const open = r() < 0.35 ? 0.5 : 0; for (const q of [-1, 1]) if (open) louvres(k, w / 2, h, x + q * (w * 0.72), y, 0.03, b.wood); else louvres(k, w / 2 - 0.006, h, x + (q * w) / 4, y, 0.02, b.wood);
    k.mat(L.plaster, b.trim, { weather: 4, vary: 0.02 }); k.box(w + 0.3, 0.09, 0.17, x, y - 0.045, 0.06, { b: 0.015 }); k.box(w + 0.3, 0.13, 0.12, x, y + h + 0.07, 0.05, { b: 0.015 });
  }
  k.pop();
}
