/** A person on screen: one skinned body, one skinned head of hair, a helmet when riding. */
import * as THREE from 'three';
import { COUNT, shapeOf, type Shape } from './rig.ts';
import { head } from './head.ts';
import { hands } from './hands.ts';
import { bottom, legs, top } from './clothes.ts';
import { shoes } from './shoes.ts';
import { hair } from './hair.ts';
import { Pack, personMaterial, Z, type Tones } from './skin.ts';
import type { Look, Motion } from './types.ts';

export const DEFAULT_LOOK: Look = { build: 'a', skin: 0xd9a47c, hair: 'short', hairColor: 0x1d1613, top: 'tee', topColor: 0xe9e4d8, bottom: 'jeans', bottomColor: 0x33496b, shoes: 'sneakers', shoeColor: 0xf1efe9 };

/** Joint matrices are worked out by hand, so the scene graph never sees seventy bones. */
class Frame extends THREE.Skeleton {
  constructor() { super(Array.from({ length: COUNT }, () => new THREE.Bone()), Array.from({ length: COUNT }, () => new THREE.Matrix4())); for (let i = 0; i < COUNT; i++) for (const k of [0, 5, 10, 15]) this.boneMatrices![i * 16 + k] = 1; }
  update() { if (this.boneTexture) this.boneTexture.needsUpdate = true; }
}
export class Human {
  readonly root = new THREE.Group(); private frame = new Frame(); private mat: THREE.MeshStandardMaterial & { tones: Tones }; private body: THREE.SkinnedMesh; private detail: number; look: Look; private shape: Shape;
  constructor(look: Look, detail: number) {
    this.detail = detail; this.look = look; this.shape = shapeOf(look.build); this.mat = personMaterial(detail > 0.7);
    const skinned = () => { const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), this.mat); m.bindMode = THREE.DetachedBindMode; m.bind(this.frame, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.7); this.root.add(m); return m; };
    this.body = skinned(); this.setLook(look);
  }
  setLook(l: Look) {
    this.look = { ...l }; this.shape = shapeOf(l.build);
    this.body.geometry.dispose(); this.body.geometry = Pack.join([head(this.shape, this.detail, l.top === 'shirt'), hands(this.shape, this.detail), top(this.shape, l, this.detail), bottom(this.shape, l, this.detail), legs(this.shape, l, this.detail), shoes(this.shape, l, this.detail), hair(this.shape, l, this.detail)]);
    const p = this.mat.tones.pal.value, set = (z: number, c: number) => p[z].set(c); set(Z.skin, l.skin); set(Z.eye, 0x4a2c17); set(Z.hair, l.hairColor); set(Z.top, l.topColor); set(Z.rib, l.topColor); set(Z.bottom, l.bottomColor); set(Z.shoe, l.shoeColor); set(Z.sole, 0xeeeae0); set(Z.lace, 0xf4f2ec);
    this.mat.tones.kind.value.set(['tee', 'shirt', 'hoodie'].indexOf(l.top), ['jeans', 'shorts', 'skirt'].indexOf(l.bottom), l.build === 'b' ? 1 : 0);
  }
  get triangles() { return this.body.geometry.index!.count / 3; }
  update(_dt: number, _m: Motion) { /* next */ }
  dispose() { this.body.geometry.dispose(); this.mat.dispose(); this.frame.dispose(); this.root.removeFromParent(); }
}
