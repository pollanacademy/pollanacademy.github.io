/** A person on screen: one skinned body, one skinned head of hair (one mesh for both far away), a helmet when riding. */
import * as THREE from 'three';
import { bottom, legs, surface, top } from './clothes.ts';
import { backpack, glasses, hat, mask, phone, scarf } from './extras.ts';
import { hair, helmet, tucked } from './hair.ts';
import { hands } from './hands.ts';
import { head, type Neck } from './head.ts';
import { Mover } from './motion.ts';
import { COUNT, shapeFor } from './rig.ts';
import { shoes } from './shoes.ts';
import { BOTTOMS, Pack, personMaterial, TOPS, Z, type Tones } from './skin.ts';
import type { Seat } from '../vehicles/types.ts';
import type { Emote, Look, Motion } from './types.ts';

import { DEFAULT_LOOK, PRINTS, stature } from './look.ts';
export { DEFAULT_LOOK, parseLook, randomLook } from './look.ts';

/** The town's benches, seen from the one who sits, for `seat.kind: 'bench'`: the root stands on the ground under the middle of the seat, and one comes from 0.8 m in front of it. */
export const BENCH: Seat = { hip: [0, 0.575, 0.075], hands: [[0.112, 0.668, -0.235], [-0.112, 0.668, -0.235]], feet: [[0.096, 0, -0.375], [-0.096, 0, -0.375]], lean: -0.17, door: [0, 0, -0.8] };

/** Joint matrices are worked out in motion.ts, so the scene graph never sees seventy bones. */
class Frame extends THREE.Skeleton {
  constructor() { super(Array.from({ length: COUNT }, () => new THREE.Bone()), Array.from({ length: COUNT }, () => new THREE.Matrix4())); this.computeBoneTexture(); }
  update() { this.boneTexture!.needsUpdate = true; }
}
interface Suit { body: THREE.BufferGeometry; hair: THREE.BufferGeometry | null; users: number }
/** People of the same shape share meshes; the last one to leave frees them. Pieces already sculpted are kept, so a new mix of clothes is quick. */
const made = new Map<string, Pack>(), suits = new Map<string, Suit>(), hats = new Map<string, THREE.BufferGeometry>();
const hooded = (l: Look) => l.top === 'hoodie' || l.top === 'sunjacket';
const keyOf = (l: Look, d: number, flat: boolean) => [flat, l.build, l.age === 'child', l.hair, l.top, l.bottom, l.shoes, l.hat ?? 'none', l.glasses ?? 'none', l.bag ?? 'none', l.neck ?? 'none', l.mask ?? 'none', d].join(), LOOSE = { bob: 1, long: 1, ponytail: 1, braid: 1 } as Partial<Record<Look['hair'], 1>>, NECK: Record<Look['top'], Neck> = { tee: 0, hoodie: 0, shirt: 1, linen: 1, polo: 1, jersey: 1, aodai: 2, baba: 1, dobo: 1, office: 1, star: 1, nguthan: 2, sunjacket: 0 };
/** `flat`: hair pressed down for a helmet, where hair and body are one mesh. */
function borrow(l: Look, d: number, flat: boolean): Suit {
  const key = keyOf(l, d, flat); let s = suits.get(key);
  if (!s) {
    const sh = shapeFor(l), of = (name: string, by: string, f: () => Pack) => { const k = [name, by, sh.id, d].join(); let p = made.get(k); if (!p) made.set(k, p = f()); return p; }, on = <T extends string>(x: T | undefined) => (x === 'none' ? undefined : x) as Exclude<T, 'none'> | undefined, H = on(l.hat), G = on(l.glasses), N = on(l.neck), rain = l.shoes === 'rainboots';
    const parts = [head(sh, d, NECK[l.top]), of('hands', '', () => hands(sh, d)), of('top', l.top + (l.bottom === 'skirt'), () => top(sh, l, d)), of('bottom', l.bottom + l.top + rain, () => bottom(sh, l, d)), of('legs', l.bottom + l.shoes, () => legs(sh, l, d)), of('shoes', l.shoes, () => shoes(sh, l, d))], hairs = [of('hair', l.hair + (flat ? 'cap' : H ?? '') + hooded(l), () => hair(sh, flat ? { ...l, hat: 'cap' } : l, d))], one = d < 0.35;
    if (G) parts.push(of('glasses', G, () => glasses(G, d, sh))); if (on(l.bag)) parts.push(of('bag', l.top, () => backpack(sh, surface.get(sh.id + l.top)!, d))); if (N) parts.push(of('neck', N + l.top, () => scarf(sh, surface.get(sh.id + l.top)!, N, d))); if (on(l.mask)) parts.push(of('mask', '', () => mask(sh, d))); if (H) hairs.push(of('hat', H, () => hat(H, d)));
    s = { body: Pack.join(one ? [...parts, ...hairs] : parts), hair: one ? null : Pack.join(hairs), users: 0 }; suits.set(key, s);
  }
  s.users++; return s;
}
function giveBack(key: string) { const s = suits.get(key); if (s && --s.users <= 0) { s.body.dispose(); s.hair?.dispose(); suits.delete(key); } }

/** Ways to stand about, see `Mover.manner`. */ const REST = { a: [0, 2, 0, 1, 3, 0, 1], b: [4, 0, 2, 4, 3, 0], old: [1, 1, 0, 4, 1], child: [0, 0, 4, 0, 1] };
const YEARS = { child: 0, teen: 0, adult: 0, mid: 0.45, old: 1 }, IRIS = [0x5a3520, 0x4a2a18, 0x3b2114, 0x6a4326];
/** What a face number does, see `Tones.face`; 0 is the plain one. Spread evenly, so that few are ordinary all over. */
function features(n: number, f: THREE.Vector4[]) { let s = n * 2654435761 % 2147483647 || 1; const r = () => { s = s * 48271 % 2147483647; const u = s / 1073741823.5 - 1; return n ? Math.sign(u) * Math.abs(u) ** 0.8 : 0; }; for (const v of f) v.set(r(), r(), r(), r()); }
let born = 0;
export class Human {
  /** Everything hangs in here: smaller for children. */ private fig = new THREE.Group(); private readonly step: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null };
  /** At the feet, facing -Z. When seated: at the origin of the vehicle, turned with it. */
  readonly root = new THREE.Group();
  /** Hang the box here (its middle) and the fishing rod here (held at the origin, pointing along -Z). */
  readonly parcelAt = new THREE.Object3D(); readonly rodAt = new THREE.Object3D(); /** Middle of a carrying pole on the right shoulder, for `hold: 'pole'`: draw the pole along z, not thicker than 4 cm, and its loads on it. */ readonly poleAt = new THREE.Object3D();
  /** Turn of the head in radians, positive to the left, about -1.1 to 1.1. Eased. */
  gaze = 0;
  /** How loud they speak right now, 0 to 1: opens the mouth, moves head and hand. */
  talk = 0; private open = 0;
  look: Look; readonly detail: number;
  private frame = new Frame(); private mat: THREE.MeshStandardMaterial & { tones: Tones }; private body: THREE.SkinnedMesh; private hair: THREE.SkinnedMesh; private hat: THREE.SkinnedMesh | null = null; private mover: Mover; private gadget: THREE.SkinnedMesh | null = null; private key = ''; private off = 0; private under = '';
  constructor(look: Look, detail: number) {
    this.detail = detail; this.look = look; this.mat = personMaterial(detail > 0.7); this.mover = new Mover(shapeFor(look), this.frame.boneMatrices!, born++);
    this.body = this.skinned(); this.hair = this.skinned(); this.root.add(this.fig); this.fig.add(this.parcelAt, this.rodAt, this.poleAt); this.root.name = 'person'; this.setLook(look);
  }
  private skinned(g = new THREE.BufferGeometry()) { const m = new THREE.SkinnedMesh(g, this.mat); m.bindMode = THREE.DetachedBindMode; m.bind(this.frame, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.9); this.fig.add(m); return m; }
  setLook(l: Look) {
    this.look = { ...l }; if (this.off & 1) l = { ...l, hat: 'none' }; if (this.off & 2) l = { ...l, bag: 'none' };
    const flat = !!(this.off & 4), key = keyOf(l, this.detail, flat); if (key !== this.key) { const s = borrow(l, this.detail, flat); if (this.key) giveBack(this.key); this.key = key; this.body.geometry = s.body; if (s.hair) this.hair.geometry = s.hair; this.hair.visible = !!s.hair; this.mover.fit(shapeFor(l)); } this.mover.bag = l.bag === 'backpack'; this.mover.gown = l.top === 'aodai' || l.top === 'nguthan'; this.mover.years = YEARS[l.age ?? 'adult']; this.mover.girth = l.girth ?? 0; { const n = l.face ?? 0, w = REST[l.age === 'old' ? 'old' : l.age === 'child' ? 'child' : l.build]; this.mover.manner = n ? w[n % w.length] : 0; } this.mover.headSize = l.age === 'child' ? 1.30 : l.age === 'teen' ? 1.04 : 1; this.mover.trunk = l.age === 'child' ? 1.09 : 1; this.mover.tall = l.hair === 'curly' ? 0.022 : l.hair === 'bun' ? 0.012 : 0;
    const p = this.mat.tones.pal.value, set = (z: number, c: number) => p[z].set(c);
    set(Z.skin, l.skin); set(Z.eye, IRIS[(l.face ?? 0) % IRIS.length]); set(Z.lash, l.hairColor); set(Z.hair, l.hairColor); set(Z.top, l.topColor); set(Z.rib, l.topColor); set(Z.trim, l.trim ?? DEFAULT_LOOK.trim); set(Z.hat, l.hatColor ?? DEFAULT_LOOK.hatColor); set(Z.leaf, l.hatColor ?? DEFAULT_LOOK.hatColor); set(Z.bag, l.bagColor ?? DEFAULT_LOOK.bagColor); set(Z.frame, l.glassesColor ?? DEFAULT_LOOK.glassesColor); set(Z.bottom, l.bottomColor); set(Z.shoe, l.shoeColor); set(Z.sole, 0xe9e5da); set(Z.lace, 0xf0eee6); set(Z.shell, l.hat === 'helmet' ? l.hatColor ?? DEFAULT_LOOK.hatColor : l.topColor); set(Z.scarf, l.neckColor ?? DEFAULT_LOOK.neckColor); set(Z.mask, l.maskColor ?? DEFAULT_LOOK.maskColor); set(Z.black, 0x18191b); set(Z.button, 0xd9d3c4); set(Z.strap, l.shoes === 'flipflops' || l.shoes === 'honeycomb' ? l.shoeColor : l.shoes === 'rainboots' ? 0x2a2b2a : 0x3a2a20); set(Z.white, 0xeeece6);
    const print = PRINTS[l.top === 'dobo' || l.top === 'sunjacket' ? l.topColor : l.bottom === 'bo' ? l.bottomColor : -1]; if (print) set(Z.trim, print[1]); if (l.top === 'star') set(Z.trim, 0xf6cf2a);
    const t = this.mat.tones; t.kind.value.set(TOPS.indexOf(l.top), BOTTOMS.indexOf(l.bottom), l.build === 'b' ? 1 : 0, print?.[0] ?? 0); t.body.value.set(YEARS[l.age ?? 'adult'], l.girth ?? 0, l.age === 'child' ? 1 : l.age === 'teen' ? 0.35 : 0, l.beard === 'moustache' ? 2 : l.beard === 'stubble' ? 1 : 0); features(l.face ?? 0, t.face.value);
  }
  /** The gesture going on, null once it is over or was cut short; then clear `Motion.emote`. */
  get emote(): Emote | null { return this.mover.emote; }
  get triangles() { return (this.body.geometry.index!.count + (this.hair.visible ? this.hair.geometry.index!.count : 0)) / 3; }
  update(dt: number, m: Motion) {
    // in the car hat and backpack come off; a helmet goes on in place of a hat, which matters where both are one mesh
    const car = m.seat?.kind === 'car' && m.seat.t > 0.3, flat = m.helmet && this.detail < 0.35, off = (car || flat ? 1 : 0) | (car ? 2 : 0) | (flat ? 4 : 0); if (off !== this.off) { this.off = off; if (this.detail < 0.35 || (this.look.hat ?? 'none') !== 'none' || (this.look.bag ?? 'none') !== 'none') this.setLook(this.look); }
    // a smaller body takes more steps for the same way; in a vehicle everyone fits the seat, on a bench short legs dangle
    let k = stature(this.look); if (m.seat && m.seat.kind !== 'bench') k += (1 - k) * Math.min(1, m.seat.t * 3); this.fig.scale.setScalar(k); this.fig.position.set(0, 0, 0); const s = this.step; Object.assign(s, m); s.speed = m.speed / k; s.side = m.side / k; if (m.air !== null) s.air = m.air / k; s.emote = m.emote; s.tall = m.tall;
    if (m.seat && k < 1) { const h = m.seat.seat.hip, d = m.seat.seat.door, q = m.seat.t; this.fig.position.set((d[0] + (h[0] - d[0]) * q) * (1 - k), h[1] * (1 - k) * q * q, (d[2] + (h[2] - d[2]) * q) * (1 - k)); }
    this.root.updateWorldMatrix(true, false); this.mover.gaze = this.gaze; this.mover.talk = this.talk; this.open += (this.talk - this.open) * (1 - Math.exp(-dt * 24)); this.mat.tones.talk.value = this.open; this.mover.grown = m.seat && m.seat.kind !== 'bench' ? Math.min(1, m.seat.t * 3) : 0; this.mover.update(dt, s, this.root.matrixWorld);
    this.parcelAt.position.copy(this.mover.parcel.pos); this.parcelAt.quaternion.copy(this.mover.parcel.rot); this.rodAt.position.copy(this.mover.rod.pos); this.rodAt.quaternion.copy(this.mover.rod.rot); this.poleAt.position.copy(this.mover.yoke.pos); this.poleAt.quaternion.copy(this.mover.yoke.rot);
    if (m.helmet) { const l = this.look, loose = LOOSE[l.hair] && this.detail >= 0.35, k = loose ? [this.detail, l.build, l.age === 'child', l.hair, hooded(l)].join() : '' + this.detail; if (k !== this.under) { let g = hats.get(k); if (!g) { g = Pack.join([helmet(this.detail), tucked(this.detail), ...(loose ? [hair(shapeFor(l), l, this.detail, true)] : [])]); hats.set(k, g); } if (this.hat) this.hat.geometry = g; else this.hat = this.skinned(g); this.under = k; } }
    const call = this.mover.phone > 0.3; if (call && !this.gadget) { const k = 'phone' + shapeFor(this.look).id; let g = hats.get(k); if (!g) hats.set(k, g = Pack.join([phone(shapeFor(this.look))])); this.gadget = this.skinned(g); } if (this.gadget) this.gadget.visible = call;
    if (this.hat) this.hat.visible = m.helmet; this.hair.visible = !m.helmet && this.detail >= 0.35;
  }
  dispose() { giveBack(this.key); this.key = ''; this.mat.dispose(); this.frame.dispose(); this.root.removeFromParent(); }
}
