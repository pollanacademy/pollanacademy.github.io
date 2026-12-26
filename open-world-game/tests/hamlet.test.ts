import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { floorAt, heightAt } from '../src/core/ground.ts';
import { Kit } from '../src/world/kit.ts';
import { Plants } from '../src/world/plants.ts';
import { Signs } from '../src/town/signs.ts';
import { orchardGround } from '../src/island/country/ground.ts';
import { VILLAGE } from '../src/island/country/folk.ts';
import { ORCHARD, TREES, VILLAGE_LANE, bedAt, orchardY } from '../src/island/country/hamlet.ts';
import { durian, fruitStand, rambutan } from '../src/island/country/orchard.ts';
import { farmSolids } from '../src/island/country/farm.ts';
import { farms, middle, spot, things, within } from '../src/island/country/place.ts';
import { plotAt } from '../src/island/fields.ts';
import { claimed } from '../src/island/squares.ts';
import '../src/island/country/index.ts';

ISLAND.on = true;
test('village: the orchard lies on open ground beside the yards', () => {
  for (const f of farms) assert.ok(Math.hypot(middle(f)[0] - spot(ORCHARD, 0, -19)[0], middle(f)[1] - spot(ORCHARD, 0, -19)[1]) > 25); for (const t of things) { const [u, v] = within(ORCHARD, t.x, t.z); assert.ok(Math.abs(u) > 12.5 || v > 1 || v < -39, `${t.kind} ${u.toFixed(1)} ${v.toFixed(1)}`); }
  for (const t of TREES) assert.ok(claimed(...spot(ORCHARD, t.u, t.v)) && bedAt(t.u, t.v) > ORCHARD.top - 0.05);
});
test('village: one walks from the lane onto the beds; between them is water', () => {
  let y = floorAt(...spot(ORCHARD, 2.6, 3)); for (let v = 3; v > -5; v -= 0.1) { const n = floorAt(...spot(ORCHARD, 2.6, v)); assert.ok(Math.abs(n - y) < 0.4); y = n; } assert.ok(y > orchardY() + ORCHARD.top - 0.02);
  const [x, z] = spot(ORCHARD, 4.4, -20); assert.ok(floorAt(x, z) < orchardY() + ORCHARD.water && Math.abs(floorAt(x, z) - heightAt(x, z)) < 0.2);
});
test('village: laid ground of the orchard faces up and fits its place, also on phones', () => {
  for (const [q, n, m] of [[2, 2300, 12000], [1, 2300, 12000], [0, 1200, 6000]] as const) { const run = orchardGround(q); let r = run.next(); while (!r.done) r = run.next(); const g = r.value!, p = g.attributes.position, i = g.index!; console.log(q, p.count, i.count); assert.ok(p.count <= n && i.count <= m); for (let t = 0; t < i.count; t += 3) { const [a, b, c] = [0, 1, 2].map(k => i.getX(t + k)); assert.ok((p.getZ(b) - p.getZ(a)) * (p.getX(c) - p.getX(a)) - (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a)) > -1e-3); } }
});
test('village: everybody has room, two by two or alone, and the farmers stand in a field', () => {
  const solid = farms.filter(f => Math.hypot(f.x + 15, f.z - 1125) < 200).flatMap(farmSolids);
  for (const s of VILLAGE) { assert.ok(s.who.length <= 3); for (const w of s.who) { for (const c of solid) { if (c.t === 'c') assert.ok(Math.hypot(c.x - w.x, c.z - w.z) > c.r + 0.34, `${w.role} ${w.x} ${w.z}`); else if (c.t === 'b') { const [u, v] = within({ x: c.x, z: c.z, rot: c.rot }, w.x, w.z), g = Math.hypot(Math.max(0, Math.abs(u) - c.hx), Math.max(0, Math.abs(v) - c.hz)); assert.ok(g > 0.34, `${w.does} ${w.role} ${w.x.toFixed(1)} ${w.z.toFixed(1)} is ${g.toFixed(2)} from a wall`); } } const p = plotAt(w.x, w.z); if (w.does === 'tend' && p.edge > 1) assert.ok((p.crop as string) !== 'grove'); } }
  const { from, to } = VILLAGE_LANE; for (let t = 0; t <= 1; t += 0.01) assert.ok(plotAt(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t).track);
});
test('village: trees and stand keep to their share of triangles', () => {
  for (const [name, f, most] of [['durian', durian, [30000, 6500, 3300, 1300]], ['rambutan', rambutan, [30000, 6500, 3300, 1300]], ['stand', fruitStand, [34000, 9000, 4000, 400]]] as const) { const n = ([[1, 0.8, 0], [0.45, 0.16, 0], [0.45, 0.12, 1], [0.45, 0.12, 2]] as const).map(([d, p, near]) => { const K = () => { const k = new Kit(() => 0, d, 3); k.lean = true; k.far = near > 0; return k; }, o = { k: K(), f: K(), gl: K(), pl: new Plants(() => 0, p, 4), sg: new Signs(2048), near }; f(o); return (o.k.build().index!.count + (o.pl.n ? o.pl.build().index!.count : 0)) / 3; }); console.log(name, ...n); n.forEach((v, i) => assert.ok(v < most[i], `${name} ${i}: ${v}`)); }
});
