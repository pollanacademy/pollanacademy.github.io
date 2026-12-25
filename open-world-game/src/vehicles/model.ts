/** Turns a model into meshes that share one material, ready to be steered, rolled and repainted. */
import * as THREE from 'three';
import type { Kit } from '../world/kit.ts';
import { tintedGlass, vehicleMaterial, type VehicleMaterial } from './paint.ts';
import type { Built } from './types.ts';

export function geometry(k: Kit): THREE.BufferGeometry { const g = k.build(); g.deleteAttribute('aH'); g.deleteAttribute('uv'); return g; }
export interface Shape { body: THREE.BufferGeometry; glass: THREE.BufferGeometry; steer?: THREE.BufferGeometry; doors: [THREE.BufferGeometry, THREE.BufferGeometry][]; wheel: THREE.BufferGeometry[]; built: Omit<Built, 'body' | 'glass' | 'wheel'> }
export function shape(b: Built): Shape {
  return { body: geometry(b.body), glass: geometry(b.glass), steer: b.steer && geometry(b.steer.kit), doors: (b.doors ?? []).map(d => [geometry(d.kit), geometry(d.glass)]), wheel: b.wheel.map(geometry), built: { steer: b.steer, doors: b.doors } };
}
const UP = new THREE.Vector3(0, 1, 0);

export class Model {
  readonly root = new THREE.Group(); readonly tilt = new THREE.Group();
  readonly mat: VehicleMaterial; readonly glass: THREE.MeshStandardMaterial;
  private wheels: { hold: THREE.Group; spin: THREE.Object3D; front: boolean; r: number }[] = [];
  private bar?: THREE.Group; private col = new THREE.Quaternion(); private turnQ = new THREE.Quaternion();
  readonly doors: { g: THREE.Group; sign: number }[] = []; private roll = 0;
  /** `at` are the wheel centres, front ones first; two wheels make a bike. */
  constructor(s: Shape, at: [number, number, number][], radius: readonly number[], rich: boolean) {
    this.mat = vehicleMaterial(rich); this.glass = tintedGlass(rich); this.root.add(this.tilt);
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, glass = false) => { const m = new THREE.Mesh(g, glass ? this.glass : this.mat); m.castShadow = !glass; m.receiveShadow = !glass; if (glass) m.renderOrder = 3; p.add(m); return m; };
    add(this.tilt, s.body); if (s.glass.index!.count) add(this.tilt, s.glass, true);
    if (s.steer && s.built.steer) { this.bar = new THREE.Group(); this.bar.position.set(...s.built.steer.at); this.col.setFromUnitVectors(UP, new THREE.Vector3(...s.built.steer.axis)); this.bar.quaternion.copy(this.col); add(this.bar, s.steer); this.tilt.add(this.bar); }
    s.doors.forEach(([d, g], i) => { const o = s.built.doors![i], G = new THREE.Group(); G.position.set(...o.at); add(G, d); add(G, g, true); this.tilt.add(G); this.doors.push({ g: G, sign: o.sign }); });
    const bike = at.length === 2;
    at.forEach((p, i) => {
      const front = i < at.length / 2, hold = new THREE.Group(), spin = new THREE.Group(), m = add(spin, s.wheel[front ? 0 : 1]); if (!bike && p[0] < 0) m.rotation.y = Math.PI;
      if (bike && front && this.bar) { hold.position.set(p[0], p[1], p[2]).sub(this.bar.position).applyQuaternion(this.col.clone().invert()); hold.quaternion.copy(this.col).invert(); this.bar.add(hold); } else { hold.position.set(...p); this.tilt.add(hold); }
      hold.add(spin); this.wheels.push({ hold, spin, front, r: radius[front ? 0 : 1] });
    });
    this.root.name = 'vehicle';
  }
  /** `steer` is the angle of the front wheels, `dist` how far it rolled since last time. */
  pose(steer: number, dist: number, ratio: number) {
    this.roll += dist; const bike = this.wheels.length === 2;
    for (const w of this.wheels) { w.spin.rotation.x = -this.roll / w.r; if (w.front && !bike) w.hold.rotation.y = steer; }
    if (this.bar) this.bar.quaternion.copy(this.col).multiply(this.turnQ.setFromAxisAngle(UP, steer * ratio));
  }
  door(i: number, open: number) { const d = this.doors[i]; if (d) d.g.rotation.y = -d.sign * open; }
  paint(body: number, accent: number) { this.mat.look.paint.value.set(body); this.mat.look.accent.value.set(accent); }
  dispose() { this.mat.dispose(); this.glass.dispose(); this.root.removeFromParent(); }
}
