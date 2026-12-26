/**
 * The big buildings of Pollan City from a small library. Every building is an instance of one made once; each material is
 * one batch, so draw calls stay the same however many stand. Three versions take turns with distance.
 *
 *   const c = new City(); await c.build(ctx, { built, plant }, tier); scene.add(c.group);
 *   const h = c.add(lots); ... c.remove(h); each frame: c.update(eye); lights at night: uNight.value = 0..1
 */
import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { Kit } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { TOUCH } from '../core/device.ts';
import { Signs } from '../town/signs.ts';
import { FOOT, MAKE, type CityKind } from './blocks.ts';
import { CROWNS, crownsOf, tall } from './crowns.ts';
import { breather, faceRange, warm } from './library.ts';
import { facadeMaterial, uNight } from './facade.ts';
import type { Site } from './towers.ts';

export { FOOT, type CityKind } from './blocks.ts';
export { uNight } from './facade.ts';
/** `x`,`z` is the middle of the front line, which faces (sin rot, cos rot); the building stands behind it, `FOOT[kind]` large. */
export interface Lot { x: number; y?: number; z: number; rot: number; kind: CityKind; seed: number; /** Which of its kind; neighbours get different ones, see `mixed`. */ look?: number }
/** Numbers for `look`, so that no building stands near its own twin if there is a choice. */
export function mixed(lots: readonly Lot[], tier: number): Lot[] {
  const out: Lot[] = []; for (const l of lots) { const n = COUNT[l.kind][tier], r = rng(l.seed * 5 + 1), cost = Array.from({ length: n }, () => r()); for (const q of out) if (q.kind === l.kind) { const d = Math.hypot(q.x - l.x, q.z - l.z); if (d < 160) cost[q.look!] += 40 * (1 - d / 160) ** 2; } out.push({ ...l, look: cost.indexOf(Math.min(...cost)) }); } return out;
}
/** How many of each kind the library holds, for phones, medium and high. */
/** Width of four columns of signs, and how many columns there may be. */
export const SHEET = (tier: number) => [1024, TOUCH ? 2048 : 2560, 3072][tier], COLS = 8;
/** The sheet for all big buildings and what stands on their roofs. Small signs share a cell: without that the last ones find no room and stay blank. */
export const signSheet = (tier: number) => new Signs(SHEET(tier), COLS, true);
export const COUNT: Record<CityKind, [number, number, number]> = { office: [2, 3, 3], 'chung cư': [2, 3, 4], 'shop block': [3, 3, 4], mall: [1, 1, 2], hotel: [1, 2, 2], 'khu tập thể': [1, 1, 2], landmark: [1, 1, 1], petrol: [1, 1, 1], clinic: [1, 1, 1], bank: [1, 1, 1], site: [1, 1, 1] };
/** Metres from the walls to where the near and the middle version end. Phones have no near version. */
const REACH: [number, number][] = [[-1, 100], [20, 110], [60, 260]];
const LIST = ['wall', 'solid', 'small', 'plant', 'sign'] as const; type Part = (typeof LIST)[number];
interface Proto { ids: Record<Part, [number, number, number]>; roof: number; /** its boards are read from afar */ boards?: boolean }
interface One { lot: Lot; proto: Proto; ids: Record<Part, number>; lod: number; r: number; cx: number; cz: number }

/** One building of the library, in its own frame. */
export function raise(...a: Parameters<typeof raising>): Site { const g = raising(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } }
/** The same with pauses between its parts. */
export function* raising(kind: CityKind, seed: number, lod: 0 | 1 | 2, detail: number, density: number, sg: Signs): Generator<void, Site> {
  const kit = (n: number) => { const k = new Kit(() => 0, lod === 2 ? 0.45 : detail, seed * 9 + n); k.lean = true; k.far = lod === 2; return k; }, s: Site = { w: kit(1), k: kit(2), f: kit(3), gl: kit(4), pl: new Plants(() => 0, density, seed), sg, lod }, { w, d } = FOOT[kind]; yield* MAKE[kind](s, seed, w, d); return s;
}

export class City {
  readonly group = new THREE.Group(); private batch = {} as Record<Part, THREE.BatchedMesh>; private lib = new Map<CityKind, Proto[]>(); private crowns: Proto[] = []; private all = new Set<One>(); private reach = REACH[0]; private room = 0; private used = 0;
  async build(ctx: Ctx, m: { built: THREE.Material; plant: THREE.Material }, tier: number, room = 256, kinds = Object.keys(COUNT) as CityKind[], shade = tier) {
    this.reach = REACH[tier]; this.room = room; const geo = Object.fromEntries(LIST.map(l => [l, [] as THREE.BufferGeometry[]])) as Record<Part, THREE.BufferGeometry[]>, sg = signSheet(tier), faces: [number, number, Proto][] = [], detail = [.45, .8, 1][tier], low = Math.min(detail, .8), breathe = breather();
    const put = (l: Part, g: THREE.BufferGeometry) => geo[l].push(g) - 1;
    for (const kind of kinds) for (let i = 0; i < COUNT[kind][tier]; i++) {
      const ids = Object.fromEntries(LIST.map(l => [l, [-1, -1, -1]])) as Proto['ids'], proto: Proto = { ids, roof: 0 }, versions = tier ? [0, 1, 2] as const : [1, 2] as const;
      for (const v of versions) { const f0 = sg.faces, run = raising(kind, i, v, v ? low : detail, [.1, .3, .5][tier], v === versions[0] ? sg : new Signs(4096, COLS)); let s: Site; for (;;) { await breathe(); const r = run.next(); if (r.done) { s = r.value; break; } } if (v === versions[0]) { faces.push([f0, sg.faces, proto]); proto.roof = s.roof ?? 0; } if (!tier && s.f.n) { s.k.join(s.f); s.f = new Kit(() => 0, low, 1); } /* one batch less on phones */ for (const [l, k] of [['wall', s.w], ['solid', s.k], ['small', s.f], ['plant', s.pl]] as const) if (k.n) { await breathe(); ids[l][v] = put(l, k.build()); } }
      if (!tier) for (const l of LIST) ids[l][0] = ids[l][1]; this.lib.set(kind, [...(this.lib.get(kind) ?? []), proto]);
    }
    for (const draw of CROWNS) { await breathe(); const ids = Object.fromEntries(LIST.map(l => [l, [-1, -1, -1]])) as Proto['ids'], proto: Proto = { ids, roof: 0, boards: true }, zero = () => 0; for (const lod of [1, 2] as const) { const kit = () => { const k = new Kit(zero, low, 5); k.lean = true; return k; }, k = kit(), f0 = sg.faces; draw({ w: k, k, f: k, gl: k, pl: new Plants(zero, .1, 1), sg: lod === 1 ? sg : new Signs(4096, 1), lod }); if (lod === 1) faces.push([f0, sg.faces, proto]); ids.solid[lod] = put('solid', k.build()); } ids.solid[0] = ids.solid[1]; this.crowns.push(proto); }
    const board = await sg.build(Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())), bm = board.material as THREE.MeshStandardMaterial; bm.emissiveMap = bm.map; bm.emissive.set(0xffffff); bm.onBeforeRender = () => { bm.emissiveIntensity = .05 + .85 * uNight.value; }; for (const [a, b, p] of faces) if (b > a) p.ids.sign = [0, 0, p.boards ? 0 : -1].map(v => v < 0 ? -1 : geo.sign.length) as [number, number, number], put('sign', faceRange(board.geometry, a, b)); board.geometry.dispose();
    const mats: Record<Part, THREE.Material> = { wall: facadeMaterial(shade), solid: m.built, small: m.built, plant: m.plant, sign: bm };
    for (const l of LIST) { const none = !geo[l].length; if (none) put(l, dot(l)); const v = geo[l].reduce((a, g) => a + g.attributes.position.count, 0), i = geo[l].reduce((a, g) => a + g.index!.count, 0), B = this.batch[l] = new THREE.BatchedMesh(room, v, i, mats[l]); B.name = `city ${l}`; B.sortObjects = false; B.castShadow = l === 'wall' || l === 'solid' || (l === 'small' && tier > 0); B.receiveShadow = true; for (const g of geo[l]) { await breathe(); B.addGeometry(g); g.dispose(); } B.visible = !none; this.group.add(B); }
    await warm(ctx, this.group, bm.map);
  }
  /** Puts buildings up; hand what comes back to `remove` when their square goes. */
  add(lots: readonly Lot[]): object[] {
    const M = new THREE.Matrix4(), C = new THREE.Matrix4(), S = new THREE.Vector3(), put = (lot: Lot, proto: Proto, M: THREE.Matrix4): One => {
      if (++this.used > this.room) { this.room *= 2; for (const l of LIST) this.batch[l].setInstanceCount(this.room); } const { w, d } = FOOT[lot.kind];
      const ids = Object.fromEntries(LIST.map(l => { const B = this.batch[l], g = proto.ids[l][2], id = B.addInstance(Math.max(0, g)); B.setMatrixAt(id, M); B.setVisibleAt(id, g >= 0); return [l, id]; })) as One['ids'], o: One = { lot, proto, ids, lod: 2, r: Math.min(w, d) / 2, cx: lot.x - Math.sin(lot.rot) * d / 2, cz: lot.z - Math.cos(lot.rot) * d / 2 }; this.lx = Infinity; this.all.add(o); return o;
    };
    return lots.flatMap(lot => {
      const P = this.lib.get(lot.kind); if (!P) throw new Error(`${lot.kind} is not in this library`); const i = (lot.look ?? Math.floor(rng(lot.seed * 5 + 1)() * 60)) % P.length, proto = P[i], h = tall(lot.kind, lot.seed); M.makeRotationY(lot.rot).setPosition(lot.x, lot.y ?? 0, lot.z);
      const tops = proto.roof ? crownsOf(lot.kind, lot.seed, i % 3).map(c => [c, C.clone().makeRotationY(c.ry).scale(S.setScalar(c.s)).setPosition(c.x, proto.roof * h, c.z).premultiply(M)] as const) : []; return [put(lot, proto, M.scale(S.set(1, h, 1))), ...tops.map(([c, T]) => put(lot, this.crowns[c.n], T))];
    });
  }
  remove(list: readonly object[]) { for (const o of list as One[]) if (this.all.delete(o)) { this.used--; for (const l of LIST) this.batch[l].deleteInstance(o.ids[l]); } }
  /** Where the eye was when the steps were last worked out. */ private lx = Infinity; private lz = Infinity;
  update(eye: THREE.Vector3) {
    if (Math.hypot(eye.x - this.lx, eye.z - this.lz) < .4) return; this.lx = eye.x; this.lz = eye.z;
    const [a, b] = this.reach; for (const o of this.all) {
      const d = Math.hypot(o.cx - eye.x, o.cz - eye.z) - o.r, lod = d < a * (o.lod < 1 ? 1.1 : 1) ? 0 : d < b * (o.lod < 2 ? 1.06 : 1) ? 1 : 2; if (lod === o.lod) continue; o.lod = lod;
      for (const l of LIST) { const g = o.proto.ids[l][lod], B = this.batch[l]; B.setVisibleAt(o.ids[l], g >= 0); if (g >= 0) B.setGeometryIdAt(o.ids[l], g); }
    }
  }
  dispose() { for (const l of LIST) this.batch[l].dispose(); const s = this.batch.sign.material as THREE.MeshStandardMaterial; s.map?.dispose(); s.dispose(); (this.batch.wall.material as THREE.Material).dispose(); this.group.removeFromParent(); }
}
/** A shape of no size, for a batch that would be empty. */
function dot(l: Part): THREE.BufferGeometry { if (l === 'plant') { const p = new Plants(() => 0, .1, 1); p.leaf([0, 0, 0], [0, 1, 0], [0, 0, 1], .001, .001, 0); return p.build(); } if (l === 'sign') { const g = new THREE.PlaneGeometry(.001, .001); return g; } const k = new Kit(() => 0, .45, 1); k.tri(k.v(0, 0, 0, 0, 1, 0, 0, 0), k.v(0, 0, 0, 0, 1, 0, 0, 0), k.v(0, 0, 0, 0, 1, 0, 0, 0)); return k.build(); }

/** What is solid of a building. */
export function lotColliders(lots: readonly Lot[]): Collider[] {
  return lots.flatMap(p => {
    const { w, d } = FOOT[p.kind], s = Math.sin(p.rot), c = Math.cos(p.rot), at = (x: number, z: number, hx: number, hz: number): Collider => ({ t: 'b', x: p.x + x * c + z * s, z: p.z - x * s + z * c, hx, hz, rot: p.rot }), back = (z0: number, hw = w / 2) => at(0, (z0 - d) / 2, hw, (d + z0) / 2);
    if (p.kind === 'office') { const wb = w / 2 - 1.6, db = d - 3.2, o = [at(0, -d / 2, wb - 1.5, db / 2 - 1.5)]; for (const [x0, z0, x1, z1] of [[-1, 0, 1, 0], [1, 0, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 0]]) for (let i = 0; i < 5; i++) o.push(at((x0 + (x1 - x0) * i / 5) * (wb - .8), -2.4 + (z0 + (z1 - z0) * i / 5) * (db - 1.6), .53, .53)); return [...o, ...[-4.2, 4.2].map(x => at(x, 2.2, .14, .14))]; }
    if (p.kind === 'mall') return [back(-5), ...[-1, 1].flatMap(e => Array.from({ length: 4 }, (_, i) => at(e * (8.5 + 16.5 * i / 3), -4.5, .35, .7))), at(0, -4.8, 8.5, 3), ...[-4.6, 4.6].map(x => at(x, 1.8, .13, .13))];
    if (p.kind === 'hotel') return [back(-2.6), ...Array.from({ length: 5 }, (_, i) => at(-w / 2 + .45 + (w - .9) * i / 4, -2.15, .45, .65)), ...[-4.8, 4.8].map(x => at(x, 2.2, .25, .25))];
    if (p.kind === 'landmark') return [at(0, -20, 17.4, 14.8), ...[-1, 1].flatMap(s => [-2.4, 2.4].map(e => at(s * 6.6 + e, -.9, .16, .16)))];
    if (p.kind === 'petrol') return [at(0, -d + 2.5, 7.5, 2.4), at(-w / 2 + 2, -1.6, .45, 1.5), ...[-5.6, 5.6].flatMap(x => [-11.7, -5.5].map(z => at(x, z, 3.3, .58)))];
    if (p.kind === 'clinic') return [back(-5.4, w / 2 - .5), at(9.6, -.2, 2, .05), ...[-6.4, -2.2, 2.2, 6.4].map(x => at(x, -1.4, .1, .1)), ...[-3.6, 3.6].map(x => at(x, -4.5, 1.2, .25))];
    if (p.kind === 'bank') { const x0 = w / 2 - 5.2; return [at((x0 - w / 2) / 2, (-1.2 - d) / 2, (x0 + w / 2) / 2 + .3, (d - 1.2) / 2), at(0, (-3.6 - d) / 2, w / 2, (d - 3.6) / 2), at(w / 2 - .4, -2.4, .4, 1.3), at(x0 + 2.6, -3.1, 1.5, .4)]; }
    if (p.kind === 'site') return [at(0, -d / 2 - .1, w / 2, d / 2 - .1)];
    return [back(p.kind === 'khu tập thể' ? -1.2 : -.35)];
  });
}
