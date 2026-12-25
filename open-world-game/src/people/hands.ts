/** Bare hands with separate fingers and nails, relaxed, sculpted in hand space (along the hand, toward the thumb, out of the back) and set on the end of the rest-pose arm. */
import { FINGERS, FORE, S, UPPER, fingerLine, fromArm, side, toArm, type Bind, type Shape } from './rig.ts';
import { bell, clamp, ell, lines, nets, rod, settle, simplify, smin, ss, tier, type Field, type V3 } from './sculpt.ts';
import { Pack, Z } from './skin.ts';

const LINE = FINGERS.map((_, i) => fingerLine(i));
/** Capsule distance to a finger, and how far along it the point is (0 knuckle .. 3 tip). */
function finger(i: number, t: number, q: number, o: number, k: number, at?: number[]) {
  const l = LINE[i], r = FINGERS[i].r * k; let d = 1, thumb = i === 4;
  for (let b = 0; b < 3; b++) {
    const p = l[b], e = l[b + 1], r0 = r * [1.04, 1.0, 0.93][b], r1 = r * [1.0, 0.93, 0.80][b], ux = e[0] - p[0], uy = e[1] - p[1], uz = e[2] - p[2], L = ux * ux + uy * uy + uz * uz, s = ((t - p[0]) * ux + (q - p[1]) * uy + (o - p[2]) * uz) / L;
    const g = rod(t, q, o, p[0], p[1], p[2], e[0] - ux * 0.0, e[1], e[2] , r0, r1) + r * 0.09 * Math.sin(Math.PI * clamp(s)) * (thumb && b === 0 ? -1.6 : 1); if (at && g < d) { at[0] = b + clamp(s); at[1] = s; } d = smin(d, g, 0.002);
  }
  return d;
}
function handField(k: number): Field {
  return (t, q, o) => {
    let p = ell(t, q, o, 0.056, 0.002, -0.004, 0.047 * k, 0.040 * k, 0.0135 * k); // palm
    for (let i = 0; i < 4; i++) { const a = LINE[i][0]; p = smin(p, rod(t, q, o, 0.012, a[1] * 0.45, 0.0005, a[0] - 0.002, a[1], a[2], 0.0115 * k, 0.0094 * k), 0.009); }
    p = smin(p, ell(t, q, o, 0.040, 0.020, -0.0125, 0.029, 0.0135, 0.0115 * k), 0.012); // ball of the thumb
    p = smin(p, ell(t, q, o, 0.045, -0.024, -0.009, 0.034, 0.0115, 0.0105 * k), 0.010); // heel of the hand
    p = smin(p, rod(t, q, o, -0.04, 0, 0, 0.018, 0.001, -0.001, 0.0195 * k, 0.018 * k) + 0.004 - Math.abs(q) * 0.24, 0.012);
    p += 0.0022 * bell(t - 0.060, 0.022) * bell(q + 0.002, 0.012) * (o < 0 ? 1 : 0); // hollow of the palm
    let f = 1; for (let i = 0; i < 4; i++) if (t > 0.06) f = Math.min(f, finger(i, t, q, o, k));
    for (let i = 0; i < 4; i++) { const a = LINE[i][0]; p = smin(p, ell(t, q, o, a[0] - 0.003, a[1], a[2] + 0.0055, 0.0075, 0.0065, 0.0055), 0.004); } // knuckles
    return smin(smin(p, f, 0.0045), finger(4, t, q, o, k), 0.010);
  };
}
/** Both hands, from the wrist on. */
export function hands(s: Shape, detail: number): Pack {
  const k = s.build === 'a' ? 1 : 0.88, local = handField(k), v = [0, 0, 0];
  // the arm above the wrist and the hand are one surface
  const f: Field = (t, q, o) => { const h = local(t, q, o); if (t > 0.05) return h; const p = fromArm(s.sho, UPPER + FORE + t, q, o); const on = ss(-0.038, -0.008, t); return smin(h + 0.005 * (1 - on), s.arm(p[0], p[1], p[2]) + Math.max(0, t - 0.012) * 1.2, 0.0005 + 0.0115 * on); };
  const c = tier(detail, 1, 1.35, 1.9), raw = simplify(nets(f, lines(-0.040, 0.198, t => (t > 0.075 ? 0.0024 : 0.0032) * c), lines(-0.056, 0.095, () => 0.0021 * c), lines(-0.055, 0.026, () => 0.0023 * c)), tier(detail, 1350, 400, 90), (t, _q, _o) => t > 0.08 ? 1.5 : 1);
  settle(raw, f, 0.0005);
  const g = [0, 0, 0], nor: number[] = [], at = [0, 0], who: [number, number, number][] = [], nail: number[] = [];
  const e = 0.0007;
  for (let i = 0; i < raw.pos.length; i += 3) {
    const [t, q, o] = raw.pos.slice(i, i + 3), a = f(t + e, q, o) - f(t - e, q, o), b = f(t, q + e, o) - f(t, q - e, o), d = f(t, q, o + e) - f(t, q, o - e), l = Math.hypot(a, b, d) || 1; g[0] = a / l; g[1] = b / l; g[2] = d / l;
    let best = 1, bi = 0, bs = 0; for (let j = 0; j < 5; j++) { const h = finger(j, t, q, o, k, at); if (h < best) { best = h; bi = j; bs = at[0] + (at[1] < 0 && at[0] < 0.02 ? at[1] : 0); } }
    who.push([bi, bs, best]); nail.push(bs > 2.45 && g[2] > 0.55 && bi < 4 ? 1 : 0);
    const p = fromArm(s.sho, UPPER + FORE + t, q, o), n = [g[0] * 0.66913 + g[2] * 0.74314, -g[0] * 0.74314 + g[2] * 0.66913, g[1]]; nor.push(...n); raw.pos[i] = p[0]; raw.pos[i + 1] = p[1]; raw.pos[i + 2] = p[2];
  }
  let i = 0; const total = raw.pos.length / 3;
  const weigh = (x: number, y: number, z: number, b: Bind) => {
    const n = i++ % total, h = x > 0 ? 0 : 1, [fi, along, d] = who[n]; toArm(s.sho, Math.abs(x), y, z, v); const w = ss(-0.03, 0.025, v[0] - UPPER - FORE), on = ss(0.009, 0.001, d) * (fi === 4 ? ss(-0.5, 0.35, along) : ss(-0.35, 0.18, along));
    b.add(side(h, S.twist), 1 - w); b.add(side(h, S.hand), w * (1 - on)); const m = w * on, F = S.finger + fi * 3, u = along - 1, u2 = along - 2, r = 0.22;
    const a1 = ss(-r, r, u), a2 = ss(-r, r, u2); b.add(side(h, F), m * (1 - a1)); b.add(side(h, F + 1), m * a1 * (1 - a2)); b.add(side(h, F + 2), m * a1 * a2);
  };
  return new Pack().add({ ...raw, nor }, { zone: Z.skin, twin: true, weigh, brush: (_x, _y, _z, _a, _b, _c, p, n) => { const [fi, along, d] = who[n]; p.tint = d < 0.004 ? 0.25 * (bell(along - 1, 0.16) + bell(along - 2, 0.14)) + 0.4 * ss(2.4, 3, along) - nail[n] * 0.3 : 0.12; p.ao = d < 0.003 && fi < 4 ? 0.8 + 0.2 * ss(0.1, 1.2, along) : 0.95; } });
}
