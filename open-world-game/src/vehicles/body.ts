/** Bodywork: smooth panels stretched over a net of control points, the way real car surfaces are drawn. */
import type { Kit, V3 } from '../world/kit.ts';

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Smooth curve through every point; `sharp` lists points where it may turn a corner. */
export function spline(p: V3[], t: number, sharp: readonly number[] = [], ghost?: V3): V3 {
  const n = p.length; if (n === 1) return p[0];
  const i = Math.min(n - 2, Math.max(0, Math.floor(t))), u = t - i, a = p[i], b = p[i + 1];
  const h = (x: V3, y: V3) => Math.sqrt(Math.hypot(...sub(x, y))) + 1e-6, d = h(a, b);
  const tan = (k: number, end: boolean): V3 => {
    const q = p[k], lo = k > 0 ? p[k - 1] : ghost, hi = p[k + 1], chord = sub(b, a);
    if (sharp.includes(k) || !lo || !hi) return chord;
    const h0 = h(lo, q), h1 = h(q, hi), v: V3 = [0, 0, 0];
    for (let c = 0; c < 3; c++) v[c] = (((q[c] - lo[c]) / h0) * h1 + ((hi[c] - q[c]) / h1) * h0) / (h0 + h1) * d;
    void end; return v;
  };
  const m0 = tan(i, false), m1 = tan(i + 1, true), u2 = u * u, u3 = u2 * u, r: V3 = [0, 0, 0];
  for (let c = 0; c < 3; c++) r[c] = (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * m0[c] + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * m1[c];
  return r;
}
/** Values along 0..1 through knots [t, a, b, ...]. */
export function track(knots: number[][]): (t: number) => number[] {
  const P = knots.map(k => k.slice(1)); return t => {
    let i = 0; while (i < knots.length - 2 && t > knots[i + 1][0]) i++;
    const h = knots[i + 1][0] - knots[i][0], u = Math.min(1, Math.max(0, (t - knots[i][0]) / h));
    return P[i].map((a, c) => {
      const b = P[i + 1][c], s = (j: number) => (j <= 0 || j >= knots.length - 1 ? (b - a) / h : (P[j + 1][c] - P[j - 1][c]) / (knots[j + 1][0] - knots[j - 1][0]));
      const m0 = s(i) * h, m1 = s(i + 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b + (u3 - u2) * m1;
    });
  };
}

export interface NetOpts {
  /** Rows where the surface folds. */ fold?: number[];
  /** Columns where a row turns a corner: [column, last row it applies to]. */ corner?: [number, number][];
  /** Subdivisions per cell. */ rs?: number; cs?: number;
  /** Both sides of the vehicle, or one: the net itself is drawn for +x. */ side?: 'both' | 'r' | 'l';
  cell?: (row: number, col: number) => boolean;
  /** Push out along the surface normal. */ off?: number;
  /** Row 0 lies on the middle line, so both halves must meet without a seam. */ middle?: boolean;
  flip?: boolean;
}
export class Net {
  P: V3[][]; o: NetOpts; private ghost: V3[] | undefined;
  /** Rows and columns of the net, less one. */
  R: number; C: number;
  private fn?: (r: number, c: number) => V3; private nfn?: (r: number, c: number, lo: number, hi: number) => V3;
  constructor(P: V3[][], o: NetOpts = {}) { this.P = P; this.o = o; this.R = P.length - 1; this.C = P.length ? P[0].length - 1 : 0; if (o.middle) this.ghost = P[1].map(p => [-p[0], p[1], p[2]]); }
  /** A surface given by a formula instead of points. */
  static from(R: number, C: number, fn: (r: number, c: number) => V3, nfn: (r: number, c: number, lo: number, hi: number) => V3, o: NetOpts = {}) { const n = new Net([], o); n.R = R; n.C = C; n.fn = fn; n.nfn = nfn; return n; }
  /** Any spot on the surface. Row and column may be fractions. */
  at(r: number, c: number): V3 {
    if (this.fn) return this.fn(r, c);
    const { fold = [], corner = [] } = this.o, rows = this.P.map((row, i) => spline(row, c, corner.filter(k => i <= k[1]).map(k => k[0])));
    let g: V3 | undefined; if (this.ghost) { const q = rows[1]; g = [-q[0], q[1], q[2]]; }
    return spline(rows, r, fold, g);
  }
  normal(r: number, c: number, lo = 0, hi = this.R): V3 {
    if (this.nfn) return this.nfn(r, c, lo, hi);
    const e = 0.04, C = this.C, a = this.at(Math.max(lo, r - e), c), b = this.at(Math.min(hi, r + e), c), p = this.at(r, Math.max(0, c - e)), q = this.at(r, Math.min(C, c + e));
    let n = unit(cross(sub(b, a), sub(q, p))); if (this.o.flip) n = [-n[0], -n[1], -n[2]];
    if (this.ghost && r < 1e-4) n = unit([0, n[1], n[2]]); return n;
  }
  draw(k: Kit, over: NetOpts = {}): this {
    const o = { ...this.o, ...over }, R = this.R + 1, C = this.C + 1, d = k.detail < 0.6 ? 0.5 : k.detail < 0.95 ? 0.75 : 1;
    const rs = Math.max(1, Math.round((o.rs ?? 4) * d)), cs = Math.max(1, Math.round((o.cs ?? 4) * d)), cuts = [0, ...(o.fold ?? []).filter(f => f > 0 && f < R - 1), R - 1];
    for (let b = 0; b + 1 < cuts.length; b++) {
      const r0 = cuts[b], r1 = cuts[b + 1], nr = (r1 - r0) * rs, nc = (C - 1) * cs, pts: (V3 | null)[] = [], nor: V3[] = [];
      const used = (i: number, j: number) => { for (const a of [i - 1, i]) for (const q of [j - 1, j]) if (a >= 0 && a < nr && q >= 0 && q < nc && (!o.cell || o.cell(r0 + Math.floor(a / rs), Math.floor(q / cs)))) return true; return false; };
      for (let i = 0; i <= nr; i++) for (let j = 0; j <= nc; j++) {
        if (!used(i, j)) { pts.push(null); nor.push([0, 0, 0]); continue; }
        const r = r0 + i / rs, c = j / cs, n = this.normal(r, c, r0, r1); let p = this.at(r, c); if (o.off) p = add(p, n, o.off); pts.push(p); nor.push(n);
      }
      for (const s of o.side === 'r' ? [1] : o.side === 'l' ? [-1] : [1, -1]) {
        k.fresh1(); const id = pts.map((p, i) => (p ? k.v(p[0] * s, p[1], p[2], nor[i][0] * s, nor[i][1], nor[i][2], p[2], p[1]) : -1)), w = nc + 1;
        for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
          if (o.cell && !o.cell(r0 + Math.floor(i / rs), Math.floor(j / cs))) continue;
          const a = i * w + j, q = [id[a], id[a + 1], id[a + w + 1], id[a + w]]; if ((s < 0) !== !!o.flip) k.quad(q[0], q[1], q[2], q[3]); else k.quad(q[0], q[3], q[2], q[1]);
        }
      }
    }
    return this;
  }
  /** A four-sided piece laid on the surface: corners as [row, col], clockwise from the top front. `bow` rounds nothing, it only lifts the middle. */
  patch(k: Kit, q: [number, number][], off = 0.002, n: [number, number] = [8, 4], side: 'both' | 'r' | 'l' = 'both', bow = 0, uv: [number, number, number, number] = [0, 0, 1, 1]): this {
    const [a, b, c, d] = q, nu = n[0], nv = n[1];
    for (const s of side === 'r' ? [1] : side === 'l' ? [-1] : [1, -1]) {
      k.fresh1(); const id: number[] = [];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv, r = lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), w = lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), v), N = this.normal(r, w), p = add(this.at(r, w), N, off + bow * 16 * u * (1 - u) * v * (1 - v));
        id.push(k.v(p[0] * s, p[1], p[2], N[0] * s, N[1], N[2], lerp(uv[0], uv[2], u), lerp(uv[1], uv[3], v)));
      }
      const flat = (i: number, j: number) => id[j * (nu + 1) + i];
      // which way round depends on how the corners were given, so look at the first cell
      const P0 = this.at(...a), P1 = this.at(...b), P2 = this.at(...d), N = this.normal(...a), up = cross(sub(P1, P0), sub(P2, P0)), good = up[0] * N[0] + up[1] * N[1] + up[2] * N[2] > 0;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const w = [flat(i, j), flat(i + 1, j), flat(i + 1, j + 1), flat(i, j + 1)]; if ((s > 0) === good) k.quad(w[0], w[1], w[2], w[3]); else k.quad(w[0], w[3], w[2], w[1]); }
    }
    return this;
  }
  /** A thin strip lying on the surface along a path of [row, col], for panel gaps, trim and light lines. */
  strip(k: Kit, path: [number, number][], width: number, off = 0.0015, side: 'both' | 'r' | 'l' = 'both', per = 8): this {
    const P: V3[] = [], N: V3[] = []; const n = (path.length - 1) * per;
    for (let i = 0; i <= n; i++) { const t = i / per, a = Math.min(path.length - 2, Math.floor(t)), u = t - a, r = lerp(path[a][0], path[a + 1][0], u), c = lerp(path[a][1], path[a + 1][1], u), nn = this.normal(r, c); N.push(nn); P.push(add(this.at(r, c), nn, off)); }
    ribbon(k, P, N, width, side); return this;
  }
}
/** Flat ribbon through points with given normals. */
export function ribbon(k: Kit, P: V3[], N: V3[], width: number | ((t: number) => number), side: 'both' | 'r' | 'l' = 'r') {
  const n = P.length - 1, W = typeof width === 'number' ? () => width : width;
  for (const s of side === 'r' ? [1] : side === 'l' ? [-1] : [1, -1]) {
    k.fresh1(); const id: number[] = [];
    for (let i = 0; i <= n; i++) {
      const t = unit(sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), b = unit(cross(N[i], t)), w = W(i / n) / 2;
      for (const q of [-1, 1]) { const p = add(P[i], b, q * w); id.push(k.v(p[0] * s, p[1], p[2], N[i][0] * s, N[i][1], N[i][2], i, q)); }
    }
    for (let i = 0; i < n; i++) { const a = i * 2; if (s > 0) k.quad(id[a], id[a + 2], id[a + 3], id[a + 1]); else k.quad(id[a], id[a + 1], id[a + 3], id[a + 2]); }
  }
}
