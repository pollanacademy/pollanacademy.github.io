/** Cut to the people of the library: the hood of a jacket, and the skirts of a long tunic where they meet its waist. */
import { BufferAttribute, BufferGeometry } from 'three';
import { J } from '../rig.ts';
import { clamp, mix, ss, type V3 } from '../sculpt.ts';
import { Pack, sheet, Z } from '../skin.ts';

const TAU = Math.PI * 2, BINS = 36;
/** A hood that is down: a soft roll round the neck, broad and pointed on the back. Space of the sculpted clothes: z forward. */
export function hoodDown(woman: boolean, thin: boolean, d: number): Pack {
  const out = new Pack(), N = d > 0.7 ? 40 : d > 0.35 ? 22 : 14, M = d > 0.7 ? 14 : d > 0.35 ? 9 : 6, [rx, rf, rb, cz, yf, yb] = woman ? [0.082, 0.062, 0.050, -0.050, 1.372, 1.425] : [0.090, 0.082, 0.056, -0.004, 1.432, 1.498];
  out.add(sheet(N, M, true, (i, j, uv) => {
    const a = i / (N - 1) * TAU, c = Math.cos(a), bk = (0.5 - c * 0.5) ** 1.4, q = j % M / M * TAU, u = Math.cos(q), w = Math.sin(q), x = Math.sin(a) * rx, z = c * (c > 0 ? rf : rb), l = Math.hypot(x, z) || 1, ox = x / l, oz = z / l, peak = ss(2.2, Math.PI, a > Math.PI ? TAU - a : a);
    const th = mix(0.010, thin ? 0.018 : 0.026, bk), tall = mix(0.020, thin ? 0.062 : 0.080, bk) + 0.045 * peak, fold = 1 + 0.10 * Math.sin(a * 7 + q) * bk, r = mix(0.004, 0.030, bk) + u * mix(0.004, -0.010, bk) + w * th * fold;
    uv[0] = 0; uv[1] = 1; return [x + ox * r, mix(yf, yb, 0.5 - c * 0.5) + mix(0.008, -0.012, bk) - 0.030 * peak + u * tall * 0.5 * fold, cz + z + oz * r - bk * 0.006] as V3;
  }), { zone: Z.top, weigh: (_x, y, _z, b) => { const k = 0.25 * ss(yf, yb + 0.03, y); b.add(J.chest, 1 - k); b.add(J.neck, k); }, brush: (_x, _y, _z, _nx, ny, _nz, p, i) => { p.ao = 0.42 + 0.58 * clamp(0.5 + Math.sin(i % (M + 1) / M * TAU) * 0.7) * clamp(0.78 + ny * 0.4); p.more = 1; } });
  return out;
}
/** Brings the skirts of a tunic to the width of the shirt they hang from; further down they keep their own. */
export function joinWaist(t: Pack, body: BufferGeometry): void {
  const P = body.attributes.position, zone = body.attributes.aSurf, C = -0.012, want = new Float32Array(BINS), have = new Float32Array(BINS), bin = (x: number, z: number) => Math.floor(((Math.atan2(x, z) / TAU + 1) % 1) * BINS) % BINS;
  for (let i = 0, n = body.userData.main as number, ix = body.index!; i < n; i++) { const v = ix.getX(i), y = P.getY(v); if (Math.round(zone.getX(v)) !== 2 || y < 0.925 || y > 1.02 || Math.abs(P.getX(v)) > 0.24) continue; const x = P.getX(v), z = -P.getZ(v) - C, b = bin(x, z); want[b] = Math.max(want[b], Math.hypot(x, z)); }
  for (let i = 0; i < t.pos.length; i += 3) if (t.pos[i + 1] > 0.94) { const x = t.pos[i], z = t.pos[i + 2] - C, b = bin(x, z); have[b] = Math.max(have[b], Math.hypot(x, z)); }
  const soft = (a: Float32Array) => a.map((_, i) => { let s = 0, w = 0; for (let k = -3; k <= 3; k++) { const v = a[(i + k + BINS) % BINS]; if (v) { s += v * (4 - Math.abs(k)); w += 4 - Math.abs(k); } } return w ? s / w : 0; }), W = soft(want), H = soft(have);
  for (let i = 0; i < t.pos.length; i += 3) { const x = t.pos[i], z = t.pos[i + 2] - C, b = ((Math.atan2(x, z) / TAU + 1) % 1) * BINS - 0.5, i0 = (Math.floor(b) + BINS) % BINS, i1 = (i0 + 1) % BINS, f = b - Math.floor(b), h = mix(H[i0], H[i1], f), w = mix(W[i0], W[i1], f); if (!h || !w) continue; const k = mix(1, clamp((w - 0.004) / h, 0.75, 1.35), ss(0.70, 0.93, t.pos[i + 1])); t.pos[i] = x * k; t.pos[i + 2] = z * k + C; }
}
/** Three strands plaited, in lobes that take turns, with a band and a tuft at the end. */
export function plait(d: number): Pack {
  const out = new Pack(), N = d > 0.7 ? 9 : d > 0.35 ? 6 : 4, M = d > 0.7 ? 12 : d > 0.35 ? 8 : 6, K = 13, path = (t: number): V3 => [0, mix(1.590, 1.255, t), -(0.158 + 0.014 * Math.sin(t * Math.PI) - 0.004 * t)], weigh = (_x: number, y: number, _z: number, b: { add(j: number, w: number): void }) => { const t = ss(1.54, 1.32, y), k = ss(1.585, 1.55, y); b.add(J.head, 1 - k); b.add(J.hairA, k * (1 - t)); b.add(J.hairB, k * t); };
  const lobe = (c: V3, r: V3, lean: number, zone: number) => { const cs = Math.cos(lean), sn = Math.sin(lean); out.add(sheet(N, M, true, (i, j, uv) => { const p = i / (N - 1) * Math.PI, a = j % M / M * TAU, x = Math.sin(p) * Math.cos(a) * r[0], y = Math.cos(p) * r[1], z = Math.sin(p) * Math.sin(a) * r[2]; uv[0] = j / M * 0.05; uv[1] = y * 0.6 + 0.5; return [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs, c[2] + z]; }, c), { zone, weigh, brush: (x, y, _z, _a, _b, nz, p) => { p.ao = (0.42 + 0.58 * clamp(Math.hypot(x - c[0] * 0.2, y - c[1]) / 0.02)) * clamp(0.75 - nz * 0.35); p.more = 0.5; p.tint = 0.45; } }); };
  for (let i = 0; i < K; i++) { const t = i / (K - 1) * 0.86, c = path(t), s = i % 2 ? 1 : -1, w = mix(1.08, 0.62, t); lobe([c[0] + s * 0.0088 * w, c[1], c[2]], [0.0172 * w, 0.0330 * w, 0.0165 * w], s * 0.55, Z.hair); }
  const e = path(0.90); lobe(e, [0.0095, 0.0065, 0.0095], 0, Z.scarf); lobe([e[0], e[1] - 0.030, e[2] + 0.002], [0.0105, 0.030, 0.0095], 0, Z.hair); return out;
}
/** The woman's shirt came without its yoke under the nape: puts it in, plain, as part of the span that is drawn first. */
export function yoke(g: BufferGeometry, main: number): { g: BufferGeometry; main: number } {
  const P = g.attributes.position, zone = g.attributes.aSurf, n = P.count, cols = 9, rows = 4, spots: V3[] = [], near: number[] = [], shirt: number[] = [], old = g.index!; for (let i = 0; i < main; i++) { const v = old.getX(i); if (Math.round(zone.getX(v)) === 2 && P.getY(v) > 1.30 && P.getZ(v) > 0.03) shirt.push(v); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t = r / (rows - 1), s = c / (cols - 1) * 2 - 1, bulge = 0.005 * Math.sin(t * Math.PI); spots.push([s * mix(0.085, 0.057, t), mix(1.375, 1.437, t), mix(0.1385 - 0.003 * s * s, 0.119 - 0.018 * s * s, t) + bulge]); }
  for (const q of spots) { let best = 9, v = shirt[0]; for (const k of shirt) { const e = Math.hypot(P.getX(k) - q[0], P.getY(k) - q[1], P.getZ(k) - q[2]); if (e < best) { best = e; v = k; } } near.push(v); }
  const plain = near[Math.floor(cols / 2)], add: number[] = []; for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) { const a = n + r * cols + c, b = a + 1, u = a + cols, w = u + 1; add.push(a, b, u, b, w, u); }
  const out = new BufferGeometry(); for (const [k, a] of Object.entries(g.attributes) as [string, BufferAttribute][]) {
    const T = a.array.constructor as new (n: number) => Float32Array, z = a.itemSize, arr = new T((n + spots.length) * z); arr.set(a.array as Float32Array); spots.forEach((q, i) => { for (let c = 0; c < z; c++) arr[(n + i) * z + c] = a.array[(k === 'uv' || k === 'aSurf' ? plain : near[i]) * z + c]; if (k === 'position') arr.set(q, (n + i) * z); if (k === 'normal') arr.set([q[0] * 2.2, 0.42, 0.88].map((v, _, l) => Math.round(v / Math.hypot(...l) * 127)), (n + i) * z); });
    out.setAttribute(k, new BufferAttribute(arr, z, a.normalized));
  }
  const I = new (n + spots.length > 65535 ? Uint32Array : Uint16Array)(old.count + add.length); for (let i = 0; i < old.count; i++) I[i < main ? i : i + add.length] = old.getX(i); I.set(add, main); out.setIndex(new BufferAttribute(I, 1)); return { g: out, main: main + add.length };
}
