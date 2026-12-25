/** Hair: a close layer that follows the skull, then locks laid over it, each a tapering ribbon with a round back. Also the riding helmet. */
import { rng } from '../core/noise.ts';
import { CHIN, HEAD_F, J, type Shape, type Weigh } from './rig.ts';
import { hairline } from './head.ts';
import { bell, clamp, ell, grad, hit, mix, noise3, smin, ss, tier, type Field, type V3 } from './sculpt.ts';
import { cord, cross, Pack, sheet, unit, Z } from './skin.ts';
import type { Look } from './types.ts';

const TAU = Math.PI * 2, UP = CHIN, C: V3 = [0, 0.135, -0.010];
type Style = { /** thickness of the close layer by height and angle (0 front, pi back) */ cap: (y: number, a: number) => number; /** lowest point of the layer */ low: (a: number) => number };
/** Hangs from the head, swings below the neck. */
const hang: Weigh = (_x, y, z, b) => { const f = ss(CHIN + 0.075, CHIN - 0.02, y) * ss(0.045, -0.02, z), t = ss(CHIN - 0.01, CHIN - 0.13, y); b.add(J.head, 1 - f); b.add(J.hairA, f * (1 - t)); b.add(J.hairB, f * t); };

export function hair(s: Shape, look: Look, d: number): Pack {
  const out = new Pack(), kind = look.hair, r = rng(kind.length * 31 + (s.build === 'a' ? 3 : 8)), long = kind === 'long', bob = kind === 'bob', short = kind === 'short', curly = kind === 'curly', bun = kind === 'bun';
  // the skull without ears and nose, so hair lies smoothly
  const skull: Field = (x, y, z) => smin(ell(x, y, z, 0, 0.156, -0.014, 0.0755, 0.081, 0.0955), smin(ell(x, y, z, 0, 0.115, 0.004, 0.0675, 0.075, 0.070), ell(x, y, z, 0, 0.05, -0.035, 0.050, 0.06, 0.045), 0.03), 0.02);
  const st: Style = short ? { cap: (y, a) => mix(0.0045, 0.017, ss(0.10, 0.185, y)) * mix(1.15, 1, a / Math.PI), low: () => 0 } : curly ? { cap: (y) => mix(0.012, 0.030, ss(0.08, 0.17, y)), low: () => 0 } : bun ? { cap: () => 0.0065, low: () => 0 } : { cap: (y) => mix(0.013, 0.013, y), low: () => 0 };
  const part = short ? -0.026 : long || bob ? 0.018 : 0, rows = tier(d, 15, 9, 6), cols = tier(d, 36, 22, 14);
  // close layer: from the crown down to the hairline
  const edge = (a: number) => { let lo = 0.02, hi = 0.2; const q = Math.abs(a); for (let i = 0; i < 12; i++) { const y = (lo + hi) / 2, t = hit(skull, 0, y, -0.012, Math.sin(q), 0, Math.cos(q), 0.13); if (hairline(Math.sin(q) * t, y, -0.012 + Math.cos(q) * t) > 0.5) hi = y; else lo = y; } return (lo + hi) / 2 - (short || curly ? 0.004 : 0.002); };
  const E = Array.from({ length: cols }, (_, j) => { const a = j / cols * TAU; return edge(a > Math.PI ? a - TAU : a); });
  const capAt = (u: number, a: number, e: number, extra = 0): V3 => {
    const el = mix(Math.PI / 2, Math.asin(clamp((e - C[1]) / 0.092, -0.98, 0.98)), u), ca = Math.cos(el), dx = Math.sin(a) * ca, dy = Math.sin(el), dz = Math.cos(a) * ca, t = hit(skull, C[0], C[1], C[2], dx, dy, dz, 0.16), y = C[1] + dy * t, x = dx * t, back = Math.abs(a > Math.PI ? a - TAU : a);
    let th = st.cap(y, back) * ss(1.02, 0.86, u) + 0.0012; if (curly) th *= 0.72 + 0.6 * noise3(x * 55 + 9, y * 55, dz * t * 55); if (short) th *= 1 + 0.22 * ss(0.03, 0.08, C[2] + dz * t) * ss(0.17, 0.2, y); if (!curly && !bun) th -= 0.0045 * bell(x - part, 0.006) * ss(-0.05, 0.02, C[2] + dz * t);
    return [x + dx * (th + extra), y + dy * (th + extra) + UP, C[2] + dz * (t + th + extra) + HEAD_F];
  };
  const cap = sheet(rows, cols, true, (i, j, uv) => { const a = j % cols / cols * TAU, u = i / (rows - 1); uv[0] = j / cols * (bun ? 5 : 4); uv[1] = u * 0.4; return capAt(Math.max(0.02, u), a, E[j % cols]); });
  out.add(cap, { zone: Z.hair, weigh: (_x, _y, _z, b) => b.add(J.head, 1), brush: (_x, _y, _z, _a, ny, _c, p, i) => { const u = Math.floor(i / (cols + 1)) / (rows - 1); p.ao = curly || short ? 0.72 : 0.85; p.tint = 0.42 + 0.2 * ny + 0.1 * bell(u - 0.35, 0.2); p.more = 0.3; } });

  /** One lock along points; `up` lifts its back away from the head. */
  const lock = (line: V3[], wide: number, fat: number, weigh: Weigh, dark = 0, tip = 0.12) => {
    const M = tier(d, 5, 4, 3), n = line.length, seed = r(); let len = 0; const N: V3[] = [], c = (p: V3): V3 => unit([p[0] - 0, (p[1] - UP - 0.12) * 0.7, p[2] - HEAD_F + 0.02]);
    out.add(sheet(n, M, false, (i, j, uv) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], p = line[i], t = i / (n - 1), dir = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), sd = unit(cross(dir, c(p))), up = N[i] ??= cross(sd, dir), w = wide * Math.min(1, 0.45 + t * 2.4) * mix(1, tip, ss(0.5, 1, t) ** 1.3), q = j / (M - 1) * 2 - 1, h = fat * (1 - q * q) * (1 - 0.55 * t) - 0.0008;
      if (j === 0 && i) len += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1], p[2] - line[i - 1][2]); uv[0] = seed * 7 + q * w * 9; uv[1] = len * 3 + seed; return [p[0] + sd[0] * q * w + up[0] * h, p[1] + sd[1] * q * w + up[1] * h, p[2] + sd[2] * q * w + up[2] * h];
    }, [0, UP + 0.11, HEAD_F - 0.02]), { zone: Z.hair, weigh, brush: (_x, _y, _z, _a, ny, _c, p, i) => { const t = Math.floor(i / M) / (n - 1), q = Math.abs(i % M / (M - 1) * 2 - 1); p.ao = mix(1, 0.6, q ** 2) * mix(0.82, 1, ss(0, 0.35, t)) * (1 - dark); p.tint = clamp(0.36 + 0.26 * ny + 0.2 * t + (seed - 0.5) * 0.24); p.more = seed; } });
  };
  const head: Weigh = (_x, _y, _z, b) => b.add(J.head, 1), dense = tier(d, 1, 0.5, 0.3), seg = tier(d, 7, 5, 4), G = (a: number) => { const f = (a % TAU + TAU) % TAU / TAU * cols, i = Math.floor(f); return mix(E[i % cols], E[(i + 1) % cols], f - i); };
  /** Follows the skull from one place of the layer (u, angle) to another. */
  const over = (u0: number, a0: number, u1: number, a1: number, lift: (t: number) => number, n = seg) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = mix(a0, a1, ss(0, 1, t)); return capAt(mix(u0, u1, t), a, G(a), lift(t)); });

  if (short) {
    const sweep = 1; // side part, top combed over and up from the forehead, sides down
    for (let ring = 0; ring < 5; ring++) { const n = Math.round([7, 13, 18, 22, 24][ring] * dense); for (let i = 0; i < n; i++) { const a = (i + r() * 0.7 + ring * 0.4) / n * TAU, u0 = 0.05 + ring * 0.155 + r() * 0.06, fr = ss(1.1, 0.2, Math.min(a, TAU - a)), len = 0.30 + r() * 0.12; lock(over(u0, a, Math.min(1.0 + r() * 0.05, u0 + len * mix(1, 0.75, fr)), a + sweep * (0.30 * fr + 0.12) * (r() + 0.4), t => 0.0015 + fr * 0.010 * Math.sin(t * 2.6) * ss(0.35, 0.8, u0 + 0.2) + 0.002 * t), 0.0135 * (0.8 + 0.4 * r()), 0.0042, head); } }
    const F = Math.round(11 * Math.max(dense, 0.5)); for (let i = 0; i < F; i++) { const a = mix(-0.62, 0.62, i / (F - 1)) + (r() - 0.5) * 0.08; lock(over(0.97, a, 0.42, a * 0.8 + 0.42, t => 0.001 + 0.0145 * Math.sin(Math.min(1, t * 1.35) * Math.PI * 0.62)), 0.0125, 0.0052, head); } // quiff
  } else if (curly) {
    const n = Math.round(120 * tier(d, 1, 0.5, 0.3));
    for (let i = 0; i < n; i++) { // springs scattered evenly over the layer
      const k = (i + 0.5) / n, u = Math.acos(1 - k * 1.05 > -1 ? 1 - k * 1.05 : -1) / (Math.PI / 2) * 0.98, a = i * 2.39996 + r() * 0.3, e = G(a), p = capAt(Math.min(u, 1.0), a, e, -0.004), q = unit([p[0], p[1] - UP - 0.13, p[2] - HEAD_F]), rad = 0.0065 + r() * 0.0035, turns = 1.5 + r() * 0.6, sd = unit(cross(q, [0.2, 1, 0.1])), tp = cross(sd, q), m = tier(d, 8, 6, 4), ph = r() * TAU, drop = 0.010 * ss(0.4, 1, u);
      const line = Array.from({ length: m }, (_, j): V3 => { const t = j / (m - 1), an = ph + t * turns * TAU, R = rad * (1 - 0.3 * t), o = t * 0.018; return [p[0] + q[0] * o + (sd[0] * Math.cos(an) + tp[0] * Math.sin(an)) * R, p[1] + q[1] * o + (sd[1] * Math.cos(an) + tp[1] * Math.sin(an)) * R - drop * t, p[2] + q[2] * o + (sd[2] * Math.cos(an) + tp[2] * Math.sin(an)) * R]; });
      const seed = r(); out.add(cord(line, t => 0.0062 * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.1))), tier(d, 5, 3, 3), q), { zone: Z.hair, weigh: head, brush: (_x, _y, _z, a1, b1, c1, w) => { w.u *= 0.25; w.u += seed * 7; w.ao = 0.45 + 0.55 * clamp(0.4 + (a1 * q[0] + b1 * q[1] + c1 * q[2]) * 0.8); w.tint = 0.35 + 0.35 * clamp(b1 * 0.5 + 0.5) + (seed - 0.5) * 0.2; w.more = seed; } });
    }
  } else if (bun) {
    const n = Math.round(44 * dense), B: V3 = [0, UP + 0.192, HEAD_F - 0.098]; // drawn back into a knot
    for (let i = 0; i < n; i++) { const a = (i + r() * 0.5) / n * TAU, e = G(a), p0 = capAt(0.99, a, e, 0.0005), line = Array.from({ length: seg }, (_, j): V3 => { const t = j / (seg - 1), q: V3 = [mix(p0[0], B[0], t), mix(p0[1], B[1], t), mix(p0[2], B[2], t)], g = unit([q[0] - C[0], q[1] - UP - C[1], q[2] - HEAD_F - C[2]]), h = hit(skull, C[0], C[1], C[2], g[0], g[1], g[2], 0.16) + 0.0055; return [C[0] + g[0] * h, C[1] + UP + g[1] * h, C[2] + HEAD_F + g[2] * h]; }); lock(line, 0.0125, 0.0034, head, 0, 0.7); }
    const R = 0.031, m = tier(d, 9, 6, 4); for (let i = 0; i < m; i++) { const a0 = i / m * TAU, t0 = 0.5 + r() * 0.35, q = tier(d, 11, 8, 6); lock(Array.from({ length: q }, (_, j): V3 => { const t = j / (q - 1), a = a0 + t * 3.6, k = Math.cos(t0 * (1 - t * 1.4)), h = Math.sin(t0 * (1 - t * 1.4)); return [B[0] + Math.cos(a) * R * k, B[1] + 0.012 + Math.sin(a) * R * k * 0.95, B[2] - 0.010 - h * R * 0.9 + 0.012]; }), 0.017, 0.006, head, 0, 0.5); }
    out.add(sheet(tier(d, 9, 6, 5), tier(d, 14, 9, 7), true, (i, j, uv): V3 => { const M = tier(d, 14, 9, 7), t = i / (tier(d, 9, 6, 5) - 1) * Math.PI, a = j / M * TAU; uv[0] = i * 0.3; uv[1] = a * 0.3; return [B[0] + Math.sin(t) * Math.cos(a) * R, B[1] + 0.012 + Math.sin(t) * Math.sin(a) * R, B[2] - 0.006 - Math.cos(t) * R * 0.85]; }), { zone: Z.hair, weigh: head, brush: (_x, _y, _z, _a, ny, _c, p) => { p.ao = 0.8; p.tint = 0.4 + 0.2 * ny; } });
    for (const m2 of [-1, 1]) for (let i = 0; i < 2; i++) lock(Array.from({ length: seg }, (_, j): V3 => { const t = j / (seg - 1); return [m2 * (0.0655 + 0.008 * Math.sin(t * 2.6) + i * 0.002), UP + 0.158 - t * (0.082 - i * 0.02), HEAD_F + 0.028 - 0.010 * t + 0.006 * Math.sin(t * 5 + i)]; }), 0.0042, 0.0018, head, 0, 0.05);
  } else {
    // falls from the parting over the ears; the long one rests on the back
    const n = Math.round((long ? 48 : 48) * dense), end = long ? -0.150 : 0.012, torso = s.torso;
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i < n; i++) {
      const k = (i + 0.5 * layer + r() * 0.35) / n, a = mix(0.52, TAU - 0.52, k), sn = a < Math.PI ? 1 : -1, back = Math.abs(a - Math.PI), front = ss(1.5, 2.6, back), a0 = mix(a, sn > 0 ? 0.9 : TAU - 0.9, 0.35 * front), sx = part + sn * 0.004, top: V3 = capAt(0.04 + 0.42 * front * (1 - layer * 0.2) + 0.1 * layer, sx > part ? mix(0.25, a0, 0.7) : mix(TAU - 0.25, a0, 0.7), 0.1, 0.002), line: V3[] = [], q = tier(d, long ? 12 : 9, 7, 5);
      const len = end + 0.018 * (r() - 0.5) * (long ? 2.4 : 1) + 0.03 * front * (long ? 0.4 : -0.3) - (layer ? 0 : 0.010), out0 = 0.017 - layer * 0.006 + 0.004 * r(), wave = r() * TAU;
      for (let j = 0; j < q; j++) {
        const t = j / (q - 1), y = mix(top[1] - UP, len, t ** 1.12), aa = mix(a0, a, ss(0, 0.45, t)), yy = Math.max(y, 0.075);
        if (j === 0) { line.push([sx + sn * 0.003, top[1] + 0.0, top[2]]); continue; }
        const h = hit(skull, 0, Math.min(yy, 0.21), -0.012, Math.sin(aa), 0, Math.cos(aa), 0.14), low = ss(0.085, 0.0, y), w = out0 + 0.004 * Math.sin(t * 6 + wave) * t + (bob ? 0.012 * bell(y - 0.075, 0.05) - 0.012 * low : 0.006 * bell(y - 0.09, 0.05)) + 0.004 * front;
        let x = Math.sin(aa) * (h + w), z = -0.012 + Math.cos(aa) * (h + w); z -= front * 0.012 * ss(0.17, 0.08, y); x *= 1 - 0.10 * low * (long ? 0.4 : 1);
        if (y < 0.03 && long) { const g = [0, 0, 0]; for (let it = 0; it < 3; it++) { const dd = torso(x, y + UP, z + HEAD_F) - 0.021; if (dd < 0) { grad(torso, x, y + UP, z + HEAD_F, 0.004, g); x -= g[0] * dd; z -= g[2] * dd * 1.2; } } }
        line.push([x, y + UP, z + HEAD_F]);
      }
      const p1 = line[1]; line[0] = [mix(line[0][0], p1[0], 0.1), Math.max(line[0][1], p1[1] + 0.002), mix(line[0][2], p1[2], 0.3)];
      lock(line, long ? 0.0165 : 0.0155, 0.0048, hang, layer * 0.28, long ? 0.25 : 0.55);
    }
  }
  return out;
}

/** Open-face riding helmet with a rolled rim, a short peak, chin straps, and the hair under it. Hung on the head. */
export function helmet(d: number): Pack {
  const out = new Pack(), on: Weigh = (_x, _y, _z, b) => b.add(J.head, 1), N = tier(d, 40, 22, 14), M = tier(d, 14, 8, 6), O: V3 = [0, 0.140, -0.012];
  const shell: Field = (x, y, z) => ell(x, y, z, 0, 0.150, -0.014, 0.1045, 0.112, 0.127), low = (a: number) => { const f = Math.abs(a > Math.PI ? a - TAU : a); return f < 1.02 ? mix(0.178, 0.170, f) : mix(0.170, mix(0.066, 0.052, ss(1.5, 3.1, f)), ss(1.02, 1.42, f)); };
  const at = (u: number, a: number, off: number): V3 => { const el = mix(Math.PI / 2, Math.asin(clamp((low(a) - O[1]) / 0.118, -0.99, 0.99)), u), c = Math.cos(el), x = Math.sin(a) * c, y = Math.sin(el), z = Math.cos(a) * c, t = hit(shell, O[0], O[1], O[2], x, y, z, 0.2) + off; return [x * t, O[1] + y * t + UP, O[2] + z * t + HEAD_F]; };
  out.add(sheet(M, N, true, (i, j) => at(Math.max(0.01, i / (M - 1)), j % N / N * TAU, 0)), { zone: Z.shell, weigh: on, brush: (x, _y, _z, _a, _b, _c, p) => { p.more = clamp(0.5 + (Math.abs(x) - 0.030) * 10); } });
  out.add(sheet(5, N, true, (i, j) => { const a = j % N / N * TAU, [u, o] = [[0.985, 0.0002], [1.0, 0.0032], [1.022, 0.0010], [1.015, -0.0065], [0.93, -0.022]][i]; return at(u, a, o); }), { zone: Z.black, weigh: on, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = [0.9, 1, 0.8, 0.5, 0.25][Math.floor(i / (N + 1))]; } });
  out.add(sheet(4, tier(d, 15, 9, 7), false, (i, j) => { const K = tier(d, 15, 9, 7), a = mix(-0.98, 0.98, j / (K - 1)), e = Math.cos(a / 0.98 * Math.PI / 2), p = at(0.90, (a + TAU) % TAU, 0.001), f = i === 0 ? 0 : i === 3 ? 0 : i === 1 ? 1 : 0.96, l = 0.040 * e ** 0.6 * f; return [p[0] * (1 + 0.05 * f), p[1] - 0.006 * f - (i > 1 ? 0.0035 : 0) + 0.004 * f * e, p[2] + l]; }), { zone: Z.black, weigh: on });
  for (const m of [1, -1]) { // strap from the shell, in front of the ear, under the chin
    const L: V3[] = [[0.0905, 0.090, -0.004], [0.0785, 0.068, 0.006], [0.0585, 0.034, 0.018], [0.043, 0.006, 0.031], [0.020, -0.0065, 0.040], [0, -0.0085, 0.0425]]; out.add(cord(L.map(([x, y, z]): V3 => [x * m, y + UP, z + HEAD_F]), () => 0.0085, 6, [0, 0, 1], 0.16), { zone: Z.strap, weigh: on });
  }
  return out;
}
/** What shows of the hair below a helmet: a little at the temples and the nape. */
export function tucked(d: number): Pack {
  const out = new Pack(), N = tier(d, 26, 14, 9), skullAt: Field = (x, y, z) => smin(ell(x, y, z, 0, 0.115, 0.002, 0.0675, 0.075, 0.072), ell(x, y, z, 0, 0.05, -0.035, 0.050, 0.06, 0.045), 0.03);
  out.add(sheet(4, N, false, (i, j, uv): V3 => { const a = mix(1.75, TAU - 1.75, j / (N - 1)), y = [0.10, 0.075, 0.052, 0.040][i] + 0.004 * Math.sin(j * 2.3) * (i > 1 ? 1 : 0), t = hit(skullAt, 0, y, -0.02, Math.sin(a), 0, Math.cos(a), 0.13) + [0.004, 0.005, 0.0035, -0.001][i]; uv[0] = j / N * 3; uv[1] = i * 0.1; return [Math.sin(a) * t, y + UP, -0.02 + Math.cos(a) * t + HEAD_F]; }), { zone: Z.hair, weigh: (_x, _y, _z, b) => b.add(J.head, 1), brush: (_x, _y, _z, _a, _b, _c, p) => { p.ao = 0.7; p.tint = 0.4; } }); return out;
}
