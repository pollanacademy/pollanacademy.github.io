import { hash2 } from '../core/noise.ts';

/**
 * The pattern of rice, vegetables and small orchards on the plain. A track with a canal runs straight every few rows, as they are dug; between
 * them the banks bend a little and every plot has its own size, so that no grid shows. Plots side by side are mostly planted at the same time.
 * The ground is painted with it and crops are planted by it, so both ask here; GLSL and TypeScript give the same plots.
 */
export const ROW = 27, TRACK = 5, BANK = 0.45, C = Math.cos(0.32), S = Math.sin(0.32);
/** Width of the track and of the canal along it. */
export const TRACK_W = 3.2, CANAL_W = 3.4;
export type Crop = 'young' | 'rice' | 'ripe' | 'flooded' | 'greens' | 'grove';
/** Values of a plot below which each crop stands. */
export const CROPS: readonly (readonly [number, Crop])[] = [[0.30, 'young'], [0.62, 'rice'], [0.80, 'ripe'], [0.92, 'flooded'], [0.96, 'greens'], [1.01, 'grove']];
export interface Plot { col: number; row: number; crop: Crop; /** 0..1 for each plot: which trees stand in a grove */ own: number; /** metres to the bank round the plot; below 0 on the bank */ edge: number; /** on the track between fields */ track: boolean; /** metres from the bank of the canal beside the track, below 0 outside it */ canal: number }

export const hasTrack = (row: number) => ((row % TRACK) + TRACK) % TRACK === 0;
/** How a row is cut into plots: usual width, shift, how far the cuts lean, and how much their places vary. */
export function cuts(row: number) { const wide = hasTrack(row), w = 34 + 34 * hash2(row, 71); return { w: wide ? w : w * 1.25, off: 60 * hash2(row, 13), lean: wide ? 0 : (hash2(row, 29) - 0.5) * 0.8, vary: wide ? 0 : 0.55 }; }
/** Where a row begins, across the rows, at `u` metres along them. */
export function rowLine(row: number, u: number): number { return hasTrack(row) ? row * ROW : row * ROW + 14 * (hash2(row, 31) - 0.5) + 2.2 * Math.sin(u * 0.031 + 6.283 * hash2(row, 57)) + 0.9 * Math.sin(u * 0.083 + row * 1.7); }
const cutAt = (row: number, col: number, k = cuts(row)) => col * k.w + k.vary * k.w * (hash2(col, row + 7000) - 0.5);
/** The value of a plot that says what grows there. */
export function valueOf(row: number, col: number): number {
  const k = cuts(row), b = hash2(Math.floor(((col + 0.5) * k.w - k.off) / 210), Math.floor(row / TRACK) + 900), own = hash2(col, row), h = hash2(col + 311, row);
  const [kind, wide] = own > 0.42 ? (b < 0.36 ? [0.16, 0.2] : b < 0.86 ? [0.46, 0.2] : [0.86, 0.06]) : own > 0.27 ? [0.46, 0.2] : own > 0.17 ? [0.16, 0.2] : own > 0.14 ? [0.71, 0.1] : own > 0.115 ? [0.86, 0.06] : own > 0.08 ? [0.94, 0.02] : [0.98, 0.02];
  return kind + wide * (h - 0.5);
}
const cropOf = (k: number) => CROPS.find(c => k < c[0])![1];
export function plotAt(x: number, z: number): Plot {
  const u = x * C + z * S, v = -x * S + z * C; let row = Math.floor(v / ROW); if (v < rowLine(row, u)) row--; else if (v >= rowLine(row + 1, u)) row++;
  const k = cuts(row), q = u + k.off - k.lean * (v - row * ROW); let col = Math.floor(q / k.w); if (q < cutAt(row, col, k)) col--; else if (q >= cutAt(row, col + 1, k)) col++;
  const fv = v - rowLine(row, u), top = rowLine(row + 1, u) - v, wide = hasTrack(row), lo = wide ? fv - TRACK_W - CANAL_W : fv, l = 1 / Math.hypot(1, k.lean);
  return { col, row, crop: cropOf(valueOf(row, col)), own: hash2(col + 311, row), edge: Math.min((q - cutAt(row, col, k)) * l, (cutAt(row, col + 1, k) - q) * l, lo, top) - BANK, track: wide && fv < TRACK_W, canal: wide ? Math.min(fv - TRACK_W, TRACK_W + CANAL_W - fv) : -1 };
}
/** The plots of a row that may reach between `u0` and `u1`: the crop, how long the plot is, and a way from its own sides (0..1, 0..1) to places along and across the rows. */
export function plotsOf(row: number, u0: number, u1: number): { col: number; crop: Crop; w: number; at(s: number, t: number): [number, number] }[] {
  const k = cuts(row), lean = Math.abs(k.lean) * ROW * 1.4, wide = hasTrack(row) ? TRACK_W + CANAL_W : 0, o: ReturnType<typeof plotsOf> = [];
  for (let col = Math.floor((u0 + k.off - lean) / k.w) - 1; col <= Math.ceil((u1 + k.off + lean) / k.w); col++) {
    const a = cutAt(row, col, k) + BANK, b = cutAt(row, col + 1, k) - BANK;
    o.push({ col, crop: cropOf(valueOf(row, col)), w: b - a, at(s, t) { let v = (row + t) * ROW, u = 0; for (let i = 0; i < 4; i++) { u = a + (b - a) * s - k.off + k.lean * (v - row * ROW); const lo = rowLine(row, u) + wide + BANK, hi = rowLine(row + 1, u) - BANK; v = lo + (hi - lo) * t; } return [u, v]; } });
  }
  return o;
}
const f = (n: number) => n.toFixed(6);
export const FIELD_GLSL = /* glsl */ `
float hash2u(int x, int y){ uint h = (uint(x)*374761393u) ^ (uint(y)*668265263u); h = (h ^ (h >> 13u))*1274126177u; return float(h ^ (h >> 16u))/4294967296.; }
float rowLine(float r, float u){ if (mod(r, ${TRACK.toFixed(1)}) < .5) return r*${ROW.toFixed(1)}; int R = int(r); return r*${ROW.toFixed(1)} + 14.*(hash2u(R, 31) - .5) + 2.2*sin(u*.031 + 6.283*hash2u(R, 57)) + .9*sin(u*.083 + r*1.7); }
float valueOf(int R, int c, float w, float off){
  float b = hash2u(int(floor(((float(c) + .5)*w - off)/210.)), int(floor(float(R)/${TRACK.toFixed(1)})) + 900), own = hash2u(c, R), h = hash2u(c + 311, R);
  vec2 k = own > .42 ? (b < .36 ? vec2(.16, .2) : b < .86 ? vec2(.46, .2) : vec2(.86, .06)) : own > .27 ? vec2(.46, .2) : own > .17 ? vec2(.16, .2) : own > .14 ? vec2(.71, .1) : own > .115 ? vec2(.86, .06) : own > .08 ? vec2(.94, .02) : vec2(.98, .02);
  return k.x + k.y*(h - .5); }
/** x: metres to the bank, y: which crop 0..1, z: 1 on the track, 2 in the canal, w: metres along the rows */
vec4 plotAt(vec2 p){
  vec2 q = vec2(p.x*${f(C)} + p.y*${f(S)}, -p.x*${f(S)} + p.y*${f(C)}); float r = floor(q.y/${ROW.toFixed(1)}), l0 = rowLine(r, q.x), l1 = rowLine(r + 1., q.x);
  if (q.y < l0) { r -= 1.; l1 = l0; l0 = rowLine(r, q.x); } else if (q.y >= l1) { r += 1.; l0 = l1; l1 = rowLine(r + 1., q.x); }
  int R = int(r); float wide = step(mod(r, ${TRACK.toFixed(1)}), .5), w = (34. + 34.*hash2u(R, 71))*mix(1.25, 1., wide), off = 60.*hash2u(R, 13), lean = (1. - wide)*(hash2u(R, 29) - .5)*.8, vary = (1. - wide)*.55, u = q.x + off - lean*(q.y - r*${ROW.toFixed(1)}), c = floor(u/w);
  float c0 = c*w + vary*w*(hash2u(int(c), R + 7000) - .5), c1 = (c + 1.)*w + vary*w*(hash2u(int(c) + 1, R + 7000) - .5);
  if (u < c0) { c -= 1.; c1 = c0; c0 = c*w + vary*w*(hash2u(int(c), R + 7000) - .5); } else if (u >= c1) { c += 1.; c0 = c1; c1 = (c + 1.)*w + vary*w*(hash2u(int(c) + 1, R + 7000) - .5); }
  float fv = q.y - l0;
  return vec4(min(min(u - c0, c1 - u)*inversesqrt(1. + lean*lean), min(fv - ${(TRACK_W + CANAL_W).toFixed(1)}*wide, l1 - q.y)) - ${BANK.toFixed(2)}, valueOf(R, int(c), w, off), wide*(step(fv, ${TRACK_W.toFixed(1)}) + 2.*step(${TRACK_W.toFixed(1)}, fv)*step(fv, ${(TRACK_W + CANAL_W).toFixed(1)})), u); }
`;
