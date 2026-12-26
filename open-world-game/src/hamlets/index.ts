/** Four places inland, one after the other: the Lantern Village, Snowflake Town, the Ice Cream Factory and the Scout Camp. Each is one library put up square by square, as on the coast. */
import { Library } from '../city/library.ts';
import type { Spot } from '../city/library.ts';
import type { Collider } from '../core/collide.ts';
import { lampsAt } from '../env/lights.ts';
import { addFloor } from '../island/deck.ts';
import { SQUARE, ready, wild } from '../island/plan.ts';
import { claim, mouth, register } from '../island/squares.ts';
import { ALL } from './all.ts';

const key = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE);
for (const { ids, plot: p, mouths } of ALL) {
  ready(...ids); wild(p.d.id); p.claims.forEach(claim); for (const [u, v, half] of mouths) { const q = p.at(u, v); mouth(q.x, q.z, half); } lampsAt(p.d.id, 'lantern', p.lamps);
  for (const f of p.pads) { const c = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => p.at(f.u + a * f.hu, f.v + b * f.hv)), xs = c.map(q => q.x), zs = c.map(q => q.z), one = { ...f }; addFloor({ x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) }, (x, z) => p.only(one, x, z)); }
  let lib: Library | undefined; const at = new Map<number, { spots: Spot[]; solid: Collider[] }>(), cell = (k: number) => { let c = at.get(k); if (!c) at.set(k, c = { spots: [], solid: [] }); return c; };
  for (const s of p.spots) { const c = cell(key(s.x, s.z)); c.spots.push(s); c.solid.push(...p.colliders(s)); } for (const b of p.bars) cell(key(b.x, b.z)).solid.push(b);
  register({
    id: 'hamlet ' + p.d.id, radius: { low: 240, medium: 340, high: 480, ultra: 600 }, has: q => at.has(q.i * 1000 + q.j),
    async start(h) { const l = lib = new Library(); await l.build(h.ctx, h, h.tier, p.fit(h.tier), p.spots.length + 8, 'hamlet ' + p.d.id); if (lib !== l) return l.dispose(); h.root.add(l.group); },
    make(q) { const c = at.get(q.i * 1000 + q.j); if (!c) return null; const b = lib!, on = b.add(c.spots); return { colliders: c.solid, dispose: () => b.remove(on) }; },
    update(eye) { lib?.update(eye); }, stop() { lib?.dispose(); lib = undefined; },
  });
}
