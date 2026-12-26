/** Fruit trees of the delta and the stand where the garden sells them. */
import { rng } from '../../core/noise.ts';
import { plasticStool } from '../../town/bits.ts';
import { qrStand } from '../../town/south.ts';
import { L } from '../../world/bake.ts';
import type { V3 } from '../../world/kit.ts';
import type { Out } from './farm.ts';

const flat = { b: 0 };
/** A trunk with branches, a crown of leafy clumps, fruit that hangs below them. */
function tree(o: Out, trunk: number, clumps: readonly (readonly [number, number, number, number])[], leaf: { len: number; wide: number; many: number; colors: readonly number[]; heart: number; droop: number }, fruit: (x: number, y: number, z: number, i: number) => void, fruits: number, seed: number) {
  const { k, pl, near } = o, r = rng(seed), thin = pl.density < 0.3, top = Math.max(...clumps.map(c => c[1])); k.mat(L.bark, 0x85735c, { weather: 4 }).tube([[0, -0.3, 0], [0.04, top * 0.35, 0.05], [-0.03, top * 0.7, 0], [0, top, 0]], t => trunk * (1 - 0.72 * t), near === 2 ? 4 : near ? 6 : 11);
  if (near < 2) for (const [x, y, z, q] of clumps) if (Math.hypot(x, z) > 0.4) k.tube([[0, y - q * 0.9 - 0.25, 0], [x * 0.55, y - q * 0.55, z * 0.55], [x, y, z]], t => trunk * (0.36 - 0.2 * t), near ? 3 : 6);
  const many = Math.round(near === 2 ? leaf.many * 0.06 : near ? leaf.many * 0.15 : thin ? leaf.many * 0.4 : leaf.many), big = near === 2 ? 3.1 : near ? 2.1 : thin ? 1.85 : 1.1;
  for (const [x, y, z, q] of clumps) {
    k.mat(L.leafy, leaf.heart, { weather: 0, vary: 0.1 }).rock(q * 0.74, q * 0.56, q * 0.74, x, y, z, { det: near === 2 ? 0 : near || thin ? 1 : 2, rough: 0.45, sq: 0 });
    for (let i = many; i--;) { const a = r() * 6.283, u = r() * 1.8 - 0.8, c = Math.sqrt(Math.max(0, 1 - u * u)), d: V3 = [Math.cos(a) * c, u, Math.sin(a) * c], f = 0.86 + r() * 0.24; pl.leaf([x + d[0] * q * f, y + d[1] * q * f * 0.8, z + d[2] * q * f], [d[0] * 0.9 + (r() - 0.5) * 0.8, leaf.droop + r() * 0.5, d[2] * 0.9 + (r() - 0.5) * 0.8], [d[0], d[1] + 0.6, d[2]], leaf.len * big * (0.8 + r() * 0.4), leaf.wide * big, leaf.colors[Math.floor(r() * leaf.colors.length)], { droop: 0.3, sway: 0.09, soft: [d[0] * 0.8, 0.5 + d[1] * 0.5, d[2] * 0.8] }); }
  }
  if (near < 2) for (let i = near ? 14 : thin ? 34 : 110; i--;) { const a = r() * 6.283, q = 0.3 + 2.1 * Math.sqrt(r()); pl.tuft(Math.cos(a) * q, Math.sin(a) * q, 0.1 + r() * r() * 0.22, near ? 3 : 5, [0x7c9f3c, 0x8fb048, 0x6a8f34, 0xa9ab58], { y: 0.02, wid: near ? 0.03 : thin ? 0.02 : 0.011, spread: 0.09 }); }
  if (near < 2) for (let i = near ? fruits >> 1 : fruits; i--;) { const [x, y, z, q] = clumps[i % clumps.length], a = r() * 6.283, e = q * (0.55 + r() * 0.42); fruit(x + Math.cos(a) * e, y - q * (0.42 + r() * 0.2), z + Math.sin(a) * e, i); }
}
/** Sầu riêng: one straight trunk, branches in tiers that shorten towards the top, dark leaves with a bronze back, heavy green fruit. */
export function durian(o: Out) {
  const R = rng(41), clumps = Array.from({ length: 9 }, (_, i): [number, number, number, number] => { const t = i / 8, a = i * 2.4, q = (1 - t) * 1.45; return [Math.cos(a) * q, 2.5 + t * 4.3, Math.sin(a) * q, 1.12 - 0.5 * t + R() * 0.1]; }), { k, near } = o;
  tree(o, 0.17, clumps, { len: 0.2, wide: 0.062, many: 420, colors: [0x4d7d35, 0x5c8f3d, 0x6b9643, 0xa89a58], heart: 0x94b45c, droop: -0.55 }, (x, y, z) => { if (!near) k.mat(L.bark, 0x6f6146, { weather: 0 }).cyl([x, y, z], [x, y + 0.42, z], 0.012, 0.014, 4, false); k.mat(L.leafy, 0x9aa548, { weather: 0, vary: 0.06, rough: 0.8 }).rock(0.115, 0.165, 0.115, x, y - 0.13, z, { det: near || o.pl.density < 0.3 ? 0 : 1, rough: 0.35, sq: 0 }); }, 14, 43);
}
/** Chôm chôm: a low wide crown, red fruit in bunches at the ends of the twigs. */
export function rambutan(o: Out) {
  const clumps: [number, number, number, number][] = [[0, 3.5, 0, 1.35], [1.55, 2.75, 0.4, 1.15], [-1.35, 2.85, 0.95, 1.1], [-0.6, 2.7, -1.5, 1.15], [0.95, 2.7, -1.25, 1.0], [0.35, 2.65, 1.6, 1.05]], { k } = o, near = o.near || o.pl.density < 0.3, r = rng(17);
  tree(o, 0.16, clumps, { len: 0.21, wide: 0.08, many: 520, colors: [0x679c3c, 0x7cb148, 0x568a34, 0x94bb54], heart: 0xa9cc66, droop: -0.3 }, (x, y, z) => { for (let j = near ? 3 : 6; j--;) { k.mat(L.leafy, [0xc6281f, 0xd84a26, 0xb01f24][j % 3], { weather: 0, vary: 0.08, rough: 0.7 }).rock(near ? 0.075 : 0.046, near ? 0.08 : 0.05, near ? 0.075 : 0.046, x + (r() - 0.5) * 0.17, y - r() * 0.17, z + (r() - 0.5) * 0.17, { det: near ? 0 : 1, rough: 0.5, sq: 0 }); } }, 26, 19);
}
/** At the lane: a tarpaulin on four poles, crates of fruit, the price of nothing but the plate to pay by phone, and the board of the garden. */
export function fruitStand(o: Out) {
  const { k, pl, sg, near } = o, r = k.rnd; k.mat(L.metal, 0x9aa3a5, { metal: 0.5, weather: 3 }); for (const x of [-1.5, 1.5]) for (const z of [-0.95, 0.95]) k.cyl([x, -0.1, z], [x, z > 0 ? 2.25 : 2.5, z], 0.025, 0.025, near ? 4 : 7);
  k.mat(L.plain, 0x2f7fb8, { weather: 2, rough: 0.6 }).sheet(near ? 3 : 12, near ? 2 : 8, (u, v) => { const x = (u - 0.5) * 3.5, z = (v - 0.5) * 2.5; return [x, 2.4 - z * 0.1 - 0.09 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI), z]; }, { two: true }); if (near === 2) return;
  k.mat(L.wood, 0xa07a4c, { weather: 3 }).box(2.5, 0.04, 0.85, 0, 0.7, 0.35, flat); for (const x of [-1.15, 1.15]) for (const z of [0, 0.7]) k.box(0.05, 0.7, 0.05, x, 0.34, z, flat);
  for (const [i, x] of [-0.85, -0.3, 0.3].entries()) { k.mat(L.plain, [0x2f8f5a, 0xd8523c, 0x2f8f5a][i], { weather: 1, rough: 0.5 }); for (const s of [-1, 1]) { k.box(0.5, 0.16, 0.02, x, 0.8, 0.35 + s * 0.17, flat); k.box(0.02, 0.16, 0.34, x + s * 0.24, 0.8, 0.35, flat); } const red = i !== 1; for (let j = near || pl.density < 0.3 ? (near ? 8 : 20) : red ? 46 : 26; j--;) { k.mat(L.leafy, red ? [0xc6281f, 0xd84a26, 0xb01f24][j % 3] : 0x4b2a3a, { weather: 0, vary: 0.07, rough: 0.6 }).rock(near ? 0.07 : 0.034, near ? 0.05 : 0.034, near ? 0.07 : 0.034, x + (r() - 0.5) * 0.4, 0.83 + r() * 0.07, 0.35 + (r() - 0.5) * 0.26, { det: near ? 0 : 1, rough: red ? 0.5 : 0.05, sq: 0 }); } }
  for (let j = 0; j < 7; j++) { const x = -0.95 + (j % 4) * 0.34 + (j > 3 ? 0.17 : 0), z = 1.12 + (j > 3 ? 0.02 : 0); k.mat(L.leafy, j % 2 ? 0x9aa548 : 0xab9f4c, { weather: 0, vary: 0.06, rough: 0.8 }).rock(0.14, 0.17, 0.14, x, j > 3 ? 0.4 : 0.15, z, { det: near ? 0 : 2, rough: 0.35, sq: 0 }); }
  plasticStool(k, -1.0, -0.35, 0x2f6fc0); if (!near) { qrStand(k, sg, 0.95, 0.72, 0.45); k.mat(L.metal, 0xd5d8d6, { metal: 0.6, rough: 0.35, weather: 1 }).box(0.26, 0.09, 0.24, 0.66, 0.765, 0.3, { b: 0.01 }); k.cyl([0.66, 0.81, 0.3], [0.66, 0.83, 0.3], 0.13, 0.13, 14); }
  // the board, read from both sides by whoever comes along the lane
  k.push(-3.2, 0, 0.9, Math.PI / 2 - 0.5); k.mat(L.wood, 0x8a6b48, { weather: 3 }); for (const x of [-0.95, 0.95]) k.cyl([x, -0.2, 0], [x, 2.05, 0], 0.045, 0.04, near ? 4 : 8); k.mat(L.plain, 0x1f7a3f, { weather: 1 }).box(1.86, 0.78, 0.05, 0, 1.62, 0, flat); for (const q of [0, Math.PI]) { k.push(0, 0, 0, q); sg.face(k, 1.8, 0.72, 0, 1.62, 0.031, 'VƯỜN BẢY NHÀN', 'Sầu riêng · Chôm chôm', { bg: '#1f7a3f', ink: '#ffffff', sub: '#ffe27a' }); k.pop(); } k.pop();
  if (!near) for (let i = 0; i < 26; i++) { const a = r() * 6.283; pl.tuft(-3.2 + Math.cos(a) * 0.6, 0.9 + Math.sin(a) * 1.1, 0.14 + r() * 0.16, 5, [0x7c9f3c, 0x8fb048, 0x6a8f34], { y: 0, wid: 0.012, spread: 0.08 }); }
}
