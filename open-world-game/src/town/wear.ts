/** What gathers on the ground: fallen leaves and petals, weeds at the foot of walls, drains, and the things left about on market, promenade, beach and pier. High quality only. */
import { BIG_TREE, BUILDINGS, KERB, MARKET, PALMS, PIER, PROM, STAIRS, STAIR_W, STALLS, TOWN_TREES, WALLS, shoreZ } from '../core/town.ts';
import { heightAt } from '../core/ground.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { GREEN, type Plants } from '../world/plants.ts';
import { potPlant, shrub } from './bits.ts';
import { basket, crate, hat, heap } from './fronts.ts';
import { lights } from './streets.ts';
import { PITS } from './pits.ts';
import { ISLAND } from '../core/config.ts';
import { paved } from '../home/plot.ts';

type Zones = Record<string, { k: Kit; f: Kit; pl: Plants }>;
const DRY = [0xa8843c, 0x8f6a34, 0xc29a48, 0x7f8a3c, 0x9a5a30, 0xb8a050];
const inside = (x: number, z: number) => BUILDINGS.some(b => { const s = b.face === 's' ? 1 : -1; return Math.abs(x - b.x) < b.w / 2 && Math.abs(z - (b.z - (s * b.d) / 2)) < b.d / 2; });
const onRoad = (x: number, z: number) => (z > -75.2 && z < -68.8) || (z > -136.2 && z < -129.8) || (z > -68.8 && Math.abs(x) < 2.8);

export function ground(Z: Zones, pl: Plants) {
  const r = rng(6061), zone = (x: number, z: number) => Z[z > -70 ? 'green' : z < -128 ? 'front' : x < -20 ? 'west' : x > 20 ? 'east' : 'plaza'];
  const lie = (x: number, z: number, len: number, wid: number, c: number) => { if (inside(x, z)) return; const y = z < -143.5 ? heightAt(x, z) : onRoad(x, z) ? 0.036 : z > -66.6 ? Math.max(0.03, heightAt(x, z)) + 0.03 : KERB + 0.01, a = r() * 6.283; pl.leaf([x, y + 0.004, z], [Math.cos(a), 0.05 * r(), Math.sin(a)], [0, 1, 0], len, wid, c, { droop: -0.2 - r() * 0.5, fold: 0.2 + r() * 0.3, sway: 0, ao: 0.85 }); };
  for (const t of TOWN_TREES) { const R = t.height * 0.42, n = t.kind === 'oak' ? 1100 : 480; for (let i = 0; i < n; i++) { const a = r() * 6.283, q = t.trunk + Math.pow(r(), 0.7) * R * 1.25; lie(t.x + Math.cos(a) * q + 0.8 * r(), t.z + Math.sin(a) * q, 0.09 + r() * 0.07, 0.06 + r() * 0.03, DRY[Math.floor(r() * 6)]); } }
  // leaves collect in drifts along kerbs and walls
  for (let i = 0; i < 2600; i++) { const u = r(), x = -68 + r() * 136, c = Math.sin(x * 0.7) + Math.sin(x * 0.23 + 2); if (c < r() * 1.6 - 0.4) continue; lie(x, u < 0.4 ? -69.02 - Math.pow(r(), 2) * 0.5 : u < 0.6 ? -136.0 + Math.pow(r(), 2) * 0.5 : -76.3 - r() * 0.6, 0.08 + r() * 0.07, 0.055, DRY[Math.floor(r() * 6)]); }
  for (const p of PALMS) if (r() < 0.55 && p.z > -143) for (let i = 0; i < 5; i++) { const a = r() * 6.283, q = 0.7 + r() * 1.5; lie(p.x + Math.cos(a) * q, p.z + Math.sin(a) * q, 0.45 + r() * 0.3, 0.035, 0xa89058); }
  const petals: [number, number, number][] = [[-19, -107, 0xd9307a], [19.2, -107, 0xe0559a], [-30.3, -95, 0xd9307a], [-47.7, -95, 0xe8603a], [-41.9, -89, 0xd9307a], [36, -95, 0xd9307a], [-24.6, -127.4, 0xd9307a], [33.8, -127.4, 0xe0559a], [6.6, -58, 0xd9307a], [-6.6, -58, 0xd9307a], [-24.6, -108, 0xd9307a], [-60, -112, 0xe0559a]];
  for (const [x, z, c] of petals) for (let i = 0; i < 200; i++) { const a = r() * 6.283, q = Math.pow(r(), 1.5) * 2.6; lie(x + Math.cos(a) * q * 1.3, z + Math.sin(a) * q * 0.7, 0.06, 0.055, r() < 0.85 ? c : 0xf0a8c4); }
  for (let i = 0; i < 4200; i++) { const x = -61 + r() * 122, z = -128 + r() * 51; if (Math.sin(x * 0.31 + z * 0.17) + Math.sin(z * 0.43 - x * 0.11) + r() * 2.4 < 1.5) continue; lie(x, z, 0.07 + r() * 0.07, 0.05 + r() * 0.02, DRY[Math.floor(r() * 6)]); }
  for (let i = 0; i < 700; i++) { const s = r() < 0.5 ? -1 : 1, e = Math.pow(r(), 2.2); lie(s * (r() < 0.6 ? 2.68 - e * 2.2 : 2.95 + r() * 1.9), -57.8 - r() * 10.8, 0.07 + r() * 0.07, 0.055, DRY[Math.floor(r() * 6)]); }
  // weeds in the angle between wall and paving, and at the kerbs
  const weed = (x: number, z: number, y: number) => { const k = r(); if (k < 0.62) pl.tuft(x, z, 0.07 + r() * 0.17, 6 + Math.floor(r() * 9), [GREEN.mid, GREEN.fresh, GREEN.olive, 0xa9a05a], { y, wid: 0.011, spread: 0.07, tilt: 0.7, sway: 0.12 }); else if (k < 0.9) for (let i = 0; i < 9; i++) { const a = i * 2.4, e = 0.2 + r() * 0.5; pl.leaf([x, y, z], [Math.cos(a), e, Math.sin(a)], [0, 1, 0], 0.07 + r() * 0.07, 0.035, [0x5f8f3f, 0x7fa04a][i % 2], { droop: 0.7, sway: 0.02 }); } else { pl.tuft(x, z, 0.12, 7, [GREEN.mid, GREEN.fresh], { y, wid: 0.012, spread: 0.06, tilt: 0.8, sway: 0.1 }); const c = [0xf6f3e8, 0xf0c84a, 0xe88fb0][i2++ % 3]; for (let i = 0; i < 4; i++) pl.flower([x + (r() - 0.5) * 0.16, y + 0.1 + r() * 0.07, z + (r() - 0.5) * 0.16], [r() - 0.5, 1.2, r() - 0.5], 0.022, 7, c, 0xe0a821, { sway: 0.08, wide: 0.9 }); } };
  let i2 = 0; const along = (x0: number, z0: number, x1: number, z1: number, step: number, y = KERB) => { const l = Math.hypot(x1 - x0, z1 - z0); for (let t = r() * step; t < l; t += step * (0.2 + r() * r() * 3)) weed(x0 + ((x1 - x0) * t) / l, z0 + ((z1 - z0) * t) / l, y); };
  for (const b of BUILDINGS) { const s = b.face === 's' ? 1 : -1, zb = b.z - s * (b.d + 0.05), y = b.zone === 'green' ? 0 : KERB; along(b.x - b.w / 2, zb, b.x + b.w / 2, zb, 0.42, y); for (const e of [-1, 1]) if (!inside(b.x + e * (b.w / 2 + 0.3), b.z - (s * b.d) / 2)) along(b.x + e * (b.w / 2 + 0.05), b.z, b.x + e * (b.w / 2 + 0.05), zb, 0.4, y); if (b.style === 'hoian') along(b.x - b.w / 2, b.z + s * 0.06, b.x + b.w / 2, b.z + s * 0.06, 1.1); }
  for (const [x0, z0, x1, z1] of WALLS) for (const e of [-0.16, 0.16]) { const v = Math.abs(x1 - x0) < 0.1; along(x0 + (v ? e : 0), z0 + (v ? 0 : e), x1 + (v ? e : 0), z1 + (v ? 0 : e), 0.45); }
  for (const s of [-1, 1]) { along(s * 5.14, -66.5, s * 5.14, -57.8, 0.7, 0.02); for (const [a, b] of ISLAND.on ? [[-77, -128]] : [[-69, -136]]) along(s * 69.05, a, s * 69.05, b, 0.7, 0.03); along(s * 2.68, -68.6, s * 2.68, -58, 0.9, 0.03); along(s * 62.13, -77, s * 62.13, -129, 0.55, 0.01); } along(-68, -68.94, 68, -68.94, 1.1, 0.03); along(-61, -129.55, 61, -129.55, 0.5, 0.01); along(-70, -136.4, 70, -136.4, 0.5, 0.01); along(-70, -142.95, 70, -142.95, 0.9);
  for (const p of PITS) if (p.r > 0.6) for (let i = 0; i < 5; i++) weed(p.x + (r() - 0.5) * p.r * 1.6, p.z + (r() - 0.5) * p.r * 1.6, KERB + 0.02);
  { const T = BIG_TREE; for (let i = 0; i < 26; i++) { const a = r() * 6.283; weed(T.x + Math.sin(a) * 2.02, T.z + Math.cos(a) * 2.02, KERB); } }
  // iron grates in the gutter
  for (const [x, z] of [[-52, -69.06], [-38, -69.06], [-17, -69.06], [15, -69.06], [39, -69.06], [55, -69.06], [-40, -136], [-8, -136], [22, -136], [52, -136]]) { const { f } = zone(x, z); f.mat(L.plain, 0x0b0b0a, { weather: 0, vary: 0 }).box(0.62, 0.01, 0.34, x, 0.034, z, { b: 0 }); f.mat(L.metal, 0x5a5650, { metal: 0.6, weather: 3 }); for (const s of [-1, 1]) { f.box(0.66, 0.02, 0.03, x, 0.038, z + s * 0.17, { b: 0 }); f.box(0.03, 0.02, 0.36, x + s * 0.32, 0.038, z, { b: 0 }); } for (let i = 0; i < 9; i++) f.box(0.03, 0.018, 0.33, x - 0.26 + i * 0.065, 0.038, z, { b: 0 }); }
}

/** Loose flower borders along the walks on the green. They stand in the grass and can be walked through. */
export function borders({ green: { k, pl } }: Zones) {
  const r = rng(414), I = [0xe0483a, 0xe8803a, 0xf0b83a, 0xe85a8a, 0xf6efe6], y = 0.02;
  const canna = (x: number, z: number, s: number, c: number) => { for (let i = 0; i < 3; i++) { const a = r() * 6.283, px = x + Math.cos(a) * 0.12, pz = z + Math.sin(a) * 0.12, h = (0.9 + r() * 0.4) * s; for (let j = 0; j < 4; j++) pl.paddle([px, y + 0.05 + j * 0.13 * s, pz], a + j * 2.1, 1.15, 0.55 * s, 0.17 * s, [0x4f8238, 0x5f9240, 0x7a4a48][i === 2 ? 2 : j % 2], { stalk: 0.12, arch: 1.0, sway: 0.1 }); const t = pl.blade([px, y, pz], [0.04, 1, 0.03], h, 0.014, 0x5f7f3a, { bend: 0.06, seg: 2, sway: 0.16, tip: 0.6 }); for (let j = 0; j < 5; j++) { const b = j * 1.9; pl.flower([t[0] + Math.cos(b) * 0.04, t[1] - j * 0.045, t[2] + Math.sin(b) * 0.04], [Math.cos(b), 0.6, Math.sin(b)], 0.062 * s, 4, c, 0xf0c84a, { cup: 0.8, sway: 0.16 }); } } };
  const clump = (x: number, z: number) => { const t = r(), c = I[Math.floor(r() * 5)]; if (paved(x, z, 0.35)) return;
    if (t < 0.24) canna(x, z, 0.85 + r() * 0.25, c); else if (t < 0.5) shrub(k, pl, x, -0.02, z, 0.24 + r() * 0.1, 0.44 + r() * 0.2, [GREEN.deep, GREEN.mid, 0x5f9040], 0.095, c, 26);
    else if (t < 0.7) pl.hosta(x, z, 1.7, [0x6fa84f, 0x4f8a45, 0x8fb45a][Math.floor(r() * 3)], y); else if (t < 0.86) pl.daisies(x, z, 1.25, [0xf6f3e8, 0xf0c84a, 0xe88fb0][Math.floor(r() * 3)], 0xe0a821, y); else pl.tuft(x, z, 0.75, 34, [0x8fa84a, 0xa9b45a, GREEN.olive], { y, wid: 0.018, spread: 0.12, tilt: 0.75, sway: 0.3 }); };
  for (const s of [-1, 1]) { for (let z = -58.2; z > -65.9; z -= 0.42 + r() * 0.3) { clump(s * (5.5 + r() * 0.35), z); if (r() < 0.45) clump(s * (6.1 + r() * 0.4), z); }
    for (const [a, b] of [[7, 10.8], [27, 30], [34.5, 38], [54.5, 57], [63, 68]]) for (let x = a; x < b; x += 0.5 + r() * 0.35) clump(s * x, -65.95 + r() * 0.3); for (let x = 9; x < 70; x += 0.9 + r() * 1.6) if (Math.abs(x - 31) > 1 && Math.abs(x - 62) > 1.3) clump(s * x, -57.35 - r() * 0.6); }
}

/** Crates, baskets, hanging goods and cloths that fill the market hall. Everything stands inside the stalls' own footprint or hangs above head height. */
export function trade({ east: { f, pl } }: Zones) {
  const r = rng(909), M = MARKET, G = { fruit: [0xe8913a, 0xd9c03f, 0xc9402f, 0x8fb54a], veg: [0x5f8f3a, 0xe07a35, 0xd0402f, 0x7a4a7a], fish: [0xb9c6cc, 0xd98a78, 0x8fa3ad, 0xe0b0a0], spice: [0xe0a030, 0xb5402a, 0x8a5a30, 0x7a8a40], baskets: [0xe0c090, 0xc99c62, 0xb5703f, 0xd9b888], flowers: [0xe85a7a, 0xf3d04a, 0xf6f1e6, 0xb57ad0] };
  STALLS.forEach((s, n) => {
    f.push(s.x, KERB, s.z, s.z < -84 ? Math.PI : 0); const C = G[s.goods];
    // a stepped rack behind the counter with more of the same
    f.mat(L.wood, 0x9a7048, { weather: 1 }).box(2.6, 0.04, 0.34, 0, 1.18, -0.5, { b: 0 }); for (const x of [-1.25, 1.25]) f.box(0.05, 0.4, 0.3, x, 0.99, -0.5, { b: 0 });
    for (let i = 0; i < 6; i++) { const x = -1.08 + i * 0.43; if (s.goods === 'baskets') { basket(f, x, 1.2, -0.5, 0.16, 0.2 + r() * 0.2, C[i % 4]); continue; } basket(f, x, 1.2, -0.5, 0.18, 0.11); heap(f, x, 1.29, -0.5, 0.14, C[(i + n) % 4], s.goods === 'spice' ? 0.022 : 0.052, r, s.goods === 'spice' ? 20 : 9); }
    // under the counter and at its ends
    for (const e of [-1, 1]) { crate(f, e * 1.12, 0.27, 0.1, 0.5, 0.26, 0.42, r() * 0.2); heap(f, e * 1.12, 0.45, 0.1, 0.18, C[(n + 1) % 4], 0.055, r, 12); }
    // striped cloth on four sticks
    const c = [0x3f8a6a, 0xc9503a, 0x3f7fa0, 0xe0a33a][n % 4]; f.mat(L.wood, 0x8a6240, { weather: 1 }); for (const x of [-1.38, 1.38]) for (const z of [-0.66, 0.66]) f.box(0.045, 1.6, 0.045, x, 1.62, z, { b: 0 });
    for (let i = 0; i < 8; i++) { f.mat(L.plain, i % 2 ? 0xf4ecda : c, { weather: 1, vary: 0.03 }).sheet(1, 6, (u, v) => [-1.5 + (i + u) * 0.375, 2.4 + 0.18 * Math.sin(v * 3.1416) - 0.05 * Math.sin(v * 6.28), -0.85 + v * 1.7], { two: true, flip: true }); f.sheet(2, 1, (u, v) => [-1.5 + (i + u) * 0.375, 2.4 - v * (0.15 + 0.05 * Math.sin(u * 3.14)), 0.85], { two: true, flip: true }); }
    // things on hooks
    for (let i = 0; i < 6; i++) { const x = -1.2 + i * 0.48, y = 2.32; f.mat(L.metal, 0x3a3a38).cyl([x, y, 0.68], [x, y - 0.16, 0.68], 0.004, 0.004, 4, false); if (s.goods === 'baskets') { if (i % 2) hat(f, x, y - 0.32, 0.68, 0.9); else basket(f, x, y - 0.4, 0.68, 0.12, 0.2, C[i % 4]); } else if (s.goods === 'fish') f.mat(L.metal, C[i % 4], { metal: 0.3, weather: 0 }).rock(0.035, 0.17, 0.06, x, y - 0.33, 0.68, { det: 1, rough: 0, sq: 0 }); else if (i % 3 === 0) for (let j = 0; j < 9; j++) { const a = j * 2.4; f.mat(L.plain, 0xe2c23c, { weather: 0, vary: 0.08 }).tube([[x, y - 0.17 - (j % 3) * 0.05, 0.68], [x + Math.cos(a) * 0.06, y - 0.24 - (j % 3) * 0.05, 0.68 + Math.sin(a) * 0.06], [x + Math.cos(a) * 0.075, y - 0.34 - (j % 3) * 0.05, 0.68 + Math.sin(a) * 0.075]], 0.017, 5); } else heap(f, x, y - 0.3, 0.68, 0.05, C[(i + n) % 4], 0.032, r, 9); }
    // scales
    if (n % 2 === 0) { f.mat(L.plain, 0x3f7f6a, { weather: 1 }).box(0.2, 0.2, 0.14, 1.2, 0.94, 0.4, { b: 0.02 }); f.mat(L.metal, 0xd5d8d4, { metal: 0.7, weather: 0 }).lathe([[0.001, 1.07], [0.16, 1.08], [0.18, 1.12], [0.001, 1.09]], 16, 1.2, 0, 0.4); f.mat(L.plain, 0xf6f2e6, { weather: 0 }).push(1.2, 0.95, 0.472, 0, Math.PI / 2); f.lathe([[0.001, 0.004], [0.075, 0.003], [0.08, 0]], 14); f.pop(); }
    f.pop();
  });
  // sacks and crates round the posts of the hall
  for (let i = 1; i < 5; i++) for (const z of [M.z0 + 0.2, M.z1 - 0.2]) { const x = M.x0 + 0.4 + (i * (M.x1 - M.x0 - 0.8)) / 5, s = z < -84 ? 1 : -1; f.mat(L.thatch, 0xd9c49a, { weather: 1 }); f.rock(0.2, 0.26, 0.17, x + 0.36, KERB + 0.24, z, { det: 2, rough: 0.12, sq: 0.35 }); f.rock(0.19, 0.24, 0.17, x - 0.36, KERB + 0.22, z + s * 0.02, { det: 2, rough: 0.12, sq: 0.35 }); }
  for (let i = 0; i < 6; i++) potPlant(f, pl, M.x0 - 0.35, KERB, M.z0 + 0.9 + i * 1.2, 0.8 + (i % 3) * 0.2, [0xb5643c, 0x4f7a86, 0xd9cbb0][i % 3], i % 4);
}

export function shore({ front: { f, pl } }: Zones) {
  const r = rng(717), P = PROM;
  // potted geraniums on the posts of the balustrade, and strings of bulbs from lamp to lamp
  for (let x = P.x0 + 2.4, i = 0; x < P.x1 - 1; x += 3.6, i++) { if (STAIRS.some(s => Math.abs(x - s) < STAIR_W / 2 + 0.6) || Math.abs(x - PIER.x) < 2.6) continue; f.mat(L.tile, [0xb5643c, 0x4f7a86, 0xd9cbb0][i % 3], { weather: 4 }).lathe([[0.001, 0], [0.11, 0], [0.16, 0.2], [0.14, 0.2], [0.001, 0.17]], 14, x, KERB + 0.98, P.z0); pl.geranium(x, KERB + 1.14, P.z0, 0.17, [0xd0356a, 0xe85a4a, 0xf3ebe4, 0xe8a03a][i % 4], 0); }
  for (let i = 0; i < 8; i++) lights(f, [-64 + i * 16 + 0.4, 3.3, -137.4], [-48 + i * 16 - 0.4, 3.3, -137.4], 0.7, 0.5);
  // blown sand against the wall, then the line the last tide left
  for (let i = 0; i < 520; i++) { const x = -71 + r() * 142, z = shoreZ(x) + 6.2 + Math.sin(x * 0.4) * 0.5 + (r() + r() - 1) * 0.9, y = heightAt(x, z), k = r(); if (Math.abs(x - PIER.x) < 0.6) continue;
    if (k < 0.55) for (let j = 0; j < 4; j++) { const a = r() * 6.283; pl.blade([x + r() * 0.1, y + 0.006, z + r() * 0.1], [Math.cos(a), 0.06, Math.sin(a)], 0.12 + r() * 0.25, 0.014 + r() * 0.012, [0x4a4426, 0x5f5a2c, 0x3a3820, 0x6a4a2a][j], { bend: 0.4, seg: 2, sway: 0, dir: [Math.cos(a + 1.5), 0, Math.sin(a + 1.5)] }); }
    else if (k < 0.85) { const s = 0.018 + r() * 0.022; f.mat(L.plain, [0xf4ead8, 0xf0c9b8, 0xe6d3b0, 0xd9b0a0, 0xffffff][Math.floor(r() * 5)], { weather: 0, rough: 0.4 }).rock(s * 1.3, s * 0.55, s, x, y + 0.006, z, { det: 1, rough: 0.12, sq: 0 }); }
    else { const s = 0.03 + r() * 0.05; f.mat(L.stone, [0xb9ae9c, 0x8f8a80, 0xcabfa9][Math.floor(r() * 3)], { weather: 0 }).rock(s * 1.3, s * 0.7, s, x, y, z, { det: 1, rough: 0.12, sq: 0 }); } }
  for (const [x, z, a, l] of [[-24, -156.5, 0.4, 2.6], [22, -157.5, 2.7, 3.2], [-55, -160, 1.2, 1.9], [51, -159.5, 0.1, 2.2], [9, -149.4, 0.9, 1.6]]) { const y = heightAt(x, z); f.mat(L.wood, 0xc9bfae, { weather: 0 }).tube(Array.from({ length: 9 }, (_, i): V3 => { const t = i / 8 - 0.5; return [x + Math.cos(a) * t * l + Math.sin(t * 7) * 0.09, y + 0.07 + 0.12 * Math.abs(t) + 0.03 * Math.sin(t * 11), z + Math.sin(a) * t * l]; }), t => 0.12 * (1 - 0.7 * t) + 0.012, 9, true); f.tube([[x, y + 0.08, z], [x + Math.sin(a) * 0.3, y + 0.26, z + Math.cos(a) * 0.3], [x + Math.sin(a) * 0.55, y + 0.34, z + Math.cos(a) * 0.42]], t => 0.05 * (1 - 0.75 * t) + 0.006, 6); }
  for (const [x, z] of [[-12, -151], [25.5, -150.5], [-63, -152.4], [57, -151], [-49, -151.6]]) { const y = heightAt(x, z); for (let i = 0; i < 3; i++) f.mat(L.plain, i ? 0x8a6a3a : 0x7f9a3f, { weather: 0, rough: 0.7 }).rock(0.12, 0.13, 0.15, x + i * 0.42 - r() * 0.2, y + 0.09, z + (r() - 0.5) * 0.6, { det: 2, rough: 0.05, sq: 0 }); }
  // the pier: nets, floats, creels and rope against the rails of its head
  const H = PIER.head, y = PIER.y; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = PIER.x + s * (H.w / 2 - 0.42), z = H.z0 - 1.6 - i * 2.4;
    if (i === 1) { crate(f, x, y, z, 0.62, 0.36, 0.44, 0.1); crate(f, x, y + 0.37, z + 0.03, 0.58, 0.32, 0.42, -0.12, 0x6f97a0); heap(f, x, y + 0.56, z, 0.18, 0xb9c6cc, 0.05, r, 12); }
    else { for (let j = 0; j < 7; j++) { f.mat(L.thatch, [0x5f8f86, 0x7a9a8a][j % 2], { weather: 0 }).tube(Array.from({ length: 15 }, (_, q): V3 => { const a = (q / 14) * 6.283; return [x + Math.cos(a) * (0.36 - j * 0.025 + 0.05 * Math.sin(a * 3 + j)), y + 0.05 + j * 0.055 + 0.03 * Math.sin(a * 5 + j * 2), z + Math.sin(a) * (0.4 - j * 0.02)]; }), 0.055, 6); } for (let j = 0; j < 7; j++) f.mat(L.plain, [0xe8803f, 0xf2ead6, 0xd9402f][j % 3], { weather: 0 }).rock(0.07, 0.09, 0.07, x + Math.cos(j * 0.9) * 0.36, y + 0.3 + (j % 2) * 0.12, z + Math.sin(j * 0.9) * 0.36, { det: 1, rough: 0, sq: 0 }); } }
  for (const [x, z] of [[PIER.x - 1.38, -160], [PIER.x + 1.38, -176], [PIER.x - 1.38, -188]]) { f.mat(L.thatch, 0xd9c49a, { weather: 0 }); for (let j = 0; j < 4; j++) f.tube(Array.from({ length: 17 }, (_, q): V3 => { const a = (q / 16) * 6.283; return [x + Math.cos(a) * (0.2 - j * 0.012), y + 0.025 + j * 0.042, z + Math.sin(a) * (0.2 - j * 0.012)]; }), 0.022, 5); f.mat(L.plain, 0xe9573a, { weather: 0 }).tube(Array.from({ length: 21 }, (_, q): V3 => { const a = (q / 20) * 6.283; return [x < PIER.x ? PIER.x - 1.56 : PIER.x + 1.56, y + 0.62 + Math.sin(a) * 0.27, z + 3 + Math.cos(a) * 0.27]; }), 0.055, 8); }
}
