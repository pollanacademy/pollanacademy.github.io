/** What hides people and vehicles outside the old town: its houses and towers, as boxes seen from above. */
import type { Collider } from '../core/collide.ts';
import { ISLAND } from '../core/config.ts';

const REACH = 170, WIDE = 6;
export class Screens {
  /** x, z, half sizes, cos and sin of each house. */ private all: Float32Array; private now: number[] = []; private x = 1e6; private z = 1e6;
  constructor(solid: readonly Collider[]) { const o: number[] = []; for (const c of solid) if (c.t === 'b' && c.top === undefined && Math.min(c.hx, c.hz) > 1.5) o.push(c.x, c.z, c.hx - 0.2, c.hz - 0.2, Math.cos(c.rot), Math.sin(c.rot)); this.all = Float32Array.from(o); }
  static async load(): Promise<Screens> {
    const [{ HOUSES }, { SHOPS }, { plotColliders }] = await Promise.all([import('../town/academy.ts'), import('../town/oldquarter.ts'), import('../town/quarter.ts')]), l = [...plotColliders(HOUSES), ...plotColliders(SHOPS)];
    if (ISLAND.parts.includes('city')) { const [{ lots }, { lotColliders }, { SMALL }, { unfold }] = await Promise.all([import('../city/district.ts'), import('../city/index.ts'), import('../city/lots.ts'), import('../city/squeeze.ts')]); l.push(...lotColliders(lots), ...plotColliders(unfold(SMALL).map(([x, z, rot, w], i) => ({ x, y: 0, z, rot, w: w / 10, kind: 'nhà ống' as const, seed: i * 3 + 1, walk: 0 })))); }
    return new Screens(l);
  }
  /** Is there one between these two places? `ex, ez` is where one looks from. */
  hidden(x: number, z: number, ex: number, ez: number): boolean {
    const A = this.all, N = this.now; if (Math.abs(ex - this.x) + Math.abs(ez - this.z) > 20) { this.x = ex; this.z = ez; N.length = 0; for (let i = 0; i < A.length; i += WIDE) if (Math.hypot(A[i] - ex, A[i + 1] - ez) < REACH) N.push(i); N.sort((a, b) => Math.hypot(A[a] - ex, A[a + 1] - ez) - Math.hypot(A[b] - ex, A[b + 1] - ez)); }
    const vx = x - ex, vz = z - ez, l = Math.hypot(vx, vz) || 1;
    for (let k = 0; k < N.length; k++) { const i = N[k], ox = ex - A[i], oz = ez - A[i + 1], hx = A[i + 2], hz = A[i + 3]; if (Math.abs(ox * vz - oz * vx) > (hx + hz) * l) continue; const c = A[i + 4], s = A[i + 5], px = ox * c - oz * s, pz = ox * s + oz * c, dx = vx * c - vz * s, dz = vx * s + vz * c, a = (-hx - px) / dx, b = (hx - px) / dx, e = (-hz - pz) / dz, f = (hz - pz) / dz; if (Math.max(0, Math.min(a, b), Math.min(e, f)) < Math.min(1, Math.max(a, b), Math.max(e, f))) return true; }
    return false;
  }
}
