/** No long grass grows on the asphalt: not from the town's lawn, not from the grass of the island. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import '../src/city/district.ts';
import { ROADS as STREETS } from '../src/core/town.ts';
import { Grass } from '../src/island/grass.ts';
import { along, atCorner, roadAt, ROADS } from '../src/island/plan.ts';
import { site } from '../src/town/lawn.ts';

const street = (x: number, z: number) => STREETS.some(r => { const u = r.axis === 'x' ? x : z, v = r.axis === 'x' ? z : x; return u > r.a && u < r.b && Math.abs(v - r.c) < r.half - 0.05; });
test('the lawn of the town stops at its streets and where the roads run out of town', () => {
  const o = [0, 0, 0, 0]; let grown = 0; for (let x = -74; x < 74; x += 0.25) for (let z = -147; z < -56; z += 0.25) { site(x, z, o); if (o[0] < 0.02) continue; grown++; assert.ok(!street(x, z) && !roadAt(x, z, 0) && !atCorner(x, z), `grass on the road at ${x}, ${z}`); } assert.ok(grown > 5000, `${grown}`);
});
test('the grass of the island keeps off every road', () => {
  const ctx = { quality: { id: 'low' }, uniforms: { uTime: { value: 0 }, uWind: { value: new THREE.Vector2() }, uPlayer: { value: new THREE.Vector3() } } } as never, g = new Grass(ctx) as unknown as { newAt: Float32Array; fill(i: number, j: number): number[]; put(): void; used: number; owner: number[][] }; let seen = 0; const done = new Set<string>(), bad: string[] = [];
  g.put = () => {}; for (const r of ROADS) for (let s = 0; s < r.s[r.s.length - 1]; s += 24) { const p = along(r, s), i = Math.floor(p.x / 8), j = Math.floor(p.z / 8), k = `${i},${j}`; if (done.has(k)) continue; done.add(k); g.used = 0; g.newAt.fill(0); g.fill(i, j); for (let q = 0; q < g.newAt.length; q += 4) if (g.newAt[q + 3] > 0) { seen++; const x = g.newAt[q], z = g.newAt[q + 2]; if (roadAt(x, z, 0.1) || atCorner(x, z)) bad.push(`${r.id} ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
  console.log(done.size, 'patches', seen, 'tufts'); assert.ok(seen > 2000); assert.deepEqual(bad.slice(0, 5), []);
});
