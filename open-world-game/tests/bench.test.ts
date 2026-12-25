import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Bench, PLACES } from '../src/core/bench.ts';
import { Collision } from '../src/core/collide.ts';
import { townColliders } from '../src/core/town.ts';

test('every bench can be reached, sat on and left again on free ground', () => {
  const col = new Collision(townColliders()); assert.ok(PLACES.length >= 20);
  for (const p of PLACES) {
    const b = new Bench(), f = b.front(p), who = { x: f.x + 0.3, z: f.z + 0.2, yaw: 2 }, free = { x: f.x, z: f.z }; col.resolve(free, 0.32); assert.ok(Math.hypot(free.x - f.x, free.z - f.z) < 0.12, `the front of the bench at ${p.x.toFixed(1)}, ${p.z.toFixed(1)} is free`);
    assert.ok(b.near(who.x, who.z)); b.sit(p, who.x, who.z, who.yaw); for (let i = 0; i < 180; i++) b.update(1 / 60, who); assert.ok(b.t === 1 && b.seated);
    b.leave(); let n = 0; while (b.update(1 / 60, who)) n++; assert.ok(n > 30 && n < 80 && Number(b.t) === 0 && !b.at); assert.ok(Math.hypot(who.x - f.x, who.z - f.z) < 1e-9);
  }
});
test('taken places are left alone, and far ones are out of reach', () => {
  const b = new Bench(), p = PLACES[0], f = b.front(p), other = b.near(f.x, f.z, q => q === p); assert.notEqual(other, p); assert.equal(b.near(f.x, f.z, () => true), null); assert.equal(b.near(1e3, 1e3), null);
});
