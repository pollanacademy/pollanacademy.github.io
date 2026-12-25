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

/** Metacarpal spread: finger rows run together toward the wrist. */
const ROW = [-0.0318, -0.0106, 0.0104, 0.0304];

/**
 * Right hand in a leather work glove, closed around a bar that runs along X through the origin.
 * +Z is toward the wrist, +Y is the back of the hand side, the thumb is at -X. Mirror X for the left hand.
 * uv is (across the knuckles, along the hand from cuff to fingertip) in metres, for stitching and creases.
 */
export function gloveGeometry(cell = 0.0032): THREE.BufferGeometry {
  const pol = (x: number, deg: number, r: number): V3 => [x, Math.sin(deg * Math.PI / 180) * r, Math.cos(deg * Math.PI / 180) * r];
  const mid = (a: V3, b: V3, out: number): V3 => { const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], l = Math.hypot(m[1], m[2]) || 1; return [m[0], m[1] * (1 + out / l), m[2] * (1 + out / l)]; };
  // knuckle, middle joint, end joint, tip: the first bone lies over the top of the bar where the player sees it
  const fingers: Cap[][] = ROW.map((x, i) => {
    const s = [0.98, 1.05, 1.01, 0.9][i], tw = [2, 6, 2, -7][i], r = [0.0104, 0.0107, 0.0103, 0.0092][i], fan = [-0.0016, -0.0004, 0.0008, 0.0026][i];
    const p = [pol(x, 38 + tw, 0.0505 * s), pol(x + fan, 112 + tw, 0.0435 * s), pol(x + fan, 176 + tw, 0.0335), pol(x + fan * 0.5, 232 + tw, 0.0305)];
    const m1 = mid(p[0], p[1], 0.0055), m2 = mid(p[1], p[2], 0.002);
    return [
      { a: p[0], b: m1, ra: r * 1.16, rb: r * 0.98 }, { a: m1, b: p[1], ra: r * 0.98, rb: r * 1.09 },
      { a: p[1], b: m2, ra: r * 1.09, rb: r * 0.95 }, { a: m2, b: p[2], ra: r * 0.95, rb: r },
      { a: p[2], b: p[3], ra: r, rb: r * 0.88 },
    ];
  });
  const palm: Cap[] = [
    ...fingers.map(([m], i): Cap => ({ a: m.a, b: [ROW[i] * 0.6, 0.0195, 0.1], ra: 0.0112, rb: 0.0135 })),
    { a: [-0.026, 0.012, 0.052], b: [0.023, 0.010, 0.054], ra: 0.0155, rb: 0.0145 },
    { a: [-0.019, 0.008, 0.078], b: [0.018, 0.008, 0.082], ra: 0.0175, rb: 0.0165 },
    { a: [-0.0085, 0.0125, 0.1], b: [0.0085, 0.0125, 0.114], ra: 0.0205, rb: 0.0205 },
  ];
  const thumb: Cap[] = [
    { a: [-0.017, 0.007, 0.09], b: [-0.0475, 0.006, 0.056], ra: 0.0165, rb: 0.0136 },
    { a: [-0.0475, 0.006, 0.056], b: [-0.0555, -0.006, 0.034], ra: 0.0136, rb: 0.0112 },
    { a: [-0.0555, -0.006, 0.034], b: [-0.0535, -0.0235, 0.018], ra: 0.0112, rb: 0.0122 },
    { a: [-0.0535, -0.0235, 0.018], b: [-0.041, -0.0325, -0.006], ra: 0.0122, rb: 0.0098 },
  ];
  const f = (x: number, y: number, z: number) => {
    let d = 1;
    if (z < 0.07) for (const g of fingers) {
      let e = 1;
      for (const c of g) e = smin(e, capD(c, x, y, z), 0.003);
      d = smin(d, e, 0.0014);
    }
    let p = 1;
    for (const c of palm) p = smin(p, capD(c, x, y, z), 0.0075);
    let t = 1;
    for (const c of thumb) t = smin(t, capD(c, x, y, z), 0.004);
    d = smin(d, p, 0.0055);
    d = smin(d, t, 0.011);
    // gathered at the wrist, then a short flared cuff that tucks into the sleeve
    const fl = Math.min(1, Math.max(0, (z - 0.106) / 0.02)), ry = 0.0205 + 0.0035 * fl, el = (Math.hypot(x / (0.0265 + 0.0035 * fl), (y - 0.0125) / ry) - 1) * ry;
    d = smin(d, Math.max(el, z - 0.144, 0.1 - z), 0.007);
    if (Math.abs(d) > 0.006) return d;
    // broad soft creases across the back and at the wrist; fingers stay clean
    const w = Math.min(1, Math.max(0, (z - 0.045) / 0.03));
    return d + (vnoise(x * 34 + 50, z * 105 + y * 40 + 50) - 0.5) * 0.0017 * w + Math.sin(z * 520 + x * 45) * 0.00045 * Math.max(0, 1 - Math.abs(z - 0.103) / 0.013);
  };
  const g = skin(f, [-0.074, -0.05, -0.062], [0.05, 0.062, 0.152], cell);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), kind = new Float32Array(p.count).fill(K.knit), uv = new Float32Array(p.count * 2);
  const hide = new THREE.Color(0x9c783f), dark = new THREE.Color(0x4a3c26), trim = new THREE.Color(0x24282a), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), isThumb = x < -0.0425 && z < 0.07 || z >= 0.045 && x < -0.046;
    let th = Math.atan2(y, z); if (th < -0.6) th += Math.PI * 2;
    const u = x / (z > 0.04 ? 1 - 0.4 * Math.min(1, (z - 0.04) / 0.06) : 1);
    uv[i * 2] = isThumb ? 1 : u; uv[i * 2 + 1] = isThumb ? 0.035 : z > 0.04 ? z : 0.04 - (th - 0.66) * 0.045;
    // handled leather: darker in the palm, at the fingertips and round the cuff
    const grime = Math.min(1, Math.max(0, z < 0.04 ? (th - 2.2) * 0.8 : (0.012 - y) * 45));
    c.copy(hide).lerp(dark, grime * 0.75); if (z > 0.1025) c.copy(trim);
    else if (!isThumb && z < 0.04 && th > 1.62) c.lerp(trim, 0.8); // reinforced fingertips
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/**
 * Denim sleeve segment from the origin along +Z, `len` long. Folds are few and soft, and gather toward the elbow.
 * `bend` is the end that sits at the elbow (0 start, 1 end). uv.y gets +1 on the segment without a cuff.
 */
export function sleeveGeometry(len: number, r0: number, r1: number, seed: number, cuff: boolean, low = false): THREE.BufferGeometry {
  const rows: V3[][] = [], N = low ? 16 : 40, M = low ? 18 : 40, us: number[] = [], bend = cuff ? 1 : 0;
  const ring = (z: number, r: number, amp: number) => {
    const t = Math.min(1, Math.max(0, z / len)), near = Math.exp(-(((t - bend) / 0.32) ** 2)), wr = cuff ? Math.exp(-(((t - 0.16) / 0.1) ** 2)) : 0;
    rows.push(Array.from({ length: M }, (_, j): V3 => {
      const a = j / M * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const wander = fbm(ca * 0.9 + 5 + seed, sa * 0.9 + z * 7 + 5, 2) * 5;
      const cross = Math.sin(z * 150 + wander + ca * 1.4) * (0.0021 * near + 0.0013 * wr); // rings of cloth where it bunches
      const f = (cross + (fbm(ca * 0.8 + seed + 9, sa * 0.8 + z * 8 + 9, 2) - 0.5) * 0.008) * amp;
      return [ca * (r + f) * 1.03, sa * (r + f) * 0.97, z];
    }));
    us.push(z + (cuff ? 0 : 1));
  };
  if (cuff) { ring(0.004, r0 * 0.7, 0); ring(0, r0 - 0.001, 0); ring(0.0015, r0 + 0.0015, 0); ring(0.02, r0 + 0.0022, 0.05); ring(0.0375, r0 + 0.0022, 0.05); ring(0.0395, r0 + 0.0004, 0.05); }
  else { ring(-r0 * 0.7, r0 * 0.1, 0); ring(-r0 * 0.6, r0 * 0.6, 0.2); ring(-r0 * 0.3, r0 * 0.93, 0.6); }
  const z0 = cuff ? 0.043 : 0;
  for (let i = 0; i <= N; i++) { const t = i / N; ring(z0 + (len - z0) * t, r0 + (cuff ? 0.0035 * Math.min(1, t * 8) : 0) + (r1 - r0 - (cuff ? 0.0035 : 0)) * t ** 0.8, cuff ? Math.min(1, 0.25 + t * 4) : 1); }
  ring(len + r1 * 0.45, r1 * 0.85, 0.6); ring(len + r1 * 0.75, r1 * 0.45, 0.3); ring(len + r1 * 0.85, 0, 0);
  return lattice(rows, true, { uv: (i, j) => [j / M * 0.24, us[i]] });
}
