/** A person on screen: one skinned body, one skinned head of hair (one mesh for both far away), a helmet when riding. */
import * as THREE from 'three';
import { bottom, legs, surface, top } from './clothes.ts';
import { backpack, glasses, hat, phone } from './extras.ts';
import { hair, helmet, tucked } from './hair.ts';
import { hands } from './hands.ts';
import { head, type Neck } from './head.ts';
import { Mover } from './motion.ts';
import { COUNT, shapeOf } from './rig.ts';
import { shoes } from './shoes.ts';
import { BOTTOMS, Pack, personMaterial, TOPS, Z, type Tones } from './skin.ts';
import type { Seat } from '../vehicles/types.ts';
import type { Emote, Look, Motion } from './types.ts';

import { DEFAULT_LOOK } from './look.ts';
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
const keyOf = (l: Look, d: number, flat: boolean) => [flat, l.build, l.hair, l.top, l.bottom, l.shoes, l.hat ?? 'none', l.glasses ?? 'none', l.bag ?? 'none', d].join(), LOOSE = { bob: 1, long: 1, ponytail: 1, braid: 1 } as Partial<Record<Look['hair'], 1>>, NECK: Record<Look['top'], Neck> = { tee: 0, hoodie: 0, shirt: 1, linen: 1, polo: 1, jersey: 1, aodai: 2 };
/** `flat`: hair pressed down for a helmet, where hair and body are one mesh. */
function borrow(l: Look, d: number, flat: boolean): Suit {
  const key = keyOf(l, d, flat); let s = suits.get(key);
  if (!s) {
    const sh = shapeOf(l.build), of = (name: string, by: string, f: () => Pack) => { const k = [name, by, l.build, d].join(); let p = made.get(k); if (!p) made.set(k, p = f()); return p; }, on = <T extends string>(x: T | undefined) => (x === 'none' ? undefined : x) as Exclude<T, 'none'> | undefined, H = on(l.hat), G = on(l.glasses);
    const parts = [head(sh, d, NECK[l.top]), of('hands', '', () => hands(sh, d)), of('top', l.top + (l.bottom === 'skirt'), () => top(sh, l, d)), of('bottom', l.bottom + l.top, () => bottom(sh, l, d)), of('legs', l.bottom + l.shoes, () => legs(sh, l, d)), of('shoes', l.shoes, () => shoes(sh, l, d))], hairs = [of('hair', l.hair + (flat ? 'cap' : H ?? '') + (l.top === 'hoodie'), () => hair(sh, flat ? { ...l, hat: 'cap' } : l, d))], one = d < 0.35;
    if (G) parts.push(of('glasses', G, () => glasses(G, d, sh))); if (on(l.bag)) parts.push(of('bag', l.top, () => backpack(sh, surface.get(l.build + l.top)!, d))); if (H) hairs.push(of('hat', H, () => hat(H, d)));
    s = { body: Pack.join(one ? [...parts, ...hairs] : parts), hair: one ? null : Pack.join(hairs), users: 0 }; suits.set(key, s);
  }
  s.users++; return s;
}
function giveBack(key: string) { const s = suits.get(key); if (s && --s.users <= 0) { s.body.dispose(); s.hair?.dispose(); suits.delete(key); } }

let born = 0;
export class Human {
  /** At the feet, facing -Z. When seated: at the origin of the vehicle, turned with it. */
  readonly root = new THREE.Group();
  /** Hang the box here (its middle) and the fishing rod here (held at the origin, pointing along -Z). */
  readonly parcelAt = new THREE.Object3D(); readonly rodAt = new THREE.Object3D();
  /** Turn of the head in radians, positive to the left, about -1.1 to 1.1. Eased. */
  gaze = 0;
  look: Look; readonly detail: number;
  private frame = new Frame(); private mat: THREE.MeshStandardMaterial & { tones: Tones }; private body: THREE.SkinnedMesh; private hair: THREE.SkinnedMesh; private hat: THREE.SkinnedMesh | null = null; private mover: Mover; private gadget: THREE.SkinnedMesh | null = null; private key = ''; private off = 0; private under = '';
  constructor(look: Look, detail: number) {
    this.detail = detail; this.look = look; this.mat = personMaterial(detail > 0.7); this.mover = new Mover(shapeOf(look.build), this.frame.boneMatrices!, born++);
    this.body = this.skinned(); this.hair = this.skinned(); this.root.add(this.parcelAt, this.rodAt); this.root.name = 'person'; this.setLook(look);
  }
  private skinned(g = new THREE.BufferGeometry()) { const m = new THREE.SkinnedMesh(g, this.mat); m.bindMode = THREE.DetachedBindMode; m.bind(this.frame, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.9); this.root.add(m); return m; }
  setLook(l: Look) {
    this.look = { ...l }; if (this.off & 1) l = { ...l, hat: 'none' }; if (this.off & 2) l = { ...l, bag: 'none' };
    const flat = !!(this.off & 4), key = keyOf(l, this.detail, flat); if (key !== this.key) { const s = borrow(l, this.detail, flat); if (this.key) giveBack(this.key); this.key = key; this.body.geometry = s.body; if (s.hair) this.hair.geometry = s.hair; this.hair.visible = !!s.hair; this.mover.fit(shapeOf(l.build)); } this.mover.bag = l.bag === 'backpack'; this.mover.gown = l.top === 'aodai'; this.mover.tall = l.hair === 'curly' ? 0.022 : l.hair === 'bun' ? 0.012 : 0;
    const p = this.mat.tones.pal.value, set = (z: number, c: number) => p[z].set(c);
    set(Z.skin, l.skin); set(Z.eye, 0x5a3520); set(Z.lash, l.hairColor); set(Z.hair, l.hairColor); set(Z.top, l.topColor); set(Z.rib, l.topColor); set(Z.trim, l.trim ?? DEFAULT_LOOK.trim); set(Z.hat, l.hatColor ?? DEFAULT_LOOK.hatColor); set(Z.leaf, l.hatColor ?? DEFAULT_LOOK.hatColor); set(Z.bag, l.bagColor ?? DEFAULT_LOOK.bagColor); set(Z.frame, l.glassesColor ?? DEFAULT_LOOK.glassesColor); set(Z.bottom, l.bottomColor); set(Z.shoe, l.shoeColor); set(Z.sole, 0xe9e5da); set(Z.lace, 0xf0eee6); set(Z.shell, l.topColor); set(Z.black, 0x18191b); set(Z.button, 0xd9d3c4); set(Z.strap, 0x3a2a20); set(Z.white, 0xeeece6);
    this.mat.tones.kind.value.set(TOPS.indexOf(l.top), BOTTOMS.indexOf(l.bottom), l.build === 'b' ? 1 : 0);
  }
  /** The gesture going on, null once it is over or was cut short; then clear `Motion.emote`. */
  get emote(): Emote | null { return this.mover.emote; }
  get triangles() { return (this.body.geometry.index!.count + (this.hair.visible ? this.hair.geometry.index!.count : 0)) / 3; }
  update(dt: number, m: Motion) {
    // in the car hat and backpack come off; a helmet goes on in place of a hat, which matters where both are one mesh
    const car = m.seat?.kind === 'car' && m.seat.t > 0.3, flat = m.helmet && this.detail < 0.35, off = (car || flat ? 1 : 0) | (car ? 2 : 0) | (flat ? 4 : 0); if (off !== this.off) { this.off = off; if (this.detail < 0.35 || (this.look.hat ?? 'none') !== 'none' || (this.look.bag ?? 'none') !== 'none') this.setLook(this.look); }
    this.root.updateWorldMatrix(true, false); this.mover.gaze = this.gaze; this.mover.update(dt, m, this.root.matrixWorld);
    this.parcelAt.position.copy(this.mover.parcel.pos); this.parcelAt.quaternion.copy(this.mover.parcel.rot); this.rodAt.position.copy(this.mover.rod.pos); this.rodAt.quaternion.copy(this.mover.rod.rot);
    if (m.helmet) { const l = this.look, loose = LOOSE[l.hair] && this.detail >= 0.35, k = loose ? [this.detail, l.build, l.hair, l.top === 'hoodie'].join() : '' + this.detail; if (k !== this.under) { let g = hats.get(k); if (!g) { g = Pack.join([helmet(this.detail), tucked(this.detail), ...(loose ? [hair(shapeOf(l.build), l, this.detail, true)] : [])]); hats.set(k, g); } if (this.hat) this.hat.geometry = g; else this.hat = this.skinned(g); this.under = k; } }
    const call = this.mover.phone > 0.3; if (call && !this.gadget) { const k = 'phone' + this.look.build; let g = hats.get(k); if (!g) hats.set(k, g = Pack.join([phone(shapeOf(this.look.build))])); this.gadget = this.skinned(g); } if (this.gadget) this.gadget.visible = call;
    if (this.hat) this.hat.visible = m.helmet; this.hair.visible = !m.helmet && this.detail >= 0.35;
  }
  dispose() { giveBack(this.key); this.key = ''; this.mat.dispose(); this.frame.dispose(); this.root.removeFromParent(); }
}
