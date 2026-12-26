/** Nobody gets stuck: neither with the nose against a wall nor boxed in, anywhere in town, in the city shops, at the famous places or in the zoo. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Collision, type Collider } from '../src/core/collide.ts';
import { PLAYER } from '../src/core/config.ts';
import { newState } from '../src/core/economy.ts';
import { Player } from '../src/core/player.ts';
import { townColliders } from '../src/core/town.ts';
import { YARDS, place, zooColliders } from '../src/island/zoo.ts';

const wall: Collider = { t: 'b', x: 0, z: 0, hx: 10, hz: .2, rot: 0 };
const press = (p: Player, a: number, seconds: number, run = false) => { const s = newState(); for (let i = 0; i < seconds * 60; i++) p.move(1 / 60, Math.sin(a), Math.cos(a), run, false, 0, s); };
test('away from a wall, whichever way one came and wants to go', () => {
  for (const run of [false, true]) for (const from of [0, .2, .5, 1, 1.5]) for (const to of [.5, .8, 1.2, 1.57, 2, 2.6, 3.14, -.5, -1.57, -2.6]) {
    const p = new Player(new Collision([wall])); p.free = true; p.place(0, 3, 0); press(p, from, 4, run); const x = p.pos.x, z = p.pos.z; press(p, to, 1, run); assert.ok(Math.hypot(p.pos.x - x, p.pos.z - z) > .4, `came ${from}, went ${to}, ${run}: ${Math.hypot(p.pos.x - x, p.pos.z - z)}`);
  }
});
test('out of a corner', () => { for (const to of [2, 2.6, 3.14, 3.7]) { const p = new Player(new Collision([wall, { t: 'b', x: 1, z: 0, hx: .2, hz: 10, rot: 0 }, { t: 'b', x: -1, z: 0, hx: .2, hz: 10, rot: 0 }])); p.free = true; p.place(0, 3, 0); press(p, .4, 4); const z = p.pos.z; press(p, to, 1.2); assert.ok(p.pos.z - z > .5, `${to}: ${p.pos.z - z}`); } });
test('boxed in: a step to the nearest free place', () => {
  const box: Collider[] = [0, 1, 2, 3].map(i => ({ t: 'b', x: Math.sin(i * Math.PI / 2) * .6, z: Math.cos(i * Math.PI / 2) * .6, hx: i % 2 ? .2 : .8, hz: i % 2 ? .8 : .2, rot: 0 })), p = new Player(new Collision(box)); p.free = true; p.place(0, 0, 0); press(p, 0, 1.5); assert.ok(Math.hypot(p.pos.x, p.pos.z) > .8); assert.ok(Math.hypot(p.pos.x, p.pos.z) < 5);
});
test('no traps', () => {
  const look = (list: readonly Collider[], at: (i: number, j: number) => [number, number], n: number, m: number) => { const col = new Collision([...list]), bad: string[] = []; let tried = 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [x, z] = at(i, j), p = { x, z }; col.resolve(p, PLAYER.radius); if (Math.hypot(p.x - x, p.z - z) > .6) continue; tried++; if (col.stuck(p, PLAYER.radius)) bad.push(`${p.x.toFixed(1)},${p.z.toFixed(1)}`); } assert.ok(tried > 1000); assert.deepEqual(bad.slice(0, 9), []); };
  look(townColliders(), (i, j) => [-75 + i * .75, -160 + j * .75], 200, 134); look(zooColliders(), (i, j) => place(-52 + i, 4 - j), 105, 84); assert.equal(YARDS.length, 7);
});
