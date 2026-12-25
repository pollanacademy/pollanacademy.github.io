import assert from 'node:assert/strict';
import test from 'node:test';
import { Collision } from '../src/core/collide.ts';
import { byRoad, Fares, STOPS } from '../src/core/fares.ts';
import { floorAt } from '../src/core/ground.ts';
import { newTown } from '../src/core/jobs.ts';
import { HIGHEST, JOBS, jobLevel, levelFor, needFor, playerLevel, TOP } from '../src/core/levels.ts';
import { KERB, ROADS, townColliders } from '../src/core/town.ts';
import { newState, parseSave } from '../src/core/economy.ts';

const roll = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const col = new Collision(townColliders());
/** The nearest place on a road a bike can stand, by a stop. */
const kerbside = (s: { x: number; z: number }) => { let best = { x: 0, z: 0, d: 1e9 }; for (const r of ROADS) for (let v = r.a; v <= r.b; v += 0.5) for (const q of [-r.half + 0.5, r.half - 0.5]) { const p = r.axis === 'x' ? { x: v, z: r.c + q } : { x: r.c + q, z: v }, d = Math.hypot(p.x - s.x, p.z - s.z); if (d < best.d) best = { ...p, d }; } return best; };

test('people wait on the pavement, clear of everything, within reach of a bike on the road', () => {
  STOPS.forEach((s, i) => { const p = { x: s.x, z: s.z }; col.resolve(p, 0.3); assert.ok(Math.hypot(p.x - s.x, p.z - s.z) < 0.02, `stop ${i} at ${s.x.toFixed(1)}, ${s.z} is inside something`); assert.ok(Math.abs(floorAt(s.x, s.z) - KERB) < 0.02, `stop ${i} at ${s.x.toFixed(1)}, ${s.z} is not on the pavement`); assert.ok(kerbside(s).d < 3.2, `stop ${i}`); });
  assert.equal(Math.round(byRoad({ x: 60, z: -72 }, { x: 66, z: -78 })), 12); assert.ok(byRoad({ x: -66, z: -80 }, { x: -60, z: -72 }) < 16);
});

test('a hundred rides: called, picked up, brought there, paid and rated', () => {
  const s = newTown(), f = new Fares(s, roll(7)), b = { x: 0, z: -72, v: 8, hit: 0 }; let coins = 0, sec = 0;
  for (let n = 0; n < 100; n++) {
    let e = null as ReturnType<Fares['tick']>; for (let i = 0; i < 400 && e !== 'calls'; i++) e = f.tick(0.1, b); assert.equal(e, 'calls', `ride ${n}`); const g = f.fare!; assert.ok(Math.hypot(STOPS[g.from].x - b.x, STOPS[g.from].z - b.z) > 20); assert.notEqual(g.from, g.to);
    const go = () => { const q = kerbside(f.goal!); const d = byRoad(b, f.goal!); b.v = 8; for (let t = 0; t < d / 6; t += 0.1) assert.equal(f.tick(0.1, b), null); b.x = q.x; b.z = q.z; b.v = 0; sec += d / 6 + 6; };
    const v = f.goal; go(); assert.equal(f.goal, v); f.tick(0.1, b); assert.equal(f.phase, 'boards'); assert.ok(f.hold); f.seated(); assert.equal(f.phase, 'rides');
    go(); assert.equal(f.tick(0.1, b), 'off'); const p = f.paid!; coins += p.pay; assert.ok(p.pay >= g.pay && p.pay <= g.pay + g.tip && p.stars >= 1 && p.stars <= 5); f.gone(); assert.equal(f.phase, 'none');
  }
  assert.equal(s.fares, 100); assert.equal(jobLevel(s, 'taxi'), 11); assert.ok(coins / sec > 0.8 && coins / sec < 4, `${(coins / sec).toFixed(2)} coins a second`); console.log(`taxi: ${Math.round(coins / 100)} coins a ride, ${Math.round((coins / sec) * 60)} a minute`);
});

test('a rough or slow ride earns less, and getting off loses the fare', () => {
  const f = new Fares(newTown(), roll(3)), b = { x: 0, z: -72, v: 5, hit: 0 }, till = (w: string) => { for (let i = 0; i < 900 && f.phase !== w; i++) f.tick(0.1, b); assert.equal(f.phase, w); };
  till('calls'); Object.assign(b, kerbside(f.goal!), { v: 0 }); f.tick(0.1, b); f.seated(); const full = f.tipNow; b.hit = 6; f.tick(0.1, b); b.hit = 0; assert.ok(f.tipNow < full * 0.85); f.fare!.left = 0; assert.equal(f.tipNow, 0);
  assert.equal(f.tick(0.1, null), 'lost'); assert.equal(f.phase, 'none'); assert.equal(f.save.fares, 0); assert.equal(f.drop(), false);
  till('calls'); for (let i = 0; i < 300; i++) assert.notEqual(f.tick(0.1, null), 'lost'); assert.equal(f.phase, 'none'); // somebody who only waited gives up quietly
});

test('rides and stars are kept, and nonsense in a save is not believed', () => {
  const back = (town: object) => parseSave(JSON.stringify({ v: 1, mask: '', pos: [0, 0, 0], ...JSON.parse(JSON.stringify({ s: { ...newState(), town: { ...newTown(), ...town } } })) }))?.s.town;
  const t = back({ fares: 12, happy: 51 }); if (t) { assert.equal(t.fares, 12); assert.equal(t.happy, 51); assert.equal(back({ fares: 2, happy: 900 })!.happy, 10); assert.equal(back({ fares: -4 })!.fares, 0); } else assert.fail('the save was not read');
});

test('levels: one step at a time, to fifty in each job', () => {
  for (const j of JOBS) { assert.equal(levelFor(j, 0), 1); assert.equal(levelFor(j, 1e9), TOP); for (let n = 2; n <= TOP; n++) { assert.equal(levelFor(j, needFor(j, n)), n, `${j} ${n}`); assert.equal(levelFor(j, needFor(j, n) - 1), n - 1, `${j} below ${n}`); } }
  const s = newTown(); assert.equal(playerLevel(s), 1); s.runs = s.fares = 1e6; s.fish = { crab: 1e6 }; assert.equal(playerLevel(s), HIGHEST); assert.equal(HIGHEST, 148);
});
