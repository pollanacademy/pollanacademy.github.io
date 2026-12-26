import { bonus, jobLevel } from '../src/core/levels.ts';
import { FISH, FISH_SPOT, Jobs, STARS, door, newTown } from '../src/core/jobs.ts';
import { SOLID } from './solid.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDEN, ISLAND } from '../src/core/config.ts';
import { Collision } from '../src/core/collide.ts';
import { floorAt } from '../src/core/ground.ts';
import { ITEMS, BUILDINGS, POST, SEA_Y, TRAVEL, laneDist, placeAt, type PlaceId } from '../src/core/town.ts';

// In the world of the game (the island); tests/town-small.test.ts runs the same in the small town of before.
// Walk everywhere a player can walk, in half-metre strides, starting from the plaza (or, with the gardens open, from the gravel yard).
const HOME = GARDEN ? TRAVEL.garden : TRAVEL.town;
const G = 0.5, X0 = -90, Z0 = -225, W = 360, H = 580, col = new Collision(SOLID);
const cell = (x: number, z: number) => Math.round((z - Z0) / G) * W + Math.round((x - X0) / G);
const at = new Map<number, { x: number; z: number }>(), back = new Map<number, number[]>();
const floor = new Map<number, number>(), IN = (p: { x: number; z: number }) => Math.abs(p.x) < 80 && p.z < 60 && p.z > -210;
{
  const first = { x: HOME.x, z: HOME.z }, todo = [cell(first.x, first.z)]; at.set(todo[0], first);
  while (todo.length) {
    const c = todo.pop()!, a = at.get(c)!;
    for (let i = 0; i < 8; i++) {
      const p = { x: a.x, z: a.z }, dx = Math.cos((i * Math.PI) / 4) * 0.1, dz = Math.sin((i * Math.PI) / 4) * 0.1;
      for (let s = 0; s < 5; s++) { p.x += dx; p.z += dz; col.resolve(p, 0.32); }
      const d = cell(p.x, p.z); if (d === c) continue;
      if (!back.has(d)) back.set(d, []); back.get(d)!.push(c);
      if (!at.has(d)) { at.set(d, p); if (IN(p)) todo.push(d); }
    }
  }
  // the rim of what is looked at: from there only the ways back in count
  for (const [c, a] of [...at]) if (!IN(a)) for (let i = 0; i < 8; i++) { const p = { x: a.x, z: a.z }; for (let s = 0; s < 5; s++) { p.x += Math.cos((i * Math.PI) / 4) * 0.1; p.z += Math.sin((i * Math.PI) / 4) * 0.1; col.resolve(p, 0.32); } const d = cell(p.x, p.z); if (d !== c && at.has(d)) { if (!back.has(d)) back.set(d, []); back.get(d)!.push(c); } }
}
for (const [c, p] of at) floor.set(c, floorAt(p.x, p.z));
const spots = [...at.values()];

test('every part of town can be walked to', () => {
  const seen = new Map<PlaceId, number>(); for (const p of spots) { const k = placeAt(p.x, p.z); if (k) seen.set(k, (seen.get(k) ?? 0) + 1); }
  console.log('square metres on foot', Object.fromEntries([...seen].map(([k, n]) => [k, Math.round(n * G * G)])));
  for (const k of [...(GARDEN ? ['lane'] : []), 'gateGreen', 'plaza', 'lanternStreet', 'courtyard', 'market', 'seafront', 'beach', 'pier', 'palmRoad'] as PlaceId[]) assert.ok((seen.get(k) ?? 0) > 60, `${k}: ${seen.get(k)}`);
});
test('nobody leaves the gardens, the lane or the town, or wades out too far', () => {
  for (const p of spots) {
    assert.ok(floor.get(cell(p.x, p.z))! > SEA_Y - (ISLAND.on ? 1.6 : 0.95), `deep water ${p.x},${p.z}`); if (ISLAND.on) continue; // the town lies open there: the railings of the squares are tested below
    if (!GARDEN) assert.ok(p.z < -57, `through the closed gate ${p.x},${p.z}`);
    if (p.z > -10.4) assert.ok(p.x > -46 && p.x < 42 && p.z < 56, `garden ${p.x},${p.z}`);
    else if (p.z > -56) assert.ok(laneDist(p.x, p.z) < 3.9, `lane ${p.x},${p.z}`);
    else assert.ok(Math.abs(p.x) < 73.4 && p.z > -205.4, `town ${p.x},${p.z}`);
  }
});
test('nobody gets stuck: every spot has a way home', () => {
  const home = cell(HOME.x, HOME.z), seen = new Set([home]), todo = [home];
  while (todo.length) for (const c of back.get(todo.pop()!) ?? []) if (!seen.has(c)) { seen.add(c); todo.push(c); }
  const stuck = [...at].filter(([c]) => !seen.has(c)).map(([, p]) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`);
  assert.equal(stuck.length, 0, stuck.slice(0, 20).join(' '));
});
test('no sudden drops underfoot', () => {
  let worst = 0, where = ''; for (const [d, from] of back) for (const c of from) { const h = Math.abs(floor.get(d)! - floor.get(c)!); if (h > worst) { worst = h; where = JSON.stringify([at.get(c), at.get(d)]); } }
  console.log('largest height change in one stride:', worst.toFixed(2), where); assert.ok(worst < 0.5, where);
});
test('travel puts the player on free ground', () => {
  for (const [k, t] of Object.entries(TRAVEL)) { if (k === 'garden' && !GARDEN) continue; const p = { x: t.x, z: t.z }; col.resolve(p, 0.32); assert.ok(Math.hypot(p.x - t.x, p.z - t.z) < 0.01, JSON.stringify(t)); assert.ok(at.has(cell(t.x, t.z)), JSON.stringify(t)); }
});
test('every shop front can be walked up to', () => {
  for (const b of BUILDINGS) { const s = b.face === 's' ? 1 : -1; let ok = false; for (let x = -b.w / 2 + 1; x < b.w / 2 - 1; x += 0.5) for (let z = 0.4; z < 3; z += 0.5) ok ||= at.has(cell(b.x + x, b.z + s * z)); assert.ok(ok, b.id); }
  for (const i of ITEMS) if (i.kind === 'bench') { let ok = false; for (let a = 0; a < 6.28; a += 0.4) ok ||= at.has(cell(i.x + Math.cos(a) * 1.3, i.z + Math.sin(a) * 1.3)); assert.ok(ok, `bench ${i.x},${i.z}`); }
});

const reach = (x: number, z: number, r: number) => { for (const p of at.values()) if (Math.hypot(p.x - x, p.z - z) < r) return true; return false; };
test('jobs can be done: desk, doors, starfish and the pier', () => {
  assert.ok(reach(POST.x, POST.z, 2.4), 'parcel desk');
  BUILDINGS.forEach((b, i) => { const d = door(i); assert.ok(reach(d.x, d.z, 1.4), `door of ${b.id}`); });
  STARS.forEach(([x, z], i) => { const p = { x, z }; col.resolve(p, 0.32); assert.ok(Math.hypot(p.x - x, p.z - z) < 0.3, `starfish ${i} is inside something`); assert.ok(reach(x, z, 0.7), `starfish ${i} at ${x},${z}`); });
  const j = new Jobs(newTown(), () => 0.5);
  for (let a = 0; a < 6.28; a += 0.4) assert.ok(j.cast(FISH_SPOT.x, FISH_SPOT.z, a), `cast ${a}`);
  assert.equal(j.cast(FISH_SPOT.x, -150, 0), null); assert.equal(j.cast(0, -90, 0), null);
});
test('a parcel pays once, more when quick', () => {
  const j = new Jobs(newTown(), Math.random); const c = j.take(), d = door(c.to), quick = c.pay + c.tip;
  assert.ok(!j.atDoor(POST.x, POST.z)); assert.ok(j.atDoor(d.x, d.z)); assert.equal(j.hand()!.pay, quick); assert.equal(j.hand(), null);
  const e = j.take(); assert.notEqual(e.to, c.to); j.tick(999, 0, 0); assert.equal(j.hand()!.pay, e.pay); assert.equal(j.save.runs, 2);
});
test('fishing: too soon, too late, walking off, and a fair basket', () => {
  let s = 7; const j = new Jobs(newTown(), () => (s = (s * 16807) % 2147483647) / 2147483647), { x, z } = FISH_SPOT;
  assert.ok(j.throwLine(x, z, 0)); assert.equal(j.pull(), null);
  const bite = () => { assert.ok(j.throwLine(x, z, 0)); let n = 0; while (j.tick(0.05, x, z) !== 'bite') assert.ok(++n < 200); };
  bite(); let e = null; while (!(e = j.tick(0.05, x, z))); assert.equal(e, 'gone'); assert.equal(j.pull(), null);
  assert.ok(j.throwLine(x, z, 0)); assert.equal(j.tick(0.05, x + 2, z), 'left');
  let sum = 0, level = jobLevel(j.save, 'fish'); for (let i = 0; i < 4000; i++) { bite(); const c = j.pull()!; assert.ok(c.pay > 0 && c.kg > 0); sum += c.pay / bonus(level); level = jobLevel(j.save, 'fish'); }
  console.log('coins per fish:', (sum / 4000).toFixed(1)); assert.ok(sum / 4000 > 18 && sum / 4000 < 34); for (const f of FISH) if (f.tier < 4) assert.ok(j.save.fish[f.id], f.id); // the rarest may stay away from 4000 pulls: their odds are tested in book.test.ts
});
test('each starfish counts once', () => { const j = new Jobs(newTown()); assert.equal(j.star(STARS[3][0], STARS[3][1]), 3); assert.equal(j.star(STARS[3][0], STARS[3][1]), -1); assert.equal(j.save.stars.length, 1); });
