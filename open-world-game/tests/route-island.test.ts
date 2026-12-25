import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { STOPS } from '../src/core/fares.ts';
import { islandWays, lengthOf, route } from '../src/core/route.ts';
import { TRAVEL } from '../src/core/town.ts';
import { PLACES as LAND, ROADS as LANES, roadAt } from '../src/island/plan.ts';

const at = (x: number, z: number) => `${x.toFixed(1)},${z.toFixed(1)}`, total = lengthOf;
test('over the island: every road is joined to the town, and the line stays on the asphalt', () => {
  ISLAND.on = true; const town = { x: 0, z: -72 }, w = islandWays(); let t = performance.now(); route(town, { x: 1000, z: 100 }, 'drive'); const made = performance.now() - t; const bad: string[] = []; let n = 0, most = 0; t = 0;
  assert.ok(w.every(o => o.pts.every(p => Number.isFinite(p[0] + p[1]))));
  const ends = LANES.flatMap(r => [0, 0.5, 1].map(f => { const i = Math.round((r.n - 1) * f); return { id: `${r.id} ${f}`, x: r.x[i], z: r.z[i] }; })), from = [town, { x: 985, z: 130 }, { x: -1600, z: 40 }];
  for (const a of from) for (const b of [...ends, ...LAND]) {
    const t0 = performance.now(), r = route(a, b, 'drive'), took = performance.now() - t0; t += took; most = Math.max(most, took); n++; const k = r.findIndex(p => p.foot), ride = k < 0 ? r : r.slice(0, k + 1);
    if ('n' in b === false && !('kind' in b) && k >= 0 && lengthOf(r.slice(k)) > 12) bad.push(`${b.id}: ${lengthOf(r.slice(k)).toFixed(0)} m on foot`); if (r[0].foot && Math.hypot(a.x - b.x, a.z - b.z) > 60) bad.push(`${b.id}: no way`);
    for (let i = 0; i + 1 < ride.length; i++) { const d = Math.hypot(ride[i + 1].x - ride[i].x, ride[i + 1].z - ride[i].z); for (let q = 6; q < d; q += 6) { const x = ride[i].x + (ride[i + 1].x - ride[i].x) * q / d, z = ride[i].z + (ride[i + 1].z - ride[i].z) * q / d; if (Math.abs(x) < 70 && z > -140 && z < -57) continue; if (!roadAt(x, z) && Math.hypot(x - a.x, z - a.z) > 160) bad.push(`${b.id}: off the road at ${at(x, z)}`); } }
  }
  console.log(`# ${w.length} pieces, net made in ${made.toFixed(0)} ms, ${n} ways, ${(t / n).toFixed(2)} ms each, slowest ${most.toFixed(1)}`); assert.deepEqual([...new Set(bad)].slice(0, 12), []); assert.ok(t / n < 8); // under 1 ms on a quiet machine
  const walk = route(TRAVEL.town, { x: 432, z: 78 }, 'foot'); assert.ok(total(walk) < 900, `${total(walk)}`); ISLAND.on = false; assert.ok(route(town, STOPS[0], 'drive').length > 1);
});
