import { hash2 } from '../core/noise.ts';

/**
 * The pattern of rice and vegetable fields on the plain: long plots between low banks, with a track every few rows.
 * The ground is painted with it and crops are planted by it, so both ask here; GLSL and TypeScript give the same plots.
 */
export const ROW = 27, TRACK = 5, BANK = 0.45, C = Math.cos(0.32), S = Math.sin(0.32);
/** Width of the track and of the canal along it. */
export const TRACK_W = 3.2, CANAL_W = 3.4;
export type Crop = 'young' | 'rice' | 'ripe' | 'flooded' | 'greens';
/** Share of the plots below which each crop stands. */
export const CROPS: readonly (readonly [number, Crop])[] = [[0.30, 'young'], [0.62, 'rice'], [0.80, 'ripe'], [0.92, 'flooded'], [1.01, 'greens']];
export interface Plot { col: number; row: number; crop: Crop; /** metres to the bank round the plot; below 0 on the bank */ edge: number; /** on the track between fields */ track: boolean; /** metres from the bank of the canal beside the track, below 0 outside it */ canal: number }
export function plotAt(x: number, z: number): Plot {
  const u = x * C + z * S, v = -x * S + z * C, row = Math.floor(v / ROW), w = 34 + 34 * hash2(row, 71), q = u + 60 * hash2(row, 13), col = Math.floor(q / w), k = hash2(col, row), fv = v - row * ROW, fu = q - col * w;
  const wide = ((row % TRACK) + TRACK) % TRACK === 0, lo = wide ? fv - TRACK_W - CANAL_W : fv;
  return { col, row, crop: CROPS.find(c => k < c[0])![1], edge: Math.min(fu, w - fu, lo, ROW - fv) - BANK, track: wide && fv < TRACK_W, canal: wide ? Math.min(fv - TRACK_W, TRACK_W + CANAL_W - fv) : -1 };
}
export const FIELD_GLSL = /* glsl */ `
float hash2u(int x, int y){ uint h = (uint(x)*374761393u) ^ (uint(y)*668265263u); h = (h ^ (h >> 13u))*1274126177u; return float(h ^ (h >> 16u))/4294967296.; }
/** x: metres to the bank, y: which crop 0..1, z: 1 on the track, 2 in the canal, w: metres along the rows */
vec4 plotAt(vec2 p){
  vec2 q = vec2(p.x*${C.toFixed(6)} + p.y*${S.toFixed(6)}, -p.x*${S.toFixed(6)} + p.y*${C.toFixed(6)}); float r = floor(q.y/${ROW.toFixed(1)}); int R = int(r);
  float w = 34. + 34.*hash2u(R, 71), u = q.x + 60.*hash2u(R, 13), c = floor(u/w), fv = q.y - r*${ROW.toFixed(1)}, fu = u - c*w, wide = step(mod(r, ${TRACK.toFixed(1)}), .5);
  return vec4(min(min(fu, w - fu), min(fv - ${(TRACK_W + CANAL_W).toFixed(1)}*wide, ${ROW.toFixed(1)} - fv)) - ${BANK.toFixed(2)}, hash2u(int(c), R), wide*(step(fv, ${TRACK_W.toFixed(1)}) + 2.*step(${TRACK_W.toFixed(1)}, fv)*step(fv, ${(TRACK_W + CANAL_W).toFixed(1)})), q.x); }
`;
