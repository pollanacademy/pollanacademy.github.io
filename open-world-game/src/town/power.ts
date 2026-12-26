/** Bundled cables from pole to pole along market street, a drop to every house, and the flags on the fronts. */
import { BUILDINGS, ITEMS, KERB } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { TUBES } from './tube.ts';

const sagged = (k: Kit, a: V3, b: V3, sag: number, r: number) => { const n = k.detail > 0.9 ? 10 : k.detail > 0.6 ? 7 : 5; k.tube(Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; }), r, k.detail > 0.6 ? 5 : 3); };
export function powerLines(f: Kit) {
  const r = rng(606), P = ITEMS.filter(i => i.kind === 'lamp' && i.zone === 'east' && i.z === -94.3).map(i => [i.x, i.z]).sort((a, b) => a[0] - b[0]), many = f.detail > 0.6;
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, z0] = P[i], [x1, z1] = P[i + 1], s = (x1 - x0) * 0.03; f.mat(L.plain, 0x1f1f1e, { weather: 0, vary: 0.03 });
    for (const x of many ? [-0.65, -0.25, 0.25, 0.65] : [-0.65, 0.65]) sagged(f, [x0, KERB + 7.94, z0 + 0.12 + x * 0.1], [x1, KERB + 7.94, z1 + 0.12 + x * 0.1], s + x * 0.05, 0.012);
    for (let j = 0; j < (f.detail > 0.9 ? 7 : many ? 4 : 2); j++) sagged(f, [x0, KERB + 6.15 - j * 0.07, z0 + 0.16], [x1, KERB + 6.12 - j * 0.06, z1 + 0.16], s * (0.8 + r() * 0.9), 0.012 + r() * 0.014);
  }
  for (const b of BUILDINGS) for (const u of TUBES[b.id] ?? []) { if (b.zone !== 'east') continue; const x = b.x + u.x0 + 0.2, p = P.reduce((a, q) => Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a); for (let j = 0; j < (f.detail > 0.9 ? 3 : many ? 2 : 1); j++) sagged(f, [p[0], KERB + 6 - j * 0.08, p[1]], [x + j * 0.05, KERB + 4.55 + j * 0.05, b.z + 0.14], 0.12 + 0.08 * j, 0.01); }
}
/** The red flag with its yellow star, on any surface `P` that is `w` by `h` metres; `n` is the way its front looks. */
export function cloth(f: Kit, P: (u: number, v: number) => V3, w: number, h: number, n: V3, nu = 8) {
  f.mat(L.plain, 0xd3201f, { weather: 0, vary: 0 }).sheet(nu, 4, P, { two: true }); f.mat(L.plain, 0xffdf2a, { weather: 0, vary: 0 }); const R = h * 0.31;
  for (const e of [-1, 1]) { const s = f.n, put = (u: number, v: number) => { const p = P(u, v); f.v(p[0] + n[0] * e * 0.012, p[1] + n[1] * e * 0.012, p[2] + n[2] * e * 0.012, n[0] * e, n[1] * e, n[2] * e, 0, 0); }; put(0.5, 0.5); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 1.5708, q = i % 2 ? R * 0.382 : R; put(0.5 + (Math.cos(a) * q) / w, 0.5 - (Math.sin(a) * q) / h); } for (let i = 0; i < 10; i++) { const a = s + 1 + i, b = s + 1 + ((i + 1) % 10); if (e > 0) f.tri(s, a, b); else f.tri(s, b, a); } }
}
/** The flag on a slanting pole, as houses hang it out. */
export function flags(f: Kit) {
  for (const x of [36.4, 46.7, 57.6]) {
    f.push(x, KERB + 7.6, -95.45, 0.25); f.mat(L.metal, 0xd9dcda, { metal: 0.5, weather: 1 }).cyl([0, -0.2, 0], [0, 0.85, 0.95], 0.016, 0.013, 6, false);
    cloth(f, (u, v) => [0.03 + u * 0.78 + 0.02 * Math.sin(v * 6), 0.82 - v * 0.52 - u * 0.16 - 0.05 * u * u, 0.9 - v * 0.42 + 0.05 * Math.sin(u * 7 + v)], 0.78, 0.66, [-0.12, -0.6, 0.8]); f.pop();
  }
}
