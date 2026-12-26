/** The sales desk, the waiting corner and what stands about in the hall. */
import { Kit, type V3 } from '../world/kit.ts';
import { rng } from '../core/noise.ts';
import { DESK, LOUNGE } from './plan.ts';
import { M } from './skin.ts';

const set = (k: Kit, kind: number, c: number, rough = 1, metal = 0, vary = 0, glow = 0) => k.mat(kind, c, { weather: 0, vary, rough, metal, glow });
const BRASS = 0xb08a52, LEATHER = 0x8a5a38, TOP = 0x23211f;
/** A cushion: a box whose faces swell a little. */
function cushion(k: Kit, w: number, h: number, d: number, x: number, y: number, z: number, puff = 0.03) {
  for (const s of [1, -1]) k.sheet(8, 6, (u, v) => { const a = u * 2 - 1, b = v * 2 - 1, e = Math.min(1, (1 - Math.abs(a) ** 6) * (1 - Math.abs(b) ** 6)); return [x + (a * w) / 2, y + s * (h / 2 - 0.035 + e * 0.035 + puff * (1 - a * a) * (1 - b * b)), z + (b * d) / 2]; }, { flip: s > 0 });
  const n = 28, ring = (t: number, y0: number, out: number): V3 => { const a = (t / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 5, q = (Math.abs(c) ** p + Math.abs(s) ** p) ** (-1 / p); return [x + c * q * (w / 2 + out), y0, z + s * q * (d / 2 + out)]; };
  k.sheet(n, 4, (u, v) => ring(u * n, y + (v - 0.5) * (h - 0.05), 0.012 * Math.sin(v * Math.PI)), { flip: false });
}
function desk(k: Kit) {
  k.push(DESK.x, 0, DESK.z, DESK.yaw); set(k, M.plain, 0x0e0e0f, 1); k.box(2.5, 0.09, 0.62, 0, 0.045, 0, { b: 0 }); set(k, M.wood, 0x4b3424, 0.8); k.box(2.56, 0.86, 0.6, 0, 0.52, 0, { b: 0.01 });
  for (let i = 0; i < 40; i++) { const x = -1.25 + i * 0.0641; k.push(x, 0.1, -0.3); k.lathe([[0.027, 0], [0.027, 0.83]], 10); k.pop(); }
  set(k, M.stone, TOP, 0.3); k.box(2.72, 0.05, 0.78, 0, 1.0, 0, { b: 0.008 }); set(k, M.lamp, 0xffc684, 1, 0, 0, 0.16); k.box(2.5, 0.012, 0.012, 0, 0.955, -0.335, { b: 0 }); set(k, M.metal, BRASS, 0.5, 0.9); k.box(2.58, 0.02, 0.62, 0, 0.965, 0, { b: 0.003 });
  // screen, keys, folders, a bell, a little pot
  set(k, M.metal, 0xb9bdc0, 0.6, 0.9); k.box(0.24, 0.012, 0.18, 0.55, 1.031, 0.08, { b: 0.004 }); k.box(0.03, 0.22, 0.02, 0.55, 1.13, 0.11, { b: 0.004 }); set(k, M.plain, 0x111214, 0.4); k.box(0.62, 0.37, 0.022, 0.55, 1.34, 0.08, { b: 0.006, r: [0.08, 0, 0] }); k.box(0.42, 0.014, 0.14, 0.55, 1.033, 0.3, { b: 0.004 });
  for (let i = 0; i < 3; i++) { set(k, M.plain, [0xe9e2d4, 0x1f4a42, 0xe9e2d4][i], 0.8); k.box(0.22, 0.008, 0.3, -0.62 + i * 0.012, 1.03 + i * 0.008, -0.02, { b: 0.001, r: [0, 0.1 - i * 0.09, 0] }); }
  set(k, M.wood, 0x2f2118, 0.7); k.box(0.26, 0.018, 0.16, -0.18, 1.034, 0.05, { b: 0.004 }); for (let i = 0; i < 3; i++) { set(k, M.plain, 0x17181a, 0.5); k.box(0.034, 0.013, 0.06, -0.25 + i * 0.07, 1.05, 0.04, { b: 0.005 }); set(k, M.metal, 0xcfd2d4, 0.4, 0.95); k.box(0.009, 0.004, 0.045, -0.25 + i * 0.07, 1.049, 0.09, { b: 0 }); }
  set(k, M.metal, 0xcfd2d4, 0.35, 0.95); k.lathe([[0.001, 0], [0.042, 0], [0.042, 0.008], [0.036, 0.03], [0.015, 0.045], [0.004, 0.047], [0.004, 0.056], [0.001, 0.056]], 20, -1.02, 1.026, -0.14); set(k, M.plain, 0xf0ece2, 0.4); k.lathe([[0.001, 0], [0.05, 0], [0.075, 0.05], [0.07, 0.11], [0.06, 0.11], [0.06, 0.09], [0.001, 0.09]], 22, 1.08, 1.026, 0); leaves(k, 1.08, 1.12, 0, 9, 0.2, 0x3f6a3a); k.pop();
  // chair behind it, two stools before it
  chair(k, DESK.x - 0.1, DESK.z + 0.95, 0);
}
function chair(k: Kit, x: number, z: number, yaw: number) { k.push(x, 0, z, yaw); set(k, M.metal, 0xb9bdc0, 0.5, 0.95); for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.beam([0, 0.09, 0], [Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.3], 0.035, 0.022, { b: 0.004 }); k.lathe([[0.001, 0], [0.026, 0], [0.026, 0.045], [0.001, 0.045]], 10, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); } k.cyl([0, 0.09, 0], [0, 0.42, 0], 0.028, 0.022, 12); set(k, M.cloth, 0x2b2c2e, 1.3); cushion(k, 0.5, 0.09, 0.48, 0, 0.47, 0); k.sheet(8, 10, (u, v) => { const a = u * 2 - 1; return [a * 0.23 * (1 - 0.18 * v * v), 0.56 + v * 0.58, 0.25 + 0.05 * v - 0.05 * (a * a) + 0.035 * Math.sin(v * 3)]; }, { two: true, thick: 0.03 }); k.pop(); }
/** Broad leaves on stems out of one spot. */
export function leaves(k: Kit, x: number, y: number, z: number, n: number, len: number, c: number, seed = 5, slim = 0.17) {
  const r = rng(seed); for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r() * 0.5, up = 0.5 + 0.9 * (1 - i / n), l = len * (0.7 + 0.5 * r()), w = l * slim, dx = Math.cos(a), dz = Math.sin(a); set(k, M.plain, c, 0.9, 0, 0.16);
    k.sheet(2, 5, (u, v) => { const s = u * 2 - 1, wide = w * Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94)) ** 0.8 * (v < 0.25 ? v / 0.25 : 1), o = l * v * (0.35 + 0.75 * v) * (1.15 - up * 0.4), h = l * (up * v - 0.62 * v * v); return [x + dx * o - dz * s * wide, y + h - Math.abs(s) * wide * -0.35, z + dz * o + dx * s * wide]; }, { two: true });
  }
}
function plant(k: Kit, x: number, z: number, tall: number, seed: number) { set(k, M.concrete, 0x3b3a38, 1.2); k.lathe([[0.001, 0], [0.24, 0], [0.31, 0.5], [0.29, 0.52], [0.27, 0.5], [0.27, 0.44], [0.001, 0.44]], 28, x, 0, z); const r = rng(seed); for (let i = 0; i < 4; i++) { const a = i * 1.7, h = tall * (0.45 + 0.17 * i), tx = x + Math.cos(a) * 0.12 * i * 0.5, tz = z + Math.sin(a) * 0.12 * i * 0.5; set(k, M.plain, 0x5d4a34, 1.6); k.tube([[x + Math.cos(a) * 0.07, 0.42, z + Math.sin(a) * 0.07], [(x + tx) / 2 + (r() - 0.5) * 0.08, h * 0.55, (z + tz) / 2], [tx, h, tz]], 0.017, 7); leaves(k, tx, h, tz, 9, tall * 0.36, [0x2f5a31, 0x3d6b38, 0x2a4f2e][i % 3], seed + i); } }
function lounge(k: Kit) {
  k.push(LOUNGE.x, 0, LOUNGE.z); set(k, M.cloth, 0x5c554c, 1.8); k.box(3.3, 0.014, 2.5, 0.35, 0.007, -0.2, { b: 0.004 }); set(k, M.cloth, 0x3f3a34, 1.8); for (const s of [-1, 1]) k.box(3.3, 0.016, 0.05, 0.35, 0.008, -0.2 + s * 1.15, { b: 0 });
  // a leather sofa against the window side, two chairs across, tea between
  const seat = (x: number, z: number, yaw: number, w: number, n: number) => { k.push(x, 0, z, yaw); set(k, M.cloth, LEATHER, 0.75, 0, 0.03); for (let i = 0; i < n; i++) { const c = (w - 0.24) / n, a = -w / 2 + 0.12 + c * (i + 0.5); cushion(k, c - 0.012, 0.17, 0.62, a, 0.39, -0.04); k.push(a, 0.66, 0.29, 0, -0.17 - Math.PI / 2); cushion(k, c - 0.012, 0.15, 0.46, 0, 0, 0); k.pop(); } k.box(w, 0.13, 0.8, 0, 0.245, 0.02, { b: 0.03 }); for (const s of [-1, 1]) k.box(0.12, 0.34, 0.8, s * (w / 2 - 0.06), 0.42, 0.02, { b: 0.03 }); k.box(w, 0.5, 0.1, 0, 0.5, 0.42, { b: 0.03 }); set(k, M.metal, BRASS, 0.5, 0.9); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl([a * (w / 2 - 0.1), 0, 0.02 + b * 0.33], [a * (w / 2 - 0.1), 0.18, 0.02 + b * 0.33], 0.011, 0.014, 8); k.pop(); };
  seat(0.35, 0.85, 0, 2.1, 3); seat(-0.35, -1.25, Math.PI, 0.78, 1); seat(1.05, -1.25, Math.PI, 0.78, 1);
  set(k, M.stone, TOP, 0.3); k.lathe([[0.001, 0.4], [0.46, 0.4], [0.47, 0.41], [0.47, 0.43], [0.46, 0.44], [0.001, 0.44]], 40, 0.35, 0, -0.2); set(k, M.metal, BRASS, 0.5, 0.9); k.lathe([[0.001, 0], [0.24, 0], [0.24, 0.012], [0.03, 0.02], [0.03, 0.39], [0.2, 0.4]], 28, 0.35, 0, -0.2);
  set(k, M.wood, 0x3a271a, 0.7); k.box(0.36, 0.016, 0.24, 0.3, 0.45, -0.24, { b: 0.004 }); set(k, M.plain, 0xe9eef2, 0.3); k.lathe([[0.001, 0], [0.04, 0], [0.062, 0.035], [0.055, 0.075], [0.028, 0.09], [0.028, 0.096], [0.008, 0.105], [0.008, 0.115], [0.001, 0.118]], 20, 0.22, 0.458, -0.24); k.tube([[0.27, 0.49, -0.24], [0.3, 0.5, -0.24], [0.315, 0.535, -0.24]], 0.008, 7); for (const [x, z] of [[0.4, -0.2], [0.4, -0.3], [0.34, -0.17]]) k.lathe([[0.001, 0], [0.013, 0], [0.024, 0.032], [0.021, 0.032], [0.012, 0.006], [0.001, 0.006]], 14, x, 0.458, z);
  k.pop(); plant(k, LOUNGE.x - 1.75, LOUNGE.z + 1.3, 2.1, 21); plant(k, 11.2, 8.5, 2.3, 33);
  // a reading lamp
  set(k, M.metal, BRASS, 0.5, 0.9); const x = LOUNGE.x + 1.85, z = LOUNGE.z + 1.1; k.lathe([[0.001, 0], [0.15, 0], [0.15, 0.015], [0.012, 0.022], [0.012, 1.5]], 20, x, 0, z); k.tube([[x, 1.5, z], [x - 0.02, 1.62, z - 0.05], [x - 0.12, 1.66, z - 0.2]], 0.011, 8); set(k, M.lamp, 0xffd9a8, 1, 0, 0, 0.2); k.lathe([[0.001, 1.52], [0.07, 1.54], [0.1, 1.6], [0.07, 1.68], [0.001, 1.7]], 20, x - 0.14, 0, z - 0.23);
}
export function furniture(k: Kit) { desk(k); lounge(k); plant(k, 11.1, -4.6, 2.2, 57); }
