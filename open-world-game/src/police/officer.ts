/** The officers. A plain stand-in in the colours of the traffic police, until the figures with the real uniform take its place here. */
import * as THREE from 'three';
import { Human } from '../people/human.ts';
import type { Emote, Look, Motion } from '../people/types.ts';
import { DEFAULT_LOOK } from '../people/look.ts';

export type Pose = 'halt' | 'direct' | 'waveon' | 'point' | 'salute' | 'write';
export interface Officer { readonly root: THREE.Object3D; update(dt: number, m: Motion): void; dispose(): void }
const POSES: Record<Pose, Emote | null> = { halt: 'wave', direct: null, waveon: 'wave', point: null, salute: 'wave', write: null };
const look = (b: boolean): Look => ({ ...DEFAULT_LOOK, build: b ? 'b' : 'a', hair: b ? 'low' : 'crew', top: 'office', topColor: 0xcfae6c, bottom: 'slacks', bottomColor: 0xc2a262, shoes: 'sneakers', shoeColor: 0x1a1a1b, hat: 'none', neck: 'none', bag: 'none' }) as Look;
/** The white helmet is worn by a stand-in all the time. */
const makeOfficer = (b: boolean, detail: number): Officer => new Human(look(b), detail);
/** One officer in the world: walks, stands, rides. */
export class Guard {
  x = 0; z = 0; y = 0; yaw = 0; pose: Pose | null = null; goal: { x: number; z: number; run?: boolean } | null = null; readonly motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: true, hold: null, emote: null }; readonly body: Officer;
  constructor(b: boolean, detail: number, home: THREE.Object3D) { this.body = makeOfficer(b, detail); this.body.root.name = 'officer'; this.body.root.visible = false; home.add(this.body.root); }
  put(x: number, z: number, yaw: number) { this.x = x; this.z = z; this.yaw = yaw; this.goal = null; this.motion.speed = 0; }
  face(x: number, z: number, dt: number) { const a = Math.atan2(this.x - x, this.z - z) - this.yaw; this.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 7)); }
  /** Walks to the goal, round what stands in the way. True once there. */
  walk(dt: number, resolve: (p: { x: number; z: number }) => void): boolean {
    const g = this.goal, m = this.motion; if (!g) { m.speed = 0; return true; } const d = Math.hypot(g.x - this.x, g.z - this.z); if (d < 0.25) { this.goal = null; m.speed = 0; return true; }
    m.speed += ((g.run ? 4.3 : 1.7) - m.speed) * (1 - Math.exp(-dt * 6)); this.face(g.x, g.z, dt); const s = Math.min(d, m.speed * dt), p = { x: this.x + ((g.x - this.x) / d) * s, z: this.z + ((g.z - this.z) / d) * s }; resolve(p); this.x = p.x; this.z = p.z; return false;
  }
  draw(dt: number, on: boolean) { const r = this.body.root, m = this.motion; r.visible = on; if (!on) return; if (!m.seat) { r.position.set(this.x, this.y, this.z); r.rotation.set(0, this.yaw, 0); m.emote = m.speed < 0.3 && this.pose ? POSES[this.pose] : null; } this.body.update(dt, m); }
}
