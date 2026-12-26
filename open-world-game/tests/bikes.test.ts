import './small.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { ITEMS } from '../src/core/town.ts';
import { PARKED, PEDALLED, parkedColliders } from '../src/life/parking.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';
import { STANDS } from '../src/life/stands.ts';
import { stands } from '../dev/stands.ts';

const src = new URL('../src/', import.meta.url), files = (readdirSync(src, { recursive: true }) as string[]).filter(f => f.endsWith('.ts')).map(f => f.replaceAll('\\', '/'));
test('every bicycle and scooter on the map is one of the real models', () => {
  // the drawings of the first days: a bicycle and an electric scooter made of a few tubes
  for (const f of files) if (!f.startsWith('vehicles/')) assert.doesNotMatch(readFileSync(new URL(f, src), 'utf8'), /\b(bicycle|escooter|motorbike)\s*\(/, f);
  assert.ok(!ITEMS.some(i => /bike|bicycle|scooter/.test(i.kind)));
});
test('bicycles stand at both ends of the square, in lantern street, at the bicycle shop and in its window', () => {
  const all = PARKED.filter(p => PEDALLED.includes(p.id)), near = (x: number, z: number, r: number) => all.filter(p => Math.hypot(p.x - x, p.z - z) < r); assert.equal(all.length, 8);
  for (const p of all) assert.ok(VEHICLES[p.id].paints[p.paint], p.id);
  assert.equal(near(-16.4, -78.3, 1).length, 1); assert.equal(near(16.4, -78.3, 1).length, 1); assert.equal(near(-30, -94.5, 2).length, 1); assert.equal(near(46, -95, 3).length, 5);
  assert.equal(PARKED.filter(p => p.inside).length, 2); assert.equal(parkedColliders().length, PARKED.length - 2); assert.ok(PARKED.slice(-2).every(p => p.inside), 'colliders keep the numbers of PARKED');
});
test('the bikes of the old quarter, the school and the farms are where those places want them', () => {
  assert.equal(stands(), STANDS, 'run node dev/stands.ts'); assert.ok(STANDS.split(',').length > 100);
});
