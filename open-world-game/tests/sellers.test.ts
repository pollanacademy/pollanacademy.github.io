/** Nothing is sold by nobody. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STOPS_AT } from '../src/island/stops.ts';
import { SELLERS, Shift, openStreet, seller } from '../src/life/sellers.ts';
import { quarterSolids, quarterSpots } from '../src/town/oldquarter.ts';
import { Collision } from '../src/core/collide.ts';
import { ITEMS, STALLS, townColliders } from '../src/core/town.ts';
import { cartsAt } from '../src/city/towers.ts';

const near = (x: number, z: number) => Math.min(...SELLERS.map(s => Math.hypot(s.x - x, s.z - z)));
test('every cart, stall and fruit stand has somebody behind it', () => {
  const all = [...ITEMS.filter(i => i.kind === 'cart'), ...STALLS, ...quarterSpots.filter(s => /^cart|^stall/.test(s.id))]; assert.ok(all.length > 37, `${all.length}`); for (const c of all) assert.ok(near(c.x, c.z) < 1.4, `nobody at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`);
  const fruit = STOPS_AT.filter(s => s.kind === 'fruit'); assert.ok(fruit.length > 10); for (const c of fruit) assert.ok(near(c.x, c.z) < 3.1, `nobody at the fruit stand ${c.x}, ${c.z}`); for (const c of STOPS_AT) if (c.kind === 'rest' || c.kind === 'repair') assert.ok(near(c.x, c.z) < 6.9, `nobody at the ${c.kind} shop ${c.x}, ${c.z}`); assert.ok([0, 1, 2, 3].some(k => cartsAt('shop block', k, 24).length > 0));
});
test('sellers have room and do not stand in each other', () => {
  const c = new Collision([...townColliders(), ...quarterSolids()]); SELLERS.forEach((s, i) => { const p = { x: s.x, z: s.z }; c.resolve(p, 0.2); assert.ok(Math.hypot(p.x - s.x, p.z - s.z) < 0.06, `${s.role} ${i} at ${s.x.toFixed(2)}, ${s.z.toFixed(2)} stands in something: ${Math.hypot(p.x - s.x, p.z - s.z).toFixed(2)}`); SELLERS.forEach((o, k) => { if (k > i) assert.ok(Math.hypot(o.x - s.x, o.z - s.z) > 0.7, `two at ${s.x.toFixed(1)}, ${s.z.toFixed(1)}`); }); });
});
test('the nearest places are staffed, each by one, also in streets that come and go', () => {
  const S = new Shift(24), on = new Map<number, unknown>(); S.onPlace = (f, s) => { if (s) { assert.ok(!on.has(f)); assert.ok(![...on.values()].includes(s)); on.set(f, s); } else on.delete(f); };
  for (let t = 0; t < 400; t++) { const x = 753 + 60 * Math.sin(t * 0.05), z = -194 + 40 * Math.cos(t * 0.04); S.update(1, x, z, 55); for (const s of SELLERS) if (Math.hypot(s.x - x, s.z - z) < 8) assert.ok(S.at.includes(s)); }
  const e = seller(5000, 0, 0, 0, 0, 'coffee'), shut = openStreet([e]); S.update(1, 5001, 0, 55); assert.ok(S.at.includes(e)); assert.ok(SELLERS.every(s => !s.always)); shut(); S.update(1, 5001, 0, 55); assert.ok(S.at.every(s => !s));
});
