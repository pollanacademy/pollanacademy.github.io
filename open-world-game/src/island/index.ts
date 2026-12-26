import * as THREE from 'three';
import type { Collision } from '../core/collide.ts';
import { INDOORS } from '../core/town.ts';
import type { Ctx } from '../core/types.ts';
import type { Shared } from '../world/materials.ts';
import { Grass } from './grass.ts';
import { Land } from './land.ts';
import { Roads } from './roads.ts';
import { makeMaps } from './soil.ts';
import { Squares, shelter } from './squares.ts';
import { Wayside, wayside } from './wayside.ts';
import { drain } from '../env/atlas.ts';
import { heightAt } from '../core/ground.ts';
import { LAYERS } from './data.ts';
import { controls, layer } from './grid.ts';
// everybody who builds a part of the island registers it when his file is loaded
import './mountain.ts';
import './lookout.ts';
import './summit.ts';
import '../town/academy.ts';
import '../town/oldquarter.ts';
import './country/index.ts';
import './gardens.ts';
import './zoo.ts';
import './signplaces.ts';
import '../city/district.ts';
import '../coast/index.ts';
import '../venues/index.ts';
import '../hamlets/index.ts';
import '../quarters/index.ts';
import '../shores/index.ts';

// between the houses of the town one sees little of the land: coarser pieces do, and fewer of them
shelter((x, y, z) => { const e = Math.min(95 - Math.abs(x), z + 235, -38 - z); return y > 22 || e < 0 ? 1 : 1 - 0.55 * Math.min(1, e / 30); });
/** Metres round the player that are there when the game opens. */
const FIRST = 240;
interface Mats { built: THREE.Material; plant: THREE.Material; glass: THREE.Material }
const tierOf = (ctx: Ctx) => ({ low: 0, medium: 1, high: 2, ultra: 2 })[ctx.quality.id];
/** Penguin Island round the town: land and sea, roads, and the squares that come and go. */
export class Island {
  readonly group = new THREE.Group(); readonly land: Land; readonly squares: Squares; readonly roads: Roads; readonly grass: Grass; readonly wayside: Wayside; private ctx: Ctx; private eye = new THREE.Vector3(); private past: Land | null = null; private late = false;
  constructor(ctx: Ctx, shared: Shared, mats: Mats, parts = drain(Island.parts(ctx, shared, mats))) {
    const q = ctx.quality.id; this.ctx = ctx; this.group.name = 'island'; [this.land, this.roads, this.wayside] = parts; this.squares = new Squares(this.group, q, undefined, { root: this.group, ctx, quality: q, tier: tierOf(ctx), built: mats.built, plant: mats.plant, glass: mats.glass, shared }); this.grass = new Grass(ctx); this.group.add(this.land.group, this.roads.group, this.wayside.group, this.grass.mesh);
  }
  /** The long work before the island can stand, in steps that a running game hardly notices. */
  static *parts(ctx: Ctx, shared: Shared, mats: Mats): Generator<void, [Land, Roads, Wayside]> {
    controls(); yield; for (const l of LAYERS) { layer(l); yield; } const maps = makeMaps(); yield; heightAt(0, 0); yield; const land = new Land(ctx, shared, maps); yield; const roads = new Roads(shared, maps, mats.built, tierOf(ctx)); yield; wayside(); yield; return [land, roads, new Wayside(mats.built, tierOf(ctx))];
  }
  private beat = 1 / 60;
  /** Goes on being built with more time per frame until all is there. */
  hurry() { this.late = true; }
  /** Builds what is close to the camera before the game opens; what lies further out comes while it runs, most of it behind the title. */
  async init() { this.look(); this.wayside.update(this.eye); for (let i = 0; i < 40 && !this.grass.update(this.eye, 40); i++) await new Promise(r => setTimeout(r)); for (let i = 0; i < 400 && !this.land.update(this.eye, 12, FIRST); i++) await new Promise(r => setTimeout(r)); for (let i = 0; i < 400; i++) { this.squares.update(this.eye.x, this.eye.z, 12); if (!this.squares.openIn(FIRST / 2)) break; await new Promise(r => setTimeout(r)); } this.ctx.scene.add(this.group); this.late = true; }
  solids(col: Collision) { this.squares.solids(col); }
  private look() { this.ctx.camera.getWorldPosition(this.eye); }
  /** Building takes what the frame has left over: little when frames are already late, so that driving stays smooth. */
  update(dt = 0.016) { this.look(); if (this.eye.x > INDOORS) return; this.beat += (Math.min(dt, 0.05) - this.beat) * 0.1; const room = Math.max(0.3, Math.min(1, (0.0215 - this.beat) / 0.006)), done = this.land.update(this.eye, this.late ? 4.5 * room : 2); this.roads.update(this.eye); this.wayside.update(this.eye); this.grass.update(this.eye, 1); this.squares.update(this.eye.x, this.eye.z, this.late ? 4 * room : 2, this.eye, dt);
    if (this.past) { if (done) { this.group.remove(this.past.group); this.past.dispose(); this.past = null; this.land.group.visible = true; } else this.past.update(this.eye, 1); }
    if (done && !this.squares.open) this.late = false; }
  /** Takes everything away but the ground in view (of the island before, if this one is not finished yet), which the next island goes on showing until its own is finished. */
  leave(): Land { this.squares.clear(); this.roads.dispose(); this.wayside.dispose(); this.grass.dispose(); this.ctx.scene.remove(this.group); const seen = this.past ?? this.land; if (this.past) this.land.dispose(); this.past = null; return seen; }
  /** Comes after another island while the game goes on, when the quality level changes. */
  follow(past: Land) { this.past = past; this.late = true; this.group.add(past.group); this.land.group.visible = false; this.ctx.scene.add(this.group); }
  dispose() { this.leave().dispose(); }
}
