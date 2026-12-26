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
import { HOLE, soilMaterial, type Maps, type Tiles } from './soil.ts';

/** The smallest tile is 128 m, the largest 2048 m. */
const LEAF = 128, TOP = 4, EDGE = 4096;
/** Cells along a side of every tile, whatever its size, and `cut`: a tile is cut in four when it is nearer than this many times its own size. */
const FINE: Record<QualityId, { cells: number; cut: number }> = { low: { cells: 48, cut: 0.6 }, medium: { cells: 56, cut: 0.8 }, high: { cells: 64, cut: 1.2 }, ultra: { cells: 80, cut: 1.6 } };
/** From this many times its own size away a tile is drawn with half the corners. */
const ROUGH = 1;
/** So many tiles of land are kept at once, each a layer of one picture. A graphics card has at least 256. */
const SLOTS: Record<QualityId, number> = { low: 144, medium: 176, high: 256, ultra: 256 };
/** Open sea is one drawing for all tiles together: squares of 4 x 4 cells each. */
const SEA_N = 4, SEA_TILES = 220;

interface Tile { l: number; i: number; j: number; x: number; z: number; size: number; y0: number; y1: number; slot: number; hole: boolean; water: number; ball: THREE.Sphere; open?: boolean; /** drawn with every second corner only */ rough?: boolean; /** all of it lies under water */ drowned?: boolean; kids?: Tile[]; ready: boolean; used: number }

/** The ground must not show through the asphalt: where a road runs, the mesh lies a little lower than what feet and wheels stand on. */
function sunk(x: number, z: number, cell: number): number {
  let s = 0; eachRoad(x, z, (r, i, _t, d) => { const e = d - r.half[i] - cell * 0.75; if (e < 0.6) s = Math.max(s, (0.10 + cell * 0.06) * Math.min(1, (0.6 - e) / 0.6)); }); return s;
}

/** All land and water, as tiles that get finer towards the camera. Tiles are worked out on the way, a few per frame. */
export class Land {
  readonly group = new THREE.Group();
  private soil: THREE.Material; private soilHole: THREE.Material; private sea: THREE.Material; private cut: number; private view = 1; private n: number; private ocean: THREE.Mesh; private rivers: THREE.Mesh[] = []; private spread = ''; private run?: Generator<void, void>; private shadow: boolean;
  private roots: Tile[] = []; private frame = 0; private made = 0; private busy?: Tile; /** No room for finer pieces until this frame. */ private tight = 0; private list: Tile[] = []; private ctx: Ctx; private frustum = new THREE.Frustum(); private box = new THREE.Box3(); private a = new THREE.Vector3(); private b = new THREE.Vector3();
  private pic: THREE.DataArrayTexture; private slots: number[]; private nets: { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: THREE.InstancedBufferAttribute; span: THREE.InstancedBufferAttribute }[]; private wet: THREE.BatchedMesh; private room = { v: 60000, i: 240000 };
  constructor(ctx: Ctx, shared: Shared, maps: Maps) {
    const q = ctx.quality.id, low = q === 'low', N = this.n = FINE[q].cells, w = N + 1; this.ctx = ctx; this.group.name = 'land'; this.cut = FINE[q].cut; this.shadow = true;
    this.pic = new THREE.DataArrayTexture(new Uint8Array(w * w * 4 * SLOTS[q]), w, w, SLOTS[q]); this.pic.needsUpdate = true; this.slots = Array.from({ length: SLOTS[q] }, (_, i) => SLOTS[q] - 1 - i); const tiles: Tiles = { cells: N, uTiles: { value: this.pic } };
    this.soil = soilMaterial(shared, maps, low, false, tiles); this.soilHole = soilMaterial(shared, maps, low, true, tiles); this.sea = seaMaterial(ctx, true); this.streams();
    const idx: number[] = [], net: number[] = [], quad = (a: number, b: number, c: number, d: number) => idx.push(a, c, b, b, c, d);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * w + i; if ((i + j) & 1) quad(a, a + 1, a + w, a + w + 1); else idx.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); }
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) net.push(i, j, 0); for (const f of [(i: number) => [i, 0], (i: number) => [i, N], (i: number) => [0, i], (i: number) => [N, i]]) for (let i = 0; i < w; i++) net.push(...f(i), 1);
    // skirts: a hanging edge hides the small gaps between tiles of different size
    const s = w * w; for (let i = 0; i < N; i++) { const t = [i, i + 1], b = [N * w + i, N * w + i + 1], l = [i * w, (i + 1) * w], r = [i * w + N, (i + 1) * w + N]; quad(s + i, s + i + 1, t[0], t[1]); quad(b[0], b[1], s + w + i, s + w + i + 1); idx.push(l[0], s + 2 * w + i, l[1], l[1], s + 2 * w + i, s + 2 * w + i + 1); idx.push(r[0], r[1], s + 3 * w + i, r[1], s + 3 * w + i + 1, s + 3 * w + i); }
    const corner = new THREE.Float32BufferAttribute(net, 3), index = new THREE.BufferAttribute(new Uint16Array(idx), 1);
    // the same net with every second corner only, for the further half of every ring
    const half: number[] = [], v = (i: number, j: number) => j * w + i, put = (a: number, b: number, c: number, d: number) => half.push(a, c, b, b, c, d); for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) { const a = v(i, j), b = v(i + 2, j), c = v(i, j + 2), d = v(i + 2, j + 2); if ((i + j) & 2) put(a, b, c, d); else half.push(a, c, d, a, d, b); }
    for (let i = 0; i < N; i += 2) { put(s + i, s + i + 2, i, i + 2); put(v(i, N), v(i + 2, N), s + w + i, s + w + i + 2); half.push(v(0, i), s + 2 * w + i, v(0, i + 2), v(0, i + 2), s + 2 * w + i, s + 2 * w + i + 2); half.push(v(N, i), v(N, i + 2), s + 3 * w + i, v(N, i + 2), s + 3 * w + i + 2, s + 3 * w + i); }
    const rough = new THREE.BufferAttribute(new Uint16Array(half), 1);
    this.nets = ([[this.soil, index], [this.soilHole, index], [this.soil, rough], [this.soilHole, rough]] as const).map(([m, index]) => { const geo = new THREE.InstancedBufferGeometry(), dyn = (n: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(SLOTS[q] * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; }, at = dyn(4), span = dyn(2); geo.setAttribute('position', corner); geo.setAttribute('aTile', at); geo.setAttribute('aSpan', span); geo.setIndex(index); geo.instanceCount = 0;
      const mesh = new THREE.Mesh(geo, m); mesh.name = 'soil'; mesh.frustumCulled = mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false; mesh.receiveShadow = this.shadow; this.group.add(mesh); return { mesh, geo, at, span }; });
    this.wet = new THREE.BatchedMesh(300, this.room.v, this.room.i, this.sea); this.wet.name = 'water'; this.wet.sortObjects = false; this.wet.frustumCulled = this.wet.matrixAutoUpdate = this.wet.matrixWorldAutoUpdate = false; this.wet.renderOrder = 1; this.wet.receiveShadow = this.shadow; this.group.add(this.wet);
    const og = new THREE.BufferGeometry(), sw = SEA_N + 1, count = SEA_TILES * sw * sw, oi: number[] = []; for (let t = 0; t < SEA_TILES; t++) for (let j = 0; j < SEA_N; j++) for (let i = 0; i < SEA_N; i++) { const a = t * sw * sw + j * sw + i; oi.push(a, a + sw, a + 1, a + 1, a + sw, a + sw + 1); }
    const fill = (n: number, v: number[]) => { const f = new Float32Array(count * n); for (let i = 0; i < count; i++) f.set(v, i * n); return new THREE.BufferAttribute(f, n); };
    og.setAttribute('position', fill(3, [0, 0, 0])); og.setAttribute('normal', fill(3, [0, 1, 0])); og.setAttribute('aDepth', fill(1, [9])); og.setAttribute('aFresh', fill(1, [0])); og.setIndex(oi); og.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9000);
    this.ocean = new THREE.Mesh(og, this.sea); this.ocean.name = 'open sea'; this.ocean.frustumCulled = this.ocean.matrixAutoUpdate = false; this.ocean.renderOrder = 1; this.group.add(this.ocean);
    const size = LEAF << TOP; for (let x = -EDGE; x < EDGE; x += size) for (let z = -EDGE; z < EDGE; z += size) this.roots.push(this.tile(TOP, x / size, z / size));
  }
  private tile(l: number, i: number, j: number): Tile { const size = LEAF << l; return { l, i, j, size, x: i * size, z: j * size, y0: -12, y1: 200, ready: false, used: 0, slot: -1, hole: false, water: -1, ball: new THREE.Sphere() }; }

  /** Works out one tile, a few rows at a time. */
  private *make(t: Tile): Generator<void, void> {
    const N = this.n, c = t.size / N, w = N + 1, W = w + 2, H = new Float32Array(W * W), e = c; let lo = 1e9, hi = -1e9; this.made++; this.busy = t;
    for (let j = 0; j < W; j++) { for (let i = 0; i < W; i++) H[j * W + i] = heightAt(t.x + (i - 1) * e, t.z + (j - 1) * e); if (j % 6 === 5) yield; }
    const n = w * w, Y = new Float32Array(n), nor = new Uint8Array(n * 2), dep = new Float32Array(n), fresh = new Uint8Array(n), wet = new Uint8Array(n); let deep = true;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      if (!i && j % 12 === 11) yield; const k = j * w + i, q = (j + 1) * W + i + 1, h = H[q], x = t.x + i * c, z = t.z + j * c; if (h > SEA_Y - 7.5) deep = false;
      const dx = (H[q + 1] - H[q - 1]) / (2 * e), dz = (H[q + W] - H[q - W]) / (2 * e), m = 127 / Math.hypot(dx, 1, dz);
      Y[k] = h - (h > SEA_Y - 1 ? Math.max(sunk(x, z, t.l && !((i | j) & 1) ? c * 2 : c), dipAt(x, z)) : 0); lo = Math.min(lo, Y[k]); hi = Math.max(hi, Y[k]); nor[k * 2] = Math.round(128 - dx * m); nor[k * 2 + 1] = Math.round(128 - dz * m);
      dep[k] = SEA_Y - h; wet[k] = h < SEA_Y + 0.35 ? 1 : 0; fresh[k] = h < SEA_Y + 1 ? 255 * amount('fresh', x, z) : 0;
    }
    const low = lo; t.y1 = hi; t.drowned = hi < SEA_Y - 0.6; if (!deep) {
      // sunk away: what lies under water too deep to look through, and close by also what a district covers with ground of its own
      const under = !t.l && Array.from({ length: 25 }, (_, k) => k).some(k => covered(t.x + (k % 5) * t.size / 4, t.z + Math.floor(k / 5) * t.size / 4)); let left = true;
      if (under || lo < SEA_Y - 6.2) {
        const hid = new Uint8Array(n); for (let j = 0; j < w; j++) { if (under && j % 12 === 11) yield; for (let i = 0; i < w; i++) hid[j * w + i] = dep[j * w + i] > 6.2 || under && covered(t.x + i * c, t.z + j * c) ? 1 : 0; }
        left = hid.includes(0); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { let all = true; for (let b = Math.max(0, j - 1); b <= Math.min(N, j + 1) && all; b++) for (let a = Math.max(0, i - 1); a <= Math.min(N, i + 1) && all; a++) all = !!hid[b * w + a]; if (all) { Y[j * w + i] -= 30; lo = Math.min(lo, Y[j * w + i]); } }
      }
      if (left) {
        if (!this.slots.length) this.spare(); const slot = this.slots.pop(); if (slot === undefined) { this.tight = this.frame + 120; return; } // no room: the coarser piece stays until something further away is given up
        const d = this.pic.image.data as Uint8Array, o = slot * n * 4, r = Math.max(0.01, hi - lo); for (let k = 0; k < n; k++) { const v = Math.round((Y[k] - lo) / r * 65535); d[o + k * 4] = v >> 8; d[o + k * 4 + 1] = v & 255; d[o + k * 4 + 2] = nor[k * 2]; d[o + k * 4 + 3] = nor[k * 2 + 1]; }
        this.pic.addLayerUpdate(slot); this.pic.needsUpdate = true; t.slot = slot; t.hole = t.x < HOLE.x1 && t.x + t.size > HOLE.x0 && t.z < HOLE.z1 && t.z + t.size > HOLE.z0;
      }
    }
    t.y0 = lo; t.y1 = hi; t.ball.set(new THREE.Vector3(t.x + t.size / 2, (low + hi) / 2, t.z + t.size / 2), Math.hypot(t.size * 0.7072, (hi - low) / 2 + c + 1));
    t.open = deep && t.l > 0; if (low < SEA_Y + 0.35 && !t.open) {
      const idx: number[] = [], cell = (i: number, j: number, st: number) => { const a = j * w + i, b = a + st, d = a + w * st, f = d + st; if (wet[a] + wet[b] + wet[d] + wet[f]) idx.push(a, d, b, b, d, f); };
      for (let j = 0; j < N; j += 4) for (let i = 0; i < N; i += 4) { let calm = deep; if (!calm && t.l) { calm = true; for (let q = 0; q < 25 && calm; q++) calm = dep[(j + Math.floor(q / 5)) * w + i + (q % 5)] > 2.5; } if (calm) cell(i, j, 4); else for (let q = 0; q < 16; q++) cell(i + (q & 3), j + (q >> 2), 1); } // far out, over deep water, one piece does for sixteen
      if (idx.length) {
        const to = new Map<number, number>(), p: number[] = [], D: number[] = [], F: number[] = []; for (let q = 0; q < idx.length; q++) { const k = idx[q]; let v = to.get(k); if (v === undefined) { to.set(k, v = to.size); p.push(t.x + (k % w) * c, SEA_Y, t.z + Math.floor(k / w) * c); D.push(dep[k]); F.push(fresh[k]); } idx[q] = v; } // only the corners that are used
        const g = new THREE.BufferGeometry(), up = new Int8Array(D.length * 4); for (let k = 1; k < up.length; k += 4) up[k] = 127; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(up, 4, true)); g.setAttribute('aDepth', new THREE.Float32BufferAttribute(D, 1)); g.setAttribute('aFresh', new THREE.BufferAttribute(new Uint8Array(F), 1, true)); g.setIndex(idx); t.water = this.pour(g);
      }
    }
    t.ready = true;
  }
  /** Puts one more piece of water into the drawing of all of them. */
  private pour(g: THREE.BufferGeometry): number {
    const b = this.wet, add = () => { const id = b.addGeometry(g); const at = b.addInstance(id); b.setVisibleAt(at, false); return at; }, full = () => b.unusedVertexCount < g.attributes.position.count || b.unusedIndexCount < g.index!.count;
    if (b.instanceCount >= b.maxInstanceCount) b.setInstanceCount(b.maxInstanceCount * 2); if (full()) b.optimize(); if (full()) { this.room.v = Math.ceil(this.room.v * 1.5) + g.attributes.position.count; this.room.i = Math.ceil(this.room.i * 1.5) + g.index!.count; b.setGeometrySize(this.room.v, this.room.i); }
    return add();
  }
  private drop(t: Tile) { if (t.slot >= 0) this.slots.push(t.slot); if (t.water >= 0) this.wet.deleteGeometry(this.wet.getGeometryIdAt(t.water)); t.slot = t.water = -1; t.ready = t.open = false; }
  private free(t: Tile) { if (t === this.busy) { this.run = this.busy = undefined; } for (const k of t.kids ?? []) this.free(k); t.kids = undefined; this.drop(t); }
  /** Gives up the pieces that have not been seen for longest, to make room for one. */
  private spare() { let old: Tile | undefined, when = this.frame - 2; const look = (t: Tile) => { if (!t.kids) return; const last = Math.max(...t.kids.map(k => k.used)); if (last < when && t.kids.every(k => !k.kids && k !== this.busy)) { when = last; old = t; } t.kids.forEach(look); }; this.roots.forEach(look); if (old) { for (const k of old.kids!) this.free(k); old.kids = undefined; } }
  private show(t: Tile, d: number) { this.list.push(t); t.used = this.frame; t.rough = t.drowned || d > t.size * ROUGH * (t.rough ? 1 : 1.08) * Math.max(0.6, this.view); }
  /** Of the pieces chosen, those the camera sees, the near ones first. */
  private lay(eye: { x: number; z: number }) {
    const cam = this.ctx.camera, seen: Tile[] = []; this.frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const far = (t: Tile) => Math.hypot(t.ball.center.x - eye.x, t.ball.center.z - eye.z) - t.size * 0.7;
    for (const t of this.list) if (t.slot >= 0 && this.frustum.intersectsBox(this.box.set(this.a.set(t.x, t.y0 - 3, t.z), this.b.set(t.x + t.size, t.y1 + 1, t.z + t.size)))) seen.push(t); seen.sort((a, b) => far(a) - far(b)); this.nets.forEach((o, h) => { let n = 0; for (const t of seen) if (t.hole === !!(h & 1) && t.rough === h > 1) { o.at.setXYZW(n, t.x, t.z, t.size, t.slot); o.span.setXY(n++, t.y0, Math.max(0.01, t.y1 - t.y0)); } o.geo.instanceCount = n; o.mesh.visible = n > 0; if (n) for (const a of [o.at, o.span]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } });
  }

  /** Picks the tiles for this eye. `ms`: how long it may go on making new ones. True when nothing is missing within `near` metres; further out a coarser piece may stand for a while. */
  update(eye: { x: number; y: number; z: number }, ms: number, near = Infinity): boolean {
    this.frame++; { const k = openness(eye.x, eye.y, eye.z); this.view = this.frame < 3 ? k : this.view + Math.max(-0.01, Math.min(0.01, k - this.view)); }
    const was = new Set(this.list.filter(t => t.water >= 0)); this.list.length = 0;
    const want: { t: Tile; d: number }[] = [], gap = (t: Tile) => Math.hypot(Math.max(t.x - eye.x, 0, eye.x - t.x - t.size), Math.max(t.y0 - eye.y, 0, eye.y - t.y1), Math.max(t.z - eye.z, 0, eye.z - t.z - t.size));
    const walk = (t: Tile) => {
      t.used = this.frame; const d = gap(t);
      if (t.l > 0 && d < t.size * this.cut * this.view) {
        t.kids ??= [0, 1, 2, 3].map(k => this.tile(t.l - 1, t.i * 2 + (k & 1), t.j * 2 + (k >> 1)));
        if (t.kids.every(k => k.ready)) { for (const k of t.kids) walk(k); return; }
        for (const k of t.kids) k.used = this.frame; for (const k of t.kids) if (!k.ready) want.push({ t: k, d: gap(k) / k.size });
      }
      this.show(t, d);
    };
    const end = performance.now() + ms; for (const t of this.roots) { if (!t.ready) for (const _ of this.make(t)); walk(t); } this.sheet(); this.lay(eye); for (const t of this.list) if (t.water >= 0 && !was.delete(t)) this.wet.setVisibleAt(t.water, true); for (const t of was) if (t.water >= 0) this.wet.setVisibleAt(t.water, false);
    want.sort((a, b) => a.d - b.d); let i = 0; if (this.tight > this.frame) want.length = 0; while (this.run || i < want.length) { this.run ??= this.make(want[i++].t); if (this.run.next().done) { this.run = undefined; while (i < want.length && want[i].t.ready) i++; } if (performance.now() > end) break; }
    if (this.frame % 120 === 0) for (const t of this.roots) this.tidy(t);
    return near < Infinity ? !want.some(w => !w.t.ready && w.d * w.t.size < near) : !want.length && !this.run;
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
  stats() { return { shown: this.list.length, made: this.made, kept: this.pic.image.depth - this.slots.length, water: [this.wet.unusedVertexCount, this.room.v] }; }
  dispose() { this.run = undefined; this.pic.dispose(); this.wet.dispose(); for (const o of this.nets) o.geo.dispose(); this.ocean.geometry.dispose(); for (const r of this.rivers) r.geometry.dispose(); this.soil.dispose(); this.soilHole.dispose(); this.sea.dispose(); }
}
