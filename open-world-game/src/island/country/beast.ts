/** Water buffalo, modelled as one skin over rings; it stands grazing or with its head up. Nose towards +x. */
import { L } from '../../world/bake.ts';
import type { Kit, V3 } from '../../world/kit.ts';

export type Ring = [x: number, y: number, w: number, h: number];
/** The ring at `t` (0 to 1) of a skin, smooth between the rings given. */
export function ringAt(r: Ring[], t: number): Ring { const n = r.length - 1, f = Math.min(n - 1e-6, t * n), i = Math.floor(f), u = f - i, p = (j: number) => r[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3].map(c => { const a = p(i - 1)[c], b = p(i)[c], d = p(i + 1)[c], e = p(i + 2)[c]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }) as Ring; }
/** Skin over rings along the body: middle, half width, half height; flat above, full below. */
export function skin(k: Kit, r: Ring[], seg: number, per: number, pow = 0.85, dip = 0) {
  k.sheet(seg, (r.length - 1) * per, (u, v) => { const [x, y, w, h] = ringAt(r, v), a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (n: number) => Math.sign(n) * Math.abs(n) ** pow; return [x, y + q(s) * h - (s > 0.4 ? dip * Math.sin(v * Math.PI) : 0), q(c) * w]; }, { flip: true });
}
export function buffalo(k: Kit, near: 0 | 1 | 2, grazing: boolean, hide = 0x4a4541) {
  const seg = [22, 11, 6][near], per = [4, 2, 1][near], M = (c = hide) => k.mat(L.bark, c, { weather: 0, vary: 0, rough: 0.75 }), leg = [10, 6, 4][near];
  M(); skin(k, [[-1.12, 1.14, 0.05, 0.10], [-1.05, 1.12, 0.24, 0.30], [-0.80, 1.08, 0.36, 0.40], [-0.40, 1.02, 0.42, 0.43], [0.05, 1.00, 0.45, 0.45], [0.45, 1.04, 0.40, 0.44], [0.75, 1.10, 0.29, 0.38], [0.92, 1.12, 0.21, 0.30]], seg, per, 0.86, 0.03);
  const drop = grazing ? 0.72 : 0, H = (x: number, y: number): [number, number] => [x, y - drop], [hx, hy] = H(grazing ? 1.55 : 1.62, 1.30), tilt = grazing ? -1.05 : -0.42;
  skin(k, [[0.72, 1.12, 0.22, 0.33], [0.98, 1.17 - drop * 0.28, 0.18, 0.25], [1.25, 1.24 - drop * 0.68, 0.155, 0.20], [hx - 0.08, hy + 0.02, 0.15, 0.17]], seg, per);
  k.push(hx, hy, 0, 0, 0, tilt); M(); skin(k, [[-0.20, 0.02, 0.05, 0.06], [-0.12, 0.02, 0.145, 0.155], [0.05, 0.01, 0.15, 0.16], [0.22, -0.02, 0.115, 0.13], [0.38, -0.03, 0.095, 0.105], [0.48, -0.03, 0.10, 0.095], [0.545, -0.03, 0.05, 0.05]], near ? seg : 18, per);
  if (near < 2) {
    M(0x2b2725); k.box(0.02, 0.05, 0.13, 0.535, -0.01, 0, { b: near ? 0 : 0.008 }); for (const s of [-1, 1]) { k.mat(L.plain, 0x120d0a, { weather: 0, rough: 0.15 }).rock(0.022, 0.022, 0.016, 0.10, 0.06, s * 0.142, { det: 1, rough: 0, sq: 0 }); M(); k.sheet(4, 3, (u, v) => [-0.10 - (u - 0.5) * 0.15 * Math.sin(Math.PI * (0.15 + v * 0.8)), 0.05 - v * 0.06 + (u - 0.5) ** 2 * 0.08, s * (0.13 + v * 0.27)], { two: true }); }
    if (!near) { k.mat(L.plain, 0x8a2f25, { weather: 0 }).tube([[0.44, -0.04, 0.10], [0.50, -0.09, 0.05], [0.50, -0.09, -0.05], [0.44, -0.04, -0.10]], 0.009, 5); }
  }
  // horns sweep out and back in a half moon
  for (const s of [-1, 1]) k.mat(L.bark, 0x2f2c2a, { weather: 0, vary: 0, rough: 0.5 }).tube(([[-0.06, 0.12, 0.10], [-0.14, 0.15, 0.30], [-0.32, 0.17, 0.50], [-0.56, 0.21, 0.56], [-0.78, 0.29, 0.46]] as V3[]).map(([x, y, z]) => [x, y, z * s] as V3), t => 0.052 * (1 - t) ** 0.7 + 0.006, [9, 5, 3][near]); k.pop();
  // legs: broad above, thin at the shin, wide hooves
  for (const [x, z, hind, st] of [[0.62, 0.20, 0, 0.10], [0.66, -0.20, 0, -0.08], [-0.78, 0.22, 1, 0.06], [-0.82, -0.22, 1, -0.10]]) { M(); const f = (p: V3[], w: number[]) => k.tube(p, t => { const q = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return w[i] + (w[i + 1] - w[i]) * (q - i); }, leg); f(hind ? [[x + 0.06, 0.98, z * 0.9], [x + 0.10, 0.68, z], [x - 0.08 + st * 0.5, 0.42, z], [x - 0.02 + st, 0.12, z], [x + st, 0.05, z]] : [[x, 0.92, z * 0.9], [x + 0.01, 0.62, z], [x + 0.02 + st * 0.5, 0.38, z], [x + st, 0.12, z], [x + st, 0.05, z]], [0.17, 0.115, 0.065, 0.052, 0.062]); k.mat(L.plain, 0x231f1d, { weather: 0 }).cyl([x + st, 0, z], [x + st, 0.08, z], 0.078, 0.062, leg); }
  M(); k.tube([[-1.10, 1.24, 0], [-1.19, 1.08, 0.01], [-1.18, 0.75, 0.03], [-1.16, 0.50, 0.03]], t => 0.03 * (1 - t * 0.5), near ? 4 : 6); if (near < 2) k.mat(L.thatch, 0x2b2725, { weather: 0 }).cyl([-1.16, 0.54, 0.03], [-1.15, 0.30, 0.03], 0.035, 0.012, 5);
}
