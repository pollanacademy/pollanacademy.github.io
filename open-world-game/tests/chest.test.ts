/** The cloth on everybody's chest hangs flat, children play this game: no corner in the side view and no swell beside the armpit, whatever he does. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { DEFAULT_LOOK, Human } from '../src/people/human.ts';
import { J, S, side } from '../src/people/rig.ts';
import { Z } from '../src/people/skin.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import type { Look, Motion } from '../src/people/types.ts';

const pen: unknown = new Proxy(function () {}, { get: (_, k) => (k === 'width' ? 10 : k === Symbol.toPrimitive ? () => 0 : pen), apply: () => pen, set: () => true });
Object.assign(globalThis, { Path2D: class { constructor() { return pen as object; } }, document: { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => pen }) } });
const STILL: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null };
function riding(): Motion { const b = BUILD.vario160!, st = b.make(0.45).steer!; return { ...STILL, helmet: true, seat: { kind: 'bike', seat: b.seat, t: 1, steer: 0, axisAt: st.at, axis: st.axis, speed: 6 } }; }
const G = 0.004, NX = 141, NY = 151, X0 = -0.28, Y0 = -0.35;
const ARM = [0, 1].flatMap(s => [S.arm, S.elb, S.fore, S.twist, S.hand].map(k => side(s as 0 | 1, k)));
/** How far the top reaches forward, seen from the front, in the space of the chest. `sleeve` counts the arms as well. */
function front(h: Human, sleeve: boolean): Float32Array {
  const o = h as unknown as { frame: THREE.Skeleton; body: THREE.SkinnedMesh; mover: { pos: THREE.Vector3[]; rot: THREE.Quaternion[] } }, g = o.body.geometry, B = o.frame.boneMatrices as Float32Array, a = g.attributes, P = a.position.array, SI = a.skinIndex.array, SW = a.skinWeight.array, SU = a.aSurf.array, C = o.mover.pos[J.chest], q = o.mover.rot[J.chest].clone().invert(), n = P.length / 3, V = new Float32Array(n * 3), use = new Uint8Array(n), v = new THREE.Vector3(), out = new Float32Array(NX * NY).fill(-9);
  for (let i = 0; i < n; i++) {
    if (SU[i * 4] !== Z.top && SU[i * 4] !== Z.rib) continue; let arm = 0; v.set(0, 0, 0);
    for (let k = 0; k < 4; k++) { const s = SW[i * 4 + k] / 255, j = SI[i * 4 + k], b = j * 16, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (!s) continue; if (ARM.includes(j)) arm += s; v.x += s * (B[b] * x + B[b + 4] * y + B[b + 8] * z + B[b + 12]); v.y += s * (B[b + 1] * x + B[b + 5] * y + B[b + 9] * z + B[b + 13]); v.z += s * (B[b + 2] * x + B[b + 6] * y + B[b + 10] * z + B[b + 14]); }
    use[i] = sleeve || arm < 0.5 ? 1 : 0; v.sub(C).applyQuaternion(q); V[i * 3] = (v.x - X0) / G; V[i * 3 + 1] = (v.y - Y0) / G; V[i * 3 + 2] = -v.z;
  }
  const I = g.index!.array; for (let t = 0; t < I.length; t += 3) {
    const [A, D, E] = [I[t], I[t + 1], I[t + 2]]; if (!use[A] || !use[D] || !use[E]) continue; const [ax, ay, dx, dy, ex, ey] = [V[A * 3], V[A * 3 + 1], V[D * 3], V[D * 3 + 1], V[E * 3], V[E * 3 + 1]], r = (dx - ax) * (ey - ay) - (ex - ax) * (dy - ay); if (Math.abs(r) < 1e-9) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(ay, dy, ey))); y <= Math.min(NY - 1, Math.max(ay, dy, ey)); y++) for (let x = Math.max(0, Math.ceil(Math.min(ax, dx, ex))); x <= Math.min(NX - 1, Math.max(ax, dx, ex)); x++) { const u = ((x - ax) * (ey - ay) - (ex - ax) * (y - ay)) / r, w = ((dx - ax) * (y - ay) - (x - ax) * (dy - ay)) / r; if (u < -1e-6 || w < -1e-6 || u + w > 1 + 1e-6) continue; const d = V[A * 3 + 2] * (1 - u - w) + V[D * 3 + 2] * u + V[E * 3 + 2] * w; if (d > out[y * NX + x]) out[y * NX + x] = d; }
  }
  return out;
}
const TOP = 0.135, LOW = -0.20; // from under the collarbone to the belly, seen from the joint of the chest
/** The furthest the front stands out from a straight line, collarbone to belly, and how sharply it turns, over the given column. Metres and radians. */
function profile(D: Float32Array, x: number): { out: number; bend: number; line: number[] } {
  const c = Math.round((x - X0) / G), at = (y: number) => { const j = Math.round((y - Y0) / G); let s = 0, n = 0; for (const i of [-1, 0, 1]) { const d = D[j * NX + c + i]; if (d > -1) { s += d; n++; } } return n ? s / n : NaN; };
  let hi = TOP; while (Number.isNaN(at(hi)) && hi > 0.04) hi -= G; const a = at(hi), b = at(LOW), line: number[] = []; let out = -9, bend = 0; for (let y = hi; y >= LOW; y -= 0.02) { const d = at(y); line.push(+(d * 100).toFixed(1)); out = Math.max(out, d - mix(b, a, (y - LOW) / (hi - LOW))); }
  for (let y = hi - 0.04; y >= LOW + 0.04; y -= 0.01) bend = Math.max(bend, Math.atan((at(y) - at(y + 0.04)) / 0.04) - Math.atan((at(y - 0.04) - at(y)) / 0.04)); return { out, bend, line };
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Between chest and sleeve at the height of the armpit: how far the side of the chest stands in front of the sleeve, and how deep the groove between them is. */
function pit(D: Float32Array, y: number, top: number /* where the sleeve is highest, by the width of the shoulders */): { step: number; groove: number; line: number[] } {
  const j = Math.round((y - Y0) / G); let step = -9, groove = 0; const line: number[] = []; for (const sg of [-1, 1]) { const at = (x: number) => D[j * NX + Math.round((sg * x - X0) / G)]; let sleeve = -9; for (let x = top; x <= 0.23; x += G) sleeve = Math.max(sleeve, at(x)); for (let x = 0.10; x <= 0.17; x += G) step = Math.max(step, Math.min(at(x), 1) - sleeve);
    for (let x = 0.08; x <= 0.20; x += G) { let l = -9, r = -9; for (let k = 0.012; k <= 0.032; k += G) { l = Math.max(l, at(x - k)); r = Math.max(r, at(x + k)); } groove = Math.max(groove, Math.min(l, r) - at(x)); } if (sg > 0) for (let x = 0.06; x <= 0.23; x += 0.01) line.push(+(at(x) * 100).toFixed(1)); } return { step, groove, line };
}
/** Beside the armpit, whatever the arm does: how far the cloth comes forward of the middle of the chest at the same height, and how far the arm has pushed it since standing. */
function swell(D: Float32Array, rest: Float32Array, wide: number): { out: number; push: number } {
  let out = -9, push = -9; for (let y = 0.03; y <= 0.13; y += G) { const j = Math.round((y - Y0) / G) * NX, mid = D[j + Math.round((0.04 - X0) / G)]; for (const s of [-1, 1]) for (let x = 0.08 * wide; x <= 0.14 * wide; x += G) { const i = j + Math.round((s * x - X0) / G); if (D[i] < -1) continue; out = Math.max(out, D[i] - mid); if (rest[i] > mid - 0.08 /* else one looks through a gap at the back */) push = Math.max(push, D[i] - rest[i]); } } return { out, push };
}
const POSES: [string, (i: number) => Motion, number[]][] = [['stands', () => STILL, [60]], ['walks', () => ({ ...STILL, speed: 1.6 }), [90, 105, 120, 135]], ['runs', () => ({ ...STILL, speed: 5.2 }), [90, 98, 106, 114]], ['rides', (m => () => m)(riding()), [60]]];
const TOPS: Partial<Look>[] = [{ top: 'tee' }, { top: 'office' }, { top: 'shirt' }, { top: 'polo' }, { top: 'hoodie' }], show = !!process.env.SHOW;
for (const who of [{}, { age: 'old', girth: 0.6, face: 2 }, { age: 'child' }, { build: 'b' }, { build: 'b', age: 'teen' }, { build: 'b', age: 'child' }] as Partial<Look>[]) test(`flat chest: ${who.build ?? 'a'} ${who.age ?? 'adult'}`, () => {
  const small = who.age === 'child' || who.build === 'b';
  for (const t of who.build === 'b' ? [...TOPS, { top: 'aodai' }, { top: 'baba' }, { top: 'sunjacket' }] as Partial<Look>[] : TOPS) for (const [name, m, at] of POSES) { if (who.age && t.top !== 'tee' && t.top !== 'office') continue; if (who.age === 'child' && name === 'rides') continue;
    const h = new Human({ ...DEFAULT_LOOK, build: 'a', bottom: 'jeans', hair: 'short', bag: 'none', ...who, ...t }, 1); let k = 0, q = 0; for (; q < 60; q++) h.update(1 / 60, STILL); const rest = front(h, false); for (const n of at) { for (; k < n; k++) h.update(1 / 60, m(k)); const body = front(h, false), all = front(h, true), tag = `${who.build ?? 'a'} ${who.age ?? 'adult'} ${t.top} ${name} ${n}`;
      for (const x of small ? [0, 0.047, 0.094] /* as far out on narrower shoulders */ : [0, 0.06, 0.12]) { const r = profile(body, x); if (show) console.log(tag, x, 'out', (r.out * 1000).toFixed(0), 'bend', (r.bend * 57.3).toFixed(0), n === at[0] ? r.line.join(' ') : ''); else { assert.ok(r.out < 0.015, `${tag}: ${(r.out * 1000).toFixed(0)} mm out at x ${x}`); assert.ok(r.bend < 0.35, `${tag}: a corner of ${(r.bend * 57.3).toFixed(0)} degrees at x ${x}`); } }
      const w = swell(body, rest, small ? (who.age === 'child' ? 0.78 : 0.70) : 1); if (show) console.log(tag, 'swell', (w.out * 1000).toFixed(0), 'push', (w.push * 1000).toFixed(0)); else { assert.ok(w.out < 0.006, `${tag}: a swell of ${(w.out * 1000).toFixed(0)} mm beside the armpit`); assert.ok(w.push < 0.03, `${tag}: the arm pushes the cloth ${(w.push * 1000).toFixed(0)} mm forward`); }
      if (name !== 'rides') for (const y of [0.05, 0.08, 0.10, 0.12]) { const r = pit(all, y, who.build === 'b' && who.age !== 'child' ? 0.135 : 0.17); if (show) console.log(tag, 'pit', y, 'step', (r.step * 1000).toFixed(0), 'groove', (r.groove * 1000).toFixed(0), n === at[0] ? r.line.join(' ') : ''); else if (name === 'stands' && y > 0.06) { assert.ok(r.step < 0.014, `${tag}: the chest stands ${(r.step * 1000).toFixed(0)} mm before the sleeve`); if (y > 0.11) assert.ok(r.groove < 0.014, `${tag}: a groove of ${(r.groove * 1000).toFixed(0)} mm at the armpit`); } } } h.dispose(); }
});
test('no skin shines through a head of hair, unless it is clipped short', () => {
  for (const build of ['a', 'b'] as const) for (const hair of ['short', 'curtain', 'curly', 'long', 'bob', 'ponytail', 'braid', 'bun'] as const) for (const d of [1, 0.45, 0.25]) {
    const h = new Human({ ...DEFAULT_LOOK, build, hair, hat: 'none' }, d); let bare = 0;
    h.root.traverse(o => { const s = (o as THREE.Mesh).geometry?.attributes.aSurf; if (s) for (let i = 0; i < s.count; i++) if (s.array[i * 4] === Z.hair && s.array[i * 4 + 3] > 0.997 * 255) bare++; }); h.dispose(); assert.equal(bare, 0, `${build} ${hair} ${d}`);
  }
});
