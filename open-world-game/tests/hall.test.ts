/** The hall of the showroom: where one can walk in it, that it stays off the town, and what its shop opens on. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Collision } from '../src/core/collide.ts';
import { newTown } from '../src/core/jobs.ts';
import { playerLevel } from '../src/core/levels.ts';
import { INDOORS } from '../src/core/town.ts';
import { ENTRY, EXHIBIT, HALL, SPOTS, solids, throughDoor } from '../src/showroom/floor.ts';
import { DOOR, PARKED, ROOM } from '../src/showroom/plan.ts';
import { onSheet } from '../src/showroom/sheet.ts';
import { BUILD, READY } from '../src/vehicles/catalog.ts';
import * as G from '../src/vehicles/garage.ts';

const col = new Collision([]); col.loose.push(...solids());
const walk = (from: [number, number], way: [number, number][]) => { const p = { x: HALL.x + from[0], z: HALL.z + from[1] }; for (const [a, b] of way) { const x = HALL.x + a, z = HALL.z + b; for (let i = 0; i < 900 && Math.hypot(x - p.x, z - p.z) > 0.1; i++) { const d = Math.hypot(x - p.x, z - p.z); p.x += ((x - p.x) / d) * 0.05; p.z += ((z - p.z) / d) * 0.05; col.resolve(p, 0.32); } } return [p.x - HALL.x, p.z - HALL.z]; };
const near = (p: number[], s: { x: number; z: number }, r: number, what: string) => assert.ok(Math.hypot(p[0] - s.x, p[1] - s.z) < r, `${what}: ${p.map(v => v.toFixed(2))}`);

test('hall: from the doors to the desk, to the workshop and out again', () => {
  assert.ok(HALL.x - INDOORS > 50 && !throughDoor(ENTRY.x, ENTRY.z), 'one does not fall straight out again');
  const { dealer: d, garage: g } = SPOTS, a = walk([ENTRY.x, ENTRY.z], [[d.x, d.z]]); near(a, d, d.r, 'desk');
  const b = walk([ENTRY.x, ENTRY.z], [[ENTRY.x, 4.4], [-3.6, 4.4], [-3.6, g.z], [g.x, g.z]]); near(b, g, g.r, 'workshop');
  const o = walk([ENTRY.x, ENTRY.z], [[DOOR.x, ROOM.z1 - 0.3]]); assert.ok(throughDoor(o[0], o[1]), `door ${o}`);
});
test('hall: nobody gets through its walls, the desk and the garage never answer together', () => {
  for (let i = 0; i < 48; i++) { const w = (i / 48) * Math.PI * 2, p = walk([ENTRY.x, 4.2], [[Math.cos(w) * 40, Math.sin(w) * 40]]); assert.ok(p[0] > ROOM.x0 - 0.1 && p[0] < ROOM.x1 + 0.1 && p[1] > ROOM.z0 - 0.1 && p[1] < ROOM.z1 + 0.6, `out at ${p}`); }
  const { dealer: d, garage: g } = SPOTS; assert.ok(Math.hypot(d.x - g.x, d.z - g.z) > d.r + g.r);
});
test('hall: all of them stand on the one ring, clear of what is parked', () => {
  assert.deepEqual([EXHIBIT.small.x, EXHIBIT.small.z], [EXHIBIT.large.x, EXHIBIT.large.z]);
  for (const p of PARKED) { assert.ok(BUILD[p.id], p.id); assert.ok(Math.hypot(p.x, p.z) > 3.4, `${p.id} stands on the ring`); }
});
test('the shop opens on something the player has the level for', () => {
  const ids = G.onSale(BUILD); for (const runs of [0, 3, 20, 80, 300, 1e4]) for (const money of [0, 5e5, 1e7, 1e10]) for (const own of [0, 3, ids.length]) {
    const s: G.Buyer = { money, garage: G.newGarage(), town: { ...newTown(), runs } }; for (const id of ids.slice(0, own)) if (!G.ownedOf(s.garage, id)) s.garage.owned.push({ id, paint: G.VEHICLES[id].paints[0].id });
    const first = G.opensOn(s, ids); assert.ok(G.needOf(first) <= playerLevel(s.town), `${first} at level ${playerLevel(s.town)}`);
  }
});
test('every vehicle for sale has its small picture (else run node dev/pictures.mjs <url>)', () => {
  const seen = new Set<string>(); for (const id of G.onSale(READY)) { const at = onSheet(id); assert.ok(at, id); assert.ok(!seen.has(at.at), id); seen.add(at.at); }
});
