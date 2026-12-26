import * as THREE from 'three';
import { PLAYER, STATS, TOOL_SHAPE } from './config.ts';
import type { Collision } from './collide.ts';
import { floorAt } from './ground.ts';
import { SPAWN } from './layout.ts';
import type { GameState } from './types.ts';

const PITCH_MAX = 1.35;
/** Looking down this much shows the machine and the grass going under it. */
const WORK_PITCH = -0.29;
/** On foot with free hands, m/s, m/s2 and rad/s: a stroll up to `BRISK` of the stick, a brisk walk at the end of it, and the run. The way one goes turns at `TURN` slowly and `SWING` at full speed. */
const GAIT = { stroll: 1.45, jog: 2.0, sprint: 5.2 }, BRISK = 0.62, GAIN = 9, PUSH = 5.5, STOP = 11, TURN = 10, SWING = 4.4;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), smooth = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
/** Speed for how far the stick is pushed; no step anywhere. */
export const paceOf = (push: number) => push < 0.05 ? 0 : push < BRISK ? GAIT.stroll * (0.25 + 0.75 * (push - 0.05) / (BRISK - 0.05)) : GAIT.stroll + (GAIT.jog - GAIT.stroll) * ((push - BRISK) / (1 - BRISK)) ** 1.15;

export class Player {
  readonly pos = new THREE.Vector3(SPAWN.x, 0, SPAWN.z);
  yaw = SPAWN.yaw; pitch = WORK_PITCH;
  private sinceLook = 9;
  /** Metres per second actually travelled. */
  speed = 0;
  /** The same along the way the player faces; negative when backing up. */
  forward = 0;
  private vx = 0; private vz = 0; bob = 0; private amp = 0; private y = 0;
  /** Hands free, on the lane or in town: the run is a real run. */
  free = false;
  /** Which way the body faces, apart from where the player looks. */
  body = SPAWN.yaw;
  /** Upward speed while off the ground, else null. */
  air: number | null = null;
  /** The body looks where the player looks (first person, fishing), so it sidesteps instead of turning. */ private facing = false; /** Which way one means to go: kept while a wall takes all the speed, so that turning away from it is not forgotten. */ private way = SPAWN.yaw; /** seconds pressed without getting anywhere */ private jam = 0; private gain = 0; private swing = 0;
  onLand?: (speed: number) => void;
  onStep?: () => void;
  private col: Collision;
  constructor(col: Collision) { this.col = col; this.y = floorAt(this.pos.x, this.pos.z); }

  place(x: number, z: number, yaw: number) { this.pos.set(x, 0, z); this.yaw = yaw; this.body = this.way = yaw; this.jam = 0; this.vx = this.vz = 0; this.air = null; this.pitch = WORK_PITCH; this.pos.y = this.y = floorAt(x, z); }
  jump() { if (this.air === null) this.air = 3.9; }
  /** Carried along by a vehicle. */
  ride(y: number, yaw: number) { this.y = this.pos.y = y; this.body = this.way = yaw; this.vx = this.vz = this.speed = this.forward = 0; this.air = null; }
  /** Turn the body the way it walks. `face` keeps it turned to where the player looks. */
  turnBody(dt: number, face: boolean) {
    this.facing = face; const go = Math.hypot(this.vx, this.vz) > 0.2; if (!go && !face) { this.swing = 0; return; }
    // gathers and loses its turning speed, so it neither snaps nor overshoots
    const d = wrap((face ? this.yaw : Math.atan2(-this.vx, -this.vz)) - this.body), want = Math.sign(d) * Math.min(12, Math.abs(d) * 13); this.swing += (want - this.swing) * (1 - Math.exp(-dt * 24)); let a = this.swing * dt; if (Math.abs(a) > Math.abs(d)) a = d; this.body += a;
  }
  /** Speed along the body and to its right. */
  get along() { return -this.vx * Math.sin(this.body) - this.vz * Math.cos(this.body); }
  get across() { return this.vx * Math.cos(this.body) - this.vz * Math.sin(this.body); }
  look(dx: number, dy: number) {
    this.yaw -= dx;
    this.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, this.pitch - dy));
    if (Math.abs(dy) > 0.0004) this.sinceLook = 0;
  }
  /** While mowing and not looking around, ease the view back down to the work. */
  settle(dt: number, mowing: boolean) {
    this.sinceLook += dt;
    if (mowing && this.sinceLook > 2 && this.pitch > WORK_PITCH) this.pitch += (WORK_PITCH - this.pitch) * (1 - Math.exp(-dt * 1.6));
  }
  /** Centre of the cutting bar. */
  bar(s: GameState, out: { x: number; z: number }) {
    const r = TOOL_SHAPE[s.tool].reach;
    out.x = this.pos.x - Math.sin(this.yaw) * r; out.z = this.pos.z - Math.cos(this.yaw) * r;
  }
  /** Seen from behind: speed is gained and lost with weight, the way one goes swings round, and to go back one stops first. */
  private steer(dt: number, dx: number, dz: number, push: number, sprint: boolean) {
    let v = Math.hypot(this.vx, this.vz), h = v > 0.15 ? Math.atan2(-this.vx, -this.vz) : push < 0.05 ? this.body : this.way, want = push < 0.05 ? 0 : sprint ? GAIT.sprint * Math.max(0.55, push) : paceOf(push);
    if (this.jam > 0 && want > 0) v = Math.max(v, Math.min(want, 0.6)); // held by a wall: enough of a push to begin sliding along it
    if (want > 0) { const d = wrap(Math.atan2(-dx, -dz) - h), off = Math.abs(d), rate = TURN + (SWING - TURN) * smooth(v / GAIT.sprint); if (off > 2.1 && v > 1.3) want = 0; else { h += Math.sign(d) * Math.min(off, rate * dt * Math.min(1, 0.35 + off * 1.6)); want *= 1 - 0.55 * smooth((off - 0.5) / 1.6); } }
    const dv = want - v, top = dv > 0 ? (v < GAIT.jog ? GAIN : PUSH) : STOP, a = Math.sign(dv) * Math.min(top, Math.abs(dv) * 9); this.gain += (a - this.gain) * (1 - Math.exp(-dt * 22)); if (this.gain * dv < 0) this.gain = 0;
    const s = this.gain * dt; v = Math.abs(s) > Math.abs(dv) ? want : v + s; if (want === 0 && v < 0.06) v = 0; this.way = h; this.vx = -Math.sin(h) * v; this.vz = -Math.cos(h) * v;
  }
  move(dt: number, mx: number, my: number, sprint: boolean, cutting: boolean, load: number, s: GameState) {
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    const shape = TOOL_SHAPE[s.tool];
    let max: number = cutting ? shape.walk : PLAYER.walk * (sprint ? (this.free ? 2.1 : 1.55) : 1);
    // Walk no faster than the blade can clear what is under it, so thick grass resists and nothing is left ragged.
    if (cutting && load > 0.02) max = Math.min(max, Math.max(0.75, (shape.depth * STATS.speed[s.levels.speed]) / load));
    const sn = Math.sin(this.yaw), cs = Math.cos(this.yaw);
    const back = my < 0 ? 0.75 : 1;
    const tx = (mx * cs - my * back * sn) * max, tz = (-mx * sn - my * back * cs) * max;
    if (this.free && !cutting && !this.facing) this.steer(dt, mx * cs - my * sn, -mx * sn - my * cs, Math.min(1, len), sprint);
    else { const k = 1 - Math.exp(-dt * (len > 0.01 ? 9 : 12)); this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k; }
    const ox = this.pos.x, oz = this.pos.z;
    const n = Math.max(1, Math.ceil((Math.hypot(this.vx, this.vz) * dt) / 0.15));
    for (let i = 0; i < n; i++) {
      this.pos.x += (this.vx * dt) / n; this.pos.z += (this.vz * dt) / n;
      this.col.resolve(this.pos, PLAYER.radius);
    }
    if (len > 0.3 && Math.hypot(this.pos.x - ox, this.pos.z - oz) < 0.25 * dt) { if ((this.jam += dt) > 0.7) { this.jam = 0; this.col.free(this.pos, PLAYER.radius); } } else this.jam = 0;
    const dx = this.pos.x - ox, dz = this.pos.z - oz;
    this.speed = dt > 0 ? Math.hypot(dx, dz) / dt : 0;
    this.forward = dt > 0 ? -(dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / dt : 0;
    if (dt > 0 && this.speed < Math.hypot(this.vx, this.vz) * 0.98) { this.vx = dx / dt; this.vz = dz / dt; } // slide, don't store speed into walls
    const before = Math.floor(this.bob / Math.PI);
    this.bob += this.speed * dt * Math.PI / (0.35 + 0.26 * this.speed); // once per step, as long as the feet take them
    if (Math.floor(this.bob / Math.PI) !== before && this.speed > 0.4 && this.air === null) this.onStep?.();
    this.amp += (Math.min(1, this.speed / 3) - this.amp) * (1 - Math.exp(-dt * 6));
    const floor = floorAt(this.pos.x, this.pos.z);
    if (this.air === null && this.y - floor > 0.45) this.air = 0; // walked off an edge
    if (this.air === null) this.y += (floor - this.y) * (1 - Math.exp(-dt * 14));
    else { this.air -= 11.5 * dt; this.y += this.air * dt; if (this.y <= floor) { this.onLand?.(-this.air); this.y = floor; this.air = null; } }
    this.pos.y = this.y;
  }
  applyTo(cam: THREE.PerspectiveCamera, calm: boolean) {
    const a = calm ? 0 : this.amp, sn = Math.sin(this.bob), side = Math.cos(this.bob) * 0.012 * a;
    cam.position.set(this.pos.x + Math.cos(this.yaw) * side, this.y + PLAYER.eye - Math.abs(sn) * 0.028 * a, this.pos.z - Math.sin(this.yaw) * side);
    cam.rotation.set(this.pitch, this.yaw, side * 0.12, 'YXZ');
  }
}
