// Lantern Village, Snowflake Town, the Ice Cream Factory and the Scout Camp: whole, light, off the roads, and with room for people and cars.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
(globalThis as { location?: unknown }).location = { search: '', hostname: '' };
const { Kit } = await import('../src/world/kit.ts'), { Plants } = await import('../src/world/plants.ts'), { Signs } = await import('../src/town/signs.ts'), { ALL } = await import('../src/hamlets/all.ts'), { roadAt, READY, settledAt } = await import('../src/island/plan.ts'), { heightAt } = await import('../src/core/ground.ts');
await import('../src/hamlets/index.ts'); type Plot = (typeof ALL)[number]['plot'];
const solids = (p: Plot) => [...p.spots.flatMap(p.colliders), ...p.bars];
const gap = (solid: ReturnType<typeof solids>, x: number, z: number) => Math.min(...solid.map(c => { if (c.t === 'c') return Math.hypot(x - c.x, z - c.z) - c.r; if (c.t !== 'b') return 1e9; const s = Math.sin(c.rot ?? 0), k = Math.cos(c.rot ?? 0), dx = x - c.x, dz = z - c.z, u = Math.abs(dx * k - dz * s) - c.hx, v = Math.abs(dx * s + dz * k) - c.hz; return Math.hypot(Math.max(0, u), Math.max(0, v)) + Math.min(0, Math.max(u, v)); }));

test('every thing is drawn whole, gets lighter with the distance, and every sign finds room', () => {
  for (const { plot: p } of ALL) for (const tier of [0, 1, 2]) {
    const sheet = new Signs([1024, 2048, 2048][tier], 7, !tier), det = [0.45, 0.8, 1][tier], T = new Map<string, number[]>(), fit = p.fit(tier);
    for (const [id, m] of Object.entries(p.models)) { const tris: number[] = []; for (const lod of [0, 1, 2] as const) { const K = () => { const k = new Kit(() => 0, lod === 2 ? 0.45 : lod ? Math.min(0.8, det) : det); k.lean = true; k.far = lod === 2; return k; }, k = K(), gl = K(), pl = new Plants(() => 0, 1, 5); m.draw({ k, gl, pl, sg: lod ? new Signs(4096) : sheet, lod, tier }); let n = 0; for (const q of [k, gl, pl]) { if (!q.n) continue; const g = q.build(); n += g.index!.count / 3; assert.ok((g.attributes.position.array as Float32Array).every(Number.isFinite), `${id} ${lod} has broken points`); } assert.ok(n > 0 && n <= (tris[lod - 1] ?? 25000), `${id} ${lod}: ${n} triangles`); tris.push(n); } T.set(id, tris); }
    assert.equal(sheet.missed, 0); // the busiest view, 100 degrees wide
    const most = Math.max(...p.spots.flatMap(e => [0, 1, 2, 3, 4, 5, 6, 7].map(w => p.spots.reduce((n, s) => { const X = s.x - e.x, Z = s.z - e.z, D = Math.hypot(X, Z), d = D / [0.62, 0.7, 1][tier]; if (D > 9 && X * Math.sin(w * Math.PI / 4) + Z * Math.cos(w * Math.PI / 4) < 0.64 * D) return n; const [a, b, c = 1e9] = fit[s.id].reach, l = d < a ? 0 : d < b ? 1 : d < c ? 2 : 3; return n + (T.get(s.id)![l] ?? 0); }, 0)))); assert.ok(most < [62.5e3, 125e3, 250e3][tier], `${p.d.id}: ${most} triangles on ${tier}`);
  }
});
test('nothing stands on a road, hangs in the air or leaves its ground', () => {
  for (const { ids, plot: p } of ALL) { for (const id of ids) assert.ok(READY.has(id), id); for (const s of p.spots) { if (s.id === 'ao sen' || s.id === 'cầu sen') continue; assert.ok(p.models[s.id], s.id); assert.equal(settledAt(s.x, s.z)?.id, p.d.id, `${s.id} at ${s.x}, ${s.z} is out of ${p.d.id}`); assert.ok(Math.abs(s.y - Math.max(heightAt(s.x, s.z), p.floor(s.x, s.z))) < 0.6, `${s.id} at ${s.x}, ${s.z}`); }
    for (const c of solids(p)) { const pts = c.t === 'c' ? [[c.x - c.r, c.z], [c.x + c.r, c.z], [c.x, c.z - c.r], [c.x, c.z + c.r]] : c.t === 'b' ? [-1, 0, 1].flatMap(a => [-1, 1].map(b => { const s = Math.sin(c.rot ?? 0), k = Math.cos(c.rot ?? 0), u = a * c.hx, v = b * c.hz; return [c.x + u * k + v * s, c.z - u * s + v * k]; })) : []; for (const [x, z] of pts) assert.ok(!roadAt(x, z, 0.3), `${p.d.id}: something on the road at ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
});
test('people stand clear of things, on the ground, and find room for their games', () => {
  for (const { plot: p } of ALL) { const solid = solids(p); assert.ok(p.groups.length > 9); for (const { who, ring } of p.groups) { for (const e of who) { assert.ok(!roadAt(e.x, e.z, 0.3)); if (!e.on) assert.ok(gap(solid, e.x, e.z) > 0.2, `${p.d.id}: ${e.does} ${e.role} at ${e.x.toFixed(1)}, ${e.z.toFixed(1)}: ${gap(solid, e.x, e.z).toFixed(2)}`); } if (ring) for (let a = 0; a < 6.3; a += 0.3) assert.ok(gap(solid, ring[0] + Math.cos(a) * ring[2], ring[1] + Math.sin(a) * ring[2]) > 0.35, `${p.d.id}: no room to play`); } }
});
test('one can walk in from the road, and drive where cars go', () => {
  const way = (id: string, room: number, ...pts: [number, number][]) => { const p = ALL.find(a => a.plot.d.id === id)!.plot, solid = solids(p), q = pts.map(([u, v]) => p.at(u, v)), up = (x: number, z: number) => Math.max(heightAt(x, z), p.floor(x, z)); for (let i = 1; i < q.length; i++) { const n = Math.ceil(Math.hypot(q[i].x - q[i - 1].x, q[i].z - q[i - 1].z) / 0.25); let last = NaN; for (let j = 0; j <= n; j++) { const x = q[i - 1].x + (q[i].x - q[i - 1].x) * j / n, z = q[i - 1].z + (q[i].z - q[i - 1].z) * j / n, y = up(x, z); assert.ok(gap(solid, x, z) > room, `${id}: closed between ${pts[i - 1]} and ${pts[i]}, ${gap(solid, x, z).toFixed(2)}`); assert.ok(!(Math.abs(y - last) > 0.3), `${id}: a step of ${y - last} between ${pts[i - 1]} and ${pts[i]}`); last = y; } } };
  way('lantern', 1.5, [-122, -55], [-48, -55]); way('lantern', 0.4, [-48, -55], [-34, -52], [-18, -55], [8, -55], [10, -53]); way('lantern', 0.4, [-38, -58], [-33.3, -69.5]); // the bridge, the workshop
  way('snowflake', 1.5, [55, -60], [55, -31]); way('snowflake', 0.4, [55, -31], [51, -22], [45, -23.4]); way('snowflake', 0.4, [51, -10], [54, -4], [59, -2]);
  way('works', 1.4, [122, 0], [92, 0], [78, -11]); way('works', 0.4, [92, 2], [76, 3], [71.6, 11], [65, 13.1]);
  way('scouts', 0.4, [0, 0], [-32, 2], [-38.6, 2]); way('scouts', 0.4, [-32, 3], [-24, 8], [-22.6, 17]); way('scouts', 0.4, [-36, -2], [-46, -10], [-54, 0.5], [-68.6, -0.8]);
});
