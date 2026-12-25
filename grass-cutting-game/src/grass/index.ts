import * as THREE from 'three';
import { AREAS, WORLD, inRect } from '../core/layout.ts';
import { heightAt } from '../core/ground.ts';
import type { Ctx, GrassModule, Quality } from '../core/types.ts';
import { Cuts } from './cuts.ts';
import { FRINGE_MAX, REGION, clumpTexture, fringeTexture, groundTexture, turfTexture } from './fields.ts';
import { bladePatch, flowerPatch, seedPatch, weedPatch } from './patches.ts';
import { plantMaterial, skinMaterial, type Kind, type Uniforms } from './shaders.ts';

/** One instanced draw: a patch of plants repeated over the tiles that currently need this detail level. */
interface Level { frac: number; mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.Material>; tiles: THREE.InstancedBufferAttribute; n: number; tris: number }
interface Layer {
  levels: Level[];
  /** Tiles closer than this always use level 0 (full detail). */
  near: number; r0: number; fall: number; far: number;
  /** Bits of tile state it needs: 1 tall, 2 mown, 4 fringe. */
  needs: number;
  mat: THREE.Material;
}

const TW = REGION.x1 - REGION.x0, TH = REGION.z1 - REGION.z0;
const OX = WORLD.x0 - REGION.x0, OZ = WORLD.z0 - REGION.z0; // cut mask tiles -> region tiles
const nextFrame = () => new Promise<void>(r => setTimeout(r, 0));

export class Grass implements GrassModule {
  private ctx: Ctx;
  private group = new THREE.Group();
  private cuts!: Cuts;
  private layers: Layer[] = [];
  private skin: THREE.Mesh | null = null;
  private shared: Uniforms = {};
  private perLayer: Uniforms[] = [];
  // tiles that can hold grass, struct of arrays
  private count = 0;
  private tx!: Float32Array; private tz!: Float32Array; private ty!: Float32Array;
  private area!: Uint8Array; private state!: Uint8Array;
  private tileOf!: Int32Array;
  private dirty = new Set<number>();
  private quality: Quality;
  private ready = false;
  private order!: Uint32Array; private dist!: Float32Array; private bins = new Uint32Array(130);
  private pv = new THREE.Matrix4(); private frustum = new THREE.Frustum(); private eye = new THREE.Vector3();
  /** Triangles and draw calls submitted by the last update, for tuning. */
  readonly stats = { tris: 0, draws: 0 };
  /** 'BLADE:12k/8k/...' triangles by layer and level. */
  describe() { return this.layers.map((l, i) => i + ':' + l.levels.map(v => Math.round(v.n * v.tris / 1000)).join('/')).join('  '); }

  constructor(ctx: Ctx) { this.ctx = ctx; this.quality = ctx.quality; }

  async init(progress: (p: number) => void = () => {}) {
    const { ctx } = this;
    this.cuts = new Cuts(ctx.mask);
    progress(0.1); await nextFrame();
    const ground = await groundTexture(nextFrame);
    progress(0.45);
    const fringe = await fringeTexture(nextFrame);
    progress(0.7);
    this.buildTiles(fringe);
    await nextFrame();
    const u = ctx.uniforms, M = ctx.mask.uniforms;
    this.shared = {
      uTime: u.uTime, uWind: u.uWind, uSunDir: u.uSunDir, uSunColor: u.uSunColor, uPlayer: u.uPlayer, uBlade: u.uBlade,
      uMaskOrigin: M.uMaskOrigin, uMaskSize: M.uMaskSize,
      uCut: { value: this.cuts.texture }, uFringe: { value: fringe.texture }, uFringeOrigin: { value: fringe.origin }, uFringeSize: { value: fringe.size },
      uGround: { value: ground.texture }, uGroundOrigin: { value: ground.origin }, uGroundSize: { value: ground.size },
      uClump: { value: clumpTexture() }, uTurf: { value: turfTexture(Math.min(1024, this.quality.textureSize), Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())) },
      uPx: { value: 0.002 }, uDist: { value: 50 },
    };
    this.cuts.onTile = (x, z) => { const t = this.tileOf[(z + OZ) * TW + x + OX]; if (t >= 0) this.dirty.add(t); };
    progress(0.8); await nextFrame();
    this.build(this.quality);
    ctx.scene.add(this.group);
    this.ready = true;
    progress(1);
  }

  private buildTiles(fr: { data: Uint8Array; w: number; step: number }) {
    const per = Math.round(1 / fr.step), x: number[] = [], z: number[] = [], a: number[] = [], s: number[] = [];
    this.tileOf = new Int32Array(TW * TH).fill(-1);
    for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
      let max = 0;
      for (let b = 0; b < per; b++) for (let c = 0; c < per; c++) max = Math.max(max, fr.data[(j * per + b) * fr.w + i * per + c]);
      const wx = REGION.x0 + i, wz = REGION.z0 + j, ai = AREAS.findIndex(q => inRect(q.rect, wx + 0.5, wz + 0.5));
      const st = (max * FRINGE_MAX / 255 > 0.02 ? 4 : 0) | (ai >= 0 ? this.cuts.tileState(i - OX, j - OZ) : 0);
      if (!st) continue;
      this.tileOf[j * TW + i] = x.length;
      x.push(wx); z.push(wz); a.push(ai < 0 ? 4 : ai); s.push(st);
    }
    this.count = x.length;
    this.tx = Float32Array.from(x); this.tz = Float32Array.from(z); this.area = Uint8Array.from(a); this.state = Uint8Array.from(s);
    this.ty = Float32Array.from(x, (v, i) => heightAt(v + 0.5, z[i] + 0.5));
    this.order = new Uint32Array(this.count); this.dist = new Float32Array(this.count);
  }

  private build(q: Quality) {
    this.disposeMeshes();
    const D = q.grassDistance, cheap = q.id === 'low', dens = q.grassDensity;
    const wide = Math.pow(0.8 / dens, 0.4);
    const hi = !cheap;
    this.shared.uDist.value = D;
    const make = (kind: Kind, needs: number, near: number, r0: number, fall: number, far: number, levels: [number, THREE.InstancedBufferGeometry][]) => {
      const own: Uniforms = { ...this.shared, uR0: { value: r0 }, uFall: { value: fall }, uFar: { value: far }, uWide: { value: wide } };
      const mat = plantMaterial(kind, own, cheap);
      const L: Level[] = levels.map(([frac, geo]) => {
        const tiles = new THREE.InstancedBufferAttribute(new Float32Array(this.count * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
        geo.setAttribute('aTile', tiles);
        const mesh = new THREE.Mesh(geo, mat), lv: Level = { frac, mesh, tiles, n: 0, tris: geo.index!.count / 3 };
        mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false;
        mesh.matrixAutoUpdate = false;
        // override passes (normals, depth) cannot run the grass vertex shader: draw nothing there
        mesh.onBeforeRender = (_r, _s, _c, _g, m) => { geo.instanceCount = (m as THREE.Material) === mat ? lv.n : 0; };
        this.group.add(mesh);
        return lv;
      });
      this.layers.push({ levels: L, near, r0, fall, far, needs, mat });
    };
    const nB = Math.round(1150 * dens), r0 = 2.6 + D * 0.062;
    make('BLADE', 5, hi ? 3.6 : 2, r0, 1.5, D, [
      [1, bladePatch(nB, 1, hi ? 5 : 4)], [1, bladePatch(nB, 1, 3)], [0.72, bladePatch(nB, 0.72, 3)], [0.48, bladePatch(nB, 0.48, 2)],
      [0.3, bladePatch(nB, 0.3, 2)], [0.18, bladePatch(nB, 0.18, 1)], [0.1, bladePatch(nB, 0.1, 1)], [0.055, bladePatch(nB, 0.055, 1)]]);
    const nT = Math.round(7500 * dens), farT = Math.min(28, D * 0.62);
    make('TURF', 2, 0, 2.2 + D * 0.03, 1.7, farT, [
      [1, bladePatch(nT, 1, 1)], [0.6, bladePatch(nT, 0.6, 1)], [0.35, bladePatch(nT, 0.35, 1)], [0.16, bladePatch(nT, 0.16, 1)], [0.06, bladePatch(nT, 0.06, 1)]]);
    const nS = Math.round(34 * Math.sqrt(dens));
    make('SEED', 5, 6, D * 0.2, 1.2, D * 0.85, [[1, seedPatch(nS, 1, hi ? 20 : 9, 3)], [1, seedPatch(nS, 1, 5, 1)], [0.6, seedPatch(nS, 0.6, 4, 1)], [0.32, seedPatch(nS, 0.32, 3, 1)]]);
    const nF = Math.round(13 * Math.sqrt(dens));
    make('FLOWER', 5, 7, D * 0.24, 1.1, D * 0.85, [[1, flowerPatch(nF, 1, 10, 3, true)], [1, flowerPatch(nF, 1, 6, 1, false)], [0.55, flowerPatch(nF, 0.55, 4, 1, false)]]);
    make('WEED', 7, 0, D * 0.16, 1.6, Math.min(24, D * 0.5), [[1, weedPatch(2, Math.round(34 * dens), 1)], [0.4, weedPatch(2, Math.round(34 * dens), 0.4)]]);
    this.buildSkin(hi ? 0.5 : 1, cheap);
  }

  private buildSkin(step: number, cheap: boolean) {
    const pos: number[] = [], nor: number[] = [], ar: number[] = [], idx: number[] = [];
    const usable = new Map<number, number>();
    AREAS.forEach((a, ai) => {
      const r = a.rect, w = Math.round((r.x1 - r.x0) / step), h = Math.round((r.z1 - r.z0) / step);
      usable.clear();
      const vert = (i: number, j: number) => {
        const key = j * (w + 1) + i;
        let v = usable.get(key);
        if (v === undefined) {
          const x = r.x0 + i * step, z = r.z0 + j * step, e = 0.25;
          const dx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), dz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz);
          v = pos.length / 3; usable.set(key, v);
          pos.push(x, heightAt(x, z), z); nor.push(-dx / l, 1 / l, -dz / l); ar.push(ai);
        }
        return v;
      };
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const t = this.tileOf[Math.floor(r.z0 + j * step - REGION.z0) * TW + Math.floor(r.x0 + i * step - REGION.x0)];
        if (t < 0) continue;
        const p = vert(i, j), q = vert(i + 1, j), s = vert(i, j + 1), u = vert(i + 1, j + 1);
        idx.push(p, s, q, q, s, u);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('aArea', new THREE.Float32BufferAttribute(ar, 1));
    g.setIndex(idx);
    this.skin = new THREE.Mesh(g, skinMaterial(this.shared, cheap));
    this.skin.receiveShadow = true;
    this.skin.renderOrder = 1; // after the blades, which hide most of it
    this.group.add(this.skin);
  }

  private disposeMeshes() {
    for (const l of this.layers) { l.mat.dispose(); for (const v of l.levels) { v.mesh.geometry.dispose(); this.group.remove(v.mesh); } }
    this.layers = [];
    if (this.skin) { this.skin.geometry.dispose(); (this.skin.material as THREE.Material).dispose(); this.group.remove(this.skin); this.skin = null; }
  }

  setQuality(q: Quality) {
    const old = this.quality;
    this.quality = q;
    if (!this.ready || (old.id === q.id && old.grassDensity === q.grassDensity && old.grassDistance === q.grassDistance)) return;
    if (old.textureSize !== q.textureSize) {
      (this.shared.uTurf.value as THREE.Texture).dispose();
      this.shared.uTurf.value = turfTexture(Math.min(1024, q.textureSize), Math.min(8, this.ctx.renderer.capabilities.getMaxAnisotropy()));
    }
    this.build(q);
  }

  update(_dt: number) {
    if (!this.ready) return;
    this.cuts.update(this.ctx.uniforms.uBlade.value);
    if (this.dirty.size) {
      for (const t of this.dirty) this.state[t] = (this.state[t] & 4) | this.cuts.tileState(this.tx[t] - WORLD.x0, this.tz[t] - WORLD.z0);
      this.dirty.clear();
    }
    this.cull();
  }

  /** Pick the visible tiles, nearest first (so the depth test rejects most hidden blades), and deal them out to levels. */
  private cull() {
    const cam = this.ctx.camera, { tx, ty, tz, dist, order, bins } = this;
    cam.updateWorldMatrix(true, false);
    this.eye.setFromMatrixPosition(cam.matrixWorld);
    this.pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
    this.frustum.setFromProjectionMatrix(this.pv);
    this.shared.uPx.value = (2 * Math.tan((cam.fov * Math.PI) / 360) / cam.zoom) / this.ctx.renderer.domElement.height;
    const { x: ex, y: ey, z: ez } = this.eye, far = this.quality.grassDistance;
    // side planes only; the far plane is handled by distance
    const P = this.frustum.planes, R = 1.35;
    bins.fill(0);
    let n = 0;
    const seen = order;
    const vis = this.visTmp.length >= this.count ? this.visTmp : (this.visTmp = new Uint32Array(this.count));
    for (let i = 0; i < this.count; i++) {
      const x = tx[i] + 0.5, y = ty[i] + 0.4, z = tz[i] + 0.5;
      const dx = x - ex, dy = y - ey, dz = z - ez, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > (far + 1) * (far + 1)) continue;
      let out = false;
      for (let p = 0; p < 4; p++) { const q = P[p]; if (q.normal.x * x + q.normal.y * y + q.normal.z * z + q.constant < -R) { out = true; break; } }
      if (out) continue;
      const d = Math.sqrt(d2);
      dist[i] = d; vis[n++] = i;
      bins[Math.min(128, d | 0) + 1]++;
    }
    for (let b = 1; b < bins.length; b++) bins[b] += bins[b - 1];
    for (let k = 0; k < n; k++) { const i = vis[k]; seen[bins[Math.min(128, dist[i] | 0)]++] = i; }

    this.stats.tris = this.skin ? this.skin.geometry.index!.count / 3 : 0; this.stats.draws = 1;
    for (const l of this.layers) {
      for (const v of l.levels) v.n = 0;
      for (let k = 0; k < n; k++) {
        const i = seen[k];
        if (!(this.state[i] & l.needs)) continue;
        const outside = this.area[i] === 4, dens = outside ? 0.6 : 1;
        const dn = Math.max(0.3, dist[i] - 0.85);
        if (dn > l.far) break;
        let lv = 0;
        if (dn > l.near) {
          const want = Math.min(1, Math.min(1.25, Math.pow(l.r0 / dn, l.fall)) * dens);
          for (let c = l.levels.length - 1; c > 0; c--) if (l.levels[c].frac >= want) { lv = c; break; }
        }
        const v = l.levels[lv], a = v.tiles.array as Float32Array, o = v.n++ * 4;
        a[o] = tx[i]; a[o + 1] = tz[i]; a[o + 2] = this.area[i]; a[o + 3] = dens;
      }
      for (const v of l.levels) {
        v.mesh.visible = v.n > 0;
        v.mesh.geometry.instanceCount = v.n;
        if (!v.n) continue;
        v.tiles.clearUpdateRanges(); v.tiles.addUpdateRange(0, v.n * 4); v.tiles.needsUpdate = true;
        this.stats.tris += v.n * v.tris; this.stats.draws++;
      }
    }
  }
  private visTmp = new Uint32Array(0);
}
