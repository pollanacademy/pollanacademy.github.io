import { PROPS, WATER_Y, type PropDef, type PropKind } from '../core/layout.ts';
import type { Kit, V3 } from './kit.ts';
import { GREEN, type Plants } from './plants.ts';
import { L } from './bake.ts';
import { lantern, tiledSlope } from './joinery.ts';
import { wheel } from './stations.ts';
import type { ChunkId, Parts } from './index.ts';

type P2 = [number, number];
const STONE = 0xeee4d0, IRON = 0x25262a, OAK = 0xa88f70, SHAKE = [0x9a8a76, 0x8b7a66, 0xa89a88, 0x7d6d5b, 0x948978];
export const chunkOf = (x: number, z: number): ChunkId => (z > 20 ? 'estate' : x > 12 ? 'orchard' : x < -12 ? 'pond' : z > 10 ? 'yard' : 'home');

export function props(p: Parts) {
  for (const d of PROPS) {
    const c = chunkOf(d.x, d.z), k = p.solid[c], pl = p.plants[c], y = k.ground(d.x, d.z);
    k.push(d.x, d.kind === 'jetty' ? 0 : y, d.z, d.rot); MAKE[d.kind](k, pl, d, y); k.pop();
  }
}
/** Local point of a prop to world, for plants. */
const w = (d: PropDef, x: number, z: number): P2 => [d.x + x * Math.cos(d.rot) + z * Math.sin(d.rot), d.z - x * Math.sin(d.rot) + z * Math.cos(d.rot)];
const skirt = (pl: Plants, d: PropDef, r: number, n: number) => { for (let i = 0; i < n; i++) { const a = pl.rnd() * 6.283, q = r * pl.r(0.92, 1.12); pl.tuft(d.x + Math.cos(a) * q, d.z + Math.sin(a) * q, pl.r(0.14, 0.3), 8, [GREEN.mid, GREEN.fresh, GREEN.olive]); } };

const MAKE: Record<PropKind, (k: Kit, pl: Plants, d: PropDef, y: number) => void> = {
  birdbath(k, pl, d) {
    k.mat(L.stone, STONE, { weather: 7, vary: 0.02 }); k.box(0.52, 0.14, 0.52, 0, 0.03, 0, { b: 0.02 });
    k.lathe([[0.2, 0.09], [0.21, 0.13], [0.17, 0.17], [0.1, 0.21], [0.085, 0.3], [0.115, 0.42], [0.105, 0.52], [0.075, 0.62], [0.085, 0.68], [0.14, 0.72], [0.15, 0.75], [0.3, 0.8], [0.39, 0.87], [0.405, 0.91], [0.385, 0.925], [0.35, 0.9], [0.22, 0.855], [0.001, 0.845]], 30);
    k.mat(L.plain, 0x4a5c58, { rough: 0.12, weather: 0, vary: 0 }).lathe([[0.355, 0.897], [0.001, 0.897]], 30);
    // a robin having a look
    k.push(0.31, 0.925, 0.14, 2.2); k.mat(L.plain, 0x7a6248, { weather: 0 }).rock(0.032, 0.034, 0.048, 0, 0.055, 0, { det: 2, rough: 0, sq: 0 }); k.rock(0.024, 0.024, 0.026, 0, 0.098, 0.028, { det: 2, rough: 0, sq: 0 }); k.box(0.02, 0.006, 0.055, 0, 0.055, -0.065, { r: [0.3, 0, 0] }); k.mat(L.plain, 0xd0602c, { weather: 0 }).rock(0.026, 0.03, 0.026, 0, 0.066, 0.028, { det: 2, rough: 0, sq: 0 }); k.mat(L.plain, 0x2a2520, { weather: 0 }); k.cyl([0, 0.1, 0.05], [0, 0.098, 0.066], 0.005, 0.001, 5); for (const s of [-1, 1]) { k.cyl([s * 0.01, 0, 0.005], [s * 0.01, 0.03, 0], 0.002, 0.002, 4); k.rock(0.0035, 0.0035, 0.0035, s * 0.019, 0.104, 0.04, { det: 0 }); } k.pop();
    skirt(pl, d, 0.36, 9); for (let i = 0; i < 3; i++) pl.carpet(d.x + pl.r(-0.35, 0.35), d.z + pl.r(-0.35, 0.35), 0.13, 0xf2f0fa);
  },
  bench(k, pl, d) {
    const W = 1.5; k.mat(L.wood, 0xb59a78, { weather: 4, vary: 0.1 });
    for (const s of [-1, 1]) { const x = s * (W / 2 - 0.05); k.box(0.065, 0.46, 0.065, x, 0.2, 0.24, { b: 0.01 }); k.beam([x, -0.03, -0.24], [x, 0.44, -0.22], 0.065, 0.065); k.beam([x, 0.42, -0.22], [x, 0.95, -0.34], 0.06, 0.06); k.box(0.05, 0.07, 0.5, x, 0.385, 0); k.box(0.075, 0.035, 0.56, x, 0.66, -0.01, { b: 0.012 }); k.box(0.055, 0.24, 0.055, x, 0.53, 0.23); k.box(0.04, 0.05, 0.46, x, 0.12, 0); }
    for (let i = 0; i < 5; i++) k.box(W, 0.026, 0.088, 0, 0.435 + 0.004 * Math.abs(i - 2), 0.215 - i * 0.1, { b: 0.009 }); k.box(W - 0.1, 0.07, 0.032, 0, 0.385, 0.235);
    k.push(0, 0.43, -0.225, 0, -0.222); k.box(W - 0.02, 0.09, 0.034, 0, 0.5, 0, { b: 0.012 }); k.box(W - 0.1, 0.06, 0.03, 0, 0.09, 0); for (let i = 0; i < 13; i++) k.box(0.055, 0.36, 0.016, -W / 2 + 0.13 + i * ((W - 0.26) / 12), 0.29, 0, { b: 0.005 }); k.pop();
    if (d.z < 20) { k.push(0.42, 0.45, 0.02, 0.4); k.mat(L.plain, 0x7f9a83, { weather: 0 }).sheet(12, 12, (u, v) => { const a = u * 2 - 1, b = v * 2 - 1, h = 0.075 * Math.pow(Math.max(0, (1 - a * a) * (1 - b * b)), 0.4); return [a * 0.19 * (1 - 0.08 * b * b), 0.03 + h, -b * 0.19 * (1 - 0.08 * a * a)]; }); k.pop(); k.mat(L.wood, 0xd8bd8a, { weather: 0 }).lathe([[0.001, 0.5], [0.22, 0.47], [0.215, 0.462], [0.12, 0.48], [0.11, 0.56], [0.06, 0.585], [0.001, 0.59]].map(([a, b]) => [a * 0.8, b - 0.012] as P2), 24, -0.4, 0, 0.03); }
    for (const [x, z] of [[-0.7, 0.24], [0.7, 0.24], [-0.7, -0.25], [0.7, -0.25], [0.1, -0.35]] as P2[]) { const q = w(d, x, z); pl.tuft(q[0], q[1], 0.2, 9, [GREEN.mid, GREEN.fresh]); }
  },
  wheelbarrow(k, pl, d) {
    wheel(k, 0, 0.19, 0.6, 0.19, 0.075, 0x8a8d8b);
    k.mat(L.wood, 0xb59268, { weather: 3 }); for (const s of [-1, 1]) k.tube([[s * 0.06, 0.2, 0.62], [s * 0.2, 0.34, 0.1], [s * 0.27, 0.46, -0.45], [s * 0.28, 0.53, -0.85]], 0.02, 8); k.mat(L.plain, 0x2a2926, { weather: 0 }); for (const s of [-1, 1]) k.cyl([s * 0.277, 0.512, -0.73], [s * 0.281, 0.536, -0.88], 0.025);
    k.mat(L.metal, 0x2b2c2c, { metal: 0.4 }); for (const s of [-1, 1]) k.tube([[s * 0.2, 0.34, 0.0], [s * 0.24, 0.0, -0.3], [s * 0.24, 0.0, -0.4], [s * 0.255, 0.42, -0.36]], 0.013, 7); k.cyl([-0.24, 0.02, -0.35], [0.24, 0.02, -0.35], 0.011, 0.011, 6);
    const tray = (u: number, v: number, o: number): V3 => { const a = -u * 6.2832, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25), t = Math.min(1, v * 1.6), rise = Math.max(0, (v - 0.35) / 0.65), g = 0.66 + 0.34 * rise; return [c * sq * (0.32 * g * t + o), 0.36 + 0.27 * rise + (s > 0 ? 0.05 * rise * s : 0), s * sq * (0.46 * g * t + o) + 0.05]; };
    k.mat(L.metal, 0x5f7f5c, { metal: 0.12, weather: 3, rough: 1.0, vary: 0.02 }).sheet(28, 8, (u, v) => tray(u, v, 0), { two: true }); const rim: V3[] = []; for (let i = 0; i <= 28; i++) rim.push(tray(i / 28, 1, 0)); k.tube(rim, 0.011, 6);
    k.mat(L.clip, 0xffffff, { weather: 0 }).sheet(20, 7, (u, v) => { const p = tray(u, 0.93 - 0.0 * v, -0.012), q = 1 - v; return [p[0] * q, 0.585 + 0.15 * (1 - q * q) + 0.012 * Math.sin(u * 40 + v * 9), (p[2] - 0.05) * q + 0.05]; }, { plan: true });
    for (let i = pl.count(150); i--;) { const a = pl.rnd() * 6.283, q = Math.sqrt(pl.rnd()) * 0.9, g = w(d, Math.cos(a) * q * 0.32, Math.sin(a) * q * 0.45 + 0.05), t = pl.rnd() * 6.283; pl.blade([g[0], 0.585 + 0.15 * (1 - q * q), g[1]], [Math.cos(t), pl.r(0.1, 0.7), Math.sin(t)], pl.r(0.06, 0.15), 0.007, [0x7f9f45, 0x6b8a35, 0x94ab55, 0xb3ab62][Math.floor(pl.rnd() * 4)], { bend: 0.5, seg: 2, sway: 0.02 }); }
  },
  planter(k, pl, d, y) {
    k.mat(L.wood, 0xa5835c, { weather: 4, vary: 0.05 }); // half barrel
    k.lathe([[0.001, 0.0], [0.27, 0.0], [0.33, 0.2], [0.365, 0.42], [0.34, 0.42], [0.325, 0.34], [0.001, 0.34]], 22); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832; k.mat(L.wood, 0xa5835c, { weather: 4, vary: 0.16 }).beam([Math.sin(a) * 0.268, 0, Math.cos(a) * 0.268], [Math.sin(a) * 0.362, 0.425, Math.cos(a) * 0.362], 0.105, 0.03, { b: 0.006 }); }
    k.mat(L.metal, 0x4a4b48, { metal: 0.7, weather: 5 }); for (const [h, r] of [[0.08, 0.305], [0.3, 0.361]]) k.lathe([[r, h], [r + 0.006, h + 0.003], [r + 0.01, h + 0.045], [r, h + 0.048]], 22);
    k.mat(L.dirt, 0xffffff, { weather: 0 }).lathe([[0.33, 0.36], [0.2, 0.39], [0.001, 0.4]], 18);
    const c = d.x < 0 ? [0xe8607c, 0xf3ebe4, 0xb23a8c] : [0xd8402f, 0xf0c040, 0xf3ebe4];
    pl.lavender(d.x, d.z, 0.95, y + 0.38); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; pl.geranium(d.x + Math.cos(a) * 0.21, y + 0.38, d.z + Math.sin(a) * 0.21, 0.12, c[i % 3], 0); }
    for (let i = 0; i < pl.count(10); i++) { const a = pl.rnd() * 6.283; let r = 0.34, h = y + 0.43; const l = pl.r(0.1, 0.32); for (let t = 0; t < l; t += 0.034) { pl.leaf([d.x + Math.cos(a + t) * r, h, d.z + Math.sin(a + t) * r], [Math.cos(a) * 0.8, -0.4, Math.sin(a) * 0.8], [Math.cos(a), 0.6, Math.sin(a)], 0.04, 0.03, GREEN.fresh, { sway: 0.03 }); r += t < 0.05 ? 0.02 : 0.001; h -= 0.032; } }
  },
  lamp(k, pl) {
    void pl; k.mat(L.stone, STONE, { weather: 6 }).box(0.34, 0.16, 0.34, 0, 0.05, 0, { b: 0.02 }); k.mat(L.metal, IRON, { metal: 0.45, weather: 1, rough: 1 });
    k.lathe([[0.12, 0.13], [0.125, 0.17], [0.09, 0.22], [0.07, 0.34], [0.085, 0.38], [0.06, 0.44], [0.036, 0.6], [0.03, 1.55], [0.045, 1.58], [0.045, 1.62], [0.026, 1.66], [0.022, 2.35], [0.05, 2.39], [0.03, 2.44], [0.001, 2.46]], 14);
    k.tube([[-0.16, 1.98, 0], [0.16, 1.98, 0]], 0.009, 6); lantern(k, 0, 2.46, 0, 1.75); k.mat(L.metal, IRON, { metal: 0.45, weather: 1, rough: 1 });
    for (const s of [-1, 1]) { const p: V3[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([s * (0.03 + 0.11 * Math.sin(t * 2.6)), 2.05 + 0.32 * t, 0]); } k.tube(p, 0.008, 5); }
  },
  rock(k, pl, d) {
    const s = d.scale ?? 1; k.mat(L.stone, 0xcfc8b8, { weather: 7, vary: 0.03 }); k.rock(0.72 * s, 0.5 * s, 0.6 * s, 0, 0.16 * s, 0, { seed: d.x * 3.1, det: 4, sq: 0.45, rough: 0.42 }); k.rock(0.3 * s, 0.2 * s, 0.26 * s, 0.68 * s, 0.05 * s, 0.32 * s, { seed: d.z, det: 3, sq: 0.4, rough: 0.4 }); k.rock(0.18 * s, 0.13 * s, 0.2 * s, -0.55 * s, 0.03 * s, 0.5 * s, { seed: d.z * 2, det: 2, sq: 0.4 });
    skirt(pl, d, 0.72 * s, Math.round(14 * s)); for (let i = 0; i < 2; i++) { const a = pl.rnd() * 6.28; pl.daisies(d.x + Math.cos(a) * 0.8 * s, d.z + Math.sin(a) * 0.75 * s, 0.9, i ? 0xc9b8ee : 0xf6f3e8); }
  },
  well(k, pl, d) {
    // coursed ring of stones, each its own block
    k.mat(L.plain, 0x14130f, { weather: 0, vary: 0 }).lathe([[0.56, 0.75], [0.56, -0.2], [0.001, -0.2]], 20);
    for (let c = 0; c < 5; c++) { const n = 15, y = -0.06 + c * 0.17; for (let i = 0; i < n; i++) { const a = ((i + (c % 2) * 0.5) / n) * 6.2832, wd = (6.2832 / n) * 0.9 * (0.92 + k.rnd() * 0.08); k.push(0, y + 0.08, 0, a); k.mat(L.stone, [0xddd0b4, 0xcabfa8, 0xb9b2a4, 0xe4d6ba][Math.floor(k.rnd() * 4)], { weather: 7, vary: 0.12 }).box(wd, 0.16, 0.3, 0, 0, 0.74 + (k.rnd() - 0.5) * 0.03, { b: 0.03, top: [0.98, 1] }); k.pop(); } }
    k.mat(L.plaster, 0x9f957f, { weather: 5 }).lathe([[0.83, 0], [0.83, 0.74]], 24); for (let i = 0; i < 12; i++) { k.push(0, 0.83, 0, (i / 12) * 6.2832); k.mat(L.stone, STONE, { weather: 7, vary: 0.1 }).box(0.465, 0.09, 0.4, 0, 0, 0.76, { b: 0.018 }); k.pop(); }
    k.mat(L.wood, OAK, { weather: 5 }); for (const s of [-1, 1]) { k.box(0.13, 2.15, 0.13, s * 0.86, 1.0, 0, { b: 0.014 }); for (const q of [-1, 1]) k.beam([s * 0.86, 1.6, 0], [s * 0.86, 2.02, q * 0.42], 0.06, 0.07); k.box(0.1, 0.1, 1.1, s * 0.86, 2.06, 0); }
    k.cyl([-0.84, 1.32, 0], [0.84, 1.32, 0], 0.075, 0.075, 14); k.mat(L.plain, 0xc2a878, { weather: 0 }); for (let i = 0; i < 9; i++) k.lathe([[0.085, i * 0.024], [0.095, i * 0.024 + 0.012], [0.085, i * 0.024 + 0.024]].map(([r, y]) => [r, y] as P2), 12, 0, 1.32, 0, 1, 1);
    k.cyl([0.05, 1.3, 0.08], [0.05, 1.0, 0.08], 0.01, 0.01, 6); k.mat(L.metal, 0x3a3a38, { metal: 0.6 }); k.tube([[0.86, 1.32, 0], [1.02, 1.32, 0], [1.02, 1.1, 0.06], [1.12, 1.1, 0.06]], 0.014, 7);
    k.push(0.05, 0.875, 0.42); k.mat(L.wood, 0x9b7b56, { weather: 4 }).lathe([[0.001, 0], [0.12, 0], [0.155, 0.26], [0.14, 0.26], [0.125, 0.06], [0.001, 0.05]], 14); k.mat(L.metal, 0x55564f, { metal: 0.7 }); for (const [y, r] of [[0.05, 0.128], [0.2, 0.149]]) k.lathe([[r, y], [r + 0.006, y + 0.002], [r + 0.009, y + 0.026], [r, y + 0.028]], 14); k.tube([[-0.15, 0.25, 0], [-0.1, 0.2, 0.17], [0, 0.18, 0.2], [0.1, 0.2, 0.17], [0.15, 0.25, 0]], 0.007, 5); k.pop();
    const t = 0.95, q = Math.hypot(1, t); for (const s of [1, -1]) tiledSlope(k, [-1.12 * s, 2.12 - 0.66 * t + 0.62, 0.66 * s], [s, 0, 0], [0, t / q, -s / q], 2.24, 0.66 * q, { w: 0.17, ex: 0.18, colors: SHAKE, moss: 7 }); k.mat(L.wood, 0x9c8869, { weather: 2 }); for (const s of [1, -1]) k.sheet(2, 1, (u, v) => [-1.12 + u * 2.24, 2.725 - v * 0.66 * t, s * v * 0.66], { two: true }); for (const x of [-1.11, 1.11]) for (const s of [-1, 1]) k.beam([x, 2.7, 0], [x, 2.7 - 0.66 * t, s * 0.66], 0.03, 0.12); for (const s of [-1, 1]) k.box(2.3, 0.025, 0.15, 0, 2.77, s * 0.06, { r: [s * 0.76, 0, 0] });
    skirt(pl, d, 0.98, 16); for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.5; pl.spire(d.x + Math.cos(a) * 1.05, d.z + Math.sin(a) * 1.05, 0.75, [0xb06fb4, 0x6f79c9][i % 2]); }
  },
  crates(k, pl, d) {
    const crate = (x: number, y: number, z: number, a: number, fill: boolean) => {
      k.push(x, y, z, a); const W = 0.56, D = 0.38, H = 0.29; for (const s of [-1, 1]) for (const q of [-1, 1]) k.mat(L.wood, 0xb9986c, { weather: 2 }).box(0.035, H, 0.035, s * (W / 2 - 0.03), H / 2, q * (D / 2 - 0.03));
      for (let i = 0; i < 3; i++) { const h = 0.05 + i * 0.097; for (const s of [-1, 1]) { k.mat(L.wood, 0xc9ab7c, { weather: 2, vary: 0.14 }).box(W, 0.078, 0.013, 0, h, s * D / 2, { b: 0.003 }); k.box(0.013, 0.078, D, s * W / 2, h, 0, { b: 0.003 }); } } for (let i = 0; i < 4; i++) k.box(W, 0.012, 0.085, 0, 0.012, -D / 2 + 0.05 + i * 0.094);
      if (fill) for (let l = 0; l < 2; l++) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { if (l && k.rnd() < 0.3) continue; apple(k, -W / 2 + 0.065 + i * 0.086 + (l ? 0.03 : 0), 0.215 + l * 0.055 + k.rnd() * 0.012, -D / 2 + 0.06 + j * 0.086); } k.pop();
    };
    crate(-0.32, 0, 0.05, 0.1, true); crate(0.36, 0, -0.06, -0.14, true); crate(0.0, 0.31, -0.08, 0.3, true);
    // wicker basket and windfalls
    k.push(0.16, 0, 0.56); k.mat(L.wood, 0xa57f4c, { weather: 2 }); for (let i = 0; i < 8; i++) { const r = 0.13 + 0.055 * Math.sin((i / 8) * 1.7), pts: V3[] = []; for (let j = 0; j <= 20; j++) { const a = (j / 20) * 6.2832; pts.push([Math.cos(a) * r, 0.012 + i * 0.024 + (j % 2 === i % 2 ? 0.004 : -0.004), Math.sin(a) * r]); } k.tube(pts, 0.014, 5); } k.tube([[-0.17, 0.18, 0], [-0.13, 0.34, 0], [0, 0.4, 0], [0.13, 0.34, 0], [0.17, 0.18, 0]], 0.012, 6); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 0.09 : 0; apple(k, Math.cos(a) * q, 0.17 + (i ? 0 : 0.035), Math.sin(a) * q); } k.pop();
    for (let i = 0; i < 7; i++) { const a = k.rnd() * 6.28; apple(k, Math.cos(a) * (0.75 + k.rnd() * 0.5), 0.025, Math.sin(a) * (0.7 + k.rnd() * 0.5)); } skirt(pl, d, 0.7, 10);
  },
  ladder(k) {
    // leans along local +X into the apple tree
    const f = (s: number, t: number): V3 => [0.95 * t, 3.15 * t, s * (0.25 - 0.08 * t)]; k.mat(L.wood, 0xbb9b70, { weather: 3 }); for (const s of [-1, 1]) k.tube([f(s, 0), f(s, 0.5), f(s, 1)], (t) => 0.03 - 0.006 * t, 8, true); for (let i = 1; i < 11; i++) { const t = i / 11, a = f(-1, t), b = f(1, t); k.cyl(a, b, 0.017, 0.017, 7); }
  },
  beehive(k, pl, d) {
    const P = 0xeee9dc, box = (y: number, w0: number, w1: number, h: number) => k.mat(L.paint, P, { weather: 4, vary: 0.02 }).box(w1, h, w1, 0, y + h / 2, 0, { top: [w0 / w1, w0 / w1], b: 0.008 });
    k.mat(L.paint, P, { weather: 5 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.beam([a * 0.25, -0.03, b * 0.25], [a * 0.21, 0.28, b * 0.21], 0.05, 0.05); k.box(0.56, 0.04, 0.6, 0, 0.29, 0.03, { b: 0.008 }); k.box(0.42, 0.02, 0.2, 0, 0.275, 0.38, { r: [0.28, 0, 0] });
    for (let i = 0; i < 4; i++) box(0.31 + i * 0.155, 0.44, 0.52, 0.165); k.mat(L.plain, 0x16130f, { weather: 0 }).box(0.22, 0.02, 0.02, 0, 0.325, 0.258, { b: 0 });
    // gabled zinc-topped roof
    k.mat(L.paint, P, { weather: 4 }).box(0.5, 0.05, 0.5, 0, 0.945, 0); k.push(0, 0.965, 0); k.mat(L.paint, P, { weather: 4 }).poly([[-0.24, 0], [0.24, 0], [0.24, 0.05], [0, 0.17], [-0.24, 0.05]], 0.48, { b: 0.004 }); k.mat(L.metal, 0xa8acab, { metal: 0.6, weather: 4, rough: 1 }); for (const s of [-1, 1]) k.beam([0, 0.185, 0], [s * 0.3, 0.041, 0], 0.012, 0.012, {}); for (const s of [-1, 1]) k.box(0.33, 0.014, 0.6, s * 0.142, 0.118, 0, { r: [0, 0, -s * 0.447], b: 0.003 }); k.pop();
    skirt(pl, d, 0.36, 8);
  },
  jetty(k) {
    const top = WATER_Y + 0.36, LEN = 5, Z0 = -1.8; k.mat(L.wood, 0xa39177, { weather: 3 }); for (let i = 0; i < 32; i++) { const z = Z0 + (i + 0.5) * (LEN / 32); k.mat(L.wood, 0xa39177, { weather: 3, vary: 0.16 }).box(1.25 + (k.rnd() - 0.5) * 0.05, 0.036, LEN / 32 - 0.013, (k.rnd() - 0.5) * 0.02, top, z, { b: 0.006, r: [0, (k.rnd() - 0.5) * 0.02, 0] }); }
    k.mat(L.wood, 0x8a7a64, { weather: 4 }); for (const s of [-1, 1]) k.box(0.1, 0.13, LEN, s * 0.48, top - 0.085, Z0 + LEN / 2); for (const z of [-1.1, 0.35, 1.7, 2.95]) { k.box(1.3, 0.1, 0.09, 0, top - 0.17, z); for (const s of [-1, 1]) { const tall = z > 2 ? 0.75 : z < 1 ? 0.06 : 0.08; k.mat(L.bark, 0xbfae95, { weather: 6 }).cyl([s * 0.68, top - 1.5, z], [s * 0.68, top + tall, z], 0.075, 0.07, 10); if (tall > 0.5) { k.mat(L.plain, 0xc9b182, { weather: 1 }); for (let i = 0; i < 4; i++) k.lathe([[0.075, i * 0.022], [0.088, i * 0.022 + 0.011], [0.075, i * 0.022 + 0.022]], 12, s * 0.68, top + 0.42, z); } k.mat(L.wood, 0x8a7a64, { weather: 4 }); } }
    k.mat(L.plain, 0xc9b182, { weather: 1 }).tube([[-0.68, top + 0.46, 2.95], [-0.3, top + 0.24, 2.98], [0.1, top + 0.17, 2.99], [0.4, top + 0.26, 2.98], [0.68, top + 0.46, 2.95]], 0.013, 6);
  },
  rowboat(k, pl, d) {
    k.push(0, 0.08, 0, 0, 0.03, 0.2); const LN = 1.45, beam = (t: number) => 0.6 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t < 0 ? t * 0.86 : t), 2.4)), 0.62), sheer = (t: number) => 0.44 + 0.16 * t * t + 0.06 * Math.max(0, t), keel = (t: number) => 0.02 + 0.2 * Math.pow(Math.abs(t), 4);
    const hull = (u: number, v: number, o: number): V3 => { const t = u * 2 - 1, a = v * 2 - 1, b = beam(t), k0 = keel(t), s = sheer(t), q = Math.pow(Math.abs(a), 1.7); return [Math.sign(a) * (b + o) * Math.pow(Math.abs(a), 0.72), k0 + (s - k0) * q - o * (1 - Math.abs(a)), t * LN]; };
    k.mat(L.paint, 0x5b8296, { weather: 4, vary: 0.02 }).sheet(26, 14, (u, v) => hull(1 - u, v, 0.012)); k.mat(L.wood, 0xb18f62, { weather: 2, vary: 0.02 }).sheet(26, 14, (u, v) => hull(u, v, -0.008));
    k.mat(L.paint, 0xeee6d4, { weather: 3 }); for (const s of [-1, 1]) { const p: V3[] = []; for (let i = 0; i <= 22; i++) { const t = (i / 22) * 2 - 1; p.push([s * (beam(t) + 0.006), sheer(t) + 0.006, t * LN]); } k.tube(p, 0.023, 7); } k.box(0.74, 0.36, 0.035, 0, 0.42, -LN + 0.015, { b: 0.012, top: [1, 1] });
    k.mat(L.wood, 0xb18f62, { weather: 2 }); for (const [z, y] of [[-0.85, 0.34], [0.0, 0.34], [0.8, 0.36]]) k.box(beam(z / LN) * 1.9, 0.03, 0.22, 0, y, z); for (let i = 0; i < 9; i++) { const t = -0.8 + i * 0.2, b = beam(t) * 0.96, p: V3[] = []; for (let j = 0; j <= 8; j++) { const h = hull((t + 1) / 2, j / 8, -0.014); p.push(h); } void b; k.tube(p, 0.011, 5); }
    for (const s of [-1, 1]) { k.push(s * 0.18, 0.4, 0.05, s * 0.05, 0, s * 0.05); k.mat(L.wood, 0xc9a878, { weather: 1 }).cyl([0, 0, -1.15], [0, 0.03, 0.7], 0.02, 0.02, 8); k.box(0.12, 0.014, 0.5, 0, 0.04, 0.92, { b: 0.005 }); k.pop(); } k.mat(L.plain, 0xc9b182, { weather: 1 }).tube(Array.from({ length: 30 }, (_, i): V3 => { const t = i / 29, f = Math.min(1, t / 0.3), a = (t - 0.3) * 13; return t < 0.3 ? [0.16 * f, 0.62 - 0.66 * f * f, LN - 0.03 + 0.2 * f] : [0.16 + 0.22 * Math.sin(a) * (1 - 0.4 * t) + 0.1 * t, -0.04 + 0.03 * t, LN + 0.17 + 0.2 * (1 - Math.cos(a)) * (1 - 0.4 * t)]; }), 0.011, 6); k.pop();
    for (let i = 0; i < 22; i++) { const t = pl.r(-1, 1), s = pl.rnd() < 0.5 ? -1 : 1, q = w(d, s * (beam(t) * 0.75 + 0.08), t * 1.4); pl.tuft(q[0], q[1], pl.r(0.2, 0.42), 8, [GREEN.mid, GREEN.fresh, GREEN.olive]); }
  },
  gazebo(k, pl, d) {
    const R = 2.45, N = 8, pt = (r: number, i: number, y: number): V3 => { const a = ((i + 0.5) / N) * 6.2832; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, W = 0xeee9dc, side = 2 * R * Math.sin(Math.PI / N), E = 2.55, ap = Math.cos(Math.PI / N);
    k.mat(L.rubble, 0xffffff, { weather: 7, vary: 0.03 }); for (let i = 0; i < N; i++) { const a = ((i + 1) / N) * 6.2832; k.push(0, 0, 0, a); k.box(side + 0.24, 0.62, 0.2, 0, -0.02, R * ap + 0.06, { uv: 'local', g: 'x' }); k.pop(); }
    k.aoFn = (x, y, z) => (Math.hypot(x - d.x, z - d.z) < R - 0.2 && y > k.ground(d.x, d.z) + 0.2 ? 0.62 : 1);
    const A = R * ap + 0.1; for (let i = 0; i < N; i++) { k.push(0, 0, 0, (i / N) * 6.2832); k.mat(L.wood, 0xa89273, { weather: 4 }).box(2 * A * Math.tan(Math.PI / N) + 0.03, 0.09, 0.03, 0, 0.287, A + 0.01, { b: 0.006 }); k.pop(); }
    for (let i = 0; i < 29; i++) { const x = -R + 0.08 + i * (2 * R / 29), h = Math.min(A, A * Math.SQRT2 - Math.abs(x) - R / 29); k.mat(L.wood, 0xb29b7a, { weather: 3, vary: 0.13 }).box(2 * R / 29 - 0.008, 0.035, h * 2, x, 0.31, 0, { g: 'z' }); }
    k.mat(L.stone, STONE, { weather: 6 }); k.box(1.5, 0.15, 0.4, 0, 0.07, -(R * ap + 0.34), { b: 0.02 }); k.box(1.3, 0.13, 0.32, 0, 0.21, -(R * ap + 0.2), { b: 0.02 });
    const open = (i: number) => i === 3; // the bay facing the gate (north)
    for (let i = 0; i < N; i++) { const p = pt(R, i, 0); k.mat(L.paint, W, { weather: 3, vary: 0.02 }); const a = ((i + 0.5) / N) * 6.2832; k.push(p[0], 0, p[2], a); k.box(0.13, E - 0.32, 0.13, 0, 0.32 + (E - 0.32) / 2, 0, { b: 0.014 }); k.box(0.19, 0.16, 0.19, 0, 0.4, 0, { b: 0.012 }); k.box(0.18, 0.06, 0.18, 0, E - 0.42, 0, { b: 0.01 }); k.pop();
      const am = ((i + 1) / N) * 6.2832; k.push(0, 0, 0, am); const z = R * ap; k.box(side + 0.1, 0.16, 0.12, 0, E, z, { b: 0.012 }); k.box(side - 0.1, 0.05, 0.05, 0, E - 0.38, z); for (let j = 0; j < 12; j++) k.box(0.024, 0.27, 0.024, -side / 2 + 0.13 + j * ((side - 0.26) / 11), E - 0.22, z, { b: 0 });
      for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const f = (u: number): V3 => [s * (side / 2 - 0.05 - 0.36 * u), E - 0.82 + 0.4 * Math.sin((u * Math.PI) / 2), z]; k.beam(f(j / 4), f((j + 1.1) / 4), 0.05, 0.05); }
      if (!open(i)) { k.box(side - 0.1, 0.055, 0.09, 0, 1.12, z, { b: 0.012 }); k.box(side - 0.1, 0.05, 0.05, 0, 0.45, z); for (let j = 0; j < 3; j++) { const x0 = -side / 2 + 0.08 + j * ((side - 0.16) / 3), x1 = x0 + (side - 0.16) / 3; k.beam([x0, 0.47, z], [x1, 1.09, z], 0.03, 0.03, { b: 0 }); k.beam([x0, 1.09, z], [x1, 0.47, z], 0.028, 0.03, { b: 0 }); k.box(0.035, 0.62, 0.035, x1, 0.78, z, { b: 0 }); }
        k.mat(L.wood, 0xb59a78, { weather: 2 }); k.box(side - 0.35, 0.035, 0.36, 0, 0.75, z - 0.22, { b: 0.008 }); for (const s of [-1, 1]) k.box(0.05, 0.42, 0.28, s * side * 0.32, 0.53, z - 0.22); } k.pop(); }
    k.aoFn = null;
    // eight-sided shingle roof with a lantern top
    const Re = R + 0.42, t = 0.62, H = E + 0.1 + Re * ap * t - 0.42 * t * 0.3; for (let i = 0; i < N; i++) { const am = ((i + 1) / N) * 6.2832, ez = Re * ap, sw = 2 * Re * Math.sin(Math.PI / N), sl = Math.hypot(ez, ez * t), y0 = H - ez * t; k.push(0, 0, 0, am); tiledSlope(k, [-sw / 2, y0, ez], [1, 0, 0], [0, (ez * t) / sl, -ez / sl], sw, sl - 0.3, { w: 0.17, ex: 0.19, colors: SHAKE, moss: 6, keep: p => Math.abs(p[0]) < (p[2] / ez) * (sw / 2) - 0.045 }); k.mat(L.wood, 0xb8a382, { weather: 1 }); k.ao = 0.55; const s = k.n; k.v(-sw / 2, y0 - 0.03, ez, 0, -1, 0, 0, 0); k.v(sw / 2, y0 - 0.03, ez, 0, -1, 0, sw, 0); k.v(0, H - 0.03, 0, 0, -1, 0, sw / 2, sl); k.tri(s, s + 2, s + 1); k.ao = 1; k.mat(L.paint, W, { weather: 3 }).box(sw, 0.12, 0.03, 0, y0 - 0.03, ez + 0.01); k.pop();
      const a = pt(Re, i, y0 + 0.05), b: V3 = [0, H + 0.05, 0]; k.mat(L.wood, 0x8f7e69, { weather: 6 }).beam(a, b, 0.11, 0.035, { b: 0.008 }); }
    k.mat(L.metal, 0x5d8573, { metal: 0.35, weather: 1, rough: 1.1 }).lathe([[0.36, H - 0.17], [0.3, H - 0.02], [0.12, H + 0.13], [0.07, H + 0.2], [0.1, H + 0.27], [0.06, H + 0.36], [0.02, H + 0.45], [0.001, H + 0.85]], 16);
    k.mat(L.metal, IRON, { metal: 0.5 }).cyl([0, H - 0.3, 0], [0, E - 0.2, 0], 0.006, 0.006, 5); lantern(k, 0, E - 0.5, 0, 1.2);
    // small round table inside, roses on two posts
    k.mat(L.metal, IRON, { metal: 0.5 }).lathe([[0.2, 0.33], [0.19, 0.36], [0.035, 0.4], [0.025, 0.98], [0.05, 1.02]], 14); k.mat(L.wood, 0xb59a78, { weather: 0 }).lathe([[0.001, 1.02], [0.36, 1.02], [0.375, 1.035], [0.36, 1.05], [0.001, 1.05]], 26);
    const gy = k.ground(d.x, d.z); for (const i of [1, 5, 6]) { const p = pt(R + 0.05, i, 0); pl.climber(230, 16, () => { const h = Math.pow(pl.rnd(), 0.85) * 2.6, a = pl.rnd() * 6.28; return { p: [d.x + p[0] + Math.cos(a) * 0.09, gy + h, d.z + p[2] + Math.sin(a) * 0.09], n: [Math.cos(a), 0.15, Math.sin(a)] }; }, [GREEN.mid, GREEN.deep, GREEN.fresh], [0xfae6df, 0xf5c4cb]); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + 0.2; if (Math.cos(a) < -0.8) continue; const x = d.x + Math.sin(a) * 2.85, z = d.z + Math.cos(a) * 2.85; if (i % 3 === 0) pl.lavender(x, z, 1.1); else if (i % 3 === 1) pl.roseBush(x, z, 0.75, 0xf4e2d4); else pl.hosta(x, z, 1.2); }
  },
  sundial(k, pl, d) {
    k.mat(L.stone, STONE, { weather: 6 }); k.lathe([[0.62, -0.1], [0.62, 0.1], [0.6, 0.12], [0.001, 0.12]], 8); k.lathe([[0.42, 0.11], [0.42, 0.24], [0.4, 0.26], [0.001, 0.26]], 8); k.lathe([[0.2, 0.25], [0.21, 0.3], [0.17, 0.35], [0.11, 0.4], [0.1, 0.5], [0.145, 0.66], [0.13, 0.76], [0.09, 0.88], [0.1, 0.93], [0.17, 0.97], [0.18, 1.0], [0.27, 1.03], [0.28, 1.08], [0.26, 1.1], [0.001, 1.1]], 26);
    k.mat(L.metal, 0x6f8a6c, { metal: 0.55, weather: 0, rough: 0.9 }).lathe([[0.22, 1.1], [0.22, 1.112], [0.21, 1.116], [0.001, 1.116]], 32); k.mat(L.metal, 0xb58a45, { metal: 0.8, weather: 0, rough: 0.8 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; k.box(0.006, 0.004, i % 3 ? 0.035 : 0.06, Math.sin(a) * 0.17, 1.118, Math.cos(a) * 0.17, { r: [0, a, 0], b: 0 }); } k.push(0, 1.116, 0, Math.PI / 2); k.poly([[-0.12, 0], [0.12, 0], [-0.09, 0.17]], 0.012, { b: 0.002 }); k.pop();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; pl.lavender(d.x + Math.cos(a) * 0.72, d.z + Math.sin(a) * 0.72, 0.7); }
  },
  log(k, pl, d) {
    const r = 0.24; k.mat(L.bark, 0xd8c8b0, { weather: 7, vary: 0.03 }); k.tube([[-1.05, r - 0.03, 0.04], [-0.5, r, 0], [0.1, r - 0.01, 0.03], [0.65, r + 0.02, 0], [1.05, r + 0.01, -0.04]], t => r * (1.06 - 0.14 * t) * (1 + 0.04 * Math.sin(t * 14)), 18); k.cyl([0.3, r + 0.1, 0.08], [0.48, r + 0.42, 0.22], 0.06, 0.045, 9, false); k.mat(L.wood, 0xcdb084, { weather: 1 }); k.cyl([0.478, r + 0.415, 0.218], [0.484, r + 0.425, 0.223], 0.045, 0.043, 9);
    for (const s of [-1, 1]) { const x = s * 1.05, rr = r * (s < 0 ? 1.06 : 0.92); k.push(x, r + (s < 0 ? -0.03 : 0.01), s < 0 ? 0.04 : -0.04, 0, 0, -s * Math.PI / 2); for (let i = 0; i < 6; i++) k.mat(L.wood, i % 2 ? 0xc9a673 : 0xb08a58, { weather: 2, vary: 0.02 }).lathe([[rr * (1 - i / 6), 0.012 + i * 0.002], [rr * (1 - (i + 1) / 6) + 0.001, 0.012 + i * 0.002]], 18); k.pop(); }
    k.mat(L.plain, 0xd9a45c, { weather: 0 }); for (const [x, a, s] of [[-0.6, 0.5, 1], [-0.52, 0.8, 0.7], [-0.45, 0.45, 0.8], [0.7, 0.6, 0.9]]) { const y = r + Math.sin(a) * r * 0.95, z = Math.cos(a) * r * 1.0; k.push(x, y, z, 0, 0.5, 0, s); k.lathe([[0.012, -0.03], [0.012, 0.02], [0.05, 0.018], [0.055, 0.026], [0.035, 0.045], [0.001, 0.052]], 12); k.pop(); }
    for (let i = 0; i < 16; i++) { const t = pl.r(-1.1, 1.1), q = w(d, t, (pl.rnd() < 0.5 ? -1 : 1) * pl.r(0.2, 0.32)); if (i % 4 === 0) fern(pl, q[0], q[1]); else pl.tuft(q[0], q[1], pl.r(0.15, 0.3), 8, [GREEN.mid, GREEN.fresh]); }
  },
};
function apple(k: Kit, x: number, y: number, z: number) {
  const r = 0.036 + k.rnd() * 0.006; k.mat(L.plain, [0xb8322a, 0xc9452f, 0xd07a35, 0xa9b04a, 0xbe2f2c][Math.floor(k.rnd() * 5)], { rough: 0.55, weather: 0, vary: 0.1 }); k.lathe([[0.001, -r * 0.72], [r * 0.5, -r * 0.82], [r * 0.95, -r * 0.3], [r, r * 0.15], [r * 0.72, r * 0.72], [r * 0.3, r * 0.78], [0.001, r * 0.55]], 10, x, y, z);
}
export function fern(pl: Plants, x: number, z: number, s = 1) {
  const y = pl.ground(x, z); for (let i = 0; i < 7; i++) { const a = i * 0.9 + pl.rnd() * 0.4, len = pl.r(0.28, 0.42) * s; let p: V3 = [x, y, z], up = 1.1; for (let j = 0; j < 9; j++) { const d: V3 = [Math.cos(a) * 0.7, up, Math.sin(a) * 0.7], l = Math.hypot(...d), st = len / 9; p = [p[0] + (d[0] / l) * st, p[1] + (d[1] / l) * st, p[2] + (d[2] / l) * st]; up -= 0.2; const wd = 0.09 * s * (1 - j / 10); for (const q of [-1, 1]) pl.leaf(p, [Math.cos(a) * 0.35 - Math.sin(a) * q, 0.05, Math.sin(a) * 0.35 + Math.cos(a) * q], [0, 1, 0], wd, 0.022 * s, GREEN.fresh, { sway: 0.06, fold: 0.1 }); } }
}
