/** The school and the old quarter on the island: one gets from the road to every door and stall, and back out. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Collision } from '../src/core/collide.ts';
import { INDOORS, allowedSpot } from '../src/core/town.ts';
import { ISLAND } from '../src/core/config.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { floorAt } from '../src/core/ground.ts';
import { ROADS, along } from '../src/island/plan.ts';
import { ACADEMY, ACADEMY_DOORS } from '../src/town/academy.ts';
import { STANDS } from '../src/town/market.ts';
import { MARKET, SHOPS, quarterSolids } from '../src/town/oldquarter.ts';
import { schoolColliders } from '../src/town/school.ts';
import { ROOM, roomColliders } from '../src/town/schoolroom.ts';
import { at } from '../src/town/street.ts';

const R = 0.32, clear = (c: Collision, x: number, z: number) => { const p = { x, z }; c.resolve(p, R); return Math.hypot(p.x - x, p.z - z) < 1e-3; };
/** Can one walk from a to b? Steps of 15 cm, over the ground inside the box. */
function walks(c: Collision, a: { x: number; z: number }, b: { x: number; z: number }, far: number) {
  const S = 0.15, key = (i: number, j: number) => i * 10000 + j, seen = new Set([key(0, 0)]), open: [number, number][] = [[0, 0]];
  while (open.length) { const [i, j] = open.pop()!, x = a.x + i * S, z = a.z + j * S; if (Math.hypot(x - b.x, z - b.z) < 0.25) return true; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + u, n = j + v, k = key(m, n); if (seen.has(k) || Math.hypot(m, n) * S > far || !clear(c, a.x + m * S, a.z + n * S)) continue; seen.add(k); open.push([m, n]); } }
  return false;
}
const local = (x: number, z: number) => { const c = Math.cos(ACADEMY.rot), s = Math.sin(ACADEMY.rot); return { x: ACADEMY.x + x * c + z * s, z: ACADEMY.z - x * s + z * c }; };

test('from the pavement through the gate to both doors', () => {
  const c = new Collision(schoolColliders(ACADEMY)); for (const d of [ACADEMY_DOORS.front, ACADEMY_DOORS.side]) assert.ok(walks(c, local(1, 11), d, 26));
  for (const z of [3, 5, 8, 10]) assert.ok(clear(c, local(-0.64, z).x, local(-0.64, z).z), `the way in is open at ${z} m`);
});
test('inside: from the door to the desks, to the stairs, and back out', () => {
  const X = INDOORS + 100, Z = -200, o = (q: { x: number; z: number }) => ({ x: X + q.x, z: Z + q.z }), c = new Collision(roomColliders(X, Z)), from = o(ROOM.enter); assert.ok(clear(c, from.x, from.z)); assert.ok(Math.hypot(ROOM.enter.x - ROOM.leave.x, ROOM.enter.z - ROOM.leave.z) < 0.95);
  for (const [x, z] of [[0.4, -14.4], [1.9, -9.2], [3.1, -5.2], [-1.9, -3.4]]) assert.ok(walks(c, from, o({ x, z }), 20), `${x}, ${z}`); assert.ok(!walks(c, from, o({ x: 0, z: 2 }), 20), 'nobody walks out through the glass');
});

test('Chợ Cũ: the road stays free, and one walks from it to every stall of the hall', () => {
  const c = new Collision(quarterSolids()), r = ROADS.find(q => q.id === 'oldQuarter')!; for (let s = 236; s < 432; s += 2) for (const o of [-2.4, 0, 2.4]) { const p = along(r, s, o); assert.ok(clear(c, p.x, p.z), `road at ${s}, ${o}`); }
  const from = at(MARKET, 0, 1); for (const s of STANDS) assert.ok(walks(c, from, at(MARKET, s.x + (s.x < 0 ? 1.4 : -1.4), s.z - 9), 45), `${s.goods} at ${s.x}, ${s.z}`);
});
test('Chợ Cũ: doorsteps are on the pavement, and no two houses stand in each other', () => {
  const was = ISLAND.on; ISLAND.on = true; try { for (const h of SHOPS) { const p = at(h, 0, 0.5); assert.ok(Math.abs(floorAt(p.x, p.z) - h.y!) < 0.02, `step of the house at ${h.x.toFixed()}, ${h.z.toFixed()}`); } } finally { ISLAND.on = was; }
  for (const a of SHOPS) for (const b of SHOPS) if (a !== b && Math.cos(a.rot - b.rot) > 0.5) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > (a.w + b.w) / 2 - 0.05);
});
test('a game saved at the school goes on there, and without the island it starts in town', () => {
  const was = ISLAND.on, raw = JSON.stringify({ v: 1, mask: '', pos: [403.66, 214, 1.2], s: newState() }), pos = () => parseSave(raw)!.pos;
  try { ISLAND.on = true; assert.deepEqual(pos(), [403.66, 214, 1.2]); ISLAND.on = false; const [x, z] = pos(); assert.ok(!(Number.isFinite(x) && Number.isFinite(z) && allowedSpot(x, z)), 'no place of the island in the small town'); } finally { ISLAND.on = was; }
});
