import { POND, WATER_Y, YARD, pondDist, STATIONS } from '../core/layout.ts';
import { hillHeight } from '../env/hills.ts';
import { heightAt } from '../core/ground.ts';
import { fbm } from '../core/noise.ts';
import type { V3 } from './kit.ts';
import { L } from './bake.ts';
import { GREEN } from './plants.ts';
import type { Parts } from './index.ts';

type G = (x: number, z: number) => number;

/** Reeds, cattails, irises and lilies. */
export function pondPlants(p: Parts, g: G) {
  const pl = p.plants.pond, k = p.solid.pond, at = (a: number, q: number): [number, number] => { const r = q * (1 + 0.07 * Math.sin(a * 3 + 1) + 0.045 * Math.sin(a * 5 + 2.2)); return [POND.x + Math.cos(a) * POND.rx * r, POND.z + Math.sin(a) * POND.rz * r]; };
  const reedCols = [0x6d8f3c, 0x7f9b45, 0x5b7d35, 0x93a052];
  // stands of reed, leaving the jetty side and a view from the south-east open
  for (let i = 0; i < 260; i++) {
    const a = pl.rnd() * 6.283, dens = fbm(Math.cos(a) * 2.2 + 7, Math.sin(a) * 2.2 + 3, 2); const clear = Math.abs(Math.atan2(Math.sin(a - 0.16), Math.cos(a - 0.16))) < 0.42; if (clear || dens < 0.40) continue;
    const [x, z] = at(a, pl.r(0.9, 1.12)), h = pl.r(0.9, 1.65), y = Math.min(g(x, z), WATER_Y + 0.05);
    for (let j = pl.count(7); j--;) { const an = pl.rnd() * 6.283, q = pl.rnd() * 0.16; pl.blade([x + Math.cos(an) * q, y - 0.03, z + Math.sin(an) * q], [Math.cos(an) * 0.14, 1, Math.sin(an) * 0.14], h * pl.r(0.6, 1.1), 0.017, reedCols[Math.floor(pl.rnd() * 4)], { bend: pl.r(0.15, 0.6), seg: 4, sway: 0.4 }); }
    if (pl.rnd() < 0.55) { const t = pl.blade([x, y, z], [pl.r(-0.05, 0.05), 1, pl.r(-0.05, 0.05)], h * 1.02, 0.008, 0x7f9150, { bend: 0.03, seg: 2, sway: 0.22, tip: 0.7 }); pl.spindle([t[0], t[1] - 0.05, t[2]], [0, 1, 0], 0.17, 0.019, 0x5b3a22, 0.23, 6); pl.spindle([t[0], t[1] + 0.09, t[2]], [0, 1, 0], 0.11, 0.004, 0xb09a5c, 0.25, 3); }
  }
  for (let i = 0; i < 26; i++) { const a = pl.rnd() * 6.283, [x, z] = at(a, pl.r(1.08, 1.24)); if (Math.abs(Math.atan2(Math.sin(a - 0.16), Math.cos(a - 0.16))) < 0.2) continue; for (let j = pl.count(10); j--;) { const an = pl.rnd() * 6.283; pl.blade([x + Math.cos(an) * 0.05, g(x, z) - 0.02, z + Math.sin(an) * 0.05], [Math.cos(an) * 0.3, 1, Math.sin(an) * 0.3], pl.r(0.35, 0.65), 0.026, 0x6f9150, { bend: 0.3, seg: 3, sway: 0.12 }); } if (i % 2) for (let j = 0; j < 3; j++) { const t = pl.blade([x, g(x, z), z], [pl.r(-0.2, 0.2), 1, pl.r(-0.2, 0.2)], pl.r(0.5, 0.7), 0.008, GREEN.stem, { bend: 0.1, seg: 2, sway: 0.14, tip: 0.7 }); pl.flower(t, [pl.r(-0.3, 0.3), 1, pl.r(-0.3, 0.3)], 0.055, 6, i % 4 === 1 ? 0xe9c33a : 0x7a68c4, 0xf0d060, { cup: 0.35, sway: 0.15 }); } }
  // lily pads: thin notched discs, slightly dished
  const kit = p.solid.pond;
  for (let c = 0; c < 9; c++) {
    const a0 = [2.4, 3.4, 4.4, 5.3, 1.4, 2.9, 4.9, 0.9, 5.9][c], [cx, cz] = at(a0, [0.6, 0.72, 0.66, 0.74, 0.7, 0.36, 0.45, 0.78, 0.8][c]);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + c, q = 0.2 * Math.sqrt(i) * 1.25, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q, r = pl.r(0.11, 0.21); if (pondDist(x, z) > 0.93) continue; const n0 = pl.rnd() * 6.283, y = WATER_Y + 0.006 + i * 0.0012;
      kit.mat(L.plain, [0x5f8a3a, 0x6f9440, 0x4f7a34, 0x8a8f45][Math.floor(pl.rnd() * 4)], { weather: 0, rough: 0.55, vary: 0.12 }).sheet(14, 2, (u, v) => { const t = n0 + 0.2 + u * 5.85, w = r * (1 - v); return [x + Math.cos(t) * w, y + 0.008 * (1 - v) * (1 - v) * (1 + 0.5 * Math.sin(t * 5)), z - Math.sin(t) * w]; });
      if (i % 4 === 1) { const o: V3 = [x + r * 0.7, WATER_Y + 0.03, z]; for (let w = 0; w < 3; w++) pl.flower([o[0], o[1] + w * 0.008, o[2]], [0, 1, 0], 0.085 - w * 0.02, 8 - w, c % 2 ? 0xf7e9ee : 0xf2b8cc, 0xf0c848, { cup: 0.35 + w * 0.45, sway: 0, wide: 0.75, eyeR: w === 2 ? 0.34 : 0.05 }); }
    }
  }
  // stones on the rim
  for (let i = 0; i < 34; i++) { const a = i * 0.185 + pl.rnd() * 0.12, [x, z] = at(a, pl.r(1.0, 1.13)), s = pl.r(0.08, 0.26); if (Math.abs(x + 25.4) < 1.6 && Math.abs(z - 5.2) < 0.9) continue; k.mat(L.stone, [0xc9c2b0, 0xb5ae9f, 0xd6ccb4][i % 3], { weather: 7, vary: 0.12 }).rock(s * 1.25, s * 0.7, s, x, g(x, z) + s * 0.12, z, { det: 2, sq: 0.35, rough: 0.35, ry: a }); }
}

/** Loose stones on the yard and small stuff around the stations. */
export function yardDressing(p: Parts) {
  const k = p.solid.yard, pl = p.plants.yard, n = Math.round(1500 * Math.min(1, k.detail * k.detail)), cols = [0xd8c9b3, 0xc4beb2, 0xf0e6d2, 0xb89a80, 0xb0aca4, 0xe4d2b6], det = k.detail; k.detail = 0.5;
  for (let i = 0; i < n; i++) { const x = YARD.x0 + 0.3 + k.rnd() * 23.4, z = YARD.z0 + 0.25 + Math.pow(k.rnd(), 1.15) * 9.4, s = 0.008 + Math.pow(k.rnd(), 3) * 0.02; k.mat(L.stone, cols[Math.floor(k.rnd() * 6)], { weather: 0, vary: 0.2 }).rock(s * 1.35, s * 0.75, s, x, k.ground(x, z) + s * 0.35, z, { det: 0, sq: 0.1, rough: 0.2, ry: k.rnd() * 3 }); }
  k.detail = det;
  // sprouting weeds in the gravel, thickest along the edges
  for (let i = 0; i < 70; i++) { const e = pl.rnd(), x = e < 0.3 ? -11.6 + pl.rnd() * 1.1 : e < 0.6 ? 11.6 - pl.rnd() * 1.1 : pl.r(-11.5, 11.5), z = e < 0.6 ? pl.r(10.3, 19.6) : e < 0.8 ? pl.r(19.0, 19.7) : 10.15 + pl.rnd() * 0.3; if (Math.abs(x) < 1.1 && z < 11) continue; if (Math.abs(x) < 2.2 && z > 18.8) continue; if (z > 16.2 && [STATIONS.sell, STATIONS.shop].some(s => Math.abs(x - s.x) < s.w / 2 + 0.3 && Math.abs(z - s.z) < s.d / 2 + 0.25)) continue; if (pl.rnd() < 0.25) pl.daisies(x, z, 0.5, pl.rnd() < 0.5 ? 0xf2d24a : 0xf6f3e8); else pl.tuft(x, z, pl.r(0.06, 0.18), 8, [GREEN.mid, GREEN.fresh, GREEN.olive], { spread: 0.05, tilt: 0.8 }); }
  // timber round and watering can by the shop
  k.push(5.35, 0, 17.35, 0.6); k.mat(L.metal, 0x8f9a96, { metal: 0.6, weather: 3, rough: 0.95 }).lathe([[0.001, 0], [0.12, 0], [0.125, 0.02], [0.115, 0.23], [0.12, 0.24], [0.06, 0.27], [0.001, 0.27]], 18); k.tube([[0.1, 0.05, 0], [0.24, 0.17, 0], [0.36, 0.31, 0]], t => 0.024 - 0.008 * t, 8); k.lathe([[0.014, 0], [0.05, 0.035], [0.001, 0.042]], 12, 0.36, 0.3, 0); k.tube([[-0.11, 0.08, 0], [-0.24, 0.17, 0], [-0.17, 0.3, 0], [0.0, 0.36, 0], [0.07, 0.25, 0]], 0.009, 6); k.pop();
}

/** A village church, a barn and a farmhouse in the distance. Never reached, so kept light. */
export function scenery(p: Parts, _g: G) {
  const k = p.solid.far;
  // church on the hill east of the town, seen over the cottage roof line and down the market street
  const place = (x: number, z: number, ry: number, f: () => void) => { k.push(x, Math.max(heightAt(x, z), hillHeight(x, z)) - 0.4, z, ry); f(); k.pop(); };
  const roof = (w: number, d: number, y: number, h: number, col: number) => { k.mat(L.tile, col, { weather: 3 }); for (const q of [-1, 1]) k.sheet(4, 2, (u, v) => [(-w / 2 - 0.3 + u * (w + 0.6)) * q, y + h - v * (h + 0.3), q * v * (d / 2 + 0.35)], { two: true }); };
  place(118, -92, -1.15, () => {
    k.mat(L.rubble, 0xf4ead6, { weather: 3 }); k.box(17, 6.4, 8, 6, 3.2, 0, { uv: 'local', b: 0 }); k.box(7, 5, 6, 17.5, 2.5, 0, { uv: 'local', b: 0 }); for (const x of [-2.5, 14.5]) for (const q of [1]) { k.push(x, 6.4, 0, x < 0 ? -Math.PI / 2 : Math.PI / 2); k.poly([[-4, 0], [4, 0], [0, 4.6]], 0.3, { b: 0 }); k.pop(); void q; } roof(17.2, 8, 6.4, 4.7, 0x6f675e); k.push(17.5, 0, 0); roof(7.2, 6, 5, 3.6, 0x6f675e); k.pop();
    k.mat(L.rubble, 0xf4ead6, { weather: 2 }).box(5.2, 14.5, 5.2, -4.6, 7.25, 0, { uv: 'local', b: 0 }); k.mat(L.stone, 0xe9dec8, { weather: 1 }).box(5.7, 0.4, 5.7, -4.6, 14.4, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(0.8, 9, 0.8, -4.6 + a * 2.6, 4.5, b * 2.6, { b: 0, top: [0.7, 0.7] }); k.box(0.55, 1.9, 0.55, -4.6 + a * 2.4, 15.3, b * 2.4, { b: 0, top: [0.1, 0.1] }); }
    k.mat(L.tile, 0x77736b, { weather: 1 }).lathe([[2.6, 14.5], [1.75, 17], [0.02, 28.5]], 8, -4.6); k.mat(L.metal, 0xd9b34a, { metal: 0.7, weather: 0 }).cyl([-4.6, 28, 0], [-4.6, 30.2, 0], 0.07); k.box(0.9, 0.12, 0.12, -4.6, 29.5, 0); k.mat(L.plain, 0x23231f, { weather: 0 }); for (const [x, z, a] of [[-4.6, 2.62, 0], [-4.6, -2.62, Math.PI], [-7.22, 0, -Math.PI / 2]] as const) { k.push(x, 11.8, z, a); k.poly([[-0.75, -1.2], [0.75, -1.2], [0.75, 0.4], [0, 1.5], [-0.75, 0.4]], 0.06, { b: 0, back: false }); k.pop(); } for (let i = 0; i < 4; i++) { k.push(0.5 + i * 3.7, 3.6, 4.02); k.poly([[-0.55, -1.5], [0.55, -1.5], [0.55, 0.8], [0, 1.7], [-0.55, 0.8]], 0.05, { b: 0, back: false }); k.pop(); }
  });
  place(-112, 74, 0.9, () => { k.mat(L.wood, 0x5a4a3c, { weather: 2 }); k.box(19, 5, 9, 0, 2.5, 0, { g: 'y', b: 0 }); for (const a of [-1, 1]) { k.push(a * 9.5, 5, 0, (a * Math.PI) / 2); k.poly([[-4.5, 0], [4.5, 0], [0, 4.6]], 0.2, { b: 0, g: 'y' }); k.pop(); } roof(19, 9, 5, 4.7, 0xa35a3c); k.mat(L.paint, 0xe9e2d2, { weather: 1 }); k.box(3.8, 4, 0.12, 1, 2, 4.52, { g: 'y' }); });
  place(128, 58, -1.3, () => { k.mat(L.plaster, 0xf1e6cd, { weather: 1 }).box(12, 4.6, 6.5, 0, 2.3, 0, { uv: 'local', b: 0 }); for (const a of [-1, 1]) { k.push(a * 6, 4.6, 0, (a * Math.PI) / 2); k.poly([[-3.25, 0], [3.25, 0], [0, 3.4]], 0.2, { b: 0 }); k.pop(); } roof(12, 6.5, 4.6, 3.5, 0x9a5038); k.mat(L.brick, 0xffffff, { weather: 1 }).box(0.9, 2.6, 0.9, 5.2, 8, 0, { uv: 'local' }); k.mat(L.plain, 0x2a2f30, { weather: 0, rough: 0.4 }); for (let i = 0; i < 4; i++) k.box(1, 1.2, 0.08, -4.2 + i * 2.8, 2.6, 3.27, { b: 0 }); });
}
