import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { newState } from '../src/core/economy.ts';
import { spotsOf } from '../src/core/link.ts';
import { route } from '../src/core/route.ts';
import { TRAVEL } from '../src/core/town.ts';
import { PLACES, READY } from '../src/island/plan.ts';

test('with the island on, its places stand on the map and the way leads to each of them', () => {
  const s = newState(), few = spotsOf(s).length; ISLAND.on = true;
  try {
    const l = spotsOf(s), isle = l.filter(p => p.id.startsWith('isle:')); assert.deepEqual(isle.map(p => p.id.slice(5)).sort(), PLACES.filter(p => READY.has(p.id) && p.id !== 'town').map(p => p.id).sort(), 'what is not built is not offered'); assert.ok(isle.length > 3); console.log(`# ${isle.map(p => p.name![0]).join(', ')}`); assert.equal(l.length, few + isle.length); assert.equal(new Set(l.map(p => p.id)).size, l.length);
    for (const p of isle) { assert.ok(p.name?.[0] && p.name[1], p.id); const w = route(TRAVEL.town, p, 'foot'); assert.ok(w && w.length > 1, `no way to ${p.id}`); const e = w[w.length - 1]; assert.ok(Math.hypot(e.x - p.x, e.z - p.z) < 90, `${p.id} ends ${Math.hypot(e.x - p.x, e.z - p.z).toFixed(0)} m away`); }
  } finally { ISLAND.on = false; }
});
