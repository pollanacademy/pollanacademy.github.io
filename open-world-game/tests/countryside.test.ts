import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { floorAt, heightAt } from '../src/core/ground.ts';
import { canalAt } from '../src/island/height.ts';
import { plotAt } from '../src/island/fields.ts';
import { districtAt, roadAt, siteAt } from '../src/island/plan.ts';
import { squareAt } from '../src/island/squares.ts';
import { layFarms, layThings } from '../src/island/country/lay.ts';
import { farms, middle, rowOf, spot, things } from '../src/island/country/place.ts';
import { waterOf } from '../src/island/country/water.ts';
import { groundOf } from '../src/island/country/ground.ts';
import '../src/island/country/index.ts';

ISLAND.on = true;
test('countryside: the table fits the land (else run node dev/countryside.ts)', () => { const f = layFarms(); assert.deepEqual(farms.map(rowOf), f.map(rowOf)); assert.deepEqual(things.map(rowOf), layThings(f).map(rowOf)); });
test('countryside: farms stand clear of roads, towns and each other', () => {
  for (const f of farms) { for (const [u, v] of [[-12, -4], [12, -4], [0, -15], [-12, -30], [12, -30]]) { const [x, z] = spot(f, u, v); assert.ok(!roadAt(x, z, 0.5) && !districtAt(x, z) && !siteAt(x, z), `${f.x},${f.z}`); } for (const g of farms) if (g !== f) assert.ok(Math.hypot(middle(f)[0] - middle(g)[0], middle(f)[1] - middle(g)[1]) > 24); }
});
test('countryside: one walks into a yard, up to the house and over the bridges dry', () => {
  for (const f of farms) { let y = floorAt(...spot(f, 2.6, 3)); for (let v = 3; v > -13.9; v -= 0.1) { const n = floorAt(...spot(f, v > -9 ? 2.6 : v > -11 ? 0.6 : 0, v)); assert.ok(n - y < 0.45, `step of ${(n - y).toFixed(2)} at ${v.toFixed(1)} of farm ${f.x},${f.z}`); y = n; } assert.ok(y > f.y + (f.kind === 'tube' || f.kind === 'shop' ? 0.05 : 0.4)); }
  for (const b of things) if (b.kind === 'bridge' || b.kind === 'slab') { let y = floorAt(...spot(b, 0, -4)); for (let v = -4; v <= 4; v += 0.1) { const [x, z] = spot(b, 0, v), n = floorAt(x, z); assert.ok(Math.abs(n - y) < 0.4, `step of ${(n - y).toFixed(2)} at ${v.toFixed(1)} of bridge ${b.x},${b.z}`); y = n; if (canalAt(x, z) > 0.5) assert.ok(n > heightAt(x, z) + 0.5); } }
});
test('countryside: boats lie in the canals', () => { const l = things.filter(t => t.kind === 'sampan'); assert.ok(l.length > 5); for (const b of l) assert.ok(canalAt(b.x, b.z) > 0.5); });
test('countryside: buffalo stand on the tracks', () => { for (const b of things) if (b.kind === 'grazing' || b.kind === 'standing') assert.ok(plotAt(b.x, b.z).track); });
test('countryside: water lies in the canals and plots and fits its place in the batch', () => {
  let n = 0, most = 0, ms = 0; for (let i = -18; i < 4; i++) for (let j = 9; j < 26; j++) { const t = performance.now(), run = waterOf(squareAt(i, j, 'high'), 3); let r = run.next(); while (!r.done) r = run.next(); ms = Math.max(ms, performance.now() - t); const g = r.value; if (!g) continue; n++; most = Math.max(most, g.attributes.position.count); assert.ok(g.attributes.position.count <= 900 && g.index!.count <= 3600); const p = g.attributes.position; for (let k = 0; k < p.count; k += 7) { const x = p.getX(k), z = p.getZ(k); assert.ok(p.getY(k) - heightAt(x, z) < 0.7); } }
  assert.ok(n > 40); console.log(`${n} squares with water, at most ${most} points, slowest ${ms.toFixed(0)} ms`);
});
test('countryside: yards and banks face up and fit their place', () => {
  let n = 0, most = 0; for (let i = -18; i < 4; i++) for (let j = 9; j < 26; j++) { const sq = squareAt(i, j, 'high'), run = groundOf(sq, farms.filter(f => sq.holds(...middle(f)))); let r = run.next(); while (!r.done) r = run.next(); const g = r.value; if (!g) continue; n++; most = Math.max(most, g.attributes.position.count); assert.ok(g.attributes.position.count <= 2300 && g.index!.count <= 12000);
    const p = g.attributes.position, x = g.index!; for (let t = 0; t < x.count; t += 21) { const [a, b, c] = [0, 1, 2].map(q => x.getX(t + q)), up = (p.getZ(b) - p.getZ(a)) * (p.getX(c) - p.getX(a)) - (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a)); assert.ok(up > -1e-3, 'faces down'); } }
  assert.ok(n > 30); console.log(`${n} squares with laid ground, at most ${most} points`);
});
