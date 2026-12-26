// Airport, stadium and race track: whole and light, nothing on a road or in the way, one can drive in and walk about.
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
(globalThis as { location?: unknown }).location = { search: '', hostname: '' };
const { Kit } = await import('../src/world/kit.ts'), { Plants } = await import('../src/world/plants.ts'), { Signs } = await import('../src/town/signs.ts'), { heightAt } = await import('../src/core/ground.ts'), { ROADS, roadAt } = await import('../src/island/plan.ts');
const { AIRPORT, airportBikes } = await import('../src/venues/airport.ts'), { AIRPORT_MODELS } = await import('../src/venues/airportpieces.ts'), { STADIUM, stadiumBikes } = await import('../src/venues/stadium.ts'), { STADIUM_MODELS } = await import('../src/venues/stadiumpieces.ts'), { LINE, TRACK, WAY, beside, toLine, trackBikes } = await import('../src/venues/circuit.ts'), { CIRCUIT_MODELS } = await import('../src/venues/circuitpieces.ts'), { VENUES } = await import('../src/venues/people.ts');
const ALL = [[AIRPORT, AIRPORT_MODELS], [STADIUM, STADIUM_MODELS], [TRACK, CIRCUIT_MODELS]] as const, solid = ALL.flatMap(([s]) => s.all()), floor = (x: number, z: number) => Math.max(heightAt(x, z), ...ALL.map(([s]) => s.floor(x, z)));
const gap = (x: number, z: number, y = floor(x, z)) => Math.min(99, ...solid.map(c => { if (c.t !== 'c' && c.t !== 'b' || (c.top ?? 99) < y + 0.1) return 99; if (Math.abs(c.x - x) > 60 || Math.abs(c.z - z) > 60) return 99; if (c.t === 'c') return Math.hypot(x - c.x, z - c.z) - c.r; const s = Math.sin(c.rot ?? 0), k = Math.cos(c.rot ?? 0), dx = x - c.x, dz = z - c.z, u = Math.abs(dx * k - dz * s) - c.hx, v = Math.abs(dx * s + dz * k) - c.hz; return Math.hypot(Math.max(0, u), Math.max(0, v)) + Math.min(0, Math.max(u, v)); }));
const none = (list: string[]) => assert.deepEqual(list.slice(0, 12), [], `${list.length} in all`);

test('every thing is drawn whole and lighter with the distance; all signs find room', () => {
  for (const [s, models] of ALL) for (const tier of [0, 2]) { const sheet = new Signs(tier ? 2048 : 1024, 6);
    for (const [id, m] of Object.entries(models)) { let last = 1e9; for (const lod of [0, 1, 2] as const) { const d = [0.45, 0.8, 1][tier], K = () => new Kit(() => 0, lod === 2 ? 0.45 : lod ? Math.min(0.8, d) : d), k = K(), gl = K(), pl = new Plants(() => 0, 1, 5); m.draw({ k, gl, pl, sg: lod ? new Signs(4096) : sheet, lod, tier }); let n = 0; for (const q of [k, gl, pl]) { if (!q.n) continue; const g = q.build(); n += g.index!.count / 3; assert.ok((g.attributes.position.array as Float32Array).every(Number.isFinite), `${id} ${lod} has broken points`); } assert.ok(n > 0 && n < [16000, 6500, 1700][lod] && n <= last, `${id} ${lod}: ${n} triangles`); last = n; } }
    assert.equal(sheet.missed, 0); for (const p of s.spots) assert.ok(models[p.id], p.id); }
});
test('nothing stands on a road, in the air or in the ground', () => {
  const bad: string[] = []; for (const [s] of ALL) { for (const p of s.spots) { if (s.colliders(p).length && roadAt(p.x, p.z, 0.5)) bad.push(`${p.id} on the road at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); if (!p.id.startsWith('khán đài') && Math.abs(p.y - floor(p.x, p.z)) > 0.25 && s.colliders(p).length) bad.push(`${p.id} ${(p.y - floor(p.x, p.z)).toFixed(2)} high at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); } } none(bad);
});
test('people and motorbikes have room', () => {
  const bad: string[] = []; for (const { who, ring } of VENUES) { for (const e of who) { const g = gap(e.x, e.z); if (g < 0.27) bad.push(`${e.does} ${e.role} ${e.x.toFixed(1)}, ${e.z.toFixed(1)}: ${g.toFixed(2)}`); } if (ring) for (let a = 0; a < 6.3; a += 0.3) if (gap(ring[0] + Math.cos(a) * ring[2], ring[1] + Math.sin(a) * ring[2]) < 0.35) bad.push(`ring ${ring}`); }
  for (const b of [...airportBikes, ...stadiumBikes, ...trackBikes]) if (gap(b.x, b.z) < 0.3) bad.push(`bike ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`); none(bad);
});
type P = readonly [number, number]; const lead = (s: typeof AIRPORT, l: readonly P[], r: number, bad: string[], drop = 0.25) => { for (let j = 0; j + 1 < l.length; j++) { const a = s.at(...l[j]), b = s.at(...l[j + 1]), n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25); let y = floor(a.x, a.z); for (let i = 0; i <= n; i++) { const x = a.x + ((b.x - a.x) * i) / n, z = a.z + ((b.z - a.z) * i) / n, g = gap(x, z), h = floor(x, z); if (g < r) { bad.push(`${s.l.id} closed at leg ${j}, ${(l[j][0] + ((l[j + 1][0] - l[j][0]) * i) / n).toFixed(1)}, ${(l[j][1] + ((l[j + 1][1] - l[j][1]) * i) / n).toFixed(1)}: ${g.toFixed(2)}`); break; } if (Math.abs(h - y) > drop) { bad.push(`${s.l.id} a step of ${(h - y).toFixed(2)} at leg ${j}`); break; } y = h; } } };
const end = (id: string, s: typeof AIRPORT): P => { const r = ROADS.find(o => o.id === id)!, a = -s.l.angle * Math.PI / 180, dx = r.x[r.n - 1] - s.l.x, dz = r.z[r.n - 1] - s.l.z; return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)]; };
test('one drives in from the road, and walks on to the hall, the pitch and the stands', () => {
  const bad: string[] = [], a = end('airport', AIRPORT); lead(AIRPORT, [a, [150, -84], [60, -82], [-40, -82]], 1, bad); lead(AIRPORT, [[12.5, -70], [12.5, -50], [-32.5, -50], [-32.5, -70]], 0.36, bad);
  const s = end('stadium', STADIUM); lead(STADIUM, [s, [-47.5, 2], [-47.5, 38]], 1.1, bad); lead(STADIUM, [[-47.5, 2], [-35, 2], [-35, 8], [-30, 8], [-25, 4], [8, 0]], 0.36, bad); lead(STADIUM, [[-35, 2], [-35.6, -13.6], [-37.4, -16], [-37.6, -26], [-36, -30.5], [8, -30.5]], 0.36, bad);
  lead(TRACK, [[172, WAY.v], [150, WAY.v], [128, WAY.v]], 1.1, bad); lead(TRACK, [[142.5, WAY.v], [142.5, -95]], 1.1, bad); none(bad);
});
test('the race track is free all round, joins up and bends as a kart can', () => {
  const bad: string[] = []; LINE.forEach((p, i) => { for (const d of [-5.6, -3, 0, 3, 5.6]) { const [u, v] = beside(i, d), q = TRACK.at(u, v), karts = i > 14 && i < 28; if (!karts && gap(q.x, q.z) < 1) bad.push(`${i} ${d}: ${gap(q.x, q.z).toFixed(2)}`); } const n = LINE[(i + 1) % LINE.length]; if (Math.hypot(n.u - p.u, n.v - p.v) > 4.1) bad.push(`a hole at ${i}`); if (Math.abs(p.bend) > 1 / 10) bad.push(`too tight at ${i}: ${(1 / p.bend).toFixed(1)}`); });
  for (const s of TRACK.spots) if (/dừa|cột|rào|chốt|biển|mũi|quầy|cánh/.test(s.id)) { const u = s.x - TRACK.l.x, v = s.z - TRACK.l.z; if (toLine(u, v) < 7) bad.push(`${s.id} on the track`); } none(bad);
});
