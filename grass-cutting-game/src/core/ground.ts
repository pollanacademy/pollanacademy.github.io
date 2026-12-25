import { fbm, vnoise } from './noise.ts';
import { COTTAGE, STATIONS, WATER_Y, YARD, pondDist } from './layout.ts';

const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rectDist = (x: number, z: number, x0: number, z0: number, x1: number, z1: number) =>
  Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));

/** Ground height at any point, inside the playable world or beyond it. */
export function heightAt(x: number, z: number): number {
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
  h += ss(0, 70, out) * (3 + 9 * fbm(x * 0.012 + 40, z * 0.012, 3));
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
