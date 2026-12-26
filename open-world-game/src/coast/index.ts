/** The coast of the island, one place after the other: who is there, see open.ts. */
import { Library, type Model, type Spot } from '../city/library.ts';
import { addFloor } from '../island/deck.ts';
import { SQUARE, ready } from '../island/plan.ts';
import { claim, mouth, register } from '../island/squares.ts';
import { AREAS, PROM, SPOTS, YARD_AT, colliders, deck } from './beach.ts';
import { open } from './open.ts';
import { PIECES } from './pieces.ts';
import { TREES } from './trees.ts';

const key = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE);
/** One place: all it has in one library, put up and taken away square by square. */
function place(id: string, models: Record<string, Model>, spots: readonly Spot[]) {
  let lib: Library | undefined; const at = new Map<number, Spot[]>(); for (const s of spots) { const k = key(s.x, s.z), l = at.get(k); if (l) l.push(s); else at.set(k, [s]); }
  register({
    id: 'coast ' + id, radius: { low: 240, medium: 340, high: 480, ultra: 600 }, has: sq => at.has(sq.i * 1000 + sq.j),
    async start(h) { const l = lib = new Library(); await l.build(h.ctx, h, h.tier, models, spots.length + 8, 'coast ' + id); if (lib !== l) return l.dispose(); h.root.add(l.group); },
    make(sq) { const l = at.get(sq.i * 1000 + sq.j); if (!l) return null; const b = lib!, on = b.add(l); return { colliders: l.flatMap(colliders), dispose: () => b.remove(on) }; },
    update(eye) { lib?.update(eye); }, stop() { lib?.dispose(); lib = undefined; },
  });
}
if (open('beach')) {
  ready('beach'); AREAS.forEach(claim); mouth(1482.1, YARD_AT.z, 6.5); mouth(1483, 240, 7);
  addFloor({ x0: YARD_AT.x - YARD_AT.hx, z0: PROM.z0, x1: PROM.x + PROM.half + 0.8, z1: PROM.z0 + PROM.n * 8 }, deck);
  place('beach', { ...PIECES, ...TREES }, SPOTS);
}
