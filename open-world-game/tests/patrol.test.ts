import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { cargoOf, type Kind, lampsOf, PATROL, seatsOf, SIZE } from '../src/police/vehicles/index.ts';
import { PLATES } from '../src/police/vehicles/art.ts';
import { pieces } from '../src/police/vehicles/lite.ts';
import { BED } from '../src/police/vehicles/truck.ts';
import { shape } from '../src/vehicles/model.ts';

const DIR = new URL('../src/police/vehicles/', import.meta.url), read = (f: string | URL) => readFileSync(f, 'utf8'), KINDS: Kind[] = ['bike', 'car', 'truck'];
const made = Object.fromEntries(KINDS.map(k => { const s = shape(PATROL[k].make(.45)); return [k, { s, p: pieces(s, PATROL[k], lampsOf(k, .45), [0, 0]) }]; })) as Record<Kind, { s: ReturnType<typeof shape>; p: ReturnType<typeof pieces> }>;
const tri = (g: THREE.BufferGeometry) => g.index!.count / 3;

test('police vehicles are not for sale and carry no maker\'s name', () => {
  for (const f of ['../src/vehicles/catalog.ts', '../src/vehicles/garage.ts', '../src/ui/shop.ts']) assert.doesNotMatch(read(new URL(f, import.meta.url)), /police\/vehicles/);
  for (const f of readdirSync(DIR)) assert.doesNotMatch(read(new URL(f, DIR)), /toyota|land ?cruiser|\bhino\b|dutro|honda|yamaha|suzuki|isuzu|ford|hyundai|fortuner/i, f);
});
test('they are as big as SIZE says and stand on their wheels', () => {
  for (const k of KINDS) {
    const { s } = made[k], b = new THREE.Box3(), z = SIZE[k]; for (const g of [s.body, ...lampsOf(k, .45)]) { g.computeBoundingBox(); b.union(g.boundingBox!); }
    if (k !== 'bike') assert.ok(Math.max(b.max.x, -b.min.x) < z.half + .03 && b.max.x > z.half - .05, `${k} width ${b.max.x}`); assert.ok(Math.max(b.max.z, -b.min.z) <= z.long + .06, `${k} length ${b.min.z} ${b.max.z}`); assert.ok(-b.min.z <= z.nose + .03, `${k} nose ${b.min.z}`); if (k !== 'truck') assert.ok(Math.abs(b.max.y - z.high) < .28, `${k} height ${b.max.y}`);
    PATROL[k].wheels.forEach((w, i) => assert.ok(Math.abs(w[1] - PATROL[k].radius[i < PATROL[k].wheels.length / 2 ? 0 : 1]) < 1e-6));
  }
});
test('light enough for phones: three draws, few triangles', () => {
  const most = { bike: 12500, car: 20000, truck: 20000 }; for (const k of KINDS) { const { p } = made[k], n = tri(p.body) + tri(p.glass) + tri(p.foil) + (k === 'truck' ? cargoOf(.45).reduce((s, q) => s + q.build().index!.count / 3, 0) : 0); assert.ok(n <= most[k], `${k} ${n}`); assert.ok(tri(p.far) < n * .5, `${k} far ${tri(p.far)}`); }
});
test('every wheel, the bar, the stand and the tailgate are parts of their own', () => {
  const parts = (k: Kind) => { const a = made[k].p.body.attributes.aSurf, s = new Set<number>(); for (let i = 0; i < a.count; i++) s.add(Math.floor(a.getX(i) / 32)); return [...s].sort().join(); };
  assert.equal(parts('bike'), '0,1,2,5,6'); assert.equal(parts('car'), '0,1,2,3,4,5'); assert.equal(parts('truck'), '0,1,2,3,4,5,7');
});
test('foil lies on both front doors of the car and the lorry', () => { for (const k of ['car', 'truck'] as const) for (const i of [0, 1]) assert.ok(made[k].s.decals.some(d => d.door === i && tri(d.g) > 1), `${k} ${i}`); });
test('plates are written like all others', () => { for (const p of Object.values(PLATES)) assert.match(p.join(' '), /^64-[A-Z]\d \d{5}$/); });
test('four motorbikes, the cones and the barriers fit into the bed', () => {
  const box = (x: number, z: number, w: number, l: number) => [x - w, x + w, z - l, z + l], over = (a: number[], b: number[]) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3], bikes = BED.load.map(b => box(b.x, b.z, .2, .97)), all = [...bikes, ...BED.cones.map(([x, z]) => box(x, z, .17, .17)), ...BED.bars.map(z => box(0, z, .75, .035))];
  for (const b of bikes) assert.ok(b[0] > -BED.half && b[1] < BED.half && b[2] > BED.z[0] && b[3] < BED.z[1]); all.forEach((a, i) => all.slice(i + 1).forEach((b, j) => assert.ok(!over(a, b), `${i} ${i + 1 + j}`))); assert.equal(seatsOf('truck').length, 3); for (const s of seatsOf('truck')) assert.ok(s.hip[2] < BED.z[0]);
});
