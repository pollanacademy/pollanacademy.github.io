/** How a person moves. Everything is worked out each frame from speed, slope of time and the seat: no recorded clips. Game space: -z forward. */
import * as THREE from 'three';
import { COUNT, FINGERS, HIP_Y, J, MID, S, side, type Shape } from './rig.ts';
import { bell, clamp, curve, mix, ss } from './sculpt.ts';
import type { Emote, Motion } from './types.ts';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
const v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), q4 = Q(), e0 = new THREE.Euler(), m0 = new THREE.Matrix4();
const L1 = Math.hypot(0.005, 0.41, 0.008), L2 = Math.hypot(0.003, 0.395, 0.02), A1 = 0.285, A2 = 0.25, ANK = 0.1, BALL = 0.125, HEEL = 0.07;
/** Seconds for two steps, and metres the body travels over a planted foot, by speed. */
const CYCLE = curve([[0, 1.36], [0.6, 1.26], [1.4, 1.03], [2.0, 0.90], [2.6, 0.79], [3.5, 0.71], [5, 0.63], [7.5, 0.54]]), REACH = curve([[0, 0.14], [0.6, 0.48], [1.4, 0.845], [2.0, 0.96], [2.6, 0.90], [3.5, 0.84], [5, 0.85], [7.5, 0.87]]);
const PARENT = new Int8Array(COUNT);
{
  const P = PARENT; P[J.hips] = -1; P[J.spine] = J.hips; P[J.waist] = J.spine; P[J.chest] = J.waist; P[J.neck] = J.chest; P[J.head] = J.neck; for (const j of [J.eyeR, J.eyeL, J.lidR, J.lidL, J.lowR, J.lowL, J.hairA]) P[j] = J.head; P[J.hairB] = J.hairA;
  for (const s of [0, 1] as const) { const p = (k: number, of: number) => { P[side(s, k)] = of < MID ? of : side(s, of - MID); }, k = (n: number) => n + MID; p(S.clav, J.chest); p(S.sho, k(S.clav)); p(S.arm, k(S.clav)); p(S.elb, k(S.arm)); p(S.fore, k(S.arm)); p(S.twist, k(S.fore)); p(S.hand, k(S.fore)); for (let f = 0; f < 5; f++) for (let b = 0; b < 3; b++) p(S.finger + f * 3 + b, b ? k(S.finger + f * 3 + b - 1) : k(S.hand)); p(S.hip, J.hips); p(S.thigh, J.hips); p(S.knee, k(S.thigh)); p(S.shin, k(S.thigh)); p(S.foot, k(S.shin)); p(S.toe, k(S.foot)); }
}
const RELAX = [0.24, 0.24, 0.10, 0.10, 0.10, 0.08], FIST = [1.12, 1.38, 0.85, 0.62, 0.55, 0.55], CLOSE = [-0.125, -0.035, 0.050, 0.150]; // fingers, then thumb; how fingers lean together at rest
/** One stroke, 0 to 1. Arms: glide ahead, sweep apart, gather under the chin, shoot forward. Legs: straight, drawn up, thrown out, together. */
const SWIM = {
  swing: curve([[0, 2.86], [0.18, 2.80], [0.40, 2.0], [0.55, 1.15], [0.68, 1.25], [0.86, 2.55], [1, 2.86]]), away: curve([[0, 0.05], [0.18, 0.18], [0.40, 0.98], [0.55, 0.62], [0.68, 0.12], [0.86, 0.05], [1, 0.05]]),
  elbow: curve([[0, 0.06], [0.18, 0.10], [0.40, 0.55], [0.55, 1.75], [0.68, 2.05], [0.86, 0.55], [1, 0.06]]), turn: curve([[0, 0.5], [0.3, -0.3], [0.55, 0.5], [1, 0.5]]), head: curve([[0, 0], [0.3, 0.2], [0.55, 1], [0.75, 0.3], [1, 0]]),
  wide: curve([[0, 0.09], [0.48, 0.09], [0.70, 0.20], [0.82, 0.40], [0.93, 0.16], [1, 0.09]]), long: curve([[0, 0.79], [0.48, 0.78], [0.70, 0.47], [0.82, 0.60], [0.93, 0.76], [1, 0.79]]), back: curve([[0, 0.04], [0.48, 0.04], [0.70, 0.12], [0.82, 0.10], [1, 0.04]]), toe: curve([[0, 1.15], [0.48, 1.1], [0.70, 0.35], [0.82, 0.2], [0.94, 1.1], [1, 1.15]]),
};
class Spring { x = 0; v = 0; k: number; c: number; constructor(k: number, c: number) { this.k = k; this.c = c; } to(target: number, dt: number) { const n = dt > 0.02 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { this.v += ((target - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; } }
/** A foot on the ground stays where it is while the body passes over it. */
class Foot { x = 0; z = 0; y = 0; yaw = 0; pitch = 0; toe = 0; /** 0..1 through a step, -1 planted */ s = -1; fx = 0; fz = 0; fyaw = 0; readonly pos = V(); readonly rot = Q(); readonly knee = V(); }
class Arm { readonly u = V(); readonly f = V(); readonly w = V(); readonly hand = Q(); curl = 0.25; }
const ease = (t: number) => t * t * (3 - 2 * t);
/** Glass at the lips, piece on the board: 0..1. */
const drink = (t: number) => ss(0.15, 1.05, t) * (1 - ss(2.15, 3.05, t)), put = (t: number) => ss(0.1, 0.85, t) * (1 - ss(1.25, 2.05, t));
/** Hands in the slow exercise: down, in front, open, before the belly. Place, fingers, thumb side; x outward (the thumb inward), in the space of the chest. */
const SLOW = [[0.205, -0.345, -0.10, 0.05, -1, -0.15, 0.3, 0.05, -1], [0.165, 0.150, -0.440, 0, 0.10, -1, 1, 0, 0], [0.500, 0.130, -0.165, 0.9, 0.12, -0.35, 0.35, 0.1, -0.9], [0.150, -0.110, -0.300, -0.55, -0.25, -0.8, 0.8, 0, -0.6]];

/** These end by themselves after so many seconds; the others go on until they are stopped. */
const turns = (t: number) => Math.abs(Math.sin(t * 1.95));
const LASTS: Partial<Record<Emote, number>> = { wave: 3.2, cheer: 2.6, bow: 2.5, pet: 3.4, sip: 3.4, move: 2.3 }, ROUND = 8, BEAT = 0.52;
/** Joints of the legs, which keep their size. */ const LEG = Array.from({ length: COUNT }, (_, j) => ([0, 1] as const).some(s => [S.hip, S.thigh, S.knee, S.shin, S.foot, S.toe].some(k => side(s, k) === j)));
export class Mover {
  /** World-free joint positions and turns, in the space of the root. */
  readonly pos: THREE.Vector3[] = Array.from({ length: COUNT }, V); readonly rot: THREE.Quaternion[] = Array.from({ length: COUNT }, Q);
  gaze = 0; /** how loud they speak, 0 to 1 */ talk = 0; private speak = 0; /** what is worn changes how one sits */ bag = false; gown = false; /** hair that needs room under the roof of a car, m */ tall = 0; /** 0 young to 1 old: a round back, a head held forward */ years = 0; /** -1 slim to 1 full: arms hang further out */ girth = 0; /** of a child, against its body */ headSize = 1; /** size of all above the hips against the legs, and 0..1 how far that is given up in a seat made for the grown */ trunk = 1; grown = 0; /** how one stands with nothing to do: 0 arms at the sides, 1 hands behind the back, 2 and 3 a hand on the hip (right, left), 4 hands folded in front */ manner = 0; private ease = 0; private pole4 = V();
  /** Middle of a box held in both arms, and the grip and direction of a rod in the right hand. */
  readonly parcel = { pos: V(), rot: Q() }; readonly rod = { pos: V(), rot: Q() }; /** Where a carrying pole lies on the right shoulder. */ readonly yoke = { pos: V(), rot: Q() };
  private rest: THREE.Vector3[]; private step: THREE.Vector3[]; private out: Float32Array; private shape: Shape;
  private feet = [new Foot(), new Foot()]; private arms = [new Arm(), new Arm()]; private time: number; private phase = 0; private yaw = NaN; private speed = 0; private accel = 0; private spin = 0;
  private hang: NonNullable<Shape['hang']> = [0, 0, 0, 0, 0]; private weight = 0; private go = 0; private fly = 0; private box = 0; private pole = 0; private load = 0; private stand = 0; private look = 0; private wheel = 0; private crouch = new Spring(150, 17); private sway = new Spring(60, 6); private swing = new Spring(60, 6); private drop = 0; private dropV = 0; private vy = 0; private wasAir = false;
  private blink = 2; /** eyelids, 0 open to 1 shut */ lid = 0; private dart = 1; private eyeX = 0; private eyeY = 0; private ex = 0; private ey = 0;
  private seated = false; private shift = V(); private shiftYaw = 0; private lastHip = V(); private lastYaw = 0; private lastWorld = new THREE.Matrix4(); private fresh = true;
  private asked: Emote | null = null; private over = false; private act: Emote | null = null; private since = 0; private raise = 0; private above = false; private em = 0; private benched = false; private pole3 = V(); private readonly habit: number;
  /** What is being done now, null once it is over. */
  get emote(): Emote | null { return this.over ? null : this.asked; }
  /** How much of a phone is in the hand. */
  get phone() { return this.act === 'phone' ? this.em : 0; }
  // the pose being built
  private hip = V(); private qHip = Q(); private qChest = Q(); private qHead = Q(); private grip = [V(), V()]; private gripQ = [Q(), Q()];
  private uR: THREE.Vector3[]; private dT = [V(), V()]; private dS = [V(), V()]; private readonly fR = new THREE.Vector3(0, 0, -1);
  constructor(shape: Shape, out: Float32Array, seed = 0) { this.shape = shape; this.out = out; this.rest = []; this.step = []; this.uR = []; this.fit(shape); this.time = seed * 3.7; this.habit = seed % 3; for (const s of [0, 1]) this.home(s, true); }
  fit(shape: Shape) {
    this.shape = shape; const r = shape.rest; this.rest = Array.from({ length: COUNT }, (_, j) => new THREE.Vector3(r[j * 3], r[j * 3 + 1], -r[j * 3 + 2]));
    this.hang = shape.hang ?? [0, 0, 0, 0, 0]; this.step = this.rest.map((p, j) => PARENT[j] < 0 ? p.clone() : p.clone().sub(this.rest[PARENT[j]])); if (!shape.slim || shape.kid) this.step[J.head].z += 0.013; this.uR = [0, 1].map(s => this.rest[side(s as 0 | 1, S.fore)].clone().sub(this.rest[side(s as 0 | 1, S.arm)]).normalize());
    for (const s of [0, 1] as const) { this.dT[s].copy(this.step[side(s, S.shin)]).normalize(); this.dS[s].copy(this.step[side(s, S.foot)]).normalize(); }
  }
  private home(s: number, put = false) { const f = this.feet[s], m = s ? -1 : 1; v0.set(m * 0.094, 0, s ? -0.012 : 0.010); if (put) { f.x = v0.x; f.z = v0.z; f.yaw = -m * 0.13; f.s = -1; f.pitch = f.y = 0; } return v0; }

  update(dt: number, m: Motion, world: THREE.Matrix4) {
    dt = Math.min(dt, 0.05); this.time += dt; const w = world.elements, yaw = Math.atan2(w[8], w[10]), jump = this.seated !== !!m.seat;
    let turn = Number.isNaN(this.yaw) || jump ? 0 : yaw - this.yaw; if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2; if (Math.abs(turn) > 0.8) turn = 0; this.yaw = yaw;
    const sp = m.seat ? 0 : Math.hypot(m.speed, m.side), a = dt > 0 ? (m.speed - this.speed) / dt : 0; this.speed = m.speed; this.accel += (clamp(a, -14, 14) - this.accel) * (1 - Math.exp(-dt * 7)); this.spin += ((dt > 0 ? turn / dt : 0) - this.spin) * (1 - Math.exp(-dt * 8));
    const to = (x: number, t: number, r: number) => x + (t - x) * (1 - Math.exp(-dt * r));
    this.go = to(this.go, ss(0.12, 0.9, sp), 10); this.box = to(this.box, m.hold === 'parcel' && !m.seat ? 1 : 0, 9); this.pole = to(this.pole, m.hold === 'rod' && !m.seat ? 1 : 0, 9); this.load = to(this.load, m.hold === 'pole' && !m.seat ? 1 : 0, 9); this.look = to(this.look, clamp(this.gaze, -1.2, 1.2), 4.5); this.speak = to(this.speak, this.talk > 0.02 ? 0.45 + 0.55 * this.talk : 0, this.talk > 0.02 ? 5 : 2.2);
    this.ease = to(this.ease, this.manner && sp < 0.14 && !m.seat && !m.hold && m.air === null ? 1 : 0, sp > 0.14 ? 7 : 2.6);
    if (m.seat) this.seat(dt, m.seat, to); else this.walk(dt, m, sp, turn, to);
    // gestures
    const want = m.emote ?? null, bench = m.seat?.kind === 'bench', ride = !!m.seat && !(bench && m.seat.t > 0.97), stop = sp > 0.14 || m.air !== null || !!m.hold || !!m.seat && !bench; this.benched = bench;
    if (want !== this.asked) { this.asked = want; this.over = false; } if (want && (stop || this.act === want && this.since > (LASTS[want] ?? Infinity))) this.over = true;
    const live = want && !this.over && !ride ? want : null; if (live && this.act !== live && this.raise <= 0) { this.act = live; this.since = 0; this.above = !!m.tall; }
    this.raise = clamp(this.raise + (live && live === this.act ? dt / 0.34 : -dt / (stop || ride ? 0.18 : 0.45))); this.em = ease(this.raise); if (this.raise <= 0 && !live) this.act = null; if (this.act) { this.since += dt; this.gesture(this.act, this.since, this.em); }
    this.clutch = 0; if (m.climb && !m.seat) this.clamber(m.climb);
    this.wet = to(this.wet, m.swim && !m.seat ? 1 : 0, m.swim ? 5 : 8); if (this.wet > 0.004) this.swimming(dt, m, sp, to);
    this.settleBody(dt, m);
    // getting on or off moves the root, so carry the body over from where it was
    if (jump && !this.fresh) { v0.copy(this.lastHip).applyMatrix4(this.lastWorld); m0.copy(world).invert(); v0.applyMatrix4(m0); this.shift.copy(v0).sub(this.hip); if (this.shift.length() > 2.5) this.shift.set(0, 0, 0); let d = this.lastYaw - (yaw + this.bodyYaw()); d = Math.atan2(Math.sin(d), Math.cos(d)); this.shiftYaw = d; }
    this.seated = !!m.seat; const k = Math.exp(-dt * 8); this.shift.multiplyScalar(k); this.shiftYaw *= k; if (this.shift.lengthSq() < 1e-7) this.shift.set(0, 0, 0);
    this.lastHip.copy(this.hip).add(this.shift); this.lastYaw = yaw + this.bodyYaw() + this.shiftYaw; this.lastWorld.copy(world); this.fresh = false;
    this.write();
  }
  private bodyYaw() { v4.set(0, 0, -1).applyQuaternion(this.qHip); return Math.atan2(-v4.x, -v4.z); }

  // ---- on foot
  private walk(dt: number, m: Motion, sp: number, turn: number, to: (x: number, t: number, r: number) => number) {
    const air = m.air !== null, awry = sp > 0.01 ? 1 - Math.max(0, m.speed) / sp : 0, load = this.load, T = CYCLE(sp) * (1 - 0.34 * awry) * (1 - 0.16 * load), reach = REACH(sp) * (1 - 0.48 * awry) * (1 - 0.16 * load), duty = clamp(reach / Math.max(sp * T, 0.05), 0.15, 0.64), run = ss(2.4, 3.4, sp), dx = sp > 0.01 ? m.side / sp : 0, dz = sp > 0.01 ? -m.speed / sp : 0, moving = sp > 0.14, F = this.feet;
    if (this.seated) { for (const s of [0, 1]) this.home(s, true); this.crouch.x = this.crouch.v = 0; }
    this.fly = to(this.fly, air ? 1 : 0, air ? 11 : 22); if (air) this.vy = m.air!;
    if (this.wasAir && !air) { this.crouch.v = -clamp(-this.vy * 0.42, 0.3, 2.6); for (const f of F) { f.s = -1; f.y = 0; } }
    this.wasAir = air; const low = this.crouch.to(0, dt);
    const ct = Math.cos(-turn), st = Math.sin(-turn);
    // the ground slides under the body
    for (const f of F) { const move = f.s < 0 && !air; if (!move) continue; const x = f.x * ct + f.z * st, z = -f.x * st + f.z * ct; f.x = x - m.side * dt; f.z = z + m.speed * dt; f.yaw -= turn; }
    if (moving && !air) { if (this.go < 0.08 && F[0].s < 0 && F[1].s < 0 && Math.hypot(F[0].x, F[0].z) + Math.hypot(F[1].x, F[1].z) < 0.6) { const back = F[0].x * dx + F[0].z * dz < F[1].x * dx + F[1].z * dz ? 0 : 1; this.phase = duty - back * 0.5 + 1; } this.phase = (this.phase + dt / T) % 1; }
    for (let s = 0; s < 2; s++) {
      const f = F[s], sg = s ? -1 : 1, ph = (this.phase + s * 0.5) % 1, h = this.home(s), half = reach * mix(0.41, 0.33, run * (1 - awry));
      const wide = mix(1, 0.62, run) * (1 - 0.25 * this.go), tx = h.x * wide + (moving ? dx * half : 0), tz = h.z * (1 - this.go) + (moving ? dz * half : 0), ty = -sg * mix(0.13, 0.06, this.go) + (moving ? clamp(turn / Math.max(dt, 1e-3) * 0.08, -0.3, 0.3) - 0.45 * dx * Math.sign(m.speed + 0.01) * this.go : 0);
      if (air) { f.s = -1; f.x = to(f.x, h.x, 7); f.z = to(f.z, 0, 7); f.yaw = to(f.yaw, -sg * 0.1, 7); f.y = to(f.y, 0, 12); continue; }
      if (f.s < 0) { // planted: lift when its turn comes, or when it is left behind
        const off = Math.hypot(f.x - h.x, f.z - h.z), other = F[1 - s].s;
        if (moving ? ph > duty : other < 0 && (off > 0.075 || Math.abs(f.yaw - ty) > 0.42)) { f.s = 0; f.fx = f.x; f.fz = f.z; f.fyaw = f.yaw; }
        else { const p = moving ? ph / duty : 1, land = mix(-0.34, -0.04, run) * Math.max(0, -dz), up = mix(1.02, 1.08, run); f.pitch = moving ? land * (1 - ss(0, 0.17, p)) + up * ss(mix(0.50, 0.40, run), 1.06, p) ** 1.35 * (dz < 0 ? 1 : 0.55) * this.go : to(f.pitch, 0, 14); f.toe = Math.max(0, f.pitch); f.y = to(f.y, 0, 30); }
      }
      if (f.s >= 0) {
        const dur = moving ? (1 - duty) * T : 0.34, last = f.s; f.s = moving ? Math.max(f.s, ph > duty ? (ph - duty) / (1 - duty) : 1) : f.s + dt / dur; if (!moving && last > 0.9) f.s = 1;
        const t = Math.min(1, f.s), t2 = t * t, t3 = t2 * t, vx = -m.side * dur, vz = m.speed * dur, g = moving ? 1 : 0;
        f.x = (2 * t3 - 3 * t2 + 1) * f.fx + (t3 - 2 * t2 + t) * vx * g + (3 * t2 - 2 * t3) * tx + (t3 - t2) * vx * g; f.z = (2 * t3 - 3 * t2 + 1) * f.fz + (t3 - 2 * t2 + t) * vz * g + (3 * t2 - 2 * t3) * tz + (t3 - t2) * vz * g; f.yaw = mix(f.fyaw, ty, ease(t));
        const H = moving ? mix(0.045 + 0.022 * sp, Math.min(0.52, 0.10 + 0.068 * sp), run) : 0.05; f.y = H * Math.sin(Math.PI * t ** mix(0.72, 0.64, run)) ** 1.15;
        const off = (moving ? mix(1.02, 1.08, run) * (dz < 0 ? 1 : 0.55) * this.go : 0), land = moving ? mix(-0.34, -0.04, run) * Math.max(0, -dz) : 0; f.pitch = mix(off * (1 + run * 0.35 * Math.sin(Math.PI * Math.min(1, t * 1.6))), land, ss(0.05, mix(0.75, 0.95, run), t)); f.toe = Math.max(0, off) * ss(0.35, 0, t);
        if (f.s >= 1) { f.s = -1; f.y = 0; }
      }
    }
    // the trunk
    const c = Math.cos(this.phase * Math.PI * 2) * this.go * (1 - this.fly), s2 = Math.sin(this.phase * Math.PI * 2) * this.go * (1 - this.fly), fwd = -dz, t = this.time, idle = 1 - this.go, breath = Math.sin(t * 1.7), rest = Math.sin(t * 0.63) * 0.6 + Math.sin(t * 0.29 + 1) * 0.4;
    const stroll = ss(0.3, 1.3, sp), bob = Math.cos(4 * Math.PI * (this.phase - duty / 2)) * mix(0.021 * stroll, -0.036, run) * this.go * (1 + 0.9 * load), brake = clamp(-this.accel / 9) * this.go, box = this.box, busy = Math.max(box, this.pole * 0.4, load * 0.6), strafe = clamp(-dx * Math.sign(m.speed + 0.2), -1, 1) * this.go;
    // at rest the weight stands on one leg, for some seconds, then goes over to the other
    const W = this.weight = Math.tanh(2.6 * Math.sin(t * 0.36 + this.habit * 2.1)) * idle * (1 - this.fly) * (1 - load);
    this.hip.set(W * 0.030 + rest * 0.008 * idle + s2 * mix(0.027, 0.012, run), HIP_Y - 0.004 - 0.006 * Math.abs(W) - 0.022 * this.go * (1 - run) - 0.036 * run - 0.035 * brake + bob + low * 0.9, 0.01 * idle - clamp(this.accel * 0.007, -0.05, 0.06) + 0.012 * this.years);
    const lean = -(0.012 * idle + 0.030 * this.go * fwd + run * (0.030 + 0.0135 * sp) * fwd + clamp(this.accel * 0.013, -0.13, 0.12)) + box * 0.05 * (1 + run), old = this.years, bank = clamp(this.spin * sp * 0.020, -0.26, 0.26), duck = Math.min(0, low) * 1.7;
    this.hipTurn(c * mix(0.13, 0.19, run) * fwd + strafe * 0.62 + W * 0.05, lean * 0.55 + duck * 0.6 + this.fly * -0.08, W * 0.060 + s2 * mix(0.070, 0.050, run) + bank * 0.7);
    this.chestTurn(-c * mix(0.13, 0.24, run) * fwd * (1 - busy * 0.75) + strafe * 0.28 - W * 0.04, lean * 1.25 + duck * 0.9 + breath * 0.012 * (1 + 0.5 * run) + this.fly * -0.10 - 0.13 * old - 0.05 * load, 0.035 * load + rest * 0.012 * idle - W * 0.035 - s2 * mix(0.034, 0.028, run) + bank);
    const n1 = (Math.sin(t * 0.37 + 2) * Math.sin(t * 0.71) * 0.10 + 0.46 * Math.tanh(5 * Math.max(0, Math.sin(t * 0.47 + this.habit) - 0.62) * Math.sin(t * 0.21 + 1))) * idle, n2 = Math.sin(t * 0.53) * 0.035 * idle;
    this.headTurn(n1 * (1 - Math.min(1, Math.abs(this.look) * 2)) + clamp(this.spin * 0.10, -0.35, 0.35), lean * 0.30 + Math.cos(4 * Math.PI * (this.phase - duty / 2) - 0.6) * mix(0.012, 0.020, run) * this.go + n2 + duck * 0.25 - 0.05 * box * idle - 0.02 * old, bank * 0.5 + 0.05 * load);
    // legs on their way through the air
    for (let s = 0; s < 2; s++) {
      const f = F[s], sg = s ? -1 : 1, k = ss(2.6, -2.8, this.vy), ready = ss(-2.5, -5.5, this.vy); q0.setFromAxisAngle(Y, f.yaw); this.ankle(f, f.x, f.y, f.z, f.pitch, q0);
      if (this.fly > 0.004) { v1.set(sg * 0.095, (s ? mix(0.13, 0.16, k) : mix(0.36, 0.17, k)) - ready * 0.02, (s ? mix(0.34, 0.12, k) : mix(-0.10, -0.16, k))); f.pos.lerp(v1, this.fly); q1.setFromAxisAngle(X, -(s ? mix(0.95, 0.35, k) : mix(0.35, 0.22, k)) * (1 - ready * 0.5)); f.rot.slerp(q1, this.fly); f.toe *= 1 - this.fly; }
      f.knee.set(sg * 0.16, 0.05, -1).applyAxisAngle(Y, f.yaw * 0.6);
    }
    // the hips sink as far as the legs need; a foot takes the weight as it lands and gives it up as it rolls off
    let fall = 0; if (!air) for (let i = 0; i < 2; i++) { const f = F[i], ph = (this.phase + i * 0.5) % 1, w = f.s >= 0 ? ss(0.72, 1, f.s) : moving ? 1 - ss(0.62, 1, ph / duty) * this.go : 1, h = Math.hypot(f.pos.x - this.hip.x - (i ? -0.088 : 0.088), f.pos.z - this.hip.z), top = f.pos.y + Math.sqrt(Math.max(0.04, 0.803 ** 2 - h * h)); fall = Math.max(fall, (this.hip.y - top) * w); }
    { const R = 24, x = this.drop - Math.min(fall, 0.13), v = (this.dropV + R * x) * dt, k = Math.exp(-R * dt); this.dropV = (this.dropV - R * v) * k; this.drop = Math.max(0, this.drop - x + (x + v) * k); } this.hip.y -= this.drop * (1 - this.fly);
    // arms swing against the legs
    for (let s = 0; s < 2; s++) {
      // the arm follows the leg across a little late; it goes further back than forward, and the elbow gives
      const a = this.arms[s], sg = s ? -1 : 1, wave = Math.cos((this.phase - 0.035) * Math.PI * 2) * this.go * (1 - this.fly), late = Math.cos((this.phase - 0.10) * Math.PI * 2) * this.go * (1 - this.fly), k = s ? wave : -wave, kf = (s ? late : -late), size = mix(0.55, 1, Math.abs(fwd)) * fwd, fast = ss(3.4, 6.8, sp), sw = k * mix(0.10 + 0.24 * stroll, 0.46 + 0.30 * fast, run) * size - mix(0.05 * this.go, 0.20 + 0.04 * fast, run) * fwd, calm = 1 - Math.min(1, Math.max(box, this.pole * 0.4, load * (s ? 0.25 : 1)) + this.pole * (s ? 0 : 1));
      const up = this.fly * mix(0.75, 0.45, ss(2, -4, this.vy)); this.reach(s, sw * calm + run * 0.02 + (s ? 0.05 : 0) * idle + up * 0.35 + breath * 0.006, 0.13 + this.hang[1] * (1 - run * this.go) + 0.05 * Math.max(0, this.girth) + 0.11 * run * this.go + up * 0.75 - low * 0.8 + 0.02 * breath * idle + 0.03 * Math.max(0, -sg * W), mix(0.24 + this.hang[2] + 0.05 * idle + 0.08 * Math.max(0, sg * W), mix(0.27 + 0.16 * kf * size, 1.62 + 0.26 * kf * size, run), this.go) + up * 0.45, mix(mix(0.35, 0.42 + 0.12 * k * size, this.go), 0.20 + 0.26 * k * size, run));
      a.curl = mix(0.28 + this.hang[4], 0.58, run * this.go);
    }
  }
  /** Puts something on the face, its origin between the eyes. */
  eyes(o: THREE.Object3D) { o.position.addVectors(this.pos[J.eyeR], this.pos[J.eyeL]).multiplyScalar(0.5); o.quaternion.copy(this.rot[J.head]); }
  private wet = 0; private flat = 0; private down = 0; private kick = 0; private readonly keep = [new Arm(), new Arm()];
  /** Upright and treading water, or stretched out: the arms sweep apart and gather, the legs draw up and close again. */
  private swimming(dt: number, m: Motion, sp: number, to: (x: number, t: number, r: number) => number) {
    const k = this.wet, t = this.time; this.flat = to(this.flat, ss(0.18, 0.75, sp), 3.2); this.down = to(this.down, m.swim === 'under' ? 1 : 0, 3); const F = this.flat, D = this.down, lie = Math.max(F, D * 0.72);
    this.kick = (this.kick + dt * mix(0.45, 0.42 + 0.20 * sp, F)) % 1; const u = this.kick, surge = Math.sin((u - 0.05) * Math.PI * 2), breath = SWIM.head(u) * F * (1 - D), bob = 0.022 * Math.sin(t * 1.9) + 0.012 * Math.sin(t * 3.1 + 1), roll = 0.03 * Math.sin(t * 1.1);
    v0.set(0.012 * Math.sin(t * 1.3), mix(HIP_Y, 1.13 + 0.09 * D, lie) + bob * (1 - 0.4 * F) + 0.02 * surge * F, -0.03 * surge * F); this.hip.lerp(v0, k);
    this.qHip.slerp(q0.setFromEuler(e0.set(-(0.10 + lie * mix(1.18, 1.36, D)) - 0.05 * breath, 0.04 * Math.sin(t * 1.3) * (1 - F), roll, 'YXZ')), k);
    this.qChest.slerp(q0.setFromEuler(e0.set(-(0.14 + lie * mix(1.02, 1.36, D)) + 0.20 * breath, -0.05 * Math.sin(t * 1.3) * (1 - F), roll, 'YXZ')), k);
    this.qHead.slerp(q0.setFromEuler(e0.set(mix(-0.02, mix(-0.10, -0.92, D), lie) + 0.16 * breath, clamp(this.look, -0.9, 0.9) * (1 - 0.5 * F), roll * 0.5, 'YXZ')), k);
    for (const s of [0, 1]) {
      const a = this.arms[s], old = this.keep[s], sg = s ? -1 : 1, w = Math.sin(t * 3.3 + 0.3 * s); old.u.copy(a.u); old.f.copy(a.f); old.w.copy(a.w); old.hand.copy(a.hand); const c0 = a.curl;
      this.reach(s, mix(0.62 + 0.16 * Math.cos(t * 3.3), SWIM.swing(u), F), mix(0.62 + 0.26 * w, SWIM.away(u), F), mix(0.62 - 0.14 * w, SWIM.elbow(u), F), mix(0.9 + 0.5 * w, SWIM.turn(u), F));
      a.u.lerpVectors(old.u, a.u, k).normalize(); a.f.lerpVectors(old.f, a.f, k).normalize(); a.w.lerpVectors(old.w, a.w, k).normalize(); a.hand.slerpQuaternions(old.hand, q3.copy(a.hand), k); a.curl = mix(c0, 0.10, k);
      // the legs hang from the hips: round and round when treading, drawn up, out and together when swimming
      const f = this.feet[s], g = t * 4.4 + s * Math.PI, was = this.pole3.copy(f.pos), turn = q2.copy(f.rot), x = mix(0.17 + 0.09 * Math.sin(g), SWIM.wide(u), F), l = mix(0.655 + 0.045 * Math.cos(g), SWIM.long(u), F), z = mix(-0.10 + 0.13 * Math.cos(g), SWIM.back(u), F), tip = mix(0.75, SWIM.toe(u), F);
      v0.set(sg * x, -l, z).applyQuaternion(this.qHip).add(this.hip); f.s = -1; f.x = sg * 0.094; f.z = 0; f.y = 0; f.yaw = 0; f.pitch = 0; f.pos.lerpVectors(was, v0, k); q1.setFromEuler(e0.set(-tip, -sg * 0.35 * (1 - F), 0, 'YXZ')).premultiply(this.qHip); f.rot.slerpQuaternions(turn, q1, k); f.toe = 0.25 * k; f.knee.lerp(v1.set(sg * 0.55, 0.05, -1).applyQuaternion(this.qHip), k);
    }
  }
  /** How firmly the hands hold the ledge, and where it is. */ private clutch = 0; private ledge = V(); private single = false;
  /** Hands on the edge, the body up after them bent over it, one foot on top and then the other. */
  private clamber(c: NonNullable<Motion['climb']>) {
    const { t, kind } = c, vault = kind === 'vault', k = ss(0, 0.10, t) * (1 - ss(0.86, 1, t)), hump = (a: number, b: number, d: number) => ss(a, b, t) * (1 - ss(b, d, t)); this.single = vault; this.ledge.set(0, c.edge + 0.035, -(c.ahead + 0.09));
    this.clutch = vault ? ss(0.04, 0.20, t) * (1 - ss(0.52, 0.72, t)) : ss(0.02, 0.15, t) * (1 - (kind === 'up' ? ss(0.70, 0.86, t) : ss(0.74, 0.90, t)));
    const bend = vault ? hump(0.05, 0.42, 0.95) : hump(0.30, 0.62, 0.98), low = vault ? 0.10 * hump(0, 0.12, 0.3) : (kind === 'up' ? 0.30 : 0.22) * hump(0.42, 0.68, 1), hang = vault ? 0 : ss(0.08, 0.2, t) * (1 - ss(0.35, 0.55, t));
    this.hip.y -= low * k; this.hip.z += (0.06 * bend - 0.03 * hang) * k; if (vault) this.hip.x += 0.10 * bend * k;
    this.qHip.multiply(q0.setFromEuler(e0.set(-(vault ? 0.30 : 0.42) * bend * k, 0, vault ? -0.34 * bend * k : 0, 'YXZ'))); this.qChest.multiply(q0.setFromEuler(e0.set((0.08 * hang - (vault ? 0.38 : 0.66) * bend) * k, vault ? 0.20 * bend * k : 0, vault ? -0.16 * bend * k : 0, 'YXZ'))); this.qHead.multiply(q0.setFromEuler(e0.set((0.34 * hang - 0.10 * bend) * k, 0, 0, 'YXZ')));
    for (const s of [0, 1]) {
      const f = this.feet[s], sg = s ? -1 : 1, was = this.pole3.copy(f.pos), turn = q2.copy(f.rot); let x = sg * 0.10, y: number, z: number, tip: number;
      if (vault) { const tuck = hump(0.06, 0.45, 0.92); x = sg * 0.09 + 0.20 * tuck; y = 0.06 + (s ? 0.40 : 0.50) * tuck; z = (s ? 0.22 : -0.16) * tuck - 0.05; tip = 0.7 * tuck; }
      else { // the toes push off the wall in turn, then the right foot goes up on the edge and the left one follows
        const push = Math.sin(t * 26 + s * Math.PI), on = s ? ss(0.60, 0.84, t) : ss(0.44, 0.64, t), high = Math.max(c.edge, 0) * (s ? hump(0.55, 0.72, 0.9) : 1); y = mix(0.10 + 0.13 * (0.5 + 0.5 * push) * ss(0.12, 0.25, t) * (c.edge > 0.5 ? 1 : 0.4), high + 0.04 + 0.10 * Math.sin(Math.PI * on), on); z = mix(-Math.max(0.02, c.ahead - 0.20), s ? 0.06 : -Math.max(0.10, Math.min(0.42, c.ahead + 0.16)), on); tip = mix(0.75, 0, on);
        if (kind === 'over') { const swing = hump(0.50, 0.70, 0.95); y = mix(y, 0.40 - 0.10 * s, swing); z = mix(z, -0.12 - 0.12 * s, swing); }
      }
      f.s = -1; f.x = x; f.z = z; f.y = 0; f.yaw = 0; f.pitch = 0; this.ankle(f, x, y, z, tip, q3.identity()); f.pos.lerpVectors(was, f.pos, k); f.rot.slerpQuaternions(turn, q4.copy(f.rot), k); f.toe = tip * 0.5 * k; f.knee.set(sg * 0.22, 0.25, -1);
    }
  }
  /** What the trunk and the legs do in a gesture. The arms follow in `hands`. */
  private gesture(e: Emote, t: number, k: number) {
    const F = this.feet, legs = !this.benched, lean = (yaw: number, pitch: number, roll: number, hip = 0.4) => { if (legs) this.qHip.multiply(q0.setFromEuler(e0.set(pitch * hip * k, yaw * hip * k, roll * hip * k, 'YXZ'))); this.qChest.multiply(q0.setFromEuler(e0.set(pitch * k, yaw * k, roll * k, 'YXZ'))); }, nod = (yaw: number, pitch: number, roll: number) => this.qHead.multiply(q0.setFromEuler(e0.set(pitch * k, yaw * k, roll * k, 'YXZ')));
    if (e === 'write') nod(0.02, -0.34, 0); else if (e === 'radio') nod(0.26, -0.16, 0.10); else if (e === 'direct') nod(0.22 * Math.sin(t * 0.8), 0, 0); else if (e === 'halt' || e === 'usher' || e === 'point' || e === 'salute' || e === 'measure') lean(0, 0, 0);
    else if (e === 'wave') { const w = Math.sin(t * 8.5); lean(-0.10, 0.02, 0.05 + 0.015 * w); nod(0.04, 0.03, -0.10 + 0.02 * w); if (legs) this.hip.x -= 0.022 * k; }
    else if (e === 'think') { lean(0.10, -0.05 + 0.01 * Math.sin(t * 1.1), 0.02); nod(0.18 + 0.16 * Math.sin(t * 0.55), 0.10 + 0.05 * Math.sin(t * 0.8), 0.07); if (legs) this.hip.x += 0.026 * k; }
    else if (e === 'phone') { lean(0, -0.07, 0); nod(-0.08 + 0.03 * Math.sin(t * 0.4), -0.40 + 0.03 * Math.sin(t * 0.7), 0.03); if (legs) this.hip.x -= 0.020 * k; }
    else if (e === 'bow') { const b = ss(0.30, 0.95, t) * (1 - ss(1.45, 2.25, t)) * k; if (legs) { this.hip.z += 0.075 * b; this.hip.y -= 0.012 * b; } this.qHip.multiply(q0.setFromAxisAngle(X, legs ? -0.32 * b : 0)); this.qChest.multiply(q0.setFromAxisAngle(X, -(legs ? 0.62 : 0.34) * b)); this.qHead.multiply(q0.setFromAxisAngle(X, -0.72 * b)); }
    else if (e === 'pet') { // down between the feet, the right one behind on its toes
      const b = this.low(t) * k; if (legs) { this.hip.y -= 0.46 * b; this.hip.z += 0.05 * b; for (const s of [0, 1]) { const f = F[s], sg = s ? -1 : 1, h = this.home(s), x = mix(h.x, sg * 0.115, b), z = mix(h.z, s ? -0.17 : 0.24, b); f.s = -1; f.y = 0; f.x = mix(f.x, x, k); f.z = mix(f.z, z, k); f.pitch = s ? 0 : 0.95 * b; f.toe = f.pitch; this.ankle(f, f.x, 0.05 * Math.sin(Math.PI * b), f.z, f.pitch, q0.setFromAxisAngle(Y, f.yaw)); f.knee.set(sg * mix(0.16, 0.24, b), s ? 0.25 * b : -0.15 * b, -1); } }
      const w = Math.sin(t * 3.4) * b; this.qHip.multiply(q0.setFromAxisAngle(X, legs ? -0.20 * b : 0)); this.qChest.multiply(q0.setFromEuler(e0.set(-0.46 * b, 0.16 * b + 0.02 * w, 0, 'YXZ'))); this.qHead.multiply(q0.setFromEuler(e0.set(-0.34 * b, 0, 0.09 * b, 'YXZ')));
    }
    else if (e === 'cheer') {
      const u = t / 0.56, n = Math.floor(u), f = u - n, hop = legs && n >= 1 && n < 4 ? Math.max(0, Math.sin(Math.PI * clamp((f - 0.24) / 0.70))) * 0.105 : 0, dip = legs && u < 4.4 ? 0.055 * Math.sin(Math.PI * clamp((f - 0.70) / 0.52 + (f < 0.24 ? 1.92 : 0))) : 0;
      lean(0, 0.09 - dip * 2.2, 0.03 * Math.sin(t * 5)); nod(0, 0.16 + dip, 0); this.hip.y += (hop - dip) * k; if (hop > 0) for (const f of F) { f.pos.y += (hop + 0.012) * k; f.pos.z += 0.03 * hop / 0.1 * k; f.rot.multiply(q0.setFromAxisAngle(X, -0.5 * (hop / 0.105) * k)); f.toe *= 1 - k; }
    } else if (e === 'sip') { const u = drink(t); lean(0, -0.03 * u, 0); nod(0, 0.11 * u, -0.02 * u); }
    else if (e === 'move') { const u = put(t); lean(0.06 * u, -0.20 * u, 0, 0); nod(0, -0.24 - 0.04 * Math.sin(t * 2), 0); }
    else if (e === 'sort') { const u = turns(t); lean(0.20 * Math.sin(t * 0.9), -0.24 - 0.05 * u, 0.03 * Math.sin(t * 0.9), 0.55); nod(0.16 * Math.sin(t * 0.9), -0.20, 0); if (legs) this.hip.z += 0.03 * k; }
    else if (e === 'wipe') { lean(0.12 * Math.sin(t * 1.3), -0.24, 0, 0.55); nod(0.10 * Math.sin(t * 1.3), -0.18, 0); if (legs) this.hip.z += 0.03 * k; }
    else if (e === 'call') { lean(0.05 * Math.sin(t * 1.2), 0.05, 0); nod(0.20 * Math.sin(t * 0.9), 0.10, 0.03); }
    else if (e === 'exercise') { // knees give as the hands come down
      const u = t % ROUND / ROUND, sink = ss(0.52, 0.80, u) * (1 - ss(0.86, 1, u)), open = ss(0.30, 0.46, u) * (1 - ss(0.52, 0.72, u));
      if (legs) { this.hip.y -= (0.014 + 0.105 * sink) * k; this.hip.z += 0.035 * sink * k; for (const s of [0, 1]) { const f = F[s], sg = s ? -1 : 1; f.s = -1; f.y = 0; f.x = mix(f.x, sg * 0.165, k); f.z = mix(f.z, 0.005, k); f.yaw = mix(f.yaw, -sg * 0.16, k); f.pitch = f.toe = 0; this.ankle(f, f.x, 0.03 * Math.sin(Math.PI * k), f.z, 0, q0.setFromAxisAngle(Y, f.yaw)); f.knee.set(sg * 0.24, 0.05, -1); } }
      lean(0, 0.05 * open - 0.09 * sink, 0); nod(0, 0.07 * open - 0.06 * sink, 0);
    } else { // a step to the side, a touch, and back
      const b = t / BEAT, u = b % 4, far = 0.115, c = -far * Math.cos(Math.PI * (u - 0.15) / 2), bounce = Math.cos(b * Math.PI * 2), sway = Math.sin(Math.PI * (u - 0.15) / 2);
      if (legs) {
        this.hip.x += c * k; this.hip.y -= (0.040 + 0.016 * bounce) * k;
        for (const s of [0, 1]) { const f = F[s], sg = s ? -1 : 1, from = s ? 1 : 3, g = s ? 2 : 0, out = far + 0.105, inn = -far + 0.105 + 0.03; // out on beats 0 and 2, in on 3 and 1
          const go = ease(clamp(u - g)), back = ease(clamp(u - from)), at = s ? (u < 1 ? out : u < 2 ? mix(out, inn, back) : mix(inn, out, go)) : (u < 3 ? mix(inn, out, go) : mix(out, inn, back)), up = Math.sin(Math.PI * clamp(u - g)) + Math.sin(Math.PI * clamp(u - from)) * 0.8, touch = s ? ss(1.6, 1.95, u) * (1 - ss(2, 2.2, u)) : ss(3.6, 3.95, u) + 1 - ss(0, 0.2, u);
          f.s = -1; f.y = 0; f.x = mix(f.x, sg * at, k); f.z = mix(f.z, sg * -0.012, k); f.yaw = mix(f.yaw, -sg * 0.20, k); f.pitch = 0.45 * touch * k; f.toe = f.pitch; q0.setFromAxisAngle(Y, f.yaw); this.ankle(f, f.x, 0.042 * up * k, f.z, f.pitch, q0); f.knee.set(sg * 0.22, 0.05, -1); }
      }
      lean(0.16 * sway, -0.04 - 0.025 * bounce, -0.10 * sway, 0.7); this.qHip.multiply(q0.setFromAxisAngle(v0.set(0, 0, 1), legs ? 0.10 * sway * k : 0)); nod(0.10 * sway, -0.03 + 0.05 * bounce, 0.09 * sway);
    }
  }
  /** Where the hands rest, as `hands` does it. */
  private stance(s: number, a: Arm): boolean {
    const sg = s ? -1 : 1, n = this.manner, k = this.ease, b = 0.004 * Math.sin(this.time * 1.7), g = Math.max(0, this.girth);
    if (n === 1) { v0.set(sg * 0.050, s ? -0.262 : -0.232, 0.142 + 0.02 * g + (s ? 0 : 0.018)); v1.set(-sg * 0.88, -0.42, 0.08); v2.set(-sg * 0.42, 0.88, 0.1); this.pole4.set(sg * 0.9, -0.5, 0.6); a.curl = mix(a.curl, 0.42, k); return true; }
    if (n === 4) { v0.set(sg * 0.066, (s ? -0.246 : -0.226) + b, -0.158 - 0.045 * g - (s ? 0 : 0.016)); v1.set(-sg * 0.88, -0.40, -0.06); v2.set(-sg * 0.40, 0.88, -0.08); this.pole4.set(sg * 0.9, -0.7, 0.5); a.curl = mix(a.curl, 0.34, k); return true; }
    if (n === 2 && !s || n === 3 && s) { v0.set(sg * (0.196 + 0.02 * g), -0.205 + b, 0.010); v1.set(-sg * 0.25, -0.50, -0.82); v2.set(0, 0.85, -0.52); this.pole4.set(sg * 1, -0.1, 0.55); a.curl = mix(a.curl, 0.30, k); return true; }
    return false;
  }
  /** How far down one is while petting. */
  private low(t: number) { return ss(0, 0.7, t) * (1 - ss(2.65, 3.35, t)); }
  /** Where the hands go in a gesture, in the space of the chest: into `v0`, `v1` (fingers) and `v2` (thumb side). False when this arm has no part in it. */
  private hands(e: Emote, t: number, s: number, a: Arm): boolean {
    const sg = s ? -1 : 1, k = this.em, pole = this.pole3.set(sg * 0.45, -1, 0.35);
    if (e === 'halt') { if (!s) { v0.set(0.235, 0.400, -0.300); v1.set(-0.05, 0.42, -0.90); v2.set(-0.05, 0.90, 0.42); pole.set(0.9, -0.8, 0.1); a.curl = mix(a.curl, 0.95, k); } else { v0.set(-0.190, 0.085, -0.430); v1.set(0.02, 1, -0.16); v2.set(1, -0.02, -0.05); pole.set(-0.7, -1, 0.1); a.curl = mix(a.curl, 0.04, k); } return true; }
    if (e === 'direct') { const w = 0.5 - 0.5 * Math.cos(Math.max(0, t - 0.5) * 2.6); if (!s) { v0.set(0.660, 0.125, -0.080); v1.set(0.80, -0.48, -0.34); v2.set(0.52, 0.85, 0); pole.set(0.1, -1, 0.4); a.curl = mix(a.curl, 0.95, k); } else { v0.set(mix(-0.440, -0.030, w), mix(0.110, 0.060, w), mix(-0.340, -0.300, w)); v1.set(mix(-0.72, 0.92, w), 0.12, mix(-0.62, -0.30, w)); v2.set(0.05, 1, 0.1); pole.set(-0.8, -0.7, 0.3); a.curl = mix(a.curl, 0.08, k); } return true; }
    if (e === 'usher') { if (s) return false; const w = 0.5 - 0.5 * Math.cos(t * 3.1); v0.set(mix(0.500, 0.100, w), mix(0.030, 0.090, w), mix(-0.330, -0.360, w)); v1.set(mix(0.55, -0.50, w), 0.10, -0.80); v2.set(mix(0.45, -0.50, w), 0.86, -0.10); pole.set(0.8, -0.8, 0.3); a.curl = mix(a.curl, 0.95, k); return true; }
    if (e === 'point') { if (s) return false; v0.set(0.130, 0.120, -0.590); v1.set(-0.05, -0.62, -0.78); v2.set(0, 0.78, -0.62); pole.set(0.5, -1, 0); a.curl = mix(a.curl, 0.95, k); return true; }
    if (e === 'salute') { if (s) { v0.set(-0.255, -0.440, 0.010); v1.set(0.05, -1, -0.03); v2.set(0.05, 0, -1); pole.set(-0.5, 0, 1); a.curl = mix(a.curl, 0.15, k); return true; } v0.set(0.172, 0.318, -0.118); v1.set(-0.76, 0.62, -0.16); v2.set(-0.48, -0.47, 0.62); pole.set(1, 0.05, 0.1); a.curl = mix(a.curl, 0.02, k); return true; }
    if (e === 'write') { const w = Math.sin(t * 9) * 0.006, r = (t * 0.022) % 0.05; if (!s) { v0.set(0.075 + r + w, -0.055 + 0.4 * w, -0.300); v1.set(-0.62, -0.42, -0.62); v2.set(-0.35, 0.90, -0.12); pole.set(0.9, -1, 0.3); a.curl = mix(a.curl, 0.62, k); } else { v0.set(-0.050, -0.130, -0.300); v1.set(0.62, 0.16, -0.76); v2.set(-0.72, 0.42, -0.50); pole.set(-0.9, -1, 0.4); a.curl = mix(a.curl, 0.34, k); } return true; }
    if (e === 'radio') { if (!s) return false; v0.set(-0.125, 0.075, -0.205); v1.set(0.30, 0.94, 0.12); v2.set(-0.92, 0.30, -0.20); pole.set(-0.7, -1, 0.1); a.curl = mix(a.curl, 0.55, k); return true; }
    if (e === 'measure') { if (!s) { v0.set(0.085, 0.115, -0.400); v1.set(0, 0.02, -1); v2.set(0, 1, 0.02); pole.set(0.8, -1, 0.2); a.curl = mix(a.curl, 0.85, k); } else { v0.set(0.020, 0.040, -0.390); v1.set(0.62, 0.35, -0.70); v2.set(-0.35, 0.90, 0.10); pole.set(-0.7, -1, 0.2); a.curl = mix(a.curl, 0.45, k); } return true; }
    if (e === 'wave') { if (s) return false; const w = Math.sin(t * 8.5); v0.set(0.300 + 0.062 * w, 0.405 - 0.012 * w * w, -0.150); v1.set(0.05 + 0.42 * w, 1, -0.12); v2.set(-1, 0.05 + 0.42 * w, -0.10); pole.set(0.7, -1, 0.10); a.curl = mix(a.curl, 0.10, k); return true; }
    if (e === 'cheer') { const w = Math.sin(t * 11.2 + s * 0.5); v0.set(sg * (0.265 + 0.012 * w), 0.520 + 0.045 * w, -0.05); v1.set(sg * 0.10, 1, -0.08); v2.set(-sg, 0.1, -0.15); pole.set(sg * 1, -0.25, -0.35); a.curl = mix(a.curl, 1, k); return true; }
    if (e === 'bow') { v0.set(sg * 0.082, s ? -0.262 : -0.232, s ? -0.150 : -0.172); v1.set(-sg * 0.86, -0.42, -0.16); v2.set(-sg * 0.35, 0.75, -0.35); pole.set(sg * 0.8, -0.6, 0.5); a.curl = mix(a.curl, 0.16, k); return true; }
    if (e === 'pet') { const w = Math.sin(t * 3.4), b = this.low(t); if (b < 0.02) return false; if (s) { v0.set(-0.13, -0.26, -0.27); v1.set(0.30, -0.45, -0.85); v2.set(0.75, 0.55, 0); pole.set(-1, -0.4, 0.3); a.curl = mix(a.curl, 0.35, k); } else { const up = this.above ? 1 : 0; v0.set(0.10 - 0.03 * up, mix(-0.32, -0.12 + 0.345 * up, b) + 0.012 * w, mix(-0.10, -0.50 + 0.05 * up, b) + 0.045 * w); v1.set(-0.12, -0.42 + 0.25 * up - 0.16 * w, -0.9); v2.set(-0.95, 0.25, 0); pole.set(0.7, -0.8, 0.4); a.curl = mix(a.curl, 0.14, k); } return true; }
    if (e === 'sip') { if (s) return false; const u = drink(t); v0.set(mix(0.15, 0.092, u), mix(-0.17, 0.232, u), mix(-0.30, -0.232, u)); v1.set(-0.62, mix(0.10, 0.62, u), mix(-0.85, -0.10, u)); v2.set(mix(0.05, 0.30, u), 0.95, mix(-0.05, 0.30, u)); pole.set(0.5, -1, 0); a.curl = mix(a.curl, 0.60, k); return true; }
    if (e === 'move') { if (s) return false; const u = put(t), dab = bell(t - 1.05, 0.16); v0.set(mix(0.13, 0.045, u), mix(-0.26, -0.150, u) + 0.05 * Math.sin(Math.PI * u) - 0.030 * dab, mix(-0.24, -0.465, u)); v1.set(-0.10, mix(-0.25, -0.62, u), -0.9); v2.set(-0.92, 0.25, 0.10); pole.set(0.7, -0.8, 0.4); a.curl = mix(a.curl, mix(0.35, 0.50, u), k); return true; }
    if (e === 'sort') { // one hand after the other goes out over the goods, picks one up and lays it down a little further
      const p = t * 0.62 + s * 0.5, n = Math.floor(p), f = p - n, u = Math.sin(Math.PI * f) ** 2, side = Math.sin(n * 2.4 + s) * 0.10, up = 0.05 * Math.sin(Math.PI * 2 * f) ** 2; v0.set(sg * mix(0.13, 0.12, u) + side * u, mix(-0.24, -0.27, u) + up, mix(-0.30, -0.50, u)); v1.set(-sg * 0.12, mix(-0.35, -0.60, u), -0.85); v2.set(-sg * 0.92, 0.25, 0.05); pole.set(sg * 0.7, -0.8, 0.4); a.curl = mix(a.curl, 0.28 + 0.34 * ss(0.35, 0.6, f), k); return true; }
    if (e === 'wipe') { if (s) { v0.set(-0.17, -0.31, -0.33); v1.set(0.12, -0.35, -0.93); v2.set(0.92, 0.3, 0); pole.set(-0.9, -0.6, 0.4); a.curl = mix(a.curl, 0.12, k); return true; } v0.set(0.05 + 0.15 * Math.sin(t * 3.6), -0.29, -0.43 + 0.055 * Math.cos(t * 3.6)); v1.set(-0.20, -0.25, -0.95); v2.set(-0.95, 0.2, 0); pole.set(0.8, -0.7, 0.4); a.curl = mix(a.curl, 0.12, k); return true; }
    if (e === 'call') { // palm down, the fingers wave people closer; the other hand beside the mouth
      if (!s) { const w = 0.5 + 0.5 * Math.sin(t * 7); v0.set(0.24, 0.13 - 0.02 * w, -0.40); v1.set(-0.05, mix(0.35, -0.85, w), mix(-0.94, -0.52, w)); v2.set(-0.97, 0.05, -0.05); pole.set(0.8, -0.9, 0.2); a.curl = mix(a.curl, 0.10 + 0.25 * w, k); } else { v0.set(-0.115, 0.235, -0.155); v1.set(0.30, 0.90, -0.30); v2.set(0.35, 0.10, 0.92); pole.set(-0.8, -1, 0.1); a.curl = mix(a.curl, 0.14, k); } return true; }
    if (e === 'exercise') {
      const u = t % ROUND / ROUND * 4, i = Math.floor(u) % 4, f = ease(u - Math.floor(u)), A = SLOW[i], B = SLOW[(i + 1) % 4]; v0.set(sg * mix(A[0], B[0], f), mix(A[1], B[1], f) + 0.03 * Math.sin(Math.PI * f), mix(A[2], B[2], f)); v1.set(sg * mix(A[3], B[3], f), mix(A[4], B[4], f), mix(A[5], B[5], f)); v2.set(-sg * mix(A[6], B[6], f), mix(A[7], B[7], f), mix(A[8], B[8], f)); pole.set(sg * 0.9, -0.9, 0.30); a.curl = mix(a.curl, 0.14, k); return true;
    }
    if (e === 'phone') { if (s) return false; const w = 0.004 * Math.sin(t * 1.3); v0.set(0.095, 0.010 + w, -0.255); v1.set(-0.30, 0.86, -0.42); v2.set(0.94, 0.30, -0.05); pole.set(0.45, -1, 0.10); a.curl = mix(a.curl, 0.52, k); return true; }
    if (e === 'think') {
      if (!s) { v0.set(0.088, 0.172, -0.178); v1.set(-0.62, 0.74, 0.10); v2.set(0.62, 0.62, 0.30); pole.set(0.12, -1, -0.25); a.curl = mix(a.curl, 0.62, k); } else { v0.set(-0.035, -0.105, -0.175); v1.set(1, -0.02, 0.04); v2.set(0, 1, -0.15); pole.set(-0.9, -0.8, 0.25); a.curl = mix(a.curl, 0.34, k); }
      return true;
    }
    const b = t / BEAT, high = ss(7.6, 8.4, b % 16) * (1 - ss(15.4, 16, b % 16)), w = Math.sin(Math.PI * b + (s ? Math.PI : 0)), y = Math.sin(Math.PI * (b % 4) / 2);
    v0.set(sg * mix(0.255, 0.225, high) + (0.02 + 0.07 * high) * y, mix(-0.045 + 0.055 * w, 0.420 + 0.03 * w, high), mix(-0.215 - 0.035 * w, -0.09, high)); v1.set(-sg * mix(0.45, 0.05, high) + 0.25 * high * y, mix(0.55, 1, high), mix(-0.75, -0.1, high)); v2.set(-sg * mix(0.35, 1, high), mix(0.8, 0, high), mix(0.25, -0.15, high)); pole.set(sg * mix(0.9, 1, high), mix(-0.8, -0.6, high), mix(0.7, 0.1, high)); a.curl = mix(a.curl, mix(0.72, 0.30, high), k); return true;
  }
  /** Ankle for a foot whose sole centre is at x, y, z; heel up turns it round the ball, toes up round the heel. */
  private ankle(f: Foot, x: number, y: number, z: number, pitch: number, turn: THREE.Quaternion) {
    f.rot.copy(turn).multiply(q1.setFromAxisAngle(X, -pitch)); const p = pitch > 0 ? -BALL : HEEL; v1.set(0, ANK, -p).applyAxisAngle(X, -pitch); v1.z += p; f.pos.set(x, y, z).add(v1.applyQuaternion(turn));
  }
  private hipTurn(yaw: number, pitch: number, roll: number) { this.qHip.setFromEuler(e0.set(pitch, yaw, roll, 'YXZ')); }
  private chestTurn(yaw: number, pitch: number, roll: number) { this.qChest.setFromEuler(e0.set(pitch, yaw, roll, 'YXZ')); }
  private headTurn(yaw: number, pitch: number, roll: number) { const t = this.time, k = this.speak; this.qHead.setFromEuler(e0.set(pitch + k * (0.045 * Math.sin(t * 5.1) + 0.03 * Math.sin(t * 2.3 + 1)), clamp(yaw + this.look + k * 0.05 * Math.sin(t * 1.7), -1.25, 1.25), roll + k * 0.03 * Math.sin(t * 2.9), 'YXZ')); }
  /** Arm from angles, in the space of the chest: forward swing, away from the side, elbow, forearm turned in. */
  private reach(s: number, swing: number, away: number, elbow: number, inward: number) {
    if (!s) elbow += this.speak * (0.4 + 0.35 * Math.sin(this.time * 2.7)); /* one hand talks along */ const a = this.arms[s], sg = s ? -1 : 1; a.u.set(sg * Math.sin(away), -Math.cos(away) * Math.cos(swing), -Math.cos(away) * Math.sin(swing)); a.f.set(0, Math.sin(swing), -Math.cos(swing)); a.f.addScaledVector(a.u, -a.f.dot(a.u)).normalize().applyAxisAngle(a.u, -sg * inward);
    a.w.copy(a.u).multiplyScalar(Math.cos(elbow)).addScaledVector(a.f, Math.sin(elbow)); a.u.applyQuaternion(this.qChest); a.f.applyQuaternion(this.qChest); a.w.applyQuaternion(this.qChest);
    v1.copy(a.f).multiplyScalar(Math.cos(elbow)).addScaledVector(a.u, -Math.sin(elbow)).applyAxisAngle(a.w, sg * inward * (0.9 - this.hang[3])); this.palm(s, v0.copy(a.w).addScaledVector(v1, 0.10), v1, a.hand);
  }
  /** Turn of a hand whose fingers point along `dir` and whose thumb side is `thumb`. */
  private palm(s: number, dir: THREE.Vector3, thumb: THREE.Vector3, out: THREE.Quaternion) { return frame(this.uR[s], this.fR, dir, thumb, out); }

  // ---- seated, and getting there
  private seat(dt: number, o: NonNullable<Motion['seat']>, to: (x: number, t: number, r: number) => number) {
    const t = clamp(o.t), bike = o.kind === 'bike', D = o.seat.door, H = o.seat.hip, sg = D[0] - H[0] < 0 ? -1 : 1, near = sg > 0 ? 0 : 1, far = 1 - near, F = this.feet, k = (a: number, b: number) => ss(a, b, t), T = this.time, sp = Math.abs(o.speed), lean = o.seat.lean;
    this.go = this.fly = this.drop = this.dropV = 0; const breath = Math.sin(T * 1.7) * 0.007, still = bike && sp < 0.7 && t > 0.985 ? 1 : 0; this.stand = to(this.stand, still, still ? 3.5 : 7);
    const corner = clamp(bike ? o.steer * Math.min(1, sp / 4) * 1.4 : o.steer * 0.12, -0.5, 0.5); this.wheel = to(this.wheel, corner, 6);
    const p = this.hip, sit0 = k(0.45, 0.8); let yaw = 0, pitch: number, roll = 0, cp: number, cr = 0, cy = 0, hood = 0;
    if (o.kind === 'bench') { this.sit(dt, o, t); return; }
    if (bike) {
      const inX = H[0] + sg * 0.30, a = k(0, 0.2), over = k(0.40, 0.68), sit = k(0.66, 0.82), arc = Math.sin(Math.PI * k(0.22, 0.72));
      p.set(mix(mix(D[0], inX, a), H[0], over), mix(HIP_Y - 0.015 - 0.03 * arc, Math.max(H[1], 0) , sit), mix(mix(D[2], H[2] - 0.02, a), H[2], over)); if (H[1] > HIP_Y - 0.03) p.y = mix(HIP_Y - 0.015, H[1], sit);
      p.x += sg * 0.02 * this.stand; pitch = -mix(0.30 * arc, lean * 0.45, sit); cp = -mix(0.12 * k(0.05, 0.2) + 0.42 * arc, lean, sit); roll = -sg * 0.20 * arc; cr = sg * 0.05 * arc; yaw = sg * 0.25 * arc; cy = yaw * 0.4;
      // near foot stands by the machine, far one goes round behind the seat
      const n = F[near], f = F[far], nx = H[0] + sg * 0.27, nz = H[2] + 0.0, s1 = k(0.08, 0.22), s0 = k(0, 0.12), L = k(0.24, 0.66), w = k(0.84, 0.98), v = k(0.74, 0.90), R = o.seat.feet;
      const g = mix(w, 0, this.stand); this.put(n, mix(mix(D[0] + sg * 0.09, nx, s1), R[near][0], g), mix(0.07 * Math.sin(Math.PI * s1), R[near][1], g) + 0.10 * Math.sin(Math.PI * g), mix(mix(D[2], nz, s1) - 0.05 * this.stand, R[near][2], g), 0.10 * sit * (1 - g), -sg * 0.12 * (1 - g));
      const up = Math.sin(Math.PI * clamp(L)), top = Math.max(H[1] + 0.10, 0.72), fx = mix(D[0] - sg * 0.09, inX - sg * 0.13, s0), ex = H[0] - sg * 0.27; const lx = mix(fx, ex, ss(0.30, 0.72, L)), ly = top * up ** 0.62, lz = mix(mix(D[2], H[2] + 0.02, s0), H[2] + 0.02, L) + 0.56 * up ** 0.8;
      this.put(f, mix(lx, R[far][0], v), mix(ly + 0.05 * Math.sin(Math.PI * s0) * (1 - L), R[far][1], v) + 0.08 * Math.sin(Math.PI * v), mix(lz, R[far][2], v), 0.9 * up, sg * mix(0.9 * up, 0.05, v));
      f.knee.set(-sg * (mix(0.25, 0.22, v) + 0.45 * up), 0.10 + 0.15 * v - 0.6 * up, -1 + 0.45 * up); n.knee.set(sg * mix(0.10, 0.22, w), 0.15 * w, -1);
      this.wheelHands(dt, o, near ? k(0.16, 0.34) : k(0.06, 0.24), near ? k(0.06, 0.24) : k(0.16, 0.34));
    } else {
      const a = k(0.02, 0.24), inn = k(0.30, 0.66), down = k(0.26, 0.62), bow = Math.sin(Math.PI * k(0.16, 0.80)), sit = k(0.66, 0.92), rec = k(0.50, 0.72), edge = H[0] + sg * 0.62, R = this.rests; // pedals further off than a bent leg reaches come nearer
      for (let s = 0; s < 2; s++) { const r = o.seat.feet[s], q = R[s], d = Math.hypot(r[1] + 0.09 - H[1], r[2] - H[2]), u = Math.min(1, 0.735 / d); q[0] = r[0]; q[1] = H[1] - 0.09 + (r[1] + 0.09 - H[1]) * u; q[2] = H[2] + (r[2] - H[2]) * u; }
      p.set(mix(mix(D[0], edge, a), H[0], inn), mix(HIP_Y - 0.015, H[1], down) + 0.05 * bow * (1 - down), mix(mix(D[2], H[2] + 0.02, a), H[2], inn)); yaw = -sg * 0.55 * bow; cy = -sg * 0.40 * bow; pitch = -mix(0.30 * bow, lean * 0.92, rec); cp = -mix(Math.max(0.95 * bow, 0.62 * k(0.45, 0.6)), lean, sit); hood = 0.62 * k(0.22, 0.40) * (1 - k(0.82, 0.97)); roll = -sg * 0.10 * bow; cr = -sg * 0.30 * bow;
      const f = F[far], n = F[near], s0 = k(0.02, 0.16), L = k(0.20, 0.48), W = k(0.62, 0.90), s1 = k(0.08, 0.24), nx = edge + sg * 0.12;
      this.put(f, mix(mix(D[0] - sg * 0.09, edge - sg * 0.02, s0), R[far][0], L), mix(0.05 * Math.sin(Math.PI * s0), R[far][1], L) + 0.34 * Math.sin(Math.PI * L), mix(mix(D[2], H[2] - 0.18, s0), R[far][2], L), -0.95 * L, sg * -0.1 * (1 - L));
      this.put(n, mix(mix(D[0] + sg * 0.09, nx, s1), R[near][0], ss(0.25, 0.95, W)), mix(0.05 * Math.sin(Math.PI * s1), R[near][1], W) + 0.33 * Math.sin(Math.PI * W), mix(mix(D[2], H[2] - 0.16, s1), R[near][2], W), -0.95 * W, -sg * mix(0.12, 0.05, W));
      f.knee.set(-sg * 0.10, 0.9, -1); n.knee.set(sg * mix(0.1, 0.16, W), mix(0.2, 0.9, W), -1); this.wheelHands(dt, o, near ? k(0.42, 0.66) : k(0.74, 0.96), near ? k(0.74, 0.96) : k(0.42, 0.66));
    }
    if (!bike) p.y -= this.tall * sit0; const c = this.wheel * k(0.9, 1), road = sp > 1 ? Math.sin(T * 17) * Math.sin(T * 5.3) * 0.0015 : 0; p.y += road; this.hipTurn(yaw, pitch, roll); this.chestTurn(cy + c * 0.15, cp + breath, cr + c * (bike ? 0.22 : 0.12)); this.headTurn(cy * 0.6 + c * (bike ? 0.8 : 0.9), cp * (bike ? 0.15 : 0.12) - 0.04 - hood, cr * 0.4 - c * 0.12);
  }
  /** On a bench: two short steps back to it, then down with the weight forward. Everyone has a way of sitting. */
  private sit(dt: number, o: NonNullable<Motion['seat']>, t: number) {
    const D = o.seat.door, H = o.seat.hip, k = (a: number, b: number) => ss(a, b, t), T = this.time, way = this.habit, F = this.feet, front = this.bag ? 0.075 : way === 1 ? 0.03 : 0, lean = this.bag ? 0.10 : way === 1 ? 0.42 : o.seat.lean, down = k(0.42, 0.86), back = k(0.50, 0.94), bow = Math.sin(Math.PI * k(0.36, 0.98)), rest = k(0.90, 1), shiftW = Math.sin(T * 0.23) * 0.01 * rest; void dt;
    const fz = (o.seat.feet[0][2] + o.seat.feet[1][2]) / 2; this.hip.set(mix(D[0], H[0], k(0, 0.4)) + shiftW, mix(HIP_Y - 0.012, H[1], down), mix(mix(D[2], fz + 0.02, k(0, 0.42)), H[2] - front, back) - 0.05 * bow * (1 - back));
    for (let s = 0; s < 2; s++) {
      const f = F[s], sg = s ? -1 : 1, R = o.seat.feet[s], a = s ? k(0.02, 0.22) : k(0.18, 0.40), z0 = D[2] + (s ? 0.012 : -0.010), out = way === 2 ? rest : 0, one = way === 0 && s ? rest : 0; // way 2: ankles crossed in front
      this.put(f, mix(mix(D[0] + sg * 0.094, R[0], a), H[0] - sg * 0.012, out), 0.045 * Math.sin(Math.PI * a) + 0.03 * Math.sin(Math.PI * out) + (s ? 0 : 0.012 * out), mix(z0, R[2], a) - 0.16 * out + (s ? 0 : 0.03 * out) + 0.085 * one, out ? -0.45 * out : 0.35 * one, -sg * mix(0.12, 0.05, out)); f.knee.set(sg * mix(0.10, 0.06, rest), 0.25, -1);
    }
    const breath = Math.sin(T * 1.7) * 0.007, about = Math.sin(T * 0.31 + 1) * Math.sin(T * 0.17) * 0.30 * rest; this.hipTurn(0, -mix(0.20 * bow, lean * 0.7, back), shiftW * 1.5); this.chestTurn(about * 0.12, -0.12 * this.years - mix(0.62 * bow, lean, back) - 0.30 * bow * (1 - back) + breath, 0); this.headTurn(about, 0.10 * bow - lean * 0.12 * rest - 0.03, 0);
    // hands on the thighs, or folded
    for (const s of [0, 1]) { const sg = s ? -1 : 1, a = this.arms[s], h = o.seat.hands[s], g = this.grip[s], w = k(0.46, 0.86), lap = way === 0 ? 0 : 1 - this.phone /* the free hand rests on the thigh */; g.set(mix(h[0], sg * 0.070, lap), h[1] + (way === 1 ? 0.03 : 0.028) * lap + (s ? 0 : 0.030) * lap, mix(h[2], way === 1 ? H[2] - 0.40 : H[2] - 0.17, lap)); this.palm(s, v1.set(-sg * mix(0.12, 0.85, lap), -0.16, mix(-1, -0.55, lap)), v0.set(-sg * mix(1, 0.5, lap), lap * 0.35, mix(-0.15, -0.8, lap)), this.gripQ[s]); a.curl = mix(0.25, 0.20 + 0.10 * lap, w); this.hold[s] = w; }
  }
  private put(f: Foot, x: number, y: number, z: number, pitch: number, yaw: number) { f.s = -1; f.x = x; f.y = y; f.z = z; f.toe = 0; f.pitch = pitch; q0.setFromAxisAngle(Y, yaw); this.ankle(f, x, y, z, pitch, q0); if (pitch < 0) { v1.set(0, ANK, -HEEL * 0.5).applyAxisAngle(X, -pitch); f.pos.set(x, y, z).add(v1.applyQuaternion(q0)); } }
  /** Hands on the bar or wheel; `r` and `l` say how far each has got there. */
  private wheelHands(_dt: number, o: NonNullable<Motion['seat']>, r: number, l: number) {
    const bike = o.kind === 'bike', turn = bike ? o.steer : 1.75 * Math.tanh(o.steer / 1.75), at = v2.fromArray(o.axisAt), ax = v3.fromArray(o.axis).normalize(); q2.setFromAxisAngle(ax, turn);
    for (let s = 0; s < 2; s++) {
      const sg = s ? -1 : 1, a = this.arms[s], h = o.seat.hands[s], g = this.grip[s].set(h[0], h[1], h[2]).sub(at), th = v0, d = v1;
      if (bike) { th.set(-sg, 0.02, -0.22).normalize(); d.set(-sg * 0.16, -0.30, -1); } else { th.crossVectors(ax, g); if (th.y < 0) th.negate(); th.normalize(); d.copy(g).multiplyScalar(-0.35 / Math.max(g.length(), 0.05)).addScaledVector(ax, -1); }
      if (bike) th.applyQuaternion(q2); else th.applyQuaternion(q2); d.applyQuaternion(q2); g.applyQuaternion(q2).add(at); d.addScaledVector(th, -d.dot(th)).normalize(); v4.crossVectors(d, th).multiplyScalar(sg);
      g.addScaledVector(d, -0.071).addScaledVector(v4, 0.030); this.palm(s, d, th, this.gripQ[s]); const w = s ? l : r; a.curl = mix(0.25, 1, ss(0.75, 1, w)); this.hold[s] = w;
    }
  }
  private hold = [0, 0]; private rests = [[0, 0, 0], [0, 0, 0]];

  // ---- joints
  private settleBody(dt: number, m: Motion) {
    const P = this.pos, R = this.rot; R[J.hips].copy(this.qHip); P[J.hips].set(0, this.rest[J.hips].y - HIP_Y, this.rest[J.hips].z).applyQuaternion(this.qHip).add(this.hip);
    R[J.spine].slerpQuaternions(this.qHip, this.qChest, 0.34); R[J.waist].slerpQuaternions(this.qHip, this.qChest, 0.7); R[J.chest].copy(this.qChest); R[J.neck].slerpQuaternions(this.qChest, this.qHead, 0.42); R[J.head].copy(this.qHead);
    for (let j: number = J.spine; j <= J.head; j++) this.link(j);
    this.face(dt);
    // hair swings behind the head
    const bounce = this.sway.to(clamp(this.accel * 0.025 + (m.seat ? m.seat.speed * 0.02 : Math.abs(this.speed) * 0.035), -0.3, 0.42) + Math.cos(this.phase * 12.566) * 0.05 * this.go, dt), lag = this.swing.to(clamp(-this.spin * 0.09, -0.4, 0.4), dt);
    q0.setFromEuler(e0.set(0, Math.atan2(2 * (this.qHead.w * this.qHead.y + this.qHead.x * this.qHead.z), 1 - 2 * (this.qHead.y ** 2 + this.qHead.x ** 2)), 0)); R[J.hairA].slerpQuaternions(this.qHead, q0, 0.45).multiply(q1.setFromEuler(e0.set(bounce * 0.5, lag * 0.5, 0))); R[J.hairB].slerpQuaternions(this.qHead, q0, 0.7).multiply(q1.setFromEuler(e0.set(bounce, lag, 0))); this.link(J.hairA); this.link(J.hairB);
    for (let s = 0 as 0 | 1; s < 2; s = (s + 1) as 0 | 1) {
      const a = this.arms[s], sg = s ? -1 : 1, clav = side(s, S.clav), A = side(s, S.arm); let w = m.seat ? this.hold[s] : 0, part = 1;
      if (m.seat && w < 1) { const q = ss(0, 0.18, m.seat.t); this.reach(s, mix(s ? 0.05 : 0, 0.12, q), mix(0.13, 0.28, q), mix(0.29, 0.45, q), mix(0.35, 0.3, q)); }
      if (!m.seat && this.box > 0.003) { w = this.box; v0.set(sg * 0.198, -0.165, -0.335 + 0.045).applyQuaternion(this.qChest).add(P[J.chest]); this.grip[s].copy(v0); this.palm(s, v1.set(-sg * 0.10, -0.12, -1).applyQuaternion(this.qChest), v2.set(-sg * 0.25, 1, -0.1).applyQuaternion(this.qChest), this.gripQ[s]); a.curl = mix(a.curl, 0.16, w); }
      if (!m.seat && s === 0 && this.pole > 0.003 && this.box < 0.5) { w = this.pole; this.grip[0].set(0.245, -0.155, -0.27).applyQuaternion(this.qChest).add(P[J.chest]); this.palm(0, v1.set(-0.12, -0.35, -0.9).applyQuaternion(this.qChest), v2.set(-0.12, 0.86, -0.50).applyQuaternion(this.qChest), this.gripQ[0]); a.curl = mix(a.curl, 1, w); }
      if (!m.seat && s === 0 && this.load > 0.003) { w = this.load; this.grip[0].set(0.185, 0.165, -0.262).applyQuaternion(this.qChest).add(P[J.chest]); this.palm(0, v1.set(-0.50, 0.80, -0.32).applyQuaternion(this.qChest), v2.set(0.15, 0.30, 0.94).applyQuaternion(this.qChest), this.gripQ[0]); a.curl = mix(a.curl, 0.78, w); }
      if (this.clutch > 0.003 && !(this.single && s === 0)) { const c = this.clutch; w = Math.max(w, c); this.grip[s].copy(this.ledge); this.grip[s].x += this.single ? -0.20 : sg * 0.225; this.palm(s, v1.set(-sg * 0.12, -0.10, -1).normalize(), v2.set(-sg, 0.05, 0.12).normalize(), this.gripQ[s]); a.curl = mix(a.curl, 0.34, c); }
      const act = this.act, e = this.em, rests = !m.seat && w < 0.003 && this.load < 0.003 && this.ease > 0.004 && this.stance(s, a) ? this.ease : 0; if (rests) { v0.applyQuaternion(this.qChest).add(P[J.chest]); this.palm(s, v1.applyQuaternion(this.qChest), v2.applyQuaternion(this.qChest), q2); this.grip[s].copy(v0); this.gripQ[s].slerpQuaternions(a.hand, q2, rests); w = 1; part = rests; }
      if (act && e > 0.002) { if (this.hands(act, this.since, s, a)) { // from wherever the hand is to the gesture
        v0.applyQuaternion(this.qChest).add(P[J.chest]); this.palm(s, v1.applyQuaternion(this.qChest), v2.applyQuaternion(this.qChest), q2); if (w > 0.003) { this.grip[s].lerp(v0, e); this.gripQ[s].slerp(q2, e); w = Math.max(w, e); if (rests) part = Math.max(part, e); } else { this.grip[s].copy(v0); this.gripQ[s].slerpQuaternions(a.hand, q2, e); w = 1; part = e; } } else this.pole3.set(0, 0, 0); } else this.pole3.set(0, 0, 0);
      // the shoulder follows a raised or reaching arm a little
      if (w > 0.5) { v0.copy(this.grip[s]).sub(P[J.chest]).normalize(); if (part < 1) v0.lerp(a.u, 1 - part); } else v0.copy(a.u); q0.copy(this.qChest).invert(); v0.applyQuaternion(q0); const fwd = clamp(-v0.z, -0.4, 1), rise = clamp(v0.y + 0.55, 0, 1);
      R[clav].copy(this.qChest).multiply(q1.setFromEuler(e0.set(0, sg * fwd * 0.20, sg * (rise * 0.33 - 0.14 + this.hang[0])))); this.link(clav); this.link(A);
      if (w > 0.003) { // elbow by the two-bone rule, down and out
        const U = v0.copy(this.grip[s]).sub(P[A]); if (part < 1) U.lerp(v1.copy(a.u).multiplyScalar(A1).addScaledVector(a.w, A2), 1 - part); const d = clamp(U.length(), 0.12, A1 + A2 - 0.002), pole = v1.set(sg * (m.seat ? 0.55 : 0.42), -1, m.seat ? 0.25 : 0.55).lerp(this.pole4, rests).lerp(this.pole3, this.pole3.lengthSq() > 0 ? e : 0).applyQuaternion(this.qChest); if (part < 1) pole.normalize().lerp(a.u, 1 - part); U.normalize(); pole.addScaledVector(U, -pole.dot(U)).normalize();
        const c = clamp((A1 * A1 + d * d - A2 * A2) / (2 * A1 * d), -1, 1), sn = Math.sqrt(1 - c * c), u = v2.copy(U).multiplyScalar(c).addScaledVector(pole, sn), wv = v3.copy(U).multiplyScalar(d).addScaledVector(u, -A1).normalize(), f = v4.copy(wv).addScaledVector(u, -wv.dot(u)); if (f.lengthSq() < 1e-6) f.copy(pole).negate(); f.normalize();
        if (w > 0.999) { a.u.copy(u); a.f.copy(f); a.w.copy(wv); a.hand.copy(this.gripQ[s]); } else { a.u.lerp(u, w).normalize(); a.f.lerp(f, w).normalize(); a.w.lerp(wv, w).normalize(); a.hand.slerp(this.gripQ[s], w); }
      }
      frame(this.uR[s], this.fR, a.u, a.f, R[A]); const E = side(s, S.fore), H = side(s, S.hand); v1.copy(a.f).multiplyScalar(a.w.dot(a.u)).addScaledVector(a.u, -a.w.dot(a.f)); frame(this.uR[s], this.fR, a.w, v1, R[E]); this.link(E); R[side(s, S.elb)].slerpQuaternions(R[A], R[E], 0.5); this.link(side(s, S.elb));
      R[side(s, S.sho)].slerpQuaternions(R[clav], R[A], 0.5); this.link(side(s, S.sho)); R[H].copy(a.hand); this.link(H);
      // half of the turn of the wrist happens in the forearm
      q0.copy(R[E]).invert().multiply(R[H]); const d = q0.x * this.uR[s].x + q0.y * this.uR[s].y + q0.z * this.uR[s].z, an = 2 * Math.atan2(d, q0.w), half = Math.atan2(Math.sin(an), Math.cos(an)) * 0.62; R[side(s, S.twist)].copy(R[E]).multiply(q0.setFromAxisAngle(this.uR[s], half)); this.link(side(s, S.twist));
      this.fingers(s, a.curl);
    }
    for (let s = 0 as 0 | 1; s < 2; s = (s + 1) as 0 | 1) {
      const f = this.feet[s], T = side(s, S.thigh), K = side(s, S.shin), A = side(s, S.foot); R[T].identity(); this.link(T); const U = v0.copy(f.pos).sub(P[T]), d = clamp(U.length(), 0.25, L1 + L2 - 0.0015), pole = v1.copy(f.knee); U.normalize(); pole.addScaledVector(U, -pole.dot(U)).normalize();
      const c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sn = Math.sqrt(1 - c * c), u = v2.copy(U).multiplyScalar(c).addScaledVector(pole, sn), w = v3.copy(U).multiplyScalar(d).addScaledVector(u, -L1).normalize(), sideways = v4.crossVectors(u, pole).normalize();
      frame(this.dT[s], X, u, sideways, R[T]); frame(this.dS[s], X, w, sideways, R[K]); this.link(K); R[A].copy(f.rot); this.link(A); R[side(s, S.toe)].copy(f.rot).multiply(q0.setFromAxisAngle(X, Math.min(f.toe, 0.8))); this.link(side(s, S.toe));
      R[side(s, S.hip)].slerpQuaternions(R[J.hips], R[T], 0.5); this.link(side(s, S.hip)); R[side(s, S.knee)].slerpQuaternions(R[T], R[K], 0.5); this.link(side(s, S.knee));
    }
  }
  private link(j: number) { const p = PARENT[j]; this.pos[j].copy(this.step[j]).applyQuaternion(this.rot[p]).add(this.pos[p]); }
  private fingers(s: 0 | 1, curl: number) {
    const sg = s ? -1 : 1, ax = v1, near = clamp(curl / 0.25) * ss(0.7, 0.32, curl), idle = Math.sin(this.time * 0.8 + s * 2) * 0.02;
    for (let f = 0; f < 5; f++) for (let b = 0; b < 3; b++) {
      const j = side(s, S.finger + f * 3 + b), thumb = f === 4, relax = thumb ? RELAX[3 + b] : RELAX[b] * (0.85 + f * 0.12), fist = thumb ? FIST[3 + b] : FIST[b], x = curl < 0.28 ? relax * curl / 0.28 : mix(relax, fist, (curl - 0.28) / 0.72);
      if (thumb) ax.copy(this.uR[s]).multiplyScalar(-0.75).addScaledVector(this.fR, 0.6).normalize(); else ax.copy(this.fR); this.rot[j].copy(this.rot[PARENT[j]]).multiply(q0.setFromAxisAngle(ax, sg * (x + idle))); if (!b) this.rot[j].multiply(q0.setFromAxisAngle(ax.crossVectors(this.uR[s], this.fR), -FINGERS[f].fan * 0.95 * (thumb ? 0.72 * near : 1) + (thumb ? 0 : CLOSE[f] * near))); this.pos[j].copy(this.step[j]).applyQuaternion(this.rot[PARENT[j]]).add(this.pos[PARENT[j]]);
    }
  }
  private face(dt: number) {
    this.blink -= dt; if (this.blink < 0) this.blink = 1.6 + Math.random() * 3.6; const b = this.blink < 0.17 ? Math.sin(Math.PI * this.blink / 0.17) : 0; this.lid = b;
    this.dart -= dt; if (this.dart < 0) { this.dart = 0.5 + Math.random() * 2.2; this.eyeX = (Math.random() - 0.5) * 0.30; this.eyeY = (Math.random() - 0.5) * 0.12; }
    const k = 1 - Math.exp(-dt * 38); this.ex += (this.eyeX + clamp(this.spin * 0.06, -0.2, 0.2) - this.ex) * k; this.ey += (this.eyeY - this.ey) * k; const R = this.rot, h = R[J.head];
    q0.setFromEuler(e0.set(this.ey, this.ex, 0, 'YXZ')); for (let j: number = J.eyeR; j <= J.eyeL; j++) { R[j].copy(h).multiply(q0); this.link(j); }
    q0.setFromAxisAngle(X, -0.80 * this.lid + Math.min(0, this.ey) * 0.7 - 0.02); for (let j: number = J.lidR; j <= J.lidL; j++) { R[j].copy(h).multiply(q0); this.link(j); } q0.setFromAxisAngle(X, 0.10 * this.lid + this.ey * 0.25 + 0.035 /* eyes that smile along */); for (let j: number = J.lowR; j <= J.lowL; j++) { R[j].copy(h).multiply(q0); this.link(j); }
  }
  private write() {
    const C = this.pos[J.chest], h = side(0, S.hand); this.parcel.rot.copy(this.qChest); this.parcel.pos.set(0, -0.13, -0.335).applyQuaternion(this.qChest).add(C);
    this.rod.rot.copy(this.qChest).multiply(q1.setFromEuler(e0.set(0.62, 0.04, 0))); this.rod.pos.copy(this.uR[0]).multiplyScalar(0.071).addScaledVector(v1.crossVectors(this.uR[0], this.fR), -0.030).applyQuaternion(this.rot[h]).add(this.pos[h]);
    if (this.act === 'sip') this.rod.rot.slerp(q2.setFromEuler(e0.set(0.75 * ss(1.0, 1.5, this.since) * (1 - ss(1.9, 2.3, this.since)), this.bodyYaw(), 0, 'YXZ')), this.em); // a glass stays upright, and tips at the lips
    if (this.load > 0.01) { this.yoke.pos.set(0.106, 0.252, -0.012).applyQuaternion(this.qChest).add(C); this.yoke.rot.setFromEuler(e0.set(0.02 * Math.sin(this.phase * 12.566 + 0.6) * this.go, this.bodyYaw(), 0, 'YXZ')); }
    const o = this.out, sh = this.shift.lengthSq() > 0 || Math.abs(this.shiftYaw) > 1e-4; if (sh) q2.setFromAxisAngle(Y, this.shiftYaw);
    const up = mix(this.trunk, 1, this.grown), hx = this.pos[J.hips].x, hy = this.pos[J.hips].y, hz = this.pos[J.hips].z;
    for (let j = 0; j < COUNT; j++) {
      const q = this.rot[j], p = this.pos[j]; if (sh) { p.sub(this.hip).applyQuaternion(q2).add(this.hip).add(this.shift); q.premultiply(q2); }
      let n = j >= J.head && j <= J.hairB ? this.headSize : 1; if (n !== 1 && j > J.head) p.sub(this.pos[J.head]).multiplyScalar(n).add(this.pos[J.head]);
      let px = p.x, py = p.y, pz = p.z; if (up !== 1 && !LEG[j]) { px = hx + (px - hx) * up; py = hy + (py - hy) * up; pz = hz + (pz - hz) * up; n *= n === 1 ? up : 1; }
      const x = q.x, y = q.y, z = q.z, w = q.w, r = this.rest[j], i = j * 16, a = n * (1 - 2 * (y * y + z * z)), b = n * 2 * (x * y + z * w), c = n * 2 * (x * z - y * w), d = n * 2 * (x * y - z * w), e = n * (1 - 2 * (x * x + z * z)), f = n * 2 * (y * z + x * w), g = n * 2 * (x * z + y * w), h = n * 2 * (y * z - x * w), k = n * (1 - 2 * (x * x + y * y));
      o[i] = a; o[i + 1] = b; o[i + 2] = c; o[i + 4] = d; o[i + 5] = e; o[i + 6] = f; o[i + 8] = g; o[i + 9] = h; o[i + 10] = k; o[i + 12] = px - (a * r.x + d * r.y + g * r.z); o[i + 13] = py - (b * r.x + e * r.y + h * r.z); o[i + 14] = pz - (c * r.x + f * r.y + k * r.z);
    }
  }
}
const a1 = V(), a2 = V(), a3 = V(), b1 = V(), b2 = V(), b3 = V(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4();
/** The turn that takes direction `d0` with side `n0` to `d1` with side `n1`. */
function frame(d0: THREE.Vector3, n0: THREE.Vector3, d1: THREE.Vector3, n1: THREE.Vector3, out: THREE.Quaternion) {
  a1.copy(d0).normalize(); a2.copy(n0).addScaledVector(a1, -n0.dot(a1)).normalize(); a3.crossVectors(a1, a2); b1.copy(d1).normalize(); b2.copy(n1).addScaledVector(b1, -n1.dot(b1)).normalize(); b3.crossVectors(b1, b2);
  mA.makeBasis(a1, a2, a3).transpose(); mB.makeBasis(b1, b2, b3).multiply(mA); return out.setFromRotationMatrix(mB);
}
