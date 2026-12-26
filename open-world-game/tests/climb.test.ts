/** Climbing: over low things, onto ledges within reach, over fences; never up a tall wall, into a yard of animals, onto a post, or over a rail with a deep fall behind it. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { Collision, inside, type Collider } from '../src/core/collide.ts';
import { DROP, REACH, look, type Probe } from '../src/core/climb.ts';
import { newState } from '../src/core/economy.ts';
import { floorAt } from '../src/core/ground.ts';
import { Player } from '../src/core/player.ts';
import { YARDS, place, zooColliders } from '../src/island/zoo.ts';

type Tall = Collider & { hi: number };
const box = (z: number, deep: number, hi: number, more: Partial<Collider> = {}): Tall => ({ t: 'b', x: 0, z, hx: 4, hz: deep / 2, rot: 0, hi, ...more } as Tall);
/** the eye's view of plain boxes: hollow above the reach */
const seen = (list: Tall[], floor = floorAt): Probe => ({ ahead: (x, y, z, dx, dz) => up => { for (let s = 0; s < 4; s += .02) for (const c of list) if (inside(c, x + dx * s, z + dz * s) && y + up < floorAt(0, 0) + c.hi) return s; return 8; }, down: (_x, _z, top) => (x, z) => { let y = floor(x, z); for (const c of list) if (inside(c, x, z)) { const h = floorAt(0, 0) + c.hi; if (h > top) return NaN; y = Math.max(y, h); } return y; } });
const go = (list: Tall[], from = 2, run = false, seconds = 3.4, floor = floorAt) => {
  const p = new Player(new Collision(list)); p.free = true; p.probe = seen(list, floor); p.place(0, from, 0); const s = newState(); let kind = '', most = 0; const y0 = p.pos.y;
  for (let i = 0; i < 200 && p.pos.z > (list[0].z + (list[0] as { hz: number }).hz) + .45; i++) p.move(1 / 60, 0, 1, run, false, 0, s);
  p.jump(); kind = p.climb?.kind ?? 'jump'; for (let i = 0; i < seconds * 60; i++) { p.move(1 / 60, 0, 0, false, false, 0, s); most = Math.max(most, p.pos.y - y0); assert.ok(Number.isFinite(p.pos.y + p.pos.x + p.pos.z)); }
  return { p, kind, most, up: p.pos.y - floorAt(p.pos.x, p.pos.z) };
};
test('over a low wall, walking and running', () => { for (const run of [false, true]) { const r = go([box(0, .25, .9)], 3, run); assert.equal(r.kind, 'vault'); assert.ok(r.p.pos.z < -.4, `z ${r.p.pos.z}`); assert.ok(Math.abs(r.up) < .05); } });
test('over a fence higher than the hip', () => { const r = go([box(0, .15, 1.9)]); assert.equal(r.kind, 'over'); assert.ok(r.p.pos.z < -.4); assert.ok(r.most > 1.6); assert.ok(Math.abs(r.up) < .05); });
test('up onto a ledge, stand there, walk about and step off', () => {
  const c = box(-1.5, 3, 1.6), r = go([c]), { p } = r; assert.equal(r.kind, 'up'); assert.ok(Math.abs(r.up - 1.6) < .08, `up ${r.up}`); const s = newState(); for (let i = 0; i < 40; i++) p.move(1 / 60, 0, 1, false, false, 0, s); assert.ok(Math.abs(p.pos.y - floorAt(p.pos.x, p.pos.z) - 1.6) < .1); assert.ok(p.pos.z < -.8);
  for (let i = 0; i < 400; i++) p.move(1 / 60, 0, -1, false, false, 0, s); assert.ok(p.pos.z > .3, `z ${p.pos.z}`); assert.ok(p.pos.y - floorAt(p.pos.x, p.pos.z) < .05); for (let i = 0; i < 400; i++) p.move(1 / 60, 0, 1, false, false, 0, s); assert.ok(p.pos.z > .2, 'a wall again from below');
});
test('no climbing of what is too tall, forbidden, thin as a post, or has a deep fall behind it', () => {
  assert.equal(go([box(0, .3, REACH + .4)]).kind, 'jump'); assert.equal(go([box(-3, 6, 9)]).kind, 'jump'); assert.equal(go([box(0, .2, .9, { no: true })]).kind, 'jump');
  const col = new Collision([{ t: 'c', x: 0, z: 0, r: .15 }]); assert.equal(look(col, floorAt, { down: () => () => 1, ahead: () => () => 8 }, { x: 0, y: 0, z: .5 }, 0, -1, 0, .3), null);
  const rail = [box(0, .15, 1)], c2 = new Collision(rail), y = floorAt(0, 0); assert.equal(look(c2, (x, z) => z < 0 ? y - DROP - 1 : y, seen(rail), { x: 0, y, z: .5 }, 0, -1, 0, .3), null); assert.equal(look(c2, () => y, seen(rail), { x: 0, y, z: .5 }, 0, -1, 0, .3)?.kind, 'vault');
});
test('a wall behind the fence: nowhere to land, so no climb', () => { assert.equal(go([box(0, .15, 1.2), box(-1.2, 1.6, 5)]).kind, 'jump'); });
test('not through a thin wall right behind it, one that does not show from above included', () => { const list = [box(0, .5, 1), box(-.36, .08, 5)], p = new Player(new Collision(list)), f = seen(list); p.free = true; p.probe = { ...f, down: (x, z, top) => { const h = f.down(x, z, top); return (X, Z) => { const y = h(X, Z); return Number.isNaN(y) ? floorAt(X, Z) : y; }; } }; p.place(0, .7, 0); p.jump(); assert.equal(p.climb, null); });
test('nobody climbs in with the animals', () => { const list = zooColliders(), col = new Collision(list), flat: Probe = { down: () => () => 1, ahead: () => () => 8 }; for (const y of YARDS) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, [cx, cz] = place(y.x, y.z), dx = Math.sin(a), dz = Math.cos(a); for (let s = 25; s > 0; s -= .2) { const x = cx - dx * s, z = cz - dz * s; const c = look(col, () => 0, flat, { x, y: 0, z }, dx, dz, 0, .3); assert.ok(!c || !YARDS.some(q => { const [X, Z] = place(q.x, q.z); return Math.hypot(c.x - X, c.z - Z) < Math.min(q.w, q.d) / 2; }), `in at ${c?.x} ${c?.z}`); } } });
