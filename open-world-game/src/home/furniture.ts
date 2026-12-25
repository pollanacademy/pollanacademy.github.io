/** The furniture as models. Each stands on the origin with its back to -Z while it is drawn and is turned at the end, so that yaw 0 looks north. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { pieceOf } from './home.ts';

type P2 = [number, number];
const S = [-1, 1] as const, BRASS = 0xc9a55c, OAK = 0xa8713f, TEAK = 0x7c4a2a, CREAM = 0xf4ead6;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wood = (k: Kit, c = OAK, v = 0.05) => k.mat(L.wood, c, { weather: 0, vary: v, rough: 0.72 });
const cloth = (k: Kit, c: number) => k.mat(L.plain, c, { weather: 0, vary: 0.015, rough: 1.35 });
const metal = (k: Kit, c: number, rough = 0.6) => k.mat(L.metal, c, { weather: 0, vary: 0.02, metal: 0.85, rough });
const gloss = (k: Kit, c: number, rough = 0.32) => k.mat(L.plain, c, { weather: 0, vary: 0.02, rough });

/** A closed soft body: a box with round edges `r`, blown up by `puff` in the middle of each side, then shaped further by `f`. */
function soft(k: Kit, w: number, h: number, d: number, x: number, y: number, z: number, o: { r?: number; puff?: number; n?: number; f?: (p: V3) => V3; rot?: V3 } = {}) {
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
const creased = (a: number, s: number) => (p: V3): V3 => { const n = Math.sin(p[0] * 19 + s + Math.sin(p[2] * 9) * 2) * Math.sin(p[2] * 13 + s * 2.1 + p[0] * 5); return [p[0] + n * a * 0.4, p[1] + n * a, p[2] + n * a * 0.5]; };
const cushion = (k: Kit, c: number, w: number, h: number, t: number, x: number, y: number, z: number, rot: V3, seed: number, trim = 0) => {
  cloth(k, c); soft(k, w, h, t, x, y, z, { r: t * 0.42, puff: t * 0.3, n: 9, rot, f: p => { const q = (Math.abs(p[0] / w) * 2) ** 5 * (Math.abs(p[1] / h) * 2) ** 5, n = Math.sin(p[0] * 24 + seed) * Math.sin(p[1] * 21 + seed * 1.7) * 0.004; return [p[0] * (1 - 0.08 * (1 - (2 * Math.abs(p[1]) / h) ** 2)) * (1 + 0.05 * q), p[1] * (1 - 0.08 * (1 - (2 * Math.abs(p[0]) / w) ** 2)) * (1 + 0.05 * q), p[2] * (1 - 0.55 * Math.max(Math.abs(p[0] / w) * 2, Math.abs(p[1] / h) * 2) ** 4) + n]; } });
  if (trim) { cloth(k, trim); k.push(x, y, z, rot[1], rot[0], rot[2]); for (const s of S) k.tube(Array.from({ length: 7 }, (_, i): V3 => { const t0 = (i / 6 - 0.5) * 2; return [s * w * 0.26, t0 * h * 0.47, t * (0.5 + 0.3 * (1 - t0 * t0)) + 0.002]; }), 0.004, 4); k.pop(); }
};
/** A blanket over something: flat on top, falling in folds over three sides. */
function blanket(k: Kit, c: number, w: number, y: number, z0: number, z1: number, drop: number, seed: number, foot = true, lift = 0.012) {
  cloth(k, c); const W = w / 2, R = 0.05, nu = 56, nv = 30, len = z1 - z0 + (foot ? drop : 0), all = w + 2 * drop, turn = (s: number, e: number): P2 => { const o = s - e; return o <= 0 ? [s, 0] : o < R * 1.57 ? [e + Math.sin(o / R) * R, -R + Math.cos(o / R) * R] : [e + R, -R - (o - R * 1.57)]; };
  k.sheet(nu, nv, (u, v) => {
    const s = (u - 0.5) * all, t = v * len, [ax, ay] = turn(Math.abs(s), W - R), [bz, by] = foot ? turn(t, z1 - z0 - R) : [t, 0], hang = clamp((-ay - R) / drop, 0, 1), hang2 = clamp((-by - R) / drop, 0, 1), side = Math.sign(s) || 1;
    const fold = Math.sin(t * 17 + seed + Math.sin(t * 5) * 1.3), fold2 = Math.sin(s * 16 + seed * 2 + Math.sin(s * 4) * 1.4), bump = 0.006 * Math.sin(s * 7 + seed) * Math.sin(t * 6 + seed * 1.4) + 0.004 * Math.sin(s * 15 + t * 11);
    const x = side * (ax + hang * (0.018 + 0.022 * fold)), zz = z0 + bz + hang2 * (0.018 + 0.022 * fold2), yy = y + lift + Math.min(ay, 0) + Math.min(by, 0) + (hang + hang2 > 0 ? 0 : bump) + 0.008 * fold * hang;
    return [x, Math.max(0.03, yy), zz];
  }, { two: true, flip: true });
}
const books = (k: Kit, x0: number, x1: number, y: number, z: number, h: number, seed: number) => { const r = rng(seed), C = [0xb5432f, 0x2f6b66, 0xe0b04a, 0x35566f, 0xeadfc6, 0x7a9a5a, 0xc9705a, 0x4a3a5a]; for (let x = x0; x < x1 - 0.02;) { const w = 0.018 + r() * 0.026, q = h * (0.68 + r() * 0.3), d = 0.15 + r() * 0.05; k.mat(L.plain, C[Math.floor(r() * 8)], { weather: 0, rough: 0.8, vary: 0.1 }).box(w - 0.002, q, d, x + w / 2, y + q / 2, z, { b: 0.003, g: 'y' }); k.mat(L.plain, 0xe6c878, { weather: 0 }).box(w * 0.6, 0.012, 0.002, x + w / 2, y + q * 0.78, z + d / 2 + 0.0005, { b: 0 }); x += w; } };
const vase = (k: Kit, x: number, y: number, z: number, s: number, c: number) => gloss(k, c, 0.35).lathe(([[0.001, 0], [0.045, 0], [0.075, 0.07], [0.07, 0.13], [0.032, 0.19], [0.03, 0.22], [0.042, 0.24], [0.036, 0.24], [0.022, 0.2]] as P2[]).map(([a, b]) => [a * s, b * s]), 18, x, y, z);
const leg = (k: Kit, x: number, z: number, y: number, r0: number, r1: number, lean = 0.06) => k.cyl([x, y, z], [x * (1 + lean), 0, z * (1 + lean)], r0, r1, 10);
const knob = (k: Kit, x: number, y: number, z: number) => k.mat(L.plain, BRASS, { metal: 0.85, rough: 0.6, weather: 0 }).rock(0.013, 0.013, 0.013, x, y, z, { det: 1, rough: 0, sq: 0 });
/** A leaf blade as a curved sheet. `cut` splits it like a monstera. */
function leaf(k: Kit, p: V3, dir: number, up: number, len: number, wid: number, c: number, o: { cut?: boolean; droop?: number; n?: number } = {}) {
  const cs = Math.cos(dir), sn = Math.sin(dir), dr = o.droop ?? 0.9, n = o.n ?? 10; k.mat(L.plain, c, { weather: 0, rough: 0.55, vary: 0.12 });
  k.sheet(6, n, (u, v) => { const s = u * 2 - 1, w = Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94) ** (o.cut ? 0.62 : 0.8)) * wid * (o.cut ? 1 - 0.34 * Math.max(0, Math.sin(v * 26)) * Math.abs(s) ** 0.8 * (v > 0.2 ? 1 : 0) : 1), e = up - v * dr, r = len * (v * Math.cos(up - v * dr * 0.5)), y = len * v * Math.sin(up - v * dr * 0.5) + Math.abs(s) * w * 0.32 + 0.008 * Math.sin(v * 14 + s * 3), a = s * w; return [p[0] + sn * r + cs * a, p[1] + y, p[2] + cs * r - sn * a + e * 0]; }, { two: true });
}

const BUILD: Record<string, (k: Kit) => void> = {
  bed(k) {
    wood(k, OAK); const W = 0.8, top = 0.94;
    for (const x of S) { k.cyl([x * W, 0, -0.98], [x * W, top, -0.98], 0.032, 0.03, 12); k.rock(0.036, 0.03, 0.036, x * W, top + 0.02, -0.98, { det: 2, rough: 0, sq: 0 }); k.cyl([x * W, 0, 0.98], [x * W, 0.5, 0.98], 0.032, 0.03, 12); k.rock(0.036, 0.03, 0.036, x * W, 0.52, 0.98, { det: 2, rough: 0, sq: 0 }); k.box(0.035, 0.16, 1.96, x * W, 0.27, 0, { b: 0.01 }); }
    k.box(1.56, 0.07, 0.04, 0, top - 0.06, -0.98, { b: 0.014 }); k.box(1.56, 0.07, 0.04, 0, 0.5, -0.98, { b: 0.012 }); for (let i = -7; i <= 7; i++) k.cyl([i * 0.1, 0.52, -0.98], [i * 0.1, top - 0.08, -0.98], 0.009, 0.009, 7, false); k.box(1.56, 0.16, 0.035, 0, 0.3, 0.98, { b: 0.012 }); k.box(1.56, 0.05, 0.035, 0, 0.47, 0.98, { b: 0.012 });
    k.lean = true; for (let i = 0; i < 9; i++) k.box(1.56, 0.02, 0.09, 0, 0.29, -0.88 + i * 0.22, { b: 0 }); k.lean = false;
    cloth(k, 0xfaf5ea); soft(k, 1.54, 0.2, 1.9, 0, 0.4, 0, { r: 0.06, puff: 0.008, n: 8 }); blanket(k, 0xfbf6ec, 1.55, 0.5, -0.62, 0.945, 0.24, 1.7);
    cushion(k, 0xfffaf0, 0.66, 0.4, 0.17, -0.38, 0.61, -0.74, [-1.12, 0.04, 0], 1); cushion(k, 0xfffaf0, 0.66, 0.4, 0.17, 0.38, 0.61, -0.75, [-1.1, -0.05, 0], 2); cushion(k, 0xd9785a, 0.42, 0.4, 0.15, 0.02, 0.68, -0.6, [-0.85, 0.08, 0.05], 3, 0xf3e3c4);
    // a folded cover across the foot
    blanket(k, 0x5f9a8c, 1.6, 0.512, 0.2, 0.9, 0.2, 4.2, false, 0.016); cloth(k, 0xf0dcae); for (const z of [0.24, 0.29, 0.86]) k.box(1.54, 0.003, 0.016, 0, 0.532, z, { b: 0 }); blanket(k, 0xfdf8ee, 1.57, 0.51, -0.62, -0.4, 0.22, 2.4, false, 0.012);
  },
  nightstand(k) {
    wood(k, OAK); k.box(0.46, 0.03, 0.4, 0, 0.525, 0, { b: 0.01 }); for (const x of S) { k.box(0.022, 0.3, 0.36, x * 0.205, 0.36, 0, { b: 0.005, g: 'z' }); for (const z of S) leg(k, x * 0.18, z * 0.15, 0.22, 0.018, 0.011); } k.box(0.42, 0.022, 0.36, 0, 0.215, 0, { b: 0.005 }); k.box(0.4, 0.29, 0.012, 0, 0.36, -0.172, { b: 0 }); wood(k, 0xb98450).box(0.385, 0.13, 0.02, 0, 0.44, 0.172, { b: 0.007 }); knob(k, 0, 0.44, 0.194);
    k.mat(L.plain, 0x35566f, { weather: 0 }).box(0.2, 0.03, 0.26, -0.03, 0.242, 0.02, { b: 0.004, r: [0, 0.2, 0] }); k.mat(L.plain, 0xc9705a, { weather: 0 }).box(0.18, 0.025, 0.24, -0.02, 0.27, 0.02, { b: 0.004, r: [0, -0.15, 0] });
  },
  wardrobe(k) {
    wood(k, TEAK, 0.03); const W = 1.2, H = 1.88; for (const x of S) k.box(0.03, H, 0.52, x * (W / 2 - 0.015), 0.1 + H / 2, 0, { b: 0.008, g: 'y' }); k.box(W, 0.03, 0.52, 0, 0.115, 0, { b: 0.006 }); k.box(W - 0.05, H, 0.012, 0, 0.1 + H / 2, -0.25, { b: 0, g: 'y' }); k.box(W + 0.04, 0.035, 0.58, 0, 1.99, 0, { b: 0.012 }); k.box(W, 0.06, 0.54, 0, 1.945, 0, { b: 0.012 }); for (const x of S) for (const z of S) k.cyl([x * 0.54, 0.1, z * 0.21], [x * 0.55, 0, z * 0.22], 0.024, 0.015, 10);
    for (const s of S) {
      const x = s * 0.291, dw = 0.575; k.mat(L.wood, 0x8f5a34, { weather: 0, vary: 0.04, rough: 0.7 }); for (const q of S) k.box(0.062, 1.36, 0.024, x + q * (dw / 2 - 0.031), 1.22, 0.262, { b: 0.006, g: 'y' }); for (const y of [0.573, 1.22, 1.867]) k.box(dw - 0.12, 0.066, 0.024, x, y, 0.262, { b: 0.006 });
      // woven cane panels
      k.mat(L.wood, 0xdcb67c, { weather: 0, vary: 0.02 }); for (const y of [0.897, 1.543]) { k.box(dw - 0.12, 0.584, 0.006, x, y, 0.257, { b: 0 }); if (k.detail > 0.6) { k.mat(L.wood, 0xb98f58, { weather: 0, vary: 0.03 }); k.lean = true; for (let i = 1; i < 12; i++) k.box(0.006, 0.58, 0.004, x - (dw - 0.12) / 2 + (i * (dw - 0.12)) / 12, y, 0.261, { b: 0, g: 'y' }); for (let j = 1; j < 14; j++) k.box(dw - 0.12, 0.006, 0.004, x, y - 0.292 + (j * 0.584) / 14, 0.262, { b: 0 }); k.lean = false; k.mat(L.wood, 0xdcb67c, { weather: 0, vary: 0.02 }); } }
      k.mat(L.plain, BRASS, { metal: 0.85, rough: 0.6, weather: 0 }); k.tube([[-s * -0.03, 1.16, 0.274], [s * 0.03, 1.17, 0.297], [s * 0.03, 1.27, 0.297], [s * 0.03, 1.28, 0.274]], 0.006, 6); wood(k, 0x8f5a34).box(dw, 0.36, 0.024, x, 0.345, 0.262, { b: 0.008 }); knob(k, x, 0.36, 0.286);
    }
    k.mat(L.wood, 0xcfa468, { weather: 0, vary: 0.05 }); k.lathe([[0.001, 0], [0.17, 0], [0.19, 0.12], [0.19, 0.14], [0.17, 0.02], [0.001, 0.012]], 18, -0.3, 2.008, 0); // a basket kept on top would stick out of the plan, so it stays low
  },
  sofa(k) {
    wood(k, TEAK, 0.04); for (const x of S) for (const z of S) k.cyl([x * 0.82, 0.17, z * 0.32], [x * 0.85, 0, z * 0.35], 0.024, 0.014, 10); k.box(1.78, 0.06, 0.74, 0, 0.19, 0, { b: 0.012 }); const c = 0xc9785a, d = 0xbf6e52;
    for (const s of S) { cloth(k, d); soft(k, 0.2, 0.44, 0.82, s * 0.83, 0.42, 0, { r: 0.085, puff: 0.012, n: 9, f: creased(0.003, s) }); }
    cloth(k, d); soft(k, 1.5, 0.5, 0.2, 0, 0.5, -0.32, { r: 0.08, puff: 0.01, n: 10 });
    for (const s of S) { cloth(k, c); soft(k, 0.725, 0.17, 0.66, s * 0.365, 0.33, 0.08, { r: 0.055, puff: 0.022, n: 12, f: p => creased(0.005, s * 3)(p) }); cloth(k, c); soft(k, 0.71, 0.42, 0.18, s * 0.362, 0.6, -0.18, { r: 0.07, puff: 0.035, n: 12, rot: [-0.16, 0, 0], f: creased(0.005, s * 5) }); cloth(k, 0xa85a40); k.tube([[s * 0.725, 0.41, 0.4], [s * 0.36, 0.417, 0.418], [s * 0.01, 0.41, 0.4]], 0.005, 5); }
    cushion(k, 0x5f9a8c, 0.42, 0.42, 0.15, -0.56, 0.6, 0.03, [-0.28, 0.35, 0.08], 5, 0xf3e3c4); cushion(k, 0xf0dcae, 0.4, 0.4, 0.14, 0.55, 0.59, 0.03, [-0.3, -0.3, -0.1], 6);
    // a throw over one arm
    cloth(k, 0xf6ecd6); k.sheet(16, 30, (u, v) => { const t = v * 1.0 - 0.32, x = 0.83, R = 0.11, a = clamp(t / R, -1.57, 1.57), over = Math.abs(t) - R * 1.57, z = -0.05 + (u - 0.5) * 0.36 * (1 + 0.04 * Math.sin(v * 9)), y = 0.655; return over > 0 ? [x + Math.sign(t) * (R + 0.006 + 0.008 * Math.sin(u * 22 + 1)), y - 0.115 - over * 0.62, z] : [x + Math.sin(a) * (R + 0.006), y - 0.115 + Math.cos(a) * 0.115, z]; }, { two: true });
  },
  coffee(k) {
    wood(k, OAK); k.push(0, 0.4, 0, 0, -Math.PI / 2); const n = 28, e = 2.6, pts: P2[] = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, c = Math.cos(a), s = Math.sin(a); return [0.46 * Math.sign(c) * Math.abs(c) ** (2 / e), 0.26 * Math.sign(s) * Math.abs(s) ** (2 / e)]; }); k.push(0, 0, -0.026); k.poly(pts, 0.026, { b: 0.008 }); k.pop(); k.pop();
    for (const x of S) for (const z of S) leg(k, x * 0.33, z * 0.16, 0.375, 0.02, 0.011, 0.18); k.box(0.66, 0.03, 0.022, 0, 0.35, 0.15, { b: 0.006 }); k.box(0.66, 0.03, 0.022, 0, 0.35, -0.15, { b: 0.006 });
    k.mat(L.wood, 0xd9b27a, { weather: 0, vary: 0.05 }); k.lean = true; for (let i = -6; i <= 6; i++) k.box(0.02, 0.008, 0.3, i * 0.05, 0.2, 0, { b: 0 }); k.lean = false; for (const z of S) k.box(0.72, 0.016, 0.016, 0, 0.2, z * 0.15, { b: 0.004 });
    // tea for two on a tray
    wood(k, 0x5f3a22).box(0.36, 0.012, 0.24, -0.12, 0.406, 0.01, { b: 0.005 }); for (const z of S) k.box(0.36, 0.024, 0.01, -0.12, 0.416, 0.01 + z * 0.12, { b: 0.004 }); gloss(k, 0x3f7a8a).lathe([[0.001, 0], [0.036, 0], [0.056, 0.03], [0.05, 0.062], [0.024, 0.074], [0.026, 0.08], [0.008, 0.088], [0.009, 0.1], [0.001, 0.104]], 16, -0.2, 0.412, 0); k.tube([[-0.15, 0.44, 0], [-0.128, 0.452, 0], [-0.112, 0.48, 0]], t => 0.011 - t * 0.005, 6); k.tube([[-0.25, 0.468, 0], [-0.285, 0.462, 0], [-0.285, 0.43, 0], [-0.252, 0.424, 0]], 0.005, 5); for (const [x, z] of [[-0.05, 0.06], [-0.04, -0.05]]) gloss(k, 0x5a96a4).lathe([[0.001, 0.003], [0.014, 0], [0.026, 0.034], [0.024, 0.034], [0.013, 0.006], [0.001, 0.006]], 12, x, 0.412, z);
    k.mat(L.plain, 0xe0b04a, { weather: 0 }).box(0.2, 0.02, 0.14, 0.24, 0.41, 0, { b: 0.004, r: [0, 0.25, 0] });
  },
  shelf(k) {
    wood(k, OAK); const W = 0.92, D = 0.3, ys = [0.1, 0.52, 0.93, 1.34, 1.78]; for (const x of S) for (const z of S) k.box(0.035, 1.82, 0.035, x * (W / 2 - 0.018), 0.91, z * (D / 2 - 0.018), { b: 0.007 }); for (const y of ys) k.box(W - 0.03, 0.024, D - 0.01, 0, y, 0, { b: 0.006 }); k.beam([-W / 2 + 0.03, 0.12, -D / 2 + 0.01], [W / 2 - 0.03, 1.76, -D / 2 + 0.01], 0.02, 0.012); k.beam([W / 2 - 0.03, 0.12, -D / 2 + 0.01], [-W / 2 + 0.03, 1.76, -D / 2 + 0.01], 0.02, 0.012);
    books(k, -0.42, 0.06, 0.532, 0, 0.3, 3); books(k, -0.1, 0.42, 0.942, 0, 0.3, 8); books(k, -0.42, -0.08, 1.352, 0, 0.3, 15); vase(k, 0.26, 0.532, 0.01, 1.05, 0x3f7a8a); vase(k, 0.14, 1.352, 0, 0.7, 0xf2ead8); gloss(k, 0xd98a4a, 0.5).lathe([[0.001, 0], [0.05, 0], [0.09, 0.05], [0.1, 0.09], [0.092, 0.09], [0.08, 0.05], [0.001, 0.02]], 18, -0.28, 0.942, 0.01);
    k.mat(L.wood, 0xd0a468, { weather: 0, vary: 0.04 }); for (const x of S) { k.box(0.38, 0.24, 0.24, x * 0.21, 0.235, 0.005, { b: 0.02, top: [1.06, 1.05] }); k.mat(L.wood, 0xb58850, { weather: 0, vary: 0.05 }); for (let j = 0; j < 5; j++) k.box(0.392 + j * 0.004, 0.012, 0.252, x * 0.21, 0.14 + j * 0.045, 0.005, { b: 0.004 }); k.mat(L.wood, 0xd0a468, { weather: 0, vary: 0.04 }); }
    gloss(k, 0xf2ead8, 0.6).lathe([[0.001, 0], [0.05, 0], [0.065, 0.09], [0.058, 0.09], [0.001, 0.07]], 14, 0.33, 1.352, 0); for (let i = 0; i < 9; i++) leaf(k, [0.33, 1.44, 0], i * 2.4, 0.9 - (i % 3) * 0.35, 0.13 + (i % 2) * 0.04, 0.02, [0x4f8a3a, 0x6ba04a][i % 2], { n: 5, droop: 1.6 });
  },
  tv(k) {
    wood(k, TEAK, 0.03); k.box(1.46, 0.026, 0.42, 0, 0.462, 0, { b: 0.009 }); k.box(1.42, 0.024, 0.4, 0, 0.19, 0, { b: 0.006 }); for (const x of [-0.7, -0.24, 0.24, 0.7]) k.box(0.022, 0.27, 0.39, x, 0.325, 0, { b: 0.005, g: 'z' }); k.box(1.4, 0.27, 0.01, 0, 0.325, -0.19, { b: 0 }); for (const x of S) for (const z of S) k.cyl([x * 0.62, 0.18, z * 0.14], [x * 0.66, 0, z * 0.17], 0.02, 0.012, 10);
    for (const s of S) { k.mat(L.wood, 0xc99a62, { weather: 0, vary: 0.02 }); k.lean = true; for (let i = 0; i < 17; i++) k.box(0.018, 0.23, 0.014, s * 0.47 - 0.21 + i * 0.0262, 0.325, 0.194, { b: 0.004, g: 'y' }); k.lean = false; k.mat(L.wood, 0x5a3520, { weather: 0 }).box(0.45, 0.24, 0.008, s * 0.47, 0.325, 0.183, { b: 0 }); }
    k.mat(L.plain, 0x26241f, { weather: 0, rough: 0.6 }).box(0.36, 0.055, 0.22, 0, 0.23, 0.02, { b: 0.01 }); books(k, -0.2, 0.02, 0.202 + 0.055, 0.02, 0.0, 1);
    // the set, with an evening programme on
    k.mat(L.plain, 0x1b1c1d, { weather: 0, rough: 0.45, vary: 0 }); k.box(1.08, 0.64, 0.036, 0, 0.8, -0.05, { b: 0.012 }); k.box(0.3, 0.012, 0.18, 0, 0.481, -0.04, { b: 0.005 }); k.box(0.1, 0.05, 0.03, 0, 0.5, -0.06, { b: 0.006 }); const g = k.glowFn; k.glowFn = null; const n = 14, m = 9, x0 = -0.515, y0 = 0.512, w = 1.03, h = 0.58, s = k.n;
    k.mat(L.plain, 0xffffff, { weather: 0, vary: 0, rough: 0.25 }); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m, sun = Math.exp(-((u - 0.64) ** 2 * 26 + (v - 0.48) ** 2 * 60)), sky = v > 0.4; const c: V3 = sky ? [0.25 + 0.5 * (1 - v) + sun, 0.3 + 0.28 * (1 - v) + sun * 0.8, 0.5 + sun * 0.3] : [0.12 + sun, 0.26 + sun * 0.7 + 0.04 * Math.sin(i * 3 + j * 5), 0.34 + sun * 0.3]; k.setTint(c.map(q => Math.sqrt(Math.min(1, q) * 0.7)) as V3); k.glow = 0.34 + 0.3 * sun; k.v(x0 + u * w, y0 + v * h, -0.0315, 0, 0, 1, u, v); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = s + j * (n + 1) + i; k.quad(q, q + 1, q + n + 2, q + n + 1); } k.glowFn = g;
    vase(k, 0.62, 0.475, 0.02, 0.75, 0xd9785a); for (let i = 0; i < 6; i++) { const a = i * 1.05, q: V3 = [0.62 + Math.cos(a) * 0.05, 0.86 + (i % 3) * 0.03, 0.02 + Math.sin(a) * 0.05]; k.mat(L.plain, 0x7f8f4a, { weather: 0 }).tube([[0.62, 0.64, 0.02], [0.62 + Math.cos(a) * 0.02, 0.76, 0.02 + Math.sin(a) * 0.02], q], 0.0025, 4); k.mat(L.plain, 0xf0d9a8, { weather: 0 }).rock(0.013, 0.03, 0.013, q[0], q[1] + 0.02, q[2], { det: 1, rough: 0.1, sq: 0 }); }
    gloss(k, 0xf2ead8, 0.5).box(0.05, 0.02, 0.15, -0.6, 0.486, 0.08, { b: 0.006, r: [0, 0.4, 0] });
  },
  table(k) {
    wood(k, OAK, 0.04); for (let i = 0; i < 5; i++) k.box(1.24, 0.03, 0.15, 0, 0.735, -0.304 + i * 0.152, { b: 0.005 }); for (const z of S) k.box(1.06, 0.075, 0.022, 0, 0.68, z * 0.29, { b: 0.006 }); for (const x of S) { k.box(0.022, 0.075, 0.56, x * 0.53, 0.68, 0, { b: 0.006 }); for (const z of S) k.cyl([x * 0.52, 0.72, z * 0.28], [x * 0.56, 0, z * 0.32], 0.032, 0.018, 12); }
    // runner, bowls and fruit
    cloth(k, 0x5f9a8c); k.sheet(6, 26, (u, v) => { const t = (v - 0.5) * 1.02, o = Math.abs(t) - 0.375; return [(u - 0.5) * 0.34 + 0.0, 0.754 + (o > 0 ? -o + 0.006 * Math.sin(u * 14) : 0.001 * Math.sin(t * 40 + u * 9)), o > 0 ? Math.sign(t) * (0.385 + 0.008 * Math.sin(u * 12 + 2)) : t]; }, { two: true });
    gloss(k, 0xf2ead8, 0.4).lathe([[0.001, 0.006], [0.06, 0], [0.13, 0.05], [0.15, 0.08], [0.142, 0.08], [0.12, 0.05], [0.001, 0.016]], 22, 0, 0.756, 0); const F = [0xe8952e, 0xe8952e, 0xd94f2a, 0xf0b63a, 0x9ab84a, 0xe8952e]; F.forEach((c, i) => { const a = i * 1.1, r = i === 5 ? 0 : 0.066; k.mat(L.plain, c, { weather: 0, rough: 0.6 }).rock(0.038, 0.036, 0.038, Math.cos(a) * r, 0.812 + (i === 5 ? 0.036 : 0), Math.sin(a) * r, { det: 2, rough: 0.05, sq: 0 }); });
    for (const x of S) { gloss(k, 0x3f7a8a, 0.4).lathe([[0.001, 0.004], [0.032, 0], [0.062, 0.045], [0.058, 0.045], [0.03, 0.01], [0.001, 0.01]], 18, x * 0.42, 0.751, 0.1 * x); for (const q of S) wood(k, 0x5f3a22).cyl([x * 0.52 + q * 0.006, 0.755, -0.08 + 0.1 * x], [x * 0.52 + q * 0.004, 0.755, 0.14 + 0.1 * x], 0.0035, 0.0025, 5); }
  },
  chair(k) {
    wood(k, OAK, 0.04); for (const x of S) { k.tube([[x * 0.19, 0, -0.215], [x * 0.185, 0.44, -0.185], [x * 0.175, 0.86, -0.215]], t => 0.017 - t * 0.003, 10, true); k.cyl([x * 0.17, 0.43, 0.17], [x * 0.19, 0, 0.2], 0.018, 0.012, 10); k.cyl([x * 0.188, 0.2, -0.19], [x * 0.184, 0.2, 0.18], 0.009, 0.009, 8); } k.cyl([-0.186, 0.25, 0], [0.186, 0.25, 0], 0.009, 0.009, 8);
    k.push(0, 0.44, 0.0, 0, -Math.PI / 2); const pts: P2[] = [[-0.19, -0.21], [0.19, -0.21], [0.215, -0.17], [0.2, 0.16], [0.16, 0.19], [-0.16, 0.19], [-0.2, 0.16], [-0.215, -0.17]]; k.poly(pts, 0.026, { b: 0.008 }); k.pop();
    const rail = (y: number, h: number) => k.sheet(12, 3, (u, v) => { const s = u - 0.5; return [s * 0.36, y + (v - 0.5) * h * (1 - 0.25 * (2 * s) ** 4), -0.205 - 0.035 * (1 - (2 * s) ** 2) - (y - 0.7) * 0.06]; }, { two: true, thick: 0.016 }); rail(0.8, 0.1); rail(0.64, 0.05); cloth(k, 0x5f9a8c); soft(k, 0.36, 0.045, 0.34, 0, 0.482, 0.0, { r: 0.02, puff: 0.01, n: 8, f: creased(0.003, 1) });
  },
  stove(k) {
    wood(k, 0xb98450, 0.03); const W = 0.92, D = 0.56; k.mat(L.stone, 0xe9dcc4, { weather: 0, rough: 0.5, vary: 0.01 }).box(W, 0.04, D + 0.02, 0, 0.8, 0, { b: 0.008 }); wood(k, 0xb98450, 0.03); for (const x of [-W / 2 + 0.012, 0.03, W / 2 - 0.012]) k.box(0.024, 0.72, D - 0.02, x, 0.42, 0, { b: 0.005, g: 'y' }); k.box(W, 0.024, D - 0.02, 0, 0.075, 0, { b: 0.005 }); k.box(W, 0.72, 0.012, 0, 0.42, -D / 2 + 0.012, { b: 0 }); for (const x of S) for (const z of S) k.cyl([x * 0.4, 0.07, z * 0.22], [x * 0.4, 0, z * 0.22], 0.02, 0.015, 8);
    // one door, and the gas bottle in the open half
    k.mat(L.paint, 0x5f9a8c, { weather: 0, vary: 0.02 }).box(0.45, 0.67, 0.022, 0.24, 0.425, D / 2 - 0.002, { b: 0.008, g: 'y' }); k.box(0.34, 0.55, 0.01, 0.24, 0.425, D / 2 + 0.012, { b: 0.006, g: 'y' }); knob(k, 0.065, 0.5, D / 2 + 0.026); k.mat(L.paint, 0xd9402f, { weather: 0, rough: 0.6 }).lathe([[0.001, 0], [0.12, 0], [0.14, 0.03], [0.14, 0.3], [0.11, 0.37], [0.04, 0.395], [0.035, 0.42], [0.001, 0.42]], 20, -0.21, 0.09, 0.03); metal(k, 0x8f9694).lathe([[0.085, 0.4], [0.085, 0.47], [0.08, 0.47], [0.08, 0.4]], 16, -0.21, 0.09, 0.03); k.mat(L.plain, 0xe0823a, { weather: 0 }).tube([[-0.21, 0.54, 0.03], [-0.12, 0.62, -0.02], [-0.08, 0.7, -0.12], [-0.1, 0.8, -0.2]], 0.009, 7);
    // two burners
    gloss(k, 0x22252a, 0.25).box(0.68, 0.05, 0.38, -0.02, 0.85, 0, { b: 0.014 }); for (const s of S) { const x = -0.02 + s * 0.17; metal(k, 0x9aa09d).lathe([[0.001, 0], [0.085, 0], [0.09, 0.006], [0.03, 0.01], [0.001, 0.01]], 22, x, 0.875, -0.02); metal(k, 0xb98a4a).lathe([[0.001, 0.02], [0.035, 0.018], [0.036, 0], [0.026, 0]], 18, x, 0.882, -0.02); k.mat(L.metal, 0x2c2d2e, { weather: 0, metal: 0.6 }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.785; k.tube([[x + Math.cos(a) * 0.1, 0.876, -0.02 + Math.sin(a) * 0.1], [x + Math.cos(a) * 0.1, 0.908, -0.02 + Math.sin(a) * 0.1], [x + Math.cos(a) * 0.04, 0.91, -0.02 + Math.sin(a) * 0.04]], 0.005, 5, true); } metal(k, 0xd5d9d6).cyl([x, 0.85, 0.19], [x, 0.85, 0.212], 0.022, 0.02, 14); k.box(0.006, 0.03, 0.01, x, 0.85, 0.214, { b: 0.002 }); }
    // pot with a lid
    gloss(k, 0xe9dfca, 0.35).lathe([[0.001, 0], [0.085, 0], [0.1, 0.015], [0.104, 0.05], [0.106, 0.052], [0.001, 0.052]].map(([a, b]) => [a, b * 0.0 + b]) as P2[], 24, 0.15, 0.913 - 0.0, -0.02); k.mat(L.plain, 0x2f6b66, { weather: 0, rough: 0.35 }).lathe([[0.108, 0.05], [0.108, 0.056], [0.06, 0.07], [0.012, 0.074]], 24, 0.15, 0.905, -0.02);
  },
  fridge(k) {
    const c = 0x9cc9b8, W = 0.6, D = 0.54; gloss(k, c, 0.38); soft(k, W, 1.58, D, 0, 0.85, -0.05, { r: 0.05, n: 9 }); for (const [y, h] of [[1.36, 0.5], [0.59, 0.98]]) { gloss(k, c, 0.34); soft(k, W + 0.004, h, 0.075, 0, y, 0.255, { r: 0.034, puff: 0.012, n: 10 }); } k.mat(L.plain, 0x4a5a54, { weather: 0 }).box(W - 0.03, 1.52, 0.02, 0, 0.85, 0.215, { b: 0 });
    metal(k, 0xe3e6e2, 0.45); for (const [y0, y1] of [[1.2, 1.42], [0.78, 1.0]]) { k.tube([[-0.23, y0, 0.29], [-0.23, y0 + 0.015, 0.33], [-0.23, (y0 + y1) / 2, 0.337], [-0.23, y1 - 0.015, 0.33], [-0.23, y1, 0.29]], 0.011, 10); } k.box(0.16, 0.022, 0.006, 0.14, 1.5, 0.304, { b: 0.003 }); k.mat(L.plain, 0x2a2d2b, { weather: 0 }); for (const x of S) for (const z of S) k.cyl([x * 0.24, 0.07, z * 0.2 - 0.04], [x * 0.24, 0, z * 0.2 - 0.04], 0.022, 0.022, 10);
    [[0.1, 0.95, 0xd9402f], [0.17, 0.88, 0xf0b63a], [0.06, 0.83, 0x35566f]].forEach(([x, y, q]) => k.mat(L.plain, q, { weather: 0, rough: 0.5 }).box(0.035, 0.035, 0.008, x, y, 0.306, { b: 0.006, r: [0, 0, x * 3] })); k.mat(L.plain, 0xfdf6e4, { weather: 0 }).box(0.11, 0.14, 0.002, 0.12, 0.86 - 0.11, 0.3055, { b: 0, r: [0, 0, 0.06] });
    k.mat(L.wood, 0xcfa468, { weather: 0, vary: 0.05 }).lathe([[0.001, 0.008], [0.12, 0], [0.16, 0.1], [0.165, 0.1], [0.15, 0.09], [0.11, 0.012], [0.001, 0.012]], 20, 0.02, 1.64, -0.04); 
  },
  rug(k) {
    const W = 2, D = 1.4, C = [0xb5533c, 0xf0e0c0, 0x3f7a72, 0xe0b04a], y = 0.012; const flat = (pts: P2[], c: number, h: number) => { k.mat(L.plain, c, { weather: 0, rough: 1.5, vary: 0.02 }); const o = pts.map(p => k.v(p[0], h, p[1], 0, 1, 0, p[0], p[1])); for (let i = 1; i + 1 < o.length; i++) k.tri(o[0], o[i + 1], o[i]); }, rect = (a: number, b: number, c: number, h: number) => flat([[-a, -b], [a, -b], [a, b], [-a, b]], c, h);
    k.mat(L.plain, C[0], { weather: 0, rough: 1.5 }).box(W, 0.012, D, 0, 0.006, 0, { b: 0.004 }); const q = 0.0005; rect(0.93, 0.63, C[1], y + q); rect(0.9, 0.6, C[2], y + q * 2); rect(0.8, 0.5, C[1], y + q * 3); rect(0.78, 0.48, C[0], y + q * 4);
    for (let i = 0; i < 17; i++) for (const s of S) { const x = -0.8 + i * 0.1; flat([[x - 0.04, s * 0.55], [x, s * 0.55 - 0.035], [x + 0.04, s * 0.55], [x, s * 0.55 + 0.035]].slice(0) as P2[], C[3], y + q * 3); } for (let i = 0; i < 9; i++) for (const s of S) { const z = -0.4 + i * 0.1; flat([[s * 0.85 - 0.035, z], [s * 0.85, z - 0.04], [s * 0.85 + 0.035, z], [s * 0.85, z + 0.04]], C[3], y + q * 3); }
    for (const [x, r] of [[0, 0.4], [-0.52, 0.24], [0.52, 0.24]]) [[1, C[1]], [0.86, C[2]], [0.62, C[1]], [0.52, C[3]], [0.26, C[0]]].forEach(([t, c], j) => { const a = r * t; flat([[x - a, 0], [x - a * 0.35, -a * 0.4], [x, -a], [x + a * 0.35, -a * 0.4], [x + a, 0], [x + a * 0.35, a * 0.4], [x, a], [x - a * 0.35, a * 0.4]], c, y + q * (5 + j)); });
    k.mat(L.plain, 0xf6ead0, { weather: 0 }); if (k.detail > 0.6) for (let i = 0; i < 56; i++) for (const s of S) k.box(0.05, 0.004, 0.008, s * (W / 2 + 0.018), 0.004, -D / 2 + 0.02 + (i * (D - 0.04)) / 55, { b: 0, r: [0, (k.rnd() - 0.5) * 0.5, 0] });
  },
  lamp(k) {
    wood(k, OAK); for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + 0.5; k.cyl([Math.sin(a) * 0.025, 1.18, Math.cos(a) * 0.025], [Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19], 0.013, 0.01, 10); } k.lathe([[0.001, 1.16], [0.045, 1.16], [0.045, 1.19], [0.001, 1.19]], 14); k.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }).cyl([0, 1.18, 0], [0, 1.3, 0], 0.01, 0.01, 8);
    k.glowFn = (x, y) => 0.42 + 0.12 * Math.exp(-(((y - 1.36) / 0.12) ** 2)) + x * 0; k.mat(L.plain, 0xffe9c4, { weather: 0, vary: 0, rough: 1.3 }); const n = 40, r = (a: number, v: number) => (0.2 - 0.05 * v) * (1 + 0.012 * Math.cos(a * 20)); k.sheet(n * 2, 8, (u, v) => { const a = u * 6.2832; return [Math.sin(a) * r(a, v), 1.24 + v * 0.29, Math.cos(a) * r(a, v)]; }, { two: true }); k.glowFn = null; cloth(k, 0xc9785a); for (const [y, q] of [[1.24, 0.202], [1.53, 0.152]]) k.tube(Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * 6.283; return [Math.sin(a) * q, y, Math.cos(a) * q]; }), 0.006, 6);
    k.mat(L.plain, 0xffe6b4, { weather: 0, glow: 1, vary: 0 }).rock(0.032, 0.04, 0.032, 0, 1.34, 0, { det: 2, rough: 0, sq: 0 });
  },
  fan(k) {
    const c = 0x6fa8b8; gloss(k, c, 0.4).lathe([[0.001, 0], [0.2, 0], [0.205, 0.018], [0.17, 0.045], [0.05, 0.075], [0.03, 0.1], [0.001, 0.1]], 28); metal(k, 0xd5d9d6, 0.5).cyl([0, 0.09, 0], [0, 0.88, 0], 0.013, 0.013, 12); gloss(k, c, 0.4).lathe([[0.02, 0.58], [0.026, 0.6], [0.026, 0.66], [0.02, 0.68]], 14); k.push(0, 0.98, 0, 0, -0.1);
    gloss(k, c, 0.4); soft(k, 0.11, 0.11, 0.17, 0, 0, -0.085, { r: 0.05, n: 6 }); k.box(0.06, 0.12, 0.08, 0, -0.07, -0.07, { b: 0.012 }); metal(k, 0xd5d9d6, 0.5).cyl([0, 0.05, -0.1], [0, 0.085, -0.1], 0.008, 0.011, 8);
    // guard: wires bowed forward and back
    metal(k, 0xe6eae6, 0.5); const R = 0.205, z = 0.055, W = k.detail > 0.6 ? 36 : 18; for (const s of S) for (let i = 0; i < W; i++) { const a = (i / W) * 6.283; k.tube([0.1, 0.45, 0.85, 1].map((q): V3 => [Math.sin(a + (1 - q) * 0.5 * s) * R * q, Math.cos(a + (1 - q) * 0.5 * s) * R * q, z + s * 0.062 * (1 - q * q * q)]), 0.0016, 4); } const ring = (q: number, zz: number, t: number) => k.tube(Array.from({ length: 37 }, (_, i): V3 => { const a = (i / 36) * 6.283; return [Math.sin(a) * q, Math.cos(a) * q, zz]; }), t, 6); ring(R, z, 0.006); ring(R * 0.62, z + 0.05, 0.002); gloss(k, c, 0.4).push(0, 0, z + 0.06, 0, Math.PI / 2).lathe([[0.001, 0.012], [0.035, 0.008], [0.04, -0.004], [0.001, -0.004]], 18).pop();
    k.mat(L.plain, 0x9fd0d8, { weather: 0, rough: 0.35, vary: 0.02 }); for (let i = 0; i < 4; i++) k.push(0, 0, z, 0, 0, (i * Math.PI) / 2 + 0.3).sheet(7, 6, (u, v) => { const r = 0.03 + v * 0.155, w = (0.05 + 0.1 * Math.sin(Math.PI * Math.min(1, v * 0.85 + 0.12))) * (u - 0.5); return [w + 0.03 * v, r, w * 0.42]; }, { two: true }).pop(); k.rock(0.03, 0.03, 0.03, 0, 0, z, { det: 2, rough: 0, sq: 0 }); k.pop();
  },
  monstera(k) {
    k.mat(L.tile, 0xb5643c, { weather: 0 }).lathe([[0.001, 0], [0.12, 0], [0.165, 0.24], [0.17, 0.25], [0.185, 0.255], [0.185, 0.29], [0.165, 0.29], [0.16, 0.25], [0.001, 0.24]], 26); k.mat(L.dirt, 0x6a4a34, { weather: 0 }).lathe([[0.001, 0.262], [0.16, 0.255]], 16); const r = rng(9);
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + r() * 0.4, t = i / 13, h = 0.42 + 0.42 * t + r() * 0.06, q = 0.17 - 0.09 * t + r() * 0.03, p: V3 = [Math.sin(a) * q, h, Math.cos(a) * q]; k.mat(L.plain, 0x5f8a3f, { weather: 0, rough: 0.6 }).tube([[Math.sin(a) * 0.03, 0.25, Math.cos(a) * 0.03], [Math.sin(a) * q * 0.45, 0.25 + (h - 0.25) * 0.62, Math.cos(a) * q * 0.45], p], 0.006, 5); leaf(k, p, a, 0.35 - r() * 0.35 + t * 0.3, 0.2 + r() * 0.05, 0.1 + r() * 0.02, [0x2f6b34, 0x3c7d3a, 0x4f9140][i % 3], { cut: true, droop: 1.15, n: 22 }); }
  },
  snake(k) {
    gloss(k, 0xf2ead8, 0.5).lathe([[0.001, 0], [0.1, 0], [0.135, 0.06], [0.14, 0.17], [0.125, 0.21], [0.118, 0.21], [0.12, 0.18], [0.001, 0.175]], 24); k.mat(L.plain, 0x3f7a8a, { weather: 0 }); for (const y of [0.07, 0.15]) k.lathe([[0.139, y - 0.006], [0.1425, y], [0.139, y + 0.006]], 24); const r = rng(4);
    for (let i = 0; i < 17; i++) { const a = i * 2.4, q = 0.012 + 0.07 * Math.sqrt(i / 17), h = (0.66 - 0.32 * (i / 17)) * (0.85 + r() * 0.2), ln = 0.1 + q * 1.4, tw = r() * 2, x = Math.sin(a) * q, z = Math.cos(a) * q; for (const [w, c, o] of [[0.03, 0xc9c46a, 0], [0.0235, i % 2 ? 0x3f6b3a : 0x4f7d48, 0.0015]] as const) for (const s of o ? S : [1]) { k.mat(L.plain, c, { weather: 0, rough: 0.55, vary: 0.05 }); k.sheet(3, 9, (u, v) => { const e = (u - 0.5) * 2 * w * (1 - v ** 5) * (0.72 + 0.5 * Math.sin(v * 2.6)), b = a + tw * 0.4 + v * 0.5, d = 0.35 * w * (1 - (2 * u - 1) ** 2); return [x + Math.sin(a) * ln * v * v * h + Math.cos(b) * e + Math.sin(b) * (d + s * o), 0.17 + h * v, z + Math.cos(a) * ln * v * v * h - Math.sin(b) * e + Math.cos(b) * (d + s * o)]; }, o ? { flip: s < 0 } : { two: true }); } }
  },
  poster(k) {
    frame(k, 0.5, 0.7, 0.024, OAK); art(k, 0.44, 0.64, 0xf7eed8); const P = (pts: P2[], c: number, z: number) => paper(k, pts, c, z), leafy = (x: number, y: number, r: number, c: number) => { P(Array.from({ length: 20 }, (_, i): P2 => { const a = (i / 20) * 6.283; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.42]; }), c, 0.0045); }; P([[-0.2, -0.3], [0.2, -0.3], [0.2, -0.08], [-0.2, -0.08]], 0xa9cfc4, 0.004); P(Array.from({ length: 24 }, (_, i): P2 => { const a = (i / 24) * 6.283; return [0.07 + Math.cos(a) * 0.1, 0.17 + Math.sin(a) * 0.1]; }), 0xe8a04a, 0.004); leafy(-0.09, -0.16, 0.1, 0x3f7a5a); leafy(0.1, -0.21, 0.085, 0x5f9a6a); leafy(-0.05, -0.26, 0.07, 0x2f6b4a);
    for (const [x, y, s] of [[-0.02, 0.02, 1], [0.12, -0.08, 0.6]]) { k.mat(L.plain, 0x4f7d48, { weather: 0 }); P([[x - 0.004, y], [x + 0.004, y], [x + 0.012, -0.2], [x + 0.004, -0.2]], 0x4f7d48, 0.005); [[-1.1, 0xf0a8b0], [1.1, 0xf0a8b0], [-0.6, 0xe88a9a], [0.6, 0xe88a9a], [0, 0xd96a80]].forEach(([a, c], i) => { const ln = 0.115 * s, w = 0.032 * s, dx = Math.sin(a), dy = Math.cos(a); P([0, 0.25, 0.55, 0.8, 1, 0.8, 0.55, 0.25].map((t, j): P2 => { const q = Math.sin(t * Math.PI) ** 0.8 * w * (j < 4 ? 1 : -1); return [x + dx * ln * t + dy * q, y + dy * ln * t - dx * q]; }), c, 0.0055 + i * 0.0005); }); }
  },
  lacquer(k) {
    frame(k, 1.2, 0.62, 0.03, 0x4a2a1a); art(k, 1.12, 0.54, 0x2a1712, 0.3); const P = (pts: P2[], c: number, z: number, m = 0) => paper(k, pts, c, z, m, 0.35), hill = (x: number, y: number, w: number, h: number, c: number, z: number, s: number) => P([[x - w, -0.12 + y], ...Array.from({ length: 15 }, (_, i): P2 => { const t = i / 14; return [x - w + 2 * w * t, y - 0.12 + h * Math.sin(t * Math.PI) ** 0.7 * (1 + 0.16 * Math.sin(t * 13 + s))]; }), [x + w, -0.12 + y]], c, z);
    P([[-0.555, -0.12], [0.555, -0.12], [0.555, 0.265], [-0.555, 0.265]], 0xa8452a, 0.004); P(Array.from({ length: 28 }, (_, i): P2 => { const a = (i / 28) * 6.283; return [0.2 + Math.cos(a) * 0.085, 0.14 + Math.sin(a) * 0.085]; }), 0xe6b84a, 0.0045, 0.6); hill(-0.3, 0, 0.17, 0.27, 0x6a2a1e, 0.005, 1); hill(0.42, 0, 0.13, 0.22, 0x6a2a1e, 0.005, 4); hill(-0.42, 0, 0.12, 0.2, 0x3a1a14, 0.0055, 2); hill(-0.02, 0, 0.1, 0.13, 0x4a2018, 0.0055, 7);
    for (let i = 0; i < 9; i++) { const y = -0.15 - (i % 5) * 0.022, x = -0.45 + ((i * 0.37) % 0.9); P([[x, y], [x + 0.12, y - 0.002], [x + 0.12, y + 0.002], [x, y + 0.001]], 0xc9964a, 0.0045, 0.6); } P([[0.02, -0.17], [0.3, -0.17], [0.35, -0.135], [0.0, -0.14]], 0x1a0d0a, 0.0055); for (const [a, b, h] of [[0.09, 0.0, 0.25], [0.2, -0.01, 0.2]]) for (let j = 0; j < 4; j++) { const y0 = -0.13 + (j * h) / 4, y1 = y0 + h / 4 - 0.004, q = (t: number) => 0.075 * Math.sin(0.5 + t * 2.1); P([[a - q(j / 4) * 0.6, y0 + b], [a + q(j / 4), y0 + b], [a + q((j + 1) / 4), y1 + b], [a - q((j + 1) / 4) * 0.6, y1 + b]], j % 2 ? 0xe0a83a : 0xd0942e, 0.006, 0.6); }
  },
};
function frame(k: Kit, w: number, h: number, t: number, c: number) { wood(k, c, 0.02); for (const s of S) { k.box(w, t, 0.03, 0, s * (h / 2 - t / 2), 0, { b: 0.006 }); k.box(t, h - 2 * t, 0.03, s * (w / 2 - t / 2), 0, 0, { b: 0.006 }); } k.box(w - t, h - t, 0.008, 0, 0, -0.012, { b: 0 }); }
const art = (k: Kit, w: number, h: number, c: number, rough = 0.9) => paper(k, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], c, 0.0025, 0, rough);
function paper(k: Kit, p: P2[], c: number, z: number, metal = 0, rough = 0.9) { k.mat(L.plain, c, { weather: 0, vary: 0.02, rough, metal }); let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }); if (area < 0) p = [...p].reverse(); const m = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), o = p.map(q => k.v(q[0], q[1], z, 0, 0, 1, q[0], q[1])), e = k.v(m[0], m[1], z, 0, 0, 1, m[0], m[1]); o.forEach((q, i) => k.tri(e, q, o[(i + 1) % o.length])); }

/** Geometry of one piece, ready to be placed with its yaw. */
export function pieceGeometry(id: string, tier: number): THREE.BufferGeometry {
  const q = pieceOf(id)!, k = new Kit(() => 0, [0.5, 0.8, 1][tier], 41); k.aoFn = q.on === 'wall' ? null : (_, y) => 0.6 + 0.4 * Math.min(1, y / 0.35) ** 0.7; k.push(0, 0, 0, Math.PI); BUILD[id]?.(k); k.pop(); return k.build();
}
