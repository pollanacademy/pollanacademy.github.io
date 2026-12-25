/** A person on screen: one skinned body, one skinned head of hair (one mesh for both far away), a helmet when riding. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import { bottom, legs, top } from './clothes.ts';
import { hair, helmet, tucked } from './hair.ts';
import { hands } from './hands.ts';
import { head } from './head.ts';
import { Mover } from './motion.ts';
import { COUNT, shapeOf } from './rig.ts';
import { shoes } from './shoes.ts';
import { Pack, personMaterial, Z, type Tones } from './skin.ts';
import type { Look, Motion } from './types.ts';

export const DEFAULT_LOOK: Look = { build: 'a', skin: 0xd9a47c, hair: 'short', hairColor: 0x1d1613, top: 'tee', topColor: 0xe9e4d8, bottom: 'jeans', bottomColor: 0x42464e, shoes: 'sneakers', shoeColor: 0xf1efe9 };
/** The same seed always gives the same person. */
export function randomLook(seed: number): Look {
  const r = rng(seed * 7 + 11), of = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length) % l.length], build = of(['a', 'b'] as const), b = build === 'b', bottomKind = of(b ? ['jeans', 'jeans', 'shorts', 'skirt', 'skirt'] as const : ['jeans', 'jeans', 'shorts'] as const);
  return {
    build, skin: of([0xe8bd98, 0xdcab82, 0xd9a47c, 0xc98f66, 0xb67c55, 0x8f5d3f]), hair: of(b ? ['long', 'long', 'bob', 'bun', 'curly'] as const : ['short', 'short', 'short', 'curly'] as const), hairColor: of([0x15110f, 0x1d1613, 0x1d1613, 0x2b1d15, 0x3d281a, 0x8d8983]),
    top: of(['tee', 'tee', 'shirt', 'shirt', 'hoodie'] as const), topColor: of([0xe9e4d8, 0xc8473a, 0x3d6f8f, 0xd8a63f, 0x5f8a68, 0x2f3540, 0xc98a94, 0xb9cbd6, 0x7a5a86]),
    bottom: bottomKind, bottomColor: bottomKind === 'jeans' ? of([0x42464e, 0x2b313d, 0x66717e, 0x26282c]) : of([0xb89a70, 0x2f3b33, 0x34405a, 0x6e4638, 0x3b3a3d]), shoes: of(['sneakers', 'sneakers', 'sandals'] as const), shoeColor: of([0xf1efe9, 0x2b2d31, 0x8f4a38, 0x4a5f78, 0x6a4a33]),
  };
}

/** Joint matrices are worked out in motion.ts, so the scene graph never sees seventy bones. */
class Frame extends THREE.Skeleton {
  constructor() { super(Array.from({ length: COUNT }, () => new THREE.Bone()), Array.from({ length: COUNT }, () => new THREE.Matrix4())); this.computeBoneTexture(); }
  update() { this.boneTexture!.needsUpdate = true; }
}
interface Suit { body: THREE.BufferGeometry; hair: THREE.BufferGeometry | null; users: number }
/** People of the same shape share meshes; the last one to leave frees them. Pieces already sculpted are kept, so a new mix of clothes is quick. */
const made = new Map<string, Pack>(), suits = new Map<string, Suit>(), hats = new Map<number, THREE.BufferGeometry>();
const keyOf = (l: Look, d: number) => [l.build, l.hair, l.top, l.bottom, l.shoes, d].join();
function borrow(l: Look, d: number): Suit {
  const key = keyOf(l, d); let s = suits.get(key);
  if (!s) { const sh = shapeOf(l.build), of = (name: string, by: string, f: () => Pack) => { const k = [name, by, l.build, d].join(); let p = made.get(k); if (!p) made.set(k, p = f()); return p; }, h = of('hair', l.hair, () => hair(sh, l, d)), parts = [head(sh, d, l.top === 'shirt'), of('hands', '', () => hands(sh, d)), of('top', l.top + (l.bottom === 'skirt'), () => top(sh, l, d)), of('bottom', l.bottom + l.top, () => bottom(sh, l, d)), of('legs', l.bottom + l.shoes, () => legs(sh, l, d)), of('shoes', l.shoes, () => shoes(sh, l, d))], one = d < 0.35; s = { body: Pack.join(one ? [...parts, h] : parts), hair: one ? null : Pack.join([h]), users: 0 }; suits.set(key, s); }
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
  private frame = new Frame(); private mat: THREE.MeshStandardMaterial & { tones: Tones }; private body: THREE.SkinnedMesh; private hair: THREE.SkinnedMesh; private hat: THREE.SkinnedMesh | null = null; private mover: Mover; private key = '';
  constructor(look: Look, detail: number) {
    this.detail = detail; this.look = look; this.mat = personMaterial(detail > 0.7); this.mover = new Mover(shapeOf(look.build), this.frame.boneMatrices!, born++);
    this.body = this.skinned(); this.hair = this.skinned(); this.root.add(this.parcelAt, this.rodAt); this.root.name = 'person'; this.setLook(look);
  }
  private skinned(g = new THREE.BufferGeometry()) { const m = new THREE.SkinnedMesh(g, this.mat); m.bindMode = THREE.DetachedBindMode; m.bind(this.frame, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.9); this.root.add(m); return m; }
  setLook(l: Look) {
    const key = keyOf(l, this.detail); if (key !== this.key) { const s = borrow(l, this.detail); if (this.key) giveBack(this.key); this.key = key; this.body.geometry = s.body; if (s.hair) this.hair.geometry = s.hair; this.hair.visible = !!s.hair; this.mover.fit(shapeOf(l.build)); }
    this.look = { ...l }; const p = this.mat.tones.pal.value, set = (z: number, c: number) => p[z].set(c);
    set(Z.skin, l.skin); set(Z.eye, 0x5a3520); set(Z.lash, l.hairColor); set(Z.hair, l.hairColor); set(Z.top, l.topColor); set(Z.rib, l.topColor); set(Z.bottom, l.bottomColor); set(Z.shoe, l.shoeColor); set(Z.sole, 0xe9e5da); set(Z.lace, 0xf0eee6); set(Z.shell, l.topColor); set(Z.black, 0x18191b); set(Z.button, 0xd9d3c4); set(Z.strap, 0x3a2a20); set(Z.white, 0xeeece6);
    this.mat.tones.kind.value.set(['tee', 'shirt', 'hoodie'].indexOf(l.top), ['jeans', 'shorts', 'skirt'].indexOf(l.bottom), l.build === 'b' ? 1 : 0);
  }
  get triangles() { return (this.body.geometry.index!.count + (this.hair.visible ? this.hair.geometry.index!.count : 0)) / 3; }
  update(dt: number, m: Motion) {
    this.root.updateWorldMatrix(true, false); this.mover.gaze = this.gaze; this.mover.update(dt, m, this.root.matrixWorld);
    this.parcelAt.position.copy(this.mover.parcel.pos); this.parcelAt.quaternion.copy(this.mover.parcel.rot); this.rodAt.position.copy(this.mover.rod.pos); this.rodAt.quaternion.copy(this.mover.rod.rot);
    if (m.helmet && !this.hat) { let g = hats.get(this.detail); if (!g) { g = Pack.join([helmet(this.detail), tucked(this.detail)]); hats.set(this.detail, g); } this.hat = this.skinned(g); }
    if (this.hat) this.hat.visible = m.helmet; this.hair.visible = !m.helmet && this.detail >= 0.35;
  }
  dispose() { giveBack(this.key); this.key = ''; this.mat.dispose(); this.frame.dispose(); this.root.removeFromParent(); }
}
