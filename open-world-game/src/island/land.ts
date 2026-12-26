import * as THREE from 'three';
import { SEA_Y } from '../core/town.ts';
import { heightAt } from '../core/ground.ts';
import { fitStreams } from './height.ts';
import { covered, dipAt, openness } from './squares.ts';
import { seaMaterial } from '../town/sea.ts';
import type { Ctx, QualityId } from '../core/types.ts';
import type { Shared } from '../world/materials.ts';
import { amount } from './grid.ts';
import { RIVERS, eachRoad } from './plan.ts';
import { HOLE, soilMaterial, type Maps } from './soil.ts';

/** The smallest tile is 128 m, the largest 2048 m. */
const LEAF = 128, TOP = 4, EDGE = 4096;
/** Cells along a side of every tile, whatever its size, and `cut`: a tile is cut in four when it is nearer than this many times its own size. */
const FINE: Record<QualityId, { cells: number; cut: number }> = { low: { cells: 48, cut: 0.6 }, medium: { cells: 56, cut: 0.8 }, high: { cells: 64, cut: 1.2 }, ultra: { cells: 80, cut: 1.6 } };
/** Open sea is one drawing for all tiles together: squares of 4 x 4 cells each. */
const SEA_N = 4, SEA_TILES = 220;

interface Tile { l: number; i: number; j: number; x: number; z: number; size: number; y0: number; y1: number; land?: THREE.Mesh; water?: THREE.Mesh; open?: boolean; kids?: Tile[]; ready: boolean; used: number }

/** The ground must not show through the asphalt: where a road runs, the mesh lies a little lower than what feet and wheels stand on. */
function sunk(x: number, z: number, cell: number): number {
  let s = 0; eachRoad(x, z, (r, i, _t, d) => { const e = d - r.half[i] - cell * 0.75; if (e < 0.6) s = Math.max(s, (0.10 + cell * 0.06) * Math.min(1, (0.6 - e) / 0.6)); }); return s;
}

/** All land and water, as tiles that get finer towards the camera. Tiles are worked out on the way, a few per frame. */
export class Land {
  readonly group = new THREE.Group();
  private soil: THREE.Material; private soilHole: THREE.Material; private sea: THREE.Material; private cut: number; private view = 1; private n: number; private ocean: THREE.Mesh; private rivers: THREE.Mesh[] = []; private spread = ''; private run?: Generator<void, void>; private shadow: boolean;
  private roots: Tile[] = []; private index: THREE.BufferAttribute; private frame = 0; private made = 0; private list: Tile[] = [];
  constructor(ctx: Ctx, shared: Shared, maps: Maps) {
    const q = ctx.quality.id, low = q === 'low'; this.group.name = 'land'; this.cut = FINE[q].cut; const N = this.n = FINE[q].cells; this.shadow = true;
    this.soil = soilMaterial(shared, maps, low, false); this.soilHole = soilMaterial(shared, maps, low, true); this.sea = seaMaterial(ctx, true); this.streams();
    const w = N + 1, idx: number[] = [], quad = (a: number, b: number, c: number, d: number) => idx.push(a, c, b, b, c, d);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * w + i; if ((i + j) & 1) quad(a, a + 1, a + w, a + w + 1); else idx.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); }
    // skirts: a hanging edge hides the small gaps between tiles of different size
    const s = w * w; for (let i = 0; i < N; i++) { const t = [i, i + 1], b = [N * w + i, N * w + i + 1], l = [i * w, (i + 1) * w], r = [i * w + N, (i + 1) * w + N]; quad(s + i, s + i + 1, t[0], t[1]); quad(b[0], b[1], s + w + i, s + w + i + 1); idx.push(l[0], s + 2 * w + i, l[1], l[1], s + 2 * w + i, s + 2 * w + i + 1); idx.push(r[0], r[1], s + 3 * w + i, r[1], s + 3 * w + i + 1, s + 3 * w + i); }
    this.index = new THREE.BufferAttribute(new Uint16Array(idx), 1);
    const og = new THREE.BufferGeometry(), sw = SEA_N + 1, count = SEA_TILES * sw * sw, oi: number[] = []; for (let t = 0; t < SEA_TILES; t++) for (let j = 0; j < SEA_N; j++) for (let i = 0; i < SEA_N; i++) { const a = t * sw * sw + j * sw + i; oi.push(a, a + sw, a + 1, a + 1, a + sw, a + sw + 1); }
    const fill = (n: number, v: number[]) => { const f = new Float32Array(count * n); for (let i = 0; i < count; i++) f.set(v, i * n); return new THREE.BufferAttribute(f, n); };
    og.setAttribute('position', fill(3, [0, 0, 0])); og.setAttribute('normal', fill(3, [0, 1, 0])); og.setAttribute('aDepth', fill(1, [9])); og.setAttribute('aFresh', fill(1, [0])); og.setIndex(oi); og.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9000);
    this.ocean = new THREE.Mesh(og, this.sea); this.ocean.name = 'open sea'; this.ocean.frustumCulled = this.ocean.matrixAutoUpdate = false; this.ocean.renderOrder = 1; this.group.add(this.ocean);
    const size = LEAF << TOP; for (let x = -EDGE; x < EDGE; x += size) for (let z = -EDGE; z < EDGE; z += size) this.roots.push(this.tile(TOP, x / size, z / size));
  }
  private tile(l: number, i: number, j: number): Tile { const size = LEAF << l; return { l, i, j, size, x: i * size, z: j * size, y0: -12, y1: 200, ready: false, used: 0 }; }

  /** Works out one tile, a few rows at a time. */
  private *make(t: Tile): Generator<void, void> {
    const N = this.n, c = t.size / N, w = N + 1, W = w + 2, H = new Float32Array(W * W), e = c; let lo = 1e9, hi = -1e9; this.made++;
    for (let j = 0; j < W; j++) { for (let i = 0; i < W; i++) H[j * W + i] = heightAt(t.x + (i - 1) * e, t.z + (j - 1) * e); if (j % 6 === 5) yield; }
    const n = w * w, pos = new Float32Array((n + 4 * w) * 3), nor = new Int8Array((n + 4 * w) * 4), dep = new Float32Array(n), fresh = new Uint8Array(n), wet = new Uint8Array(n); let deep = true;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (!i && j % 12 === 11) yield; const k = j * w + i, q = (j + 1) * W + i + 1, h = H[q], x = t.x + i * c, z = t.z + j * c; lo = Math.min(lo, h); hi = Math.max(hi, h); if (h > SEA_Y - 7.5) deep = false;
      const dx = (H[q + 1] - H[q - 1]) / (2 * e), dz = (H[q + W] - H[q - W]) / (2 * e), m = 127 / Math.hypot(dx, 1, dz);
      pos[k * 3] = x; pos[k * 3 + 1] = h - (h > SEA_Y - 1 ? Math.max(sunk(x, z, c), dipAt(x, z)) : 0); pos[k * 3 + 2] = z; nor[k * 4] = -dx * m; nor[k * 4 + 1] = m; nor[k * 4 + 2] = -dz * m;
      dep[k] = SEA_Y - h; wet[k] = h < SEA_Y + 0.35 ? 1 : 0; fresh[k] = h < SEA_Y + 1 ? 255 * amount('fresh', x, z) : 0;
    }
    const drop = c * 0.9 + 0.4, hang = (at: number, k: number) => { const p = n + at; pos[p * 3] = pos[k * 3]; pos[p * 3 + 1] = pos[k * 3 + 1] - drop; pos[p * 3 + 2] = pos[k * 3 + 2]; for (let a = 0; a < 3; a++) nor[p * 4 + a] = nor[k * 4 + a]; };
    for (let i = 0; i < w; i++) { hang(i, i); hang(w + i, N * w + i); hang(2 * w + i, i * w); hang(3 * w + i, i * w + N); }
    t.y0 = lo - drop; t.y1 = hi; const sphere = new THREE.Sphere(new THREE.Vector3(t.x + t.size / 2, (lo + hi) / 2, t.z + t.size / 2), Math.hypot(t.size * 0.7072, (hi - lo) / 2 + drop));
    const put = (g: THREE.BufferGeometry, m: THREE.Material, name: string) => { g.boundingSphere = sphere; const o = new THREE.Mesh(g, m); o.name = name; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; o.visible = false; o.receiveShadow = this.shadow; this.group.add(o); return o; };
    if (!deep) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setIndex(this.index);
      // left out: what lies under water too deep to look through, and close by also what a district covers with ground of its own
      const under = !t.l && Array.from({ length: 25 }, (_, k) => k).some(k => covered(t.x + (k % 5) * t.size / 4, t.z + Math.floor(k / 5) * t.size / 4));
      if (under || lo < SEA_Y - 6.2) {
        const hid = new Uint8Array(n), own: number[] = [], all = this.index.array; for (let j = 0; j < w; j++) { if (under && j % 12 === 11) yield; for (let i = 0; i < w; i++) hid[j * w + i] = dep[j * w + i] > 6.2 || under && covered(t.x + i * c, t.z + j * c) ? 1 : 0; }
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * w + i; if (hid[a] && hid[a + 1] && hid[a + w] && hid[a + w + 1]) continue; const q = a - j; for (let k = q * 6; k < q * 6 + 6; k++) own.push(all[k]); }
        if (own.length < N * N * 6) { if (own.length) for (let k = N * N * 6; k < all.length; k++) own.push(all[k]); g.setIndex(own); }
      }
      const hole = t.x < HOLE.x1 && t.x + t.size > HOLE.x0 && t.z < HOLE.z1 && t.z + t.size > HOLE.z0; if (g.index!.count) t.land = put(g, hole ? this.soilHole : this.soil, 'soil'); else g.dispose();
    }
    t.open = deep && t.l > 0; if (lo < SEA_Y + 0.35 && !t.open) {
      const p = new Float32Array(n * 3), idx: number[] = []; for (let k = 0; k < n; k++) { p[k * 3] = pos[k * 3]; p[k * 3 + 1] = SEA_Y; p[k * 3 + 2] = pos[k * 3 + 2]; }
      const cell = (i: number, j: number, st: number) => { const a = j * w + i, b = a + st, d = a + w * st, f = d + st; if (wet[a] + wet[b] + wet[d] + wet[f]) idx.push(a, d, b, b, d, f); };
      for (let j = 0; j < N; j += 4) for (let i = 0; i < N; i += 4) { let calm = deep; if (!calm && t.l) { calm = true; for (let q = 0; q < 25 && calm; q++) calm = dep[(j + Math.floor(q / 5)) * w + i + (q % 5)] > 2.5; } if (calm) cell(i, j, 4); else for (let q = 0; q < 16; q++) cell(i + (q & 3), j + (q >> 2), 1); } // far out, over deep water, one piece does for sixteen
      if (idx.length) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aDepth', new THREE.BufferAttribute(dep, 1)); g.setAttribute('aFresh', new THREE.BufferAttribute(fresh, 1, true));
        const up = new Int8Array(n * 4); for (let k = 0; k < n; k++) up[k * 4 + 1] = 127; g.setAttribute('normal', new THREE.BufferAttribute(up, 4, true)); g.setIndex(idx); t.water = put(g, this.sea, 'water'); t.water.renderOrder = 1;
      }
    }
    t.ready = true;
  }
  private free(t: Tile) { for (const k of t.kids ?? []) this.free(k); t.kids = undefined; for (const m of [t.land, t.water]) if (m) { this.group.remove(m); m.geometry.dispose(); } t.land = t.water = undefined; t.ready = t.open = false; }
  private show(t: Tile) { this.list.push(t); if (t.land) t.land.visible = true; if (t.water) t.water.visible = true; t.used = this.frame; }

  /** Picks the tiles for this eye. `ms`: how long it may go on making new ones. True when nothing is missing. */
  update(eye: { x: number; y: number; z: number }, ms: number): boolean {
    this.frame++; { const k = openness(eye.x, eye.y, eye.z); this.view = this.frame < 3 ? k : this.view + Math.max(-0.01, Math.min(0.01, k - this.view)); }
    for (const t of this.list) { if (t.land) t.land.visible = false; if (t.water) t.water.visible = false; } this.list.length = 0;
    const want: { t: Tile; d: number }[] = [], gap = (t: Tile) => Math.hypot(Math.max(t.x - eye.x, 0, eye.x - t.x - t.size), Math.max(t.y0 - eye.y, 0, eye.y - t.y1), Math.max(t.z - eye.z, 0, eye.z - t.z - t.size));
    const walk = (t: Tile) => {
      t.used = this.frame; const d = gap(t);
      if (t.l > 0 && d < t.size * this.cut * this.view) {
        t.kids ??= [0, 1, 2, 3].map(k => this.tile(t.l - 1, t.i * 2 + (k & 1), t.j * 2 + (k >> 1)));
        if (t.kids.every(k => k.ready)) { for (const k of t.kids) walk(k); return; }
        for (const k of t.kids) if (!k.ready) want.push({ t: k, d: gap(k) / k.size });
      }
      this.show(t);
    };
    const end = performance.now() + ms; for (const t of this.roots) { if (!t.ready) for (const _ of this.make(t)); walk(t); } this.sheet();
    want.sort((a, b) => a.d - b.d); let i = 0; while (this.run || i < want.length) { this.run ??= this.make(want[i++].t); if (this.run.next().done) { this.run = undefined; while (i < want.length && want[i].t.ready) i++; } if (performance.now() > end) break; }
    if (this.frame % 120 === 0) for (const t of this.roots) this.tidy(t);
    return !want.length && !this.run;
  }
  /** Puts the open sea of all tiles in view into one drawing. */
  private sheet() {
    const L = this.list.filter(t => t.open).slice(0, SEA_TILES), name = L.map(t => `${t.l}${t.i},${t.j}`).join(); if (name === this.spread) return; this.spread = name;
    const g = this.ocean.geometry, a = g.attributes.position as THREE.BufferAttribute, p = a.array as Float32Array, w = SEA_N + 1; let k = 0;
    for (const t of L) for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { p[k++] = t.x + (t.size * i) / SEA_N; p[k++] = SEA_Y; p[k++] = t.z + (t.size * j) / SEA_N; }
    a.clearUpdateRanges(); a.addUpdateRange(0, k); a.needsUpdate = true; g.setDrawRange(0, L.length * SEA_N * SEA_N * 6); this.ocean.visible = L.length > 0;
  }
  /** The rivers that run down from the mountain lie above the sea: a strip of water each, as wide as its bed. */
  private streams() {
    fitStreams(); const COLS = this.n < 24 ? 8 : 12, runs = RIVERS.filter(r => r.falls);
    // how far inside the water of a stream, in metres
    const into = (r: (typeof RIVERS)[number], x: number, z: number) => { let m = -9; for (let i = 0; i + 1 < r.n; i++) { const dx = r.x[i + 1] - r.x[i], dz = r.z[i + 1] - r.z[i], t = Math.max(0, Math.min(1, ((x - r.x[i]) * dx + (z - r.z[i]) * dz) / (dx * dx + dz * dz || 1))); m = Math.max(m, r.half[i] + (r.half[i + 1] - r.half[i]) * t + 1.6 - Math.hypot(r.x[i] + dx * t - x, r.z[i] + dz * t - z)); } return m; };
    const soft = (v: number, w: number) => { const t = Math.max(0, Math.min(1, v / w)); return t * t * (3 - 2 * t); };
    runs.forEach((r, me) => {
      const pos: number[] = [], dep: number[] = [], fresh: number[] = [], less: number[] = [], nor: number[] = [], idx: number[] = [], W = COLS + 1; let rows = 0;
      const tan = (i: number) => { const a = Math.max(0, i - 1), b = Math.min(r.n - 1, i + 1), dx = r.x[b] - r.x[a], dz = r.z[b] - r.z[a], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l, (r.y[b] - r.y[a]) / l]; };
      const row = (i: number, t: number) => {
        const e = Math.min(r.n - 1, i + 1), mix = (v: ArrayLike<number>) => v[i] + (v[e] - v[i]) * t, p = tan(i), q = tan(e), ux = p[0] + (q[0] - p[0]) * t, uz = p[1] + (q[1] - p[1]) * t, fall = p[2] + (q[2] - p[2]) * t, y = mix(r.y), w = mix(r.half) + 1.6, n = Math.hypot(1, fall);
        for (let k = 0; k < W; k++) { const s = Math.sin((k / COLS - 0.5) * Math.PI), x = mix(r.x) - uz * s * w, z = mix(r.z) + ux * s * w; pos.push(x, y, z); dep.push(Math.max(-0.2, y - heightAt(x, z))); fresh.push(1); nor.push(-fall * ux / n, 1 / n, -fall * uz / n);
          // where two streams meet, one sheet fades out exactly as the other fades in
          let gone = 0; runs.forEach((o, i2) => { if (i2 === me) return; const d = into(o, x, z), own = w - Math.abs(s) * w; if (d <= 0) return; gone = Math.max(gone, me > i2 ? Math.max(soft(d, 5), 1 - soft(own, 3)) : (1 - soft(own, 5)) * soft(d, 3)); }); less.push(gone); }
        if (rows++) for (let k = 0; k < COLS; k++) { const q = pos.length / 3 - 2 * W + k; idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W); }
      };
      for (let i = 0; i < r.n; i++) { if (r.y[i] < SEA_Y + 0.03 && rows) break; const l = i + 1 < r.n ? Math.hypot(r.x[i + 1] - r.x[i], r.z[i + 1] - r.z[i]) : 0, n = Math.max(1, Math.round(l / 2.6)); row(i, 0); if (i + 1 < r.n && r.y[i + 1] >= SEA_Y + 0.03) for (let q = 1; q < n; q++) row(i, q / n); }
      const g = new THREE.BufferGeometry(), f = (n: string, v: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); f('position', pos, 3); f('normal', nor, 3); f('aDepth', dep, 1); f('aFresh', fresh, 1); f('aLess', less, 1); g.setIndex(idx); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.sea); m.name = 'river'; m.renderOrder = 1 - me * 0.01; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.receiveShadow = this.shadow; this.group.add(m); this.rivers.push(m);
    });
  }
  /** Forgets what has not been seen for a while. */
  private tidy(t: Tile) { if (!t.kids) return; if (t.kids.every(k => this.frame - k.used > 600)) { for (const k of t.kids) this.free(k); t.kids = undefined; return; } for (const k of t.kids) this.tidy(k); }
  stats() { return { shown: this.list.length, made: this.made, kept: this.group.children.length }; }
  dispose() { this.run = undefined; for (const t of this.roots) this.free(t); this.ocean.geometry.dispose(); for (const r of this.rivers) r.geometry.dispose(); this.soil.dispose(); this.soilHole.dispose(); this.sea.dispose(); }
}
