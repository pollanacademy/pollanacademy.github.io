import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PEAK, POOL, bodyAt, growRock, kindAt, landAt, peakAt, toLocal, toWorld, type Rock } from '../src/island/peak.ts';
import { ISLAND } from '../src/core/config.ts';
import { lengthOf, route } from '../src/core/route.ts';
import { ROADS, along } from '../src/island/plan.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';

const grow = (cell: number): Rock => { const g = growRock(cell, 0); for (;;) { const r = g.next(); if (r.done) return r.value; } };
test('Penguin Mountain is 300 m tall and closed all round', () => {
  const r = grow(12); let top = -1e9; for (let i = 0; i < r.n; i++) top = Math.max(top, r.pos[i * 3 + 1]); assert.ok(top > 280 && top < 306, `top ${top}`);
  const edges = new Map<number, number>(), key = (a: number, b: number) => Math.min(a, b) * 1e6 + Math.max(a, b); for (let k = 0; k < r.index.length; k += 3) for (let q = 0; q < 3; q++) { const e = key(r.index[k + q], r.index[k + (q + 1) % 3]); edges.set(e, (edges.get(e) ?? 0) + 1); }
  let open = 0; for (const [e, n] of edges) if (n === 1 && r.pos[Math.floor(e / 1e6) * 3 + 1] > 0) open++; assert.equal(open, 0, `${open} open edges above the ground`);
});
test('the faces of the rock look outwards', () => {
  const r = grow(12), p = (i: number) => [r.pos[i * 3], r.pos[i * 3 + 1], r.pos[i * 3 + 2]]; let good = 0, n = 0;
  for (let k = 0; k < r.index.length; k += 3) { const [a, b, c] = [p(r.index[k]), p(r.index[k + 1]), p(r.index[k + 2])], u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), m = r.index[k] * 3; n++; if ((u[1] * w[2] - u[2] * w[1]) * r.nor[m] + (u[2] * w[0] - u[0] * w[2]) * r.nor[m + 1] + (u[0] * w[1] - u[1] * w[0]) * r.nor[m + 2] > 0) good++; }
  assert.ok(good / n > 0.94, `${good} of ${n}`);
});
test('it has a head on narrower shoulders and a beak in front', () => {
  const wide = (y: number) => { let s = 170; while (s > 0 && bodyAt(s, y, 0) > 0) s--; return s; }; assert.ok(wide(70) > wide(150) && wide(150) > wide(236) + 15);
  assert.ok(bodyAt(0, 215, 88) < 0 && bodyAt(0, 190, 92) > 15 && bodyAt(0, 226, -90) > 10);
});
test('places turn there and back, and the land far away is left alone', () => {
  const [x, z] = toWorld(POOL.s, POOL.f), [s, f] = toLocal(x, z); assert.ok(Math.hypot(s - POOL.s, f - POOL.f) < 1e-9); assert.ok(Math.abs(landAt(x, z, 80) - (POOL.y - 2.6)) < 0.3);
  assert.equal(landAt(0, 0, 12), 12); assert.equal(kindAt('forest', 0, 0, 0.4), 0.4); assert.equal(kindAt('snow', PEAK.x, PEAK.z, 1), 0); assert.ok(peakAt(0, 100, 0) < 0);
});
test('the summit is reached by road from the town, and the weakest pedal bike has the strength for it', () => {
  ISLAND.on = true;
  try {
    const r = ROADS.find(q => q.id === 'summit')!, i = r.n - 1, way = route({ x: 66.8, z: -100 }, { x: r.x[i], z: r.z[i] }, 'drive'), k = way.findIndex(p => p.foot); assert.ok(k < 0 || lengthOf(way.slice(k)) < 3); assert.ok(r.y[i] > 150, `${r.y[i]}`);
    let steep = 0; for (let s = 5; s < r.length - 5; s += 2) steep = Math.max(steep, (along(r, s + 5).y - along(r, s - 5).y) / 10); const weak = Math.min(...Object.values(VEHICLES).map(v => v.drive.accel)); assert.ok(steep * 9.81 < weak * 0.8, `${steep} for ${weak}`);
  } finally { ISLAND.on = false; }
});
