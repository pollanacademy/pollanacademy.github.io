/** The first village of the delta, on the lane beside a canal: where its lane runs, its orchard, and spots in its yards. Data only. */
import { C, ROW, S, TRACK_W } from '../fields.ts';
import { heightAt } from '../../core/ground.ts';
import { YARD, spot } from './place.ts';

const V = 40 * ROW;
/** From metres along the lane and metres across, towards the canal, to the map. */
export const lanePoint = (u: number, v: number): [number, number] => [u * C - (V + v) * S, u * S + (V + v) * C];
/** Ends of the lane that people walk, and half its width. */
export const VILLAGE_LANE = { from: lanePoint(198, TRACK_W / 2), to: lanePoint(476, TRACK_W / 2), half: 0.95 };
/** Turn of all houses on the lane. */
export const FACE = Math.atan2(-S, C);

/** Raised beds with fruit trees and water between them, as in every garden of the delta. Frame as of a farm: front line at the lane, back at -z. */
export const ORCHARD = { ...at(296, -1.8), w: YARD.w, d: 38, /** middles of the beds, half their width */ beds: [-8.8, 0, 8.8], half: 2.9, /** metres of the beds over the field, and of the water */ top: 0.5, water: 0.16 };
function at(u: number, v: number) { const [x, z] = lanePoint(u, v); return { x, z, rot: FACE }; }
/** The pagoda over the canal, behind the second small bridge: court, front to the lane, with its hall. */
export const PAGODA = { ...at(235.6, 7.7), rot: FACE + Math.PI, w: 27, d: 18.4, hall: { hw: 5.6, hd: 3.9, z: -12.6, up: 0.48 } };
/** Culture house of the hamlet over the canal, behind the bridge near the shops: paved court with a volleyball net, house at the back. */
export const CULTURE = { ...at(453.2, 7.7), rot: FACE + Math.PI, w: 24, d: 18, house: { hw: 5.4, hd: 2.9, z: -14.2, up: 0.3, porch: 1.7 } };
/** Gate over the lane where the village begins, read from the main road. */
export const GATE = { ...at(476.4, 1.6), rot: Math.atan2(C, S) };
/** Dragon fruit between the last houses and the main road: posts in rows. */
export const DRAGON: readonly { x: number; z: number; rot: number; seed: number }[] = Array.from({ length: 65 }, (_, i) => ({ ...at(448 + (i % 13) * 3.3, -36.8 - Math.floor(i / 13) * 3.1), rot: FACE, seed: i }));
/** Yards with a row of water jars, by seed. */
export const JARS: readonly (readonly [seed: number, u: number, v: number])[] = [2358, 477, 5579, 2007, 3775].map(f => [f, -3.5, -8] as const);
let level: number | undefined;
/** Height of the field the orchard lies in. */
export function orchardY(): number { if (level === undefined) { level = -1e9; for (const u of [-12, -6, 0, 6, 12]) for (let v = 0; v >= -ORCHARD.d; v -= 6) level = Math.max(level, heightAt(...spot(ORCHARD, u, v))); } return level; }
/** How high the earth stands over the field, u to the side, v out towards the lane; a cross bank in front joins the beds. */
export function bedAt(u: number, v: number): number {
  const { beds, half, top, w, d } = ORCHARD, out = Math.max(Math.abs(u) - w / 2, v - 1.2, -d - v); if (out > 0) return top - out * 0.62; let g = Math.max(0, -5.2 - v); for (const b of beds) g = Math.min(g, Math.max(0, Math.abs(u - b) - half)); g = Math.min(g, Math.max(0, v + d - 1.6));
  return top + 0.05 - Math.min(1.1, g * 1.15);
}
export interface Tree { kind: 'durian' | 'rambutan'; u: number; v: number; seed: number; size: number }
export const TREES: readonly Tree[] = ORCHARD.beds.flatMap((b, i) => Array.from({ length: 5 }, (_, j) => ({ kind: i === 1 ? 'durian' as const : 'rambutan' as const, u: b + (((i * 5 + j * 3) % 4) - 1.5) * 0.22, v: -8.6 - j * 6.1 - (i % 2) * 1.4, seed: i * 31 + j * 7 + 3, size: 0.88 + (((i * 7 + j * 5) % 6) / 6) * 0.26 })));
let court: number | undefined;
/** Height of the court of the pagoda: over the field, a step from the small bridge. */
export function courtY(): number { if (court === undefined) { court = -1e9; for (const u of [-13, -6, 0, 6, 13]) for (let v = 0; v >= -PAGODA.d; v -= 6) court = Math.max(court, heightAt(...spot(PAGODA, u, v))); court += 0.14; } return court; }
/** Floor of the court, the steps and the hall; -1e9 outside. */
export function courtAt(u: number, v: number): number { const { w, d, hall: { hw, hd, z, up } } = PAGODA; if (Math.abs(u) > w / 2 || v > 0 || v < -d) return -1e9; if (Math.abs(u) < hw && Math.abs(v - z) < hd) return courtY() + up; const q = v - z - hd; return courtY() + (Math.abs(u) < 2.2 && q >= 0 && q < 0.96 ? (up * (3 - Math.floor(q / 0.32))) / 4 : 0.02); }
/** What is solid there: u, v, half sizes, height. */
export const COURT_WALLS: readonly (readonly [u: number, v: number, hx: number, hz: number, h: number])[] = (({ w, d, hall: { hw, hd, z, up } }) => { const W = w / 2 - 0.25, F = z + hd, wz = F - 1.9; return [...[-1, 1].flatMap(s => [[s * (4.1 + W) / 2, -0.3, (W - 4.1) / 2 + 0.1, 0.14, 1.2], [s * W, -d / 2, 0.14, d / 2, 1.2], [s * 1.65, -0.3, 0.3, 0.3, 4], [s * 3.85, -0.3, 0.26, 0.26, 3], [s * (hw - 0.45), F - 0.4, 0.18, 0.18, 4], [s * 1.9, F - 0.4, 0.18, 0.18, 4], [s * 2.9, F + 0.6, 0.25, 0.25, 0.8], [s * 2.6, -3.2, 0.25, 0.25, 0.8]] as const), [0, -d + 0.25, W, 0.14, 1.2], [0, (wz + z - hd + 0.7) / 2, hw - 0.9, (wz - z + hd - 0.7) / 2 + 0.1, 5], [0, -6.2, 0.62, 0.62, 1.2]] as const; })(PAGODA);
let yardY: number | undefined;
export function cultureY(): number { if (yardY === undefined) { yardY = -1e9; for (const u of [-11, -4, 4, 11]) for (let v = 0; v >= -CULTURE.d; v -= 6) yardY = Math.max(yardY, heightAt(...spot(CULTURE, u, v))); yardY += 0.14; } return yardY; }
export function cultureAt(u: number, v: number): number { const { w, d, house: { hw, hd, z, up, porch } } = CULTURE; return Math.abs(u) > w / 2 || v > 0 || v < -d ? -1e9 : cultureY() + (Math.abs(u) < hw && v > z - hd && v < z + hd + porch ? up : 0.02); }
export const CULTURE_SOLIDS: readonly (readonly [u: number, v: number, hx: number, hz: number, h: number])[] = (({ house: { hw, hd, z, porch } }) => [[0, z, hw, hd, 5], ...[-1, 1].flatMap(s => [[s * (hw - 0.2), z + hd + porch - 0.2, 0.12, 0.12, 3], [s * 1.8, z + hd + porch - 0.2, 0.12, 0.12, 3], [s * 9.4, -13.2, 0.75, 0.3, 0.9]] as const), [9.4, -1.6, 0.35, 0.35, 8], [-9.4, -1.4, 1.1, 0.12, 2.2], [-8, -6.2, 0.08, 0.08, 2.6], [2, -6.2, 0.08, 0.08, 2.6]] as const)(CULTURE);
