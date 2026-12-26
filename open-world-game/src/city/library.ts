/** Many small things from a few models: each is an instance, each material one draw call, three versions take turns with distance. */
import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import { uNight } from './facade.ts';
import { Kit } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { Signs } from '../town/signs.ts';

export interface Brush { k: Kit; pl: Plants; gl: Kit; sg: Signs; lod: 0 | 1 | 2; tier: number }
export interface Model { draw(b: Brush): void; /** metres to the end of the near and the middle version, and where it vanishes */ reach: readonly [near: number, mid: number, gone?: number]; /** Which triangles stay, by their lowest and highest point, the one furthest to the front and the one furthest from the middle. */ keep?(y0: number, y1: number, z1: number, x1: number): boolean; /** The boards stay in the far version. */ boards?: boolean }
export interface Spot { id: string; x: number; y: number; z: number; rot: number; /** size along x, y and z */ s?: readonly [number, number, number]; /** leans up or down along x */ tilt?: number; /** every step of detail comes at this part of its distance, and it goes before it would be seen over the roofs: for houses in lanes */ near?: number }
export interface Mats { built: THREE.Material; plant: THREE.Material; glass: THREE.Material }
const PARTS = ['built', 'plant', 'glass', 'sign'] as const; type Part = (typeof PARTS)[number]; type Ids = Record<Part, [number, number, number]>;
interface One { x: number; z: number; ids: Ids; at: Record<Part, number>; lod: number; reach: Model['reach'] }

/** Await what comes back between two pieces of work: it lets the game draw a frame once `ms` milliseconds are used up. */
export function breather(ms = 5): () => Promise<void> | void { let t = performance.now(); return () => { if (performance.now() - t > ms) return new Promise<void>(r => setTimeout(r)).then(() => { t = performance.now(); }); }; }
/** Hands a finished group to the graphics chip piece by piece before it is shown: the picture first, then the materials for the surface the game draws on. */
export async function warm({ renderer: r, scene, camera }: Ctx, g: THREE.Object3D, map?: THREE.Texture | null) {
  const wait = (ms = 0) => new Promise<void>(k => setTimeout(k, ms)); if (map) { await wait(); r.initTexture(map); }
  let on: THREE.WebGLRenderTarget | null = null, seen = false; const was = scene.onBeforeRender; scene.onBeforeRender = (...a) => { seen = true; on = a[3] as unknown as typeof on; scene.onBeforeRender = was; was.apply(scene, a); };
  for (let i = 0; i < 20 && !seen; i++) await wait(16); if (!seen) scene.onBeforeRender = was;
  for (const o of g.children) { await wait(); const old = r.getRenderTarget(); r.setRenderTarget(on); const p = r.compileAsync(o, camera, scene); r.setRenderTarget(old); await p.catch(() => {}); }
}

export class Library {
  readonly group = new THREE.Group(); private batch = {} as Record<Part, THREE.BatchedMesh | undefined>; private lib = new Map<string, { ids: Ids; reach: Model['reach'] }>(); private all = new Set<One>(); private room = {} as Record<Part, number>; /** Where the eye was when the steps were last worked out. */ private lx = Infinity; private lz = Infinity; /** How much sooner every step comes. */ far = 0;
  async build(ctx: Ctx, m: Mats, tier: number, models: Record<string, Model>, room: number, name: string, sheet = tier ? 2048 : 1024, cols = 7, leaves: number | ((id: string) => number) = 1) {
    const geo = Object.fromEntries(PARTS.map(p => [p, [] as THREE.BufferGeometry[]])) as Record<Part, THREE.BufferGeometry[]>, sg = new Signs(sheet, cols, !tier), faces: [number, number, Ids, boolean][] = [], breathe = breather(), detail = [.45, .8, 1][tier], zero = () => 0; this.far ||= [.62, .7, 1][tier]; let n = 0;
    for (const [id, model] of Object.entries(models)) {
      const ids = Object.fromEntries(PARTS.map(p => [p, [-1, -1, -1]])) as Ids; n++;
      for (const lod of [0, 1, 2] as const) { const K = (q: number) => { const k = new Kit(zero, lod === 2 ? .45 : lod ? Math.min(.8, detail) : detail, n * 7 + q); k.lean = true; k.far = lod === 2; return k; }, f = sg.faces, b: Brush = { k: K(1), pl: new Plants(zero, typeof leaves === 'number' ? leaves : leaves(id), n * 7 + 3), gl: K(2), sg: lod ? new Signs(4096) : sg, lod, tier }; await breathe(); model.draw(b); if (!lod) faces.push([f, sg.faces, ids, !!model.boards]); for (const [p, k] of [['built', b.k], ['plant', b.pl], ['glass', b.gl]] as const) { if (!k.n) continue; await breathe(); let g = k.build(); if (model.keep) { g = sieve(g, model.keep); if (!g.index!.count) continue; } ids[p][lod] = geo[p].push(g) - 1; } }
      this.lib.set(id, { ids, reach: model.reach });
    }
    const mats: Partial<Record<Part, THREE.Material>> = { ...m }; if (sg.faces) { const board = await sg.build(Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())); const bm = mats.sign = board.material as THREE.MeshStandardMaterial; bm.emissiveMap = bm.map; bm.emissive.set(0xffffff); bm.onBeforeRender = () => { bm.emissiveIntensity = .06 + .5 * uNight.value; }; for (const [a, b, ids, all] of faces) if (b > a) { ids.sign = [geo.sign.length, geo.sign.length, all ? geo.sign.length : -1]; geo.sign.push(faceRange(board.geometry, a, b)); } board.geometry.dispose(); }
    for (const p of PARTS) { if (!geo[p].length) continue; const v = geo[p].reduce((a, g) => a + g.attributes.position.count, 0), i = geo[p].reduce((a, g) => a + g.index!.count, 0), B = this.batch[p] = new THREE.BatchedMesh(this.room[p] = room, v, i, mats[p]!); B.name = `${name} ${p}`; B.sortObjects = false; B.receiveShadow = p !== 'glass'; B.castShadow = p === 'built' || p === 'plant'; if (p === 'glass') B.renderOrder = 2; for (const g of geo[p]) { await breathe(); B.addGeometry(g); g.dispose(); } this.group.add(B); }
    await warm(ctx, this.group, (mats.sign as THREE.MeshStandardMaterial | undefined)?.map);
  }
  add(list: readonly Spot[]): object[] {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1); return list.map(o => {
      const m = this.lib.get(o.id); if (!m) throw new Error(`no ${o.id} in this library`); M.compose(v.set(o.x, o.y, o.z), q.setFromEuler(e.set(0, o.rot, o.tilt ?? 0)), o.s ? s.set(...o.s) : s.set(1, 1, 1)); const at = {} as One['at'];
      for (const p of PARTS) { at[p] = -1; const B = this.batch[p]; if (!B || Math.max(...m.ids[p]) < 0) continue; if (B.instanceCount >= this.room[p]) B.setInstanceCount(this.room[p] *= 2); const id = at[p] = B.addInstance(Math.max(...m.ids[p])); B.setMatrixAt(id, M); B.setVisibleAt(id, false); }
      const one: One = { x: o.x, z: o.z, ids: m.ids, at, lod: 3, reach: o.near ? [m.reach[0] * o.near, m.reach[1] * o.near, o.near < 0.6 ? 260 * o.near : m.reach[2]!] : m.reach }; this.all.add(one); this.lx = Infinity; return one;
    });
  }
  remove(list: readonly object[]) { for (const o of list as One[]) if (this.all.delete(o)) for (const p of PARTS) if (o.at[p] >= 0) this.batch[p]!.deleteInstance(o.at[p]); }
  update(eye: THREE.Vector3) {
    if (Math.hypot(eye.x - this.lx, eye.z - this.lz) < .4) return; this.lx = eye.x; this.lz = eye.z;
    for (const o of this.all) {
      const d = Math.hypot(o.x - eye.x, o.z - eye.z) / this.far, [a, b, c = 1e9] = o.reach, lod = d < a * (o.lod < 1 ? 1.08 : 1) ? 0 : d < b * (o.lod < 2 ? 1.08 : 1) ? 1 : d < c * (o.lod < 3 ? 1.05 : 1) ? 2 : 3; if (lod === o.lod) continue; o.lod = lod;
      for (const p of PARTS) { const id = o.at[p]; if (id < 0) continue; const g = lod > 2 ? -1 : o.ids[p][lod as 0 | 1 | 2], B = this.batch[p]!; B.setVisibleAt(id, g >= 0); if (g >= 0) B.setGeometryIdAt(id, g); }
    }
  }
  dispose() { for (const p of PARTS) this.batch[p]?.dispose(); const s = this.batch.sign?.material as THREE.MeshStandardMaterial | undefined; s?.map?.dispose(); s?.dispose(); this.all.clear(); this.group.removeFromParent(); }
}
/** Signs `a`..`b` of a shared sheet as a shape of their own. */
export function faceRange(g: THREE.BufferGeometry, a: number, b: number): THREE.BufferGeometry {
  const o = new THREE.BufferGeometry(), n = b - a; for (const [name, s] of [['position', 3], ['normal', 3], ['uv', 2]] as const) o.setAttribute(name, new THREE.BufferAttribute((g.attributes[name].array as Float32Array).slice(a * 4 * s, b * 4 * s), s));
  const i = new Uint16Array(n * 6); for (let q = 0; q < n; q++) i.set([0, 1, 2, 0, 2, 3].map(e => e + q * 4), q * 6); o.setIndex(new THREE.BufferAttribute(i, 1)); return o;
}
/** The part of a shape whose triangles `keep` wants, without the corners nobody uses any more. */
export function sieve(g: THREE.BufferGeometry, keep: NonNullable<Model['keep']>): THREE.BufferGeometry {
  const P = g.attributes.position.array, I = g.index!.array, to = new Int32Array(P.length / 3).fill(-1), idx: number[] = [], from: number[] = [];
  for (let i = 0; i < I.length; i += 3) { const y = [0, 1, 2].map(e => P[I[i + e] * 3 + 1]), z = [0, 1, 2].map(e => P[I[i + e] * 3 + 2]), x = [0, 1, 2].map(e => Math.abs(P[I[i + e] * 3])); if (keep(Math.min(...y), Math.max(...y), Math.max(...z), Math.max(...x))) for (let e = 0; e < 3; e++) { const v = I[i + e]; if (to[v] < 0) to[v] = from.push(v) - 1; idx.push(to[v]); } }
  const o = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(g.attributes) as [string, THREE.BufferAttribute][]) { const n = a.itemSize, src = a.array, dst = new (src.constructor as new (n: number) => Float32Array)(from.length * n); from.forEach((v, i) => { for (let e = 0; e < n; e++) dst[i * n + e] = src[v * n + e]; }); o.setAttribute(name, new THREE.BufferAttribute(dst, n, a.normalized)); }
  o.setIndex(new THREE.BufferAttribute(from.length > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); g.dispose(); return o;
}
