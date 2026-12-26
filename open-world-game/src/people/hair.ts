/** Hair: a close layer that follows the skull, then locks laid over it, each a tapering ribbon with a round back. Also the riding helmet. */
import { rng } from '../core/noise.ts';
import { CHIN, HEAD_F, J, type Shape, type Weigh } from './rig.ts';
import { hairline } from './head.ts';
import { bell, clamp, ell, grad, hit, mix, noise3, smin, ss, tier, type Field, type V3 } from './sculpt.ts';
import { cord, cross, Pack, sheet, unit, Z } from './skin.ts';
import { press } from './extras.ts';
import type { Look } from './types.ts';

const TAU = Math.PI * 2, UP = CHIN, C: V3 = [0, 0.135, -0.010];
type Style = { /** thickness of the close layer by height and angle (0 front, pi back) */ cap: (y: number, a: number) => number; /** lowest point of the layer */ low: (a: number) => number };
/** Hangs from the head, swings below the neck. */
const hang: Weigh = (_x, y, z, b) => { const f = ss(CHIN + 0.075, CHIN - 0.02, y) * ss(0.045, -0.02, z), t = ss(CHIN - 0.01, CHIN - 0.13, y); b.add(J.head, 1 - f); b.add(J.hairA, f * (1 - t)); b.add(J.hairB, f * t); };

/** `below` gives only what hangs out under a helmet. */
export function hair(s: Shape, look: Look, d: number, below = false): Pack {
  const out = new Pack(), kind = look.hair, hatted = !!look.hat && look.hat !== 'none', curtain = kind === 'curtain', tail = kind === 'ponytail', braid = kind === 'braid', drawn = tail || braid || kind === 'bun', torso = s.torso, g3 = [0, 0, 0], r = rng(kind.length * 31 + (s.build === 'a' ? 3 : 8)), long = kind === 'long', bob = kind === 'bob', short = kind === 'short', curly = kind === 'curly', bun = kind === 'bun', crew = kind === 'crew', hood = look.top === 'hoodie' || look.top === 'sunjacket';
  // the skull without ears and nose, so hair lies smoothly
  const skull: Field = (x, y, z) => smin(ell(x, y, z, 0, 0.156, -0.014, 0.0755, 0.081, 0.0955), smin(ell(x, y, z, 0, 0.115, 0.004, 0.0675, 0.075, 0.070), ell(x, y, z, 0, 0.05, -0.035, 0.050, 0.06, 0.045), 0.03), 0.02);
  const st: Style = crew ? { cap: (y) => mix(0.0010, 0.0042, ss(0.105, 0.185, y)), low: () => 0 } : curtain ? { cap: (y) => mix(0.0018, 0.0125, ss(0.110, 0.180, y)), low: () => 0 } : short ? { cap: (y) => mix(0.0016, 0.0125, ss(0.105, 0.180, y)), low: () => 0 } : curly ? { cap: (y) => mix(0.006, 0.022, ss(0.07, 0.17, y)), low: () => 0 } : drawn ? { cap: () => 0.0030, low: () => 0 } : { cap: (y) => mix(0.013, 0.013, y), low: () => 0 };
  const part = short ? -0.026 : long || bob ? 0.018 : tail ? 0.022 : 0, rows = tier(d, curly ? 20 : 14, curly ? 11 : 9, 6), cols = tier(d, curly ? 50 : 34, curly ? 28 : 22, 14);
  // close layer: from the crown down to the hairline
  const edge = (a: number) => { let lo = 0.02, hi = 0.2; const q = Math.abs(a); for (let i = 0; i < 12; i++) { const y = (lo + hi) / 2, t = hit(skull, 0, y, -0.012, Math.sin(q), 0, Math.cos(q), 0.13); if (hairline(Math.sin(q) * t, y, -0.012 + Math.cos(q) * t) > 0.5) hi = y; else lo = y; } return Math.max((lo + hi) / 2 - (short || curtain || curly || crew ? 0.004 : 0.002), short || curtain || crew ? 0.092 * ss(1.7, 2.0, q) : drawn ? 0.058 * ss(1.9, 2.5, q) : 0); };
  const E = Array.from({ length: cols }, (_, j) => { const a = j / cols * TAU; return edge(a > Math.PI ? a - TAU : a); });
  const capAt = (u: number, a: number, e: number, extra = 0): V3 => {
    const el = mix(Math.PI / 2, Math.asin(clamp((e - C[1]) / 0.092, -0.98, 0.98)), u), ca = Math.cos(el), dx = Math.sin(a) * ca, dy = Math.sin(el), dz = Math.cos(a) * ca, t = hit(skull, C[0], C[1], C[2], dx, dy, dz, 0.16), y = C[1] + dy * t, x = dx * t, back = Math.abs(a > Math.PI ? a - TAU : a);
    let th = st.cap(y, back) * ss(1.02, curly ? 0.86 : 0.62, u) + 0.0012; if (curly) { const n = Math.abs(noise3(x * 62 + 9, y * 62, dz * t * 62) * 2 - 1); th = th * 0.86 + (0.5 - n) * 0.014 * ss(1.02, 0.86, u); } if (!curly && !crew && !drawn) th -= 0.0045 * bell(x - part, 0.006) * ss(-0.05, 0.02, C[2] + dz * t);
    return [x + dx * (th + extra), y + dy * (th + extra) + UP, C[2] + dz * (t + th + extra) + HEAD_F];
  };
  const cap = sheet(rows, cols, true, (i, j, uv) => { const a = j % cols / cols * TAU, u = i / (rows - 1); uv[0] = j / cols * (drawn ? 5 : 4); uv[1] = u * 0.4; return capAt(Math.max(0.02, u), a, E[j % cols]); });
  if (!below) out.add(cap, { zone: Z.hair, weigh: (_x, _y, _z, b) => b.add(J.head, 1), brush: (_x, _y, _z, _a, ny, _c, p, i) => { const u = Math.floor(i / (cols + 1)) / (rows - 1); p.ao = curly || short || curtain ? 0.72 : 0.85; p.tint = 0.42 + 0.2 * ny + 0.1 * bell(u - 0.35, 0.2); p.more = crew ? 1 : 0.3; if (crew) p.ao = 0.95; } });

  /** One lock along points; `up` lifts its back away from the head. */
  const lock = (line: V3[], wide: number, fat: number, weigh: Weigh, dark = 0, tip = 0.05, root = 0.0045, from = 0.4) => {
    const M = tier(d, 4, 4, 3), n = line.length, seed = r(); let len = 0; const N: V3[] = [], c = (p: V3): V3 => unit([p[0] - 0, (p[1] - UP - 0.12) * 0.7, p[2] - HEAD_F + 0.02]);
    out.add(sheet(n, M, false, (i, j, uv) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], p = line[i], t = i / (n - 1), dir = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), sd = unit(cross(dir, c(p))), up = N[i] ??= cross(sd, dir), w = wide * Math.min(1, 0.45 + t * 2.4) * mix(1, tip, ss(from, 1, t) ** 1.2) * (from > 0.4 ? Math.sqrt(Math.max(0.02, 1 - ss(0.86, 1, t) ** 2)) : 1), q = j / (M - 1) * 2 - 1, h = fat * (1 - q * q) * (1 - 0.55 * t) * ss(-0.1, 0.3, t) - 0.0008 - root * (1 - ss(0, 0.28, t));
      if (j === 0 && i) len += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1], p[2] - line[i - 1][2]); uv[0] = seed * 7 + q * w * 9; uv[1] = len * 3 + seed; return [p[0] + sd[0] * q * w + up[0] * h, p[1] + sd[1] * q * w + up[1] * h, p[2] + sd[2] * q * w + up[2] * h];
    }, [0, UP + 0.11, HEAD_F - 0.02]), { zone: Z.hair, weigh, brush: (_x, _y, _z, _a, ny, _c, p, i) => { const t = Math.floor(i / M) / (n - 1), q = Math.abs(i % M / (M - 1) * 2 - 1); p.ao = mix(1, 0.6, q ** 2) * mix(0.82, 1, ss(0, 0.35, t)) * (1 - dark); p.tint = clamp(0.36 + 0.26 * ny + 0.2 * t + (seed - 0.5) * 0.24); p.more = seed * 0.97; /* 1 is hair clipped short, where the skin shows */ } });
  };
  const head: Weigh = (_x, _y, _z, b) => b.add(J.head, 1), dense = tier(d, 1, 0.5, 0.3), seg = tier(d, 7, 5, 4), G = (a: number) => { const f = (a % TAU + TAU) % TAU / TAU * cols, i = Math.floor(f); return mix(E[i % cols], E[(i + 1) % cols], f - i); };
  /** Over the skull along the shortest way between two directions, `lift` above it. */
  const arch = (g0: V3, g1: V3, lift: (t: number) => number, n: number, to = 1) => Array.from({ length: n }, (_, j): V3 => { const t = j / (n - 1) * to, g = unit([mix(g0[0], g1[0], t), mix(g0[1], g1[1], t) + 0.25 * Math.sin(Math.PI * t) * 0.4, mix(g0[2], g1[2], t)]), h = hit(skull, C[0], C[1], C[2], g[0], g[1], g[2], 0.16) + lift(t); return [C[0] + g[0] * h, C[1] + UP + g[1] * h, C[2] + HEAD_F + g[2] * h]; });
  const toward = (x: number, y: number, z: number): V3 => unit([x - C[0], y - C[1], z - C[2]]);

  /** Grows from a direction on the skull along `flow`, riding `lift` above the skin. */
  const grow = (from: V3, flow: (p: V3) => V3, len: number, n: number, lift: (t: number, y: number) => number): V3[] => {
    let g = from; const o: V3[] = [];
    for (let j = 0; j < n; j++) { const h = hit(skull, C[0], C[1], C[2], g[0], g[1], g[2], 0.16), p: V3 = [C[0] + g[0] * h, C[1] + g[1] * h, C[2] + g[2] * h], k = h + lift(j / (n - 1), p[1]); o.push([C[0] + g[0] * k, C[1] + UP + g[1] * k, C[2] + HEAD_F + g[2] * k]); const f = flow(p), dt = f[0] * g[0] + f[1] * g[1] + f[2] * g[2], q = unit([f[0] - g[0] * dt, f[1] - g[1] * dt, f[2] - g[2] * dt]), s = len / (n - 1); g = unit([g[0] * h + q[0] * s, g[1] * h + q[1] * s, g[2] * h + q[2] * s]); }
    return o;
  };
  /** Evenly spread places on the head above the line where hair starts. */
  const sow = (n: number, low: number, f: (g: V3, p: V3, i: number) => void) => { for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 1.62, a = i * 2.39996 + r() * 0.35, k = Math.sqrt(Math.max(0, 1 - y * y)), g: V3 = [Math.sin(a) * k, y, Math.cos(a) * k], h = hit(skull, C[0], C[1], C[2], g[0], g[1], g[2], 0.16), p: V3 = [C[0] + g[0] * h, C[1] + g[1] * h, C[2] + g[2] * h]; if (p[1] > low && hairline(p[0], p[1], p[2]) > 0.4) f(g, p, i); } };
  /** Off the shoulders and the back. */
  const clear = (p: V3, off: number) => { off += 0.018 * bell(p[1] - UP + 0.045, 0.045) + (hood ? 0.010 + 0.040 * bell(p[1] - 1.435, 0.05) * ss(-0.02, -0.07, p[2]) : 0); if (p[1] < UP + 0.02) for (let i = 0; i < 4; i++) { const e = torso(p[0], p[1], p[2]) - off; if (e >= 0) break; grad(torso, p[0], p[1], p[2], 0.004, g3); p[0] -= g3[0] * e; p[2] -= g3[2] * e * 1.2; } return p; };
  const whorl: V3 = [-0.012, 0.222, -0.052];

  if (short && !below) {
    // a textured crop: everything grows out of the whorl, the top forward and to one side over the brow, sides and nape clipped close
    const flow = (w: number) => (p: V3): V3 => { const d = unit([p[0] - whorl[0], p[1] - whorl[1], p[2] - whorl[2]]), fr = ss(-0.02, 0.06, p[2]) * ss(0.15, 0.19, p[1]); return [d[0] + fr * 0.55 + w * 0.6, d[1] - 0.25, d[2] + fr * 0.1 - (1 - fr) * 0.25 * ss(0.19, 0.14, p[1])]; };
    sow(Math.round(250 * tier(d, 1, 0.42, 0.24)), 0.092, (g, p) => {
      const by = Math.abs(p[0]) > 0.055 && p[2] > -0.050 && p[2] < 0.030; if (by && p[1] < 0.136) return; // clear of the ear
      const topp = ss(0.150, 0.195, p[1]), w = (r() - 0.5) * 1.3, big = r(), front = ss(0.03, 0.065, p[2]) * topp, len = mix(0.030, 0.054 + 0.018 * big, topp) * (1 - 0.30 * front) * tier(d, 1, 0.9, 0.7) * (by ? clamp((p[1] - 0.122) / 0.045, 0.35, 1) : 1), flick = (r() - 0.35) * 0.006 * topp, up = mix(0.0008, 0.0035 + 0.004 * big, topp);
      lock(grow(g, flow(w), len, tier(d, 6, 4, 3), (t, y) => st.cap(y, 0) + up * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.1)) + flick * t * t + 0.0012 + 0.003 * front * t), mix(0.0056, 0.0078, topp) * (0.75 + 0.55 * r()) * tier(d, 1, 1.4, 1.8), mix(0.0011, 0.0038, topp), head, 0.12 * (1 - topp), 0.04, 0.003);
    });
    const n = tier(d, 17, 9, 6); for (let i = 0; i < n; i++) { const x = mix(-0.054, 0.050, (i + r() * 0.7) / n), l = 0.030 + 0.014 * r(); lock(grow(toward(x - 0.012, 0.199 - 0.22 * Math.abs(x) * 0.5, 0.062), q => [0.45 + (r() - 0.5) * 0.2, -0.55, 0.65 - q[2]], l, tier(d, 6, 4, 3), t => mix(0.0125, 0.0045, t) + 0.0055 * Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05))), 0.0078 * (0.7 + 0.6 * r()) * tier(d, 1, 1.5, 2), 0.0036, head, 0, 0.03, 0.002); } // loose fringe
  } else if (curtain) {
    // parted in the middle: the top falls to both sides over the temples, sides and nape stay short
    if (!below) {
      sow(Math.round(210 * tier(d, 1, 0.42, 0.26)), 0.092, (g, p) => {
        const by = Math.abs(p[0]) > 0.055 && p[2] > -0.050 && p[2] < 0.030; if (by && p[1] < 0.136) return; const tp = ss(0.150, 0.190, p[1]), sn = p[0] < 0 ? -1 : 1, w = (r() - 0.5) * 0.7, big = r(), fr = ss(-0.02, 0.05, p[2]);
        lock(grow(g, q => tp > 0.3 ? [sn * 1.0, -0.35, 0.40 * fr - 0.75 * (1 - fr) + w * 0.4] : [sn * 0.12 + w * 0.4, -1, -0.45], mix(0.028, 0.062 + 0.018 * big, tp) * (by ? clamp((p[1] - 0.122) / 0.045, 0.35, 1) : 1), tier(d, 6, 4, 3), (t, y) => st.cap(y, 0) + mix(0.0008, 0.0030 + 0.0035 * big, tp) * Math.sin(Math.PI * Math.min(1, t + 0.1)) + 0.0014), mix(0.0056, 0.0088, tp) * (0.75 + 0.5 * r()) * tier(d, 1, 1.4, 1.8), mix(0.0011, 0.0026, tp), head, 0.12 * (1 - tp), 0.06, 0.003);
      });
      const n = tier(d, 11, 6, 4); for (const sn of [-1, 1]) for (let i = 0; i < n; i++) { const k = (i + r() * 0.5) / n, len = mix(0.122, 0.084, k) * (0.92 + 0.16 * r()), hi = 0.005 + 0.005 * r(); lock(grow(toward(sn * 0.002, 0.214, mix(0.066, 0.000, k)), q => { const o = Math.abs(q[0]); return [sn * mix(1.0, 0.18, ss(0.030, 0.062, o)), mix(-0.30, -1, ss(0.010, 0.052, o)), mix(0.60 * (1 - k), 0.02, ss(0.03, 0.066, o))]; }, len, tier(d, 9, 6, 4), t => mix(0.0115, 0.0075, t) + hi * Math.sin(Math.PI * Math.min(1, t * 1.15)) - 0.003 * ss(0.8, 1, t)), 0.0092 * (0.75 + 0.5 * r()) * tier(d, 1, 1.5, 2), 0.0038, head, 0, 0.10, 0.002); }
    }
  } else if (curly) {
    // loose waves: overlapping locks that wander from side to side, all over the head
    sow(Math.round(190 * tier(d, 1, 0.42, 0.26)), 0.055, (g, p) => {
      const by = Math.abs(p[0]) > 0.052 && p[2] > -0.054 && p[2] < 0.034; if (by && p[1] < 0.140) return; // clear of the ear
      const tp = ss(0.10, 0.19, p[1]), ph = r() * TAU, w = (r() - 0.5) * 1.5, turns = 1.5 + r() * 0.7, n = tier(d, 8, 5, 4), len = mix(0.030, 0.046, tp) * (0.8 + 0.4 * r()) * (by ? clamp((p[1] - 0.118) / 0.055, 0.4, 1) : 1), amp = 0.0062 * tier(d, 1, 0.75, 0.4) * (0.7 + 0.6 * r()), hi = r() * 0.007 * tp;
      const l = grow(g, q => { const e = unit([q[0] - whorl[0], q[1] - whorl[1] - 0.01, q[2] - whorl[2]]); return [e[0] + w * (1 - Math.abs(e[0])), e[1] - 0.3, e[2] + w * 0.4 * e[0] + 0.25 * ss(0.17, 0.2, q[1])]; }, len, n, (t, y) => st.cap(y, 0) + 0.002 + hi + 0.0060 * tp * Math.sin(Math.PI * t) + amp * 0.75 * Math.sin(ph + t * turns * TAU));
      for (let j = 0; j < n; j++) { const a = l[Math.max(0, j - 1)], b = l[Math.min(n - 1, j + 1)], q = l[j], sd = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [q[0], q[1] - UP - C[1], q[2] - HEAD_F])), k = amp * Math.cos(ph + j / (n - 1) * turns * TAU); l[j] = [q[0] + sd[0] * k, q[1] + sd[1] * k, q[2] + sd[2] * k]; }
      lock(l, 0.0092 * (0.75 + 0.5 * r()) * tier(d, 1, 1.45, 1.8), 0.0056, head, 0.15 * (1 - tp), 0.12, 0.002);
    });
  } else if (drawn) {
    const n = Math.round(70 * dense), seg = tier(d, 11, 7, 5), low = hit(skull, 0, 0.072, -0.012, 0, 0, -1, 0.15) + 0.012, B: V3 = !bun ? [0, UP + 0.072, HEAD_F - low - 0.006] : hatted ? [0, UP + 0.074, HEAD_F - low - 0.010] : [0, UP + 0.192, HEAD_F - 0.098]; // drawn back into a knot
    if (!below) for (let i = 0; i < n; i++) { const a = (i + r() * 0.5) / n * TAU, e = G(a), p0 = capAt(0.985, a, e, 0.0005), p = toward(p0[0], p0[1] - UP, p0[2] - HEAD_F), b0 = toward(B[0], B[1] - UP, B[2] - HEAD_F), hi = 0.0060 + i * 2 % 5 * 0.0006 + r() * 0.0003, line = Array.from({ length: seg }, (_, j): V3 => { const t = j / (seg - 1), u = 1 - t, w = 2 * t * u, g = unit([u * u * p[0] + w * p[0] * 1.15 + t * t * b0[0], u * u * p[1] + w * (p[1] * 0.4 + (bun && !hatted ? 0.95 : 0.80) * Math.max(0, p[2]) + 0.10) + t * t * b0[1], u * u * p[2] - w * 0.35 + t * t * b0[2]]), h = hit(skull, C[0], C[1], C[2], g[0], g[1], g[2], 0.16) + mix(0.0035, hi, ss(0, 0.2, t)) + 0.0014 * Math.sin(t * Math.PI); return [C[0] + g[0] * h, C[1] + UP + g[1] * h, C[2] + HEAD_F + g[2] * h]; }); lock(line, 0.0110 * (0.75 + 0.6 * r()), 0.0016, head, 0, 0.55, 0.0010); }
    if (bun && !below) {
    const R = 0.031, m = tier(d, 9, 6, 4); for (let i = 0; i < m; i++) { const a0 = i / m * TAU, t0 = 0.5 + r() * 0.35, q = tier(d, 11, 8, 6); lock(Array.from({ length: q }, (_, j): V3 => { const t = j / (q - 1), a = a0 + t * 3.6, k = Math.cos(t0 * (1 - t * 1.4)), h = Math.sin(t0 * (1 - t * 1.4)); return [B[0] + Math.cos(a) * R * k, B[1] + 0.012 + Math.sin(a) * R * k * 0.95, B[2] - 0.010 - h * R * 0.9 + 0.012]; }), 0.017, 0.006, head, 0, 0.5); }
    out.add(sheet(tier(d, 9, 6, 5), tier(d, 14, 9, 7), true, (i, j, uv): V3 => { const M = tier(d, 14, 9, 7), t = i / (tier(d, 9, 6, 5) - 1) * Math.PI, a = j / M * TAU; uv[0] = i * 0.3; uv[1] = a * 0.3; return [B[0] + Math.sin(t) * Math.cos(a) * R, B[1] + 0.012 + Math.sin(t) * Math.sin(a) * R, B[2] - 0.006 - Math.cos(t) * R * 0.85]; }), { zone: Z.hair, weigh: head, brush: (_x, _y, _z, _a, ny, _c, p) => { p.ao = 0.8; p.tint = 0.4 + 0.2 * ny; } });
    }
    if (!bun) { // down the back, held by a band
      const F: V3 = [0, B[1] - 0.010, B[2] - 0.010], fall = (y: number, off = 0.022): V3 => [0, y, (hood ? -0.012 * ss(1.47, 1.42, y) - 0.046 * ss(1.485, 1.455, y) * ss(1.26, 1.41, y) : 0) + smin(F[2] - 0.004, -0.018 - hit(torso, 0, Math.min(y, 1.44), -0.018, 0, 0, -1, 0.3) - off, 0.03)];
      const ring = (c: V3, dir: V3, R: number, w: number) => { const u = unit(cross(dir, [1, 0, 0])), q = unit(cross(dir, u)), K = tier(d, 12, 8, 6); out.add(cord(Array.from({ length: K + 1 }, (_, j): V3 => { const a = j / K * TAU; return [c[0] + (q[0] * Math.cos(a) + u[0] * Math.sin(a)) * R, c[1] + (q[1] * Math.cos(a) + u[1] * Math.sin(a)) * R, c[2] + (q[2] * Math.cos(a) + u[2] * Math.sin(a)) * R]; }), () => w, tier(d, 6, 4, 3), dir), { zone: Z.black, weigh: hang }); };
      if (!below) lock([[-0.02, B[1] + 0.012, B[2] + 0.012], [0, B[1] + 0.003, B[2] - 0.006], [0, B[1] - 0.010, B[2] - 0.012]], 0.028, 0.014, hang, 0, 0.6, 0);
      ring(F, [0, -0.72, -0.69], 0.0125, 0.0042);
      if (tail) {
        const m = tier(d, 20, 11, 6), q = tier(d, 10, 7, 5), end = UP - 0.150;
        for (let i = 0; i < m; i++) { const a = i * 2.39996, k = Math.sqrt((i + 0.5) / m), ex = Math.cos(a) * k, ez = Math.sin(a) * k, len = end + 0.030 * r() + 0.018 * k, wv = r() * TAU; lock(Array.from({ length: q }, (_, j): V3 => { const t = j / (q - 1), y = mix(F[1], len, t), f = fall(y), o = Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.14)) ** 0.8, w = 0.027 * o, g = 0.017 * o; const c0: V3 = [mix(0, f[0], ss(0, 0.3, t)), y, mix(F[2], f[2], ss(0, 0.25, t))]; return [c0[0] + ex * w + 0.003 * Math.sin(t * 6 + wv) * t, c0[1], c0[2] - 0.004 + ez * g - 0.010 * Math.sin(Math.PI * Math.min(1, t * 1.4)) * ss(0, 0.2, t)]; }), 0.0115 * tier(d, 1, 1.3, 1.7), 0.0055, hang, 0.25 * (1 - k), 0.12, 0); }
      } else {
        // three strands over and under each other
        const q = tier(d, 46, 26, 12), sides = tier(d, 6, 5, 4), end = UP - 0.205, turns = 5.2, line = (t: number): V3 => { const y = mix(F[1] - 0.004, end, t), f = fall(y, 0.014); return [0, y, mix(F[2], f[2], ss(0, 0.2, t))]; }, th = (t: number) => mix(0.0125, 0.0078, t) * ss(-0.10, 0.10, t);
        for (let k = 0; k < 3; k++) out.add(cord(Array.from({ length: q }, (_, i): V3 => { const t = i / (q - 1), c0 = line(t), a = t * turns * TAU + k * TAU / 3; return [c0[0] + Math.sin(a) * th(t) * 1.05, c0[1], c0[2] + Math.sin(a * 2) * th(t) * 0.42]; }), t => th(t) * 0.80, sides, [0, 0, 1], 0.85), { zone: Z.hair, weigh: hang, brush: (_x, _y, _z, _a, _b, _c, p, i) => { const t = Math.floor(i / (sides + 1)) / (q - 1), a = t * turns * TAU + k * TAU / 3; p.ao = 0.66 + 0.34 * clamp(0.5 - Math.sin(a * 2) * 0.5); p.tint = 0.42 + 0.25 * clamp(-Math.sin(a * 2)); p.more = k * 0.3; p.u = p.u * 0.5; p.v *= 3; } });
        const e = line(1), m = tier(d, 7, 5, 3); ring([e[0], e[1] + 0.004, e[2]], [0, -1, 0], 0.0088, 0.0028); for (let i = 0; i < m; i++) { const a = i / m * TAU; lock([0, 0.35, 0.7, 1].map((t): V3 => [Math.cos(a) * 0.008 * Math.sin(0.6 + t * 2.2), e[1] - t * 0.042, e[2] + Math.sin(a) * 0.006 * Math.sin(0.6 + t * 2.2)]), 0.0085, 0.0035, hang, 0, 0.1, 0); }
      }
    }
    if (!below) for (const m2 of [-1, 1]) for (let i = 0; i < 2; i++) lock(Array.from({ length: seg }, (_, j): V3 => { const t = j / (seg - 1); return [m2 * (0.0655 + 0.008 * Math.sin(t * 2.6) + i * 0.002), UP + 0.158 - t * (0.082 - i * 0.02), HEAD_F + 0.028 - 0.010 * t + 0.006 * Math.sin(t * 5 + i)]; }), 0.0042, 0.0018, head, 0, 0.05);
  } else if (long || bob) {
    // falls from the parting over the ears; the long one rests on the shoulders and the back
    const n = Math.round((long ? 42 : 33) * dense), end = long ? -0.155 : 0.028, q0 = tier(d, 8, 5, 3), q1 = tier(d, long ? 9 : 6, long ? 5 : 4, 3), A0 = below ? 1.36 : 1.00;
    /** Down from ear height: angle, depth below, distance from the head. */
    const drape = (a: number, t: number, len: number, w: number, y0: number): V3 => { const y = mix(y0, len, t), sw = ss(0.075, -0.025, y) * (long ? 0.95 : 0.3), b = Math.min(a, TAU - a), b0 = a < Math.PI, b1 = mix(b, b > 1.45 ? mix(2.62, Math.PI, (b - 1.45) / (Math.PI - 1.45)) : mix(0.42, long ? 0.80 : 0.70, (b - A0) / (1.45 - A0)), sw), low1 = long && b < 1.45 ? 0.72 * ss(0.45, 1, t) : 0; a = mix(b1, 0.56, low1); a = b0 ? a : TAU - a; const f = ss(1.7, 1.1, Math.min(a, TAU - a)), h = hit(skull, 0, Math.max(y, 0.062), -0.012, Math.sin(a), 0, Math.cos(a), 0.14), low = ss(0.075, 0.0, y), k = h + w + (bob ? 0.010 * bell(y - 0.070, 0.045) - 0.016 * low * t : 0.003 * t); return clear([Math.sin(a) * k * (1 - 0.12 * low * (long ? f : 0.6)), y + UP, -0.012 + Math.cos(a) * k - f * (0.010 + 0.012 * low) + HEAD_F], w + 0.011); };
    /** Lowest point by angle: in front it stops at the collarbone, and every bunch is rounded, longest in its middle. */
    const foot = (a: number) => { if (!long) return end; const b = Math.min(a, TAU - a), u = b < 1.45 ? (b - A0) / (1.45 - A0) * 2 - 1 : (b - 1.45) / (Math.PI - 1.45) - 1; return b < 1.45 ? end + 0.040 + 0.030 * u * u : end + 0.026 * u * u; };
    const m = tier(d, 8, 5, 4), under = (a0: number, a1: number, K: number) => out.add(sheet(m, K, false, (i, j, uv) => { const a = mix(a0, a1, j / (K - 1)), t = i / (m - 1); uv[0] = j / K * 5 * (a1 - a0) / 4.3; uv[1] = t; return drape(a, t, foot(a) + (long ? 0.014 : 0.022), 0.0085, below ? 0.085 : 0.125); }, [0, UP, HEAD_F - 0.02]), { zone: Z.hair, weigh: hang, brush: (_x, _y, _z, _a, _b, _c, p) => { p.ao = 0.55; p.tint = 0.25; } }); // a dark layer underneath closes the gaps
    if (long) { const f = tier(d, 6, 4, 3); under(A0 + 0.04, 1.445, f); under(1.455, TAU - 1.455, tier(d, 22, 13, 8)); under(TAU - 1.445, TAU - A0 - 0.04, f); } else under(A0 + 0.18, TAU - A0 - 0.18, tier(d, 26, 15, 10));
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i < n; i++) {
      const k = clamp((i + 0.5 * layer + r() * 0.5) / n), a = long ? (k < 0.18 ? mix(A0, 1.45, k / 0.18) : k > 0.82 ? mix(TAU - 1.45, TAU - A0, (k - 0.82) / 0.18) : mix(1.45, TAU - 1.45, (k - 0.18) / 0.64)) /* a good handful in front of each shoulder */ : mix(A0, TAU - A0, k), sn = a < Math.PI ? 1 : -1, back = 1 - Math.abs(a - Math.PI) / (Math.PI - A0), w = 0.0125 + layer * 0.0045 + 0.003 * r(), len = foot(a) + (r() - 0.5) * (long ? 0.018 : 0.014) + (layer ? 0.010 : 0), wave = r() * TAU, amp = (0.003 + 0.003 * r()) * ss(0.02, 0.12, Math.abs(Math.min(a, TAU - a) - 1.45));
      const from = toward(part + sn * 0.004, 0.226 - 0.035 * ss(0.35, 0, back), mix(0.066, -0.072, back ** 0.8) - layer * 0.006), y0 = below ? 0.085 : 0.112, e0 = drape(a, 0, len, w, y0), line = arch(from, toward(e0[0], e0[1] - UP, e0[2] - HEAD_F), t => mix(0.0105 + layer * 0.003, w, t) + 0.004 * Math.sin(Math.PI * t), q0 + 1).slice(0, below ? 0 : q0);
      for (let j = 0; j <= q1; j++) { const t = long ? 1 - (1 - j / q1) ** 1.45 : j / q1; line.push(drape(a + Math.sin(t * 5 + wave) * amp * 6 * t, t, len, w + Math.sin(t * 7 + wave) * amp * t, y0)); }
      if (long) for (let q = 0; q < 3; q++) for (let j = line.length - 2, b = line[j + 1]; j > (below ? 0 : q0); j--) { const c = line[j], a = line[j - 1]; line[j] = [c[0] * 0.4 + (a[0] + b[0]) * 0.3, c[1], (back < 0.45 ? Math.max : Math.min)(c[2] * 0.4 + (a[2] + b[2]) * 0.3, c[2])]; b = c; if (j === line.length - 2) line[j + 1] = [line[j + 1][0] * 0.3 + line[j][0] * 0.7, line[j + 1][1], line[j + 1][2]]; }
      lock(line, 0.0165 * (0.75 + 0.5 * r()), 0.0040, hang, (1 - layer) * 0.2, long ? 0.55 : 0.5, 0.0045, long ? 0.80 : 0.4);
    }
  }
  return below ? out : press(out, look.hat);
}

/** Rim of the half helmet, by angle: over the brow, above the ears, a little lower at the back. */
export const rimLow = (a: number) => { const f = Math.abs(a > Math.PI ? a - TAU : a); return mix(mix(0.176, 0.142, ss(0.55, 1.35, f)), 0.112, ss(1.75, 2.7, f)); };
/** Open half helmet as nearly everyone here rides with: rolled rim, a short peak, straps that meet under the chin. Hung on the head. */
export function helmet(d: number): Pack {
  const out = new Pack(), on: Weigh = (_x, _y, _z, b) => b.add(J.head, 1), N = tier(d, 40, 22, 14), M = tier(d, 14, 8, 6), O: V3 = [0, 0.140, -0.012];
  const shell: Field = (x, y, z) => ell(x, y, z, 0, 0.150, -0.014, 0.1045, 0.112, 0.127), low = rimLow;
  const at = (u: number, a: number, off: number): V3 => { const el = mix(Math.PI / 2, Math.asin(clamp((low(a) - O[1]) / 0.118, -0.99, 0.99)), u), c = Math.cos(el), x = Math.sin(a) * c, y = Math.sin(el), z = Math.cos(a) * c, t = hit(shell, O[0], O[1], O[2], x, y, z, 0.2) + off; return [x * t, O[1] + y * t + UP, O[2] + z * t + HEAD_F]; };
  out.add(sheet(M, N, true, (i, j) => at(Math.max(0.01, i / (M - 1)), j % N / N * TAU, 0)), { zone: Z.shell, weigh: on, brush: (x, _y, _z, _a, _b, _c, p) => { p.more = clamp(0.5 + (Math.abs(x) - 0.030) * 10); } });
  out.add(sheet(5, N, true, (i, j) => { const a = j % N / N * TAU, [u, o] = [[0.985, 0.0002], [1.0, 0.0032], [1.022, 0.0010], [1.015, -0.0065], [0.93, -0.022]][i]; return at(u, a, o); }), { zone: Z.black, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = [0.9, 1, 0.8, 0.5, 0.25][Math.floor(i / (N + 1))]; } });
  out.add(sheet(4, tier(d, 15, 9, 7), false, (i, j) => { const K = tier(d, 15, 9, 7), a = mix(-0.98, 0.98, j / (K - 1)), e = Math.cos(a / 0.98 * Math.PI / 2), p = at(0.90, (a + TAU) % TAU, 0.001), f = i === 0 ? 0 : i === 3 ? 0 : i === 1 ? 1 : 0.96, l = 0.040 * e ** 0.6 * f; return [p[0] * (1 + 0.05 * f), p[1] - 0.006 * f - (i > 1 ? 0.0035 : 0) + 0.004 * f * e, p[2] + l]; }), { zone: Z.black, weigh: on });
  for (const m of [1, -1]) { // strap from the shell, in front of the ear, under the chin
    const L: V3[] = [[0.0925, 0.146, 0.010], [0.0800, 0.110, 0.012], [0.0740, 0.070, 0.012], [0.0585, 0.034, 0.018], [0.043, 0.006, 0.031], [0.020, -0.0065, 0.040], [0, -0.0085, 0.0425]]; out.add(cord(L.map(([x, y, z]): V3 => [x * m, y + UP, z + HEAD_F]), () => 0.0085, 6, [0, 0, 1], 0.16), { zone: Z.strap, weigh: on });
  }
  return out;
}
/** What shows of the hair below a helmet: a little at the temples and the nape. */
export function tucked(d: number): Pack {
  const out = new Pack(), N = tier(d, 32, 18, 11), skullAt: Field = (x, y, z) => smin(ell(x, y, z, 0, 0.156, -0.014, 0.0755, 0.081, 0.0955), smin(ell(x, y, z, 0, 0.115, 0.002, 0.0675, 0.075, 0.072), ell(x, y, z, 0, 0.05, -0.035, 0.050, 0.06, 0.045), 0.03), 0.02);
  out.add(sheet(5, N, false, (i, j, uv): V3 => { const a = mix(1.22, TAU - 1.22, j / (N - 1)), f = Math.min(a, TAU - a), y = Math.max([0.152, 0.110, 0.078, 0.054, 0.042][i] + 0.004 * Math.sin(j * 2.3) * (i > 2 ? 1 : 0), mix(0.146 - i * 0.008, 0, ss(1.86, 2.02, f))), t = hit(skullAt, 0, y, -0.02, Math.sin(a), 0, Math.cos(a), 0.13) + [0.005, 0.005, 0.005, 0.0035, -0.001][i]; uv[0] = j / N * 3; uv[1] = i * 0.1; return [Math.sin(a) * t, y + UP, -0.02 + Math.cos(a) * t + HEAD_F]; }), { zone: Z.hair, weigh: (_x, _y, _z, b) => b.add(J.head, 1), brush: (_x, _y, _z, _a, _b, _c, p) => { p.ao = 0.7; p.tint = 0.4; } }); return out;
}
