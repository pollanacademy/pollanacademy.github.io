/** Light in the hall, worked out once: for a point and the way it faces, how much falls on it from every lamp, with soft shadows, and how much comes back from the room. */
import type { V3 } from '../world/kit.ts';
import { BLOCKS, LAMPS, ROOM, type Block, type Lamp } from './plan.ts';

interface Dot { x: number; y: number; z: number; /** way the lamp faces */ nx: number; ny: number; nz: number; r: number; g: number; b: number }
/** A lamp as a handful of points, each carrying its share of the area. */
export function dots(l: Lamp): Dot[] {
  const { at, u, v, glow, n } = l, c: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], len = Math.hypot(...c), k = (4 * len) / (n[0] * n[1]) / Math.PI, out: Dot[] = [];
  // u and v are written down without caring for the order: a lamp shines into the hall, so down, or away from the street
  const s = c[1] > 0 || (Math.abs(c[2]) > 1e-6 && c[2] > 0 === at[2] > 0) ? -1 : 1;
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) { const a = ((i + 0.5) / n[0]) * 2 - 1, b = ((j + 0.5) / n[1]) * 2 - 1; out.push({ x: at[0] + u[0] * a + v[0] * b, y: at[1] + u[1] * a + v[1] * b, z: at[2] + u[2] * a + v[2] * b, nx: (s * c[0]) / len, ny: (s * c[1]) / len, nz: (s * c[2]) / len, r: glow[0] * k, g: glow[1] * k, b: glow[2] * k }); }
  return out;
}
const flat = BLOCKS.map(b => ({ ...b, c: Math.cos(b.yaw), s: Math.sin(b.yaw) }));
type Solid = Block & { c: number; s: number };
/** Does the way from p to q pass through a block? */
function shut(b: Solid, px: number, py: number, pz: number, dx: number, dy: number, dz: number): boolean {
  const ox = px - b.x, oz = pz - b.z, x = ox * b.c - oz * b.s, z = ox * b.s + oz * b.c, y = py - b.y, ex = dx * b.c - dz * b.s, ez = dx * b.s + dz * b.c; let lo = 1e-3, hi = 0.999;
  let a: number, c: number, t: number;
  if (ex > 1e-9 || ex < -1e-9) { a = (-b.hx - x) / ex; c = (b.hx - x) / ex; if (a > c) { t = a; a = c; c = t; } if (a > lo) lo = a; if (c < hi) hi = c; if (lo > hi) return false; } else if (x > b.hx || x < -b.hx) return false;
  if (dy > 1e-9 || dy < -1e-9) { a = (-b.hy - y) / dy; c = (b.hy - y) / dy; if (a > c) { t = a; a = c; c = t; } if (a > lo) lo = a; if (c < hi) hi = c; if (lo > hi) return false; } else if (y > b.hy || y < -b.hy) return false;
  if (ez > 1e-9 || ez < -1e-9) { a = (-b.hz - z) / ez; c = (b.hz - z) / ez; if (a > c) { t = a; a = c; c = t; } if (a > lo) lo = a; if (c < hi) hi = c; if (lo > hi) return false; } else if (z > b.hz || z < -b.hz) return false;
  return true;
}
const ALL = LAMPS.flatMap(dots);
/** What the walls, floor and ceiling give back, as light from all around; more of it low down and near the bright middle. */
const BOUNCE: V3 = [0.56, 0.57, 0.57];
/** Light on a surface, divided by pi: times the colour of the surface it is what one sees. `own` leaves out the block a thing stands for itself. */
export function lit(p: V3, n: V3, out: V3 = [0, 0, 0], own = -1): V3 {
  const x = p[0] + n[0] * 0.02, y = p[1] + n[1] * 0.02, z = p[2] + n[2] * 0.02; let r = 0, g = 0, b = 0;
  for (const d of ALL) {
    const dx = d.x - x, dy = d.y - y, dz = d.z - z, face = dx * n[0] + dy * n[1] + dz * n[2]; if (face <= 0) continue; const away = -(dx * d.nx + dy * d.ny + dz * d.nz); if (away <= 0) continue;
    const q = dx * dx + dy * dy + dz * dz + 0.03, e = (face * away) / (q * q); if (e * (d.r + d.g) < 2e-4) continue; let dark = false;
    for (let i = 0; i < flat.length && !dark; i++) if (i !== own) dark = shut(flat[i], x, y, z, dx, dy, dz);
    if (!dark) { r += d.r * e; g += d.g * e; b += d.b * e; }
  }
  // how open it is here: things close by keep the light of the room off
  let open = 1; for (let i = 0; i < flat.length; i++) { if (i === own || i < 2) continue; const f = flat[i], ox = x - f.x, oz = z - f.z, a = Math.max(0, Math.abs(ox * f.c - oz * f.s) - f.hx), c = Math.max(0, Math.abs(ox * f.s + oz * f.c) - f.hz), h = Math.max(0, Math.abs(y - f.y) - f.hy), q = Math.hypot(a, c, h); if (q < 1.2) open *= 1 - 0.72 * (1 - q / 1.2) ** 2; }
  const edge = Math.min(1, 0.55 + 0.45 * Math.min(y, ROOM.h - y + 0.4, 1.2) / 1.2 + (Math.abs(n[1]) > 0.9 ? 0.45 : 0)), mid = 0.35 + 0.65 * Math.exp(-(x * x + z * z) / 70), k = open * Math.min(1, edge) * mid * (n[1] < -0.5 ? 0.6 : 1);
  out[0] = r + BOUNCE[0] * k; out[1] = g + BOUNCE[1] * k; out[2] = b + BOUNCE[2] * k; return out;
}
