/** The showroom garage of a home: dark polished slabs, a panel of light over every place, and the vehicles of the house standing in their marks. */
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { potPlant } from '../town/bits.ts';
import { BRASS, S, chrome, gloss, lamp } from './craft.ts';
import { fins, slabs } from './finish.ts';
import { WALLS, onWall, type Bay, type Home } from './home.ts';
import type { Light } from './light.ts';
import { doorIn, wall, type Shell } from './room.ts';

/** Size of a marked place. */
export const MARK = (b: Bay) => (b.big ? { w: 2.5, d: 4.9 } : { w: 1.2, d: 2.4 });
/** Where one stands to have the vehicles change over: the small post at the head of a place. */
export const postAt = (b: Bay) => { const d = MARK(b).d / 2 + 0.34, s = MARK(b).w / 2 - 0.1, c = Math.cos(b.yaw), n = Math.sin(b.yaw); return { x: b.x - n * d + c * s, z: b.z - c * d - n * s }; };

function light(h: Home): Light {
  const P = h.stands!.map(b => ({ x: b.x, z: b.z, r: b.big ? 2.1 : 1.2, k: b.big ? 0.5 : 0.36 }));
  return {
    day: (x, y, z, n) => { let g = 0.34; for (const p of P) { const e = ((x - p.x) ** 2 + (z - p.z) ** 2) / (p.r * p.r * (1 + (1 - Math.min(1, y / h.h)) * 0.8)); g += p.k * Math.exp(-e * 0.7) * (n ? 0.45 + 0.55 * Math.max(0, n[1]) : 0.8); } return Math.min(1, g); },
    warm: (x, y, z) => 0.16 * Math.exp(-(h.w / 2 - Math.abs(x)) / 0.7) * (0.4 + 0.6 * (1 - Math.abs((2 * y) / h.h - 1))) + 0.1 * Math.exp(Math.max(z, -h.d - z) / 0.7),
  };
}
export function hall(h: Home, tier: number): Shell {
  const flat = () => 0, detail = [0.55, 0.85, 1][tier], lit = light(h), K = (seed: number) => { const k = new Kit(flat, detail, seed); k.aoFn = (x, y, z) => lit.day(x, y, z); k.glowFn = (x, y, z, a, b, c) => lit.warm(x, y, z, [a, b, c]); return k; }, step = [0.8, 0.5, 0.36][tier];
  const kits = { s: K(11), n: K(12), w: K(13), e: K(14), top: K(15), base: K(16), mid: K(21), out: new Kit(flat, 0.4, 17) }, glass = new Kit(flat, 1, 18), plants = new Plants(flat, [0.3, 0.7, 1][tier], 19), W = WALLS(h), hw = h.w / 2, H = h.h;
  for (const id of ['s', 'n', 'w', 'e'] as const) {
    const k = kits[id], q = W[id], half = q.len / 2; k.push(q.x, 0, q.z, q.yaw + Math.PI); wall(k, h, id, lit, step);
    // a brass line over the dark band, and a warm line of light above the skirting
    const door = h.openings.find(o => o.wall === id), parts: [number, number][] = door ? [[-half, door.a - door.w / 2 - 0.12], [door.a + door.w / 2 + 0.12, half]] : [[-half, half]], g = k.glowFn; for (const [a, b] of parts) { if (b - a < 0.3) continue; k.glowFn = null; k.mat(L.plain, 0xffdca0, { weather: 0, vary: 0, glow: 0.75 }).box(b - a, 0.012, 0.012, (a + b) / 2, 0.135, 0.02, { b: 0 }); k.glowFn = g; }
    if (id === 's') for (const b of h.stands!) if (b.big) fins(k, -b.x, 2.5, H - 0.02, 0x7a5236);
    if (id === 'n') gate(k, -hw + 2.6, 3.7, 2.7); if (door) doorIn(k, h, door); k.pop();
  }
  // panels in the ceiling, each as long as what stands under it, and a line of light all round
  const t = kits.top, g = t.glowFn; t.mat(L.plain, 0x35393d, { weather: 0, vary: 0, rough: 1.2 }); { const n = Math.round(h.w / 1.2), m = Math.round(h.d / 1.2), q = t.n; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) t.v(-hw - 0.03 + ((h.w + 0.06) * i) / n, H, 0.03 - ((h.d + 0.06) * j) / m, 0, -1, 0, i, j); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = q + j * (n + 1) + i; t.quad(a, a + n + 1, a + n + 2, a + 1); } }
  for (const b of h.stands!) { t.push(b.x, H, b.z, b.yaw); const w = b.big ? 1.15 : 0.3, d = b.big ? 4.3 : 1.9; t.glowFn = g; t.mat(L.plain, 0x15171a, { weather: 0, rough: 0.8 }).box(w + 0.07, 0.06, d + 0.07, 0, -0.02, 0, { b: 0.008 }); t.glowFn = null; lamp(t, 0xf6f8ff, 0.98).box(w, 0.03, d, 0, -0.045, 0, { b: 0.012 }); t.pop(); }
  t.glowFn = null; t.mat(L.plain, 0xffdca0, { weather: 0, vary: 0, glow: 0.8 }); for (const s of S) { t.box(h.w - 0.5, 0.02, 0.025, 0, H - 0.015, s > 0 ? -0.24 : -h.d + 0.24, { b: 0 }); t.box(0.025, 0.02, h.d - 0.5, s * (hw - 0.24), H - 0.015, -h.d / 2, { b: 0 }); } t.glowFn = g;
  const b = kits.base; slabs(b, h, lit, h.look.tile, 0.26);
  h.stands!.forEach((p, i) => mark(b, p, i + 1));
  props(b, plants, h);
  // nothing gets in from outside
  const X = new Kit(flat, 0.4, 20), T = 0.3; for (const s of S) { X.box(T, H + 1, h.d + 1, s * (hw + T / 2 + 0.3), H / 2, -h.d / 2, { b: 0 }); X.box(h.w + 1, H + 1, T, 0, H / 2, s > 0 ? T / 2 + 0.3 : -h.d - T / 2 - 0.3, { b: 0 }); } X.box(h.w + 1.4, 0.2, h.d + 1.4, 0, H + 0.25, -h.d / 2, { b: 0 });
  return { kits, glass, plants, block: X, light: lit };
}
/** Roller gate with its rails. It opens by itself when somebody drives out. */
function gate(k: Kit, a: number, w: number, y: number) {
  k.push(a, 0, 0.02); chrome(k, 0x7c8388, 0.75); const n = k.detail < 0.6 ? 14 : 27; for (let i = 0; i < n; i++) k.box(w, y / n - 0.012, 0.03, 0, ((i + 0.5) * y) / n, 0.01, { b: 0.006 }); gloss(k, 0x1f2224, 0.5); for (const s of S) k.box(0.1, y + 0.1, 0.09, s * (w / 2 + 0.03), (y + 0.1) / 2, 0.03, { b: 0.008 }); k.box(w + 0.16, 0.34, 0.2, 0, y + 0.17, 0.08, { b: 0.012 });
  const g = k.glowFn; k.glowFn = null; k.mat(L.plain, 0xffdca0, { weather: 0, vary: 0, glow: 0.75 }).box(w - 0.1, 0.014, 0.014, 0, y - 0.01, 0.17, { b: 0 }); k.glowFn = g; k.pop();
}
/** Corners let into the floor in brass, bars for the number, and the post. */
function mark(k: Kit, b: Bay, n: number) {
  const { w, d } = MARK(b), g = k.glowFn; k.push(b.x, 0.0035, b.z, b.yaw); k.mat(L.plain, BRASS, { metal: 0.9, weather: 0, vary: 0, rough: 0.6 }); for (const s of S) for (const t of S) { const l = b.big ? 0.62 : 0.34; k.box(l, 0.003, 0.035, s * (w / 2 - l / 2), 0, (t * d) / 2, { b: 0 }); k.box(0.035, 0.003, l, (s * w) / 2, 0, t * (d / 2 - l / 2), { b: 0 }); }
  k.pop(); const p = postAt(b); k.push(p.x, 0, p.z, b.yaw + Math.PI); gloss(k, 0x1b1e20, 0.35).lathe([[0.001, 0], [0.12, 0], [0.12, 0.014], [0.02, 0.022], [0.016, 0.03], [0.016, 0.9], [0.001, 0.9]], 20); k.push(0, 0.93, 0, 0, -0.75); gloss(k, 0x1b1e20, 0.3).box(0.2, 0.14, 0.018, 0, 0, 0, { b: 0.006 }); k.glowFn = null; lamp(k, 0xe9f2ff, 0.5); digit(k, n); lamp(k, 0xf0b85a, 0.7).box(0.15, 0.004, 0.002, 0, -0.054, 0.0102, { b: 0 }); k.glowFn = g; k.pop(); k.pop();
}
/** Seven bars. */
function digit(k: Kit, n: number) { const D = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f][n % 10], a = 0.018, b = 0.024, w = 0.0075, P: [number, number, 0 | 1][] = [[0, 2, 0], [1, 1, 1], [1, -1, 1], [0, -2, 0], [-1, -1, 1], [-1, 1, 1], [0, 0, 0]]; P.forEach(([x, y, up], i) => { if (D >> i & 1) k.box(up ? w : 2 * a - w, up ? 2 * b - w : w, 0.002, x * a, y * b + 0.012, 0.0102, { b: 0 }); }); }
function props(k: Kit, pl: Plants, h: Home) {
  // a post for charging, a chest of tools, and something green
  const e = onWall(h, 'e', 0.6, 0), g = k.glowFn; k.push(e.x, 0, e.z, e.yaw + Math.PI); gloss(k, 0xf2f4f4, 0.35).box(0.34, 0.5, 0.13, 0, 1.25, 0.075, { b: 0.03 }); gloss(k, 0x17191b, 0.25).box(0.28, 0.2, 0.006, 0, 1.36, 0.142, { b: 0.002 }); k.glowFn = null; lamp(k, 0x6fe0a8, 0.7).box(0.1, 0.012, 0.004, 0, 1.36, 0.146, { b: 0 }); k.glowFn = g; k.mat(L.plain, 0x202325, { weather: 0, rough: 0.7 }).tube([[0.1, 1.03, 0.1], [0.12, 0.6, 0.16], [0, 0.36, 0.19], [-0.2, 0.5, 0.17], [-0.26, 1.0, 0.13], [-0.18, 1.2, 0.12]], 0.013, 8); k.pop();
  for (const [x, z] of [[h.w / 2 - 0.55, -h.d + 0.55], [h.w / 2 - 0.5, -h.d / 2 - 1.2]] as const) potPlant(k, pl, x, 0, z, 1.15, 0x33373a, 0);
  if (!h.fixed.length) return; const c = onWall(h, 'w', -2.6, 0); k.push(c.x, 0, c.z, c.yaw + Math.PI); gloss(k, 0x2b2f32, 0.4).box(1.8, 0.86, 0.5, 0, 0.5, 0.27, { b: 0.012 }); k.mat(L.wood, 0x9a6b45, { weather: 0 }).box(1.86, 0.04, 0.55, 0, 0.95, 0.28, { b: 0.006 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { gloss(k, i === 1 ? 0xb5342a : 0x3a3f43, 0.35).box(0.56, j ? 0.3 : 0.16, 0.012, -0.59 + i * 0.59, j ? 0.24 + (j - 1) * 0.33 : 0.83, 0.525, { b: 0.004 }); chrome(k, 0xc9cdcd, 0.45).box(0.4, 0.014, 0.018, -0.59 + i * 0.59, j ? 0.35 + (j - 1) * 0.33 : 0.88, 0.54, { b: 0.004 }); }
  const helmet = (x: number, col: number) => { gloss(k, col, 0.15).rock(0.13, 0.125, 0.15, x, 1.09, 0.28, { det: 2, rough: 0, sq: 0 }); gloss(k, 0x17191b, 0.1).rock(0.1, 0.05, 0.03, x, 1.1, 0.4, { det: 1, rough: 0, sq: 0.3 }); }; helmet(-0.55, 0xf2f3f1); helmet(-0.18, 0xc9382c); k.pop();
}
