/** The camera: in the player's eyes, over the shoulder, or behind what they ride. */
import * as THREE from 'three';
import type { Collision } from './collide.ts';
import { floorAt, heightAt } from './ground.ts';
import { SEA_Y } from './town.ts';

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export class View {
  /** 0 in the eyes, 1 fully behind. */
  back = 1;
  /** How far the camera really is from its pivot. Close up, the body would fill the picture. */
  dist = 0;
  /** Height the camera stays under inside a room. */
  ceil = Infinity;
  private col: Collision; private look = 9; private wide = 0; private lift = 0; private y = NaN;
  constructor(col: Collision) { this.col = col; }
  /** After a jump to another place. */
  cut() { this.y = NaN; this.dist = 99; this.look = 9; }

  /** Everything ends here: a pivot, a direction and a wanted distance. Walls shorten it at once, and it eases out again. */
  private put(cam: THREE.PerspectiveCamera, x: number, y: number, z: number, yaw: number, pitch: number, want: number, side: number, dt: number) {
    const sn = Math.sin(yaw), cs = Math.cos(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), { col } = this;
    while (side > 0.02 && col.blocks(x + cs * side * 1.3, z - sn * side * 1.3, 0.2, y)) side *= 0.5;
    const px = x + cs * side, pz = z - sn * side; let free = 0;
    for (; free < want; free += 0.12) { const s = free + 0.12, h = y - sp * s; if (h > this.ceil || (h < 9 && col.blocks(px + sn * cp * s, pz + cs * cp * s, 0.24, h))) break; }
    free = Math.min(free, want); this.dist = this.dist > free ? free : this.dist + (free - this.dist) * (1 - Math.exp(-dt * 5));
    const d = this.dist, cx = px + sn * cp * d, cz = pz + cs * cp * d, deck = floorAt(cx, cz), low = (deck > y + 1.3 && y < SEA_Y + 1.2 ? heightAt(cx, cz) : deck) + 0.28, raw = y - sp * d;
    const up = Math.max(0, low - raw); this.lift = up > this.lift ? up : this.lift + (up - this.lift) * (1 - Math.exp(-dt * 6));
    cam.position.set(cx, raw + this.lift, cz); cam.rotation.set(pitch - Math.atan2(this.lift, Math.max(1, d)) * 0.8, yaw, 0, 'YXZ');
  }
  private fov(cam: THREE.PerspectiveCamera, base: number, wide: number, dt: number) {
    this.wide += (wide - this.wide) * (1 - Math.exp(-dt * 3)); const f = base + this.wide; if (Math.abs(cam.fov - f) > 0.02) { cam.fov = f; cam.updateProjectionMatrix(); }
  }
  private level(y: number, dt: number) { this.y = Number.isNaN(this.y) || Math.abs(y - this.y) > 2.5 ? y : this.y + (y - this.y) * (1 - Math.exp(-dt * 11)); return this.y; }

  walk(cam: THREE.PerspectiveCamera, p: { x: number; y: number; z: number }, yaw: number, pitch: number, run: number, fov: number, dt: number) {
    const near = Math.max(0, pitch); // looking up brings the camera down and closer
    this.put(cam, p.x, this.level(p.y, dt) + 1.5 - near * 0.25, p.z, yaw, pitch, 2.75 - near * 1.1 + run * 0.35, 0.36, dt); this.fov(cam, fov - 6, run * 4, dt);
  }
  /** Turns with the vehicle, and swings back behind it a moment after the player stops looking around. Gives the new view direction. */
  chase(cam: THREE.PerspectiveCamera, v: { x: number; y: number; z: number; yaw: number; speed: number; turned: number; car: boolean }, aim: { yaw: number; pitch: number }, looked: number, fov: number, calm: boolean, dt: number) {
    this.look = looked > 0.0008 ? 0 : this.look + dt; const sp = Math.abs(v.speed);
    aim.yaw += v.turned * 0.8;
    if (this.look > 1 && sp > 0.8) { const k = 1 - Math.exp(-dt * (1.2 + Math.min(2.6, sp * 0.2))); aim.yaw += wrap(v.yaw - aim.yaw) * k; aim.pitch += ((v.car ? -0.15 : -0.17) - aim.pitch) * k; }
    aim.pitch = Math.min(0.35, Math.max(-1.1, aim.pitch));
    this.put(cam, v.x, this.level(v.y, dt) + (v.car ? 1.12 : 1.3), v.z, aim.yaw, aim.pitch, (v.car ? 5.3 : 3.7) + (calm ? 0 : Math.min(1.3, sp * 0.035)), 0, dt); this.fov(cam, fov - 6, calm ? 0 : Math.min(13, sp * 0.42), dt);
  }
  eyes(cam: THREE.PerspectiveCamera, fov: number, dt: number) { this.dist = 0; this.fov(cam, fov, 0, dt); }
}
