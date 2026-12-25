/**
 * Single source of truth for where everything stands. Units are metres, Y is up.
 * Rendering modules read positions from here; gameplay reads colliders and areas from here.
 * North = -Z. The player starts in the yard looking north over the garden to the cottage.
 */
import { LANE, LANE_HALF } from './town.ts';
export type AreaId = 'garden' | 'orchard' | 'pond' | 'estate';

export interface Rect { x0: number; z0: number; x1: number; z1: number }

export interface AreaDef {
  id: AreaId;
  rect: Rect;
  /** Unlock price. 0 = open from the start. */
  price: number;
  /** Money per unit of grass from this area. */
  value: number;
  /** Tallest natural grass in metres. */
  height: number;
  /** Gate in the yard fence. Runs along `axis`, centred on x,z. */
  gate?: { x: number; z: number; axis: 'x' | 'z'; width: number };
}

/** Everything the cut mask covers. The visible world goes on beyond this as scenery. */
export const WORLD: Rect = { x0: -46, z0: -20, x1: 42, z1: 56 };

export const AREAS: AreaDef[] = [
  { id: 'garden', rect: { x0: -12, z0: -10, x1: 12, z1: 10 }, price: 0, value: 1, height: 0.62 },
  { id: 'orchard', rect: { x0: 12, z0: -10, x1: 42, z1: 20 }, price: 680, value: 1.8, height: 0.72, gate: { x: 12, z: 13, axis: 'z', width: 3.2 } },
  { id: 'pond', rect: { x0: -46, z0: -10, x1: -12, z1: 20 }, price: 6100, value: 3.2, height: 0.85, gate: { x: -12, z: 13, axis: 'z', width: 3.2 } },
  { id: 'estate', rect: { x0: -28, z0: 20, x1: 28, z1: 56 }, price: 29000, value: 4.5, height: 1.0, gate: { x: 0, z: 20, axis: 'x', width: 3.6 } },
];
export const AREA_BY_ID = Object.fromEntries(AREAS.map(a => [a.id, a])) as Record<AreaId, AreaDef>;

/** Gravel yard: always open, no grass to cut. Joins the garden along z = 10 with no fence. */
export const YARD: Rect = { x0: -12, z0: 10, x1: 12, z1: 20 };

export const SPAWN = { x: 0, z: 13.5, yaw: 0 }; // yaw 0 looks along -Z

/** Things the player can use. `at` is where to stand, `facing` the direction the front faces. */
export const STATIONS = {
  sell: { x: -8.4, z: 18, at: { x: -8.4, z: 15.7 }, radius: 2.4, w: 4.2, d: 2.4 },
  shop: { x: 8.4, z: 18.2, at: { x: 8.4, z: 15.6 }, radius: 2.4, w: 4.6, d: 3.0 },
} as const; // both fronts face -Z (north, toward the yard centre)

export const COTTAGE = { x: -2, z: -15.2, w: 14, d: 7.2 }; // front faces +Z

export type TreeKind = 'oak' | 'apple' | 'birch' | 'willow' | 'lime';
export interface TreeDef { kind: TreeKind; x: number; z: number; height: number; trunk: number; seed: number }
export const TREES: TreeDef[] = [
  { kind: 'oak', x: -8.4, z: -5.2, height: 10, trunk: 0.42, seed: 11 },
  { kind: 'birch', x: 9.4, z: -7.6, height: 8.5, trunk: 0.16, seed: 21 },
  // orchard, loosely planted rows
  { kind: 'apple', x: 18.2, z: -4.6, height: 4.4, trunk: 0.17, seed: 1 },
  { kind: 'apple', x: 26.1, z: -5.4, height: 4.9, trunk: 0.19, seed: 2 },
  { kind: 'apple', x: 34.4, z: -4.2, height: 4.3, trunk: 0.17, seed: 3 },
  { kind: 'apple', x: 19.0, z: 3.9, height: 4.8, trunk: 0.18, seed: 4 },
  { kind: 'apple', x: 27.3, z: 3.2, height: 4.2, trunk: 0.16, seed: 5 },
  { kind: 'apple', x: 35.1, z: 4.4, height: 5.0, trunk: 0.2, seed: 6 },
  { kind: 'apple', x: 20.1, z: 14.6, height: 4.5, trunk: 0.17, seed: 7 },
  { kind: 'apple', x: 28.0, z: 12.8, height: 4.7, trunk: 0.18, seed: 8 },
  { kind: 'apple', x: 36.0, z: 13.6, height: 4.4, trunk: 0.17, seed: 9 },
  // pond meadow
  { kind: 'willow', x: -40.6, z: -3.6, height: 9.5, trunk: 0.5, seed: 31 },
  { kind: 'birch', x: -18.2, z: -6.8, height: 9, trunk: 0.17, seed: 22 },
  { kind: 'birch', x: -16.6, z: -4.9, height: 7.8, trunk: 0.14, seed: 23 },
  { kind: 'birch', x: -42.6, z: 14.4, height: 9.4, trunk: 0.18, seed: 24 },
  { kind: 'oak', x: -26.5, z: 16.2, height: 9, trunk: 0.4, seed: 12 },
  // old estate
  { kind: 'oak', x: 9.5, z: 40, height: 14, trunk: 0.75, seed: 13 },
  { kind: 'lime', x: -23.5, z: 26, height: 11, trunk: 0.34, seed: 41 },
  { kind: 'lime', x: -23.8, z: 36, height: 11.6, trunk: 0.36, seed: 42 },
  { kind: 'lime', x: -23.2, z: 51, height: 10.8, trunk: 0.33, seed: 43 },
  { kind: 'lime', x: 23.6, z: 27, height: 11.4, trunk: 0.35, seed: 44 },
  { kind: 'lime', x: 23.9, z: 51, height: 11, trunk: 0.34, seed: 45 },
];

export type PropKind =
  | 'birdbath' | 'bench' | 'wheelbarrow' | 'well' | 'crates' | 'ladder' | 'beehive'
  | 'jetty' | 'rowboat' | 'rock' | 'gazebo' | 'sundial' | 'log' | 'lamp' | 'planter';
/** `r` is the no-grass and collision radius (0 = walk through, grass grows up to it). */
export interface PropDef { kind: PropKind; x: number; z: number; rot: number; r: number; scale?: number }
export const PROPS: PropDef[] = [
  { kind: 'birdbath', x: 4.6, z: -2.4, rot: 0, r: 0.45 },
  { kind: 'bench', x: 9.6, z: 0.6, rot: -Math.PI / 2, r: 0.8 },
  { kind: 'wheelbarrow', x: -4.4, z: 16.9, rot: 0.7, r: 0.6 },
  { kind: 'planter', x: -10.8, z: 11.4, rot: 0, r: 0.4 },
  { kind: 'planter', x: 10.8, z: 11.0, rot: 0.4, r: 0.4 },
  { kind: 'lamp', x: 2.6, z: 18.9, rot: 0, r: 0.15 },
  { kind: 'rock', x: -10.4, z: 4.6, rot: 0.6, r: 0.6, scale: 0.8 },
  { kind: 'well', x: 31.2, z: 8.4, rot: 0.3, r: 1.1 },
  { kind: 'crates', x: 22.8, z: 9.0, rot: 0.4, r: 0.85 },
  { kind: 'ladder', x: 26.9, z: -4.6, rot: 2.4, r: 0.35 },
  { kind: 'beehive', x: 39.2, z: -7.2, rot: -0.9, r: 0.45 },
  { kind: 'beehive', x: 40.0, z: -5.5, rot: -1.2, r: 0.45 },
  { kind: 'beehive', x: 40.2, z: -3.7, rot: -1.5, r: 0.45 },
  { kind: 'jetty', x: -24.6, z: 5.2, rot: -Math.PI / 2, r: 0 },
  { kind: 'rowboat', x: -28.4, z: 12.4, rot: 0.9, r: 1.1 },
  { kind: 'rock', x: -38.8, z: 9.2, rot: 1.2, r: 0.9, scale: 1.2 },
  { kind: 'rock', x: -37.4, z: 10.4, rot: 2.7, r: 0.55, scale: 0.7 },
  { kind: 'log', x: -20.2, z: -1.4, rot: 0.5, r: 0.7 },
  { kind: 'gazebo', x: -10, z: 43, rot: 0, r: 2.9 },
  { kind: 'sundial', x: 0, z: 30, rot: 0, r: 0.6 },
  { kind: 'bench', x: 13.6, z: 38.6, rot: -1.9, r: 0.8 },
  { kind: 'rock', x: 20.4, z: 44.8, rot: 0.2, r: 1.1, scale: 1.5 },
  { kind: 'log', x: 5.6, z: 46.4, rot: -0.7, r: 0.7 },
];

export const POND = { x: -32, z: 4, rx: 7.6, rz: 5.8 };
/** Water surface height. The ground dips below it inside the pond. */
export const WATER_Y = -0.32;

/** Bare trodden paths, as polylines with a half-width. No grass grows on them. */
export const PATHS: { half: number; pts: [number, number][] }[] = [
  { half: 0.7, pts: [[0, 10.4], [0.5, 6], [-0.4, 1.5], [-1.5, -4], [-2, -11]] },
  // the lane to town 
  { half: LANE_HALF, pts: LANE },
];

/** Normalised pond distance: < 1 is water. A little noise-free wobble keeps the edge natural. */
export function pondDist(x: number, z: number): number {
  const dx = (x - POND.x) / POND.rx, dz = (z - POND.z) / POND.rz;
  const a = Math.atan2(dz, dx);
  return Math.hypot(dx, dz) / (1 + 0.07 * Math.sin(a * 3 + 1) + 0.045 * Math.sin(a * 5 + 2.2));
}

export function pathDist(x: number, z: number): number {
  let best = 1e9;
  for (const p of PATHS) for (let i = 0; i + 1 < p.pts.length; i++) {
    const [ax, az] = p.pts[i], [bx, bz] = p.pts[i + 1];
    const vx = bx - ax, vz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
    best = Math.min(best, Math.hypot(x - ax - vx * t, z - az - vz * t) - p.half);
  }
  return best;
}

export function inRect(r: Rect, x: number, z: number, pad = 0): boolean {
  return x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad;
}
export function areaAt(x: number, z: number): AreaDef | null {
  for (const a of AREAS) if (inRect(a.rect, x, z)) return a;
  return null;
}

/** 0 where no mowable grass may grow, 1 where it grows freely. Soft edges. */
export function growthAt(x: number, z: number): number {
  const a = areaAt(x, z);
  if (!a) return 0;
  const s = (d: number, w: number) => Math.min(1, Math.max(0, d / w));
  const r = a.rect;
  let g = s(Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z) - 0.12, 0.25);
  if (a.id === 'garden' && z > 5) g = s(Math.min(x - r.x0, r.x1 - x, z - r.z0) - 0.12, 0.25) * s(10 - z, 0.5);
  g *= s(pathDist(x, z), 0.35);
  if (a.id === 'pond') g *= s((pondDist(x, z) - 1.12) * 6, 0.5);
  for (const t of TREES) g *= s(Math.hypot(x - t.x, z - t.z) - t.trunk * 1.5, 0.35);
  for (const p of PROPS) if (p.r > 0) g *= s(Math.hypot(x - p.x, z - p.z) - p.r, 0.25);
  return g;
}
