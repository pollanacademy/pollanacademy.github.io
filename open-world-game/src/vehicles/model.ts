/** Turns a model into meshes that share one material, ready to be steered, rolled and repainted. */
import { BADGES } from '../core/config.ts';
import * as THREE from 'three';
import type { Kit } from '../world/kit.ts';
import { decalMaterial, tintedGlass, vehicleMaterial, type VehicleMaterial } from './paint.ts';
import type { Built } from './types.ts';

export function geometry(k: Kit): THREE.BufferGeometry { const g = k.build(); g.deleteAttribute('aH'); g.deleteAttribute('uv'); return g; }
type Draw = NonNullable<Built['decals']>[number]['draw'];
/** Finished pieces of one model. Make it once: every `Model` built from it uses the same buffers and the same pictures. */
export interface Shape { body: THREE.BufferGeometry; glass: THREE.BufferGeometry; steer?: THREE.BufferGeometry; doors: [THREE.BufferGeometry, THREE.BufferGeometry][]; wheel: THREE.BufferGeometry[]; decals: { g: THREE.BufferGeometry; steer: boolean; draw: Draw }[]; built: Omit<Built, 'body' | 'glass' | 'wheel'> }
export function shape(b: Built): Shape {
  return { body: geometry(b.body), glass: geometry(b.glass), steer: b.steer && geometry(b.steer.kit), doors: (b.doors ?? []).map(d => [geometry(d.kit), geometry(d.glass)]), wheel: b.wheel.map(geometry), decals: (BADGES ? b.decals ?? [] : []).map(d => { const g = d.kit.build(); for (const a of ['aH', 'aCol', 'aSurf']) g.deleteAttribute(a); return { g, steer: !!d.steer, draw: d.draw }; }), built: { steer: b.steer, doors: b.doors, decals: b.decals } };
}
/** Give back the buffers, once no `Model` uses them any more. */
export function release(s: Shape) { for (const g of [s.body, s.glass, s.steer, ...s.doors.flat(), ...s.wheel, ...s.decals.map(d => d.g)]) g?.dispose(); }
/** Badge pictures, one per drawing and kind of paint, kept as long as any model shows them. */
interface Art { mat: THREE.Material; tex: THREE.Texture; users: number }
const art: [Map<Draw, Art>, Map<Draw, Art>] = [new Map(), new Map()];
function picture(draw: Draw, size: number, pale: boolean) {
  const all = art[+pale]; let a = all.get(draw);
  if (!a) {
    const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d')!, size, pale);
    const tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; all.set(draw, a = { tex, mat: decalMaterial(tex), users: 0 });
  }
  a.users++; return a.mat;
}
function drop(draw: Draw, pale: boolean) { const a = art[+pale].get(draw); if (a && --a.users <= 0) { a.mat.dispose(); a.tex.dispose(); art[+pale].delete(draw); } }
/** Light enough that lettering on it has to be dark. */
const isPale = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.45;
const UP = new THREE.Vector3(0, 1, 0);

export class Model {
  readonly root = new THREE.Group(); readonly tilt = new THREE.Group();
  readonly mat: VehicleMaterial; readonly glass: THREE.MeshStandardMaterial;
  private wheels: { hold: THREE.Group; spin: THREE.Object3D; front: boolean; r: number }[] = [];
  private bar?: THREE.Group; private col = new THREE.Quaternion(); private turnQ = new THREE.Quaternion();
  private badges: { m: THREE.Mesh; draw: Draw; size: number }[] = []; private pale = false;
  readonly doors: { g: THREE.Group; sign: number }[] = []; private roll = 0;
  /** `at` are the wheel centres, front ones first; two wheels make a bike. */
  constructor(s: Shape, at: [number, number, number][], radius: readonly number[], rich: boolean) {
    this.mat = vehicleMaterial(rich); this.glass = tintedGlass(rich); this.pale = isPale(this.mat.look.paint.value); this.root.add(this.tilt);
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, glass = false) => { const m = new THREE.Mesh(g, glass ? this.glass : this.mat); m.castShadow = !glass; m.receiveShadow = !glass; if (glass) m.renderOrder = 3; p.add(m); return m; };
    add(this.tilt, s.body); if (s.glass.index!.count) add(this.tilt, s.glass, true);
    if (s.steer && s.built.steer) { this.bar = new THREE.Group(); this.bar.position.set(...s.built.steer.at); this.col.setFromUnitVectors(UP, new THREE.Vector3(...s.built.steer.axis)); this.bar.quaternion.copy(this.col); add(this.bar, s.steer); this.tilt.add(this.bar); }
    s.doors.forEach(([d, g], i) => { const o = s.built.doors![i], G = new THREE.Group(); G.position.set(...o.at); add(G, d); add(G, g, true); this.tilt.add(G); this.doors.push({ g: G, sign: o.sign }); });
    for (const d of s.decals) { if (!d.g.index!.count) continue; const size = rich ? 1024 : 512, m = new THREE.Mesh(d.g, picture(d.draw, size, this.pale)); m.receiveShadow = true; m.renderOrder = 1; (d.steer && this.bar ? this.bar : this.tilt).add(m); this.badges.push({ m, draw: d.draw, size }); }
    const bike = at.length === 2;
    at.forEach((p, i) => {
      const front = i < at.length / 2, hold = new THREE.Group(), spin = new THREE.Group(), m = add(spin, s.wheel[front ? 0 : 1]); if (!bike && p[0] < 0) m.rotation.y = Math.PI;
      if (bike && front && this.bar) { hold.position.set(p[0], p[1], p[2]).sub(this.bar.position).applyQuaternion(this.col.clone().invert()); hold.quaternion.copy(this.col).invert(); this.bar.add(hold); } else { hold.position.set(...p); this.tilt.add(hold); }
      hold.add(spin); this.wheels.push({ hold, spin, front, r: radius[front ? 0 : 1] });
    });
    this.root.name = 'vehicle';
  }
  /** `steer` is the angle of the front wheels, `dist` how far it rolled since last time. */
  pose(steer: number, dist: number, ratio: number) {
    this.roll += dist; const bike = this.wheels.length === 2;
    for (const w of this.wheels) { w.spin.rotation.x = -this.roll / w.r; if (w.front && !bike) w.hold.rotation.y = steer; }
    if (this.bar) this.bar.quaternion.copy(this.col).multiply(this.turnQ.setFromAxisAngle(UP, steer * ratio));
  }
  door(i: number, open: number) { const d = this.doors[i]; if (d) d.g.rotation.y = d.sign * open; }
  /** Colours of the body and its trim. Lettering changes over to its dark or light picture by itself. */
  paint(body: number, accent: number) {
    this.mat.look.paint.value.set(body); this.mat.look.accent.value.set(accent); const p = isPale(this.mat.look.paint.value); if (p === this.pale) return;
    for (const b of this.badges) { b.m.material = picture(b.draw, b.size, p); drop(b.draw, this.pale); } this.pale = p;
  }
  /** Light the lamps, each 0..1; what is left out stays as it was. Tail lamps brighten by themselves when braking. */
  lamps(o: { head?: number; brake?: number; reverse?: number; left?: number; right?: number }) {
    const { lamps: { value: v }, signal: { value: q } } = this.mat.look; if (o.head !== undefined) v.x = o.head; if (o.brake !== undefined) v.y = 0.35 + 0.65 * o.brake;
    if (o.left !== undefined) q.x = o.left; if (o.right !== undefined) q.y = o.right; if (o.reverse !== undefined) q.z = o.reverse;
  }
  dispose() { this.mat.dispose(); this.glass.dispose(); for (const b of this.badges) drop(b.draw, this.pale); this.badges = []; this.root.removeFromParent(); }
}
