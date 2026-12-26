import test from 'node:test';
import assert from 'node:assert/strict';
import { KEEP, Ledger, newBank, parseBank, today } from '../src/core/bank.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { FISH, FISH_SPOT, Jobs, door } from '../src/core/jobs.ts';
import { payOf, spotsOf } from '../src/core/link.ts';
import { Pocket, type PocketHost } from '../src/core/pocket.ts';
import type { Target } from '../src/core/route.ts';
import { BUILDINGS, POST, TRAVEL } from '../src/core/town.ts';
import { allowedSpot } from '../src/core/town.ts';

test('the bank writes down every change once, newest first, with what it was for', () => {
  const s = newState(); let t = new Date(2026, 11, 25, 10).getTime(); const l = new Ledger(() => s, () => t);
  assert.equal(l.note('other'), null); s.money += 95; assert.ok(l.off); l.note('parcel', '3'); assert.ok(!l.off); s.money -= 40; l.note('clothes', 'hat:nonla');
  assert.deepEqual(s.bank.list.map(e => [e.n, e.why, e.ref]), [[-40, 'clothes', 'hat:nonla'], [95, 'parcel', '3']]); assert.deepEqual(today(s.bank, t), { in: 95, out: 40 });
  t += 864e5; assert.deepEqual(today(s.bank, t), { in: 0, out: 0 }); s.money += 5; l.note('fish'); assert.deepEqual(today(s.bank, t), { in: 5, out: 0 });
  for (let i = 0; i < 100; i++) { s.money++; l.note('fish', 'scad'); } assert.equal(s.bank.list.length, KEEP); assert.equal(today(s.bank, t).in, 105);
});
test('the bank is kept in the save, and a broken or missing one does no harm', () => {
  const s = newState(); s.money = 10; new Ledger(() => s).note('fish'); const l = new Ledger(() => s); s.money += 7; l.note('fish', 'tuna'); const d = parseSave(JSON.stringify({ v: 1, s, mask: '', pos: [0, -76, 0] }))!; assert.deepEqual(d.s.bank, s.bank);
  const { bank: _, ...old } = s; assert.deepEqual(parseSave(JSON.stringify({ v: 1, s: old, mask: '', pos: [0, -76, 0] }))!.s.bank, newBank());
  for (const v of [null, 5, 'x', { list: 'no' }, { list: [null, { t: 'a', n: 1 }, { t: 1, n: NaN }, { t: 1, n: 0 }] }]) assert.deepEqual(parseBank(v), newBank()); assert.equal(parseBank({ list: [{ t: 1, n: 3, why: 'gambling' }] }).list[0].why, 'other');
});
test('every place on the map can be stood on, and has a name', () => {
  const s = newState(); s.garage.out = { id: 'vario160', x: 3, z: -70, yaw: 0 }; const l = spotsOf(s); assert.equal(new Set(l.map(p => p.id)).size, l.length); assert.ok(l.some(p => p.id === 'vehicle:vario160'));
  for (const p of l) { assert.ok(allowedSpot(p.x, p.z), `${p.id} ${p.x} ${p.z}`); assert.ok(p.name || p.place || ['post'].includes(p.id) || /^(home|mine|vehicle):/.test(p.id), p.id); }
});
test('the pay on the phone is what the jobs really pay', () => {
  for (const lv of [1, 9]) { const [a, b] = payOf('parcel', lv); assert.ok(a > 0 && b > a); }
  const j = new Jobs({ runs: 3, fish: {}, stars: [], fares: 0, happy: 0 }), [a, b] = payOf('parcel', 1); for (let i = 0; i < 200; i++) { const p = j.take().pay; j.carry = null; j.save.runs = 3; assert.ok(p >= a && p <= b, `${p} not in ${a} to ${b}`); } assert.ok(payOf('fish', 1)[0] <= Math.min(...FISH.filter(f => f.id !== 'sandal').map(f => f.pay)));
});
test('one target at a time: a job sets it, the player may change it, the end of the job takes only its own away', () => {
  const s = newState(); s.garage.out = { id: 'vario160', x: 3, z: -70, yaw: 0 }; let job: Target | null = null; const me: { x: number; z: number; face: number } = { ...TRAVEL.town, face: 0 }, host = { state: () => s, at: () => me, riding: () => false, job: () => job } as unknown as PocketHost, p = new Pocket(host), T = () => p.guide.target;
  p.walk(0.1, false); assert.equal(T(), null); job = { ...door(3), by: 'job', id: 'house:3' }; p.walk(0.1, false); assert.equal(T()!.id, 'house:3'); assert.ok(p.guide.line!.length > 1 && p.guide.left > 10);
  p.go({ x: FISH_SPOT.x, z: FISH_SPOT.z, by: 'map' }); p.walk(0.1, false); assert.equal(T()!.by, 'map', 'the choice of the player stays'); job = null; p.walk(0.1, false); assert.equal(T()!.by, 'map');
  job = { ...door(5), by: 'job', id: 'house:5' }; p.walk(0.1, false); assert.equal(T()!.id, 'house:5'); job = null; p.walk(0.1, false); assert.equal(T(), null);
  p.go({ x: 3, z: -70, by: 'vehicle', id: 'vehicle:vario160' }); p.walk(0.1, false); assert.ok(T()); s.garage.out = null; p.walk(0.1, false); assert.equal(T(), null, 'put away: nothing to go to');
  p.go({ ...POST, by: 'place', id: 'post' }); me.x = POST.x; me.z = POST.z + 1; assert.equal(p.walk(0.1, true), false, 'inside a home one does not arrive'); assert.equal(p.walk(0.1, false), true); assert.equal(T(), null); assert.ok(BUILDINGS.length > 5);
});
test('a friend who moves: the line goes along and ends when one meets', () => {
  const s = newState(), me: { x: number; z: number; face: number } = { ...TRAVEL.town, face: 0 }, host = { state: () => s, at: () => me, riding: () => false, job: () => null } as unknown as PocketHost, p = new Pocket(host), g = p.guide, to = (x: number, z: number) => p.go({ x, z, by: 'friend', id: 'friend:2', name: 'Lan' });
  to(-40, -92); p.walk(0.1, false); assert.equal(g.target!.name, 'Lan'); for (const [x, z] of [[-30, -92], [0, -126], [41, -84]]) { to(x, z); const e = g.line!.at(-1)!; assert.ok(Math.hypot(e.x - x, e.z - z) < 1, 'at once, without a frame in between'); assert.equal(p.walk(0.1, false), false); }
  assert.ok(Math.hypot(me.x - TRAVEL.town.x, me.z - TRAVEL.town.z) < 0.01, 'the player stays where they are'); me.x = 40; me.z = -84; assert.equal(p.walk(0.1, false), true); assert.equal(g.target, null);
});
