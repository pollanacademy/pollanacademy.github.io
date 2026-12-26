/** What people have hung on, leaned against and strung between the houses. High quality only: near geometry, hidden with distance. */
import { ARCADE, BUILDINGS, KERB, type Building } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { GREEN, type Plants } from '../world/plants.ts';
import { at, plasticStool, pot, potPlant, silkLantern } from './bits.ts';
import { TUBES, kindOf, type Unit } from './tube.ts';
import { aircon, awning } from './house.ts';
import { south } from './south.ts';

const H0 = 3.6, H1 = 3.2, CLOTH = [0xf2ece0, 0xd9604f, 0x3b7fa0, 0xe9c25a, 0x7fae8a, 0xe9a8b0, 0x40566f, 0xf4f0e6], LANTERN = [0xd9402f, 0xf0b63a, 0x3f9a78, 0xe0723a, 0x3f7fb0, 0xd0496a];
type R = () => number;
const pick = <T>(r: R, a: readonly T[]) => a[Math.floor(r() * a.length)];

export function basket(k: Kit, x: number, y: number, z: number, r: number, h: number, c = 0xd0a970) {
  k.mat(L.thatch, c, { weather: 0, vary: 0.08 }).lathe([[0.001, 0], [r * 0.78, 0], [r * 0.98, h * 0.7], [r * 1.04, h * 0.94], [r * 1.04, h], [r * 0.94, h], [r * 0.9, h * 0.72], [0.001, h * 0.66]], 14, x, y, z);
}
export function crate(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, a: number, c = 0xc2a073) {
  k.push(x, y, z, a); k.mat(L.wood, c, { weather: 2, vary: 0.1 }); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { k.box(w, h / 3 - 0.02, 0.016, 0, (i + 0.5) * (h / 3), s * (d / 2), { b: 0 }); k.box(0.016, h / 3 - 0.02, d, s * (w / 2), (i + 0.5) * (h / 3), 0, { b: 0 }); } for (const e of [-1, 1]) k.box(0.03, h, 0.03, s * (w / 2 - 0.02), h / 2, e * (d / 2 - 0.02), { b: 0 }); } k.box(w, 0.02, d, 0, 0.02, 0, { b: 0 }); k.pop();
}
/** Heaped goods in a round or square container. */
export function heap(k: Kit, x: number, y: number, z: number, r: number, c: number, s: number, rnd: R, n = 14) {
  for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt(i / n) * r; k.mat(L.plain, c, { weather: 0, vary: 0.16, rough: 0.55 }).rock(s, s * 0.9, s, x + Math.cos(a) * q, y + (r - q) * 0.5 + rnd() * s * 0.3, z + Math.sin(a) * q, { det: 1, rough: 0.05, sq: 0 }); }
}
/** Conical palm-leaf hat. */
export function hat(k: Kit, x: number, y: number, z: number, s: number, rx = 0, rz = 0) {
  k.push(x, y, z, 0, rx, rz); k.mat(L.thatch, 0xf0dcaa, { weather: 0, vary: 0.05 }).lathe([[0.21 * s, 0], [0.105 * s, 0.075 * s], [0.004, 0.15 * s]], 18); k.lathe([[0.004, 0.142 * s], [0.2 * s, 0.002]], 18); k.pop();
}
const jar = (k: Kit, x: number, y: number, z: number, s: number, c: number) => k.mat(L.tile, c, { weather: 3, vary: 0.05, rough: 0.5 }).lathe([[0.001, 0], [0.13 * s, 0], [0.24 * s, 0.2 * s], [0.25 * s, 0.36 * s], [0.15 * s, 0.52 * s], [0.18 * s, 0.57 * s], [0.13 * s, 0.57 * s], [0.12 * s, 0.4 * s], [0.001, 0.36 * s]], 18, x, y, z);
function hanging(k: Kit, x: number, y: number, z: number, w: number, h: number, c: number, r: R) {
  const p = r() * 9; k.mat(L.plain, c, { weather: 0, vary: 0.05 }).sheet(5, 5, (u, v) => [x + (u - 0.5) * w * (1 - 0.06 * v), y - v * h, z + Math.sin(u * 9 + p) * 0.022 * (0.4 + v) + 0.03 * v * Math.sin(v * 4 + p)], { two: true });
}
function shirt(k: Kit, x: number, y: number, z: number, c: number, r: R) {
  const p = r() * 9, w = 0.24; k.mat(L.plain, c, { weather: 0, vary: 0.05 }); k.sheet(4, 5, (u, v) => [x + (u - 0.5) * 2 * w * (0.92 + 0.12 * v), y - 0.62 * v - 0.05 * Math.abs(u - 0.5), z + 0.025 * Math.sin(u * 8 + p + v * 2)], { two: true });
  for (const s of [-1, 1]) k.sheet(2, 3, (u, v) => [x + s * (w * 0.9 + v * 0.17) + (u - 0.5) * 0.02, y - 0.02 - u * 0.17 - v * 0.2, z + 0.02 * Math.sin(v * 5 + p)], { two: true });
}
const cable = (k: Kit, a: V3, b: V3, sag: number, r = 0.011) => k.tube(Array.from({ length: 11 }, (_, i): V3 => { const t = i / 10; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; }), r, 4);

/** Leaves over a patch of wall in the kit's frame, thinning out to a ragged edge. */
function creeper(k: Kit, pl: Plants, x: number, w: number, h: number, r: R, bloom = 0) {
  const n = Math.round(w * h * 190), o: V3 = at(k, 0, 0, 0), q: V3 = at(k, 0, 0, 1), nn: V3 = [q[0] - o[0], 0, q[2] - o[2]], stems = 5 + Math.round(w * 2), S = Array.from({ length: stems }, () => ({ x: (r() - 0.5) * w * 0.5, l: (r() - 0.5) * w * 0.9, h: h * (0.45 + 0.6 * r()), p: r() * 9 }));
  k.mat(L.bark, 0x8a7458, { weather: 0 }); for (const s of S.slice(0, 5)) k.tube(Array.from({ length: 7 }, (_, i): V3 => { const t = i / 6; return [x + s.x + s.l * t * t + Math.sin(t * 5 + s.p) * 0.06, s.h * t, 0.03]; }), t => 0.022 * (1 - 0.8 * t), 5);
  const spot = (): V3 => { const s = pick(r, S), t = Math.pow(r(), 0.8), b = 0.16 + 0.22 * Math.sin(Math.PI * Math.min(1, t * 1.05)); return [x + s.x + s.l * t * t + Math.sin(t * 5 + s.p) * 0.06 + (r() - 0.5) * 2 * b, Math.max(0.05, s.h * t + (r() - 0.5) * 0.3), 0]; };
  pl.climber(n, 0, () => { const p = spot(); return { p: at(k, p[0], p[1], 0.03), n: nn }; }, [GREEN.mid, GREEN.deep, 0x5f9040, 0x7fa848], [0], 0.092);
  if (bloom) for (let i = Math.round(n * 0.3); i--;) { const p = spot(); pl.flower(at(k, p[0], p[1], 0.14 + 0.12 * r()), [nn[0] + (r() - 0.5) * 0.8, 0.2 + r() * 0.6, nn[2] + (r() - 0.5) * 0.8], 0.04, 3, bloom, 0xf6f0d8, { cup: 0.7, sway: 0.05, wide: 1.15, eyeR: 0.13 }); }
}
/** Washing line on two brackets. */
function washing(k: Kit, x0: number, x1: number, y: number, z: number, r: R) {
  k.mat(L.metal, 0x6a6e6a, { weather: 3 }); for (const x of [x0, x1]) { k.beam([x, y, 0], [x, y, z + 0.06], 0.025, 0.025, { b: 0 }); k.beam([x, y - 0.3, 0], [x, y, z * 0.7], 0.02, 0.02, { b: 0 }); }
  k.mat(L.plain, 0xe8e2d2, { weather: 0 }); cable(k, [x0, y, z], [x1, y, z], 0.05, 0.006);
  for (let x = x0 + 0.3; x < x1 - 0.28;) { const c = pick(r, CLOTH); if (r() < 0.45) { shirt(k, x, y - 0.02, z, c, r); x += 0.62; } else { const w = 0.34 + r() * 0.45; hanging(k, x + w / 2 - 0.2, y - 0.02, z, w, 0.45 + r() * 0.55, c, r); x += w + 0.1; } }
}
/** Electricity meters with their tangle of wires. */
function meters(k: Kit, x: number, y: number, n: number, top: number, r: R) {
  for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * 0.27; k.mat(L.plain, 0xb9bcb2, { weather: 3 }).box(0.22, 0.34, 0.14, a, y, 0.09, { b: 0.015 }); k.mat(L.plain, 0x2a3230, { weather: 0, rough: 0.25 }).box(0.13, 0.1, 0.01, a, y + 0.06, 0.163, { b: 0 }); k.mat(L.plain, 0x1f1f1d, { weather: 0 }).tube([[a, y + 0.16, 0.08], [a + (r() - 0.5) * 0.16, y + 0.5, 0.06], [x + (r() - 0.5) * 0.06, y + 0.95, 0.045], [x + (r() - 0.5) * 0.05, top, 0.045]], 0.011, 4); }
}
function plantsAlong(f: Kit, pl: Plants, x0: number, x1: number, r: R, y = 0) {
  for (let x = x0; x < x1; x += 0.42 + r() * 0.5) { const s = 0.42 + r() * 0.36; if (r() < 0.75) potPlant(f, pl, x, y, 0.24 + r() * 0.05, s, pick(r, [0xb5643c, 0x4f7a86, 0xd9cbb0, 0x8a4a34, 0x5f7f58]), Math.floor(r() * 4)); else { f.push(x, y, 0.24); pot(f, 0.2 * s, 0.3 * s, 0xb5643c); f.pop(); } }
}
const exposed = (b: Building, s: number) => { const wx = b.x + (b.face === 's' ? s : -s) * (b.w / 2 + 0.6), fz = b.face === 's' ? 1 : -1; return !BUILDINGS.some(o => o.id !== b.id && Math.abs(o.x - wx) < o.w / 2 && Math.abs(o.z - (fz * o.d) / 2 - (b.z - (fz * b.d) / 2)) < (o.d + b.d) / 2 - 1); };

function side(f: Kit, pl: Plants, b: Building, s: number, r: R) {
  const D = b.d, top = H0 + H1 * (b.floors - 1); f.push(s * (b.w / 2 + 0.03), 0, -D / 2, (s * Math.PI) / 2);
  const col = pick(r, [0x3b7f8f, 0xc9503a, 0x3f7a55, 0xe0a33a]); for (const e of [-1, 1]) if (r() < 0.75) awning(f, 1.3, e * D * 0.29, 2.92, 0.05, 0.62, 0.3, col);
  const e = r() < 0.5 ? -1 : 1; if (b.floors > 1) { washing(f, e * D * 0.15 - 1.1, e * D * 0.15 + 1.3, H0 + 0.72, 0.62, r); aircon(f, -e * D * 0.15, H0 + 0.62, 0.02); f.mat(L.plain, 0xe6e2d4, { weather: 3 }).tube([[-e * D * 0.15 + 0.3, H0 + 0.5, 0.12], [-e * D * 0.15 + 0.42, H0 + 0.1, 0.05], [-e * D * 0.15 + 0.42, 0.4, 0.05]], 0.022, 6); }
  f.mat(L.metal, 0x7f857e, { weather: 3 }).cyl([-e * D * 0.45, 0.1, 0.09], [-e * D * 0.45, top - 0.1, 0.09], 0.045, 0.045, 8, false); for (let y = 0.6; y < top; y += 1.5) f.box(0.13, 0.04, 0.08, -e * D * 0.45, y, 0.05, { b: 0 });
  meters(f, 0, 1.75, 2 + Math.floor(r() * 2), top - 0.3, r); creeper(f, pl, e * D * 0.44, 1.3, top * 0.82, r, r() < 0.6 ? pick(r, [0xd9307a, 0xe8603a, 0xe0559a]) : 0);
  plantsAlong(f, pl, -D * 0.4, -0.75, r); plantsAlong(f, pl, 0.75, D * 0.38, r); f.pop();
}
function back(f: Kit, pl: Plants, b: Building, r: R) {
  const W = b.w, top = H0 + H1 * (b.floors - 1); f.push(0, 0, -b.d - 0.02, Math.PI);
  awning(f, W * 0.36, W * 0.25, 2.5, 0.05, 0.8, 0.34, pick(r, [0x3b7f8f, 0xc9503a, 0x3f7a55, 0xe0a33a])); meters(f, -0.05, 1.8, 2, top - 0.4, r); if (b.floors > 1) washing(f, -W * 0.42, W * 0.02, H0 + 0.7, 0.68, r);
  for (let fl = 1; fl < b.floors; fl++) aircon(f, W * 0.02 + (fl % 2) * 0.3, H0 + (fl - 1) * H1 + 1.5, 0.02); creeper(f, pl, -W * 0.44, 1.2, top * 0.7, r, r() < 0.5 ? 0xd9307a : 0); plantsAlong(f, pl, -W * 0.38, -0.5, r); plantsAlong(f, pl, 0.5, W * 0.36, r);
  crate(f, W * 0.4, 0, 0.3, 0.5, 0.32, 0.36, 0.1); crate(f, W * 0.41, 0.32, 0.29, 0.46, 0.3, 0.34, -0.15, 0xa98a62); basket(f, W * 0.31, 0, 0.27, 0.19, 0.3); f.pop();
}
/** Pictures, scrolls and a laden shelf on the side walls of an open shop, w wide and d deep. */
function shopWalls(f: Kit, w: number, d: number, r: R) {
  const G = { weather: 0, glow: 0.17 }; for (const s of [-1, 1]) {
    f.push(s * (w / 2 - 0.02), 0, -d / 2, (-s * Math.PI) / 2); f.mat(L.wood, 0x8a6242, G).box(d - 0.5, 0.035, 0.22, 0, 1.36, 0.12, { b: 0 });
    for (let x = -d / 2 + 0.36; x < d / 2 - 0.34;) { const q = 0.6 + r() * 0.7; f.mat(L.tile, pick(r, [0xb5643c, 0x4f7a86, 0xd9c7a2, 0x6f7f5a, 0xe9e0cf]), G).lathe([[0.001, 0], [0.05 * q, 0], [0.095 * q, 0.09 * q], [0.085 * q, 0.19 * q], [0.04 * q, 0.25 * q], [0.055 * q, 0.28 * q], [0.001, 0.27 * q]], 10, x, 1.38, 0.12); x += 0.2 * q + 0.05; }
    for (const x of [-0.55, 0.1, 0.72]) { const pw = 0.3 + r() * 0.2, ph = 0.4 + r() * 0.24, y = 2.12 + r() * 0.12, c = pick(r, [0xd9604f, 0x3b7fa0, 0xe0b04a, 0x5f8f6a, 0x7a4a5a]); f.mat(L.wood, 0x4a2f20, G).box(pw + 0.07, ph + 0.07, 0.03, x, y, 0.02, { b: 0.006 }); f.mat(L.plain, 0xf0e6d0, G).box(pw, ph, 0.01, x, y, 0.036, { b: 0 }); f.mat(L.plain, c, G); f.push(x, y + ph * 0.1, 0.044, 0, Math.PI / 2); f.lathe([[0.001, 0.004], [pw * 0.26, 0.003], [pw * 0.27, 0]], 16); f.pop(); f.mat(L.plain, 0x4f6a52, G).box(pw * 0.8, ph * 0.18, 0.006, x, y - ph * 0.3, 0.042, { b: 0 }); }
    f.pop();
  }
}
/** Goods set out against the shopfront and hung under its canopy, `z` metres in front of the house line. */
function goods(f: Kit, pl: Plants, b: Building, r: R, z: number, w: number) {
  const x = (i: number, n: number) => -w / 2 + ((i + 0.5) * w) / n, end = (s: number, d = 0.26) => s * (w / 2 - d);
  switch (b.trade) {
    case 'lanterns': for (const s of [-1, 1]) { basket(f, end(s), 0, z, 0.2, 0.42); for (let i = 0; i < 6; i++) f.mat(L.plain, pick(r, LANTERN), { weather: 0, glow: 0.06 }).cyl([end(s) + (r() - 0.5) * 0.12, 0.25, z + (r() - 0.5) * 0.1], [end(s) + (r() - 0.5) * 0.3, 0.75 + r() * 0.2, z + (r() - 0.5) * 0.12], 0.022, 0.022, 6); }
      for (let i = 0; i < 9; i++) silkLantern(f, x(i, 9) + (r() - 0.5) * 0.2, 2.42 + (i % 3) * 0.22, 0.42 + (i % 2) * 0.3, 0.1 + r() * 0.07, pick(r, LANTERN), 0.5, 3.15); break;
    case 'tailor': case 'clothes': for (let i = 0; i < 5; i++) hanging(f, x(i, 5), 2.86, 0.55, 0.42, 0.62 + r() * 0.3, pick(r, [0xc9303f, 0x2f7f94, 0xe6b84a, 0x3f8a6a, 0x7a3b6a, 0xe58a5a]), r); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) f.mat(L.plain, pick(r, CLOTH), { weather: 0 }).cyl([end(s, 0.16 + (i % 3) * 0.13), 0, z + (i > 2 ? 0.1 : 0)], [end(s, 0.16 + (i % 3) * 0.13) + 0.02, 0.95 + r() * 0.2, z - 0.06], 0.055, 0.055, 9); for (let i = 0; i < 4; i++) hat(f, end(-1, 0.75), 0.5 + i * 0.03, z, 1); f.mat(L.wood, 0x9a7048, { weather: 1 }).box(0.42, 0.5, 0.34, end(-1, 0.75), 0.25, z, { b: 0.01 }); break;
    case 'tea': for (let i = 0; i < 3; i++) { basket(f, end(-1, 0.26 + i * 0.46), 0, z, 0.2, 0.3, 0xc99c62); heap(f, end(-1, 0.26 + i * 0.46), 0.2, z, 0.17, [0x4f5a2a, 0x8a6a3a, 0xb0a060][i], 0.035, r, 26); } for (const s of [0, 1]) jar(f, end(1, 0.28 + s * 0.52), 0, z, 0.9 - s * 0.2, [0x6b4030, 0x3f6a6a][s]); break;
    case 'pottery': for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { jar(f, end(s, 0.24 + i * 0.4), 0, z, 0.95 - i * 0.13, pick(r, [0xb5643c, 0x8a4a34, 0x4f7a86, 0xd9c7a2])); if (i > 1) jar(f, end(s, 0.24 + i * 0.4), 0.3, z - 0.02, 0.45, 0xd0a070); } break;
    case 'books': for (const s of [-1, 1]) { crate(f, end(s, 0.36), 0, z, 0.6, 0.34, 0.36, 0); crate(f, end(s, 0.36), 0.36, z - 0.03, 0.56, 0.3, 0.34, 0.06); for (const y of [0.1, 0.44]) for (let i = 0; i < 10; i++) f.mat(L.plain, pick(r, [0x8a3b32, 0x35566f, 0x3f6b4d, 0xd9c79b, 0x5a4636, 0xc48a3f]), { weather: 0 }).box(0.04, 0.26 + r() * 0.05, 0.22, end(s, 0.36) - 0.24 + i * 0.053, y + 0.14, z, { b: 0 }); } break;
    case 'flowers': for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const px = end(s, 0.22 + i * 0.36), c = pick(r, [0xe58aa0, 0xf0cf5a, 0xf4f0e6, 0xd0496a, 0xb58ad0, 0xe8803f]), hgt = 0.3 + (i % 2) * 0.12; f.mat(L.metal, 0xb9c2bd, { metal: 0.5, weather: 1 }).lathe([[0.001, 0], [0.1, 0], [0.14, hgt], [0.12, hgt], [0.001, hgt - 0.05]], 12, px, 0, z); const p = at(f, px, hgt, z); pl.bushy(p[0], p[2], 0.15, 0.3, 40, [GREEN.mid, GREEN.fresh], 0.085, p[1]); for (let j = 0; j < 12; j++) { const a = j * 2.4, q = Math.sqrt(j / 12) * 0.17; pl.rose([p[0] + Math.cos(a) * q, p[1] + 0.34 - q * 0.6 + r() * 0.06, p[2] + Math.sin(a) * q], [Math.cos(a) * q * 3, 1, Math.sin(a) * q * 3], 0.05, c, 0.05); } } break;
    case 'bakery': case 'icecream': for (const s of [-1, 1]) { f.mat(L.wood, 0xa9804f, { weather: 1 }).box(0.62, 0.62, 0.36, end(s, 0.36), 0.31, z, { b: 0.012 }); for (const q of [-0.15, 0.15]) { basket(f, end(s, 0.36) + q, 0.62, z, 0.14, 0.09); for (let i = 0; i < 6; i++) f.mat(L.plain, pick(r, [0xc98a45, 0xd9a05a, 0xb5753a]), { weather: 0 }).rock(0.1, 0.035, 0.035, end(s, 0.36) + q, 0.7 + i * 0.012, z - 0.08 + i * 0.03, { det: 1, rough: 0.08, sq: 0 }); } } break;
    case 'seafood': for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { f.mat(L.plain, 0x3f8fa8, { weather: 1 }).lathe([[0.001, 0], [0.18, 0], [0.24, 0.24], [0.22, 0.24], [0.001, 0.12]], 14, end(s, 0.3 + i * 0.52), 0, z); heap(f, end(s, 0.3 + i * 0.52), 0.13, z, 0.17, [0xd98a78, 0xaab8be][i], 0.05, r); } break;
    case 'noodles': case 'cafe': for (const s of [-1, 1]) { potPlant(f, pl, end(s), 0, z, 0.8, 0xb5643c, s < 0 ? 0 : 1); for (let i = 0; i < 4; i++) f.mat(L.plain, [0xc9402f, 0x3b6f94][s > 0 ? 1 : 0], { weather: 0 }).lathe([[0.1, 0], [0.13, 0], [0.105, 0.24], [0.13, 0.26], [0.001, 0.265]], 10, end(s, 0.72), i * 0.075, z); } break;
    case 'bikes': for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { f.push(end(s, 0.4 + i * 0.12), 0.32, z - i * 0.06, 0, -0.15); f.mat(L.plain, 0x1d1c1a, { weather: 0 }).tube(Array.from({ length: 21 }, (_, j): V3 => { const a = (j / 20) * 6.2832; return [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0]; }), 0.018, 6); f.pop(); } break;
    default: plantsAlong(f, pl, -w / 2 + 0.2, -0.85, r); plantsAlong(f, pl, 0.85, w / 2 - 0.1, r);
  }
}
/** What a shop of today sets out under its awning, `w` wide, z = 0 at the shop front. Stays against the walls: people walk here. */
/** Pork ribs over charcoal, the smell of every cơm tấm. */
function ribs(f: Kit, x: number, z: number) {
  f.push(x, 0, z, 0.1); f.mat(L.metal, 0x7a7f80, { metal: 0.5, weather: 3 }); for (const a of [-0.36, 0.36]) for (const b of [-0.13, 0.13]) f.box(0.025, 0.5, 0.025, a, 0.25, b, { b: 0 }); for (const s of [-1, 1]) f.box(0.8, 0.14, 0.02, 0, 0.56, s * 0.17, { b: 0 }).box(0.02, 0.14, 0.34, s * 0.4, 0.56, 0, { b: 0 }); f.box(0.8, 0.02, 0.34, 0, 0.5, 0, { b: 0 });
  for (let i = 0; i < 24; i++) f.mat(L.plain, i % 3 ? 0xff5a1c : 0x2a2422, { weather: 0, glow: i % 3 ? 0.8 : 0 }).rock(0.05, 0.03, 0.05, -0.34 + (i % 8) * 0.097, 0.54, -0.1 + Math.floor(i / 8) * 0.1, { det: 0, rough: 0.2, sq: 0 }); f.mat(L.metal, 0x9a9fa0, { metal: 0.6, weather: 0 }); for (let i = 0; i < 11; i++) f.box(0.008, 0.008, 0.38, -0.36 + i * 0.072, 0.635, 0, { b: 0 });
  for (let i = 0; i < 4; i++) { const q = -0.27 + i * 0.18; f.mat(L.plain, i % 2 ? 0xa8481c : 0xbd5a22, { weather: 0, vary: 0.05 }).rock(0.075, 0.018, 0.12, q, 0.655, 0.01, { det: 1, rough: 0.12, sq: 0.3, ry: 0.2 }); f.mat(L.plain, 0x5a2410, { weather: 0 }); for (const d of [-0.05, 0, 0.05]) f.box(0.11, 0.006, 0.01, q, 0.673, d, { b: 0 }); f.mat(L.plain, 0xf0e4cc, { weather: 0 }).cyl([q, 0.655, 0.11], [q + 0.015, 0.655, 0.175], 0.011, 0.013, 6); }
  f.pop();
}
export function pavement(f: Kit, pl: Plants, u: Unit, w: number, r: R) {
  const e = w / 2 - 0.34, C = [0xc9402f, 0x2f6fb0, 0x2f8f6a, 0xf0b63a, 0xe85a92, 0xf4f0e6];
  const kumquat = (x: number, z: number) => { f.push(x, 0, z); f.mat(L.metal, pick(r, [0xe9e6dc, 0x3f7fb0, 0xc9503a]), { metal: 0.3, weather: 4 }).lathe([[0.001, 0], [0.16, 0], [0.16, 0.34], [0.14, 0.34], [0.001, 0.3]], 14); f.mat(L.bark, 0x7a6248, { weather: 0 }).cyl([0, 0.3, 0], [0, 0.62, 0], 0.018, 0.014, 6, false); f.pop(); const p = at(f, x, 0.5, z); pl.bushy(p[0], p[2], 0.25, 0.62, 150, [GREEN.deep, GREEN.mid, 0x5a8f34], 0.075, p[1]); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 0.17 + 0.1 * Math.sin(i * 1.7); f.mat(L.plain, 0xf0932a, { weather: 0, rough: 0.6 }).rock(0.026, 0.026, 0.026, x + Math.cos(a) * q, 0.62 + (i % 6) * 0.085, z + Math.sin(a) * q, { det: 0, rough: 0, sq: 0 }); } };
  if (u.trade === 'minimart' && !u.glass) {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const c = pick(r, C); for (let j = 0; j < 9; j++) { const x = s * e + (i - 1.5) * 0.15, y = 2.1 - j * 0.185, z = 0.42 + (j % 2) * 0.02; f.mat(L.plain, c, { weather: 0, vary: 0.05, rough: 0.6 }).rock(0.062, 0.085, 0.022, x, y, z, { det: f.detail > 0.9 ? 1 : 0, rough: 0, sq: 0.6 }); f.mat(L.plain, c === 0xf4f0e6 ? 0xc9402f : 0xf6f2e6, { weather: 0 }).box(0.09, 0.05, 0.006, x, y + 0.01, z + 0.021, { b: 0 }); } }
    for (const s of [-1, 1]) { f.mat(L.plain, 0xf0ece2, { weather: 1 }).box(0.6, 0.38, 0.4, s * (e - 0.02), 0.2, 0.46, { b: 0.01 }); for (let i = 0; i < 6; i++) f.mat(L.plain, pick(r, C), { weather: 0 }).lathe([[0.001, 0], [0.034, 0], [0.036, 0.15], [0.014, 0.2], [0.014, 0.23], [0.001, 0.23]], 8, s * e - 0.22 + i * 0.088, 0.39, 0.46); }
    for (let i = 0; i < 3; i++) { f.mat(L.thatch, 0xe9dcb8, { weather: 0 }).rock(0.2, 0.15, 0.15, e - 0.66, 0.1 + i * 0.17, 0.4, { det: f.detail > 0.9 ? 2 : 1, rough: 0.08, sq: 0.4 }); } plasticStool(f, -e + 0.62, 0.55, C[1]);
    for (let i = 0; i < 2; i++) f.mat(L.plain, 0x6fb4e4, { weather: 0, vary: 0.02, rough: 0.3 }).lathe([[0.001, 0], [0.13, 0.01], [0.135, 0.1], [0.125, 0.12], [0.135, 0.14], [0.135, 0.24], [0.125, 0.26], [0.135, 0.28], [0.13, 0.36], [0.04, 0.43], [0.035, 0.48]], 12, -e + 0.02 + i * 0.3, 0, 0.86).mat(L.plain, 0x1f5fae, { weather: 0 }).lathe([[0.042, 0.46], [0.042, 0.5], [0.001, 0.505]], 8, -e + 0.02 + i * 0.3, 0, 0.86); // drinking water
  } else if (u.trade === 'minimart') { kumquat(-e, 0.42); kumquat(e, 0.42); f.push(e - 0.62, 0, 0.36); f.mat(L.plain, 0x2f8f6a, { weather: 0 }).box(0.32, 0.9, 0.3, 0, 0.45, 0, { b: 0.012 }); f.pop(); }
  else if (u.trade === 'clothes') { for (const s of [-1, 1]) { f.mat(L.metal, 0xc9cdcc, { metal: 0.7, weather: 0 }); f.cyl([s * e - 0.36, 1.5, 0.5], [s * e + 0.3, 1.5, 0.5], 0.014, 0.014, 6, false); for (const q of [-0.34, 0.28]) f.cyl([s * e + q, 0, 0.5], [s * e + q, 1.5, 0.5], 0.014, 0.014, 6, false); for (let i = 0; i < 5; i++) shirt(f, s * e - 0.28 + i * 0.13, 1.47, 0.42 + i * 0.045, pick(r, CLOTH), r); } kumquat(e - 0.75, 0.4); }
  else if (u.trade === 'bikes') {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { f.push(s * e, 1.05 + i * 0.27, 0.34, 0, 0.12); f.mat(L.plain, 0x1d1c1a, { weather: 0 }).tube(Array.from({ length: 17 }, (_, j): V3 => { const a = (j / 16) * 6.2832; return [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0]; }), 0.028, 6); f.pop(); }
    f.mat(L.metal, 0xc8372c, { metal: 0.3, weather: 1 }).box(0.55, 0.62, 0.34, e - 0.05, 0.33, 0.42, { b: 0.015 }); f.mat(L.metal, 0x2a2c2e, { metal: 0.4, weather: 1 }); for (let i = 0; i < 3; i++) f.box(0.5, 0.012, 0.01, e - 0.05, 0.18 + i * 0.16, 0.595, { b: 0 }); f.mat(L.plain, 0x2f6fb0, { weather: 1 }).lathe([[0.001, 0], [0.2, 0], [0.26, 0.16], [0.24, 0.16], [0.001, 0.1]], 14, -e + 0.1, 0, 0.62); plasticStool(f, -e + 0.62, 0.6, C[0]);
  } else { // the kitchen stands at the front: a steel counter with its glass case and two steaming pots
    const s = r() < 0.5 ? -1 : 1, x = s * (w / 2 - 0.72); f.mat(L.metal, 0xd3d8d7, { metal: 0.75, weather: 1, rough: 0.7 }); f.box(1.3, 0.8, 0.55, x, 0.42, 0.42, { b: 0.012 }); f.box(1.36, 0.03, 0.6, x, 0.84, 0.42, { b: 0 }); for (const q of [-0.62, 0.02]) f.box(0.025, 0.55, 0.025, x + q, 1.12, 0.66, { b: 0 }); f.box(0.68, 0.025, 0.34, x - 0.3, 1.4, 0.52, { b: 0 }); f.box(0.62, 0.015, 0.3, x - 0.3, 1.12, 0.52, { b: 0 });
    for (let i = 0; i < 8; i++) f.mat(L.plain, pick(r, [0xd9a07a, 0xf0e0c0, 0x7faa4a, 0xc9503a, 0xf2ead8]), { weather: 0 }).rock(0.06, 0.035, 0.07, x - 0.54 + (i % 4) * 0.155, 0.89 + Math.floor(i / 4) * 0.27, 0.52, { det: 1, rough: 0.12, sq: 0 });
    for (const q of [0.24, 0.52]) f.mat(L.metal, 0xc6cccb, { metal: 0.85, weather: 0, rough: 0.5 }).lathe([[0.001, 0.86], [0.13, 0.86], [0.135, 1.16], [0.145, 1.17], [0.1, 1.2], [0.001, 1.23]], 16, x + q, 0, 0.44); f.mat(L.plain, 0x2f6fb0, { weather: 0 }); for (let i = 0; i < 6; i++) { f.mat(L.plain, C[i < 3 ? 0 : 1], { weather: 0 }).lathe([[0.1, 0], [0.135, 0], [0.11, 0.24], [0.135, 0.26], [0.001, 0.265]], 10, -s * (e + 0.05 - (i > 2 ? 0.3 : 0)), (i % 3) * 0.075, 0.4); }
    if (u.sign?.[1].includes('CƠM TẤM')) ribs(f, -s * (e - 0.5), 1.72);
  }
}
export function fronts(Z: Record<string, { f: Kit; pl: Plants }>) {
  const r = rng(2024);
  for (const b of BUILDINGS.map(south)) {
    const { f, pl } = Z[b.zone], sgn = b.face === 's' ? 1 : -1, y = b.zone === 'green' ? 0.02 : KERB, top = H0 + H1 * (b.floors - 1); f.push(b.x, y, b.z, sgn > 0 ? 0 : Math.PI);
    if (kindOf(b.id) === 'nhà ống') { for (const u of TUBES[b.id]) { f.push((u.x0 + u.x1) / 2, 0, -ARCADE); pavement(f, pl, u, u.x1 - u.x0 - 0.3, r); f.pop(); } f.pop(); continue; }
    if (b.style === 'arcade' || b.style === 'hoian') { for (const s of [-1, 1]) if (exposed(b, s)) side(f, pl, b, s, r); back(f, pl, b, r); if (b.style === 'hoian') { goods(f, pl, b, r, 0.24, b.w - 0.3); f.push(0, 0, -0.12); shopWalls(f, b.w - 0.8, 2.5, r); f.pop(); } else { f.push(0, 0, -ARCADE); goods(f, pl, b, r, 0.26, b.w - 0.8); f.pop(); } } else if (b.style === 'modern') { back(f, pl, b, r); for (let i = 0; i < 3; i++) { crate(f, -b.w / 2 + 0.75 + i * 0.62, 0.12, 0.27, 0.56, 0.3, 0.36, 0, 0xb5553f); heap(f, -b.w / 2 + 0.75 + i * 0.62, 0.36, 0.27, 0.2, [0xe8913a, 0x8fb54a, 0xd9c03f][i], 0.058, r); } }
    // wires stapled along the front, sagging between their brackets
    if (b.style !== 'villa') { const yy = b.style === 'hoian' ? H0 + 2.62 : H0 + 0.02; for (let j = 0; j < 3; j++) { f.mat(L.plain, j ? 0x1d1d1b : 0x3a3a36, { weather: 0 }); const n = 2; for (let i = 0; i < n; i++) cable(f, [-b.w / 2 + (i * b.w) / n, yy + j * 0.035, 0.12 + j * 0.02], [-b.w / 2 + ((i + 1) * b.w) / n, yy + j * 0.035, 0.12 + j * 0.02], 0.05 + 0.05 * r(), 0.01); } if (r() < 0.6) { const x = (r() - 0.5) * b.w * 0.1; f.mat(L.plain, 0xb9bcb2, { weather: 3 }).box(0.26, 0.2, 0.12, x, yy - 0.12, 0.08, { b: 0.01 }); } }
    f.pop(); void top;
  }
  // bundles of cable crossing the two shopping streets
  for (const [z, x0, x1, n] of [['west', -29, -58, 5], ['east', 27, 57, 4]] as const) for (let i = 0; i < n; i++) { const { f } = Z[z], x = x0 + ((x1 - x0) * (i + 0.35)) / n, y0 = 5.95 + (i % 2) * 0.2, bz = z === 'west' ? -88.5 : -88.2, by = z === 'west' ? 5.95 : 3.7; for (let j = 0; j < 4; j++) { f.mat(L.plain, 0x1d1d1b, { weather: 0 }); cable(f, [x + j * 0.06, y0 + j * 0.05, -95.5], [x + 1.4 - j * 0.35, by + j * 0.05, bz], 0.35 + j * 0.09, 0.011); } }
}
