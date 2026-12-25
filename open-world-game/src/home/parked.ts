/** The vehicles that wait outside the home its owner lives in. Which ones is settled by the rules in home.ts; here they are put there and taken from there. */
import type { Collider } from '../core/collide.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { sizeOf } from '../vehicles/garage.ts';
import type { Ride } from '../vehicles/ride.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { living, waiting, type Bay, type HomeState } from './home.ts';
import type { GarageState } from '../vehicles/garage.ts';

const NEAR = 48, FAR = 58;
interface Stands { id: VehicleId; paint: string; bay: Bay; gone(): void }
export class Parked {
  private list: Stands[] = []; private ride: Ride; private solid: Collider[]; private rest = 0;
  constructor(ride: Ride, solid: Collider[]) { this.ride = ride; this.solid = solid; }
  /** One at a time, so that no picture waits long for a new shape. */
  update(dt: number, s: HomeState, g: GarageState, x: number, z: number, outdoors: boolean) {
    const h = living(s), d = h && outdoors ? Math.min(...h.bays.map(b => Math.hypot(b.x - x, b.z - z))) : 1e9, want = d < (this.list.length ? FAR : NEAR) ? waiting(s, g).filter(w => BUILD[w.id]) : [];
    this.list = this.list.filter(p => { const q = want.find(w => w.id === p.id && w.bay === p.bay && w.paint === p.paint); if (!q) p.gone(); return q; });
    if ((this.rest -= dt) > 0) return; const n = want.find(w => !this.list.some(p => p.id === w.id)); if (!n) return; this.rest = 0.25;
    const { model, solid } = this.ride.put(n.id, n.paint, n.bay); this.solid.push(solid); this.list.push({ ...n, gone: () => { model.dispose(); const i = this.solid.indexOf(solid); if (i >= 0) this.solid.splice(i, 1); } });
  }
  /** The one that somebody at x, z could get on. */
  near(x: number, z: number): { id: VehicleId; bay: Bay } | null {
    let best: Stands | null = null, r = 1e9; for (const p of this.list) { const c = Math.cos(p.bay.yaw), s = Math.sin(p.bay.yaw), dx = x - p.bay.x, dz = z - p.bay.z, a = Math.abs(dx * c - dz * s), b = Math.abs(dx * s + dz * c), big = sizeOf(p.id) === 'large'; if (a < (big ? 2.2 : 1.5) && b < (big ? 2.7 : 1.5) && a + b < r) { best = p; r = a + b; } }
    return best && { id: best.id, bay: best.bay };
  }
}
