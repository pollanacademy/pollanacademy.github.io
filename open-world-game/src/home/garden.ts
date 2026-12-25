/** The garden round a villa, for its windows: lawn, stepping stones, a wall with flowering hedges and the crowns of the trees behind it. */
import { rng } from '../core/noise.ts';
import { bananaPlant, potPlant, shrub } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import type { Plants } from '../world/plants.ts';
import type { Home } from './home.ts';

const LEAF = [0x3f6b34, 0x55813c, 0x2f5a30, 0x6c9446], S = [-1, 1];
export function garden(k: Kit, pl: Plants, h: Home, tier: number) {
  const y = -h.floor - 0.04, hw = h.w / 2, r = rng(63), X = hw + 6.5, Z0 = -h.d - 7.5, Z1 = 7, top = 1.55; k.far = true;
  k.mat(L.turf, 0xb9d08a, { weather: 0, vary: 0 }); const n = [4, 8, 12][tier], q = k.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = -X + (2 * X * i) / n, z = Z0 + ((Z1 - Z0) * j) / n; k.v(x, y, z, 0, 1, 0, x, z, 0.8 + 0.2 * Math.sin(x * 0.9) * Math.sin(z * 0.8)); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = q + j * (n + 1) + i; k.quad(a, a + n + 1, a + n + 2, a + 1); }
  k.mat(L.flags, 0xd8cbb2, { weather: 0 }); for (let i = 0; i < 9; i++) k.box(1.3, 0.05, 0.66, 0, y + 0.02, -h.d - 0.7 - i * 0.78, { b: 0.02 }); k.box(h.w + 2.4, 0.06, 1.7, 0, y + 0.02, 1.05, { b: 0.02 }); k.box(1.7, 0.06, h.d + 1.9, -hw - 1.05, y + 0.02, -h.d / 2 + 0.95, { b: 0.02 });
  // wall with a coping of tiles, left open at the gate
  const run = (x: number, z: number, w: number, a: number) => { k.push(x, y, z, a); k.mat(L.plaster, 0xf1e3c2, { weather: 1 }).box(w, top, 0.2, 0, top / 2, 0, { b: 0.01 }); k.mat(L.tile, 0xb0563a, { weather: 1 }).box(w + 0.06, 0.09, 0.36, 0, top + 0.04, 0, { b: 0.02 }); k.mat(L.plaster, 0xe2cfa6, { weather: 1 }); for (let i = 0; i <= Math.round(w / 2.6); i++) k.box(0.32, top + 0.2, 0.32, -w / 2 + (i * w) / Math.round(w / 2.6), (top + 0.2) / 2, 0, { b: 0.015 }); k.pop(); };
  run(0, Z1, 2 * X, 0); for (const s of S) { run(s * X, (Z0 + Z1) / 2, Z1 - Z0, Math.PI / 2); run(s * (X / 2 + 0.8), Z0, X - 1.6, 0); }
  // hedges before the wall, fuller trees behind it
  const col = [0xd9307a, 0xf0a93a, 0xf4efe2, 0xe0559a]; const hedge = (x: number, z: number) => shrub(k, pl, x + (r() - 0.5) * 0.5, y, z + (r() - 0.5) * 0.4, 0.55 + r() * 0.35, 0.8 + r() * 0.7, LEAF, 0.165, col[Math.floor(r() * 4)], 10);
  const gap = [2.6, 1.9, 1.6][tier]; for (let x = -X + 1; x < X - 0.5; x += gap) { hedge(x, Z1 - 0.9); if (Math.abs(x) > 1.9) hedge(x, Z0 + 0.9); } for (let z = Z0 + 1; z < Z1 - 1; z += gap) { hedge(-X + 0.9, z); if (tier) hedge(X - 0.9, z); }
  for (const [x, z, s] of [[-X + 1.6, 4.4, 1.25], [-4.3, Z1 - 1.7, 1.1], [3.8, Z1 - 1.5, 1.2], [-X + 1.5, -4.6, 1.15], [5.6, Z0 + 1.7, 1.2]]) bananaPlant(pl, x, y, z, s);
  const tree = (x: number, z: number, H: number) => { k.mat(L.bark, 0x77624c, { weather: 0 }).tube([[x, y, z], [x + 0.15, y + H * 0.35, z], [x - 0.1, y + H * 0.7, z + 0.1]], t => 0.17 - 0.07 * t, 8); for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; pl.bushy(x + Math.sin(a) * 1.15, z + Math.cos(a) * 1.15, 1.5 + r() * 0.4, 2.1, pl.count(95), LEAF, 0.36, y + H * 0.55 + (i % 2) * 0.7); } };
  for (const [x, z, H] of [[-8.5, Z1 + 2.2, 5], [-2.6, Z1 + 2.6, 5.8], [3.4, Z1 + 2.2, 4.8], [9, Z1 + 1.8, 5.4], [-X - 2.2, 3, 5.6], [-X - 2.4, -3, 4.9], [-X - 2, -9, 5.4], [-6, Z0 - 2.4, 5], [6.5, Z0 - 2.4, 5.6]]) tree(x, z, H);
  for (const [x, z] of [[-1.25, -h.d - 0.75], [1.25, -h.d - 0.75], [1.7, 0.85], [-hw - 0.75, -3.4]]) potPlant(k, pl, x, y + 0.04, z, 0.62, 0xb5674a);
}
