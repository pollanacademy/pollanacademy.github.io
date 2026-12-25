import test from 'node:test';
import assert from 'node:assert/strict';
import { Collision } from '../src/core/collide.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { floorAt } from '../src/core/ground.ts';
import { door, FISH_SPOT, Jobs, newTown } from '../src/core/jobs.ts';
import { POST, SHOWROOM, TRAVEL, placeAt } from '../src/core/town.ts';
import * as G from '../src/vehicles/garage.ts';
import { SOLID } from './solid.ts';

const buyer = (money: number): G.Buyer => ({ money, garage: G.newGarage() });
test('buying: enough money, once, in a colour that exists', () => {
  const v = G.VEHICLES.vario160, s = buyer(v.price - 1);
  assert.equal(G.buyVehicle(s, 'vario160', 'do'), 'money'); assert.equal(s.money, v.price - 1); assert.equal(s.garage.owned.length, 0);
  s.money = v.price; assert.equal(G.buyVehicle(s, 'vario160', 'mars'), 'paint'); assert.equal(s.money, v.price);
  assert.equal(G.buyVehicle(s, 'vario160', 'xanh'), 'ok'); assert.equal(s.money, 0); assert.deepEqual(s.garage.owned, [{ id: 'vario160', paint: 'xanh' }]);
  s.money = 1e6; assert.equal(G.buyVehicle(s, 'vario160', 'do'), 'owned'); assert.equal(s.money, 1e6); assert.equal(s.garage.owned.length, 1);
});
test('painting: only what is owned, only another colour, only with the money', () => {
  const s = buyer(G.VEHICLES.huracan.price); assert.equal(G.repaint(s, 'huracan', 'mars'), 'missing');
  G.buyVehicle(s, 'huracan', 'mars'); assert.equal(G.repaint(s, 'huracan', 'inti'), 'money'); assert.equal(s.money, 0);
  s.money = 1e4; assert.equal(G.repaint(s, 'huracan', 'mars'), 'same'); assert.equal(G.repaint(s, 'huracan', 'do'), 'paint'); assert.equal(s.money, 1e4);
  assert.equal(G.repaint(s, 'huracan', 'inti'), 'ok'); assert.equal(s.money, 1e4 - G.paintOf('huracan', 'inti')!.price); assert.equal(G.ownedOf(s.garage, 'huracan')!.paint, 'inti');
});
test('one vehicle stands outside, the others wait in storage', () => {
  const s = buyer(1e7), at = SHOWROOM.spawn; assert.equal(G.takeOut(s.garage, 'vario160', at), false); assert.equal(G.store(s.garage), null);
  G.buyVehicle(s, 'vario160', 'do'); G.buyVehicle(s, 'huracan', 'mars'); assert.ok(G.takeOut(s.garage, 'vario160', at)); assert.ok(G.takeOut(s.garage, 'huracan', at));
  assert.equal(s.garage.out!.id, 'huracan'); assert.equal(G.store(s.garage), 'huracan'); assert.equal(s.garage.out, null); assert.equal(s.garage.owned.length, 2);
});
test('the catalogue makes sense', () => {
  for (const id of G.VEHICLE_IDS) { const v = G.VEHICLES[id]; assert.equal(v.id, id); assert.ok(v.paints.length >= 6); assert.equal(new Set(v.paints.map(p => p.id)).size, v.paints.length); for (const p of v.paints) assert.ok(p.price > 0 && p.price < v.price / 10 && p.vi && p.en); }
});

const save = (garage: unknown) => parseSave(JSON.stringify({ v: 1, mask: '', pos: [0, 0, 0], s: { ...newState(), garage } }))!.s.garage;
test('saves: old ones load, good ones come back whole, bad ones are repaired', () => {
  const old = { ...newState(), money: 77 } as Partial<ReturnType<typeof newState>>; delete old.garage; const s = parseSave(JSON.stringify({ v: 1, mask: '', pos: [0, 0, 0], s: old }))!.s; assert.equal(s.money, 77); assert.deepEqual(s.garage, G.newGarage());
  const good = { owned: [{ id: 'vario160', paint: 'den' }, { id: 'huracan', paint: 'lemans' }], out: { id: 'huracan', x: 66, z: -100, yaw: 1.2 } }; assert.deepEqual(save(good), good);
  for (const bad of [null, 5, 'x', [], { owned: 3, out: 4 }, { owned: [null, 7, { id: 'tank' }, { id: 'toString' }] }]) assert.deepEqual(save(bad), G.newGarage());
  assert.deepEqual(save({ owned: [{ id: 'vario160', paint: 'pink' }, { id: 'vario160', paint: 'den' }], out: { id: 'huracan', x: 66, z: -100, yaw: 0 } }), { owned: [{ id: 'vario160', paint: 'do' }], out: null });
  for (const out of [{ id: 'vario160', x: null, z: 0, yaw: 0 }, { id: 'vario160', x: 1e9, z: -100, yaw: 0 }, { id: 'vario160', x: 0, z: -900, yaw: 0 }]) assert.equal(save({ owned: good.owned, out }).out, null);
  assert.equal(save({ owned: good.owned, out: { id: 'vario160', x: 66, z: -100, yaw: 'n' } }).out!.yaw, 0);
});

test('prices fit what the town pays', () => {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rate = { parcels: 0, running: 0, fishing: 0 };
  // a parcel run: 1.35 times the straight way there and back, and three seconds at each end
  for (const [k, v] of [['parcels', 4.5], ['running', 7]] as const) { const j = new Jobs(newTown(), rnd); let t = 0, c = 0; for (let i = 0; i < 2000; i++) { const d = door(j.take().to), go = (Math.hypot(d.x - POST.x, d.z - POST.z) * 1.35) / v + 3; j.tick(go, 0, 0); c += j.hand()!.pay; t += 2 * go; } rate[k] = (c / t) * 60; }
  // fishing: 0.6 s to react, 2 s to throw again, one fish in seven lost
  { const j = new Jobs(newTown(), rnd), { x, z } = FISH_SPOT; let t = 0, c = 0; for (let i = 0; i < 4000; i++) { j.throwLine(x, z, 0); while (j.tick(0.05, x, z) !== 'bite') t += 0.05; t += 2.6; const got = j.pull()!; if (i % 7) c += got.pay; } rate.fishing = (c / t) * 60; }
  const min = (p: number) => Object.values(rate).map(r => p / r), bike = min(G.VEHICLES.vario160.price), car = min(G.VEHICLES.huracan.price).map(m => m / 60);
  console.log('coins a minute', rate, 'scooter, minutes', bike.map(Math.round), 'car, hours', car.map(Math.round));
  for (const m of bike) assert.ok(m > 28 && m < 50, `scooter ${m}`); for (const h of car) assert.ok(h > 9 && h < 20, `car ${h}`);
});

const col = new Collision(SOLID), free = (x: number, z: number, r: number) => { const p = { x, z }; col.resolve(p, r); return Math.hypot(p.x - x, p.z - z) < 0.01; };
const walk = (from: { x: number; z: number }, way: [number, number][]) => { const p = { x: from.x, z: from.z }; for (const [x, z] of way) for (let i = 0; i < 400 && Math.hypot(x - p.x, z - p.z) > 0.12; i++) { const d = Math.hypot(x - p.x, z - p.z); p.x += ((x - p.x) / d) * 0.05; p.z += ((z - p.z) / d) * 0.05; col.resolve(p, 0.32); } return p; };
test('on foot: in at the door to the dealer, and round through the workshop', () => {
  const S = SHOWROOM, d = walk(TRAVEL.showroom, [[54, S.z], [50, S.z], [S.dealer.x, S.dealer.z]]); assert.ok(Math.hypot(d.x - S.dealer.x, d.z - S.dealer.z) < 0.2, JSON.stringify(d));
  const m = S.at(-1.3, -5.2), w = walk(d, [[S.at(-0.3, -5.2).x, m.z + 0], [m.x, S.at(-0.3, 0).z], [m.x, S.at(-3.3, 0).z], [S.garage.x, S.garage.z]]); assert.ok(Math.hypot(w.x - S.garage.x, w.z - S.garage.z) < 0.2, JSON.stringify(w));
  const o = walk(w, [[S.x + 2, w.z], [S.x + 3, S.z], [62, S.z]]); assert.ok(o.x > 61.8, JSON.stringify(o)); assert.equal(placeAt(S.garage.x, S.garage.z), 'showroom');
  assert.ok(Math.hypot(S.dealer.x - S.garage.x, S.dealer.z - S.garage.z) > 3); assert.equal(floorAt(S.dealer.x, S.dealer.z), 0.14);
});
test('what is taken out stands free and can be driven straight out to the road', () => {
  const { spawn, gate, gateX, display } = SHOWROOM; assert.ok(gate > 5);
  for (const id of G.VEHICLE_IDS) {
    const b = G.VEHICLES[id].drive.body, fx = -Math.sin(spawn.yaw), fz = -Math.cos(spawn.yaw); let last = floorAt(spawn.x, spawn.z);
    for (let s = 0; s <= 10; s += 0.1) for (const [z, r] of b) { const x = spawn.x + fx * (s - z), y = spawn.z + fz * (s - z); assert.ok(free(x, y, r + 0.15), `${id} at ${x.toFixed(1)},${y.toFixed(1)}`); }
    for (let x = spawn.x; x < 66; x += 0.1) { const h = floorAt(x, spawn.z); assert.ok(Math.abs(h - last) < 0.03, `step at ${x.toFixed(1)}`); last = h; }
    const d = display[id]; assert.ok(Math.abs(Math.min(...b.map(q => q[0] - q[1]))) < d.r + 0.05, `${id} hangs over its platform`);
  }
  assert.ok(gateX < 62);
});
