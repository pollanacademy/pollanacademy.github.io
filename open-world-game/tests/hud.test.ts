/** The rules behind the display: what the round map shows where, which task is shown, and how far the next level is. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STARS } from '../src/core/jobs.ts';
import type { Turn } from '../src/core/route.ts';
import { ahead, project, rim, squares } from '../src/ui/hudmap.ts';
import { toNext, Tracker, type Row } from '../src/ui/objective.ts';

const near = (a: readonly number[], b: readonly number[], e = 1e-6) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < e, `${a} is not ${b}`));

test('what one looks at is at the top of the map', () => {
  near(project(0, -10, 0, 2), [0, -20]); // north ahead
  near(project(10, 0, 0, 2), [20, 0]); // east on the right
  for (const yaw of [0.4, 1.7, -2.6]) near(project(-Math.sin(yaw) * 5, -Math.cos(yaw) * 5, yaw, 1), [0, -5]); // always up
});
test('far marks stay at the rim in their direction', () => {
  assert.deepEqual(rim(3, 4, 10), [3, 4, false]); const [x, y, out] = rim(30, 40, 10); near([x, y], [6, 8]); assert.equal(out, true);
});
test('only near squares are drawn, nearest first', () => {
  const s = squares(10, 10, 40); assert.deepEqual(s[0], [0, 0]); assert.ok(s.length <= 4); assert.ok(squares(3000, -1500, 110).length < 30);
});
test('the way begins beside the player and keeps its walking part', () => {
  const way: Turn[] = [{ x: 0, z: 0 }, { x: 10, z: 0 }, { x: 10, z: 10, foot: true }, { x: 15, z: 10 }];
  assert.deepEqual(ahead(way, 4, 1), [{ x: 4, z: 0 }, ...way.slice(1)]);
  assert.deepEqual(ahead(way, 11, 5), [{ x: 10, z: 5 }, way[2], way[3]]);
  assert.deepEqual(ahead(way, 12, 10), [{ x: 12, z: 10, foot: true }, way[3]]);
});
test('a job in hand is the only task, otherwise one may choose', () => {
  const row = (id: Row['id'], dist = 10): Row => ({ id, x: 0, z: 0, dist, turn: 0 }), t = new Tracker(), free = [row('parcel'), row('fish'), row('stars', 1e9)];
  assert.equal(t.look(free).list.length, 2, 'nothing without a place'); t.next(free); assert.equal(t.look(free).at, 1); t.next(free); assert.equal(t.look(free).at, 0); t.next(free);
  const busy = [row('door'), row('stars')]; assert.deepEqual([t.look(busy).list.length, t.look(busy).at], [1, 0]);
  assert.equal(t.look([row('fare'), ...free]).at, 0, 'a waiting passenger comes first');
});
test('the way to the next level goes from nothing to nearly all', () => {
  const at = (runs: number) => toNext({ runs, fish: {}, stars: STARS.map(() => 0), fares: 0, happy: 0 }); assert.equal(at(0), 0); for (let n = 0; n < 60; n++) assert.ok(at(n) >= 0 && at(n) <= 1);
});
