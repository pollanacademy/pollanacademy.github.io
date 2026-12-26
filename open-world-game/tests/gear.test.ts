import test from 'node:test';
import assert from 'node:assert/strict';
import { BAIT_MAX, COUNTERS, GEAR, GEAR_IDS, buyGear, counterAt, lacks, newGear, parseGear, sellerOf } from '../src/core/gear.ts';
import { ableOf, gearFor } from '../src/core/book.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { FISH_SPOT, Jobs, LIGHT, STARS, door, newTown } from '../src/core/jobs.ts';
import { payOf } from '../src/core/link.ts';
import { COUNTS, TASKS, daily, weekly } from '../src/core/missions.ts';
import { BUILDINGS, POST, allowedSpot } from '../src/core/town.ts';
import { DONG } from '../src/ui/strings.ts';
import { GEAR_WORDS } from '../src/ui/gear.ts';

const wrap = (s: object) => JSON.stringify({ v: 1, s, mask: '', pos: [0, -80, 0] });
const old = (town: object) => { const s = { ...newState(), town: { ...newTown(), ...town } } as Record<string, unknown>; delete s.gear; return parseSave(wrap(s))!.s.gear; };

test('real prices, in dong', () => { assert.deepEqual(GEAR_IDS.map(g => GEAR[g].price * DONG), [150000, 15000, 180000, 350000, 2200000, 450000, 30000, 450000]); });

test('no gear, no activity; bait runs out', () => {
  const s = { money: 1000, gear: newGear() }; assert.equal(lacks(s.gear, 'fish'), 'rod'); assert.equal(lacks(s.gear, 'taxi'), 'helmet'); assert.equal(lacks(s.gear, 'far'), 'box');
  assert.equal(buyGear(s, 'rod'), 'ok'); assert.equal(s.money, 700); assert.equal(buyGear(s, 'rod'), 'have'); assert.equal(s.money, 700); assert.equal(lacks(s.gear, 'fish'), 'bait');
  assert.equal(buyGear(s, 'bait'), 'ok'); assert.equal(s.gear.bait, 10); assert.equal(lacks(s.gear, 'fish'), null); s.gear.bait = 0; assert.equal(lacks(s.gear, 'fish'), 'bait');
  s.money = 359; assert.equal(buyGear(s, 'helmet'), 'money'); assert.equal(s.money, 359); s.money = 360; assert.equal(buyGear(s, 'helmet'), 'ok'); assert.equal(s.money, 0); assert.equal(lacks(s.gear, 'taxi'), null);
  s.money = 1e6; while (buyGear(s, 'bait') === 'ok'); assert.equal(s.gear.bait, BAIT_MAX);
});

test('with nothing at all there is always a light parcel, and it pays enough to buy the rod', () => {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, j = new Jobs(newTown(), rnd); j.box = () => false; let sum = 0, n = 0;
  for (let i = 0; i < 300; i++) { const c = j.take(), d = door(c.to); assert.ok(BUILDINGS[c.to]); assert.ok(Math.hypot(d.x - POST.x, d.z - POST.z) < LIGHT); sum += j.hand()!.pay; if (sum < GEAR.rod.price + GEAR.bait.price) n = i + 2; }
  assert.ok(n <= 10, `${n} parcels for rod and bait`); j.box = () => true; let far = 0; for (let i = 0; i < 100; i++) { const d = door(j.take().to); far = Math.max(far, Math.hypot(d.x - POST.x, d.z - POST.z)); j.hand(); } assert.ok(far > LIGHT);
  assert.ok(payOf('parcel', 1, false)[1] < payOf('parcel', 1)[1]);
});

test('an old save keeps what its player could do, a new one does not get it for nothing', () => {
  assert.deepEqual(old({}), { own: [], bait: 0, food: 0 }); assert.deepEqual(old({ fish: { crab: 2 } }), { own: ['rod'], bait: 10, food: 0 }); assert.deepEqual(old({ fares: 1 }).own, ['helmet']); assert.deepEqual(old({ runs: 3, fares: 1, fish: { scad: 1 } }).own, ['rod', 'helmet', 'box']);
  const s = newState(); s.town.runs = 9; s.gear.bait = 4; s.gear.own.push('rod'); s.gear.food = 3; assert.deepEqual(parseSave(wrap(s))!.s.gear, { own: ['rod'], bait: 4, food: 3 });
  assert.deepEqual(parseGear({ own: ['rod', 'rod', 'x', 'bait', 3], bait: -5 }, newTown()), { own: ['rod'], bait: 0, food: 0 }); assert.deepEqual(parseGear({ own: 'rod', bait: 1e9 }, newTown()), { own: [], bait: BAIT_MAX, food: 0 });
});

test('daily tasks never ask for fish without a rod or for passengers without a helmet', () => {
  const s = newState(), a = { ...ableOf(s), bike: true, wheels: true }; assert.equal(a.rod, false); assert.equal(a.helmet, false);
  const bad = (id: (typeof COUNTS)[number]) => TASKS[id].kind === 'sea' || TASKS[id].needs === 'bike'; let before = daily(1, a);
  for (let d = 2; d < 600; d++) { const l = daily(d, a, before); assert.equal(l.length, 3); assert.equal(new Set(l.map(m => m.id)).size, 3); assert.ok(!l.some(m => bad(m.id))); assert.ok(!bad(weekly(d, a).id)); before = l; }
  assert.equal(gearFor(s, 'kilo'), 'rod'); assert.equal(gearFor(s, 'fare'), 'helmet'); assert.equal(gearFor(s, 'parcel'), null); s.gear.own.push('rod', 'helmet'); assert.equal(gearFor(s, 'kilo'), 'bait'); assert.equal(gearFor(s, 'fare'), null);
  assert.ok(Array.from({ length: 60 }, (_, d) => daily(d, ableOf(s))).every(l => l.some(m => TASKS[m.id].kind === 'sea')));
});

test('one can stand at every counter, and everything is sold somewhere', () => {
  for (const c of COUNTERS) { assert.ok(allowedSpot(c.x, c.z), c.id); assert.equal(counterAt(c.x, c.z), c); for (const s of STARS) assert.ok(Math.hypot(s[0] - c.x, s[1] - c.z) > 2); }
  for (const g of GEAR_IDS) { assert.ok(COUNTERS.some(c => c.sells.includes(g))); for (const l of ['vi', 'en'] as const) assert.ok(GEAR_WORDS[l].it[g].every(Boolean)); }
  assert.equal(sellerOf('bait', 34, -203).id, 'tackle'); assert.equal(sellerOf('rod', 8, -85).id, 'minimart'); assert.equal(sellerOf('box', 0, 0).id, 'bikes'); assert.equal(counterAt(0, -90), null);
});

test('a carbon rod shortens the wait, a net doubles the time to pull, neither changes what is caught', () => {
  const run = (carbon: boolean, net: boolean) => { let r = 11; const j = new Jobs(newTown(), () => (r = (r * 16807) % 2147483647) / 2147483647); j.tackle = () => ({ carbon, net }); let wait = 0, hold = 0; const got: string[] = [];
    for (let i = 0; i < 200; i++) { assert.ok(j.throwLine(FISH_SPOT.x, FISH_SPOT.z, 0)); while (j.tick(0.05, FISH_SPOT.x, FISH_SPOT.z) !== 'bite') wait += 0.05; if (i % 2) { while (j.tick(0.05, FISH_SPOT.x, FISH_SPOT.z) !== 'gone') hold += 0.05; } else got.push(j.pull()!.id); } return { wait: wait / 200, hold: hold / 100, got: got.join() }; };
  const a = run(false, false), b = run(true, true); assert.ok(b.wait < a.wait - 0.6 && b.wait > 3.5, `${a.wait} ${b.wait}`); assert.ok(Math.abs(b.hold - 2 * a.hold) < 0.15, `${a.hold} ${b.hold}`); assert.equal(a.got, b.got);
  const s = { money: 1e5, gear: newGear() }; buyGear(s, 'carbon'); assert.equal(lacks(s.gear, 'fish'), 'bait'); for (let i = 0; i < 10; i++) assert.equal(buyGear(s, 'petfood'), 'ok'); assert.equal(buyGear(s, 'petfood'), 'have'); assert.equal(s.gear.food, 50);
});
