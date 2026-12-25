/** Sculpting tools: distance fields, a mesher for them, edge collapse, and surfaces drawn over a field. Space: x right, y up, z FORWARD (flipped when the body is put together). */
export type Field = (x: number, y: number, z: number) => number;
export type V3 = [number, number, number];
export const clamp = (x: number, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const bell = (x: number, w: number) => Math.exp(-(x * x) / (w * w));
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
export const ell = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = Math.sqrt(a * a + b * b + c * c), g = Math.sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2);
  return g < 1e-6 ? -Math.min(rx, ry, rz) : k * (k - 1) / g;
};
export const ball = (x: number, y: number, z: number, cx: number, cy: number, cz: number, r: number) => Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r;
/** Capsule from a to b with a radius at each end. */
export const rod = (x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, ra: number, rb: number) => {
  const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz));
  return Math.sqrt((px - ux * t) ** 2 + (py - uy * t) ** 2 + (pz - uz * t) ** 2) - (ra + (rb - ra) * t);
};
/** Smooth curve through [x, y] points (monotone cubic). */
export function curve(p: readonly (readonly [number, number])[]) {
  const n = p.length, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
  const m = p.map((_, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return (x: number) => {
    if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0; while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
/** Grid lines from a to b with a step that depends on where they are. */
export function lines(a: number, b: number, step: (x: number) => number) { const o = [a]; while (o[o.length - 1] < b) o.push(o[o.length - 1] + step(o[o.length - 1])); return Float64Array.from(o); }

export interface Raw { pos: number[]; idx: number[] }
/** Surface nets over a grid with uneven lines. Blocks the surface cannot reach are skipped. */
export function nets(f: Field, X: Float64Array, Y: Float64Array, Z: Float64Array): Raw {
  const nx = X.length, ny = Y.length, nz = Z.length, D = new Float32Array(nx * ny * nz), B = 4, pos: number[] = [], idx: number[] = [];
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const i1 = Math.min(nx, i + B) - 1, j1 = Math.min(ny, j + B) - 1, k1 = Math.min(nz, k + B) - 1;
    const c = f((X[i] + X[i1]) / 2, (Y[j] + Y[j1]) / 2, (Z[k] + Z[k1]) / 2), far = Math.hypot(X[i1] - X[i], Y[j1] - Y[j], Z[k1] - Z[k]) * 0.62 + 0.002, near = Math.abs(c) < far;
    for (let kk = k; kk <= k1; kk++) for (let jj = j; jj <= j1; jj++) for (let ii = i; ii <= i1; ii++) D[(kk * ny + jj) * nx + ii] = near ? f(X[ii], Y[jj], Z[kk]) : c;
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), at = (i: number, j: number, k: number) => (k * ny + j) * nx + i, d = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = at(i, j, k); let neg = 0, sx = 0, sy = 0, sz = 0, c = 0;
    for (let b = 0; b < 8; b++) { d[b] = D[o + (b & 1) + ((b >> 1 & 1) + (b >> 2) * ny) * nx]; if (d[b] <= 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    for (let a = 0; a < 8; a++) for (let bit = 1; bit < 8; bit *= 2) if (!(a & bit) && d[a] > 0 !== d[a | bit] > 0) {
      const t = d[a] / (d[a] - d[a | bit]); sx += (a & 1) + (bit === 1 ? t : 0); sy += (a >> 1 & 1) + (bit === 2 ? t : 0); sz += (a >> 2) + (bit === 4 ? t : 0); c++;
    }
    id[o] = pos.length / 3; pos.push(mix(X[i], X[i + 1], sx / c), mix(Y[j], Y[j + 1], sy / c), mix(Z[k], Z[k + 1], sz / c));
  }
  const quad = (a: number, b: number, c: number, e: number, s: boolean) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; if (s) idx.push(a, b, c, a, c, e); else idx.push(a, c, b, a, e, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = D[at(i, j, k)] <= 0;
    if (s !== D[at(i + 1, j, k)] <= 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
    if (s !== D[at(i, j + 1, k)] <= 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
    if (s !== D[at(i, j, k + 1)] <= 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
  }
  return { pos, idx };
}

/** Edge collapse with quadric errors down to `target` triangles. `gain` says how much a place matters. */
export function simplify(m: Raw, target: number, gain?: Field): Raw {
  const P = Float64Array.from(m.pos), F = Int32Array.from(m.idx), nv = P.length / 3, Q = new Float64Array(nv * 10), G = new Float32Array(nv).fill(1), stamp = new Int32Array(nv), dead = new Uint8Array(F.length / 3), first = new Int32Array(nv).fill(-1), last = new Int32Array(nv), next = new Int32Array(F.length).fill(-1); // corners of each point, as a chain
  let live = F.length / 3;
  if (gain) for (let v = 0; v < nv; v++) G[v] = gain(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
  const plane = (v: number, a: number, b: number, c: number, d: number, w: number) => { const q = v * 10; Q[q] += w * a * a; Q[q + 1] += w * a * b; Q[q + 2] += w * a * c; Q[q + 3] += w * a * d; Q[q + 4] += w * b * b; Q[q + 5] += w * b * c; Q[q + 6] += w * b * d; Q[q + 7] += w * c * c; Q[q + 8] += w * c * d; Q[q + 9] += w * d * d; };
  const keys = new Float64Array(F.length);
  for (let f = 0; f < live; f++) {
    const a = F[f * 3], b = F[f * 3 + 1], c = F[f * 3 + 2], ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const e = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]);
    for (let i = 0; i < 3; i++) { const k = f * 3 + i, v = F[k], t = F[f * 3 + (i + 1) % 3]; plane(v, x, y, z, e, l * G[v]); if (first[v] < 0) first[v] = k; else next[last[v]] = k; last[v] = k; keys[k] = v < t ? v * nv + t : t * nv + v; }
  }
  keys.sort();
  let hc = new Float64Array(1 << 17), hi = new Int32Array(1 << 17), n = 0; const ea: number[] = [], eb: number[] = [], es: number[] = [];
  const cost = (a: number, b: number, x: number, y: number, z: number) => {
    const p = a * 10, q = b * 10;
    return x * (x * (Q[p] + Q[q]) + 2 * (y * (Q[p + 1] + Q[q + 1]) + z * (Q[p + 2] + Q[q + 2]) + Q[p + 3] + Q[q + 3])) + y * (y * (Q[p + 4] + Q[q + 4]) + 2 * (z * (Q[p + 5] + Q[q + 5]) + Q[p + 6] + Q[q + 6])) + z * (z * (Q[p + 7] + Q[q + 7]) + 2 * (Q[p + 8] + Q[q + 8])) + Q[p + 9] + Q[q + 9];
  };
  const best = [0, 0, 0];
  const place = (a: number, b: number) => {
    const A = a * 3, B = b * 3, mx = (P[A] + P[B]) / 2, my = (P[A + 1] + P[B + 1]) / 2, mz = (P[A + 2] + P[B + 2]) / 2; let c = cost(a, b, mx, my, mz); best[0] = mx; best[1] = my; best[2] = mz;
    for (let i = 0; i < 2; i++) { const v = i ? B : A, e = cost(a, b, P[v], P[v + 1], P[v + 2]); if (e < c) { c = e; best[0] = P[v]; best[1] = P[v + 1]; best[2] = P[v + 2]; } }
    return c;
  };
  const push = (a: number, b: number) => {
    const L = (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2, c = place(a, b) + L * L * 0.012 * (G[a] + G[b]);
    if (n === hc.length) { const o = hc, oi = hi; hc = new Float64Array(n * 2); hc.set(o); hi = new Int32Array(n * 2); hi.set(oi); }
    const e = ea.length; ea.push(a); eb.push(b); es.push(stamp[a] + stamp[b]);
    let i = n++; while (i > 0) { const p = i - 1 >> 1; if (hc[p] <= c) break; hc[i] = hc[p]; hi[i] = hi[p]; i = p; } hc[i] = c; hi[i] = e;
  };
  const pop = () => { const r = hi[0], c = hc[--n], v = hi[n]; let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && hc[k + 1] < hc[k]) k++; if (hc[k] >= c) break; hc[i] = hc[k]; hi[i] = hi[k]; i = k; } hc[i] = c; hi[i] = v; return r; };
  const rim = new Uint8Array(nv);
  for (let i = 0; i < keys.length; i++) if (keys[i] !== keys[i - 1] && keys[i] !== keys[i + 1]) { rim[Math.floor(keys[i] / nv)] = 1; rim[keys[i] % nv] = 1; }
  for (let i = 0; i < keys.length; i++) { if (keys[i] === keys[i - 1]) continue; const a = Math.floor(keys[i] / nv), b = keys[i] % nv; if (!rim[a] && !rim[b]) push(a, b); }
  const mark = new Int32Array(nv); let tick = 0; const gone = new Uint8Array(nv);
  const flips = (v: number, o: number) => {
    for (let q = first[v]; q >= 0; q = next[q]) {
      const i = q % 3, f = (q - i) / 3; if (dead[f]) continue; const s = F[f * 3 + (i + 1) % 3], t = F[f * 3 + (i + 2) % 3]; if (s === o || t === o) continue;
      const S = s * 3, T = t * 3, V = v * 3, ex = P[T] - P[S], ey = P[T + 1] - P[S + 1], ez = P[T + 2] - P[S + 2];
      let px = P[V] - P[S], py = P[V + 1] - P[S + 1], pz = P[V + 2] - P[S + 2]; const ax = ey * pz - ez * py, ay = ez * px - ex * pz, az = ex * py - ey * px;
      px = best[0] - P[S]; py = best[1] - P[S + 1]; pz = best[2] - P[S + 2]; const bx = ey * pz - ez * py, by = ez * px - ex * pz, bz = ex * py - ey * px, dot = ax * bx + ay * by + az * bz, lb = bx * bx + by * by + bz * bz;
      if (dot < 0 || dot * dot < 0.12 * (ax * ax + ay * ay + az * az) * lb || lb < 1e-18) return true;
    }
    return false;
  };
  while (live > target && n) {
    const e = pop(), a = ea[e], b = eb[e]; if (gone[a] || gone[b] || stamp[a] + stamp[b] !== es[e]) continue;
    let shared = 0; tick += 2;
    for (let q = first[a]; q >= 0; q = next[q]) { const f = Math.floor(q / 3); if (!dead[f]) for (let i = 0; i < 3; i++) mark[F[f * 3 + i]] = tick; }
    for (let q = first[b]; q >= 0; q = next[q]) { const f = Math.floor(q / 3); if (!dead[f]) for (let i = 0; i < 3; i++) { const v = F[f * 3 + i]; if (v !== a && v !== b && mark[v] === tick) { mark[v] = tick + 1; shared++; } } }
    if (shared > 2) continue; place(a, b); if (flips(a, b) || flips(b, a)) continue;
    P[a * 3] = best[0]; P[a * 3 + 1] = best[1]; P[a * 3 + 2] = best[2]; for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i]; G[a] = Math.max(G[a], G[b]);
    gone[b] = 1; stamp[a]++;
    for (let q = first[b]; q >= 0; q = next[q]) { const f = Math.floor(q / 3), o = f * 3; if (dead[f]) continue; if (F[o] === a || F[o + 1] === a || F[o + 2] === a) { dead[f] = 1; live--; } else F[q] = a; }
    next[last[a]] = first[b]; last[a] = last[b]; first[b] = -1; tick += 2; mark[a] = tick; let from = -1;
    for (let q = first[a]; q >= 0; q = next[q]) { const f = Math.floor(q / 3); if (dead[f]) continue; if (from < 0) first[a] = q; else next[from] = q; from = q; for (let i = 0; i < 3; i++) { const v = F[f * 3 + i]; if (mark[v] !== tick) { mark[v] = tick; if (!rim[v]) push(a, v); } } }
    if (from >= 0) { next[from] = -1; last[a] = from; } else first[a] = -1;
  }
  const map = new Int32Array(nv).fill(-1), pos: number[] = [], idx: number[] = [];
  for (let f = 0; f < dead.length; f++) if (!dead[f]) for (let i = 0; i < 3; i++) { const v = F[f * 3 + i]; if (map[v] < 0) { map[v] = pos.length / 3; pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } idx.push(map[v]); }
  return { pos, idx };
}

/** Way out of the field, written to `o`. */
export function grad(f: Field, x: number, y: number, z: number, e: number, o: number[]) {
  const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; o[0] = a / l; o[1] = b / l; o[2] = c / l; return l / (2 * e);
}
/** Slide points onto the surface. */
export function settle(m: Raw, f: Field, e = 0.0008, steps = 2) { const g = [0, 0, 0]; for (let i = 0; i < m.pos.length; i += 3) for (let s = 0; s < steps; s++) { const k = grad(f, m.pos[i], m.pos[i + 1], m.pos[i + 2], e, g), d = clamp(f(m.pos[i], m.pos[i + 1], m.pos[i + 2]) / Math.max(k, 0.3), -0.004, 0.004); for (let j = 0; j < 3; j++) m.pos[i + j] -= g[j] * d; } return m; }
/** Where a ray from inside leaves the field. */
export function hit(f: Field, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number) {
  let a = 0, b = far; const N = 14; // walk out until outside, then halve
  for (let i = 1; i <= N; i++) { const t = far * i / N; if (f(ox + dx * t, oy + dy * t, oz + dz * t) > 0) { b = t; break; } a = t; }
  for (let i = 0; i < 12; i++) { const t = (a + b) / 2; if (f(ox + dx * t, oy + dy * t, oz + dz * t) > 0) b = t; else a = t; }
  return (a + b) / 2;
}
/** A number for near, phone and far-away people. */
export const tier = <T>(d: number, near: T, mid: T, far: T): T => d > 0.7 ? near : d > 0.35 ? mid : far;
const h3 = (x: number, y: number, z: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise3(x: number, y: number, z: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const e = (c: number) => mix(mix(h3(i, j, c), h3(i + 1, j, c), u), mix(h3(i, j + 1, c), h3(i + 1, j + 1, c), u), v); return mix(e(k), e(k + 1), w);
}
/** Rounded ridges with sharp valleys, about -0.5..0.5: how cloth folds. */
export const ridge = (x: number, y: number, z: number) => { const n = Math.abs(noise3(x, y, z) * 2 - 1); return 0.5 - Math.min(1, n * 1.6); };
/** 0..1, how much sky a point on the surface sees. */
export const open = (f: Field, x: number, y: number, z: number, nx: number, ny: number, nz: number, r: number) => { const d = (k: number) => clamp(f(x + nx * k, y + ny * k, z + nz * k) / k); return 0.25 + 0.75 * (0.35 * d(r) + 0.35 * d(r * 2.5) + 0.3 * d(r * 6)); };
