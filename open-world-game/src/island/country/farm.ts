/** Farmhouses of the south with everything in their yards. Frame of a farm: the road runs along z = 0 in front, the house stands behind it (-z). */
import { rng } from '../../core/noise.ts';
import { bananaPlant, blooms, plasticStool, potPlant } from '../../town/bits.ts';
import { L } from '../../world/bake.ts';
import { gable, ridge, tiledSlope, wall, wallBox, type Hole } from '../../world/joinery.ts';
import type { Kit, V3 } from '../../world/kit.ts';
import { Plants } from '../../world/plants.ts';
import type { Collider } from '../../core/collide.ts';
import type { Signs } from '../../town/signs.ts';
import { today, tubeHouse } from './village.ts';
import { SKIRT, YARD, spot, within, type Farm, type FarmKind } from './place.ts';

/** `near`: 0 seen from close by, 1 from across a field, 2 a shape in the distance. */
export interface Out { k: Kit; /** small things, joined to `k` when built */ f: Kit; gl: Kit; pl: Plants; sg: Signs; near: 0 | 1 | 2; /** leaves are moved here when built */ top?: V3; /** for the smaller quality levels */ phone?: boolean }
const BAMBOO = [[-8.5, -27.6, 1.05], [3.2, -28.2, 0.95], [9.8, -27.6, 0.9]] as const;
/** Front line of a tube house. */
const TUBE = -12.2;
const ZF = -14.2, D = 6.8, ZB = ZF - D, W = 10.4, EY = 2.95, FLOOR = 0.42, HIEN = 2.3, flat = { b: 0 };
const pick = <T>(r: () => number, l: readonly T[]) => l[Math.floor(r() * l.length)];
const LIME = [0xe9c46a, 0xa9cdb4, 0x9fc6d6, 0xf0e2bd, 0xe5b08c, 0xc9d9a0], PAINT = [0x2f7f7a, 0x3a6ea5, 0x4f8a5b, 0x7d5233, 0xb8503a], CLAY = [0xa9502f, 0x9c4a2d, 0xb65f3a, 0x8d4630, 0xa35a40, 0x7c4234];

/** Ribbed sheet metal laid from eave to ridge; O bottom left, U along the eave, V up the slope. */
export function tinSlope(k: Kit, O: V3, U: V3, V: V3, w: number, len: number, color: number, rust: number, near: number) {
  const N: V3 = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], P = (u: number, v: number, n: number): V3 => [O[0] + U[0] * u + V[0] * v + N[0] * n, O[1] + U[1] * u + V[1] * v + N[1] * n, O[2] + U[2] * u + V[2] * v + N[2] * n];
  const n = Math.round(w / 0.9);
  for (let i = 0; i < n; i++) { // one sheet of the roof after another, each a little different
    const a = (w * i) / n, b = (w * (i + 1)) / n + (near < 2 ? 0.04 : 0), old = k.rnd() < rust, lift = near < 2 ? (i % 2) * 0.006 : 0; k.mat(L.metal, old ? 0xa06a45 : color, { metal: 0.15, rough: 0.55, weather: old ? 7 : 4, vary: 0.05 });
    const ribs = near ? (near < 2 ? 3 : 0) : 5, m = Math.max(1, ribs * 4); k.sheet(m, 1, (u, v) => { const q = (u * ribs) % 1, h = ribs ? (q > 0.7 && q < 0.99 ? 0.032 : 0) : 0; return P(a + (b - a) * u, len * v, 0.02 + lift + h); }, { two: true });
  }
}
/** Palm leaf thatch in lapping courses, ragged at the edge. */
export function leafSlope(k: Kit, O: V3, U: V3, V: V3, w: number, len: number, near: number) {
  const N: V3 = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], P = (u: number, v: number, n: number): V3 => [O[0] + U[0] * u + V[0] * v + N[0] * n, O[1] + U[1] * u + V[1] * v + N[1] * n, O[2] + U[2] * u + V[2] * v + N[2] * n];
  const rows = near === 2 ? 1 : near ? 5 : 9, nu = near === 2 ? 2 : near ? 24 : 96, ex = len / rows;
  for (let r = 0; r < rows; r++) { k.mat(L.thatch, pick(k.rnd, [0xb79b6c, 0xa88b5e, 0xc2a878, 0x9d8258]), { weather: 2, vary: 0.06 }); const rag = Array.from({ length: nu + 1 }, () => (near === 2 ? 0 : k.rnd() * 0.16)); k.sheet(nu, 2, (u, v) => { const i = Math.round(u * nu), e = v === 0 ? -0.1 - rag[i] : 0, t = Math.min(len, r * ex + v * ex * 1.25 + e); return P(w * u, t, 0.03 + 0.075 * (1 - v) + (v === 0 ? -0.02 - rag[i] * 0.12 : 0)); }, { two: true }); }
}
const roofPart = (kind: FarmKind, k: Kit, near: number, O: V3, U: V3, V: V3, w: number, len: number, color: number, rust: number) => {
  if (kind === 'tile') tiledSlope(k, O, U, V, w, len, near === 2 ? { w: 1.4, ex: 1.4, colors: CLAY, moss: 6 } : { w: near ? 0.42 : 0.25, ex: near ? 0.42 : 0.28, colors: CLAY, moss: 6 });
  else if (kind === 'tin') tinSlope(k, O, U, V, w, len, color, rust, near); else leafSlope(k, O, U, V, w, len, near);
};

/** Two leaves of a door or window with slats, standing open by `open` radians. */
function leaves(k: Kit, w: number, h: number, color: number, open: number, near: number) {
  for (const s of [-1, 1]) {
    k.push(s * w / 2, 0, 0.03, s * open); const c = -s * w / 4, lw = w / 2 - 0.02; k.mat(L.paint, color, { weather: 4, vary: 0.03 });
    if (near) { k.box(lw, h, 0.035, c, h / 2, 0, flat); k.pop(); continue; }
    for (const e of [-1, 1]) k.box(0.07, h, 0.04, c + e * (lw / 2 - 0.035), h / 2, 0, { b: 0.005 }); for (const y of [0.05, h * 0.42, h - 0.05]) k.box(lw - 0.14, 0.1, 0.038, c, y, 0, { b: 0.005 });
    k.mat(L.louvre, color, { weather: 3, vary: 0.02 }).box(lw - 0.13, h * 0.5, 0.02, c, h * 0.71, 0, { b: 0, uv: 'local' }); k.mat(L.paint, color, { weather: 4 }).box(lw - 0.13, h * 0.33, 0.018, c, h * 0.23, 0, flat); k.pop();
  }
}
/** The room one sees through the open door: the altar cupboard with its lamps, a bench of dark wood. */
function room(k: Kit, w: number, color: number) {
  const z = -3.2, h = 2.75, f = (a: V3, b: V3, c: V3, d: V3, n: V3, ao: number) => k.quad(k.v(...a, ...n, a[0] + a[2], a[1], ao), k.v(...b, ...n, b[0] + b[2], b[1], ao), k.v(...c, ...n, c[0] + c[2], c[1], ao), k.v(...d, ...n, d[0] + d[2], d[1], ao));
  k.mat(L.plaster, color, { weather: 0, vary: 0, glow: 0.05 }); f([-w, 0, z], [w, 0, z], [w, h, z], [-w, h, z], [0, 0, 1], 0.42); f([-w, 0, -0.18], [-w, 0, z], [-w, h, z], [-w, h, -0.18], [1, 0, 0], 0.4); f([w, 0, z], [w, 0, -0.18], [w, h, -0.18], [w, h, z], [-1, 0, 0], 0.4); k.mat(L.tile, 0x9a4f38, { weather: 0 }); f([-w, 0.005, -0.1], [w, 0.005, -0.1], [w, 0.005, z], [-w, 0.005, z], [0, 1, 0], 0.5);
  k.mat(L.wood, 0x5b3320, { weather: 0 }).box(1.7, 1.0, 0.5, 0, 0.5, z + 0.3, { b: 0.02 }); k.box(1.85, 0.06, 0.6, 0, 1.03, z + 0.3, flat); k.mat(L.plain, 0xb4231c, { weather: 0, vary: 0, glow: 0.12 }).box(1.1, 0.8, 0.03, 0, 1.75, z + 0.04, flat); k.mat(L.plain, 0xe2b04a, { weather: 0, vary: 0, glow: 0.18 }).box(0.7, 0.46, 0.035, 0, 1.75, z + 0.045, flat);
  for (const s of [-1, 1]) { k.mat(L.metal, 0xd9a441, { metal: 0.7, rough: 0.35, weather: 0 }).lathe([[0.05, 0], [0.02, 0.06], [0.03, 0.2], [0.015, 0.3], [0.05, 0.36], [0.001, 0.4]], 8, s * 0.6, 1.06, z + 0.3); } k.mat(L.wood, 0x6a3d25, { weather: 0 }).box(1.3, 0.08, 0.55, 0, 0.44, -1.5, { b: 0.01 }); for (const s of [-1, 1]) k.box(0.1, 0.42, 0.5, s * 0.55, 0.21, -1.5, flat);
}

function mainHouse(o: Out, kind: FarmKind, r: () => number) {
  const { k, near } = o, wood = pick(r, PAINT), lime = kind === 'tile' ? pick(r, LIME) : kind === 'tin' ? pick(r, [0x7fb0ae, 0x9bb7c9, 0xb9a27c, 0x8fae8a]) : 0xb79c6d, tin = pick(r, [0x3f6f9c, 0xa8402f, 0x3f7f6a, 0x5f86a3]), rust = r() * 0.06, H = W / 2, wallOf = () => k.mat(kind === 'tile' ? L.plaster : kind === 'tin' ? L.paint : L.thatch, lime, { weather: 5, vary: 0 }), step = near ? 3 : 0.7;
  const eave = (_: number, y: number) => 0.62 + 0.38 * Math.min(1, Math.max(0, (EY - y) / 1.1)), door: Hole = { x0: -0.85, y0: 0, x1: 0.85, y1: 2.25 }, wins: Hole[] = [-1, 1].map(s => ({ x0: s * 3.15 - 0.6, y0: 0.85, x1: s * 3.15 + 0.6, y1: 2.1 })), h = EY - FLOOR;
  // floor of the house and the covered walk in front
  k.mat(L.stone, 0xc6bfb1, { weather: 3, vary: 0.02 }).box(W + 0.5, FLOOR + 0.5, D + HIEN + 0.4, 0, (FLOOR - 0.5) / 2, ZF + HIEN / 2 - D / 2, { b: near ? 0 : 0.02 }); k.mat(L.tile, 0xa8553c, { weather: 3, vary: 0.02 }).box(W + 0.42, 0.03, HIEN, 0, FLOOR + 0.012, ZF + HIEN / 2, flat);
  if (near < 2) for (const i of [0, 1]) k.mat(L.stone, 0xc4bdaf, { weather: 5 }).box(2.6 - i * 0.2, 0.14, 0.34, 0, 0.07 + i * 0.14, ZF + HIEN + 0.55 - i * 0.3, { b: near ? 0 : 0.015 });
  k.push(0, FLOOR, ZF); wallOf(); wall(k, -H, 0, H, h, near === 2 ? [] : [door, ...wins], near === 2 ? 0 : 0.18, step, (x, y) => eave(x, y + FLOOR) * 0.78);
  if (near === 2) { k.mat(L.plain, 0x2b221c, { weather: 0 }).box(1.7, 2.2, 0.03, 0, 1.1, 0.01, flat); k.mat(L.paint, wood, { weather: 2 }); for (const w of wins) k.box(1.2, 1.2, 0.03, (w.x0 + w.x1) / 2, 1.5, 0.01, flat); }
  else {
    room(k, 1.75, lime); leaves(k, 1.7, 2.25, wood, 1.75, near); for (const w of wins) { k.push((w.x0 + w.x1) / 2, w.y0, 0); k.mat(L.plain, 0x231c17, { weather: 0, vary: 0 }).box(1.3, 1.35, 0.02, 0, 0.62, -0.4, flat); if (!near) { k.mat(L.metal, 0x6d6a63, { metal: 0.3, weather: 3 }); for (let i = 1; i < 7; i++) k.box(0.014, 1.25, 0.014, -0.6 + i * 0.171, 0.62, -0.08, flat); k.box(1.2, 0.02, 0.02, 0, 0.62, -0.08, flat); } leaves(k, 1.2, 1.25, wood, 2.1 + r() * 0.7, near); k.pop(); }
    if (kind === 'tile') { k.mat(L.plaster, 0xf4eddc, { weather: 4, vary: 0 }); for (const q of [door, ...wins]) { const c = (q.x0 + q.x1) / 2, w = q.x1 - q.x0; wallBox(k, c, q.y1 + 0.07, 0.02, w + 0.3, 0.13, 0.06); if (q.y0) wallBox(k, c, q.y0 - 0.05, 0.03, w + 0.3, 0.09, 0.1); } wallBox(k, 0, 0.16, 0.015, W, 0.32, 0.04); }
    else if (kind === 'tin' && !near) { k.mat(L.paint, lime, { weather: 6, vary: 0.05 }); for (let i = 0; i <= 52; i++) { const x = -H + (W * i) / 52; if ([door, ...wins].some(q => x > q.x0 - 0.02 && x < q.x1 + 0.02)) continue; k.box(0.035, h, 0.02, x, h / 2, 0.01, flat); } }
    else if (kind === 'leaf') { k.mat(L.wood, 0x7a5a3a, { weather: 3 }); for (const y of [0.05, 0.8, 1.6, 2.4]) for (const [a, b] of [[-H, -3.75], [-2.55, -0.85], [0.85, 2.55], [3.75, H]]) k.cyl([a, y, 0.03], [b, y, 0.03], 0.022, 0.022, near ? 4 : 6, false); }
  }
  k.pop();
  for (const s of [-1, 1]) { k.push(s * H, FLOOR, (ZF + ZB) / 2, s * Math.PI / 2); wallOf(); wall(k, -D / 2, 0, D / 2, h, [], 0, step, (x, y) => eave(x, y + FLOOR)); gable(k, 0, D / 2, h, h + D / 2 * 0.62); if (kind === 'tile' && near < 2) { k.mat(L.deco, 0xf4eddc, { weather: 3 }).box(0.8, 0.8, 0.04, 0, h + 0.85, 0.02, { b: 0, uv: 'local' }); } k.pop(); }
  k.push(0, FLOOR, ZB, Math.PI); wallOf(); wall(k, -H, 0, H, h, [], 0, step * 2, (x, y) => eave(x, y + FLOOR)); k.pop();
  // roof: two slopes over the house, a flatter one over the walk
  const T = 0.62, c = 1 / Math.hypot(1, T), O = 0.55, wr = W + 2 * O, zr = (ZF + ZB) / 2, up = EY - O * T + 0.09, len = (D / 2 + O) / c, t2 = 0.27, c2 = 1 / Math.hypot(1, t2), x0 = -wr / 2, top = EY + D / 2 * T + 0.12, main = kind === 'leaf' ? [ZF + O] : [ZF + 0.1];
  const f0 = main[0], fy = EY - (f0 - ZF) * T + 0.09, fl = (f0 - zr) / c; roofPart(kind, k, near, [x0, fy, f0], [1, 0, 0], [0, T * c, -c], wr, fl, tin, rust); roofPart(kind, k, near, [-x0, up, ZB - O], [-1, 0, 0], [0, T * c, c], wr, len, tin, rust);
  const vz = ZF + HIEN + 0.45, vh = EY - 0.12 - (vz - ZF) * t2; roofPart(kind, k, near, [x0, vh, vz], [1, 0, 0], [0, t2 * c2, -c2], wr, (vz - ZF) / c2, tin, rust);
  if (kind === 'tile' && near < 2) { ridge(k, [x0, top, zr], [-x0, top, zr], 0.15); k.mat(L.plaster, 0xe9dfc9, { weather: 5 }); for (const s of [-1, 1]) k.sheet(1, 5, (u, v) => [s * (wr / 2 - 0.05 - u * 0.12), top + 0.05 + (s > 0 ? 1 : 1) * v * v * 0.5, zr + (0.22 - u * 0.0) * (v - 0.5)], { two: true }); } else if (near < 2) k.mat(kind === 'tin' ? L.metal : L.thatch, kind === 'tin' ? tin : 0x9d8258, { weather: 4 }).sheet(6, 1, (u, v) => { const a = Math.PI * (u * 1.1 - 0.05), R = kind === 'tin' ? 0.17 : 0.26; return [x0 + wr * v, top - 0.05 + Math.sin(a) * R * 0.75, zr + Math.cos(a) * R]; }, { two: true });
  // posts, beams and rafters of the walk
  const pz = ZF + HIEN - 0.12, py = vh + (vz - pz) * t2 - 0.08; if (near < 2) { for (const x of [-H + 0.1, -1.85, 1.85, H - 0.1]) { if (kind === 'tile') { k.mat(L.plaster, 0xf4eddc, { weather: 5, vary: 0 }); k.box(0.24, py - FLOOR, 0.24, x, (py + FLOOR) / 2, pz, { b: near ? 0 : 0.02 }); if (!near) { k.box(0.34, 0.2, 0.34, x, FLOOR + 0.1, pz, { b: 0.02 }); k.box(0.32, 0.1, 0.32, x, py - 0.05, pz, { b: 0.02 }); } } else { k.mat(L.wood, 0x6e4b30, { weather: 4 }).cyl([x, FLOOR, pz], [x, py, pz], 0.075, 0.065, near ? 6 : 10, false); } }
    k.mat(L.wood, 0x6e4b30, { weather: 3 }).box(W + 0.6, 0.14, 0.1, 0, py + 0.02, pz, flat); if (!near) for (let i = 0; i <= 12; i++) { const x = x0 + 0.2 + (wr - 0.4) * i / 12; k.beam([x, vh + 0.02, vz - 0.08], [x, vh + (vz - ZF) * t2 - 0.06, ZF], 0.05, 0.07, flat); } }
  if (near) return;
  // life on the covered walk: hammock, stools, pots, baskets, hats
  k.push(-3.4, FLOOR, ZF + HIEN / 2); k.mat(L.deco, pick(r, [0xd14b3a, 0x3a7fb0, 0x4c9a5a]), { weather: 1 }).sheet(9, 14, (u, v) => { const t = v - 0.5, w = 0.42 * Math.sqrt(Math.max(0, 1 - 3.3 * t * t)) + 0.03, a = (u - 0.5) * 2; return [t * 2.9, 0.5 + 3.4 * t * t + a * a * 0.2, a * w]; }, { two: true }); k.mat(L.plain, 0xe8e2d2, { weather: 0 }); k.pop();
  const st = pick(r, [0xc8322c, 0x2f6fb3, 0x3b8f4e]); k.push(2.9, FLOOR + 0.02, ZF + 1.2); k.mat(L.wood, 0x8b5e3a, { weather: 2 }).box(1.9, 0.07, 1.05, 0, 0.42, 0, { b: 0.012 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.09, 0.4, 0.09, a * 0.85, 0.2, b * 0.44, flat); k.mat(L.plain, 0xf2efe6, { weather: 0, rough: 0.35 }).lathe([[0.001, 0], [0.07, 0], [0.1, 0.07], [0.09, 0.13], [0.04, 0.16], [0.001, 0.18]], 14, -0.2, 0.455, 0); for (let i = 0; i < 4; i++) k.lathe([[0.001, 0], [0.02, 0], [0.034, 0.045], [0.03, 0.045], [0.001, 0.008]], 9, 0.05 + i * 0.09, 0.455, 0.12 - (i % 2) * 0.16); k.pop();
  k.push(0, FLOOR, 0); for (const [x, z] of [[1.55, ZF + 1.5], [4.4, ZF + 1.75]]) plasticStool(k, x, z, st); k.pop(); for (const x of [-H + 0.55, -1.35, 1.35, H - 0.5]) potPlant(k, o.pl, x, FLOOR, ZF + HIEN + (Math.abs(x) < 2 ? 0.62 : -0.3), 0.8 + r() * 0.25, pick(r, [0xa65a36, 0x9f7b55, 0x3f7a78]));
  k.mat(L.thatch, 0xe0cb98, { weather: 0 }); for (const x of [-2.05, -2.4]) k.push(x, FLOOR + 1.75 - (x + 2.4) * 0.5, ZF + 0.05, 0, Math.PI / 2 - 0.12).lathe([[0.21, 0], [0.11, 0.075], [0.001, 0.14]], 18).pop();
}

/** Lean-to where the cooking is done, firewood under the eave, the big water jars beside it. */
function kitchen(o: Out, kind: FarmKind, r: () => number) {
  const { k, near } = o, x0 = -W / 2 - 3.7, x1 = -W / 2 - 0.02, z0 = ZB + 0.5, z1 = ZF - 0.9, zc = (z0 + z1) / 2, d = z1 - z0, h = 2.05; k.mat(L.dirt, 0x9a8468, { weather: 3 }).box(x1 - x0, 0.6, d, (x0 + x1) / 2, -0.14, zc, flat);
  const q = kind === 'tile' ? 0xd9cfb8 : 0xa58a62; k.push(x0, 0.16, zc, -Math.PI / 2); k.mat(kind === 'tile' ? L.brick : L.thatch, q, { weather: 6 }); wall(k, -d / 2, 0, d / 2, h, [], 0, 2); k.pop(); k.push((x0 + x1) / 2, 0.16, z1); const w = x1 - x0; k.mat(kind === 'tile' ? L.brick : L.thatch, q, { weather: 6 }); wall(k, -w / 2, 0, w / 2, h, near === 2 ? [] : [{ x0: -0.2, y0: 0, x1: 0.85, y1: 1.9 }], 0.08, 2); if (near < 2) k.mat(L.plain, 0x201914, { weather: 0 }).box(1.2, 2, 0.02, 0.32, 0.95, -0.5, flat); k.pop(); k.push((x0 + x1) / 2, 0.16, z0, Math.PI); k.mat(kind === 'tile' ? L.brick : L.thatch, q, { weather: 6 }); wall(k, -w / 2, 0, w / 2, h, [], 0, 2); k.pop();
  const run = x1 - x0 + 0.55, t = 0.22, c = 1 / Math.hypot(1, t), old = 0x9a9d98; tinSlope(k, [x0 - 0.5, h + 0.2, z0 - 0.3], [0, 0, 1], [c, t * c, 0], d + 0.75, run / c, old, 0.45, near); if (near === 2) return;
  for (const [x, z, s] of [[x0 + 0.3, z1 + 1.0, 1], [x0 + 1.45, z1 + 1.15, 0.92], [x0 + 2.55, z1 + 0.95, 1.05]]) { k.push(x, 0, z, 0, 0, 0, s); k.mat(L.tile, pick(r, [0x8a5a3c, 0x7a4a33, 0x9b6b48]), { weather: 5, rough: 0.45 }).lathe([[0.001, 0], [0.3, 0], [0.46, 0.3], [0.52, 0.62], [0.44, 0.92], [0.33, 1.02], [0.36, 1.09], [0.31, 1.09], [0.28, 1.0], [0.001, 0.93]], near ? 12 : 26); k.mat(L.metal, 0xb4bab8, { metal: 0.5, weather: 2 }).lathe([[0.4, 1.09], [0.4, 1.115], [0.001, 1.13]], near ? 10 : 22); k.pop(); }
  if (near) return; k.mat(L.wood, 0x8a6a48, { weather: 4, vary: 0.2 }); for (let i = 0; i < 34; i++) { const row = Math.floor(i / 10), a = i % 10; k.cyl([x0 - 0.42, 0.1 + row * 0.13, z0 + 0.4 + a * 0.15 + (row % 2) * 0.07], [x0 - 0.04, 0.1 + row * 0.13 + r() * 0.02, z0 + 0.4 + a * 0.15 + (row % 2) * 0.07 + (r() - 0.5) * 0.05], 0.05 + r() * 0.02, 0.055, 6); }
}

/** Rice straw round a pole, cut into on one side by whoever fed the buffalo. */
export function strawStack(o: Out, x: number, z: number, s = 1) {
  const { k, near } = o, seg = near === 2 ? 8 : near ? 16 : 34, R = rng(Math.round(x * 31 + z * 7) + 77), lump = Array.from({ length: seg + 1 }, () => R()); lump[seg] = lump[0]; k.push(x, 0, z, R() * 6, 0, 0, s);
  const prof: [number, number][] = [[1.25, 0], [1.52, 0.35], [1.62, 0.95], [1.5, 1.55], [1.15, 2.15], [0.62, 2.7], [0.16, 3.05], [0.02, 3.1]]; k.mat(L.plain, 0xcdb066, { weather: 3, vary: 0.05, rough: 0.95 }).sheet(seg, near === 2 ? 5 : 14, (u, v) => { const t = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(t)), g = t - i, r = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * g, y = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * g, a = u * Math.PI * 2, bite = Math.exp(-(((a - 1.2) / 0.55) ** 2)) * Math.exp(-(((y - 0.75) / 0.6) ** 2)) * 0.55, n = 1 + 0.07 * Math.sin(a * 3 + y * 2) + 0.05 * (lump[Math.round(u * seg) % seg] - 0.5) * 2 + 0.03 * Math.sin(y * 9 + a * 5); return [Math.cos(a) * r * (n - bite), y, -Math.sin(a) * r * (n - bite)]; });
  if (near < 2) k.mat(L.wood, 0x8a6a45, { weather: 3 }).cyl([0, 2.9, 0], [0.04, 3.75, 0.02], 0.045, 0.03, 6);
  if (near < 2) for (let i = near ? 150 : o.pl.count(900); i--;) { const a = R() * 6.283, t = R(), y = 0.1 + t * 2.5, r = 0.02 + (y < 1 ? 1.35 + 0.27 * y : 1.62 - ((y - 1) / 2.05) ** 1.5 * 1.45) * (1 + 0.05 * Math.sin(a * 3)), l = 0.2 + R() * 0.3; o.pl.blade(...straw(k, [Math.cos(a) * r, y, -Math.sin(a) * r], [Math.cos(a) * 0.5, -0.85, -Math.sin(a) * 0.5]), l * (near ? 1.7 : 1.15), near ? 0.05 : 0.034, R() < 0.5 ? 0xd9bd72 : 0xbf9f56, { bend: 0.35, sway: 0.02, seg: 1 }); }
  k.pop();
}
/** A place and direction inside the pushed frame, for leaves, which know no frames. */
function straw(k: Kit, p: V3, d: V3): [V3, V3] { const e = k.m.elements, f = (v: V3, w: number): V3 => [e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12] * w, e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13] * w, e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14] * w]; return [f(p, 1), f(d, 0)]; }

/** Thicket of bamboo: arching stems with bushels of narrow leaves. */
export function bamboo(o: Out, x: number, z: number, size = 1, stems = 15) {
  const { k, pl, near } = o, R = rng(Math.round(x * 13 + z * 29) + 5), n = near === 2 ? 5 : near ? (o.phone ? 7 : 9) : pl.density < 0.6 ? 14 : stems + 8;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * 0.5, r = 0.18 + 0.9 * Math.sqrt(i / n), h = (6.2 + R() * 3.4) * size, lean = 0.1 + 0.22 * r + R() * 0.12, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, at = (t: number): V3 => [X + Math.cos(a) * h * lean * (t * 0.35 + t * t * t * 0.95), h * (t - 0.10 * t * t * t), Z + Math.sin(a) * h * lean * (t * 0.35 + t * t * t * 0.95)], seg = near === 2 ? 3 : near ? 6 : 14, col = pick(R, [0x8fa24a, 0x7d9440, 0xa9a955, 0x6f8a3c]);
    k.mat(L.plain, col, { weather: 0, vary: 0.05, rough: 0.5 }).tube(Array.from({ length: seg + 1 }, (_, j) => at(j / seg)), t => 0.05 * size * (1 - t * 0.8), near === 2 ? 3 : near ? 5 : 7);
    if (!near) { k.mat(L.plain, 0xc9c79a, { weather: 0 }); for (let j = pl.density < 0.6 ? 3 : 1; j < 16; j += pl.density < 0.6 ? 3 : 1) { const t = j / 18, p = at(t), q = at(t + 0.0035), w = 0.05 * size * (1 - t * 0.8) * 1.16; k.cyl(p, q, w, w, 7, false); } }
    const poor = !near && pl.density < 0.6, lite = near === 1 && !!o.phone, slim = near === 2 && !!o.phone, tufts = slim ? 7 : near === 2 ? 11 : lite ? 12 : near ? 20 : poor ? 22 : 34, per = slim ? 2 : near === 2 || lite ? 3 : near ? 4 : poor ? 4 : 7, big = slim ? 5.6 : near === 2 ? 4.2 : lite ? 3.7 : near ? 2.7 : poor ? 2 : 1.25;
    for (let j = 0; j < tufts; j++) { const t = 0.28 + 0.72 * Math.sqrt(R()), p = at(t), b = R() * 6.283, out = (0.25 + R() * 0.75) * (1.15 - t * 0.5) * size, c: V3 = [p[0] + Math.cos(b) * out, p[1] + 0.12 - out * 0.1, p[2] + Math.sin(b) * out]; if (!near && R() < 0.6) pl.blade(p, [Math.cos(b) * 0.95, 0.35, Math.sin(b) * 0.95], out * 1.05, 0.012, 0x9aa055, { bend: 0.5, sway: 0.1, seg: 1 });
      for (let l = 0; l < per; l++) { const g = b + (R() - 0.5) * 2.6, up = -0.25 - R() * 0.55; pl.leaf([c[0] + (R() - 0.5) * 0.3 * size, c[1] + (R() - 0.5) * 0.3, c[2] + (R() - 0.5) * 0.3 * size], [Math.cos(g) * 0.8, up, Math.sin(g) * 0.8], [Math.cos(g) * 0.4, 0.9, Math.sin(g) * 0.4], (0.24 + R() * 0.16) * big * size, 0.042 * big * size * (near ? 1.7 : poor ? 1.3 : 1), pick(R, [0x6f9a3c, 0x7fa845, 0x5c8534, 0x93ad4c]), { droop: 0.35, sway: 0.16 }); } }
  }
}
/** Areca palm: a thin ringed stem, a smooth green sleeve, a neat crown. */
function areca(o: Out, x: number, z: number, h: number, seed: number) {
  const { k, pl, near } = o, R = rng(seed), lean = (R() - 0.5) * 0.35; k.mat(L.plaster, 0xa8a08a, { weather: 4 }).cyl([x, -0.1, z], [x + lean, h, z], 0.085, 0.06, near ? 5 : 9, false); if (!near) { k.mat(L.plain, 0x6f6a58, { weather: 0 }); for (let i = 1; i < h * 3.4; i++) { const t = i / (h * 3.4); k.cyl([x + lean * t, h * t, z], [x + lean * t, h * t + 0.02, z], 0.089 - 0.024 * t, 0.088 - 0.024 * t, 8, false); } }
  k.mat(L.plain, 0x7fa04c, { weather: 0, rough: 0.45 }).cyl([x + lean, h, z], [x + lean, h + 0.85, z], 0.075, 0.045, near ? 5 : 9, false); const n = near === 2 ? 6 : 9;
  for (let i = 0; i < n; i++) { const a = i * 2.4, el = 1.15 - 0.85 * (i / n), L0 = 1.5 + R() * 0.3, m = near === 2 ? 3 : near ? 6 : 13; let p: V3 = [x + lean, h + 0.8, z], e = el; for (let j = 0; j < m; j++) { const s = L0 / m, d: V3 = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], q: V3 = [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s]; for (const w of [-1, 1]) { const t = j / m; pl.blade(p, [-Math.sin(a) * w * 0.8 + d[0] * 0.7, d[1] * 0.6 + 0.12, Math.cos(a) * w * 0.8 + d[2] * 0.7], 0.55 * Math.sin(Math.PI * (0.2 + 0.72 * t)), 0.05 * (13 / m) ** 0.75, i % 2 ? 0x5f8f3a : 0x6f9d42, { bend: 0.6, sway: 0.12 + 0.2 * t, seg: near ? 1 : 2 }); } if (!near && j % 3 === 0) pl.blade(p, d, s * 3, 0.03, 0x93a358, { seg: 1, sway: 0.1 }); p = q; e -= 1.35 / m; } }
}

/** One farm, a part at a time, so that it can be built while the game runs. */
/** What is the same in every yard, in the frame of the farm: bamboo at the back, bananas at the side. One geometry for all of them. */
export function* thicket(o: Out): Generator<void> {
  const { k, pl, near } = o; for (const [x, z, q] of BAMBOO) { bamboo(o, x, z, q); yield; } if (near === 2) return;
  for (const [x, z, s] of [[-10.0, -9.6, 1.55], [-9.1, -8.4, 1.15], [-10.7, -11.6, 1.75], [-9.4, -11.9, 1.3]]) { k.mat(L.plain, 0x8f9a5a, { weather: 2 }).cyl([x, -0.05, z], [x, s * 1.05, z], 0.13 * s, 0.085 * s, near ? 6 : 10, false); bananaPlant(pl, x, s * 1.0, z, s); }
}
export function* farm(o: Out, kind: FarmKind, seed: number): Generator<void> {
  const { k, pl, near } = o, r = rng(seed * 131 + 17), hw = YARD.w / 2, dp = YARD.d;
  // the yard itself is in ground.ts; here the concrete in front, where rice is dried
  k.mat(L.stone, 0xd2ccbf, { weather: 1, vary: 0.02 }).box(9.2, 0.3, 8.2, 0.6, -0.09, -7.4, { b: near ? 0 : 0.02 }); k.box(2.6, 0.3, 4.9, 2.6, -0.1, -1.0, flat); k.push(2.6, -0.24, 2.35, 0, 0.22).box(2.6, 0.3, 1.75, 0, 0, 0, flat).pop();
  if (near < 2 && kind !== 'shop') { const ripe = pick(r, [0xe0b04c, 0xd9a43e]); k.mat(L.plain, ripe, { weather: 0, vary: 0.02, rough: 0.9 }).sheet(near ? 6 : 26, near ? 4 : 16, (u, v) => { const x = (u - 0.5) * 4.6, z = (v - 0.5) * 3.4, e = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 9); return [x - 1.2, 0.062 + e * (0.028 + (near ? 0 : 0.008 * Math.sin(x * 21))), z - 8.1]; }, { plan: true, flip: true }); if (!near) { k.mat(L.wood, 0x9a7b52, { weather: 2 }).beam([1.4, 0.09, -7.2], [2.9, 0.12, -6.2], 0.03, 0.03, flat); k.box(0.62, 0.02, 0.12, 1.35, 0.1, -7.24, { r: [0, 0.6, 0] }); } }
  yield; if (kind === 'tube' || kind === 'shop') { tubeHouse(o, kind === 'shop', seed, TUBE, r); yield; } else { mainHouse(o, kind, r); if (kind !== 'leaf') today(o, W, ZF, EY, 0.62, D, seed); yield; kitchen(o, kind, r); yield; }
  if (kind !== 'shop') strawStack(o, 9.3, -17.5, 1); if (kind === 'leaf' || kind === 'tin') strawStack(o, 8.9, -22.2, 0.78);
  yield;
  for (let i = 0; i < 3; i++) areca(o, 6.6 + i * 1.75, -11.6 + (i % 2) * 0.5, 5.2 + r() * 1.6, seed * 3 + i);
  yield;
  if (near === 2) { k.mat(L.leafy, 0x5f8a3a, { weather: 0 }); for (const [x, z, s] of [[-10, -9.6, 1.5], [-10.4, -12.4, 1.3], [-8, -0.4, 0.8], [-4, -0.3, 0.8], [9, -0.3, 0.8]]) k.rock(s * 1.5, s, s, x, s * 0.7, z, { det: 0 }); return; }
  // along the lane: a clipped hibiscus hedge, or a low painted wall with a steel fence; open at the way in
  for (const [a, b] of [[-hw + 0.4, 0.95], [4.25, hw - 0.4]]) {
    if (seed % 2 || kind === 'shop') { const w = b - a, m = (a + b) / 2; k.mat(L.plaster, kind === 'tile' ? 0xf0dfb4 : 0xdfe6da, { weather: 6, vary: 0.02 }).box(w, 0.62, 0.14, m, 0.3, -0.35, { b: near ? 0 : 0.015 }); k.mat(L.stone, 0xc9c1b0, { weather: 5 }).box(w + 0.06, 0.06, 0.2, m, 0.64, -0.35, flat); k.mat(L.metal, 0x3f7f8a, { metal: 0.3, weather: 2, rough: 0.5 }); for (const y of [0.76, 1.22]) k.box(w, 0.035, 0.035, m, y, -0.35, flat); if (!near) for (let i = 0, q = Math.round(w / (k.detail < 0.6 ? 0.3 : 0.15)); i <= q; i++) k.box(0.02, 0.68, 0.02, a + (w * i) / q, 1.0, -0.35, flat); else for (let i = 0; i <= 4; i++) k.box(0.04, 0.68, 0.04, a + (w * i) / 4, 1.0, -0.35, flat); continue; }
    const n = Math.max(1, Math.round((b - a) / 0.95)), c = pick(r, [0xd42a35, 0xe0457a, 0xf0a030]); for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + 0.5) / n, h = 1.0 + r() * 0.12, len = near ? 0.17 : pl.density < 0.6 ? 0.165 : 0.1; k.mat(L.leafy, 0x6f8f3c, { weather: 0, vary: 0.06 }).box((b - a) / n + 0.06, h * 0.86, 0.5, x, h * 0.44, -0.35, { b: near ? 0 : 0.12 }); for (let q = near ? 34 : pl.density < 0.6 ? 80 : 330; q--;) { const top = r() < 0.4, s = r() < 0.72 ? 1 : -1, y = top ? h * 0.88 : r() * h * 0.86 + 0.05, z = top ? (r() - 0.5) * 0.52 : s * 0.26; pl.leaf([x + (r() - 0.5) * 1.06, y, -0.35 + z], [(r() - 0.5) * 1.4, top ? 0.75 : 0.35, top ? (r() - 0.5) : s * 0.8], top ? [0, 1, 0.2] : [0, 0.5, s], len * (0.8 + r() * 0.5), len * 0.55, pick(r, [0x5f9038, 0x74a544, 0x4f7d30, 0x86b04e]), { sway: 0.08, droop: 0.25, soft: [0, 0.7, s * 0.7] }); } for (let q = near ? 2 : 6; q--;) pl.flower([x + (r() - 0.5), h * (0.5 + r() * 0.45), -0.35 + 0.3], [0, 0.4, 1], 0.06, 5, c, 0xf3e08a, { sway: 0.08 }); }
  }
  // gate posts, washing on the line, the little altar to the sky on its post
  for (const x of [1.15, 4.05]) { k.mat(L.plaster, 0xeee3c8, { weather: 5 }).box(0.34, 1.75, 0.34, x, 0.87, -0.3, { b: near ? 0 : 0.02 }); k.box(0.46, 0.1, 0.46, x, 1.78, -0.3, flat); } k.mat(L.plaster, 0xd8523c, { weather: 3 }).box(0.24, 1.0, 0.24, 5.6, 0.5, -5.0, flat); k.box(0.6, 0.07, 0.5, 5.6, 1.03, -5.0, flat); k.mat(L.tile, 0xe0a43a, { weather: 1 }).lathe([[0.001, 0], [0.06, 0], [0.075, 0.1], [0.06, 0.12], [0.001, 0.1]], near ? 6 : 12, 5.6, 1.07, -5.0);
  k.mat(L.wood, 0x8a6b48, { weather: 3 }); for (const x of [-8.7, -5.7]) k.cyl([x, -0.1, -4.6], [x, 1.9, -4.6], 0.035, 0.03, 6); k.mat(L.plain, 0xdadada, { weather: 0 }).cyl([-8.7, 1.82, -4.6], [-5.7, 1.82, -4.6], 0.006, 0.006, 3, false);
  const cloth = [0x6fa8c9, 0xf3efe6, 0xc25a7c, 0x6b4a8a, 0xe8c35a]; for (let i = 0; i < 5; i++) { const x = -8.35 + i * 0.6, w = 0.42 + r() * 0.1, h = 0.55 + r() * 0.35, q = r() * 9; k.mat(L.plain, cloth[(i + seed) % 5], { weather: 0, vary: 0.02 }).sheet(near ? 2 : 8, near ? 1 : 5, (u, v) => [x + (u - 0.5) * w, 1.83 - v * h, -4.6 + Math.sin(u * 7 + q) * 0.035 * v + 0.05 * v], { two: true }); }
  // grass on the bank and wherever nobody walks
  const green = [0x7c9f3c, 0x8fb048, 0x6a8f34, 0xa9ab58], bankY = (q: number) => { const n = q < 0.5 ? 0 : 1, [a, b] = SKIRT[n], [c, d] = SKIRT[n + 1]; return b + ((d - b) * (q - a)) / (c - a); };
  if (near < 2) for (let i = near ? 160 : pl.density < 0.6 ? 420 : 2600; i--;) {
    const out = i % 5 < 2, q = r() * 1.1, side = r(); let x: number, z: number, y = 0.03; if (out) { y = bankY(q); if (side < 0.55) { x = (r() - 0.5) * 2 * hw; z = 1.5 + q; } else if (side < 0.67) { x = (r() - 0.5) * 2 * hw; z = -dp - q; } else { x = (side < 0.83 ? -1 : 1) * (hw + q); z = 1.5 - r() * (dp + 1.5); } } else { x = (r() - 0.5) * 2 * hw; z = 1.4 - r() * (dp + 1.2); }
    if (Math.abs(x - 2.6) < 1.4 && z > -4) continue; if (!out && (Math.abs(x - 0.6) < 4.8 && z < -3.2 && z > -11.7 || Math.abs(x) < W / 2 + 0.6 && z < -11 && z > ZB - 0.4 || x < -W / 2 && x > -W / 2 - 4 && z < ZF && z > ZB)) continue;
    pl.tuft(x, z, (out ? 0.17 : 0.09) + r() * r() * (out ? 0.3 : 0.12), near ? 3 : 5, green, { y: y - 0.01, wid: near ? 0.03 : pl.density < 0.6 ? 0.02 : 0.011, spread: near ? 0.12 : 0.07 });
  }
}

/** Where the family leaves its motorbike, or on every fourth farm a bicycle. It is drawn by src/life/parked.ts: run dev/stands.ts after a change. */
export const farmBike = (f: Farm) => { const [x, z] = spot(f, -3.6, -5.6); return { x, z, rot: f.rot + 0.5 + (f.seed % 7) * 0.1 - Math.PI / 2, pedal: f.seed % 4 === 3 }; };
/** What is solid in a farm: walls, pillars, jars, straw, bamboo, the hedge and the gate. */
export function farmSolids(f: Farm): Collider[] {
  const o: Collider[] = [], B = (x: number, z: number, hx: number, hz: number, top: number) => { const [X, Z] = spot(f, x, z); o.push({ t: 'b', x: X, z: Z, hx, hz, rot: f.rot, top: f.y + top }); }, R = (x: number, z: number, r: number, top: number) => { const [X, Z] = spot(f, x, z); o.push({ t: 'c', x: X, z: Z, r, top: f.y + top }); }, hw = YARD.w / 2;
  const tube = f.kind === 'tube' || f.kind === 'shop'; if (tube) { B(0, TUBE - 6, 2.5, 6, 11); if (f.kind === 'shop') { B(1.9, TUBE + 1.4, 0.5, 0.3, 1); B(-1.9, TUBE + 1.2, 0.4, 0.27, 0.8); } }
  else { B(0, ZF - D / 2, W / 2, D / 2, 5.5); B(-W / 2 - 1.86, (ZB + 0.5 + ZF - 0.9) / 2, 1.85, (D - 1.4) / 2, 2.8); for (const x of [-W / 2 + 0.1, -1.85, 1.85, W / 2 - 0.1]) B(x, ZF + HIEN - 0.12, 0.13, 0.13, 3); B(2.9, ZF + 1.2, 0.95, 0.52, FLOOR + 0.45); if (f.kind !== 'leaf') B(-W / 2 - 4.6, ZF - 4.2, 0.5, 0.5, 3.4); }
  for (let i = 0; i < 3; i++) { if (!tube) R(-W / 2 - 3.4 + i * 1.15, ZF + 0.1, 0.5, 1.1); R(6.6 + i * 1.75, -11.6 + (i % 2) * 0.5, 0.12, 6); } if (f.kind !== 'shop') R(9.3, -17.5, 1.55, 3); if (f.kind === 'leaf' || f.kind === 'tin') R(8.9, -22.2, 1.25, 2.4); for (const [x, z, q] of BAMBOO) R(x, z, 1.1 * q, 7);
  for (const [a, b] of [[-hw + 0.1, 1.0], [4.2, hw - 0.1]]) B((a + b) / 2, -0.35, (b - a) / 2, 0.35, 1.1); for (const x of [1.15, 4.05]) B(x, -0.3, 0.19, 0.19, 1.8); B(5.6, -5, 0.28, 0.24, 1.2); return o;
}
/** Height of a farm's ground at a point, -1e9 outside: the heaped earth, the drying floor, the covered walk with its steps. */
export function farmFloor(f: Farm, x: number, z: number): number {
  const [u, v] = within(f, x, z), out = Math.max(Math.abs(u) - YARD.w / 2, v - 1.5, -YARD.d - v); if (out > 2.2) return -1e9; if (out > 0) { const i = out < 0.5 ? 0 : out < 1.2 ? 1 : 2, [a, b] = SKIRT[i], [c, d] = SKIRT[i + 1]; return f.y + b + ((d - b) * (out - a)) / (c - a); }
  if (f.kind === 'tube' || f.kind === 'shop') return f.y + (Math.abs(u) < 2.5 && v < TUBE + 0.05 && v > TUBE - 12 ? 0.07 : Math.abs(u - 0.6) < 4.6 && Math.abs(v + 7.4) < 4.1 ? 0.06 : 0.03);
  if (Math.abs(u) < W / 2 + 0.25 && v < ZF + HIEN + 0.2 && v > ZB - 0.2) return f.y + FLOOR + 0.03; if (Math.abs(u) < 1.3 && v < ZF + HIEN + 0.75 && v > ZF) return f.y + (v < ZF + HIEN + 0.42 ? 0.28 : 0.14);
  return f.y + ((Math.abs(u - 0.6) < 4.6 && Math.abs(v + 7.4) < 4.1) || (Math.abs(u - 2.6) < 1.3 && v > -3.6 && v < 1.2) ? 0.06 : 0.03);
}
