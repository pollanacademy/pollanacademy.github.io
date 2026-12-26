import test from 'node:test';
import assert from 'node:assert/strict';
import { Collision } from '../src/core/collide.ts';
import { ISLAND } from '../src/core/config.ts';
import { floorAt, heightAt } from '../src/core/ground.ts';
import { farms, middle } from '../src/island/country/place.ts';
import { PLACES, READY, ROADS, along, districtAt, onBridge, roadAt, settledAt } from '../src/island/plan.ts';
import { FIELD_GLSL, plotAt, plotsOf, C, S } from '../src/island/fields.ts';
import { layStops, rowOf } from '../src/island/stopplan.ts';
import { KINDS, SIZE, STOPS_AT, stopModel } from '../src/island/stops.ts';
import { amount } from '../src/island/grid.ts';

ISLAND.on = true; // the city is still being built and keeps its ground
const at = (s: (typeof STOPS_AT)[number], u: number, v: number): [number, number] => { const a = Math.sin(s.rot), c = Math.cos(s.rot); return [s.x + u * c + v * a, s.z - u * a + v * c]; };
test('stops: the table fits the land (else run node dev/stops.ts)', () => { assert.deepEqual(STOPS_AT.map(rowOf), layStops().map(rowOf)); for (const k of KINDS) assert.ok(STOPS_AT.some(s => s.kind === k), k); });
test('stops: beside the road, on the ground, and one walks and rides onto them', () => {
  const col = new Collision([]); for (const s of STOPS_AT) { const [w, d] = SIZE[s.kind]; for (const u of [-w / 2, 0, w / 2]) for (const v of [-0.2, -d]) { const [x, z] = at(s, u, v); assert.ok(!roadAt(x, z, 0.3), `${s.kind} ${s.x},${s.z} on a road`); assert.ok(heightAt(x, z) < s.y + 0.01 && heightAt(x, z) > s.y - 2.35, `${s.kind} ${s.x},${s.z} does not reach the ground`); }
    let y = floorAt(...at(s, 0, 1.6)); for (let v = 1.6; v > -1; v -= 0.1) { const n = floorAt(...at(s, 0, v)); assert.ok(n - y < 0.45, `step of ${(n - y).toFixed(2)} at ${s.kind} ${s.x},${s.z}`); y = n; } assert.equal(y, s.y); } assert.ok(col);
});
test('a drive over the open land is never empty for long: something beside the road at least every 300 m, or forest', () => {
  for (const r of ROADS) { let last = 0; for (let s = 0; s < r.length; s += 10) { const p = along(r, s); if (settledAt(p.x, p.z, 25) || ['city', 'core'].includes(districtAt(p.x, p.z, 20)?.id ?? '') || roadAt(p.x, p.z)?.road.id !== r.id || Math.hypot(p.x, p.z + 100) < 420 || onBridge(r, s, 5) || amount('forest', p.x, p.z) > 0.4 || farms.some(f => { const m = middle(f); return Math.hypot(m[0] - p.x, m[1] - p.z) < 45; }) || PLACES.some(q => q.kind === 'spot' && READY.has(q.id) && Math.hypot(q.x - p.x, q.z - p.z) < 60) || STOPS_AT.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 30)) last = s; assert.ok(s - last < 300, `${r.id} is empty from ${last} to ${s}`); } }
});
test('stops: every model holds together and stays small', () => { for (const k of KINDS) for (const tier of [0, 1, 2]) { const n = stopModel(k, tier, false), f = stopModel(k, tier, true), a = n.index!.count / 3, b = f.index!.count / 3; if (tier) console.log(`# ${k} ${tier}: ${a} triangles near, ${b} far`); assert.ok(a < [9000, 16000, 34000][tier] && b < 1500, `${k} ${tier}: ${a}, ${b}`); for (const v of n.attributes.position.array as Float32Array) assert.ok(Number.isFinite(v)); } });
test('fields: plots, their sides and the picture of the ground agree', () => {
  let n = 0; for (let row = -30; row < 30; row++) for (const p of plotsOf(row, -600, 600)) for (const s of [0.02, 0.5, 0.98]) for (const t of [0.03, 0.5, 0.97]) { const [u, v] = p.at(s, t), q = plotAt(u * C - v * S, u * S + v * C); assert.ok(q.col === p.col && q.row === row && q.crop === p.crop && q.edge > -0.1, `${row},${p.col}`); n++; } assert.ok(n > 5000); assert.ok(FIELD_GLSL.includes('rowLine'));
});
