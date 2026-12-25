import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Collision } from '../src/core/collide.ts';
import { newTown } from '../src/core/jobs.ts';
import { needFor } from '../src/core/levels.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { floorAt } from '../src/core/ground.ts';
import { Bench } from '../src/core/bench.ts';
import { allowedSpot, townColliders } from '../src/core/town.ts';
import * as H from '../src/home/home.ts';

const flat = H.HOMES[0], /** Good enough at deliveries to be let in. */
skilled = () => { const t = newTown(); t.runs = needFor('parcel', flat.need); return t; }, rich = () => { const s = { money: 1e6, home: H.newHomes(), town: skilled() }; H.buyHome(s, flat.id); return s; };
const put = (s: H.HomeState, id: string, x: number, z: number, yaw = 0) => { s.store[id] = (s.store[id] ?? 0) + 1; return H.place(s, flat.id, id, { x, z, yaw }); };

test('homes and furniture: ids are unique, prices in range, both languages', () => {
  assert.equal(new Set(H.HOMES.map(h => h.id)).size, H.HOMES.length); assert.equal(new Set(H.PIECES.map(p => p.id)).size, H.PIECES.length); assert.ok(H.PIECES.length >= 16);
  for (const p of H.PIECES) { assert.ok(p.price >= 300 && p.price <= 200000, p.id); assert.ok(p.vi && p.en); assert.ok(p.on !== 'wall' || p.y! + p.h / 2 < flat.h, p.id); }
  assert.ok(H.PIECES.filter(p => p.price < 2000).length >= 4 && H.PIECES.filter(p => p.price >= 9000 && p.price <= 40000).length >= 6 && H.PIECES.filter(p => p.price >= 50000).length >= 3);
  for (const h of H.HOMES) assert.ok(h.price >= 60000 && h.need >= 8 && h.vi && h.en);
});
test('a home is paid for once', () => {
  const s = { money: flat.price - 1, home: H.newHomes(), town: newTown() }; assert.equal(H.buyHome(s, flat.id), 'level'); s.town.runs = needFor('parcel', flat.need) - 1; assert.equal(H.buyHome(s, flat.id), 'level'); s.town = skilled(); assert.equal(H.buyHome(s, flat.id), 'money'); assert.equal(s.home.owned.length, 0);
  s.money = flat.price + 5; assert.equal(H.buyHome(s, flat.id), 'ok'); assert.equal(s.money, 5); assert.equal(H.buyHome(s, flat.id), 'owned'); assert.equal(H.buyHome(s, 'castle'), 'missing');
});
test('buy, place, move and take back: nothing appears or gets lost', () => {
  const s = rich(), m = s.money; assert.equal(H.buyPiece(s, 'sofa'), 'ok'); assert.equal(m - s.money, H.pieceOf('sofa')!.price); assert.equal(H.stored(s.home, 'sofa'), 1);
  assert.equal(H.place(s.home, flat.id, 'sofa', { x: 0.02, z: -3.01, yaw: 0.1 }), 'ok'); assert.equal(H.stored(s.home, 'sofa'), 0); assert.equal(H.countOf(s.home, 'sofa'), 1);
  assert.deepEqual(s.home.pieces[0], { id: 'sofa', x: 0, z: -3, yaw: 0, home: flat.id }); assert.equal(H.place(s.home, flat.id, 'sofa', { x: 0, z: -3, yaw: 0 }), 'missing');
  const t = s.home.pieces[0]; assert.equal(H.move(s.home, t, { x: 0.1, z: -3, yaw: Math.PI / 2 }), 'ok'); assert.equal(t.x, 0.1);
  assert.ok(H.takeBack(s.home, t)); assert.ok(!H.takeBack(s.home, t)); assert.equal(H.stored(s.home, 'sofa'), 1); assert.equal(s.home.pieces.length, 0);
});
test('no furniture without the home, and no more than a phone can draw', () => {
  const s = H.newHomes(); s.store.chair = 1; assert.equal(H.place(s, flat.id, 'chair', { x: 0, z: -3, yaw: 0 }), 'missing');
  s.owned.push(flat.id); for (let i = 0; i < H.ROOM_MAX; i++) s.pieces.push({ id: 'x-later', x: 0, z: 0, yaw: 0, home: flat.id }); assert.equal(H.place(s, flat.id, 'chair', { x: 0, z: -3, yaw: 0 }), 'full');
});
test('doors stay free and nothing overlaps', () => {
  const s = rich().home, f = H.onWall(flat, 'n', H.frontOf(flat).a, 0.6); assert.equal(put(s, 'wardrobe', f.x, f.z), 'door'); assert.equal(put(s, 'sofa', 0, -3), 'ok'); assert.equal(put(s, 'chair', 0.3, -3), 'taken'); assert.equal(put(s, 'fridge', -1.95, -6.5, Math.PI), 'taken');
  assert.equal(put(s, 'rug', 0, -3), 'ok'); assert.equal(put(s, 'rug', 0.5, -3), 'taken'); assert.equal(put(s, 'chair', 0, -2.2), 'ok');
  const k = H.settle(flat, 'bed', { x: 99, z: 99, yaw: 0 }); assert.ok(k.x + 0.83 <= flat.w / 2 + 1e-6 && k.z + 1.04 <= 1e-6);
});
test('chairs go under a table but not into its middle', () => {
  const s = rich().home; assert.equal(put(s, 'table', 0, -3), 'ok'); assert.equal(put(s, 'chair', 0, -2.55), 'ok'); assert.equal(put(s, 'chair', 0, -3), 'taken');
});
test('pictures hang on the nearest wall, facing the room, not over windows or tall things', () => {
  const s = rich().home; assert.equal(put(s, 'poster', 2.5, -2.9), 'ok'); const t = s.pieces[0]; assert.ok(Math.abs(t.x - (flat.w / 2 - 0.0225)) < 1e-3); assert.ok(Math.abs(t.yaw - Math.PI / 2) < 1e-9);
  assert.equal(put(s, 'poster', 1.3, -0.1), 'taken'); assert.equal(put(s, 'sofa', 2.2, -2.9, Math.PI / 2), 'ok'); assert.equal(put(s, 'wardrobe', -2.4, -3, -Math.PI / 2), 'ok'); assert.equal(put(s, 'poster', -2.6, -3), 'taken');
});
test('every piece finds a free spot in every empty home', () => { for (const h of H.HOMES) for (const p of H.PIECES) { const s = rich().home; if (!H.lives(s, h.id)) s.owned.push(h.id); const q = H.freeSpot(s, h, p.id, { x: 0, z: -3, yaw: 0 }); assert.ok(q, p.id); assert.equal(H.fits(s, h, p.id, q), 'ok'); assert.deepEqual(H.settle(h, p.id, q), q, p.id); } });
test('what is built into a home stands in it, and openings leave each other room', () => {
  for (const h of H.HOMES) {
    for (const f of h.fixed) { assert.ok(Math.abs(f.x) + f.w / 2 <= h.w / 2 + 0.01 && f.z + f.d / 2 <= 0.01 && f.z - f.d / 2 >= -h.d - 0.01, h.id); if (f.top) assert.ok(Math.abs(f.top[0]) <= f.w / 2 && Math.abs(f.top[1]) <= f.w / 2); assert.ok(H.doorways(h).every(d => !H.clash(d, f)), h.id); }
    for (const o of h.openings) { assert.ok(Math.abs(o.a) + o.w / 2 < H.WALLS(h)[o.wall].len / 2 && o.y + o.h + (o.kind === 'open' || o.kind === 'louvre' ? 0.3 : 0) < h.h, `${h.id} ${o.wall}${o.a}`); for (const q of h.openings) if (q !== o && q.wall === o.wall) assert.ok(Math.abs(o.a - q.a) > (o.w + q.w) / 2 + 0.2, `${h.id} ${o.wall}`); }
  }
});
test('sofas, chairs and beds have seats that face the right way', () => {
  const s = rich().home, o = H.roomAt(flat), all = (id: string, x: number, z: number, yaw: number) => { s.pieces = []; assert.equal(put(s, id, x, z, yaw), 'ok', id); return H.perches(s, flat).map(p => ({ ...p, x: p.x - o.x, z: p.z - o.z, from: p.from.map(f => ({ x: f.x - o.x, z: f.z - o.z })) })); };
  const [l, m, r] = all('sofa', 0, -3, 0); assert.ok(l.x < m.x && m.x < r.x && m.yaw === 0 && m.from[0].z < -3.7 && Math.abs(m.from[0].x) < 1e-9);
  const t = all('sofa', 2.2, -3, Math.PI / 2); assert.equal(t.length, 3); assert.ok(t[1].from[0].x < 1.5 && Math.abs(t[1].from[0].z + 3) < 1e-9);
  const b = all('bed', 0, -3, 0); assert.equal(b.length, 2); for (const p of b) { const x = p.from[0].x; assert.ok(Math.sign(x) === Math.sign(p.x) && Math.abs(x) > 1.1 && Math.sign(-Math.sin(p.yaw)) === Math.sign(x)); }
  assert.equal(all('chair', 0, -3, 0)[0].from.length, 3); assert.equal(all('lamp', 0, -3, 0).length, 0);
});
test('sitting down at home: only what one looks at, and back out where it is narrow', () => {
  const s = rich().home; put(s, 'sofa', 0, -3); const q = H.perches(s, flat)[1], b = new Bench(), seat = { hip: [0, 0.5, 0], hands: [[0, 0, 0], [0, 0, 0]], feet: [[0, 0, 0], [0, 0, 0]], lean: 0, door: [0, 0, 0] } as never;
  b.places = [{ ...q, own: { seat, stand: q.from[0], back: true } }]; const who = { x: q.from[0].x + 0.4, z: q.from[0].z, yaw: 1 }, at = { ...who };
  assert.ok(b.near(who.x, who.z, undefined, Math.PI)); assert.equal(b.near(who.x, who.z, undefined, 0), null); assert.equal(b.near(who.x + 1.2, who.z - 0.5, undefined, Math.PI), null);
  b.sit(b.places[0], who.x, who.z, who.yaw); for (let i = 0; i < 180; i++) b.update(1 / 60, who); assert.ok(b.t === 1 && b.seated && Math.hypot(who.x - q.from[0].x, who.z - q.from[0].z) < 1e-9);
  b.leave(); assert.ok(!b.seated); let n = 0; while (b.update(1 / 60, who)) { b.leave(); assert.ok(++n < 200); } assert.ok(Math.hypot(who.x - at.x, who.z - at.z) < 1e-9 && !b.at);
});
test('only what stands in the way of a picture is taken aside', () => {
  const s = rich().home; put(s, 'fan', 0, -3); put(s, 'rug', 0, -3); put(s, 'lamp', 1.6, -3); put(s, 'snake', 0, -5.6); put(s, 'poster', 0.5, -6.8);
  assert.deepEqual(H.between(s, flat, { x: 0, z: -1.9 }, { x: 0, z: -5 }).map(t => t.id), ['fan']); assert.equal(H.between(s, flat, { x: 0, z: -3.5 }, { x: 2, z: -5.5 }).length, 0);
});
test('a save comes back the same, and an old one is still good', () => {
  const s = newState(); s.money = 1e6; s.town = skilled(); assert.equal(H.buyHome(s, flat.id), 'ok'); for (const id of ['bed', 'lamp', 'lamp']) H.buyPiece(s, id); assert.equal(H.place(s.home, flat.id, 'bed', { x: -1.8, z: -3, yaw: 0 }), 'ok'); assert.equal(H.place(s.home, flat.id, 'lamp', { x: 0.3, z: -3, yaw: 0 }), 'ok');
  const pack = (v: unknown) => JSON.stringify({ v: 1, s: v, mask: '', pos: [0, -90, 0] }); assert.deepEqual(parseSave(pack(s))!.s.home, s.home);
  const { home: _, ...old } = s; const d = parseSave(pack(old))!; assert.equal(d.s.money, s.money); assert.deepEqual(d.s.home, H.newHomes());
});
test('a broken or newer save: unknown ids stay, nonsense goes, misplaced things return to the store', () => {
  assert.deepEqual(H.parseHomes(null), H.newHomes()); assert.deepEqual(H.parseHomes({ owned: 5, store: [], pieces: 'x' }), H.newHomes());
  const s = H.parseHomes({ owned: [flat.id, flat.id, 'beach-villa', 7, '<b>'], store: { lamp: 2.7, organ: 1, sofa: -3, bed: NaN }, pieces: [
    { id: 'organ', x: 1, z: 2, yaw: 0, home: flat.id }, { id: 'chair', x: 1, z: 2, yaw: 0, home: 'beach-villa' }, { id: 'sofa', x: 0, z: -3, yaw: 0, home: flat.id }, { id: 'table', x: 0, z: -3, yaw: 0, home: flat.id }, { id: 'fan', x: null, z: -3, yaw: 0, home: flat.id }, null, { id: 'fan' }] });
  assert.deepEqual(s.owned, [flat.id, 'beach-villa']); assert.deepEqual(s.store, { lamp: 2, organ: 1, table: 1, fan: 1 }); assert.deepEqual(s.pieces.map(t => t.id), ['organ', 'chair', 'sofa']);
});
test('street door and room can be walked in, and walls hold', () => {
  const col = new Collision([...townColliders(), ...H.homeColliders()]);
  for (const h of H.HOMES) {
    const d = H.streetDoor(h), a = { x: d.x, z: d.z }; col.resolve(a, 0.32); assert.ok(Math.hypot(a.x - d.x, a.z - d.z) < 0.3, h.id); assert.ok(allowedSpot(d.x, d.z));
    const o = H.roomAt(h), e = H.entry(h), b = { x: o.x + e.x, z: o.z + e.z }; col.resolve(b, 0.32); assert.ok(Math.hypot(b.x - o.x - e.x, b.z - o.z - e.z) < 0.05); assert.equal(floorAt(b.x, b.z), 0);
    for (const [x, z] of [[-h.w / 2 - 0.2, -3], [h.w / 2 + 0.2, -3], [0, 0.2], [0, -h.d - 0.2]]) { const q = { x: o.x + x, z: o.z + z }; col.resolve(q, 0.32); assert.ok(Math.abs(q.x - o.x) <= h.w / 2 && q.z <= o.z && q.z >= o.z - h.d, `${x},${z}`); }
  }
});
