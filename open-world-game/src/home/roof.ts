/** The roof of a tube house as people here use it: tiles underfoot, washing in the wind, herbs in foam boxes, the hot water tank, a string of lamps, and the bay in front. */
import { rng } from '../core/noise.ts';
import { blooms, potPlant } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { GREEN, Plants } from '../world/plants.ts';
import { S, chrome, gloss, metal } from './craft.ts';
import { slabs } from './finish.ts';
import { WALLS, type Home } from './home.ts';
import type { Light } from './light.ts';
import { doorIn, street, wall, type Shell } from './room.ts';

const RAIL = 1.05;
export function terrace(h: Home, tier: number): Shell {
  const flat = () => 0, detail = [0.55, 0.85, 1][tier], hw = h.w / 2, near = (d: number) => 0.6 + 0.4 * Math.min(1, Math.max(0, d) / 0.6) ** 0.7;
  const lit: Light = { day: (x, y, z) => near(Math.min(hw - Math.abs(x), h.d + z, -z) + y * 0.5), warm: (x, y, z) => 0.14 * Math.exp(-(((x + 1.2) ** 2 + (z + 0.4) ** 2 + (y - 2.4) ** 2) / 1.6)) }, K = (seed: number) => new Kit(flat, detail, seed);
  const kits = { s: K(11), n: K(12), w: K(13), e: K(14), top: K(15), base: K(16), mid: K(21), out: new Kit(flat, 0.4, 17) }, glass = new Kit(flat, 1, 18), pl = new Plants(flat, [0.3, 0.65, 1][tier], 19), W = WALLS(h), r = rng(29), door = h.openings[0];
  // the wall of the stair head
  { const k = kits.s; k.push(0, 0, 0, Math.PI + W.s.yaw); k.aoFn = (x, y, z) => lit.day(x, y, z - 0.3); wall(k, h, 's', lit, [0.6, 0.4, 0.3][tier]); k.aoFn = null; doorIn(k, h, door); k.mat(L.metal, 0x6f8790, { metal: 0.25, weather: 1 }).sheet(k.detail < 0.6 ? 10 : 30, 1, (u, v) => [door.a - 0.75 + 1.5 * u, 2.62 - v * 0.2 + (Math.round(u * 30) % 2) * 0.02, 0.02 + v * 0.75], { two: true, flip: true }); k.mat(L.plaster, 0xf1ede2, { weather: 1 }).box(h.w + 0.2, 0.1, 0.4, 0, h.h + 0.04, -0.1, { b: 0.015 });
    k.mat(L.plain, 0xf6f6f2, { weather: 0, rough: 0.4 }).lathe([[0.001, 0], [0.09, 0], [0.09, 0.03], [0.001, 0.035]], 16, door.a + 0.72, 2.2, 0.03); k.mat(L.plain, 0xffe2ae, { weather: 0, vary: 0, glow: 0.7 }).rock(0.07, 0.07, 0.07, door.a + 0.72, 2.2, 0.09, { det: 2, rough: 0, sq: 0 }); k.pop(); }
  // plastered parapets with a coping; to the sea a rail, so that the view stays open
  for (const id of ['w', 'e'] as const) { const k = kits[id], q = W[id]; k.push(q.x, 0, q.z, q.yaw + Math.PI); k.mat(L.plaster, h.look.wall, { weather: 1, vary: 0.02 }).box(q.len + 0.3, RAIL + 0.12, 0.14, 0, RAIL / 2, -0.07, { b: 0.006 }); k.mat(L.stone, 0xd9d2c2, { weather: 1 }).box(q.len + 0.34, 0.05, 0.22, 0, RAIL + 0.07, -0.07, { b: 0.012 }); k.pop(); }
  { const k = kits.n; k.push(0, 0, -h.d); k.mat(L.plaster, h.look.wall, { weather: 1, vary: 0.02 }).box(h.w + 0.3, 0.42, 0.14, 0, 0.17, -0.07, { b: 0.006 }); metal(k, 0xe9ecea, 0.5); for (const [y, t] of [[RAIL + 0.06, 0.05], [0.5, 0.025]]) k.box(h.w, t, t, 0, y, -0.07, { b: 0.006 }); const n = Math.round(h.w / 0.13); for (let i = 0; i <= n; i++) k.box(0.014, RAIL - 0.38, 0.014, -hw + (i * h.w) / n, 0.77, -0.07, { b: 0 }); k.pop(); }
  const b = kits.base; slabs(b, h, lit, 0xc08464);
  // herbs in white foam boxes along the west side, bigger pots in the corners
  const herb = (z: number, kind: number) => { const x = -hw + 0.27; b.mat(L.plain, 0xf3f4f1, { weather: 1, rough: 1 }).box(0.4, 0.25, 0.62, x, 0.125, z, { b: 0.012 }).box(0.44, 0.04, 0.66, x, 0.235, z, { b: 0.01 }); b.mat(L.plain, 0x4a3626, { weather: 0 }).box(0.35, 0.02, 0.57, x, 0.25, z, { b: 0 });
    for (let i = 0; i < 5; i++) pl.tuft(x + (r() - 0.5) * 0.18, z - 0.22 + i * 0.11, [0.32, 0.2, 0.26][kind], pl.count(16), [[0x5f9a3c, 0x7fb04a], [0x3f7a34, 0x55913c], [0x6a4a6e, 0x4f7a44]][kind], { y: 0.255, wid: [0.007, 0.03, 0.026][kind], spread: 0.05, tilt: 0.55, sway: 0.1 }); if (kind === 1) blooms(pl, x, 0.34, z, 0.18, 8, 0xd9402c); };
  [-2.1, -2.85, -3.6, -4.35].forEach((z, i) => herb(z, i % 3)); for (const [x, z, s, c, t] of [[hw - 0.42, -h.d + 0.5, 1.15, 0xb5643c, 0], [-hw + 0.42, -h.d + 0.55, 1.05, 0x3f7f7a, 2], [hw - 0.36, -0.9, 0.9, 0xb5643c, 1]] as const) potPlant(b, pl, x, 0, z, s, c, t);
  // bougainvillea over a frame on the east side
  { const x = hw - 0.12, k = kits.e; metal(k, 0x7f8a88, 0.7); for (const z of [-1.7, -3, -4.3]) k.box(0.035, 2.25, 0.035, x, 1.12, z, { b: 0.004 }); for (const y of [1.3, 1.75, 2.22]) k.box(0.025, 0.025, 2.64, x, y, -3, { b: 0 }); const at = () => { const v = r(), z = -1.65 - r() * 2.75; return { p: [x - 0.03 - r() * 0.2, 0.5 + 1.85 * Math.sqrt(v) + 0.12 * Math.sin(z * 4), z] as V3, n: [-1, 0.4, 0] as V3 }; }; pl.climber(1500, 0, at, [GREEN.deep, GREEN.mid, 0x5f9040], [0xffffff], 0.1); for (let i = pl.count(95); i--;) { const q = at(), c = r() < 0.75 ? 0xd9307a : 0xe0559a; for (let j = 0; j < 5; j++) pl.flower([q.p[0] - 0.05 - r() * 0.07, q.p[1] + (r() - 0.4) * 0.16, q.p[2] + (r() - 0.5) * 0.18], [-1, 0.3 + r() * 0.6, (r() - 0.5) * 1.6], 0.032 + r() * 0.012, 3, c, 0xf6efd8, { cup: 0.5 }); }
    potPlant(b, pl, hw - 0.3, 0, -3, 0.5, 0xb5643c, 1); }
  // washing on a line over the herbs, out of the way of the door; a steel tank with its glass tubes over the stair head
  { const k = b, x0 = -hw + 0.62, y = 1.98, za = -0.6, zb = -4.9; chrome(k, 0xb9bdbb, 0.6).cyl([x0, y, za], [x0, y, zb], 0.006, 0.006, 5, false); for (const z of [za, zb]) k.cyl([x0, 0, z], [x0, y + 0.04, z], 0.017, 0.017, 8); [[0xf4f1e8, 0.44, 0.58, 1], [0x3b7fa0, 0.42, 0.55, 1], [0xe9c25a, 0.36, 0.74, 0], [0xe9a8b0, 0.42, 0.52, 1], [0x7fae8a, 0.32, 0.64, 0]].forEach(([c, w, l, tee], i) => { const z = -1.15 - i * 0.62, p = r() * 9; k.mat(L.plain, c, { weather: 0, vary: 0.02, rough: 1.3 }).sheet(6, 6, (u, v) => [x0 + 0.04 * Math.sin(u * 6 + p) * (0.2 + v), y - 0.02 - v * l - (tee ? 0.1 * Math.abs(u - 0.5) : 0), z + (u - 0.5) * w * (tee ? 0.8 + 0.1 * v : 1)], { two: true }); if (tee) for (const s of S) k.sheet(2, 2, (u, v) => [x0 + 0.02 * Math.sin(p + v), y - 0.06 - v * 0.12 - u * 0.16, z + s * (w * 0.37 + v * 0.14)], { two: true }); gloss(k, 0xe0573a, 0.5); for (const s of S) k.box(0.012, 0.05, 0.014, x0, y + 0.004, z + s * w * 0.32, { b: 0 }); }); }
  { const k = kits.top; k.push(0.8, h.h + 0.1, 0.5); metal(k, 0xd5dadb, 0.35).cyl([-0.85, 0.75, 0], [0.85, 0.75, 0], 0.24, 0.24, k.detail < 0.6 ? 14 : 26); gloss(k, 0x22314a, 0.12); for (let i = 0; i < 14; i++) k.cyl([-0.75 + i * 0.115, 0.62, -0.18], [-0.75 + i * 0.115, 0.06, -1.05], 0.028, 0.028, 7); metal(k, 0x9aa0a2, 0.6); for (const s of S) { k.beam([s * 0.82, 0.02, -1.1], [s * 0.82, 0.62, -0.16], 0.035, 0.035, { b: 0 }); k.beam([s * 0.82, 0.0, 0.05], [s * 0.82, 0.55, 0.05], 0.035, 0.035, { b: 0 }); } k.pop();
    // little lamps from the wall to two poles by the rail
    for (const s of S) { metal(k, 0x4a5254, 0.6).cyl([s * (hw - 0.1), 0, -h.d + 0.1], [s * (hw - 0.1), 2.5, -h.d + 0.1], 0.02, 0.02, 8); const a: V3 = [s * (hw - 0.1), 2.48, -h.d + 0.1], e: V3 = [-s * 0.9, 2.72, -0.05], P = Array.from({ length: 22 }, (_, i): V3 => { const t = i / 21; return [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t - 0.42 * 4 * t * (1 - t) * 0.5, a[2] + (e[2] - a[2]) * t]; }); k.mat(L.plain, 0x25282a, { weather: 0 }).tube(P, 0.004, 4); k.mat(L.plain, 0xffe0a8, { weather: 0, vary: 0, glow: 0.92 }); for (let i = 1; i < 21; i += 2) k.rock(0.026, 0.034, 0.026, P[i][0], P[i][1] - 0.045, P[i][2], { det: 1, rough: 0, sq: 0 }); } }
  street(kits.out, pl, h, tier);
  const X = new Kit(flat, 0.4, 20); X.box(h.w + 0.6, h.h, 0.2, 0, h.h / 2, 0.14, { b: 0 }); for (const s of S) X.box(0.12, RAIL, h.d, s * (hw + 0.08), RAIL / 2, -h.d / 2, { b: 0 });
  return { kits, glass, plants: pl, block: X, light: lit };
}
