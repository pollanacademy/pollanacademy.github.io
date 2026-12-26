/** The red sand hills behind Red Dune Beach: how high they stand over the land. Frame of the district 'redDune' (u inland, v along the shore). No imports, height.ts asks here very often. */
const X = -1627.2, Z = 1327.9, A = -38 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A), { sin, max, abs } = Math;
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Middle of the red gully with its brook. */
export const gully = (u: number) => 83 + 3 * sin(u * 0.11);
export const RIDGES = [(u: number) => 106 + 5 * sin(u * 0.07 + 0.4), (u: number) => 130 + 6 * sin(u * 0.06 + 2), (u: number) => 152 + 5 * sin(u * 0.08 + 4)] as const; const TALL = [4.6, 7.4, 4.2];
export function hill(u: number, v: number): number {
  const e = ((u - 4) / 48) ** 2 + ((v - 121) / 50) ** 2; let h = 0;
  if (e < 1) { let top = 0; for (let i = 0; i < 3; i++) { const t = v - RIDGES[i](u); top = max(top, TALL[i] * (t < 0 ? ss(-26, 1.5, t) : 1 - ss(-1.5, 18, t))); } h = (2.6 + top) * ss(1, 0.25, e); }
  const b = ((u + 6) / 34) ** 2 + ((v - 73.5) / 11) ** 2; if (b < 1) h = max(h, 3.8 * ss(1, 0.15, b) * (1 + 0.12 * sin(u * 0.3)));
  const g = abs(v - gully(u)); return g < 7 ? h * (1 - (1 - ss(1.5, 6.2, g)) * ss(25, 14, u)) : h;
}
export function dune(x: number, z: number): number { const p = x - X, q = z - Z, u = p * C + q * S; if (u < -45 || u > 53) return 0; const v = q * C - p * S; return v < 62.5 || v > 171 ? 0 : hill(u, v); }
