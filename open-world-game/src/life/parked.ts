/** The parked motorbikes and bicycles on screen: all in one draw, each with its own paint, finer the nearer it is; lettering and the dark under the tyres are one draw each. */
import * as THREE from 'three';
import { simplify } from '../people/sculpt.ts';
import { lighten } from '../core/device.ts';
import { floorAt } from '../core/ground.ts';
import type { QualityId } from '../core/types.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { release, shape, type Shape } from '../vehicles/model.ts';
import { vehicleMaterial } from '../vehicles/paint.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { PARKED, PEDALLED } from './parking.ts';

/** One that is out on the road, for as long as it is far off. */
export interface Rider { x: number; y: number; z: number; yaw: number; pitch: number; roll: number }

/** How many are drawn fine, how many fairly fine and up to how far off, how far the plain ones reach, how far shadows and lettering do. */
interface Plan { fine: number; near: number; fair: number; mid: number; far: number; shade: number; text: number; /** size of the sheet of lettering */ sheet: number; /** triangles of the finest, 0 for all it has */ best: number; /** triangles of a fairly fine one, and how close points of a plain one may be before they are made one */ lean: number; cell: number }
const HIGH: Plan = { fine: 5, near: 15, fair: 10, mid: 34, far: 120, shade: 34, text: 17, sheet: 2048, best: 0, lean: 6000, cell: 0.06 };
const PLAN: Record<QualityId, Plan> = { low: { fine: 1, near: 5, fair: 3, mid: 12, far: 42, shade: 0, text: 7, sheet: 1024, best: 5000, lean: 3300, cell: 0.12 }, medium: { fine: 2, near: 8, fair: 14, mid: 32, far: 80, shade: 18, text: 12, sheet: 1536, best: 0, lean: 3600, cell: 0.09 }, high: HIGH, ultra: HIGH };
const POSE = new THREE.Matrix4(), SPOT = new THREE.Vector3(), TURNED = new THREE.Quaternion(), ANGLE = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1);
/** The plain ones have holes and shards that show nearer than this. */
const CLOSE = 10;
const LEAN = 0.13, STEER = 0.35, UP = new THREE.Vector3(0, 1, 0);

/** Bicycles are little but round wheels, so they get the best of the plain drawing whatever the level: hardly more triangles. */
export const makeParked = (id: VehicleId, detail: number) => BUILD[id]!.make(PEDALLED.includes(id) ? 0.59 : detail);
type Geo = THREE.BufferGeometry;
const KEEP = ['position', 'normal', 'aCol', 'aSurf'];
/** One geometry out of several, each in its place. */
function join(parts: { g: Geo; m: THREE.Matrix4 }[], names: string[]): Geo {
  const out = new THREE.BufferGeometry(), nv = parts.reduce((s, p) => s + p.g.attributes.position.count, 0), ix: number[] = [], v = new THREE.Vector3(), N = new THREE.Matrix3();
  for (const name of names) {
    const a = parts[0].g.attributes[name] as THREE.BufferAttribute, dir = name === 'normal', q = new THREE.BufferAttribute(dir ? new Int8Array(nv * 4) : new (a.array.constructor as { new(n: number): THREE.TypedArray })(nv * a.itemSize), dir ? 4 : a.itemSize, dir || a.normalized); let o = 0;
    for (const { g, m } of parts) {
      const s = g.attributes[name] as THREE.BufferAttribute; N.getNormalMatrix(m);
      for (let i = 0; i < s.count; i++, o++) if (name === 'position') { v.fromBufferAttribute(s, i).applyMatrix4(m); q.setXYZ(o, v.x, v.y, v.z); } else if (dir) { v.fromBufferAttribute(s, i).applyMatrix3(N).normalize(); q.setXYZ(o, v.x, v.y, v.z); } else for (let c = 0; c < s.itemSize; c++) q.array[o * s.itemSize + c] = s.array[i * s.itemSize + c];
    }
    out.setAttribute(name, q);
  }
  let base = 0; for (const { g } of parts) { const I = g.index!.array; for (let i = 0; i < I.length; i++) ix.push(I[i] + base); base += g.attributes.position.count; }
  out.setIndex(ix); return out;
}
/** The same thing with points closer together than `cell` made one: enough for a bike down the street. Points of another colour or facing another way keep their own shade. */
export function coarse(g: Geo, cell: number): Geo {
  const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.aCol, S = g.attributes.aSurf, n = P.count, spot = new Map<number, number>(), kind = new Map<number, number>(), where = new Int32Array(n), to = new Int32Array(n), sum: number[] = [], own: { s: number; v: number; n: number; d: [number, number, number] }[] = [];
  for (let i = 0; i < n; i++) {
    const k = (Math.round(P.getX(i) / cell) + 60) * 40000 + (Math.round(P.getY(i) / cell) + 20) * 200 + Math.round(P.getZ(i) / cell) + 100; let s = spot.get(k); if (s === undefined) { s = sum.length / 4; spot.set(k, s); sum.push(0, 0, 0, 0); }
    sum[s * 4] += P.getX(i); sum[s * 4 + 1] += P.getY(i); sum[s * 4 + 2] += P.getZ(i); sum[s * 4 + 3]++; where[i] = s;
    const x = N.getX(i), y = N.getY(i), z = N.getZ(i), ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), face = ax > ay && ax > az ? (x > 0 ? 0 : 1) : ay > az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5, q = C.array, o = i * C.itemSize, key = ((((s * 6 + face) * 256 + S.array[i * S.itemSize]) * 8 + (q[o] >> 5)) * 8 + (q[o + 1] >> 5)) * 8 + (q[o + 2] >> 5);
    let e = kind.get(key); if (e === undefined) { e = own.length; kind.set(key, e); own.push({ s, v: i, n: 0, d: [0, 0, 0] }); } const w = own[e]; w.n++; w.d[0] += x; w.d[1] += y; w.d[2] += z; to[i] = e;
  }
  const out = new THREE.BufferGeometry(), I = g.index!.array, ix: number[] = [], had = new Set<number>(), M = spot.size;
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]], u = where[a], v = where[b], w = where[c]; if (u === v || v === w || u === w) continue; const l = Math.min(u, v, w), h = Math.max(u, v, w), k = (l * M + (u + v + w - l - h)) * M + h; if (had.has(k)) continue; had.add(k); ix.push(to[a], to[b], to[c]); }
  const used = new Map<number, number>(); for (let i = 0; i < ix.length; i++) { let k = used.get(ix[i]); if (k === undefined) { k = used.size; used.set(ix[i], k); } ix[i] = k; }
  const list = [...used.keys()].map(e => own[e]);
  for (const name of KEEP) { const a = g.attributes[name] as THREE.BufferAttribute, q = new THREE.BufferAttribute(new (a.array.constructor as { new(n: number): THREE.TypedArray })(list.length * a.itemSize), a.itemSize, a.normalized); list.forEach((e, i) => { if (name === 'position') { const s = e.s * 4, c = sum[s + 3]; q.setXYZ(i, sum[s] / c, sum[s + 1] / c, sum[s + 2] / c); } else if (name === 'normal') { const l = Math.hypot(...e.d) || 1; q.setXYZ(i, e.d[0] / l, e.d[1] / l, e.d[2] / l); } else for (let c = 0; c < a.itemSize; c++) q.array[i * a.itemSize + c] = a.array[e.v * a.itemSize + c]; }); out.setAttribute(name, q); }
  out.setIndex(ix); return out;
}
/** The same thing with about `target` triangles and its edges kept: enough for a bike some steps away. */
export function leaner(g: Geo, target: number): Geo {
  const P = g.attributes.position, C = g.attributes.aCol, S = g.attributes.aSurf, cs = C.itemSize, ss = S.itemSize, I = g.index!.array, FAR = 16, stuff = new Map<number, number>(), like: number[] = [], weld = new Map<number, number>(), to: number[] = [], pos: number[] = [], idx: number[] = [], shade = new Map<number, [number, number]>(), spot = (x: number, y: number, z: number) => (Math.round(x * 25) + 60) * 40000 + (Math.round(y * 25) + 20) * 200 + Math.round(z * 25) + 100;
  for (let i = 0; i < P.count; i++) { // each material is a thing of its own; set far apart, they come out again still told apart
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), m = (((S.array[i * ss] * 16 + (S.array[i * ss + 2] >> 4)) * 32 + (C.array[i * cs] >> 3)) * 32 + (C.array[i * cs + 1] >> 3)) * 32 + (C.array[i * cs + 2] >> 3); let k = stuff.get(m); if (k === undefined) { k = like.length; stuff.set(m, k); like.push(i); }
    const w = ((k * 2048 + Math.round(x * 500) + 1024) * 2048 + Math.round(y * 500) + 512) * 4096 + Math.round(z * 500) + 2048; let v = weld.get(w); if (v === undefined) { v = pos.length / 3; weld.set(w, v); pos.push(x + k * FAR, y, z); } to.push(v); const a = shade.get(spot(x, y, z)); if (a) { a[0] += C.array[i * cs + 3]; a[1]++; } else shade.set(spot(x, y, z), [C.array[i * cs + 3], 1]);
  }
  for (let i = 0; i < I.length; i += 3) { const a = to[I[i]], b = to[I[i + 1]], c = to[I[i + 2]]; if (a !== b && b !== c && a !== c) idx.push(a, b, c); }
  // loose pieces: thin slivers would outlive what lies in front of them, so they go; small solid things (caliper, bulb) and the wheels would be the first to be lost, so they count for more
  const own = Int32Array.from({ length: pos.length / 3 }, (_, i) => i), root = (v: number) => { while (own[v] !== v) v = own[v] = own[own[v]]; return v; }; for (let i = 0; i < idx.length; i += 3) { own[root(idx[i])] = root(idx[i + 1]); own[root(idx[i + 1])] = root(idx[i + 2]); }
  const size = new Map<number, number[]>(); for (let v = 0; v < own.length; v++) { const k = root(v); let b = size.get(k); if (!b) size.set(k, b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]); for (let c = 0; c < 3; c++) { b[c] = Math.min(b[c], pos[v * 3 + c]); b[c + 3] = Math.max(b[c + 3], pos[v * 3 + c]); } }
  const tris = new Map<number, number>(); for (let i = 0; i < idx.length; i += 3) { const k = root(idx[i]); tris.set(k, (tris.get(k) ?? 0) + 1); }
  const span = (k: number) => { const b = size.get(k)!; return Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]); }, kept: number[] = [], heed = new Map<number, number>(), spotOf = (x: number, y: number, z: number) => x * 7.31 + y * 131.7 + z * 1913.3;
  for (let i = 0; i < idx.length; i += 3) { const k = root(idx[i]), l = span(k); if (l < 0.03 || tris.get(k)! <= 6 && l < 0.2) continue; kept.push(idx[i], idx[i + 1], idx[i + 2]); }
  for (let v = 0; v < own.length; v++) { const k = root(v), y = pos[v * 3 + 1], x = pos[v * 3] - Math.round(pos[v * 3] / FAR) * FAR; heed.set(spotOf(pos[v * 3], y, pos[v * 3 + 2]), span(k) < 0.14 && tris.get(k)! > 8 ? 60 : y < 0.6 && Math.abs(x) < 0.06 ? 6 : 1); }
  const m = simplify({ pos, idx: kept }, target, (x, y, z) => heed.get(spotOf(x, y, z)) ?? 1), n = m.idx.length / 3, face = new Float32Array(n * 3), at: number[][] = Array.from({ length: m.pos.length / 3 }, () => []), p = m.pos;
  for (let f = 0; f < n; f++) { const [a, b, c] = [m.idx[f * 3] * 3, m.idx[f * 3 + 1] * 3, m.idx[f * 3 + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; face.set([uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], f * 3); for (let i = 0; i < 3; i++) at[m.idx[f * 3 + i]].push(f); }
  const out: { v: number; n: [number, number, number] }[] = [], had = new Map<number, number>(), ix: number[] = [];
  for (let f = 0; f < n; f++) for (let i = 0; i < 3; i++) { // round over soft bends, sharp at edges
    const v = m.idx[f * 3 + i], x = face[f * 3], y = face[f * 3 + 1], z = face[f * 3 + 2], l = Math.hypot(x, y, z), q: [number, number, number] = [0, 0, 0]; for (const o of at[v]) { const a = face[o * 3], b = face[o * 3 + 1], c = face[o * 3 + 2]; if (a * x + b * y + c * z >= 0.6 * l * Math.hypot(a, b, c)) { q[0] += a; q[1] += b; q[2] += c; } }
    const L = Math.hypot(...q) || 1; for (let c = 0; c < 3; c++) q[c] /= L; const key = ((v * 32 + Math.round(q[0] * 12) + 12) * 32 + Math.round(q[1] * 12) + 12) * 32 + Math.round(q[2] * 12) + 12; let k = had.get(key); if (k === undefined) { k = out.length; had.set(key, k); out.push({ v, n: q }); } ix.push(k);
  }
  const g2 = new THREE.BufferGeometry(), make = (name: string) => { const a = g.attributes[name] as THREE.BufferAttribute, q = new THREE.BufferAttribute(new (a.array.constructor as { new(n: number): THREE.TypedArray })(out.length * a.itemSize), a.itemSize, a.normalized); g2.setAttribute(name, q); return q; }, [op, on, oc, os] = KEEP.map(make);
  out.forEach((o, i) => { const k = Math.round(p[o.v * 3] / FAR), x = p[o.v * 3] - k * FAR, y = p[o.v * 3 + 1], z = p[o.v * 3 + 2], e = like[k], a = shade.get(spot(x, y, z)), lift = S.array[e * ss] === 2 && S.array[e * ss + 1] > 180 && S.array[e * ss + 2] < 30 && C.array[e * cs] > 140 ? 0.003 : 0; /* the bowl of a headlamp lies on the paint by a hair, and fewer triangles would let it through */ op.setXYZ(i, x + o.n[0] * lift, y + o.n[1] * lift, z + o.n[2] * lift); on.setXYZ(i, o.n[0], o.n[1], o.n[2]); for (let c = 0; c < cs; c++) oc.array[i * cs + c] = C.array[e * cs + c]; if (a) oc.array[i * cs + 3] = a[0] / a[1]; for (let c = 0; c < ss; c++) os.array[i * ss + c] = S.array[e * ss + c]; });
  g2.setIndex(ix); return g2;
}
const count = (g: Geo) => ({ v: g.attributes.position.count, i: g.index!.count });
/** The parts of a bike that stands on its side stand with the bar turned. */
function standing(id: VehicleId, s: Shape, turned = STEER, leg = true) {
  const b = BUILD[id]!, one = new THREE.Matrix4(), parts = [{ g: s.body, m: one }], bar = new THREE.Matrix4(), o = s.built.steer;
  if (o && s.steer) { const q = new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...o.axis)), back = q.clone().invert(); q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, turned * b.ratio)); bar.compose(new THREE.Vector3(...o.at), q, new THREE.Vector3(1, 1, 1)); parts.push({ g: s.steer, m: bar }); const f = new THREE.Matrix4().makeRotationFromQuaternion(back).setPosition(new THREE.Vector3(...b.wheels[0]).sub(new THREE.Vector3(...o.at)).applyQuaternion(back)); parts.push({ g: s.wheel[0], m: bar.clone().multiply(f) }); }
  parts.push({ g: s.wheel[1], m: new THREE.Matrix4().makeTranslation(...b.wheels[1]) }); if (leg && s.stand && s.built.stand) parts.push({ g: s.stand, m: new THREE.Matrix4().makeTranslation(...s.built.stand.at) });
  if (s.crank && s.built.crank) { const c = s.built.crank, a = 0.6; parts.push({ g: s.crank[0], m: new THREE.Matrix4().makeRotationX(-a).setPosition(...c.at) }); for (const q of [1, -1]) parts.push({ g: s.crank[1], m: new THREE.Matrix4().makeTranslation(q * c.x, c.at[1] - q * c.arm * Math.sin(a), c.at[2] - q * c.arm * Math.cos(a)) }); }
  return { parts, bar, one };
}

/** One plain bike on its stand by itself, in the first of its paints: for the bed of a lorry. */
export function plainBike(id: VehicleId, cell = 0.09): THREE.Mesh {
  const s = shape(makeParked(id, 0.3)), a = join(standing(id, s).parts, KEEP), g = coarse(a, cell), m = vehicleMaterial(false), p = VEHICLES[id].paints[0]; a.dispose(); release(s); m.look.paint.value.setHex(p.body); m.look.accent.value.setHex(p.accent); m.look.lamps.value.set(0, 0, 0); const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o;
}

export class Rack {
  readonly root = new THREE.Group(); /** kinds that are out */ readonly ids = [...new Set(PARKED.map(p => p.id))].filter(id => BUILD[id]);
  private plan: Plan; private rich: boolean; private made = new Map<VehicleId, { lod: Geo[]; text: (Geo | null)[] }>(); private going = new Map<VehicleId, Geo>(); private riders: { id: VehicleId; paint: number; bike: number }[] = []; private slot = new Map<string, number>(); private art: { draw: Shape['decals'][number]['draw']; pale: boolean; body: number }[] = [];
  private bikes?: THREE.BatchedMesh; private text?: THREE.BatchedMesh; private dark?: THREE.Mesh; private tints?: THREE.DataTexture; private out: { p: (typeof PARKED)[number]; bike: number; text: number; lod: number[]; now: number; y: number; d: number }[] = [];
  constructor(q: QualityId) { this.plan = PLAN[q]; this.rich = q !== 'low'; this.root.name = 'parked'; }

  /** Take in one kind. When all are in, `finish`. The shape is only read, not kept. */
  take(id: VehicleId, s: Shape) {
    const { parts, bar, one } = standing(id, s), a = join(parts, KEEP), fair = leaner(a, this.plan.lean), plain = s.crank ? leaner(a, 1400) : coarse(a, this.plan.cell), /* thin tubes would fall together to nothing */ text: (Geo | null)[] = [], v = VEHICLES[id];
    for (const paint of new Set(this.mine(id).map(p => p.paint % v.paints.length))) {
      const list: { g: Geo; m: THREE.Matrix4 }[] = [], body = new THREE.Color(v.paints[paint].body), pale = 0.2126 * body.r + 0.7152 * body.g + 0.0722 * body.b > 0.45;
      s.decals.forEach((d, i) => {
        if (!d.g.index!.count) return; const key = `${id},${i},${d.each ? body.getHex() : pale}`; let n = this.slot.get(key); if (n === undefined) { n = this.slot.size; this.slot.set(key, n); this.art.push({ draw: d.draw, pale, body: body.getHex() }); }
        const g = d.g.clone(), uv = g.attributes.uv as THREE.BufferAttribute; for (let j = 0; j < uv.count; j++) uv.setX(j, n * 2 + uv.getX(j)); list.push({ g, m: d.steer ? bar : one });
      });
      text[paint] = list.length ? join(list, ['position', 'normal', 'uv']) : null; for (const q of list) q.g.dispose();
    }
    const top = this.plan.best ? leaner(a, this.plan.best) : a; if (top !== a) a.dispose(); this.made.set(id, { lod: [top, fair, plain], text });
  }
  /** One that rides about: far off it is drawn here as well, upright and with straight wheels. Ask before `finish`; give back the number to `ride`. */
  rider(id: VehicleId, paint: number, s: Shape): number { if (!this.going.has(id)) { const a = join(standing(id, s, 0, false).parts, KEEP); this.going.set(id, coarse(a, this.plan.cell)); a.dispose(); } return this.riders.push({ id, paint, bike: -1 }) - 1; }
  /** Where it is now, or null when it is drawn elsewhere or not at all. False while there is nothing to draw it with. */
  ride(i: number, at: Rider | null): boolean {
    const r = this.riders[i], B = this.bikes; if (!B || !r || r.bike < 0) return false; B.setVisibleAt(r.bike, !!at); if (at) { this.moving = true; B.setMatrixAt(r.bike, POSE.compose(SPOT.set(at.x, at.y, at.z), TURNED.setFromEuler(ANGLE.set(at.pitch, at.yaw, at.roll, 'YXZ')), ONE)); } return true;
  }
  private moving = false;
  private mine(id: VehicleId) { return PARKED.filter(p => p.id === id); }
  /** All the lettering drawn on one sheet; `texts` hold the number of their picture in `u`. */
  private sheet(texts: Geo[]) {
    const n = Math.ceil(Math.sqrt(this.art.length)), T = Math.floor(this.plan.sheet / n), all = document.createElement('canvas'), one = document.createElement('canvas'), x = all.getContext('2d')!, y = one.getContext('2d')!; all.width = all.height = T * n; one.width = one.height = T;
    this.art.forEach((a, i) => { y.clearRect(0, 0, T, T); y.save(); a.draw(y, T, a.pale, a.body); y.restore(); x.drawImage(one, (i % n) * T, Math.floor(i / n) * T); });
    for (const g of texts) { const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) { const i = Math.floor(uv.getX(j) / 2); uv.setXY(j, (i % n + uv.getX(j) - i * 2) / n, (Math.floor(i / n) + uv.getY(j)) / n); } }
    const t = new THREE.CanvasTexture(all); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; lighten(t); return t;
  }
  finish() {
    const all = [...this.made.values()], geos = [...new Set(all.flatMap(m => m.lod)), ...this.going.values()], N = PARKED.length + this.riders.length, texts = all.flatMap(m => m.text.filter(t => t !== null && t !== undefined)) as Geo[], sum = (l: Geo[], k: 'v' | 'i') => l.reduce((s, g) => s + count(g)[k], 0), tint = new Float32Array(N * 2 * 4), c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    this.tints = new THREE.DataTexture(tint, N, 2, THREE.RGBAFormat, THREE.FloatType); this.tints.needsUpdate = true;
    const mat = vehicleMaterial(this.rich); mat.look.lamps.value.set(0, 0, 0); this.tinted(mat);
    const B = this.bikes = new THREE.BatchedMesh(N, sum(geos, 'v'), sum(geos, 'i'), mat); B.name = 'parked bikes'; B.castShadow = this.plan.shade > 0; B.receiveShadow = true; const at = new Map(geos.map(g => [g, B.addGeometry(g)]));
    let T: THREE.BatchedMesh | undefined; const tat = new Map<Geo, number>();
    if (texts.length) { T = this.text = new THREE.BatchedMesh(PARKED.length, sum(texts, 'v'), sum(texts, 'i'), new THREE.MeshStandardMaterial({ map: this.sheet(texts), transparent: true, alphaTest: 0.02, depthWrite: false, roughness: 0.32, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); T.receiveShadow = true; T.renderOrder = 1; T.name = 'parked lettering'; for (const g of texts) tat.set(g, T.addGeometry(g)); this.root.add(T); }
    const P: number[] = [], U: number[] = [], I: number[] = [], w = new THREE.Vector3();
    for (const p of PARKED) {
      const g = this.made.get(p.id); if (!g) continue; const v = VEHICLES[p.id], paint = p.paint % v.paints.length, i = B.addInstance(at.get(g.lod[2])!), y = floorAt(p.x, p.z), t = g.text[paint];
      const s = Math.sin(p.yaw), k = Math.cos(p.yaw), slope = Math.atan((floorAt(p.x - s * 0.6, p.z - k * 0.6) - floorAt(p.x + s * 0.6, p.z + k * 0.6)) / 1.2);
      m.compose(w.set(p.x, y, p.z), q.setFromEuler(e.set(slope, p.yaw, LEAN + p.lean, 'YXZ')), one); B.setMatrixAt(i, m); c.setHex(v.paints[paint].body).toArray(tint, i * 4); c.setHex(v.paints[paint].accent).toArray(tint, (N + i) * 4); let j = -1; if (T && t) { j = T.addInstance(tat.get(t)!); T.setMatrixAt(j, m); T.setVisibleAt(j, false); }
      this.out.push({ p, bike: i, text: j, lod: g.lod.map(l => at.get(l)!), now: 2, y, d: 0 });
      for (const o of BUILD[p.id]!.wheels) { const n = P.length / 3; for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { const lx = o[0] + a * 0.17, lz = o[2] + b * 0.36, x = p.x + lx * k + lz * s, z = p.z - lx * s + lz * k; P.push(x, floorAt(x, z) + 0.01, z); U.push(a, b); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    }
    for (const r of this.riders) { const v = VEHICLES[r.id].paints[r.paint], i = r.bike = B.addInstance(at.get(this.going.get(r.id)!)!); B.setVisibleAt(i, false); c.setHex(v.body).toArray(tint, i * 4); c.setHex(v.accent).toArray(tint, (N + i) * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    this.dark = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, vertexShader: 'varying vec2 p; void main() { p = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 p; void main() { float t = clamp(1.4 * (1. - length(p)), 0., 1.); gl_FragColor = vec4(0., 0., 0., .8 * t * t * (3. - 2. * t)); }' })); this.dark.renderOrder = 1; this.dark.name = 'under parked tyres';
    this.root.add(B, this.dark); for (const m of this.made.values()) for (const g of [...m.lod, ...m.text]) g?.dispose(); for (const g of this.going.values()) g.dispose(); this.going.clear(); this.made.clear(); this.art = [];
  }
  /** The vehicle material asks for one paint per material; here every bike looks up its own. */
  private tinted(mat: THREE.Material) {
    const was = mat.onBeforeCompile, tints = { value: this.tints };
    mat.onBeforeCompile = (sh, r) => {
      was.call(mat, sh, r); sh.uniforms.uTints = tints; const own = 'flat varying vec3 uPaint, uAccent;';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${own} uniform sampler2D uTints;`).replace('#include <project_vertex>', '#include <project_vertex>\nint who = int(getIndirectIndex(gl_DrawID)); uPaint = texelFetch(uTints, ivec2(who, 0), 0).rgb; uAccent = texelFetch(uTints, ivec2(who, 1), 0).rgb;');
      sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uPaint, uAccent, uLamps, uSignal;', `${own} uniform vec3 uLamps, uSignal;`);
    };
    mat.customProgramCacheKey = () => 'parked' + (this.rich ? 1 : 0);
  }
  /** `seen` gives the distance to a place, or -1 when haze or a house hides it. */
  update(seen: (x: number, z: number) => number) {
    const B = this.bikes, T = this.text, p = this.plan; if (!B) return; let any = false;
    for (const o of this.out) { o.d = seen(o.p.x, o.p.z); if (o.d > p.far) o.d = -1; B.setVisibleAt(o.bike, o.d >= 0); if (o.d >= 0) any = true; if (T && o.text >= 0) T.setVisibleAt(o.text, o.d >= 0 && o.d < p.text); }
    B.visible = any || this.moving; this.moving = false; this.out.sort((a, b) => (a.d < 0 ? 1e9 : a.d) - (b.d < 0 ? 1e9 : b.d));
    this.out.forEach((o, i) => { if (o.d < 0) return; const stay = o.now === 0 ? 1.1 : 1, keep = o.now === 1 ? 1.08 : 1, l = i < p.fine && o.d < p.near * stay ? 0 : o.d < p.mid * keep && (i < p.fine + p.fair || o.d < CLOSE * keep) ? 1 : 2; if (l !== o.now) { o.now = l; B.setGeometryIdAt(o.bike, o.lod[l]); } });
    if (T) T.visible = this.out[0]?.d >= 0 && this.out[0].d < p.text;
  }
  setQuality(q: QualityId) { this.plan = PLAN[q]; if (this.bikes) this.bikes.castShadow = this.plan.shade > 0; }
  dispose() { const m = this.bikes?.material as THREE.Material | undefined, t = this.text?.material as THREE.MeshStandardMaterial | undefined; m?.dispose(); t?.map?.dispose(); t?.dispose(); this.bikes?.dispose(); this.text?.dispose(); this.dark?.geometry.dispose(); (this.dark?.material as THREE.Material | undefined)?.dispose(); this.tints?.dispose(); this.root.removeFromParent(); this.out = []; this.bikes = this.text = undefined; }
}
