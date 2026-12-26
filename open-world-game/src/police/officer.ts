/** The officers: uniform, badges and gear of the traffic police, and their signals. Until the uniform is loaded they wear plain clothes in its colours. */
import * as THREE from 'three';
import { Human } from '../people/human.ts';
import type { Look, Motion, Signal } from '../people/types.ts';
import type { Held } from '../people/real/kit.ts';
import { DEFAULT_LOOK } from '../people/look.ts';

export type Pose = 'halt' | 'direct' | 'waveon' | 'point' | 'salute' | 'write' | 'measure' | 'radio';
const POSES: Record<Pose, Signal> = { halt: 'halt', direct: 'direct', waveon: 'usher', point: 'point', salute: 'salute', write: 'write', measure: 'measure', radio: 'radio' }, HELD: Partial<Record<Pose, Held>> = { salute: null, write: 'pad', measure: 'radar' };
const look = (n: number): Look => ({ ...DEFAULT_LOOK, duty: n, face: n, build: 'a', hair: 'crew', top: 'office', topColor: 0xcfae6c, bottom: 'slacks', bottomColor: 0xc2a262, shoes: 'sneakers', shoeColor: 0x1a1a1b, hat: 'none', neck: 'none', bag: 'none' }) as Look;
/** pose, seconds, metres along the kerb */ const WATCH: readonly (readonly [Pose | null, number, number])[] = [[null, 4, 0], ['measure', 7, 0], [null, 3, 1.5], ['write', 6, 1.5], [null, 3, -1.2], ['radio', 5, -1.2], [null, 3, 0], ['waveon', 4, 0]];
/** One officer in the world: walks, stands, rides. */
export class Guard {
  x = 0; z = 0; y = 0; yaw = 0; pose: Pose | null = null; goal: { x: number; z: number; run?: boolean } | null = null; readonly motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: true, hold: null, emote: null }; readonly body: Human; private worn = ''; private readonly rider: boolean;
  /** `n`: which officer. `rider`: keeps the helmet on. */
  constructor(n: number, rider: boolean, detail: number, home: THREE.Object3D) { this.rider = rider; this.body = new Human(look(n), detail); this.body.root.name = 'officer'; this.body.root.visible = false; home.add(this.body.root); }
  /** What one does on a quiet watch: looks about, checks the speed, takes notes, speaks on the radio, walks a few steps. */
  private rota = 0; private left = 0; private step = 0;
  /** Where to stand now, given the post: along the kerb and back. */
  beat(p: { x: number; z: number; yaw: number }, dt: number): { x: number; z: number } { if ((this.left -= dt) <= 0) { this.rota = (this.rota + 1) % WATCH.length; const w = WATCH[this.rota]; this.left = w[1] * (0.8 + 0.4 * Math.random()); this.step = w[2]; } return { x: p.x + Math.cos(p.yaw) * this.step, z: p.z - Math.sin(p.yaw) * this.step }; }
  /** The pose that goes with it. */
  get watch(): Pose | null { return WATCH[this.rota][0]; }
  private look = 0; private until = 0;
  private glance(dt: number) { if ((this.until -= dt) <= 0) { this.until = 1.2 + Math.random() * 2.6; this.look = this.pose === null || this.pose === 'direct' ? (Math.random() - 0.5) * 1.7 : 0; } this.body.gaze = this.motion.speed > 0.4 ? 0 : this.look; this.body.talk = this.pose === 'radio' ? 0.35 + 0.35 * Math.sin(performance.now() / 90) * Math.sin(performance.now() / 370) : 0; }
  put(x: number, z: number, yaw: number) { this.x = x; this.z = z; this.yaw = yaw; this.goal = null; this.motion.speed = 0; }
  face(x: number, z: number, dt: number) { const a = Math.atan2(this.x - x, this.z - z) - this.yaw; this.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 7)); }
  /** Walks to the goal, round what stands in the way. True once there. */
  walk(dt: number, resolve: (p: { x: number; z: number }) => void): boolean {
    const g = this.goal, m = this.motion; if (!g) { m.speed = 0; return true; } const d = Math.hypot(g.x - this.x, g.z - this.z); if (d < 0.25) { this.goal = null; m.speed = 0; return true; }
    m.speed += ((g.run ? 4.3 : 1.7) - m.speed) * (1 - Math.exp(-dt * 6)); this.face(g.x, g.z, dt); const s = Math.min(d, m.speed * dt), p = { x: this.x + ((g.x - this.x) / d) * s, z: this.z + ((g.z - this.z) / d) * s }; resolve(p); this.x = p.x; this.z = p.z; return false;
  }
  draw(dt: number, on: boolean) { const r = this.body.root, m = this.motion; r.visible = on; if (!on) return; if (!m.seat) { r.position.set(this.x, this.y, this.z); r.rotation.set(0, this.yaw, 0); m.emote = m.speed < 0.3 && this.pose ? POSES[this.pose] : null; } const helmet = m.helmet = this.rider || !!m.seat, held = m.seat ? null : m.emote && this.pose && this.pose in HELD ? HELD[this.pose]! : 'baton', w = helmet + '' + held; if (w !== this.worn) { this.worn = w; this.body.carry(helmet ? 'helmet' : 'cap', held); } this.glance(dt); this.body.update(dt, m); }
}
