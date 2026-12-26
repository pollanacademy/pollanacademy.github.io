/** The garden round a villa, for its windows: lawn, stepping stones, a wall with flowering hedges and the crowns of the trees behind it. */
import { rng } from '../core/noise.ts';
import { bananaPlant, potPlant, shrub } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import type { Plants } from '../world/plants.ts';
import type { Home } from './home.ts';

const LEAF = [0x3f6b34, 0x55813c, 0x2f5a30, 0x6c9446], S = [-1, 1];
export function garden(k: Kit, pl: Plants, h: Home, tier: number) {
  const y = -h.floor - 0.04, hw = h.w / 2, r = rng(63), X = hw + 6.5, Z0 = -h.d - 7.5, Z1 = 7, top = 1.55, dens = pl.density; k.far = true; pl.density = Math.max(dens, 0.75); const thin = [0.36, 0.7, 1][tier], big = 1 / Math.sqrt(thin); // on phones fewer leaves, and larger ones
  k.mat(L.clip, 0xe6f2d2, { weather: 0, vary: 0, rough: 2 }); const n = [4, 8, 12][tier], q = k.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = -X + (2 * X * i) / n, z = Z0 + ((Z1 - Z0) * j) / n; k.v(x, y, z, 0, 1, 0, x, z, 0.8 + 0.2 * Math.sin(x * 0.9) * Math.sin(z * 0.8)); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = q + j * (n + 1) + i; k.quad(a, a + n + 1, a + n + 2, a + 1); }
  k.mat(L.flags, 0xd8cbb2, { weather: 0 }); for (let i = 0; i < 9; i++) k.box(1.3, 0.05, 0.66, 0, y + 0.02, -h.d - 0.7 - i * 0.78, { b: 0.02 }); k.box(h.w + 2.4, 0.06, 1.7, 0, y + 0.02, 1.05, { b: 0.02 }); k.box(1.7, 0.06, h.d + 1.9, -hw - 1.05, y + 0.02, -h.d / 2 + 0.95, { b: 0.02 });
  // wall with a coping of tiles, left open at the gate
  const run = (x: number, z: number, w: number, a: number) => { k.push(x, y, z, a); k.mat(L.plaster, 0xf1e3c2, { weather: 1 }).box(w, top, 0.2, 0, top / 2, 0, { b: 0.01 }); k.mat(L.tile, 0xb0563a, { weather: 1 }).box(w + 0.06, 0.09, 0.36, 0, top + 0.04, 0, { b: 0.02 }); k.mat(L.plaster, 0xe2cfa6, { weather: 1 }); for (let i = 0; i <= Math.round(w / 2.6); i++) k.box(0.32, top + 0.2, 0.32, -w / 2 + (i * w) / Math.round(w / 2.6), (top + 0.2) / 2, 0, { b: 0.015 }); k.pop(); };
  run(0, Z1, 2 * X, 0); for (const s of S) { run(s * X, (Z0 + Z1) / 2, Z1 - Z0, Math.PI / 2); run(s * (X / 2 + 0.8), Z0, X - 1.6, 0); }
  // gate of sheet steel with bars above
  for (const s of S) { const w = 1.56, g = 0x2f5a4c; k.push(s * 0.8, y, Z0); k.mat(L.plain, g, { weather: 0, vary: 0, rough: 0.55 }).box(w, 1.05, 0.03, 0, 0.6, 0, { b: 0 }); for (const q of [0.08, 1.12, 1.66]) k.box(w, 0.05, 0.05, 0, q, 0, { b: 0 }); for (const q of S) k.box(0.05, 1.63, 0.05, q * (w / 2 - 0.025), 0.86, 0, { b: 0 }); for (let i = 1; i < 10; i++) k.box(0.018, 0.5, 0.018, -w / 2 + i * 0.156, 1.39, 0, { b: 0 }); k.pop(); }
  // hedges on both sides, and flowers hanging over the walls
  const col = [0xf0a93a, 0xf4efe2, 0xe0559a, 0xf4efe2]; const hedge = (x: number, z: number) => shrub(k, pl, x + (r() - 0.5) * 0.4, y, z + (r() - 0.5) * 0.3, 0.5 + r() * 0.25, 0.7 + r() * 0.4, LEAF, 0.165 * big, col[Math.floor(r() * 4)], 10);
  const gap = [3, 2.1, 1.7][tier]; for (let x = -X + 1; x < X - 0.5; x += gap) if (Math.abs(x) > 1.9) hedge(x, Z0 + 0.9); for (let z = Z0 + 1; z < Z1 - 1; z += gap) { hedge(-X + 0.9, z); if (tier) hedge(X - 0.9, z); }
  const vine = (x: number, z: number, along: boolean, w: number, c: number[]) => { // dark leaves within, colour outside, hanging lower here and there
    const n = Math.round(w * 2.4), e = [0x9c2f66, 0xb35a38, 0xb9b39c][c[0] === 0xf08a4a ? 1 : c[0] === 0xf6efe6 ? 2 : 0]; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * 2 * w * 0.86, g = 0.34 + r() * 0.2, u = along ? x + t : x, v = along ? z : z + t; (i % 3 === 1 ? k.mat(L.leafy, 0xffffff, { weather: 0, vary: 0.1, glow: 0.08 }) : k.mat(L.plain, e, { weather: 0, vary: 0.1 })).rock(along ? 0.38 : 0.17, g * 0.62, along ? 0.17 : 0.38, u, y + 1.5 - g * 0.55 + 0.12 * Math.sin(i * 2.1), v, { det: tier ? 2 : 1, rough: 0.5, sq: 0 }); }
    pl.bushy(x, z, along ? w : 0.42, 1.15, Math.round(w * 130 * thin), LEAF, 0.13 * big, y + 1.0, { rz: along ? 0.42 : w, low: 0.8 }); pl.bushy(x, z, along ? w * 1.06 : 0.52, 0.95, Math.round(w * 760 * thin), c, 0.12 * big, y + 0.96, { rz: along ? 0.46 : w * 1.06, low: 0.9 }); };
  const PINK = [0xd9307a, 0xc92a86, 0xe0559a, 0xb82470], WARM = [0xf08a4a, 0xe8694a, 0xf0a060], PALE = [0xf6efe6, 0xf2dbe4, 0xfaf6ee]; for (const [x, w, c] of [[-7.6, 1.5, PINK], [-4.4, 1.2, PINK], [-1.5, 0.9, PALE], [1.3, 1.5, PINK], [4.6, 1.2, WARM], [8.2, 1.4, PINK], [11.2, 1.2, PALE], [-10.8, 1.4, WARM]] as const) vine(x, Z1 - 0.1, true, w, [...c]); for (const [z, w, c] of [[-6.6, 1.3, PINK], [-1.4, 1.1, PALE], [2.8, 1.4, PINK]] as const) vine(-X + 0.1, z, false, w, [...c]);
  // a small pool with a stone rim, light under its edge, steps through the grass to it
  { const px = -1, pz = 3.9, w = 8, d = 2.7; k.mat(L.flags, 0xe6dcc6, { weather: 0 }); for (const s of S) { k.box(w + 0.9, 0.14, 0.45, px, y + 0.05, pz + s * (d / 2 + 0.22), { b: 0.015 }); k.box(0.45, 0.14, d, px + s * (w / 2 + 0.22), y + 0.05, pz, { b: 0.015 }); }
    const m = [6, 12, 18][tier], a = k.mat(L.plain, 0x2f9aa0, { weather: 0, vary: 0, rough: 0.05 }).n; for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) { const x = px - w / 2 + (w * i) / m, z = pz - d / 2 + (d * j) / m, q = 0.035; k.v(x, y + 0.07, z, q * Math.sin(x * 5 + z * 3), 1, q * Math.sin(z * 6.5 - x * 2.2), x, z, 0.78 + 0.22 * (j / m)); } for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const q = a + j * (m + 1) + i; k.quad(q, q + m + 1, q + m + 2, q + 1); }
    k.mat(L.plain, 0xc8fff4, { weather: 0, vary: 0, glow: 0.75 }); for (const s of S) k.box(w - 0.1, 0.018, 0.012, px, y + 0.088, pz + s * (d / 2 - 0.008), { b: 0 });
    // two long chairs on the far rim
    for (const x of [-3.1, -1.7]) { k.push(x, y + 0.12, pz + d / 2 + 0.95, 0.12); k.mat(L.wood, 0x8a5f3f, { weather: 0 }); for (const s of S) { k.box(0.05, 0.05, 1.7, s * 0.3, 0.26, 0, { b: 0 }); for (const z of [-0.75, 0.75]) k.box(0.05, 0.26, 0.05, s * 0.3, 0.13, z, { b: 0 }); } k.mat(L.plain, 0xf1ead9, { weather: 0, rough: 1.3 }).box(0.6, 0.08, 1.12, 0, 0.32, -0.26, { b: 0.02 }); k.push(0, 0.34, 0.28, 0, -0.75).box(0.6, 0.08, 0.72, 0, 0, 0.36, { b: 0.02 }).pop(); k.pop(); } }
  k.mat(L.flags, 0xd8cbb2, { weather: 0 }); for (const [x, z, a] of [[3.2, 2.15, 0.1], [3.9, 2.2, 0.5], [4.1, 2.9, -0.3], [4.3, 3.7, 0.2], [4.1, 4.6, 0.1], [-hw - 2.2, -4.4, 0.2], [-hw - 3, -4.1, 0.6], [-hw - 3.8, -4.3, -0.2]]) k.box(0.62, 0.05, 0.5, x, y + 0.02, z, { b: 0.02, r: [0, a, 0] });
  // frangipani: few thick arms, leaves and white flowers only at their ends
  const frangipani = (x: number, z: number, H: number, a0: number) => {
    const arm = (p: V3, a: number, up: number, l: number, w: number, n: number) => { const q: V3 = [p[0] + Math.sin(a) * Math.cos(up) * l, p[1] + Math.sin(up) * l, p[2] + Math.cos(a) * Math.cos(up) * l]; k.mat(L.plain, 0x9c9080, { weather: 0, vary: 0.06, rough: 0.9 }).tube([p, [(p[0] + q[0]) / 2 + Math.sin(a) * 0.05, (p[1] + q[1]) / 2 - 0.03, (p[2] + q[2]) / 2 + Math.cos(a) * 0.05], q], t => w * (1 - 0.3 * t), 7); if (n) { for (const s of n > 1 ? [-1, 0.15, 1.2] : S) arm(q, a + s * 0.95, 0.62 + r() * 0.35, l * 0.72, w * 0.68, n - 1); return; }
      for (let i = 0, m = pl.count(17); i < m; i++) { const b = i * 2.4; pl.leaf(q, [Math.cos(b) * 0.9, 0.25 + (i % 3) * 0.16, Math.sin(b) * 0.9], [0, 1, 0], 0.36 + r() * 0.1, 0.13, [0x4f8a3c, 0x5f9a46, 0x3f7a38][i % 3], { droop: 0.4, sway: 0.03 }); } for (let i = pl.count(10); i--;) { const b = r() * 6.283, c = r() * 0.1; pl.flower([q[0] + Math.cos(b) * c, q[1] + 0.1 + r() * 0.07, q[2] + Math.sin(b) * c], [Math.cos(b) * 0.5, 1, Math.sin(b) * 0.5], 0.075, 5, 0xfffaf0, 0xf6c63a, { sway: 0.03, eyeR: 0.42 }); } };
    arm([x, y - 0.05, z], a0, 1.35, H * 0.4, 0.1, 2);
  };
  frangipani(5.4, 4.6, 2.9, 2.4); frangipani(-6.9, 3.6, 2.7, 0.6); frangipani(-hw - 3.6, -5.6, 2.8, 1.2); if (tier) frangipani(3.4, Z0 + 2.2, 2.6, 0);
  // low lamps along the way, bronze with a warm ring
  for (const [x, z] of [[2.6, 2.15], [4.7, 4.1], [-5.9, 2.3], [-hw - 1.9, -3.7], [-hw - 2.9, -5], [-1.4, -h.d - 3.2], [1.4, -h.d - 5]]) { k.mat(L.plain, 0x3a3029, { weather: 0, metal: 0.4, rough: 0.6 }).cyl([x, y, z], [x, y + 0.42, z], 0.045, 0.045, 10).cyl([x, y + 0.5, z], [x, y + 0.53, z], 0.075, 0.07, 12); k.mat(L.plain, 0xffdfa6, { weather: 0, vary: 0, glow: 0.9 }).cyl([x, y + 0.42, z], [x, y + 0.5, z], 0.04, 0.04, 10); }
  for (const [x, z, s] of [[-X + 1.6, 5.2, 1.25], [8.2, Z1 - 1.5, 1.2], [5.6, Z0 + 1.7, 1.2]]) bananaPlant(pl, x, y, z, s);
  // wide crowns on spreading arms, the leaves in flat clouds
  const tree = (x: number, z: number, H: number) => {
    const Y = y + H * 0.55, C = [0x7fa848, 0x94b856, 0x6b963e]; k.mat(L.bark, 0xa99a86, { weather: 0 }).tube([[x, y, z], [x + 0.12, y + H * 0.3, z], [x - 0.08, Y, z + 0.08]], t => 0.2 - 0.07 * t, 8);
    for (let i = 0; i < 6; i++) { const a = i * 2.4 + x, l = i ? 1.0 + r() * 0.8 : 0.1, e: V3 = [x + Math.cos(a) * l, Y + (i ? 0.7 + r() * 0.7 : 1.7), z + Math.sin(a) * l]; k.mat(L.bark, 0xa99a86, { weather: 0 }).tube([[x - 0.08, Y - 0.1, z + 0.08], [x + Math.cos(a) * l * 0.5, Y + 0.45, z + Math.sin(a) * l * 0.5], e], t => 0.09 - 0.06 * t, 5); k.mat(L.leafy, 0xffffff, { weather: 0, vary: 0.12, glow: 0.1 }).rock(0.85, 0.24, 0.85, e[0], e[1] + 0.1, e[2], { det: 1, rough: 0.4, sq: 0 });
      for (let n = pl.count(150 * thin); n--;) { const b = r() * 6.283, q = Math.sqrt(r()) * 1.25, h = (r() - 0.45) * 0.85 * (1 - 0.5 * q / 1.25); pl.leaf([e[0] + Math.cos(b) * q, e[1] + 0.12 + h, e[2] + Math.sin(b) * q], [Math.cos(b), 0.1 + 0.3 * r(), Math.sin(b)], [0, 1, 0], 0.27 * big, 0.12 * big, C[n % 3], { droop: 0.35, sway: 0.08 }); } } };
  for (const [x, z, H] of [[-8.5, Z1 + 2.2, 5], [-2.6, Z1 + 2.6, 5.8], [3.4, Z1 + 2.2, 4.8], [9, Z1 + 1.8, 5.4], [-X - 2.2, 3, 5.6], [-X - 2.4, -3, 4.9], [-X - 2, -9, 5.4], [-6, Z0 - 2.4, 5], [6.5, Z0 - 2.4, 5.6]]) tree(x, z, H);
  if (h.floor > 2) { // from upstairs one looks over the wall: lawns, a few roofs, and trees all the way back
    k.mat(L.clip, 0xc3d3a4, { weather: 0, vary: 0, rough: 2 }).box(150, 0.04, 90, 0, y - 0.06, Z1 + 44, { b: 0 });
    for (const [x, z, w, c, t] of [[-21, 16, 9, 0xf4ead2, 0xb0563a], [-5, 24, 8, 0xdfe6df, 0xa84e36], [13, 17, 10, 0xf0d9b4, 0xb86042], [31, 25, 9, 0xeee6d8, 0x9c4a34], [-38, 27, 10, 0xe9dcc0, 0xb0563a]]) {
      k.push(x, y, Z1 + z, x * 0.01); k.mat(L.plaster, c, { weather: 0.5 }).box(w, 3.6, 6, 0, 1.8, 0, { b: 0 }); k.mat(L.plain, 0x4f6f7a, { weather: 0 }); for (const e of [-0.3, 0, 0.3]) k.box(1.1, 1.3, 0.06, e * w, 2, -3.02, { b: 0 }); k.mat(L.tile, t, { weather: 0.6 }); for (const e of S) k.box(w + 0.9, 0.12, 3.9, 0, 4.36, e * 1.72, { b: 0, r: [e * 0.46, 0, 0] }); k.mat(L.plaster, c, { weather: 0.5 }).push(0, 3.6, 0, Math.PI / 2); k.poly([[-3, 0], [3, 0], [0, 1.45]], w - 0.1, { b: 0 }); k.pop(); k.pop();
    }
    for (let j = 0; j < 4; j++) for (let x = -58; x <= 58; x += 5.2) { const X = x + (r() - 0.5) * 3 + j * 2, R = 1.9 + r() * 1.3; if (r() < 0.16) continue; k.mat(L.leafy, [0xa9c274, 0x95b066, 0x86a35e, 0x7d9a62][j], { weather: 0, vary: 0.12 }).rock(R * 1.25, R, R * 1.1, X, y + 1.5 + R * 0.7 + j * 0.9, Z1 + 9.5 + j * 9 + (r() - 0.5) * 3, { det: tier ? 2 : 1, rough: 0.45, sq: 0 }); }
  }
  for (const [x, z] of [[-1.25, -h.d - 0.75], [1.25, -h.d - 0.75], [1.7, 0.85], [-hw - 0.75, -3.4]]) potPlant(k, pl, x, y + 0.04, z, 0.62, 0xb5674a);
  pl.density = dens;
}
