/** Open country between the towns: farms at the roads, water in the fields, buffalo, straw and bridges. Import it once; it registers itself. */
import * as THREE from 'three';
import type { Collider } from '../../core/collide.ts';
import { Kit } from '../../world/kit.ts';
import { Plants } from '../../world/plants.ts';
import { addFloor } from '../deck.ts';
import { claim, register, type Host, type Square } from '../squares.ts';
import { buffalo } from './beast.ts';
import { LONG, WIDE, bridge, deckAt } from './bridge.ts';
import { farm, farmFloor, farmSolids, strawStack, type Out } from './farm.ts';
import { YARD, farms, middle, things, within, type Farm, type Thing } from './place.ts';
import { Signs } from '../../town/signs.ts';
import { coconut, ducks, lanePole, mango, motorSampan, nipa } from './village.ts';
import { waterMaterial, waterOf } from './water.ts';

type Near = 0 | 1 | 2;
const LIST = ['built', 'plant', 'glass', 'sign'] as const; type Layer = (typeof LIST)[number];
interface One { x: number; z: number; far: readonly [number, number]; geo: Record<Layer, number[]>; ids: Record<Layer, number>; lod: Near }
/** Farms and things: four batches, whatever number of them stands. */
class Stock {
  private lib = new Map<string, Record<Layer, number[]>>(); private batch: Partial<Record<Layer, THREE.BatchedMesh>> = {}; private all = new Set<One>(); private tier = 0; private gone = false;
  async build(h: Host) {
    this.tier = h.tier; const zero = () => 0, det = [0.45, 0.8, 1][h.tier], dens = [0.16, 0.45, 0.8][h.tier], geo: Record<Layer, (THREE.BufferGeometry | null)[]> = { built: [], plant: [], glass: [], sign: [] }, names: string[] = [], sg = new Signs(h.tier ? 2048 : 1024), faces: [number, number][] = [];
    let until = performance.now() + 5; const rest = async () => { if (performance.now() < until) return; await new Promise(r => setTimeout(r)); until = performance.now() + 5; };
    const model = async (name: string, f: (o: Out) => Generator<void> | void) => {
      for (const near of [0, 1, 2] as const) {
        const K = (q: number) => { const k = new Kit(zero, near ? Math.min(det, 0.8) : det, q + names.length * 5); k.lean = true; k.far = near > 0; return k; }, o: Out = { k: K(3), f: K(4), gl: K(5), pl: new Plants(zero, near ? 0.12 : dens, 5 + names.length), sg: near ? new Signs(4096) : sg, near }, f0 = sg.faces, run = f(o);
        if (run) while (!run.next().done) { await rest(); if (this.gone) return; } if (!near) faces.push([f0, sg.faces]);
        geo.built.push(o.k.n + o.f.n ? o.k.join(o.f).build() : null); await rest(); const leaves = o.pl.n ? o.pl.build() : null; if (leaves && o.top) { const P = leaves.attributes.position.array; for (let i = 0; i < P.length; i++) P[i] += o.top[i % 3]; leaves.computeBoundingSphere(); } geo.plant.push(leaves); geo.glass.push(!near && o.gl.n ? o.gl.build() : null); await rest();
      }
      names.push(name);
    };
    for (const kind of ['tile', 'tin', 'tube', 'shop', 'leaf'] as const) for (let v = 0; v < (h.tier && kind !== 'leaf' ? 2 : 1); v++) await model(`${kind}${v}`, o => farm(o, kind, v));
    await model('bridge', o => bridge(o.k, o.near)); await model('grazing', o => buffalo(o.k, o.near, true)); await model('standing', o => buffalo(o.k, o.near, false, 0x5a524b)); await model('stack', o => strawStack(o, 0, 0, 1)); await model('sampan', o => motorSampan(o.k)); await model('nipa', nipa); await model('ducks', o => ducks(o.k, o.near)); await model('coconut', coconut); await model('mango', mango); await model('pole', o => lanePole(o, true)); await model('lastPole', o => lanePole(o, false));
    const board = await sg.build(Math.min(8, h.ctx.renderer.capabilities.getMaxAnisotropy())); if (this.gone) return; for (const [a, b] of faces) { const g = b > a ? part(board.geometry, a, b) : null; geo.sign.push(g, g, null); } board.geometry.dispose();
    const mats: Record<Layer, THREE.Material> = { built: h.built, plant: h.plant, glass: h.glass, sign: board.material as THREE.Material }, ids = {} as Record<Layer, number[]>;
    for (const n of LIST) {
      const l = new Set(geo[n].filter(g => g !== null)); let v = 0, i = 0; for (const g of l) { v += g.attributes.position.count; i += g.index!.count; } const B = this.batch[n] = new THREE.BatchedMesh(400, v, i, mats[n]), put = new Map([...l].map(g => [g, B.addGeometry(g)])); ids[n] = geo[n].map(g => (g ? put.get(g)! : -1)); for (const g of l) g.dispose();
      B.name = `country ${n}`; B.sortObjects = false; B.receiveShadow = n !== 'glass'; B.castShadow = n === 'built' || (n === 'plant' && h.tier > 1); if (n === 'glass') B.renderOrder = 2; h.root.add(B);
    }
    names.forEach((n, i) => this.lib.set(n, Object.fromEntries(LIST.map(l => [l, ids[l].slice(i * 3, i * 3 + 3)])) as Record<Layer, number[]>));
  }
  private show(o: One, lod: Near) { o.lod = lod; for (const n of LIST) { const id = o.ids[n]; if (id < 0) continue; const g = o.geo[n][lod], B = this.batch[n]!; B.setVisibleAt(id, g >= 0); if (g >= 0) B.setGeometryIdAt(id, g); } }
  add(p: Farm | Thing): One {
    const home = 'road' in p, geo = this.lib.get(home ? `${p.kind}${this.tier && p.kind !== 'leaf' ? p.seed % 2 : 0}` : p.kind)!, M = new THREE.Matrix4().makeRotationY(p.rot).setPosition(p.x, p.y, p.z), ids = {} as Record<Layer, number>;
    for (const n of LIST) { const g = geo[n].find(i => i >= 0); if (g === undefined) { ids[n] = -1; continue; } const B = this.batch[n]!; if (B.instanceCount >= B.maxInstanceCount) B.setInstanceCount(B.maxInstanceCount * 2); B.setMatrixAt(ids[n] = B.addInstance(g), M); }
    const [x, z] = home ? middle(p) : [p.x, p.z], o: One = { x, z, far: (home ? [[17, 65], [26, 90], [36, 130]] : [[14, 60], [22, 80], [30, 120]])[this.tier] as [number, number], geo, ids, lod: 2 }; this.show(o, 2); this.all.add(o); return o;
  }
  remove(o: One) { if (this.all.delete(o) && !this.gone) for (const n of LIST) if (o.ids[n] >= 0) this.batch[n]!.deleteInstance(o.ids[n]); }
  update(eye: THREE.Vector3) { for (const o of this.all) { const d = Math.hypot(o.x - eye.x, o.z - eye.z), lod: Near = d < o.far[0] * (o.lod < 1 ? 1.1 : 1) ? 0 : d < o.far[1] * (o.lod < 2 ? 1.1 : 1) ? 1 : 2; if (lod !== o.lod) this.show(o, lod); } }
  dispose() { this.gone = true; const m = this.batch.sign?.material as THREE.MeshStandardMaterial | undefined; m?.map?.dispose(); m?.dispose(); for (const n of LIST) { this.batch[n]?.removeFromParent(); this.batch[n]?.dispose(); } }
}
/** Faces `a`..`b` of the shared sheet of signs. */
function part(g: THREE.BufferGeometry, a: number, b: number): THREE.BufferGeometry {
  const o = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2]] as const) o.setAttribute(n, new THREE.BufferAttribute((g.attributes[n].array as Float32Array).slice(a * 4 * s, b * 4 * s), s)); o.setIndex(Array.from({ length: (b - a) * 6 }, (_, i) => [0, 1, 2, 0, 2, 3][i % 6] + Math.floor(i / 6) * 4)); return o;
}
const byRot = (r: number) => (-r * 180) / Math.PI, thingSolids = (t: Thing): Collider[] => {
  if (t.kind === 'stack') return [{ t: 'c', x: t.x, z: t.z, r: 1.55, top: t.y + 3 }]; const trunk = { coconut: 0.2, mango: 0.24, pole: 0.18, lastPole: 0.18 }[t.kind as 'mango']; if (trunk) return [{ t: 'c', x: t.x, z: t.z, r: trunk, top: t.y + 4 }]; if (t.kind === 'nipa' || t.kind === 'ducks') return []; if (t.kind !== 'bridge') return [{ t: 'b', x: t.x, z: t.z, hx: t.kind === 'sampan' ? 2.8 : 1.25, hz: 0.45, rot: t.rot, top: t.y + 1.5 }];
  const s = Math.sin(t.rot), c = Math.cos(t.rot), u = WIDE / 2 + 0.05; return [{ t: 'b', x: t.x + u * c, z: t.z - u * s, hx: 0.05, hz: LONG / 2, rot: t.rot, top: t.y + 1.2 }];
};
for (const f of farms) {
  const [x, z] = middle(f), r = Math.hypot(YARD.w, YARD.d) / 2 + 3; claim({ x, z, hx: YARD.w / 2 + 0.6, hz: YARD.d / 2 + 1, angle: byRot(f.rot) }); addFloor({ x0: x - r, z0: z - r, x1: x + r, z1: z + r }, (a, b) => farmFloor(f, a, b));
}
for (const t of things) {
  if (t.kind === 'stack') claim({ x: t.x, z: t.z, hx: 1.9, hz: 1.9 }); if (t.kind !== 'bridge') continue;
  addFloor({ x0: t.x - 3.2, z0: t.z - 3.2, x1: t.x + 3.2, z1: t.z + 3.2 }, (x, z) => { const [u, v] = within(t, x, z); return Math.abs(u) < WIDE / 2 + 0.05 && Math.abs(v) < LONG / 2 ? t.y + deckAt(v) : -1e9; });
}

let stock: Stock | undefined, water: THREE.BatchedMesh | undefined; const V = 900, I = 3600, free: number[] = [];
register({
  id: 'country', radius: { low: 420, medium: 620, high: 900, ultra: 1100 }, start: async h => { const s = stock = new Stock(); await s.build(h); }, update: eye => stock?.update(eye), stop: () => { stock?.dispose(); stock = undefined; },
  make(sq) { const mine = stock!, f = farms.filter(o => sq.holds(...middle(o))), t = things.filter(o => sq.holds(o.x, o.z)); if (!f.length && !t.length) return null; const ones = [...f, ...t].map(o => mine.add(o)); return { colliders: [...f.flatMap(farmSolids), ...t.flatMap(thingSolids)], dispose: () => ones.forEach(o => mine.remove(o)) }; },
});
register({
  id: 'field water', radius: { low: 150, medium: 230, high: 320, ultra: 380 },
  start: h => { water = new THREE.BatchedMesh(64, 64 * V, 64 * I, waterMaterial(h.ctx)); water.name = 'field water'; water.sortObjects = false; water.receiveShadow = h.tier > 0; h.root.add(water); }, stop: () => { water?.removeFromParent(); (water?.material as THREE.Material | undefined)?.dispose(); water?.dispose(); water = undefined; free.length = 0; },
  *make(sq: Square) { const g = yield* waterOf(sq, sq.tier ? 3 : 4.5), B = water; if (!g || !B) return null; return pour(B, g); },
});

/** Puts the water of a square into a place of fixed size in the batch, so that squares can come and go. */
function pour(B: THREE.BatchedMesh, g: THREE.BufferGeometry) {
  if (g.attributes.position.count > V || g.index!.count > I) { console.error('field water: square too full', g.attributes.position.count, g.index!.count); g.dispose(); return null; }
  let id = free.pop(); if (id === undefined) { if (B.unusedVertexCount < V) { B.setGeometrySize(B.geometry.attributes.position.count * 2, B.geometry.index!.count * 2); B.setInstanceCount(B.maxInstanceCount * 2); } id = B.addGeometry(g, V, I); } else B.setGeometryAt(id, g);
  const one = B.addInstance(id), slot = id; B.setMatrixAt(one, new THREE.Matrix4()); g.dispose(); return { dispose: () => { if (water !== B) return; B.deleteInstance(one); free.push(slot); } };
}
