import * as THREE from 'three';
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
      set(this.near, 15, q.shadowMap, -0.0004, 0.018, q.shadowMap >= 4096 ? 3 : 1.8);
      set(this.far, 72, q.shadowMap, -0.0009, 0.09, 1.1);
    } else set(this.near, 26, Math.max(512, q.shadowMap), -0.001, 0.05, 1.3);
    this.farAt.x = 1e9;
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
    cam.getWorldDirection(this.fwd); this.fwd.y = 0;
    const c = this.fwd.normalize().multiplyScalar(this.cascades ? 8.5 : 15).add(cam.position);
    c.y = 0.5;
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
    const x = town ? Math.max(-40, Math.min(40, cam.position.x)) : Math.max(-14, Math.min(10, cam.position.x)), z = town ? Math.max(-128, Math.min(-74, cam.position.z - 14)) : Math.max(4, Math.min(34, cam.position.z));
    if (Math.hypot(x - this.farAt.x, z - this.farAt.z) > 5 || this.farAge > 4) {
      this.farAt.set(x, 0.5, z); this.farAge = 0;
      this.place(this.far, this.farAt);
      this.far.shadow.needsUpdate = true;
    }
  }
}
