/** Who rides behind the player: waits at the kerb, walks over, climbs on, and walks off at the end. */
import { MOVING } from '../env/sun.ts';
import * as THREE from 'three';
import { STOPS, type Fares } from '../core/fares.ts';
import { floorAt } from '../core/ground.ts';
import type { Ctx } from '../core/types.ts';
import { Human } from '../people/human.ts';
import type { Motion } from '../people/types.ts';
import type { Build, Seat } from '../vehicles/types.ts';
import { townLook } from './looks.ts';

/** The place behind the rider, from the rider's own: a little higher, hands on the rider's waist, feet on the pegs. */
export function pillion(b: Build): Seat {
  const s = b.seat, z = s.hip[2] + 0.33, y = s.hip[1] + 0.03;
  return { hip: [0, y, z], hands: [[0.17, y + 0.17, z - 0.27], [-0.17, y + 0.17, z - 0.27]], feet: [[0.2, 0.34, z - 0.14], [-0.2, 0.34, z - 0.14]], lean: 0.04, door: [-0.62, 0, z], ...b.pillion };
}
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), ON = 1.25;
export interface Under { tilt: THREE.Object3D; build: Build; x: number; z: number; yaw: number; v: number }

export class Passenger {
  private ctx: Ctx; private made = new Map<number, Human>(); private now: Human | null = null; private who = -1;
  private motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null, emote: null };
  private x = 0; private z = 0; private yaw = 0; private t = 0; private wave = 0; private seat: Seat | null = null; private side = 1; private stay = 0; private old = false;
  constructor(ctx: Ctx) { this.ctx = ctx; MOVING.add(() => this.now?.root); }

  /** Where whoever rides or waits is heard from, and whose voice it is. */
  get mouth(): { x: number; y: number; z: number; build: 'a' | 'b' } | null { const h = this.now; if (!h) return null; const p = h.root.getWorldPosition(this.head); p.y += 1.45; return { x: p.x, y: p.y, z: p.z, build: h.look.build }; }
  speak(open: number) { if (this.now) this.now.talk = open; } private head = new THREE.Vector3();
  /** On show now, for tests. */
  get at() { return this.now && { x: this.x, z: this.z, t: this.t }; }
  private dress(who: number) {
    if (this.now && this.who === who) return; this.hide(); let h = this.made.get(who);
    if (!h) { if (this.made.size > 2) for (const [k, o] of this.made) { this.made.delete(k); o.dispose(); break; } const q = this.ctx.quality.id; h = new Human(townLook(who, true), q === 'low' ? 0.25 : q === 'medium' ? 0.5 : 0.65); h.root.name = 'passenger'; this.made.set(who, h); }
    this.now = h; this.who = who; h.root.visible = true; this.ctx.scene.add(h.root); this.t = 0; this.motion.seat = null; this.motion.helmet = false;
  }
  private hide() { if (this.now) { this.now.root.visible = false; this.now.root.removeFromParent(); this.now = null; } this.who = -1; }
  clear() { this.hide(); this.old = false; }
  private door(u: Under, side: number) { const s = this.seat!.door, sn = Math.sin(u.yaw), cs = Math.cos(u.yaw), x = s[0] * side; return { x: u.x + cs * x + sn * s[2], z: u.z - sn * x + cs * s[2] }; }
  /** A step toward a place; true once there. */
  private walk(to: { x: number; z: number }, dt: number): boolean {
    const dx = to.x - this.x, dz = to.z - this.z, d = Math.hypot(dx, dz), step = 1.55 * dt; if (d < 0.03) { this.motion.speed = 0; return true; }
    this.yaw += wrap(Math.atan2(-dx, -dz) - this.yaw) * (1 - Math.exp(-dt * 9)); const k = Math.min(1, step / d); this.x += dx * k; this.z += dz * k; this.motion.speed = 1.55; return k >= 1;
  }
  private turn(yaw: number, dt: number) { this.yaw += wrap(yaw - this.yaw) * (1 - Math.exp(-dt * 6)); }

  update(dt: number, f: Fares, u: Under | null) {
    const m = this.motion, g = f.fare;
    if (g && f.phase === 'calls' && this.who !== g.who) { const s = STOPS[g.from]; this.old = false; this.dress(g.who); this.x = s.x; this.z = s.z; this.yaw = s.yaw; this.wave = 1; }
    if (!this.now) return; const h = this.now; m.speed = 0;
    if (f.phase === 'calls' && u) { // look at the bike and wave it over
      const dx = u.x - this.x, dz = u.z - this.z, d = Math.hypot(dx, dz); if (d < 45) { this.turn(Math.atan2(-dx, -dz), dt); this.wave -= dt; if (this.wave <= 0) { m.emote = m.emote ? null : 'wave'; this.wave = m.emote ? 2.6 : 1.4; } }
    } else if (f.phase === 'boards' && u) {
      m.emote = null;
      if (!m.seat) { this.seat = pillion(u.build); const a = this.door(u, 1), b = this.door(u, -1); this.side = Math.hypot(a.x - this.x, a.z - this.z) <= Math.hypot(b.x - this.x, b.z - this.z) ? 1 : -1; if (this.walk(this.door(u, this.side), dt)) this.mount(u); }
      if (m.seat) { this.t = Math.min(1, this.t + dt / ON); if (this.t >= 1) f.seated(); }
    } else if (f.phase === 'leaves' && u && m.seat) {
      this.t = Math.max(0, this.t - dt / ON); if (this.t <= 0) { const q = this.door(u, this.side); this.x = q.x; this.z = q.z; this.yaw = u.yaw; m.seat = null; m.helmet = false; this.ctx.scene.add(h.root); this.stay = 0; this.old = true; f.gone(); }
    } else if (f.phase === 'none' || !u) {
      if (m.seat) { const p = new THREE.Vector3(); h.root.getWorldPosition(p); this.x = p.x - 0.8; this.z = p.z; m.seat = null; m.helmet = false; this.ctx.scene.add(h.root); this.old = true; this.stay = 0; } // left behind
      if (this.old) { this.after(dt); if (!this.now) return; }
    }
    if (m.seat && u) { m.seat.t = this.t; m.seat.speed = u.v; m.helmet = this.t > 0.35; if (h.root.parent !== u.tilt) u.tilt.add(h.root); h.root.position.set(0, 0, 0); h.root.rotation.set(0, 0, 0); }
    else { h.root.position.set(this.x, floorAt(this.x, this.z), this.z); h.root.rotation.set(0, this.yaw, 0); }
    h.update(dt, m);
  }
  private mount(u: Under) { let s = this.seat!; if (this.side < 0) s = { ...s, door: [-s.door[0], s.door[1], s.door[2]] }; this.t = 0; this.motion.speed = 0; this.motion.seat = { kind: 'bike', seat: s, t: 0, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: u.v }; }
  /** Onto the pavement, a wave goodbye, and gone once nobody looks. */
  private after(dt: number) {
    const m = this.motion, s = STOPS.reduce((a, b) => Math.hypot(a.x - this.x, a.z - this.z) < Math.hypot(b.x - this.x, b.z - this.z) ? a : b), c = this.ctx.camera.position; this.stay += dt;
    if (this.walk(s, dt)) { this.turn(s.yaw, dt); m.emote = this.stay < 6 ? 'wave' : null; } const d = Math.hypot(c.x - this.x, c.z - this.z); if (this.stay > 40 || this.stay > 7 && d > 30) this.clear();
  }
}
