/** Car bodies the way they are really modelled: a coarse cage of measured points, rounded by subdivision, then cut along outlines drawn in side, front or top view. */
import * as THREE from 'three';
import type { Kit, V3 } from '../world/kit.ts';

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export type P2 = [number, number];
/** Which two axes an outline is drawn in: side = [z, y], front = [x, y], top = [z, x]. */
export type View = 'side' | 'front' | 'top';
const AX: Record<View, P2> = { side: [2, 1], front: [0, 1], top: [2, 0] };

interface Mesh { p: V3[]; f: number[][]; tag: string[]; hard: Map<number, number> }
const EK = 1 << 20, key = (a: number, b: number) => (a < b ? a * EK + b : b * EK + a);

/** One round of Catmull-Clark. `hard` holds how sharp an edge still is: it stays a crease for that many rounds. */
function round(m: Mesh): Mesh {
  const n = m.p.length, p: V3[] = [], f: number[][] = [], tag: string[] = [], hard = new Map<number, number>();
  const fp = m.f.map(q => { const c: V3 = [0, 0, 0]; for (const i of q) for (let k = 0; k < 3; k++) c[k] += m.p[i][k] / q.length; return c; });
  interface Edge { a: number; b: number; f: number[]; s: number; id: number }
  const E = new Map<number, Edge>();
  m.f.forEach((q, i) => q.forEach((a, j) => { const b = q[(j + 1) % q.length], k = key(a, b); let e = E.get(k); if (!e) E.set(k, e = { a, b, f: [], s: m.hard.get(k) ?? 0, id: 0 }); e.f.push(i); }));
  const VF: number[][] = m.p.map(() => []), VE: Edge[][] = m.p.map(() => []);
  m.f.forEach((q, i) => q.forEach(a => VF[a].push(i)));
  for (const e of E.values()) { if (e.f.length < 2) e.s = 99; VE[e.a].push(e); VE[e.b].push(e); }
  for (let i = 0; i < n; i++) {
    const P = m.p[i], N = VF[i].length; if (!N) { p.push(P); continue; }
    const F: V3 = [0, 0, 0], R: V3 = [0, 0, 0], sh = VE[i].filter(e => e.s > 0);
    for (const q of VF[i]) for (let k = 0; k < 3; k++) F[k] += fp[q][k] / N;
    for (const e of VE[i]) for (let k = 0; k < 3; k++) R[k] += (m.p[e.a][k] + m.p[e.b][k]) / 2 / VE[i].length;
    let v = [0, 1, 2].map(k => (F[k] + 2 * R[k] + (N - 3) * P[k]) / N) as V3;
    if (sh.length > 2) v = mix(v, P, Math.min(1, sh.reduce((s, e) => s + e.s, 0) / sh.length));
    else if (sh.length === 2) { const o = sh.map(e => m.p[e.a === i ? e.b : e.a]); v = mix(v, [0, 1, 2].map(k => (o[0][k] + 6 * P[k] + o[1][k]) / 8) as V3, Math.min(1, (sh[0].s + sh[1].s) / 2)); }
    p.push(v);
  }
  const base = p.length; p.push(...fp);
  for (const e of E.values()) {
    const mid = mix(m.p[e.a], m.p[e.b], .5); let v = mid;
    if (e.s < 1 && e.f.length === 2) v = mix(mix(mid, mix(fp[e.f[0]], fp[e.f[1]], .5), .5), mid, e.s);
    e.id = p.length; p.push(v); if (e.s > 1) { hard.set(key(e.a, e.id), e.s - 1); hard.set(key(e.b, e.id), e.s - 1); }
  }
  m.f.forEach((q, i) => q.forEach((a, j) => { const L = q.length; f.push([a, E.get(key(a, q[(j + 1) % L]))!.id, base + i, E.get(key(a, q[(j + L - 1) % L]))!.id]); tag.push(m.tag[i]); }));
  return { p, f, tag, hard };
}

export class Cage {
  private p: V3[] = []; private f: number[][] = []; private tag: string[] = []; private hard = new Map<number, number>(); private at = new Map<string, number>();
  private id(v: V3) { const k = v.map(c => Math.round(c * 5e3)).join(); let i = this.at.get(k); if (i === undefined) { i = this.p.length; this.p.push(v); this.at.set(k, i); } return i; }
  /** A grid of points for the +x half; the other half is mirrored. Points shared with another grid are joined. `flip` turns the faces round. */
  grid(P: V3[][], tag: (r: number, c: number) => string, crease: { row?: Record<number, (c: number) => number>; col?: Record<number, (r: number) => number> } = {}, flip = false) {
    for (const s of [1, -1]) {
      const I = P.map(r => r.map(v => this.id([v[0] * s, v[1], v[2]])));
      for (let r = 0; r + 1 < P.length; r++) for (let c = 0; c + 1 < P[0].length; c++) { const q = [I[r][c], I[r][c + 1], I[r + 1][c + 1], I[r + 1][c]]; if ((s < 0) !== flip) q.reverse(); this.f.push(q); this.tag.push(tag(r, c)); }
      const set = (a: number, b: number, h: number) => { if (h > 0) this.hard.set(key(a, b), Math.max(h, this.hard.get(key(a, b)) ?? 0)); };
      for (const [r, fn] of Object.entries(crease.row ?? {})) for (let c = 0; c + 1 < P[0].length; c++) set(I[+r][c], I[+r][c + 1], fn(c));
      for (const [c, fn] of Object.entries(crease.col ?? {})) for (let r = 0; r + 1 < P.length; r++) set(I[r][+c], I[r + 1][+c], fn(r));
    }
    return this;
  }
  /** Round it off. The cage is first moved so that the finished surface runs through the points that were measured. */
  skin(levels: number, shape?: (p: V3, tag: string) => V3): Skin {
    const goal = this.p, p = goal.map(v => [...v] as V3), go = (n: number) => { let m: Mesh = { p, f: this.f, tag: this.tag, hard: this.hard }; for (let i = 0; i < n; i++) m = round(m); return m; };
    for (let k = 0; k < 6; k++) { const m = go(2); goal.forEach((g, i) => { for (let c = 0; c < 3; c++) p[i][c] += (g[c] - m.p[i][c]) * .9; }); }
    const m = go(levels);
    if (shape) { const t: (string | undefined)[] = []; m.f.forEach((q, i) => q.forEach(v => { t[v] = m.tag[i]; })); m.p = m.p.map((v, i) => { const s = v[0] < 0 ? -1 : 1, o = shape([v[0] * s, v[1], v[2]], t[i] ?? ''); return [o[0] * s, o[1], o[2]]; }); }
    // normals: smooth across an edge unless it is still a crease
    const fn = m.f.map(q => cross(sub(m.p[q[2]], m.p[q[0]]), sub(m.p[q[3]], m.p[q[1]]))), VF: number[][] = m.p.map(() => []); m.f.forEach((q, i) => q.forEach(v => VF[v].push(i)));
    const out: Piece[] = [];
    m.f.forEach((q, i) => {
      if (q.reduce((s, v) => s + m.p[v][0], 0) <= 0) return;
      const v = q.map((a): Vtx => {
        const seen = new Set([i]), todo = [i]; while (todo.length) { const g = todo.pop()!; for (const o of VF[a]) if (!seen.has(o)) { const sh = m.f[g].find(x => x !== a && m.f[o].includes(x)); if (sh !== undefined && !((m.hard.get(key(a, sh)) ?? 0) > 0)) { seen.add(o); todo.push(o); } } }
        const n: V3 = [0, 0, 0]; for (const o of seen) for (let c = 0; c < 3; c++) n[c] += fn[o][c]; if (Math.abs(m.p[a][0]) < 1e-6) n[0] = 0; return { p: m.p[a], n: unit(n) };
      });
      out.push({ v: [v[0], v[1], v[2]], e: [0, 0, 0], tag: m.tag[i], of: i * 2 }, { v: [v[0], v[2], v[3]], e: [0, 0, 0], tag: m.tag[i], of: i * 2 + 1 });
    });
    return new Skin(out);
  }
}

interface Vtx { p: V3; n: V3 }
/** A flat convex bit of skin. `e[i]` names the outline that edge i lies on. */
interface Piece { v: Vtx[]; e: (string | 0)[]; tag: string; /** which flat bit of the uncut skin it came from */ of: number }
export interface Put { side?: 'both' | 'r' | 'l'; /** move every point, for recessed and raised parts */ to?: (p: V3, n: V3) => V3; flip?: boolean; /** also draw the back */ two?: boolean }
type Name = string | string[];
const has = (n: Name, t: string) => (typeof n === 'string' ? n === t : n.includes(t));
/** Sink straight into the surface. */
export const sink = (d: number) => (p: V3, n: V3): V3 => [p[0] - n[0] * d, p[1] - n[1] * d, p[2] - n[2] * d];

/** The +x half of a body as loose triangles that know which part they belong to. */
export class Skin {
  t: Piece[]; constructor(t: Piece[]) { this.t = t; }
  /** leave out points of an outline that stand less than this off the line, for the light version */
  coarse = 0;
  /** Everything of `from` inside the outline becomes part `name`. `z` limits it to a stretch of the car. */
  cut(name: string, view: View, poly: P2[], from: Name, z: P2 = [-9, 9]) {
    if (this.coarse) poly = thin(poly, this.coarse); if (THREE.ShapeUtils.area(poly.map(q => new THREE.Vector2(...q))) < 0) poly = [...poly].reverse();
    return this.carve(name, view, convex(poly), from, z);
  }
  /** A narrow gap along a line. */
  groove(name: string, view: View, path: P2[], w: number, from: Name, z: P2 = [-9, 9], loop = false) {
    const n = path.length, L: P2[] = [], R: P2[] = [], dir = (p: P2, q: P2): P2 => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    for (let i = 0; i < n; i++) {
      const b = path[i], a = loop || i > 0 ? path[(i + n - 1) % n] : null, c = loop || i < n - 1 ? path[(i + 1) % n] : null, s = a ? dir(a, b) : dir(b, c!), e = c ? dir(b, c) : s;
      const m = dir([0, 0], [s[0] + e[0], s[1] + e[1]]), k = w / 2 / Math.max(.4, m[0] * s[0] + m[1] * s[1]); L.push([b[0] - m[1] * k, b[1] + m[0] * k]); R.push([b[0] + m[1] * k, b[1] - m[0] * k]);
    }
    const parts: Part[] = []; for (let i = 0; i < (loop ? n : n - 1); i++) { const j = (i + 1) % n; parts.push({ p: [R[i], R[j], L[j], L[i]], o: [true, !loop && j === n - 1, true, !loop && i === 0] }); }
    return this.carve(name, view, parts, from, z);
  }
  private carve(name: string, view: View, parts: Part[], from: Name, z: P2) {
    const [U, V] = AX[view];
    for (const { p: q, o } of parts) {
      const us = q.map(c => c[0]), vs = q.map(c => c[1]), box = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)], next: Piece[] = [];
      for (const t of this.t) {
        let u0 = 9, u1 = -9, v0 = 9, v1 = -9, zz = 0; for (const { p } of t.v) { u0 = Math.min(u0, p[U]); u1 = Math.max(u1, p[U]); v0 = Math.min(v0, p[V]); v1 = Math.max(v1, p[V]); zz += p[2] / t.v.length; }
        if (!has(from, t.tag) || u1 <= box[0] || u0 >= box[1] || v1 <= box[2] || v0 >= box[3] || zz < z[0] || zz > z[1]) { next.push(t); continue; }
        let rem: Piece | null = t; const outs: Piece[] = [];
        for (let i = 0; i < q.length && rem; i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-7) continue; const [inn, out]: [Piece | null, Piece | null] = split(rem, p => ((b[0] - a[0]) * (p[V] - a[1]) - (b[1] - a[1]) * (p[U] - a[0])) / l, o[i] ? name : 0); if (out) outs.push(out); rem = inn; }
        if (!rem) { next.push(t); continue; }
        for (const p of outs) p.e = p.e.map(e => (e === name ? 0 : e)); // only the part itself keeps the outline
        next.push(...outs, { ...rem, tag: name });
      }
      this.t = next;
    }
    return this;
  }
  /** Join flat neighbours of the same part again: cutting along straight lines leaves many more bits than are needed. */
  merge() {
    const by = new Map<string, Piece[]>(); for (const t of this.t) { const q = `${t.of} ${t.tag}`, l = by.get(q); if (l) l.push(t); else by.set(q, [t]); }
    const same = (a: Vtx, b: Vtx) => Math.hypot(...sub(a.p, b.p)) < 2e-6, out: Piece[] = [];
    for (const L of by.values()) {
      const g = L[0].v, n0 = cross(sub(g[1].p, g[0].p), sub(g[2].p, g[0].p)), turn = (a: Vtx, b: Vtx, c: Vtx) => { const u = unit(sub(b.p, a.p)), w = unit(sub(c.p, b.p)), x = cross(u, w), l = Math.hypot(...n0) || 1; return (x[0] * n0[0] + x[1] * n0[1] + x[2] * n0[2]) / l; };
      const join = (A: Piece, B: Piece): Piece | null => {
        const n = A.v.length, m = B.v.length;
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (same(A.v[i], B.v[(j + 1) % m]) && same(A.v[(i + 1) % n], B.v[j])) {
          const v: Vtx[] = [], e: Piece['e'] = []; for (let k = 1; k <= n; k++) { const q = (i + k) % n; if (k === n) break; v.push(A.v[q]); e.push(A.e[q]); } for (let k = 1; k < m; k++) { const q = (j + k) % m; v.push(B.v[q]); e.push(B.e[q]); }
          for (let k = v.length - 1; k >= 0 && v.length > 3; k--) { const p = (k + v.length - 1) % v.length, t = turn(v[p], v[k], v[(k + 1) % v.length]); if (t < -1e-5) return null; if (Math.abs(t) <= 1e-5 && e[p] === e[k]) { v.splice(k, 1); e.splice(k, 1); } }
          return { v, e, tag: A.tag, of: A.of };
        }
        return null;
      };
      find: for (;;) { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const q = join(L[i], L[j]); if (q) { L[i] = q; L.splice(j, 1); continue find; } } break; }
      out.push(...L);
    }
    this.t = out; return this;
  }
  /** Where one bit of skin ends halfway along the edge of another, give that edge a point there too, so no light shows through. */
  weld() {
    const S = .02, key = (a: number, b: number, c: number) => `${a},${b},${c}`, grid = new Map<string, V3[]>(), seen = new Set<string>(), cell = (x: number) => Math.floor(x / S);
    // points a hair apart become one, and bits that vanish are dropped
    const near = new Map<string, V3[]>(), G = 2e-4, one = (p: V3): V3 => {
      const c = p.map(x => Math.floor(x / G)); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const o of near.get(key(c[0] + x, c[1] + y, c[2] + z)) ?? []) if (Math.hypot(...sub(o, p)) < 1.2e-4) return o;
      const q = key(c[0], c[1], c[2]), l = near.get(q); if (l) l.push(p); else near.set(q, [p]); return p;
    };
    this.t = this.t.filter(t => { const v = t.v.map(a => ({ p: one(a.p), n: a.n })), keep = v.map((a, i) => a.p !== v[(i + 1) % v.length].p); t.e = t.e.filter((_, i) => keep[i]); t.v = v.filter((_, i) => keep[i]); return t.v.length > 2; });
    for (const t of this.t) for (const { p } of t.v) { const q = key(Math.round(p[0] * 1e5), Math.round(p[1] * 1e5), Math.round(p[2] * 1e5)); if (seen.has(q)) continue; seen.add(q); const c = key(cell(p[0]), cell(p[1]), cell(p[2])), l = grid.get(c); if (l) l.push(p); else grid.set(c, [p]); }
    for (const t of this.t) {
      const v: Vtx[] = [], e: Piece['e'] = [];
      t.v.forEach((a, i) => {
        v.push(a); e.push(t.e[i]); const b = t.v[(i + 1) % t.v.length], d = sub(b.p, a.p), L = Math.hypot(...d); if (L < 1e-4) return; const hit: [number, V3][] = [], lo = [0, 1, 2].map(k => cell(Math.min(a.p[k], b.p[k]) - 5e-5)), hi = [0, 1, 2].map(k => cell(Math.max(a.p[k], b.p[k]) + 5e-5));
        for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) for (const p of grid.get(key(x, y, z)) ?? []) { const w = sub(p, a.p), s = (w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / L; if (p !== a.p && p !== b.p && s > 0 && s < L && Math.hypot(w[0] - d[0] * s / L, w[1] - d[1] * s / L, w[2] - d[2] * s / L) < 6e-5) hit.push([s / L, p]); }
        hit.sort((x, y) => x[0] - y[0]); for (const [s, p] of hit) { v.push({ p, n: unit(mix(a.n, b.n, s)) }); e.push(t.e[i]); }
      });
      if (v.length === t.v.length) continue;
      // start the fan at a corner whose two edges were left whole
      const n = v.length, bent = (i: number) => { const a = v[(i + n - 1) % n].p, b = v[i].p, c = v[(i + 1) % n].p; return Math.hypot(...cross(unit(sub(b, a)), unit(sub(c, b)))) > 1e-3; }; let k = v.findIndex((_, i) => bent(i) && bent((i + 1) % n) && bent((i + n - 1) % n)); if (k < 0) k = v.findIndex((_, i) => bent(i) && (bent((i + 1) % n) || bent((i + n - 1) % n))); if (k > 0) { v.push(...v.splice(0, k)); e.push(...e.splice(0, k)); }
      t.v = v; t.e = e;
    }
    return this;
  }
  tag(from: Name, to: string, test: (p: V3) => boolean = () => true) { for (const t of this.t) if (has(from, t.tag)) { const c: V3 = [0, 0, 0]; for (const { p } of t.v) for (let k = 0; k < 3; k++) c[k] += p[k] / t.v.length; if (test(c)) t.tag = to; } return this; }
  /** Draw a part. */
  put(k: Kit, name: Name, o: Put = {}) {
    for (const s of o.side === 'r' ? [1] : o.side === 'l' ? [-1] : [1, -1]) for (const back of o.two ? [false, true] : [!!o.flip]) {
      k.fresh1(); const seen = new Map<string, number>(), sg = back ? -1 : 1;
      const id = ({ p, n }: Vtx) => { const q = o.to ? o.to(p, n) : p, key = `${Math.round(q[0] * 2e4)},${Math.round(q[1] * 2e4)},${Math.round(q[2] * 2e4)},${Math.round(n[0] * 60)},${Math.round(n[1] * 60)},${Math.round(n[2] * 60)}`; let i = seen.get(key); if (i === undefined) seen.set(key, i = k.v(q[0] * s, q[1], q[2], n[0] * s * sg, n[1] * sg, n[2] * sg, q[2], q[1])); return i; };
      for (const t of this.t) if (has(name, t.tag)) { const i = t.v.map(id); for (let j = 1; j + 1 < i.length; j++) { if (i[0] === i[j] || i[j] === i[j + 1] || i[0] === i[j + 1]) continue; if ((s > 0) !== back) k.tri(i[0], i[j], i[j + 1]); else k.tri(i[0], i[j + 1], i[j]); } }
    }
    return this;
  }
  /** The upright faces along an outline, from the skin to wherever `to` puts it, with a rounded lip that catches the light. `out` faces them away from the part. */
  wall(k: Kit, name: string, to: (p: V3, n: V3) => V3, o: { side?: Put['side']; bevel?: number; out?: boolean; of?: Name } = {}) {
    const bv = o.bevel ?? .0025;
    for (const s of o.side === 'r' ? [1] : o.side === 'l' ? [-1] : [1, -1]) {
      k.fresh1();
      for (const t of this.t) if (!o.of || has(o.of, t.tag)) t.e.forEach((e, i) => {
        if (e !== name) return; const a = t.v[i], b = t.v[(i + 1) % t.v.length], c: V3 = [0, 0, 0]; for (const { p } of t.v) for (let q = 0; q < 3; q++) c[q] += p[q] / t.v.length;
        if (Math.hypot(...sub(a.p, b.p)) < 1e-5) return;
        const A = to(a.p, a.n), B = to(b.p, b.n), al = unit(sub(b.p, a.p)), sg = o.out ? -1 : 1; let inn = unit(cross(a.n, al)); if (inn[0] * (c[0] - a.p[0]) + inn[1] * (c[1] - a.p[1]) + inn[2] * (c[2] - a.p[2]) < 0) inn = [-inn[0], -inn[1], -inn[2]];
        const up = (A[0] - a.p[0]) * a.n[0] + (A[1] - a.p[1]) * a.n[1] + (A[2] - a.p[2]) * a.n[2] > 0 ? -1 : 1, W: V3 = [inn[0] * sg * up, inn[1] * sg * up, inn[2] * sg * up];
        const v = (p: V3, n: V3) => k.v(p[0] * s, p[1], p[2], n[0] * s, n[1], n[2], 0, 0), face = (P: V3[], N: V3[]) => { const g = cross(sub(P[1], P[0]), sub(P[3], P[0])), w = unit([N[0][0] + N[2][0], N[0][1] + N[2][1], N[0][2] + N[2][2]]), d = P.map((p, j) => v(p, N[j])); if ((g[0] * w[0] + g[1] * w[1] + g[2] * w[2] > 0) === (s > 0)) k.quad(d[0], d[1], d[2], d[3]); else k.quad(d[0], d[3], d[2], d[1]); };
        if (bv > 0 && !o.out && up > 0) {
          const low = (x: Vtx): V3 => [x.p[0] + inn[0] * bv * .6 - x.n[0] * bv, x.p[1] + inn[1] * bv * .6 - x.n[1] * bv, x.p[2] + inn[2] * bv * .6 - x.n[2] * bv], a1 = low(a), b1 = low(b), m = (n: V3) => unit([n[0] + W[0], n[1] + W[1], n[2] + W[2]]);
          face([a.p, b.p, b1, a1], [a.n, b.n, m(b.n), m(a.n)]); face([a1, b1, B, A], [W, W, W, W]);
        } else if (up < 0) { const m = (n: V3) => unit([n[0] * .6 + W[0], n[1] * .6 + W[1], n[2] * .6 + W[2]]); face([a.p, b.p, B, A], [W, W, m(b.n), m(a.n)]); } else face([a.p, b.p, B, A], [W, W, W, W]);
      });
    }
    return this;
  }
  /** The point of the skin at a spot in the drawing: the outermost one, or null. */
  find(view: View, u: number, v: number, of?: Name, z: P2 = [-9, 9]): Vtx | null {
    const [U, V] = AX[view]; let best: Vtx | null = null, far = -9;
    for (const t of this.t) {
      if (of && !has(of, t.tag)) continue; const a = t.v[0];
      for (let j = 1; j + 1 < t.v.length; j++) {
        const b = t.v[j], c = t.v[j + 1], d = (b.p[U] - a.p[U]) * (c.p[V] - a.p[V]) - (c.p[U] - a.p[U]) * (b.p[V] - a.p[V]); if (Math.abs(d) < 1e-12) continue;
        const s = ((u - a.p[U]) * (c.p[V] - a.p[V]) - (c.p[U] - a.p[U]) * (v - a.p[V])) / d, r = ((b.p[U] - a.p[U]) * (v - a.p[V]) - (u - a.p[U]) * (b.p[V] - a.p[V])) / d; if (s < -1e-4 || r < -1e-4 || s + r > 1.0001) continue;
        const P = [0, 1, 2].map(q => a.p[q] + (b.p[q] - a.p[q]) * s + (c.p[q] - a.p[q]) * r) as V3; if (P[2] < z[0] || P[2] > z[1]) continue; const h = view === 'side' ? P[0] : view === 'top' ? P[1] : Math.abs(P[2]);
        if (h > far) { far = h; best = { p: P, n: unit([0, 1, 2].map(q => a.n[q] + (b.n[q] - a.n[q]) * s + (c.n[q] - a.n[q]) * r) as V3) }; }
      }
    }
    return best;
  }
}
function split(t: Piece, d: (p: V3) => number, mark: string | 0): [Piece | null, Piece | null] {
  const n = t.v.length, D = t.v.map(v => { const x = d(v.p); return Math.abs(x) < 1e-6 ? 0 : x; });
  if (D.every(x => x <= 0)) return [null, t];
  if (D.every(x => x >= 0)) return [{ v: t.v, tag: t.tag, of: t.of, e: t.e.map((e, i) => (mark && D[i] === 0 && D[(i + 1) % n] === 0 ? mark : e)) }, null];
  const A: Piece = { v: [], e: [], tag: t.tag, of: t.of }, B: Piece = { v: [], e: [], tag: t.tag, of: t.of };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = t.v[i], b = t.v[j], x = D[i], y = D[j];
    if (x >= 0) { A.v.push(a); A.e.push(x === 0 && y <= 0 ? mark || (y === 0 ? t.e[i] : 0) : t.e[i]); }
    if (x <= 0) { B.v.push(a); B.e.push(x === 0 && y > 0 ? 0 : t.e[i]); }
    if (x * y < 0) { const s = x / (x - y), m: Vtx = { p: mix(a.p, b.p, s), n: unit(mix(a.n, b.n, s)) }; A.v.push(m); A.e.push(x > 0 ? mark : t.e[i]); B.v.push(m); B.e.push(x > 0 ? t.e[i] : 0); }
  }
  return [A.v.length > 2 ? A : null, B.v.length > 2 ? B : null];
}

/** A closed outline with the points that hardly matter left out. */
function thin(poly: P2[], tol: number): P2[] {
  const off = (p: P2, a: P2, b: P2) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return l < 1e-9 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs(x * (p[1] - a[1]) - y * (p[0] - a[0])) / l; };
  const go = (L: P2[]): P2[] => { let m = 0, d = 0; for (let i = 1; i < L.length - 1; i++) { const q = off(L[i], L[0], L[L.length - 1]); if (q > d) { d = q; m = i; } } return d <= tol ? [L[0], L[L.length - 1]] : [...go(L.slice(0, m + 1)).slice(0, -1), ...go(L.slice(m))]; };
  let far = 0; poly.forEach((p, i) => { if (Math.hypot(p[0] - poly[0][0], p[1] - poly[0][1]) > Math.hypot(poly[far][0] - poly[0][0], poly[far][1] - poly[0][1])) far = i; }); const out = [...go(poly.slice(0, far + 1)).slice(0, -1), ...go([...poly.slice(far), poly[0]]).slice(0, -1)]; return out.length > 2 ? out : poly;
}
interface Part { p: P2[]; /** edge i is part of the outline */ o: boolean[] }
/** Cut an outline into convex bits, as few as is easy. */
function convex(poly: P2[]): Part[] {
  const n = poly.length, on = (a: number, b: number) => (a + 1) % n === b, bits = THREE.ShapeUtils.triangulateShape(poly.map(q => new THREE.Vector2(...q)), []).map(t => [...t]);
  const area = (a: number, b: number, c: number) => (poly[b][0] - poly[a][0]) * (poly[c][1] - poly[a][1]) - (poly[c][0] - poly[a][0]) * (poly[b][1] - poly[a][1]);
  for (const t of bits) if (area(t[0], t[1], t[2]) < 0) t.reverse();
  for (let go = true; go;) {
    go = false;
    find: for (let i = 0; i < bits.length; i++) for (let j = i + 1; j < bits.length; j++) for (let a = 0; a < bits[i].length; a++) {
      const A = bits[i], B = bits[j], p = A[a], q = A[(a + 1) % A.length], b = B.findIndex((x, k) => x === q && B[(k + 1) % B.length] === p); if (b < 0) continue;
      const m = [...A.slice(a + 1), ...A.slice(0, a + 1), ...Array.from({ length: B.length - 2 }, (_, k) => B[(b + 2 + k) % B.length])]; if (m.some((x, k) => area(m[(k + m.length - 1) % m.length], x, m[(k + 1) % m.length]) < -1e-9)) continue;
      bits[i] = m; bits.splice(j, 1); go = true; break find;
    }
  }
  return bits.map(b => ({ p: b.map(i => poly[i]), o: b.map((i, k) => on(i, b[(k + 1) % b.length])) }));
}
