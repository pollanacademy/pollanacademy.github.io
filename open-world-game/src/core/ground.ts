import { fbm, vnoise } from './noise.ts';
import { INDOORS, LANE, SEA_Y, allowedSpot, deckAt, seaCut, townGround, townWeight } from './town.ts';
import { ISLAND } from './config.ts';
import { floorsAt } from '../island/deck.ts';
import { islandHeight } from '../island/height.ts';
import { COTTAGE, STATIONS, WATER_Y, YARD, pondDist } from './layout.ts';

const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rectDist = (x: number, z: number, x0: number, z0: number, x1: number, z1: number) =>
  Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));

/** The lane is worn a little into the land. */
function laneLevel(x: number, z: number, h: number): number {
  let d = 1e9;
  for (let i = 0; i + 1 < LANE.length; i++) {
    const [ax, az] = LANE[i], vx = LANE[i + 1][0] - ax, vz = LANE[i + 1][1] - az, q = Math.min(1, Math.max(0, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
    d = Math.min(d, Math.hypot(x - ax - vx * q, z - az - vz * q));
  }
  return h - 0.07 * (1 - ss(0.6, 1.8, d)) * ss(-28, -34, z);
}
/** What the feet rest on: the ground, or a pavement, stair or pier above it. */
export function floorAt(x: number, z: number): number {
  const h = heightAt(x, z);
  if (ISLAND.on && x < INDOORS) return Math.max(h, floorsAt(x, z), z < -56 && Math.abs(x) < 76 && z > -210 ? deckAt(x, z) : -1e9);
  return z < -56 ? Math.max(h, deckAt(x, z)) : h;
}

/** Where a saved game may put the player or a vehicle back: a part of the world one can be in, and not out at sea. */
export function firmSpot(x: number, z: number): boolean { return allowedSpot(x, z) && (!ISLAND.on || floorAt(x, z) > SEA_Y - 1.5); }

/** Ground height at any point, inside the playable world or beyond it. */
export function heightAt(x: number, z: number): number { return x > INDOORS ? 0 : ISLAND.on ? islandHeight(x, z) : bayHeight(x, z); }
/** The town, its bay and the old countryside behind it; far from the town the island has its own height (src/island/height.ts). */
export function bayHeight(x: number, z: number): number {
  let h = (fbm(x * 0.035 + 3, z * 0.035 + 8, 3) - 0.5) * 2.4 + (vnoise(x * 0.22, z * 0.22) - 0.5) * 0.16;
  // level ground around the yard and the cottage
  const d = Math.min(
    rectDist(x, z, YARD.x0, YARD.z0, YARD.x1, YARD.z1),
    rectDist(x, z, COTTAGE.x - COTTAGE.w / 2, COTTAGE.z - COTTAGE.d / 2, COTTAGE.x + COTTAGE.w / 2, COTTAGE.z + COTTAGE.d / 2),
    rectDist(x, z, STATIONS.sell.x - 2, STATIONS.sell.z - 1, STATIONS.shop.x + 2, STATIONS.shop.z + 1),
  );
  h *= ss(0, 14, d);
  // hills beyond the property, so the horizon is never flat
  const out = rectDist(x, z, -52, -26, 48, 62);
  const t = z < -28 ? townWeight(x, z) : 0;
  h += ss(0, 70, out) * (3 + 9 * fbm(x * 0.012 + 40, z * 0.012, 3)) * (1 - t);
  if (z < -28) {
    if (t > 0) h = h * (1 - t) + townGround(x, z, h) * t;
    if (z < -90) h = seaCut(x, z, h) * (1 - t) + h * t;
    if (z > -58) h = laneLevel(x, z, h);
  }
  // pond bowl
  const p = pondDist(x, z);
  if (p < 1.6) {
    const bowl = p < 1 ? WATER_Y - 0.12 - 0.9 * (1 - p * p) : WATER_Y - 0.12 + 0.3 * ss(1, 1.25, p);
    h = h * ss(1, 1.6, p) + bowl * (1 - ss(1, 1.6, p));
  }
  return h;
}
export function normalAt(x: number, z: number, out = { x: 0, y: 1, z: 0 }) {
  const e = 0.25;
  const dx = heightAt(x + e, z) - heightAt(x - e, z), dz = heightAt(x, z + e) - heightAt(x, z - e);
  const l = Math.hypot(dx, 2 * e, dz);
  out.x = -dx / l; out.y = (2 * e) / l; out.z = -dz / l;
  return out;
}
