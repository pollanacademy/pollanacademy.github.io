/** Cuts a merged mesh into squares of ground that share its vertices. In every square the pieces lie big to small, so a far square, or a shadow map, draws only the front of the list. */
import * as THREE from 'three';

const N = 64, LV = (s: number) => Math.max(0, Math.min(N - 1, Math.floor(N - 8 - 6 * Math.log2(Math.max(1e-4, s) / 0.02) + 0.999))); // six steps to a doubling, 2 cm near the end
/** `end[v]`: length of index that holds the pieces of levels 0..v, big ones first. */
export interface Slice { geo: THREE.BufferGeometry; box: THREE.Box3; end: Uint32Array }

/** `marks`: where in the index each piece starts. `cell`: side of a square, 0 for one slice. `mix` > 0 stirs the order, for leaves that should thin out evenly. */
export function slice(geo: THREE.BufferGeometry, marks: ArrayLike<number>, cell: number, mix = 0, least = 0): Slice[] {
  const I = geo.index!.array, P = geo.attributes.position.array, n = marks.length, lev = new Uint8Array(n), bin = new Int16Array(n).fill(-1), bins = new Map<number, number>(), out: Slice[] = [], count: Uint32Array[] = [];
  for (let m = 0; m < n; m++) {
    const s = marks[m], e = m + 1 < n ? marks[m + 1] : I.length; if (e <= s) continue;
    let k = I[s] * 3, x0 = P[k], y0 = P[k + 1], z0 = P[k + 2], x1 = x0, y1 = y0, z1 = z0;
    for (let i = s + 1; i < e; i++) { k = I[i] * 3; const x = P[k], y = P[k + 1], z = P[k + 2]; if (x < x0) x0 = x; else if (x > x1) x1 = x; if (y < y0) y0 = y; else if (y > y1) y1 = y; if (z < z0) z0 = z; else if (z > z1) z1 = z; }
    // side of the square it would fill: its two longer edges
    const a = x1 - x0, b = y1 - y0, c = z1 - z0; let size = Math.sqrt(Math.max(a * b, b * c, a * c)); if (size < least) continue;
    if (mix) size *= 1 - mix + 2 * mix * ((Math.imul(m + 1, 0x9e3779b1) >>> 0) / 4294967296);
    const key = cell ? Math.floor((x0 + x1) / 2 / cell) * 4096 + Math.floor((z0 + z1) / 2 / cell) : 0; let q = bins.get(key);
    if (q === undefined) { bins.set(key, q = out.length); out.push({ geo: new THREE.BufferGeometry(), box: new THREE.Box3(), end: new Uint32Array(N) }); count.push(new Uint32Array(N)); }
    bin[m] = q; const l = lev[m] = LV(size), lo = out[q].box.min, hi = out[q].box.max; count[q][l] += e - s;
    if (x0 < lo.x) lo.x = x0; if (y0 < lo.y) lo.y = y0; if (z0 < lo.z) lo.z = z0; if (x1 > hi.x) hi.x = x1; if (y1 > hi.y) hi.y = y1; if (z1 > hi.z) hi.z = z1;
  }
  const wide = geo.attributes.position.count > 65535, at = count.map(c => { const o = new Uint32Array(N); for (let l = 1; l < N; l++) o[l] = o[l - 1] + c[l - 1]; return o; });
  const idx = out.map((s, q) => { for (let l = 0; l < N; l++) s.end[l] = at[q][l] + count[q][l]; return wide ? new Uint32Array(s.end[N - 1]) : new Uint16Array(s.end[N - 1]); });
  for (let m = 0; m < n; m++) { const q = bin[m]; if (q < 0) continue; const to = idx[q], e = m + 1 < n ? marks[m + 1] : I.length; let o = at[q][lev[m]]; for (let i = marks[m]; i < e; i++) to[o++] = I[i]; at[q][lev[m]] = o; }
  out.forEach((s, q) => { for (const k in geo.attributes) s.geo.setAttribute(k, geo.attributes[k]); s.geo.setIndex(new THREE.BufferAttribute(idx[q], 1)); s.geo.boundingBox = s.box; s.geo.boundingSphere = s.box.getBoundingSphere(new THREE.Sphere()); });
  return out;
}
/** Length of index that covers every piece of at least `size` metres. */
export const upTo = (s: Slice, size: number) => (size <= 0 ? s.end[N - 1] : s.end[LV(size)]);
/** Length of index that covers about the first `f` (0..1) of it. */
export function share(s: Slice, f: number): number { const n = s.end[N - 1]; if (f >= 1) return n; let l = 0; while (l < N - 1 && s.end[l] < n * f) l++; return Math.min(s.end[l], Math.floor((n * f) / 3) * 3); }

/** One bare shape made of the big pieces of many meshes, for the shadow map that covers the whole town. */
export function shade(list: { geo: THREE.BufferGeometry; marks: ArrayLike<number> }[], least: number): THREE.BufferGeometry {
  const parts = list.map(({ geo, marks }) => ({ P: geo.attributes.position.array, idx: slice(geo, marks, 0, 0, least)[0]?.geo.index!.array ?? new Uint16Array(0) }));
  const out = new Uint32Array(parts.reduce((a, p) => a + p.idx.length, 0)), pos = new Float32Array(out.length * 3); let n = 0, o = 0;
  for (const { P, idx } of parts) { const to = new Int32Array(P.length / 3).fill(-1); for (const i of idx) { let k = to[i]; if (k < 0) { k = to[i] = n++; pos[k * 3] = P[i * 3]; pos[k * 3 + 1] = P[i * 3 + 1]; pos[k * 3 + 2] = P[i * 3 + 2]; } out[o++] = k; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 3), 3)); g.setIndex(new THREE.BufferAttribute(out, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
