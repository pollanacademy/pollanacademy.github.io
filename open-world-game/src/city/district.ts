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
import { City, FOOT, lotColliders, mixed, type Lot } from './index.ts';
import { openStreet, seller, type Seller } from '../life/sellers.ts';
import type { FirmId } from '../life/couriers.ts';
import { FIRMS, type Goods } from './firms.ts';
import { cartsAt, dishesAt } from './towers.ts';
import type { Ware } from '../life/talk.ts';
import { furnishing, type Street } from './furnish.ts';
import { gabling } from './gables.ts';
import { beyond, CITY, cityDeck, FLOOR, MOUTHS, under } from './grid.ts';
import { ground, inCity } from './ground.ts';
import { breather, Library, type Spot } from './library.ts';
import { assigning, models, pieces, rowColliders, type House, type Row } from './rows.ts';
import { facadeMaterial } from './facade.ts';
import { build as raise, SIGHTS, solids as sightSolids, type Built, type Sight } from './sights.ts';
import { BRANDS, build, place as solidOf, sheet, type Brand, type Shop } from './brands.ts';
import { BIG, KINDS, SMALL } from './lots.ts';
import { unfold } from './squeeze.ts';
import { lampsAt } from '../env/lights.ts';
import { Lamps } from './street.ts';
import { THINGS } from './things.ts';
import { QUARTERS } from '../quarters/all.ts';

export const lots: readonly Lot[] = unfold(BIG).map(([x, z, rot, k], i) => ({ x, y: FLOOR, z, rot, kind: KINDS[k], seed: i + 1 }));
const houses: readonly House[] = unfold(SMALL).map(([x, z, rot, w], i) => ({ x, y: FLOOR, z, rot, w: w / 10, seed: i * 3 + 1 }));
/** The same houses, buildings and street furniture stand in the quarters round the city; who lives there is settled in their own plan. */
const round = { houses: QUARTERS.flatMap(q => q.houses), rows: QUARTERS.flatMap(q => q.rows), lots: QUARTERS.flatMap(q => q.lots), things: QUARTERS.flatMap(q => q.things) };
/** Painted side walls, and who lives in which house; worked out once. */
const drain = async <T>(g: Generator<void, T>): Promise<T> => { const breathe = breather(); for (;;) { const r = g.next(); if (r.done) return r.value; await breathe(); } };
const sides = async () => { const open = new Set<number>(), walls = await drain(gabling(houses, lots, open)); return { open, walls }; }; let walls: ReturnType<typeof sides> | undefined, rows = new Map<House, Row>();
const key = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE);
function sorted<T extends { x: number; z: number }>(l: readonly T[]): Map<number, T[]> { const m = new Map<number, T[]>(); for (const o of l) { const k = key(o.x, o.z), q = m.get(k); if (q) q.push(o); else m.set(k, [o]); } return m; }
/** Shop blocks near the avenue that are shops everybody knows (brands.ts): the first in line from the town is met first. */
export const known = lots.filter(l => l.kind === 'shop block').sort((a, b) => Math.hypot(a.x - 910, a.z - 24) - Math.hypot(b.x - 910, b.z - 24)).slice(0, BRANDS.length).map((l, i) => ({ ...l, brand: BRANDS[i % BRANDS.length] }));
/** Famous places (sights.ts), each in the place of one building. */
export const famous = (Object.keys(SIGHTS) as Sight[]).map(sight => ({ ...lots.find(l => l.seed === SIGHTS[sight].seed)!, sight }));
const famousAt = sorted(famous); let sightSet: { signs: THREE.MeshStandardMaterial; walls: THREE.MeshStandardMaterial; host: Host; made: Map<Sight, Built> } | undefined;
/** One sheet of signs for the shops and the places. */
let board: { mat: THREE.MeshStandardMaterial; users: number } | undefined;
const takeBoard = (h: Host) => { if (!board) { const map = sheet(h.tier ? 2048 : 1024); board = { mat: new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .1, roughness: .6 }), users: 0 }; } board.users++; return board.mat; }, dropBoard = () => { if (board && !--board.users) { board.mat.map?.dispose(); board.mat.dispose(); board = undefined; } };
const taken = new Set([...known, ...famous].map(l => l.seed)), knownAt = sorted(known); let brandSet: { signs: THREE.MeshStandardMaterial; host: Host; made: Map<Brand, Shop> } | undefined;
const bigAt = sorted([...lots.filter(l => !taken.has(l.seed)), ...round.lots]), smallAt = sorted([...houses, ...round.houses]), thingsAt = sorted(round.things), here = (sq: Square) => sq.i * 1000 + sq.j;

/** A courier behind the parked scooters of the service, waiting for an order. */
const waiting = (p: Spot): Seller => ({ ...seller(p.x, p.z, p.rot, .1, -1.35), role: 'courier', firm: p.id.slice(9) as FirmId, sells: undefined });
/** The dishes there are words for. */
const CALLS: Record<string, Ware> = { 'bánh mì': 'banhmi', 'hủ tiếu': 'noodles' };
/** Who sells before a door whose middle is `x` along the front: at the end of the cart, looking at the street. */
const hawker = (o: { x: number; z: number; rot: number; seed: number }, x: number, goods: Goods, dish = '', s = 1) => { const e = seller(o.x, o.z, o.rot, x - .1 * s, .34, goods === 'fruit' ? 'fruit' : CALLS[dish], .35); return { ...e, n: 200 + Math.round(o.seed * 7 + x) }; };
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
  ready('city', 'core', 'benThanh', 'cathedral', 'postOffice', 'opera', 'cityHall', 'palace', 'bitexco', 'landmark81'); dip(under); cover((x, z) => under(x, z) > .1);
  shelter((x, y, z) => { const e = -beyond(x, z); return y > 25 || e < 0 ? 1 : 1 - .55 * Math.min(1, e / 30); });
  claim({ x: (CITY.x0 + CITY.x1) / 2, z: (CITY.z0 + CITY.z1) / 2, hx: (CITY.x1 - CITY.x0) / 2, hz: (CITY.z1 - CITY.z0) / 2 });
  for (const m of MOUTHS) mouth(m.x, m.z, m.half, m.to);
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
    async start(h) { const c = city = new City(), t = light(h), list = mixed(lots, t); looks = new Map(lots.map((l, i) => [l, list[i]])); mixed(round.lots, t).forEach((l, i) => looks.set(round.lots[i], l)); await c.build(h.ctx, h, t, (lots.length + round.lots.length) * 2, undefined, h.tier); if (city !== c) return c.dispose(); h.root.add(c.group); },
    make(sq) { const l = bigAt.get(here(sq)); if (!l) return null; const c = city!, on = c.add(l.map(o => looks.get(o)!)), tall = l.some(o => o.kind === 'landmark'), close = openStreet(l.filter(o => o.kind === 'shop block' || o.kind === 'chung cư').flatMap(o => cartsAt(o.kind, looks.get(o)!.look ?? 0, FOOT[o.kind].w).map((x, i) => hawker(o, x, 'cart', dishesAt(o.kind, looks.get(o)!.look ?? 0)[i])))); if (tall) near = true; return { colliders: lotColliders(l), dispose: () => { close(); c.remove(on); if (tall) near = false; } }; },
    update(eye) { city!.update(eye); }, stop() { city?.dispose(); city = undefined; },
  });
  register({
    id: 'city brands', radius: { low: 260, medium: 380, high: 560, ultra: 760 }, has: sq => knownAt.has(here(sq)),
    start(h) { brandSet = { signs: takeBoard(h), host: h, made: new Map() }; },
    make(sq) {
      const l = knownAt.get(here(sq)); if (!l) return null; const s = brandSet!, group = new THREE.Group();
      for (const o of l) { let g = s.made.get(o.brand); if (!g) s.made.set(o.brand, g = build(o.brand, light(s.host) ? 1 : .5)); const at = new THREE.Group(); at.position.set(o.x, o.y!, o.z); at.rotation.y = o.rot; const body = new THREE.Mesh(g.body, s.host.built), signs = new THREE.Mesh(g.signs, s.signs); body.castShadow = body.receiveShadow = signs.receiveShadow = true; at.add(body, signs, new THREE.Mesh(g.glass, s.host.glass)); group.add(at); }
      return { group, colliders: l.flatMap(o => solidOf(o, o.brand)) };
    },
    stop() { const s = brandSet; brandSet = undefined; if (s) dropBoard(); s?.made.forEach(g => { g.body.dispose(); g.signs.dispose(); g.glass.dispose(); }); },
  });
  register({
    id: 'city sights', radius: { low: 560, medium: 800, high: 1200, ultra: 1600 }, has: sq => famousAt.has(here(sq)),
    start(h) { sightSet = { signs: takeBoard(h), walls: facadeMaterial(light(h)), host: h, made: new Map() }; },
    make(sq) {
      const l = famousAt.get(here(sq)); if (!l) return null; const s = sightSet!, group = new THREE.Group();
      for (const o of l) { let g = s.made.get(o.sight); if (!g) s.made.set(o.sight, g = raise(o.sight, light(s.host) ? 1 : .5)); const at = new THREE.Group(); at.position.set(o.x, o.y!, o.z); at.rotation.y = o.rot; const body = new THREE.Mesh(g.body, s.host.built); body.castShadow = body.receiveShadow = true; at.add(body); if (g.signs) at.add(new THREE.Mesh(g.signs, s.signs)); if (g.walls) { const w = new THREE.Mesh(g.walls, s.walls); w.castShadow = w.receiveShadow = true; at.add(w); } group.add(at); }
      return { group, colliders: l.flatMap(o => sightSolids(o, o.sight)) };
    },
    stop() { const s = sightSet; sightSet = undefined; if (s) dropBoard(); s?.walls.dispose(); s?.made.forEach(g => { g.body.dispose(); g.signs?.dispose(); g.walls?.dispose(); }); },
  });
  register({
    id: 'city landmark', radius: 1, always: true, make: () => null,
    start(h) { const l = lots.find(o => o.kind === 'landmark')!; far = new THREE.Mesh(distant(), h.built); far.name = 'city landmark'; far.position.set(l.x, l.y!, l.z); far.rotation.y = l.rot; far.updateMatrixWorld(true); far.matrixAutoUpdate = false; h.root.add(far); },
    update() { far!.visible = !near; }, stop() { far?.removeFromParent(); far?.geometry.dispose(); far = undefined; near = false; },
  });
  register({
    id: 'city houses', radius: { low: 260, medium: 380, high: 560, ultra: 760 }, has: sq => smallAt.has(here(sq)),
    async start(h) { const t = light(h), q = quarter = t ? new Library() : borrow(h), done = pool?.done; const { open } = await (walls ??= sides()), list = await drain(assigning(houses, t, open)); if (quarter !== q) return; rows = new Map([...houses.map((o, i) => [o, list[i]] as const), ...round.houses.map((o, i) => [o, round.rows[i]] as const)]); tier = t; if (!t) return done; await q.build(h.ctx, h, tier, models(tier), 2400, 'city houses', [1536, 2048, 2560][tier], 7, [.16, .45, .8][tier]); if (quarter !== q) return q.dispose(); for (const m of q.group.children) if (m.name.endsWith('plant')) m.castShadow = t > 1; h.root.add(q.group); },
    make(sq) { const l = smallAt.get(here(sq)); if (!l) return null; const q = quarter!, on = q.add(l.flatMap(o => pieces(o, rows.get(o)!, tier))); const close = openStreet(l.filter(o => { const f = FIRMS[rows.get(o)!.firm]; return f && (f.goods === 'cart' || f.goods === 'fruit' || f.goods === 'buckets'); }).map(o => hawker(o, 0, FIRMS[rows.get(o)!.firm].goods, FIRMS[rows.get(o)!.firm].id, o.w / 4))); return { colliders: l.flatMap(o => rowColliders(o, rows.get(o)!)), dispose: () => { close(); q.remove(on); } }; },
    update(eye) { quarter!.update(eye); }, stop() { giveBack(quarter); quarter = undefined; },
  });
  register({
    id: 'city street', radius: { low: 170, medium: 260, high: 380, ultra: 480 }, has: sq => inCity(sq.x0, sq.z0, sq.x1, sq.z1) || thingsAt.has(here(sq)),
    async start(h) {
      const t = things = light(h) ? new Library() : borrow(h), done = pool?.done, s: Street = await drain(furnishing(lots)), side = (await (walls ??= sides())).walls; if (things !== t) return;
      lampsAt('city', 'street', s.spots.filter(p => p.id === 'lamp')); lampsAt('city poles', 'pole', s.spots.filter(p => p.id === 'pole')); spotsAt = sorted([...s.spots, ...side, ...round.things]); solidAt = sorted(s.solid); if (light(h)) { await t.build(h.ctx, h, h.tier, THINGS, 900, 'city street'); if (things !== t) return t.dispose(); } else { await done; if (things !== t) return; }
      lamps = new Lamps(h.ctx.uniforms.uTime, s.posts); if (light(h)) h.root.add(t.group); h.root.add(lamps.mesh);
    },
    make(sq) { const l = spotsAt.get(here(sq)), c = solidAt.get(here(sq)); if (!l && !c) return null; const t = things!, on = t.add(l ?? []), close = openStreet((l ?? []).filter(p => p.id.startsWith('delivery ')).map(waiting)); return { colliders: c, dispose: () => { close(); t.remove(on); } }; },
    update(eye) { if (things !== quarter) things!.update(eye); lamps!.mesh.visible = beyond(eye.x, eye.z) < 220; }, stop() { giveBack(things); lamps?.dispose(); things = lamps = undefined; },
  });
}
