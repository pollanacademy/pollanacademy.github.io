/** Foil on finished bodywork: takes the painted triangles of a body, cuts them to a rectangle and lays them a hair above the paint, so that stripes and letters follow every curve and stop at every gap. */
import { Kit, type V3 } from '../../world/kit.ts';
import { Z } from '../../vehicles/paint.ts';
import type { Cell } from '../../vehicles/carbadge.ts';

export type View = 'right' | 'left' | 'top' | 'front' | 'back';
/** Which way one looks: the axis along the line of writing, the upright one, and the one that points at the reader. */
const AXES: Record<View, [number, number, number, 1 | -1]> = { right: [2, 1, 0, 1], left: [2, 1, 0, -1], top: [0, 2, 1, 1], front: [0, 1, 2, -1], back: [0, 1, 2, 1] };
type P = [number, number, number, number, number, number];
export interface Foil { view: View; /** along the line of writing: where it starts and where it ends */ h: [number, number]; /** upper and lower edge; seen from above the far and the near one */ v: [number, number]; cell: Cell; off?: number; /** how squarely the paint must face the reader, 0..1 */ face?: number; /** only paint this far out toward the reader */ from?: number; /** lets the foil follow a line: middle and half the height at a place along it; `v` is then counted in halves, 1 at the top */ along?: (a: number) => [number, number] }
/** Lay one foil on `src`, whose origin stands at `at` in the vehicle. `out` is drawn in vehicle space. */
export function lay(out: Kit, src: Kit, f: Foil, at: V3 = [0, 0, 0]) {
  const [a, b, c, dir] = AXES[f.view], off = f.off ?? 0.003, face = f.face ?? 0.35, h0 = Math.min(...f.h), h1 = Math.max(...f.h), v0 = Math.min(...f.v), v1 = Math.max(...f.v), pos = src['pos'], nor = src['nor'], srf = src['srf'], ix = src['idx'], done = new Map<number, number>();
  out.mat(Z.plain, 0xffffff, { weather: 0, vary: 0, rough: 0.35 });
  const uv = (p: P): [number, number] => [f.cell[0] + ((p[a] - f.h[0]) / (f.h[1] - f.h[0])) * (f.cell[2] - f.cell[0]), f.cell[1] + ((p[b] - f.v[0]) / (f.v[1] - f.v[0])) * (f.cell[3] - f.cell[1])];
  const flat = (q: number, w: number) => { if (!f.along) return q; const [m, h] = f.along(w); return (q - m) / h; }, high = (i: number) => flat(pos[i * 3 + b] + at[b], pos[i * 3 + a] + at[a]);
  const put = (p: P) => { const t = uv(p), q = [p[0], p[1], p[2]]; if (f.along) { const [m, h] = f.along(p[a]); q[b] = m + p[b] * h; } return out.v(q[0] + p[3] * off, q[1] + p[4] * off, q[2] + p[5] * off, p[3], p[4], p[5], ...t); };
  const cut = (poly: P[], k: number, lim: number, s: number) => { const r: P[] = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], d = (p[k] - lim) * s, e = (q[k] - lim) * s; if (d >= 0) r.push(p); if (d >= 0 !== e >= 0) { const t = d / (d - e); r.push(p.map((x, j) => x + (q[j] - x) * t) as P); } }); return r; };
  for (let t = 0; t < src.ni; t += 3) {
    const id = [ix[t], ix[t + 1], ix[t + 2]]; if ((srf[id[0] * 4] & 31) !== Z.paint) continue;
    if (id.every(i => pos[i * 3 + a] + at[a] < h0) || id.every(i => pos[i * 3 + a] + at[a] > h1) || id.every(i => high(i) < v0) || id.every(i => high(i) > v1)) continue;
    if (id.reduce((s, i) => s + nor[i * 4 + c], 0) * dir < face * 381) continue; if (f.from !== undefined && id.some(i => (pos[i * 3 + c] + at[c]) * dir < f.from!)) continue;
    const poly = id.map((i): P => { const n = [0, 1, 2].map(k => nor[i * 4 + k] / 127), l = Math.hypot(...n) || 1, q: P = [pos[i * 3] + at[0], pos[i * 3 + 1] + at[1], pos[i * 3 + 2] + at[2], n[0] / l, n[1] / l, n[2] / l]; q[b] = flat(q[b], q[a]); return q; }), [A, B, C] = poly;
    const g = (B[a] - A[a]) * (C[b] - A[b]) - (B[b] - A[b]) * (C[a] - A[a]), turn = g * dir * (f.view === 'top' || a === 2 ? -1 : 1) < 0; if (Math.abs(g) < 1e-12) continue;
    const inside = poly.every(p => p[a] >= h0 && p[a] <= h1 && p[b] >= v0 && p[b] <= v1);
    const n = inside ? id.map((i, k) => { let q = done.get(i); if (q === undefined) done.set(i, q = put(poly[k])); return q; }) : cut(cut(cut(cut(poly, a, h0, 1), a, h1, -1), b, v0, 1), b, v1, -1).map(put);
    for (let i = 2; i < n.length; i++) if (turn) out.tri(n[0], n[i], n[i - 1]); else out.tri(n[0], n[i - 1], n[i]);
  }
}
/** The same foil on both flanks, each to be read from its own side. */
export const flanks = (z: number, w: number, v: [number, number], cell: Cell, more: Partial<Foil> = {}): Foil[] => [{ view: 'right', h: [z + w / 2, z - w / 2], v, cell, ...more }, { view: 'left', h: [z - w / 2, z + w / 2], v, cell, ...more }];
/** Move every triangle that lies wholly within a box out of `src` into `to`, or drop it. `zone` keeps to one kind of surface. */
export function take(src: Kit, lo: V3, hi: V3, zone?: number, to?: Kit) {
  const pos = src['pos'], ix = src['idx'], srf = src['srf'], nor = src['nor'], col = src['col'], map = new Map<number, number>(); let n = 0;
  const inside = (i: number) => [0, 1, 2].every(k => pos[i * 3 + k] >= lo[k] && pos[i * 3 + k] <= hi[k]) && (zone === undefined || (srf[i * 4] & 31) === zone);
  for (let t = 0; t < src.ni; t += 3) {
    const q = [ix[t], ix[t + 1], ix[t + 2]]; if (!q.every(inside)) { ix[n++] = q[0]; ix[n++] = q[1]; ix[n++] = q[2]; continue; } if (!to) continue;
    const r = q.map(i => { let j = map.get(i); if (j === undefined) { j = to.v(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nor[i * 4], nor[i * 4 + 1], nor[i * 4 + 2], 0, 0); map.set(i, j); for (let k = 0; k < 4; k++) { to['col'][j * 4 + k] = col[i * 4 + k]; to['srf'][j * 4 + k] = srf[i * 4 + k]; } } return j; }); to.tri(r[0], r[1], r[2]);
  }
  src.ni = n;
}
