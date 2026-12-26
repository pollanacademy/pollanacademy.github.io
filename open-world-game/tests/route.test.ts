import test from 'node:test';
import assert from 'node:assert/strict';
import { SOLID } from './solid.ts';
import { Collision } from '../src/core/collide.ts';
import { floorAt } from '../src/core/ground.ts';
import { STOPS } from '../src/core/fares.ts';
import { FISH_SPOT, STARS, door } from '../src/core/jobs.ts';
import { BUILDINGS, POST, SHOWROOM, TRAVEL } from '../src/core/town.ts';
import { CROSSINGS, onRoad } from '../src/life/paths.ts';
import { ISLAND } from '../src/core/config.ts';
import { roadAt } from '../src/island/plan.ts';
import { Guide, TOWN_WAYS, addWays, lengthOf, route, type Route, type Turn } from '../src/core/route.ts';

const col = new Collision(SOLID), at = (x: number, z: number) => `${x.toFixed(1)},${z.toFixed(1)}`;
/** Pushed aside by something solid while walking the line: where, or ''. */
function bumps(l: readonly { x: number; z: number }[], r: number, slack: number): string {
  for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 0.25)); let y = floorAt(a.x, a.z);
    for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n, p = { x, z }; col.resolve(p, r); if (Math.hypot(p.x - x, p.z - z) > slack) return `solid at ${at(x, z)}`; const h = floorAt(x, z); if (Math.abs(h - y) > 0.4) return `step of ${(h - y).toFixed(2)} at ${at(x, z)}`; y = h; } }
  return '';
}
const PLACES = [...BUILDINGS.map((_, i) => door(i)), ...STOPS, POST, FISH_SPOT, SHOWROOM.dealer, SHOWROOM.garage, ...STARS.map(([x, z]) => ({ x, z }))];
const total = (r: Route) => lengthOf(r);

test('every pavement can be walked and every road driven', () => {
  const bad = TOWN_WAYS.flatMap((w, i) => { const e = bumps(w.pts.map(([x, z]) => ({ x, z })), w.use === 'drive' ? 0.8 : 0.3, 0.02); return e ? [`way ${i}: ${e}`] : []; }); assert.deepEqual(bad, []);
});
test('a straight way 1.5 m wide leads up to every door', () => {
  const bad: string[] = []; BUILDINGS.forEach((b, i) => { const d = door(i), f = b.face === 's' ? 1 : -1; for (let t = 0; t <= 4; t += 0.25) { const p = { x: d.x, z: d.z + f * t }, q = { ...p }; col.resolve(q, 0.75); if (Math.hypot(q.x - p.x, q.z - p.z) > 0.02) { bad.push(`${b.id}: ${at(p.x, p.z)}`); break; } } }); assert.deepEqual(bad, []);
});
test('on foot: from everywhere to everywhere, both ends right, no wall in between, over the road only at crossings', () => {
  let bad = new Set<string>(), n = 0, worst = 0, worstAt = ''; const from = [TRAVEL.town, TRAVEL.pier, TRAVEL.beach, TRAVEL.showroom, door(0), door(5), door(12), door(20), door(27), ...PLACES.filter((_, i) => i % 6 === 0)];
  for (const a of from) for (const b of PLACES) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 1) continue; n++; const r = route(a, b, 'foot'), l = total(r);
    assert.ok(Math.hypot(r[0].x - a.x, r[0].z - a.z) < 0.01 && Math.hypot(r.at(-1)!.x - b.x, r.at(-1)!.z - b.z) < 0.01); assert.ok(!r.some(p => p.foot), 'on foot there is nothing to get off');
    if (l / d > worst && d > 20) { worst = l / d; worstAt = `${at(a.x, a.z)} to ${at(b.x, b.z)}`; }
    const e = bumps(r.slice(1, -1), 0.3, 0.02); if (e) bad.add(e);
    for (let i = 1; i + 2 < r.length; i++) { const m = 12; for (let k = 0; k <= m; k++) { const x = r[i].x + (r[i + 1].x - r[i].x) * k / m, z = r[i].z + (r[i + 1].z - r[i].z) * k / m; if (onRoad(x, z) > 0.5 && !CROSSINGS.some(c => Math.hypot(c.x - x, c.z - z) < 4.2)) bad.add(`on the road at ${at(x, z)}`); } } }
  console.log(`# ${n} walks, longest detour ${worst.toFixed(1)} times the straight line (${worstAt})`); assert.deepEqual([...bad].slice(0, 12), []); assert.ok(worst < 6);
});
test('driving: on the road until one gets off, then a short walk', () => {
  const bad = new Set<string>(); let longest = 0, where = '';
  for (const a of STOPS.map(s => ({ x: Math.max(-66, Math.min(66, s.x)), z: s.z > -80 ? -72 : s.z < -126 ? -133 : s.z })).filter((_, i) => i % 3 === 0)) { if (Math.abs(a.z) > 73 && Math.abs(a.z) < 132) a.x = Math.sign(a.x) * 66;
    for (const b of PLACES) { const r = route(a, b, 'drive'), k = r.findIndex(p => p.foot), ride = k < 0 ? r : r.slice(0, k + 1), walk = k < 0 ? [] : r.slice(k); if (r.length === 2) continue;
      for (let i = 0; i + 1 < ride.length; i++) for (let j = 0; j <= 10; j++) { const x = ride[i].x + (ride[i + 1].x - ride[i].x) * j / 10, z = ride[i].z + (ride[i + 1].z - ride[i].z) * j / 10; if (onRoad(x, z) < 0.5 && !(Math.abs(x) < 3 && z > -72) && !(x > 55 && Math.abs(z - SHOWROOM.z) < 1) && !(ISLAND.on && roadAt(x, z))) bad.add(`off the road at ${at(x, z)}, going to ${at(b.x, b.z)}`); }
      const e = bumps(walk.slice(0, -1), 0.3, 0.02); if (e) bad.add(e); const l = total(walk); if (l > longest) { longest = l; where = at(b.x, b.z); } } }
  console.log(`# longest walk from the kerb ${longest.toFixed(0)} m, to ${where}`); assert.deepEqual([...bad].slice(0, 12), []); assert.ok(longest < 80);
});
test('driving from the middle of the square leads back to a road first', () => { const r = route({ x: 5, z: -97 }, door(BUILDINGS.findIndex(b => b.id === 'hotel')), 'drive'), k = r.findIndex(p => p.foot); assert.ok(r.slice(0, k).some(p => onRoad(p.x, p.z) > 1), JSON.stringify(r)); });
test('fast enough to work out in a frame', () => {
  route(PLACES[0], PLACES[9], 'foot'); let ms = 1e9; for (let r = 0; r < 5; r++) { let n = 0; const t = performance.now(); for (let i = 0; i < PLACES.length; i += 2) for (let j = 1; j < PLACES.length; j += 9) { route(PLACES[i], PLACES[j], n++ % 2 ? 'foot' : 'drive'); } ms = Math.min(ms, (performance.now() - t) / n); } // the best of five: other work on the machine is not ours console.log(`# ${ms.toFixed(3)} ms each`); assert.ok(ms < 2);
});
test('the guide keeps its line while one follows it, finds another when one leaves it, and lets go on arrival', () => {
  const g = new Guide(), to = PLACES[3]; g.set({ ...to, by: 'map' }); const p = { x: TRAVEL.town.x, z: TRAVEL.town.z }; assert.equal(g.tick(0.1, p, 'foot'), false); const line = g.line!; let left = g.left, there = false;
  for (let i = 0; i + 1 < line.length && !there; i++) for (let k = 1; k <= 8 && !there; k++) { there = g.tick(0.1, { x: line[i].x + (line[i + 1].x - line[i].x) * k / 8, z: line[i].z + (line[i + 1].z - line[i].z) * k / 8 }, 'foot'); if (!there) { assert.equal(g.line, line); assert.ok(g.left <= left + 1e-6); left = g.left; } }
  assert.ok(there); assert.equal(g.target, null); assert.equal(g.line, null);
  g.set({ x: 0, z: -120, by: 'map' }); g.tick(0.1, p, 'foot'); const one = g.line; g.tick(1, { x: 40, z: -92 }, 'foot'); assert.notEqual(g.line, one); const two = g.line; g.tick(1, { x: 66, z: -92 }, 'drive'); assert.notEqual(g.line, two);
  g.set({ ...to, by: 'job' }); assert.equal(g.tick(0.1, to, 'foot'), false, 'a job ends when it is done, not when one is near');
});
test('streets from elsewhere join the town, and a bridge does not join the road below it', () => {
  ISLAND.on = false; // on empty land, so that the roads of the island do not offer shorter ways
  addWays([{ use: 'both', pts: [[62, -133], [300, -133], [300, 200]] }, { use: 'both', pts: [[250, -300], [250, 100]], over: true }, { use: 'both', pts: [[300, 100], [250, 100]] }]);
  const d = route({ x: 0, z: -72 }, { x: 300, z: 150 }, 'drive'), l = total(d); assert.ok(l > 560 && l < 660, `${l}`); const f = route(TRAVEL.town, { x: 300, z: 150 }, 'foot'); assert.ok(total(f) < 700, `${total(f)}`);
  const b = total(route({ x: 200, z: -133 }, { x: 250, z: -250 }, 'drive')); assert.ok(b > 600, `no turn off the middle of the bridge: ${b}`);
  const pts: [number, number][][] = []; for (let i = 0; i < 24; i++) { pts.push(Array.from({ length: 60 }, (_, k) => [700 + k * 50, 300 + i * 90] as [number, number]), Array.from({ length: 60 }, (_, k) => [720 + i * 120, 280 + k * 36] as [number, number])); }
  addWays(pts.map(p => ({ use: 'both' as const, pts: p }))); const t0 = performance.now(); route({ x: 710, z: 310 }, { x: 3000, z: 2000 }, 'drive'); const made = performance.now() - t0; let ms = 1e9; for (let i = 0; i < 20; i++) { const t = performance.now(); route({ x: 710 + i, z: 310 }, { x: 3000, z: 2000 }, 'drive'); ms = Math.min(ms, performance.now() - t); } console.log(`# a whole island of streets: net ${made.toFixed(0)} ms once, then ${ms.toFixed(2)} ms each`); assert.ok(ms < 12);
});
