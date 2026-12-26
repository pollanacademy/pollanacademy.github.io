/** The vehicles of the traffic police: patrol motorbike, patrol car and the lorry that takes motorbikes away. They are never for sale; whoever drives them asks here. */
import * as THREE from 'three';
import { geometry, Model, patches, release, shape, type Shape, WIDE } from '../../vehicles/model.ts';
import type { Build, Seat } from '../../vehicles/types.ts';
import { drawBike, drawCar, drawTruck } from './art.ts';
import { BIKE, POLE } from './bike.ts';
import { CAR, CAR_BAR } from './car.ts';
import { barLamps, poleLamps } from './gear.ts';
import { type Flash, foilTexture, Lite, type Pieces, pieces } from './lite.ts';
import { BED, cargo, TRUCK, TRUCK_BAR, TRUCK_SEATS } from './truck.ts';

export { BED } from './truck.ts';
export { barrier, cone, sign } from './gear.ts';
export type Kind = 'bike' | 'car' | 'truck';
export const PATROL: Record<Kind, Build> = { bike: BIKE, car: CAR, truck: TRUCK };
/** White lacquer and the blue of the foil. */
export const PAINT = { body: 0xf4f5f2, accent: 0x1d4fa8 };
/** Half the width without mirrors, how far it reaches from its middle at most and to the front, and the height with the lamps, in metres. */
export const SIZE: Record<Kind, { half: number; long: number; nose: number; high: number }> = { bike: { half: .45, long: 1.13, nose: .80, high: 1.62 }, car: { half: .98, long: 2.64, nose: 2.41, high: 1.96 }, truck: { half: .96, long: 2.60, nose: 2.60, high: 2.36 } };
/** The two halves of the lamps, red and blue, in the frame of the body. */
export const lampsOf = (kind: Kind, detail: number): [THREE.BufferGeometry, THREE.BufferGeometry] => (kind === 'bike' ? poleLamps(POLE.at, POLE.h, detail) : barLamps(kind === 'car' ? CAR_BAR : TRUCK_BAR, detail));
/** Everybody's places: the driver, beside them, and the bench behind. On the bike the one behind the rider. */
export function seatsOf(kind: Kind): Seat[] {
  const b = PATROL[kind], s = b.seat; if (kind === 'bike') return [s, { ...s, ...b.pillion }]; if (kind === 'truck') return TRUCK_SEATS; const [x, y, z] = s.hip, sit = (px: number, py: number, pz: number): Seat => ({ hip: [px, py, pz], hands: [[px + .13, py + .10, pz - .30], [px - .13, py + .10, pz - .30]], feet: [[px + .10, py - .34, pz - .56], [px - .10, py - .34, pz - .56]], lean: s.lean, door: [Math.sign(px) * Math.abs(s.door[0]), 0, pz + .1] });
  return [s, sit(-x, y, z), sit(-x, y + .03, z + .84), sit(x, y + .03, z + .84)];
}
/** The things in the bed, for tests and pictures. */
export const cargoOf = (detail: number) => { const c = cargo(detail); return [c.k, c.face]; };
const RED = 0, OFF = [0x8f1014, 0x12307c], LIT: [number, number, number][] = [[2.6, .02, .015], [.03, .22, 4.2]], REST: [number, number, number][] = [[.05, .004, .004], [.004, .012, .06]];
/** How finely the light version is made, and from how many metres on it takes over from the fine one and then from the plain one. */
const FAIR = .5, NEAR = 15, FAR = 48;
interface Set { shape?: Shape; lamps?: [THREE.BufferGeometry, THREE.BufferGeometry]; lite: Pieces; picture: THREE.Texture }
interface Load { ends: number[]; g: THREE.BufferGeometry }
let disc: THREE.CanvasTexture | undefined;
const glow = () => { if (!disc) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [t, a] of [[0, 1], [.18, .55], [.45, .16], [1, 0]]) q.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); disc = new THREE.CanvasTexture(c); } return disc; };
const DRAW = { bike: drawBike, car: drawCar, truck: drawTruck };

/** Everything the vehicles of the police share. `rich` is the look of computers: a fine model close by, the light one from a few steps away. Elsewhere there is only the light one, `detail` finely made. */
export class Garage {
  readonly rich: boolean; private sets: Partial<Record<Kind, Set>> = {}; private detail: number; private load?: Load; /** the same things as the light version has them, finely made */ private fineLoad?: Load; /** which lens is burning now, red 0 or blue 1, or -1 */ now = -1;
  /** The lenses of the fine model: at rest, and while they flash. */
  readonly off = OFF.map(color => new THREE.MeshStandardMaterial({ color, roughness: .16, envMapIntensity: 1.2 })); readonly on = REST.map(c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })); readonly flashes: Flash = { value: REST.map(c => new THREE.Vector3(...c)) };
  /** Halo round a burning lamp and the light it throws on the road: pictures, not lights. */
  readonly halo = REST.map(() => new THREE.SpriteMaterial({ map: glow(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); readonly pool = REST.map(() => new THREE.MeshBasicMaterial({ map: glow(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 })); readonly flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  constructor(rich: boolean, detail = rich ? 1 : .45) { this.rich = rich; this.detail = detail; }
  private set(kind: Kind): Set {
    const old = this.sets[kind]; if (old) return old; const b = PATROL[kind], fair = Math.min(FAIR, this.detail), s = shape(b.make(fair)), l = lampsOf(kind, fair); const things = (d: number): Load => { const c = cargo(d); return { ends: c.ends, g: geometry(c.k) }; }; if (kind === 'truck') { this.load = things(fair); if (this.rich) this.fineLoad = things(this.detail); }
    const lite = pieces(s, b, l, OFF, kind === 'truck' ? this.load!.g : undefined); release(s); for (const g of l) g.dispose(); return (this.sets[kind] = { lite, picture: foilTexture(DRAW[kind], this.rich ? 1024 : 512), ...(this.rich ? { shape: shape(b.make(this.detail)), lamps: lampsOf(kind, this.detail) } : {}) });
  }
  make(kind: Kind): Patrol { const s = this.set(kind), b = PATROL[kind], lite = new Lite(s.lite, b, s.picture, this.flashes, this.rich, FAR), m = s.shape && new Model(s.shape, b.wheels, b.radius, this.rich); return new Patrol(kind, b, s.lite, lite, this, kind === 'truck' ? this.load : undefined, m, s.shape, s.lamps, this.fineLoad); }
  /** Let the lamps flash: red twice, blue twice. `t` in seconds, `dark` 0 by day to 1 at night. */
  flash(t: number, dark = 0) { const p = (t * 1.7) % 1; this.now = -1; for (const i of [0, 1]) { const q = (p + i * .5) % 1, lit = q < .10 || (q > .17 && q < .31), c = lit ? LIT[i] : REST[i]; if (lit) this.now = i; this.on[i].color.setRGB(...c); this.flashes.value[i].set(...c); const e = i === RED ? [1, .09, .05] : [.06, .22, 1], h = .35 + .65 * dark, g = .03 + .5 * dark; this.halo[i].color.setRGB(e[0] * h, e[1] * h, e[2] * h); this.pool[i].color.setRGB(e[0] * g, e[1] * g, e[2] * g); } }
  dispose() { for (const s of Object.values(this.sets)) { if (s.shape) release(s.shape); for (const g of [...s.lamps ?? [], s.lite.body, s.lite.glass, s.lite.foil, s.lite.far]) g.dispose(); s.picture.dispose(); } this.load?.g.dispose(); this.fineLoad?.g.dispose(); this.flat.dispose(); for (const m of [...this.off, ...this.on, ...this.halo, ...this.pool]) m.dispose(); this.sets = {}; }
}
/** One vehicle on the road. */
export class Patrol {
  readonly kind: Kind; readonly build: Build; readonly s: { built: Shape['built'] }; readonly seats: Seat[]; readonly size: (typeof SIZE)[Kind]; /** where motorbikes stand in the bed, four at most */ readonly load = BED.load;
  /** `root` stands on the road, `tilt` leans and carries whoever sits in it. */ readonly model: { root: THREE.Group; tilt: THREE.Group };
  private home: Garage; private fine?: Model; private lite: Lite; private lamps: THREE.Mesh[] = []; private halo?: THREE.Sprite; private pool?: THREE.Mesh; private lens: Pieces['lens']; private lit = false; private lean = 0; private dark?: ReturnType<typeof patches>; private bed: [number, number, boolean] = [6, 2, true]; private packs: { geo: THREE.BufferGeometry; all: ArrayLike<number>; /** how much of the index is the vehicle itself */ own: number; ends: number[] }[] = [];
  constructor(kind: Kind, build: Build, p: Pieces, lite: Lite, home: Garage, load?: Load, fine?: Model, s?: Shape, lamps?: readonly THREE.BufferGeometry[], fineLoad?: Load) {
    this.kind = kind; this.build = build; this.s = s ?? { built: p.rest }; this.home = home; this.seats = seatsOf(kind); this.size = SIZE[kind]; this.lite = lite; this.fine = fine; this.lens = p.lens; lite.paint(PAINT.body, PAINT.accent);
    if (fine && lamps) {
      fine.paint(PAINT.body, PAINT.accent); fine.root.traverse(o => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.map && m.transparent && 'roughness' in m) { m.roughness = .7; m.metalness = 0; } }); const near = new THREE.Group(), lod = new THREE.LOD(); near.add(...fine.tilt.children); this.lamps = lamps.map((g, i) => { const m = new THREE.Mesh(g, home.off[i]); near.add(m); return m; }); if (load && fineLoad) { const m = new THREE.Mesh(this.own(fineLoad.g, 0, fineLoad.ends), fine.mat); m.castShadow = m.receiveShadow = true; near.add(m); }
      lod.addLevel(near, 0).addLevel(lite.group, NEAR); lod.name = 'near or far'; fine.tilt.add(lod); this.model = fine;
    } else { const root = new THREE.Group(), tilt = new THREE.Group(); this.dark = patches(build.wheels); root.add(tilt, this.dark); tilt.add(lite.group); this.model = { root, tilt }; }
    if (load) { lite.body.geometry = this.own(lite.body.geometry, p.end, load.ends); this.pack(); }
  }
  /** The same corners with an index of our own. */
  private own(from: THREE.BufferGeometry, own: number, ends: number[]) { const geo = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(from.attributes)) geo.setAttribute(n, a); if (!from.boundingSphere) from.computeBoundingSphere(); geo.boundingSphere = from.boundingSphere; this.packs.push({ geo, all: from.index!.array, own, ends }); return geo; }
  /** Draw only what is left in the bed. */
  private pack() {
    const [c, b, sign] = this.bed, keep = [...Array.from({ length: c }, (_, i) => i), ...Array.from({ length: b }, (_, i) => 6 + i), ...(sign ? [8] : [])];
    for (const { geo, all, own, ends } of this.packs) { const ix: number[] = Array.from({ length: own }, (_, i) => all[i]); for (const i of keep) for (let j = i ? ends[i - 1] : 0; j < ends[i]; j++) ix.push(all[own + j]); geo.index = null; geo.setIndex(ix); }
  }
  /** What is left in the bed of the lorry: cones 0 to 6, folded barriers 0 to 2, the folding sign. */
  cones(n: number) { this.set(0, Math.max(0, Math.min(6, n))); }
  bars(n: number) { this.set(1, Math.max(0, Math.min(2, n))); }
  sign(on: boolean) { this.set(2, on); }
  private set(i: 0 | 1 | 2, to: number | boolean) { if (!this.packs.length || this.bed[i] === to) return; (this.bed as (number | boolean)[])[i] = to; this.pack(); }
  /** The tailgate, 0 shut to 1 flat. It drives shut; bikes are rolled on with it down. */
  gate(open: number) { if (this.kind !== 'truck') return; this.fine?.door(2, open * WIDE); this.lite.gate(open); }
  /** A door in front, 0 right, 1 left, up to `WIDE`. Only the fine model has doors that open. */
  door(i: 0 | 1, open: number) { if (this.kind !== 'bike') this.fine?.door(i, open); }
  siren(on: boolean) { if (on === this.lit) return; this.lit = on; this.lite.siren(on); this.lamps.forEach((m, i) => { m.material = on ? this.home.on[i] : this.home.off[i]; }); if (!on) { if (this.halo) this.halo.visible = false; if (this.pool) this.pool.visible = false; } }
  /** One halo and one pool of light for both lenses: they never burn at once. */
  private shine() {
    const i = this.home.now, bike = this.kind === 'bike'; if (!this.halo) { this.halo = new THREE.Sprite(this.home.halo[0]); this.halo.scale.setScalar(bike ? .9 : 1.7); this.model.tilt.add(this.halo); if (this.home.rich) { this.pool = new THREE.Mesh(this.home.flat, this.home.pool[0]); this.pool.scale.setScalar(bike ? 5 : 9); this.pool.renderOrder = 2; this.model.root.add(this.pool); } }
    this.halo.visible = i >= 0; if (this.pool) this.pool.visible = i >= 0; if (i < 0) return; const c = this.lens[i]; this.halo.material = this.home.halo[i]; this.halo.position.copy(c); if (this.pool) { this.pool.material = this.home.pool[i]; this.pool.position.set(c.x * 3, .02, c.z + (bike ? .3 : 0)); }
  }
  /** Put it somewhere. `d` is how it drives, null while it stands parked: a bike is then let down on its stand. */
  draw(x: number, y: number, z: number, yaw: number, dt: number, d: { v: number; steer: number; rolled: number; braking: boolean } | null) {
    const { root, tilt } = this.model, m = this.fine, bike = this.kind === 'bike'; root.visible = true; root.position.set(x, y, z); root.rotation.y = yaw; const lean = !bike ? 0 : d ? Math.max(-.5, Math.min(.5, Math.atan((d.v * d.v * Math.tan(d.steer)) / 1.43 / 9.81))) : .13;
    this.lean += (lean - this.lean) * (dt ? 1 - Math.exp(-dt * 7) : 1); tilt.rotation.set(0, 0, this.lean, 'YXZ'); const steer = d?.steer ?? (bike ? .35 : 0), rolled = d?.rolled ?? 0, q = this.build.ratio, head = d ? 1 : 0, brake = d?.braking ? 1 : 0;
    if (m) { if (bike) m.stand(d ? 0 : 1); m.pose(steer, rolled, q, d?.v ?? 0); m.lamps({ head, brake }); } else if (this.dark) { const f = Math.min(1, Math.max(0, (8 - Math.abs(d?.v ?? 0)) / 5)); this.dark.visible = f > .02; this.dark.material.opacity = .8 * f; }
    this.lite.stand(d ? 0 : 1); this.lite.pose(steer, rolled, q); this.lite.lamps(head, brake); if (this.lit) this.shine();
  }
  hide() { this.model.root.visible = false; }
  dispose() { this.fine?.dispose(); this.lite.dispose(); for (const { geo } of this.packs) geo.dispose(); this.dark?.geometry.dispose(); this.dark?.material.dispose(); this.model.root.removeFromParent(); }
}
export const patrolBike = (g: Garage) => g.make('bike'), patrolCar = (g: Garage) => g.make('car'), patrolTruck = (g: Garage) => g.make('truck');
