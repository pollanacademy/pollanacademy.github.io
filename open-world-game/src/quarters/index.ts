/** Puts the quarters round the city on the island: their ground and their own things. Houses, big buildings and street furniture stand in the batches of the city, see city/district.ts. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { Library, breather, type Model, type Spot } from '../city/library.ts';
import { lampsAt } from '../env/lights.ts';
import { addFloor } from '../island/deck.ts';
import { SQUARE, ready } from '../island/plan.ts';
import { claim, dip, mouth, register, type Square } from '../island/squares.ts';
import { openStreet } from '../life/sellers.ts';
import { Kit } from '../world/kit.ts';
import { QUARTERS } from './all.ts';
import { TILE, ground, type Tint } from './ground.ts';
import { roadOf } from './grid.ts';
import { MODELS, sells } from './models.ts';
import type { Quarter } from './quarter.ts';
import { along } from '../island/plan.ts';

const at = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE), here = (s: Square) => s.i * 1000 + s.j;
const TINTS: Record<string, Tint> = { homesW: { walk: 0xc4b196, yard: 0xaea795, lane: 0xc9c4b4 }, homesS: { walk: 0xbdb3a2, yard: 0xa9a598, lane: 0xc2bdae }, docks: { walk: 0xb9b5aa, yard: 0xaeaba1, lane: 0xc0bdb2 }, homesN: { walk: 0xc9bfae, yard: 0xb9b5a9, lane: 0xc9c4b4 } };
function open(q: Quarter) {
  const { g } = q, { l } = g, id = l.id, tint = TINTS[id]; ready(id, ...(id === 'docks' ? ['port'] : []));
  for (const m of g.mouths) mouth(m.x, m.z, m.half, m.to); addFloor(g.box, g.deck); dip(g.under);
  for (const p of g.parts) { if ('road' in p) { const r = roadOf(p.road); for (let s = p.s0; s < p.s1; s += 24) { const a = along(r, Math.min(p.s1, s + 12)); claim({ x: a.x, z: a.z, hx: 13, hz: p.reach + 1, angle: Math.atan2(a.dz, a.dx) * 180 / Math.PI }); } } else holed(p, g.holes).forEach(([a, b, c, d]) => claim({ ...g.out((a + c) / 2, (b + d) / 2), hx: (c - a) / 2 + 0.6, hz: (d - b) / 2 + 0.6, angle: l.angle })); }
  for (const [a, b, c, d] of g.piers) claim({ ...g.out((a + c) / 2, (b + d) / 2), hx: (c - a) / 2 + 0.6, hz: (d - b) / 2 + 0.6, angle: l.angle });
  // the ground, one batch, one piece for every 64 m of its own frame
  const tiles = new Map<number, [number, number, number][]>(); let batch: THREE.BatchedMesh | undefined, n = 0; for (let u = g.own.u0; u < g.own.u1; u += TILE) for (let v = g.own.v0; v < g.own.v1; v += TILE) { const p = g.out(u + TILE / 2, v + TILE / 2), k = at(p.x, p.z), t = tiles.get(k); if (t) t.push([u, v, n++]); else tiles.set(k, [[u, v, n++]]); }
  const laid = new Map<number, number>(); let room = { v: 0, i: 0 };
  register({
    id: `${id} ground`, radius: { low: 330, medium: 460, high: 640, ultra: 800 }, has: s => tiles.has(here(s)),
    start(h) { room = { v: 60000, i: 90000 }; const B = batch = new THREE.BatchedMesh(n, room.v, room.i, h.built); B.name = `${id} ground`; B.receiveShadow = true; B.sortObjects = false; h.root.add(B); },
    *make(s) {
      const t = tiles.get(here(s)); if (!t) return null; const B = batch!, on: number[] = [];
      for (const [u, v, i] of t) { let j = laid.get(i); if (j === undefined) { const k = new Kit(() => 0, 1, 1 + i); yield* ground(k, g, tint, u, v); if (!k.n) continue; yield; if (B !== batch) return null; const G = k.build(), a = G.attributes.position.count, b = G.index!.count; if (B.unusedVertexCount < a || B.unusedIndexCount < b) { room = { v: room.v + Math.max(a, 30000), i: room.i + Math.max(b, 45000) }; B.setGeometrySize(room.v, room.i); } j = B.addInstance(B.addGeometry(G)); B.setMatrixAt(j, new THREE.Matrix4()); G.dispose(); laid.set(i, j); } B.setVisibleAt(j, true); on.push(j); }
      return { dispose: () => { if (B === batch) for (const j of on) B.setVisibleAt(j, false); } };
    },
    stop() { batch?.removeFromParent(); batch?.dispose(); batch = undefined; laid.clear(); },
  });
  // what only this quarter has
  const spots = new Map<number, Spot[]>(), solid = new Map<number, Collider[]>(), file = <T>(m: Map<number, T[]>, x: number, z: number, o: T) => { const k = at(x, z), e = m.get(k); if (e) e.push(o); else m.set(k, [o]); }; for (const s of q.spots) file(spots, s.x, s.z, s);
  const models: Record<string, Model> = {}; for (const s of q.spots) { if (!MODELS[s.id]) throw new Error(`no model ${s.id}`); models[s.id] ??= MODELS[s.id]; } let lib: Library | undefined;
  for (const c of q.solid) if (c.t === 'c' || c.t === 'b') file(solid, c.x, c.z, c);
  lampsAt(`${id} poles`, 'pole', [...q.things.filter(o => o.id === 'pole'), ...q.spots.filter(o => o.id === 'cột')]); lampsAt(id, 'street', q.things.filter(o => o.id === 'lamp'));
  register({
    id: `${id} things`, radius: { low: 240, medium: 340, high: 480, ultra: 600 }, has: s => spots.has(here(s)) || solid.has(here(s)),
    async start(h) { if (!q.spots.length) return; const b = lib = new Library(); if (id === 'homesW') b.far = [0.32, 0.56, 1][h.tier]; /* the market is full */ await b.build(h.ctx, h, h.tier, models, q.spots.length + 8, id, h.tier ? 2048 : 1024, 6, h.tier ? 1 : 0.4); if (lib !== b) return b.dispose(); h.root.add(b.group); await breather()(); },
    make(s) { const l = spots.get(here(s)) ?? [], c = solid.get(here(s)) ?? []; if (!l.length && !c.length) return null; const b = lib, on = b?.add(l) ?? [], close = openStreet(l.flatMap(sells)); return { colliders: [...c, ...l.flatMap(q.colliders)], dispose: () => { close(); b?.remove(on); } }; },
    update(eye) { lib?.update(eye); }, stop() { lib?.dispose(); lib = undefined; },
  });
}
/** A rectangle without the lawns in it, as a few rectangles. */
function holed(p: { u0: number; v0: number; u1: number; v1: number }, holes: readonly (readonly [number, number, number, number])[]): [number, number, number, number][] {
  let o: [number, number, number, number][] = [[p.u0, p.v0, p.u1, p.v1]]; for (const [a, b, c, d] of holes) o = o.flatMap(([u0, v0, u1, v1]) => { if (a >= u1 || c <= u0 || b >= v1 || d <= v0) return [[u0, v0, u1, v1]]; const l = Math.max(a, u0), r = Math.min(c, u1), t = Math.max(b, v0), e = Math.min(d, v1); return ([[u0, v0, u1, t], [u0, e, u1, v1], [u0, t, l, e], [r, t, u1, e]] as [number, number, number, number][]).filter(q => q[2] - q[0] > 0.2 && q[3] - q[1] > 0.2); }); return o;
}
for (const q of QUARTERS) open(q);
