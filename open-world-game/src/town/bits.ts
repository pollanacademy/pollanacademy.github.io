/** Things that stand about in town. Each is built round its own origin, front facing +Z, on the ground. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import type { Item, STALLS } from '../core/town.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { GREEN, type Plants } from '../world/plants.ts';
import type { Signs } from './signs.ts';
import { qrStand } from './south.ts';

const IRON = 0x25302c, BRASS = 0xc9a55c;
const spot = new THREE.Vector3();
/** Kit-local point to world, for plants, which are written in world space. */
export const at = (k: Kit, x: number, y: number, z: number): V3 => { spot.set(x, y, z).applyMatrix4(k.m); return [spot.x, spot.y, spot.z]; };
const ring = (r: number, y: number, n = 16, sx = 1, sz = 1): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.2832; return [Math.sin(a) * r * sx, y, Math.cos(a) * r * sz]; });

export function silkLantern(k: Kit, x: number, y: number, z: number, r: number, color: number, glow = 0.5, from = 0) {
  if (from > y) k.mat(L.metal, 0x2b2320).cyl([x, from, z], [x, y + r, z], 0.006, 0.006, 4, false);
  k.mat(L.plain, color, { glow, weather: 0, vary: 0.03 }).lathe([[r * 0.34, -r * 0.88], [r * 0.68, -r * 0.68], [r * 0.92, -r * 0.36], [r, 0], [r * 0.92, r * 0.36], [r * 0.68, r * 0.68], [r * 0.34, r * 0.88]], 20, x, y, z);
  k.mat(L.wood, 0x3a2218, { weather: 0 }).lathe([[0.001, r * 0.84], [r * 0.37, r * 0.84], [r * 0.37, r * 1.0], [0.001, r * 1.0]], 8, x, y, z).lathe([[0.001, -r * 1.0], [r * 0.37, -r * 1.0], [r * 0.37, -r * 0.84], [0.001, -r * 0.84]], 8, x, y, z);
  k.mat(L.plain, color, { glow: glow * 0.4, weather: 0 }).cyl([x, y - r, z], [x, y - r * 2.1, z], r * 0.07, r * 0.17, 6, false);
}
export function roundTable(k: Kit, x: number, z: number, r: number, color: number, glow = 0) {
  k.mat(L.wood, color, { weather: 1, glow }).lathe([[0.001, 0.7], [r - 0.01, 0.7], [r, 0.715], [r - 0.01, 0.735], [0.001, 0.735]], 20, x, 0, z); k.mat(L.metal, IRON, { metal: 0.4, weather: 1, glow }).cyl([x, 0.03, z], [x, 0.7, z], 0.028, 0.028, 8, false).lathe([[0.001, 0], [0.22, 0], [0.2, 0.025], [0.03, 0.06]], 14, x, 0, z);
}
export function stool(k: Kit, x: number, z: number, color: number, glow = 0.1) {
  k.mat(L.wood, color, { weather: 0, glow }).lathe([[0.001, 0.43], [0.16, 0.43], [0.165, 0.46], [0.001, 0.465]], 12, x, 0, z); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; k.cyl([x + Math.sin(a) * 0.16, 0, z + Math.cos(a) * 0.16], [x + Math.sin(a) * 0.1, 0.43, z + Math.cos(a) * 0.1], 0.014, 0.016, 5, false); }
}
/** The plastic stool and low table of every pavement. */
export function plasticStool(k: Kit, x: number, z: number, c: number) {
  k.mat(L.plain, c, { weather: 0, vary: 0.02, rough: 0.6 }).lathe([[0.001, 0.262], [0.115, 0.27], [0.135, 0.255], [0.138, 0.235], [0.118, 0.232]].reverse() as [number, number][], 4 * 4, x, 0, z);
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785, s = Math.sin(a), q = Math.cos(a); k.beam([x + s * 0.165, 0, z + q * 0.165], [x + s * 0.125, 0.25, z + q * 0.125], 0.05, 0.016, { b: 0 }); }
}
export function lowTable(k: Kit, c: number) {
  k.mat(L.plain, c, { weather: 0, vary: 0.02, rough: 0.6 }).box(0.56, 0.025, 0.56, 0, 0.438, 0, { b: 0.008 }); k.box(0.52, 0.05, 0.52, 0, 0.405, 0, { b: 0 }); for (const s of [-1, 1]) for (const q of [-1, 1]) k.beam([s * 0.26, 0, q * 0.26], [s * 0.235, 0.41, q * 0.235], 0.045, 0.045, { b: 0 });
  for (const [x, z] of [[-0.13, 0.05], [0.14, -0.06]]) { k.mat(L.plain, 0xf6f4ee, { weather: 0, rough: 0.4 }).lathe([[0.001, 0.45], [0.05, 0.455], [0.095, 0.52], [0.088, 0.52], [0.001, 0.49]], 14, x, 0, z); k.mat(L.plain, 0xc9803a, { weather: 0, rough: 0.3 }).lathe([[0.084, 0.508], [0.001, 0.51]], 12, x, 0, z); k.mat(L.wood, 0xb98a55, { weather: 0 }); for (const e of [0, 0.02]) k.beam([x - 0.08, 0.526, z - 0.03 + e], [x + 0.13, 0.53, z + 0.02 + e], 0.006, 0.006, { b: 0 }); }
  k.mat(L.metal, 0xcfd4d3, { metal: 0.8, weather: 0 }).lathe([[0.001, 0.45], [0.04, 0.45], [0.04, 0.56], [0.001, 0.55]], 10, 0.02, 0, 0.19); k.mat(L.wood, 0xc79a60, { weather: 0 }); for (let i = 0; i < 5; i++) k.beam([0.02 + (i - 2) * 0.009, 0.5, 0.19], [0.02 + (i - 2) * 0.02, 0.67, 0.19 + (i % 2) * 0.02], 0.006, 0.006, { b: 0 }); k.mat(L.plain, 0xb5281e, { weather: 0, rough: 0.4 }).lathe([[0.001, 0.45], [0.026, 0.45], [0.026, 0.56], [0.012, 0.6], [0.001, 0.62]], 9, -0.2, 0, -0.19);
}
/** Concrete pole with its street lamp, cross-arm and coils of spare cable; front of the arm faces +Z. */
export function pole(k: Kit) {
  k.mat(L.stone, 0xb9b7b0, { weather: 4, vary: 0.02 }).cyl([0, 0, 0], [0, 8.3, 0], 0.17, 0.1, k.detail > 0.6 ? 12 : 7); k.mat(L.metal, 0x7a7f7c, { metal: 0.4, weather: 4 }); k.box(1.5, 0.08, 0.08, 0, 7.75, 0.12, { b: 0 }); for (const x of [-0.65, -0.25, 0.25, 0.65]) k.mat(L.tile, 0x6a3b2a, { weather: 0, rough: 0.4 }).lathe([[0.02, 0], [0.05, 0.03], [0.035, 0.07], [0.05, 0.1], [0.001, 0.15]], 7, x, 7.79, 0.12);
  k.mat(L.metal, 0x8a908d, { metal: 0.5, weather: 2 }).tube([[0, 6.7, 0.1], [0, 7.05, 0.5], [0, 7.15, 1.3]], 0.03, 6); k.mat(L.plain, 0xdfe2e0, { weather: 1 }).box(0.22, 0.09, 0.55, 0, 7.15, 1.5, { b: 0.02 }); k.mat(L.plain, 0xfff2d8, { weather: 0, glow: 0.3 }).box(0.16, 0.01, 0.4, 0, 7.1, 1.52, { b: 0 });
  k.mat(L.plain, 0x9da3a0, { weather: 3 }).box(0.34, 0.46, 0.2, 0.02, 2.05, 0.22, { b: 0.015 }); if (k.detail > 0.6) for (let j = 0; j < 5; j++) k.mat(L.plain, 0x1d1d1b, { weather: 0 }).tube(Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * 6.2832; return [Math.cos(a) * (0.26 + j * 0.02) + 0.05, 5.72 + Math.sin(a) * (0.3 + j * 0.015), 0.17 + (j % 3) * 0.02]; }), 0.012, 4);
}
function chair(k: Kit, color: number) { // cane bistro chair
  k.mat(L.wood, 0x9a6b42, { weather: 1 }); for (const s of [-1, 1]) { k.tube([[s * 0.17, 0, 0.19], [s * 0.18, 0.44, 0.17]], 0.014, 6); k.tube([[s * 0.19, 0, -0.21], [s * 0.18, 0.44, -0.17], [s * 0.17, 0.7, -0.2], [s * 0.1, 0.86, -0.23], [0, 0.89, -0.235]], 0.014, 6); }
  k.mat(L.plain, color, { weather: 1 }).lathe([[0.001, 0.43], [0.2, 0.435], [0.21, 0.455], [0.001, 0.47]], 16, 0, 0, 0, 1, 0.95); k.sheet(4, 4, (u, v) => { const x = (u - 0.5) * 0.3 * (1 - v * 0.25); return [x, 0.55 + v * 0.29, -0.205 - 0.03 * v + 0.05 * (u - 0.5) ** 2]; }, { two: true });
}
export function bicycle(k: Kit, color: number) {
  const R = 0.31, wx = 0.52, fine = k.detail > 0.9, N = fine ? 20 : k.detail > 0.6 ? 14 : 10; for (const s of [-1, 1]) {
    k.push(s * wx, R, 0, 0, 0, 0); k.mat(L.plain, 0x1d1c1a, { weather: 0 }).tube(Array.from({ length: N + 1 }, (_, i): V3 => { const a = (i / N) * 6.2832; return [Math.cos(a) * R, Math.sin(a) * R, 0]; }), 0.018, fine ? 6 : 4);
    k.mat(L.metal, 0xc9ccc8, { metal: 0.8, weather: 0 }); const spokes = fine ? 9 : k.detail > 0.6 ? 6 : 3; for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 3.1416; k.beam([Math.cos(a) * R, Math.sin(a) * R, 0], [-Math.cos(a) * R, -Math.sin(a) * R, 0], 0.004, 0.004, { b: 0 }); } k.cyl([0, 0, -0.04], [0, 0, 0.04], 0.022, 0.022, 8); k.pop();
    k.mat(L.paint, color, { weather: 1 }).sheet(8, 1, (u, v) => { const a = (s > 0 ? 0.35 : 0.1) + u * 2.3; return [s * wx + Math.cos(a) * 0.345, R + Math.sin(a) * 0.345, (v - 0.5) * 0.05]; }, { two: true });
  }
  k.mat(L.paint, color, { weather: 1, vary: 0.02 }); const T = (a: V3, b: V3, r = 0.016) => k.cyl(a, b, r, r, 7, false);
  T([-0.16, 0.78, 0], [-0.08, 0.3, 0]); T([-0.12, 0.56, 0], [0.36, 0.7, 0]); T([-0.08, 0.3, 0], [0.37, 0.62, 0]); T([-0.08, 0.3, 0], [-wx, R, 0], 0.01); T([-0.14, 0.68, 0], [-wx, R, 0], 0.01); T([0.35, 0.86, 0], [0.4, 0.55, 0]); T([0.4, 0.55, 0], [wx, R, 0], 0.013);
  k.mat(L.metal, 0xc9ccc8, { metal: 0.8, weather: 0 }).tube([[0.24, 0.96, 0.24], [0.33, 0.97, 0.18], [0.35, 0.92, 0], [0.33, 0.97, -0.18], [0.24, 0.96, -0.24]], 0.011, 6); k.lathe([[0.001, 0], [0.085, 0], [0.085, 0.01], [0.001, 0.01]], 12, -0.08, 0.3, 0.04);
  k.mat(L.plain, 0x6b3f26, { weather: 0 }).rock(0.13, 0.035, 0.075, -0.18, 0.82, 0, { det: 2, rough: 0, sq: 0.1 }); k.mat(L.wood, 0xb98d5e, { weather: 1 }); k.box(0.24, 0.02, 0.3, 0.55, 0.72, 0, { b: 0 }); for (const z of [-0.15, 0.15]) k.box(0.26, 0.18, 0.012, 0.55, 0.8, z, { b: 0 }); for (const x of [0.42, 0.68]) k.box(0.012, 0.18, 0.3, x, 0.8, 0, { b: 0 });
}
/** A full, leafy bush in the kit's frame: a dark leafy heart so nothing shows through, then real leaves all round it. */
export function shrub(k: Kit, pl: Plants, x: number, y: number, z: number, r: number, h: number, cols: number[], len = 0.085, bloom = 0, n = 0) {
  k.mat(L.leafy, 0x4a5e2c, { weather: 0, vary: 0.1 }).rock(r * 0.72, h * 0.36, r * 0.72, x, y + h * 0.48, z, { det: k.detail < 0.9 && r < 0.7 ? 1 : 2, rough: 0.28, sq: 0 });
  const p = at(k, x, y, z), a = 4.6 * r * (r + h * 0.8); pl.bushy(p[0], p[2], r, h, Math.round((a / (len * len)) * (pl.density < 1 ? 1.15 : 1.5)), cols, len, p[1], { low: pl.density < 1 ? 0.15 : 0.6 }); if (bloom) blooms(pl, p[0], p[1] + h * 0.42, p[2], Math.max(r, h * 0.55), n || Math.round(a * 42), bloom);
}
export const pot = (k: Kit, r: number, h: number, c: number) => k.mat(L.tile, c, { weather: 5 }).lathe([[0.001, 0], [r * 0.68, 0], [r * 0.95, h * 0.72], [r * 0.97, h * 0.8], [r * 1.08, h * 0.82], [r * 1.08, h], [r * 0.93, h], [r * 0.9, h * 0.88], [0.001, h * 0.88]], 18);
export function potPlant(k: Kit, pl: Plants, x: number, y: number, z: number, s: number, c: number, kind = Math.floor(k.rnd() * 4)) {
  k.push(x, y, z); pot(k, 0.24 * s, 0.4 * s, c); const [wx, wy, wz] = at(k, 0, 0.36 * s, 0), big = pl.density < 1 ? 1 : s < 0.8 ? 1.55 : 1.15; k.pop();
  if (kind === 0) bananaPlant(pl, wx, wy, wz, 1.1 * s); else if (kind === 1) shrub(k, pl, x, y + 0.34 * s, z, 0.31 * s, 0.6 * s, [GREEN.deep, GREEN.mid, 0x4f8a3a], 0.075 * s * big, k.rnd() < 0.5 ? 0xd9356a : 0xe8803a, pl.density < 1 ? 0 : Math.round(26 * s + 8));
  else if (kind === 2) for (let i = pl.count(30); i--;) { const a = i * 2.4; pl.blade([wx, wy, wz], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], pl.r(0.5, 0.85) * s, 0.034 * s, i % 3 ? 0x4f7f3a : 0x9fb45a, { bend: 0.5, dir: [Math.cos(a), 0, Math.sin(a)], sway: 0.06 }); }
  else shrub(k, pl, x, y + 0.34 * s, z, 0.27 * s, 0.7 * s, [0x5f8f3f, GREEN.mid, 0x6f9f48], 0.07 * s * big);
}
export function blooms(pl: Plants, x: number, y: number, z: number, r: number, n: number, c: number) { for (let i = pl.count(n); i--;) { const a = pl.rnd() * 6.283, u = pl.r(-0.1, 1), q = Math.sqrt(Math.max(0, 1 - u * u)); pl.flower([x + Math.cos(a) * q * r, y + u * r * 0.9, z + Math.sin(a) * q * r], [Math.cos(a) * q, u + 0.3, Math.sin(a) * q], 0.055, 5, c, 0xf3e08a, { sway: 0.08 }); } }
export function bananaPlant(pl: Plants, x: number, y: number, z: number, s: number) {
  const n = 9; for (let i = 0; i < n; i++) { const t = i / n; pl.paddle([x, y, z], i * 2.4 + pl.r(-0.25, 0.25), 1.45 - t * 0.75 + pl.r(-0.08, 0.08), pl.r(1.15, 1.5) * s, pl.r(0.34, 0.44) * s, [0x5f9238, 0x72a546, 0x4d8232][i % 3], { stalk: 0.26, arch: 1.5 + t * 0.5, tears: i % 3 }); }
}
/** Crown of a coconut palm, origin where the fronds meet. */
/** `level` 0 up close, 1 across a street, 2 far off: fewer and broader leaflets on the same fronds. */
export function palmCrown(pl: Plants, seed: number, rich: number, level = 0) {
  const n = Math.round((rich < 1 ? 22 : 24) + (seed % 3));
  for (let i = 0; i < n; i++) {
    pl.rnd = rng(seed * 97 + i); const a = i * 2.39996 + seed, t0 = i / n, el = 1.3 - t0 * 1.85 + pl.r(-0.12, 0.12), len = pl.r(3.0, 3.8) * (0.84 + 0.2 * Math.sin(t0 * 3.1)), dir: V3 = [Math.cos(a), 0, Math.sin(a)], side: V3 = [-Math.sin(a), 0, Math.cos(a)], tw = pl.r(-0.35, 0.35);
    const m = [Math.round(16 + 12 * rich * rich), 17, 9][level], col = t0 > 0.93 ? 0x9a8a56 : t0 > 0.75 ? 0x7f9446 : [0x5c8338, 0x6b9242, 0x507836][i % 3];
    let p: V3 = [0, 0, 0], e = el; const st = len / m;
    for (let j = 0; j < m; j++) {
      const t = j / m, d: V3 = [dir[0] * Math.cos(e), Math.sin(e), dir[2] * Math.cos(e)], q: V3 = [p[0] + d[0] * st, p[1] + d[1] * st, p[2] + d[2] * st];
      if (j % 3 === 0) pl.blade(p, d, st * 3.05, 0.055 * (1 - t * 0.7), t0 > 0.9 ? 0x8f7c50 : 0x9aa35a, { bend: -0.0, dir, seg: 1, sway: 0.0 + t * 0.2, face: side, tip: 0.85 });
      if (t > 0.1) { const l = 0.92 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.78)), 0.8) + 0.1, droop = 0.55 + 0.55 * (1 - Math.max(0, Math.sin(e))); for (const s of [-1, 1]) { const w = pl.r(-0.16, 0.16), o: V3 = [side[0] * s + d[0] * (0.5 + 0.9 * t + w), d[1] * 0.4 - droop * 0.3 + 0.2 + s * tw + w, side[2] * s + d[2] * (0.5 + 0.9 * t + w)], L2 = Math.hypot(...o); pl.blade(p, [o[0] / L2, o[1] / L2, o[2] / L2], l * pl.r(0.86, 1.2), 0.112 * Math.pow(33 / m, 0.9), col, { bend: droop * pl.r(0.8, 1.35), dir: [side[0] * s, -0.95, side[2] * s], seg: level > 1 ? 1 : 2, sway: 0.1 + t * 0.3, face: d, tip: level > 1 ? 0.3 : 0.08 }); } }
      p = q; e -= (0.07 + 0.12 * t) * (24 / m) * 0.8;
    }
  }
}
export function palmTrunk(k: Kit, x: number, y: number, z: number, h: number, a: number, nuts: boolean): V3 {
  const lean = 0.10 + 0.13 * Math.abs(Math.sin(a * 7)), f = (t: number): V3 => [x + Math.cos(a) * lean * h * Math.pow(t, 1.7), y - 0.25 + (h + 0.25) * t, z + Math.sin(a) * lean * h * Math.pow(t, 1.7)], n = 26;
  k.mat(L.plaster, 0x9c8a72, { weather: 5, vary: 0.05 }).tube(Array.from({ length: n + 1 }, (_, i) => f(i / n)), t => 0.135 + 0.13 * Math.pow(1 - t, 7) - 0.035 * t, 12);
  k.mat(L.wood, 0x8a7760, { weather: 4, vary: 0.12 }); const rings = Math.round(h * (k.detail > 0.6 ? 4.6 : 2)); for (let i = 1; i < rings; i++) { const t = i / rings, q = f(t), e = f(t + 0.006), r = 0.135 + 0.13 * Math.pow(1 - t, 7) - 0.035 * t; k.cyl(q, e, r * 1.07, r * 0.99, 7, false); }
  const top = f(1); if (nuts) for (let i = 0; i < 6; i++) { const b = i * 1.05 + a; k.mat(L.plain, i % 3 ? 0x7f9a3f : 0xb58a45, { weather: 0 }).rock(0.12, 0.15, 0.12, top[0] + Math.cos(b) * 0.22, top[1] - 0.2 - (i % 2) * 0.12, top[2] + Math.sin(b) * 0.22, { det: 1, rough: 0.05, sq: 0 }); }
  return top;
}
export function lamp(k: Kit) {
  k.mat(L.plain, IRON, { metal: 0.25, weather: 0, rough: 0.6 }); k.lathe([[0.001, 0], [0.17, 0], [0.17, 0.1], [0.12, 0.16], [0.12, 0.42], [0.09, 0.5], [0.065, 0.58], [0.05, 0.7], [0.042, 2.7], [0.06, 2.76], [0.06, 2.84], [0.036, 2.9], [0.03, 3.35], [0.05, 3.4], [0.001, 3.46]], 14);
  for (const s of [-1, 1]) {
    k.tube([[0, 2.95, 0], [s * 0.2, 2.9, 0], [s * 0.36, 3.02, 0], [s * 0.44, 3.2, 0], [s * 0.36, 3.32, 0], [s * 0.28, 3.26, 0]], 0.014, 6); k.push(s * 0.44, 2.72, 0); k.mat(L.plain, IRON, { metal: 0.25, weather: 0, rough: 0.6 }).cyl([0, 0.5, 0], [0, 0.43, 0], 0.008); k.lathe([[0.02, 0.45], [0.14, 0.34], [0.15, 0.32], [0.02, 0.32]], 12); k.lathe([[0.001, 0], [0.06, 0.01], [0.075, 0.04], [0.001, 0.04]], 12);
    k.mat(L.plain, 0xffe0ac, { glow: 0.66, weather: 0, vary: 0 }).lathe([[0.07, 0.04], [0.125, 0.15], [0.125, 0.25], [0.1, 0.32]], 12); k.pop();
  }
}
export function bench(k: Kit) {
  k.mat(L.metal, IRON, { metal: 0.35, weather: 2 }); for (const s of [-1, 1]) { const x = s * 0.72; k.tube([[x, 0, 0.24], [x, 0.24, 0.2], [x, 0.42, 0.26]], 0.022, 6); k.tube([[x, 0, -0.26], [x, 0.24, -0.16], [x, 0.44, -0.2], [x, 0.88, -0.34]], 0.022, 6); k.tube([[x, 0.42, 0.26], [x, 0.42, -0.2]], 0.02, 6); k.tube([[x, 0.42, 0.26], [x, 0.62, 0.27], [x, 0.66, 0.1], [x, 0.64, -0.26]], 0.018, 6); }
  k.mat(L.wood, 0xb07c4c, { weather: 2 }); for (let i = 0; i < 5; i++) k.box(1.8, 0.035, 0.085, 0, 0.455 + 0.01 * Math.abs(i - 2), 0.21 - i * 0.1, { b: 0.008 }); for (let i = 0; i < 3; i++) k.box(1.8, 0.085, 0.03, 0, 0.58 + i * 0.115, -0.225 - i * 0.036, { r: [-0.3, 0, 0], b: 0.008 });
}
function umbrella(k: Kit, c: number) {
  k.mat(L.wood, 0xc9a478, { weather: 1 }).cyl([0, 0, 0], [0, 2.62, 0], 0.024, 0.02, 8); k.mat(L.stone, 0xd9cfbf, { weather: 4 }).lathe([[0.001, 0], [0.24, 0], [0.22, 0.09], [0.001, 0.1]], 14);
  const n = 8, R = 1.45; for (let i = 0; i < n; i++) { const a0 = (i / n) * 6.2832, a1 = ((i + 1) / n) * 6.2832; k.mat(L.plain, i % 2 ? 0xf4ecda : c, { weather: 0, vary: 0.02 });
    k.sheet(3, 4, (u, v) => { const a = a0 + (a1 - a0) * u, r = R * v, sag = 0.07 * Math.sin(u * 3.1416) * v; return [Math.sin(a) * r * (1 - 0.03 * Math.sin(u * 3.14)), 2.66 - 0.55 * Math.pow(v, 1.25) - sag, Math.cos(a) * r]; }, { two: true, flip: false }); k.sheet(3, 1, (u, v) => { const a = a0 + (a1 - a0) * u; return [Math.sin(a) * R * (1 - 0.03 * Math.sin(u * 3.14)), 2.11 - 0.07 * Math.sin(u * 3.1416) - v * 0.14, Math.cos(a) * R]; }, { two: true });
    k.mat(L.wood, 0xc9a478, { weather: 0 }).beam([0, 2.6, 0], [Math.sin(a0) * R * 0.98, 2.1, Math.cos(a0) * R * 0.98], 0.014, 0.014, { b: 0 }); }
}
function cart(k: Kit, sg: Signs, c: number) {
  k.mat(L.paint, c, { weather: 2, vary: 0.02 }).box(1.7, 0.62, 0.85, 0, 0.72, 0, { b: 0.02 }); k.mat(L.wood, 0xc99c66, { weather: 1 }).box(1.86, 0.05, 1.0, 0, 1.06, 0, { b: 0.012 });
  for (const s of [-1, 1]) { k.push(s * 0.5, 0.33, 0.46); k.mat(L.plain, 0x1f1d1b, { weather: 0 }).tube(Array.from({ length: 19 }, (_, i): V3 => { const a = (i / 18) * 6.2832; return [Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0]; }), 0.022, 6); k.mat(L.paint, 0xf0e3c4, { weather: 2 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * 3.1416; k.beam([Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0], [-Math.cos(a) * 0.3, -Math.sin(a) * 0.3, 0], 0.018, 0.018, { b: 0 }); } k.pop(); }
  k.mat(L.wood, 0x8a5f3a, { weather: 1 }); for (const x of [-0.84, 0.84]) for (const z of [-0.42, 0.42]) k.box(0.045, 1.25, 0.045, x, 1.7, z, { b: 0.006 }); k.tube([[-0.9, 1.0, 0.3], [-1.25, 1.02, 0.3], [-1.25, 1.02, -0.3], [-0.9, 1.0, -0.3]], 0.02, 6);
  // rounded striped roof
  for (let i = 0; i < 9; i++) { const a = -1.05 + i * 0.2333; k.mat(L.plain, i % 2 ? 0xf6eedb : c, { weather: 0, vary: 0.02 }).sheet(1, 6, (u, v) => [a + u * 0.2333, 2.3 + 0.2 * Math.sin(v * 3.1416), -0.62 + v * 1.24], { two: true, flip: true }); k.sheet(2, 1, (u, v) => [a + u * 0.2333, 2.3 - v * (0.13 + 0.04 * Math.sin(u * 3.14)), 0.62], { two: true }); }
  const fr = [0xe8a03a, 0xd9583f, 0x8fb54a, 0xf0d060, 0xe9e0cf]; for (let i = 0; i < 24; i++) k.mat(L.plain, fr[(i * 7) % 5], { weather: 0, vary: 0.12 }).rock(0.065, 0.06, 0.065, -0.7 + (i % 8) * 0.13, 1.14 + (i > 15 ? 0.09 : 0), -0.15 + Math.floor((i % 16) / 8) * 0.14, { det: 1, rough: 0.05, sq: 0 });
  for (let i = 0; i < 4; i++) k.mat(L.plain, 0xf0f4ef, { weather: 0, rough: 0.4 }).lathe([[0.001, 0], [0.035, 0], [0.045, 0.16], [0.001, 0.16]], 8, 0.45 + i * 0.1, 1.09, 0.25);
  qrStand(k, sg, 0.72, 1.085, 0.3); silkLantern(k, -0.7, 1.95, 0.5, 0.11, 0xe0523a, 0.5, 2.28); silkLantern(k, 0.7, 1.95, 0.5, 0.11, 0xf0b63a, 0.5, 2.28);
  const names: Record<number, [string, string]> = { 0xc9503a: ['Trái Cây Tươi', 'Fresh fruit'], 0x3a7f8c: ['Nước Mía', 'Sugarcane juice'], 0xd9a43a: ['Bánh Tráng Nướng', 'Grilled rice paper'], 0xe0b23f: ['Bắp Nướng', 'Grilled corn'], 0x3f8f86: ['Dừa Lạnh', 'Cold coconut'] }, t = names[c] ?? names[0xc9503a];
  sg.face(k, 1.45, 0.36, 0, 0.74, 0.432, t[0], t[1], { bg: '#f6ecd3', ink: '#8a2f22', sub: '#6b5a40', line: '#c98a45' });
}
function hull(k: Kit, l: number, w: number, h: number, color: number, band: number, nu = 26, nv = 14) {
  const f = (o: number) => (u: number, v: number): V3 => { const x = (u - 0.5) * l, q = u * 2 - 1, beam = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 2.6)), 0.62), sheer = h + 0.42 * h * Math.pow(Math.abs(q), 2.4), a = (v - 0.5) * 3.1416; return [x * (1 + 0.05 * Math.cos(a)), sheer - (sheer) * Math.pow(Math.max(0, Math.cos(a)), 0.75) * (0.5 + 0.5 * beam) + o * 0.02, Math.sin(a) * (w / 2) * beam * (1 - o * 0.05) * (0.86 + 0.14 * Math.abs(Math.sin(a)))]; };
  k.mat(L.paint, color, { weather: 4, vary: 0.02 }).sheet(nu, nv, f(0), { flip: false, two: false }); k.sheet(nu, nv, f(0), { flip: true });
  for (const s of [-1, 1]) { const e = (u: number): V3 => { const p = f(0)(u, s > 0 ? 1 : 0); return [p[0], p[1] + 0.01, p[2]]; }; const P = Array.from({ length: nu + 1 }, (_, i) => e(0.005 + (i / nu) * 0.99)); k.mat(L.wood, band, { weather: 3 }).tube(P, 0.045, nu < 26 ? 4 : 6); }
}
export function fishingBoat(k: Kit, color: number) {
  hull(k, 7, 2.1, 0.95, color, 0xe9dcc0); k.mat(L.wood, 0xb08a5c, { weather: 3 }); for (let i = -6; i <= 6; i++) k.box(0.36, 0.03, 1.7 - 0.03 * i * i, i * 0.38, 0.62, 0, { b: 0 });
  k.mat(L.paint, 0xf2ead6, { weather: 3 }).box(1.7, 1.2, 1.25, -1.5, 1.22, 0, { b: 0.03 }); k.mat(L.paint, color, { weather: 2 }).box(2.0, 0.08, 1.55, -1.5, 1.86, 0, { b: 0.03 }); k.mat(L.plain, 0x1f2a2c, { weather: 0, rough: 0.3 }); for (const z of [-0.632, 0.632]) for (const x of [-1.95, -1.1]) k.box(0.55, 0.42, 0.01, x, 1.42, z, { b: 0 }); k.box(0.01, 0.42, 0.9, -0.645, 1.42, 0, { b: 0 });
  k.mat(L.wood, 0xc9a478, { weather: 2 }).cyl([0.6, 0.6, 0], [0.6, 3.4, 0], 0.05, 0.03, 8); k.mat(L.plain, 0xd9cfb8).tube([[0.6, 3.3, 0], [2, 2.2, 0], [3.3, 1.42, 0]], 0.01, 4); k.tube([[0.6, 3.3, 0], [-0.8, 2.5, 0], [-2.4, 1.9, 0]], 0.01, 4);
  for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; k.mat(L.plain, [0xd9402f, 0xf0c63a, 0x3f9a78, 0x3f7fb0, 0xf4ecda][i], { weather: 0 }).sheet(2, 1, (u, v) => [0.6 + 2.7 * t + u * 0.3 - 0.15, 3.3 - 2.0 * t + 0.35 * t * (1 - t) - 0.02 - v * 0.26 * (1 - u * 0.9), 0.02 * Math.sin(u * 5)], { two: true }); }
  for (const s of [-1, 1]) { k.push(2.72, 0.98, s * 0.42, s > 0 ? 0.42 : Math.PI - 0.42); k.mat(L.plain, 0xf7f2e4, { weather: 0 }).rock(0.17, 0.11, 0.03, 0, 0, 0, { det: 2, rough: 0, sq: 0 }); k.mat(L.plain, 0x14181a, { weather: 0 }).rock(0.065, 0.065, 0.04, 0.02, 0, 0.005, { det: 1, rough: 0, sq: 0 }); k.pop(); }
  for (let i = 0; i < 3; i++) { k.mat(L.plain, 0x3f8f86, { weather: 0 }).lathe([[0.001, 0], [0.2, 0], [0.24, 0.26], [0.2, 0.26], [0.001, 0.06]], 12, 1.2 + i * 0.5, 0.64, 0.25 - i * 0.25); } k.mat(L.plain, 0xe8803f, { weather: 0 }); for (const x of [-2.2, 0.1, 2]) k.rock(0.14, 0.17, 0.14, x, 0.78, 1.0 - Math.abs(x) * 0.1, { det: 1, rough: 0, sq: 0 });
}
/** Wooden sampan of the delta selling fruit from the water, what it sells hung on a tall pole. Origin at the waterline. */
export function sampan(k: Kit) {
  hull(k, 5.6, 1.25, 0.5, 0x7a5a3e, 0xb98d5e, k.detail > 0.9 ? 20 : 12, 8); k.mat(L.wood, 0xa98660, { weather: 4 }); for (let i = -4; i <= 4; i++) k.box(0.42, 0.025, 1.02 - 0.04 * i * i, i * 0.46, 0.34, 0, { b: 0 });
  k.mat(L.wood, 0xc9a478, { weather: 2 }).cyl([1.5, 0.3, 0], [1.62, 4.0, 0.04], 0.028, 0.018, 6); for (const s of [-1, 1]) k.beam([-2.5, 0.75, s * 0.42], [0.3, 0.42, s * 0.62], 0.035, 0.035, { b: 0 });
  const heap = (x: number, w: number, c: number, r: number, n: number, sy = 1) => { k.mat(L.plain, c, { weather: 0, vary: 0.08 }); const m = k.detail > 0.6 ? n : Math.ceil(n * 0.55), q = k.detail > 0.6 ? 1 : 1.25; for (let i = 0; i < m; i++) { const a = i * 2.4, d = Math.sqrt(i / m) * w; k.rock(r * q, r * sy * q, r * q, x + Math.cos(a) * d, 0.36 + r * sy * 0.8 + (w - d) * 0.55, Math.sin(a) * d * 0.85, { det: k.detail > 0.9 ? 1 : 0, rough: 0.04, sq: 0 }); } };
  heap(0.72, 0.42, 0x3f7f3f, 0.13, 10); heap(-0.35, 0.44, 0xe0a63a, 0.085, 16, 1.35); heap(-1.3, 0.36, 0xd9503a, 0.07, 14); k.mat(L.plain, 0xe0a63a, { weather: 0 }).rock(0.09, 0.13, 0.09, 1.6, 3.6, 0.12, { det: 1, rough: 0, sq: 0 }); k.mat(L.plain, 0x3f7f3f, { weather: 0 }).rock(0.12, 0.12, 0.12, 1.58, 3.2, -0.12, { det: 1, rough: 0, sq: 0 });
}
/** Water coconut (dừa nước): stiff fronds straight out of the mud, no trunk. */
export function waterCoconut(pl: Plants, x: number, y: number, z: number, s: number, seed: number) {
  const r = rng(seed), n = pl.density < 0.5 ? 6 : 9, m = pl.density < 0.5 ? 7 : 12; for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r(), len = (2.6 + r() * 1.4) * s, D: V3 = [Math.cos(a), 0, Math.sin(a)], S: V3 = [-D[2], 0, D[0]], lean = 0.22 + 0.3 * r(), P = (t: number): V3 => [x + D[0] * (0.15 + lean * len * t * (0.4 + 0.6 * t)), y + len * t * (1 - 0.22 * t * lean), z + D[2] * (0.15 + lean * len * t * (0.4 + 0.6 * t))]; pl.blade(P(0), [D[0] * lean * 0.7, 1, D[2] * lean * 0.7], len, 0.07 * s, 0x8f9a4a, { bend: lean * 0.5, dir: D, sway: 0.08, face: S });
    for (let j = 1; j <= m; j++) { const t = 0.24 + (0.76 * j) / m, p = P(t), l = (0.95 - 0.5 * Math.abs(t - 0.55)) * s; for (const e of [-1, 1]) pl.blade(p, [S[0] * e * 0.8 + D[0] * 0.25, 0.62, S[2] * e * 0.8 + D[2] * 0.25], l, (1.1 / m + 0.02) * s, [0x4f7f34, 0x6b9a40, 0x5c8c3a][(i + j) % 3], { bend: 0.35, dir: [S[0] * e, -0.4, S[2] * e], seg: 1, sway: 0.14, face: D, tip: 0.1 }); }
  }
}
function thung(k: Kit) { // woven basket boat, turned over to dry or right way up
  k.mat(L.thatch, 0xe0c090, { weather: 2, vary: 0.05 }).lathe([[0.001, 0.02], [0.55, 0.05], [0.88, 0.2], [1.02, 0.45], [1.0, 0.62]], 26); k.mat(L.thatch, 0xb99a6a, { weather: 0 }).lathe([[0.96, 0.62], [0.97, 0.45], [0.84, 0.24], [0.5, 0.1], [0.001, 0.08]].reverse() as [number, number][], 26);
  k.mat(L.thatch, 0xb99a6a, { weather: 0 }).sheet(24, 5, (u, v) => { const a = -u * 6.2832, P: [number, number][] = [[0, 0.09], [0.5, 0.1], [0.84, 0.24], [0.95, 0.42], [0.97, 0.55], [0.97, 0.62]], p = P[Math.round(v * 5)]; return [Math.sin(a) * p[0], p[1], Math.cos(a) * p[0]]; }, { two: true });
  k.mat(L.wood, 0xc9a06a, { weather: 2 }).tube(ring(1.0, 0.63, 24), 0.045, 6); k.box(1.86, 0.03, 0.22, 0, 0.42, 0); k.beam([-0.3, 0.45, -0.8], [0.6, 0.72, 0.9], 0.04, 0.04); k.box(0.16, 0.015, 0.4, 0.68, 0.74, 1.05, { r: [-0.28, 0.45, 0] });
}
const PALETTE = { fruit: [[0xe8913a, 0.055], [0xd9c03f, 0.06], [0xc9402f, 0.05], [0x8fb54a, 0.065], [0xc93a6a, 0.075]], veg: [[0x5f8f3a, 0.09], [0xe07a35, 0.05], [0xd0402f, 0.045], [0x7a4a7a, 0.06], [0x9ab85a, 0.08]], fish: [[0xb9c6cc, 0.09], [0xd98a78, 0.08], [0x8fa3ad, 0.1], [0xe0b0a0, 0.05], [0xc9d3d6, 0.07]] } as const;
export function stall(k: Kit, pl: Plants, goods: (typeof STALLS)[number]['goods'], n: number) {
  k.mat(L.wood, 0xa97e52, { weather: 2 }); for (const x of [-1.35, 1.35]) for (const z of [-0.6, 0.6]) k.box(0.06, 0.78, 0.06, x, 0.39, z); k.box(2.8, 0.05, 1.4, 0, 0.8, 0, { b: 0.008 }); k.box(2.7, 0.04, 1.2, 0, 0.25, 0, { b: 0 });
  k.mat(L.plain, [0x3f8a6a, 0xc9503a, 0x3f7fa0, 0xe0a33a][n % 4], { weather: 1 }).sheet(k.detail > 0.9 ? 14 : 8, 1, (u, v) => [-1.4 + 2.8 * u, 0.8 - 0.42 * v, 0.71 + 0.02 * Math.sin(u * 60) * v], { two: true });
  const r = k.rnd, fine = k.detail > 0.9, seg = fine ? 14 : k.detail > 0.6 ? 9 : 7, m = fine ? 12 : k.detail > 0.6 ? 11 : 7, det = fine ? 1 : 0, big = fine ? 1 : k.detail > 0.6 ? 1.08 : 1.3; for (let i = 0; i < 5; i++) for (const row of [0, 1]) {
    const x = -1.1 + i * 0.55, z = 0.32 - row * 0.62, y = 0.83 + row * 0.12; k.push(x, y, z, 0, 0.22);
    k.mat(L.thatch, 0xd9b888, { weather: 0 }).lathe([[0.001, 0], [0.2, 0], [0.255, 0.12], [0.235, 0.12], [0.001, 0.07]], seg);
    if (goods === 'fruit' || goods === 'veg' || goods === 'fish') { const [c, s] = PALETTE[goods][(i + row * 2 + n) % 5]; for (let j = 0; j < m; j++) { const a = j * 2.4, q = Math.sqrt(j / m) * 0.17; if (goods === 'fish') k.mat(L.metal, c, { metal: 0.35, weather: 0, vary: 0.1 }).rock(0.13, 0.025, 0.035, Math.cos(a) * q * 0.4, 0.1 + j * 0.006, Math.sin(a) * q, { det, rough: 0, sq: 0, ry: 0.3 * r() }); else k.mat(L.plain, c, { weather: 0, vary: 0.14 }).rock(s * big, s * 0.92 * big, s * big, Math.cos(a) * q, 0.1 + (0.17 - q) * 0.55, Math.sin(a) * q, { det, rough: 0.06, sq: 0 }); } }
    else if (goods === 'spice') k.mat(L.dirt, [0xe0a030, 0xb5402a, 0x8a5a30, 0xd9c090, 0x7a8a40][(i + row) % 5], { weather: 0, vary: 0.05 }).lathe([[0.22, 0.09], [0.12, 0.19], [0.001, 0.26]], seg);
    else if (goods === 'baskets') { k.mat(L.thatch, [0xe0c090, 0xc99c62, 0xb5703f][(i + row) % 3], { weather: 0 }).lathe([[0.001, 0.06], [0.13, 0.06], [0.2, 0.2], [0.19, 0.34], [0.13, 0.42]], seg); k.tube([[-0.12, 0.42, 0], [0, 0.56, 0], [0.12, 0.42, 0]], 0.01, 5); }
    else { shrub(k, pl, 0, 0.08, 0, 0.18, 0.28, [GREEN.mid, GREEN.fresh], 0.06, [0xe85a7a, 0xf3d04a, 0xf6f1e6, 0xb57ad0, 0xe8803f][(i + row) % 5], 16); }
    k.pop();
  }
}
/** Low plastic table instead of a bistro one: noodles, coffee on the pavement and market street. */
const pavementTable = (i: Item) => i.zone === 'east' || (i.zone === 'plaza' && (i.x === -9.6 || i.x === -6.7 || i.x === -17));
/** Draw one item. `k` holds big pieces, `f` the small ones that disappear with distance. */
export function item(k: Kit, f: Kit, pl: Plants, sg: Signs, i: Item, y: number) {
  const t = ['lamp', 'umbrella', 'boat', 'thung', 'cart', 'planter'].includes(i.kind) ? k : f, c = i.c ?? 0xffffff; t.push(i.x, y, i.z, i.rot);
  switch (i.kind) {
    case 'lamp': if (i.zone === 'east' && i.z === -94.3) pole(t); else lamp(t); break; case 'bench': bench(t); break; case 'umbrella': umbrella(t, c); break; case 'cart': cart(t, sg, c); break; case 'boat': fishingBoat(t, c); break; case 'thung': thung(t); break;
    case 'bicycle': t.push(0, 0, 0, 0, 0.1); bicycle(t, c); t.pop(); break;
    case 'table': if (pavementTable(i)) { t.push(0, 0, 0, -i.rot); lowTable(t, i.x < 0 ? 0x2f6fb0 : 0xc9402f); t.pop(); break; } roundTable(t, 0, 0, 0.38, c); for (let j = 0; j < 2; j++) t.mat(L.plain, 0xf4f0e6, { weather: 0, rough: 0.5 }).lathe([[0.001, 0], [0.03, 0], [0.04, 0.07], [0.034, 0.07], [0.001, 0.05]], 10, 0.14 - j * 0.3, 0.735, 0.1 - j * 0.16); t.mat(L.plain, 0x3f7f8a, { weather: 0, rough: 0.4 }).lathe([[0.001, 0], [0.035, 0], [0.045, 0.05], [0.02, 0.11], [0.024, 0.13], [0.001, 0.13]], 10, 0.02, 0.735, -0.14); break;
    case 'chairs': if (pavementTable(i)) { if (i.x !== -9.6 && i.x !== -17) for (let j = 0; j < 4; j++) { const a = j * 1.5708 - i.rot + 0.1 * (j - 1.5); plasticStool(t, Math.sin(a) * 0.56, Math.cos(a) * 0.56, [0xc9402f, 0x2f6fb0, 0x2f8f6a][(j + Math.abs(Math.round(i.x))) % 3]); } break; } for (let j = 0; j < 3; j++) { const a = j * 2.094 + 0.5; t.push(Math.sin(a) * 0.74, 0, Math.cos(a) * 0.74, a + Math.PI); chair(t, [0xf0e2c4, 0xc9503a, 0x3f7f8a][Math.abs(Math.round(i.x)) % 3]); t.pop(); } break;
    case 'planter': { t.mat(L.stone, 0xe9dcc6, { weather: 6 }).lathe([[0.001, 0], [0.34, 0], [0.34, 0.08], [0.2, 0.18], [0.2, 0.26], [0.5, 0.56], [0.55, 0.72], [0.55, 0.78], [0.47, 0.78], [0.44, 0.7], [0.001, 0.68]], 22); shrub(t, pl, 0, 0.62, 0, 0.56, 0.86, [GREEN.deep, GREEN.mid, 0x5f8f3a], 0.085, i.x < 0 ? 0xd9307a : 0xe8603a, 90); break; }
    case 'pots': potPlant(t, pl, 0, 0, 0, 1.25, 0xb5643c, Math.abs(Math.round(i.z * 1.3)) % 4); potPlant(t, pl, 0.42, 0, 0.12, 0.8, 0x4f7a86, 1); potPlant(t, pl, -0.36, 0, 0.18, 0.7, 0xd9cbb0, 3); break;
    case 'bollard': t.mat(L.stone, 0xd9cfbd, { weather: 5 }).lathe([[0.001, 0], [0.13, 0], [0.11, 0.08], [0.095, 0.66], [0.12, 0.7], [0.12, 0.76], [0.08, 0.86], [0.001, 0.89]], 14); break;
    case 'bin': t.mat(L.paint, 0x3f6b4d, { weather: 3 }).lathe([[0.001, 0.04], [0.21, 0.04], [0.25, 0.75], [0.27, 0.78], [0.2, 0.92], [0.001, 0.97]], 16); t.mat(L.plain, 0x15140f).box(0.24, 0.12, 0.02, 0, 0.84, 0.225, { r: [-0.45, 0, 0], b: 0 }); break;
    case 'board': for (const s of [-1, 1]) { t.push(0, 0, s * 0.14, s > 0 ? 0 : Math.PI, 0); t.push(0, 0.02, 0, 0, -0.13); t.mat(L.wood, 0x8a5f3a, { weather: 1 }).box(0.62, 1.0, 0.03, 0, 0.5, 0, { b: 0.01 }); sg.face(t, 0.53, 0.84, 0, 0.53, 0.018, i.zone === 'east' ? 'Hàng mới về\náo lụa\nnón lá\nvải bông' : i.x > 0 ? 'Mới ra lò\nbánh mì thịt\nbánh mì trứng\nsữa đậu nành' : 'Hôm nay\ncà phê sữa đá\ntrà tắc\nbạc xỉu', '', { bg: '#23302b', ink: '#f4ecd6', chalk: true }); t.pop(); t.pop(); } break;
    case 'lounger': t.mat(L.wood, 0xd0a874, { weather: 2 }); for (let j = 0; j < 9; j++) t.box(0.6, 0.025, 0.1, 0, 0.32, -0.25 + j * 0.125, { b: 0 }); for (let j = 0; j < 5; j++) t.box(0.6, 0.025, 0.1, 0, 0.36 + j * 0.09, -0.35 - j * 0.09, { r: [0.78, 0, 0], b: 0 }); for (const s of [-1, 1]) { t.box(0.05, 0.05, 1.3, s * 0.3, 0.29, 0.2, { b: 0 }); for (const z of [-0.35, 0.75]) t.box(0.05, 0.3, 0.05, s * 0.3, 0.15, z, { b: 0 }); } t.mat(L.plain, c, { weather: 0 }).sheet(4, 8, (u, v) => [(u - 0.5) * 0.5, v < 0.5 ? 0.35 : 0.35 + (v - 0.5) * 0.9, 0.78 - v * 2.1 + (v > 0.5 ? (v - 0.5) * 1.1 : 0)], { two: true, thick: 0.02 }); break;
    case 'signpost': { t.mat(L.wood, 0x8a6a4a, { weather: 3 }).box(0.12, 2.7, 0.12, 0, 1.35, 0, { b: 0.012 }); t.box(0.16, 0.06, 0.16, 0, 2.72, 0, { top: [0.4, 0.4] });
      const S: [string, string, number][] = i.z > -20 ? [['Bến Nắng', 'Town', 0.1], ['Vườn Cỏ', 'Gardens', Math.PI - 0.5]] : [['Đường Lồng Đèn', 'Lantern Street', 1.35], ['Chợ Bến', 'Market', -1.35], ['Bãi Biển', 'Beach', 0.12]];
      S.forEach(([a, b, ry], j) => { t.push(0, 2.38 - j * 0.42, 0, i.z > -20 ? ry : 0); const d = i.z > -20 ? 1 : j === 0 ? -1 : 1; t.mat(L.paint, [0x2f6b66, 0xa8432f, 0x35566f][j], { weather: 2 }).box(1.25, 0.33, 0.04, d * 0.45, 0, 0.085, { b: 0.01 }); sg.face(t, 1.15, 0.29, d * 0.45, 0, 0.107, a, b, { bg: ['#2f6b66', '#a8432f', '#35566f'][j], ink: '#fbf3df' }); t.pop(); }); break; }
    case 'well': t.mat(L.rubble, 0xffffff, { weather: 7 }).lathe([[0.95, 0], [0.92, 0.72], [0.7, 0.74], [0.68, 0.1]], 24); t.mat(L.stone, 0xe2d6c0, { weather: 6 }).lathe([[0.98, 0.7], [1.0, 0.82], [0.66, 0.84], [0.66, 0.7]], 24); t.mat(L.plain, 0x0c1414, { rough: 0.1, weather: 0 }).lathe([[0.7, 0.25], [0.001, 0.25]], 20); break;
    default: break;
  }
  t.pop();
}
