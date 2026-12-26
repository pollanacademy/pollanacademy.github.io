/** Where the wall, the gates and the roof for the cars stand in front of the villa, and what of it is solid. */
import type { Collider } from '../core/collide.ts';

export const Z = -66.42;
/** Stretches of the wall along the street, and between them the ways in: for cars, on foot, for cars. */
export const RUNS = [[-24.1, -20.4], [-17.6, -14.25]] as const;
export const PIERS = [-29.6, -24.1, -20.4, -17.6, -14.25, -9.15], PORT = { x0: -14.05, x1: -9.2, z0: -64.3, z1: -58.1, h: 2.85 };
export const POSTS = [[PORT.x0 + 0.12, PORT.z0 + 0.5], [PORT.x1 - 0.12, PORT.z0 + 0.5], [PORT.x0 + 0.12, PORT.z1 - 0.3], [PORT.x1 - 0.12, PORT.z1 - 0.3]] as const;
export function estateColliders(): Collider[] {
  return [...RUNS.map(([a, b]): Collider => ({ t: 'b', x: (a + b) / 2, z: Z + 0.12, hx: (b - a) / 2, hz: 0.28, rot: 0 })), ...PIERS.map((x): Collider => ({ t: 'b', x, z: Z, hx: 0.24, hz: 0.24, rot: 0 })), ...POSTS.map(([x, z]): Collider => ({ t: 'c', x, z, r: 0.12 }))];
}
const PAVED = [[-29.5, -66.7, -24.4, -58.3], [-20.5, -66.7, -14.1, -64.2], [PORT.x0 - 0.1, -66.7, PORT.x1 + 0.1, PORT.z1 + 0.1]] as const;
/** True where the villa has laid stone: nothing of the green grows there. */
export const paved = (x: number, z: number, m = 0) => z < -58 + m && z > -66.8 && PAVED.some(([a, b, c, d]) => x > a - m && x < c + m && z > b - m && z < d + m);
