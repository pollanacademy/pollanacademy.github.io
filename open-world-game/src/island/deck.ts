import type { Collider } from '../core/collide.ts';
import { ROADS, SQUARE, along, eachRoad, onBridge, type Road } from './plan.ts';

/** Half the width of a bridge: the asphalt, a raised walk on each side and the railing. */
export const DECK_SIDE = 1.35, DECK_KERB = 0.16;
/** Height of a bridge at a point, or -1e9. */
export function islandDeck(x: number, z: number): number {
  let y = -1e9;
  eachRoad(x, z, (r, i, u, d) => {
    if (!r.bridges.length) return; const half = r.half[i];
    if (d > half + DECK_SIDE || !onBridge(r, r.s[i] + (r.s[i + 1] - r.s[i]) * u, 1.5)) return;
    y = Math.max(y, r.y[i] + (r.y[i + 1] - r.y[i]) * u + (d > half ? DECK_KERB : 0));
  });
  return y;
}

type Floor = (x: number, z: number) => number;
const floors = new Map<number, Floor[]>(), key = (i: number, j: number) => (i + 256) * 512 + j + 256;
/**
 * Something to walk or drive on that stands higher than the ground: pavements, platforms, stilts, stairs.
 * `f` gives its height in metres at a point, -1e9 where it is not. Asked only inside the box, but there very often: keep it quick.
 * Call it once when the module loads, for the whole district; it does not depend on what is drawn.
 */
export function addFloor(box: { x0: number; z0: number; x1: number; z1: number }, f: Floor): void {
  for (let i = Math.floor(box.x0 / SQUARE); i <= Math.floor(box.x1 / SQUARE); i++) for (let j = Math.floor(box.z0 / SQUARE); j <= Math.floor(box.z1 / SQUARE); j++) { const k = key(i, j), l = floors.get(k), g: Floor = (x, z) => x >= box.x0 && x <= box.x1 && z >= box.z0 && z <= box.z1 ? f(x, z) : -1e9; if (l) l.push(g); else floors.set(k, [g]); }
}
/** The highest of all that is built over the ground here: bridges and what addFloor() was given. */
export function floorsAt(x: number, z: number): number {
  let y = islandDeck(x, z); const l = floors.get(key(Math.floor(x / SQUARE), Math.floor(z / SQUARE)));
  if (l) for (const f of l) y = Math.max(y, f(x, z));
  return y;
}
/** The railings of all bridges, a box for every few metres on both sides. They start and end on land. */
export function railings(): Collider[] {
  const o: Collider[] = [];
  for (const r of ROADS) for (const b of r.bridges) for (const side of [-1, 1]) {
    const a = Math.max(0, b[0] - 2), e = Math.min(r.length, b[1] + 2), n = Math.max(1, Math.ceil((e - a) / 6));
    for (let k = 0; k < n; k++) {
      const p = along(r, a + (e - a) * k / n), q = along(r, a + (e - a) * (k + 1) / n), w = p.half + DECK_SIDE + 0.05, v = q.half + DECK_SIDE + 0.05;
      const x0 = p.x - p.dz * side * w, z0 = p.z + p.dx * side * w, x1 = q.x - q.dz * side * v, z1 = q.z + q.dx * side * v, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      if (ROADS.some(t => t !== r && t.bridges.length + r.joins.length > 0 && roadHit(t, mx, mz))) continue; // open where another road comes in
      o.push({ t: 'b', x: mx, z: mz, hx: Math.hypot(x1 - x0, z1 - z0) / 2 + 0.05, hz: 0.12, rot: -Math.atan2(z1 - z0, x1 - x0), top: (p.y + q.y) / 2 + 1.1 });
    }
  }
  return o;
}
function roadHit(t: Road, x: number, z: number): boolean { let hit = false; eachRoad(x, z, (r, i, _u, d) => { if (r === t && d < r.half[i] + 0.6) hit = true; }); return hit; }
