/** Garden plants built from real leaf and petal shapes. No alpha cut-outs, so no overdraw. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import { hex, norm, type V3 } from './kit.ts';

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const UP: V3 = [0, 1, 0];
export const GREEN = { fresh: 0x7fae42, mid: 0x629034, deep: 0x46742c, grey: 0x8fa583, olive: 0x8a9440, stem: 0x6c8a40 };

export class Plants {
  private pos = new Float32Array(3 << 10); private nor = new Int8Array(4 << 10); private col = new Uint8Array(4 << 10); private sw = new Float32Array(1 << 10); private idx: number[] = [];
  n = 0;
  /** Where in the index each leaf, blade or flower starts. */
  marks: number[] = [];
  rnd: () => number;
  /** 0..1 from quality.foliage: how many leaves and flowers are drawn. */
  density: number;
  /** Surface height for plants set on the ground. */
  ground: (x: number, z: number) => number;
  ao = 1;
  constructor(ground: (x: number, z: number) => number, density = 1, seed = 3) { this.ground = ground; this.density = density; this.rnd = rng(seed); }
  get tris() { return this.idx.length / 3; }
  r(a: number, b: number) { return a + (b - a) * this.rnd(); }
  count(n: number) { return Math.max(1, Math.round(n * (0.25 + 0.75 * this.density))); }

  private v(p: V3, n: V3, c: V3, k: number, ao: number, s: number): number {
    const i = this.n; if (i === this.sw.length) { const g = <T extends Float32Array | Int8Array | Uint8Array>(a: T): T => { const b = new (a.constructor as new (n: number) => T)(a.length * 2); b.set(a as never); return b; }; this.pos = g(this.pos); this.nor = g(this.nor); this.col = g(this.col); this.sw = g(this.sw); }
    const P = this.pos, N = this.nor, C = this.col, q = k * 255;
    P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2]; N[i * 4] = n[0] * 127; N[i * 4 + 1] = n[1] * 127; N[i * 4 + 2] = n[2] * 127;
    C[i * 4] = Math.min(255, c[0] * q); C[i * 4 + 1] = Math.min(255, c[1] * q); C[i * 4 + 2] = Math.min(255, c[2] * q); C[i * 4 + 3] = Math.min(1, ao * this.ao) * 255; this.sw[i] = s;
    return this.n++;
  }
  /** Folded leaf from `p` along `d`, face toward `up`. */
  leaf(p: V3, d: V3, up: V3, len: number, wid: number, color: number, o: { droop?: number; fold?: number; ao?: number; sway?: number; soft?: V3; k?: number } = {}) {
    this.marks.push(this.idx.length);
    const c = hex(color), dr = o.droop ?? 0.25, fo = o.fold ?? 0.35, ao = o.ao ?? 1, s = o.sway ?? 0.2, k = (o.k ?? 1) * this.r(0.84, 1.12);
    const sd = norm(cross(d, up)), n = norm(cross(sd, d));
    const t = add(add(p, d, len), n, -dr * len * 0.55), at = (u: number, w: number): V3 => add(add(add(p, d, len * u), n, -dr * len * u * u * 0.55 + fo * Math.abs(w) * wid * 0.5), sd, w * wid * 0.5);
    const soft = o.soft, bend = (q: V3): V3 => norm(soft ? [q[0] * 0.45 + soft[0] * 0.75, q[1] * 0.45 + soft[1] * 0.75, q[2] * 0.45 + soft[2] * 0.75] : q);
    const nl = bend(norm(add(n, sd, fo * 0.9))), nr = bend(norm(add(n, sd, -fo * 0.9))), nm = bend(n);
    const a = this.v(p, nm, c, k * 0.86, ao * 0.7, s), b = this.v(at(0.26, -0.86), nl, c, k * 0.93, ao, s * 1.05), q = this.v(at(0.26, 0.86), nr, c, k * 0.97, ao, s * 1.05), g = this.v(at(0.64, -0.8), nl, c, k * 0.99, ao, s * 1.1), h = this.v(at(0.64, 0.8), nr, c, k * 1.03, ao, s * 1.1), e = this.v(t, nm, c, k * 1.08, ao, s * 1.2);
    this.idx.push(a, q, b, b, q, h, b, h, g, g, h, e);
  }
  /** Curved strip: grass, iris and reed leaves, stems. */
  blade(p: V3, d: V3, len: number, wid: number, color: number, o: { bend?: number; dir?: V3; seg?: number; sway?: number; ao?: number; tip?: number; face?: V3 } = {}): V3 {
    this.marks.push(this.idx.length);
    const c = hex(color), seg = o.seg ?? 3, bd = o.bend ?? 0.3, sway = o.sway ?? 0.35, k = this.r(0.85, 1.12);
    const h: V3 = o.dir ?? norm([this.rnd() - 0.5, 0, this.rnd() - 0.5]); let q = p, dir = norm(d);
    const sd = o.face ?? norm(cross(dir, h)); let pa = -1, pb = -1;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, w = wid * (1 - t * (1 - (o.tip ?? 0.04))) * (t < 0.2 ? 0.75 + t : 1) * 0.5, n = norm(add(cross(sd, dir), UP, 0.6)), a = (o.ao ?? 1) * (0.45 + 0.55 * Math.min(1, t * 2));
      const l = this.v(add(q, sd, -w), norm(add(n, sd, -0.4)), c, k * (0.8 + 0.25 * t), a, sway * t * t), r = this.v(add(q, sd, w), norm(add(n, sd, 0.4)), c, k * (0.8 + 0.25 * t), a, sway * t * t);
      if (i) this.idx.push(pa, pb, r, pa, r, l); pa = l; pb = r;
      if (i < seg) { q = add(q, dir, len / seg); dir = norm(add(add(dir, h, bd / seg), UP, -bd * 0.35 * t)); }
    }
    return q;
  }
  /** Open flower of `n` petals facing `d`, cupped by `cup`. */
  flower(p: V3, d: V3, rad: number, n: number, color: number, eye: number, o: { cup?: number; sway?: number; wide?: number; eyeR?: number } = {}) {
    this.marks.push(this.idx.length);
    const c = hex(color), e = hex(eye), cup = o.cup ?? 0.25, s = o.sway ?? 0.3, x = norm(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : UP, d)), y = cross(d, x), k = this.r(0.88, 1.08);
    const mid = this.v(add(p, d, -rad * cup * 0.3), d, c, k * 0.72, 0.8, s), w = (o.wide ?? 0.95) * Math.PI / n;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + this.r(-0.06, 0.06), q = (b: number, r: number, h: number): V3 => add(add(add(p, x, Math.cos(b) * r), y, Math.sin(b) * r), d, h);
      const nn = norm(add(d, q(a, 1, 0).map((v, j) => v - p[j]) as V3, -cup));
      const l = this.v(q(a - w, rad * 0.72, rad * cup * 0.6), nn, c, k * 0.96, 1, s), r = this.v(q(a + w, rad * 0.72, rad * cup * 0.6), nn, c, k * 0.9, 1, s), t = this.v(q(a, rad * this.r(0.94, 1.06), rad * cup), nn, c, k * 1.04, 1, s);
      if (this.density < 1 || rad < 0.032) { this.idx.push(mid, l, t, mid, t, r); continue; }
      const l2 = this.v(q(a - w * 0.55, rad * 0.97, rad * cup * 0.9), nn, c, k * 1.02, 1, s), r2 = this.v(q(a + w * 0.55, rad * 0.97, rad * cup * 0.9), nn, c, k * 0.97, 1, s); this.idx.push(mid, l, l2, mid, l2, t, mid, t, r2, mid, r2, r);
    }
    const er = rad * (o.eyeR ?? 0.24), b0 = this.v(add(p, d, er * 0.8), d, e, 1, 1, s); const ring: number[] = [], en = this.density < 1 || rad > 0.055 ? 5 : 3;
    for (let i = 0; i < en; i++) { const a = (i / en) * 6.283, off = add(add([0, 0, 0], x, Math.cos(a)), y, Math.sin(a)); ring.push(this.v(add(p, off, er), norm(add(d, off, 0.7)), e, 0.85, 1, s)); }
    for (let i = 0; i < en; i++) this.idx.push(b0, ring[i], ring[(i + 1) % en]);
  }
  /** Full rose or peony: three whorls of cupped petals. */
  rose(p: V3, d: V3, rad: number, color: number, sway = 0.25) {
    this.marks.push(this.idx.length);
    const c = hex(color), x = norm(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : UP, d)), y = cross(d, x);
    for (let w = 0; w < 3; w++) {
      const n = w === 0 ? 6 : w === 1 ? 5 : 3, R = rad * [1, 0.68, 0.34][w], lift = rad * [0.12, 0.42, 0.62][w], k = [1.02, 0.95, 0.84][w] * this.r(0.94, 1.05);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + w * 0.55 + this.r(-0.1, 0.1), wd = 3.9 / n, q = (b: number, r: number, h: number): V3 => add(add(add(p, x, Math.cos(b) * r), y, Math.sin(b) * r), d, h), o = q(a, 1, 0).map((v, j) => v - p[j]) as V3;
        const n0 = norm(add(d, o, -0.25)), n1 = norm(add(d, o, 0.35));
        const b = this.v(q(a, R * 0.1, 0), n0, c, k * 0.66, 0.55, sway), l = this.v(q(a - wd * 0.5, R * 0.86, lift * 0.8), n0, c, k * 0.9, 0.9, sway), r = this.v(q(a + wd * 0.5, R * 0.86, lift * 0.8), n0, c, k * 0.9, 0.9, sway), t = this.v(q(a, R * 1.05, lift), n1, c, k * 1.05, 1, sway);
        this.idx.push(b, l, t, b, t, r);
      }
    }
  }
  /** One big paddle leaf (banana, canna) on an arching rib: an unbroken surface with a few tears down to the rib. */
  paddle(p: V3, a: number, up: number, len: number, wid: number, color: number, o: { stalk?: number; sway?: number; arch?: number; tears?: number } = {}) {
    this.marks.push(this.idx.length);
    const c = hex(color), rib = hex(0x9bb35c), dir: V3 = [Math.cos(a), 0, Math.sin(a)], side: V3 = [-Math.sin(a), 0, Math.cos(a)], m = this.density < 0.5 || len < 0.7 ? 6 : this.density < 1 || len < 1.1 ? 8 : 12, st = len / m, stalk = o.stalk ?? 0.22, k0 = this.r(0.88, 1.1), sw = o.sway ?? 0.14; let e = up, row: number[] = [];
    for (let j = 0; j <= m; j++) {
      const t = j / m, d: V3 = [dir[0] * Math.cos(e), Math.sin(e), dir[2] * Math.cos(e)], u: V3 = [-dir[0] * Math.sin(e), Math.cos(e), -dir[2] * Math.sin(e)], q = (t - stalk) / (1 - stalk), w = q < 0 ? 0.013 : wid * 0.5 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, 0.05 + q * 0.95))), 0.55) + 0.006, s = sw * t * t + 0.01, now: number[] = [];
      for (const g of [-1, -0.4, 0, 0.4, 1]) { const x = w * g, ed = Math.abs(g), nk = o.tears && ed === 1 && q > 0 && (j * 7 + Math.round(a * 9)) % 5 < o.tears ? 0.55 : 1, lift = w * (0.42 * ed - 0.55 * ed * ed) * (q < 0 ? 0 : 1) - (nk < 1 ? w * 0.12 : 0), back = -w * 0.25 * ed * ed * (q < 0 ? 0 : 1);
        now.push(this.v(add(add(add(p, side, x * nk), u, lift), d, back), norm(add(add(u, side, -g * 0.5 + 0), UP, 0.25)), g === 0 || q < 0 ? rib : c, k0 * (0.86 + 0.18 * ed + (j % 2 ? 0.05 : 0)) * (0.8 + 0.25 * t), 0.55 + 0.45 * t, s)); }
      if (j) for (let i = 0; i < 4; i++) { if (q < 0.02 && (i === 0 || i === 3)) continue; this.idx.push(row[i], row[i + 1], now[i + 1], row[i], now[i + 1], now[i]); }
      row = now; p = add(p, d, st); e -= ((o.arch ?? 1.5) * (0.35 + 1.3 * t)) / m;
    }
  }
  /** Slim bud or spike: a six-sided spindle. */
  spindle(p: V3, d: V3, len: number, rad: number, color: number, sway = 0.3, seg = 4) {
    this.marks.push(this.idx.length);
    const c = hex(color), x = norm(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : UP, d)), y = cross(d, x), k = this.r(0.85, 1.12);
    const a = this.v(p, d, c, k * 0.7, 0.8, sway), b = this.v(add(p, d, len), d, c, k * 1.1, 1, sway * 1.1); const R: number[] = [];
    for (let i = 0; i < seg; i++) { const t = (i / seg) * 6.283, o = add(add([0, 0, 0], x, Math.cos(t)), y, Math.sin(t)); R.push(this.v(add(add(p, d, len * 0.4), o, rad), o, c, k, 1, sway)); }
    for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; this.idx.push(a, R[j], R[i], b, R[i], R[j]); }
  }
  private dirUp(tilt: number, a = this.rnd() * 6.283): V3 { const t = tilt * Math.sqrt(this.rnd()); return [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; }

  // --- species. All take ground positions; `y` overrides the surface (boxes, pots).
  lavender(x: number, z: number, s = 1, y = this.ground(x, z)) {
    for (let i = this.count(12); i--;) { const d = this.dirUp(1.2); this.blade([x + d[0] * 0.05 * s, y, z + d[2] * 0.05 * s], d, this.r(0.14, 0.24) * s, 0.011, GREEN.grey, { bend: 0.25, seg: 2, sway: 0.05 }); }
    for (let i = this.count(26); i--;) {
      const d = this.dirUp(0.75), t = this.blade([x + d[0] * 0.08 * s, y + 0.02, z + d[2] * 0.08 * s], d, this.r(0.28, 0.42) * s, 0.006, 0x8a9c70, { bend: 0.1, seg: 1, sway: 0.16, tip: 0.8 });
      this.spindle(t, norm(add(d, UP, 0.4)), this.r(0.06, 0.1) * s, 0.013 * s, [0x7a63b8, 0x8b72c8, 0x6a56a6, 0x9a86d2][Math.floor(this.rnd() * 4)], 0.17);
    }
  }
  bushy(x: number, z: number, rx: number, h: number, leaves: number, color: number[], len = 0.06, y = this.ground(x, z), o: { rz?: number; sway?: number; low?: number } = {}) {
    const low = o.low ?? 0.15, rz = o.rz ?? rx;
    for (let i = this.count(leaves); i--;) {
      const a = this.rnd() * 6.283, u = this.rnd() * (1 + low) - low, q = Math.sqrt(Math.max(0, 1 - u * u)), rr = 0.72 + 0.32 * Math.sqrt(this.rnd()), o3: V3 = [Math.cos(a) * q, u, Math.sin(a) * q];
      const p: V3 = [x + o3[0] * rx * rr, y + h * 0.42 + u * h * 0.58 * rr, z + o3[2] * rz * rr], out = norm([o3[0], o3[1] + 0.35, o3[2]]);
      const d = norm([o3[0] + this.r(-0.8, 0.8), this.r(-0.35, 0.6), o3[2] + this.r(-0.8, 0.8)]);
      this.leaf(p, d, out, len * this.r(0.8, 1.35), len * 0.55, color[Math.floor(this.rnd() * color.length)], { ao: 0.45 + 0.55 * Math.min(1, (u + 0.3) * 1.1) * (rr > 0.86 ? 1 : 0.7), sway: (o.sway ?? 0.1) * (u + 0.4), soft: out });
    }
  }
  roseBush(x: number, z: number, s: number, color: number, y = this.ground(x, z)) {
    this.bushy(x, z, 0.32 * s, 0.75 * s, 170, [GREEN.deep, GREEN.mid, 0x4a6b2c], 0.062, y);
    for (let i = this.count(13); i--;) { const a = this.rnd() * 6.283, u = this.r(0.1, 1), q = Math.sqrt(1 - u * u * 0.9), d = norm([Math.cos(a) * q, u + 0.25, Math.sin(a) * q]); this.rose([x + Math.cos(a) * q * 0.34 * s, y + 0.75 * s * (0.44 + u * 0.6), z + Math.sin(a) * q * 0.34 * s], d, this.r(0.036, 0.056), color, 0.1); }
  }
  daisies(x: number, z: number, s = 1, petal = 0xf6f3e8, eye = 0xe0a821, y = this.ground(x, z)) {
    this.bushy(x, z, 0.17 * s, 0.24 * s, 60, [GREEN.mid, GREEN.fresh], 0.06, y);
    for (let i = this.count(12); i--;) { const d = this.dirUp(0.65), t = this.blade([x + d[0] * 0.1, y + 0.08, z + d[2] * 0.1], d, this.r(0.24, 0.42) * s, 0.006, GREEN.stem, { bend: 0.1, seg: 1, sway: 0.18, tip: 0.8 }); this.flower(t, norm([d[0] + this.r(-0.3, 0.3), 0.75, d[2] + 0.35]), this.r(0.028, 0.04) * s, 10, petal, eye, { cup: 0.1, sway: 0.18, eyeR: 0.32, wide: 0.8 }); }
  }
  hollyhock(x: number, z: number, h: number, color: number, y = this.ground(x, z)) {
    const lean: V3 = norm([this.r(-0.05, 0.05), 1, this.r(-0.02, 0.08)]);
    this.blade([x, y, z], lean, h, 0.024, GREEN.stem, { bend: 0.03, seg: 4, sway: 0.13, tip: 0.35, face: [1, 0, 0] }); this.blade([x, y, z], lean, h, 0.024, GREEN.stem, { bend: 0.03, seg: 4, sway: 0.13, tip: 0.35, face: [0, 0, 1] });
    for (let i = this.count(13); i--;) { const t = Math.pow(this.rnd(), 1.5) * 0.55, a = this.rnd() * 6.283, d = norm([Math.cos(a), 0.35 - t * 0.2, Math.sin(a)]), p = add([x, y, z], lean, 0.08 + t * h); const len = (0.2 - t * 0.16); this.blade(p, d, len * 0.7, 0.007, GREEN.stem, { bend: 0.05, seg: 1, sway: t * 0.1, tip: 0.9 }); this.leaf(add(p, d, len * 0.6), norm(add(d, UP, -0.35)), UP, len * 1.15, len * 1.1, GREEN.mid, { sway: t * 0.12, droop: 0.5 }); }
    const n = this.count(17);
    for (let i = 0; i < n; i++) { const t = 0.36 + 0.6 * (i / n), a = i * 2.4 + this.r(-0.4, 0.4), front = 0.35, d = norm([Math.cos(a), 0.22, Math.sin(a) + front]); this.flower(add(add([x, y, z], lean, t * h), d, 0.035), d, (0.062 - 0.04 * Math.pow((t - 0.36) / 0.6, 2)), 5, color, 0xe8d98a, { cup: 0.45, wide: 1.15, sway: 0.13 * t * t, eyeR: 0.16 }); }
    this.spindle(add([x, y, z], lean, h * 0.97), UP, 0.08, 0.012, GREEN.fresh, 0.13);
  }
  /** Foxglove or delphinium: a spike of small bells. */
  spire(x: number, z: number, h: number, color: number, y = this.ground(x, z)) {
    for (let i = this.count(12); i--;) { const a = this.rnd() * 6.283; this.leaf([x, y + 0.03, z], norm([Math.cos(a), 0.55, Math.sin(a)]), UP, this.r(0.14, 0.24), 0.075, GREEN.mid, { droop: 0.7, sway: 0.04 }); }
    const d = this.dirUp(0.08); this.blade([x, y, z], d, h, 0.013, GREEN.stem, { bend: 0.04, seg: 3, sway: 0.2, tip: 0.4, face: [1, 0, 0] });
    const n = this.count(30);
    for (let i = 0; i < n; i++) { const t = 0.38 + 0.6 * (i / n), a = i * 2.4, k = 1 - 0.75 * Math.pow((t - 0.38) / 0.6, 1.5), q: V3 = norm([Math.cos(a), -0.12, Math.sin(a) + 0.2]); this.flower(add(add([x, y, z], d, t * h), q, 0.018 + 0.012 * k), q, 0.027 * k + 0.006, 4, color, 0xf4eee0, { cup: 0.6, wide: 1.2, sway: 0.2 * t * t, eyeR: 0.18 }); }
  }
  hosta(x: number, z: number, s = 1, color = GREEN.fresh, y = this.ground(x, z)) {
    for (let i = this.count(26); i--;) { const a = i * 2.399, e = 0.2 + 0.75 * (i / 26), d = norm([Math.cos(a) * (1.1 - e * 0.6), e, Math.sin(a) * (1.1 - e * 0.6)]), l = this.r(0.13, 0.2) * s; this.leaf(add([x, y, z], d, l * 0.55), norm(add(d, UP, -0.35)), UP, l, l * 0.68, color, { droop: 0.8, fold: 0.3, sway: 0.04 }); }
  }
  /** Low spreading mat with small flowers. */
  carpet(x: number, z: number, r: number, color: number, y?: number) {
    for (let i = this.count(46); i--;) { const a = this.rnd() * 6.283, q = Math.sqrt(this.rnd()) * r, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q, py = y ?? this.ground(px, pz); this.leaf([px, py + this.r(0.01, 0.05), pz], this.dirUp(1.3), UP, this.r(0.035, 0.06), 0.028, this.rnd() < 0.5 ? GREEN.mid : GREEN.fresh, { sway: 0.02 }); }
    for (let i = this.count(18); i--;) { const a = this.rnd() * 6.283, q = Math.sqrt(this.rnd()) * r, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; this.flower([px, (y ?? this.ground(px, pz)) + this.r(0.05, 0.09), pz], this.dirUp(0.6), this.r(0.014, 0.022), 5, color, 0xf0d890, { cup: 0.15, wide: 1.1, sway: 0.03 }); }
  }
  geranium(x: number, y: number, z: number, r: number, color: number, trail = 0) {
    this.bushy(x, z, r, r * 1.5, 46, [GREEN.mid, GREEN.fresh], 0.055, y);
    for (let i = this.count(6); i--;) { const d = this.dirUp(0.9), c = add([x, y + r * 0.9, z], d, r * 1.05); for (let j = this.count(7); j--;) { const e = this.dirUp(1.3); this.flower(add(c, e, 0.022), e, 0.017, 5, color, color, { cup: 0.2, wide: 1.1, sway: 0.05, eyeR: 0.1 }); } }
    for (let i = this.count(trail); i--;) { const px = x + this.r(-r, r), len = this.r(0.1, 0.28); let p: V3 = [px, y + 0.03, z + r * 0.7]; for (let t = 0; t < len; t += 0.035) { this.leaf(p, norm([this.r(-0.8, 0.8), -0.4, 0.7]), [0, 0.5, 1], 0.034, 0.026, GREEN.fresh, { sway: 0.05 }); if (this.rnd() < 0.3) this.flower(add(p, [0, 0, 1], 0.015), norm([this.r(-0.4, 0.4), 0.2, 1]), 0.014, 5, 0xf2ecff, 0xe6c85a, { sway: 0.05 }); p = [p[0] + this.r(-0.012, 0.012), p[1] - 0.034, p[2] + 0.004]; } }
  }
  /** Leaves (and roses) on a wall or trellis. `at` maps a random pair to a point and the outward normal. */
  climber(leaves: number, blooms: number, at: () => { p: V3; n: V3 }, cols: number[], bloom: number[], size = 0.078) {
    for (let i = this.count(leaves); i--;) { const { p, n } = at(), o = this.r(0.015, 0.13), s = norm(cross(UP, n)), d = norm(add(add(n, UP, this.r(-0.9, 0.25)), s, this.r(-1.1, 1.1))); this.leaf(add(p, n, o), d, norm(add(n, UP, 0.7)), size * this.r(0.75, 1.3), size * 0.66, cols[Math.floor(this.rnd() * cols.length)], { ao: 0.42 + o * 4.4, sway: 0.03, soft: norm(add(n, UP, 0.35)) }); }
    for (let i = this.count(blooms); i--;) { const { p, n } = at(); this.rose(add(p, n, this.r(0.09, 0.15)), norm(add(n, [this.r(-0.5, 0.5), this.r(-0.2, 0.6), this.r(-0.5, 0.5)])), this.r(0.036, 0.062), bloom[Math.floor(this.rnd() * bloom.length)], 0.03); }
  }
  tuft(x: number, z: number, h: number, n: number, cols: number[], o: { y?: number; wid?: number; spread?: number; tilt?: number; sway?: number } = {}) {
    for (let i = this.count(n); i--;) { const a = this.rnd() * 6.283, q = Math.sqrt(this.rnd()) * (o.spread ?? 0.08), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; this.blade([px, (o.y ?? this.ground(px, pz)) - 0.01, pz], this.dirUp(o.tilt ?? 0.4, a), h * this.r(0.6, 1.1), o.wid ?? 0.012, cols[Math.floor(this.rnd() * cols.length)], { bend: this.r(0.2, 0.7), seg: 2, sway: (o.sway ?? 0.5) * h }); }
  }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, this.n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.slice(0, this.n * 4), 4, true));
    g.setAttribute('aCol', new THREE.BufferAttribute(this.col.slice(0, this.n * 4), 4, true));
    g.setAttribute('aSway', new THREE.BufferAttribute(this.sw.slice(0, this.n), 1));
    g.setIndex(this.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.idx), 1) : new THREE.BufferAttribute(new Uint16Array(this.idx), 1));
    if (this.n) g.computeBoundingSphere();
    return g;
  }
}
