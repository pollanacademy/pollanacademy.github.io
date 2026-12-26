// The old gardens only exist in the small town of before (?island=0).
import './small.ts';
import { SOLID } from './solid.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Collision } from '../src/core/collide.ts';
import { AREAS } from '../src/core/layout.ts';
import { placeAt } from '../src/core/town.ts';

test('fences hold, gates open, nobody leaves the gardens except by the lane', () => {
  const c = new Collision(SOLID);
  const walk = (x: number, z: number, dx: number, dz: number, n = 400) => { const p = { x, z }; for (let i = 0; i < n; i++) { p.x += dx * 0.05; p.z += dz * 0.05; c.resolve(p, 0.32); } return p; };
  assert.ok(walk(8, 13, 1, 0).x < 12, 'locked gate holds');
  c.openGate('orchard');
  assert.ok(walk(8, 13, 1, 0).x > 20, 'open gate lets through');
  for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, p = walk(0, 13, Math.cos(a), Math.sin(a), 3000); assert.ok((p.x > -46 && p.x < 42 && p.z > -10 && p.z < 56) || (placeAt(p.x, p.z) && Math.abs(p.x) < 73.4 && p.z > -205.4), `${p.x},${p.z}`); }
  assert.ok(AREAS.length === 4);
});
