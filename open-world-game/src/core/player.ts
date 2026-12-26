import * as THREE from 'three';
import { PLAYER, STATS, TOOL_SHAPE } from './config.ts';
import type { Collision } from './collide.ts';
import { floorAt } from './ground.ts';
import { EDGE, inside, look, rise, type Climb, type Heights, type Probe } from './climb.ts';
import { SPAWN } from './layout.ts';
import { CHIN, FLOAT, OUT, PACE, STAND, UNDER, depthAt } from './swim.ts';
import { INDOORS, SEA_Y } from './town.ts';
import { ISLAND } from './config.ts';
import { heightAt } from './ground.ts';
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
  /** Looks at what stands in front, for climbing; without it the button only jumps. */ probe: Probe | null = null; /** What is being climbed, and how far, 0 to 1. */ climb: (Climb & { t: number; sx: number; sy: number; sz: number; v: number }) | null = null; /** Heights around, while one stands on something. */ private high: { x: number; z: number; h: Heights } | null = null;
  /** Hands and pockets allow it: not with a parcel. */ swims = false; /** In water too deep to stand in. */ swim = false; /** Wants to be at the bottom. */ dive = false; /** Where one last stood in water no deeper than to the knees, or on land. */ readonly dry = { x: SPAWN.x, z: SPAWN.z };
  onWater?: (into: boolean) => void;
  onLand?: (speed: number) => void;
  onStep?: () => void;
  private col: Collision;
  constructor(col: Collision) { this.col = col; this.y = floorAt(this.pos.x, this.pos.z); }

  place(x: number, z: number, yaw: number) { this.pos.set(x, 0, z); this.yaw = yaw; this.body = this.way = yaw; this.jam = 0; this.climb = this.high = null; this.swim = this.dive = false; this.dry.x = x; this.dry.z = z; this.vx = this.vz = 0; this.air = null; this.pitch = WORK_PITCH; this.pos.y = this.y = floorAt(x, z); }
  /** Up or over what is in front of one if it can be climbed, else a plain jump. True when it is a climb. */
  jump(): boolean {
    if (this.air !== null || this.climb) return false; const v = Math.hypot(this.vx, this.vz), a = v > 0.4 ? Math.atan2(-this.vx, -this.vz) : this.free ? this.body : this.yaw;
    // straight at it, or the way one was heading before it took the speed
    const c = this.probe && this.free ? look(this.col, floorAt, this.probe, this.pos, -Math.sin(a), -Math.cos(a), v, PLAYER.radius) ?? (this.jam > 0 || v < 0.4 ? look(this.col, floorAt, this.probe, this.pos, -Math.sin(this.way), -Math.cos(this.way), v, PLAYER.radius) : null) : null;
    if (!c) { this.air = 3.9; return false; } this.climb = { ...c, t: 0, sx: this.pos.x, sy: this.y, sz: this.pos.z, v }; this.air = 0; return true;
  }
  /** Along the ledge: the hands take hold, the body comes up after them, the feet go over. */
  private climbing(dt: number, c: NonNullable<Player['climb']>) {
    c.t = Math.min(1, c.t + dt / c.seconds); const t = c.t, up = c.top - c.sy, off = 0.36, k = (a: number, b: number) => smooth((t - a) / (b - a)), hx = c.ex - c.dx * off, hz = c.ez - c.dz * off; let gx: number, gz: number, y: number;
    if (c.kind === 'vault') { const f = t; gx = c.sx + (c.x - c.sx) * f; gz = c.sz + (c.z - c.sz) * f; const peak = c.sy + Math.max(0.12, up - 0.28); y = t < 0.5 ? c.sy + (peak - c.sy) * Math.sin(Math.PI * t) : c.y + (peak - c.y) * Math.sin(Math.PI * t); }
    else { const near = k(0, 0.2), over = c.kind === 'up' ? k(0.58, 0.96) : k(0.55, 0.9); gx = c.sx + (hx - c.sx) * near; gz = c.sz + (hz - c.sz) * near; gx += (c.x - gx) * over; gz += (c.z - gz) * over; const crest = c.kind === 'up' ? c.y : c.top - 0.12; y = c.sy + (crest - c.sy) * k(0.14, 0.7); if (c.kind === 'over') y += (Math.max(c.y, crest - 1.1) - crest) * k(0.74, 1); }
    this.speed = this.forward = 0; this.pos.set(gx, y, gz); this.y = y; const d = wrap(Math.atan2(-c.dx, -c.dz) - this.body); this.body += d * (1 - Math.exp(-dt * 14)); this.swing = 0;
    if (t < 1) return; this.climb = null; this.way = Math.atan2(-c.dx, -c.dz); const v = c.kind === 'vault' ? Math.min(3.2, c.v) : 0; this.vx = c.dx * v; this.vz = c.dz * v;
    if (c.kind === 'up') { this.air = null; this.survey(true); } else { const f = floorAt(gx, gz); if (y - f > 0.12) this.air = -2; else { this.air = null; this.y = this.pos.y = f; } this.onLand?.(2); }
  }
  /** Keeps the heights around while one stands on something, and lets go of them on the ground. */
  private survey(now = false) {
    const p = this.pos; if (!this.probe || !now && !this.high) return; if (!now && this.y < floorAt(p.x, p.z) + 0.12) { this.high = null; return; }
    if (now || Math.abs(p.x - this.high!.x) > EDGE || Math.abs(p.z - this.high!.z) > EDGE) { this.high = { x: p.x, z: p.z, h: this.probe.down(p.x, p.z, this.y + 1.5) }; rise(this.col, this.high.h, p.x, p.z); }
  }
  /** The floor for somebody down here: a bridge high enough to pass under is not one. */
  private bed(x: number, z: number) { const f = floorAt(x, z); return f > SEA_Y + UNDER && this.y < SEA_Y && x < INDOORS ? heightAt(x, z) : f; }
  /** In and out of the water. True while one swims. */
  private water(): boolean {
    const p = this.pos, d = this.swims || this.swim ? depthAt(p.x, p.z) : -9, was = this.swim, low = this.y < SEA_Y - (was ? 0.4 : FLOAT - 0.25);
    this.swim = low && d > (was ? STAND : FLOAT) && this.bed(p.x, p.z) < SEA_Y - STAND + 0.02; if (!this.swim) this.dive = false; else { this.air = null; this.high = null; }
    if (was !== this.swim) this.onWater?.(this.swim); if (d < 0.5 && this.air === null) { this.dry.x = p.x; this.dry.z = p.z; } return this.swim;
  }
  /** Out of the water onto a landing or a jetty right ahead, when it is low enough to pull oneself up. */
  out(): boolean {
    const p = this.pos; for (const a of [this.body, this.yaw]) { const dx = -Math.sin(a), dz = -Math.cos(a); for (let s = 0.2; s < 1.1; s += 0.1) { const top = this.bed(p.x + dx * s, p.z + dz * s); if (top < SEA_Y - 0.35) continue; if (top > SEA_Y + 1.1) break;
      const x = p.x + dx * (s + 0.55), z = p.z + dz * (s + 0.55), y = this.bed(x, z), q = { x, z }; this.col.resolve(q, PLAYER.radius * 0.9, top); if (Math.abs(y - top) > 0.3 || Math.hypot(q.x - x, q.z - z) > 0.06) break;
      this.climb = { kind: 'up', on: { t: 'c', x, z, r: 0.1 }, top, ex: p.x + dx * s, ez: p.z + dz * s, dx, dz, x, z, y, seconds: 1.5, t: 0, sx: p.x, sy: this.y, sz: p.z, v: 0 }; this.swim = this.dive = false; this.air = 0; this.onWater?.(false); return true; } }
    return false;
  }
  /** What the feet rest on: the ground, or what one has climbed. */
  private under(): number {
    const p = this.pos, low = this.bed(p.x, p.z), H = this.high; if (!H) return low; let m = low;
    if (this.col.around(p.x, p.z).some(c => c.up !== undefined && this.y > c.up - 0.55 && inside(c, p.x, p.z, 0.14))) for (const [a, b] of [[0, 0], [0.11, 0], [-0.11, 0], [0, 0.11], [0, -0.11]]) { const y = H.h(p.x + a, p.z + b); if (y < this.y + 0.55) m = Math.max(m, y); } return m;
  }
  /** Carried along by a vehicle. */
  ride(y: number, yaw: number) { this.climb = this.high = null; this.swim = this.dive = false; this.dry.x = this.pos.x; this.dry.z = this.pos.z; this.y = this.pos.y = y; this.body = this.way = yaw; this.vx = this.vz = this.speed = this.forward = 0; this.air = null; }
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
    let v = Math.hypot(this.vx, this.vz), h = v > 0.15 ? Math.atan2(-this.vx, -this.vz) : push < 0.05 ? this.body : this.way, want = push < 0.05 ? 0 : this.swim ? this.stroke(sprint) * Math.max(0.5, push) : sprint ? GAIT.sprint * Math.max(0.55, push) : paceOf(push);
    if (this.jam > 0 && want > 0) v = Math.max(v, Math.min(want, 0.6)); // held by a wall: enough of a push to begin sliding along it
    if (want > 0) { const d = wrap(Math.atan2(-dx, -dz) - h), off = Math.abs(d), rate = TURN + (SWING - TURN) * smooth(v / GAIT.sprint); if (off > 2.1 && v > 1.3) want = 0; else { h += Math.sign(d) * Math.min(off, rate * dt * Math.min(1, 0.35 + off * 1.6)); want *= 1 - 0.55 * smooth((off - 0.5) / 1.6); } }
    if (!this.swim) want *= this.wade; const dv = want - v, top = this.swim ? 1.7 : dv > 0 ? (v < GAIT.jog ? GAIN : PUSH) : STOP, a = Math.sign(dv) * Math.min(top, Math.abs(dv) * 9); this.gain += (a - this.gain) * (1 - Math.exp(-dt * 22)); if (this.gain * dv < 0) this.gain = 0;
    const s = this.gain * dt; v = Math.abs(s) > Math.abs(dv) ? want : v + s; if (want === 0 && v < 0.06) v = 0; this.way = h; this.vx = -Math.sin(h) * v; this.vz = -Math.cos(h) * v;
  }
  private stroke(fast: boolean) { return this.dive ? PACE.dive * (fast ? 1.35 : 1) : fast ? PACE.fast : PACE.swim; }
  /** Water round the legs slows one down. */ private wade = 1;
  move(dt: number, mx: number, my: number, sprint: boolean, cutting: boolean, load: number, s: GameState) {
    if (this.climb) return this.climbing(dt, this.climb); this.survey(); const wet = ISLAND.on && this.water(); this.wade = ISLAND.on && !wet && this.y < SEA_Y - 0.25 ? 1 - 0.55 * smooth((SEA_Y - this.y - 0.25) / 0.9) : 1;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    const shape = TOOL_SHAPE[s.tool];
    let max: number = cutting ? shape.walk : PLAYER.walk * (sprint ? (this.free ? 2.1 : 1.55) : 1);
    // Walk no faster than the blade can clear what is under it, so thick grass resists and nothing is left ragged.
    if (cutting && load > 0.02) max = Math.min(max, Math.max(0.75, (shape.depth * STATS.speed[s.levels.speed]) / load));
    if (wet) max = this.stroke(sprint); else max *= this.wade;
    const sn = Math.sin(this.yaw), cs = Math.cos(this.yaw);
    const back = my < 0 ? 0.75 : 1;
    const tx = (mx * cs - my * back * sn) * max, tz = (-mx * sn - my * back * cs) * max;
    if (this.free && !cutting && !this.facing) this.steer(dt, mx * cs - my * sn, -mx * sn - my * cs, Math.min(1, len), sprint);
    else { const k = 1 - Math.exp(-dt * (wet ? 2.6 : len > 0.01 ? 9 : 12)); this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k; }
    const ox = this.pos.x, oz = this.pos.z;
    const n = Math.max(1, Math.ceil((Math.hypot(this.vx, this.vz) * dt) / 0.15));
    for (let i = 0; i < n; i++) {
      const px = this.pos.x, pz = this.pos.z; this.pos.x += (this.vx * dt) / n; this.pos.z += (this.vz * dt) / n;
      this.col.resolve(this.pos, PLAYER.radius, this.high ? this.y : undefined, this.swims || wet ? OUT : undefined);
      // a quay, a jetty or a stair stands in the way of whoever is down in the water
      if (this.y < SEA_Y - 0.9 && this.air === null && this.pos.x < INDOORS) { const { x, z } = this.pos, wall = (a: number, b: number) => this.bed(a, b) > this.y + 0.85; if (wall(x, z)) { if (!wall(x, pz)) this.pos.z = pz; else if (!wall(px, z)) this.pos.x = px; else if (!wall(px, pz)) { this.pos.x = px; this.pos.z = pz; } } }
    }
    if (len > 0.3 && Math.hypot(this.pos.x - ox, this.pos.z - oz) < 0.25 * dt) { if ((this.jam += dt) > 0.7 && !this.high && !wet) { this.jam = 0; this.col.free(this.pos, PLAYER.radius); } } else this.jam = 0;
    const dx = this.pos.x - ox, dz = this.pos.z - oz;
    this.speed = dt > 0 ? Math.hypot(dx, dz) / dt : 0;
    this.forward = dt > 0 ? -(dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / dt : 0;
    if (dt > 0 && this.speed < Math.hypot(this.vx, this.vz) * 0.98) { this.vx = dx / dt; this.vz = dz / dt; } // slide, don't store speed into walls
    const before = Math.floor(this.bob / Math.PI);
    this.bob += this.speed * dt * Math.PI / (0.35 + 0.26 * this.speed); // once per step, as long as the feet take them
    if (Math.floor(this.bob / Math.PI) !== before && this.speed > 0.4 && this.air === null && !wet) this.onStep?.();
    this.amp += (Math.min(1, this.speed / 3) - this.amp) * (1 - Math.exp(-dt * 6));
    if (wet && this.swim) { const low = heightAt(this.pos.x, this.pos.z) - 0.55, top = SEA_Y - CHIN, y = this.dive ? Math.min(top - 0.55, low) : top; this.y += Math.max(-1.5 * dt, Math.min(1.7 * dt, (y - this.y) * (1 - Math.exp(-dt * 3.2)))); this.pos.y = this.y; return; }
    const floor = this.under();
    if (this.air === null && this.y - floor > (this.high ? 0.3 : 0.45)) this.air = 0; // walked off an edge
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
