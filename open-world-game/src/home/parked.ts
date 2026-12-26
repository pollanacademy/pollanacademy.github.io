/** The vehicles that wait outside the home its owner lives in. Which ones is settled by the rules in home.ts; here they are put there and taken from there. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { sizeOf } from '../vehicles/garage.ts';
import type { Ride } from '../vehicles/ride.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { living, roomAt, shown, waiting, type Bay, type Home, type HomeState, type Kept } from './home.ts';
import { postAt } from './hall.ts';
import { shade } from './placed.ts';
import type { GarageState } from '../vehicles/garage.ts';

const NEAR = 48, FAR = 58;
interface Stands extends Kept { bay: Bay; gone(): void }
/** The nearest one that somebody at x, z could get on. */
function reach<T extends Stands>(list: T[], x: number, z: number): T | null {
  let best: T | null = null, r = 1e9; for (const p of list) { const c = Math.cos(p.bay.yaw), s = Math.sin(p.bay.yaw), dx = x - p.bay.x, dz = z - p.bay.z, a = Math.abs(dx * c - dz * s), b = Math.abs(dx * s + dz * c), big = sizeOf(p.id) === 'large'; if (a < (big ? 2.2 : 1.5) && b < (big ? 2.7 : 1.5) && a + b < r) { best = p; r = a + b; } }
  return best;
}
export class Parked {
  private list: Stands[] = []; private ride: Ride; private solid: Collider[]; private rest = 0;
  constructor(ride: Ride, solid: Collider[]) { this.ride = ride; this.solid = solid; }
  /** One at a time, so that no picture waits long for a new shape. */
  update(dt: number, s: HomeState, g: GarageState, x: number, z: number, outdoors: boolean) {
    const h = living(s), d = h && outdoors ? Math.min(...h.bays.map(b => Math.hypot(b.x - x, b.z - z))) : 1e9, want = d < (this.list.length ? FAR : NEAR) ? waiting(s, g).filter(w => BUILD[w.id]) : [];
    this.list = this.list.filter(p => { const q = want.find(w => w.id === p.id && w.bay === p.bay && w.paint === p.paint && w.plate === p.plate); if (!q) p.gone(); return q; });
    if ((this.rest -= dt) > 0) return; const n = want.find(w => !this.list.some(p => p.id === w.id)); if (!n) return; this.rest = 0.25;
    const { model, solid } = this.ride.put(n.id, n.paint, n.bay, n.plate); this.solid.push(solid); this.list.push({ ...n, gone: () => { model.dispose(); const i = this.solid.indexOf(solid); if (i >= 0) this.solid.splice(i, 1); } });
  }
  /** The one that somebody at x, z could get on. */
  near(x: number, z: number): { id: VehicleId; bay: Bay } | null {
    const best = reach(this.list, x, z); return best && { id: best.id, bay: best.bay };
  }
}
interface Shown extends Stands { n: number; root: THREE.Object3D }
/** What stands in the showroom garage, each vehicle on its place. */
export class Hall {
  readonly group = new THREE.Group(); private list: Shown[] = []; private ride: Ride; private solid: Collider[]; private home: Home; private few: number; private rest = 0;
  /** `few`: no more than this many are drawn at a time, the nearest. */
  constructor(home: Home, ride: Ride, solid: Collider[], few: number) { this.home = home; this.ride = ride; this.solid = solid; this.few = few; this.group.name = 'hall'; }
  update(dt: number, s: HomeState, g: GarageState, x: number, z: number) {
    const o = roomAt(this.home), want = shown(s, g, this.home); this.list = this.list.filter(p => { const q = want[p.n], stays = q?.id === p.id && q.paint === p.paint && q.plate === p.plate; if (!stays) p.gone(); return stays; });
    if ((this.rest -= dt) <= 0) { const n = want.findIndex((q, i) => q && BUILD[q.id] && !this.list.some(p => p.n === i)); if (n >= 0) { this.rest = 0.12; this.put(n, want[n]!, o); } }
    if (this.list.length > this.few) { const near = [...this.list].sort((a, b) => Math.hypot(a.bay.x - x, a.bay.z - z) - Math.hypot(b.bay.x - x, b.bay.z - z)); near.forEach((p, i) => { p.root.visible = i < this.few; }); } else for (const p of this.list) p.root.visible = true;
  }
  private put(n: number, v: Kept, o: { x: number; z: number }) {
    const b = this.home.stands![n], bay = { ...b, x: o.x + b.x, z: o.z + b.z }, { model, solid } = this.ride.put(v.id, v.paint, bay, v.plate), box = new THREE.Box3().setFromObject(model.root), under = b.big ? shade(2.35, 5) : shade(0.85, 2.2); under.position.x = b.x; under.position.z = b.z; under.rotation.y = b.yaw; this.group.add(under);
    // the middle of its length over the middle of the place
    const c = Math.cos(b.yaw), q = Math.sin(b.yaw), dx = (box.min.x + box.max.x) / 2 - bay.x, dz = (box.min.z + box.max.z) / 2 - bay.z, off = dx * q + dz * c; model.root.position.x -= off * q; model.root.position.z -= off * c; if (solid.t === 'b') { solid.x = bay.x; solid.z = bay.z; } model.root.updateMatrixWorld(true);
    this.solid.push(solid); this.list.push({ ...v, n, bay, root: model.root, gone: () => { model.dispose(); under.removeFromParent(); under.geometry.dispose(); const i = this.solid.indexOf(solid); if (i >= 0) this.solid.splice(i, 1); } });
  }
  /** The vehicle one could get on from x, z. */
  near(x: number, z: number): VehicleId | null { return reach(this.list, x, z)?.id ?? null; }
  /** The place whose post is in reach. */
  post(x: number, z: number): number { const o = roomAt(this.home); return this.home.stands!.findIndex(b => { const p = postAt(b); return Math.hypot(x - o.x - p.x, z - o.z - p.z) < 0.8; }); }
  dispose() { for (const p of this.list) p.gone(); this.list = []; this.group.removeFromParent(); }
}
