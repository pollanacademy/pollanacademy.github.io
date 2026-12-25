/** Soft dark patches where people and animals touch the ground, all in one draw. The sun's shadow starts a little way off, and without these everybody seems to float. */
import * as THREE from 'three';

const VERT = `attribute vec4 aAt; attribute vec4 aWay; varying vec2 vP; varying vec2 vK;
void main() { vP = position.xz; vK = vec2(aAt.w, aWay.z); vec2 l = position.xz * aWay.w, p = vec2(l.x * aWay.y + l.y * aWay.x, l.y * aWay.y - l.x * aWay.x); gl_Position = projectionMatrix * viewMatrix * vec4(aAt.x + p.x, aAt.y + .012, aAt.z + p.y, 1.); }`;
// standing: the two soles, dark, and the body above them, faint; walking: one long faint oval, as either foot is in the air by turns
const FRAG = `varying vec2 vP; varying vec2 vK;
float oval(vec2 p, vec2 r) { float d = clamp(1.35 * (1. - length(p / r)), 0., 1.); return d * d * (3. - 2. * d); }
void main() { float s = oval(vec2(abs(vP.x) - .1, vP.y + .035), vec2(.15, .27)) * .8, b = oval(vP, vec2(.48, .5)) * .42, w = oval(vP, vec2(.34, .5)) * .66; gl_FragColor = vec4(0., 0., 0., vK.x * mix(1. - (1. - s) * (1. - b), w, vK.y)); }`;
export class Feet {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>; private at: THREE.InstancedBufferAttribute; private way: THREE.InstancedBufferAttribute; private n = 1;
  constructor(most: number) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(most * 4 + 4), 4).setUsage(THREE.DynamicDrawUsage); this.way = new THREE.InstancedBufferAttribute(new Float32Array(most * 4 + 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAt', this.at); g.setAttribute('aWay', this.way); g.instanceCount = 1;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.name = 'feet';
  }
  /** Number 0 is the player and stays until it is set again; the others are new every frame, between `begin` and `end`. */
  set(i: number, x: number, y: number, z: number, strength: number, yaw: number, speed: number, size = 1) { this.at.setXYZW(i, x, y, z, strength); this.way.setXYZW(i, Math.sin(yaw), Math.cos(yaw), Math.min(1, Math.max(0, speed * 1.6 - 0.15)), size); this.at.needsUpdate = this.way.needsUpdate = true; }
  begin() { this.n = 1; }
  add(x: number, y: number, z: number, strength: number, yaw: number, speed: number, size = 1) { this.set(this.n++, x, y, z, strength, yaw, speed, size); }
  end() { this.mesh.geometry.instanceCount = this.n; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
