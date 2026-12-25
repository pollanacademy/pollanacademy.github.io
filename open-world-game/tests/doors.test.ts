/** Doors that swing about the upright axis, and the one that slides out and turns up. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Mover } from '../src/people/motion.ts';
import { COUNT, shapeOf } from '../src/people/rig.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { Model, shape, WIDE } from '../src/vehicles/model.ts';
import type { Motion } from '../src/people/types.ts';
import type { V3, VehicleId } from '../src/vehicles/types.ts';

// the lettering is drawn on a canvas, which node does not have
const pen: unknown = new Proxy(function () {}, { get: (_, k) => (k === 'width' ? 10 : k === Symbol.toPrimitive ? () => 0 : pen), apply: () => pen, set: () => true });
Object.assign(globalThis, { Path2D: class { constructor() { return pen as object; } }, document: { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pen }) } });
const load = (id: VehicleId) => { const b = BUILD[id]!, made = b.make(0.45); return { b, made, m: new Model(shape(made), b.wheels, b.radius, false) }; };
const step = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

test('a car without a swing of its own turns its doors as ever', () => {
  let n = 0; for (const id of Object.keys(BUILD) as VehicleId[]) {
    const { made, m } = load(id); (made.doors ?? []).forEach((d, i) => { if (d.swing) return; n++; for (const o of [0, 0.3, 0.8, WIDE, 0]) { m.door(i, o); const g = m.doors[i].g; assert.deepEqual([g.rotation.x, g.rotation.y, g.rotation.z, ...g.position.toArray()], [0, d.sign * o, 0, ...d.at], id); } });
  } assert.ok(n >= 8, `${n} doors looked at`);
});

/** Every other corner of the left door, opened by 0..1, in vehicle space. */
const corners = (m: Model) => { const d = m.doors[1].g, P: THREE.Vector3[] = []; for (const o of d.children as THREE.Mesh[]) { const a = o.geometry.getAttribute('position'); for (let i = 0; i < a.count; i += 2) P.push(new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i))); } return (o: number) => { m.door(1, o * WIDE); m.root.updateMatrixWorld(true); return P.map(p => p.clone().applyMatrix4(d.matrixWorld)); }; };

test('the Jesko door clears the road, the body and whoever gets in', () => {
  const { b, made, m } = load('jesko'), at = corners(m), G = 0.02, reach = new Map<number, number>(), key = (y: number, z: number) => Math.round(y / G) * 1000 + Math.round((z + 3) / G);
  const g = made.body.build(), P = g.getAttribute('position'), I = g.index!, q = [0, 1, 2].map(() => new THREE.Vector3()), p = new THREE.Vector3(); // how far out the body reaches on the left, by height and length
  for (let i = 0; i < I.count; i += 3) { q.forEach((v, k) => v.fromBufferAttribute(P, I.getX(i + k))); const n = Math.max(1, Math.ceil(Math.max(q[0].distanceTo(q[1]), q[1].distanceTo(q[2]), q[2].distanceTo(q[0])) / G * 1.5)); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { p.set(0, 0, 0).addScaledVector(q[0], u / n).addScaledVector(q[1], v / n).addScaledVector(q[2], (n - u - v) / n); const k = key(p.y, p.z); reach.set(k, Math.max(reach.get(k) ?? -9, -p.x)); } }
  const inside = (o: number) => Math.max(...at(o).map(c => (reach.get(key(c.y, c.z)) ?? -9) + c.x));
  let last = inside(0); for (let o = 0.05; o <= 1.001; o += 0.05) { assert.ok(Math.min(...at(o).map(c => c.y)) > 0.2, `road at ${o}`); const d = inside(o); assert.ok(d < 0.012 || d < last + 0.002, `body at ${o}: ${d}`); last = d; } assert.ok(last < 0.012);
  const mv = new Mover(shapeOf('a'), new Float32Array(COUNT * 16)), still = new THREE.Matrix4(), s = made.steer!; let near = 9;
  for (let i = 0; i <= 84; i++) { const t = i / 100, door = at(step(t, 0, 0.22) - step(t, 0.76, 0.95)); mv.update(1 / 60, { speed: 0, side: 0, air: null, helmet: false, hold: null, seat: { kind: 'car', seat: b.seat, t, steer: 0, axisAt: s.at as V3, axis: s.axis as V3, speed: 0 } } as Motion, still); for (const j of mv.pos) for (const c of door) near = Math.min(near, j.distanceTo(c)); }
  assert.ok(near > 0.15, `a person came within ${near.toFixed(3)} m of the door`);
});
