/** Small modelling kit: every machine is assembled from these and merged into a few meshes. */
import * as THREE from 'three';

export type V3 = [number, number, number];
/** Surface kinds understood by material.ts. */
export const K = { paint: 0, metal: 1, plastic: 2, rubber: 3, knit: 4, cloth: 5, bag: 6, latex: 7, chrome: 8 } as const;
/** c = sRGB colour, r = roughness, m = metalness, k = surface kind. */
export interface Surf { c: number; r: number; m: number; k: number }
export const surf = (c: number, r: number, m: number, k: number): Surf => ({ c, r, m, k });

/** Tessellation, 1 = full. Set from the quality preset before building a machine. */
let D = 1;
export const setDetail = (d: number) => { D = d; };
export const detail = () => D;
const sg = (n: number, min: number) => Math.max(Math.min(n, min), Math.round(n * D));

const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m3 = new THREE.Matrix3(), _c = new THREE.Color();

/**
 * Surface from a rows x cols lattice of points. `wrap` closes the columns into a ring.
 * Normals are area weighted, so small bevels read as crisp rounded edges beside flat faces.
 */
export function lattice(rows: V3[][], wrap: boolean, opt: { flip?: boolean; uv?: (i: number, j: number) => [number, number] } = {}): THREE.BufferGeometry {
  const R = rows.length, C = rows[0].length, W = wrap ? C + 1 : C;
  const pos = new Float32Array(R * W * 3), nor = new Float32Array(R * C * 3), nOut = new Float32Array(R * W * 3), uv = new Float32Array(R * W * 2);
  for (let i = 0; i < R; i++) for (let j = 0; j < W; j++) {
    const p = rows[i][j % C], k = i * W + j;
    pos[k * 3] = p[0]; pos[k * 3 + 1] = p[1]; pos[k * 3 + 2] = p[2];
    const t = opt.uv ? opt.uv(i, j) : [j / (W - 1), i / (R - 1)];
    uv[k * 2] = t[0]; uv[k * 2 + 1] = t[1];
  }
  const idx: number[] = [];
  const face = (a: number, b: number, c: number) => { // lattice ids
    const ai = (a / W | 0) * C + (a % W) % C, bi = (b / W | 0) * C + (b % W) % C, ci = (c / W | 0) * C + (c % W) % C;
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
    const ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az;
    const vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-18) return;
    idx.push(a, b, c);
    for (const q of [ai, bi, ci]) { nor[q * 3] += nx; nor[q * 3 + 1] += ny; nor[q * 3 + 2] += nz; }
  };
  for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < W; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
    face(a, c, b); face(b, c, d);
  }
  let flip = opt.flip ?? false;
  if (wrap && opt.flip === undefined) { // closed rings: normals must point away from the ring centre
    let s = 0;
    for (let i = 0; i < R; i++) {
      let cx = 0, cy = 0, cz = 0;
      for (const p of rows[i]) { cx += p[0] / C; cy += p[1] / C; cz += p[2] / C; }
      rows[i].forEach((p, j) => { const q = (i * C + j) * 3; s += nor[q] * (p[0] - cx) + nor[q + 1] * (p[1] - cy) + nor[q + 2] * (p[2] - cz); });
    }
    flip = s < 0;
  }
  if (flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  const sg = flip ? -1 : 1;
  for (let i = 0; i < R; i++) for (let j = 0; j < W; j++) {
    const q = (i * C + (j % C)) * 3, k = (i * W + j) * 3, l = sg / (Math.hypot(nor[q], nor[q + 1], nor[q + 2]) || 1);
    nOut[k] = nor[q] * l; nOut[k + 1] = nor[q + 1] * l; nOut[k + 2] = nor[q + 2] * l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nOut, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

type P2 = [number, number];
/** Replace the corners of a 2D polyline with small arcs. */
export function fillet2(pts: P2[], r: number, n = 2, closed = false): P2[] {
  const out: P2[] = [];
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const p = pts[i];
    if (!closed && (i === 0 || i === N - 1)) { out.push(p); continue; }
    const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const d = Math.min(r, la * 0.45, lb * 0.45);
    if (d < 1e-6) { out.push(p); continue; }
    const s: P2 = [p[0] + (a[0] - p[0]) * d / la, p[1] + (a[1] - p[1]) * d / la], e: P2 = [p[0] + (b[0] - p[0]) * d / lb, p[1] + (b[1] - p[1]) * d / lb];
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]);
    }
  }
  return out;
}

/** Spin a [radius, y] profile around Y. Corners are bevelled by `bev`. */
export function lathe(profile: P2[], seg = 24, bev = 0.002, bn = 2): THREE.BufferGeometry {
  seg = sg(seg, 6); if (D < 0.6) bn = 1;
  const p = bev > 0 ? fillet2(profile, bev, bn) : profile;
  return lattice(p.map(([r, y]) => Array.from({ length: seg }, (_, j): V3 => {
    const a = j / seg * Math.PI * 2;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  })), true);
}
export const cyl = (r: number, h: number, seg = 20, bev = 0.0015) => lathe([[0, 0], [r, 0], [r, h], [0, h]], seg, bev);

/** Path helper: straight runs with rounded bends, like a real bent tube. */
export function bend(pts: V3[], r: number, n = 5): V3[] {
  n = sg(n, 2);
  const out: V3[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = pts[i - 1], b = pts[i + 1];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]), lb = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]);
    const d = Math.min(r, la * 0.48, lb * 0.48);
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t, q: V3 = [0, 0, 0];
      for (let c = 0; c < 3; c++) q[c] = u * u * (p[c] + (a[c] - p[c]) * d / la) + 2 * u * t * p[c] + t * t * (p[c] + (b[c] - p[c]) * d / lb);
      out.push(q);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
/** Smooth curve through points, for cables and hoses. `exact` keeps every step, for corrugations. */
export function spline(pts: V3[], n = 20, exact = false): V3[] {
  if (!exact) n = sg(n, 6);
  return new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))).getPoints(n).map(p => [p.x, p.y, p.z] as V3);
}

/** Tube along a path. `rad` may vary with 0..1 along it. Ends are closed with a tiny bevel. */
export function tube(path: V3[], rad: number | ((t: number) => number), seg = 10, squash: P2 = [1, 1]): THREE.BufferGeometry {
  seg = sg(seg, 5);
  const P = path.map(p => new THREE.Vector3(...p)), n = P.length;
  const len = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + P[i].distanceTo(P[i - 1]));
  const L = len[n - 1] || 1;
  const T = P.map((_, i) => new THREE.Vector3().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize());
  const N = new THREE.Vector3(0, 1, 0);
  if (Math.abs(T[0].y) > 0.9) N.set(1, 0, 0);
  N.addScaledVector(T[0], -N.dot(T[0])).normalize();
  const rows: V3[][] = [], vs: number[] = [];
  const B = new THREE.Vector3();
  const ring = (i: number, r: number, off: number) => {
    N.addScaledVector(T[i], -N.dot(T[i])).normalize(); B.crossVectors(T[i], N);
    rows.push(Array.from({ length: seg }, (_, j): V3 => {
      const a = j / seg * Math.PI * 2, c = Math.cos(a) * r * squash[0], s = Math.sin(a) * r * squash[1], q = P[i];
      return [q.x + N.x * c + B.x * s + T[i].x * off, q.y + N.y * c + B.y * s + T[i].y * off, q.z + N.z * c + B.z * s + T[i].z * off];
    }));
    vs.push(len[i] + off);
  };
  const R = (t: number) => typeof rad === 'number' ? rad : rad(t);
  const b0 = Math.min(0.0015, R(0) * 0.3);
  ring(0, 0, 0); ring(0, R(0) - b0, 0);
  for (let i = 0; i < n; i++) ring(i, R(len[i] / L), i === 0 ? b0 : i === n - 1 ? -b0 : 0);
  ring(n - 1, R(1) - b0, 0); ring(n - 1, 0, 0);
  const r0 = R(0.5);
  return lattice(rows, true, { uv: (i, j) => [j / seg * Math.PI * 2 * r0, vs[i]] });
}

/** One horizontal section of a loft: half width, half depth, corner radius, height, optional centre offset. */
export type Ring = [hw: number, hd: number, r: number, y: number, cx?: number, cz?: number];
/**
 * Stack of rounded rectangles along Y, the base of decks, shrouds, tanks and cushions.
 * Adds an aK attribute: how far a vertex moves outward when the machine is widened.
 */
export function loft(rings: Ring[], seg = 5, capB = true, capT = true, flip?: boolean): THREE.BufferGeometry {
  seg = sg(seg, 1);
  const all: Ring[] = rings.slice();
  if (capB) { const a = rings[0]; all.unshift([0, 0, 0, a[3], a[4], a[5]]); }
  if (capT) { const a = rings[rings.length - 1]; all.push([0, 0, 0, a[3], a[4], a[5]]); }
  const kv: number[] = [];
  const sx = [1, -1, -1, 1], sz = [1, 1, -1, -1];
  const rows = all.map(([hw, hd, r, y, cx = 0, cz = 0]) => {
    r = Math.min(r, hw, hd);
    const row: V3[] = [];
    for (let q = 0; q < 4; q++) for (let s = 0; s <= seg; s++) {
      const a = (q + s / seg) * Math.PI / 2;
      row.push([cx + sx[q] * (hw - r) + Math.cos(a) * r, y, cz + sz[q] * (hd - r) + Math.sin(a) * r]);
      kv.push(hw > 0 ? sx[q] : 0);
    }
    kv.push(hw > 0 ? 1 : 0); // wrap duplicate
    return row;
  });
  const g = lattice(rows, true, { flip });
  g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(kv), 1));
  return g;
}
/** Box with rounded vertical edges and bevelled rims, origin at the base centre. */
export function rbox(w: number, h: number, d: number, r = 0.01, bev = Math.min(0.004, h * 0.3, w * 0.3, d * 0.3), seg = 3): THREE.BufferGeometry {
  const a = w / 2, b = d / 2, q = bev * 0.3;
  if (D < 0.6) return loft([[a - bev, b - bev, Math.max(1e-4, r - bev), 0], [a, b, r, bev], [a, b, r, h - bev], [a - bev, b - bev, Math.max(1e-4, r - bev), h]], seg);
  return loft([[a - bev, b - bev, Math.max(1e-4, r - bev), 0], [a - q, b - q, r, q], [a, b, r, bev], [a, b, r, h - bev], [a - q, b - q, r, h - q], [a - bev, b - bev, Math.max(1e-4, r - bev), h]], seg);
}
/** Cheap block with a bevelled top and no underside, for treads and ribs that sit on something. */
export function nub(w: number, h: number, d: number, bev = 0.002): THREE.BufferGeometry {
  const a = w / 2, b = d / 2;
  return loft([[a, b, bev, 0], [a, b, bev, h - bev], [a - bev, b - bev, bev * 0.5, h]], 1, false);
}
/** Flat plate from a 2D outline (x,z), lying in XZ, thickness up. Star-shaped outlines only. */
export function plate(outline: P2[], h: number, round = 0.01, bev = 0.0015): THREE.BufferGeometry {
  const o = fillet2(outline, round, 3, true);
  let cx = 0, cz = 0;
  for (const p of o) { cx += p[0] / o.length; cz += p[1] / o.length; }
  const at = (inset: number, y: number) => o.map(([x, z]): V3 => {
    const dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1, f = inset < 0 ? 0 : 1 - inset / l;
    return [cx + dx * f, y, cz + dz * f];
  });
  return lattice([at(-1, 0), at(bev, 0), at(0, bev), at(0, h - bev), at(bev, h), at(-1, h)], true);
}
/** Hex bolt with washer, standing on Y = 0. */
export function bolt(r = 0.008): THREE.BufferGeometry[] {
  if (D < 0.6) return [lathe([[r * 1.5, 0], [r * 1.5, r * 0.25], [0, r * 0.25]], 6, 0), lathe([[r, r * 0.2], [r, r * 0.95], [0, r * 1.05]], 6, 0)];
  return [lathe([[0, 0], [r * 1.5, 0], [r * 1.5, r * 0.25], [0, r * 0.25]], 14, r * 0.08, 1), lathe([[0, r * 0.2], [r, r * 0.2], [r, r * 0.9], [r * 0.8, r * 1.05], [0, r * 1.05]], 6, r * 0.08, 1)];
}

export interface Put { p?: V3; r?: V3; s?: number | V3; /** outward shift per metre of extra half width, or keep the geometry's own */ k?: number | 'own' }

/** Collects parts into one vertex buffer. */
export class Builder {
  private pos: number[] = []; private nor: number[] = []; private uv: number[] = []; private col: number[] = []; private sf: number[] = []; private kk: number[] = []; private idx: number[] = [];
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];

  /** Run `fn` with everything it adds moved by this placement. */
  group(o: Put, fn: () => void) {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(mat(o))); fn(); this.stack.pop();
  }
  add(g: THREE.BufferGeometry | THREE.BufferGeometry[], s: Surf, o: Put = {}): this {
    if (Array.isArray(g)) { for (const q of g) this.add(q, s, o); return this; }
    const M = this.stack[this.stack.length - 1].clone().multiply(mat(o));
    _m3.getNormalMatrix(M);
    const flip = M.determinant() < 0;
    const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, a = g.attributes.aK, vc = g.attributes.color, base = this.pos.length / 3;
    _c.set(s.c);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(M); _n.fromBufferAttribute(n, i).applyMatrix3(_m3).normalize();
      this.pos.push(_v.x, _v.y, _v.z); this.nor.push(_n.x, _n.y, _n.z);
      this.uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
      if (vc) this.col.push(vc.getX(i), vc.getY(i), vc.getZ(i)); else this.col.push(_c.r, _c.g, _c.b);
      const kind = g.attributes.aKind ? g.attributes.aKind.getX(i) : s.k;
      this.sf.push(s.r, s.m, kind, 1);
      this.kk.push(o.k === 'own' && a ? a.getX(i) : typeof o.k === 'number' ? o.k : 0);
    }
    const ix = g.index;
    const n3 = ix ? ix.count : p.count;
    for (let i = 0; i < n3; i += 3) {
      const A = base + (ix ? ix.getX(i) : i), B = base + (ix ? ix.getX(i + 1) : i + 1), C = base + (ix ? ix.getX(i + 2) : i + 2);
      if (flip) this.idx.push(A, C, B); else this.idx.push(A, B, C);
    }
    return this;
  }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aSurf', new THREE.Float32BufferAttribute(this.sf, 4));
    g.setAttribute('aLow', new THREE.BufferAttribute(new Float32Array(this.pos.length / 3), 1));
    g.setIndex(this.idx);
    if (this.kk.some(k => k !== 0)) g.userData.stretch = { base: new Float32Array(this.pos), k: new Float32Array(this.kk) };
    return g;
  }
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function mat(o: Put): THREE.Matrix4 {
  const s = o.s ?? 1;
  return new THREE.Matrix4().compose(new THREE.Vector3(...(o.p ?? [0, 0, 0])), _q.setFromEuler(_e.set(...(o.r ?? [0, 0, 0]))), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
}

/** Push the vertices marked as stretchable outward by `extra` metres on each side. */
export function widen(g: THREE.BufferGeometry, extra: number) {
  const st = g.userData.stretch as { base: Float32Array; k: Float32Array } | undefined;
  if (!st) return;
  const a = g.attributes.position as THREE.BufferAttribute, arr = a.array as Float32Array;
  for (let i = 0; i < st.k.length; i++) if (st.k[i] !== 0) arr[i * 3] = st.base[i * 3] + st.k[i] * extra;
  a.needsUpdate = true;
  g.computeBoundingSphere();
}

/**
 * Contact shading baked per vertex: parts are splatted into a voxel grid and short rays are marched through it.
 * Gives the crevices between engine parts depth without screen-space AO.
 */
export function bakeAO(parts: { g: THREE.BufferGeometry; at?: V3; low?: number }[], cell = 0.013, reach = 0.13) {
  const box = new THREE.Box3();
  for (const { g, at = [0, 0, 0] } of parts) { g.computeBoundingBox(); box.union(g.boundingBox!.clone().translate(new THREE.Vector3(...at))); }
  box.expandByScalar(cell * 2);
  const nx = Math.ceil((box.max.x - box.min.x) / cell), ny = Math.ceil((box.max.y - box.min.y) / cell), nz = Math.ceil((box.max.z - box.min.z) / cell);
  const vox = new Uint8Array(nx * ny * nz), ox = box.min.x, oy = box.min.y, oz = box.min.z;
  for (const { g, at = [0, 0, 0] } of parts) {
    const p = g.attributes.position.array, ix = g.index!.array;
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
      const ax = p[a] + at[0] - ox, ay = p[a + 1] + at[1] - oy, az = p[a + 2] + at[2] - oz, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const n = Math.min(60, Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)) / (cell * 0.7)));
      for (let s = 0; s <= n; s++) for (let t = 0; t <= n - s; t++) {
        const S = s / n, Tt = t / n;
        vox[((az + uz * S + vz * Tt) / cell | 0) * nx * ny + ((ay + uy * S + vy * Tt) / cell | 0) * nx + ((ax + ux * S + vx * Tt) / cell | 0)] = 1;
      }
    }
  }
  const dirs: V3[] = [];
  for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + 0.5) / 26, r = Math.sqrt(1 - y * y), a = i * 2.399963; dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const steps = 6;
  for (const { g, at = [0, 0, 0], low } of parts) {
    // how much cut grass sticks here: a lot near the ground, hardly any at hand height
    const pl = g.attributes.position, lo = g.attributes.aLow.array as Float32Array;
    for (let i = 0; i < pl.count; i++) lo[i] = low ?? Math.exp(-Math.max(0, pl.getY(i) + at[1]) * 4.5);
    const p = g.attributes.position.array, n = g.attributes.normal.array, sf = g.attributes.aSurf.array as Float32Array;
    for (let i = 0; i < p.length / 3; i++) {
      const Nx = n[i * 3], Ny = n[i * 3 + 1], Nz = n[i * 3 + 2];
      const px = p[i * 3] + at[0] - ox + Nx * cell * 1.7, py = p[i * 3 + 1] + at[1] - oy + Ny * cell * 1.7, pz = p[i * 3 + 2] + at[2] - oz + Nz * cell * 1.7;
      let occ = 0, w = 0;
      for (const d of dirs) {
        const c = d[0] * Nx + d[1] * Ny + d[2] * Nz;
        if (c < 0.2) continue;
        w += c;
        for (let s = 0; s < steps; s++) {
          const l = reach * (s + 0.3) / steps;
          const X = (px + d[0] * l) / cell | 0, Y = (py + d[1] * l) / cell | 0, Z = (pz + d[2] * l) / cell | 0;
          if (py + oy + d[1] * l < 0) { occ += c * 0.6; break; }
          if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) break;
          if (vox[Z * nx * ny + Y * nx + X]) { occ += c * (1 - s / steps * 0.75); break; }
        }
      }
      sf[i * 4 + 3] = Math.max(0.12, 1 - occ / (w || 1));
    }
  }
}

/**
 * Append a coarse copy of the triangles for the shadow pass, reusing the same vertices so widening still works.
 * Vertices are grouped by cell and by facing, which keeps thin tubes from collapsing.
 */
export function addShadowLod(g: THREE.BufferGeometry, cell: number) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, src = g.index!.array, rep = new Map<number, number>(), id = new Uint32Array(p.length / 3);
  for (let i = 0; i < id.length; i++) {
    const a = i * 3, ax = Math.abs(n[a]), ay = Math.abs(n[a + 1]), az = Math.abs(n[a + 2]), m = ax > ay && ax > az ? 0 : ay > az ? 1 : 2;
    const key = ((((Math.floor(p[a] / cell) + 512) * 1024 + Math.floor(p[a + 1] / cell) + 512) * 1024 + Math.floor(p[a + 2] / cell) + 512) * 6) + m * 2 + (n[a + m] < 0 ? 1 : 0);
    let r = rep.get(key); if (r === undefined) rep.set(key, r = i); id[i] = r;
  }
  const seen = new Set<string>(), out: number[] = [];
  for (let i = 0; i < src.length; i += 3) {
    const a = id[src[i]], b = id[src[i + 1]], c = id[src[i + 2]]; if (a === b || b === c || a === c) continue;
    const k = [a, b, c].sort((x, y) => x - y).join(); if (seen.has(k)) continue; seen.add(k); out.push(a, b, c);
  }
  const ix = new Uint32Array(src.length + out.length); ix.set(src); ix.set(out, src.length);
  g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, src.length); g.userData.lod = [src.length, out.length];
}
/** Draw the coarse part of the index while shadows are rendered. */
export function castLod(o: THREE.Mesh) {
  const [n, m] = o.geometry.userData.lod as [number, number];
  o.castShadow = true;
  o.onBeforeShadow = () => { o.geometry.setDrawRange(n, m); };
  o.onAfterShadow = () => { o.geometry.setDrawRange(0, n); };
}
