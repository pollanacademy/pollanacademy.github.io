/** Clothes and the skin they leave bare. Sheets are drawn over a field: body and sleeve (or hips and legs) are two sheets on one blended surface, so there is no gap and no visible join. */
import { S, UPPER, FORE, KNEE_Y, fromArm, lower, side, toArm, upper, J, type Bind, type Shape, type Weigh } from './rig.ts';
import { neckOf } from './head.ts';
import { ball, bell, clamp, curve, ell, grad, hit, mix, open, ridge, smax, smin, ss, tier, type Field, type V3 } from './sculpt.ts';
import { cord, Pack, sheet, unit, Z, type Paint } from './skin.ts';
import type { Cut, Look } from './types.ts';

type Ray = [number, number, number, number, number, number];
type Brush = (x: number, y: number, z: number, nx: number, ny: number, nz: number, p: Paint, i: number) => void;
const TAU = Math.PI * 2;
/** Points where rays leave `solo`, pushed out onto the blend `all` where that is close. With `K`, the width of that blend, they dive a little where the other part leads: two sheets on one surface meet in one line, instead of coming through each other by turns. */
function skin(solo: Field, all: Field, ray: (v: number, a: number) => Ray, far: number, K = 0, dive = 0.014) {
  const g = [0, 0, 0];
  return (v: number, a: number): [V3, V3, boolean] => {
    const [ox, oy, oz, dx, dy, dz] = ray(v, a), t = hit(solo, ox, oy, oz, dx, dy, dz, far), p: V3 = [ox + dx * t, oy + dy * t, oz + dz * t], k = ss(-0.034, -0.02, all(p[0], p[1], p[2]));
    if (k > 0 && solo !== all) for (let s = 0; s < 3; s++) { const d = all(p[0], p[1], p[2]), l = grad(all, p[0], p[1], p[2], 0.002, g), m = k * d / Math.max(l, 0.5); for (let c = 0; c < 3; c++) p[c] -= g[c] * m; }
    let under = false; if (K && k > 0) { const e = solo(p[0], p[1], p[2]) - K / 4, low = ss(1.445, 1.39, p[1]), m = dive * low * ss(0, 0.014, e); under = e > 0.007 && low > 0.6 && dive > 0.01; if (m > 0) { grad(all, p[0], p[1], p[2], 0.003, g); for (let c = 0; c < 3; c++) p[c] -= g[c] * m; } }
    return [p, [ox, oy, oz], k <= 0 || under];
  };
}
interface Tube { solo: Field; all: Field; ray: (v: number, a: number) => Ray; far: number; /** rows */ v: number[]; cols: number; zone: number; weigh: Weigh; brush?: Brush; twin?: boolean; /** how far the first row sinks in, so that its edge does not show */ sunk?: number; /** turned hem at the first or the last row, its thickness and depth */ hem?: 0 | 1; thick?: number; back?: number; len?: (v: number) => number; /** see `skin` */ K?: number; dive?: number; /** columns closer together at the sides, where the arms are */ sides?: number }
function cloth(out: Pack, o: Tube) {
  const at = skin(o.solo, o.all, o.ray, o.far, o.K, o.dive), hidden: boolean[] = [], n = o.v.length, m = o.cols, len = o.len ?? (v => v), P: V3[][] = [];
  const s = sheet(n, m, true, (i, j, uv) => { const q = j % m / m * TAU, [p, c, h] = at(o.v[i], q + (o.sides ?? 0) * Math.sin(2 * q)); if (o.sunk && !i) for (let k = 0; k < 3; k++) p[k] = mix(p[k], c[k], o.sunk); hidden.push(h); (P[i] ??= [])[j] = p; uv[0] = TAU * Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); uv[1] = len(o.v[i]); return p; });
  for (let i = 0; i < n; i++) { let r = 0; for (let j = 0; j < m; j++) r += s.uv[(i * (m + 1) + j) * 2] / m; for (let j = 0; j <= m; j++) s.uv[(i * (m + 1) + j) * 2] = r * j / m; }
  const idx: number[] = []; for (let i = 0; i < s.idx.length; i += 3) if (!(hidden[s.idx[i]] && hidden[s.idx[i + 1]] && hidden[s.idx[i + 2]])) idx.push(s.idx[i], s.idx[i + 1], s.idx[i + 2]);
  out.add({ pos: s.pos, uv: s.uv, idx }, { zone: o.zone, field: o.all, eps: 0.003, twin: o.twin, weigh: o.weigh, brush: (x, y, z, nx, ny, nz, p, i) => { p.ao = open(o.all, x, y, z, nx, ny, nz, 0.012); if (o.K && y < 1.41) p.ao *= 1 - (o.dive === 0.014 ? 0.7 : 0.45) * ss(0.0015, o.K / 4 + 0.003, o.solo(x, y, z)) * ss(1.41, 1.335, y); /* soft shadow in the fold between chest and sleeve */ o.brush?.(x, y, z, nx, ny, nz, p, i); } });
  if (o.hem === undefined) return;
  const e = o.hem ? n - 1 : 0, q = o.hem ? n - 2 : 1, T = o.thick ?? 0.003, B = (o.back ?? 1) * 0.035 / T, mid: V3 = [0, 0, 0]; for (let j = 0; j < m; j++) for (let c = 0; c < 3; c++) mid[c] += P[e][j][c] / m;
  out.add(sheet(4, m, true, (i, j, uv) => {
    const p = P[e][j % m], r = P[q][j % m], inn = unit([mid[0] - p[0], mid[1] - p[1], mid[2] - p[2]]), d = unit([p[0] - r[0], p[1] - r[1], p[2] - r[2]]), [a, b] = [[0, 0], [0.45, 0.6], [1, 0.1], [2.2, -B]][i]; uv[0] = s.uv[(e * (m + 1) + j) * 2]; uv[1] = 0.06;
    return [p[0] + (inn[0] * a + d[0] * b) * T, p[1] + (inn[1] * a + d[1] * b) * T, p[2] + (inn[2] * a + d[2] * b) * T];
  }), { zone: o.zone, twin: o.twin, weigh: o.weigh, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = [0.85, 0.7, 0.4, 0.12][Math.floor(i / (m + 1))]; p.more = 1; } });
}
const steps = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => mix(a, b, i / (n - 1)));
const around = (y: number, cz: number) => (a: number): Ray => [0, y, cz, Math.sin(a), 0, Math.cos(a)];
const armRay = (s: Shape) => (t: number, a: number): Ray => { const c = fromArm(s.sho, t, 0, 0); return [c[0], c[1], c[2], Math.sin(a) * 0.74314, Math.sin(a) * 0.66913, Math.cos(a)]; };

/** Bare arm from inside the sleeve to the wrist. */
function bareArm(out: Pack, s: Shape, from: number, d: number) {
  const v = [0, 0, 0], solo: Field = (x, y, z) => { toArm(s.sho, Math.abs(x), y, z, v); return s.arm(x, y, z) + 0.0022 * ss(0.494, 0.516, v[0]); }, rows = [from, // the hand lies over its end
     ...steps(from + 0.02, UPPER - 0.06, tier(d, 5, 3, 2)), ...steps(UPPER - 0.04, UPPER + 0.05, tier(d, 7, 4, 3)), ...steps(UPPER + 0.08, UPPER + FORE - 0.043, tier(d, 6, 4, 3)), UPPER + FORE - 0.018].filter((q, i, l) => q >= from && (!i || q > l[i - 1] + 0.004));
  cloth(out, { solo, all: solo, ray: armRay(s), far: 0.12, v: rows.filter((q, i) => rows.indexOf(q) === i).sort((a, b) => a - b), cols: tier(d, 18, 9, 7), zone: Z.skin, weigh: upper(s), twin: true, brush: (x, y, z, _a, _b, _c, p) => { toArm(s.sho, x, y, z, v); p.ao = 0.95 - 0.6 * ss(from + 0.05, from, v[0]); p.tint = 0.3 * bell(v[0] - UPPER, 0.025) * (v[1] < 0 ? 1 : 0.2) + 0.12 * ss(0.4, 0.5, v[0]); p.more = 0; } });
}

/** Body of the top that was last made for each build and cut, for what is worn over it. */
export const surface = new Map<string, Field>();
export function top(s: Shape, look: Look, d: number): Pack {
  const out = new Pack(), A = !s.slim, near = d > 0.35, kind = look.top, polo = kind === 'polo', star = kind === 'star', jersey = kind === 'jersey' || star, than = kind === 'nguthan', gown = kind === 'aodai' || than, linen = kind === 'linen', baba = kind === 'baba', dobo = kind === 'dobo', office = kind === 'office', sun = kind === 'sunjacket', hood = kind === 'hoodie' || sun, shirt = kind === 'shirt' || linen || office, strip = shirt || baba || dobo, /** short sleeves that hang free */ tee = kind === 'tee' || polo || jersey || office || dobo, loose = baba || dobo, slit = hemOf(look), ease = sun ? 0.0135 : hood ? 0.017 : loose ? 0.0130 : than ? 0.0115 : linen ? 0.0125 : shirt ? 0.0105 : gown ? (A ? 0.0075 : 0.0050) : jersey ? 0.0095 : 0.008, W = upper(s, look.bottom === 'skirt' || gown || baba ? 0.10 : 0), v = [0, 0, 0];
  const loosen = (l: number[][]) => curve(l.map(([a, b]) => [a, b + ease - 0.008] as [number, number]));
  const w = loosen(s.kid ? (gown ? [[0.3, 0.198], [0.5, 0.194], [0.7, 0.190], [0.86, 0.184], [0.94, 0.174], [1.0, 0.160], [1.1, 0.148], [1.2, 0.144], [1.3, 0.140]] : [[0.8, 0.170], [0.93, 0.162], [1.0, 0.157], [1.1, 0.151], [1.2, 0.148], [1.3, 0.145]]) : than ? [[0.3, 0.232], [0.5, 0.222], [0.7, 0.211], [0.86, 0.200], [0.94, 0.189], [1.0, 0.179], [1.1, 0.166], [1.2, 0.159], [1.3, 0.152]] : gown ? (A ? [[0.3, 0.206], [0.5, 0.202], [0.7, 0.199], [0.86, 0.194], [0.94, 0.182], [1.0, 0.168], [1.1, 0.155], [1.2, 0.157], [1.3, 0.153]] : [[0.3, 0.204], [0.5, 0.200], [0.7, 0.198], [0.86, 0.193], [0.93, 0.183], [1.0, 0.173], [1.08, 0.162], [1.2, 0.151], [1.3, 0.143]]) : A ? [[0.8, 0.176], [0.86, 0.175], [0.93, 0.174], [1.0, 0.173], [1.1, 0.172], [1.2, 0.173], [1.3, 0.175]] : [[0.8, 0.184], [0.88, 0.181], [0.93, 0.175], [1.0, 0.163], [1.08, 0.156], [1.2, 0.152], [1.3, 0.147]]);
  // front and back each have a line of their own, the front one straight from the collarbone down, for everybody
  const long = [0.3, 0.5, 0.7, 0.86, 0.94, 1.0, 1.1, 1.2, 1.3, 1.37, 1.43], line = (l: number[]) => loosen([...l, l[8] - 0.011, l[8] - 0.040].map((q, i) => [long[i], q]));
  const fr = line(s.kid ? [0.146, 0.136, 0.120, 0.100, 0.090, 0.085, 0.078, 0.070, 0.058] : !A ? [0.150, 0.140, 0.124, gown ? 0.106 : 0.092, gown ? 0.096 : 0.086, gown ? 0.089 : 0.081, gown ? 0.081 : 0.076, 0.070, 0.059] : [0.150, 0.140, 0.124, gown ? 0.102 : 0.092, gown ? 0.090 : 0.085, 0.081, 0.077, 0.071, 0.060]), bk = line(s.kid ? [0.170, 0.162, 0.150, 0.120, 0.114, 0.111, 0.111, 0.114, 0.114] : !A ? [0.180, 0.172, 0.158, gown ? 0.144 : 0.134, gown ? 0.138 : 0.128, gown ? 0.130 : 0.121, gown ? 0.121 : 0.116, 0.115, 0.114] : [0.180, 0.172, 0.158, gown ? 0.136 : 0.120, gown ? 0.124 : 0.117, 0.115, 0.117, 0.122, 0.124]);
  const tube: Field = (x, y, z) => { const c = 0.014, h = z > -c ? fr(y) + c : bk(y) - c, a = x / w(y), b = (z + c) / h, r = Math.sqrt(a * a + b * b); return (r - 1) * (r < 1e-4 ? w(y) : Math.sqrt(x * x + (z + c) ** 2) / r); };
  const fold = (x: number, y: number, z: number) => {
    const ax = Math.abs(x), k = hood ? 1.5 : linen ? 1.35 : loose ? 1.30 : shirt ? 1.15 : gown ? 0.55 : 1, low = ss(1.12, 0.9, y), pit = ss(0.085, 0.045, Math.hypot(ax - s.sho + 0.006, (y - 1.32) * 0.7)); // smooth in the armpit, where the sleeve joins
    let f = (0.0055 * low + 0.0020 * ss(1.24, 1.04, y)) * ridge(x * 5 + 3, y * 13 + ax * 11 + (z > 0 ? 0 : 5), z * 5) + 0.003 * low * Math.sin(Math.atan2(x, z) * 7 + 1.3 + Math.sin(y * 9) * 1.2);
    if (hood && !sun) f += 0.006 * ss(0.99, 0.945, y) * ss(0.9, 0.935, y); // blouses over the ribbed hem
    if (gown && z > 0) f += 0.016 * bell(y - 0.50, 0.12); if (gown && y < 1) f += 0.012 * ss(0.95, 0.35, y) * Math.sin(x * 40 + (z > 0 ? 1 : 3) + y * 2.2) + 0.006 * ss(0.98, 0.7, y) * ridge(x * 9, y * 2.5, z * 4); // long soft flutes
    return f * k * (1 - pit) * ss(1.435, 1.36, y + (z < 0 ? -0.02 : 0));
  };
  const solo: Field = (x, y, z) => {
    let q = s.torso(x, y, z) - (gown ? mix(0.018, ease, ss(slit - 0.05, slit + 0.07, y)) : ease); if (y <= 1.34) q = mix(smin(q, tube(x, y, z), 0.012), q, ss(1.08, 1.34, y));
    if (z > 0 && polo) q -= 0.0013 * ss(0.0165, 0.0145, Math.abs(x)) * ss(1.285, 1.29, y); if (z > 0 && strip) q -= 0.0014 * ss(0.0165, 0.0145, Math.abs(x)); // button strip
    if (z > 0 && hood && !sun) q -= 0.0055 * ss(0, 0.012, Math.min(y - 0.955, 1.115 - y, 0.125 - Math.abs(x) - Math.max(0, y - 1.02) * 0.55)); // pocket
    if (z > 0 && loose) q -= 0.0016 * ss(0, 0.004, Math.min(0.052 - Math.abs(Math.abs(x) - 0.087), 0.060 - Math.abs(y - (baba ? 0.905 : 0.925)))); // two low pockets
    if (z > 0 && than) q -= 0.0022 * ss(-0.004, 0.004, Math.min(x + 0.004, 1.405 - Math.max(x, 0) * 0.78 - y, 0.142 - x)) * ss(0.80, 0.84, y); // the flap that closes to the right
    return q - fold(x, y, z);
  };
  surface.set(s.id + look.top, solo);
  const he = look.build === 'a', end = tee ? (he ? 0.172 : 0.128) + (polo ? 0.006 : jersey ? 0.024 : office ? (he ? 0.040 : 0.062) : dobo ? (he ? 0.045 : 0.075) : 0) : than ? 0.505 : shirt ? 0.345 : gown ? 0.522 : 0.515, sr = curve(tee ? [[0, 0.009], [end, (A ? 0.0165 : 0.0125) + (jersey ? 0.004 : polo ? -0.003 : office ? 0.0045 : dobo ? 0.0090 : 0)]] : than ? [[0, 0.0100], [0.2, 0.0150], [0.35, 0.0160], [0.48, 0.0150], [0.55, 0.0150]] : baba ? [[0, 0.0100], [0.2, 0.0165], [0.35, 0.0205], [0.48, 0.0230], [0.55, 0.0240]] : gown ? [[0, 0.0045], [0.25, 0.0085], [0.4, 0.0080], [0.5, 0.0125], [0.55, 0.0150]] : shirt ? [[0, 0.0075], [0.2, 0.0150], [0.35, 0.0125]] : [[0, 0.0125], [0.25, 0.021], [0.4, 0.024], [0.49, 0.027], [0.515, 0.012]]);
  const sleeve: Field = (x, y, z) => {
    toArm(s.sho, Math.abs(x), y, z, v); const t = v[0], q = v[1], o = v[2];
    const crease = (gown ? 0.6 : sun ? 0.9 : 1) * (tee ? 0.004 * ridge(t * 11 + q * 9, q * 8, o * 8) : 0.0075 * (bell(t - UPPER, 0.055) + (hood ? 0.8 * ss(0.36, 0.48, t) * ss(0.52, 0.5, t) : 0) + 0.22) * ridge(t * (hood ? 23 : 26) + q * 9, q * 7 + 4, o * 7));
    return s.arm(x, y, z) - sr(clamp(t, 0, 0.55)) - crease * ss(0.05, 0.15, t);
  };
  const K = hood ? 0.074 : 0.060, all: Field = (x, y, z) => smin(solo(x, y, z), sleeve(x, y, z), K);
  const hem = hemOf(look) + (hood && !sun ? 0.052 : 0), FY = 1.27, vee = shirt ? (linen ? 0.85 : 1) : polo ? 0.35 : dobo ? 0.55 : baba ? 0.18 : jersey ? 0.42 : 0;
  /** The neckline, by angle round the neck. */
  const rim = (a: number, r: number): V3 => { const c = Math.cos(a), nr = (gown ? (A ? 0.0600 : 0.0510) : A ? 0.0705 : 0.0585) * r + (hood ? 0.006 : 0), f = Math.max(0, c); return [Math.sin(a) * nr * (1 - vee * 0.35 * f ** 6), (A ? 1.458 : 1.455) - (gown ? 0.027 : 0.047) * f ** 1.6 - vee * 0.052 * f ** 7 + 0.012 * Math.max(0, -c), -0.022 + c * nr * 1.02]; };
  /** Level rays up to the chest, then a fan up to the neckline. */
  const ray = (q: number, a: number): Ray => { if (q <= FY) return around(q, -0.018)(a); const t = q - FY, p = rim(a, t > 1 ? 2 - t : 1), n = unit([p[0], p[1] - FY, p[2] + 0.018]), k = Math.min(1, t); return [0, FY, -0.018, ...unit([mix(Math.sin(a), n[0], k), n[1] * k, mix(Math.cos(a), n[2], k)])]; };
  const cols = tier(d, 42, 34, 16), dive = d > 0.7 ? 0.014 : 0.007, body = [...steps(hem, 1.0, tier(d, 7, 4, 3)), ...steps(1.03, FY, tier(d, 9, 7, 4)), ...steps(FY + 0.1, FY + 1, tier(d, 12, 9, 5))];
  const gv = [0, 0, 0], armhole = (x: number, y: number, z: number) => { toArm(s.sho, Math.abs(x), y, z, gv); return gv[0] - 0.026 - 3 * Math.max(0, Math.hypot(gv[1], gv[2]) - 0.078); }, seam = (x: number, y: number, z: number) => than ? clamp(0.5 + ((Math.abs(x) - 0.250) * 0.885) * 10) : gown || baba ? clamp(0.5 + ((Math.abs(x) - 0.055) * 0.885 + (y - 1.45) * 0.466) * 10) : clamp(0.5 + armhole(x, y, z) * 10);
  cloth(out, { solo, all: near ? all : solo, K: near ? K : 0, dive, sides: 0.17, ray, far: 0.36, v: body, cols, zone: Z.top, weigh: W, hem: hood && !sun || gown || baba ? undefined : 0, len: q => q <= FY ? q - hem : 1, brush: (x, y, z, _a, _b, _c, p) => { p.more = seam(x, y, z); } });
  if (baba) panels(out, s, solo, { slit, end: 0.785, d, brush: seam, open: 1.44, flare: 0.012, lie: 0.032 });
  if (gown) { panels(out, s, solo, { slit, end: than ? 0.47 : A ? 0.44 : 0.30, d, brush: seam, open: than ? 1.24 : 1.04, flare: 0 }); standCollar(out, rim, all, W, d, neckOf(s), 0.041, 0.006); }
  else if (linen) standCollar(out, rim, all, W, d, null, 0.027, 0.16);
  else if (!shirt && !polo && !dobo) {
    const L = baba ? 0.0014 : hood ? 0.003 : 0.0022, th = baba ? 0.55 : 1, up = skin(solo, all, ray, 0.36), rows = near ? [[1, -0.001], [1.0, L], [1 + 0.045 * th, L * 1.35], [1 + 0.13 * th, L * 1.2], [1 + 0.15 * th, 0], [1 + 0.13 * th, -0.004]] : [[1, L], [1.13, L], [1.14, -0.004]], g = [0, 0, 0];
    out.add(sheet(rows.length, cols, true, (i, j, uv) => { const [p] = up(FY + rows[i][0], j % cols / cols * TAU); grad(all, p[0], p[1], p[2], 0.003, g); uv[0] = j / cols * 0.45; return [p[0] + g[0] * rows[i][1], p[1] + g[1] * rows[i][1], p[2] + g[2] * rows[i][1]]; }), { zone: Z.rib, weigh: W, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = (near ? [0.7, 0.9, 1, 0.95, 0.6, 0.25] : [1, 0.8, 0.4])[Math.floor(i / (cols + 1))]; p.tint = star ? 0.9 : 0; } });
  } else if (dobo && !A) { // the round 'lotus' collar: flat on the shirt, rounded where its ends meet in front
    const up = skin(solo, all, ray, 0.36), N = tier(d, 44, 22, 13), rows = near ? [[0, -0.001], [0, 0.0040], [0.12, 0.0062], [0.5, 0.0052], [0.93, 0.0046], [1, 0.0034], [0.98, 0.0004]] : [[0, -0.001], [0.03, 0.005], [0.95, 0.005], [1, 0.0005]], R = rows.length, g = [0, 0, 0];
    out.add(sheet(N, R, false, (i, j, uv) => { const k = i / (N - 1), a = mix(0.05, TAU - 0.05, k), e = Math.min(1, Math.min(k, 1 - k) / 0.10), [p] = up(FY + 1 - rows[j][0] * mix(0.155, 0.125, 0.5 - Math.cos(a) * 0.5) * Math.sqrt(1 - (1 - e) ** 2 * 0.97), a); grad(all, p[0], p[1], p[2], 0.004, g); uv[0] = a * 0.07; uv[1] = 1; return [p[0] + g[0] * rows[j][1], p[1] + g[1] * rows[j][1], p[2] + g[2] * rows[j][1]]; }, [0, 1.3, -0.02]), { zone: Z.top, weigh: W, brush: (_x, _y, _z, _a, _b, _c, p, i) => { const j = i % R; p.ao = j === 0 || j === R - 1 ? 0.35 : j === R - 2 ? 0.8 : 1; p.more = 1; } });
  } else shirtCollar(out, rim, all, W, d, polo ? Z.rib : Z.top, office || dobo ? 0.84 : 1);
  const t0 = near || !tee ? -0.045 : -0.075, rows = tee ? steps(t0, end, tier(d, 11, 10, 5)) : [...steps(t0, 0.2, tier(d, 10, 9, 4)), ...steps(0.225, 0.345, tier(d, 8, 4, 3)), ...(hood || gown || baba ? steps(0.37, end, tier(d, 9, 4, 2)) : [])], M = tier(d, 18, 15, 7);
  cloth(out, { solo: sleeve, all, K: near ? K : 0, dive, sunk: near ? 0.22 : 0.35, ray: armRay(s), far: 0.16, v: rows, cols: M, zone: Z.top, weigh: W, twin: true, hem: hood || polo ? undefined : 1, thick: 0.0035, len: q => shirt && !office ? 1 : end - q + 0.0001, brush: (x, y, z, _a, _b, _c, p) => { p.more = seam(x, y, z); } });
  const over = (a: number, t: number) => { const c = fromArm(s.sho, t, 0, 0), sa = Math.sin(a); return hit(sleeve, c[0], c[1], c[2], sa * 0.74314, sa * 0.66913, Math.cos(a), 0.16); };
  const band = (t0: number, t1: number, r: (a: number, t: number) => number, zone: number, th: number) => {
    const R = [[t0, -0.004], [t0 + 0.002, th * 0.8], [mix(t0, t1, 0.5), th], [t1 - 0.002, th * 0.8], [t1, 0], [t1 - 0.02, -0.006]];
    out.add(sheet(6, M, true, (i, j, uv) => { const a = j % M / M * TAU, [t, e] = R[i], q = r(a, t) + e; uv[0] = j / M * 0.22; uv[1] = 1; return fromArm(s.sho, t, Math.cos(a) * q, Math.sin(a) * q); }), { zone, weigh: W, twin: true, brush: (_x, _y, _z, _a, _b, _c, p, i) => { const k = Math.floor(i / (M + 1)); p.ao = [0.5, 0.85, 1, 0.9, 0.55, 0.2][k]; p.tint = polo && k > 1 ? 0.9 : 0; p.more = 1; } });
  };
  const button = (x: number, y: number, size: number) => { const z = -0.018 + hit(all, x, y, -0.018, 0, 0, 1, 0.3), n = tier(d, 10, 6, 6), g = grad(all, x, y, z, 0.004, gv), sl = -gv[0] / Math.max(0.3, gv[2]); void g; out.add(sheet(3, n, true, (r, j): V3 => { const a = j / n * TAU, q = [size, size * 0.82, 0][r]; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + Math.cos(a) * q * sl + [0.0002, 0.0022, 0.0016][r]]; }), { zone: Z.button, weigh: W }); };
  if (polo) band(end - 0.020, end + 0.002, (a, t) => over(a, t) + 0.0012, Z.rib, 0.0018);
  if (shirt && !office) { // rolled up
    band(0.318, 0.362, (a, t) => Math.max(s.armR(t) + 0.0135, over(a, Math.min(t, 0.342)) + 0.001) + 0.0015 * Math.sin(a * 3 + 1), Z.top, 0.0035);
  }
  if (near && than) for (const [x, y] of [[0.010, 1.452], [0.062, 1.357], [0.128, 1.288], [0.140, 1.170], [0.140, 1.040]]) button(x, y, 0.0050); // five, down to the right side
  if (near && (strip || polo)) {
    for (let i = 0; i < (polo ? 2 : baba ? 5 : dobo ? 4 : 6); i++) button(0, polo ? 1.352 - i * 0.042 : baba ? 1.375 - i * 0.100 : dobo ? 1.330 - i * 0.105 : 1.325 - i * 0.085, 0.0055);
  }
  if (sun) band(0.500, 0.532, (_a, t) => 0.0325 * (A ? 1 : 0.88) + 0.003 * ss(0.51, 0.50, t), Z.top, 0.0015);
  if (hood) hoodie(out, s, { all, tube, rim, W, hem, d, cols, band, thin: sun });
  bareArm(out, s, tee ? end - 0.055 : than || baba ? 0.465 : shirt ? 0.30 : gown ? 0.475 : 0.47, d); return out;
}
function hoodie(out: Pack, s: Shape, o: { all: Field; tube: Field; rim: (a: number, r: number) => V3; W: Weigh; hem: number; d: number; cols: number; band: (a: number, b: number, r: (a: number, t: number) => number, zone: number, th: number) => void; /** a light jacket: no ribbing, a flatter hood */ thin: boolean }) {
  const { all, tube, rim, W, hem, d, cols, thin } = o, h0 = hem - 0.052;
  if (!thin) o.band(0.497, 0.548, (_a, t) => 0.0335 * (s.slim ? 0.88 : 1) + 0.004 * ss(0.51, 0.497, t), Z.rib, 0.002);
  const round: Field = (x, y, z) => Math.min(s.torso(x, y, z) - 0.0125, tube(x, Math.max(y, 0.93), z) + 0.004), R = [[hem + 0.006, -0.006], [hem + 0.004, 0.001], [hem - 0.02, 0.002], [h0 + 0.003, 0.0015], [h0, -0.001], [h0 + 0.03, -0.006]];
  if (!thin) out.add(sheet(6, cols, true, (i, j, uv) => { const a = j % cols / cols * TAU, y = R[i][0], r = hit(round, 0, y, -0.012, Math.sin(a), 0, Math.cos(a), 0.36) + R[i][1]; uv[0] = j / cols * 1.05; uv[1] = 1; return [Math.sin(a) * r, y, -0.012 + Math.cos(a) * r]; }), { zone: Z.rib, weigh: W, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = [0.45, 0.8, 1, 0.9, 0.55, 0.2][Math.floor(i / (cols + 1))]; } });
  // the hood lies folded round the neck and down the back
  const N = tier(d, 36, 18, 12), M = tier(d, 12, 7, 5);
  out.add(sheet(N, M, true, (i, j, uv) => {
    const a = i / (N - 1) * TAU, bk = (0.5 - Math.cos(a) * 0.5) ** 1.5, p = rim(a, 1.02), q = j % M / M * TAU, th = mix(0.0085, thin ? 0.015 : 0.021, bk), tall = mix(thin ? 0.030 : 0.017, thin ? 0.056 : 0.064, bk), u = Math.cos(q), w = Math.sin(q), ou = unit([p[0], 0, p[2] + 0.022]), f = 1 + 0.12 * ridge(p[0] * 20, q * 1.2, p[2] * 20);
    const r = mix(0.006, 0.034, bk) + u * mix(0.002, 0.014, bk) + w * th * f - (w < 0 ? bk * 0.004 : 0); uv[0] = 0; uv[1] = 1;
    return [p[0] + ou[0] * r, p[1] + mix(0.014, -0.010, bk) + 0.003 * Math.sin(a * 5) * bk + u * tall * 0.5 * f, p[2] + ou[2] * r - bk * 0.006];
  }), { zone: Z.top, weigh: (_x, _y, z, b) => { b.add(J.chest, 0.85); b.add(J.neck, 0.15 * ss(0, -0.08, z)); }, brush: (_x, _y, _z, _nx, ny, _nz, p, i) => { p.ao = 0.45 + 0.55 * clamp(0.5 + Math.sin(i % (M + 1) / M * TAU) * 0.7) * clamp(0.75 + ny * 0.4); p.more = 1; } });
  if (d > 0.35 && !thin) for (const m of [1, -1]) out.add(cord([0, 0.04, 0.09, 0.14, 0.17].map((l, i): V3 => { const x = m * (0.030 + l * 0.05), y = 1.408 - l; return [x, y, -0.018 + hit(all, x, y, -0.018, 0, 0, 1, 0.3) + 0.0045 - (i ? 0 : 0.004)]; }), t => t > 0.9 ? 0.0036 : 0.0025, 6), { zone: Z.lace, weigh: W });
}
function shirtCollar(out: Pack, rim: (a: number, r: number) => V3, all: Field, W: Weigh, d: number, zone: number, size = 1) {
  const N = tier(d, 34, 17, 11), g0 = 0.13, R = 7, g = [0, 0, 0], small = zone === Z.rib ? 0.70 : size;
  out.add(sheet(N, R, false, (i, j, uv) => {
    const k = i / (N - 1), a = mix(g0, TAU - g0, k), f = Math.max(0, Math.cos(a)) ** 3, p = rim(a, 1), ou = unit([p[0], 0, p[2] + 0.022]), e0 = Math.min(k, 1 - k), st = mix(0.036, 0.020, f), tip = Math.exp(-(((e0 - 0.02) / 0.10) ** 2)), drop = (0.040 + 0.030 * tip) * small; // stand, fold, leaf
    const [r, u] = [[0.002, -0.006], [-0.001, st * 0.5], [-0.0015, st], [0.004, st + 0.003], [0.010, st - 0.004], [(0.017 + f * 0.010) * small, st - drop * 0.55], [(0.022 + f * 0.022) * small, st - drop]][j]; uv[0] = a * 0.07; uv[1] = 1;
    const q: V3 = [p[0] + ou[0] * r * (1 - 0.2 * f) + Math.sign(Math.sin(a)) * tip * (j > 3 ? (j - 3) * 0.0035 : 0), p[1] + u, p[2] + ou[2] * r], off = [0, 0, 0, 0, 0.007, 0.0055, 0.0045][j];
    if (off) for (let c = 0; c < 4; c++) { const e0 = all(q[0], q[1], q[2]) - off, e = e0 > 0 ? (j > 4 ? Math.max(0, e0 - 0.005) : 0) : e0; if (!e) break; grad(all, q[0], q[1], q[2], 0.003, g); for (let k = 0; k < 3; k++) q[k] -= g[k] * e; } // the leaf lies on the shoulders and its tips on the chest
    return q;
  }, [0, 1.45, -0.02]), { zone, weigh: W, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = [0.3, 0.45, 0.7, 1, 1, 0.95, 0.9][i % R]; p.tint = zone === Z.rib && i % R === R - 1 ? 1 : 0; p.more = 1; if (zone === Z.rib) p.u = 0; } });
}
/** A collar that stands up: close round the `neck`, or on its own. `gap` is how far it is open in front. */
function standCollar(out: Pack, rim: (a: number, r: number) => V3, all: Field, W: Weigh, d: number, neck: Field | null, tall: number, gap: number) {
  const N = tier(d, 38, 19, 12), T = tier(d, 6, 5, 4), rows = tier<[number, number][]>(d, [[-0.0030, -0.22], [0.0034, 0.08], [0.0034, 0.90], [0.0018, 1], [0, 0.97], [-0.0008, 0.2]], [[-0.0030, -0.22], [0.0034, 0.10], [0.0034, 0.94], [0.0010, 1], [-0.0008, 0.3]], [[-0.003, -0.22], [0.0034, 0.94], [0.0010, 1], [-0.0008, 0.3]]);
  out.add(sheet(N, T, false, (i, j, uv) => { const a = mix(gap, TAU - gap, i / (N - 1)), p = rim(a, 1), ou = unit([p[0], 0, p[2] + 0.022]), f = Math.max(0, Math.cos(a)) ** 8, [o, h] = rows[j], n = unit([p[0], p[1] - 1.27, p[2] + 0.018]), t = hit(all, 0, 1.27, -0.018, n[0], n[1], n[2], 0.36), y0 = 1.27 + n[1] * t, r0 = Math.hypot(n[0] * t, n[2] * t + 0.004), y1 = Math.max(y0, p[1]) + tall * (1 - 0.25 * f), y = mix(y0, y1, h), inn = mix(r0, neck ? hit(neck, 0, y1, -0.022, ou[0], 0, ou[2], 0.12) + 0.0022 : r0 - 0.001, Math.max(0, h) ** 0.7); uv[0] = a * 0.07; uv[1] = 1; return [ou[0] * (o + inn), y, -0.022 + ou[2] * (o + inn)]; }, [0, 1.45, -0.02]), { zone: Z.top, weigh: neck ? (x, y, z, b) => { W(x, y, z, b); const k = 0.6 * ss(1.43, 1.49, y); for (let i = 0; i < b.w.length; i++) b.w[i] *= 1 - k; b.add(J.neck, k); } : W, brush: (_x, _y, _z, _a, _b, _c, p, i) => { p.ao = [0.25, 0.92, 1, 0.95, 0.6, 0.35][Math.round(i % T / (T - 1) * 5)]; p.more = 1; } });
}
/** The long front and back of an ao dai, open at the sides from `slit` down. They follow the legs as the trousers do, softer in the middle. */
function panels(out: Pack, s: Shape, f: Field, o: { slit: number; end: number; d: number; brush: (x: number, y: number, z: number) => number; /** half the angle one of them covers further down */ open: number; flare: number; /** how much closer it hangs at the end, in front and behind: it then lies on the lap of somebody who sits */ lie?: number }) {
  const { slit, end, d } = o, R = slit - end < 0.25 ? tier(d, 8, 5, 4) : tier(d, 20, 11, 7), M = tier(d, 25, 13, 8), base = lower(s, 0.10);
  for (const back of [0, 1]) {
    const weigh: Weigh = (x, y, z, b) => { base(x, y, z, b); const q = clamp((KNEE_Y - y) / 0.06 + 1, 0, 2); if (q > 0) for (const h of [0, 1] as const) { const i = b.j.indexOf(side(h, S.thigh)); if (i >= 0) { const w = b.w[i]; b.w[i] = w * Math.max(0, 1 - q); b.add(side(h, S.knee), w * (1 - Math.abs(q - 1))); b.add(side(h, S.shin), w * Math.max(0, q - 1)); } } };
    out.add(sheet(R, M, false, (i, j, uv) => { const t = i / (R - 1), y = mix(slit + 0.014, end, t), lim = mix(1.565, o.open, ss(0, 0.4, t)), q = j / (M - 1) * 2 - 1, a = q * lim + (back ? Math.PI : 0), r = hit(f, 0, y, -0.012, Math.sin(a), 0, Math.cos(a), 0.4) + o.flare * t - (o.lie ?? 0) * ss(0, 0.8, t) * Math.cos(a) ** 2; uv[0] = Math.sin(a) * r; uv[1] = y - end + 0.0001; return [Math.sin(a) * r, y - 0.012 * ss(0.7, 1, t) * (1 - q * q), -0.012 + Math.cos(a) * r]; }, [0, 0.7, -0.012]),
      { zone: Z.top, field: f, eps: 0.004, weigh, brush: (x, y, z, _a, _b, _c, p) => { p.ao = 1; p.more = o.brush(x, y, z); } });
  }
}

/** Where the top ends, by build; for an ao dai where its sides open. */
const HEM: Record<Cut, [number, number]> = { tee: [0.862, 0.90], polo: [0.862, 0.892], jersey: [0.848, 0.880], shirt: [0.85, 0.85], linen: [0.825, 0.84], hoodie: [0.848, 0.863], aodai: [0.945, 0.975], baba: [0.945, 0.955], dobo: [0.785, 0.795], office: [0.845, 0.85], star: [0.848, 0.880], nguthan: [0.945, 0.975], sunjacket: [0.825, 0.835] };
const hemOf = (l: Look) => HEM[l.top as Cut][l.build === 'a' ? 0 : 1], LONG = (l: Look) => l.bottom !== 'shorts' && l.bottom !== 'skirt';
export function bottom(s: Shape, look: Look, d: number): Pack {
  const out = new Pack(), A = !s.slim, kind = look.bottom, jean = kind === 'jeans', wide = kind === 'wide' || kind === 'silk' || kind === 'bo', long = LONG(look), L = lower(s), over = hemOf(look), tuck = (y: number) => 0.030 * ss(over - 0.034, over + 0.004, y) + (look.top === 'aodai' || look.top === 'nguthan' ? 0.020 * ss(0.62, 0.84, y) : look.top === 'baba' ? 0.026 * ss(0.72, 0.80, y) * ss(0.99, 0.95, y) : 0);
  if (kind === 'skirt') {
    const w = curve([[0.5, 0.232], [0.65, 0.216], [0.8, 0.198], [0.9, 0.183], [0.98, 0.158], [1.04, 0.128]]), dp = curve([[0.5, 0.178], [0.65, 0.163], [0.8, 0.148], [0.9, 0.134], [0.98, 0.114], [1.04, 0.096]]), k = A ? 1.02 : 1;
    const f: Field = (x, y, z) => { const a = x / w(y) / k, b = (z + 0.012) / dp(y) / k, r = Math.sqrt(a * a + b * b), an = Math.atan2(x, z + 0.012), g = ss(0.98, 0.52, y); return (r - 1) * (r < 1e-4 ? w(y) : Math.sqrt(x * x + (z + 0.012) ** 2) / r) - g * 0.0125 * (Math.sin(an * 11 + Math.sin(y * 5) * 0.5) + 0.4 * Math.sin(an * 5 + 2)) - 0.002 * ridge(x * 8, y * 9, z * 8) + tuck(y); };
    cloth(out, { solo: f, all: f, ray: (y, a) => around(y, -0.012)(a), far: 0.36, v: steps(0.515, 1.03, tier(d, 17, 9, 6)), cols: tier(d, 66, 33, 22), zone: Z.bottom, weigh: lower(s, 0.10), hem: 0, back: 1.4, len: y => y - 0.515 }); return out;
  }
  const rain = look.shoes === 'rainboots' && long, set = kind === 'bo' ? 0.76 : kind === 'silk' ? 0.88 : 1, end = rain ? 0.275 : kind === 'bo' ? 0.085 : kind === 'silk' ? 0.050 : wide ? 0.034 : jean ? 0.042 : long ? 0.052 : 0.555;
  const lx = curve(wide ? [[0.03, 0.112], [0.2, 0.107], [0.5, 0.099], [0.72, 0.094], [0.8, 0.0900], [0.93, 0.0875]] : long ? [[0.03, 0.060], [0.12, 0.0585], [0.25, 0.0600], [0.38, 0.0625], [0.5, 0.0645], [0.62, 0.0725], [0.72, 0.0795], [0.8, 0.0850], [0.93, 0.0875]] : [[0.5, 0.0935], [0.6, 0.0915], [0.72, 0.089], [0.8, 0.0875], [0.93, 0.0875]]);
  const lf = curve(wide ? [[0.03, 0.116], [0.2, 0.108], [0.5, 0.098], [0.72, 0.094], [0.8, 0.092], [0.93, 0.096]] : long ? [[0.03, 0.074], [0.09, 0.066], [0.2, 0.055], [0.38, 0.0565], [0.5, 0.0635], [0.62, 0.072], [0.72, 0.081], [0.8, 0.088], [0.93, 0.096]] : [[0.5, 0.094], [0.62, 0.092], [0.72, 0.091], [0.8, 0.092], [0.93, 0.096]]);
  const lb = curve(wide ? [[0.03, 0.112], [0.3, 0.104], [0.5, 0.098], [0.72, 0.097], [0.8, 0.0995], [0.93, 0.102]] : long ? [[0.03, 0.064], [0.12, 0.060], [0.25, 0.066], [0.36, 0.0705], [0.47, 0.0620], [0.6, 0.0710], [0.72, 0.086], [0.8, 0.0965], [0.93, 0.102]] : [[0.5, 0.097], [0.62, 0.095], [0.72, 0.095], [0.8, 0.099], [0.93, 0.102]]), slim = A ? 1 : 0.955, front = A || s.kid ? 0.012 : 0;
  const legs: Field = (x, y, z) => {
    const [cx, cz] = s.legAt(Math.max(y, 0.1)), dx = Math.abs(x) - cx - 0.002, dz = z - cz, in_ = rain ? ss(0.44, 0.30, y) : 0, k = (slim + (1 - slim) * ss(0.65, 0.85, y)) * mix(1, set, ss(0.78, 0.60, y)), a = dx / mix(wide && dx < 0 ? Math.min(lx(y), 0.078) : lx(y), 0.052, in_) / k, b = dz / mix(dz > 0 ? lf(y) - front * ss(0.74, 0.88, y) : lb(y) - front * 0.6 * ss(0.72, 0.86, y), dz > 0 ? 0.050 : 0.061, in_) / k, r = Math.sqrt(a * a + b * b);
    const kn = bell(y - KNEE_Y, 0.06), an = jean ? ss(0.27, 0.08, y) : long && !wide ? 0.6 * ss(0.24, 0.08, y) : 0, fl = wide ? ss(0.75, 0.15, y) * Math.sin(Math.atan2(dx, dz) * 7 + y * 2) : 0, cr = bell(y - 0.80, 0.07), hem = ss(end, end + (long ? 0.03 : 0.05), y);
    return Math.max(0.0035 - Math.abs(x) - 0.06 * ss(0.735, 0.80, y), 0.04 * ss(over - 0.01, over + 0.05, y) + (r < 1e-4 ? -0.05 : (r - 1) * Math.sqrt(dx * dx + dz * dz) / r) - 0.006 * fl - hem * (0.0075 * kn * (wide ? 0.6 : 1) * (dz < 0 ? 1.2 : 0.55) * ridge(dx * 9 + 1, y * 24 + dx * 13, dz * 6) + 0.0095 * an * ridge(dx * 7 + 2, y * 27 + dz * 11 + dx * 9, dz * 7) + (jean ? 0.008 : 0.0035) * cr * ridge(Math.abs(dx) * 8, y * 14 - dx * 24, dz * 8 + 3) + (jean ? 0.0026 : 0.005) * ridge(dx * 9 + 5, y * 7, dz * 9)));
  };
  const seat: Field = (x, y, z) => smax(smin(s.torso(x, Math.min(y, 1.02), z) - 0.0065, ell(x, y, z, 0, 0.90, -0.012, 0.17, 0.115, 0.108), 0.03), 0.79 - y, 0.05), all: Field = (x, y, z) => smin(seat(x, y, z), legs(x, y, z), 0.035) + tuck(y);
  const wear: Brush = (x, y, z, _a, _b, _c, p) => { p.more = 1; if (!jean) return; const [cx, cz] = s.legAt(Math.max(y, 0.1)), dx = Math.abs(x) - cx; p.tint = z > cz ? 0.75 * bell(dx, 0.045) * (bell(y - 0.68, 0.12) + 0.8 * bell(y - KNEE_Y, 0.06)) : 0.5 * bell(y - 0.86, 0.06) * bell(dx, 0.05); };
  cloth(out, { solo: seat, all, ray: (q, a) => { if (q <= 1) return around(mix(1.03, 0.9, q), -0.012)(a); const e = (q - 1) * Math.PI / 2; return [0, 0.9, -0.012, Math.sin(a) * Math.cos(e), -Math.sin(e), Math.cos(a) * Math.cos(e)]; }, far: 0.34, v: [...steps(0, 1, tier(d, 5, 4, 3)), ...steps(1.15, 2, tier(d, 7, 5, 4))], cols: tier(d, 32, 20, 14), zone: Z.bottom, weigh: L, len: () => 1, brush: wear });
  const rows = long ? [...steps(0.95, 0.76, tier(d, 6, 4, 3)), ...steps(0.715, 0.58, tier(d, 4, 3, 2)), ...steps(0.555, 0.435, tier(d, 8, 5, 3)), ...(rain ? steps(0.40, end, tier(d, 7, 4, 3)) : [...steps(0.395, 0.24, tier(d, 4, 3, 2)), ...steps(0.21, end, tier(d, 9, 5, 3))])] : [...steps(0.95, 0.76, tier(d, 7, 4, 3)), ...steps(0.72, end, tier(d, 6, 4, 3))];
  cloth(out, { solo: (x, y, z) => x < 0 ? 0.05 : legs(x, y, z), all, ray: (y, a) => { const [cx, cz] = s.legAt(Math.max(y, 0.1)), n = clamp((0.12 - y) / 0.08), sl = Math.cos(a); return [cx, y + n * (0.018 * Math.max(0, sl) - 0.008 * Math.max(0, -sl)), cz, Math.sin(a), 0, Math.cos(a)]; }, far: 0.16, v: rows, cols: tier(d, 26, 13, 9), zone: Z.bottom, weigh: long ? cuffed(L) : L, twin: true, hem: 1, thick: 0.0035, len: y => y - end, brush: wear });
  return out;
}
/** Hand part of the weight over to the foot. */
const share = (b: Bind, x: number, f: number) => { if (f <= 0) return; for (let i = 0; i < b.w.length; i++) b.w[i] *= 1 - f; b.add(side(x > 0 ? 0 : 1, S.foot), f); };
/** The hem rests on the shoe, so it follows the foot a little. */
const cuffed = (L: Weigh): Weigh => (x, y, z, b) => { L(x, y, z, b); share(b, x, 0.35 * ss(0.12, 0.05, y)); };

/** Bare legs below shorts or a skirt, down to the sock or the foot. */
export function legs(s: Shape, look: Look, d: number): Pack {
  const out = new Pack(); if (LONG(look)) return out; const rain = look.shoes === 'rainboots', sock = look.shoes === 'sneakers' || look.shoes === 'boots' || rain, boot = look.shoes === 'boots' || rain, L = lower(s);
  const f: Field = (x, y, z) => {
    const [cx, cz] = s.legAt(y), dx = Math.abs(x) - cx; let q = smin(s.leg(x, y, z), ell(dx, y, z, 0, KNEE_Y + 0.004, cz + 0.040, 0.024, 0.030, 0.0165), 0.014); q = smin(q, ell(dx, y, z, 0.002, 0.44, cz + 0.036, 0.013, 0.02, 0.010), 0.014);
    if (z > cz) q += 0.003 * bell(Math.abs(dx) - 0.030, 0.012) * bell(y - KNEE_Y + 0.01, 0.03);
    return smin(smin(q, ball(dx, y, z, 0.030, 0.098, cz + 0.002, 0.0105), 0.012), ball(dx, y, z, -0.028, 0.108, cz + 0.006, 0.0105), 0.012);
  };
  const foot: Weigh = (x, y, z, b) => { L(x, y, z, b); share(b, x, ss(0.135, 0.085, y)); }, ray = (y: number, a: number): Ray => { const [cx, cz] = s.legAt(y); return [cx, y, cz, Math.sin(a), 0, Math.cos(a)]; }, topY = look.bottom === 'skirt' ? 0.70 : 0.64, end = rain ? 0.30 : boot ? 0.195 : sock ? 0.165 : 0.082;
  cloth(out, { solo: f, all: f, ray, far: 0.13, v: [...steps(topY, 0.57, 3), ...steps(0.545, 0.44, tier(d, 8, 5, 3)), ...steps(0.41, rain ? 0.33 : 0.19, tier(d, 8, 4, 3)), ...(sock ? [end] : steps(0.16, end, tier(d, 6, 3, 2)))], cols: tier(d, 24, 12, 8), zone: Z.skin, weigh: foot, twin: true, brush: (_x, y, z, _a, _b, _c, p) => { p.ao = 1 - 0.75 * ss(topY - 0.1, topY, y); p.tint = 0.35 * bell(y - KNEE_Y, 0.03) * (z > 0.02 ? 1 : 0); } });
  if (sock) { const g: Field = (x, y, z) => f(x, y, z) - 0.0024 - 0.0008 * Math.sin(y * 520); cloth(out, { solo: g, all: g, ray, far: 0.13, v: steps(rain ? 0.335 : boot ? 0.212 : 0.180, rain ? 0.27 : boot ? 0.155 : 0.08, tier(d, 8, 4, 3)), cols: tier(d, 22, 12, 8), zone: Z.white, weigh: foot, twin: true, hem: 0, thick: 0.0025, back: 0.2, len: () => 1 }); }
  return out;
}
