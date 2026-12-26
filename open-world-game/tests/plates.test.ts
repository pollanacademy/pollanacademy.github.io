import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { newGarage, givePlate, groupOf, parseGarage, READY_IDS } from './plates.help.ts';
import { drawPlate, LETTERS, lineOf, PATTERN, readPlate, written } from '../src/vehicles/plates.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

test('64, one letter, one digit, five digits: nothing else', () => {
  for (const bad of ['64-22 12345', '64-KL 12345', '64-K5 1234', '64-K5 123456', '65-K5 12345', '64-k5 12345', '64K5 12345', '64-O1 12345', '64-Z7 12345', '', null, 7]) assert.equal(readPlate(bad), null, String(bad));
  for (const ok of ['64-K5 12345', '64-L2 00000', '64-B7 88888']) assert.equal(readPlate(ok), ok);
  for (let i = 0; i < 20000; i++) { const p = drawPlate([]); assert.match(p, PATTERN); assert.equal(readPlate(p), p); }
  assert.match(drawPlate([], () => 0), PATTERN); assert.match(drawPlate([], () => 0.999999999), PATTERN);
});
test('every sign that a plate may have can be drawn', () => { for (const c of LETTERS + '0123456789- ') assert.ok(written(c), c); });
test('every model on the road has such a number, and no two have the same', () => {
  const dir = new URL('../src/vehicles/', import.meta.url), names = new Set(readdirSync(dir).filter(f => f !== 'plates.ts').flatMap(f => [...readFileSync(new URL(f, dir), 'utf8').matchAll(/(?:lineOf|numberOf|numberPlate|(?<![\w.])plate)\([^'\n]*?'([a-z0-9]+)'/g)].map(m => m[1])));
  assert.ok(names.size >= 19, [...names].join()); const all = [...names].map(lineOf); for (const p of all) assert.match(p, PATTERN); assert.equal(new Set(all).size, all.length);
  for (const f of readdirSync(dir)) assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8'), /'\d\d[A-Z]?-?[A-Z]?\d?-\d{3}\.\d\d'|'00[AC]'/, f);
});
test('a vehicle gets its number once and keeps it in the save', () => {
  const g = newGarage(); for (const id of READY_IDS) g.owned.push({ id, paint: VEHICLES[id].paints[0].id });
  for (const o of g.owned) { const p = givePlate(g, o.id); if (groupOf(o.id) === 'bicycle') { assert.equal(p, null); assert.equal(o.plate, undefined); } else { assert.match(p!, PATTERN); assert.equal(givePlate(g, o.id), p); } }
  const back = parseGarage(JSON.parse(JSON.stringify(g)), () => true); assert.deepEqual(back.owned, g.owned);
  const forged = parseGarage({ owned: [{ id: 'vario160' as VehicleId, paint: '', plate: '64-22 12345' }] }, () => true); assert.equal(forged.owned[0].plate, undefined);
});
