import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Collision, type Collider } from '../src/core/collide.ts';
import { Drive, type Pedals } from '../src/vehicles/drive.ts';
import type { DriveSpec } from '../src/vehicles/garage.ts';

const BIKE: DriveSpec = { kind: 'bike', wheelbase: 1.277, top: 30, reverse: 1.6, accel: 4.2, brake: 7.5, grip: 7.5, steerMax: 0.62, body: [[-0.55, 0.34], [0, 0.36], [0.6, 0.34]], mass: 117 };
const CAR: DriveSpec = { kind: 'car', wheelbase: 2.62, top: 50, reverse: 9, accel: 9.5, brake: 12, grip: 11.5, steerMax: 0.58, body: [[-1.3, 0.95], [-0.45, 0.97], [0.45, 0.97], [1.3, 0.95]], mass: 1422 };
const none = { resolve() {} }, flat = () => 0;
const run = (d: Drive, sec: number, i: Partial<Pedals>, fps = 60) => { for (let k = 0; k < sec * fps; k++) { d.wantGas = Math.max(0, i.gas ?? 0); d.step(1 / fps, { gas: 0, steer: 0, hand: false, ...i }); } };
const make = (s: DriveSpec, walls: { resolve(p: { x: number; z: number }, r: number): void } = none, floor: (x: number, z: number) => number = flat) => { const d = new Drive(s, walls, floor); d.place(0, 0, 0); return d; };

for (const s of [BIKE, CAR]) {
  test(`${s.kind}: pulls away, tops out, brakes, rolls to a stop and reverses`, () => {
    const d = make(s); run(d, 3, { gas: 1 }); assert.ok(d.z < -8 && Math.abs(d.x) < 1e-6, 'goes the way it faces'); const early = d.v;
    run(d, 40, { gas: 1 }); assert.ok(d.v > early && d.v > s.top * 0.75 && d.v <= s.top, `top ${d.v}`);
    const z = d.z, v = d.v; let t = 0; while (d.v > 0.4 && t < 20) { d.step(1 / 60, { gas: -1, steer: 0, hand: false }); t += 1 / 60; } const dist = z - d.z, ideal = v * v / (2 * s.brake);
    assert.ok(dist > ideal * 0.6 && dist < ideal * 1.1, `stops in ${dist} m`);
    run(d, 3, { gas: -1 }); assert.ok(d.v < -0.8 && d.v >= -s.reverse, `reverse ${d.v}`); assert.ok(d.reversing);
    run(d, 8, {}); assert.equal(d.v, 0);
  });
  test(`${s.kind}: steering`, () => {
    const d = make(s); run(d, 1.2, { gas: 0.6 }); run(d, 1, { gas: 0.2, steer: 1 }); assert.ok(d.yaw < -0.2 && d.x > 0, 'right is right'); assert.ok(s.kind === 'bike' ? d.roll < -0.05 : d.roll > 0, `lean ${d.roll}`);
    const f = make(s); run(f, 12, { gas: 1 }); const y = f.yaw; run(f, 0.5, { gas: 1, steer: -1 }); assert.ok(f.yaw > y && f.yaw - y < 0.5, `calm at speed ${f.yaw - y}`); assert.ok(Math.abs(f.roll) < 0.8);
    const b = make(s); run(b, 1.5, { gas: -1, steer: 1 }); assert.ok(b.z > 0 && b.yaw > 0, 'backing with the wheel right swings the tail right'); assert.ok(b.x > 0);
  });
  test(`${s.kind}: never goes through a wall at any speed or frame rate`, () => {
    const walls: Collider[] = [{ t: 'b', x: 0, z: -90, hx: 40, hz: 0.12, rot: 0 }], col = new Collision(walls);
    for (const fps of [15, 30, 60, 144]) for (const yaw of [0, 0.5, 1.2]) {
      const d = new Drive(s, col, flat); d.place(-10 * Math.sin(yaw), -40, yaw); let worst = 1e9, hit = 0;
      for (let k = 0; k < 9 * fps; k++) { d.step(1 / fps, { gas: 1, steer: 0, hand: false }); if (Math.abs(d.x) < 38) worst = Math.min(worst, d.z); hit = Math.max(hit, d.hit); assert.ok(Number.isFinite(d.x + d.z + d.yaw + d.v)); }
      assert.ok(worst > -90, `${fps} fps yaw ${yaw}: ${worst}`); if (yaw === 0) assert.ok(hit > 5 && Math.abs(d.v) < 3, `stopped, ${d.v}`);
    }
  });
  test(`${s.kind}: climbs a kerb, is stopped by a ledge, drops off one`, () => {
    const kerb = make(s, none, (_, z) => (z < -10 ? 0.14 : 0)); run(kerb, 6, { gas: 0.5 }); assert.ok(kerb.z < -14 && Math.abs(kerb.y - 0.14) < 0.01);
    const ledge = make(s, none, (_, z) => (z < -10 ? 0.9 : 0)); run(ledge, 5, { gas: 0.5 }); assert.ok(ledge.z > -10 && ledge.y < 0.01, `${ledge.z}`);
    run(ledge, 2, { gas: -1 }); assert.ok(ledge.z > -9, 'can back away');
    const drop = make(s, none, (_, z) => (z < -10 ? -1.2 : 0)); run(drop, 5, { gas: 0.5 }); assert.ok(Math.abs(drop.y + 1.2) < 0.02, `${drop.y}`);
  });
  test(`${s.kind}: same drive at any frame rate`, () => {
    const end = [30, 60, 120].map(fps => { const d = make(s); run(d, 3, { gas: 0.8 }, fps); run(d, 2, { gas: 0.4, steer: 0.5 }, fps); return d; });
    for (const d of end) assert.ok(Math.hypot(d.x - end[1].x, d.z - end[1].z) < 1.5, `${d.x} ${d.z}`);
  });
}
test('the handbrake lets the tail out, and grip brings it back', () => {
  const d = make(CAR); run(d, 3, { gas: 1 }); let s = 0; for (let k = 0; k < 50; k++) { d.step(1 / 60, { gas: 0.4, steer: 1, hand: true }); s = Math.max(s, d.slip); } assert.ok(s > 0.15, `${s}`);
  run(d, 2, { gas: 0.3 }); assert.ok(Math.abs(d.side) < 0.2);
});
test('hills: rolls down a steep one, holds on a gentle one', () => {
  const steep = make(CAR, none, (_, z) => z * 0.25); run(steep, 3, {}); assert.ok(steep.z < -0.5, `${steep.z}`);
  const soft = make(CAR, none, (_, z) => z * 0.03); run(soft, 3, {}); assert.equal(soft.z, 0);
});
