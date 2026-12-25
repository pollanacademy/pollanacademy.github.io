import { placeAt } from '../src/core/town.ts';
import { SOLID } from './solid.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { AREA_BY_ID } from '../src/core/layout.ts';
import { MAX_LEVEL, PRICES, STATS, UPGRADE_IDS } from '../src/core/config.ts';
import * as eco from '../src/core/economy.ts';
import { AREAS } from '../src/core/layout.ts';
import { Collision } from '../src/core/collide.ts';

test('cut, sell, buy, unlock', () => {
  const s = eco.newState();
  assert.equal(eco.buy(s, 'speed'), 'money');
  eco.collect(s, { garden: 60 });
  assert.deepEqual(eco.sell(s), { units: 60, money: 60 });
  assert.equal(eco.sell(s), null);
  assert.equal(eco.buy(s, 'speed'), 'ok');
  assert.equal(s.money, 60 - PRICES.speed[0]);
  assert.equal(eco.unlock(s, 'orchard'), false);
  s.money = AREA_BY_ID.orchard.price; assert.equal(eco.unlock(s, 'orchard'), true); assert.equal(s.money, 0);
  assert.equal(eco.unlock(s, 'orchard'), false);
  s.levels.width = MAX_LEVEL; assert.equal(eco.buy(s, 'width'), 'max');
  assert.equal(eco.clearBonus(s, 'garden'), 150); assert.equal(eco.clearBonus(s, 'garden'), 0);
});
test('damaged saves are repaired or refused', () => {
  assert.equal(eco.parseSave('{oops'), null);
  assert.equal(eco.parseSave(null), null);
  const d = eco.parseSave(JSON.stringify({ v: 1, mask: '', pos: [1e9, null], s: { money: -5, levels: { speed: 99, width: 'x' }, unlocked: { pond: true } } }))!;
  assert.equal(d.s.money, 0); assert.equal(d.s.levels.speed, MAX_LEVEL); assert.equal(d.s.levels.width, 0);
  assert.equal(d.s.unlocked.garden, true); assert.equal(d.s.unlocked.pond, true); assert.equal(d.s.unlocked.orchard, false);
});
test('fences hold, gates open, nobody leaves the gardens except by the lane', () => {
  const c = new Collision(SOLID);
  const walk = (x: number, z: number, dx: number, dz: number, n = 400) => { const p = { x, z }; for (let i = 0; i < n; i++) { p.x += dx * 0.05; p.z += dz * 0.05; c.resolve(p, 0.32); } return p; };
  assert.ok(walk(8, 13, 1, 0).x < 12, 'locked gate holds');
  c.openGate('orchard');
  assert.ok(walk(8, 13, 1, 0).x > 20, 'open gate lets through');
  for (let k = 0; k < 32; k++) { const a = (k / 32) * Math.PI * 2, p = walk(0, 13, Math.cos(a), Math.sin(a), 3000); assert.ok((p.x > -46 && p.x < 42 && p.z > -10 && p.z < 56) || (placeAt(p.x, p.z) && Math.abs(p.x) < 73.4 && p.z > -205.4), `${p.x},${p.z}`); }
  assert.ok(AREAS.length === 4);
});

test('every upgrade level exists, costs more and does more', () => {
  for (const id of UPGRADE_IDS) {
    assert.equal(STATS[id].length, MAX_LEVEL + 1); assert.equal(PRICES[id].length, MAX_LEVEL);
    for (let i = 1; i <= MAX_LEVEL; i++) assert.ok(STATS[id][i] > STATS[id][i - 1], `${id} ${i}`);
    for (let i = 1; i < MAX_LEVEL; i++) assert.ok(PRICES[id][i] > PRICES[id][i - 1], `${id} price ${i}`);
  }
});
test('a finished area grows back lusher and pays its bonus again', () => {
  const s = eco.newState();
  assert.equal(eco.regrow(s, 'garden'), false);
  eco.clearBonus(s, 'garden'); assert.equal(eco.regrow(s, 'garden'), true);
  eco.collect(s, { garden: 10 }); assert.ok(s.bagValue > 10);
  assert.ok(eco.clearBonus(s, 'garden') > 150);
});
