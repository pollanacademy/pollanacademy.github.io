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
import * as S from '../src/home/shop.ts';
import { MARK, postAt } from '../src/home/hall.ts';
import { sizeOf } from '../src/vehicles/garage.ts';
import type { VehicleId } from '../src/vehicles/types.ts';
import { SOLID } from './solid.ts';
import { bonus, JOBS } from '../src/core/levels.ts';

const flat = H.HOMES[0], /** Good enough at deliveries to be let in. `rich` has cleared out what the flat came with. */
skilled = () => { const t = newTown(); t.runs = needFor('parcel', flat.need); return t; }, rich = () => { const s = { money: 1e6, home: H.newHomes(), town: skilled() }; H.buyHome(s, flat.id); s.home.pieces = []; return s; };
const put = (s: H.HomeState, id: string, x: number, z: number, yaw = 0) => { s.store[id] = (s.store[id] ?? 0) + 1; return H.place(s, flat.id, id, { x, z, yaw }); };

test('homes and furniture: ids are unique, prices in range, both languages', () => {
  assert.equal(new Set(H.HOMES.map(h => h.id)).size, H.HOMES.length); assert.equal(new Set(H.PIECES.map(p => p.id)).size, H.PIECES.length); assert.ok(H.PIECES.length >= 16);
  for (const p of H.PIECES) { assert.ok(p.price >= 200 && p.price <= 200000, p.id); assert.ok(p.vi && p.en); assert.ok(p.on !== 'wall' || p.y! + p.h / 2 < flat.h, p.id); }
  assert.ok(H.PIECES.filter(p => p.price < 2000).length >= 4 && H.PIECES.filter(p => p.price >= 9000 && p.price <= 40000).length >= 6 && H.PIECES.filter(p => p.price >= 50000).length >= 3);
  for (const h of H.HOMES) assert.ok(h.price >= 10000 && h.need >= 2 && h.bays.length >= 1 && h.vi && h.en);
  const room = (h: H.Home | (typeof H.LATER)[number]) => ('bays' in h ? h.bays.length : h.parking), L = [...H.HOMES.filter(h => !H.partsOf(h).some(q => q.shop)), ...H.LATER].sort((a, b) => a.price - b.price); for (let i = 1; i < L.length; i++) assert.ok(L[i].price > L[i - 1].price * 1.2 && L[i].need > L[i - 1].need && room(L[i]) >= room(L[i - 1]), L[i].id); for (const h of H.LATER) assert.equal(H.homeOf(h.id), undefined);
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
test('every piece finds a free spot in every empty home', () => { for (const h of H.HOMES) for (const p of H.PIECES) { const s = rich().home; if (!H.lives(s, h.id)) s.owned.push(h.id); if (p.on === 'tile') continue; if (!H.suited(h, p)) { assert.equal(H.freeSpot(s, h, p.id, { x: 0, z: -3, yaw: 0 }), null, `${h.id} ${p.id}`); continue; } if (p.on === 'table') { assert.equal(H.freeSpot(s, h, p.id, { x: 0, z: -3, yaw: 0 }), null); s.store.table = 1; const t = H.freeSpot(s, h, 'table', { x: 0, z: -3, yaw: 0 })!; assert.equal(H.place(s, h.id, 'table', t), 'ok'); } const q = H.freeSpot(s, h, p.id, { x: 0, z: -3, yaw: 0 }); assert.ok(q, p.id); assert.equal(H.fits(s, h, p.id, q), 'ok'); assert.deepEqual(H.settle(h, p.id, q), q, p.id); } });
test('what is built into a home stands in it, and openings leave each other room', () => {
  for (const h of H.HOMES) {
    for (const f of h.fixed) { const side = Math.abs(Math.sin(f.yaw)) > 0.5, fw = side ? f.d : f.w, fd = side ? f.w : f.d; assert.ok(Math.abs(f.x) + fw / 2 <= h.w / 2 + 0.01 && f.z + fd / 2 <= 0.01 && f.z - fd / 2 >= -h.d - 0.01, h.id); if (f.top) assert.ok(Math.abs(f.top[0]) <= f.w / 2 && Math.abs(f.top[1]) <= f.w / 2); assert.ok(H.doorways(h).every(d => !H.clash(d, f)), h.id); }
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
  const s = newState(); s.money = 1e6; s.town = skilled(); assert.equal(H.buyHome(s, flat.id), 'ok'); s.home.pieces = []; for (const id of ['bed', 'lamp', 'lamp']) H.buyPiece(s, id); assert.equal(H.place(s.home, flat.id, 'bed', { x: -1.8, z: -3, yaw: 0 }), 'ok'); assert.equal(H.place(s.home, flat.id, 'lamp', { x: 0.3, z: -3, yaw: 0 }), 'ok');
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
    // walking at a wall from inside, whatever is built along it, and a push through it where nothing is
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const z of [-1.5, -3, -h.d + 1.5]) { const q = { x: o.x, z: o.z + z }; for (let i = 0; i < 120; i++) { q.x += dx * 0.1; q.z += dz * 0.1; col.resolve(q, 0.32); } assert.ok(Math.abs(q.x - o.x) <= h.w / 2 && q.z <= o.z && q.z >= o.z - h.d, `${h.id} walks out ${dx},${dz} from ${z}`); }
    const bare = (x: number) => [-3, -7.2].find(z => !h.fixed.some(f => H.clash({ x, z, yaw: 0, w: 1.2, d: 0.7 }, f)))!;
    for (const [x, z] of [[-h.w / 2 - 0.2, bare(-h.w / 2)], [h.w / 2 + 0.2, bare(h.w / 2)], [0, 0.2], [0, -h.d - 0.2]]) { const q = { x: o.x + x, z: o.z + z }; col.resolve(q, 0.32); assert.ok(Math.abs(q.x - o.x) <= h.w / 2 && q.z <= o.z && q.z >= o.z - h.d, `${x},${z}`); }
  }
});
test('what stands on a table goes where the table goes', () => {
  const s = rich().home; assert.equal(put(s, 'teaset', 0, -3), 'table'); assert.equal(put(s, 'teatable', 0, -3), 'ok'); assert.equal(put(s, 'teaset', 0.3, -3), 'ok'); assert.equal(put(s, 'thermos', 0.35, -3), 'taken'); assert.equal(put(s, 'thermos', -0.4, -3.1), 'ok');
  const [t, a] = s.pieces; assert.equal(H.restAt(flat, H.pieceOf('teaset')!, s.pieces, a), 0.503); assert.equal(H.move(s, t, { x: 1, z: -3, yaw: Math.PI / 2 }), 'ok'); assert.ok(Math.abs(a.x - 1) < 1e-6 && Math.abs(a.z + 3.3) < 1e-6 && Math.abs(a.yaw - Math.PI / 2) < 1e-6, JSON.stringify(a)); assert.equal(H.fits(s, flat, 'teaset', a, a), 'ok');
  // a save keeps them whatever the order
  s.pieces.reverse(); assert.deepEqual(H.parseHomes(JSON.parse(JSON.stringify(s))), s); s.pieces.reverse();
  assert.ok(H.takeBack(s, t)); assert.equal(s.pieces.length, 0); for (const id of ['teatable', 'teaset', 'thermos']) assert.equal(H.stored(s, id), id === 'teatable' ? 1 : 2, id);
});
test('tiles are bought once and laid in any home one owns', () => {
  const s = rich(), id = 'tile-lotus'; assert.ok(!H.lay(s.home, flat.id, id)); assert.equal(H.buyPiece(s, id), 'ok'); assert.equal(H.buyPiece(s, id), 'full'); assert.ok(H.lay(s.home, flat.id, id)); assert.ok(!H.lay(s.home, 'seaview', id)); assert.equal(s.home.floors[flat.id], id);
  assert.deepEqual(H.parseHomes(JSON.parse(JSON.stringify(s.home))).floors, { [flat.id]: id }); assert.deepEqual(H.parseHomes({ owned: [flat.id], floors: { [flat.id]: id } }).floors, {}); assert.ok(H.lay(s.home, flat.id, null)); assert.deepEqual(s.home.floors, {});
});
test('a home with an altar shows it before the sale and hands it over with the key', () => {
  for (const h of H.HOMES) { const s = { money: 1e7, home: H.newHomes(), town: newTown() }, all = [h, ...H.partsOf(h).filter(q => !q.price)], n = all.reduce((a, q) => a + (q.comes?.length ?? 0), 0); Object.assign(s.town, { runs: 1e6, fares: 1e6 }); assert.equal(all.reduce((a, q) => a + H.furnishing(s.home, q.id).length, 0), n); assert.equal(H.buyHome(s, h.id), 'ok'); assert.equal(s.home.pieces.length, n); for (const t of s.home.pieces) assert.equal(H.fits(s.home, H.homeOf(t.home)!, t.id, t, t), 'ok', t.id); assert.deepEqual(H.parseHomes(JSON.parse(JSON.stringify(s.home))), s.home); }
});
test('several homes: the last one entered or bought is lived in, also after a save, and old saves keep theirs', () => {
  const s = { money: 1e8, home: H.newHomes(), town: newTown() }; s.town.runs = 1e6; s.town.fares = 1e6; assert.equal(H.living(s.home), undefined);
  for (const h of H.HOMES) { assert.equal(H.buyHome(s, h.id), 'ok'); assert.equal(H.living(s.home), h); } assert.equal(s.home.owned.length, H.HOMES.length);
  s.home.at = flat.id; assert.equal(H.living(H.parseHomes(JSON.parse(JSON.stringify(s.home)))), flat);
  assert.equal(H.living(H.parseHomes({ owned: [flat.id, 'seaview'], store: {}, pieces: [] }))!.id, 'seaview'); assert.equal(H.living(H.parseHomes({ owned: [flat.id], at: 'seaview' })), flat); assert.equal(H.living(H.parseHomes({ owned: ['later'] })), undefined);
});
test('the shop fills its till in an hour of play, stays under a quarter of work, and never earns while closed', () => {
  const o = { money: 1e6, totalEarned: 2e6 }, s = S.newShop(), hour = () => { for (let i = 0; i < 3600 * 20; i++) S.earn(s, 0.05); }; hour(); assert.ok(Math.abs(s.till - S.limitOf(s)) < 1); hour(); assert.ok(s.till <= S.limitOf(s) + 1e-6);
  const m = o.money, n = S.collect(o, s); assert.ok(n >= S.limitOf(s) - 1 && o.money === m + n && o.totalEarned === 2e6 + n && s.till < 1 && S.collect(o, s) === 0);
  for (const u of S.UPGRADES) { assert.equal(S.canUpgrade({ money: u.price - 1 }, s, u.id), 'money'); const r = S.rateOf(s); assert.equal(S.upgrade(o, s, u.id), 'ok'); assert.ok(S.rateOf(s) > r); assert.equal(S.upgrade(o, s, u.id), 'owned'); } assert.equal(S.upgrade(o, s, 'casino'), 'missing');
  // the slowest of the jobs pays 120 a minute at the first level, and nobody works every minute
  const work = 120 * 0.85 * bonus(1 + 44 / JOBS.length); assert.ok(S.rateOf(s) <= work / 4, `${S.rateOf(s)} of ${work}`);
  S.earn(s, 86400); S.earn(s, -5); S.earn(s, NaN); assert.ok(s.till < 1); s.till = 500; const saved = JSON.parse(JSON.stringify({ ...H.newHomes(), shop: s })); assert.deepEqual(H.parseHomes(saved).shop, s);
  assert.equal(H.parseHomes({ owned: [], shop: { till: 1e12, fit: ['sign', 'sign', 3] } }).shop.till, 18 * 60); assert.deepEqual(H.parseHomes({ owned: [] }).shop, S.newShop());
});
test('vehicles wait outside the home lived in: only what fits, none twice, not the one in use, each free to drive off', () => {
  const s = H.newHomes(), g = { owned: ['bicycle', 'vario160', 'jesko', 'sh160i', 'vios', 'huracan', 'wavealpha110'].map(id => ({ id: id as VehicleId, paint: '' })), out: null as null | { id: VehicleId; x: number; z: number; yaw: number } }; assert.deepEqual(H.waiting(s, g), []);
  const free = new Collision(SOLID);
  for (const h of H.HOMES) {
    s.owned.push(h.id); s.at = h.id; const hall = H.garageOf(s, h), w = H.waiting(s, g); if (hall) { const l = H.shown(s, g, hall); assert.equal(l[0]?.id, 'jesko'); for (const [i, o] of l.entries()) if (o) assert.equal(sizeOf(o.id) === 'large', !!hall.stands![i].big); assert.ok(!w.some(q => l.some(o => o?.id === q.id))); } else assert.ok(w.length > 0 && w.length <= h.bays.length && new Set(w.map(q => q.id)).size === w.length && new Set(w.map(q => q.bay)).size === w.length); for (const q of w) { assert.notEqual(q.id, 'bicycle'); assert.ok(sizeOf(q.id) === 'small' || q.bay.big); }
    if (!hall && h.bays.some(b => b.big)) { assert.equal(w[0].id, 'jesko'); g.out = { id: 'jesko', x: h.bays[1].x, z: h.bays[1].z, yaw: 0 }; const v = H.waiting(s, g); assert.ok(!v.some(q => q.id === 'jesko' || q.bay === h.bays[1])); g.out = null; }
    for (const [i, b] of h.bays.entries()) {
      const fx = -Math.sin(b.yaw), fz = -Math.cos(b.yaw), l = b.big ? 1.6 : 0.6, r = b.big ? 1 : 0.35; for (let t = -l; t <= l + 3; t += 0.2) { const p = { x: b.x + fx * t, z: b.z + fz * t }; free.resolve(p, r); assert.ok(Math.hypot(p.x - b.x - fx * t, p.z - b.z - fz * t) < 0.01, `${h.id} ${i} at ${t.toFixed(1)}`); }
      const d = H.streetDoor(h); assert.ok(Math.hypot(d.x - b.x, d.z - b.z) > d.r + r + 0.4, `${h.id} ${i} blocks the door`);
      for (const q of h.bays.slice(i + 1)) { const e = [[b, q], [q, b]].some(([m, n]) => { const c = Math.cos(m.yaw), k = Math.sin(m.yaw), dx = n.x - m.x, dz = n.z - m.z, w = 0.1 + (m.big ? 1 : 0.4) + (n.big ? 1 : 0.4), L = (m.big ? 2.4 : 1) + (n.big ? 2.4 : 1); return Math.abs(dx * c - dz * k) > w || Math.abs(dx * k + dz * c) > L; }); assert.ok(e, `${h.id}: ${i} touches another`); }
    }
  }
});
test('a vehicle at home shows the number it has', () => {
  const s = H.newHomes(), g = { owned: [{ id: 'vario160' as VehicleId, paint: 'x', plate: '78-C1 123.45' }, { id: 'vios' as VehicleId, paint: '', plate: '78A-123.45' }], out: null }; s.owned.push('villa'); s.at = 'villa'; const hall = H.homeOf('villa-garage')!; assert.deepEqual(H.shown(s, g, hall).flatMap(o => o?.plate ?? []).sort(), ['78-C1 123.45', '78A-123.45']);
  s.owned = ['tube']; s.at = 'tube'; assert.ok(H.waiting(s, g).some(o => o.plate === '78-C1 123.45'));
});
test('every further room has a way in and back, belongs to a home, and can be walked in', () => {
  const col = new Collision(H.homeColliders()); assert.equal(new Set(H.ROOMS.map(h => h.id)).size, H.ROOMS.length); assert.equal(new Set(H.ROOMS.map(h => H.roomAt(h).x)).size, H.ROOMS.length);
  for (const h of H.ROOMS) {
    if (h.part) assert.ok(H.HOMES.includes(H.whole(h)) && !h.bays.length, h.id); assert.ok(H.frontOf(H.homeOf(H.whole(h).way ?? H.whole(h).id)!), `${h.id} has no street door`);
    for (const o of h.openings) if (o.to) { const q = H.homeOf(o.to)!; assert.ok(q && q.openings.some(b => b.to === h.id), `${h.id} to ${o.to}`); assert.equal(H.whole(q), H.whole(h)); const e = H.entry(h, o.to), at = H.roomAt(h), p = { x: at.x + e.x, z: at.z + e.z }; col.resolve(p, 0.32); assert.ok(Math.hypot(p.x - at.x - e.x, p.z - at.z - e.z) < 0.05, `${h.id} door to ${o.to}`); }
    const E = h.openings.filter(o => o.to || o.kind === 'front').map(o => H.entry(h, o.to)); for (const [i, a] of E.entries()) for (const b of E.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r - 0.25, h.id);
  }
});
test('rooms come with their home, a garage bought on its own only to those who live there', () => {
  const s = { money: 1e8, home: H.newHomes(), town: newTown() }; Object.assign(s.town, { runs: 1e6, fares: 1e6 }); const hall = H.homeOf('seaview-garage')!; assert.ok(!H.lives(s.home, 'tube-roof')); assert.equal(H.canBuyHome(s, 'tube-2'), 'missing'); assert.equal(H.canBuyHome(s, hall.id), 'missing'); assert.equal(H.offered(s.home, hall)!.id, 'seaview');
  assert.equal(H.buyHome(s, 'tube'), 'ok'); assert.ok(H.lives(s.home, 'tube-roof')); assert.equal(H.canBuyHome(s, 'tube-2'), 'missing'); assert.equal(H.buyHome(s, 'seaview'), 'ok'); assert.ok(!H.lives(s.home, hall.id) && H.offered(s.home, hall) === hall && !H.garageOf(s.home, H.living(s.home))); const m = s.money;
  assert.equal(H.buyHome(s, hall.id), 'ok'); assert.equal(m - s.money, hall.price); assert.equal(s.home.at, 'seaview'); assert.equal(H.garageOf(s.home, H.living(s.home)), hall); assert.equal(H.living(H.parseHomes(JSON.parse(JSON.stringify({ ...s.home, at: hall.id }))))!.id, 'seaview');
});
test('places in the garage: whoever stands there changes over with the next, and a save keeps it', () => {
  const s = H.newHomes(), h = H.homeOf('villa-garage')!, g = { owned: ['bicycle', 'vario160', 'jesko', 'sh160i', 'vios', 'huracan'].map(id => ({ id: id as VehicleId, paint: '' })), out: null as null | { id: VehicleId; x: number; z: number; yaw: number } }; s.owned.push('villa');
  const ids = () => H.shown(s, g, h).map(o => o?.id ?? ''), was = ids(); assert.deepEqual(was.slice(0, 4), ['jesko', 'huracan', 'vios', '']); assert.equal(H.nextFor(s, g, h, 0), 'huracan'); assert.equal(H.turnStand(s, g, h, 0), 'huracan'); assert.deepEqual(ids().slice(0, 3), ['huracan', 'jesko', 'vios']); assert.deepEqual([...ids()].sort(), [...was].sort());
  assert.equal(H.turnStand(s, g, h, 3), 'jesko'); assert.deepEqual(ids().slice(0, 4), ['huracan', '', 'vios', 'jesko'].map((v, i) => v || ids()[i])); assert.equal(new Set(ids().filter(Boolean)).size, 6); const back = H.parseHomes(JSON.parse(JSON.stringify(s))); assert.deepEqual(back.stands, s.stands);
  g.out = { id: 'jesko', x: 0, z: 0, yaw: 0 }; assert.ok(!ids().includes('jesko')); assert.deepEqual(H.parseHomes({ owned: ['villa'], stands: { 'villa-garage': [3, 'jesko'], x: 4 } }).stands, { 'villa-garage': ['', 'jesko'] });
});

test('showroom garages: every place is inside the walls and clear of the others, every post can be walked up to', () => {
  for (const h of H.ROOMS.filter(q => q.stands)) {
    const B = h.stands!.map(b => ({ x: b.x, z: b.z, yaw: b.yaw, ...MARK(b) }));
    B.forEach((b, i) => {
      for (const s of [-1, 1]) for (const t of [-1, 1]) { const u = (s * b.w) / 2, v = (t * b.d) / 2, x = b.x + u * Math.cos(b.yaw) + v * Math.sin(b.yaw), z = b.z - u * Math.sin(b.yaw) + v * Math.cos(b.yaw); assert.ok(Math.abs(x) < h.w / 2 && z < 0 && z > -h.d, `${h.id} ${i} ${x.toFixed(2)} ${z.toFixed(2)}`); }
      B.forEach((c, j) => { if (j > i) assert.ok(!H.clash(b, c), `${h.id} ${i} ${j}`); });
      const p = postAt(h.stands![i]); assert.ok(!B.some((c, j) => H.clash({ ...p, yaw: 0, w: 0.2, d: 0.2 }, c)), `${h.id} post ${i}`);
    });
    const e = H.entry(h, h.part); assert.ok(!B.some(c => H.clash({ x: e.x, z: e.z, yaw: 0, w: 0.7, d: 0.7 }, c)), h.id);
  }
});
test('the café: till, upgrades and doors do not get in each other’s way', () => {
  const h = H.homeOf('cafe')!, all = [S.TILL, ...S.UPGRADES.map(u => u.at), H.entry(h), H.entry(h, 'shophouse')]; all.forEach((a, i) => all.forEach((b, j) => { if (j > i) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.9, `${i} ${j}`); }));
  for (const a of all) assert.ok(!h.fixed.some(f => H.clash({ x: a.x, z: a.z, yaw: 0, w: 0.6, d: 0.6 }, f)));
});
test('what comes with a home fits in it, and the villa shares no furniture with any other', () => {
  for (const h of H.ROOMS) { const s = H.newHomes(); s.owned.push(H.whole(h).id, h.id); for (const t of h.comes ?? []) s.pieces.push({ ...t, home: h.id }); assert.ok(s.pieces.length <= H.ROOM_MAX, h.id); for (const t of s.pieces) assert.equal(H.fits(s, h, t.id, t, t), 'ok', `${h.id} ${t.id} ${t.x} ${t.z}`); }
  const villa = H.homeOf('villa')!; for (const h of H.ROOMS) for (const t of h.comes ?? []) assert.equal(!!H.pieceOf(t.id)!.lux, !!H.whole(h).lux, `${h.id} ${t.id}`);
  const s = rich().home; s.store.vsofa = 1; assert.equal(H.place(s, flat.id, 'vsofa', { x: 0, z: -3, yaw: 0 }), 'out'); assert.equal(s.store.vsofa, 1); s.owned.push(villa.id); assert.equal(H.place(s, villa.id, 'vsofa', { x: 0, z: -4, yaw: 0 }), 'ok');
});
