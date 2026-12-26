import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { floorAt, heightAt } from '../src/core/ground.ts';
import { Kit } from '../src/world/kit.ts';
import { Plants } from '../src/world/plants.ts';
import { Signs } from '../src/town/signs.ts';
import { farm, thicket, type Out } from '../src/island/country/farm.ts';
import { COURT_WALLS, CULTURE, CULTURE_SOLIDS, DRAGON, cultureY, GATE, JARS, PAGODA, VILLAGE_LANE, courtY, lanePoint } from '../src/island/country/hamlet.ts';
import { farms, spot, things, within } from '../src/island/country/place.ts';
import { cultureHouse, dragonPost, jars, pagoda, villageGate } from '../src/island/country/sights.ts';
import { plotAt } from '../src/island/fields.ts';
import { roadAt } from '../src/island/plan.ts';
import '../src/island/country/index.ts';

ISLAND.on = true;
const kits = (d: number, p: number, near: 0 | 1 | 2): Out => { const K = () => { const k = new Kit(() => 0, d, 3); k.lean = true; k.far = near > 0; return k; }; return { k: K(), f: K(), gl: K(), pl: new Plants(() => 0, p, 4), sg: new Signs(4096), near }; };
test('sights: one walks from the lane over the small bridge up to the doors of the pagoda', () => {
  let y = floorAt(...lanePoint(235.6, 1.6)), top = y; for (let v = 1.6; v < 7.7 + 9.6; v += 0.05) { const n = floorAt(...lanePoint(235.6, v)); assert.ok(n - y < 0.3 && y - n < 0.45, `${v.toFixed(2)}: ${y.toFixed(2)} to ${n.toFixed(2)}`); y = n; top = Math.max(top, n); } assert.ok(Math.abs(top - courtY() - PAGODA.hall.up) < 0.02);
  for (let v = 0; v > -7.4; v -= 0.1) for (const [a, b, hx, hz] of COURT_WALLS) if (v > -5.2) assert.ok(Math.max(Math.abs(a) - hx, Math.abs(v - b) - hz) > 0.3, `${a} ${b}`);
});
test('sights: court, gate and fruit stand clear of farms, things, roads and water', () => {
  for (const o of [...farms, ...things]) { const [u, v] = within(PAGODA, o.x, o.z); assert.ok(Math.abs(u) > PAGODA.w / 2 + 0.6 || v > 0 || v < -PAGODA.d, `${o.kind} ${u.toFixed(1)} ${v.toFixed(1)}`); }
  for (const s of [-1, 1]) assert.ok(!roadAt(...spot(GATE, s * 2.25, 0), 0)); const { to } = VILLAGE_LANE; assert.ok(Math.hypot(GATE.x - to[0], GATE.z - to[1]) < 1);
  for (const d of DRAGON) { const p = plotAt(d.x, d.z); assert.ok(!roadAt(d.x, d.z, 1) && !p.track && p.crop === 'grove', `${p.crop}`); for (const f of farms) { const [u, v] = within(f, d.x, d.z); assert.ok(Math.abs(u) > 13.5 || v > 2.5 || v < -34); } assert.ok(heightAt(d.x, d.z) > -2.6); }
});
test('sights: the culture house is reached over its bridge, and its court is free of farms and trees', () => {
  let y = floorAt(...lanePoint(453.2, 1.6)); for (let v = 1.6; v < 7.7 + 11; v += 0.05) { const n = floorAt(...lanePoint(453.2, v)); assert.ok(n - y < 0.32 && y - n < 0.45, `${v.toFixed(2)}: ${y.toFixed(2)} to ${n.toFixed(2)}`); y = n; } assert.ok(y > cultureY() + 0.2);
  for (const o of [...farms, ...things]) { const [u, v] = within(CULTURE, o.x, o.z); assert.ok(Math.abs(u) > CULTURE.w / 2 + 0.6 || v > 0 || v < -CULTURE.d, `${o.kind} ${u.toFixed(1)} ${v.toFixed(1)}`); } for (const [u, v, hx, hz] of CULTURE_SOLIDS) assert.ok(Math.abs(u) + hx <= CULTURE.w / 2 && v + hz <= 0 && v - hz >= -CULTURE.d);
});
test('sights: jars stand where nothing else does', () => { for (const [seed, u, v] of JARS) { const f = farms.find(o => o.seed === seed)!, o = kits(1, 0.8, 0), g = farm(o, f.kind, seed % 2); if (g) while (!g.next().done); const w = thicket(o); while (!w.next().done); for (const b of [o.k.join(o.f).build(), o.pl.build()]) { const P = b.attributes.position.array; for (let i = 0; i < P.length; i += 3) assert.ok(P[i + 1] < 0.12 || P[i + 1] > 1.7 || Math.abs(P[i] - u) > 0.55 || Math.abs(P[i + 2] - v) > 2.2, `${seed} ${P[i]} ${P[i + 1]} ${P[i + 2]}`); } } });
test('sights: triangles', () => {
  const bad: string[] = []; for (const [name, f, most] of [['pagoda', pagoda, [60000, 26000, 9000, 1800]], ['culture', cultureHouse, [9000, 8000, 2500, 300]], ['gate', villageGate, [3000, 2500, 1500, 300]], ['jars', jars, [6000, 5000, 1500, 200]], ['dragon', dragonPost, [4200, 2000, 700, 150]]] as const) { const n = ([[1, 0.8, 0], [0.8, 0.45, 0], [0.8, 0.12, 1], [0.8, 0.12, 2]] as const).map(([d, p, near]) => { const o = kits(d, p, near), g = f(o); if (g) while (!g.next().done); const b = o.k.join(o.f).build(), P = b.attributes.position.array; for (let i = 0; i < P.length; i++) assert.ok(Number.isFinite(P[i]), name); return (b.index!.count + (o.pl.n ? o.pl.build().index!.count : 0)) / 3; }); console.log(name, ...n); n.forEach((q, i) => { if (q > most[i]) bad.push(`${name} ${i} ${q}`); }); } assert.deepEqual(bad, []);
});
