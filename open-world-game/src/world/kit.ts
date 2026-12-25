/** Geometry kit: bevelled, UV-mapped pieces written straight into merged vertex buffers. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import { L } from './bake.ts';

export type V3 = [number, number, number];
type Arr = Float32Array | Uint8Array | Int8Array;
const grow = <T extends Arr>(a: T, need: number): T => {
  if (need <= a.length) return a;
  const b = new (a.constructor as new (n: number) => T)(Math.max(need, a.length * 2)); b.set(a as never); return b;
};
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const cache = new Map<number, V3>();
/** sRGB hex to the square root of linear, which is how vertex colours are stored. */
export function hex(h: number): V3 {
  let c = cache.get(h);
  if (!c) { const k = new THREE.Color(h); c = [Math.sqrt(k.r), Math.sqrt(k.g), Math.sqrt(k.b)]; cache.set(h, c); }
  return c;
}

// bevelled box topology: 6 faces x 4 corners, stitched along edges and corners. Computed once.
const FACES: { n: number; s: number; a: number; b: number }[] = [];
for (let n = 0; n < 3; n++) for (const s of [1, -1]) FACES.push({ n, s, a: (n + 1) % 3, b: (n + 2) % 3 });
const CORNER: number[][] = FACES.map(f => [0, 1, 2, 3].map(q => {
  const sa = q & 1 ? 1 : 0, sb = q & 2 ? 1 : 0;
  return ((f.s > 0 ? 1 : 0) << f.n) | (sa << f.a) | (sb << f.b);
}));
const at = (f: number, mask: number) => f * 4 + CORNER[f].indexOf(mask);
const BOX_IDX: number[] = [], BEV_IDX: number[] = [];
{
  const P = (i: number, b: number): V3 => {
    const f = FACES[i >> 2], m = CORNER[i >> 2][i & 3], p: V3 = [0, 0, 0];
    for (let k = 0; k < 3; k++) p[k] = (m >> k & 1 ? 1 : -1) * (k === f.n ? 1 : 1 - b);
    return p;
  };
  const N = (i: number): V3 => { const f = FACES[i >> 2], p: V3 = [0, 0, 0]; p[f.n] = f.s; return p; };
  const tri = (o: number[], a: number, b: number, c: number) => {
    const pa = P(a, 0.2), g = cross(sub(P(b, 0.2), pa), sub(P(c, 0.2), pa));
    const n = [0, 1, 2].map(k => N(a)[k] + N(b)[k] + N(c)[k]);
    if (g[0] * n[0] + g[1] * n[1] + g[2] * n[2] >= 0) o.push(a, b, c); else o.push(a, c, b);
  };
  for (let f = 0; f < 6; f++) { tri(BOX_IDX, f * 4, f * 4 + 1, f * 4 + 3); tri(BOX_IDX, f * 4, f * 4 + 3, f * 4 + 2); }
  for (let f = 0; f < 6; f++) for (let g = f + 1; g < 6; g++) {
    const sh = CORNER[f].filter(m => CORNER[g].includes(m));
    if (sh.length !== 2) continue;
    tri(BEV_IDX, at(f, sh[0]), at(f, sh[1]), at(g, sh[1])); tri(BEV_IDX, at(f, sh[0]), at(g, sh[1]), at(g, sh[0]));
  }
  for (let m = 0; m < 8; m++) { const c = [0, 1, 2, 3, 4, 5].filter(f => CORNER[f].includes(m)).map(f => at(f, m)); tri(BEV_IDX, c[0], c[1], c[2]); }
}

export interface BoxOpts { r?: V3; b?: number; g?: 'x' | 'y' | 'z'; top?: [number, number]; uv?: 'local' | 'jit' }

export class Kit {
  private pos = new Float32Array(3 << 12); private nor = new Int8Array(4 << 12); private uvs = new Float32Array(2 << 12);
  private col = new Uint8Array(4 << 12); private srf = new Uint8Array(4 << 12); private hgt = new Float32Array(1 << 12);
  private idx = new Uint32Array(3 << 12);
  n = 0; ni = 0;
  /** Where in the index each piece starts. */
  marks: number[] = [];
  /** Thin slats and bars without rounded edges: nobody can see them, and a house has thousands. */
  lean = false;
  /** The same thing for far away: same random numbers and colours, a third of the triangles. */
  far = false;
  m = new THREE.Matrix4(); private stack: THREE.Matrix4[] = [];
  private e = this.m.elements;
  layer: number = L.wood; private c: V3 = [1, 1, 1]; metal = 0; rough = 1; glow = 0; weather = 4; ao = 1; vary = 0.09;
  aoFn: ((x: number, y: number, z: number) => number) | null = null;
  glowFn: ((x: number, y: number, z: number, nx: number, ny: number, nz: number) => number) | null = null;
  ground: (x: number, z: number) => number;
  rnd: () => number;
  /** Segment and bevel multiplier: 1 on high, lower on phones. */
  detail: number;
  private tint: V3 = [1, 1, 1];
  constructor(ground: (x: number, z: number) => number, detail = 1, seed = 7) { this.ground = ground; this.detail = detail; this.rnd = rng(seed); }

  // --- transform
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1): this {
    this.stack.push(this.m.clone());
    const t = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s));
    this.m.multiply(t); return this;
  }
  pushM(t: THREE.Matrix4): this { this.stack.push(this.m.clone()); this.m.multiply(t); return this; }
  pop(): this { this.m.copy(this.stack.pop()!); return this; }

  // --- paint state
  mat(layer: number, color = 0xffffff, o: { metal?: number; rough?: number; weather?: number; glow?: number; vary?: number } = {}): this {
    this.layer = layer; this.c = hex(color); this.metal = o.metal ?? 0; this.rough = o.rough ?? 1; this.weather = o.weather ?? 4; this.glow = o.glow ?? 0; this.vary = o.vary ?? 0.09;
    this.fresh(); return this;
  }
  private fresh() { const q = this.marks; if (!q.length || q[q.length - 1] !== this.ni) q.push(this.ni); const k = 1 + (this.rnd() - 0.5) * 2 * this.vary; for (let i = 0; i < 3; i++) this.tint[i] = Math.min(1, this.c[i] * k * (1 + (this.rnd() - 0.5) * this.vary * 0.5)); }

  fresh1() { this.fresh(); }
  setTint(c: V3) { for (let i = 0; i < 3; i++) this.tint[i] = Math.min(1, c[i]); }
  shiftUV(from: number, u: number, v: number) { for (let i = from; i < this.n; i++) { this.uvs[i * 2] += u; this.uvs[i * 2 + 1] += v; } }

  // --- raw
  private room(v: number, i: number) {
    const n = this.n + v;
    if (n * 3 > this.pos.length) {
      this.pos = grow(this.pos, n * 3); this.nor = grow(this.nor, n * 4); this.uvs = grow(this.uvs, n * 2);
      this.col = grow(this.col, n * 4); this.srf = grow(this.srf, n * 4); this.hgt = grow(this.hgt, n);
    }
    if (this.ni + i > this.idx.length) { const b = new Uint32Array(Math.max(this.ni + i, this.idx.length * 2)); b.set(this.idx); this.idx = b; }
  }
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, w: number, ao = 1): number {
    if (this.n * 3 + 3 > this.pos.length) this.room(1, 0);
    const e = this.e, i = this.n++;
    const px = e[0] * x + e[4] * y + e[8] * z + e[12], py = e[1] * x + e[5] * y + e[9] * z + e[13], pz = e[2] * x + e[6] * y + e[10] * z + e[14];
    let qx = e[0] * nx + e[4] * ny + e[8] * nz, qy = e[1] * nx + e[5] * ny + e[9] * nz, qz = e[2] * nx + e[6] * ny + e[10] * nz;
    const l = Math.hypot(qx, qy, qz) || 1; qx /= l; qy /= l; qz /= l;
    this.pos[i * 3] = px; this.pos[i * 3 + 1] = py; this.pos[i * 3 + 2] = pz;
    this.nor[i * 4] = Math.round(qx * 127); this.nor[i * 4 + 1] = Math.round(qy * 127); this.nor[i * 4 + 2] = Math.round(qz * 127);
    this.uvs[i * 2] = u; this.uvs[i * 2 + 1] = w;
    const t = this.tint, a = this.ao * ao * (this.aoFn ? this.aoFn(px, py, pz) : 1), g = this.glow + (this.glowFn ? this.glowFn(px, py, pz, qx, qy, qz) : 0);
    this.col[i * 4] = t[0] * 255; this.col[i * 4 + 1] = t[1] * 255; this.col[i * 4 + 2] = t[2] * 255; this.col[i * 4 + 3] = Math.max(0, Math.min(1, a)) * 255;
    this.srf[i * 4] = this.layer + 32 * this.weather; this.srf[i * 4 + 1] = this.metal * 255; this.srf[i * 4 + 2] = Math.min(1, this.rough * 0.5) * 255; this.srf[i * 4 + 3] = Math.min(1, g) * 255;
    this.hgt[i] = py - this.ground(px, pz);
    return i;
  }
  tri(a: number, b: number, c: number) {
    if (this.ni + 3 > this.idx.length) this.room(0, 3);
    this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c;
  }
  quad(a: number, b: number, c: number, d: number) { this.tri(a, b, c); this.tri(a, c, d); }

  // --- pieces
  /** Box centred on x,y,z. Texture grain follows the longest side unless `g` says otherwise. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, o: BoxOpts = {}): this {
    this.fresh();
    const H = [w / 2, h / 2, d / 2];
    const gi = o.g ? 'xyz'.indexOf(o.g) : (w >= h && w >= d ? 0 : h >= d ? 1 : 2);
    const b = Math.min(o.b ?? 0.006, H[0] * 0.45, H[1] * 0.45, H[2] * 0.45), mid = w + h + d - Math.max(w, h, d) - Math.min(w, h, d), bev = b > 0.0015 && this.detail > 0.6 && !this.far && !(this.lean && mid < 0.11) && !(this.detail < 0.9 && mid < 0.3);
    const ju = o.uv === 'local' ? 0 : this.rnd() * 7, jv = o.uv === 'local' ? 0 : this.rnd() * 7;
    let rot = false; let R: THREE.Matrix4 | null = null;
    if (o.r) { rot = true; R = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.r[0], o.r[1], o.r[2], 'YXZ')); }
    const s = this.n; this.room(24, 132);
    const inset = bev ? b : 0;
    for (let f = 0; f < 6; f++) {
      const F = FACES[f];
      for (let q = 0; q < 4; q++) {
        const mk = CORNER[f][q];
        const p = [0, 0, 0];
        for (let k = 0; k < 3; k++) p[k] = (mk >> k & 1 ? 1 : -1) * (k === F.n ? H[k] : H[k] - inset);
        // grain axis -> u, the other in-plane axis -> v; end grain keeps plain axes
        const ua = F.n === gi ? F.a : gi, va = F.n === gi ? F.b : 3 - F.n - gi;
        const u = p[ua] + ju, vv = p[va] + jv + F.n * 0.31 * (o.uv === 'local' ? 0 : 1);
        if (o.top && p[1] > 0) { p[0] *= o.top[0]; p[2] *= o.top[1]; }
        let nx = F.n === 0 ? F.s : 0, ny = F.n === 1 ? F.s : 0, nz = F.n === 2 ? F.s : 0;
        if (rot) {
          const e = R!.elements, a0 = p[0], a1 = p[1], a2 = p[2];
          p[0] = e[0] * a0 + e[4] * a1 + e[8] * a2; p[1] = e[1] * a0 + e[5] * a1 + e[9] * a2; p[2] = e[2] * a0 + e[6] * a1 + e[10] * a2;
          const b0 = nx, b1 = ny, b2 = nz;
          nx = e[0] * b0 + e[4] * b1 + e[8] * b2; ny = e[1] * b0 + e[5] * b1 + e[9] * b2; nz = e[2] * b0 + e[6] * b1 + e[10] * b2;
        }
        this.v(x + p[0], y + p[1], z + p[2], nx, ny, nz, u, vv);
      }
    }
    for (const i of BOX_IDX) this.idx[this.ni++] = s + i;
    if (bev) for (const i of BEV_IDX) this.idx[this.ni++] = s + i;
    return this;
  }

  /** Square-section beam between two points. */
  beam(a: V3, b: V3, w: number, d: number, o: BoxOpts = {}): this {
    const dir = sub(b, a), len = Math.hypot(...dir), z = new THREE.Vector3(...dir).divideScalar(len);
    const ref = Math.abs(z.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    const x = new THREE.Vector3().crossVectors(ref, z).normalize(), y = new THREE.Vector3().crossVectors(z, x);
    const t = new THREE.Matrix4().makeBasis(x, y, z).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    this.pushM(t); this.box(w, d, len, 0, 0, 0, { g: 'z', ...o }); return this.pop();
  }

  /** Round bar between two points; u runs along it. */
  cyl(a: V3, b: V3, r0: number, r1 = r0, seg = 12, caps = true): this {
    return this.tube([a, b], t => mix(r0, r1, t), seg, caps, true);
  }

  tube(pts: V3[], rad: number | ((t: number) => number), seg = 8, caps = false, straight = false): this {
    this.fresh(); seg = Math.max(4, Math.round(seg * Math.min(1, 0.4 + 0.6 * this.detail) * (this.far ? 0.6 : 1)));
    const R = typeof rad === 'number' ? () => rad : rad, np = pts.length;
    let T = norm(sub(pts[1], pts[0])); let X = norm(cross(Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], T)), Y = cross(T, X);
    let along = this.rnd() * 5; const v0 = this.rnd() * 5; const start = this.n; this.room((seg + 1) * np + 2 * seg + 2, 6 * seg * np + 6 * seg);
    for (let i = 0; i < np; i++) {
      if (i > 0) along += Math.hypot(...sub(pts[i], pts[i - 1]));
      if (!straight) {
        const t = norm(sub(pts[Math.min(np - 1, i + 1)], pts[Math.max(0, i - 1)]));
        X = norm(sub(X, [t[0] * dot(X, t), t[1] * dot(X, t), t[2] * dot(X, t)])); Y = cross(t, X); T = t;
      }
      const r = R(i / (np - 1)), slope = straight ? (R(0) - R(1)) / (Math.hypot(...sub(pts[1], pts[0])) || 1) : 0, per = 2 * Math.PI * Math.max(r, 0.01);
      for (let s = 0; s <= seg; s++) {
        const a = (s / seg) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a);
        const n: V3 = [X[0] * c + Y[0] * q, X[1] * c + Y[1] * q, X[2] * c + Y[2] * q];
        this.v(pts[i][0] + n[0] * r, pts[i][1] + n[1] * r, pts[i][2] + n[2] * r, n[0] + T[0] * slope, n[1] + T[1] * slope, n[2] + T[2] * slope, along, v0 + (s / seg) * per);
      }
    }
    const w = seg + 1;
    for (let i = 0; i + 1 < np; i++) for (let s = 0; s < seg; s++) { const p = start + i * w + s; this.tri(p, p + 1, p + w + 1); this.tri(p, p + w + 1, p + w); }
    if (caps) for (const end of [0, 1]) {
      const i = end ? np - 1 : 0, r = R(end), sg = end ? 1 : -1, b = this.n;
      const t: V3 = end ? T : norm(sub(pts[1], pts[0]));
      const x0 = X, y0 = Y;
      for (let s = 0; s < seg; s++) {
        const a = (s / seg) * Math.PI * 2, c = Math.cos(a) * r, q = Math.sin(a) * r;
        this.v(pts[i][0] + x0[0] * c + y0[0] * q, pts[i][1] + x0[1] * c + y0[1] * q, pts[i][2] + x0[2] * c + y0[2] * q, t[0] * sg, t[1] * sg, t[2] * sg, c + 3, q + 3);
      }
      for (let s = 1; s + 1 < seg; s++) if (end) this.tri(b, b + s, b + s + 1); else this.tri(b, b + s + 1, b + s);
    }
    return this;
  }

  /** Profile [r, y] turned about Y, bottom to top on the outside. Corners sharper than ~35 deg stay sharp. */
  lathe(prof: [number, number][], seg = 20, x = 0, y = 0, z = 0, sx = 1, sz = 1): this {
    this.fresh(); seg = Math.max(6, Math.round(seg * Math.min(1, 0.35 + 0.65 * this.detail) * (this.far ? 0.6 : 1)));
    const sn = prof.slice(1).map((p, i) => { const dx = p[0] - prof[i][0], dy = p[1] - prof[i][1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    let along = this.rnd() * 5; const u0 = this.rnd() * 5;
    for (let i = 0; i + 1 < prof.length; i++) {
      const nn = (j: number) => { const o = sn[j]; if (!o) return sn[i]; const d = o[0] * sn[i][0] + o[1] * sn[i][1]; return d > 0.8 ? [o[0] + sn[i][0], o[1] + sn[i][1]] : sn[i]; };
      const a = prof[i], b = prof[i + 1], na = nn(i - 1), nb = nn(i + 1), len = Math.hypot(b[0] - a[0], b[1] - a[1]), st = this.n;
      const rm = Math.max(a[0], b[0], 0.02);
      for (let s = 0; s <= seg; s++) {
        const t = (s / seg) * Math.PI * 2, c = Math.sin(t), q = Math.cos(t), uu = u0 + t * rm;
        this.v(x + a[0] * c * sx, y + a[1], z + a[0] * q * sz, na[0] * c / sx, na[1], na[0] * q / sz, uu, along);
        this.v(x + b[0] * c * sx, y + b[1], z + b[0] * q * sz, nb[0] * c / sx, nb[1], nb[0] * q / sz, uu, along + len);
      }
      for (let s = 0; s < seg; s++) { const p = st + s * 2; this.tri(p, p + 2, p + 3); this.tri(p, p + 3, p + 1); }
      along += len;
    }
    return this;
  }

  /** Parametric surface; f maps (0..1, 0..1). `two` also draws the back. */
  sheet(nu: number, nv: number, f: (u: number, v: number) => V3, o: { uv?: (u: number, v: number) => [number, number]; two?: boolean; flip?: boolean; thick?: number; plan?: boolean } = {}): this {
    this.fresh();
    if (this.detail < 0.6) { nu = Math.max(1, Math.ceil(nu * 0.6)); nv = Math.max(1, Math.ceil(nv * 0.6)); }
    if (this.far) { nu = Math.ceil(nu / 2); nv = Math.ceil(nv / 2); }
    const P: V3[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    const w = nu + 1, g = (i: number, j: number) => P[Math.min(nv, Math.max(0, j)) * w + Math.min(nu, Math.max(0, i))];
    const N: V3[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      let n = cross(sub(g(i + 1, j), g(i - 1, j)), sub(g(i, j + 1), g(i, j - 1)));
      if (Math.hypot(...n) < 1e-9) n = cross(sub(g(i + 1, j + (j ? -1 : 1)), g(i - 1, j + (j ? -1 : 1))), sub(g(i, j + 1), g(i, j - 1)));
      N.push(norm(n));
    }
    const ju = this.rnd() * 5, jv = this.rnd() * 5;
    const lu = Math.hypot(...sub(g(nu, nv >> 1), g(0, nv >> 1))) || 1, lv = Math.hypot(...sub(g(nu >> 1, nv), g(nu >> 1, 0))) || 1;
    const uv = o.uv ?? ((u: number, v: number): [number, number] => [u * lu + ju, v * lv + jv]);
    const sides = o.two ? [1, -1] : [o.flip ? -1 : 1];
    for (const s of sides) {
      const st = this.n, th = o.thick && s < 0 ? -o.thick : 0;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const k = j * w + i, p = P[k], n = N[k], [a, b] = o.plan ? [p[0], p[2]] : uv(i / nu, j / nv); // plan: texture laid on from above, for heaps
        this.v(p[0] + n[0] * th, p[1] + n[1] * th, p[2] + n[2] * th, n[0] * s, n[1] * s, n[2] * s, a, b);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = st + j * w + i; if (s > 0) this.quad(a, a + 1, a + w + 1, a + w); else this.quad(a, a + w, a + w + 1, a + 1); }
    }
    return this;
  }

  /** Flat outline extruded along Z (front at z = +d/2) with a small bevel. Points anticlockwise. Holes allowed on the face. */
  poly(pts: [number, number][], d: number, o: { b?: number; holes?: [number, number][][]; back?: boolean; uv?: 'local'; g?: 'y' } = {}): this {
    this.fresh(); const from = this.n;
    const b = this.detail > 0.6 ? o.b ?? 0.004 : 0, ju = o.uv ? 0 : this.rnd() * 5, jv = o.uv ? 0 : this.rnd() * 5;
    const inset = (P: [number, number][], k: number) => P.map((p, i) => {
      const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length];
      const e1 = [p[0] - a[0], p[1] - a[1]], e2 = [c[0] - p[0], c[1] - p[1]], l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
      let nx = e1[1] / l1 + e2[1] / l2, ny = -e1[0] / l1 - e2[0] / l2; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      return { p, q: [p[0] - nx * k, p[1] - ny * k] as [number, number], nx, ny };
    });
    const rings = [pts, ...(o.holes ?? [])].map(r => inset(r, b));
    const faces = THREE.ShapeUtils.triangulateShape(rings[0].map(r => new THREE.Vector2(...r.q)), rings.slice(1).map(R => R.map(r => new THREE.Vector2(...r.q))));
    for (const s of o.back === false ? [1] : [1, -1]) {
      const st = this.n;
      for (const R of rings) for (const r of R) this.v(r.q[0], r.q[1], (s * d) / 2, 0, 0, s, r.q[0] + ju, r.q[1] + jv);
      for (const f of faces) if (s > 0) this.tri(st + f[0], st + f[1], st + f[2]); else this.tri(st + f[0], st + f[2], st + f[1]);
    }
    for (const R of rings) {
      let al = 0;
      for (let i = 0; i < R.length; i++) {
        const p = R[i], q = R[(i + 1) % R.length], dx = q.p[0] - p.p[0], dy = q.p[1] - p.p[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
        const z = d / 2 - b, st = this.n;
        this.v(p.p[0], p.p[1], z, nx, ny, 0, al, z); this.v(q.p[0], q.p[1], z, nx, ny, 0, al + l, z);
        this.v(q.p[0], q.p[1], -z, nx, ny, 0, al + l, -z); this.v(p.p[0], p.p[1], -z, nx, ny, 0, al, -z);
        this.quad(st, st + 3, st + 2, st + 1);
        if (b > 0) for (const s of o.back === false ? [1] : [1, -1]) {
          const t = this.n;
          this.v(p.p[0], p.p[1], s * z, nx, ny, 0, al, 0); this.v(q.p[0], q.p[1], s * z, nx, ny, 0, al + l, 0);
          this.v(q.q[0], q.q[1], (s * d) / 2, 0, 0, s, al + l, b); this.v(p.q[0], p.q[1], (s * d) / 2, 0, 0, s, al, b);
          if (s > 0) this.quad(t, t + 1, t + 2, t + 3); else this.quad(t, t + 3, t + 2, t + 1);
        }
        al += l;
      }
    }
    if (o.g) for (let i = from; i < this.n; i++) { const t = this.uvs[i * 2]; this.uvs[i * 2] = this.uvs[i * 2 + 1]; this.uvs[i * 2 + 1] = t; }
    return this;
  }

  /** Lumpy stone. `sq` pushes it toward a block. */
  rock(rx: number, ry: number, rz: number, x: number, y: number, z: number, o: { seed?: number; det?: number; rough?: number; sq?: number; ry?: number } = {}): this {
    this.fresh();
    const det = Math.max(0, Math.round((o.det ?? 2) * (this.detail < 0.6 ? 0.6 : 1))), geo = ico(det), sd = o.seed ?? this.rnd() * 100, am = o.rough ?? 0.28, sq = o.sq ?? 0.25, ca = Math.cos(o.ry ?? 0), sa = Math.sin(o.ry ?? 0);
    const P: V3[] = geo.p.map(p => {
      const k = Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2])), q = mix(1, 1 / k, sq);
      const n = Math.sin(p[0] * 2.3 + sd) * Math.cos(p[1] * 2.9 + sd * 1.7) + 0.55 * Math.sin(p[2] * 4.7 + sd * 2.3 + p[0] * 3.1) + 0.3 * Math.sin(p[1] * 8.3 + p[2] * 6.1 + sd);
      const s = q * (1 + am * n * 0.5), a = p[0] * s * rx, c = p[2] * s * rz;
      return [a * ca + c * sa, p[1] * s * ry, -a * sa + c * ca];
    });
    const N: V3[] = P.map(() => [0, 0, 0]);
    for (const f of geo.f) { const n = cross(sub(P[f[1]], P[f[0]]), sub(P[f[2]], P[f[0]])); for (const i of f) { N[i][0] += n[0]; N[i][1] += n[1]; N[i][2] += n[2]; } }
    // seams between projection axes are hidden by the moss and the noise
    for (const f of geo.f) {
      const n = norm(cross(sub(P[f[1]], P[f[0]]), sub(P[f[2]], P[f[0]]))), ax = Math.abs(n[1]) > 0.6 ? 1 : Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2;
      const id = f.map(i => { const p = P[i], q = N[i]; const u = ax === 0 ? p[2] : p[0], v = ax === 1 ? p[2] : p[1]; return this.v(x + p[0], y + p[1], z + p[2], q[0], q[1], q[2], u + sd, v + sd * 0.7); });
      this.tri(id[0], id[1], id[2]);
    }
    return this;
  }

  /** Take over everything another kit has made. */
  join(o: Kit): this {
    const n = this.n, i = this.ni; this.room(o.n, o.ni);
    this.pos.set(o.pos.subarray(0, o.n * 3), n * 3); this.nor.set(o.nor.subarray(0, o.n * 4), n * 4); this.uvs.set(o.uvs.subarray(0, o.n * 2), n * 2); this.col.set(o.col.subarray(0, o.n * 4), n * 4); this.srf.set(o.srf.subarray(0, o.n * 4), n * 4); this.hgt.set(o.hgt.subarray(0, o.n), n);
    for (let k = 0; k < o.ni; k++) this.idx[i + k] = o.idx[k] + n; for (const m of o.marks) this.marks.push(m + i); this.n += o.n; this.ni += o.ni; return this;
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), n = this.n;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.slice(0, n * 4), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uvs.slice(0, n * 2), 2));
    g.setAttribute('aCol', new THREE.BufferAttribute(this.col.slice(0, n * 4), 4, true));
    g.setAttribute('aSurf', new THREE.BufferAttribute(this.srf.slice(0, n * 4), 4));
    g.setAttribute('aH', new THREE.BufferAttribute(this.hgt.slice(0, n), 1));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.idx.slice(0, this.ni) : new Uint16Array(this.idx.subarray(0, this.ni)), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const icos = new Map<number, { p: V3[]; f: [number, number, number][] }>();
function ico(det: number) {
  let r = icos.get(det); if (r) return r;
  const t = (1 + Math.sqrt(5)) / 2;
  const p: V3[] = ([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]] as V3[]).map(norm);
  let f: [number, number, number][] = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let d = 0; d < det; d++) {
    const mid = new Map<number, number>(), m = (a: number, b: number) => { const k = Math.min(a, b) * 65536 + Math.max(a, b); let i = mid.get(k); if (i === undefined) { i = p.length; p.push(norm([p[a][0] + p[b][0], p[a][1] + p[b][1], p[a][2] + p[b][2]])); mid.set(k, i); } return i; };
    f = f.flatMap(([a, b, c]) => { const x = m(a, b), y = m(b, c), z = m(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]] as [number, number, number][]; });
  }
  r = { p, f }; icos.set(det, r); return r;
}
