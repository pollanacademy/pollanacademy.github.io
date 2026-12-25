/**
 * The grass module's own copy of the cut mask, plus which way the mower was going.
 *   r = height now, g = natural height (as in CutMask), ba = mowing direction xz (128 = none)
 * It exists for the stripes, and because three only uploads partial ranges correctly for RGBA textures.
 */
import * as THREE from 'three';
import { CELL, MASK_H, MASK_W, STUBBLE, type CutMask } from '../core/cutmask.ts';
import { AREAS, WORLD } from '../core/layout.ts';

const WIN = 2.6; // metres round the bar that are checked every time the mask changes
export class Cuts {
  readonly data = new Uint8Array(MASK_W * MASK_H * 4).fill(128);
  readonly texture: THREE.DataTexture;
  /** Bumped for each 1 m tile whose contents changed. Cells per tile side = 1 / CELL. */
  onTile: (tx: number, tz: number) => void = () => {};
  private mask: CutMask;
  private seen = -1;
  private uploaded = false;
  private bx = 0; private bz = 0; private dx = 0; private dz = -1;

  constructor(mask: CutMask) {
    this.mask = mask;
    const t = new THREE.DataTexture(this.data, MASK_W, MASK_H, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    this.texture = t;
    t.onUpdate = () => { this.uploaded = true; };
    this.sync(0, MASK_W - 1, 0, MASK_H - 1, false);
    t.needsUpdate = true;
  }

  /** Copy changed cells of a window. Returns how many changed. */
  private sync(i0: number, i1: number, j0: number, j1: number, stamp: boolean): number {
    const src = this.mask.data, d = this.data, T = Math.round(1 / CELL);
    const sx = Math.round(128 + 127 * this.dx), sz = Math.round(128 + 127 * this.dz);
    let total = 0;
    for (let j = j0; j <= j1; j++) {
      let a = -1, b = -1, tile = -1;
      for (let i = i0; i <= i1; i++) {
        const k = j * MASK_W + i, h = src[k * 2], o = k * 4;
        if (d[o] === h && d[o + 1] === src[k * 2 + 1]) continue;
        if (stamp && h < d[o]) { d[o + 2] = sx; d[o + 3] = sz; }
        else if (h > d[o]) d[o + 2] = d[o + 3] = 128;
        d[o] = h; d[o + 1] = src[k * 2 + 1];
        if (a < 0) a = i; b = i; total++;
        const t = Math.floor(i / T);
        if (t !== tile) { tile = t; this.onTile(t, Math.floor(j / T)); }
      }
      // the very first upload has to be a whole one
      if (a >= 0 && this.uploaded) this.texture.addUpdateRange((j * MASK_W + a) * 4, (b - a + 1) * 4);
    }
    if (total) this.texture.needsUpdate = true;
    return total;
  }

  update(blade: THREE.Vector3) {
    const mx = blade.x - this.bx, mz = blade.y - this.bz, l = Math.hypot(mx, mz);
    if (l > 1.5) { this.bx = blade.x; this.bz = blade.y; }
    else if (l > 0.02) {
      this.dx += (mx / l - this.dx) * 0.35; this.dz += (mz / l - this.dz) * 0.35;
      const n = Math.hypot(this.dx, this.dz) || 1; this.dx /= n; this.dz /= n;
      this.bx = blade.x; this.bz = blade.y;
    }
    const v = this.mask.texture.version;
    if (v === this.seen) return;
    const first = this.seen < 0;
    this.seen = v;
    const cell = (p: number, o: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor((p - o) / CELL)));
    // no pending ranges = the whole mask was replaced (a loaded save), or this change was already uploaded
    const near = first || !this.mask.texture.updateRanges.length ? 0 : this.sync(cell(blade.x - WIN, WORLD.x0, MASK_W), cell(blade.x + WIN, WORLD.x0, MASK_W),
      cell(blade.y - WIN, WORLD.z0, MASK_H), cell(blade.y + WIN, WORLD.z0, MASK_H), true);
    // that and growing back touch cells far from the bar
    if (!near || AREAS.some(a => this.mask.isRegrowing(a.id))) this.sync(0, MASK_W - 1, 0, MASK_H - 1, false);
  }

  /** 1 = some tall grass, 2 = some mown grass, 3 = both, 0 = nothing grows here. */
  tileState(tx: number, tz: number): number {
    const T = Math.round(1 / CELL), d = this.data;
    let s = 0;
    // one cell of margin, because the shader blends across cells
    for (let j = Math.max(0, tz * T - 1); j <= Math.min(MASK_H - 1, tz * T + T); j++) for (let i = Math.max(0, tx * T - 1); i <= Math.min(MASK_W - 1, tx * T + T); i++) {
      const o = (j * MASK_W + i) * 4, g = d[o + 1];
      if (!g) continue;
      s |= d[o] > g * (STUBBLE + 0.08) ? 1 : 2;
      if (s === 3) return 3;
    }
    return s;
  }
}
