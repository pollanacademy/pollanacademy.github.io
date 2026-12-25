/** Hats, glasses and a backpack. Head pieces are drawn in face space: origin under the chin, z forward. */
import { CHIN, EYE, FORE, fromArm, HEAD_F, J, S, side, UPPER, upper, type Shape, type Weigh } from './rig.ts';
import { bell, clamp, curve, ell, grad, hit, mix, smax, ss, tier, type Field, type V3 } from './sculpt.ts';
import { cord, cross, Pack, sheet, unit, Z } from './skin.ts';
import type { Look } from './types.ts';

const TAU = Math.PI * 2, on: Weigh = (_x, _y, _z, b) => b.add(J.head, 1), up = (p: V3): V3 => [p[0], p[1] + CHIN, p[2] + HEAD_F], turn = (a: number) => Math.abs(a > Math.PI ? a - TAU : a);
type Kind = Exclude<NonNullable<Look['hat']>, 'none'>;
/** Inside of each hat, and how low it comes at an angle (0 front, pi back). */
const crown: Field = (x, y, z) => { const f = smax(ell(x, y, z, 0, 0.146, -0.013, 0.0885, 0.110, 0.1115), y - 0.252, 0.05); return f; }, BR = 0.206, BH = 0.172, TILT = 0.10;
const cone: Field = (x, y, z) => { const c = Math.cos(TILT), s = Math.sin(TILT), b = z + 0.014, a = y - 0.148, v = a * c - b * s, w = b * c + a * s, r = Math.sqrt(x * x + w * w), t = r / BR; return (v - BH * (1 - t) - 0.010 * Math.sin(Math.PI * Math.min(1, t))) * 0.77; };
const EDGE: Record<Kind, (a: number) => number> = { cap: a => mix(0.169, 0.112, ss(0.4, 2.6, turn(a))) - 0.004 * bell(turn(a) - 1.7, 0.4), bucket: a => mix(0.166, 0.122, ss(0.5, 2.6, turn(a))), nonla: () => 0.1 };
/** Hair under a hat lies flat, and what nobody can see of it goes. */
export function press(p: Pack, hat: Look['hat']) {
  if (!hat || hat === 'none') return p; const f = hat === 'nonla' ? cone : crown, edge = EDGE[hat], g = [0, 0, 0], n = p.pos.length / 3, gone = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = p.pos[i * 3], z = p.pos[i * 3 + 2] - HEAD_F; let y = p.pos[i * 3 + 1] - CHIN; const e = edge(Math.atan2(x, z + 0.012)), k = ss(e - 0.030, e + 0.004, y); if (hat !== 'nonla' && y > e + 0.014) gone[i] = 1; if (k <= 0) continue;
    let px = x, pz = z; for (let s = 0; s < 3; s++) { const d = (f(px, y, pz) + (hat === 'nonla' ? 0.007 : 0.0045)) * k; if (d <= 0) break; const l = grad(f, px, y, pz, 0.002, g), m = d / Math.max(l, 0.5); px -= g[0] * m; y -= g[1] * m; pz -= g[2] * m; } p.pos[i * 3] = px; p.pos[i * 3 + 1] = y + CHIN; p.pos[i * 3 + 2] = pz + HEAD_F;
  }
  const idx: number[] = []; for (let i = 0; i < p.idx.length; i += 3) if (!(gone[p.idx[i]] && gone[p.idx[i + 1]] && gone[p.idx[i + 2]])) idx.push(p.idx[i], p.idx[i + 1], p.idx[i + 2]); p.idx = idx; return p;
}

export function hat(kind: Kind, d: number): Pack {
  const out = new Pack(), O: V3 = [0, 0.135, -0.012], N = tier(d, 40, 24, 14), edge = EDGE[kind];
  if (kind === 'nonla') { // palm leaf over sixteen hoops, tied under the chin
    const R = tier(d, 9, 5, 3), M = tier(d, 44, 26, 16), c = Math.cos(TILT), s = Math.sin(TILT), at = (t: number, a: number, off = 0): V3 => { const r = t * BR, v = BH * (1 - t) + 0.010 * Math.sin(Math.PI * t) + off - (t < 0.06 ? 0.004 : 0), w = Math.cos(a) * r; return up([Math.sin(a) * r, 0.148 + v * c + w * s, -0.014 + w * c - v * s]); };
    out.add(sheet(R + 1, M, true, (i, j, uv) => { const t = Math.max(0.004, i / R); uv[0] = j / M; uv[1] = t; return at(t, j % M / M * TAU); }), { zone: Z.leaf, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p) => { p.tint = 0.25 * ss(0.1, 0, p.v); } });
    out.add(cord(Array.from({ length: M + 1 }, (_, j) => at(1, j / M * TAU, 0)), () => 0.0032, tier(d, 6, 4, 3), [0, 1, 0]), { zone: Z.leaf, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p) => { p.tint = 0.7; p.u = 0.3; p.v = 0; } });
    if (d > 0.35) for (const m of [1, -1]) out.add(cord([[0.098, 0.196, -0.012], [0.0845, 0.135, -0.002], [0.0765, 0.080, 0.006], [0.0585, 0.036, 0.018], [0.041, 0.006, 0.030], [0.020, -0.0065, 0.040], [0, -0.0085, 0.0425]].map(([x, y, z]) => up([x * m, y, z])), () => 0.0095, 6, [0, 0, 1], 0.12), { zone: Z.trim, weigh: on });
    return out;
  }
  const cap = kind === 'cap', M = tier(d, 11, 7, 5), at = (u: number, a: number, off: number): V3 => { const el = mix(Math.PI / 2, Math.asin(clamp((edge(a) - O[1]) / 0.106, -0.99, 0.99)), u), c = Math.cos(el), x = Math.sin(a) * c, y = Math.sin(el), z = Math.cos(a) * c, t = hit(crown, O[0], O[1], O[2], x, y, z, 0.2) + off; return [x * t, O[1] + y * t, O[2] + z * t]; };
  const soft = (u: number, a: number) => cap ? 0.0022 * Math.max(0, Math.cos(a * 3)) * Math.sin(Math.PI * u) : 0.0030 * Math.sin(a * 4 + 1) * Math.sin(Math.PI * Math.min(1, u * 1.1)); // six panels, or soft cloth
  out.add(sheet(M, N, true, (i, j, uv) => { const u = Math.max(0.012, i / (M - 1)), a = j % N / N * TAU; uv[0] = a; uv[1] = 0; return up(at(u, a, 0.0015 + soft(u, a))); }), { zone: Z.hat, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p, i) => { const u = Math.floor(i / (N + 1)) / (M - 1), a = p.u, k = cap ? 6 : 4, f = (a / TAU * k + (cap ? 0 : 0.5)) % 1, w = Math.min(f, 1 - f) / k * TAU * 0.09 * Math.sin(u * 1.5); p.more = cap ? clamp(0.5 + w * 10) : clamp(0.5 + (u - 0.52) * 1.2); p.ao = mix(1, 0.85, u); } });
  const inner = (z: number, r: [number, number][]) => out.add(sheet(r.length, N, true, (i, j) => up(at(r[i][0], j % N / N * TAU, r[i][1]))), { zone: z, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p, i) => { const k = Math.floor(i / (N + 1)); p.ao = [0.9, 0.7, 0.4, 0.2][k]; p.more = 1; p.v = 0; } });
  if (cap) {
    inner(Z.hat, [[1, 0.0015], [1.008, 0.0002], [0.995, -0.0025], [0.85, -0.004]]);
    out.add(sheet(4, tier(d, 9, 6, 5), true, (i, j): V3 => { const K = tier(d, 9, 6, 5), a = j % K / K * TAU, [r, h] = [[0.0085, -0.001], [0.0080, 0.0028], [0.004, 0.0048], [0.0002, 0.0052]][i]; return up([Math.cos(a) * r, 0.2425 + h - 0.002, -0.013 + Math.sin(a) * r]); }), { zone: Z.hat, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p) => { p.more = 1; p.v = 0; } });
    // the peak curves down at the sides
    const K = tier(d, 19, 11, 7), Q = tier(d, 7, 5, 4), W = 1.02; for (const under of [0, 1]) out.add(sheet(Q, K, false, (i, j, uv) => { const q = j / (K - 1) * 2 - 1, a = q * W, t = i / (Q - 1), p = at(0.992, (a + TAU) % TAU, 0), e = Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 2.6)), l = 0.068 * e * t; uv[0] = q; uv[1] = under ? 0 : 0.012 + t * e * 0.5; return up([p[0] * (1 + 0.10 * t * e), p[1] - 0.004 - 0.020 * q * q * t * e - 0.012 * t * t * e - under * 0.0032 * ss(1.02, 0.85, t) * e, p[2] + l * (1 - 0.10 * q * q) - 0.002]); }, under ? [0, CHIN + 1, 0.1] : [0, CHIN - 1, 0.1]), { zone: Z.hat, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p) => { p.ao = under ? 0.6 : 0.95; p.more = 1; } });
    if (d > 0.35) for (const y of [0.0105]) { const e = at(0.62, 0, 0.0040); void y; out.add(sheet(3, 12, true, (i, j): V3 => { const a = j / 12 * TAU, r = [1, 0.86, 0][i], x = Math.cos(a) * 0.0155 * r, w = Math.sin(a) * 0.0135 * r, q = at(0.62 - w * 9, ((x / 0.095) + TAU) % TAU, 0.0022 + [0, 0.0016, 0.0020][i] + 0.0022); void e; return up(q); }), { zone: Z.trim, weigh: on }); } // a round patch
  } else {
    const R = tier(d, 6, 4, 3); for (const under of [0, 1]) out.add(sheet(R, N, true, (i, j, uv) => { const a = j % N / N * TAU, t = i / (R - 1), p = at(1, a, 0.0012), l = 0.047 * t, wave = 0.004 * t * Math.sin(a * 3 + 0.8) + 0.003 * t * Math.sin(a * 5); uv[0] = a; uv[1] = under ? 0 : 0.012 + t * 0.62; return up([p[0] + Math.sin(a) * l, p[1] - 0.043 * t ** 0.9 + wave - under * 0.0026 * ss(1.02, 0.8, t), p[2] + Math.cos(a) * l]); }), { zone: Z.hat, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p) => { p.ao = under ? 0.55 : 0.95; p.more = 1; } });
    inner(Z.hat, [[1.0, 0.0012], [0.99, -0.0022], [0.9, -0.004]]);
  }
  return out;
}

export function glasses(kind: Exclude<NonNullable<Look['glasses']>, 'none'>, d: number, s: Shape): Pack {
  const out = new Pack(), sun = kind === 'sun', round = kind === 'round', near = d > 0.7, n = tier(d, 26, 14, 8), CX = EYE[0] + 0.0015, CY = EYE[1] - 0.0015, A = round ? 0.0212 : sun ? 0.0262 : 0.0245, B = round ? 0.0205 : sun ? 0.0215 : 0.0178, wide = s.build === 'a' ? 0 : -0.0015;
  const P = round ? 2 : sun ? 2.7 : 3.6, rim = (a: number, k = 1): V3 => { const c = Math.cos(a), t = Math.sin(a), r = (Math.abs(c) ** P + Math.abs(t) ** P) ** (-1 / P), x = c * r * A * k, y = t * r * B * k * (round ? 1 : 1 + 0.10 * c * Math.sign(t)); return [CX + wide + x, CY + y, 0.0905 - 5.5 * (CX + x) ** 2 * 1.35 + y * 0.10]; };
  const w = round ? 0.0011 : sun ? 0.0024 : 0.0021;
  out.add(cord(Array.from({ length: n + 1 }, (_, i) => up(rim(i / n * TAU))), () => w, near ? 6 : 4, [0, 0, 1]), { zone: Z.frame, weigh: on, twin: true });
  if (sun) out.add(sheet(near ? 4 : 2, n, true, (i, j) => { const k = i / (near ? 3 : 1), p = rim(j % n / n * TAU, Math.max(0.002, k)); p[2] += 0.0022 * (1 - k * k); return up(p); }), { zone: Z.lens, weigh: on, twin: true });
  const b0 = rim(Math.PI - 0.35), b1 = rim(Math.PI - 0.10); void b1; out.add(cord([b0, [b0[0] * 0.55, b0[1] + 0.0028, b0[2] + 0.0025], [0, b0[1] + 0.0036, b0[2] + 0.0032], [-b0[0] * 0.55, b0[1] + 0.0028, b0[2] + 0.0025], [-b0[0], b0[1], b0[2]]].map(p => up(p as V3)), () => w * 1.05, near ? 6 : 4, [0, 0, 1]), { zone: Z.frame, weigh: on });
  const h = rim(0.42); // temples: out to the hinge, back over the ear
  out.add(cord([h, [h[0] + 0.0055, h[1] + 0.0015, h[2] - 0.004], [0.0735, h[1] + 0.001, 0.050], [0.0765, 0.1215, 0.012], [0.0762, 0.1225, -0.012], [0.0752, 0.112, -0.030], [0.0735, 0.098, -0.037]].map(p => up(p as V3)), () => w * (sun ? 1.0 : 0.95), near ? 6 : 4, [0, 1, 0.2], round ? 1 : 0.55), { zone: Z.frame, weigh: on, twin: true });
  return out;
}

/** Lies in the right palm, its picture toward the face. */
export function phone(s: Shape): Pack {
  const out = new Pack(), hold: Weigh = (_x, _y, _z, b) => b.add(side(0, S.hand), 1), at = (a: number, b: number, h: number) => { const c = Math.cos(0.12), k = Math.sin(0.12), u = 0.082 + a * c - b * k, q = 0.010 + a * k + b * c; return fromArm(s.sho, UPPER + FORE + u, q, -0.0275 - h - 0.10 * (u - 0.06)); }, n = 28;
  const ring = (rows: [number, number][], zone: number) => out.add(sheet(rows.length, n, true, (i, j, uv) => { const a = j % n / n * TAU, [inset, h] = rows[i], c = Math.cos(a), t = Math.sin(a), r = (Math.abs(c) ** 7 + Math.abs(t) ** 7) ** (-1 / 7), u = c * r * (0.0745 - inset), q = t * r * (0.0365 - inset); uv[0] = 0.5 + q / 0.07; uv[1] = 0.5 + u / 0.146; return at(u, q, h); }), { zone, weigh: hold });
  ring([[0.036, 0], [0.001, 0], [0, 0.0012], [0, 0.0068], [0.0012, 0.0080], [0.0026, 0.0080]], Z.black); ring([[0.0026, 0.0080], [0.015, 0.0080], [0.0362, 0.0080]], Z.screen); return out;
}
/** A small pack on the back over whatever `f` is, the surface of the top. */
export function backpack(s: Shape, f: Field, d: number): Pack {
  const out = new Pack(), W = upper(s), A = s.build === 'a' ? 1 : 0.93, H: V3 = [0.128 * A, 0.158, 0.052], back = Math.min(...[1.08, 1.16, 1.24, 1.30].map(y => -0.018 - hit(f, 0, y, -0.018, 0, 0, -1, 0.3))) - 0.002, C: V3 = [0, 1.188, back - H[2] + 0.004];
  const rigid: Weigh = (_x, y, _z, b) => { const t = ss(1.02, 1.22, y); b.add(J.chest, 0.55 + 0.45 * t); b.add(J.waist, 0.45 * (1 - t)); };
  const slab = (c: V3, h: V3, r: number): Field => (x, y, z) => { const a = Math.abs(x - c[0]) - h[0] * (1 - 0.10 * ss(c[1], c[1] + h[1], y)) + r, b = Math.abs(y - c[1]) - h[1] + r, e = Math.abs(z - c[2]) - h[2] * (1 - 0.25 * ss(c[1] - h[1] * 0.2, c[1] + h[1], y)) + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - r; };
  const lump = (c: V3, h: V3, r: number, N: number, M: number, seam: (x: number, y: number, z: number) => number) => { const q = slab(c, h, r); out.add(sheet(N, M, true, (i, j) => { const t = mix(0.03, Math.PI - 0.03, i / (N - 1)), a = j % M / M * TAU, cs = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.7, g = unit([Math.sin(t) * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * h[0], cs * h[1], Math.sin(t) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.8 * h[2]]), l = hit(q, c[0], c[1], c[2], g[0], g[1], g[2], 0.4); return [c[0] + g[0] * l, c[1] + g[1] * l, c[2] + g[2] * l]; }), { zone: Z.bag, field: q, eps: 0.004, weigh: rigid, brush: (x, y, z, _a, ny, _c, p) => { p.more = seam(x, y, z); p.ao = 0.72 + 0.28 * clamp(0.5 + ny); } }); };
  lump(C, H, 0.045, tier(d, 13, 8, 6), tier(d, 26, 16, 10), (_x, y, z) => clamp(0.5 + (Math.abs(z - C[2] + 0.012) + (y < 1.09 ? 0.1 : 0)) * 10)); // zip round the top
  const PC: V3 = [0, 1.115, C[2] - H[2] - 0.002]; if (d > 0.35) lump(PC, [0.092 * A, 0.070, 0.024], 0.022, tier(d, 10, 6, 5), tier(d, 20, 12, 8), (_x, y) => clamp(0.5 + Math.abs(y - PC[1] - 0.046) * 10));
  if (d > 0.35) out.add(cord([[-0.022, 0, 0], [-0.017, 0.026, -0.004], [0.017, 0.026, -0.004], [0.022, 0, 0]].map(([x, y, z]): V3 => [x, C[1] + H[1] - 0.004 + y, C[2] + H[2] * 0.45 + z]), () => 0.0055, 5, [0, 0, 1], 0.5), { zone: Z.bag, weigh: rigid, brush: (_x, _y, _z, _a, _b, _c, p) => { p.more = 1; p.tint = 0.5; } });
  // straps: up over the shoulder, down the chest, back under the arm
  const n0 = tier(d, 12, 7, 5), n1 = tier(d, 11, 7, 5), line: V3[] = [], g = [0, 0, 0], X = 0.088 * (s.build === 'a' ? 1 : 0.90);
  for (let i = 0; i < n0; i++) { const t = i / (n0 - 1), th = mix(2.62, 0.12, t), x = X * mix(0.86, 1, ss(0, 0.5, t)), l = hit(f, x, 1.265, -0.018, 0, Math.sin(th), Math.cos(th), 0.3); line.push([x, 1.265 + Math.sin(th) * l, -0.018 + Math.cos(th) * l]); }
  const e = line[n0 - 1], a0 = Math.atan2(e[0], e[2] + 0.018), round = curve([[0, a0], [0.5, 1.15], [1, 2.35]]), fall = curve([[0, e[1]], [0.45, 1.165], [1, 1.062]]);
  for (let i = 1; i < n1; i++) { const t = i / (n1 - 1), a = round(t), y = fall(t), l = hit(f, 0, y, -0.018, Math.sin(a), 0, Math.cos(a), 0.3); line.push([Math.sin(a) * l, y, -0.018 + Math.cos(a) * l]); }
  line[0] = [line[0][0], 1.325, back - 0.004]; line[line.length - 1][2] = Math.min(line[line.length - 1][2], back + 0.004);
  const m = line.length, R = tier<[number, number][]>(d, [[-1, -0.002], [-1, 0.006], [-0.5, 0.0095], [0.5, 0.0095], [1, 0.006], [1, -0.002]], [[-1, -0.002], [-0.8, 0.0085], [0.8, 0.0085], [1, -0.002]], [[-1, 0.001], [0, 0.0095], [1, 0.001]]);
  out.add(sheet(m, R.length, false, (i, j) => { const p = line[i], a = line[Math.max(0, i - 1)], b = line[Math.min(m - 1, i + 1)], dir = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); grad(f, p[0], p[1], p[2], 0.012, g); const nn = unit([g[0], g[1], g[2]]), sd = unit(cross(dir, nn)), w = mix(0.021, 0.0105, ss(n0 - 1, n0 + 2, i)) * A, [q, h] = R[j]; return [p[0] + sd[0] * q * w + nn[0] * h, p[1] + sd[1] * q * w + nn[1] * h, p[2] + sd[2] * q * w + nn[2] * h]; }, [0.05, 1.27, -0.018]), { zone: Z.bag, weigh: W, twin: true, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.more = 1; const q = i % R.length; p.ao = q === 0 || q === R.length - 1 ? 0.5 : 0.95; p.tint = 0.35; } });
  return out;
}
