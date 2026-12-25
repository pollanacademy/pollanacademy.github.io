/** What furniture is made of: woods, cloth, cushions, vases, paper pictures. Everything stands on the origin with its back to -Z. */
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';

export type P2 = [number, number];
export const S = [-1, 1] as const, BRASS = 0xc9a55c, OAK = 0xa8713f, TEAK = 0x7c4a2a, CREAM = 0xf4ead6;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const wood = (k: Kit, c = OAK, v = 0.05) => k.mat(L.wood, c, { weather: 0, vary: v, rough: 0.72 });
export const cloth = (k: Kit, c: number) => k.mat(L.plain, c, { weather: 0, vary: 0.015, rough: 1.35 });
export const metal = (k: Kit, c: number, rough = 0.6) => k.mat(L.plain, c, { weather: 0, vary: 0.02, metal: 0.85, rough }); // the town's metal has rust in it
/** Polished steel or brass without a spot of rust. */
export const chrome = (k: Kit, c: number, rough = 0.4) => k.mat(L.plain, c, { weather: 0, vary: 0, metal: 0.92, rough });
export const gloss = (k: Kit, c: number, rough = 0.32) => k.mat(L.plain, c, { weather: 0, vary: 0.02, rough });

/** A closed soft body: a box with round edges `r`, blown up by `puff` in the middle of each side, then shaped further by `f`. */
export function soft(k: Kit, w: number, h: number, d: number, x: number, y: number, z: number, o: { r?: number; puff?: number; n?: number; f?: (p: V3) => V3; rot?: V3 } = {}) {
  k.fresh1(); const n = Math.max(3, Math.round((o.n ?? 8) * (k.detail < 0.6 ? 0.55 : k.detail < 0.9 ? 0.8 : 1))), H = [w / 2, h / 2, d / 2], r = Math.min(o.r ?? 0.05, ...H), puff = o.puff ?? 0, key = new Map<string, number>(), P: V3[] = [], F: number[][] = [], sm = (t: number) => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.5);
  for (let a = 0; a < 3; a++) for (const s of S) {
    const b = (a + 1) % 3, c = (a + 2) % 3, g: number[] = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const q: V3 = [0, 0, 0], u = sm((2 * i) / n - 1), v = sm((2 * j) / n - 1); q[a] = s * H[a]; q[b] = u * H[b]; q[c] = v * H[c];
      const id = q.map(t => Math.round(t * 1e4)).join(); let e = key.get(id);
      if (e === undefined) {
        const core = q.map((t, m) => clamp(t, -(H[m] - r), H[m] - r)) as V3, dir = [0, 1, 2].map(m => q[m] - core[m]), l = Math.hypot(...dir) || 1; let p = [0, 1, 2].map(m => core[m] + (dir[m] / l) * r) as V3;
        for (let m = 0; m < 3; m++) { const t = [0, 1, 2].filter(z => z !== m).reduce((z, i) => z * (1 - (q[i] / H[i]) ** 2), 1); p[m] += Math.sign(q[m]) * puff * t * Math.min(1, Math.abs(q[m] / H[m])) ** 3; }
        if (o.f) p = o.f(p); e = P.length; P.push(p); key.set(id, e);
      }
      g.push(e);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i, t = [g[q], g[q + 1], g[q + n + 2], g[q + n + 1]]; F.push(s > 0 ? t : t.reverse()); }
  }
  const N: V3[] = P.map(() => [0, 0, 0]);
  for (const f of F) { const [a, b, c] = [P[f[0]], P[f[1]], P[f[2]]], e = P[f[3]], u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [e[0] - b[0], e[1] - b[1], e[2] - b[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const i of f) for (let q = 0; q < 3; q++) N[i][q] += m[q]; }
  k.push(x, y, z, o.rot?.[1] ?? 0, o.rot?.[0] ?? 0, o.rot?.[2] ?? 0); const s = k.n; P.forEach((p, i) => k.v(...p, ...N[i], p[0] + p[2] * 0.6, p[1] + p[2] * 0.4)); for (const f of F) k.quad(s + f[0], s + f[1], s + f[2], s + f[3]); k.pop(); return k;
}
/** Small creases that make cloth look sat on. */
export const creased = (a: number, s: number) => (p: V3): V3 => { const n = Math.sin(p[0] * 19 + s + Math.sin(p[2] * 9) * 2) * Math.sin(p[2] * 13 + s * 2.1 + p[0] * 5); return [p[0] + n * a * 0.4, p[1] + n * a, p[2] + n * a * 0.5]; };
export const cushion = (k: Kit, c: number, w: number, h: number, t: number, x: number, y: number, z: number, rot: V3, seed: number, trim = 0, n = 8) => {
  cloth(k, c); soft(k, w, h, t, x, y, z, { r: t * 0.42, puff: t * 0.3, n, rot, f: p => { const q = (Math.abs(p[0] / w) * 2) ** 5 * (Math.abs(p[1] / h) * 2) ** 5, n = Math.sin(p[0] * 24 + seed) * Math.sin(p[1] * 21 + seed * 1.7) * 0.004; return [p[0] * (1 - 0.08 * (1 - (2 * Math.abs(p[1]) / h) ** 2)) * (1 + 0.05 * q), p[1] * (1 - 0.08 * (1 - (2 * Math.abs(p[0]) / w) ** 2)) * (1 + 0.05 * q), p[2] * (1 - 0.55 * Math.max(Math.abs(p[0] / w) * 2, Math.abs(p[1] / h) * 2) ** 4) + n]; } });
  if (trim) { cloth(k, trim); k.push(x, y, z, rot[1], rot[0], rot[2]); for (const s of S) k.tube(Array.from({ length: 7 }, (_, i): V3 => { const t0 = (i / 6 - 0.5) * 2; return [s * w * 0.26, t0 * h * 0.47, t * (0.5 + 0.3 * (1 - t0 * t0)) + 0.002]; }), 0.004, 4); k.pop(); }
};
/** A blanket over something: flat on top, falling in folds over three sides. */
export function blanket(k: Kit, c: number, w: number, y: number, z0: number, z1: number, drop: number, seed: number, foot = true, lift = 0.012) {
  cloth(k, c); const W = w / 2, R = 0.05, nu = 30, nv = foot ? 16 : 10, len = z1 - z0 + (foot ? drop : 0), all = w + 2 * drop, turn = (s: number, e: number): P2 => { const o = s - e; return o <= 0 ? [s, 0] : o < R * 1.57 ? [e + Math.sin(o / R) * R, -R + Math.cos(o / R) * R] : [e + R, -R - (o - R * 1.57)]; };
  k.sheet(nu, nv, (u, v) => {
    const s = (u - 0.5) * all, t = v * len, [ax, ay] = turn(Math.abs(s), W - R), [bz, by] = foot ? turn(t, z1 - z0 - R) : [t, 0], hang = clamp((-ay - R) / drop, 0, 1), hang2 = clamp((-by - R) / drop, 0, 1), side = Math.sign(s) || 1;
    const fold = Math.sin(t * 17 + seed + Math.sin(t * 5) * 1.3), fold2 = Math.sin(s * 16 + seed * 2 + Math.sin(s * 4) * 1.4), bump = 0.006 * Math.sin(s * 7 + seed) * Math.sin(t * 6 + seed * 1.4) + 0.004 * Math.sin(s * 15 + t * 11);
    const x = side * (ax + hang * (0.018 + 0.022 * fold)), zz = z0 + bz + hang2 * (0.018 + 0.022 * fold2), yy = y + lift + Math.min(ay, 0) + Math.min(by, 0) + (hang + hang2 > 0 ? 0 : bump) + 0.008 * fold * hang;
    return [x, Math.max(0.03, yy), zz];
  }, { flip: true });
}
/** A sedge mat: pale straw with a red border and rows of woven flowers. */
export function mat(k: Kit, w: number, d: number, y: number) {
  const flat = (x0: number, x1: number, z0: number, z1: number, c: number, h: number) => { k.mat(L.plain, c, { weather: 0, rough: 0.95, vary: 0.02 }); const a = (x: number, z: number) => k.v(x, y + h, z, 0, 1, 0, x, z); k.quad(a(x0, z1), a(x1, z1), a(x1, z0), a(x0, z0)); }, W = w / 2, D = d / 2;
  k.mat(L.plain, 0xe6d3a0, { weather: 0, rough: 0.95 }).box(w, 0.01, d, 0, y, 0, { b: 0.003 }); flat(-W + 0.03, W - 0.03, -D + 0.03, D - 0.03, 0xb5533c, 0.0055); flat(-W + 0.06, W - 0.06, -D + 0.06, D - 0.06, 0xecdcae, 0.006);
  const n = k.detail > 0.6 ? 46 : 20; for (let i = 0; i < n; i++) if (i % 2) flat(-W + 0.06, W - 0.06, -D + 0.06 + (i * (d - 0.12)) / n, -D + 0.06 + ((i + 1) * (d - 0.12)) / n, i % 8 === 1 ? 0xd9c07e : 0xe3cf98, 0.0063);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = -W + 0.26 + i * ((w - 0.52) / 3), z = -D + 0.3 + j * ((d - 0.6) / 3), a = 0.045; for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u * a, Z = z + v * a, r = u || v ? 0.03 : 0.018; k.mat(L.plain, u || v ? 0xc25a48 : 0x3f7a62, { weather: 0, rough: 0.95, vary: 0.03 }); const p = [[0, r], [r, 0], [0, -r], [-r, 0]].map(q => k.v(X + q[0], y + 0.0068, Z + q[1], 0, 1, 0, q[0], q[1])); k.quad(p[0], p[1], p[2], p[3]); } }
}
export const books = (k: Kit, x0: number, x1: number, y: number, z: number, h: number, seed: number) => { const r = rng(seed), C = [0xb5432f, 0x2f6b66, 0xe0b04a, 0x35566f, 0xeadfc6, 0x7a9a5a, 0xc9705a, 0x4a3a5a]; for (let x = x0; x < x1 - 0.02;) { const w = 0.018 + r() * 0.026, q = h * (0.68 + r() * 0.3), d = 0.15 + r() * 0.05; k.mat(L.plain, C[Math.floor(r() * 8)], { weather: 0, rough: 0.8, vary: 0.1 }).box(w - 0.002, q, d, x + w / 2, y + q / 2, z, { b: 0.003, g: 'y' }); k.mat(L.plain, 0xe6c878, { weather: 0 }).box(w * 0.6, 0.012, 0.002, x + w / 2, y + q * 0.78, z + d / 2 + 0.0005, { b: 0 }); x += w; } };
export const vase = (k: Kit, x: number, y: number, z: number, s: number, c: number) => gloss(k, c, 0.35).lathe(([[0.001, 0], [0.045, 0], [0.075, 0.07], [0.07, 0.13], [0.032, 0.19], [0.03, 0.22], [0.042, 0.24], [0.036, 0.24], [0.022, 0.2]] as P2[]).map(([a, b]) => [a * s, b * s]), 18, x, y, z);
export const leg = (k: Kit, x: number, z: number, y: number, r0: number, r1: number, lean = 0.06) => k.cyl([x, y, z], [x * (1 + lean), 0, z * (1 + lean)], r0, r1, 10);
export const knob = (k: Kit, x: number, y: number, z: number) => k.mat(L.plain, BRASS, { metal: 0.85, rough: 0.6, weather: 0 }).rock(0.013, 0.013, 0.013, x, y, z, { det: 1, rough: 0, sq: 0 });
/** A leaf blade as a curved sheet. `cut` splits it like a monstera. */
export function leaf(k: Kit, p: V3, dir: number, up: number, len: number, wid: number, c: number, o: { cut?: boolean; droop?: number; n?: number } = {}) {
  const cs = Math.cos(dir), sn = Math.sin(dir), dr = o.droop ?? 0.9, n = o.n ?? 10; k.mat(L.plain, c, { weather: 0, rough: 0.55, vary: 0.12 });
  k.sheet(4, n, (u, v) => { const s = u * 2 - 1, w = Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94) ** (o.cut ? 0.62 : 0.8)) * wid * (o.cut ? 1 - 0.34 * Math.max(0, Math.sin(v * 26)) * Math.abs(s) ** 0.8 * (v > 0.2 ? 1 : 0) : 1), e = up - v * dr, r = len * (v * Math.cos(up - v * dr * 0.5)), y = len * v * Math.sin(up - v * dr * 0.5) + Math.abs(s) * w * 0.32 + 0.008 * Math.sin(v * 14 + s * 3), a = s * w; return [p[0] + sn * r + cs * a, p[1] + y, p[2] + cs * r - sn * a + e * 0]; }, { two: true });
}

export function frame(k: Kit, w: number, h: number, t: number, c: number) { wood(k, c, 0.02); for (const s of S) { k.box(w, t, 0.03, 0, s * (h / 2 - t / 2), 0, { b: 0.006 }); k.box(t, h - 2 * t, 0.03, s * (w / 2 - t / 2), 0, 0, { b: 0.006 }); } k.box(w - t, h - t, 0.008, 0, 0, -0.012, { b: 0 }); }
export const art = (k: Kit, w: number, h: number, c: number, rough = 0.9) => paper(k, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], c, 0.0025, 0, rough);
export function paper(k: Kit, p: P2[], c: number, z: number, metal = 0, rough = 0.9) { k.mat(L.plain, c, { weather: 0, vary: 0.02, rough, metal }); let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }); if (area < 0) p = [...p].reverse(); const m = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), o = p.map(q => k.v(q[0], q[1], z, 0, 0, 1, q[0], q[1])), e = k.v(m[0], m[1], z, 0, 0, 1, m[0], m[1]); o.forEach((q, i) => k.tri(e, q, o[(i + 1) % o.length])); }
/** The base colour that makes a glowing face look `c`: what glows is tinted like a lamp in the material. */
export function cool(c: number): number { const q = [(c >> 16) & 255, ((c >> 8) & 255) * 1.336, (c & 255) * 2.13], m = Math.max(...q, 1); return q.reduce((a, v) => a * 256 + Math.round((v / m) * 255), 0); }
/** A lit face of that colour, whatever the light around it. */
export const lamp = (k: Kit, c: number, glow = 0.7) => k.mat(L.plain, cool(c), { weather: 0, vary: 0, glow, rough: 0.5 });
