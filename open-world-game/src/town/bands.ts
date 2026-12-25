/** Cuts a merged mesh into squares of ground that share its vertices. In every square the pieces lie big to small, so a far square, or a shadow map, draws only the front of the list. */
import * as THREE from 'three';

const N = 64, LV = (s: number) => Math.max(0, Math.min(N - 1, Math.floor(N - 8 - 6 * Math.log2(Math.max(1e-4, s) / 0.02) + 0.999))); // six steps to a doubling, 2 cm near the end
/** `end[v]`: length of index that holds the pieces of levels 0..v, big ones first. */
export interface Slice { geo: THREE.BufferGeometry; box: THREE.Box3; end: Uint32Array }

/** `marks`: where in the index each piece starts. `cell`: side of a square, 0 for one slice. `mix` > 0 stirs the order, for leaves that should thin out evenly. */
export function slice(geo: THREE.BufferGeometry, marks: ArrayLike<number>, cell: number, mix = 0, least = 0): Slice[] {
  const I = geo.index!.array, P = geo.attributes.position.array, n = marks.length, lev = new Uint8Array(n), bin = new Int16Array(n).fill(-1), bins = new Map<number, number>(), out: Slice[] = [], count: Uint32Array[] = [];
  for (let m = 0; m < n; m++) {
    const s = marks[m], e = m + 1 < n ? marks[m + 1] : I.length; if (e <= s) continue;
    let k = I[s] * 3, x0 = P[k], y0 = P[k + 1], z0 = P[k + 2], x1 = x0, y1 = y0, z1 = z0;
    for (let i = s + 1; i < e; i++) { k = I[i] * 3; const x = P[k], y = P[k + 1], z = P[k + 2]; if (x < x0) x0 = x; else if (x > x1) x1 = x; if (y < y0) y0 = y; else if (y > y1) y1 = y; if (z < z0) z0 = z; else if (z > z1) z1 = z; }
    // side of the square it would fill: its two longer edges
    const a = x1 - x0, b = y1 - y0, c = z1 - z0; let size = Math.sqrt(Math.max(a * b, b * c, a * c)); if (size < least) continue;
    if (mix) size *= 1 - mix + 2 * mix * ((Math.imul(m + 1, 0x9e3779b1) >>> 0) / 4294967296);
    const key = cell ? Math.floor((x0 + x1) / 2 / cell) * 4096 + Math.floor((z0 + z1) / 2 / cell) : 0; let q = bins.get(key);
    if (q === undefined) { bins.set(key, q = out.length); out.push({ geo: new THREE.BufferGeometry(), box: new THREE.Box3(), end: new Uint32Array(N) }); count.push(new Uint32Array(N)); }
    bin[m] = q; const l = lev[m] = LV(size), lo = out[q].box.min, hi = out[q].box.max; count[q][l] += e - s;
    if (x0 < lo.x) lo.x = x0; if (y0 < lo.y) lo.y = y0; if (z0 < lo.z) lo.z = z0; if (x1 > hi.x) hi.x = x1; if (y1 > hi.y) hi.y = y1; if (z1 > hi.z) hi.z = z1;
  }
  const wide = geo.attributes.position.count > 65535, at = count.map(c => { const o = new Uint32Array(N); for (let l = 1; l < N; l++) o[l] = o[l - 1] + c[l - 1]; return o; });
  const idx = out.map((s, q) => { for (let l = 0; l < N; l++) s.end[l] = at[q][l] + count[q][l]; return wide ? new Uint32Array(s.end[N - 1]) : new Uint16Array(s.end[N - 1]); });
  for (let m = 0; m < n; m++) { const q = bin[m]; if (q < 0) continue; const to = idx[q], e = m + 1 < n ? marks[m + 1] : I.length; let o = at[q][lev[m]]; for (let i = marks[m]; i < e; i++) to[o++] = I[i]; at[q][lev[m]] = o; }
  out.forEach((s, q) => { for (const k in geo.attributes) s.geo.setAttribute(k, geo.attributes[k]); s.geo.setIndex(new THREE.BufferAttribute(idx[q], 1)); s.geo.boundingBox = s.box; s.geo.boundingSphere = s.box.getBoundingSphere(new THREE.Sphere()); });
  return out;
}
/** Length of index that covers every piece of at least `size` metres. */
export const upTo = (s: Slice, size: number) => (size <= 0 ? s.end[N - 1] : s.end[LV(size)]);
/** Length of index that covers about the first `f` (0..1) of it. */
export function share(s: Slice, f: number): number { const n = s.end[N - 1]; if (f >= 1) return n; let l = 0; while (l < N - 1 && s.end[l] < n * f) l++; return Math.min(s.end[l], Math.floor((n * f) / 3) * 3); }

/** One bare shape made of the big pieces of many meshes, for the shadow map that covers the whole town. */
export function shade(list: { geo: THREE.BufferGeometry; marks: ArrayLike<number> }[], least: number): THREE.BufferGeometry {
  const parts = list.map(({ geo, marks }) => ({ P: geo.attributes.position.array, idx: slice(geo, marks, 0, 0, least)[0]?.geo.index!.array ?? new Uint16Array(0) }));
  const out = new Uint32Array(parts.reduce((a, p) => a + p.idx.length, 0)), pos = new Float32Array(out.length * 3); let n = 0, o = 0;
  for (const { P, idx } of parts) { const to = new Int32Array(P.length / 3).fill(-1); for (const i of idx) { let k = to[i]; if (k < 0) { k = to[i] = n++; pos[k * 3] = P[i * 3]; pos[k * 3 + 1] = P[i * 3 + 1]; pos[k * 3 + 2] = P[i * 3 + 2]; } out[o++] = k; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 3), 3)); g.setIndex(new THREE.BufferAttribute(out, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}

/** The corners of a piece, still readable when a phone has given the rest away; `at`: where they start among all corners of the strip. */
export interface Shape { at: number; index: THREE.BufferAttribute; position: THREE.BufferAttribute }
const _f = new THREE.Frustum(), _m = new THREE.Matrix4();
/** Many still meshes of one material, drawn with one call. They keep deciding for themselves what is seen (`visible`, `castShadow`, `drawRange`) but hang nowhere any more; all of them stand at the origin.
 * It speaks to the renderer as a batch does, with one matrix that changes nothing. */
export class Strip extends THREE.Mesh {
  readonly isBatchedMesh = true; _multiDrawStarts: Int32Array; _multiDrawCounts: Int32Array; _multiDrawCount = 0; _multiDrawInstances = null; _colorsTexture = null;
  _matricesTexture = new THREE.DataTexture(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), 4, 1, THREE.RGBAFormat, THREE.FloatType); _indirectTexture: THREE.DataTexture;
  private from: Int32Array; private ball: THREE.Sphere[];
  readonly list: THREE.Mesh[];
  /** `keep`: which of them somebody will want to look into later (see `piece`). */
  constructor(list: THREE.Mesh[], name: string, keep?: (m: THREE.Mesh) => boolean) {
    super(new THREE.BufferGeometry(), list[0].material); this.name = name; this.list = list; const n = list.length, side = Math.ceil(Math.sqrt(n)), g = this.geometry;
    this._multiDrawStarts = new Int32Array(n); this._multiDrawCounts = new Int32Array(n); this.from = new Int32Array(n);
    this._indirectTexture = new THREE.DataTexture(new Uint32Array(side * side), side, side, THREE.RedIntegerFormat, THREE.UnsignedIntType); this._matricesTexture.needsUpdate = this._indirectTexture.needsUpdate = true;
    this.ball = list.map(m => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere!; });
    // many of them share their corners: each set goes in once
    const sets = new Map<THREE.BufferAttribute, { at: number; g: THREE.BufferGeometry }>(); let corners = 0, all = 0;
    for (const m of list) { const p = m.geometry.attributes.position as THREE.BufferAttribute; if (!sets.has(p)) { sets.set(p, { at: corners, g: m.geometry }); corners += p.count; } all += m.geometry.index!.count; }
    const idx = new Uint32Array(all); let o = 0;
    list.forEach((m, i) => { const pos = m.geometry.attributes.position as THREE.BufferAttribute, I = m.geometry.index!.array, at = sets.get(pos)!.at; m.userData.strip = this; if (keep?.(m)) m.userData.shape = { at, index: m.geometry.index!, position: pos } satisfies Shape; this.from[i] = o * 4; m.userData.all = I.length; for (let k = 0; k < I.length; k++) idx[o++] = I[k] + at; m.geometry.setIndex(null); });
    const of = [...sets.values()];
    for (const k of Object.keys(of[0].g.attributes)) {
      const a = of[0].g.attributes[k] as THREE.BufferAttribute, to = new (a.array.constructor as { new(n: number): THREE.TypedArray })(corners * a.itemSize);
      for (const s of of) to.set(s.g.attributes[k].array, s.at * a.itemSize);
      for (const m of list) m.geometry.deleteAttribute(k); // the old corners go as the new ones come: a phone has no room for both
      g.setAttribute(k, new THREE.BufferAttribute(to, a.itemSize, a.normalized));
    }
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingBox = new THREE.Box3(); for (const b of this.ball) g.boundingBox.union(b.getBoundingBox(new THREE.Box3())); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    g.addEventListener('dispose', () => { this._matricesTexture.dispose(); this._indirectTexture.dispose(); });
    this.frustumCulled = this.matrixAutoUpdate = false; this.receiveShadow = list[0].receiveShadow; this.castShadow = list.some(m => m.castShadow);
  }
  /** One of them to hang up elsewhere: a stretch of the same corners, `n` long. */
  piece(m: THREE.Mesh, n: number): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), of = this.geometry; for (const k in of.attributes) g.setAttribute(k, of.attributes[k]); g.setIndex(of.index); g.setDrawRange(this.from[this.list.indexOf(m)] / 4, Math.min(n, m.userData.all as number));
    g.boundingBox = m.geometry.boundingBox; g.boundingSphere = m.geometry.boundingSphere; g.userData.shape = m.userData.shape; return g;
  }
  private fill(cam: THREE.Camera, dark: boolean) {
    _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let n = 0;
    for (let i = 0; i < this.list.length; i++) { const m = this.list[i]; if (!m.visible || (dark && !m.castShadow) || !_f.intersectsSphere(this.ball[i])) continue; const c = Math.min(m.geometry.drawRange.count, m.userData.all as number); if (c <= 0) continue; this._multiDrawStarts[n] = this.from[i]; this._multiDrawCounts[n++] = c; }
    this._multiDrawCount = n;
  }
  onBeforeRender = (r: THREE.WebGLRenderer, s: THREE.Scene, c: THREE.Camera) => { for (const m of this.list) m.onBeforeRender(r, s, c, m.geometry, this.material as THREE.Material, null as unknown as THREE.Group); this.fill(c, false); };
  onBeforeShadow = (_r: unknown, _o: unknown, _c: unknown, light: THREE.Camera) => this.fill(light, true);
}
