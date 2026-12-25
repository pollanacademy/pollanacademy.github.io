import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Kit } from '../src/world/kit.ts';
import { Signs } from '../src/town/signs.ts';
import { FOOT, lotColliders, raise, type CityKind, type Lot } from '../src/city/index.ts';
import { plan } from '../src/city/layout.ts';
import { BIG, KINDS as ORDER, SMALL } from '../src/city/lots.ts';
import { squeeze } from '../src/city/squeeze.ts';
import { beyond, kerb } from '../src/city/grid.ts';
import { CYCLE, HALF, signal, trafficPost, busStop } from '../src/city/street.ts';

const KINDS = Object.keys(FOOT) as CityKind[], LIMIT: Record<CityKind, [number, number, number]> = { office: [2e4, 5000, 700], 'chung cư': [9e4, 12000, 2200], 'shop block': [8e4, 4000, 1200], mall: [2e4, 4000, 900], hotel: [2e4, 3000, 500], 'khu tập thể': [8e4, 5000, 2000] };
test('every building stands on its plot, has no broken points and stays within its budget at each distance', () => {
  for (const kind of KINDS) for (const seed of [0, 1, 2]) for (const v of [0, 1, 2] as const) {
    const s = raise(kind, seed, v, 1, .5, new Signs(4096)), { w, d } = FOOT[kind], n = (s.w.ni + s.k.ni + s.f.ni) / 3 + s.pl.tris; assert.ok(n > 60 && n < LIMIT[kind][v], `${kind} ${seed} version ${v}: ${Math.round(n)} triangles`);
    for (const k of [s.w, s.k, s.f] as Kit[]) { if (!k.n) continue; const g = k.build(), p = g.attributes.position.array; for (let i = 0; i < p.length; i++) assert.ok(Number.isFinite(p[i]), `${kind} ${seed} ${v}`); const b = g.boundingBox!; assert.ok(b.min.x > -w / 2 - .7 && b.max.x < w / 2 + .7 && b.min.z > -d - .9 && b.max.z < 3.4 && b.min.y > -.3, `${kind} ${seed} ${v}: ${JSON.stringify(b)}`); }
  }
});
test('near, middle and far version are the same size, so nothing jumps', () => {
  for (const kind of KINDS) { const top = ([0, 1, 2] as const).map(v => { const s = raise(kind, 1, v, 1, .3, new Signs(4096)); const b = s.w.build().boundingBox!; return [b.min.x, b.max.x, b.max.y, b.min.z, b.max.z]; }); for (const t of top) t.forEach((e, i) => assert.ok(Math.abs(e - top[0][i]) < .3, `${kind}: ${top.join(' | ')}`)); }
});
type Rect = { x: number; z: number; rot: number; w: number; d: number };
const corners = (o: Rect) => { const s = Math.sin(o.rot), c = Math.cos(o.rot); return [[-.5, 0], [.5, 0], [.5, -1], [-.5, -1]].map(([u, v]) => [o.x + u * o.w * c + v * o.d * s, o.z - u * o.w * s + v * o.d * c]); };
/** How deep two rectangles reach into each other; below 0 when apart. */
const overlap = (a: number[][], b: number[][]) => { let m = 1e9; for (const p of [a, b]) for (let i = 0; i < 2; i++) { let nx = p[i + 1][1] - p[i][1], nz = p[i][0] - p[i + 1][0]; const l = Math.hypot(nx, nz); nx /= l; nz /= l; const A = a.map(q => q[0] * nx + q[1] * nz), B = b.map(q => q[0] * nx + q[1] * nz); m = Math.min(m, Math.max(...A) - Math.min(...B), Math.max(...B) - Math.min(...A)); } return m; };
test('the city has all kinds of buildings, none stands in another or on a street, and lots.ts is up to date', () => {
  const { lots, houses } = plan(); for (const k of KINDS) assert.ok(lots.some(l => l.kind === k), k); assert.ok(lots.length > 90 && houses.length > 500, `${lots.length} ${houses.length}`);
  assert.equal(squeeze(lots.map(l => [l.x, l.z, l.rot, ORDER.indexOf(l.kind)])), BIG); assert.equal(squeeze(houses.map(h => [h.x, h.z, h.rot, h.w * 10])), SMALL);
  const B = [...lots.map(l => ({ ...l, ...FOOT[l.kind] })), ...houses.map(h => ({ ...h, d: 12 }))].map(corners); B.forEach((b, i) => { for (const [x, z] of b) { assert.ok(kerb(x, z) < -3.2, `${i}: ${x} ${z} kerb ${kerb(x, z)}`); assert.ok(beyond(x, z) < 0); } for (let j = 0; j < i; j++) if (Math.abs(b[0][0] - B[j][0][0]) < 120) assert.ok(overlap(b, B[j]) < .06, `${i} in ${j}`); });
  for (const c of lotColliders(lots)) assert.ok(Number.isFinite(c.x + c.z) && (c.t === 'c' || c.hx > 0 && c.hz > 0));
});
test('the two streets of a crossing never have green together', () => {
  for (let t = 0; t < CYCLE * 2; t += .25) { const a = signal(t, 0, .3), b = signal(t, 1, .3); assert.ok(a.lamp === 'red' || b.lamp === 'red', `${t}`); assert.ok(a.left > 0 && a.left <= CYCLE - 24); } assert.equal(signal(0, 0).lamp, 'green'); assert.equal(signal(HALF + .1, 0).lamp, 'red');
});
test('post and bus stop build', () => { const k = new Kit(() => 0, 1, 1), g = new Kit(() => 0, 1, 2); trafficPost(k); assert.ok(k.ni / 3 < 5000, `${k.ni / 3}`); const n = k.ni; busStop(k, g, new Signs(2048), 'Hoa Phượng', '01 · 05 · 19'); assert.ok((k.ni - n) / 3 < 4000 && g.ni > 0); });
