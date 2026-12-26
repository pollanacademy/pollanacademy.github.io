/**
 * Streets of hundreds of houses from a small library: every house is an instance of one of a few built once, all in one
 * batch per material. Draw calls stay the same however many stand; three versions take turns with distance.
 */
import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import type { Collider } from '../core/collide.ts';
import { ARCADE, type Building } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { Kit } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { distant } from './distant.ts';
import { house, type Out } from './house.ts';
import { Signs } from './signs.ts';
import type { Kind } from './tube.ts';

/** `x`,`z` is the middle of the front line, which faces (sin rot, cos rot). `shop` 0..1: how likely a shop is below. */
export interface Plot { x: number; y?: number; z: number; rot: number; w: number; kind: Kind; seed: number; /** 0: no covered walk, the shop front stands on the street line. */ walk?: 0 }
export interface Mats { built: THREE.Material; plant: THREE.Material; glass: THREE.Material }
/** Widths and depth the library is built in; a plot is stretched by a few per cent to fit. */
const SIZE: Partial<Record<Kind, { w: number[]; d: number; walk: number }>> = { 'nhà ống': { w: [3.4, 4, 4.6], d: 12, walk: ARCADE }, 'old town': { w: [6, 7.2], d: 9, walk: ARCADE } };
/** Old shophouses without a covered walk: a thin canopy, arched windows, a gable to the street. */
const NARROW = [5.2, 6.2, 7];
const COUNT = [2, 3, 5], CREAM = 0xf6ecd4, WHITE = 0xf4f0e6;
const OLD: [string, string, Building['trade'], string][] = [['Tiệm Vải Bà Tư', 'Vải may đồ · Áo dài', 'clothes', '#7d3429'], ['Cà Phê Hẻm Nắng', 'Bạc xỉu · Cà phê muối', 'cafe', '#2f6b66'], ['Gốm Lái Thiêu', 'Chén dĩa · Quà tặng', 'lanterns', '#35566f'], ['Cơm Tấm Hẻm Nhỏ', 'Sườn bì chả · Canh chua', 'noodles', '#8a5a1f'], ['Tiệm Sách Cũ', 'Sách · Tranh kiếng', 'books', '#4a3021'], ['Mứt Me Cô Ba', 'Mứt · Trái cây sấy', 'minimart', '#3f6b4d']];

function oldTown(seed: number, w: number, d: number): Building {
  const r = rng(seed * 17 + 3), pick = <V>(a: readonly V[]) => a[Math.floor(r() * a.length)], s = pick(OLD);
  return { id: '#', x: 0, z: 0, face: 's', w, d, floors: pick([2, 2, 3]), style: 'arcade', trade: s[2], wall: pick([0xe9b24a, 0xe9b24a, 0xdf9b3c, 0xf0d98a, 0xf2dfae, 0xaed0a8, 0x9dbfd2]), trim: pick([CREAM, WHITE]), wood: pick([0x2f6b66, 0x3f6b4d, 0x35566f, 0x7a4f2f]), sign: [s[0], s[1]], zone: 'green', seed };
}
const LINE: [string, string, Building['trade'], number][] = [['Cà Phê Vợt Ông Sáu', 'Cà phê vợt · Bạc xỉu', 'cafe', 0x7a3f2a], ['Hủ Tiếu Cô Ba', 'Hủ tiếu khô · Mì hoành thánh', 'noodles', 0x8a3226], ['Tạp Hóa Dì Năm', 'Gạo · Đường · Nước mắm', 'minimart', 0x2f6b66], ['Tiệm May Thanh Nhã', 'Áo dài · Đồng phục', 'tailor', 0x35566f], ['Đèn Lồng Phú Quý', 'Lồng đèn vải · Giấy kiếng', 'lanterns', 0x8a3226],
  ['Chè Cô Tư', 'Chè thưng · Sâm bổ lượng', 'bakery', 0x3f6b4d], ['Trà Sen Bà Chín', 'Trà · Mứt · Bánh in', 'tea', 0x5a4a30], ['Bông Tươi Sa Đéc', 'Bông bó · Chậu kiểng', 'flowers', 0x3f6b4d], ['Nhà Sách Măng Non', 'Sách · Tập vở · Viết', 'books', 0x35566f], ['Gốm Cây Mai', 'Chén dĩa · Lu khạp', 'pottery', 0x6a4230],
  ['Tiệm Vải Hồng Gấm', 'Vải may đồ · Khăn rằn', 'clothes', 0x7a3f2a], ['Sửa Xe Chú Bảy', 'Vá vỏ · Thay nhớt', 'bikes', 0x3a4a44], ['Bánh Pía Bà Út', 'Bánh pía · Bánh bông lan', 'bakery', 0x7a3f2a], ['Bánh Mì Cậu Hai', 'Bánh mì thịt · Sữa đậu nành', 'noodles', 0x2f6b66], ['Tranh Kiếng Tám Lành', 'Tranh kiếng · Khung hình', 'lanterns', 0x35566f]];
/** One of the shophouses on the street line; `n` counts them, so that no two carry the same name. */
function shopLine(n: number, seed: number, w: number, d: number): Building {
  const s = LINE[n % LINE.length], c = [[0xeac268, CREAM], [0x9fcdbf, WHITE], [0xe6ab97, CREAM], [0xa9c9dc, WHITE], [0xf0d9b0, 0xb9705a], [0xbfd3a0, CREAM], [0xecca78, WHITE], [0xd3ccbb, 0x7f9a90]][(n * 5) % 8];
  return { id: '#', x: 0, z: 0, face: 's', w, d, floors: 2, style: 'hoian', trade: s[2], wall: c[0], trim: c[1], wood: s[3], sign: [s[0], s[1]], zone: 'green', seed };
}
const plotOf = (kind: Kind, seed: number, w: number, d: number, straight: boolean, n: number): Building => kind === 'old town' ? straight ? shopLine(n, seed, w, d) : oldTown(seed, w, d) : { id: straight ? '#straight' : '#', x: 0, z: 0, face: 's', w, d, floors: 3, style: 'arcade', trade: 'home', wall: 0, trim: 0, wood: 0, zone: 'green', seed };

const straight = (p: Plot) => p.walk === 0, widths = (kind: Kind, line: boolean) => line && kind === 'old town' ? NARROW : SIZE[kind]!.w;

interface Proto { w: number; built: number[]; plant: number[]; glass: number; sign: number }
interface One { p: Plot; proto: Proto; ids: [built: number, plant: number, glass: number, sign: number]; lod: number }
const LIST = ['built', 'plant', 'glass', 'sign'] as const, sum = (g: THREE.BufferGeometry[]) => [g.reduce((a, q) => a + q.attributes.position.count, 0), g.reduce((a, q) => a + q.index!.count, 0)] as const;

export class Quarter {
  readonly group = new THREE.Group(); private batch!: Record<(typeof LIST)[number], THREE.BatchedMesh>; private lib = new Map<string, Proto>(); private all = new Set<One>(); private room = 0; private used = 0; private far: [number, number] = [20, 90];
  /** Builds the library, a house at a time; `straight` adds the tube houses without a covered walk, or those of the kinds named. `tier` 0 phones, 1 medium, 2 high; `room`: how many houses may stand at once. */
  async build(ctx: Ctx, m: Mats, tier: number, room = 256, kinds: Kind[] = ['nhà ống', 'old town'], straight: boolean | Kind[] = false) {
    this.far = [[14, 55], [20, 80], [30, 120]][tier] as [number, number]; this.room = room; const zero = () => 0, detail = [0.45, 0.8, 1][tier], sg = new Signs(tier ? 4096 : 2048), geo: Record<(typeof LIST)[number], THREE.BufferGeometry[]> = { built: [], plant: [], glass: [], sign: [] }, faces: [number, number][] = [], plan: [string, Proto][] = [];
    const sets: [Kind, boolean][] = kinds.map(k => [k, false]); for (const k of straight === true ? ['nhà ống' as const] : straight || []) sets.push([k, true]); let made = 0;
    for (const [kind, line] of sets) { const S = SIZE[kind]; if (!S) throw new Error(`${kind}: not built yet`); for (const w of widths(kind, line)) for (let i = 0; i < COUNT[tier]; i++) {
      const seed = i * 7 + Math.round(w * 10), b = plotOf(kind, seed, w, S.d, line, made++), out = (far: boolean, dens: number, s: Signs): Out => { const K = (q: number) => { const k = new Kit(zero, far ? Math.min(detail, 0.8) : detail, seed + q); k.lean = true; k.far = far; return k; }; return { k: K(1), f: K(2), gl: K(3), pl: new Plants(zero, dens, seed + 4), sg: s }; };
      const f0 = sg.faces, a = out(false, [0.16, 0.45, 0.8][tier], sg); house(a, b, kind); faces.push([f0, sg.faces]); const c = out(true, 0.12, new Signs(4096)); house(c, b, kind); const e = new Kit(zero, 0.45, seed); e.lean = e.far = true; distant(e, b);
      const id = plan.length; geo.built.push(a.k.join(a.f).build(), c.k.build(), e.build()); geo.plant.push(a.pl.build(), c.pl.build()); geo.glass.push(a.gl.build()); plan.push([`${kind}${line ? '-' : ''}|${w}|${i}`, { w, built: [id * 3, id * 3 + 1, id * 3 + 2], plant: [id * 2, id * 2 + 1], glass: id, sign: id }]); await new Promise(r => setTimeout(r));
    } }
    const board = await sg.build(Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy())); for (const [a, b] of faces) geo.sign.push(part(board.geometry, a, b)); board.geometry.dispose();
    const mats = { built: m.built, plant: m.plant, glass: m.glass, sign: board.material as THREE.Material }; this.batch = {} as typeof this.batch;
    for (const n of LIST) { const [v, i] = sum(geo[n]), B = this.batch[n] = new THREE.BatchedMesh(room, v, i, mats[n]); B.name = `quarter ${n}`; B.sortObjects = false; B.receiveShadow = n !== 'glass'; B.castShadow = n === 'built' || (n === 'plant' && tier > 1); if (n === 'glass') B.renderOrder = 2; geo[n].forEach((g, j) => { const id = B.addGeometry(g); if (id !== j) throw new Error('library out of order'); g.dispose(); }); this.group.add(B); }
    for (const [k, p] of plan) this.lib.set(k, p);
  }
  /** Puts houses up; hand what comes back to `remove` when their square goes. */
  add(plots: readonly Plot[]): object[] {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), n = [...this.lib.keys()].length;
    return plots.map(p => {
      const S = SIZE[p.kind]; if (!S) throw new Error(`${p.kind}: not built yet`); const w = widths(p.kind, straight(p)).reduce((a, v) => Math.abs(v - p.w) < Math.abs(a - p.w) ? v : a), V = [...this.lib.keys()].filter(k => k.startsWith(`${p.kind}${straight(p) ? '-' : ''}|${w}|`)); if (!V.length) throw new Error(`${p.kind} is not in this library of ${n}`);
      if (++this.used > this.room) { this.room *= 2; for (const l of LIST) this.batch[l].setInstanceCount(this.room); }
      const proto = this.lib.get(V[Math.floor(rng(p.seed * 5 + 1)() * V.length)])!; M.compose(new THREE.Vector3(p.x, p.y ?? 0, p.z), q.setFromAxisAngle(up, p.rot), new THREE.Vector3(p.w / w, 1, 1));
      const ids = LIST.map(l => { const B = this.batch[l], id = B.addInstance(l === 'built' ? proto.built[2] : l === 'plant' ? proto.plant[1] : proto[l]); B.setMatrixAt(id, M); B.setVisibleAt(id, l === 'built'); return id; }) as One['ids'], o: One = { p, proto, ids, lod: 2 }; this.all.add(o); return o;
    });
  }
  remove(list: readonly object[]) { for (const o of list as One[]) if (this.all.delete(o)) { this.used--; LIST.forEach((l, i) => this.batch[l].deleteInstance(o.ids[i])); } }
  update(eye: THREE.Vector3) {
    const [a, b] = this.far, B = this.batch;
    for (const o of this.all) {
      const d = Math.hypot(o.p.x - eye.x, o.p.z - eye.z), k = o.lod < 1 ? 1.08 : 1, j = o.lod < 2 ? 1.08 : 1, lod = d < a * k ? 0 : d < b * j ? 1 : 2; if (lod === o.lod) continue; o.lod = lod; const [bi, pi, gi, si] = o.ids;
      B.built.setGeometryIdAt(bi, o.proto.built[lod]); B.plant.setVisibleAt(pi, lod < 2); if (lod < 2) B.plant.setGeometryIdAt(pi, o.proto.plant[lod]); B.glass.setVisibleAt(gi, lod === 0); B.sign.setVisibleAt(si, lod < 2);
    }
  }
  dispose() { for (const l of LIST) this.batch[l].dispose(); const m = this.batch.sign.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.dispose(); this.group.removeFromParent(); }
}
/** Signs `a`..`b` of the shared sheet as a shape of their own; an empty front gets a point, for the batch wants something. */
function part(g: THREE.BufferGeometry, a: number, b: number): THREE.BufferGeometry {
  const o = new THREE.BufferGeometry(), n = Math.max(1, b - a), at = (name: string, s: number) => { const v = new Float32Array(n * 4 * s); v.set((g.attributes[name].array as Float32Array).subarray(a * 4 * s, b * 4 * s)); o.setAttribute(name, new THREE.BufferAttribute(v, s)); }; at('position', 3); at('normal', 3); at('uv', 2);
  const i = new Uint16Array(n * 6); if (b > a) for (let q = 0; q < n; q++) i.set([0, 1, 2, 0, 2, 3].map(e => e + q * 4), q * 6); o.setIndex(new THREE.BufferAttribute(i, 1)); return o;
}
/** What is solid of a house: the box behind its covered walk, and the pillars at both ends. */
export function plotColliders(plots: readonly Plot[]): Collider[] {
  return plots.flatMap(p => {
    const S = SIZE[p.kind]; if (!S) return []; const s = Math.sin(p.rot), c = Math.cos(p.rot), at = (x: number, z: number, hx: number, hz: number): Collider => ({ t: 'b', x: p.x + x * c + z * s, z: p.z - x * s + z * c, hx, hz, rot: p.rot });
    if (straight(p)) return [at(0, -S.d / 2, p.w / 2, S.d / 2)];
    return [at(0, -(S.d + S.walk) / 2, p.w / 2, (S.d - S.walk) / 2), ...[-1, 1].map(e => at(e * (p.w / 2 - 0.13), -S.walk / 2, 0.13, S.walk / 2))];
  });
}
