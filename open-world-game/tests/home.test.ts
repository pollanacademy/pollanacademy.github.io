import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Collision } from '../src/core/collide.ts';
import { newTown } from '../src/core/jobs.ts';
import { needFor } from '../src/core/levels.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { floorAt } from '../src/core/ground.ts';
import { allowedSpot, townColliders } from '../src/core/town.ts';
import * as H from '../src/home/home.ts';

const flat = H.HOMES[0], /** Good enough at deliveries to be let in. */
skilled = () => { const t = newTown(); t.runs = needFor('parcel', flat.need); return t; }, rich = () => { const s = { money: 1e6, home: H.newHomes(), town: skilled() }; H.buyHome(s, flat.id); return s; };
const put = (s: H.HomeState, id: string, x: number, z: number, yaw = 0) => { s.store[id] = (s.store[id] ?? 0) + 1; return H.place(s, flat.id, id, { x, z, yaw }); };

test('homes and furniture: ids are unique, prices in range, both languages', () => {
  assert.equal(new Set(H.HOMES.map(h => h.id)).size, H.HOMES.length); assert.equal(new Set(H.PIECES.map(p => p.id)).size, H.PIECES.length); assert.ok(H.PIECES.length >= 16);
  for (const p of H.PIECES) { assert.ok(p.price >= 300 && p.price <= 1e5, p.id); assert.ok(p.vi && p.en); assert.ok(p.on !== 'wall' || p.y! + p.h / 2 < flat.h, p.id); }
  assert.ok(H.PIECES.filter(p => p.price >= 4000 && p.price <= 15000).length >= 6 && H.PIECES.filter(p => p.price >= 40000).length >= 3);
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
test('every piece finds a free spot in the empty flat', () => { for (const p of H.PIECES) { const s = rich().home, q = H.freeSpot(s, flat, p.id, { x: 0, z: -3, yaw: 0 }); assert.ok(q, p.id); assert.equal(H.fits(s, flat, p.id, q), 'ok'); assert.deepEqual(H.settle(flat, p.id, q), q, p.id); } });
test('a save comes back the same, and an old one is still good', () => {
  const s = newState(); s.money = 1e5; s.town = skilled(); H.buyHome(s, flat.id); for (const id of ['bed', 'lamp', 'lamp']) H.buyPiece(s, id); assert.equal(H.place(s.home, flat.id, 'bed', { x: -1.8, z: -3, yaw: 0 }), 'ok'); assert.equal(H.place(s.home, flat.id, 'lamp', { x: 0.3, z: -3, yaw: 0 }), 'ok');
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
