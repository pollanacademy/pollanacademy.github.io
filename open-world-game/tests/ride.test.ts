import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Collision } from '../src/core/collide.ts';
import { townColliders, SHOWROOM } from '../src/core/town.ts';
import { floorAt } from '../src/core/ground.ts';
import { newGarage, sizeOf, takeOut } from '../src/vehicles/garage.ts';
import { Ride } from '../src/vehicles/ride.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import type { Ctx } from '../src/core/types.ts';
import type { VehicleId } from '../src/vehicles/types.ts';

// the lettering is drawn on a canvas, which node does not have
const pen: unknown = new Proxy(function () {}, { get: (_, k) => (k === 'width' ? 10 : k === Symbol.toPrimitive ? () => 0 : pen), apply: () => pen, set: () => true });
Object.assign(globalThis, { Path2D: class { constructor() { return pen as object; } }, document: { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pen }) } });

const none = { gas: 0, steer: 0, hand: false };
for (const id of Object.keys(BUILD) as VehicleId[]) test(`${id}: walk up, get on, drive out of the yard, get off, remembered`, async () => {
  const col = new Collision(townColliders()), ride = new Ride({ scene: new THREE.Scene(), quality: { id: 'low' } } as unknown as Ctx, col), g = newGarage(), seen: string[] = []; ride.onEvent = e => seen.push(e);
  await ride.init(); g.owned.push({ id, paint: 'x' }); takeOut(g, id, SHOWROOM.spawn); ride.sync(g);
  const p = { x: SHOWROOM.spawn.x - 1, z: SHOWROOM.spawn.z + 1.7 }; assert.ok(ride.near(p.x, p.z)); assert.ok(!ride.near(p.x, p.z + 4));
  const q = { x: SHOWROOM.spawn.x, z: SHOWROOM.spawn.z }; col.resolve(q, 0.3); assert.ok(Math.hypot(q.x - SHOWROOM.spawn.x, q.z - SHOWROOM.spawn.z) > 0.2, 'a parked vehicle is solid');
  ride.enter(p.x, p.z); for (let k = 0; k < 200 && !ride.riding; k++) ride.update(1 / 60, none, p); assert.ok(ride.riding); assert.equal(ride.seat()!.t, 1);
  for (let k = 0; k < 60 * 6 && ride.drive!.x < 64.5; k++) ride.update(1 / 60, { gas: 0.45, steer: 0, hand: false }, p); assert.ok(ride.drive!.x > 64, `reached the road, ${ride.drive!.x}`); assert.ok(Math.abs(p.x - ride.drive!.x) < 1e-9);
  ride.exit(); for (let k = 0; k < 600 && ride.busy; k++) ride.update(1 / 60, none, p); assert.ok(!ride.busy); const o = ride.spot()!;
  assert.ok(Math.hypot(p.x - o.x, p.z - o.z) > 0.45, 'stands beside it'); const w = { ...p }; col.resolve(w, 0.3); assert.ok(Math.hypot(w.x - p.x, w.z - p.z) < 0.05, 'not inside anything'); assert.ok(Math.abs(floorAt(p.x, p.z)) < 1);
  assert.deepEqual(seen.filter(e => ['start', 'seated', 'stop', 'left'].includes(e)), ['start', 'seated', 'stop', 'left']); assert.ok(ride.near(p.x, p.z), 'can get on again');
  g.out = null; ride.sync(g); assert.equal(ride.spot(), null); assert.equal(col.loose.length, 0);
});

test('a car cannot be driven into the showroom', async () => {
  const col = new Collision(townColliders()), ride = new Ride({ quality: { id: 'low' }, scene: new THREE.Scene() } as never, col); await ride.init();
  const g = newGarage(); g.owned.push({ id: 'huracan', paint: 'inti' }); g.out = { id: 'huracan', x: 56, z: -111.9, yaw: Math.PI / 2 }; ride.sync(g);
  const p = { x: 57, z: -110.2 }; ride.enter(p.x, p.z); for (let k = 0; k < 400 && !ride.riding; k++) ride.update(1 / 60, none, p); assert.ok(ride.riding);
  const d = ride.drive!; for (let i = 0; i < 300; i++) ride.update(1 / 60, { gas: 1, steer: 0, hand: false }, p);
  assert.ok(d.x > 54 && d.x < 56, `stopped at x ${d.x.toFixed(2)}`);
});

test('lamps follow what the driver does', async () => {
  const col = new Collision(townColliders()), ride = new Ride({ quality: { id: 'low' }, scene: new THREE.Scene() } as never, col); await ride.init();
  const g = newGarage(); g.owned.push({ id: 'huracan', paint: 'inti' }); g.out = { id: 'huracan', x: 66, z: -100, yaw: 0 }; ride.sync(g); const p = { x: 64.6, z: -100 }, look = () => ride.model!.mat.look;
  ride.enter(p.x, p.z); for (let k = 0; k < 400 && !ride.riding; k++) ride.update(1 / 60, none, p); assert.ok(ride.riding);
  const run = (gas: number, steer: number, n: number) => { let l = 0, r = 0; for (let k = 0; k < n; k++) { ride.update(1 / 60, { gas, steer, hand: false }, p); l += look().signal.value.x; r += look().signal.value.y; } return [l, r]; };
  run(1, 0, 60); assert.equal(look().lamps.value.x, 1); assert.ok(look().lamps.value.y < 0.5);
  const [l, r] = run(0.1, 1, 50); assert.ok(r > 10 && r < 50 && l === 0, `turning right blinks right: ${l} ${r}`);
  run(-1, 0, 6); assert.equal(look().lamps.value.y, 1); run(-1, 0, 260); assert.equal(look().signal.value.z, 1, 'reversing lamp');
  ride.exit(); for (let k = 0; k < 600 && ride.busy; k++) ride.update(1 / 60, none, p); ride.update(1 / 60, none, p); assert.equal(look().lamps.value.x, 0); assert.equal(look().lamps.value.y, 0);
});

test('the showroom: whatever is picked stands on the platform of its size', async () => {
  const scene = new THREE.Scene(), ride = new Ride({ scene, quality: { id: 'low' } } as never, new Collision([])), on = () => scene.children.map(o => o.position.x.toFixed(1)).sort(), { small, large } = SHOWROOM.display, both = [large.x.toFixed(1), small.x.toFixed(1)].sort();
  ride.show(SHOWROOM.display, ['vario160', 'huracan']); assert.deepEqual(on(), both); const ids = Object.keys(BUILD) as VehicleId[];
  for (const id of ids) {
    const s = SHOWROOM.display[sizeOf(id)], d = ride.pose({ id, paint: '', turn: 0 })!, yaw = d.model.root.rotation.y; assert.equal(scene.children.length, 2, `${id}: one on each platform`); assert.ok(Math.hypot(d.model.root.position.x - s.x, d.model.root.position.z - s.z) < 0.01);
    assert.ok(d.reach > 0.7 && d.reach < s.r + 0.15, `${id} reaches ${d.reach}`); assert.ok(d.top > 0.9 && d.top < 2.1, `${id} is ${d.top} high`);
    const again = ride.pose({ id, paint: '', turn: 1 })!; assert.equal(again.model, d.model, 'built once'); assert.ok(Math.abs(d.model.root.rotation.y - yaw - 1) < 1e-9); ride.pose(null); assert.ok(Math.abs(d.model.root.rotation.y - yaw) < 1e-9); assert.equal(scene.children.length, 2);
  }
});

test('models are made when needed, and the ones out of use are let go', async () => {
  const col = new Collision(townColliders()), ride = new Ride({ quality: { id: 'low' }, scene: new THREE.Scene() } as never, col), kept = () => (ride as unknown as { shapes: Map<string, unknown> }).shapes;
  await ride.init(['vario160']); assert.deepEqual([...kept().keys()], ['vario160']);
  ride.show(SHOWROOM.display, ['vario160', 'huracan']); const g = newGarage(); g.owned.push({ id: 'gt3', paint: '' }); g.out = { id: 'gt3', x: 66, z: -100, yaw: 0 }; ride.sync(g); assert.equal(ride.model !== null, true, 'one that was not made ahead can still be taken out');
  for (let n = 0; n < 2; n++) for (const id of Object.keys(BUILD) as VehicleId[]) { ride.pose({ id, paint: '', turn: 0 }); assert.ok(kept().size <= 6 && kept().has(id) && kept().has('gt3')); }
  const c = col.loose.find(q => q.t === 'b' && q.x === 66)!; assert.ok(c.t === 'b' && c.hz > 2.2 && c.hz < 2.4 && c.hx > 0.9, 'its box has its own size');
});

test('getting off: never into a wall or out of town, wherever it is left', async () => {
  let bad = 0, n = 0, seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, col = new Collision(townColliders());
  for (const id of ['vios', 'huracan', 'wavealpha110'] as VehicleId[]) {
    const ride = new Ride({ scene: new THREE.Scene(), quality: { id: 'low' } } as unknown as Ctx, col), g = newGarage(); await ride.init(); g.owned.push({ id, paint: 'x' });
    for (let k = 0; k < 250; k++) {
      const x = R() * 144 - 72, z = -160 + R() * 98, yaw = R() * 6.28; takeOut(g, id, { ...SHOWROOM.spawn, x, z, yaw }); ride.sync(g); const d = ride.drive!; const c = { x, z }; col.loose.length = 0; col.resolve(c, 1); if (Math.hypot(c.x - x, c.z - z) > 0.01) { g.out = null; ride.sync(g); continue; }
      const p = { x: x + 1.4, z }; ride.enter(p.x, p.z); for (let i = 0; i < 200 && !ride.riding; i++) ride.update(1 / 60, none, p); if (!ride.riding) { g.out = null; ride.sync(g); continue; } ride.exit(); for (let i = 0; i < 400 && ride.busy; i++) ride.update(1 / 60, none, p);
      n++; const w = { ...p }; col.resolve(w, 0.3); let wall = false; const m = Math.ceil(Math.hypot(p.x - d.x, p.z - d.z) / 0.1); for (let i = 0; i <= m; i++) if (col.blocks(d.x + ((p.x - d.x) * i) / m, d.z + ((p.z - d.z) * i) / m, 0.02)) wall = true;
      if (wall || Math.hypot(w.x - p.x, w.z - p.z) > 0.06 || Math.abs(floorAt(p.x, p.z) - floorAt(d.x, d.z)) > 0.55) bad++; g.out = null; ride.sync(g);
    }
  }
  assert.ok(n > 300, `${n} tried`); assert.ok(bad <= n * 0.003, `${bad} of ${n} ended badly`);
});
