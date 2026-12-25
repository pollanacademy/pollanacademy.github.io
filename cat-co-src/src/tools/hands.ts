/** Work gloves (smooth-blended capsules turned into one skin) and shirt sleeves. */
import * as THREE from 'three';
import { K, lattice, type V3 } from './build.ts';
import { fbm, vnoise } from '../core/noise.ts';

type Cap = { a: V3; b: V3; ra: number; rb: number };
const len3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
const capD = (c: Cap, x: number, y: number, z: number) => {
  const ux = c.b[0] - c.a[0], uy = c.b[1] - c.a[1], uz = c.b[2] - c.a[2], px = x - c.a[0], py = y - c.a[1], pz = z - c.a[2];
  const t = Math.min(1, Math.max(0, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz)));
  return len3(px - ux * t, py - uy * t, pz - uz * t) - (c.ra + (c.rb - c.ra) * t);
};
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

/** Skin a distance field with surface nets, then slide vertices onto the true surface. */
function skin(f: (x: number, y: number, z: number) => number, lo: V3, hi: V3, h: number): THREE.BufferGeometry {
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1);
  const [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz);
  // sample blocks coarsely first; only blocks the surface can reach are filled in
  const B = 5, far = h * B * 0.95 + 0.002;
  D.fill(1);
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(lo[0] + (i + B / 2 - 0.5) * h, lo[1] + (j + B / 2 - 0.5) * h, lo[2] + (k + B / 2 - 0.5) * h);
    const near = Math.abs(c) < far;
    for (let kk = k; kk < Math.min(nz, k + B); kk++) for (let jj = j; jj < Math.min(ny, j + B); jj++) for (let ii = i; ii < Math.min(nx, i + B); ii++)
      D[kk * nx * ny + jj * nx + ii] = near ? f(lo[0] + ii * h, lo[1] + jj * h, lo[2] + kk * h) : c;
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos: number[] = [], nor: number[] = [], idx: number[] = [];
  const at = (i: number, j: number, k: number) => k * nx * ny + j * nx + i;
  const E = h * 0.4, d = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0;
    const o = at(i, j, k);
    let neg = 0;
    for (let b = 0; b < 8; b++) { d[b] = D[o + (b & 1) + (b >> 1 & 1) * nx + (b >> 2) * nx * ny]; if (d[b] <= 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    for (let a = 0; a < 8; a++) for (let bit = 1; bit < 8; bit *= 2) if (!(a & bit)) {
      const b = a | bit;
      if (d[a] > 0 === d[b] > 0) continue;
      const t = d[a] / (d[a] - d[b]);
      sx += (a & 1) + (bit === 1 ? t : 0); sy += (a >> 1 & 1) + (bit === 2 ? t : 0); sz += (a >> 2) + (bit === 4 ? t : 0); c++;
    }
    let x = lo[0] + (i + sx / c) * h, y = lo[1] + (j + sy / c) * h, z = lo[2] + (k + sz / c) * h;
    let gx = 0, gy = 1, gz = 0;
    for (let s = 0; s < 2; s++) {
      gx = f(x + E, y, z) - f(x - E, y, z); gy = f(x, y + E, z) - f(x, y - E, z); gz = f(x, y, z + E) - f(x, y, z - E);
      const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      if (s === 0) { const v = Math.max(-h, Math.min(h, f(x, y, z))) * 0.8; x -= gx * v; y -= gy * v; z -= gz * v; }
    }
    id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz);
  }
  const quad = (a: number, b: number, c: number, d: number, f: boolean) => { if (f) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = D[at(i, j, k)] <= 0;
    if (s !== D[at(i + 1, j, k)] <= 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
    if (s !== D[at(i, j + 1, k)] <= 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
    if (s !== D[at(i, j, k + 1)] <= 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/**
 * Right hand closed around a bar that runs along X through the origin.
 * +Z is toward the wrist, +Y is the back of the hand side, the thumb is at -X. Mirror X for the left hand.
 */
export function gloveGeometry(cell = 0.0032): THREE.BufferGeometry {
  const pol = (x: number, deg: number, r: number): V3 => [x, Math.sin(deg * Math.PI / 180) * r, Math.cos(deg * Math.PI / 180) * r];
  const fingers: Cap[][] = [[-0.034, 0.97, 0], [-0.0118, 1.03, 4], [0.0105, 1, 1], [0.0312, 0.88, -9]].map(([x, s, tw], i) => {
    const r = 0.0118 * (i === 3 ? 0.9 : 1), fan = x * 0.12;
    const p = [pol(x * 0.96, 58 + tw, 0.0445 * s), pol(x + fan * 0.4, 140 + tw, 0.042 * s), pol(x + fan * 0.5, 212 + tw, 0.0335), pol(x + fan * 0.4, 274 + tw, 0.0305)];
    return [{ a: p[0], b: p[1], ra: r * 1.12, rb: r * 1.04 }, { a: p[1], b: p[2], ra: r * 1.06, rb: r }, { a: p[2], b: p[3], ra: r, rb: r * 0.9 }];
  });
  const palm: Cap[] = [
    ...fingers.map(([m], i): Cap => ({ a: m.a, b: [(-0.034 + i * 0.0217) * 0.62, 0.02, 0.095], ra: 0.0135, rb: 0.019 })),
    { a: [-0.026, 0.006, 0.05], b: [0.024, 0.004, 0.052], ra: 0.021, rb: 0.02 },
    { a: [-0.02, 0.006, 0.075], b: [0.02, 0.006, 0.08], ra: 0.021, rb: 0.021 },
    { a: [-0.012, 0.012, 0.098], b: [0.012, 0.012, 0.112], ra: 0.024, rb: 0.023 },
  ];
  const thumb: Cap[] = [
    { a: [-0.024, 0.006, 0.085], b: [-0.052, -0.004, 0.044], ra: 0.019, rb: 0.0155 },
    { a: [-0.052, -0.004, 0.044], b: [-0.056, -0.028, 0.012], ra: 0.0148, rb: 0.0132 },
    { a: [-0.056, -0.028, 0.012], b: [-0.045, -0.0365, -0.014], ra: 0.0134, rb: 0.0112 },
  ];
  const f = (x: number, y: number, z: number) => {
    let d = 1;
    if (z < 0.07) for (const g of fingers) {
      let e = 1;
      for (const c of g) e = smin(e, capD(c, x, y, z), 0.004);
      d = smin(d, e, 0.0022);
    }
    let p = 1;
    for (const c of palm) p = smin(p, capD(c, x, y, z), 0.014);
    let t = 1;
    for (const c of thumb) t = smin(t, capD(c, x, y, z), 0.005);
    d = smin(d, p, 0.008);
    d = smin(d, t, 0.012);
    // ribbed knit wrist that disappears into the sleeve
    const ry = 0.0225, el = (Math.hypot(x / 0.0285, (y - 0.0125) / ry) - 1) * ry;
    d = smin(d, Math.max(el - 0.0008 * Math.sin(Math.atan2(y - 0.0125, x) * 26), z - 0.152, 0.098 - z), 0.012);
    if (Math.abs(d) > 0.008) return d;
    // soft folds of cloth, strongest where the thumb and wrist bend
    return d + (vnoise(x * 95 + y * 60 + 50, z * 95 + 50) - 0.5) * 0.0022 * (z > 0.03 ? 1 : 0.35);
  };
  const g = skin(f, [-0.08, -0.06, -0.06], [0.062, 0.068, 0.162], cell);
  // dipped palm and fingertips, knitted back
  const p = g.attributes.position, col = new Float32Array(p.count * 3), kind = new Float32Array(p.count);
  const knit = new THREE.Color(0xb7a47e), dip = new THREE.Color(0x4c5a3a), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = (vnoise(x * 160 + 9, z * 160 + 9) - 0.5) * 0.006;
    const dipped = z < -0.021 + e || (z < 0.096 + e && y < (z > 0.02 ? 0.010 : 0.016) + e) || (x < -0.05 && y < -0.006 + e);
    kind[i] = dipped ? K.latex : K.knit;
    c.copy(dipped ? dip : knit); if (z > 0.108) c.multiplyScalar(0.72);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
  return g;
}

/** Shirt sleeve segment from the origin along +Z, `len` long, with folds gathered near the ends. */
export function sleeveGeometry(len: number, r0: number, r1: number, seed: number, cuff: boolean, low = false): THREE.BufferGeometry {
  const rows: V3[][] = [], N = low ? 14 : 22, M = low ? 16 : 24, us: number[] = [];
  const ring = (z: number, r: number, amp: number) => {
    rows.push(Array.from({ length: M }, (_, j): V3 => {
      const a = j / M * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const spiral = Math.sin(z * 95 + a * 1.2 + seed + 2.4 * fbm(ca * 1.4 + 5 + seed, z * 9 + 5, 2) * 3);
      const f = (spiral * 0.0032 + (fbm(ca * 1.6 + seed + 9, sa * 1.6 + z * 22 + 9, 3) - 0.5) * 0.017) * amp;
      return [ca * (r + f) * 1.04, sa * (r + f) * 0.98, z];
    }));
    us.push(z);
  };
  if (cuff) { ring(0.001, r0 * 0.7, 0); ring(0, r0 + 0.001, 0); ring(0.002, r0 + 0.004, 0.1); ring(0.03, r0 + 0.0045, 0.15); ring(0.032, r0 + 0.002, 0.2); }
  else { ring(-r0 * 0.7, r0 * 0.1, 0); ring(-r0 * 0.6, r0 * 0.6, 0.2); ring(-r0 * 0.3, r0 * 0.93, 0.6); }
  const z0 = cuff ? 0.036 : 0;
  for (let i = 0; i <= N; i++) { const t = i / N; ring(z0 + (len - z0) * t, r0 + (r1 - r0) * Math.sqrt(t), 0.35 + 0.9 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7); }
  ring(len + r1 * 0.45, r1 * 0.85, 0.6); ring(len + r1 * 0.75, r1 * 0.45, 0.3); ring(len + r1 * 0.85, 0, 0);
  return lattice(rows, true, { uv: (i, j) => [j / M * 0.24, us[i]] });
}
