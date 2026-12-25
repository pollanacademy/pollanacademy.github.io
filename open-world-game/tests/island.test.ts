import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { bayHeight, floorAt, heightAt } from '../src/core/ground.ts';
import { SEA_Y } from '../src/core/town.ts';
import { DISTRICTS, PLACES, ROADS, SHORES, SITES, along, districtAt, inside, onBridge, outside, placeNear, roadAt, ready } from '../src/island/plan.ts';
import { rng } from '../src/core/noise.ts';
import { canalAt } from '../src/island/height.ts';

ISLAND.on = true;
const r = rng(5);

test('the town keeps its ground to the millimetre', () => {
  for (let i = 0; i < 6000; i++) { const x = (r() - 0.5) * 138, z = -57.7 - r() * 152; assert.equal(heightAt(x, z), bayHeight(x, z), `${x} ${z}`); }
  for (let i = 0; i < 500; i++) { const x = (r() - 0.5) * 143, z = -80 - r() * 40; assert.ok(Math.abs(heightAt(x, z) - bayHeight(x, z)) < 0.03); }
});
test('the coast lies where the map shows it', () => {
  for (const s of SHORES) for (let i = 0; i < s.length; i += 2) { const x = s[i], z = s[i + 1]; if (Math.abs(x) < 130 && z < -50 && z > -260) continue; assert.ok(Math.abs(heightAt(x, z) - SEA_Y) < 1.6, `${x} ${z} ${heightAt(x, z)}`); }
  for (const [x, z] of [[40, -640], [1482, 0], [1482, 500], [-1000, -300], [0, 700], [1000, 0], [1960, -1010], [-420, 1290]]) assert.ok(heightAt(x, z) > SEA_Y + 0.2, `land ${x} ${z}`);
  for (const [x, z] of [[-700, 680], [0, -500], [1950, 300], [-2100, 900], [600, 1800], [2240, 1900]]) assert.ok(heightAt(x, z) < SEA_Y - 1, `water ${x} ${z}`);
});
test('roads can be driven, end to end', () => {
  for (const o of ROADS) {
    let last = along(o, 0), steep = 0;
    for (let s = 0; s <= o.length; s += 2) {
      const p = along(o, s); if (s) steep = Math.max(steep, Math.abs(p.y - last.y) / 2); last = p;
      const other = roadAt(p.x, p.z)!; assert.ok(other, o.id);
      const f = floorAt(p.x, p.z), town = Math.abs(p.x) < 72 && p.z < -57 && p.z > -140;
      if (!town) assert.ok(Math.abs(f - p.y) < 0.35, `${o.id} at ${s | 0} m (${p.x | 0} ${p.z | 0}): floor ${f.toFixed(2)}, road ${p.y.toFixed(2)}`);
      assert.ok(f > SEA_Y + 0.9, `${o.id} under water at ${p.x} ${p.z}`);
      if (!onBridge(o, s, 8)) for (const q of [-1, 1]) { const e = along(o, s, q * (p.half + 0.5)), g = heightAt(e.x, e.z); assert.ok(Math.abs(g - p.y) < 0.6, `${o.id} verge at ${s | 0} m (${e.x | 0} ${e.z | 0}): ${(g - p.y).toFixed(2)}`); }
    }
    assert.ok(steep < (o.kind === 'main' ? 0.09 : 0.115), `${o.id} climbs ${steep.toFixed(3)}`);
  }
});
test('roads meet at one height', () => {
  for (const o of ROADS) for (const j of o.joins) { const a = along(o, j.end ? o.length : 0), b = along(ROADS[j.to], j.s); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 3.5 && Math.abs(a.y - b.y) < 0.25, `${o.id} on ${ROADS[j.to].id}: ${a.y} ${b.y}`); }
  const open = ROADS.flatMap(o => ([0, 1] as const).filter(e => !o.joins.some(j => j.end === e)).map(e => `${o.id}${e}`)); console.log('ends without a road:', open.join(' '));
});
test('building ground is level', () => {
  for (const l of [...DISTRICTS, ...SITES]) { let bad = 0; for (let i = 0; i < 300; i++) { const p = outside(l, (r() * 2 - 1) * l.hx, (r() * 2 - 1) * l.hz), h = heightAt(p.x, p.z); if (Math.abs(h - l.y) > 0.3 && !roadAt(p.x, p.z, 18)) bad++; } console.log(l.id, 'uneven', (bad / 3).toFixed(0) + '%'); }
});
test('names', () => { for (const p of PLACES) assert.ok(placeNear(p.x, p.z), p.id); assert.equal(districtAt(1110, 150)?.id, 'core'); assert.equal(placeNear(1200, 0)?.id, 'city'); });
  ready(...PLACES.map(p => p.id)); // all of them built
test('speed', () => { const t = performance.now(); let q = 0; for (let i = 0; i < 200000; i++) q += heightAt(r() * 4000 - 2100, r() * 2900 - 1300); console.log('height:', ((performance.now() - t) / 200).toFixed(2), 'us', q > 0); });
test('every district and site is level inside its edge, to 5 cm', () => {
  // Not level by nature: water and its banks, and the roads with 4 m beside their verge, which climb to bridges or cross the edge.
  const all = [...DISTRICTS, ...SITES];
  for (const l of all) {
    let n = 0, out = 0; assert.ok(Math.abs(heightAt(l.x, l.z) - l.y) < 0.05, `middle of ${l.id}: ${heightAt(l.x, l.z)}, wanted ${l.y}`);
    for (let u = -l.hx; u <= l.hx; u += 4) for (let v = -l.hz; v <= l.hz; v += 4) {
      const p = outside(l, u, v), h = heightAt(p.x, p.z); if (all.some(o => o.y !== l.y && Math.abs(inside(o, p.x, p.z).u) <= o.hx + 1 && Math.abs(inside(o, p.x, p.z).v) <= o.hz + 1)) continue;
      n++; if (Math.abs(h - l.y) < 0.05) continue;
      out++; if (roadAt(p.x, p.z, 6)) continue; let wet = h < SEA_Y + 1;
      for (let a = 0; a < 12 && !wet; a++) for (const q of [8, 16, 26]) if (heightAt(p.x + Math.cos(a * 0.5236) * q, p.z + Math.sin(a * 0.5236) * q) < SEA_Y) wet = true;
      assert.ok(wet, `${l.id} at ${p.x | 0} ${p.z | 0}: ${h.toFixed(2)}, wanted ${l.y}`);
    }
    assert.ok(out < n * (l.id === 'redDune' ? 0.4 : 0.12), `${l.id}: ${out} of ${n} not level`);
  }
});
test('canals lie 0.6 m deep beside the wide tracks and nowhere on a road or in a town', () => {
  let n = 0, deep = 0; for (let x = -1400; x < 400; x += 7) for (let z = 500; z < 1500; z += 7) { const k = canalAt(x, z); if (k <= 0) continue; n++; if (k > 0.95) deep++; assert.ok(!roadAt(x, z, 3.9), `road ${x} ${z}`); assert.ok(!districtAt(x, z)); }
  assert.ok(n > 200 && deep > 60, `${n} ${deep}`);
});
