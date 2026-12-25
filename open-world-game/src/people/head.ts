/** Head and neck: sculpted as one distance field, then the eyes, lashes and lids that move. */
import { CHIN, EYE, HEAD_F, J, skull, type Bind, type Shape } from './rig.ts';
import { ball, bell, clamp, ell, lines, mix, nets, rod, settle, simplify, smax, smin, ss, tier, type Field, type V3 } from './sculpt.ts';
import { Pack, sheet, Z } from './skin.ts';

const [EX, EY, EZ] = EYE, RE = 0.0122, RL = 0.0139;
/** Height of the lid edges over the middle of the eye, for a place across it (0 inner corner, 1 outer). */
const lidUp = (b: number, u: number) => (b ? 0.0068 : 0.0060) * Math.sin(Math.PI * clamp(u) ** 0.86) ** 0.72 + mix(-0.0016, 0.0012, u);
const lidLow = (b: number, u: number) => -0.0046 * Math.sin(Math.PI * clamp(u) ** 1.12) ** 0.8 + mix(-0.0016, 0.0012, u);
const HALF = 0.0157;

/** The face in its own space: origin under the chin, z forward. */
export function face(s: Shape): Field {
  const A = s.build === 'a', b = A ? 0 : 1, nw = A ? 1 : 0.9, jaw = A ? 0.0445 : 0.0395;
  return (px, y, z) => {
    const x = Math.abs(px);
    let d = ell(x, y, z, 0, 0.156, -0.014, 0.0745, 0.081, 0.0945); // skull
    d = smin(d, ell(x, y, z, 0, 0.128, 0.022, 0.0655, 0.062, 0.0615), 0.02); // brow and temples
    let f = ell(x, y, z, 0, 0.078, 0.022, 0.0535 - b * 0.003, 0.066, 0.057); // middle of the face
    f = smin(f, rod(x, y, z, jaw, 0.050, -0.004, 0.0135, 0.0165, 0.0565, A ? 0.0135 : 0.0125, 0.0140), 0.032); // jaw
    f = smin(f, rod(x, y, z, jaw + 0.004, 0.095, -0.016, jaw, 0.050, -0.004, 0.013, 0.0135), 0.03);
    f = smin(f, ell(x, y, z, 0, 0.0185, 0.0625, A ? 0.019 : 0.0155, 0.0150, 0.0135), 0.018); // chin
    d = smin(d, f, 0.026);
    d = smin(d, ell(x, y, z, 0.0435, 0.0935, 0.0375, 0.0205, 0.0125, 0.0225), 0.026); // cheekbone
    d = smin(d, ell(x, y, z, 0.028, 0.080, 0.0605, 0.019, 0.017, 0.0125), 0.022); // cheek
    d = smin(d, ell(x, y, z, 0, 0.0515, 0.0605, 0.027, 0.021, 0.0205), 0.02); // teeth under the lips
    d = smin(d, rod(x, y, z, 0.010, 0.1335, 0.0755, 0.041, 0.1385, 0.0575, A ? 0.0078 : 0.0062, 0.0062), 0.016); // brow bone
    d = smax(d, -ell(x, y, z, EX - 0.001, EY + 0.002, 0.0845, 0.0195, 0.0118, 0.0125), 0.014); // socket
    d = smax(d, -ell(x, y, z, 0.0175, 0.117, 0.0865, 0.0075, 0.013, 0.008), 0.012); // beside the bridge
    // nose
    let n = rod(x, y, z, 0, 0.1235, 0.0725, 0, 0.0865, 0.0895, 0.0074, 0.0074);
    n = smin(n, ball(x, y, z, 0, 0.0795, 0.0918, 0.0094 * nw), 0.010); n = smin(n, ell(x, y, z, 0.0122 * nw, 0.0765, 0.0818, 0.0072 * nw, 0.0070, 0.0092), 0.0075);
    n = smin(n, rod(x, y, z, 0, 0.0725, 0.0905, 0, 0.0685, 0.0800, 0.0036, 0.0042), 0.005);
    d = smin(d, n, 0.0155);
    d = smax(d, -ell(x, y, z, 0.0064 * nw, 0.0698, 0.0885, 0.0030, 0.0040, 0.0058), 0.0025); // nostril
    d = smax(d, -rod(x, y, z, 0.0185 * nw, 0.0785, 0.0835, 0.0165 * nw, 0.0705, 0.0820, 0.0016, 0.0016), 0.006);
    d += 0.0012 * bell(x - 0.030 + (0.066 - y) * -0.25, 0.006) * bell(y - 0.060, 0.016) * ss(0.05, 0.065, z); // fold to the mouth
    // mouth
    if (y > 0.02 && y < 0.075 && z > 0.05) {
      d += 0.0011 * bell(x, 0.0030) * bell(y - 0.0610, 0.0060);
      const w = clamp(x / 0.0225), bow = 0.0510 - 0.0032 * w * w - 0.0006 * bell(x, 0.003), full = 1 + b * 0.18;
      d = smin(d, rod(x, y, z, 0.0035, bow, 0.0806, 0.0205, 0.0482, 0.0710, 0.0046 * full, 0.0014), 0.0055);
      d = smin(d, rod(x, y, z, 0, 0.0418, 0.0800, 0.0180, 0.0458, 0.0712, 0.0056 * full, 0.0016), 0.0055);
      const my = 0.0464 + x * x * 5 - 0.0008 * bell(x, 0.0032); d += 0.0024 * bell(y - my, 0.0013) * ss(0.026, 0.021, x);
      d += 0.0020 * bell(y - 0.0315, 0.0045) * bell(x, 0.017); d += 0.0014 * bell(x - 0.0250, 0.0035) * bell(y - 0.0475, 0.004);
    }
    // eye: lids are a skin over the ball with an almond cut in it
    const ex = x - EX, ey = y - EY, ez = z - EZ, er = Math.sqrt(ex * ex + ey * ey + ez * ez);
    if (er < 0.032) {
      const crease = 0.0088 + 0.001 * b, lid = er - RL + 0.0009 * bell(ey - crease, 0.0013) * ss(0.019, 0.012, Math.abs(ex)) * (ez > 0 ? 1 : 0);
      d = smin(d, lid, 0.0075);
      d += 0.0013 * bell(ey - crease + ex * ex * 14, 0.0014) * ss(0.018, 0.010, Math.abs(ex)) * (ez > 0 ? 1 : 0);
      if (ez > 0) { const u = (ex + HALF) / (2 * HALF), open = Math.max(ey - lidUp(b, u), lidLow(b, u) - ey, (Math.abs(ex) - HALF)); d = smax(d, -Math.max(open, 0.0088 - er), 0.0011); }
    }
    // ear
    const qx = (x - 0.0725) * 1.13, qy = (y - 0.106) * 1.13, qz = (z + 0.014) * 1.13, tz = qz + qy * 0.22, out = qx + tz * 0.42;
    if (qx > -0.02 && Math.abs(qy) < 0.05) {
      const e = Math.sqrt((tz / 0.0175) ** 2 + ((qy - 0.002) / 0.0305) ** 2 + (tz > 0 ? 0 : 0)), rim = (e - 1) * 0.0165;
      let h = Math.sqrt(Math.max(rim, -0.004) ** 2 + (out - 0.0035) ** 2) - 0.0033; h = Math.max(h, -(tz + 0.003) - 0.03);
      let p = smax(rim + 0.002, Math.abs(out + 0.003) - 0.0024, 0.003); p = smin(p, ell(tz, qy, out, -0.002, 0.004, 0.001, 0.0072, 0.0150, 0.0036), 0.004);
      h = smax(h, -ell(tz, qy, out, 0.017, -0.012, 0.004, 0.009, 0.02, 0.02), 0.006);
      p = smin(p, h, 0.004); p = smin(p, ell(tz, qy, out, 0.004, -0.0255, 0.0005, 0.0068, 0.0075, 0.0034), 0.006); p = smin(p, ell(tz, qy, out, 0.0125, -0.0055, 0.0005, 0.0042, 0.0062, 0.0042), 0.004);
      p = smax(p, -ell(tz, qy, out, 0.005, -0.0085, 0.0055, 0.0068, 0.0085, 0.0085), 0.004);
      d = smin(d, p, 0.005);
    }
    return d;
  };
}
/** Head and neck in body space. */
export function headField(s: Shape, open = false): Field {
  const f = face(s), A = s.build === 'a', r = A ? 0.0520 : 0.0430;
  return (x, y, z) => {
    let d = f(x, y - CHIN, z - HEAD_F); if (y > CHIN + 0.09) return d; const ax = Math.abs(x);
    let n = rod(x, y, z, 0, 1.40, -0.030, 0, 1.545, -0.012, r, r * 0.97);
    n = smin(n, rod(ax, y, z, 0.052, 1.55, -0.022, 0.012, 1.437, 0.018, 0.010, 0.0075), 0.02); // the cord from behind the ear to the collarbone
    n = smin(n, ell(x, y, z, 0, 1.470, 0.028, 0.010, 0.014, A ? 0.0135 : 0.008), 0.012);
    n = smin(n, s.torso(x, y, z), 0.045); n = smin(n, rod(ax, y, z, 0.014, 1.417, 0.030, 0.125, 1.432, 0.004, 0.0065, 0.006), 0.012);
    n += 0.022 * ss(0.004, -0.024, y - mix(1.466, open ? 1.345 : 1.402, ss(-0.06, 0.03, z))); // tucked under the collar
    n += 0.004 * bell(ax, 0.011) * bell(y - 1.425, 0.012) * (z > 0 ? 1 : 0);
    return smin(d, n, 0.022);
  };
}
/** How much hair grows here (0..1), before any style. Face space. */
export function hairline(x: number, y: number, z: number) {
  const ax = Math.abs(x), front = 0.178 - 0.10 * ss(0.030, 0.068, ax) * 0.35 - ss(0.052, 0.072, ax) * 0.03, lim = z > 0.018 ? front : z > -0.004 ? mix(0.072, 0.132, ss(-0.004, 0.02, z)) : mix(0.042, 0.115, ss(-0.055, -0.026, z));
  return ss(-0.004, 0.005, y - lim) * (1 - ss(0.0725, 0.0745, ax) * ss(0.04, 0.03, Math.abs(y - 0.106)) * ss(-0.045, -0.035, z));
}
const cache = new Map<string, Pack>();
export function head(s: Shape, detail: number, open: boolean): Pack {
  const key = s.build + detail + open, old = cache.get(key); if (old) return old;
  const f = headField(s, open), c = tier(detail, 1, 1.5, 2.4), b = s.build === 'a' ? 0 : 1;
  const X = lines(-0.1, 0.1, x => (Math.abs(x) < 0.05 ? 0.00165 : Math.abs(x) < 0.066 ? 0.0024 : 0.0019) * c), Y = lines(open ? 1.335 : 1.39, 1.735, y => { const q = y - CHIN; return (q > 0.032 && q < 0.129 ? 0.00155 : q > 0 && q < 0.15 ? 0.0025 : 0.0055) * c; }), Zl = lines(-0.115, 0.125, z => (z > 0.066 ? 0.0018 : z > -0.04 && z < 0.005 ? 0.0024 : 0.0045) * c);
  let raw = nets(f, X, Y, Zl);
  raw = simplify(raw, tier(detail, 5600, 1700, 420), (x, y, z) => { const q = y - CHIN, h = hairline(x, q, z - HEAD_F); if (h > 0.9 && Math.abs(x) < 0.07) return 0.05; if (y < 1.45) return 0.25; const e = Math.hypot(Math.abs(x) - EX, q - EY); return z > 0.04 ? (e < 0.021 ? 7 : Math.hypot(x, q - 0.047) < 0.027 || Math.hypot(x, q - 0.076) < 0.02 ? 4 : 1.4) : 0.6; });
  settle(raw, f, 0.0006);
  const p = new Pack().add(raw, {
    zone: Z.skin, field: f, eps: 0.0009, brush: (x, y, z, nx, ny, nz, q) => {
      const h = y - CHIN, g = z - HEAD_F, ax = Math.abs(x); q.more = hairline(x, h, g);
      const deep = (r: number) => clamp(f(x + nx * r, y + ny * r, z + nz * r) / r); q.ao = 0.18 + 0.82 * (0.4 * deep(0.006) + 0.35 * deep(0.016) + 0.25 * deep(0.04)) ** 1.1; q.ao *= mix(0.5, 1, ss(-0.004, 0.02, Math.max(h, g - 0.02 > 0 ? 0 : 0.02)));
      const ear = ss(0.071, 0.079, ax) * ss(0.045, 0.02, Math.abs(h - 0.104)) * ss(0.03, 0.005, g); q.tint = 0.55 * ear;
      const e = Math.hypot(ax - EX, h - EY, g - EZ); if (g > EZ && e < 0.0125) { q.tint = 0.75; q.ao *= 0.8; }
    },
    weigh: (x, y, z, w: Bind) => {
      const r = x >= 0 ? 0 : 1, ex = Math.abs(x) - EX, h = y - CHIN - EY, g = z - HEAD_F - EZ, e = Math.hypot(ex, h, g);
      if (g > 0 && e < 0.022 && Math.abs(ex) < 0.0165) {
        const u = (ex + HALF) / (2 * HALF), midl = (lidUp(b, u) + lidLow(b, u)) / 2, corner = ss(0.0160, 0.0125, Math.abs(ex));
        const up = h > midl ? ss(lidUp(b, u) + 0.0065, lidUp(b, u) + 0.0012, h) * corner : 0, lo = h <= midl ? ss(lidLow(b, u) - 0.0065, lidLow(b, u) - 0.001, h) * corner : 0;
        w.add(J.lidR + r, up); w.add(J.lowR + r, lo); w.add(J.head, 1 - up - lo); return;
      }
      skull(x, y, z, w);
    },
  });
  const N = tier(detail, 9, 6, 4), M = tier(detail, 18, 11, 7);
  // the ball bulges a little where the iris is
  p.add(sheet(N, M, true, (i, j): V3 => { const t = i / (N - 1) * 1.45, a = j / M * Math.PI * 2, r = RE + 0.0008 * bell(t, 0.48); return [EX + Math.sin(t) * Math.cos(a) * r, CHIN + EY + Math.sin(t) * Math.sin(a) * r, HEAD_F + EZ + Math.cos(t) * r]; }),
    { zone: Z.eye, twin: true, weigh: (x, _y, _z, w) => w.add(x > 0 ? J.eyeR : J.eyeL, 1), brush: (x, y, z, _a, _b, _c, q) => { q.ao = 0.75; void x; void y; void z; } });
  const K = tier(detail, 17, 9, 5), long = b ? 0.0062 : 0.0040;
  p.add(sheet(3, K, false, (i, j): V3 => {
    const u = mix(0.05, 1.0, j / (K - 1)), t = i / 2, l = long * (0.35 + 0.65 * ss(0, 0.75, u)) * ss(0, 0.12, u) * (j % 2 && i === 2 ? 0.72 : 1), x = mix(-HALF, HALF, u), y = lidUp(b, u) + 0.0002, r = RL + 0.0002, z = Math.sqrt(Math.max(1e-6, r * r - x * x - y * y)), n = Math.hypot(x, z);
    return [EX + x + x / n * t * l * 0.8 + t * l * 0.35 * (u - 0.4), CHIN + EY + y + l * (0.10 * t + 0.42 * t * t), HEAD_F + EZ + z - 0.0008 + z / n * t * l * 0.85];
  }), { zone: Z.lash, twin: true, weigh: (x, _y, _z, w) => w.add(x > 0 ? J.lidR : J.lidL, 1), brush: (_x, _y, _z, _a, _b, _c, q) => { q.ao = 0.6; } });
  cache.set(key, p); return p;
}
