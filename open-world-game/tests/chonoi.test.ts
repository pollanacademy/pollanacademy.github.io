import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { SEA_Y } from '../src/core/town.ts';
import { floorAt, heightAt } from '../src/core/ground.ts';
import { Kit } from '../src/world/kit.ts';
import { Plants } from '../src/world/plants.ts';
import { Signs } from '../src/town/signs.ts';
import { TRADERS, ghe, motorSampan, peddler, tourBoat } from '../src/island/country/boats.ts';
import { BOATS, FLOATS, marketPoint } from '../src/island/country/chonoi.ts';
import { hammockCafe, landing } from '../src/island/country/landing.ts';
import type { Out } from '../src/island/country/farm.ts';
import { VILLAGE } from '../src/island/country/folk.ts';
import '../src/island/country/index.ts';

ISLAND.on = true;
test('market: one walks from the road down to the stage without a step too high', () => {
  let y = floorAt(...marketPoint(0, -63)); assert.ok(Math.abs(y - 0.2) < 0.15, String(y)); for (let v = -63; v <= 29.4; v += 0.1) { const n = floorAt(...marketPoint(0, v)); assert.ok(Math.abs(n - y) < 0.12, `${v.toFixed(1)}: ${y.toFixed(2)} to ${n.toFixed(2)}`); y = n; } assert.ok(Math.abs(y - FLOATS) < 0.01);
});
test('market: every boat floats in deep water', () => { for (const b of BOATS) for (const [u, v] of [[0, 0], [2.4, 0], [-2.4, 0]]) { const [x, z] = marketPoint(b.u + u, b.v + v); assert.ok(heightAt(x, z) < SEA_Y - 0.5, `${b.kind} ${b.u} ${b.v}: ${heightAt(x, z).toFixed(2)}`); } });
test('market: whoever is there stands on boards', () => { let n = 0; for (const s of VILLAGE) for (const w of s.who) if (w.z > 1300) { n++; const f = floorAt(w.x, w.z); assert.ok(f > SEA_Y + 0.1 && f < 0.6, `${w.does} ${w.role} ${f}`); } assert.ok(n > 9); });
test('market: triangles', () => {
  const all: [string, (o: Out) => Generator<void>, number[]][] = [['ghe0', o => ghe(o, TRADERS[0]), [42000, 21000, 5000, 900]], ['ghe1', o => ghe(o, TRADERS[1]), [42000, 21000, 5000, 900]], ['ghe2', o => ghe(o, TRADERS[2]), [42000, 21000, 5000, 900]], ['food', o => peddler(o, 'food'), [16000, 7000, 2500, 500]], ['fruit', o => peddler(o, 'fruit'), [26000, 14000, 2500, 500]], ['sampan', motorSampan, [30000, 16000, 3000, 600]], ['tour', tourBoat, [16000, 8000, 3000, 700]], ['landing', landing, [30000, 16000, 7000, 1500]], ['cafe', hammockCafe, [40000, 20000, 6000, 1500]]];
  const bad: string[] = []; for (const [name, f, most] of all) { const n = ([[1, 0.8, 0], [0.8, 0.45, 0], [0.8, 0.12, 1], [0.8, 0.12, 2]] as const).map(([d, p, near]) => { const K = () => { const k = new Kit(() => 0, d, 3); k.lean = true; k.far = near > 0; return k; }, o: Out = { k: K(), f: K(), gl: K(), pl: new Plants(() => 0, p, 4), sg: new Signs(4096), near }; const g = f(o); while (!g.next().done); o.k.join(o.f); const b = o.k.build(), P = b.attributes.position.array; for (let i = 0; i < P.length; i++) assert.ok(Number.isFinite(P[i]), `${name}: hole in the mesh`); return b.index!.count / 3; }); console.log(name, ...n); n.forEach((q, i) => { if (q > most[i]) bad.push(`${name} ${i} ${q}`); }); } assert.deepEqual(bad, []);
});
