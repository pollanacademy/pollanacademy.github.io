/** Puts Pollan City on the island: its ground, big buildings, town houses and streets come and go with the squares. Only with ?island=city until it is finished. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { ISLAND } from '../core/config.ts';
import { nameOf } from '../core/quality.ts';
import { TOUCH } from '../core/device.ts';
import { addFloor } from '../island/deck.ts';
import { ready, SQUARE } from '../island/plan.ts';
import { claim, cover, dip, mouth, register, shelter, type Host, type Square } from '../island/squares.ts';
import { Kit } from '../world/kit.ts';
import { distant } from './beacon.ts';
import { City, lotColliders, mixed, type Lot } from './index.ts';
import { furnishing, type Street } from './furnish.ts';
import { gabling } from './gables.ts';
import { beyond, CITY, cityDeck, FLOOR, MOUTHS, under } from './grid.ts';
import { ground, inCity } from './ground.ts';
import { breather, Library, type Spot } from './library.ts';
import { assigning, models, pieces, rowColliders, type House, type Row } from './rows.ts';
import { BIG, KINDS, SMALL } from './lots.ts';
import { unfold } from './squeeze.ts';
import { Lamps } from './street.ts';
import { THINGS } from './things.ts';

export const lots: readonly Lot[] = unfold(BIG).map(([x, z, rot, k], i) => ({ x, y: FLOOR, z, rot, kind: KINDS[k], seed: i + 1 }));
const houses: readonly House[] = unfold(SMALL).map(([x, z, rot, w], i) => ({ x, y: FLOOR, z, rot, w: w / 10, seed: i * 3 + 1 }));
/** Painted side walls, and who lives in which house; worked out once. */
const drain = async <T>(g: Generator<void, T>): Promise<T> => { const breathe = breather(); for (;;) { const r = g.next(); if (r.done) return r.value; await breathe(); } };
const sides = async () => { const open = new Set<number>(), walls = await drain(gabling(houses, lots, open)); return { open, walls }; }; let walls: ReturnType<typeof sides> | undefined, rows = new Map<House, Row>();
const key = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE);
function sorted<T extends { x: number; z: number }>(l: readonly T[]): Map<number, T[]> { const m = new Map<number, T[]>(); for (const o of l) { const k = key(o.x, o.z), q = m.get(k); if (q) q.push(o); else m.set(k, [o]); } return m; }
const bigAt = sorted(lots), smallAt = sorted(houses), here = (sq: Square) => sq.i * 1000 + sq.j;

let looks = new Map<Lot, Lot>(), city: City | undefined, quarter: Library | undefined, things: Library | undefined, lamps: Lamps | undefined, spotsAt = new Map<number, Spot[]>(), solidAt = new Map<number, Collider[]>();
/** What the ground of the whole city takes; tests/city.district.test.ts counts it again. */
export const SQUARES = 72, CORNERS = 134163, INDEX = 201303;
/** The tall tower from far away, while the city itself is not built. */
let far: THREE.Mesh | undefined, near = false;
/** Phones have one set of batches for the houses and the street: four draw calls less. */
let pool: { lib: Library; users: number; done: Promise<void> } | undefined;
/** Every phone gets the light library: small sheets of signs, one set of batches. */
const light = (h: Host) => h.tier && (TOUCH || nameOf(h.ctx.quality) === 'phone') ? 0 : h.tier;
function borrow(h: Host): Library { const p = pool ??= { lib: new Library(), users: 0, done: Promise.resolve() }; if (!p.users++) p.lib.far = h.tier ? .8 : .62, p.done = p.lib.build(h.ctx, h, 0, { ...models(0), ...THINGS }, 2800, 'city', 1024, 12, id => id in THINGS ? 1 : .16).then(() => { if (p.users) h.root.add(p.lib.group); else p.lib.dispose(); }); return p.lib; }
function giveBack(l: Library | undefined) { if (!l || l !== pool?.lib) return l?.dispose(); if (!--pool.users) { pool = undefined; l.dispose(); } }
let tier = 0, floor: THREE.BatchedMesh | undefined; const laid = new Map<number, number>();

if (ISLAND.parts.includes('city')) {
  ready('city', 'core'); dip(under); cover((x, z) => under(x, z) > .1);
  shelter((x, y, z) => { const e = -beyond(x, z); return y > 25 || e < 0 ? 1 : 1 - .55 * Math.min(1, e / 30); });
  claim({ x: (CITY.x0 + CITY.x1) / 2, z: (CITY.z0 + CITY.z1) / 2, hx: (CITY.x1 - CITY.x0) / 2, hz: (CITY.z1 - CITY.z0) / 2 });
  for (const m of MOUTHS) mouth(m.x, m.z, m.half);
  addFloor(CITY, cityDeck);
  register({
    id: 'city ground', radius: { low: 330, medium: 460, high: 640, ultra: 800 }, has: sq => inCity(sq.x0, sq.z0, sq.x1, sq.z1),
    start(h) { const B = floor = new THREE.BatchedMesh(SQUARES, CORNERS, INDEX, h.built); B.name = 'city ground'; B.receiveShadow = true; B.sortObjects = false; h.root.add(B); },
    // a square that was laid once stays in the batch, hidden, until the city goes
    *make(sq) {
      if (!inCity(sq.x0, sq.z0, sq.x1, sq.z1)) return null; const B = floor!, key = here(sq); let id = laid.get(key);
      if (id === undefined) { const k = new Kit(() => 0, 1, sq.seed); yield* ground(k, sq.x0, sq.z0, sq.x1, sq.z1); if (!k.n) return null; yield; if (B !== floor) return null; const g = k.build(); id = B.addInstance(B.addGeometry(g)); B.setMatrixAt(id, new THREE.Matrix4()); g.dispose(); laid.set(key, id); }
      const at = id; B.setVisibleAt(at, true); return { dispose: () => { if (B === floor) B.setVisibleAt(at, false); } };
    },
    stop() { floor?.removeFromParent(); floor?.dispose(); floor = undefined; laid.clear(); },
  });
  register({
    id: 'city towers', radius: { low: 520, medium: 760, high: 1100, ultra: 1500 }, has: sq => bigAt.has(here(sq)),
    async start(h) { const c = city = new City(), t = light(h), list = mixed(lots, t); looks = new Map(lots.map((l, i) => [l, list[i]])); await c.build(h.ctx, h, t, lots.length * 2, undefined, h.tier); if (city !== c) return c.dispose(); h.root.add(c.group); },
    make(sq) { const l = bigAt.get(here(sq)); if (!l) return null; const c = city!, on = c.add(l.map(o => looks.get(o)!)), tall = l.some(o => o.kind === 'landmark'); if (tall) near = true; return { colliders: lotColliders(l), dispose: () => { c.remove(on); if (tall) near = false; } }; },
    update(eye) { city!.update(eye); }, stop() { city?.dispose(); city = undefined; },
  });
  register({
    id: 'city landmark', radius: 1, always: true, make: () => null,
    start(h) { const l = lots.find(o => o.kind === 'landmark')!; far = new THREE.Mesh(distant(), h.built); far.name = 'city landmark'; far.position.set(l.x, l.y!, l.z); far.rotation.y = l.rot; far.updateMatrixWorld(true); far.matrixAutoUpdate = false; h.root.add(far); },
    update() { far!.visible = !near; }, stop() { far?.removeFromParent(); far?.geometry.dispose(); far = undefined; near = false; },
  });
  register({
    id: 'city houses', radius: { low: 260, medium: 380, high: 560, ultra: 760 }, has: sq => smallAt.has(here(sq)),
    async start(h) { const t = light(h), q = quarter = t ? new Library() : borrow(h), done = pool?.done; const { open } = await (walls ??= sides()), list = await drain(assigning(houses, t, open)); if (quarter !== q) return; rows = new Map(houses.map((o, i) => [o, list[i]])); tier = t; if (!t) return done; await q.build(h.ctx, h, tier, models(tier), 1500, 'city houses', [1536, 2048, 2560][tier], 7, [.16, .45, .8][tier]); if (quarter !== q) return q.dispose(); for (const m of q.group.children) if (m.name.endsWith('plant')) m.castShadow = t > 1; h.root.add(q.group); },
    make(sq) { const l = smallAt.get(here(sq)); if (!l) return null; const q = quarter!, on = q.add(l.flatMap(o => pieces(o, rows.get(o)!, tier))); return { colliders: l.flatMap(o => rowColliders(o, rows.get(o)!)), dispose: () => q.remove(on) }; },
    update(eye) { quarter!.update(eye); }, stop() { giveBack(quarter); quarter = undefined; },
  });
  register({
    id: 'city street', radius: { low: 170, medium: 260, high: 380, ultra: 480 }, has: sq => inCity(sq.x0, sq.z0, sq.x1, sq.z1),
    async start(h) {
      const t = things = light(h) ? new Library() : borrow(h), done = pool?.done, s: Street = await drain(furnishing(lots)), side = (await (walls ??= sides())).walls; if (things !== t) return;
      spotsAt = sorted([...s.spots, ...side]); solidAt = sorted(s.solid); if (light(h)) { await t.build(h.ctx, h, h.tier, THINGS, 900, 'city street'); if (things !== t) return t.dispose(); } else { await done; if (things !== t) return; }
      lamps = new Lamps(h.ctx.uniforms.uTime, s.posts); if (light(h)) h.root.add(t.group); h.root.add(lamps.mesh);
    },
    make(sq) { const l = spotsAt.get(here(sq)), c = solidAt.get(here(sq)); if (!l && !c) return null; const t = things!, on = t.add(l ?? []); return { colliders: c, dispose: () => t.remove(on) }; },
    update(eye) { if (things !== quarter) things!.update(eye); lamps!.mesh.visible = beyond(eye.x, eye.z) < 220; }, stop() { giveBack(things); lamps?.dispose(); things = lamps = undefined; },
  });
}
