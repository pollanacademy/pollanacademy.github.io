/** Joints of the body in its rest pose (arms 42 degrees out), the plain shape of torso and limbs, and which joint moves which place. Sculpting space: z forward. */
import { ball, bell, clamp, curve, ell, mix, rod, smax, smin, ss, type V3 } from './sculpt.ts';

export type Build = 'a' | 'b';
/** Joints in the middle, then the same list for the right (x > 0) and the left side. */
export const J = { hips: 0, spine: 1, waist: 2, chest: 3, neck: 4, head: 5, eyeR: 6, eyeL: 7, lidR: 8, lidL: 9, lowR: 10, lowL: 11, hairA: 12, hairB: 13 } as const;
/** `sho`, `elb`, `hip`, `knee` turn half as far as the joint they sit on, which keeps bent limbs round. */
export const S = { clav: 0, sho: 1, arm: 2, elb: 3, fore: 4, twist: 5, hand: 6, finger: 7, hip: 22, thigh: 23, knee: 24, shin: 25, foot: 26, toe: 27 } as const;
export const MID = 14, PER = 28, COUNT = MID + PER * 2;
export const side = (s: 0 | 1, k: number) => MID + s * PER + k;

export const ARM_OUT = 42 * Math.PI / 180, SN = Math.sin(ARM_OUT), CS = Math.cos(ARM_OUT);
export const UPPER = 0.285, FORE = 0.25, CHIN = 1.484, HEAD_F = 0.012, HIP_Y = 0.905, KNEE_Y = 0.495, ANKLE_Y = 0.1;
export const EYE: V3 = [0.0315, 0.1155, 0.0635];
/** Fingers in hand space (along the hand, toward the thumb, out of the back): knuckle, then bone lengths, radius. */
export const FINGERS: { at: V3; len: V3; r: number; fan: number }[] = [
  { at: [0.088, 0.030, 0.0015], len: [0.041, 0.025, 0.021], r: 0.0082, fan: 0.07 }, { at: [0.092, 0.0095, 0.0035], len: [0.045, 0.029, 0.022], r: 0.0084, fan: 0.012 },
  { at: [0.088, -0.0105, 0.002], len: [0.042, 0.027, 0.022], r: 0.0079, fan: -0.045 }, { at: [0.08, -0.0285, -0.001], len: [0.033, 0.020, 0.019], r: 0.0070, fan: -0.115 },
  { at: [0.026, 0.026, -0.010], len: [0.040, 0.033, 0.026], r: 0.0098, fan: 0.68 },
];
/** Joints of a finger in hand space. */
export function fingerLine(i: number): V3[] {
  const f = FINGERS[i], thumb = i === 4, o: V3[] = [f.at]; let bend = thumb ? 0.1 : 0.06;
  for (let k = 0; k < 3; k++) { const p = o[k], l = f.len[k], a = f.fan - (thumb ? k * 0.14 : 0), c = Math.cos(bend); o.push([p[0] + Math.cos(a) * c * l, p[1] + Math.sin(a) * c * l, p[2] - Math.sin(bend) * l]); bend += thumb ? 0.06 : 0.1; }
  return o;
}

export interface Shape { build: Build; /** how the arms hang at rest: rise of the collar bone, away from the side, elbow, palm turned back, curl of the fingers */ hang?: readonly [number, number, number, number, number]; /** a body of its own: child */ kid: boolean; /** narrow limbs and neck */ slim: boolean; /** for caches */ id: string; sho: number; rest: Float64Array; armR: (t: number) => number; torso: (x: number, y: number, z: number) => number; arm: (x: number, y: number, z: number) => number; leg: (x: number, y: number, z: number) => number; legAt: (y: number) => [number, number] }
const made: Record<string, Shape> = {};
export const shapeFor = (l: { build: Build; age?: string }) => shapeOf(l.build, l.age === 'child');
/** Arm space of a point on the right: along the arm, forward, outward. */
export const toArm = (sho: number, x: number, y: number, z: number, o: number[]) => { const dx = x - sho, dy = y - 1.405; o[0] = dx * SN - dy * CS; o[1] = z + 0.015; o[2] = dx * CS + dy * SN; return o; };
export const fromArm = (sho: number, t: number, q: number, o: number): V3 => [sho + t * SN + o * CS, 1.405 - t * CS + o * SN, q - 0.015];

export function shapeOf(build: Build, kid = false): Shape {
  const id = kid ? 'k' + build : build, old = made[id]; if (old) return old;
  const A = build === 'a' && !kid, sho = A ? 0.184 : kid ? 0.143 : 0.136, k = A ? 1 : 0.85;
  const R = curve([[0, 0.0470], [0.05, 0.0495], [0.12, 0.0465], [0.2, 0.043], [0.26, 0.0385], [0.285, 0.0385], [0.32, 0.041], [0.37, 0.0385], [0.44, 0.0315], [0.5, 0.0265], [0.535, 0.0255], [0.6, 0.028]].map(([a, b]) => [a, b * (a > 0.48 ? mix(1, k, 0.75) : k)] as [number, number]));
  const flat = curve([[0, 1], [0.25, 1], [0.34, 1.05], [0.45, 1.12], [0.52, 1.24], [0.6, 1.3]]);
  const v = [0, 0, 0];
  const arm = (x: number, y: number, z: number) => {
    toArm(sho, Math.abs(x), y, z, v); const t = v[0], q = v[1], o = v[2]; if (t < 0) return Math.sqrt(t * t + q * q + o * o) - R(0);
    const e = flat(t), p = Math.sqrt((q / e) ** 2 + (o * e) ** 2) || 1e-6, ca = q / e / p, sa = o * e / p;
    return p - R(t) - k * (0.004 * Math.max(0, sa) * bell(t - 0.08, 0.05) + 0.005 * Math.max(0, ca) * bell(t - 0.17, 0.06) + 0.004 * Math.max(0, -ca) * bell(t - 0.13, 0.07) + 0.0045 * Math.max(0, -ca) ** 3 * bell(t - 0.283, 0.018) + 0.004 * Math.max(0, ca) * bell(t - 0.33, 0.045));
  };
  const lx = curve([[0.1, 0.031], [0.14, 0.031], [0.2, 0.0365], [0.3, 0.0465], [0.37, 0.0505], [0.44, 0.0475], [0.495, 0.0505], [0.55, 0.054], [0.62, 0.062], [0.7, 0.0705], [0.79, 0.079], [0.9, 0.083]]);
  const lf = curve([[0.1, 0.034], [0.14, 0.033], [0.2, 0.037], [0.3, 0.042], [0.38, 0.045], [0.44, 0.047], [0.495, 0.0545], [0.55, 0.055], [0.62, 0.063], [0.7, 0.072], [0.79, 0.078], [0.9, 0.08]]);
  const lb = curve([[0.1, 0.040], [0.14, 0.037], [0.2, 0.043], [0.27, 0.055], [0.35, 0.064], [0.41, 0.058], [0.47, 0.049], [0.52, 0.05], [0.6, 0.06], [0.7, 0.074], [0.79, 0.087], [0.9, 0.09]]);
  const legAt = (y: number): [number, number] => y > KNEE_Y ? [mix(0.083, 0.088, (y - KNEE_Y) / 0.41), mix(0.008, 0, (y - KNEE_Y) / 0.41)] : [mix(0.08, 0.083, (y - 0.1) / 0.395), mix(-0.012, 0.008, (y - 0.1) / 0.395)];
  const thick = curve(A ? [[0.1, 1], [0.9, 1]] : [[0.1, 0.9], [0.4, 0.93], [0.6, 0.97], [0.9, 1.03]]);
  const leg = (x: number, y: number, z: number) => {
    const [cx, cz] = legAt(y), dx = Math.abs(x) - cx, dz = z - cz, m = thick(y), a = dx / (lx(y) * m), b = dz / ((dz > 0 ? lf(y) : lb(y)) * m), r = Math.sqrt(a * a + b * b);
    return r < 1e-5 ? -lx(y) : (r - 1) * Math.sqrt(dx * dx + dz * dz) / r;
  };
  // the front is one plane from the breastbone to the shoulder and hangs straight from the collarbone to the belly; there is no chest to it
  const MZ = -0.014, prof = (l: number[]) => curve([0.80, 0.93, 1.02, 1.10, 1.18, 1.26, 1.33, 1.42].map((y, i) => [y, l[i]] as [number, number]));
  const mw = prof(kid ? [0.142, 0.144, 0.139, 0.135, 0.136, 0.142, 0.146, 0.136] : !A ? [0.146, 0.150, 0.140, 0.131, 0.132, 0.136, 0.139, 0.130] : [0.146, 0.150, 0.150, 0.154, 0.160, 0.166, 0.170, 0.170]), mf = prof(kid ? [0.084, 0.092, 0.088, 0.083, 0.077, 0.071, 0.066, 0.057] : !A ? [0.078, 0.080, 0.078, 0.077, 0.073, 0.069, 0.065, 0.056] : [0.084, 0.087, 0.085, 0.081, 0.078, 0.074, 0.069, 0.060]), mb = prof(kid ? [0.088, 0.088, 0.085, 0.085, 0.088, 0.090, 0.090, 0.078] : !A ? [0.090, 0.092, 0.086, 0.084, 0.088, 0.091, 0.091, 0.079] : [0.090, 0.092, 0.090, 0.092, 0.097, 0.101, 0.101, 0.090]);
  const torso = (x: number, y: number, z: number) => {
    x = Math.abs(x); let d: number;
    const w = mw(y), h = z > MZ ? mf(y) : mb(y), p = Math.abs(x) / w, q = Math.abs(z - MZ) / h, e = z > MZ ? 2.05 : 2.4, r = (p ** e + q ** e) ** (1 / e), l = Math.hypot(x, z - MZ);
    d = smax(r < 1e-4 ? -h : (r - 1) * l / r, y - 1.400, 0.05);
    if (A || kid) { d = smin(d, ell(x, y, z, 0, 0.92, -0.014, kid ? 0.150 : 0.156, 0.125, 0.088), 0.05); d = smin(d, ball(x, y, z, 0.070, 0.875, -0.032, 0.076), 0.05); }
    else { d = smin(d, ell(x, y, z, 0, 0.925, -0.018, 0.167, 0.13, 0.095), 0.07); d = smin(d, ball(x, y, z, 0.074, 0.875, -0.046, 0.082), 0.05); }
    if (kid) { d = smin(d, rod(x, y, z, 0, 1.372, -0.020, 0.112, 1.386, -0.018, 0.054, 0.042), 0.05); d = smin(d, rod(x, y, z, 0.018, 1.470, -0.033, 0.122, 1.413, -0.02, 0.030, 0.029), 0.05); }
    else if (A) { d = smin(d, rod(x, y, z, 0, 1.372, -0.020, 0.140, 1.388, -0.020, 0.058, 0.050), 0.05); d = smin(d, rod(x, y, z, 0.02, 1.475, -0.035, 0.160, 1.428, -0.022, 0.040, 0.036), 0.05); }
    else { d = smin(d, rod(x, y, z, 0, 1.375, -0.018, 0.105, 1.386, -0.018, 0.055, 0.041), 0.05); d = smin(d, rod(x, y, z, 0.016, 1.466, -0.034, 0.114, 1.406, -0.02, 0.026, 0.027), 0.040); }
    return smin(d, rod(x, y, z, 0, 1.33, -0.062, 0, 1.468, -0.044, 0.045, A ? 0.046 : 0.036), 0.04);
  };
  const rest = new Float64Array(COUNT * 3), put = (j: number, x: number, y: number, z: number) => { rest[j * 3] = x; rest[j * 3 + 1] = y; rest[j * 3 + 2] = z; };
  put(J.hips, 0, 0.935, -0.005); put(J.spine, 0, 1.01, -0.015); put(J.waist, 0, 1.125, -0.025); put(J.chest, 0, 1.235, -0.03); put(J.neck, 0, 1.455, -0.028); put(J.head, 0, 1.532, -0.006);
  for (const [j, s] of [[J.eyeR, 1], [J.eyeL, -1], [J.lidR, 1], [J.lidL, -1], [J.lowR, 1], [J.lowL, -1]]) put(j, EYE[0] * s, CHIN + EYE[1], HEAD_F + EYE[2]);
  put(J.hairA, 0, CHIN + 0.06, -0.075); put(J.hairB, 0, CHIN - 0.045, -0.095);
  for (const s of [0, 1] as const) {
    const m = s ? -1 : 1, arm3 = (j: number, t: number, q = 0, o = 0) => { const p = fromArm(sho, t, q, o); put(side(s, j), p[0] * m, p[1], p[2]); };
    put(side(s, S.clav), 0.025 * m, 1.42, 0.02); arm3(S.sho, 0); arm3(S.arm, 0); arm3(S.elb, UPPER); arm3(S.fore, UPPER); arm3(S.twist, UPPER + 0.13); arm3(S.hand, UPPER + FORE);
    for (let f = 0; f < 5; f++) { const l = fingerLine(f); for (let b = 0; b < 3; b++) arm3(S.finger + f * 3 + b, UPPER + FORE + l[b][0], l[b][1], l[b][2]); }
    const leg3 = (j: number, y: number) => { const p = legAt(y); put(side(s, j), p[0] * m, y, p[1]); };
    leg3(S.hip, HIP_Y); leg3(S.thigh, HIP_Y); leg3(S.knee, KNEE_Y); leg3(S.shin, KNEE_Y); leg3(S.foot, ANKLE_Y); put(side(s, S.toe), 0.088 * m, 0.036, 0.112);
  }
  return made[id] = { build, kid, slim: !A, id, sho, rest, armR: R, torso, arm, leg, legAt };
}

/** Collects joint weights for one point and keeps the four strongest. */
export class Bind {
  j: number[] = []; w: number[] = [];
  clear() { this.j.length = this.w.length = 0; return this; }
  add(j: number, w: number) { if (w < 0.004) return; const i = this.j.indexOf(j); if (i < 0) { this.j.push(j); this.w.push(w); } else this.w[i] += w; }
  /** Whole-byte weights that add up to 255. */
  pack(oj: number[], ow: number[]) {
    const o = this.j.map((_, i) => i).sort((a, b) => this.w[b] - this.w[a]).slice(0, 4), t = o.reduce((s, i) => s + this.w[i], 0) || 1, q = o.map(i => Math.round(this.w[i] / t * 255)); q[0] += 255 - q.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 4; i++) { oj.push(i < o.length ? this.j[o[i]] : 0); ow.push(i < o.length ? q[i] : 0); }
  }
}
export type Weigh = (x: number, y: number, z: number, b: Bind) => void;
const chain = (b: Bind, js: number[], x: number, m: number) => { x = clamp(x, 0, js.length - 1); const i = Math.min(js.length - 2, Math.floor(x)), f = x - i; b.add(js[i], (1 - f) * m); b.add(js[i + 1], f * m); };
const SPINE = [J.hips, J.spine, J.waist, J.chest], AT = [0.95, 1.07, 1.18, 1.29];
/** Torso and arms, by place alone, so that sheets that overlap move as one. */
export function upper(s: Shape, loose = 0): Weigh {
  const v = [0, 0, 0], below = lower(s, loose);
  return (x, y, z, b) => {
    const h = x >= 0 ? 0 : 1, ax = Math.abs(x); toArm(s.sho, ax, y, z, v); const t = v[0];
    const w = Math.max(ss(0, 1, (s.torso(x, y, z) - s.arm(x, y, z)) / 0.12 + 0.5) * ss(-0.085, 0.035, t), ss(0.18, 0.26, t) * ss(0, 0.05, v[2] + 0.08));
    const up = 1 - w, c = Math.max(0, 1 - 2 * w), half = 1 - Math.abs(2 * w - 1), full = Math.max(0, 2 * w - 1);
    if (up > 0 && c > 0) { const cl = 0.85 * ss(0.045, 0.14, ax) * ss(1.27, 1.39, y); b.add(side(h, S.clav), c * cl); let i = 0; while (i < 2 && y > AT[i + 1]) i++; const nk = ss(1.435, 1.485, y) * ss(0.1, 0.05, ax), m = c * (1 - cl); if (y < AT[0] + 0.02) below(x, y, z, b); else chain(b, SPINE, i + ss(AT[i], AT[i + 1], y), m * (1 - nk)); b.add(J.neck, m * nk); }
    b.add(side(h, S.sho), half); if (full <= 0) return;
    const e = t > UPPER + 0.055 ? 2 + (t < 0.35 ? 0 : t < 0.47 ? ss(0.35, 0.47, t) : 1 + ss(0.505, 0.56, t)) : (t - UPPER) / 0.055 + 1;
    chain(b, [S.arm, S.elb, S.fore, S.twist, S.hand].map(k => side(h, k)), e, full);
  };
}
/** Hips, legs and the cuff of the trousers. `loose` widens the bend at the hip for skirts. */
export function lower(_s: Shape, loose = 0): Weigh {
  return (x, y, z, b) => {
    const r = ss(-1, 1, x / (0.004 + (0.034 + loose) * (loose ? 1 : ss(0.72, 0.82, y)) + 0.045 * ss(0.79, 0.86, y))), mid = 0.885 + clamp(z, -0.08, 0.08) * 0.35, h = clamp((mid + 0.085 - y) / 0.17);
    const body = Math.max(0, 1 - 2 * h), half = 1 - Math.abs(2 * h - 1), full = Math.max(0, 2 * h - 1);
    if (body > 0) { if (y > AT[0]) { let i = 0; while (i < 2 && y > AT[i + 1]) i++; chain(b, SPINE, i + ss(AT[i], AT[i + 1], y), body); } else b.add(J.hips, body); }
    for (const q of [0, 1] as const) {
      const m = q ? 1 - r : r; if (m <= 0) continue; b.add(side(q, S.hip), half * m); if (full <= 0) continue;
      if (loose) b.add(side(q, S.thigh), full * m); else chain(b, [S.thigh, S.knee, S.shin].map(k => side(q, k)), (KNEE_Y - y) / 0.06 + 1, full * m);
    }
  };
}
/** Neck and head: the jaw goes with the head, the throat stays. */
export const skull: Weigh = (x, y, z, b) => {
  const h = ss(-0.02, 0.036, y - 1.505 + (z - 0.005) * 0.5), n = ss(1.425, 1.485, y + z * 0.3), c = 0.6 * ss(0.045, 0.12, Math.abs(x)) * (1 - n); b.add(J.head, h); b.add(J.neck, (1 - h) * n); b.add(J.chest, (1 - h) * (1 - n) * (1 - c)); b.add(side(x > 0 ? 0 : 1, S.clav), (1 - h) * (1 - n) * c);
};
