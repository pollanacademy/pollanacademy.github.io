import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Kit } from '../src/world/kit.ts';
import { Plants } from '../src/world/plants.ts';
import { Signs } from '../src/town/signs.ts';
import { plan } from '../src/city/layout.ts';
import { FIRMS } from '../src/city/firms.ts';
import { gables } from '../src/city/gables.ts';
import { sieve } from '../src/city/library.ts';
import { assign, floorsOf, models, pieces } from '../src/city/rows.ts';
import { SHOPS, UPPER } from '../src/city/towers.ts';

const { lots, houses } = plan(), open = new Set<number>(); gables(houses, lots, open);
test('no trade and no name comes twice within a block of row houses', () => {
  for (const tier of [0, 1, 2]) {
    const rows = assign(houses, tier, open), M = models(tier); let shops = 0, twins = 0; houses.forEach((h, i) => { for (const p of pieces(h, rows[i], tier)) assert.ok(M[p.id], p.id); if (open.has(i)) assert.equal(floorsOf(rows[i].up), 3); if (rows[i].firm < 0) return; shops++; for (let j = 0; j < i; j++) {
      const d = Math.hypot(h.x - houses[j].x, h.z - houses[j].z), q = houses[j]; if (d > 60 || rows[j].firm < 0) continue; const line = Math.cos(q.rot - h.rot) > .9 && Math.abs((q.x - h.x) * Math.sin(h.rot) + (q.z - h.z) * Math.cos(h.rot)) < 6;
      if (rows[j].firm === rows[i].firm) { assert.ok(!line, `${FIRMS[rows[i].firm].id} ${d}`); assert.ok(rows[j].name !== rows[i].name || d >= 45, `${FIRMS[rows[i].firm].names[rows[i].name]} ${d}`); } } if (i && rows[i].up === rows[i - 1].up && Math.hypot(h.x - houses[i - 1].x, h.z - houses[i - 1].z) < 5) twins++; });
    console.log(`tier ${tier}: ${shops} shops in ${houses.length} houses, ${twins} pairs of neighbours alike above`); assert.ok(shops > houses.length * .6); assert.ok(twins < (tier ? 12 : 60), `${twins}`);
  }
  const names = [...FIRMS.flatMap(f => f.names), ...[...SHOPS, ...UPPER].map(s => s.a.toUpperCase())]; assert.equal(new Set(names).size, names.length);
});
test('ground floor and upper floors fit together, stay within the pavement strip and the budget', () => {
  for (const tier of [0, 2]) { const M = models(tier), sg = new Signs([1536, 0, 2560][tier], 7), detail = [.45, .8, 1][tier]; let sum = 0; const t0 = performance.now(); for (const [id, m] of Object.entries(M)) for (const lod of [0, 1, 2] as const) {
    const z = () => 0, K = (q: number) => { const k = new Kit(z, lod === 2 ? .45 : lod ? Math.min(.8, detail) : detail, q); k.lean = true; k.far = lod === 2; return k; }, b = { k: K(1), gl: K(2), pl: new Plants(z, [.16, .45, .8][tier], 3), sg: lod ? new Signs(4096) : sg, lod, tier }; m.draw(b); let n = 0;
    for (const k of [b.k, b.pl, b.gl]) { if (!k.n) continue; const raw = k.build(), g = m.keep ? sieve(raw, m.keep) : raw; if (!g.index!.count) continue; n += g.index!.count / 3; g.computeBoundingBox(); const B = g.boundingBox!; assert.ok([...B.min.toArray(), ...B.max.toArray()].every(Number.isFinite), id); assert.ok(B.min.x > -2.75 && B.max.x < 2.75 && B.min.z > -12.3, `${id} ${lod} ${JSON.stringify(B)}`); if (id.startsWith('low') || id.startsWith('home')) { assert.ok(B.max.y < 3.75 && B.max.z < 1.8, `${id} ${lod} ${JSON.stringify(B)}`); if (k !== b.pl) { const f = sieve(k.build(), (_a, b1, z1, x1) => b1 < 2.5 && z1 > .02 && x1 < 2.06); f.computeBoundingBox(); assert.ok(f.boundingBox!.max.z < .62, `${id} stands ${f.boundingBox!.max.z} into the pavement`); } } if (id.startsWith('up') && k === b.k) assert.ok(B.max.y > 9 && B.max.z < 1.6, `${id} ${B.max.z}`); }
    assert.ok((n > 0 || id.startsWith('name') || !tier && id.startsWith('low') /* its room stands there */) && n < [[9500, 4500, 400], [], [27000, 6000, 400]][tier][lod], `${id} ${lod} at ${tier}: ${n}`); sum += n; if (process.env.SHOW) console.log(tier, id, lod, Math.round(n)); }
    console.log(`tier ${tier}: ${Object.keys(M).length} models, ${Math.round(sum / 1000)}k triangles, ${Math.round(performance.now() - t0)} ms`); }
});
