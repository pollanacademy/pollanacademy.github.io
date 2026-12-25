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
import { waterMaterial, waterOf } from './water.ts';

type Near = 0 | 1 | 2;
interface One { x: number; z: number; far: readonly [number, number]; built: number[]; plant: number[]; ids: [number, number]; lod: Near }
/** Farms and things: two batches, whatever number of them stands. */
class Stock {
  private lib = new Map<string, { built: number[]; plant: number[] }>(); private built!: THREE.BatchedMesh; private plant!: THREE.BatchedMesh; private all = new Set<One>(); private tier = 0; private gone = false;
  async build(h: Host) {
    this.tier = h.tier; const zero = () => 0, det = [0.45, 0.8, 1][h.tier], dens = [0.16, 0.45, 0.8][h.tier], geo: Record<'built' | 'plant', THREE.BufferGeometry[]> = { built: [], plant: [] }, names: string[] = [];
    let until = performance.now() + 5; const rest = async () => { if (performance.now() < until) return; await new Promise(r => setTimeout(r)); until = performance.now() + 5; };
    const model = async (name: string, f: (o: Out) => Generator<void> | void) => {
      for (const near of [0, 1, 2] as const) { const k = new Kit(zero, near ? Math.min(det, 0.8) : det, 3 + names.length), pl = new Plants(zero, near ? 0.12 : dens, 5 + names.length); k.lean = true; k.far = near > 0; const run = f({ k, pl, near }); if (run) while (!run.next().done) { await rest(); if (this.gone) return; } geo.built.push(k.build()); await rest(); geo.plant.push(pl.n ? pl.build() : new THREE.BufferGeometry()); await rest(); }
      names.push(name);
    };
    for (const kind of ['tile', 'tin', 'leaf'] as const) for (let v = 0; v < (h.tier ? 2 : 1); v++) await model(`${kind}${v}`, o => farm(o, kind, v * 3 + 1));
    await model('bridge', o => bridge(o.k, o.near)); await model('grazing', o => buffalo(o.k, o.near, true)); await model('standing', o => buffalo(o.k, o.near, false, 0x5a524b)); await model('stack', o => strawStack(o, 0, 0, 1)); if (this.gone) return;
    const make = (n: 'built' | 'plant', mat: THREE.Material) => { const l = geo[n].filter(g => g.index?.count), B = new THREE.BatchedMesh(90, l.reduce((a, g) => a + g.attributes.position.count, 0), l.reduce((a, g) => a + g.index!.count, 0), mat); B.name = `country ${n}`; B.sortObjects = false; B.receiveShadow = true; B.castShadow = n === 'built' || h.tier > 1; const ids = geo[n].map(g => (g.index?.count ? B.addGeometry(g) : -1)); for (const g of geo[n]) g.dispose(); h.root.add(B); return [B, ids] as const; };
    const [b, bi] = make('built', h.built), [p, pi] = make('plant', h.plant); this.built = b; this.plant = p; names.forEach((n, i) => this.lib.set(n, { built: bi.slice(i * 3, i * 3 + 3), plant: pi.slice(i * 3, i * 3 + 3) }));
  }
  add(o: Farm | Thing): One {
    const home = 'road' in o, L = this.lib.get(home ? `${o.kind}${this.tier ? o.seed % 2 : 0}` : o.kind)!, M = new THREE.Matrix4().makeRotationY(o.rot).setPosition(o.x, o.y, o.z), put = (B: THREE.BatchedMesh, g: number) => { if (g < 0) return -1; if (B.instanceCount >= B.maxInstanceCount) B.setInstanceCount(B.maxInstanceCount * 2); const id = B.addInstance(g); B.setMatrixAt(id, M); return id; };
    const [x, z] = home ? middle(o) : [o.x, o.z], one: One = { x, z, far: (home ? [[17, 65], [26, 90], [36, 130]] : [[14, 60], [22, 80], [30, 120]])[this.tier] as [number, number], ...L, ids: [put(this.built, L.built[2]), put(this.plant, L.plant[2])], lod: 2 }; this.all.add(one); return one;
  }
  remove(o: One) { if (!this.all.delete(o) || this.gone) return; this.built.deleteInstance(o.ids[0]); if (o.ids[1] >= 0) this.plant.deleteInstance(o.ids[1]); }
  update(eye: THREE.Vector3) { for (const o of this.all) { const d = Math.hypot(o.x - eye.x, o.z - eye.z), lod: Near = d < o.far[0] * (o.lod < 1 ? 1.1 : 1) ? 0 : d < o.far[1] * (o.lod < 2 ? 1.1 : 1) ? 1 : 2; if (lod === o.lod) continue; o.lod = lod; this.built.setGeometryIdAt(o.ids[0], o.built[lod]); if (o.ids[1] >= 0) this.plant.setGeometryIdAt(o.ids[1], o.plant[lod]); } }
  dispose() { this.gone = true; for (const B of [this.built, this.plant]) if (B) { B.removeFromParent(); B.dispose(); } }
}
const byRot = (r: number) => (-r * 180) / Math.PI, thingSolids = (t: Thing): Collider[] => {
  if (t.kind === 'stack') return [{ t: 'c', x: t.x, z: t.z, r: 1.55, top: t.y + 3 }]; if (t.kind !== 'bridge') return [{ t: 'b', x: t.x, z: t.z, hx: 1.25, hz: 0.45, rot: t.rot, top: t.y + 1.5 }];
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
