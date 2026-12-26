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
