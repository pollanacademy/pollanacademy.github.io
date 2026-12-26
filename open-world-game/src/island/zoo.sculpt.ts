/** A small sculptor: round cones melted into one skin (surface nets), plus balls, tubes and fins. Colour comes from a side view painted on canvas: u and v are x and y. */
import * as THREE from 'three';

export type P3 = [number, number, number];
interface Cone { a: P3; b: P3; ra: number; rb: number; k: number; f: number; lo: P3; hi: P3 }
/** Where the side view lies in the picture: left and bottom edge in metres, its size, and the field of the sheet (4 x 2). */
export interface View { x0: number; y0: number; size: number; cell: number }
export const SWATCH = ['#0c0a09', '#f3ead6', '#c98a2b', '#c87c78', '#2a2320', '#e9e2d2', '#7b5a3c', '#f0a0b0', '#6e6562', '#caa27a'];

export class Clay {
  private p: number[] = []; private n: number[] = []; private t: number[] = []; private i: number[] = []; private cones: Cone[] = [];
  view: View; o: P3; fine: number;
  /** `o`: where this piece hangs on the animal, for the painted side view. `fine`: 1 near, more for coarser. */
  constructor(view: View, o: P3, fine: number) { this.view = view; this.o = o; this.fine = fine; }
  private uv(x: number, y: number): void { const w = this.view, c = w.cell % 4, r = Math.floor(w.cell / 4), q = (v: number) => Math.min(.996, Math.max(.004, v)); this.t.push((c + q((x + this.o[0] - w.x0) / w.size)) / 4, 1 - (r + 1 - q(.05 + .95 * (y + this.o[1] - w.y0) / w.size)) / 2); }
  private flat(s: number): void { const w = this.view; this.t.push((w.cell % 4 + (s + .5) / 16) / 4, 1 - (Math.floor(w.cell / 4) + .985) / 2); }
  /** A round cone from a to b. `k`: how softly it melts into what is there. `f`: thickness across (z) against its height. */
  add(a: P3, ra: number, b: P3, rb: number, k = .06, f = 1): this { const m = Math.max(ra, rb) * Math.max(1, f) + k; this.cones.push({ a, b, ra, rb, k, f, lo: [0, 1, 2].map(i => Math.min(a[i], b[i]) - m) as P3, hi: [0, 1, 2].map(i => Math.max(a[i], b[i]) + m) as P3 }); return this; }
  pair(a: P3, ra: number, b: P3, rb: number, k = .06, f = 1): this { return this.add(a, ra, b, rb, k, f).add([a[0], a[1], -a[2]], ra, [b[0], b[1], -b[2]], rb, k, f); }
  /** A chain of points with a radius each. */
  chain(q: [number, number, number, number][], k = .04, f = 1): this { for (let i = 0; i + 1 < q.length; i++) this.add([q[i][0], q[i][1], q[i][2]], q[i][3], [q[i + 1][0], q[i + 1][1], q[i + 1][2]], q[i + 1][3], i ? k * .6 : k, f); return this; }
  private dist(list: Cone[], x: number, y: number, z: number): number {
    let d = 9; for (const c of list) { const ux = c.b[0] - c.a[0], uy = c.b[1] - c.a[1], uz = c.b[2] - c.a[2], l = ux * ux + uy * uy + uz * uz, t = l < 1e-9 ? 0 : Math.min(1, Math.max(0, ((x - c.a[0]) * ux + (y - c.a[1]) * uy + (z - c.a[2]) * uz) / l)), dx = x - c.a[0] - ux * t, dy = y - c.a[1] - uy * t, dz = (z - c.a[2] - uz * t) / c.f, e = (Math.sqrt(dx * dx + dy * dy + dz * dz) - c.ra - (c.rb - c.ra) * t) * Math.min(1, c.f), h = Math.max(c.k - Math.abs(d - e), 0) / c.k; d = Math.min(d, e) - h * h * c.k * .25; } return d;
  }
  /** Turn all cones so far into skin with cells of `s` metres. */
  skin(s: number): this {
    s *= this.fine; const C = this.cones; this.cones = []; const lo = [0, 1, 2].map(i => Math.min(...C.map(c => c.lo[i])) - s), n = [0, 1, 2].map(i => Math.ceil((Math.max(...C.map(c => c.hi[i])) - lo[i]) / s) + 2), [A, B, D] = n, V = new Float32Array(A * B * D).fill(1), at = (i: number, j: number, k: number) => i + A * (j + B * k), Q = 6;
    for (let k0 = 0; k0 < D; k0 += Q) for (let j0 = 0; j0 < B; j0 += Q) for (let i0 = 0; i0 < A; i0 += Q) { const l = [i0, j0, k0].map((v, c) => lo[c] + v * s), e = Q * s, L = C.filter(c => c.lo[0] < l[0] + e && c.hi[0] > l[0] && c.lo[1] < l[1] + e && c.hi[1] > l[1] && c.lo[2] < l[2] + e && c.hi[2] > l[2]); if (L.length) for (let k = k0; k < Math.min(D, k0 + Q); k++) for (let j = j0; j < Math.min(B, j0 + Q); j++) for (let i = i0; i < Math.min(A, i0 + Q); i++) V[at(i, j, k)] = this.dist(L, lo[0] + i * s, lo[1] + j * s, lo[2] + k * s); }
    const id = new Int32Array(A * B * D).fill(-1);
    for (let k = 0; k + 1 < D; k++) for (let j = 0; j + 1 < B; j++) for (let i = 0; i + 1 < A; i++) {
      const c = [0, 1, 2, 3, 4, 5, 6, 7].map(q => V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); let neg = 0; for (const v of c) if (v < 0) neg++; if (!neg || neg === 8) continue;
      let x = 0, y = 0, z = 0, m = 0; for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b) && c[q] < 0 !== c[q | b] < 0) { const t = c[q] / (c[q] - c[q | b]); x += (q & 1) + (b === 1 ? t : 0); y += (q >> 1 & 1) + (b === 2 ? t : 0); z += (q >> 2) + (b === 4 ? t : 0); m++; }
      const X = lo[0] + (i + x / m) * s, Y = lo[1] + (j + y / m) * s, Z = lo[2] + (k + z / m) * s, g = s * .5, f = (a: number, b: number, d: number) => this.dist(C, X + a, Y + b, Z + d), nx = f(g, 0, 0) - f(-g, 0, 0), ny = f(0, g, 0) - f(0, -g, 0), nz = f(0, 0, g) - f(0, 0, -g), l = Math.hypot(nx, ny, nz) || 1; id[at(i, j, k)] = this.p.length / 3; this.p.push(X, Y, Z); this.n.push(nx / l, ny / l, nz / l); this.uv(X, Y);
    }
    const quad = (a: number, b: number, c: number, d: number, turn: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turn) this.i.push(a, c, b, a, d, c); else this.i.push(a, b, c, a, c, d); };
    for (let k = 1; k + 1 < D; k++) for (let j = 1; j + 1 < B; j++) for (let i = 1; i + 1 < A; i++) { const v = V[at(i, j, k)] < 0; if (v !== V[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !v); if (v !== V[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !v); if (v !== V[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !v); }
    return this;
  }
  /** Any surface over u, v in 0..1; `s`: a swatch, or -1 for the painted side view. */
  sheet(nu: number, nv: number, f: (u: number, v: number) => P3, s: number, both = false): this {
    const P: P3[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); const g = (i: number, j: number) => P[Math.min(nv, Math.max(0, j)) * (nu + 1) + Math.min(nu, Math.max(0, i))];
    for (const side of both ? [1, -1] : [1]) { const st = this.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = g(i - 1, j), b = g(i + 1, j), c = g(i, j - 1), d = g(i, j + 1), U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], W = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], x = U[1] * W[2] - U[2] * W[1], y = U[2] * W[0] - U[0] * W[2], z = U[0] * W[1] - U[1] * W[0], l = (Math.hypot(x, y, z) || 1) * side, p = g(i, j); this.p.push(...p); this.n.push(x / l, y / l, z / l); if (s < 0) this.uv(p[0], p[1]); else this.flat(s); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = st + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (side > 0) this.i.push(a, b, d, a, d, c); else this.i.push(a, d, b, a, c, d); } }
    return this;
  }
  /** An egg, turned by Euler angles. */
  ball(c: P3, r: P3, s: number, turn: P3 = [0, 0, 0]): this { const q = new THREE.Euler(...turn), v = new THREE.Vector3(), n = this.fine > 1 ? 6 : 10; return this.sheet(n, Math.ceil(n * .6), (a, b) => { const t = a * Math.PI * 2, w = b * Math.PI; v.set(r[0] * Math.sin(w) * Math.cos(t), -r[1] * Math.cos(w), -r[2] * Math.sin(w) * Math.sin(t)).applyEuler(q); return [c[0] + v.x, c[1] + v.y, c[2] + v.z]; }, s); }
  balls(c: P3, r: P3, s: number, turn: P3 = [0, 0, 0]): this { return this.ball(c, r, s, turn).ball([c[0], c[1], -c[2]], r, s, [-turn[0], -turn[1], turn[2]]); }
  /** A pipe through points with a radius each. */
  pipe(q: [number, number, number, number][], s: number, seg = 8): this { const c = new THREE.CatmullRomCurve3(q.map(v => new THREE.Vector3(v[0], v[1], v[2]))), n = (q.length - 1) * (this.fine > 1 ? 2 : 4), v = new THREE.Vector3(), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); seg = this.fine > 1 ? 5 : seg; return this.sheet(seg, n + 1, (u, w) => { const k = Math.min(1, w * (n + 1) / n), f = Math.min(q.length - 1.0001, k * (q.length - 1)), i = Math.floor(f), r = w > n / (n + .5) ? 0 : q[i][3] + (q[i + 1][3] - q[i][3]) * (f - i); c.getPoint(k, v); c.getTangent(k, t); a.set(0, 0, 1).addScaledVector(t, -t.z).normalize(); b.crossVectors(t, a); const g = u * Math.PI * 2; return [v.x + (a.x * Math.cos(g) + b.x * Math.sin(g)) * r, v.y + (a.y * Math.cos(g) + b.y * Math.sin(g)) * r, v.z + (a.z * Math.cos(g) + b.z * Math.sin(g)) * r]; }, s); }
  /** A hoof: a short cone, dark. */
  hoof(x: number, z: number, r: number, h: number, s = 4): this { const n = this.fine > 1 ? 6 : 10; return this.sheet(n, 2, (u, v) => { const a = -u * Math.PI * 2, w = v < .6 ? r * (1.25 - .3 * v / .6) : 0; return [x + (v < .6 ? .25 * r * (1 - v / .6) : 0) + Math.cos(a) * w, v < .6 ? h * v / .6 : h, z + Math.sin(a) * w]; }, s); }
  done(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.t), 2)); g.setIndex(this.i); return g; }
}
