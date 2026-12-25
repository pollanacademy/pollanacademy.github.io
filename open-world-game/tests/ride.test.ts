import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Collision } from '../src/core/collide.ts';
import { townColliders, SHOWROOM } from '../src/core/town.ts';
import { floorAt } from '../src/core/ground.ts';
import { newGarage, takeOut } from '../src/vehicles/garage.ts';
import { Ride } from '../src/vehicles/ride.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import type { Ctx } from '../src/core/types.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

const none = { gas: 0, steer: 0, hand: false };
for (const id of Object.keys(BUILD) as VehicleId[]) test(`${id}: walk up, get on, drive out of the yard, get off, remembered`, async () => {
  const col = new Collision(townColliders()), ride = new Ride({ scene: new THREE.Scene(), quality: { id: 'low' } } as unknown as Ctx, col), g = newGarage(), seen: string[] = []; ride.onEvent = e => seen.push(e);
  await ride.init(); g.owned.push({ id, paint: 'x' }); takeOut(g, id, SHOWROOM.spawn); ride.sync(g);
  const p = { x: SHOWROOM.spawn.x - 1, z: SHOWROOM.spawn.z + (id === 'huracan' ? 1.6 : 1.1) }; assert.ok(ride.near(p.x, p.z)); assert.ok(!ride.near(p.x, p.z + 4));
  const q = { x: SHOWROOM.spawn.x, z: SHOWROOM.spawn.z }; col.resolve(q, 0.3); assert.ok(Math.hypot(q.x - SHOWROOM.spawn.x, q.z - SHOWROOM.spawn.z) > 0.2, 'a parked vehicle is solid');
  ride.enter(p.x, p.z); for (let k = 0; k < 200 && !ride.riding; k++) ride.update(1 / 60, none, p); assert.ok(ride.riding); assert.equal(ride.seat()!.t, 1);
  for (let k = 0; k < 60 * 6 && ride.drive!.x < 64.5; k++) ride.update(1 / 60, { gas: 0.45, steer: 0, hand: false }, p); assert.ok(ride.drive!.x > 64, `reached the road, ${ride.drive!.x}`); assert.ok(Math.abs(p.x - ride.drive!.x) < 1e-9);
  ride.exit(); for (let k = 0; k < 600 && ride.busy; k++) ride.update(1 / 60, none, p); assert.ok(!ride.busy); const o = ride.spot()!;
  assert.ok(Math.hypot(p.x - o.x, p.z - o.z) > 0.45, 'stands beside it'); const w = { ...p }; col.resolve(w, 0.3); assert.ok(Math.hypot(w.x - p.x, w.z - p.z) < 0.05, 'not inside anything'); assert.ok(Math.abs(floorAt(p.x, p.z)) < 1);
  assert.deepEqual(seen.filter(e => ['start', 'seated', 'stop', 'left'].includes(e)), ['start', 'seated', 'stop', 'left']); assert.ok(ride.near(p.x, p.z), 'can get on again');
  g.out = null; ride.sync(g); assert.equal(ride.spot(), null); assert.equal(col.loose.length, 0);
});
