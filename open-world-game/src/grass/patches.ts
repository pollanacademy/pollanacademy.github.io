/**
 * One square metre of plants as plain geometry, drawn many times with one instanced call per detail level.
 * Plants are ordered by `rank`, so any prefix of a patch is an evenly spread, thinner version of it.
 *   position = shape coordinates (see shaders.ts), normal.xy = part id + extra, aSeed = x, z, rank, random
 */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';

class Builder {
  pos: number[] = []; part: number[] = []; seed: number[] = []; idx: number[] = [];
  s = [0, 0, 0, 0];
  get n() { return this.pos.length / 3; }
  v(x: number, y: number, z: number, p = 0, e = 0) { this.pos.push(x, y, z); this.part.push(p, e, 0); this.seed.push(...this.s); return this.n - 1; }
  /** Tapered strip: `segs` pieces ending in a point. */
  strip(segs: number, z = 0, part = 0, t0 = 0, t1 = 1) {
    const b = this.n;
    for (let i = 0; i < segs; i++) { const t = t0 + ((t1 - t0) * i) / segs; this.v(-1, t, z, part); this.v(1, t, z, part); }
    this.v(0, t1, z, part);
    for (let i = 0; i < segs - 1; i++) { const a = b + i * 2; this.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const a = b + (segs - 1) * 2;
    this.idx.push(a, a + 1, a + 2);
  }
  build() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    // in `normal`, because three compiles flat shading for geometry without that attribute
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.part, 3));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(this.seed, 4));
    g.setIndex(this.n > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.instanceCount = 0;
    return g;
  }
}

/** Runs `make` for the first `frac` of `count` plants. */
function scatter(count: number, frac: number, seed: number, make: (b: Builder, i: number, r: () => number) => void) {
  const b = new Builder(), r = rng(seed), jit = 0.45 / Math.sqrt(count), n = Math.max(1, Math.ceil(count * frac));
  for (let i = 0; i < n; i++) {
    // R2 low-discrepancy points plus jitter: even cover at every density, no visible lattice
    const x = (0.5 + i * 0.7548776662466927 + (r() - 0.5) * jit * 2) % 1, z = (0.5 + i * 0.5698402909980532 + (r() - 0.5) * jit * 2) % 1;
    b.s = [x, z, (i + 0.5) / count, r()];
    make(b, i, r);
  }
  return b.build();
}

export const bladePatch = (count: number, frac: number, segs: number) => scatter(count, frac, 3, b => b.strip(segs));

/** Stem plus spikelets. position = along the head, along the spikelet, side; extra = angle round the stem. */
export const seedPatch = (count: number, frac: number, spikes: number, segs: number) => scatter(count, frac, 5, (b, _i, r) => {
  b.strip(segs);
  for (let k = 0; k < spikes; k++) {
    const a = (k + 0.2 + 0.5 * r()) / spikes, ang = k * 2.39996 + r() * 0.5;
    const o = b.v(a, 0, 0, 1, ang); b.v(a, 0.45, -1, 1, ang); b.v(a, 0.45, 1, 1, ang); b.v(a, 1, 0, 1, ang);
    b.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  }
});

/** Stem, petals (radius, side, index) and a domed eye (radius, height, angle). */
export const flowerPatch = (count: number, frac: number, petals: number, segs: number, eye: boolean) => scatter(count, frac, 7, b => {
  b.strip(segs);
  for (let k = 0; k < petals; k++) {
    const a = (k / petals) * Math.PI * 2, o = b.v(0.1, 0, k, 1, a);
    b.v(0.72, -1, k, 1, a); b.v(0.72, 1, k, 1, a); b.v(1, 0, k, 1, a);
    b.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
  }
  if (!eye) return;
  const o = b.v(0, 1, 0, 2);
  for (let k = 0; k < 6; k++) b.v(1, 0, (k / 6) * Math.PI * 2, 2);
  for (let k = 0; k < 6; k++) b.idx.push(o, o + 1 + k, o + 1 + ((k + 1) % 6));
});

/** Broad-leaved rosettes (dock, plantain) and clover. */
export const weedPatch = (rosettes: number, clover: number, frac: number) => {
  const total = rosettes + clover;
  return scatter(total, frac, 9, (b, i) => {
    if (i % Math.round(total / rosettes) === 0) {
      for (let l = 0; l < 7; l++) {
        const o = b.n, S = 3;
        for (let k = 0; k < S; k++) { const t = k / S; b.v(-1, t, l, 0); b.v(0, t, l, 0); b.v(1, t, l, 0); }
        b.v(0, 1, l, 0);
        for (let k = 0; k < S - 1; k++) for (let c = 0; c < 2; c++) { const a = o + k * 3 + c; b.idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
        const a = o + (S - 1) * 3;
        b.idx.push(a, a + 1, a + 3, a + 1, a + 2, a + 3);
      }
    } else {
      b.strip(1, 0, 2);
      for (let l = 0; l < 3; l++) {
        const o = b.v(0, 0, l, 1); b.v(-1, 0.62, l, 1); b.v(1, 0.62, l, 1); b.v(0, 0.95, l, 1);
        b.idx.push(o, o + 1, o + 3, o, o + 3, o + 2);
      }
    }
  });
};
