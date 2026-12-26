import test from 'node:test';
import assert from 'node:assert/strict';
import { Collision } from '../src/core/collide.ts';
import { ISLAND } from '../src/core/config.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { firmSpot, floorAt } from '../src/core/ground.ts';
import { Jobs, door } from '../src/core/jobs.ts';
import { HOMES, streetDoor } from '../src/home/home.ts';
import { route } from '../src/core/route.ts';
import { SEA_Y, townColliders } from '../src/core/town.ts';

/** The world as it was when the save was written, then as it is now. */
const world = (on: boolean) => { ISLAND.on = on; return new Collision(townColliders()); };
test('wherever somebody stood or parked in the small town, there is free ground at the same height now', () => {
  const spots: [number, number, number][] = []; let col = world(false);
  for (let x = -73; x <= 73; x += 0.5) for (let z = -205; z <= -57; z += 0.5) { const p = { x, z }; col.resolve(p, 0.32); if (Math.hypot(p.x - x, p.z - z) > 0.001 || !firmSpot(x, z) || floorAt(x, z) < SEA_Y - 0.9) continue; spots.push([x, z, floorAt(x, z)]); }
  assert.ok(spots.length > 30000); col = world(true); let moved = 0, step = 0, aside = 0; // the sand at the ends of the beach lies a little differently now; the game sets everybody down on the floor of today
   const bad: string[] = [];
  for (const [x, z, y] of spots) { const p = { x, z }; col.resolve(p, 0.32); const m = Math.hypot(p.x - x, p.z - z), h = Math.abs(floorAt(p.x, p.z) - y); moved = Math.max(moved, m); step = Math.max(step, h); if (m > 0.3) aside++; if (m > 1.2 || h > 0.45 || !firmSpot(p.x, p.z)) bad.push(`${x},${z} moved ${m.toFixed(2)} step ${h.toFixed(2)}`); }
  console.log(`# ${spots.length} spots, moved at most ${moved.toFixed(2)} m, ${step.toFixed(2)} m up or down`); assert.deepEqual(bad.slice(0, 10), [], `${bad.length} spots`); assert.ok(aside < spots.length * 0.01, `${aside} pushed aside`);
});
test('an old save comes back whole: money, home, vehicle where it was left, parcel, and the way to each', () => {
  world(false); const s = newState(); s.money = 123456; s.totalEarned = 2e5; s.home.owned = [HOMES[0].id]; s.garage = { owned: [{ id: 'bicycle', paint: s.garage.owned[0]?.paint ?? 'xanh' }, { id: 'vario160', paint: 'den' }], out: { id: 'vario160', x: 66, z: -100, yaw: 1.2 } };
  const text = JSON.stringify({ v: 1, s, mask: '', pos: [-40, -92, 0.7], carry: { to: 5, left: 12 } }), was = parseSave(text)!; const col = world(true), d = parseSave(text)!;
  assert.deepEqual(d, was); assert.deepEqual(d.s.garage.out, { id: 'vario160', x: 66, z: -100, yaw: 1.2 }); assert.deepEqual(d.s.home, was.s.home); assert.deepEqual(d.pos, [-40, -92, 0.7]);
  const j = new Jobs(d.s.town); j.resume(d.carry); assert.equal(j.carry?.to, 5); assert.equal(j.carry?.left, 12);
  const from = { x: d.pos[0], z: d.pos[1] }; for (const to of [door(5), streetDoor(HOMES[0]), d.s.garage.out!]) for (const by of ['foot', 'drive'] as const) { const w = route(from, to, by), e = w.at(-1)!; assert.ok(Math.hypot(e.x - to.x, e.z - to.z) < 1, by); } assert.ok(col);
});
test('a save from the island is kept, one from the bottom of the sea is not', () => {
  world(true); const read = (x: number, z: number) => { const s = newState(); s.garage.owned.push({ id: 'vario160', paint: 'den' }); s.garage.out = { id: 'vario160', x, z, yaw: 0 }; return parseSave(JSON.stringify({ v: 1, s, mask: '', pos: [x, z, 0] }))!; };
  assert.deepEqual(read(432, 78).s.garage.out, { id: 'vario160', x: 432, z: 78, yaw: 0 }); assert.deepEqual(read(432, 78).pos, [432, 78, 0]); assert.equal(read(2100, -1300).s.garage.out, null); assert.ok(!firmSpot(2100, -1300));
});
