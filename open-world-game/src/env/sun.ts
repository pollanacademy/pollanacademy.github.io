import * as THREE from 'three';
import { ISLAND } from '../core/config.ts';
import { floorAt } from '../core/ground.ts';
import { SEA_Y } from '../core/town.ts';
import type { Quality } from '../core/types.ts';
import { air, SUN_COLOR, SUN_DIR, SUN_INTENSITY } from './air.ts';

/** Lets a module change what it shows just before the main picture and before each shadow map. */
/** On a phone 16 bits, which is 4 mm here, and next to nothing for the colour that nobody reads: each map goes through memory in every frame. */
const sheet = (size: number) => {
  const t = new THREE.WebGLRenderTarget(size, size, { format: THREE.RedFormat, depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedShortType) }), d = t.depthTexture!;
  d.format = THREE.DepthFormat; d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return t;
};
export type Pass = 'main' | 'near' | 'far';
export const PASSES = new Set<(p: Pass) => void>();
/** Roots of what moves: people, animals, vehicles on the road, the player. Phones draw these into the sharp map in every frame, also when the rest of it waits. */
export const MOVING = new Set<() => THREE.Object3D | null | undefined>();
const ALIVE = 3; // the layer they are picked by
const announce = (l: THREE.DirectionalLight, p: Pass) => { const s = l.shadow, make = s.updateMatrices.bind(s); s.updateMatrices = (...a) => { for (const f of PASSES) f(p); make(...a); }; };

/**
 * The sun. Two lights share one direction: `near` is a crisp map around the player drawn every frame (on phones only what moves),
 * `far` covers the whole property and is redrawn only now and then. The patched light chunk
 * (atmosphere.ts) blends them and shades only once. Low quality has a single wide map.
 */
export class Sun {
  readonly near = new THREE.DirectionalLight(SUN_COLOR, SUN_INTENSITY);
  readonly far = new THREE.DirectionalLight(SUN_COLOR, SUN_INTENSITY);
  private inv = new THREE.Matrix4();
  private basis = new THREE.Matrix4();
  private p = new THREE.Vector3();
  /** Where the light of the sharp map comes from, and of the wide one. They follow the sun in small steps and only when a map is drawn anyway. */
  private dir = new THREE.Vector3().copy(SUN_DIR); private wide = new THREE.Vector3().copy(SUN_DIR); private turned = new THREE.Vector3(); private readonly zero = new THREE.Vector3(); private readonly up = new THREE.Vector3(0, 1, 0);
  private fwd = new THREE.Vector3();
  private farAt = new THREE.Vector3(1e9, 0, 0);
  private farAge = 0;
  private cascades = true; private beat = 1; private n = 0; private nearAt = new THREE.Vector3(1e9, 0, 0);
  private room: { x: number; z: number; half: number; live?: boolean } | null = null; private size = 2048;

  /** The sharp map without anything that moves, for the frames in between, and how the next map is made: from the start, with a copy taken half way, or from that copy. */
  private still?: THREE.WebGLRenderTarget; private how: 'whole' | 'fresh' | 'again' = 'whole';
  private want(fresh: boolean) { this.how = this.beat < 2 ? 'whole' : fresh || !this.still ? 'fresh' : 'again'; this.near.shadow.needsUpdate = true; }

  private r: THREE.WebGLRenderer;
  constructor(scene: THREE.Scene, r: THREE.WebGLRenderer) {
    this.r = r;
    this.near.name = 'sun'; this.far.name = 'sun-far-cascade';
    announce(this.near, 'near'); announce(this.far, 'far');
    // Shadow and feet part as soon as the shadow of somebody walking waits a frame. So on a phone the still things wait, and whoever moves is drawn over a copy of them each time.
    const s = this.near.shadow, make = s.updateMatrices, mask = s.camera.layers, gone: THREE.Object3D[] = [];
    s.getViewportCount = () => (this.how === 'fresh' ? 2 : 1); // the renderer goes over the scene once for each
    s.updateMatrices = (...a) => {
      if (this.how === 'again') THREE.LightShadow.prototype.updateMatrices.apply(s, a); else make(...a);
      mask.set(0); if (this.how === 'whole') return;
      for (const f of MOVING) { const o = f(); if (!o) continue; o.traverse(q => q.layers.enable(ALIVE)); if (this.how === 'fresh' && o.visible) { o.visible = false; gone.push(o); } }
      if (this.how === 'fresh') mask.enable(ALIVE); else mask.set(ALIVE);
    };
    const all = new THREE.Vector4(0, 0, 1, 1);
    s.getViewport = i => {
      if (this.how === 'whole' || (this.how === 'fresh' && !i)) return all;
      const map = s.map!, size = map.width; if (this.still?.width !== size) { this.still?.depthTexture?.dispose(); this.still?.dispose(); this.still = sheet(size); r.initRenderTarget(this.still); }
      if (i) { r.copyTextureToTexture(map.depthTexture!, this.still.depthTexture!); for (const o of gone) o.visible = true; gone.length = 0; mask.set(ALIVE); this.how = 'whole'; } else r.copyTextureToTexture(this.still.depthTexture!, map.depthTexture!);
      r.setRenderTarget(map as THREE.WebGLRenderTarget); return all;
    };
    scene.add(this.near, this.near.target, this.far, this.far.target);
  }

  /** How strong the light is now and what colour it has. */
  shine(k = 1) { for (const l of [this.near, this.far]) { l.color.copy(air.light); l.intensity = air.power * k; } }
  /** Both maps from the start with the next picture. */
  renew() { this.how = 'whole'; this.farAt.x = this.nearAt.x = 1e9; this.near.shadow.needsUpdate = true; if (this.cascades) this.far.shadow.needsUpdate = true; }

  setQuality(q: Quality) {
    this.cascades = q.shadowMap >= 1536; this.beat = this.cascades ? q.beat ?? q.rest ?? 1 : 1; this.nearAt.x = 1e9; this.how = 'whole';
    if (this.still && (this.beat < 2 || this.still.width !== q.shadowMap)) { this.still.depthTexture?.dispose(); this.still.dispose(); this.still = undefined; }
    const set = (l: THREE.DirectionalLight, half: number, size: number, bias: number, nb: number, radius: number) => {
      const c = l.shadow.camera;
      c.left = c.bottom = -half; c.right = c.top = half; c.near = 1; c.far = 230;
      c.updateProjectionMatrix();
      if (l.shadow.mapSize.x !== size) { l.shadow.mapSize.set(size, size); l.shadow.map?.depthTexture?.dispose(); l.shadow.map?.dispose(); l.shadow.map = null; }
      if (this.beat > 1 && !l.shadow.map) { const t = sheet(size); l.shadow.map = t; this.r.initRenderTarget(t); } // at once: it may be read before the first shadow is drawn
      l.shadow.bias = bias; l.shadow.normalBias = nb; l.shadow.radius = radius;
    };
    this.near.castShadow = q.shadowMap > 0;
    this.far.castShadow = this.far.visible = this.cascades;
    this.far.shadow.autoUpdate = false;
    this.near.shadow.autoUpdate = this.cascades && this.beat < 2;
    if (this.cascades) {
      set(this.near, 15, q.shadowMap, -0.00005, 0.022, q.shadowMap >= 4096 ? 3 : 1.8);
      set(this.far, 72, q.shadowMap, -0.0004, 0.09, 1.1);
    } else set(this.near, 26, Math.max(512, q.shadowMap), -0.0002, 0.055, 1.3);
    this.farAt.x = 1e9; this.size = Math.max(512, q.shadowMap); if (this.room) this.indoors(this.room);
  }
  /** Inside a room one sharp map stays on it, fine enough for the slats of a shutter. Null outside again. */
  indoors(room: { x: number; z: number; half: number; live?: boolean } | null) {
    const half = room?.half ?? (this.cascades ? 15 : 26), c = this.near.shadow.camera, s = this.near.shadow; this.room = room; this.farAt.x = this.nearAt.x = 1e9; this.farAge = 9;
    c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix();
    s.normalBias = room ? 0.015 : this.cascades ? 0.022 : 0.055; s.bias = room ? -0.00004 : this.cascades ? -0.00005 : -0.0002; s.radius = room ? 1.6 : !this.cascades ? 1.3 : this.size >= 4096 ? 3 : 1.8;
  }

  /** Centre a light's box on a point, snapped to whole shadow texels so edges never crawl. */
  private place(l: THREE.DirectionalLight, c: THREE.Vector3) {
    const d = l === this.near ? this.dir : this.wide, to = this.room && !this.room.live ? SUN_DIR : air.dir; if (d.dot(to) < 0.99999) d.copy(to); // a quarter of a degree
    if (!this.turned.equals(d)) { this.turned.copy(d); this.basis.lookAt(d, this.zero, this.up); this.inv.copy(this.basis).invert(); }
    const cam = l.shadow.camera, texel = (cam.right - cam.left) / l.shadow.mapSize.x;
    const p = this.p.copy(c).applyMatrix4(this.inv);
    p.x = Math.round(p.x / texel) * texel; p.y = Math.round(p.y / texel) * texel; p.z = Math.round(p.z);
    p.applyMatrix4(this.basis);
    l.target.position.copy(p);
    l.position.copy(p).addScaledVector(d, 115);
    l.updateMatrixWorld(); l.target.updateMatrixWorld();
  }

  update(dt: number, cam: THREE.Camera) {
    if (this.room) { this.farAge += dt; if (this.beat > 1 ? ++this.n % this.beat === 0 || this.farAge > 5 : this.cascades || this.farAge > 0.12) { this.farAge = 0; this.place(this.near, this.farAt.set(this.room.x, 1.2, this.room.z)); this.want(true); this.farAt.x = 1e9; } else if (this.beat > 1) this.want(false); return; }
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
    this.farAge += dt;
    // Phones draw what stands still into the sharp map only every few frames, or at once when the view has jumped. The wide one takes its turn in between.
    const due = this.beat < 2 || ++this.n % this.beat === 0 || c.distanceTo(this.nearAt) > 3;
    if (due) { this.nearAt.copy(c); this.place(this.near, c); if (this.beat > 1) { this.want(true); if (this.farAt.x < 1e8) return; } } else this.want(false);
    const town = cam.position.z < -26; // the far map follows the player into town
    if (away) {
      const x = cam.position.x + this.fwd.x * 4.5, z = cam.position.z + this.fwd.z * 4.5;
      if (Math.hypot(x - this.farAt.x, z - this.farAt.z) > 14 || this.farAge > 4) { this.farAt.set(x, Math.max(SEA_Y, floorAt(x, z)) + 0.5, z); this.farAge = 0; this.place(this.far, this.farAt); this.far.shadow.needsUpdate = true; }
      return;
    }
    const x = town ? Math.max(-40, Math.min(40, cam.position.x)) : Math.max(-14, Math.min(10, cam.position.x)), z = town ? Math.max(-128, Math.min(-74, cam.position.z - 14)) : Math.max(4, Math.min(34, cam.position.z));
    if (Math.hypot(x - this.farAt.x, z - this.farAt.z) > (this.beat > 1 ? 9 : 5) || this.farAge > (this.beat > 1 ? 12 : 4)) {
      this.farAt.set(x, 0.5, z); this.farAge = 0;
      this.place(this.far, this.farAt);
      this.far.shadow.needsUpdate = true;
    }
  }
}
