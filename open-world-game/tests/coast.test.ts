// The coast of the island: what stands there is whole, stays light, and leaves people room to walk.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
(globalThis as { location?: unknown }).location = { search: '?island=beach', hostname: '' };
const { Kit } = await import('../src/world/kit.ts'), { Plants } = await import('../src/world/plants.ts'), { Signs } = await import('../src/town/signs.ts'), { PIECES } = await import('../src/coast/pieces.ts'), { TREES } = await import('../src/coast/trees.ts');
const { PROM, PROM_Y, SPOTS, STEPS, beachBikes, colliders, deck } = await import('../src/coast/beach.ts'), { COAST } = await import('../src/coast/people.ts'), { heightAt } = await import('../src/core/ground.ts'), { SEA_Y } = await import('../src/core/town.ts'), { roadAt } = await import('../src/island/plan.ts');
const MODELS = { ...PIECES, ...TREES }, solid = SPOTS.flatMap(colliders), MOST = [16000, 4500, 1200];
const gap = (x: number, z: number) => Math.min(...solid.map(c => { if (c.t === 'c') return Math.hypot(x - c.x, z - c.z) - c.r; if (c.t !== 'b') return 1e9; const s = Math.sin(c.rot ?? 0), k = Math.cos(c.rot ?? 0), dx = x - c.x, dz = z - c.z, u = Math.abs(dx * k - dz * s) - c.hx, v = Math.abs(dx * s + dz * k) - c.hz; return Math.hypot(Math.max(0, u), Math.max(0, v)) + Math.min(0, Math.max(u, v)); }));

test('every thing of the coast is drawn whole and gets lighter with the distance; all signs find room', () => {
  for (const tier of [0, 2]) {
    const sheet = new Signs(1024, 7); for (const [id, m] of Object.entries(MODELS)) { let last = 1e9; for (const lod of [0, 1, 2] as const) { const K = () => new Kit(() => 0, lod === 2 ? 0.45 : lod ? Math.min(0.8, [0.45, 0.8, 1][tier]) : [0.45, 0.8, 1][tier]), k = K(), gl = K(), pl = new Plants(() => 0, 1, 5); m.draw({ k, gl, pl, sg: lod ? new Signs(4096) : sheet, lod, tier }); let n = 0;
      for (const q of [k, gl, pl]) { if (!q.n) continue; const g = q.build(); n += g.index!.count / 3; assert.ok((g.attributes.position.array as Float32Array).every(Number.isFinite), `${id} ${lod} has broken points`); } assert.ok(n > 0 && n < MOST[lod] && n <= last, `${id} ${lod}: ${n} triangles`); last = n; } }
    assert.equal(sheet.missed, 0);
  }
  for (const s of SPOTS) assert.ok(MODELS[s.id], s.id);
});
test('nothing stands on the road or hangs in the air', () => {
  for (const s of SPOTS) { assert.ok(!roadAt(s.x, s.z, 0.6), `${s.id} on the road`); if (s.y > SEA_Y) assert.ok(Math.abs(s.y - Math.max(heightAt(s.x, s.z), deck(s.x, s.z))) < 0.2, `${s.id} at ${s.x}, ${s.z}`); }
  const trees = SPOTS.filter(s => /^(phi lao|dừa) \d/.test(s.id)); for (const t of trees) { const rest = Math.min(...SPOTS.filter(s => s !== t).flatMap(colliders).map(c => (c.t === 'c' ? Math.hypot(t.x - c.x, t.z - c.z) - c.r : 9))); assert.ok(rest > 0.3, `tree ${t.x}, ${t.z}`); assert.ok(heightAt(t.x, t.z) > SEA_Y + 1); }
});
test('the promenade is free from end to end, and its steps lead down to the sand', () => {
  for (let z = PROM.z0; z < PROM.z0 + PROM.n * 8; z += 0.5) assert.ok(gap(1497.1, z) > 0.4, `closed at ${z}`); // past the name of the beach
  for (const i of STEPS) { const z = PROM.z0 + 4 + i * 8; for (let x = 1497; x < 1504; x += 0.25) { assert.ok(gap(x, z) > 0.4, `steps ${i} at ${x}`); const a = Math.max(deck(x, z), heightAt(x, z)), b = Math.max(deck(x + 0.25, z), heightAt(x + 0.25, z)); assert.ok(Math.abs(a - b) < 0.3, `a drop of ${a - b} at ${x}`); } }
  assert.ok(PROM_Y > heightAt(PROM.x, 210));
});
test('people and motorbikes have room', () => {
  for (const b of beachBikes) assert.ok(gap(b.x, b.z) > 0.3, `bike ${b.x}, ${b.z}`);
  assert.ok(COAST.length > 10); for (const { who, ring } of COAST) { for (const e of who) if (!e.on) assert.ok(gap(e.x, e.z) > 0.28, `${e.does} ${e.role} at ${e.x}, ${e.z}: ${gap(e.x, e.z).toFixed(2)}`); if (ring) for (let a = 0; a < 6.3; a += 0.2) assert.ok(gap(ring[0] + Math.cos(a) * ring[2], ring[1] + Math.sin(a) * ring[2]) > 0.4); }
});
