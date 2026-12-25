import * as THREE from 'three';
import { ISLAND } from '../core/config.ts';
import { floorAt } from '../core/ground.ts';
import { SEA_Y } from '../core/town.ts';
import type { Quality } from '../core/types.ts';
import { SUN_COLOR, SUN_DIR, SUN_INTENSITY } from './atmosphere.ts';

/** Lets a module change what it shows just before the main picture and before each shadow map. */
export type Pass = 'main' | 'near' | 'far';
export const PASSES = new Set<(p: Pass) => void>();
const announce = (l: THREE.DirectionalLight, p: Pass) => { const s = l.shadow, own = s.updateMatrices.bind(s); s.updateMatrices = (...a) => { for (const f of PASSES) f(p); own(...a); }; };

/**
 * The sun. Two lights share one direction: `near` is a crisp map around the player drawn every frame,
 * `far` covers the whole property and is redrawn only now and then. The patched light chunk
 * (atmosphere.ts) blends them and shades only once. Low quality has a single wide map.
 */
export class Sun {
  readonly near = new THREE.DirectionalLight(SUN_COLOR, SUN_INTENSITY);
  readonly far = new THREE.DirectionalLight(SUN_COLOR, SUN_INTENSITY);
  private inv = new THREE.Matrix4();
  private basis = new THREE.Matrix4();
  private p = new THREE.Vector3();
  private fwd = new THREE.Vector3();
  private farAt = new THREE.Vector3(1e9, 0, 0);
  private farAge = 0;
  private cascades = true;
  private room: { x: number; z: number; half: number } | null = null; private size = 2048;

  constructor(scene: THREE.Scene) {
    this.near.name = 'sun'; this.far.name = 'sun-far-cascade';
    this.basis.lookAt(SUN_DIR, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
    this.inv.copy(this.basis).invert();
    announce(this.near, 'near'); announce(this.far, 'far');
    scene.add(this.near, this.near.target, this.far, this.far.target);
  }

  setQuality(q: Quality) {
    this.cascades = q.shadowMap >= 1536;
    const set = (l: THREE.DirectionalLight, half: number, size: number, bias: number, nb: number, radius: number) => {
      const c = l.shadow.camera;
      c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = 230;
      c.updateProjectionMatrix();
      if (l.shadow.mapSize.x !== size) { l.shadow.mapSize.set(size, size); l.shadow.map?.depthTexture?.dispose(); l.shadow.map?.dispose(); l.shadow.map = null; }
      l.shadow.bias = bias; l.shadow.normalBias = nb; l.shadow.radius = radius;
    };
    this.near.castShadow = q.shadowMap > 0;
    this.far.castShadow = this.far.visible = this.cascades;
    this.far.shadow.autoUpdate = false;
    this.near.shadow.autoUpdate = this.cascades;
    if (this.cascades) {
      set(this.near, 15, q.shadowMap, -0.00005, 0.022, q.shadowMap >= 4096 ? 3 : 1.8);
      set(this.far, 72, q.shadowMap, -0.0004, 0.09, 1.1);
    } else set(this.near, 26, Math.max(512, q.shadowMap), -0.0002, 0.055, 1.3);
    this.farAt.x = 1e9; this.size = Math.max(512, q.shadowMap); if (this.room) this.indoors(this.room);
  }
  /** Inside a room one sharp map stays on it, fine enough for the slats of a shutter. Null outside again. */
  indoors(room: { x: number; z: number; half: number } | null) {
    const half = room?.half ?? (this.cascades ? 15 : 26), c = this.near.shadow.camera, s = this.near.shadow; this.room = room; this.farAt.x = 1e9; this.farAge = 9;
    c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix();
    s.normalBias = room ? 0.015 : this.cascades ? 0.022 : 0.055; s.bias = room ? -0.00004 : this.cascades ? -0.00005 : -0.0002; s.radius = room ? 1.6 : !this.cascades ? 1.3 : this.size >= 4096 ? 3 : 1.8;
  }

  /** Centre a light's box on a point, snapped to whole shadow texels so edges never crawl. */
  private place(l: THREE.DirectionalLight, c: THREE.Vector3) {
    const cam = l.shadow.camera, texel = (cam.right - cam.left) / l.shadow.mapSize.x;
    const p = this.p.copy(c).applyMatrix4(this.inv);
    p.x = Math.round(p.x / texel) * texel; p.y = Math.round(p.y / texel) * texel; p.z = Math.round(p.z);
    p.applyMatrix4(this.basis);
    l.target.position.copy(p);
    l.position.copy(p).addScaledVector(SUN_DIR, 115);
    l.updateMatrixWorld(); l.target.updateMatrixWorld();
  }

  update(dt: number, cam: THREE.Camera) {
    if (this.room) { this.farAge += dt; if (this.cascades || this.farAge > 0.12) { this.farAge = 0; this.place(this.near, this.farAt.set(this.room.x, 1.2, this.room.z)); this.near.shadow.needsUpdate = true; this.farAt.x = 1e9; } return; }
    cam.getWorldDirection(this.fwd); this.fwd.y = 0;
    const c = this.fwd.normalize().multiplyScalar(this.cascades ? 8.5 : 15).add(cam.position);
    // out on the island the maps follow the land up and down, and the far one goes along everywhere
    const away = ISLAND.on && (Math.abs(cam.position.x) > 74 || cam.position.z > -56 || cam.position.z < -190);
    c.y = away ? Math.max(SEA_Y, floorAt(c.x, c.z)) + 0.5 : 0.5;
    if (!this.cascades) {
      // Weak devices: one map, redrawn a few times a second instead of every frame.
      this.farAge += dt;
      const d = Math.hypot(c.x - this.farAt.x, c.z - this.farAt.z);
      if (d > 6 || (this.farAge > 0.3 && d > 1) || this.farAge > 1.5) {
        this.farAt.copy(c); this.farAge = 0;
        this.place(this.near, c);
        this.near.shadow.needsUpdate = true;
      }
      return;
    }
    this.place(this.near, c);
    this.farAge += dt;
    const town = cam.position.z < -26; // the far map follows the player into town
    if (away) {
      const x = cam.position.x + this.fwd.x * 4.5, z = cam.position.z + this.fwd.z * 4.5;
      if (Math.hypot(x - this.farAt.x, z - this.farAt.z) > 14 || this.farAge > 4) { this.farAt.set(x, Math.max(SEA_Y, floorAt(x, z)) + 0.5, z); this.farAge = 0; this.place(this.far, this.farAt); this.far.shadow.needsUpdate = true; }
      return;
    }
    const x = town ? Math.max(-40, Math.min(40, cam.position.x)) : Math.max(-14, Math.min(10, cam.position.x)), z = town ? Math.max(-128, Math.min(-74, cam.position.z - 14)) : Math.max(4, Math.min(34, cam.position.z));
    if (Math.hypot(x - this.farAt.x, z - this.farAt.z) > 5 || this.farAge > 4) {
      this.farAt.set(x, 0.5, z); this.farAge = 0;
      this.place(this.far, this.farAt);
      this.far.shadow.needsUpdate = true;
    }
  }
}
