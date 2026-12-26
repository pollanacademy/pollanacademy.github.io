import * as THREE from 'three';
import type { Collision } from '../core/collide.ts';
import { INDOORS } from '../core/town.ts';
import type { Ctx } from '../core/types.ts';
import type { Shared } from '../world/materials.ts';
import { Grass } from './grass.ts';
import { Land } from './land.ts';
import { Roads } from './roads.ts';
import { makeMaps } from './soil.ts';
import { Squares } from './squares.ts';
import { Wayside } from './wayside.ts';
// everybody who builds a part of the island registers it when his file is loaded
import './mountain.ts';
import './lookout.ts';
import '../town/academy.ts';
import '../town/oldquarter.ts';
import './country/index.ts';
import './gardens.ts';
import '../city/district.ts';

/** Penguin Island round the town: land and sea, roads, and the squares that come and go. */
export class Island {
  readonly group = new THREE.Group(); readonly land: Land; readonly squares: Squares; readonly roads: Roads; readonly grass: Grass; readonly wayside: Wayside; private ctx: Ctx; private eye = new THREE.Vector3(); private past: Land | null = null; private late = false;
  constructor(ctx: Ctx, shared: Shared, mats: { built: THREE.Material; plant: THREE.Material; glass: THREE.Material }) {
    const maps = makeMaps(), q = ctx.quality.id; this.ctx = ctx; this.group.name = 'island'; this.land = new Land(ctx, shared, maps); this.roads = new Roads(shared, maps, mats.built, q === 'low' ? 0 : q === 'medium' ? 1 : 2); this.squares = new Squares(this.group, ctx.quality.id, undefined, { root: this.group, ctx, quality: ctx.quality.id, tier: q === 'low' ? 0 : q === 'medium' ? 1 : 2, built: mats.built, plant: mats.plant, glass: mats.glass, shared }); this.grass = new Grass(ctx); this.wayside = new Wayside(mats.built, q === 'low' ? 0 : q === 'medium' ? 1 : 2); this.group.add(this.land.group, this.roads.group, this.wayside.group, this.grass.mesh);
  }
  /** Builds everything round the camera before the game opens. */
  async init() { this.look(); this.wayside.update(this.eye); for (let i = 0; i < 40 && !this.grass.update(this.eye, 40); i++) await new Promise(r => setTimeout(r)); for (let i = 0; i < 400 && !this.land.update(this.eye, 12); i++) await new Promise(r => setTimeout(r)); for (let i = 0; i < 400; i++) { this.squares.update(this.eye.x, this.eye.z, 12); if (!this.squares.open) break; await new Promise(r => setTimeout(r)); } this.ctx.scene.add(this.group); }
  solids(col: Collision) { this.squares.solids(col); }
  private look() { this.ctx.camera.getWorldPosition(this.eye); }
  update(dt = 0.016) { this.look(); if (this.eye.x > INDOORS) return; const done = this.land.update(this.eye, this.late ? 8 : 2); this.roads.update(this.eye); this.wayside.update(this.eye); this.grass.update(this.eye, 1); this.squares.update(this.eye.x, this.eye.z, this.late ? 6 : 2, this.eye, dt);
    if (this.past) { if (done) { this.group.remove(this.past.group); this.past.dispose(); this.past = null; this.land.group.visible = true; } else this.past.update(this.eye, 1); }
    if (done && !this.squares.open) this.late = false; }
  /** Takes everything away but the ground in view (of the island before, if this one is not finished yet), which the next island goes on showing until its own is finished. */
  leave(): Land { this.squares.clear(); this.roads.dispose(); this.wayside.dispose(); this.grass.dispose(); this.ctx.scene.remove(this.group); const seen = this.past ?? this.land; if (this.past) this.land.dispose(); this.past = null; return seen; }
  /** Comes after another island while the game goes on, when the quality level changes. */
  follow(past: Land) { this.past = past; this.late = true; this.group.add(past.group); this.land.group.visible = false; this.ctx.scene.add(this.group); }
  dispose() { this.leave().dispose(); }
}
