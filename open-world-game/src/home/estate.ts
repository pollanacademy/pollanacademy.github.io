/** In front of the villa: a wall with piers and an open gate, stone to walk on, a planted strip, and a roof on slim posts for two cars. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import type { Ctx } from '../core/types.ts';
import { shrub } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { PIERS, PORT, POSTS, RUNS, Z } from './plot.ts';

const Y = 0.02, S = [-1, 1], FAR = 75, MID = new THREE.Vector3(-19, 1, -63);
function draw(k: Kit, pl: Plants, tier: number) {
  const r = rng(29), stone = (c = 0xd9cfbd) => k.mat(L.flags, c, { weather: 1 }), black = () => k.mat(L.plain, 0x26282a, { weather: 0, vary: 0, rough: 0.55 }), brass = () => k.mat(L.plain, 0xb08d54, { metal: 0.95, weather: 0, vary: 0, rough: 0.4 }), warm = (g = 0.62) => k.mat(L.plain, 0xffe0aa, { weather: 0, vary: 0, glow: g }), wood = () => k.mat(L.wood, 0x8a5f42, { weather: 0, rough: 0.6 });
  // paving: large slabs with grass left between them where cars go
  const slabs = (x0: number, z0: number, x1: number, z1: number, w: number, d: number, gap: number, c: number) => { const n = Math.round((x1 - x0) / w), m = Math.round((z1 - z0) / d), W = (x1 - x0) / n, D = (z1 - z0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { stone(c).box(W - gap, 0.05, D - gap, x0 + (i + 0.5) * W, Y + 0.012, z0 + (j + 0.5) * D, { b: tier ? 0.008 : 0 }); } };
  slabs(-20.2, Z - 0.1, -14.2, -65.55, 1.0, 0.87, 0.02, 0xe0d7c6); slabs(PORT.x0, Z - 0.1, PORT.x1, PORT.z1, 1.21, 1.04, 0.025, 0xcfc8ba); slabs(-29.4, Z - 0.1, -24.5, -58.4, 1.22, 1.0, 0.09, 0xd9cfbd); slabs(-16.9, -65.5, -14.2, -64.3, 0.9, 0.6, 0.02, 0xe0d7c6);
  // piers with a lamp let into each, wall of split stone, bars above it
  for (const x of PIERS) { k.mat(L.stone, 0xe6dcc8, { weather: 2 }).box(0.44, 2.05, 0.44, x, Y + 1.02, Z, { b: 0.012 }); k.mat(L.stone, 0xf3ecdd, { weather: 1 }).box(0.56, 0.09, 0.56, x, Y + 2.09, Z, { b: 0.015 }).box(0.5, 0.26, 0.5, x, Y + 0.13, Z, { b: 0.012 }); for (const s of S) { black().box(0.13, 0.4, 0.05, x, Y + 1.55, Z + s * 0.235, { b: 0.006 }); warm().box(0.075, 0.32, 0.03, x, Y + 1.55, Z + s * 0.252, { b: 0.004 }); } }
  for (const [a, b] of RUNS) { const w = b - a - 0.44, c = (a + b) / 2, n = Math.round(w / 0.42); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) k.mat(L.stone, [0xd6cab3, 0xcbbea6, 0xdfd4bf, 0xc6b89d][Math.floor(r() * 4)], { weather: 2 }).box(w / n - 0.006, 0.194, 0.24 + r() * 0.03, c - w / 2 + ((i + 0.5 + (j % 2) * 0.0) * w) / n, Y + 0.1 + j * 0.2, Z, { b: tier ? 0.012 : 0 }); k.mat(L.stone, 0xf3ecdd, { weather: 1 }).box(w, 0.07, 0.34, c, Y + 0.64, Z, { b: 0.012 });
    black(); for (const y of [0.78, 1.72]) k.box(w, 0.045, 0.045, c, Y + y, Z, { b: 0 }); const m = Math.round(w / [0.17, 0.13, 0.115][tier]); for (let i = 1; i < m; i++) k.box(0.02, 0.92, 0.02, c - w / 2 + (i * w) / m, Y + 1.25, Z, { b: 0 }); brass().box(w, 0.018, 0.05, c, Y + 1.752, Z, { b: 0 }); }
  // gates slid open behind the wall: laths of dark wood in a black frame
  const leaf = (x: number, w: number, z: number) => { black(); for (const y of [0.1, 1.86]) k.box(w, 0.07, 0.05, x, Y + y, z, { b: 0 }); for (const s of S) k.box(0.06, 1.8, 0.05, x + s * (w / 2 - 0.03), Y + 0.98, z, { b: 0 }); wood(); const n = tier ? 13 : 7; for (let i = 0; i < n; i++) k.box(w - 0.12, 1.66 / n - 0.018, 0.024, x, Y + 0.16 + ((i + 0.5) * 1.66) / n, z, { b: 0 }); brass().box(0.03, 0.5, 0.05, x - w / 2 + 0.16, Y + 1.0, z + 0.04, { b: 0 }); };
  leaf(-21.72, 1.3, Z + 0.3); leaf(-16.28, 1.3, Z + 0.3); black().box(9.6, 0.02, 0.06, -19, Y + 0.045, Z + 0.3, { b: 0 });
  // letter box, bell and a small camera at the gate
  black().box(0.3, 0.22, 0.05, -20.4, Y + 1.1, Z - 0.235, { b: 0.008 }); brass().box(0.2, 0.014, 0.012, -20.4, Y + 1.15, Z - 0.262, { b: 0 }); black().box(0.085, 0.16, 0.03, -17.6, Y + 1.2, Z - 0.232, { b: 0.008 }); warm(0.6).cyl([-17.6, Y + 1.17, Z - 0.247], [-17.6, Y + 1.17, Z - 0.253], 0.016, 0.016, 10);
  // roof for the cars: thin and dark at the edge, laths of wood below with three lines of light
  { const { x0, x1, z0, z1, h } = PORT, w = x1 - x0, d = z1 - z0, c = (x0 + x1) / 2, m = (z0 + z1) / 2; black(); for (const [x, z] of POSTS) k.box(0.1, h, 0.1, x, Y + h / 2, z, { b: 0.008 }).box(0.2, 0.02, 0.2, x, Y + 0.05, z, { b: 0 }); k.mat(L.plain, 0x2c2e30, { weather: 1, vary: 0, rough: 0.7 }).box(w, 0.2, d, c, Y + h + 0.12, m, { b: 0.012 }); k.mat(L.stone, 0xcfc8ba, { weather: 3 }).box(w - 0.2, 0.03, d - 0.2, c, Y + h + 0.225, m, { b: 0 }); brass().box(w + 0.01, 0.02, d + 0.01, c, Y + h + 0.03, m, { b: 0 });
    const n = [12, 24, 34][tier]; wood(); for (let i = 0; i < n; i++) if (![0.2, 0.5, 0.8].some(t => Math.abs((i + 0.5) / n - t) < 0.6 / n)) k.box((w - 0.1) / n - 0.02, 0.03, d - 0.1, x0 + 0.05 + ((i + 0.5) * (w - 0.1)) / n, Y + h, m, { b: 0 }); warm(); for (const t of [0.2, 0.5, 0.8]) k.box(0.05, 0.02, d - 0.5, x0 + w * t, Y + h + 0.005, m, { b: 0 });
    // the back closed with laths, a charger on it, a box hedge between car and house
    wood(); const q = tier ? 30 : 16; for (let i = 0; i < q; i++) k.box(0.05, h - 0.5, 0.05, x0 + 0.3 + (i * (w - 0.6)) / (q - 1), Y + (h - 0.5) / 2 + 0.2, z1 - 0.1, { b: 0 }); black().box(w - 0.2, 0.06, 0.07, c, Y + 0.22, z1 - 0.1, { b: 0 }); k.mat(L.plain, 0xf2f2ee, { weather: 0, rough: 0.4, vary: 0 }).box(0.24, 0.38, 0.12, c, Y + 1.25, z1 - 0.2, { b: 0.03 }); k.mat(L.plain, 0x4fd08a, { weather: 0, vary: 0, glow: 0.9 }).box(0.12, 0.012, 0.01, c, Y + 1.34, z1 - 0.263, { b: 0 }); black().tube([[c + 0.1, Y + 1.1, z1 - 0.2], [c + 0.22, Y + 0.75, z1 - 0.24], [c + 0.32, Y + 0.95, z1 - 0.2], [c + 0.3, Y + 1.3, z1 - 0.17]] as V3[], 0.013, 6); }
  // the strip under the wall: clipped balls, low flowers, two frangipani in stone tubs by the way in
  const C = [0x3f6b34, 0x55813c, 0x2f5a30], big = tier ? 1 : 1.35; for (let x = -23.6; x < -20.7; x += 0.72) shrub(k, pl, x, Y, -65.75, 0.33, 0.62, C, 0.075 * big, 0); for (let x = -23.4; x < -20.6; x += 0.5) shrub(k, pl, x, Y, -65.2, 0.2, 0.3, [0x5f8a46, 0x4d7a3e], 0.07 * big, [0xf6efe6, 0xe0559a, 0xf6c04a][Math.floor(r() * 3)], tier ? 16 : 7);
  for (const x of [-20.95, -16.95]) { k.mat(L.stone, 0xe9e2d4, { weather: 1 }).lathe([[0.001, 0], [0.24, 0], [0.33, 0.5], [0.35, 0.56], [0.3, 0.56], [0.28, 0.5], [0.001, 0.48]], tier ? 24 : 12, x, Y + 0.04, -65.95); shrub(k, pl, x, Y + 0.5, -65.95, 0.36, 0.72, C, 0.07 * big, 0xfaf6ee, tier ? 22 : 9); }
  // low lamps of bronze along the stone
  for (const [x, z] of [[-24.35, -64.6], [-24.35, -61.4], [-20.35, -65.0], [-14.35, -65.35], [-29.55, -63], [-29.55, -59.6]]) { k.mat(L.plain, 0x3a3029, { weather: 0, metal: 0.4, rough: 0.6 }).cyl([x, Y, z], [x, Y + 0.42, z], 0.04, 0.04, 8).cyl([x, Y + 0.5, z], [x, Y + 0.53, z], 0.075, 0.07, 10); warm(0.6).cyl([x, Y + 0.42, z], [x, Y + 0.5, z], 0.036, 0.036, 8); }
}
export class Estate {
  private group = new THREE.Group(); private tier = -1; private ctx: Ctx; private built: THREE.Material; private plant: THREE.Material;
  constructor(ctx: Ctx, built: THREE.Material, plant: THREE.Material) { this.ctx = ctx; this.built = built; this.plant = plant; this.group.name = 'estate'; this.group.visible = false; ctx.scene.add(this.group); }
  /** Drawn the first time somebody comes near, and again when the picture quality changes. */
  update(tier: number, outdoors: boolean) {
    const on = outdoors && this.ctx.camera.position.distanceTo(MID) < FAR; this.group.visible = on; if (!on || tier === this.tier) return; this.tier = tier; for (const o of [...this.group.children]) { (o as THREE.Mesh).geometry.dispose(); o.removeFromParent(); }
    const k = new Kit(() => 0, [0.4, 0.8, 1][tier], 61), pl = new Plants(() => 0, [0.35, 0.7, 1][tier], 62); draw(k, pl, tier); for (const [g, m, n] of [[k.build(), this.built, 'estate-walls'], [pl.build(), this.plant, 'estate-leaves']] as const) { const o = new THREE.Mesh(g, m); o.name = n; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; this.group.add(o); }
  }
}
