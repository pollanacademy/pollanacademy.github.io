import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/island/index.ts'; // everybody who takes ground there does so before the signs look for theirs
import { SOLID } from './solid.ts';
import { signPlaces } from '../src/island/signplaces.ts';
import { FACES, PLATES } from '../src/town/roadsigns.ts';
import { roadAt, settledAt } from '../src/island/plan.ts';
import { limitAt } from '../src/police/place.ts';
import { onRoad } from '../src/life/paths.ts';
import { SHADE } from '../src/town/shade.ts';

const all = signPlaces(), name = (s: (typeof all)[number]) => `${s.code} at ${s.x.toFixed(1)}, ${s.z.toFixed(1)}`;
test('every sign exists, and no two stand in each other', () => {
  const n: Record<string, number> = {}; for (const s of all) { n[s.code] = (n[s.code] ?? 0) + 1; assert.ok(FACES[s.code], s.code); if (s.below) assert.ok(FACES[s.below], s.below); if (s.plate) assert.ok(PLATES[s.plate]); assert.ok(Number.isFinite(s.y + s.x + s.z), name(s)); }
  const bad = all.flatMap((a, i) => all.slice(i + 1).filter(b => Math.hypot(a.x - b.x, a.z - b.z) < 1.2).map(b => `${name(a)} / ${name(b)}`)); assert.deepEqual(bad, []); console.log(all.length, JSON.stringify(n));
});
test('they stand beside the road, not on it and not far from it', () => {
  const bad = all.filter(s => { const r = roadAt(s.x, s.z, 6), t = onRoad(s.x, s.z); return (r ? Math.abs(r.side) - r.half < 0.25 : false) || t > -0.2; }); assert.deepEqual(bad.map(name), []);
  assert.deepEqual(all.filter(s => !(Math.abs(s.x) < 72 && s.z < -60 && s.z > -140) && !(s.x > 700 && s.x < 1300 && s.z > -220 && s.z < 420) /* streets of the town and the city are not among the ROADS */ && !settledAt(s.x, s.z, 30) && !roadAt(s.x, s.z, 6)).map(name), []);
});
test('no low flame tree hides one', () => { assert.deepEqual(all.filter(s => SHADE.some(t => t.kind === 'phượng' && Math.hypot(t.x - s.x, t.z - s.z) < 5)).map(name), []); });
test('none stands in a wall, tree or lamp', () => { const bad = all.filter(s => SOLID.some(c => c.t === 'c' ? Math.hypot(c.x - s.x, c.z - s.z) < c.r + 0.15 : (() => { const a = c.rot ?? 0, dx = s.x - c.x, dz = s.z - c.z, u = dx * Math.cos(a) - dz * Math.sin(a), v = dx * Math.sin(a) + dz * Math.cos(a); return Math.abs(u) < c.hx + 0.1 && Math.abs(v) < c.hz + 0.1; })())); assert.deepEqual(bad.map(name), []); });
test('the number on a speed sign is what the police go by', () => {
  const bad = all.flatMap(s => { const c = [s.code, s.below].find(q => q?.startsWith('P.127')); if (!c) return []; const v = +c.slice(6), dx = -Math.sin(s.ry), dz = -Math.cos(s.ry), ahead = [6, 12, 20, 30].map(d => Math.round(limitAt(s.x + dx * d + dz * 2.5, s.z + dz * d - dx * 2.5) * 3.6)); return ahead.includes(v) ? [] : [`${name(s)}: ${ahead}`]; }); assert.deepEqual(bad, []);
});
