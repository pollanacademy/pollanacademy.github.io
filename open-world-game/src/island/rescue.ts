import { INDOORS } from '../core/town.ts';
import { ROADS, along } from './plan.ts';

/** Metres within which a vehicle counts as still in the same place. */
const HERE = 1.6;
/** Notices when somebody has tried to get away both forwards and backwards and has not come loose. */
export class Rescue {
  private x = 1e9; private z = 0; private on = 0; private back = 0;
  /** True once, when the vehicle should be put back on the road. */
  stuck(dt: number, d: { x: number; z: number }, gas: number): boolean {
    if (Math.hypot(d.x - this.x, d.z - this.z) > HERE) { this.x = d.x; this.z = d.z; this.on = this.back = 0; return false; }
    if (gas > 0.3) this.on += dt; else if (gas < -0.3) this.back += dt;
    if (this.on < 1.2 || this.back < 1.2 || this.on + this.back < 4) return false; this.x = 1e9; return true;
  }
}
/** The nearest place on a road of the island, in the right-hand lane, facing along it; `free` may refuse one. Nothing when all of them are far away. */
export function backOnRoad(x: number, z: number, free: (x: number, z: number) => boolean = () => true): { x: number; z: number; yaw: number } | null {
  if (x > INDOORS) return null; const all: { x: number; z: number; yaw: number; d: number }[] = [];
  for (const r of ROADS) for (let s = 8; s < r.length - 8; s += 8) { const p = along(r, s, Math.min(1.7, along(r, s).half * 0.5)), d = Math.hypot(p.x - x, p.z - z); if (d < 900) all.push({ x: p.x, z: p.z, yaw: Math.atan2(-p.dx, -p.dz), d }); }
  return all.sort((a, b) => a.d - b.d).find(p => free(p.x, p.z)) ?? null;
}
