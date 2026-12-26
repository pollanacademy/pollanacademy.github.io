/** Turns a model into meshes that share one material, ready to be steered, rolled and repainted. */
import { BADGES } from '../core/config.ts';
import * as THREE from 'three';
import type { Kit } from '../world/kit.ts';
import { decalMaterial, tintedGlass, vehicleMaterial, type VehicleMaterial } from './paint.ts';
import { platePicture, spotsOf, type PlateSpot } from './plates.ts';
import type { Built, Seat } from './types.ts';

export function geometry(k: Kit): THREE.BufferGeometry { const g = k.build(); g.deleteAttribute('aH'); g.deleteAttribute('uv'); return g; }
type Draw = NonNullable<Built['decals']>[number]['draw'];
/** Finished pieces of one model. Make it once: every `Model` built from it uses the same buffers and the same pictures. */
export interface Shape { /** where its number plates are */ plates: PlateSpot[]; body: THREE.BufferGeometry; glass: THREE.BufferGeometry; steer?: THREE.BufferGeometry; stand?: THREE.BufferGeometry; doors: [THREE.BufferGeometry, THREE.BufferGeometry][]; wheel: THREE.BufferGeometry[]; crank?: [THREE.BufferGeometry, THREE.BufferGeometry]; fork?: THREE.BufferGeometry; decals: { g: THREE.BufferGeometry; steer: boolean; door?: number; each: boolean; draw: Draw }[]; built: Omit<Built, 'body' | 'glass' | 'wheel'> }
export function shape(b: Built): Shape {
  return { plates: [b.body, ...(b.decals ?? []).filter(d => !d.steer).map(d => d.kit)].flatMap(spotsOf), body: geometry(b.body), glass: geometry(b.glass), steer: b.steer && geometry(b.steer.kit), stand: b.stand && geometry(b.stand.kit), doors: (b.doors ?? []).map(d => [geometry(d.kit), geometry(d.glass)]), wheel: b.wheel.map(geometry), crank: b.crank && [geometry(b.crank.kit), geometry(b.crank.pedal)], fork: b.fork && geometry(b.fork.kit), decals: (BADGES ? b.decals ?? [] : []).map(d => { const g = d.kit.build(); for (const a of ['aH', 'aCol', 'aSurf']) g.deleteAttribute(a); return { g, steer: !!d.steer, door: d.door, each: !!d.each, draw: d.draw }; }), built: { steer: b.steer, stand: b.stand, doors: b.doors, crank: b.crank, fork: b.fork, decals: b.decals } };
}
/** Give back the buffers, once no `Model` uses them any more. */
export function release(s: Shape) { for (const g of [s.body, s.glass, s.steer, s.stand, ...s.doors.flat(), ...s.wheel, ...(s.crank ?? []), s.fork, ...s.decals.map(d => d.g)]) g?.dispose(); }
/** Badge pictures, one per drawing and kind of paint (or per paint, where they differ), kept as long as any model shows them. */
interface Art { mat: THREE.Material; tex: THREE.Texture; users: number }
const art = new Map<Draw, Map<number, Art>>();
/** What a picture is kept under: the paint itself, or only whether it is pale. */
const sortOf = (each: boolean, pale: boolean, body: number) => (each ? body : pale ? -1 : -2);
function picture(draw: Draw, size: number, pale: boolean, body: number, sort: number) {
  let all = art.get(draw); if (!all) art.set(draw, all = new Map()); let a = all.get(sort);
  if (!a) {
    const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d')!, size, pale, body);
    const tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; all.set(sort, a = { tex, mat: decalMaterial(tex), users: 0 });
  }
  a.users++; return a.mat;
}
function drop(draw: Draw, sort: number) { const all = art.get(draw), a = all?.get(sort); if (a && --a.users <= 0) { a.mat.dispose(); a.tex.dispose(); all!.delete(sort); if (!all!.size) art.delete(draw); } }
/** Light enough that lettering on it has to be dark. */
const isPale = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.45;
const UP = new THREE.Vector3(0, 1, 0);

/** Soft dark patches where the tyres meet the ground, one mesh for all wheels. The sun's shadow starts a little way off, which makes a standing vehicle seem to float. */
const PATCH = { far: 20, slow: 3, fast: 8, dark: 0.8 };
let soft: THREE.DataTexture | undefined;
export function patches(at: [number, number, number][]): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  if (!soft) { const n = 32, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const r = Math.hypot((i % n) - 15.5, Math.floor(i / n) - 15.5) / 15.5, t = Math.min(1, Math.max(0, 1.4 * (1 - r))); d[i * 4 + 3] = 255 * t * t * (3 - 2 * t); } soft = new THREE.DataTexture(d, n, n); soft.magFilter = soft.minFilter = THREE.LinearFilter; soft.needsUpdate = true; }
  const bike = at.length === 2, w = bike ? 0.16 : 0.27, l = bike ? 0.34 : 0.42, p: number[] = [], uv: number[] = [], ix: number[] = [], g = new THREE.BufferGeometry();
  at.forEach((c, i) => { for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { p.push(c[0] + a * w, 0.006, c[2] + b * l); uv.push((a + 1) / 2, (b + 1) / 2); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: soft, color: 0, transparent: true, opacity: PATCH.dark, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); m.renderOrder = 1; return m;
}

/** The rider's feet on the pedals of a bicycle whose cranks have turned by `a`: the ball of the foot over the spindle. Written into `out`. */
export function tread(seat: Seat, c: NonNullable<Built['crank']>, a: number, out: Seat = { ...seat, feet: [[0, 0, 0], [0, 0, 0]] }): Seat {
  out.feet.forEach((f, i) => { const g = i ? -1 : 1; f[0] = g * (c.x - 0.01); f[1] = c.at[1] - g * c.arm * Math.sin(a) + 0.014; f[2] = c.at[2] - g * c.arm * Math.cos(a) + 0.09; }); return out;
}

/** How far `Ride` opens a door. */
export const WIDE = 1.15;
export class Model {
  readonly root = new THREE.Group(); readonly tilt = new THREE.Group();
  readonly mat: VehicleMaterial; readonly glass: THREE.MeshStandardMaterial;
  private plates: PlateSpot[];
  private wheels: { hold: THREE.Group; spin: THREE.Object3D; front: boolean; r: number }[] = [];
  private bar?: THREE.Group; private col = new THREE.Quaternion(); private turnQ = new THREE.Quaternion();
  private badges: { m: THREE.Mesh; draw: Draw; size: number; each: boolean; sort: number }[] = [];
  private leg?: THREE.Group; private legAxis = new THREE.Vector3(); private legFold = 0; private shade = new THREE.LOD(); private dark: ReturnType<typeof patches>;
  readonly doors: { g: THREE.Group; sign: number; x: number; swing?: { axis: THREE.Vector3; turn: number; out: number } }[] = []; private roll = 0;
  /** Arms with the chain ring, right pedal, left pedal. */
  private cranks?: [THREE.Group, THREE.Group, THREE.Group]; private arm: [number, number, number] = [0, 0, 0];
  /** Lower legs of a sprung fork, the wheel that rides with them, where that sits, and how far the nose sinks for a metre of travel. */
  private slide?: { legs: THREE.Object3D; hold: THREE.Object3D; y: number; drop: number; base: number };
  /** `at` are the wheel centres, front ones first; two wheels make a bike. */
  constructor(s: Shape, at: [number, number, number][], radius: readonly number[], rich: boolean) {
    this.plates = s.plates; this.mat = vehicleMaterial(rich); this.glass = tintedGlass(rich); const hue = this.mat.look.paint.value, pale = isPale(hue), body = hue.getHex(); this.root.add(this.tilt);
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, glass = false) => { const m = new THREE.Mesh(g, glass ? this.glass : this.mat); m.castShadow = !glass; m.receiveShadow = !glass; if (glass) m.renderOrder = 3; p.add(m); return m; };
    add(this.tilt, s.body); if (s.glass.index!.count) add(this.tilt, s.glass, true);
    if (s.steer && s.built.steer) { this.bar = new THREE.Group(); this.bar.position.set(...s.built.steer.at); this.col.setFromUnitVectors(UP, new THREE.Vector3(...s.built.steer.axis)); this.bar.quaternion.copy(this.col); add(this.bar, s.steer); this.tilt.add(this.bar); }
    if (s.stand && s.built.stand) { const o = s.built.stand; this.leg = new THREE.Group(); this.leg.position.set(...o.at); this.legAxis.set(...o.axis).normalize(); this.legFold = o.fold; add(this.leg, s.stand); this.tilt.add(this.leg); this.stand(0); }
    this.dark = patches(at); this.shade.addLevel(this.dark, 0).addLevel(new THREE.Object3D(), PATCH.far); this.root.add(this.shade);
    s.doors.forEach(([d, g], i) => { const o = s.built.doors![i], G = new THREE.Group(); G.position.set(...o.at); add(G, d); add(G, g, true); this.tilt.add(G); this.doors.push({ g: G, sign: o.sign, x: o.at[0], swing: o.swing && { ...o.swing, axis: new THREE.Vector3(...o.swing.axis) } }); });
    for (const d of s.decals) { if (!d.g.index!.count) continue; const size = rich ? 1024 : 512, sort = sortOf(d.each, pale, body), m = new THREE.Mesh(d.g, picture(d.draw, size, pale, body, sort)); m.receiveShadow = true; m.renderOrder = 1; (d.steer && this.bar ? this.bar : d.door !== undefined ? this.doors[d.door].g : this.tilt).add(m); this.badges.push({ m, draw: d.draw, size, each: d.each, sort }); }
    if (s.crank && s.built.crank) { const c = s.built.crank, [arms, pedal] = s.crank, G = this.cranks = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; this.arm = [c.at[1], c.at[2], c.arm]; G.forEach((g, i) => { g.position.set(i ? (i > 1 ? -c.x : c.x) : c.at[0], c.at[1], c.at[2]); add(g, i ? pedal : arms); this.tilt.add(g); }); this.pedals(0); }
    const bike = at.length === 2;
    at.forEach((p, i) => {
      const front = i < at.length / 2, hold = new THREE.Group(), spin = new THREE.Group(), m = add(spin, s.wheel[front ? 0 : 1]); if (!bike && p[0] < 0) m.rotation.y = Math.PI;
      if (bike && front && this.bar) { hold.position.set(p[0], p[1], p[2]).sub(this.bar.position).applyQuaternion(this.col.clone().invert()); hold.quaternion.copy(this.col).invert(); this.bar.add(hold); } else { hold.position.set(...p); this.tilt.add(hold); }
      hold.add(spin); this.wheels.push({ hold, spin, front, r: radius[front ? 0 : 1] });
    });
    if (s.fork && this.bar) { const { hold } = this.wheels[0]; this.slide = { legs: add(this.bar, s.fork), hold, y: hold.position.y, drop: s.built.steer!.axis[1], base: at[1][2] - at[0][2] }; }
    this.root.name = 'vehicle';
  }
  /** The side stand: 0 folded up, 1 let down. */
  stand(down: number) { this.leg?.quaternion.setFromAxisAngle(this.legAxis, this.legFold * (1 - down)); }
  /** `steer` is the angle of the front wheels, `dist` how far it rolled since last time, `v` its speed. Turn `tilt` first: the dark patches under the wheels follow the slope. */
  pose(steer: number, dist: number, ratio: number, v = 0, crank?: number) {
    const f = Math.min(1, Math.max(0, (PATCH.fast - Math.abs(v)) / (PATCH.fast - PATCH.slow))); this.shade.visible = f > 0.02; this.dark.material.opacity = PATCH.dark * f; this.shade.rotation.set(this.tilt.rotation.x, 0, this.wheels.length === 2 ? 0 : this.tilt.rotation.z, 'YXZ');
    this.roll += dist; const bike = this.wheels.length === 2;
    for (const w of this.wheels) { w.spin.rotation.x = -this.roll / w.r; if (w.front && !bike) w.hold.rotation.y = steer; }
    if (this.bar) this.bar.quaternion.copy(this.col).multiply(this.turnQ.setFromAxisAngle(UP, steer * ratio)); if (crank !== undefined) this.pedals(crank);
  }
  /** Press the front fork in by `t` metres. The nose comes down with the wheel left on the ground: set `tilt` first, this adds to it. */
  dip(t: number) { const s = this.slide; if (!s) return; s.legs.position.y = t; s.hold.position.y = s.y + t; const down = t * s.drop; this.tilt.position.y = -down / 2; this.tilt.rotation.x -= down / s.base; }
  /** Cranks turned by `a` radians; the pedals stay level. */
  private pedals(a: number) { const c = this.cranks, [y, z, r] = this.arm; if (!c) return; c[0].rotation.x = -a; for (const s of [1, -1]) { const p = c[s > 0 ? 1 : 2].position; p.y = y - s * r * Math.sin(a); p.z = z - s * r * Math.cos(a); } }
  /** `open` is the angle of a normal door, up to `WIDE`; one with a swing of its own is as far along its path. */
  door(i: number, open: number) {
    const d = this.doors[i]; if (!d) return; if (!d.swing) { d.g.rotation.y = d.sign * open; return; }
    const { axis, turn, out } = d.swing, e = (a: number, b: number) => { const t = Math.min(1, Math.max(0, (open / WIDE - a) / (b - a))); return t * t * (3 - 2 * t); };
    d.g.position.x = d.x + d.sign * out * e(0, 0.5); d.g.quaternion.setFromAxisAngle(axis, turn * e(0.12, 1));
  }
  /** Colours of the body and its trim. Lettering changes over to its dark or light picture by itself. */
  paint(body: number, accent: number) {
    this.mat.look.paint.value.set(body); this.mat.look.accent.value.set(accent); const p = isPale(this.mat.look.paint.value);
    for (const b of this.badges) { const sort = sortOf(b.each, p, body); if (sort === b.sort) continue; b.m.material = picture(b.draw, b.size, p, body, sort); drop(b.draw, b.sort); b.sort = sort; }
  }
  private own: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[] = [];
  /** The owner's number over the plates the model was made with: '64-K5 12345'. */
  number(text: string) {
    this.bare();
    for (const long of [true, false]) {
      const mine = this.plates.filter(s => s.long === long); if (!mine.length) continue; const p: number[] = [], n: number[] = [], uv: number[] = [], ix: number[] = [], v = new THREE.Vector3(), g = new THREE.BufferGeometry();
      mine.forEach((s, i) => { const N = new THREE.Vector3().setFromMatrixColumn(s.m, 2); for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set((a - .5) * s.w, (c - .5) * s.h, .0028).applyMatrix4(s.m); p.push(v.x, v.y, v.z); n.push(N.x, N.y, N.z); uv.push(a, c); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
      const map = new THREE.CanvasTexture(platePicture(text, long)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: .55, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.name = 'plate'; this.tilt.add(m); this.own.push(m);
    }
  }
  private bare() { for (const m of this.own) { m.removeFromParent(); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } this.own = []; }
  /** Light the lamps, each 0..1; what is left out stays as it was. Tail lamps brighten by themselves when braking. */
  lamps(o: { head?: number; brake?: number; reverse?: number; left?: number; right?: number }) {
    const { lamps: { value: v }, signal: { value: q } } = this.mat.look; if (o.head !== undefined) v.x = o.head; if (o.brake !== undefined) v.y = 0.35 + 0.65 * o.brake;
    if (o.left !== undefined) q.x = o.left; if (o.right !== undefined) q.y = o.right; if (o.reverse !== undefined) q.z = o.reverse;
  }
  dispose() { this.bare(); this.dark.geometry.dispose(); this.dark.material.dispose(); this.mat.dispose(); this.glass.dispose(); for (const b of this.badges) drop(b.draw, b.sort); this.badges = []; this.root.removeFromParent(); }
}
