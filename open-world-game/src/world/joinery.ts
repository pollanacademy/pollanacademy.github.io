/** Building parts shared by the cottage, the stations and the gazebo. */
import { Kit, hex, type V3 } from './kit.ts';
import { L } from './bake.ts';

export interface Hole { x0: number; y0: number; x1: number; y1: number }
const cuts = (a: number, b: number, at: number[], step: number) => {
  const s = [...new Set([a, b, ...at.filter(v => v > a && v < b)])].sort((p, q) => p - q), o = [s[0]];
  for (let i = 1; i < s.length; i++) { const n = Math.max(1, Math.round((s[i] - s[i - 1]) / step)); for (let j = 1; j <= n; j++) o.push(s[i - 1] + ((s[i] - s[i - 1]) * j) / n); }
  return o;
};
/** Flat wall in the XY plane facing +Z, split so vertex shading has something to work with. */
export function wall(k: Kit, x0: number, y0: number, x1: number, y1: number, holes: Hole[] = [], reveal = 0.16, step = 0.6, shade?: (x: number, y: number) => number) {
  const X = cuts(x0, x1, holes.flatMap(h => [h.x0, h.x1]), step), Y = cuts(y0, y1, holes.flatMap(h => [h.y0, h.y1]), step), s = k.n, w = X.length;
  for (const y of Y) for (const x of X) k.v(x, y, 0, 0, 0, 1, x, y, shade ? shade(x, y) : 1);
  for (let j = 0; j + 1 < Y.length; j++) for (let i = 0; i + 1 < w; i++) {
    const cx = (X[i] + X[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2;
    if (holes.some(h => cx > h.x0 && cx < h.x1 && cy > h.y0 && cy < h.y1)) continue;
    const a = s + j * w + i; k.quad(a, a + 1, a + w + 1, a + w);
  }
  if (reveal > 0) for (const h of holes) {
    const e: [number, number, number, number, number, number][] = [[h.x0, h.y0, h.x0, h.y1, 1, 0], [h.x1, h.y1, h.x1, h.y0, -1, 0], [h.x0, h.y1, h.x1, h.y1, 0, -1], [h.x1, h.y0, h.x0, h.y0, 0, 1]];
    for (const [ax, ay, bx, by, nx, ny] of e) {
      const t = nx ? ay : ax, q = nx ? by : bx;
      const a = k.v(ax, ay, 0, nx, ny, 0, t, 0, 0.8), b = k.v(bx, by, 0, nx, ny, 0, q, 0, 0.8), c = k.v(bx, by, -reveal, nx, ny, 0, q, reveal, 0.45), d = k.v(ax, ay, -reveal, nx, ny, 0, t, reveal, 0.45);
      k.quad(a, d, c, b);
    }
  }
}
/** Triangle (or trapezium) above a wall: half-width w at y0, apex at y1, optional hole. */
export function gable(k: Kit, cx: number, w: number, y0: number, y1: number, hole?: Hole) {
  const pts: [number, number][] = [[cx - w, y0], [cx + w, y0], [cx, y1]];
  k.poly(pts, 0.02, { b: 0, back: false, uv: 'local', holes: hole ? [[[hole.x0, hole.y0], [hole.x0, hole.y1], [hole.x1, hole.y1], [hole.x1, hole.y0]]] : [] });
  if (hole) wall(k, hole.x0, hole.y0, hole.x1, hole.y1, [hole], 0.16);
}

export interface WinOpts { lights?: number; rows?: number; frame?: number; curtain?: number; glow?: number; sill?: boolean; depth?: number; pot?: boolean; glazing?: boolean; stone?: number }
/** Casement window filling an opening w x h; origin bottom centre on the wall face, facing +Z. */
export function windowUnit(k: Kit, gl: Kit, w: number, h: number, o: WinOpts = {}) {
  const n = o.lights ?? 2, rows = o.rows ?? 3, fc = o.frame ?? 0xf1ece0, dz = -(o.depth ?? 0.1), F = 0.055;
  // room behind the glass
  const D = 0.7, W = w / 2 + 0.12, z0 = dz - 0.05, z1 = dz - D, y0 = -0.1, y1 = h + 0.1;
  k.mat(L.plain, 0x4a3d30, { glow: (o.glow ?? 0.1) * 0.6, weather: 0, vary: 0 });
  const q = (a: V3, b: V3, c: V3, d: V3, nn: V3, ao: number) => k.quad(k.v(...a, ...nn, 0, 0, ao), k.v(...b, ...nn, 1, 0, ao), k.v(...c, ...nn, 1, 1, ao), k.v(...d, ...nn, 0, 1, ao));
  q([-W, y0, z1], [W, y0, z1], [W, y1, z1], [-W, y1, z1], [0, 0, 1], 0.35);
  k.mat(L.plain, 0x3d3126, { glow: (o.glow ?? 0.1) * 0.6, weather: 0, vary: 0 });
  q([-W, y0, z0], [-W, y0, z1], [-W, y1, z1], [-W, y1, z0], [1, 0, 0], 0.3); q([W, y0, z1], [W, y0, z0], [W, y1, z0], [W, y1, z1], [-1, 0, 0], 0.3);
  q([-W, y0, z0], [W, y0, z0], [W, y0, z1], [-W, y0, z1], [0, 1, 0], 0.4); q([-W, y1, z1], [W, y1, z1], [W, y1, z0], [-W, y1, z0], [0, -1, 0], 0.3);
  // curtains with folds
  if (o.curtain) {
    k.mat(L.plain, o.curtain, { weather: 0, vary: 0.02, glow: 0.05 }); k.ao = 0.7;
    for (const s of [-1, 1]) k.sheet(k.detail > 0.9 ? 18 : k.detail > 0.6 ? 12 : 6, k.detail > 0.6 ? 3 : 2, (u, v) => { const tie = 1 - 0.45 * Math.sin(Math.min(1, v * 1.5) * Math.PI) * 0.6, ww = w * 0.27 * tie; const x = s * (w / 2 - 0.02) - s * u * ww; return [x, h - v * h, dz - 0.10 + Math.sin(u * 26) * 0.014 * (0.5 + v)]; }, { flip: s > 0 });
    k.sheet(k.detail > 0.6 ? 26 : 8, 1, (u, v) => [(u - 0.5) * w, h - v * h * 0.15, dz - 0.085 + Math.sin(u * 60) * 0.01], { flip: true }); k.ao = 1;
  }
  if (o.pot) {
    k.mat(L.plain, 0xa65a36, { weather: 0 }).lathe([[0.001, 0], [0.045, 0], [0.06, 0.09], [0.066, 0.09], [0.066, 0.11], [0.05, 0.11], [0.05, 0.1], [0.001, 0.1]], 12, w * 0.17, 0.03, dz - 0.1);
    k.mat(L.leafy, 0xffffff, { weather: 0 }).rock(0.09, 0.1, 0.07, w * 0.17, 0.22, dz - 0.1, { det: 2, rough: 0.6 });
    k.mat(L.plain, 0x4e7f9a, { weather: 0, rough: 0.4 }).lathe([[0.001, 0], [0.04, 0], [0.05, 0.06], [0.03, 0.13], [0.018, 0.15], [0.022, 0.17], [0.001, 0.17]], 12, -w * 0.12, 0.03, dz - 0.12);
  }
  // outer frame, mullions, casements, glazing bars
  k.mat(L.paint, fc, { weather: 2, vary: 0.02 });
  const zf = dz + 0.02;
  k.box(w, F, 0.09, 0, h - F / 2, zf); k.box(w, F, 0.1, 0, F / 2, zf + 0.005); for (const s of [-1, 1]) k.box(F, h, 0.09, s * (w / 2 - F / 2), h / 2, zf);
  const lw = (w - F * (n + 1)) / n;
  for (let i = 0; i < n; i++) {
    const cx = -w / 2 + F + lw / 2 + i * (lw + F), cy = h / 2, ih = h - F * 2, c = 0.038;
    if (i) k.box(F, h - F, 0.08, cx - lw / 2 - F / 2, h / 2, zf);
    k.box(lw, c, 0.05, cx, F + c / 2, zf - 0.01, { b: 0.008 }); k.box(lw, c, 0.05, cx, h - F - c / 2, zf - 0.01, { b: 0.008 });
    for (const s of [-1, 1]) k.box(c, ih, 0.05, cx + s * (lw / 2 - c / 2), cy, zf - 0.01, { b: 0.008 });
    for (let r = 1; r < rows; r++) k.box(lw - c, 0.02, 0.026, cx, F + (ih * r) / rows, zf - 0.012, { b: 0.006 });
    if (lw > 0.42) k.box(0.02, ih - c, 0.026, cx, cy, zf - 0.013, { b: 0.006 });
    const g = [cx - lw / 2, cx + lw / 2]; gl.m.copy(k.m);
    gl.quad(gl.v(g[0], F, zf - 0.02, 0, 0, 1, 0, 0), gl.v(g[1], F, zf - 0.02, 0, 0, 1, 1, 0), gl.v(g[1], h - F, zf - 0.02, 0, 0, 1, 1, 1), gl.v(g[0], h - F, zf - 0.02, 0, 0, 1, 0, 1));
    k.mat(L.metal, 0x2b2a28, { metal: 0.6, weather: 1 }).box(0.018, 0.09, 0.018, cx + (i ? -1 : 1) * (lw / 2 - c / 2), h * 0.45, zf + 0.026, { b: 0.004 }); k.mat(L.paint, fc, { weather: 2, vary: 0.02 });
  }
  if (o.sill !== false) k.mat(L.stone, o.stone ?? 0xf2e9d8, { weather: 5 }).box(w + 0.18, 0.075, 0.26, 0, -0.037, 0.0, { b: 0.012 });
}

/** Plank shutter with battens, strap hinges and a cut-out heart. Origin bottom centre. */
export function shutter(k: Kit, w: number, h: number, color: number, side: number) {
  k.mat(L.paint, color, { weather: 2, vary: 0.05 });
  const n = 4; for (let i = 0; i < n; i++) k.box(w / n - 0.004, h, 0.026, -w / 2 + (i + 0.5) * (w / n), h / 2, 0.02, { b: 0.005 });
  for (const y of [0.16, 0.84]) k.box(w - 0.03, 0.075, 0.02, 0, h * y, 0.043, { b: 0.006 });
  k.beam([side * (w / 2 - 0.05), h * 0.2, 0.043], [-side * (w / 2 - 0.05), h * 0.8, 0.043], 0.02, 0.06, { b: 0.005 });
  const heart: [number, number][] = []; for (let i = 0; i < 18; i++) { const t = -(i / 18) * 6.283; heart.push([0.0033 * 16 * Math.sin(t) ** 3, 0.0033 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); }
  k.mat(L.plain, 0x16150f, { weather: 0 }).push(0, h * 0.66, 0.0345 + 0.012); k.poly(heart.reverse(), 0.004, { b: 0, back: false }); k.pop();
  k.mat(L.metal, 0x24231f, { metal: 0.5, weather: 1 });
  for (const y of [0.16, 0.84]) k.box(w * 0.75, 0.026, 0.006, side * w * 0.11, h * y, 0.057, { b: 0.002 });
}

/** Alternating long and short brick blocks up a corner or beside an opening. Origin at the edge; `dir` = which way the blocks run. */
export function quoins(k: Kit, x: number, y0: number, y1: number, dir: number, d = 0.03, long = 0.34, short = 0.225, z = 0) {
  let i = 0; for (let y = y0; y < y1 - 0.01; y += 0.225, i++) { const h = Math.min(0.225, y1 - y), w = i % 2 ? long : short; k.fresh1(); wallBox(k, x + (dir * w) / 2, y + h / 2, z, w, h, d); }
}
/** Box whose texture lines up with the wall behind it. */
export function wallBox(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number) {
  k.push(x, y, z); const s = k.n; k.box(w, h, d, 0, 0, 0, { g: 'x', uv: 'local', b: 0.004 }); k.shiftUV(s, x, y); k.pop();
}

export interface RoofOpts { keep?: (p: V3) => boolean; w?: number; ex?: number; colors?: number[]; moss?: number; under?: number }
const CLAY = [0xb5623c, 0xa95535, 0xc07048, 0x9a4a30, 0x8c4a35, 0xb86a45, 0xa8694c, 0x7e4433, 0xc27d55];
/** Hand-made plain tiles laid course by course. O = bottom left, U along the eave, V up the slope. */
export function tiledSlope(k: Kit, O: V3, U: V3, V: V3, W: number, len: number, o: RoofOpts = {}) {
  const big = k.detail < 0.6 ? 1.7 : k.detail < 0.9 ? 1.25 : 1, w = (o.w ?? 0.185) * big, ex = (o.ex ?? 0.215) * big, N: V3 = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
  const P = (u: number, v: number, n: number): V3 => [O[0] + U[0] * u + V[0] * v + N[0] * n, O[1] + U[1] * u + V[1] * v + N[1] * n, O[2] + U[2] * u + V[2] * v + N[2] * n];
  const cols = (o.colors ?? CLAY).map(hex), rows = Math.ceil(len / ex), rnd = k.rnd, L3 = ex * 1.5;
  // battens and felt: anything seen between tiles is dark
  k.mat(L.plain, 0x2a211b, { weather: 0, vary: 0 });
  const felt = o.keep ? 0.4 : 1.6, nu = Math.max(1, Math.round(W / felt)), nv = Math.max(1, Math.round(len / felt));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u0 = (W * i) / nu, u1 = (W * (i + 1)) / nu, v0 = (len * j) / nv, v1 = (len * (j + 1)) / nv; if (o.keep && ![P(u0, v0, 0), P(u1, v0, 0), P(u0, v1, 0), P(u1, v1, 0)].some(o.keep)) continue;
    k.quad(k.v(...P(u0, v0, -0.004), ...N, 0, 0), k.v(...P(u1, v0, -0.004), ...N, 1, 0), k.v(...P(u1, v1, -0.004), ...N, 1, 1), k.v(...P(u0, v1, -0.004), ...N, 0, 1));
  }
  k.mat(L.tile, 0xffffff, { weather: o.moss ?? 4 });
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? w / 2 : 0, cnt = Math.ceil((W + off) / w);
    for (let c = 0; c < cnt; c++) {
      let u0 = c * w - off + 0.0025, u1 = u0 + w - 0.005; u0 = Math.max(0, u0); u1 = Math.min(W, u1); if (u1 - u0 < 0.03) continue;
      const um = (u0 + u1) / 2, v = r * ex; if (o.keep && !o.keep(P(um, v + ex * 0.5, 0))) continue;
      const a = rnd(), kC = cols[Math.floor(rnd() * cols.length)], q = 0.86 + 0.26 * a; k.setTint([kC[0] * q, kC[1] * q, kC[2] * q]);
      const dv = -0.03 + (rnd() - 0.5) * 0.014, tw = (rnd() - 0.5) * 0.007, lift = 0.030 + rnd() * 0.007, v0 = v + dv, v1 = Math.min(len + 0.02, v + L3), cam = 0.007, th = 0.017, up = 0.007, ju = rnd() * 9, jv = rnd() * 9;
      const nl: V3 = [N[0] - U[0] * 0.16, N[1] - U[1] * 0.16, N[2] - U[2] * 0.16], nr: V3 = [N[0] + U[0] * 0.16, N[1] + U[1] * 0.16, N[2] + U[2] * 0.16];
      if (k.far || k.detail < 0.9) { // phones: one flat tile, with its thick front edge where it can be told
        if (!k.far && (r === 0 || k.detail > 0.6)) { const f: V3 = [-V[0], -V[1], -V[2]]; k.quad(k.v(...P(u0, v0, lift + tw - th), ...f, ju, jv + th, 0.6), k.v(...P(u1, v0, lift - tw - th), ...f, ju + w, jv + th, 0.6), k.v(...P(u1, v0 + tw, lift - tw), ...f, ju + w, jv), k.v(...P(u0, v0 - tw, lift + tw), ...f, ju, jv)); }
        k.quad(k.v(...P(u0, v0 - tw, lift + tw), ...nl, ju, jv), k.v(...P(u1, v0 + tw, lift - tw), ...nr, ju + w, jv), k.v(...P(u1, v1, up), ...nr, ju + w, jv + L3, 0.6), k.v(...P(u0, v1, up), ...nl, ju, jv + L3, 0.6)); continue; }
      const A = k.v(...P(u0, v0 - tw, lift + tw), ...nl, ju, jv), B = k.v(...P(um, v0, lift + cam), ...N, ju + w / 2, jv), C = k.v(...P(u1, v0 + tw, lift - tw), ...nr, ju + w, jv);
      const D = k.v(...P(u0, v1, up), ...nl, ju, jv + L3, 0.6), E = k.v(...P(um, v1, up + cam), ...N, ju + w / 2, jv + L3, 0.6), F = k.v(...P(u1, v1, up), ...nr, ju + w, jv + L3, 0.6);
      k.quad(A, B, E, D); k.quad(B, C, F, E);
      const f: V3 = [-V[0], -V[1], -V[2]];
      const a1 = k.v(...P(u0, v0 - tw, lift + tw), ...f, ju, jv), b1 = k.v(...P(um, v0, lift + cam), ...f, ju + w / 2, jv), c1 = k.v(...P(u1, v0 + tw, lift - tw), ...f, ju + w, jv), a2 = k.v(...P(u0, v0, lift + tw - th), ...f, ju, jv + th, 0.6), c2 = k.v(...P(u1, v0, lift - tw - th), ...f, ju + w, jv + th, 0.6);
      k.quad(a2, c2, b1, a1); k.tri(c2, c1, b1);
    }
  }
}
/** Half-round ridge tiles bedded in mortar from a to b. */
export function ridge(k: Kit, a: V3, b: V3, r = 0.13) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(len / 0.42)), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (b[2] - a[2]) / len], s: V3 = [-d[2], 0, d[0]];
  for (let i = 0; i < n; i++) {
    const t0 = (len * i) / n - 0.02, t1 = (len * (i + 1)) / n, c = CLAY[Math.floor(k.rnd() * CLAY.length)], j = k.rnd() * 0.012, R = r + (k.rnd() - 0.5) * 0.008;
    k.mat(L.tile, c, { weather: 6 }).sheet(k.detail > 0.9 ? 8 : 5, 1, (u, v) => { const an = Math.PI * (u * 1.24 - 0.12), t = t0 + (t1 - t0) * v, rr = R * (v < 0.5 ? 1.06 : 0.97); const h = Math.sin(an) * rr + j, q = Math.cos(an) * rr; return [a[0] + d[0] * t + s[0] * q, a[1] + d[1] * t + h - r * 0.35, a[2] + d[2] * t + s[2] * q]; }, { flip: false, two: true });
  }
  k.mat(L.plaster, 0xb9ad98, { weather: 5 }).beam([a[0], a[1] - 0.03, a[2]], [b[0], b[1] - 0.03, b[2]], r * 1.75, 0.07, { b: 0 }); k.cyl([a[0] + d[0] * 0.0, a[1] - r * 0.3, a[2] + d[2] * 0.0], [b[0], b[1] - r * 0.3, b[2]], r * 0.93, r * 0.93, 12);
}
/** Half-round gutter from a to b on brackets. */
export function gutter(k: Kit, a: V3, b: V3, out: V3, color = 0x3a3a36) {
  const r = 0.06, n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.9);
  k.mat(L.metal, color, { metal: 0.35, weather: 2 }).sheet(6, 4, (u, v) => { const an = Math.PI * (1 + u), c = Math.cos(an) * r, s = Math.sin(an) * r; return [a[0] + (b[0] - a[0]) * v + out[0] * -c, a[1] + (b[1] - a[1]) * v + s, a[2] + (b[2] - a[2]) * v + out[2] * -c]; }, { two: true });
  for (let i = 0; i <= n; i++) { const t = (i + 0.5) / (n + 1), p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] - r - 0.004, a[2] + (b[2] - a[2]) * t]; k.box(out[0] ? 0.15 : 0.02, 0.012, out[2] ? 0.15 : 0.02, p[0] - out[0] * 0.01, p[1], p[2] - out[2] * 0.01, { b: 0.002 }); }
}
/** Boarded underside where a gabled roof runs past its wall, ridge along Z from z0 to z1. */
export function verge(k: Kit, cx: number, half: number, yTop: number, t: number, z0: number, z1: number) {
  k.mat(L.wood, 0xc9b592, { weather: 1 }); const ao = k.ao; k.ao = 0.55;
  for (const s of [-1, 1]) k.sheet(1, 5, (u, v) => [cx + s * half * v, yTop - half * v * t, z0 + (z1 - z0) * u], { two: true });
  k.ao = ao;
}
export function lantern(k: Kit, x: number, y: number, z: number, s = 1) {
  k.push(x, y, z, 0, 0, 0, s); k.mat(L.metal, 0x23221f, { metal: 0.6, weather: 1 });
  k.box(0.13, 0.014, 0.13, 0, 0, 0); k.box(0.15, 0.012, 0.15, 0, 0.215, 0); k.box(0.12, 0.06, 0.12, 0, 0.25, 0, { top: [0.25, 0.25] }); k.cyl([0, 0.27, 0], [0, 0.31, 0], 0.014, 0.01, 8);
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.012, 0.2, 0.012, a * 0.056, 0.107, b * 0.056, { b: 0 });
  k.mat(L.plain, 0xffd9a0, { glow: 0.72, weather: 0, vary: 0 }).box(0.092, 0.185, 0.092, 0, 0.107, 0, { b: 0.02 }); k.pop();
}
