/** The vehicles of the police. Plain white stand-ins from models of the game, until those of src/police/vehicles take their place here. */
import * as THREE from 'three';
import { BUILD } from '../vehicles/catalog.ts';
import { Model, release, shape, type Shape } from '../vehicles/model.ts';
import type { Build } from '../vehicles/types.ts';

export type Kind = 'bike' | 'car' | 'truck';
const FROM = { bike: BUILD.sh160i!, car: BUILD.vios!, truck: BUILD.vios! };
export const SIZE: Record<Kind, { half: number; nose: number }> = { bike: { half: 0.4, nose: 1 }, car: { half: 0.95, nose: 2.2 }, truck: { half: 0.95, nose: 2.2 } };
const box = (x: number, y: number, z: number, w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
/** The two halves of the blue lamp, which flash in turn. */
function lamps(k: Kind, s: Shape): [THREE.BufferGeometry, THREE.BufferGeometry] {
  if (k === 'bike') { const [, y, z] = FROM.bike.seat.hip; return [box(-0.06, y + 0.22, z + 0.62, 0.1, 0.08, 0.08), box(0.06, y + 0.22, z + 0.62, 0.1, 0.08, 0.08)]; }
  s.body.computeBoundingBox(); const y = s.body.boundingBox!.max.y + 0.05; return [box(-0.29, y, 0.1, 0.52, 0.1, 0.2), box(0.29, y, 0.1, 0.52, 0.1, 0.2)];
}
/** What all of them share. */
export class Garage {
  private made = new Map<Kind, { b: Build; s: Shape; l: [THREE.BufferGeometry, THREE.BufferGeometry] }>(); private rich: boolean;
  readonly blue = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: 0x16337a })) as [THREE.MeshBasicMaterial, THREE.MeshBasicMaterial]; readonly dark = new THREE.MeshStandardMaterial({ color: 0x1b3f9a, roughness: 0.25 });
  constructor(rich: boolean) { this.rich = rich; }
  make(kind: Kind): Patrol {
    let m = this.made.get(kind); if (!m) { const b = FROM[kind], same = kind === 'truck' && FROM.truck === FROM.car ? this.made.get('car') : null, s = same?.s ?? shape(b.make(this.rich ? 1 : 0.5)); this.made.set(kind, m = { b, s, l: lamps(kind, s) }); }
    const o = new Model(m.s, m.b.wheels, m.b.radius, this.rich), l = m.l.map(g => new THREE.Mesh(g, this.dark)); o.paint(0xf4f5f2, 0x1d4fa8); o.tilt.add(...l); return new Patrol(o, m.b, m.s, l, this, kind);
  }
  flash(t: number) { const p = (t * 2.2) % 1; for (const e of [0, 1]) { const q = (p + e * 0.5) % 1, on = q < 0.09 || (q > 0.16 && q < 0.26); this.blue[e].color.setRGB(on ? 0.6 : 0.01, on ? 1.5 : 0.03, on ? 6 : 0.16); } }
  dispose() { for (const s of new Set([...this.made.values()].map(m => m.s))) release(s); for (const m of this.made.values()) for (const g of m.l) g.dispose(); for (const m of [...this.blue, this.dark]) m.dispose(); }
}
export class Patrol {
  readonly model: Model; readonly build: Build; readonly s: Shape; readonly kind: Kind; private lamps: THREE.Mesh[]; private home: Garage; private lit = false; private lean = 0;
  constructor(model: Model, build: Build, s: Shape, lamps: THREE.Mesh[], home: Garage, kind: Kind) { this.model = model; this.build = build; this.s = s; this.lamps = lamps; this.home = home; this.kind = kind; }
  siren(on: boolean) { if (on === this.lit) return; this.lit = on; this.lamps.forEach((m, i) => { m.material = on ? this.home.blue[i] : this.home.dark; }); }
  /** Without `d` it is parked, a bike on its stand. */
  draw(x: number, y: number, z: number, yaw: number, dt: number, d: { v: number; steer: number; rolled: number; braking: boolean } | null) {
    const m = this.model, bike = this.kind === 'bike', lean = !bike ? 0 : d ? Math.max(-0.5, Math.min(0.5, Math.atan((d.v * d.v * Math.tan(d.steer)) / 1.35 / 9.81))) : 0.14; m.root.visible = true; m.root.position.set(x, y, z); m.root.rotation.y = yaw; this.lean += (lean - this.lean) * (dt ? 1 - Math.exp(-dt * 7) : 1); m.tilt.rotation.set(0, 0, this.lean, 'YXZ');
    if (bike) m.stand(d ? 0 : 1); m.pose(d?.steer ?? (bike ? 0.35 : 0), d?.rolled ?? 0, this.build.ratio, d?.v ?? 0); m.lamps({ head: d ? 1 : 0, brake: d?.braking ? 1 : 0 });
  }
  hide() { this.model.root.visible = false; }
}
