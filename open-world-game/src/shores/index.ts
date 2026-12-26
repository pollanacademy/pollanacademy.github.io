/** Three places by the sea: Anchovy Harbour, Red Dune Beach and Yellow Beak Light. Each is one library put up square by square, as in hamlets/. */
import { Library } from '../city/library.ts';
import type { Spot } from '../city/library.ts';
import type { Collider } from '../core/collide.ts';
import { Group, Mesh, type Material } from 'three';
import { lampsAt } from '../env/lights.ts';
import { addFloor } from '../island/deck.ts';
import { SQUARE, ready, wild } from '../island/plan.ts';
import { claim, mouth, register } from '../island/squares.ts';
import { ALL } from './all.ts';
import { beamMesh } from './beam.ts';
import { P as LIGHT, TOWER, tower } from './light.ts';
import { Kit } from '../world/kit.ts';

const key = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE);
for (const { plot: p, mouths } of ALL) {
  const id = p.d.id; ready(id); wild(id); p.claims.forEach(claim); for (const [u, v, half] of mouths) { const q = p.at(u, v); mouth(q.x, q.z, half); } lampsAt(id, 'coast', p.lamps);
  for (const f of p.pads) { const c = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => p.at(f.u + a * f.hu, f.v + b * f.hv)), xs = c.map(q => q.x), zs = c.map(q => q.z), one = { ...f }; addFloor({ x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) }, (x, z) => p.only(one, x, z)); }
  for (const f of p.floors) addFloor(f, f.f);
  let lib: Library | undefined; const at = new Map<number, { spots: Spot[]; solid: Collider[] }>(), cell = (k: number) => { let c = at.get(k); if (!c) at.set(k, c = { spots: [], solid: [] }); return c; };
  for (const s of p.spots) { const c = cell(key(s.x, s.z)); c.spots.push(s); c.solid.push(...p.colliders(s)); } for (const b of p.bars) cell(key(b.x, b.z)).solid.push(b);
  register({
    id: 'shore ' + id, radius: { low: 240, medium: 340, high: 480, ultra: 600 }, has: q => at.has(q.i * 1000 + q.j),
    async start(h) { const l = lib = new Library(); await l.build(h.ctx, h, h.tier, p.fit(h.tier), p.spots.length + 8, 'shore ' + id); if (lib !== l) return l.dispose(); h.root.add(l.group); },
    make(q) { const c = at.get(q.i * 1000 + q.j); if (!c) return null; const b = lib!, on = b.add(c.spots); return { colliders: c.solid, dispose: () => b.remove(on) }; },
    update(eye) { lib?.update(eye); }, stop() { lib?.dispose(); lib = undefined; },
  });
}
/** Seen from far over the sea: the beam at night, and by day a plain tower where the library does not reach. */
{ let g: Group | undefined, far: Mesh | undefined, near = 0; const q = LIGHT.at(TOWER.u, TOWER.v); register({
  id: 'lighthouse', radius: 0, always: true, has: () => false, make: () => null,
  start(h) { const k = new Kit(() => 0, 0.45, 1); k.lean = k.far = true; tower(k, 2); far = new Mesh(k.build(), h.built); far.position.set(q.x, LIGHT.d.y, q.z); far.updateMatrixWorld(); far.matrixAutoUpdate = false; near = [170, 270, 400][h.tier]; g = new Group(); g.add(far, beamMesh(h.ctx, q.x, LIGHT.d.y + TOWER.lamp, q.z)); h.root.add(g); },
  update(eye) { if (far) far.visible = Math.hypot(eye.x - q.x, eye.z - q.z) > near; },
  stop() { g?.removeFromParent(); far?.geometry.dispose(); g?.children.forEach(o => { if (o !== far) { (o as Mesh).geometry.dispose(); ((o as Mesh).material as Material).dispose(); } }); g = far = undefined; },
}); }
