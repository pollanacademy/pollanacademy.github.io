import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Collision } from '../src/core/collide.ts';
import { ISLAND } from '../src/core/config.ts';
import { floorAt, heightAt } from '../src/core/ground.ts';
import { rng } from '../src/core/noise.ts';
import { SEA_Y } from '../src/core/town.ts';
import { canalAt, fitStreams } from '../src/island/height.ts';
import { READY, RIVERS, placeNear, roadAt } from '../src/island/plan.ts';
import { Rescue, backOnRoad } from '../src/island/rescue.ts';
import { wayside } from '../src/island/wayside.ts';
import { Drive } from '../src/vehicles/drive.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';

ISLAND.on = true;
test('streams lie in their beds and only run downhill', () => {
  fitStreams(); for (const r of RIVERS) if (r.falls) for (let i = 0; i < r.n; i++) { if (i) assert.ok(r.y[i] <= r.y[i - 1] + 1e-9); assert.ok(r.y[i] - heightAt(r.x[i], r.z[i]) > 0.05, `dry at ${r.x[i].toFixed(0)}, ${r.z[i].toFixed(0)}`); }
});
test('nobody stays in a canal or a stream', () => {
  const R = rng(9), spots: [number, number][] = []; for (let n = 0; spots.length < 24 && n < 4e5; n++) { const x = R() * 3000 - 1700, z = R() * 1200 + 500; if (canalAt(x, z) > 0.98) spots.push([x, z]); }
  for (const r of RIVERS) if (r.falls) for (let i = 4; i < r.n - 14; i += 9) spots.push([r.x[i], r.z[i]]); assert.ok(spots.length > 40);
  let out = 0, saved = 0; for (const id of ['vario160', 'vios'] as const) for (const [x, z] of spots) {
    const d = new Drive(VEHICLES[id].drive, new Collision([]), floorAt), help = new Rescue(); d.place(x, z, R() * 6.28); let done = false;
    for (let t = 0; t < 30 && !done; t += 1 / 60) { const gas = t % 6 < 3.5 ? 1 : -1; d.step(1 / 60, { gas, steer: Math.sin(t * 0.4) * 0.6, hand: false }); if (Math.hypot(d.x - x, d.z - z) > 14) { done = true; out++; } else if (help.stuck(1 / 60, d, gas)) { const p = backOnRoad(d.x, d.z)!; assert.ok(p && roadAt(p.x, p.z)); done = true; saved++; } }
    assert.ok(done, `${id} stays at ${x.toFixed(0)}, ${z.toFixed(0)}`);
  }
  console.log(`# ${out} came out alone, ${saved} were put on the road`);
});
test('the sea stops people, and the road is found from anywhere on land', () => {
  const R = rng(4), col = new Collision([]); for (let n = 0; n < 200; n++) { const p = { x: R() * 3600 - 1800, z: R() * 2800 - 1200 }; for (let k = 0; k < 400; k++) { p.x += 0.12; col.resolve(p, 0.32); } if (heightAt(p.x - 40, p.z) > SEA_Y) assert.ok(floorAt(p.x, p.z) > SEA_Y - 1.4, `deep at ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`); }
  for (const [x, z] of [[-400, 1200], [1100, -100], [-1380, -330], [60, 180], [-700, 700]]) { const p = backOnRoad(x, z)!; assert.ok(roadAt(p.x, p.z), `${x}, ${z}`); }
});
test('signs name only what is there', () => {
  const names = new Set(wayside().boards.flatMap(b => b.lines.map(l => l.en))); console.log('# ' + [...names].join(', ')); for (const no of ['Lantern Village', 'Fishing Village', 'Floating Market', 'Penguin Airport', 'Penguin Beach', 'Ice Port']) assert.ok(!names.has(no), no);
  assert.equal(placeNear(-280, 470)?.id === 'lantern', READY.has('lantern'));
});
