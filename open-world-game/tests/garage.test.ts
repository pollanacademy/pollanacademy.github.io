import { bonus, HIGHEST, jobLevel, playerLevel } from '../src/core/levels.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Collision } from '../src/core/collide.ts';
import { Book, claim, waiting } from '../src/core/book.ts';
import { goalOf } from '../src/core/missions.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { floorAt } from '../src/core/ground.ts';
import { door, FISH_SPOT, hooked, Jobs, newTown } from '../src/core/jobs.ts';
import { POST, SHOWROOM, TRAVEL, placeAt } from '../src/core/town.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import type { VehicleId } from '../src/vehicles/types.ts';
import { homeOf } from '../src/home/home.ts';
import * as G from '../src/vehicles/garage.ts';
import { SOLID } from './solid.ts';

/** Somebody with every job at the top. */
const pro = () => ({ ...newTown(), runs: 1e6, fares: 1e6, fish: { crab: 1e6 } });
const buyer = (money: number): G.Buyer => ({ money, garage: G.newGarage(), town: pro() });
test('buying: the level comes before the money', () => {
  const s = { ...buyer(1e8), town: newTown() }; assert.equal(G.buyVehicle(s, 'huracan', 'mars'), 'level'); assert.equal(s.money, 1e8); assert.equal(G.canBuy(s, 'wavealpha110'), 'level'); assert.equal(G.canBuy(s, 'bicycle'), 'ok'); s.town.fares = 1e6; assert.equal(playerLevel(s.town), 50); assert.equal(G.buyVehicle(s, 'wavealpha110', 'do'), 'ok'); assert.equal(G.canBuy(s, 'huracan'), 'level'); s.town.runs = 1e6; assert.equal(G.canBuy(s, 'huracan'), 'ok'); // one job alone is not enough
});
test('buying: enough money, once, in a colour that exists', () => {
  const v = G.VEHICLES.vario160, s = buyer(v.price - 1);
  assert.equal(G.buyVehicle(s, 'vario160', 'do'), 'money'); assert.equal(s.money, v.price - 1); assert.equal(s.garage.owned.length, 0);
  s.money = v.price; assert.equal(G.buyVehicle(s, 'vario160', 'mars'), 'paint'); assert.equal(s.money, v.price);
  assert.equal(G.buyVehicle(s, 'vario160', 'xanh'), 'ok'); assert.equal(s.money, 0); assert.match(s.garage.owned[0].plate!, /^64-[A-Z][0-9] [0-9]{5}$/); assert.deepEqual(s.garage.owned, [{ id: 'vario160', paint: 'xanh', plate: s.garage.owned[0].plate }]);
  s.money = 1e6; assert.equal(G.buyVehicle(s, 'vario160', 'do'), 'owned'); assert.equal(s.money, 1e6); assert.equal(s.garage.owned.length, 1);
});
test('painting: only what is owned, only another colour, only with the money', () => {
  const s = buyer(G.VEHICLES.huracan.price); assert.equal(G.repaint(s, 'huracan', 'mars'), 'missing');
  G.buyVehicle(s, 'huracan', 'mars'); assert.equal(G.repaint(s, 'huracan', 'inti'), 'money'); assert.equal(s.money, 0);
  s.money = 1e5; assert.equal(G.repaint(s, 'huracan', 'mars'), 'same'); assert.equal(G.repaint(s, 'huracan', 'do'), 'paint'); assert.equal(s.money, 1e5);
  assert.equal(G.repaint(s, 'huracan', 'inti'), 'ok'); assert.equal(s.money, 1e5 - G.paintOf('huracan', 'inti')!.price); assert.equal(G.ownedOf(s.garage, 'huracan')!.paint, 'inti');
});
test('one vehicle stands outside, the others wait in storage', () => {
  const s = buyer(1e7), at = SHOWROOM.spawn; assert.equal(G.takeOut(s.garage, 'vario160', at), false); assert.equal(G.store(s.garage), null);
  G.buyVehicle(s, 'vario160', 'do'); G.buyVehicle(s, 'huracan', 'mars'); assert.ok(G.takeOut(s.garage, 'vario160', at)); assert.ok(G.takeOut(s.garage, 'huracan', at));
  assert.equal(s.garage.out!.id, 'huracan'); assert.equal(G.store(s.garage), 'huracan'); assert.equal(s.garage.out, null); assert.equal(s.garage.owned.length, 2);
});
test('the catalogue makes sense', () => {
  for (const id of G.VEHICLE_IDS) { const v = G.VEHICLES[id]; assert.equal(v.id, id); assert.ok(v.paints.length >= 3, id); assert.equal(new Set(v.paints.map(p => p.id)).size, v.paints.length); for (const p of v.paints) assert.ok(p.price > 0 && p.price < v.price * 0.15 && p.vi && p.en); }
});

const save = (garage: unknown) => parseSave(JSON.stringify({ v: 1, mask: '', pos: [0, 0, 0], s: { ...newState(), garage } }))!.s.garage;
const mine = { id: G.FIRST.id, paint: G.FIRST.paint }, given = { owned: [mine], out: { id: G.FIRST.id, ...SHOWROOM.spawn } };
test('everybody has the bicycle: in the square in a new game, once in an old one, never in the way of what is out', () => {
  const read = (garage: unknown) => parseSave(JSON.stringify({ v: 1, mask: '', pos: [0, 0, 0], s: { ...newState(), garage } }))!, s = newState().garage, { x, z, yaw } = G.FIRST;
  assert.deepEqual(s, { owned: [mine], out: { id: G.FIRST.id, x, z, yaw } }); const q = read(s); assert.deepEqual(q.s.garage, s); assert.ok(!q.gift, 'a new game has it already');
  // free to stand there, near the start, and straight out to the road between the bollards
  const at = TRAVEL.town, far = Math.hypot(x - at.x, z - at.z); assert.ok(far > 1.5 && far < 5, `${far}`); for (let d = 0; d < 9; d += 0.1) for (const [b, r] of G.VEHICLES.bicycle.drive.body) assert.ok(free(x - Math.sin(yaw) * (d - b), z - Math.cos(yaw) * (d - b), r + 0.1), `${d.toFixed(1)}`);
  const first = read({ owned: [], out: null }); assert.ok(first.gift); assert.deepEqual(first.s.garage, given); const twice = read(first.s.garage); assert.ok(!twice.gift); assert.deepEqual(twice.s.garage, given);
  const rich = { owned: [{ id: 'vario160', paint: 'den' }], out: { id: 'vario160', x: 66, z: -100, yaw: 1 } }, r = read(rich); assert.ok(r.gift); assert.deepEqual(r.s.garage, { owned: [mine, ...rich.owned], out: rich.out }); assert.ok(!read(r.s.garage).gift); assert.deepEqual(read(r.s.garage).s.garage, r.s.garage);
});
test('saves: old ones load, good ones come back whole, bad ones are repaired', () => {
  const old = { ...newState(), money: 77 } as Partial<ReturnType<typeof newState>>; delete old.garage; const s = parseSave(JSON.stringify({ v: 1, mask: '', pos: [0, 0, 0], s: old }))!.s; assert.equal(s.money, 77); assert.deepEqual(s.garage, given);
  const good = { owned: [{ id: 'vario160', paint: 'den' }, { id: 'huracan', paint: 'lemans' }], out: { id: 'huracan', x: 66, z: -100, yaw: 1.2 } }; assert.deepEqual(save(good), { owned: [mine, ...good.owned], out: good.out });
  for (const bad of [null, 5, 'x', [], { owned: 3, out: 4 }, { owned: [null, 7, { id: 5 }, { id: '' }, { id: '<b>' }, { id: 'x'.repeat(99) }] }]) assert.deepEqual(save(bad), given);
  assert.deepEqual(save({ owned: [{ id: 'vario160', paint: 'pink' }, { id: 'vario160', paint: 'den' }], out: { id: 'huracan', x: 66, z: -100, yaw: 0 } }), { owned: [mine, { id: 'vario160', paint: 'do' }], out: null });
  for (const out of [{ id: 'vario160', x: null, z: 0, yaw: 0 }, { id: 'vario160', x: 1e9, z: -100, yaw: 0 }, { id: 'vario160', x: 0, z: -900, yaw: 0 } /* far out at sea */, { id: 'vario160', x: 0, z: -9000, yaw: 0 }]) assert.equal(save({ owned: good.owned, out }).out, null);
  assert.equal(save({ owned: good.owned, out: { id: 'vario160', x: 66, z: -100, yaw: 'n' } }).out!.yaw, 0);
});

test('saves: a vehicle from a newer game is kept, and stays out of the way', () => {
  const newer = { owned: [{ id: 'rocket', paint: 'gold' }, { id: 'vario160', paint: 'den' }, { id: 'toString', paint: 'x' }, { id: 'rocket', paint: 'red' }], out: { id: 'rocket', x: 66, z: -100, yaw: 0 } }, g = save(newer);
  assert.deepEqual(g, { owned: [mine, ...newer.owned.slice(0, 3)], out: null }); assert.deepEqual(save(g), g, 'and again after saving it here');
  const s: G.Buyer = { money: 1e8, garage: g, town: pro() }; assert.equal(G.buyVehicle(s, 'huracan', 'mars'), 'ok'); assert.equal(G.repaint(s, 'vario160', 'do'), 'ok'); assert.ok(G.takeOut(g, 'vario160', SHOWROOM.spawn));
  assert.deepEqual(save(g).owned.map(o => o.id), ['bicycle', 'rocket', 'vario160', 'toString', 'huracan']); assert.equal(save(g).owned[1].paint, 'gold'); assert.equal(save(g).out!.id, 'vario160');
  assert.equal(save({ owned: Array.from({ length: 5000 }, (_, i) => ({ id: `v${i}` })) }).owned.length, 201);
});

test('the price list: one row each, cheapest first, and never less level for more money', () => {
  const L = G.LADDER; assert.ok(L.length >= 20); assert.equal(new Set(L.map(q => q.id)).size, L.length); assert.equal(new Set(L.map(q => q.name)).size, L.length); for (const g of G.GROUPS) assert.ok(L.some(q => q.group === g), g);
  L.forEach((q, i) => { if (i) assert.ok(q.price > L[i - 1].price && q.need >= L[i - 1].need, q.id); assert.ok(q.need >= 1 && q.need <= HIGHEST, q.id); }); for (const pedals of [true, false]) L.filter(q => (q.group === 'bicycle') === pedals).forEach((q, i, a) => { if (i) assert.ok(q.real >= a[i - 1].real, q.id); }); assert.ok(L.slice(L.findIndex(q => q.group === 'bike')).every(q => q.group !== 'bicycle'), 'every bicycle costs less than the first motorbike'); assert.equal(L.at(-1)!.id, 'jesko'); assert.equal(L.find(q => q.id === 'bicycle')!.need, 1);
  for (const id of G.VEHICLE_IDS) { const row = L.find(q => q.id === id), v = G.VEHICLES[id]; assert.ok(row, `${id} is missing in the price list`); assert.equal(v.price, row.price, `${id}: take the price from the list with listed()`); assert.equal(v.name, row.name, `${id}: take the name from the list with listed()`); assert.equal(v.kind, row.group === 'bike' || row.group === 'bicycle' ? 'bike' : 'car'); }
});
test('for sale: only what is described and has a model', () => {
  const now = G.onSale(BUILD); assert.ok(now.includes('vario160') && now.includes('huracan')); for (const id of now) assert.ok(G.VEHICLES[id] && BUILD[id]);
  assert.deepEqual(G.onSale({}), []); assert.deepEqual(G.onSale({ jesko: 1, huracan: 1, tank: 1 }).includes('huracan'), true); assert.ok(!G.onSale({ tank: 1 }).length);
  const id = 'rocket' as VehicleId; assert.ok(!G.isVehicle(id)); assert.equal(G.sizeOf('vario160'), 'small'); assert.equal(G.sizeOf('huracan'), 'large'); assert.equal(G.groupOf('huracan'), 'sport'); assert.equal(G.groupOf('vario160'), 'bike');
});

test('prices fit what the town pays', () => {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rate = { parcels: 0, running: 0, fishing: 0 };
  // all at the first level, the simulation below adds the rest. A parcel run: 1.35 times the straight way there and back, and three seconds at each end
  for (const [k, v] of [['parcels', 4.5], ['running', 7]] as const) { const j = new Jobs(newTown(), rnd); let t = 0, c = 0; for (let i = 0; i < 2000; i++) { j.save.runs = 1; const d = door(j.take().to), go = (Math.hypot(d.x - POST.x, d.z - POST.z) * 1.35) / v + 3; j.tick(go, 0, 0); c += j.hand()!.pay; t += 2 * go; } rate[k] = (c / t) * 60; }
  // fishing: 0.6 s to react, 2 s to throw again, one fish in seven lost
  { const j = new Jobs(newTown(), rnd), { x, z } = FISH_SPOT; let t = 0, c = 0; for (let i = 0; i < 4000; i++) { j.save.fish = {}; j.throwLine(x, z, 0); while (j.tick(0.05, x, z) !== 'bite') t += 0.05; t += 2.6; const got = j.pull()!; if (i % 7) c += got.pay; } rate.fishing = (c / t) * 60; }
  // an hour a day, at 70 % of that, a third of it for each job, buying a scooter, an SH and a small car on the way. Once with the jobs alone, and once with
  // somebody who finishes every mission of every day and week and collects every page of the book: the most it can ever add
  const jobs = { parcel: 1.6, taxi: 0.85, fish: 3.4 }, base = { parcel: rate.parcels, taxi: 120, fish: rate.fishing };
  const live = (book: boolean, plan: string[] = ['wavealpha110', 'vario160', 'sh160i', 'vios', 'huracan', 'jesko']) => {
    const s = newState(), town = s.town, got: Record<string, number> = {}; let coins = 0, day = 0, pulls = 0, worked = 0, extra = 0, most = 0; const b = new Book(() => s, () => 20000 + day);
    while (plan.length && day < 2000) {
      day++; let today = 0; for (const j of ['parcel', 'taxi', 'fish'] as const) { const m = 20 * 0.7; today += m * base[j] * bonus(jobLevel(town, j)); if (j === 'parcel') town.runs += m * jobs[j]; else if (j === 'taxi') town.fares += m * jobs[j]; else for (pulls += m * jobs[j]; pulls >= 1; pulls--) { const id = hooked(rnd).id; town.fish[id] = (town.fish[id] ?? 0) + 1; } }
      coins += today; worked += today;
      if (book) { b.open(); const q = s.book.missions; b.tick(1.6, 3500, 7000, 40); for (const m of q.day) b.add(m.id, goalOf(m)); if (day % 7 === 0 && q.week) b.add(q.week.id, 1e6); let more = 0; for (const k of waiting(s)) more += claim(s, k)!.coins; coins += more; extra += more; if (day % 30 === 0) most = Math.max(most, extra / worked); }
      for (;;) { const q = G.LADDER.find(v => v.id === plan[0]) ?? homeOf(plan[0]); if (!q || coins < q.price || playerLevel(town) < q.need) break; coins -= q.price; got[q.id] = day; if (homeOf(q.id)) s.home.owned.push(q.id); else s.garage.owned.push({ id: q.id as VehicleId, paint: '' }); plan.shift(); }
    }
    return { got, level: playerLevel(town), share: extra / worked, most, stamps: s.book.stamps, day };
  };
  const plain = live(false), full = live(true); console.log('coins a minute', rate, '\nday of an hour each, jobs alone', plain.got, '\nwith every mission and page', full.got, `adds ${(full.share * 100).toFixed(1)} %, at most ${(full.most * 100).toFixed(1)} % over the first months, ${full.stamps} stamps by day ${full.day}`);
  assert.ok(full.share > 0.08 && full.most < 0.2, `the notebook adds ${full.most}`);
  for (const { got } of [plain, full]) {
    const within = (id: string, a: number, b: number) => assert.ok(got[id] >= a && got[id] <= b, `${id} on day ${got[id]}`); within('wavealpha110', 5, 9); within('vario160', 20, 35); within('sh160i', 38, 70); within('vios', 90, 150); within('huracan', 270, 400); within('jesko', 900, 1400);
  }
  // somebody who saves for homes: a first scooter, the flat, and the sea view about three months later
  const homes = [false, true].map(b => live(b, ['wavealpha110', 'lantern', 'seaview']).got); console.log('homes', homes);
  for (const g of homes) { assert.ok(g.lantern >= 25 && g.lantern <= 42, `flat on day ${g.lantern}`); const wait = g.seaview - g.lantern; assert.ok(wait >= 60 && wait <= 115, `sea view ${wait} days after the flat`); }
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
  const long: [number, number][] = [[-1.75, 0.95], [-0.6, 0.98], [0.6, 0.98], [1.75, 0.95]]; // a pickup of 5.4 m
  for (const [id, b, size] of [...G.VEHICLE_IDS.map(i => [i, G.VEHICLES[i].drive.body, G.sizeOf(i)] as const), ['pickup', long, 'large'] as const]) {
    const fx = -Math.sin(spawn.yaw), fz = -Math.cos(spawn.yaw); let last = floorAt(spawn.x, spawn.z);
    for (let s = 0; s <= 10; s += 0.1) for (const [z, r] of b) { const x = spawn.x + fx * (s - z), y = spawn.z + fz * (s - z); assert.ok(free(x, y, r + 0.15), `${id} at ${x.toFixed(1)},${y.toFixed(1)}`); }
    for (let x = spawn.x; x < 66; x += 0.1) { const h = floorAt(x, spawn.z); assert.ok(Math.abs(h - last) < 0.03, `step at ${x.toFixed(1)}`); last = h; }
    const d = display[size]; assert.ok(Math.abs(Math.min(...b.map(q => q[0] - q[1]))) < d.r + 0.11, `${id} hangs over its platform`);
  }
  assert.ok(gateX < 62);
});
