/** Sneakers with a moulded sole and laces, or bare feet in sandals. Foot space: x away from the other foot, z forward of the ankle, turned out a little. */
import { S, side, type Shape, type Weigh } from './rig.ts';
import { ball, bell, curve, ell, hit, lines, mix, nets, open, rod, settle, simplify, smax, smin, ss, tier, type Field, type V3 } from './sculpt.ts';
import { cord, Pack, sheet, Z } from './skin.ts';
import type { Look } from './types.ts';

const OUT = 6 * Math.PI / 180, CO = Math.cos(OUT), SO = Math.sin(OUT), AX = 0.080, AZ = -0.012, TAU = Math.PI * 2;
const place = (p: V3): V3 => [AX + p[0] * CO + p[2] * SO, p[1], AZ - p[0] * SO + p[2] * CO];
const local = (x: number, z: number): [number, number] => { const a = Math.abs(x) - AX, b = z - AZ; return [a * CO - b * SO, a * SO + b * CO]; };
/** Outline of the sole: how far it reaches to the inner and the outer side along the foot. */
const IN = curve([[-0.088, 0.004], [-0.078, 0.024], [-0.05, 0.034], [0, 0.032], [0.05, 0.035], [0.09, 0.043], [0.125, 0.042], [0.15, 0.033], [0.168, 0.018], [0.176, 0.004]]), OUTER = curve([[-0.088, 0.004], [-0.078, 0.024], [-0.05, 0.035], [0, 0.037], [0.05, 0.045], [0.09, 0.050], [0.12, 0.044], [0.145, 0.032], [0.165, 0.014], [0.176, 0.002]]);
const spring = (z: number) => 0.012 * ss(0.10, 0.18, z) + 0.004 * ss(-0.06, -0.09, z);
const walk: Weigh = (x, _y, z, b) => { const h = x > 0 ? 0 : 1, t = ss(0.085, 0.120, local(x, z)[1]); b.add(side(h, S.foot), 1 - t); b.add(side(h, S.toe), t); };

/** A slab with the outline of a foot; rows are [height, how far in from the edge]. */
function slab(out: Pack, rows: [number, number, number][], n: number, zone: number, grow = 1) {
  const L0 = -0.088 * grow, L1 = 0.176 * grow;
  out.add(sheet(rows.length, n, true, (i, j, uv) => {
    const a = j % n / n * TAU, [y, inset] = rows[i], c = Math.cos(a), z0 = mix(L0, L1, 0.5 + 0.5 * Math.sign(c) * Math.abs(c) ** 0.8), w = (Math.sin(a) > 0 ? OUTER : IN)(z0 / grow) * grow, k = Math.max(0, 1 - inset / 0.045), mz = 0.045;
    uv[0] = j / n; uv[1] = y; const x = Math.sign(Math.sin(a)) * w * (Math.abs(Math.sin(a)) < 1e-6 ? 0 : 1) * k, z = mz + (z0 - mz) * Math.max(0, 1 - inset / 0.12); return place([x, y + spring(z), z]);
  }), { zone, weigh: walk, twin: true, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.tint = rows[Math.floor(i / (n + 1))][2]; p.ao = p.tint > 0.5 ? 0.6 : 0.95; } });
}

export function shoes(s: Shape, look: Look, d: number): Pack {
  const out = new Pack(), k = s.slim ? 0.95 : 1, n = tier(d, 26, 16, 12), c = tier(d, 1, 1.5, 2.2);
  if (look.shoes === 'sneakers') {
    const f: Field = (wx, y, wz) => {
      const [x, z] = local(wx, wz), yy = y - spring(z) * 0.9;
      let q = ell(x, yy, z, 0, 0.052, -0.040, 0.0345, 0.052, 0.043); q = smin(q, rod(x, yy, z, 0, 0.05, -0.03, 0.002, 0.043, 0.075, 0.034, 0.036), 0.02);
      q = smin(q, ell(x, yy, z, 0.003, 0.030, 0.105, 0.0445, 0.036, 0.062), 0.02); q = smin(q, rod(x, yy, z, 0, 0.098, 0.006, 0.001, 0.058, 0.085, 0.031, 0.026), 0.024);
      q = smin(q, rod(x, yy, z, 0, 0.092, -0.024, 0, 0.06, -0.04, 0.037, 0.034), 0.02);
      const fit = x > 0 ? OUTER(z) - x : IN(z) + x; q = smax(q, 0.0015 - fit, 0.008); // never wider than the sole
      const tongue = Math.abs(x) - 0.0165; if (z > 0.005 && z < 0.095) q += 0.0022 * ss(0.0025, -0.001, tongue) * ss(0.005, 0.02, z) * ss(0.095, 0.085, z);
      if (z > 0.09) q += 0.0010 * bell(z - 0.118 + x * x * 9, 0.0022);
      q = smax(q, y - (0.112 + 0.5 * Math.max(0, z - 0.012) - 0.12 * bell(z + 0.02, 0.02) * 0.05), 0.006); q = smax(q, -(rod(x, y, z, 0, 0.16, -0.012, 0, 0.082, -0.006, 0.036, 0.026)), 0.005);
      return smax(q, 0.021 - yy, 0.003);
    };
    let raw = nets(f, lines(0.02, 0.155, () => 0.0036 * c), lines(0.012, 0.135, () => 0.0036 * c), lines(-0.112, 0.185, () => 0.0042 * c)); raw = settle(simplify(raw, tier(d, 760, 240, 90)), f, 0.001);
    out.add(raw, { zone: Z.shoe, field: f, eps: 0.0014, weigh: walk, twin: true, brush: (x, y, z, nx, ny, nz, p) => { const [lx, lz] = local(x, z); p.ao = open(f, x, y, z, nx, ny, nz, 0.006) * mix(0.35, 1, ss(0.095, 0.112, y + (Math.hypot(lx, lz + 0.012) > 0.034 ? 1 : 0))); p.tint = 0; p.u = lx; p.v = lz; p.more = 1; } });
    slab(out, tier<[number, number, number][]>(d, [[0, 0.09, 1], [0, 0.006, 1], [0.0025, 0.001, 0.8], [0.0065, 0, 0.8], [0.0070, 0.0016, 0.9], [0.0080, -0.0005, 0], [0.018, -0.0015, 0], [0.0255, -0.0005, 0], [0.028, 0.0025, 0], [0.027, 0.009, 0.3]], [[0, 0.09, 1], [0, 0.004, 1], [0.007, 0, 0.8], [0.009, 0, 0], [0.026, 0, 0], [0.027, 0.009, 0.3]], [[0, 0.004, 1], [0.008, 0, 0], [0.026, 0, 0], [0.027, 0.009, 0.3]]), n, Z.sole);
    if (d > 0.35) for (let i = 0; i < 6; i++) { // laces
      const z0 = 0.018 + i * 0.0125, up = 0.7, on = (x: number): V3 => { const p = place([x, 0.03, z0]), q = [0, 0.8, 0.6 * up], l = Math.hypot(q[1], q[2]), t = hit(f, p[0], p[1], p[2], 0, q[1] / l, q[2] / l, 0.13); return [p[0], p[1] + q[1] / l * (t + 0.0018), p[2] + q[2] / l * (t + 0.0018)]; };
      const L = [-0.0225, -0.019, -0.009, 0, 0.009, 0.019, 0.0225].map((x, j) => { const p = on(x); if (j === 0 || j === 6) p[1] -= 0.004; return p; }); out.add(cord(d > 0.7 ? L : [L[0], L[1], L[3], L[5], L[6]], () => 0.0031, 4, [0, 1, 0.6], 0.5), { zone: Z.lace, twin: true, weigh: walk, brush: (_x, _y, _z, _a, _b, _c, p) => { p.ao = 0.95; } });
    }
    return out;
  }
  if (look.shoes === 'boots' || look.shoes === 'rainboots') { // ankle boots of plain leather, elastic at the sides; or rubber boots to the calf
    const rain = look.shoes === 'rainboots', top = rain ? 0.300 : 0.184;
    const f: Field = (wx, y, wz) => {
      const [x, z] = local(wx, wz), yy = y - spring(z) * 0.9; let q = ell(x, yy, z, 0, 0.056, -0.038, 0.0355, 0.050, 0.044); q = smin(q, rod(x, yy, z, 0, 0.054, -0.03, 0.002, 0.046, 0.075, 0.035, 0.036), 0.02);
      q = smin(q, ell(x, yy, z, 0.003, 0.034, 0.105, 0.0445, 0.035, 0.062), 0.022); q = smin(q, rod(x, yy, z, 0, 0.112, 0.004, 0.001, 0.060, 0.085, 0.034, 0.027), 0.030);
      const t = Math.min(1, Math.max(0, (y - 0.09) / 0.1)), cx = 0.0005, cz = -0.004 + 0.004 * t - (rain ? 0.004 * ss(0.15, 0.27, y) : 0), up = rain ? ss(0.15, 0.27, y) : 0, rx = 0.0405 + 0.0035 * t + 0.017 * up, rz = 0.0475 + 0.002 * t + 0.020 * up; q = smin(q, Math.max((Math.sqrt(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2) - 1) * rx, 0.075 - y), 0.030);
      const fit = x > 0 ? OUTER(z) - x : IN(z) + x; if (y < 0.075) q = smax(q, 0.0015 - fit, 0.008); q -= (rain ? 0.0008 : 0.0016) * bell(z - 0.062, 0.012) * Math.sin(z * 520) * ss(0.045, 0.06, y);
      if (rain) q -= 0.0022 * (bell(y - 0.292, 0.006) + bell(y - 0.108, 0.004) * 0.5); else q += 0.0010 * ss(0.0165, 0.0150, Math.abs(z + 0.002 - (y - 0.12) * 0.10)) * ss(0.088, 0.094, y); q = smax(q, y - top - (rain ? 0 : 0.010 * bell(z + 0.05, 0.02)), 0.006);
      q = smax(q, -Math.max((Math.sqrt(((x - cx) / (rx - 0.0075)) ** 2 + ((z - cz) / (rz - 0.0075)) ** 2) - 1) * rx, (rain ? 0.262 : 0.174) - y), 0.004); return smax(q, 0.026 - yy, 0.003);
    };
    let raw = nets(f, lines(0.02, 0.155, () => 0.0040 * c), lines(0.016, top + 0.018, () => (rain ? 0.0050 : 0.0044) * c), lines(-0.112, 0.185, () => 0.0044 * c)); raw = settle(simplify(raw, tier(d, 900, 280, 100)), f, 0.001); const L = walk;
    out.add(raw, { zone: Z.shoe, field: f, eps: 0.0016, weigh: (x, y, z, b) => { L(x, y, z, b); const w = ss(0.095, 0.165, y) * mix(0.85, 1, ss(0.16, 0.2, y)); for (let i = 0; i < b.w.length; i++) b.w[i] *= 1 - w; b.add(side(x > 0 ? 0 : 1, S.shin), w); }, twin: true, brush: (x, y, z, nx, ny, nz, p) => { const [lx, lz] = local(x, z), el = rain ? 0 : ss(0.0165, 0.0150, Math.abs(lz + 0.002 - (y - 0.12) * 0.10)) * ss(0.088, 0.094, y) * ss(0.020, 0.028, Math.abs(lx)); p.ao = open(f, x, y, z, nx, ny, nz, 0.006) * (rain ? (y > 0.255 && Math.hypot(lx / 0.054, (lz + 0.004) / 0.062) < 1 ? 0.35 : 1) : y > 0.168 && Math.hypot(lx / 0.0365, (lz + 0.001) / 0.042) < 1 ? 0.35 : 1); p.tint = el; p.u = 1; p.v = y * 2; p.more = 1; } });
    slab(out, tier<[number, number, number][]>(d, [[0, 0.09, 1], [0, 0.006, 1], [0.0025, 0.001, 0.9], [0.0125, 0.0008, 0.9], [0.0135, 0.0025, 0.8], [0.0145, -0.0010, 0.5], [0.0215, -0.0022, 0.5], [0.0270, -0.0015, 0.5], [0.0290, 0.0025, 0.5], [0.028, 0.009, 0.8]], [[0, 0.09, 1], [0, 0.004, 1], [0.013, 0, 0.8], [0.015, -0.0015, 0.5], [0.028, -0.001, 0.5], [0.028, 0.009, 0.8]], [[0, 0.004, 1], [0.013, 0, 0.7], [0.028, 0, 0.5], [0.028, 0.009, 0.8]]), n, Z.strap);
    return out;
  }
  // toes: big one on the inside
  const T: [number, number, number, number][] = [[-0.0235, 0.098, 0.150, 0.0122], [-0.0035, 0.102, 0.152, 0.0088], [0.0115, 0.098, 0.144, 0.0082], [0.0245, 0.090, 0.133, 0.0078], [0.0365, 0.080, 0.118, 0.0076]];
  const kind = look.shoes, bare = kind === 'bare', comb = kind === 'honeycomb', flop = kind === 'flipflops', H = bare ? 0 : comb ? 0.022 : 0.016, f: Field = (wx, y0, wz) => {
    const [x1, z] = local(wx, wz), x = x1 / k, y = y0 - H - spring(z) * 0.6; let q = ball(x, y, z, 0, 0.031, -0.046, 0.0315);
    q = smin(q, rod(x, y, z, 0, 0.075, -0.012, 0, 0.032, -0.03, 0.034, 0.032), 0.02); q = smin(q, rod(x, y, z, 0, 0.076, 0.004, -0.004, 0.032, 0.078, 0.031, 0.021), 0.024); q = smin(q, rod(x, y, z, 0.012, 0.024, -0.03, 0.024, 0.017, 0.078, 0.022, 0.018), 0.02);
    q = smin(q, ell(x, y, z, 0.004, 0.019, 0.082, 0.042, 0.019, 0.028), 0.014); let t = 1; for (const [a, b, e, r] of T) t = Math.min(t, smin(rod(x, y, z, a * 0.92, r + 0.007, b - 0.02, a, r + 0.001, e - r * 1.4, r * 0.95, r), ball(x, y, z, a, r + 0.0005, e - r * 0.9, r * 1.02), 0.004)); q = smin(q, t, 0.0055);
    const L = s.leg(wx, y0, wz); if (y0 > 0.06) q = mix(smin(q, L, 0.018), L - 0.0004, ss(0.076, 0.096, y0)); return smax(q, 0.0005 - y, 0.002);
  };
  let raw = nets(f, lines(0.02, 0.150, () => 0.0026 * c), lines(H - 0.006, 0.098, () => 0.0028 * c), lines(-0.105, 0.155, z => (z > 0.07 ? 0.0024 : 0.004) * c)); raw = settle(simplify(raw, tier(d, 1000, 300, 90), (_x, _y, z) => z > 0.07 ? 2 : 1), f, 0.0006);
  out.add(raw, { zone: Z.skin, field: f, eps: 0.0009, twin: true, weigh: (x, y, z, b) => { const w = ss(0.125, 0.085, y); walk(x, y, z, b); for (let i = 0; i < b.w.length; i++) b.w[i] *= w; b.add(side(x > 0 ? 0 : 1, S.shin), 1 - w); }, brush: (x, y, z, nx, ny, nz, p) => { const [, lz] = local(x, z); p.ao = open(f, x, y, z, nx, ny, nz, 0.004); p.tint = 0.3 * ss(0.11, 0.14, lz) + 0.25 * ss(-0.05, -0.075, lz); } });
  if (bare) return out;
  slab(out, comb ? [[0, 0.09, 1], [0, 0.004, 1], [0.005, 0, 0.5], [0.0105, 0.0015, 0.6], [0.012, 0, 0.1], [0.021, 0, 0], [0.0225, 0.003, 0], [0.0220, 0.09, 0.2]] : [[0, 0.09, 1], [0, 0.004, 1], [0.004, 0, 0.6], [0.013, 0, 0.35], [0.0165, 0.003, 0.2], [0.0160, 0.09, 0.3]], n, flop ? Z.sole : Z.strap, (comb ? 1.05 : 1.02) * k);
  const strap = (at: (t: number) => V3, wide: V3, m: number, cells = false) => { // a band pressed onto the foot
    out.add(sheet(5, m, false, (i, j, uv) => { const w = [-1, -1, 0, 1, 1][i], up = [0.0002, 0.0024, 0.0030, 0.0024, 0.0002][i] + (cells ? 0.0016 : 0), [x, y, z] = at(j / (m - 1)), o = place([0, 0.030, z + wide[2] * w]), q = place([x, y, z + wide[2] * w]), dx = q[0] - o[0], dy = q[1] + wide[1] * w - o[1], dz = q[2] - o[2], l = Math.hypot(dx, dy, dz), t = Math.max(hit(f, o[0], o[1], o[2], dx / l, dy / l, dz / l, 0.11), 0) + up; uv[0] = cells ? 3 + (j / (m - 1) - 0.5) * 0.150 : j; uv[1] = cells ? z + wide[2] * w : w; return [o[0] + dx / l * t, Math.max(0.012, o[1] + dy / l * t), o[2] + dz / l * t]; }), { zone: Z.shoe, twin: true, weigh: walk, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = [0.5, 0.9, 1, 0.9, 0.5][Math.floor(i / m)]; p.more = 1; if (!cells) p.u = p.v = 1; } });
  };
  const M = tier(d, 18, 10, 7), arch = (z: number, tilt = 0) => (t: number): V3 => { const a = mix(-0.32, Math.PI + 0.32, t); return [-Math.cos(a) * 0.05, 0.030 + Math.sin(a) * 0.05, z + tilt * Math.cos(a) * 0.014]; };
  if (comb) { strap(arch(0.076, 0.5), [0, 0, 0.027], M + 4, true); return out; } // one broad band full of holes
  if (flop) { // two straps from between the toes
    const press = (t: number, m2: number): V3 => { const ph = m2 * t * 1.95, z = mix(0.121, 0.030, t ** 0.9), o = place([mix(-0.0135 * k, 0, ss(0, 0.5, t)), 0.030, z]), q = place([mix(-0.0135 * k, 0, ss(0, 0.5, t)) + Math.sin(ph) * 0.05, 0.030 + Math.cos(ph) * 0.05, z]), dx = q[0] - o[0], dy = q[1] - o[1], dz = q[2] - o[2], l = Math.hypot(dx, dy, dz), h = Math.max(hit(f, o[0], o[1], o[2], dx / l, dy / l, dz / l, 0.09), 0.004) + 0.0014; return [o[0] + dx / l * h, Math.max(0.0165, o[1] + dy / l * h), o[2] + dz / l * h]; };
    const T2 = tier(d, 12, 8, 5); for (const m2 of [1, -1]) out.add(cord(Array.from({ length: T2 }, (_, i) => press(i / (T2 - 1), m2)), t => mix(0.0042, 0.0062, t), tier(d, 6, 4, 3), [0, 1, 0.3], 0.42), { zone: Z.strap, twin: true, weigh: walk });
    const p0 = press(0, 1); out.add(cord([[p0[0], p0[1] + 0.001, p0[2]], [p0[0], 0.018, p0[2] + 0.002]], () => 0.0032, 5, [0, 0, 1]), { zone: Z.strap, twin: true, weigh: walk }); return out;
  }
  strap(arch(0.079, 1), [0, 0, 0.0125], M); strap(arch(0.028), [0, 0, 0.011], M);
  strap(t => { const a = mix(0.35, Math.PI - 0.35, t); return [-Math.cos(a) * 0.05, 0.055 + 0.01 * Math.sin(a), -Math.sin(a) * 0.09 + 0.028]; }, [0, 0.0075, 0], M);
  return out;
}
