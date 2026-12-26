/** A person of the new kind on screen. Same way of use as `Human`; for now one young man and one young woman. */
import * as THREE from 'three';
import { Mover } from '../motion.ts';
import { COUNT, J, shapeOf, type Shape } from '../rig.ts';
import type { Motion } from '../types.ts';
import { assemble, type People } from './data.ts';
import { material2, ZONE, type Tones2 } from './material.ts';

class Frame extends THREE.Skeleton {
  constructor() { super(Array.from({ length: COUNT }, () => new THREE.Bone()), Array.from({ length: COUNT }, () => new THREE.Matrix4())); this.computeBoneTexture(); }
  update() { this.boneTexture!.needsUpdate = true; }
}
export interface Look2 { fig: 'a' | 'b'; skin: number; hair: number; iris: number; top: number; rib?: number; bottom: number; jeans?: boolean; shoe: number; accent?: number; scale?: number }
export const TRY: Record<'a' | 'b', Look2> = {
  a: { fig: 'a', skin: 0xdcb99e, hair: 0x2c211b, iris: 0x4a2c1a, top: 0xf7f4ed, bottom: 0x656d77, jeans: true, shoe: 0xe8e2d6, accent: 0x5d7f78 },
  b: { fig: 'b', skin: 0xdfbca2, hair: 0x36261e, iris: 0x4f301c, top: 0x7cc2b3, bottom: 0xbaa687, shoe: 0x6a4630, scale: 0.945 },
};
const made = new Map<string, THREE.BufferGeometry>(), shapes = new Map<string, Shape>();
const shape = (p: People, fig: 'a' | 'b') => { let s = shapes.get(fig); if (!s) shapes.set(fig, s = { ...shapeOf(fig), rest: p.figures[fig].rest, slim: true, hang: fig === 'a' ? [0.13, -0.085, 0.11, 0.75, 0.15] : [0.11, -0.07, 0.06, 0.75, 0.11], id: 'n' + fig }); return s; };
export class Human2 {
  readonly root = new THREE.Group(); gaze = 0; talk = 0; smile = 0.34; readonly mover: Mover; private frame = new Frame(); private mat: THREE.MeshStandardMaterial & { tones: Tones2 }; private body: THREE.SkinnedMesh; private hair: THREE.SkinnedMesh; private open = 0; private k: number; private step: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null };
  constructor(p: People, l: Look2, level = 0, seed = 1) {
    const S = shape(p, l.fig); this.k = l.scale ?? 1; this.mat = material2(level === 0); this.mover = new Mover(S, this.frame.boneMatrices!, seed); this.root.scale.setScalar(this.k); this.root.name = 'person';
    const of = (key: string, names: string[]) => { const k = l.fig + level + key; let g = made.get(k); if (!g) made.set(k, g = assemble(p, l.fig, names, level)); const m = new THREE.SkinnedMesh(g, this.mat); m.bindMode = THREE.DetachedBindMode; m.bind(this.frame, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.9); this.root.add(m); return m; };
    this.body = of('body', ['skin', 'top', 'bottom', 'shoes']); this.hair = of('hair', ['hair']);
    const t = this.mat.tones, set = (z: number, c: number) => t.pal.value[z].set(c), e = S.rest; set(ZONE.skin, l.skin); set(ZONE.eye, l.iris); set(ZONE.hair, l.hair); set(ZONE.top, l.top); set(ZONE.rib, l.rib ?? l.top); set(ZONE.bottom, l.bottom); set(ZONE.shoe, l.shoe); set(ZONE.sole, l.fig === 'a' ? 0xece7db : 0x8a6546); set(ZONE.lace, l.fig === 'a' ? 0xf2efe6 : l.shoe); set(ZONE.button, l.accent ?? 0xe6dccb);
    t.face.value.w = l.jeans ? 1 : 0; t.eye.value.set(e[J.eyeR * 3], e[J.eyeR * 3 + 1], e[J.eyeR * 3 + 2], l.fig === 'a' ? 0.50 : 0.62); if (l.fig === 'b') this.smile = 0.24, t.brow.value.set(0.0190, 0.0040, 0.66, 0.85);
  }
  get triangles() { return (this.body.geometry.index!.count + this.hair.geometry.index!.count) / 3; }
  update(dt: number, m: Motion) {
    Object.assign(this.step, m); this.step.speed = m.speed / this.k; this.step.side = m.side / this.k; this.root.updateWorldMatrix(true, false); this.mover.gaze = this.gaze; this.mover.talk = this.talk; this.mover.update(dt, this.step, this.root.matrixWorld);
    this.open += (this.talk - this.open) * (1 - Math.exp(-dt * 24)); const f = this.mat.tones.face.value; f.x = this.mover.lid; f.y = this.open; f.z = this.smile;
  }
  dispose() { this.mat.dispose(); this.frame.dispose(); this.root.removeFromParent(); }
}
