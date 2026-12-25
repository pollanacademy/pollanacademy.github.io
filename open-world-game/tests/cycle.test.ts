import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Collision } from '../src/core/collide.ts';
import { townColliders } from '../src/core/town.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { groupOf, newGarage } from '../src/vehicles/garage.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import { Ride } from '../src/vehicles/ride.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

const pen: unknown = new Proxy(function () {}, { get: (_, k) => (k === 'width' ? 10 : k === Symbol.toPrimitive ? () => 0 : pen), apply: () => pen, set: () => true });
Object.assign(globalThis, { Path2D: class { constructor() { return pen as object; } }, document: { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pen }) } });
const IDS = Object.keys(BUILD) as VehicleId[], CYCLES = IDS.filter(id => groupOf(id) === 'bicycle'), none = { gas: 0, steer: 0, hand: false };
const places = (m: Model) => { const o: number[] = []; m.root.updateMatrixWorld(true); m.root.traverse(q => o.push(...q.matrixWorld.elements)); return o; };

test('a vehicle without cranks is posed the same whatever the crank angle, and its feet stay put', () => {
  for (const id of IDS.filter(id => groupOf(id) !== 'bicycle')) {
    const b = BUILD[id]!, s = shape(b.make(0.3)), one = new Model(s, b.wheels, b.radius, false), two = new Model(s, b.wheels, b.radius, false); assert.equal(s.crank, undefined, id);
    for (const [steer, dist] of [[0.3, 1.2], [-0.1, 0.4]]) { one.pose(steer, dist, b.ratio, 5); two.pose(steer, dist, b.ratio, 5, 1.7); assert.deepEqual(places(two), places(one), id); }
  }
});

for (const id of CYCLES) test(`${id}: legs turn the cranks only while they push and it rolls`, async () => {
  const ride = new Ride({ scene: new THREE.Scene(), quality: { id: 'low' } } as never, new Collision(townColliders())); await ride.init();
  const g = newGarage(); g.owned.push({ id, paint: 'x' }); g.out = { id, x: 66, z: -100, yaw: 0 }; ride.sync(g); const p = { x: 65, z: -100 }, c = BUILD[id]!.make(0.3).crank!;
  const feet = () => ride.seat()!.seat.feet.flat(), go = (gas: number, n: number) => { for (let k = 0; k < n; k++) ride.update(1 / 60, { ...none, gas }, p); };
  ride.enter(p.x, p.z); for (let k = 0; k < 400 && !ride.riding; k++) ride.update(1 / 60, none, p); assert.ok(ride.riding);
  const still = feet(); go(0, 30); assert.deepEqual(feet(), still, 'standing');
  go(1, 60); const a = feet(); go(1, 5); const b = feet(); assert.notDeepEqual(b, a, 'pushing'); assert.ok(ride.drive!.v > 0.5);
  go(0, 1); const coast = feet(); go(0, 20); assert.ok(ride.drive!.v > 0.3); assert.deepEqual(feet(), coast, 'coasting');
  for (const f of ride.seat()!.seat.feet) assert.ok(Math.abs(Math.hypot(f[1] - 0.014 - c.at[1], f[2] - 0.09 - c.at[2]) - c.arm) < 1e-6, 'the ball of the foot is on the pedal');
  assert.ok(Math.abs(ride.seat()!.seat.feet[0][1] + ride.seat()!.seat.feet[1][1] - 2 * (c.at[1] + 0.014)) < 1e-6, 'one up, one down');
});

test('a sprung fork presses in under the brake, keeps its wheel on the ground and comes back; other vehicles ignore it', async () => {
  for (const id of IDS) {
    const b = BUILD[id]!, s = shape(b.make(0.3)), m = new Model(s, b.wheels, b.radius, false); m.pose(0, 0, b.ratio, 0); const before = places(m); m.dip(0.06); const after = places(m);
    if (!s.built.fork) { assert.deepEqual(after, before, id); continue; }
    const y = m['wheels'].map(w => w.spin.getWorldPosition(new THREE.Vector3()).y); assert.ok(Math.abs(y[0] - b.radius[0]) < 0.004 && Math.abs(y[1] - b.radius[1]) < 0.004, `${id}: axles at ${y.map(v => v.toFixed(4))}`);
  }
});

test('riding the mountain bike: the fork sinks under the rider and dives when braking', async () => {
  const ride = new Ride({ scene: new THREE.Scene(), quality: { id: 'low' } } as never, new Collision(townColliders())); await ride.init();
  const g = newGarage(); g.owned.push({ id: 'marlin', paint: 'x' }); g.out = { id: 'marlin', x: 66, z: -100, yaw: 0 }; ride.sync(g); const p = { x: 65, z: -100 }, legs = () => ride.model!['slide']!.legs.position.y, max = BUILD.marlin!.make(0.3).fork!.travel;
  ride.enter(p.x, p.z); for (let k = 0; k < 400 && !ride.riding; k++) ride.update(1 / 60, none, p); assert.ok(ride.riding);
  let rode = 0; for (let k = 0; k < 150; k++) { ride.update(1 / 60, { ...none, gas: 1 }, p); if (k > 100) rode = Math.max(rode, legs()); assert.ok(legs() >= 0 && legs() <= max); } assert.ok(rode > 0.012 && rode < 0.05, `riding ${rode}`);
  let dive = 0; for (let k = 0; k < 40; k++) { ride.update(1 / 60, { ...none, gas: -1 }, p); dive = Math.max(dive, legs()); } assert.ok(dive > rode + 0.01 && dive <= max, `braking ${dive}`);
});
