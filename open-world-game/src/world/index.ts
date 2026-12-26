import * as THREE from 'three';
import type { Ctx, Quality, TownScene, WorldModule } from '../core/types.ts';
import type { AreaId } from '../core/layout.ts';
import { lightenAll, TOUCH } from '../core/device.ts';
import { GARDEN, ISLAND } from '../core/config.ts';
import { Island } from '../island/index.ts';
import { HOLE } from '../island/soil.ts';
import type { Collision } from '../core/collide.ts';
import { Bakery } from './bake.ts';
import { Kit } from './kit.ts';
import { Plants } from './plants.ts';
import { Town } from '../town/index.ts';
import { Play } from '../town/play.ts';
import { bindBakery, builtMaterial, glassMaterial, makeShared, plantMaterial } from './materials.ts';
import { Terrain, buildWater } from './terrain.ts';
import { cottage } from './cottage.ts';
import { sellStation, shopStation } from './stations.ts';
import { fences, buildGates, type Gate } from './fences.ts';
import { props } from './props.ts';
import { scenery, pondPlants, yardDressing } from './scenery.ts';
export { COLLIDERS } from './colliders.ts';

export const CHUNKS = ['home', 'yard', 'orchard', 'pond', 'estate', 'far'] as const;
export type ChunkId = (typeof CHUNKS)[number];
/** One merged solid mesh and one merged plant mesh per part of the map; `glass` is shared. */
export interface Parts { solid: Record<ChunkId, Kit>; plants: Record<ChunkId, Plants>; glass: Kit }

const mid = (q: Quality) => q.id === 'medium';
/** Two arrays of 25 surfaces each: at 512 they take 70 MB with their smaller copies, at 640 it is 109. */
const texSize = (q: Quality) => (q.id === 'low' || TOUCH ? 512 : mid(q) ? 640 : 1024);
const tier = (q: Quality) => (q.id === 'low' ? 0 : mid(q) ? 1 : 2);
const pause = () => new Promise<void>(r => setTimeout(r));

export class World implements WorldModule {
  private ctx: Ctx;
  private shared = makeShared();
  private bakery?: Bakery;
  readonly built = builtMaterial(this.shared);
  readonly plant: THREE.MeshStandardMaterial;
  readonly glass = glassMaterial();
  private root = new THREE.Group();
  private gates: Gate[] = [];
  private open = new Map<AreaId, number>();
  private tier = -1;
  private bound?: Bakery;
  private job = 0;
  private town: Town; private townJob = 0; private play?: Play; private island?: Island; private col?: Collision;

  constructor(ctx: Ctx) {
    this.ctx = ctx; this.town = new Town(ctx); this.plant = plantMaterial(ctx); this.root.name = 'world';
    ctx.renderer.domElement.addEventListener('webglcontextrestored', () => { void this.bakery?.bake(); });
  }

  async init(progress: (p: number) => void = () => {}) {
    const q = this.ctx.quality;
    this.shared.uGrassFar.value = q.grassDistance; this.shared.uWear.value = q.id === 'low' ? 0 : 1;
    this.ctx.scene.add(this.root);
    const b = new Bakery(this.ctx.renderer, texSize(q));
    await b.bake(p => progress(p * 0.4));
    this.bakery = this.bound = b; bindBakery(this.shared, b);
    await this.assemble(q, p => progress(0.4 + p * 0.25));
    await this.town.build(this.built, this.tier, p => progress(0.65 + p * 0.35));
    this.play = new Play(this.ctx, this.built);
    if (ISLAND.on && !ISLAND.later) this.lay();
    progress(1);
  }
  /** The island round the town; again after a change of quality. */
  private lay() { const old = this.island, land = old?.leave(); this.island = new Island(this.ctx, this.shared, { built: this.built, plant: this.plant, glass: this.glass }); if (land) this.island.follow(land); if (this.col) this.island.solids(this.col); }
  /** Colliders that come and go with the island. */
  solids(col: Collision) { this.col = col; this.island?.solids(col); }
  /** Builds the island while the game may already be running; `adopt` makes its materials ready and puts it into the scene. */
  async begin(adopt: (o: THREE.Object3D) => Promise<void>) {
    if (!ISLAND.on || this.island) return; const q = this.ctx.quality.id, mats = { built: this.built, plant: this.plant, glass: this.glass }, run = Island.parts(this.ctx, this.shared, mats); let s = run.next(); while (!s.done) { await pause(); s = run.next(); }
    const isle = new Island(this.ctx, this.shared, mats, s.value); await adopt(isle.group); this.island = isle; if (this.col) isle.solids(this.col); isle.hurry(); if (q !== this.ctx.quality.id) this.lay();
  }
  /** Waits until everything round the camera is there. */
  async settle() { await this.island?.init(); }
  /** For the windows of homes: see Town.outlook. */
  outlook(x: number, y: number, z: number, roof = false) { return this.town.outlook(x, y, z, roof); }
  setTown(v: TownScene | null) { this.play?.set(v); }

  private async assemble(q: Quality, progress: (p: number) => void) {
    const job = ++this.job, t = this.tier = tier(q), detail = [0.45, 0.8, 1][t], dens = [0.2, 0.65, 1][t];
    const land = new Terrain(t === 0); land.prepare(); await pause();
    const g = land.sample, part = {} as Parts;
    part.solid = Object.fromEntries(CHUNKS.map((c, i) => [c, new Kit(g, detail, i * 13 + 5)])) as Parts['solid'];
    part.plants = Object.fromEntries(CHUNKS.map((c, i) => [c, new Plants(g, dens, i * 17 + 3)])) as Parts['plants'];
    part.glass = new Kit(g, detail, 99);
    const steps: (() => void)[] = !GARDEN ? ISLAND.on ? [] : [() => scenery(part, g)] : [
      () => cottage(part.solid.home, part.plants.home, part.glass),
      () => sellStation(part.solid.yard, part.plants.yard), () => shopStation(part.solid.yard, part.plants.yard, part.glass),
      () => fences(part), () => props(part), () => pondPlants(part, g), () => yardDressing(part), () => scenery(part, g),
    ];
    const group = new THREE.Group();
    for (let i = 0; i < steps.length; i++) { steps[i](); progress((i + 1) / (steps.length + 2)); await pause(); if (job !== this.job) return; }
    group.add(land.build(this.ctx, this.shared, ISLAND.on ? HOLE : undefined)); if (GARDEN) group.add(buildWater(this.ctx, g));
    await pause();
    const put = (geo: THREE.BufferGeometry, mat: THREE.Material, name: string, cast: boolean) => {
      const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); return m;
    };
    for (const c of CHUNKS) {
      if (part.solid[c].n) put(part.solid[c].build(), this.built, `solid-${c}`, c !== 'far' && (t > 0 || (c !== 'orchard' && c !== 'pond')));
      if (part.plants[c].n) put(part.plants[c].build(), this.plant, `plants-${c}`, c === 'home' && t > 0);
    }
    if (part.glass.n) put(part.glass.build(), this.glass, 'glass', false).renderOrder = 2;
    const gates = GARDEN ? buildGates(g, detail, this.built) : []; for (const x of gates) group.add(x.root);
    if (job !== this.job) { disposeGroup(group); return; }
    for (const c of [...this.root.children]) { this.root.remove(c); disposeGroup(c); }
    lightenAll(group); this.root.add(group); this.gates = gates;
    for (const x of gates) x.set(this.open.get(x.id) ?? 0);
    progress(1);
  }

  update(dt: number) {
    this.town.update(); this.play?.update(dt); this.island?.update(dt);
    // the wood hides the gardens from town
    const near = this.ctx.camera.position.z > -58; if (this.root.children[0]) for (const o of this.root.children[0].children) if (/^(solid|plants)-(yard|orchard|pond|estate)$|^(pond|gate|glass)$/.test(o.name)) o.visible = near; else if (o.name === 'land') for (const t of (o.children[0].userData.tiles as THREE.Object3D[] | undefined) ?? o.children) if (t.userData.lod) t.visible = (t.userData.lod === 'fine') === near;
    for (const g of this.gates) {
      const o = this.open.get(g.id); if (o === undefined || o >= 1) continue;
      const n = Math.min(1, o + dt / 2.2); this.open.set(g.id, n); g.set(n);
    }
  }
  openGate(id: AreaId, instant = false) {
    if (instant) { this.open.set(id, 1); this.gates.find(g => g.id === id)?.set(1); }
    else if (!this.open.has(id)) this.open.set(id, 0);
  }
  setQuality(q: Quality) {
    this.shared.uGrassFar.value = q.grassDistance; this.shared.uWear.value = q.id === 'low' ? 0 : 1;
    if (!this.bakery) return;
    if (texSize(q) !== this.bakery.size) {
      const b = this.bakery = new Bakery(this.ctx.renderer, texSize(q));
      void b.bake().then(() => { if (this.bakery !== b) { b.dispose(); return; } bindBakery(this.shared, b); this.bound?.dispose(); this.bound = b; });
    }
    if (this.island) this.lay();
    if (tier(q) !== this.tier) { void this.assemble(q, () => {}); const n = ++this.townJob; if (TOUCH) this.town.dispose(); /* no room for two towns at once */ const t = new Town(this.ctx); void t.build(this.built, tier(q), () => {}).then(() => { if (n !== this.townJob) { t.dispose(); return; } this.town.dispose(); this.town = t; }); }
  }
}
function disposeGroup(o: THREE.Object3D) { o.traverse(c => { if (c instanceof THREE.Mesh) { c.geometry.dispose(); if (c.name === 'terrain' || c.name === 'pond') (c.material as THREE.Material).dispose(); } }); }
