/** The bodies of the town's cats and dogs: sculpted from distance fields, moved by a small skeleton whose legs reach for the ground by themselves. Nose along -Z, metres. */
import * as THREE from 'three';
import { sheet } from '../people/skin.ts';
import { ball, clamp, ell, grad, lines, mix, nets, open, rod, settle, simplify, smax, smin, type Field, type Raw, type V3 } from '../people/sculpt.ts';

export type Kind = 'cat' | 'dog';
/** Joints, then three for each leg: front right, front left, back right, back left. */
const B = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, earR: 5, earL: 6, lids: 7, tail: 8, front: 12, back: 18 } as const;
export const BONES = 24;
interface Build { size: number; hips: V3; spine: V3; chest: V3; neck: V3; head: V3; /** middle of the skull */ skull: V3; tail: V3; link: number; sho: V3; elb: V3; wri: V3; toe: V3; hip: V3; kne: V3; hoc: V3; ped: V3; eye: V3; eyeR: number; ear: { at: V3; out: number; back: number; w: number; h: number; fold: number }; body: [bone: number, f: Field][]; tris: number; cell: number }
const skullOf = (c: V3, f: (ax: number, u: number, f: number) => number): Field => (x, y, z) => f(Math.abs(x), y - c[1], c[2] - z);
const seg = (a: V3, b: V3, ra: number, rb: number): Field => (x, y, z) => rod(Math.abs(x), y, z, a[0], a[1], a[2], b[0], b[1], b[2], ra, rb);
const egg = (c: V3, r: V3): Field => (x, y, z) => ell(x, y, z, c[0], c[1], c[2], r[0], r[1], r[2]);
const tail = (b: { tail: V3; link: number }, r: number[]): [number, Field][] => [0, 1, 2, 3].map(i => [B.tail + i, seg([0, b.tail[1], b.tail[2] + i * b.link], [0, b.tail[1], b.tail[2] + (i + 1) * b.link], r[i], r[i + 1])]);

const CAT = ((): Build => {
  const b = { hips: [0, 0.235, 0.14], spine: [0, 0.245, 0.035], chest: [0, 0.235, -0.075], neck: [0, 0.245, -0.14], head: [0, 0.284, -0.188], skull: [0, 0.308, -0.222], tail: [0, 0.252, 0.19], link: 0.07, sho: [0.036, 0.212, -0.108], elb: [0.04, 0.138, -0.082], wri: [0.036, 0.042, -0.1], toe: [0.036, 0.0125, -0.121], hip: [0.034, 0.215, 0.13], kne: [0.045, 0.135, 0.098], hoc: [0.04, 0.066, 0.176], ped: [0.04, 0.0125, 0.142] } satisfies Partial<Record<keyof Build, V3 | number>> as unknown as Build;
  const k = b.skull, eye: V3 = [0.0185, 0.0035, 0.0325], r = 0.0112;
  const head = skullOf(k, (x, u, f) => {
    let d = ell(x, u, f, 0, 0.004, 0, 0.0445, 0.0385, 0.044); d = smin(d, ball(x, u, f, 0.0215, -0.0115, 0.015, 0.0255), 0.018); d = smin(d, rod(x, u, f, 0, 0.012, 0.03, 0, -0.005, 0.0465, 0.012, 0.008), 0.012);
    d = smin(d, ell(x, u, f, 0.0085, -0.0165, 0.0385, 0.0125, 0.0098, 0.0125), 0.006); d = smin(d, ball(x, u, f, 0, -0.026, 0.034, 0.0088), 0.008); return smax(d, -(ball(x, u, f, eye[0], eye[1], eye[2], r) - 0.0006), 0.004);
  });
  return { ...b, size: 1, eye, eyeR: r, ear: { at: [0.0255, 0.026, -0.002], out: 0.5, back: 0.1, w: 0.0225, h: 0.046, fold: 0 }, tris: 3600, cell: 0.0072, body: [
    [B.hips, egg([0, 0.228, 0.135], [0.049, 0.058, 0.078])], [B.spine, egg([0, 0.222, 0.03], [0.052, 0.061, 0.11])], [B.chest, egg([0, 0.218, -0.08], [0.048, 0.067, 0.088])],
    [B.neck, seg([0, 0.24, -0.125], [0, 0.285, -0.19], 0.047, 0.04)], [B.head, head], ...tail(b, [0.0155, 0.0135, 0.0125, 0.0115, 0.009]),
    [B.front, seg([0.03, 0.232, -0.1], b.elb, 0.032, 0.0205)], [B.front + 1, seg(b.elb, b.wri, 0.0192, 0.0138)], [B.front + 2, seg([0.036, 0.024, -0.106], b.toe, 0.0135, 0.0142)],
    [B.back, seg([0.028, 0.212, 0.128], b.kne, 0.045, 0.028)], [B.back + 1, seg(b.kne, b.hoc, 0.0255, 0.0128)], [B.back + 2, seg(b.hoc, [0.04, 0.02, 0.152], 0.0118, 0.0118)], [B.back + 2, seg([0.04, 0.0145, 0.152], [0.04, 0.0135, 0.134], 0.013, 0.0135)],
  ] };
})();
const DOG = ((): Build => {
  const b = { hips: [0, 0.43, 0.225], spine: [0, 0.445, 0.05], chest: [0, 0.42, -0.13], neck: [0, 0.458, -0.222], head: [0, 0.556, -0.318], skull: [0, 0.592, -0.352], tail: [0, 0.462, 0.29], link: 0.075, sho: [0.062, 0.375, -0.19], elb: [0.068, 0.245, -0.135], wri: [0.062, 0.078, -0.155], toe: [0.062, 0.021, -0.19], hip: [0.058, 0.4, 0.215], kne: [0.074, 0.262, 0.145], hoc: [0.065, 0.128, 0.275], ped: [0.065, 0.021, 0.225] } satisfies Partial<Record<keyof Build, V3 | number>> as unknown as Build;
  const eye: V3 = [0.0275, 0.011, 0.0515], r = 0.0108;
  const head = skullOf(b.skull, (x, u, f) => {
    let d = ell(x, u, f, 0, 0.004, 0, 0.06, 0.053, 0.066); d = smin(d, ball(x, u, f, 0.028, -0.018, 0.012, 0.037), 0.03); d = smin(d, rod(x, u, f, 0, -0.014, 0.045, 0, -0.0225, 0.115, 0.033, 0.0215), 0.024); d = smin(d, rod(x, u, f, 0, -0.042, 0.03, 0, -0.042, 0.102, 0.02, 0.013), 0.01);
    d = smin(d, ball(x, u, f, 0.024, 0.024, 0.043, 0.014), 0.016); d = smin(d, ell(x, u, f, 0, -0.0125, 0.136, 0.0145, 0.0115, 0.011), 0.005); return smax(d, -(ball(x, u, f, eye[0], eye[1], eye[2], r) - 0.0008), 0.006);
  });
  return { ...b, size: 1.8, eye, eyeR: r, ear: { at: [0.037, 0.036, -0.01], out: 0.45, back: 0.1, w: 0.033, h: 0.08, fold: 1.6 }, tris: 4200, cell: 0.0122, body: [
    [B.hips, egg([0, 0.425, 0.215], [0.072, 0.086, 0.11])], [B.spine, egg([0, 0.428, 0.04], [0.07, 0.082, 0.17])], [B.chest, egg([0, 0.4, -0.13], [0.078, 0.122, 0.135])],
    [B.neck, seg([0, 0.438, -0.195], [0, 0.56, -0.318], 0.064, 0.0455)], [B.head, head], ...tail(b, [0.025, 0.026, 0.026, 0.022, 0.013]),
    [B.front, seg([0.052, 0.41, -0.175], b.elb, 0.054, 0.032)], [B.front + 1, seg(b.elb, b.wri, 0.029, 0.0185)], [B.front + 2, seg([0.062, 0.05, -0.162], b.toe, 0.0205, 0.0235)],
    [B.back, seg([0.046, 0.395, 0.205], b.kne, 0.07, 0.041)], [B.back + 1, seg(b.kne, b.hoc, 0.037, 0.0175)], [B.back + 2, seg(b.hoc, [0.065, 0.033, 0.238], 0.0178, 0.0178)], [B.back + 2, seg([0.065, 0.024, 0.238], [0.065, 0.0225, 0.21], 0.021, 0.0225)],
  ] };
})();
const OF: Record<Kind, Build> = { cat: CAT, dog: DOG };

/** What a point is made of; the shader knows them by these numbers. */
const Z = { fur: 0, eye: 1, lid: 2, ear: 3, pink: 4, whisker: 5 } as const;
interface Mesh { pos: number[]; nor: number[]; surf: number[]; skin: number[]; w: number[]; idx: number[] }
const limb = (b: number, x: number) => (b >= B.front && x < 0 ? b + 3 : b);

/** One body at rest, `detail` 0..1. */
function sculpt(kind: Kind, detail: number): Mesh {
  const b = OF[kind], S = b.size, k = 0.026 * S, small = 0.012 * S;
  const field: Field = (x, y, z) => { let d = 9; for (const [i, f] of b.body) d = smin(d, f(x, y, z), i === B.head ? small * 1.6 : i >= B.front + 1 && i !== B.back ? small : k); return d; };
  const cell = b.cell * (detail > 0.6 ? 1 : detail > 0.35 ? 1.2 : 1.55), headZ = b.skull[2] + 0.05 * S, fine = (z: number) => (z < headZ ? cell * 0.68 : cell), P = 0.02 * S, top = b.skull[1] + 0.075 * S;
  let m: Raw = nets(field, lines(-0.1 * S, 0.1 * S, () => cell * 0.8), lines(-P, top, y => (y > b.skull[1] - 0.05 * S ? cell * 0.75 : y < 0.034 * S ? cell * (detail > 0.35 ? 0.9 : 0.6) : cell)), lines(b.skull[2] - 0.1 * S, b.tail[2] + 4 * b.link + 2 * P, fine));
  m = settle(simplify(m, Math.round(b.tris * detail), (_x, y, z) => (z < headZ && y > b.skull[1] - 0.045 * S ? 5 : y < 0.034 * S ? 4 : 1)), field, 0.0008 * S);
  const o: Mesh = { pos: [], nor: [], surf: [], skin: [], w: [], idx: [] }, g = [0, 0, 0], d = new Float64Array(BONES);
  const put = (r: Raw & { nor?: number[] }, zone: number, bone: number | null, flat?: (i: number) => number, f: Field = field) => {
    const base = o.pos.length / 3;
    for (let i = 0; i < r.pos.length; i += 3) {
      const [x, y, z] = [r.pos[i], r.pos[i + 1], r.pos[i + 2]]; if (r.nor) { g[0] = r.nor[i]; g[1] = r.nor[i + 1]; g[2] = r.nor[i + 2]; } else grad(f, x, y, z, 0.002 * S, g);
      o.pos.push(x, y, z); o.nor.push(g[0], g[1], g[2]); o.surf.push(zone, 0, Math.round(255 * (zone === Z.fur ? open(field, x, y, z, g[0], g[1], g[2], 0.012 * S) : 1)), Math.round(255 * (flat?.(i / 3) ?? 0)));
      if (bone !== null) { o.skin.push(bone, 0, 0, 0); o.w.push(1, 0, 0, 0); continue; }
      d.fill(9); let least = 9; for (const [i, f] of b.body) { const q = limb(i, x), v = f(x, y, z); if (v < d[q]) d[q] = v; if (v < least) least = v; }
      const c = [...d.keys()].map(i => ({ i, w: Math.exp(-(d[i] - least) / (0.0095 * S)) })).sort((a, b) => b.w - a.w).slice(0, 4), s = c.reduce((s, q) => s + q.w, 0); for (const q of c) { o.skin.push(q.i); o.w.push(q.w / s); }
    }
    for (const i of r.idx) o.idx.push(base + i);
  };
  put(m, Z.fur, null);
  const at = (x: number, u: number, f: number): V3 => [x, b.skull[1] + u, b.skull[2] - f], [ex, eu, ef] = b.eye, R = b.eyeR, n = detail > 0.6 ? 10 : detail > 0.35 ? 7 : 5;
  for (const s of [1, -1]) {
    const c = at(s * ex, eu, ef), cap = (r: number, from: number, to: number) => sheet(n - 1, n + 3, true, (i, j) => { const a = from + (to - from) * i / (n - 2), t = j / (n + 3) * Math.PI * 2; return [c[0] + Math.sin(a) * Math.cos(t) * r, c[1] + Math.sin(a) * Math.sin(t) * r, c[2] - Math.cos(a) * r]; });
    put(cap(R, 0.02, 1.9), Z.eye, B.head); // the lid is a shell that waits above the eye and turns down over it
    put(sheet(Math.max(3, n - 4), n, false, (i, j) => { const a = -1.25 + 2.5 * j / (n - 1), t = 0.62 + 1.6 * i / (Math.max(3, n - 4) - 1), r = R * 1.05; return [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * Math.sin(t) * r, c[2] - Math.cos(a) * Math.cos(t) * r]; }, c), Z.lid, B.lids, i => (i < n ? 1 : 0));
    const e = b.ear, E = at(s * e.at[0], e.at[1], e.at[2]), rows = detail > 0.6 ? 7 : 4, cols = detail > 0.6 ? 6 : 4, co = Math.cos(e.out), si = Math.sin(e.out) * s, W: V3 = [co * s, -0.32, si * s], N: V3 = [si, 0, -co];
    for (const inner of [0, 1]) put(sheet(rows, cols, false, (i, j) => {
      const t = i / (rows - 1), v = -1 + 2 * j / (cols - 1), w = e.w * Math.pow(1 - t, 0.72) * (1 + 0.55 * t) * (1 + 0.35 * Math.max(0, 0.25 - t) * 4) * (1 - inner * 0.07) + 0.0004, cup = (1 - v * v) * e.w * 0.55 * (1 - t * 0.7), bend = e.fold * Math.max(0, t - 0.5), up = e.h * (Math.min(t, 0.5) + (bend ? Math.sin(bend) / e.fold : Math.max(0, t - 0.5))), fwd = e.fold ? e.h * (1 - Math.cos(bend)) / e.fold : 0, q = fwd - cup + inner * 0.0016 * S * (1 - v * v) * (1 - t);
      return [E[0] + W[0] * w * v + N[0] * q + s * 0.22 * up, E[1] + W[1] * w * v + up - 0.006 * S, E[2] + W[2] * w * v + N[2] * q + e.back * up];
    }, inner ? [E[0] - N[0], E[1], E[2] - N[2]] : [E[0] + N[0], E[1], E[2] + N[2]]), Z.ear, s > 0 ? B.earR : B.earL, i => inner * Math.min(1, 1.3 * (1 - Math.abs(-1 + 2 * (i % cols) / (cols - 1)))) * (1 - 0.6 * Math.floor(i / cols) / (rows - 1)));
    if (kind === 'cat' && detail > 0.6) for (let q = 0; q < 4; q++) { const a = at(s * 0.013, -0.0135 - q * 0.0026, 0.0475), l = 0.055 - q * 0.004, h = 0.012 - q * 0.0085; put({ pos: [a[0], a[1] + 0.0004, a[2], a[0], a[1] - 0.0004, a[2], a[0] + s * l, a[1] + h, a[2] + 0.012], idx: [0, 1, 2], nor: [0, 1, -0.3, 0, 1, -0.3, 0, 1, -0.3] }, Z.whisker, B.head); }
  }
  return o;
}

/** How a body is held. Lengths are shares of the body's own, angles in radians, up and nose-up positive. Feet: front right, front left, back right, back left. */
export interface Pose { /** hip height as a share of standing */ y: number; pitch: number; spine: number; chest: number; neck: number; /** against the horizon */ head: number; roll: number; /** lift of the tail against the horizon, more of it at each joint, and round to the side */ up: number; curl: number; wrap: number; ears: number; lids: number; feet: [x: number, y: number, z: number, turn: number][] }
const pose = (p: Partial<Pose> & { front?: number[]; back?: number[] }): Pose => { const f = p.front ?? [0, 0, 0, 0], b = p.back ?? [0, 0, 0, 0], q = (a: number[]) => [...a] as Pose['feet'][0]; return { y: 1, pitch: 0, spine: 0, chest: 0, neck: 0, head: 0, roll: 0, up: 0, curl: 0, wrap: 0, ears: 0, lids: 0, ...p, feet: p.feet ?? [q(f), q(f), q(b), q(b)] }; };
export type Act = 'stand' | 'sit' | 'lie' | 'sleep' | 'stretch' | 'groom' | 'walk' | 'run';
export const POSES: Record<Kind, Record<Act, Pose>> = {
  cat: {
    stand: pose({ up: -0.5, curl: 0.35 }), walk: pose({ y: 0.96, neck: -0.12, up: 0.95, curl: 0.18 }), run: pose({ y: 0.92, neck: -0.45, up: 0.1, curl: 0.05, ears: -0.7 }),
    sit: pose({ y: 0.35, pitch: 0.77, spine: -0.12, chest: 0.04, neck: 0.05, up: -0.62, curl: 0.2, wrap: 0.66, front: [-0.008, 0, 0.004, 0], back: [0.012, 0, -0.05, 1.02] }),
    lie: pose({ y: 0.36, pitch: 0.06, spine: 0, chest: 0, neck: 0.12, up: -0.62, curl: 0.22, wrap: 0.55, front: [0, 0.002, -0.1, 0.1], back: [0.02, 0, -0.045, 1.02] }), sleep: pose({ y: 0.36, neck: -0.5, head: -0.2, lids: 1, up: -0.62, curl: 0.22, wrap: 0.6, front: [0, 0, -0.08, 0.1], back: [0.02, 0, -0.045, 1.02] }),
    stretch: pose({ y: 0.98, pitch: -0.36, spine: -0.24, chest: 0.12, neck: 0.42, head: 0.12, up: 1.15, curl: 0.12, lids: 0.75, front: [0.004, 0, -0.155, 0.05], back: [0, 0, 0.02, 0] }),
    groom: pose({ y: 0.36, pitch: 0.8, spine: -0.18, chest: -0.12, neck: -0.42, head: -0.75, up: -0.62, curl: 0.2, wrap: 0.66, lids: 0.7, feet: [[-0.02, 0.165, -0.062, 0.9], [-0.01, 0, 0.006, 0], [0.012, 0, -0.05, 1.02], [0.012, 0, -0.05, 1.02]] }),
  },
  dog: {
    stand: pose({ up: 0.95, curl: 0.62 }), walk: pose({ y: 0.97, neck: -0.16, up: 0.9, curl: 0.6 }), run: pose({ y: 0.95, neck: -0.42, up: 0.25, curl: 0.12, ears: -0.6 }),
    sit: pose({ y: 0.36, pitch: 0.8, spine: -0.15, chest: 0, neck: -0.24, up: -0.78, curl: 0.3, wrap: 0.34, front: [0, 0, 0, 0], back: [0.03, 0, -0.1, 1.0] }),
    lie: pose({ y: 0.32, pitch: 0.05, neck: 0.1, up: -0.72, curl: 0.24, wrap: 0.35, front: [0, 0.004, -0.29, 0.1], back: [0.045, 0, -0.08, 1.0] }), sleep: pose({ y: 1, roll: 1.53, spine: -0.1, chest: -0.12, neck: -0.45, head: -0.5, up: -0.7, curl: 0.12, lids: 1, feet: [[-0.08, 0.06, -0.1, -0.7], [-0.012, 0.1, -0.03, -0.9], [-0.08, 0.05, -0.02, -0.25], [-0.012, 0.08, -0.09, -0.1]] }),
    stretch: pose({ y: 1, pitch: -0.36, spine: -0.2, chest: 0.1, neck: 0.5, head: 0.12, up: 1.1, curl: 0.5, lids: 0.6, front: [0.006, 0, -0.27, 0.05], back: [0, 0, 0.03, 0] }), groom: pose({ y: 0.36, pitch: 0.86, spine: -0.16, chest: 0.02, up: -0.78, curl: 0.3, wrap: 0.34, back: [0.03, 0, -0.1, 1.0] }),
  },
};
const NUMS = ['y', 'pitch', 'spine', 'chest', 'neck', 'head', 'roll', 'up', 'curl', 'wrap', 'ears', 'lids'] as const;
/** Move `a` a share of the way to `b`. */
export function toward(a: Pose, b: Pose, t: number) { for (const k of NUMS) a[k] += (b[k] - a[k]) * t; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) a.feet[i][j] += (b.feet[i][j] - a.feet[i][j]) * t; }
export const poseOf = (kind: Kind, act: Act): Pose => { const p = POSES[kind][act]; return { ...p, feet: p.feet.map(f => [...f] as Pose['feet'][0]) }; };

/** Motion on top of the pose. */
export interface Stir { /** 0..1 through a stride */ phase: number; speed: number; /** seconds, for breath and tail */ time: number; /** head turned left, and how far the body bends that way */ look: number; bend: number; /** 0..1 */ wag: number; blink: number }
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion(), q1 = q4(), q2 = q4(), a1 = v3(), a2 = v3(), d1 = v3(), d2 = v3(), hub = v3(), foot = v3(), heel = v3(), knee = v3(), way = v3(), off = v3(), one = v3().set(1, 1, 1), fat = v3(), base = new THREE.Matrix4(), lay = new THREE.Matrix4();
/** Metres one stride covers. */
export const stride = (kind: Kind, v: number) => (kind === 'cat' ? 0.3 + 0.17 * v : 0.46 + 0.27 * v);
/** Work out the skeleton: 24 matrices that take the resting body to where it is now, written to `out` from `from` on. Returns the lowest point of the toes, for tests. */
export function bones(kind: Kind, p: Pose, s: Stir, world: THREE.Matrix4, out: THREE.Matrix4[], from: number): number {
  const b = OF[kind], S = b.size, run = s.speed > (kind === 'cat' ? 2.2 : 3), trot = !run && s.speed > (kind === 'cat' ? 1.1 : 1.0), go = clamp(s.speed / 0.25), w = s.phase * Math.PI * 2, len = stride(kind, s.speed), duty = run ? 0.32 : trot ? 0.5 : 0.64;
  const at: THREE.Vector3[] = JOINT[kind], pos = PLACE, rot = TURN, breath = 1 + 0.018 * Math.sin(s.time * (kind === 'cat' ? 2.6 : 2.0) + from), flex = run ? 0.24 * Math.sin(w) * go : 0;
  // trunk
  const hop = run ? 0.03 * S * Math.sin(w + 0.9) : trot ? 0.008 * S * Math.sin(w * 2) : 0.003 * S * Math.sin(w * 2);
  pos[0].set(0, b.hips[1] * p.y + hop * go, b.hips[2]); rot[0].setFromAxisAngle(X, p.pitch + flex * 0.8); if (s.bend) rot[0].premultiply(q1.setFromAxisAngle(Y, -s.bend * 0.3));
  const link = (i: number, up: number, pitch: number, yaw: number) => { pos[i].copy(a1.copy(at[i]).sub(at[up]).applyQuaternion(rot[up])).add(pos[up]); rot[i].copy(rot[up]).multiply(q1.setFromAxisAngle(Y, yaw)).multiply(q2.setFromAxisAngle(X, pitch)); };
  link(1, 0, p.spine - flex, s.bend * 0.3); link(2, 1, p.chest - flex * 0.7, s.bend * 0.3); const sum = p.pitch + p.spine + p.chest;
  // the head turns about the upright, or somebody who sits would only tilt it
  const face = (i: number, yaw: number) => { rot[i].premultiply(q1.setFromAxisAngle(Y, yaw)); }; link(3, 2, p.neck + flex * 0.4, 0); face(3, s.look * 0.42); link(4, 3, p.head - sum - p.neck + (run ? 0 : 0.03 * Math.sin(w * 2) * go) + 0.008 * Math.sin(s.time * 1.1 + from), 0); face(4, s.look * 0.58);
  link(5, 4, p.ears, 0); link(6, 4, p.ears, 0); link(7, 4, 0, 0); rot[7].multiply(q1.setFromAxisAngle(X, -1.5 * Math.max(p.lids, s.blink)));
  // tail: lift is measured against the horizon, so that it lies on the ground when the rump does
  const sway = s.wag * 0.5 * Math.sin(s.time * 13) + (1 - s.wag) * (0.05 + 0.07 * go) * Math.sin(s.time * 1.3 + from);
  for (let i = 0; i < 4; i++) link(8 + i, i ? 7 + i : 0, i ? -p.curl : -p.up - p.pitch, (i ? p.wrap : p.wrap * 0.7) + sway * (i ? 0.7 : 1));
  // legs
  let low = 9; const order = run ? [0.55, 0.65, 0, 0.1] : trot ? [0, 0.5, 0.5, 0] : [0.75, 0.25, 0.5, 0];
  for (let l = 0; l < 4; l++) {
    const front = l < 2, side = l % 2 ? -1 : 1, i = (front ? B.front : B.back) + (l % 2) * 3, up = front ? 2 : 0, R0 = at[i], R1 = at[i + 1], R2 = at[i + 2], F = p.feet[l];
    hub.copy(R0).sub(at[up]).applyQuaternion(rot[up]).add(pos[up]); const t = (s.phase + order[l]) % 1, air = t > duty ? (t - duty) / (1 - duty) : 0, sw = air ? air * air * (3 - 2 * air) : 0, reach = len * Math.min(duty, 0.55), z = (air ? 0.5 - sw : t / duty - 0.5) * reach * go, lift = air ? Math.sin(air * Math.PI) * go : 0;
    const rest = TOE[kind][front ? 0 : 1], turn = F[3] + (front ? -1.1 : -0.75) * lift - (air ? 0 : 0.5 * go * Math.max(0, t / duty - 0.75) * 4 * (front ? 0.3 : 0.5));
    foot.set(side * (rest.x + F[0] - 0.007 * S * go), rest.y + F[1] + lift * (run ? 0.055 : front ? 0.035 : 0.026) * S, hub.z + (rest.z - R0.z) + F[2] + z); let drop = foot.y - rest.y;
    q1.setFromAxisAngle(X, turn); heel.copy(R2).sub(off.set(side * rest.x, rest.y, rest.z)).applyQuaternion(q1).add(foot);
    const A = a1.copy(R1).sub(R0).length(), C = a2.copy(R2).sub(R1).length(); d1.copy(heel).sub(hub); let L = d1.length(); d1.divideScalar(L); const most = (A + C) * 0.995; if (L > most) { drop -= heel.y; heel.copy(hub).addScaledVector(d1, most); drop += heel.y; L = most; } low = Math.min(low, drop);
    const ca = clamp((A * A + L * L - C * C) / (2 * A * L), -1, 1); way.set(0, 0, front ? 1 : -1); way.addScaledVector(d1, -way.dot(d1)).normalize(); if (!front && F[0] > 0) way.x += side * F[0] * 8 / S, way.normalize(); const bow = A * Math.sqrt(1 - ca * ca), floor = 0.035 * S; knee.copy(hub).addScaledVector(d1, A * ca).addScaledVector(way, bow);
    for (let n = 0; n < 8 && front && knee.y < floor && Math.abs(p.roll) < 0.5; n++) { way.y += 0.4; way.x += side * 0.12; way.addScaledVector(d1, -way.dot(d1)).normalize(); knee.copy(hub).addScaledVector(d1, A * ca).addScaledVector(way, bow); } // somebody lying down keeps the elbows above the ground
    pos[i].copy(hub); rot[i].setFromUnitVectors(d2.copy(R1).sub(R0).normalize(), off.copy(knee).sub(hub).normalize()); pos[i + 1].copy(knee); rot[i + 1].setFromUnitVectors(d2.copy(R2).sub(R1).normalize(), off.copy(heel).sub(knee).normalize()); pos[i + 2].copy(heel); rot[i + 2].copy(q1);
  }
  lay.identity(); if (Math.abs(p.roll) > 0.001) { const h = b.hips[1], r = Math.sin(Math.min(Math.PI / 2, Math.abs(p.roll))); lay.makeRotationZ(p.roll).multiply(base.makeTranslation(0, -h * r, 0)); lay.premultiply(base.makeTranslation(0, r * 0.045 * S, 0)); }
  lay.premultiply(world); for (let i = 0; i < BONES; i++) { const puff = i === 2 || i === 1 ? breath : 1; out[from + i].compose(pos[i], rot[i], puff === 1 ? one : fat.set(puff, puff, 1)).multiply(base.makeTranslation(-at[i].x, -at[i].y, -at[i].z)).premultiply(lay); }
  return low;
}
const PLACE = Array.from({ length: BONES }, v3), TURN = Array.from({ length: BONES }, q4);
const JOINT = Object.fromEntries((['cat', 'dog'] as const).map(kind => {
  const b = OF[kind], V = (p: V3, s = 1) => new THREE.Vector3(p[0] * s, p[1], p[2]), k = b.skull, e = b.ear.at, l: THREE.Vector3[] = [b.hips, b.spine, b.chest, b.neck, b.head].map(p => V(p));
  l.push(new THREE.Vector3(e[0], k[1] + e[1], k[2] - e[2]), new THREE.Vector3(-e[0], k[1] + e[1], k[2] - e[2]), new THREE.Vector3(0, k[1] + b.eye[1], k[2] - b.eye[2])); for (let i = 0; i < 4; i++) l.push(new THREE.Vector3(0, b.tail[1], b.tail[2] + i * b.link));
  for (const leg of [[b.sho, b.elb, b.wri], [b.hip, b.kne, b.hoc]]) for (const s of [1, -1]) for (const p of leg) l.push(V(p, s)); return [kind, l];
})) as Record<Kind, THREE.Vector3[]>;
const TOE = { cat: [CAT.toe, CAT.ped].map(p => new THREE.Vector3(...p)), dog: [DOG.toe, DOG.ped].map(p => new THREE.Vector3(...p)) };

/** `mark`: 0 one colour paling below, 1 tabby, 2 patches of all three, 3 white below and dark above, 4 the ridgeback of Phú Quốc: short brown hair, dark muzzle, and along the back a sword-shaped strip that grows the other way. */
export interface Coat { kind: Kind; mark: 0 | 1 | 2 | 3 | 4; base: number; dark: number; light: number; eye: number; nose: number }
const ready = new Map<Kind, Mesh>();
/** Sculpt one kind ahead of time, so that the page can draw a breath before the next; the next `Herd` uses it. */
export function prepare(kind: Kind, detail: number) { if (!ready.has(kind)) ready.set(kind, sculpt(kind, detail)); }
/** All of them in one draw. `mats` holds 24 matrices for each, in the order of `coats`. */
export class Herd {
  readonly mesh: THREE.SkinnedMesh; readonly mats: THREE.Matrix4[]; readonly triangles: number;
  constructor(coats: readonly Coat[], detail: number) {
    for (const c of coats) prepare(c.kind, detail); const all = coats.map(c => ready.get(c.kind)!), n = all.reduce((s, m) => s + m.pos.length / 3, 0), P = new Float32Array(n * 3), N = new Int8Array(n * 4), A = new Uint8Array(n * 4), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), I: number[] = []; let v = 0;
    all.forEach((m, a) => { const c = m.pos.length / 3; P.set(m.pos, v * 3); for (let i = 0; i < c; i++) { for (let k = 0; k < 3; k++) N[(v + i) * 4 + k] = Math.round(m.nor[i * 3 + k] * 127); A.set([m.surf[i * 4], a, m.surf[i * 4 + 2], m.surf[i * 4 + 3]], (v + i) * 4); let left = 255; for (let k = 3; k >= 0; k--) { const w = k ? Math.round(m.w[i * 4 + k] * 255) : left; left -= w; W[(v + i) * 4 + k] = w; J[(v + i) * 4 + k] = m.skin[i * 4 + k] + a * BONES; } } for (const i of m.idx) I.push(v + i); v += c; });
    ready.clear(); const g = new THREE.BufferGeometry(), set = (name: string, d: THREE.TypedArray, size: number, norm = false) => g.setAttribute(name, new THREE.BufferAttribute(d, size, norm)); set('position', P, 3); set('normal', N, 4, true); set('aSurf', A, 4); set('skinIndex', J, 4); set('skinWeight', W, 4, true); g.setIndex(I); this.triangles = I.length / 3;
    const list = Array.from({ length: coats.length * BONES }, () => { const o = new THREE.Bone(); o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; return o; }); this.mats = list.map(o => o.matrixWorld);
    this.mesh = new THREE.SkinnedMesh(g, fur(coats, detail > 0.6)); this.mesh.bindMode = THREE.DetachedBindMode; this.mesh.bind(new THREE.Skeleton(list, list.map(() => new THREE.Matrix4())), new THREE.Matrix4()); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.name = 'cats and dogs';
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.skeleton.dispose(); }
}
function fur(coats: readonly Coat[], rich: boolean): THREE.Material {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, envMapIntensity: 0.9 }), col = (k: 'base' | 'dark' | 'light' | 'eye' | 'nose') => ({ value: coats.map(c => new THREE.Color(c[k])) }), n = coats.length, e = (b: Build) => `vec3(${b.eye[0]}, ${(b.skull[1] + b.eye[1]).toFixed(4)}, ${(b.skull[2] - b.eye[2]).toFixed(4)})`, sk = (b: Build) => `vec3(0., ${b.skull[1]}, ${b.skull[2]})`;
  if (rich) m.defines = { ...m.defines, RICH: 1 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uBase: col('base'), uDark: col('dark'), uLight: col('light'), uEye: col('eye'), uNose: col('nose'), uMark: { value: coats.map(c => new THREE.Vector2(c.mark, c.kind === 'dog' ? 1 : 0)) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSurf; varying vec3 vRest; varying vec2 vS; flat varying ivec2 vZ;').replace('#include <common>', `#include <common>\nuniform vec2 uMark[${n}];`).replace('#include <begin_vertex>', `#include <begin_vertex>\nif (uMark[int(aSurf.y + .5)].x > 3.5) transformed.y += .009*smoothstep(.02, .004, abs(position.x))*step(.40, position.y)*smoothstep(-.17, -.12, position.z)*smoothstep(.2, .12, position.z);`).replace('#include <project_vertex>', '#include <project_vertex>\nvRest = position; vS = aSurf.zw / 255.; vZ = ivec2(aSurf.xy + .5);');
    let f = sh.fragmentShader; const swap = (a: string, b: string) => { if (!f.includes(a)) throw new Error('shader chunk missing: ' + a); f = f.replace(a, b); };
    swap('#include <common>', `#include <common>
uniform vec3 uBase[${n}], uDark[${n}], uLight[${n}], uEye[${n}], uNose[${n}]; uniform vec2 uMark[${n}]; varying vec3 vRest; varying vec2 vS; flat varying ivec2 vZ;
float hh(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
/** Strands lying from nose to tail, down the legs. */
float hair(vec3 P, float S){ vec3 q = P/S; float leg = smoothstep(.16, .12, q.y); vec3 a = mix(vec3(760., 760., 95.), vec3(760., 120., 760.), leg); float h = n3(q*a) + .5*n3(q*a*2.1 + 5.); return mix(h/1.5, .5, smoothstep(.0008, .0034, fwidth(q.y) + fwidth(q.z))); }
vec3 coat(vec3 P, out float R, out vec3 E){
  int a = vZ.y; bool dog = uMark[a].y > .5; float S = dog ? 1.8 : 1., mark = uMark[a].x; vec3 q = P/S, sk = dog ? ${sk(DOG)} : ${sk(CAT)}, eye = dog ? ${e(DOG)} : ${e(CAT)}, H = P - sk; H.z = -H.z; vec3 A = vec3(abs(P.x), P.y, P.z); R = .92; E = vec3(0.);
  if (vZ.x == ${Z.eye}) { vec3 d = A - eye; float r = length(d.xy)/(dog ? .0108 : .0112), w = fwidth(r) + .02, sl = dog ? r/.46 : length(vec2(d.x/.0021, d.y/.0082)), ws = fwidth(sl) + .02; vec3 c = uEye[a]*(1.25 - 55.*d.y*(dog ? .3 : 1.))*(.8 + .4*n3(vec3(normalize(d.xy + 1e-5)*7., 1.))); c *= mix(1., .12, smoothstep(.74, .9, r)); c = mix(c, vec3(.003), smoothstep(1. + ws, 1. - ws, sl)); R = .06; float gl = length(d.xy - vec2(-.0028, .0036))/.0022; E = vec3(.85)*smoothstep(1.2, .7, gl)*min(1., .000002/(fwidth(P.y)*fwidth(P.y) + 1e-9)); return c; }
  if (vZ.x == ${Z.whisker}) { R = .5; return vec3(.75); }
  float torso = smoothstep(.13, .19, q.y), head = smoothstep(-.056, -.04, H.z/S)*smoothstep(-.06, -.045, H.y/S), nz = n3(q*28.), big = n3(q*11. + 3.7), low = smoothstep(dog ? .205 : .205, dog ? .165 : .175, q.y + (nz - .5)*.02 + abs(q.x)*.25)*torso; vec3 base = uBase[a], c = base;
  float throat = smoothstep(-.115, -.05, H.y/S)*smoothstep(-.056, -.03, H.z/S); float face = head*smoothstep(dog ? .055 : .026, dog ? .085 : .038, H.z + (nz - .5)*.012), chin = throat*smoothstep(-.012*S, -.024*S, H.y + (nz - .5)*.01), paws = smoothstep(.055, .03, q.y + (big - .5)*.05);
  if (mark < .5) { c = mix(c, uDark[a], .55*smoothstep(dog ? .245 : .26, dog ? .275 : .285, q.y + (nz - .5)*.03)*(1. - head)); c = mix(c, uLight[a], max(max(low, chin*.8), paws*.7)); c = mix(c, uDark[a], dog ? face*.75*smoothstep(.10, .135, H.z) : 0.); }
  else if (mark < 1.5) { // tabby: bands round body, legs and tail, an M on the brow
    float wob = (big - .5)*1.6 + (nz - .5)*.7, side = sin(P.z*112. + abs(P.x)*26. + wob*2.6) - .25 - .5*smoothstep(.245, .20, P.y)*torso, leg = sin(P.y*175. + wob), tl = sin(P.z*115.), band = mix(leg, P.z > .185 && P.y > .2 ? tl : side, torso), spine = smoothstep(.016, .007, abs(P.x))*step(.27, P.y);
    float brow = sin(abs(P.x)*330. + 1.2)*smoothstep(.008, .022, H.y)*smoothstep(-.03, .0, H.z), cheek = sin((H.y + H.z*.5)*330.)*smoothstep(.022, .032, abs(P.x))*step(H.y, .008); band = mix(band, max(brow, cheek*.8), head); c = mix(c, uDark[a], mix(.5, .85, torso)*smoothstep(.05, .55, max(band, spine*(1. - head)))); c = mix(c, uLight[a], max(max(low, chin), max(face*smoothstep(.004, -.004, H.y), paws*.6)*.85)); }
  else if (mark < 2.5) { float p1 = n3(P*13. + vec3(2.1, 0., 7.)), p2 = n3(P*12. + vec3(9., 4., 1.)); c = uLight[a]; float over = smoothstep(.10, .19, P.y + (big - .5)*.12); c = mix(c, base, smoothstep(.50, .53, p1 + (nz - .5)*.06)*over); c = mix(c, uDark[a], smoothstep(.55, .58, p2 + (nz - .5)*.06)*over); float blaze = head*smoothstep(.016, .008, abs(P.x) + H.y*.25)*step(0., H.z); c = mix(c, uLight[a], max(max(blaze, chin), max(low, face*smoothstep(.0, -.008, H.y)))); }
  else if (mark > 3.5) { float back = smoothstep(-.165, -.15, P.z)*smoothstep(.2, .17, P.z)*step(.38, P.y), wide = mix(.021, .006, smoothstep(-.10, .18, P.z))*smoothstep(-.17, -.13, P.z), edge = abs(P.x) + (nz - .5)*.004, strip = back*smoothstep(wide + .002, wide - .002, edge)*(1. - head);
    c = mix(c, uLight[a], max(low*.7, chin*.3)); c = mix(c, uDark[a], .28*smoothstep(.235, .27, q.y + (nz - .5)*.03)*(1. - head)); c = mix(c, uDark[a], max(strip*(.72 + .28*sin(P.z*260. + abs(P.x)*300.)), face*.85*smoothstep(.07, .125, H.z))); c = mix(c, uLight[a], back*smoothstep(.004, .0, abs(edge - wide - .003))*.55*(1. - head)); }
  else { float chest = smoothstep(-.115, -.14, q.z + (nz - .5)*.02 + abs(q.x)*.5)*(1. - head)*smoothstep(.29, .25, q.y); c = mix(c, uLight[a], max(max(low, chest), max(max(chin, paws), face*smoothstep(.010, .0, H.y + (nz - .5)*.006)*(dog ? 1. : 1.)))); if (dog) { float br = smoothstep(.011, .007, length(vec2(abs(P.x) - .024, H.y - .030)))*step(.03, H.z); c = mix(c, uLight[a], br*.8); } }
  float h = hair(P, S); c *= .74 + .5*h; c *= .94 + .12*big;
  if (vZ.x == ${Z.ear}) { c = mix(c, vec3(.62, .36, .30)*(dog ? .55 : 1.), vS.y*.8); return c; }
  // rims of the eyes, nose, mouth
  if (vZ.x == ${Z.lid}) return mix(c, vec3(.018, .014, .012), smoothstep(.35, .8, vS.y));
  float er = length(A - eye)/(dog ? .0108 : .0112); if (H.z > 0.) c = mix(c, vec3(.018, .014, .012), smoothstep(1.34, 1.1, er)*.92);
  if (H.z > 0. && head > .5) { float w = fwidth(P.y) + fwidth(P.x) + 1e-5, ax = abs(P.x);
    if (dog) { float no = smoothstep(.1285, .1305, H.z)*smoothstep(-.027, -.0245, H.y); c = mix(c, uNose[a], no); R = mix(R, .32, no); c *= 1. - .85*no*smoothstep(.0028, .0014, length(vec2(ax - .0065, H.y + .0135)))*step(.13, H.z); float ml = -.0330 - .0035*smoothstep(.03, .115, H.z) + .004*sin(H.z*32.); c = mix(c, vec3(.03, .015, .012), smoothstep(.0011 + w, .0004, abs(H.y - ml))*step(.035, H.z)*.9); }
    else { float no = smoothstep(.0052, .0044, max(ax*1.05 + max(0., -.0065 - H.y)*.9, abs(H.y + .0065)*1.35))*step(.046, H.z); c = mix(c, uNose[a], no); R = mix(R, .42, no); float slit = smoothstep(.0007 + w*.5, .0002, ax)*step(H.y, -.0095)*step(-.0175, H.y), lip = smoothstep(.0008 + w*.6, .0003, abs(H.y + .0178 + .0045*sin(min(ax, .014)*224.*.5)))*step(ax, .0165); c = mix(c, vec3(.05, .022, .02), max(slit, lip)*step(.03, H.z)*.85); } }
  return c; }`);
    swap('#include <map_fragment>', 'float pR; vec3 pE; diffuseColor.rgb = coat(vRest, pR, pE);'); swap('#include <roughnessmap_fragment>', 'float roughnessFactor = pR;'); swap('#include <emissivemap_fragment>', 'totalEmissiveRadiance += pE;');
    swap('#include <normal_fragment_maps>', `#ifdef RICH
      if (vZ.x == 0 || vZ.x == 3) { float S = uMark[vZ.y].y > .5 ? 1.8 : 1.; vec3 px = dFdx(vRest), py = dFdy(vRest), sx = dFdx(vViewPosition), sy = dFdy(vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float h0 = hair(vRest, S), det = dot(sx, r1); vec2 dH = vec2(hair(vRest + px, S) - h0, hair(vRest + py, S) - h0)*.0008*S;
        vec3 g = sign(det)*(dH.x*r1 + dH.y*r2); normal = normalize(abs(det)*normal + clamp(length(g), 0., abs(det)*.8)*g/max(length(g), 1e-12)); }
    #endif`);
    // light catches in the tips of the fur where one looks along it
    swap('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (vZ.x == 0 || vZ.x == 3) { float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); reflectedLight.directDiffuse *= 1. + .8*rim; reflectedLight.indirectDiffuse *= 1. + .9*rim; }');
    swap('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vS.x; reflectedLight.directDiffuse *= mix(.55, 1., vS.x);'); sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'fur' + n + (rich ? 1 : 0); return m;
}
