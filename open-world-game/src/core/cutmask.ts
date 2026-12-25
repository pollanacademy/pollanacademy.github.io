import * as THREE from 'three';
import { AREAS, WORLD, areaAt, growthAt, type AreaId } from './layout.ts';
import { fbm, vnoise } from './noise.ts';

/** Grass that has been mown keeps this fraction of its height. */
export const STUBBLE = 0.1;
export const CELL = 0.125;
export const MASK_W = Math.round((WORLD.x1 - WORLD.x0) / CELL);
export const MASK_H = Math.round((WORLD.z1 - WORLD.z0) / CELL);
/** One square metre of full, dense grass is worth this many units. */
const UNITS_PER_M2 = 10;

export interface CutResult {
  /** Units of grass removed, by area. */
  byArea: Partial<Record<AreaId, number>>;
  total: number;
  /** 0..1 how thick the grass under the blade was before this cut. Drives engine load and sound. */
  load: number;
}

/**
 * The state of every patch of grass, on the CPU for gameplay and as an RG8 texture for shaders.
 *   R = height now   (0..1 of full height)
 *   G = natural height at this spot (0..1), 0 where nothing grows
 * Texture v runs along +Z. uv = (xz - origin) / size.
 */
export class CutMask {
  readonly data = new Uint8Array(MASK_W * MASK_H * 2);
  readonly texture: THREE.DataTexture;
  readonly uniforms: { uCutMask: { value: THREE.Texture }; uMaskOrigin: { value: THREE.Vector2 }; uMaskSize: { value: THREE.Vector2 } };
  private areaIdx = new Uint8Array(MASK_W * MASK_H);
  private full: number[] = AREAS.map(() => 0);
  private left: number[] = AREAS.map(() => 0);
  private frac = new Float32Array(MASK_W * MASK_H); // sub-byte cutting progress
  private regrowing = new Map<number, number>();
  /** Areas whose grass may be cut, in AREAS order. Stops the bar reaching over a fence. */
  readonly allowed: boolean[] = AREAS.map(() => true);

  constructor() {
    for (let j = 0; j < MASK_H; j++) for (let i = 0; i < MASK_W; i++) {
      const x = WORLD.x0 + (i + 0.5) * CELL, z = WORLD.z0 + (j + 0.5) * CELL, k = j * MASK_W + i;
      const a = areaAt(x, z), g = a ? growthAt(x, z) : 0;
      if (!a || g <= 0.02) continue;
      const n = 0.62 + 0.5 * (fbm(x * 0.16, z * 0.16, 3) - 0.3) + 0.26 * (vnoise(x * 0.9, z * 0.9) - 0.5);
      const v = Math.round(255 * Math.min(1, Math.max(0.3, n)) * (0.35 + 0.65 * g));
      this.data[k * 2] = this.data[k * 2 + 1] = v;
      this.areaIdx[k] = AREAS.indexOf(a) + 1;
      this.full[AREAS.indexOf(a)] += v - this.stub(v);
    }
    this.left = this.full.slice();
    const t = new THREE.DataTexture(this.data, MASK_W, MASK_H, THREE.RGFormat, THREE.UnsignedByteType);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.unpackAlignment = 1;
    t.onUpdate = () => { this.wholePending = false; };
    t.needsUpdate = true;
    this.texture = t;
    this.uniforms = {
      uCutMask: { value: t },
      uMaskOrigin: { value: new THREE.Vector2(WORLD.x0, WORLD.z0) },
      uMaskSize: { value: new THREE.Vector2(WORLD.x1 - WORLD.x0, WORLD.z1 - WORLD.z0) },
    };
  }

  private stub(v: number) { return Math.round(v * STUBBLE); }
  private static unit = (UNITS_PER_M2 * CELL * CELL) / 255;

  /** Units of grass in an area when nothing has been cut. */
  totalUnits(id: AreaId) { return this.full[AREAS.findIndex(a => a.id === id)] * CutMask.unit; }
  /** 0 = untouched, 1 = everything mown. */
  progress(id: AreaId) { const i = AREAS.findIndex(a => a.id === id); return 1 - this.left[i] / this.full[i]; }
  heightFrac(x: number, z: number) {
    const i = Math.floor((x - WORLD.x0) / CELL), j = Math.floor((z - WORLD.z0) / CELL);
    return i < 0 || j < 0 || i >= MASK_W || j >= MASK_H ? 0 : this.data[(j * MASK_W + i) * 2] / 255;
  }

  /**
   * Sweep a cutting bar from (ax,az) to (bx,bz). The bar is `half` wide to each side of `yaw`
   * and `depth` metres deep. `rate` is how much height (0..1) a blade loses per second.
   * `limit` caps the units removed (free space in the bag).
   */
  cut(ax: number, az: number, bx: number, bz: number, yaw: number, half: number, depth: number, rate: number, dt: number, limit: number): CutResult {
    const res: CutResult = { byArea: {}, total: 0, load: 0 };
    if (limit <= 0) return res;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
    const pad = Math.hypot(half, depth) + CELL;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - pad - WORLD.x0) / CELL)), i1 = Math.min(MASK_W - 1, Math.ceil((Math.max(ax, bx) + pad - WORLD.x0) / CELL));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - pad - WORLD.z0) / CELL)), j1 = Math.min(MASK_H - 1, Math.ceil((Math.max(az, bz) + pad - WORLD.z0) / CELL));
    const mx = bx - ax, mz = bz - az;
    const moveF = mx * fx + mz * fz, moveR = mx * rx + mz * rz;
    let touched = 0, thick = 0, r0 = MASK_H, r1 = -1;
    const drop = 255 * rate * dt;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * MASK_W + i, ai = this.areaIdx[k];
      if (!ai || !this.allowed[ai - 1]) continue;
      const px = WORLD.x0 + (i + 0.5) * CELL - ax, pz = WORLD.z0 + (j + 0.5) * CELL - az;
      const f = px * fx + pz * fz, r = px * rx + pz * rz;
      // closest approach of the moving bar centre, in bar space
      const L2 = moveF * moveF + moveR * moveR;
      const t = L2 > 1e-9 ? Math.min(1, Math.max(0, (f * moveF + r * moveR) / L2)) : 0;
      if (Math.abs(f - moveF * t) > depth / 2 + CELL * 0.5 || Math.abs(r - moveR * t) > half) continue;
      const g = this.data[k * 2 + 1], h = this.data[k * 2], floor = this.stub(g);
      touched++;
      if (h <= floor) continue;
      thick += (h - floor) / 255;
      const want = this.frac[k] + drop, take = Math.min(h - floor, Math.floor(want));
      this.frac[k] = take < h - floor ? want - take : 0;
      if (take <= 0) continue;
      const u = take * CutMask.unit;
      if (res.total + u > limit) { res.load = 1; j = j1 + 1; break; }
      this.data[k * 2] = h - take;
      this.left[ai - 1] -= take;
      const id = AREAS[ai - 1].id;
      res.byArea[id] = (res.byArea[id] ?? 0) + u;
      res.total += u;
      if (j < r0) r0 = j; if (j > r1) r1 = j;
    }
    if (touched && !res.load) res.load = Math.min(1, thick / touched);
    if (r1 >= r0) this.markRows(r0, r1);
    return res;
  }

  /** True until the next upload when the whole texture must go up, not just some rows. */
  private wholePending = true;
  private markWhole() { this.wholePending = true; this.texture.clearUpdateRanges(); this.texture.needsUpdate = true; }
  /**
   * three uploads one row per range and counts four values per pixel whatever the format,
   * so ranges here are in units of 4 * pixels even though this texture is RG.
   */
  private markRows(r0: number, r1: number) {
    if (r1 - r0 > 60) return this.markWhole();
    if (!this.wholePending) for (let r = r0; r <= r1; r++) this.texture.addUpdateRange(r * MASK_W * 4, MASK_W * 4);
    this.texture.needsUpdate = true;
  }

  /** Let an area grow back over `seconds`. Call tick() every frame while anything is growing. */
  regrow(id: AreaId, seconds = 6) { this.regrowing.set(AREAS.findIndex(a => a.id === id), seconds); }
  isRegrowing(id: AreaId) { return this.regrowing.has(AREAS.findIndex(a => a.id === id)); }
  private acc = 0;
  tick(dt: number) {
    if (!this.regrowing.size) return;
    this.acc += dt;
    if (this.acc < 0.05) return;
    const step = this.acc; this.acc = 0;
    for (const [ai, secs] of this.regrowing) {
      const add = Math.max(1, Math.round((255 * step) / secs));
      const r = AREAS[ai].rect;
      let left = 0, growing = false;
      const i0 = (r.x0 - WORLD.x0) / CELL, i1 = (r.x1 - WORLD.x0) / CELL, j0 = (r.z0 - WORLD.z0) / CELL, j1 = (r.z1 - WORLD.z0) / CELL;
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const k = j * MASK_W + i;
        if (this.areaIdx[k] !== ai + 1) continue;
        const g = this.data[k * 2 + 1], h = Math.min(g, this.data[k * 2] + add);
        this.data[k * 2] = h; this.frac[k] = 0;
        if (h < g) growing = true;
        left += Math.max(0, h - this.stub(g));
      }
      this.left[ai] = left;
      this.markRows(j0, j1 - 1);
      if (!growing) this.regrowing.delete(ai);
    }
  }

  /** Compact save: remaining height per cell in 16 steps, run-length encoded, base64. */
  serialize(): string {
    const out: number[] = [];
    let prev = -1, run = 0;
    const flush = () => { while (run > 0) { const n = Math.min(16, run); out.push((prev << 4) | (n - 1)); run -= n; } };
    for (let k = 0; k < this.areaIdx.length; k++) {
      if (!this.areaIdx[k]) continue;
      const g = this.data[k * 2 + 1], q = Math.round((15 * this.data[k * 2]) / g);
      if (q === prev) run++; else { flush(); prev = q; run = 1; }
    }
    flush();
    let s = '';
    for (let i = 0; i < out.length; i += 8192) s += String.fromCharCode(...out.slice(i, i + 8192));
    return btoa(s);
  }
  deserialize(str: string): boolean {
    let s: string;
    try { s = atob(str); } catch { return false; }
    const cells: number[] = [];
    for (let k = 0; k < this.areaIdx.length; k++) if (this.areaIdx[k]) cells.push(k);
    let n = 0;
    for (let i = 0; i < s.length; i++) n += (s.charCodeAt(i) & 15) + 1;
    if (n !== cells.length) return false; // the layout changed since this save
    let p = 0;
    this.left.fill(0);
    for (let i = 0; i < s.length; i++) {
      const b = s.charCodeAt(i), q = b >> 4;
      for (let c = (b & 15) + 1; c > 0; c--) {
        const k = cells[p++], g = this.data[k * 2 + 1], fl = this.stub(g);
        const h = q >= 15 ? g : Math.max(fl, Math.round((g * q) / 15));
        this.data[k * 2] = q <= 2 ? fl : h;
        this.left[this.areaIdx[k] - 1] += this.data[k * 2] - fl;
      }
    }
    this.markWhole();
    return true;
  }
}
