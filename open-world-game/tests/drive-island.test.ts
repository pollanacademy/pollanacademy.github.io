import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Collision } from '../src/core/collide.ts';
import { ISLAND } from '../src/core/config.ts';
import { floorAt } from '../src/core/ground.ts';
import { lengthOf, route, type Turn } from '../src/core/route.ts';
import { townColliders } from '../src/core/town.ts';
import { roadAt } from '../src/island/plan.ts';
import '../src/island/gardens.ts';
import '../src/island/wayside.ts';
import '../src/island/woods.ts';
import { ACADEMY, HOUSES } from '../src/town/academy.ts';
import { plotColliders } from '../src/town/quarter.ts';
import { schoolColliders } from '../src/town/school.ts';
import { Squares, register } from '../src/island/squares.ts';
import { Drive } from '../src/vehicles/drive.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';

/** Follows a line like somebody who keeps to the right and slows down for bends. Gives what went wrong on the way. */
export function follow(id: keyof typeof VEHICLES, way: readonly Turn[], top: number, col: Collision, sq: Squares) {
  const pts: { x: number; z: number }[] = []; for (let i = 0; i + 1 < way.length; i++) { const a = way[i], b = way[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); for (let q = 0; q < l; q += 1) pts.push({ x: a.x + (b.x - a.x) * q / l, z: a.z + (b.z - a.z) * q / l }); }
  const lane = pts.map((p, i) => { const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: p.x - (b.z - a.z) / l * 1.5, z: p.z + (b.x - a.x) / l * 1.5 }; });
  const d = new Drive(VEHICLES[id].drive, col, floorAt); d.place(lane[0].x, lane[0].z, Math.atan2(lane[0].x - lane[6].x, lane[0].z - lane[6].z)); const bad: string[] = []; let k = 0, t = 0, still = 0, rough = 0, was = d.y;
  for (; t < 900 && (k < lane.length - 1 || Math.hypot(lane[k].x - d.x, lane[k].z - d.z) > 6); t += 1 / 60) {
    while (k < lane.length - 1 && Math.hypot(lane[k].x - d.x, lane[k].z - d.z) < 3 + d.v * 0.5) k++;
    const aim = lane[k], far = lane[Math.min(lane.length - 1, k + 5 + Math.round(d.v * 1.2))], turn = (q: { x: number; z: number }) => { const a = Math.atan2(d.x - q.x, d.z - q.z) - d.yaw; return Math.atan2(Math.sin(a), Math.cos(a)); }, a = turn(aim), limit = Math.abs(d.x) < 78 ? Math.min(top, 7) : top, want = Math.max(3.5, limit * (1 - 1.5 * Math.abs(turn(far)))), gas = Math.max(-1, Math.min(1, (want - d.v) * 0.5));
    if (Math.floor(t * 60) % 6 === 0) sq.update(d.x, d.z, 1e4, undefined, 0.1); d.wantGas = Math.max(0, gas); d.step(1 / 60, { gas, steer: Math.max(-1, Math.min(1, -a * 2.6)), hand: false });
    const at = `${id} at ${d.x.toFixed(0)}, ${d.z.toFixed(0)}`; if (d.hit > 0.8) bad.push(`${at}: knock of ${d.hit.toFixed(1)} m/s`); still = d.v < 0.3 && t > 3 ? still + 1 / 60 : 0; if (still > 4) { bad.push(`${at}: stuck`); break; }
    const e = Math.abs(d.y - was) / Math.max(0.05, Math.abs(d.v) / 60); if (d.v > 2 && Math.abs(d.x) > 80 && e > 0.3) { rough++; if (rough < 5) bad.push(`${at}: a step in the road, ${(d.y - was).toFixed(2)} m`); } was = d.y; if (Math.abs(d.x) > 80 && !roadAt(d.x, d.z, 0.6)) { bad.push(`${at}: off the road`); if (bad.length > 20) break; }
  }
  return { bad: [...new Set(bad)], t, end: { x: d.x, z: d.z }, k, n: lane.length };
}
test('from the town to the academy and back, on a scooter and in a car', () => {
  register({ id: 'academy', radius: 1, make: () => null }); // its pictures need a screen; its walls are added below
  ISLAND.on = true;
  try {
    const col = new Collision([...townColliders(), ...plotColliders(HOUSES), ...schoolColliders(ACADEMY)]), sq = new Squares(new THREE.Group(), 'low', col), town = { x: 66.8, z: -100 }, school = { x: 432, z: 88 }, street = { x: 470, z: 200 };
    for (const [a, b] of [[town, school], [town, street], [street, town]]) {
      const w = route(a, b, 'drive'), foot = w.findIndex(p => p.foot), ride = foot < 0 ? w : w.slice(0, foot + 1); assert.ok(lengthOf(ride) > 300, `way of ${lengthOf(ride)} m`);
      for (const [id, top] of [['vario160', 14], ['huracan', 24], ['vios', 20], ['ranger', 20]] as const) { const r = follow(id, ride, top, col, sq); console.log(`# ${id}: ${lengthOf(ride).toFixed(0)} m in ${r.t.toFixed(0)} s`); assert.deepEqual(r.bad.slice(0, 8), []); assert.ok(r.k >= r.n - 5, `ends at ${r.end.x.toFixed(0)}, ${r.end.z.toFixed(0)}`); }
    }
  } finally { ISLAND.on = false; }
});
