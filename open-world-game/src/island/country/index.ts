/** Open country between the towns: farms at the roads, water in the fields, buffalo, straw and bridges. Import it once; it registers itself. */
import * as THREE from 'three';
import type { Collider } from '../../core/collide.ts';
import { Kit } from '../../world/kit.ts';
import { Plants } from '../../world/plants.ts';
import { addFloor } from '../deck.ts';
import { claim, register, type Host, type Square } from '../squares.ts';
import { buffalo } from './beast.ts';
import { LONG, WIDE, bridge, deckAt, slab } from './bridge.ts';
import { farm, thicket, farmFloor, farmSolids, strawStack, type Out } from './farm.ts';
import { COURT_WALLS, CULTURE, CULTURE_SOLIDS, DRAGON, FACE, lanePoint, cultureAt, cultureY, GATE, JARS, ORCHARD, PAGODA, TREES, bedAt, courtAt, courtY, orchardY } from './hamlet.ts';
import { cultureHouse, dragonPost, jars, pagoda, villageGate } from './sights.ts';
import { heightAt } from '../../core/ground.ts';
import { durian, fruitStand, rambutan } from './orchard.ts';
import { groundMaterial, groundOf, orchardGround } from './ground.ts';
import { YARD, farms, middle, spot, things, within, type Farm, type Thing } from './place.ts';
import { Signs } from '../../town/signs.ts';
import { coconut, ducks, lanePole, mango, nipa } from './village.ts';
import { TRADERS, ghe, motorSampan, peddler, tourBoat } from './boats.ts';
import { BOATS, CAFE, DECKS, MARKET, marketPoint, marketSolids, type BoatKind } from './chonoi.ts';
import { hammockCafe, landing } from './landing.ts';
import { SEA_Y } from '../../core/town.ts';
import { waterMaterial, waterOf } from './water.ts';

type Near = 0 | 1 | 2;
const LIST = ['built', 'plant', 'glass', 'sign'] as const; type Layer = (typeof LIST)[number];
/** What stands in the orchard; not in the table of data.ts. */
type Own = Omit<Thing, 'kind'> & { kind: 'durian' | 'rambutan' | 'stand' | 'landing' | 'cafe' | 'pagoda' | 'culture' | 'gate' | 'jars' | 'dragon' | 'thicket' | 'mango' | BoatKind; size?: number };
interface One { x: number; z: number; far: readonly [number, number]; geo: Record<Layer, number[]>; ids: Record<Layer, number>; lod: Near; /** rocks on the water */ afloat?: { m: THREE.Matrix4; t: number } }
const AFLOAT = /^(ghe|food|fruit|tour|sampan)/, ROCK = new THREE.Matrix4(), SWAY = new THREE.Euler();
/** Farms and things: four batches, whatever number of them stands. */
class Stock {
  private lib = new Map<string, Record<Layer, number[]>>(); private batch: Partial<Record<Layer, THREE.BatchedMesh>> = {}; private all = new Set<One>(); private tier = 0; private gone = false;
  async build(h: Host) {
    this.tier = h.tier; const zero = () => 0, det = [0.45, 0.8, 1][h.tier], dens = [0.16, 0.45, 0.8][h.tier], geo: Record<Layer, (THREE.BufferGeometry | null)[]> = { built: [], plant: [], glass: [], sign: [] }, names: string[] = [], sg = new Signs(h.tier ? 2048 : 1024), faces: [number, number][] = [];
    let until = performance.now() + 5; const rest = async () => { if (performance.now() < until) return; await new Promise(r => setTimeout(r)); until = performance.now() + 5; };
    const model = async (name: string, f: (o: Out) => Generator<void> | void) => {
      for (const near of [0, 1, 2] as const) {
        const K = (q: number) => { const k = new Kit(zero, near ? Math.min(det, 0.8) : det, q + names.length * 5); k.lean = true; k.far = near > 0; return k; }, o: Out = { k: K(3), f: K(4), gl: K(5), pl: new Plants(zero, near ? 0.12 : dens, 5 + names.length), sg: near ? new Signs(4096) : sg, near, phone: h.tier < 2 }, f0 = sg.faces, run = f(o);
        if (run) while (!run.next().done) { await rest(); if (this.gone) return; } if (!near) faces.push([f0, sg.faces]);
        geo.built.push(o.k.n + o.f.n ? o.k.join(o.f).build() : null); await rest(); const leaves = o.pl.n ? o.pl.build() : null; if (leaves && o.top) { const P = leaves.attributes.position.array; for (let i = 0; i < P.length; i++) P[i] += o.top[i % 3]; leaves.computeBoundingSphere(); } geo.plant.push(leaves); geo.glass.push(!near && o.gl.n ? o.gl.build() : null); await rest();
      }
      names.push(name);
    };
    for (const kind of ['tile', 'tin', 'tube', 'shop', 'leaf'] as const) for (let v = 0; v < (h.tier && kind !== 'leaf' ? 2 : 1); v++) await model(`${kind}${v}`, o => farm(o, kind, v));
    await model('thicket', thicket); await model('bridge', o => bridge(o.k, o.near)); await model('slab', o => slab(o.k, o.near)); await model('grazing', o => buffalo(o.k, o.near, true)); await model('standing', o => buffalo(o.k, o.near, false, 0x5a524b)); await model('stack', o => strawStack(o, 0, 0, 1)); await model('sampan', motorSampan); await model('nipa', nipa); await model('ducks', o => ducks(o.k, o.near)); await model('coconut', coconut); await model('mango', mango); await model('durian', durian); await model('rambutan', rambutan); await model('stand', fruitStand); await model('pole', o => lanePole(o, true)); await model('lastPole', o => lanePole(o, false));
    for (let i = 0; i < 3; i++) await model(`ghe${i}`, o => ghe(o, TRADERS[i])); await model('food', o => peddler(o, 'food')); await model('fruit', o => peddler(o, 'fruit')); await model('tour', tourBoat); await model('landing', landing); await model('cafe', hammockCafe); await model('pagoda', pagoda); await model('gate', villageGate); await model('culture', cultureHouse); await model('jars', jars); await model('dragon', dragonPost);
    const board = await sg.build(Math.min(8, h.ctx.renderer.capabilities.getMaxAnisotropy())); if (this.gone) return; for (const [a, b] of faces) { const g = b > a ? part(board.geometry, a, b) : null; geo.sign.push(g, g, null); } board.geometry.dispose();
    const mats: Record<Layer, THREE.Material> = { built: h.built, plant: h.plant, glass: h.glass, sign: board.material as THREE.Material }, ids = {} as Record<Layer, number[]>;
    for (const n of LIST) {
      const l = new Set(geo[n].filter(g => g !== null)); let v = 0, i = 0; for (const g of l) { v += g.attributes.position.count; i += g.index!.count; } const B = this.batch[n] = new THREE.BatchedMesh(400, v, i, mats[n]), put = new Map<THREE.BufferGeometry, number>(); for (const g of l) { put.set(g, B.addGeometry(g)); await rest(); if (this.gone) return; } ids[n] = geo[n].map(g => (g ? put.get(g)! : -1)); for (const g of l) g.dispose();
      B.name = `country ${n}`; B.sortObjects = false; B.receiveShadow = n !== 'glass'; B.castShadow = n === 'built' || (n === 'plant' && h.tier > 1); if (n === 'glass') B.renderOrder = 2; h.root.add(B);
    }
    names.forEach((n, i) => this.lib.set(n, Object.fromEntries(LIST.map(l => [l, ids[l].slice(i * 3, i * 3 + 3)])) as Record<Layer, number[]>));
  }
  private show(o: One, lod: Near) { o.lod = lod; for (const n of LIST) { const id = o.ids[n]; if (id < 0) continue; const g = o.geo[n][lod], B = this.batch[n]!; B.setVisibleAt(id, g >= 0); if (g >= 0) B.setGeometryIdAt(id, g); } }
  add(p: Farm | Thing | Own): One {
    const home = 'road' in p, geo = this.lib.get(home ? `${p.kind}${this.tier && p.kind !== 'leaf' ? p.seed % 2 : 0}` : p.kind)!, M = new THREE.Matrix4().makeRotationY(p.rot).scale(new THREE.Vector3().setScalar(('size' in p && p.size) || 1)).setPosition(p.x, p.y, p.z), ids = {} as Record<Layer, number>;
    for (const n of LIST) { const g = geo[n].find(i => i >= 0); if (g === undefined) { ids[n] = -1; continue; } const B = this.batch[n]!; if (B.instanceCount >= B.maxInstanceCount) B.setInstanceCount(B.maxInstanceCount * 2); B.setMatrixAt(ids[n] = B.addInstance(g), M); }
    const yard = home || p.kind === 'thicket', [x, z] = yard ? spot(p, 0, -YARD.d / 2) : [p.x, p.z], o: One = { x, z, far: (yard ? [[17, 55], [22, 60], [36, 130]] : p.kind === 'landing' || p.kind === 'pagoda' || p.kind === 'culture' ? [[30, 70], [42, 90], [60, 160]] : AFLOAT.test(p.kind) ? [[10, 34], [11, 38], [30, 120]] : [[14, 40], [16, 45], [30, 120]])[this.tier] as [number, number], geo, ids, lod: 2, afloat: AFLOAT.test(p.kind) ? { m: M, t: p.seed * 1.9 } : undefined }; this.show(o, 2); this.all.add(o); return o;
  }
  remove(o: One) { if (this.all.delete(o) && !this.gone) for (const n of LIST) if (o.ids[n] >= 0) this.batch[n]!.deleteInstance(o.ids[n]); }
  update(eye: THREE.Vector3) { for (const o of this.all) { const d = Math.hypot(o.x - eye.x, o.z - eye.z), lod: Near = d < o.far[0] * (o.lod < 1 ? 1.1 : 1) ? 0 : d < o.far[1] * (o.lod < 2 ? 1.1 : 1) ? 1 : 2; if (lod !== o.lod) this.show(o, lod);
    if (o.afloat && d < 70) { const { m, t } = o.afloat, s = performance.now() * 0.001 + t; ROCK.makeRotationFromEuler(SWAY.set(0.014 * Math.sin(s * 1.15), 0, 0.008 * Math.sin(s * 0.83 + 1))).setPosition(0, 0.018 * Math.sin(s * 0.97), 0).premultiply(m); for (const n of LIST) if (o.ids[n] >= 0) this.batch[n]!.setMatrixAt(o.ids[n], ROCK); } } }
  dispose() { this.gone = true; const m = this.batch.sign?.material as THREE.MeshStandardMaterial | undefined; m?.map?.dispose(); m?.dispose(); for (const n of LIST) { this.batch[n]?.removeFromParent(); this.batch[n]?.dispose(); } }
}
/** Faces `a`..`b` of the shared sheet of signs. */
function part(g: THREE.BufferGeometry, a: number, b: number): THREE.BufferGeometry {
  const o = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2]] as const) o.setAttribute(n, new THREE.BufferAttribute((g.attributes[n].array as Float32Array).slice(a * 4 * s, b * 4 * s), s)); o.setIndex(Array.from({ length: (b - a) * 6 }, (_, i) => [0, 1, 2, 0, 2, 3][i % 6] + Math.floor(i / 6) * 4)); return o;
}
const byRot = (r: number) => (-r * 180) / Math.PI, thingSolids = (t: Thing): Collider[] => {
  if (t.kind === 'stack') return [{ t: 'c', x: t.x, z: t.z, r: 1.55, top: t.y + 3 }]; const trunk = { coconut: 0.2, mango: 0.24, pole: 0.18, lastPole: 0.18 }[t.kind as 'mango']; if (trunk) return [{ t: 'c', x: t.x, z: t.z, r: trunk, top: t.y + 4 }]; if (t.kind === 'nipa' || t.kind === 'ducks') return []; if (t.kind !== 'bridge' && t.kind !== 'slab') return [{ t: 'b', x: t.x, z: t.z, hx: t.kind === 'sampan' ? 2.8 : 1.25, hz: 0.45, rot: t.rot, top: t.y + 1.5 }];
  const s = Math.sin(t.rot), c = Math.cos(t.rot), u = WIDE / 2 + 0.05; return (t.kind === 'slab' ? [1, -1] : [1]).map(e => ({ t: 'b', x: t.x + e * u * c, z: t.z - e * u * s, hx: 0.05, hz: LONG / 2, rot: t.rot, top: t.y + 1.2 }));
};
for (const f of farms) {
  const [x, z] = middle(f), r = Math.hypot(YARD.w, YARD.d) / 2 + 3; claim({ x, z, hx: YARD.w / 2 + 0.6, hz: YARD.d / 2 + 1, angle: byRot(f.rot) }); addFloor({ x0: x - r, z0: z - r, x1: x + r, z1: z + r }, (a, b) => farmFloor(f, a, b));
}
for (const t of things) {
  if (t.kind === 'stack') claim({ x: t.x, z: t.z, hx: 1.9, hz: 1.9 }); if (t.kind !== 'bridge' && t.kind !== 'slab') continue;
  addFloor({ x0: t.x - 3.2, z0: t.z - 3.2, x1: t.x + 3.2, z1: t.z + 3.2 }, (x, z) => { const [u, v] = within(t, x, z); return Math.abs(u) < WIDE / 2 + 0.05 && Math.abs(v) < LONG / 2 ? t.y + deckAt(v) : -1e9; });
}

let own: Own[] | undefined;
/** Trees and stand of the orchard, from when somebody first comes near: heights take time. */
const garden = (): Own[] => own ??= [...TREES.map((t): Own => { const [x, z] = spot(ORCHARD, t.u, t.v); return { kind: t.kind, x, y: orchardY() + bedAt(t.u, t.v) - 0.03, z, rot: t.seed * 1.7, seed: t.seed, size: t.size }; }), ...[spot(ORCHARD, 4.2, -2.1)].map(([x, z]): Own => ({ kind: 'stand', x, y: orchardY() + ORCHARD.top + 0.04, z, rot: ORCHARD.rot, seed: 1 }))];
const gardenSolids = (t: Own): Collider[] => { if (t.kind !== 'stand') return [{ t: 'c', x: t.x, z: t.z, r: 0.24, top: t.y + 4 }]; const at = (u: number, v: number) => { const [x, z] = spot(t, u, v); return { x, z }; }; return [{ t: 'b', ...at(0, 0.35), hx: 1.25, hz: 0.43, rot: t.rot, top: t.y + 0.75 }, { t: 'b', ...at(-0.45, 1.12), hx: 0.75, hz: 0.18, rot: t.rot, top: t.y + 0.4 }, { t: 'b', ...at(-3.2, 0.9), hx: 1.0, hz: 0.08, rot: t.rot + Math.PI / 2 - 0.5, top: t.y + 2.05 }]; };
{ const { x, z } = (([x, z]) => ({ x, z }))(spot(ORCHARD, 0, -ORCHARD.d / 2)), r = 26; claim({ x, z, hx: ORCHARD.w / 2 + 0.6, hz: ORCHARD.d / 2 + 1, angle: byRot(ORCHARD.rot) }); addFloor({ x0: x - r, z0: z - r, x1: x + r, z1: z + r }, (a, b) => { const [u, v] = within(ORCHARD, a, b); return Math.abs(u) < ORCHARD.w / 2 + 1.4 && v < 2.6 && v > -ORCHARD.d - 1.4 ? orchardY() + bedAt(u, v) : -1e9; }); }
{ const [x, z] = lanePoint(334, 1.45); claim({ x, z, hx: 145, hz: 2.2, angle: byRot(FACE) }); } // nor in the lane
for (const t of things) if (t.kind === 'sampan') claim({ x: t.x, z: t.z, hx: 3.6, hz: 1.3, angle: byRot(t.rot) }); // no bush grows through a boat

const at = (u: number, v: number) => { const [x, z] = marketPoint(u, v); return { x, z }; }, MARKET_THINGS: Own[] = [{ kind: 'landing', ...at(0, 0), y: 0, rot: MARKET.rot, seed: 1 }, { kind: 'cafe', ...at(CAFE.u, CAFE.v), y: MARKET.y, rot: CAFE.rot, seed: 1 }, ...BOATS.map((o, i): Own => ({ kind: o.kind, ...at(o.u, o.v), y: SEA_Y, rot: o.rot, seed: i }))];
const cafeSolids = (t: Own): Collider[] => { if (t.kind !== 'cafe') return []; const p = (u: number, v: number) => { const [x, z] = spot(t, u, v); return { x, z }; }; return [...[-4.2, -1.4, 1.4, 4.2].flatMap(u => [-2.6, 2.3].map((v): Collider => ({ t: 'c', ...p(u, v), r: 0.09, top: t.y + 2.5 }))), ...[-2.8, -1.4, 1.4].map((u): Collider => ({ t: 'b', ...p(u, -0.15), hx: 0.3, hz: 1.5, rot: t.rot, top: t.y + 1.2 })), { t: 'b', ...p(3, -0.2), hx: 0.95, hz: 0.36, rot: t.rot, top: t.y + 1 }, { t: 'b', ...p(3.4, -1.6), hx: 0.4, hz: 0.25, rot: t.rot, top: t.y + 0.6 }, { t: 'c', ...p(0, 1.2), r: 0.36, top: t.y + 0.6 }]; };
{ const turn = byRot(MARKET.rot), [, , a, b] = DECKS.way; claim({ ...at(0, (a + b) / 2), hx: 2.2, hz: (b - a) / 2 + 1, angle: turn }); claim({ ...at(0, 0), hx: 8, hz: 9, angle: turn }); claim({ ...at(CAFE.u, CAFE.v), hx: 5.2, hz: 4, angle: byRot(CAFE.rot) }); }

let seen: Own[] | undefined;
/** Pagoda, gate, jars and dragon fruit of the village. */
/** The bamboo of the yard at the end of the lane would hide the gate. */
const clearOfGate = (f: Farm) => f.road === 'lane' || Math.hypot(f.x - GATE.x, f.z - GATE.z) > 45;
const sights = (): Own[] => seen ??= [{ kind: 'culture', x: CULTURE.x, y: cultureY(), z: CULTURE.z, rot: CULTURE.rot, seed: 1 }, { kind: 'pagoda', x: PAGODA.x, y: courtY(), z: PAGODA.z, rot: PAGODA.rot, seed: 1 }, ...[-10.2, 10.2].map((u, i): Own => { const [x, z] = spot(PAGODA, u, -5.4); return { kind: 'mango', x, y: courtY(), z, rot: i * 2 + 1, seed: i, size: 0.85 }; }), { kind: 'gate', x: GATE.x, y: heightAt(GATE.x, GATE.z), z: GATE.z, rot: GATE.rot, seed: 1 },
  ...JARS.map(([seed, u, v]): Own => { const f = farms.find(o => o.seed === seed)!, [x, z] = spot(f, u, v); return { kind: 'jars', x, y: farmFloor(f, x, z), z, rot: f.rot + Math.PI / 2, seed }; }), ...DRAGON.map((o): Own => ({ ...o, kind: 'dragon', y: heightAt(o.x, o.z), rot: o.rot + (o.seed % 2) * Math.PI }))];
const sightSolids = (t: Own): Collider[] => { const box = (u: number, v: number, hx: number, hz: number, h: number): Collider => { const [x, z] = spot(t, u, v); return { t: 'b', x, z, hx, hz, rot: t.rot, top: t.y + h }; }; return t.kind === 'culture' ? CULTURE_SOLIDS.map(w => box(...w)) : t.kind === 'pagoda' ? COURT_WALLS.map(w => box(...w)) : t.kind === 'gate' ? [box(-2.25, 0, 0.3, 0.3, 4), box(2.25, 0, 0.3, 0.3, 4)] : t.kind === 'jars' ? [box(0, 0, 2.15, 0.52, 1.1)] : t.kind === 'dragon' ? [{ t: 'c', x: t.x, z: t.z, r: 0.42, top: t.y + 1.9 }] : t.kind === 'mango' ? [{ t: 'c', x: t.x, z: t.z, r: 0.24, top: t.y + 4 }] : []; };
{ const [x, z] = spot(PAGODA, 0, -PAGODA.d / 2), q = 17; claim({ x, z, hx: PAGODA.w / 2 + 0.6, hz: PAGODA.d / 2 + 0.6, angle: byRot(PAGODA.rot) }); addFloor({ x0: x - q, z0: z - q, x1: x + q, z1: z + q }, (a, b) => { const [u, v] = within(PAGODA, a, b); return Math.abs(u) > PAGODA.w / 2 || v > 0 || v < -PAGODA.d ? -1e9 : courtAt(u, v); }); { const [a, b] = spot(CULTURE, 0, -CULTURE.d / 2); claim({ x: a, z: b, hx: CULTURE.w / 2 + 0.6, hz: CULTURE.d / 2 + 0.6, angle: byRot(CULTURE.rot) }); addFloor({ x0: a - 16, z0: b - 16, x1: a + 16, z1: b + 16 }, (x, z) => cultureAt(...within(CULTURE, x, z))); } claim({ x: GATE.x, z: GATE.z, hx: 0.8, hz: 3, angle: byRot(GATE.rot) + 90 }); { const a = DRAGON[0], b = DRAGON[DRAGON.length - 1], [w, h] = within(a, b.x, b.z); claim({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hx: Math.abs(w) / 2 + 1.6, hz: Math.abs(h) / 2 + 1.6, angle: byRot(a.rot) }); } }

let stock: Stock | undefined;
register({
  id: 'country', radius: { low: 420, medium: 620, high: 900, ultra: 1100 }, has: sq => farms.some(o => sq.holds(...middle(o))) || things.some(o => sq.holds(o.x, o.z)) || Math.hypot(sq.x - ORCHARD.x, sq.z - ORCHARD.z) < 100 || MARKET_THINGS.some(o => sq.holds(o.x, o.z)), start: async h => { const s = stock = new Stock(); await s.build(h); }, update: eye => stock?.update(eye), stop: () => { stock?.dispose(); stock = undefined; },
  make(sq) { const mine = stock!, f = farms.filter(o => sq.holds(...middle(o))), t = things.filter(o => sq.holds(o.x, o.z)), g = Math.hypot(sq.x - ORCHARD.x, sq.z - ORCHARD.z) < 100 ? garden().filter(o => sq.holds(o.x, o.z)) : [], m = [...MARKET_THINGS, ...(Math.hypot(sq.x - 40, sq.z - 1120) < 260 ? sights() : [])].filter(o => sq.holds(o.x, o.z)); if (!m.length && !f.length && !t.length && !g.length) return null; const ones = [...f, ...f.filter(clearOfGate).map((o): Own => ({ kind: 'thicket', x: o.x, y: o.y, z: o.z, rot: o.rot, seed: o.seed })), ...t, ...g, ...m].map(o => mine.add(o)); return { colliders: [...f.flatMap(farmSolids), ...t.flatMap(thingSolids), ...g.flatMap(gardenSolids), ...(m.some(o => o.kind === 'landing') ? marketSolids() : []), ...m.flatMap(cafeSolids), ...m.flatMap(sightSolids)], dispose: () => ones.forEach(o => mine.remove(o)) }; },
});
/** A sheet of ground cut into squares that come and go, all in one batch: every square has a place of fixed size. */
class Sheet {
  readonly batch: THREE.BatchedMesh; private free: number[] = []; private gone = false; private v: number; private i: number; private own: boolean;
  constructor(h: Host, name: string, mat: THREE.Material, own: boolean, v: number, i: number) { this.v = v; this.i = i; this.own = own; const B = this.batch = new THREE.BatchedMesh(64, 64 * v, 64 * i, mat); B.name = name; B.sortObjects = false; B.receiveShadow = true; h.root.add(B); }
  put(g: THREE.BufferGeometry | null) {
    if (!g || this.gone) return null; const B = this.batch; if (g.attributes.position.count > this.v || g.index!.count > this.i) { console.error(`${B.name}: square too full`, g.attributes.position.count, g.index!.count); g.dispose(); return null; }
    let id = this.free.pop(); if (id === undefined) { if (B.unusedVertexCount < this.v) { const n = B.maxInstanceCount * 2; B.setGeometrySize(n * this.v, n * this.i); B.setInstanceCount(n); } id = B.addGeometry(g, this.v, this.i); } else B.setGeometryAt(id, g);
    const one = B.addInstance(id), slot = id; B.setMatrixAt(one, new THREE.Matrix4()); g.dispose(); return { dispose: () => { if (this.gone) return; B.deleteInstance(one); this.free.push(slot); } };
  }
  dispose() { this.gone = true; this.batch.removeFromParent(); if (this.own) (this.batch.material as THREE.Material).dispose(); this.batch.dispose(); }
}
/** Still green water between the beds of the orchard. */
function ditches(): THREE.BufferGeometry { const p: number[] = [], i: number[] = [], y = orchardY() + ORCHARD.water, { beds, half, d } = ORCHARD; for (let b = 0; b + 1 < beds.length; b++) { const n = p.length / 3; for (const v of [-5.3, -d + 1.5]) for (const u of [beds[b] + half, beds[b + 1] - half]) { const [x, z] = spot(ORCHARD, u, v); p.push(x, y, z); } i.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.map((_, k) => [0.06, 0.078, 0.042][k % 3]), 3)); g.setIndex(i); return g; }
let water: Sheet | undefined, banks: Sheet | undefined; const NEAR = { low: 150, medium: 230, high: 320, ultra: 380 };
register({ id: 'field water', radius: NEAR, start: h => { water = new Sheet(h, 'field water', waterMaterial(h.ctx), true, 900, 3600); }, stop: () => { water?.dispose(); water = undefined; }, *make(sq: Square) { const s = water, g = yield* waterOf(sq, sq.tier ? 3 : 4.5), a = s?.put(g), b = sq.holds(...spot(ORCHARD, 0, -ORCHARD.d / 2)) ? s?.put(ditches()) : null; return a || b ? { dispose: () => { a?.dispose(); b?.dispose(); } } : null; } });
register({ id: 'country ground', radius: { low: 420, medium: 620, high: 900, ultra: 1100 }, start: h => { banks = new Sheet(h, 'country ground', groundMaterial(h.shared), true, h.tier ? 2300 : 1200, h.tier ? 12000 : 6000); }, stop: () => { banks?.dispose(); banks = undefined; }, *make(sq: Square) { const s = banks, a = s?.put(yield* groundOf(sq, farms.filter(f => sq.holds(...middle(f))))), b = sq.holds(...spot(ORCHARD, 0, -ORCHARD.d / 2)) ? s?.put(yield* orchardGround(sq.tier)) : null; return a || b ? { dispose: () => { a?.dispose(); b?.dispose(); } } : null; } });
