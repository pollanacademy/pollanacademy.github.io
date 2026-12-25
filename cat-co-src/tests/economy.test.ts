import { SOLID } from './solid.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as eco from '../src/core/economy.ts';
import { AREAS } from '../src/core/layout.ts';
import { Collision } from '../src/core/collide.ts';

test('cut, sell, buy, unlock', () => {
  const s = eco.newState();
  assert.equal(eco.buy(s, 'speed'), 'money');
  eco.collect(s, { garden: 100 });
  assert.deepEqual(eco.sell(s), { units: 100, money: 100 });
  assert.equal(eco.sell(s), null);
  assert.equal(eco.buy(s, 'speed'), 'ok');
  assert.equal(s.money, 40);
  assert.equal(eco.unlock(s, 'orchard'), false);
  s.money = 700; assert.equal(eco.unlock(s, 'orchard'), true); assert.equal(s.money, 0);
  assert.equal(eco.unlock(s, 'orchard'), false);
  s.levels.width = 7; assert.equal(eco.buy(s, 'width'), 'max');
  assert.equal(eco.clearBonus(s, 'garden'), 150); assert.equal(eco.clearBonus(s, 'garden'), 0);
});
test('damaged saves are repaired or refused', () => {
  assert.equal(eco.parseSave('{oops'), null);
  assert.equal(eco.parseSave(null), null);
  const d = eco.parseSave(JSON.stringify({ v: 1, mask: '', pos: [1e9, null], s: { money: -5, levels: { speed: 99, width: 'x' }, unlocked: { pond: true } } }))!;
  assert.equal(d.s.money, 0); assert.equal(d.s.levels.speed, 7); assert.equal(d.s.levels.width, 0);
  assert.equal(d.s.unlocked.garden, true); assert.equal(d.s.unlocked.pond, true); assert.equal(d.s.unlocked.orchard, false);
});
test('fences hold, gates open, nobody leaves the property', () => {
  const c = new Collision(SOLID);
  const walk = (x: number, z: number, dx: number, dz: number, n = 400) => { const p = { x, z }; for (let i = 0; i < n; i++) { p.x += dx * 0.05; p.z += dz * 0.05; c.resolve(p, 0.32); } return p; };
  assert.ok(walk(8, 13, 1, 0).x < 12, 'locked gate holds');
  c.openGate('orchard');
  assert.ok(walk(8, 13, 1, 0).x > 20, 'open gate lets through');
  for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, p = walk(0, 13, Math.cos(a), Math.sin(a), 3000); assert.ok(p.x > -46 && p.x < 42 && p.z > -10 && p.z < 56, `${p.x},${p.z}`); }
  assert.ok(AREAS.length === 4);
});
