/** Puts Pollan City on the island: its ground, big buildings, town houses and streets come and go with the squares. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { addFloor } from '../island/deck.ts';
import { SQUARE } from '../island/plan.ts';
import { claim, mouth, register, type Host, type Square } from '../island/squares.ts';
import { plotColliders, Quarter, type Plot } from '../town/quarter.ts';
import { Kit } from '../world/kit.ts';
import { City, lotColliders, type Lot } from './index.ts';
import { furnishing, type Street } from './furnish.ts';
import { beyond, CITY, cityDeck, FLOOR, MOUTHS } from './grid.ts';
import { ground, inCity } from './ground.ts';
import { Library, type Spot } from './library.ts';
import { BIG, KINDS, SMALL } from './lots.ts';
import { unfold } from './squeeze.ts';
import { Lamps } from './street.ts';
import { THINGS } from './things.ts';

claim({ x: (CITY.x0 + CITY.x1) / 2, z: (CITY.z0 + CITY.z1) / 2, hx: (CITY.x1 - CITY.x0) / 2, hz: (CITY.z1 - CITY.z0) / 2 });
for (const m of MOUTHS) mouth(m.x, m.z, m.half);
addFloor(CITY, cityDeck);

export const lots: readonly Lot[] = unfold(BIG).map(([x, z, rot, k], i) => ({ x, y: FLOOR, z, rot, kind: KINDS[k], seed: i + 1 }));
const houses: readonly Plot[] = unfold(SMALL).map(([x, z, rot, w], i) => ({ x, y: FLOOR, z, rot, w: w / 10, kind: 'nhà ống', seed: i * 3 + 1, walk: 0 }));
const key = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE);
function sorted<T extends { x: number; z: number }>(l: readonly T[]): Map<number, T[]> { const m = new Map<number, T[]>(); for (const o of l) { const k = key(o.x, o.z), q = m.get(k); if (q) q.push(o); else m.set(k, [o]); } return m; }
const bigAt = sorted(lots), smallAt = sorted(houses), here = (sq: Square) => sq.i * 1000 + sq.j, pause = () => new Promise(r => setTimeout(r));

let city: City | undefined, quarter: Quarter | undefined, things: Library | undefined, lamps: Lamps | undefined, spotsAt = new Map<number, Spot[]>(), solidAt = new Map<number, Collider[]>();
register({
  id: 'city ground', radius: { low: 330, medium: 460, high: 640, ultra: 800 },
  // four squares make one piece, so that few are in view
  *make(sq) {
    if (sq.i & 1 || sq.j & 1 || !inCity(sq.x0, sq.z0, sq.x0 + 2 * SQUARE, sq.z0 + 2 * SQUARE) || !host) return null; const k = new Kit(() => 0, 1, sq.seed); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) yield* ground(k, sq.x0 + a * SQUARE, sq.z0 + b * SQUARE, sq.x0 + (a + 1) * SQUARE, sq.z0 + (b + 1) * SQUARE); if (!k.n) return null; yield;
    const m = new THREE.Mesh(k.build(), host.built); m.name = 'city ground'; m.receiveShadow = true; const group = new THREE.Group(); group.add(m); return { group, dispose: () => m.geometry.dispose() };
  },
  start(h) { host = h; }, stop() { host = undefined; },
});
let host: Host | undefined;
register({
  id: 'city towers', radius: { low: 520, medium: 760, high: 1100, ultra: 1500 },
  async start(h) { const c = city = new City(); await c.build(h.ctx, h, h.tier, lots.length); if (city !== c) return c.dispose(); h.root.add(c.group); },
  make(sq) { const l = bigAt.get(here(sq)); if (!l) return null; const c = city!, on = c.add(l); return { colliders: lotColliders(l), dispose: () => c.remove(on) }; },
  update(eye) { city!.update(eye); }, stop() { city?.dispose(); city = undefined; },
});
register({
  id: 'city houses', radius: { low: 260, medium: 380, high: 560, ultra: 760 },
  async start(h) { const q = quarter = new Quarter(); await q.build(h.ctx, h, h.tier, 512, [], true); if (quarter !== q) return q.dispose(); h.root.add(q.group); },
  make(sq) { const l = smallAt.get(here(sq)); if (!l) return null; const q = quarter!, on = q.add(l); return { colliders: plotColliders(l), dispose: () => q.remove(on) }; },
  update(eye) { quarter!.update(eye); }, stop() { quarter?.dispose(); quarter = undefined; },
});
register({
  id: 'city street', radius: { low: 170, medium: 260, high: 380, ultra: 480 },
  async start(h) {
    const t = things = new Library(), run = furnishing(lots); let s: Street; for (;;) { const r = run.next(); if (r.done) { s = r.value; break; } await pause(); } if (things !== t) return;
    spotsAt = sorted(s.spots); solidAt = sorted(s.solid); await t.build(h.ctx, h, h.tier, THINGS, 900, 'city street'); if (things !== t) return t.dispose();
    lamps = new Lamps(h.ctx.uniforms.uTime, s.posts.length * 8); lamps.set(s.posts); h.root.add(t.group, lamps.mesh);
  },
  make(sq) { const l = spotsAt.get(here(sq)), c = solidAt.get(here(sq)); if (!l && !c) return null; const t = things!, on = t.add(l ?? []); return { colliders: c, dispose: () => t.remove(on) }; },
  update(eye) { things!.update(eye); lamps!.mesh.visible = beyond(eye.x, eye.z) < 220; }, stop() { things?.dispose(); lamps?.dispose(); things = lamps = undefined; },
});
