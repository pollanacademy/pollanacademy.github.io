/** How a vehicle moves: engine, grip, steering, kerbs, slopes and walls. No graphics, so it can be tested on its own. */
import type { DriveSpec } from './garage.ts';

export interface Pedals { /** -1 brake or reverse .. 1 full gas */ gas: number; /** -1 left .. 1 right */ steer: number; hand: boolean }
interface Walls { resolve(p: { x: number; z: number }, r: number): void }
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), G = 9.81;
/** Higher than this is a wall, not a kerb. */
const STEP = 0.3;

export class Drive {
  x = 0; z = 0; y = 0; yaw = 0;
  /** Along the nose and to the right, m/s. */
  v = 0; side = 0;
  /** Angle of the front wheels, radians, positive to the left like yaw. */
  steer = 0;
  /** Body angles: nose up, and lean to the left. */
  pitch = 0; roll = 0;
  /** Metres rolled since the last step, for the wheels. */
  rolled = 0;
  rpm = 0; gear = 1; load = 0; braking = false; reversing = false; /** 0..1 how much the tyres slide */ slip = 0; /** hardest knock this step, m/s */ hit = 0;
  private fall = 0; private roadPitch = 0; private roadRoll = 0; private squat = 0; private sway = 0; private shift = 0;
  private p = { x: 0, z: 0 };
  readonly spec: DriveSpec; private walls: Walls; private floor: (x: number, z: number) => number;
  constructor(spec: DriveSpec, walls: Walls, floor: (x: number, z: number) => number) { this.spec = spec; this.walls = walls; this.floor = floor; }

  place(x: number, z: number, yaw: number) {
    this.x = x; this.z = z; this.yaw = yaw; this.v = this.side = this.steer = this.fall = this.squat = this.sway = this.slip = 0; this.gear = 1; this.rpm = 0;
    const g = this.ground(); this.y = g.y; this.roadPitch = g.pitch; this.roadRoll = g.roll; this.pitch = g.pitch; this.roll = this.spec.kind === 'bike' ? 0 : g.roll;
  }
  private ground() {
    const h = this.spec.wheelbase / 2, sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), f = this.floor, t = this.spec.kind === 'car' ? 0.8 : 0;
    const at = (a: number, b: number) => f(this.x - sn * a + cs * b, this.z - cs * a - sn * b);
    if (!t) { const a = at(h, 0), b = at(-h, 0); return { y: (a + b) / 2, pitch: Math.atan2(a - b, 2 * h), roll: 0 }; }
    const fl = at(h, -t), fr = at(h, t), rl = at(-h, -t), rr = at(-h, t);
    return { y: (fl + fr + rl + rr) / 4, pitch: Math.atan2(fl + fr - rl - rr, 4 * h), roll: Math.atan2(fr + rr - fl - rl, 4 * t) };
  }

  step(dt: number, i: Pedals) {
    this.rolled = this.hit = 0; if (dt <= 0) return;
    // short steps: nothing may pass through a thin wall
    const n = Math.max(1, Math.ceil(Math.max((Math.abs(this.v) + Math.abs(this.side)) * dt / 0.22, dt / 0.02)));
    for (let k = 0; k < n; k++) this.tick(dt / n, i);
    this.body(dt);
  }

  private tick(dt: number, i: Pedals) {
    const s = this.spec, gas = clamp(i.gas, -1, 1), sp = Math.abs(this.v);
    // front wheels: less angle the faster it goes, so it never throws itself off the road
    const lock = Math.min(s.steerMax, Math.atan((s.grip * 1.05 * s.wheelbase) / Math.max(1, sp * sp))), want = -clamp(i.steer, -1, 1) * lock, rate = (Math.abs(want) < Math.abs(this.steer) ? 5.5 : 3) * s.steerMax;
    this.steer += clamp(want - this.steer, -rate * dt, rate * dt);

    // engine and brakes
    const down = Math.sin(this.roadPitch) * G; let a = 0; this.braking = false;
    if (gas > 0.02 && this.v > -0.4) { const u = clamp(this.v / s.top, 0, 1); a = s.accel * gas * (1 - u * u) * (s.kind === 'car' && this.shift > 0 ? 0.25 : 1); }
    else if (gas > 0.02) { a = s.brake * gas; this.braking = true; }
    else if (gas < -0.02 && this.v > 0.4) { a = s.brake * gas; this.braking = true; }
    else if (gas < -0.02) a = s.accel * 0.55 * gas * Math.max(0, 1 + this.v / s.reverse);
    const roll = 0.35 + sp * 0.035 + (Math.abs(gas) < 0.02 ? 0.9 : 0), hand = i.hand ? s.brake * 0.62 : 0, drag = roll * (s.ease ?? 1) + hand; if (i.hand && sp > 0.3) this.braking = true;
    this.v += a * dt; const slow = drag * dt; this.v = Math.abs(this.v) <= slow && Math.abs(a) < drag ? 0 : this.v - Math.sign(this.v) * slow;
    if (this.v !== 0 || Math.abs(down) > roll + hand + 0.6) this.v -= down * dt;
    this.reversing = this.v < -0.15 || (gas < -0.02 && this.v <= 0.4);

    // turning: the body turns, the tyres pull the movement after it
    const turn = (this.v * Math.tan(this.steer)) / s.wheelbase * dt, sn = Math.sin(turn), cs = Math.cos(turn);
    this.yaw += turn; const v = this.v, l = this.side; this.v = v * cs - l * sn; this.side = l * cs + v * sn;
    const hold = s.grip * (i.hand && sp > 3 ? 0.42 : 1.35) * dt, b = this.side * (1 - Math.exp(-dt * 14)); this.side -= clamp(b, -hold, hold);
    this.slip += (clamp((Math.abs(this.side) - 0.5) / 3, 0, 1) - this.slip) * Math.min(1, dt * 10);

    const c = Math.cos(this.yaw), q = Math.sin(this.yaw), ox = this.x, oz = this.z;
    this.x += (-q * this.v + c * this.side) * dt; this.z += (-c * this.v - q * this.side) * dt;
    this.ledges(ox, oz); this.knock();
    this.rolled += this.v * dt;
  }

  /** A step too high for the wheels stops them like a wall. */
  private ledges(ox: number, oz: number) {
    const s = this.spec, d = (Math.sign(this.v) || 1) * (s.wheelbase / 2 + 0.25), sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), f = this.floor;
    if (f(this.x - sn * d, this.z - cs * d) - f(ox - sn * d * 0.75, oz - cs * d * 0.75) <= STEP) return;
    this.hit = Math.max(this.hit, Math.abs(this.v)); this.x = ox; this.z = oz; this.v *= -0.15; this.side = 0;
  }
  /** Circles along the middle line pushed out of whatever they touch, which also turns the body. */
  private knock() {
    const s = this.spec, p = this.p;
    for (let pass = 0; pass < 2; pass++) for (const [off, r] of s.body) {
      const sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), rx = sn * off, rz = cs * off; // off is along +Z, the tail
      p.x = this.x + rx; p.z = this.z + rz; this.walls.resolve(p, r);
      const dx = p.x - this.x - rx, dz = p.z - this.z - rz, d = Math.hypot(dx, dz); if (d < 1e-5) continue;
      this.x += dx; this.z += dz; this.yaw += clamp((rz * dx - rx * dz) / (s.wheelbase * s.wheelbase + off * off) * 0.8, -0.04, 0.04);
      const nx = dx / d, nz = dz / d, fn = -sn * nx - cs * nz, ln = cs * nx - sn * nz, into = this.v * fn + this.side * ln; if (into >= 0) continue;
      this.hit = Math.max(this.hit, -into); this.v -= into * fn * 1.12; this.side -= into * ln * 1.12; this.v *= 0.995;
    }
  }

  /** Suspension, lean, gears. Only what is seen and heard. */
  private body(dt: number) {
    const s = this.spec, g = this.ground(), bike = s.kind === 'bike', k = (r: number) => 1 - Math.exp(-dt * r);
    if (this.y > g.y + 0.12) { this.fall += G * dt; this.y = Math.max(g.y, this.y - this.fall * dt); } else { this.fall = 0; this.y += (g.y - this.y) * k(bike ? 16 : 13); }
    this.roadPitch += (clamp(g.pitch, -0.5, 0.5) - this.roadPitch) * k(12); this.roadRoll += (clamp(g.roll, -0.4, 0.4) - this.roadRoll) * k(12);
    const push = this.braking ? -Math.min(1, Math.abs(this.v) / 3) * Math.sign(this.v) : this.load;
    this.squat += (push * (bike ? 0.022 : 0.016) - this.squat) * k(7);
    const across = clamp((this.v * this.v * Math.tan(this.steer)) / s.wheelbase, -s.grip * 1.1, s.grip * 1.1);
    this.sway += ((bike ? Math.atan(across / G) : -across * 0.0042) - this.sway) * k(bike ? 7 : 6);
    this.pitch = this.roadPitch + this.squat; this.roll = (bike ? 0 : this.roadRoll) + this.sway;
    // revs: a scooter's belt holds them in a band, a car climbs through seven gears
    const sp = Math.abs(this.v), drive = this.braking ? 0 : this.wantGas; this.load += (drive - this.load) * k(9); this.shift = Math.max(0, this.shift - dt);
    let to: number;
    if (bike) to = Math.max(0.08 * drive, clamp(sp / 5, 0, 1) * (0.34 + 0.4 * drive) + (sp / s.top) * 0.3);
    else {
      const top = (n: number) => s.top * [0.24, 0.38, 0.52, 0.66, 0.79, 0.9, 1.02][n - 1];
      if (this.gear < 7 && sp > top(this.gear) * (0.62 + 0.34 * drive)) { this.gear++; this.shift = 0.16; } else if (this.gear > 1 && sp < top(this.gear - 1) * (0.42 + 0.26 * drive)) { this.gear--; this.shift = 0.1; }
      to = Math.max(sp / top(this.gear), 0.22 * drive * (sp < 2 ? 1 : 0));
    }
    this.rpm += (clamp(to, 0, 1.02) - this.rpm) * k(this.shift > 0 ? 18 : 9);
  }
  /** Gas as the driver holds it, 0..1. Set before step. */
  wantGas = 0;
}
