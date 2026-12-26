import { dune } from '../shores/dune.ts';
import { GRID, LAYERS, SQUEEZED } from './data.ts';

/** Heights and kinds of ground on the 8 m grid, unpacked the first time somebody asks. */
const W = GRID.w, H = GRID.h, N = W * H;
export type Layer = (typeof LAYERS)[number];

function bytes(s: string): Uint8Array {
  const b = atob(s), o = new Uint8Array(b.length + 8);
  for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i);
  return o;
}
/** Each number was guessed from the ones to its left and above; what is stored is how far the guess was off, as bits of an adaptive range coder. */
function unpack(s: string): Int16Array {
  const src = bytes(s), out = new Int16Array(N), P = new Uint16Array(16 * 64).fill(2048), err = new Int32Array(W + 2), prev = new Int32Array(W + 2);
  let at = 4, range = 0xffffffff, code = ((src[0] << 24) | (src[1] << 16) | (src[2] << 8) | src[3]) >>> 0;
  const bit = (i: number): number => {
    const q = (range >>> 12) * P[i]; let b = 0;
    if (code >= q) { code -= q; range -= q; P[i] -= P[i] >> 4; b = 1; } else { range = q; P[i] += (4096 - P[i]) >> 4; }
    while (range < 16777216) { range = (range * 256) >>> 0; code = ((code * 256) >>> 0) + src[at++]; }
    return b;
  };
  for (let j = 0, n = 0; j < H; j++) {
    err[0] = 0;
    for (let i = 0; i < W; i++, n++) {
      const a = i ? out[n - 1] : j ? out[n - W] : 0, b = j ? out[n - W] : a, c = j ? (i ? out[n - W - 1] : a) : a;
      const lo = Math.min(a, b), hi = Math.max(a, b), guess = c >= hi ? lo : c <= lo ? hi : a + b - c;
      const m = err[i] + prev[i + 1] + prev[i + 2 > W + 1 ? W + 1 : i + 2], base = (m < 6 ? m : Math.min(15, 6 + Math.floor(Math.log2(m / 6) * 2))) * 64;
      let v = 0;
      if (bit(base)) {
        const neg = bit(base + 1); let k = 0; while (bit(base + 2 + k)) k++;
        let u = 1; for (let t = k - 1; t >= 0; t--) u = (u << 1) | bit(base + 16 + Math.min(k, 5) * 8 + Math.min(t, 7));
        v = neg ? -u : u;
      }
      err[i + 1] = Math.abs(v); out[n] = guess + v;
    }
    prev.set(err); prev[W + 1] = 0;
  }
  return out;
}

let heights: Float32Array | undefined;
const layers = new Map<Layer, Uint8Array>();
function load(): Float32Array {
  const q = unpack(SQUEEZED[0]), h = new Float32Array(N);
  for (let i = 0; i < N; i++) h[i] = 40 * Math.expm1(q[i] / 1000) - 11;
  return h;
}
/** Control numbers of the smooth surface through the heights (a cubic B-spline). */
export function controls(): Float32Array { return heights ??= load(); }
/** Sand where the map picture still has rice fields: the fishing village and the shore on both sides of it, the shore under the red dunes. Middle, half sizes, turn in degrees as on the map. */
const SANDS = [{ x: -13, z: 1508, hx: 59, hz: 68, turn: 0 }, { x: 18, z: 1546, hx: 170, hz: 34, turn: 6 }, { x: -1625, z: 1326, hx: 52, hz: 62, turn: -38 }] as const;
function sanded(l: Uint8Array, sand: boolean): Uint8Array {
  for (const q of SANDS) {
    const a = q.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), r = Math.hypot(q.hx, q.hz) + 16, g = (v: number, o: number) => Math.round((v - o) / GRID.step);
    for (let j = g(q.z - r, GRID.z); j <= g(q.z + r, GRID.z); j++) for (let i = g(q.x - r, GRID.x); i <= g(q.x + r, GRID.x); i++) {
      const x = GRID.x + i * GRID.step - q.x, z = GRID.z + j * GRID.step - q.z, d = Math.hypot(Math.max(0, Math.abs(x * c + z * s) - q.hx), Math.max(0, Math.abs(z * c - x * s) - q.hz)), k = Math.max(0, 1 - d / 16), n = j * W + i;
      l[n] = sand ? Math.max(l[n], 15 * k) : l[n] * (1 - k);
    }
  }
  return l;
}
/** One kind of ground, 0..15 on each grid point. */
export function layer(name: Layer): Uint8Array {
  let l = layers.get(name);
  if (!l) { l = Uint8Array.from(unpack(SQUEEZED[1 + LAYERS.indexOf(name)])); layers.set(name, name === 'sand' || name === 'farm' ? sanded(l, name === 'sand') : l); if (name === 'red') for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = dune(GRID.x + i * GRID.step, GRID.z + j * GRID.step); if (q > 0.3) l[j * W + i] = 15; } }
  return l;
}
/** How much of a kind of ground there is at a point, 0..1. */
export function amount(name: Layer, x: number, z: number): number {
  const l = layer(name), u = (x - GRID.x) / GRID.step, v = (z - GRID.z) / GRID.step;
  if (u < 0 || v < 0 || u >= W - 1 || v >= H - 1) return 0;
  const i = Math.floor(u), j = Math.floor(v), fx = u - i, fz = v - j, n = j * W + i;
  return ((l[n] * (1 - fx) + l[n + 1] * fx) * (1 - fz) + (l[n + W] * (1 - fx) + l[n + W + 1] * fx) * fz) / 15;
}
const A = new Float64Array(4), B = new Float64Array(4);
const weights = (t: number, o: Float64Array) => { const s = 1 - t; o[0] = s * s * s / 6; o[1] = (3 * t * t * t - 6 * t * t + 4) / 6; o[2] = (3 * s * s * s - 6 * s * s + 4) / 6; o[3] = t * t * t / 6; };
/** Height of the bare land, as smooth as clay. */
export function clay(x: number, z: number): number {
  const c = controls(), u = (x - GRID.x) / GRID.step, v = (z - GRID.z) / GRID.step;
  if (u < 1 || v < 1 || u >= W - 2 || v >= H - 2) return -9;
  const i = Math.floor(u), j = Math.floor(v); weights(u - i, A); weights(v - j, B);
  let s = 0;
  for (let k = 0; k < 4; k++) { const n = (j - 1 + k) * W + i - 1; s += B[k] * (A[0] * c[n] + A[1] * c[n + 1] + A[2] * c[n + 2] + A[3] * c[n + 3]); }
  return s;
}
