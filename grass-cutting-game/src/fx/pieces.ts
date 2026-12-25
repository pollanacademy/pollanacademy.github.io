import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';

/** Piece shapes. */
export const BLADE = 0, CLUMP = 1, PETAL = 2, LEAF = 3;

const VERT_PARS = /* glsl */`
attribute vec4 aA, aB, aC, aD; // start+birth, velocity+life, type+seed+landing age+landing y, suction delay (<0 none)+size+fall speed+drag
uniform float uT; uniform vec3 uBag; uniform vec2 uWind; uniform vec3 uSunDir;
varying vec3 vCol; varying float vBack;
float pH(float n){ return fract(sin(n * 127.1) * 43758.5453); }
mat3 pRot(vec3 a, float t){ float c = cos(t), s = sin(t), o = 1. - c; return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.x*a.z-a.y*s, o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s, o*a.x*a.z+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c); }
`;
const VERT_MAIN = /* glsl */`
float age = uT - aA.w, life = aB.w, type = aC.x, sd = aC.y, fly = min(age, aC.z);
float landed = step(aC.z, age);
vec3 pc = vec3(0.); vec3 pn = vec3(0., 1., 0.); vCol = vec3(0.); vBack = 0.;
if (age > 0. && age < life && (type == 1. || position.z == 0.)) {
  float h1 = pH(sd), h2 = pH(sd + 1.7), h3 = pH(sd + 3.1), y = position.y, L = aD.y;
  // one strip bent along its length; the width profile decides blade, petal or leaf
  float w = type < 1.5 ? .5 * (.0075 + .0055 * h1) * (1. - .75 * y * y) : L * (type < 2.5 ? .42 : .24) * pow(max(sin(3.14159 * pow(y * .96 + .02, type < 2.5 ? .72 : 1.)), 0.), .62);
  float bend = (type < 1.5 ? .9 : .45) * (h2 - .3);
  vec3 q = vec3(position.x * w, (y - .5) * L, bend * L * (y - .5) * (y - .5) + abs(position.x) * w * (type < 1.5 ? .35 : -.25));
  vec3 n = normalize(vec3(-position.x * .5, -2. * bend * (y - .5), 1.));
  if (type == 1.) { mat3 r = pRot(normalize(vec3(h1 - .5, h3 - .5, .6)), position.z * 2.1 + h2); q = r * q + vec3(h1 - .5, h2 - .5, h3 - .5) * position.z * .012; n = r * n; }
  // tumble in the air, lie flat once landed
  vec3 ax = normalize(vec3(h1 - .5, h2 * .4 + .1, h3 - .5) + 1e-3);
  float spin = (type < 1.5 ? 7. + 12. * h3 : 2.2 + 2.5 * h3) * (h1 < .5 ? -1. : 1.);
  mat3 R = pRot(ax, h2 * 6.28 + spin * fly);
  float yaw = h3 * 6.28; mat3 flatR = mat3(cos(yaw), 0., sin(yaw), sin(yaw), .12, -cos(yaw), 0., 1., .1);
  float lay = smoothstep(aC.z - .10, aC.z + .05, age);
  q = mix(R * q, flatR * q, lay); n = normalize(mix(R * n, flatR * n, lay));
  float k = aD.w; vec3 vt = vec3(uWind.x * .55, -aD.z, uWind.y * .55) * vec3(1., 1., 1.);
  vec3 p = aA.xyz + vt * fly + (aB.xyz - vt) * (1. - exp(-k * fly)) / k;
  if (type > 1.5) { float sw = smoothstep(0., .8, fly) * (1. - lay); p += vec3(sin(fly * 2.3 + h1 * 6.), .22 * sin(fly * 4.6 + h1 * 12.), cos(fly * 1.9 + h2 * 6.)) * .16 * sw; }
  p.y = mix(p.y, aC.w, landed);
  float size = smoothstep(0., .05, age) * (1. - smoothstep(life - .7, life, age) * step(.0, -aD.x));
  if (aD.x >= 0.) { // drawn into the bag along a curl
    float s = smoothstep(aD.x, life, age); s *= s;
    vec3 c = uBag - p; p += c * s + vec3(-c.z, .6 * length(c), c.x) * s * (1. - s) * (.8 * (h2 - .5)); size *= 1. - s * s * .85;
  }
  pc = p + q * size; pn = n;
  float dry = step(.86, h3);
  if (type < 1.5) vCol = mix(mix(vec3(.085, .155, .026), vec3(.140, .220, .042), h1), vec3(.30, .25, .10), dry * .8) * (.75 + .5 * y);
  else if (type < 2.5) vCol = mix(vec3(.62, .50, .50), vec3(.60, .27, .33), h2 * h2) * (.8 + .25 * y);
  else vCol = mix(mix(vec3(.10, .16, .03), vec3(.36, .26, .05), h1), vec3(.30, .11, .03), h2 * h2 * .8);
  vBack = pow(max(dot(normalize(p - cameraPosition), uSunDir), 0.), 3.) * .55 + .12;
}`;

/** Fixed pool of flying vegetation. The whole flight, landing and suction are closed-form in the vertex shader. */
export class Pieces {
  readonly mesh: THREE.Mesh;
  readonly bag = new THREE.Vector3();
  private at: THREE.InstancedBufferAttribute[]; private n: number; private next = 0; private from = -1; private count = 0;
  private uT = { value: 0 }; private until = 0;
  constructor(ctx: Ctx, n: number) {
    this.n = n;
    const g = new THREE.InstancedBufferGeometry(), S = 3, pos: number[] = [], idx: number[] = [];
    for (let s = 0; s < 3; s++) for (let i = 0; i <= S; i++) {
      pos.push(-1, i / S, s, 1, i / S, s);
      if (i < S) { const a = (s * (S + 1) + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 2 ? 1 : 0), 3));
    g.setIndex(idx);
    this.at = ['aA', 'aB', 'aC', 'aD'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; });
    for (let i = 0; i < n; i++) this.at[0].setW(i, 1e9);
    g.instanceCount = n;
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.62, metalness: 0 });
    m.customProgramCacheKey = () => 'fxpieces';
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uT: this.uT, uBag: { value: this.bag }, uWind: ctx.uniforms.uWind, uSunDir: ctx.uniforms.uSunDir, uSunColor: ctx.uniforms.uSunColor });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS)
        .replace('#include <beginnormal_vertex>', VERT_MAIN + '\nvec3 objectNormal = pn;')
        .replace('#include <begin_vertex>', 'vec3 transformed = pc;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol; varying float vBack; uniform vec3 uSunColor;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vCol; totalEmissiveRadiance += vCol * uSunColor * vBack * .5;');
    };
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    ctx.scene.add(this.mesh);
  }
  /** suck < 0: falls and settles at `floor`. Otherwise the delay in seconds before it is drawn to the bag. */
  spawn(type: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, floor: number, suck: number, size: number, fall: number, drag: number, delay = 0) {
    const i = this.next; this.next = (i + 1) % this.n;
    let land = 1e6;
    if (suck < 0) { // when does the arc meet the ground?
      let a = 0, b = 16;
      for (let k = 0; k < 14; k++) { const t = (a + b) / 2, h = y - fall * t + (vy + fall) * (1 - Math.exp(-drag * t)) / drag; if (h > floor + 0.012) a = t; else b = t; }
      land = b; life = Math.min(life, land + 5);
    }
    const [A, B, C, D] = this.at, t0 = this.uT.value + delay;
    A.setXYZW(i, x, y, z, t0); B.setXYZW(i, vx, vy, vz, life); C.setXYZW(i, type, Math.random() * 91, land, floor + 0.012); D.setXYZW(i, suck, size, fall, drag);
    this.until = Math.max(this.until, t0 + life);
    if (this.from < 0) this.from = i; this.count++;
  }
  update(dt: number) {
    this.uT.value += dt;
    this.mesh.visible = this.uT.value < this.until;
    if (this.from >= 0) { // upload only the slots written this frame
      const c = Math.min(this.count, this.n), head = Math.min(c, this.n - this.from);
      for (const a of this.at) { if (a.updateRanges.length > 6) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); } else a.addUpdateRange(this.from * 4, head * 4); if (c > head) a.addUpdateRange(0, (c - head) * 4); a.needsUpdate = true; }
      this.from = -1; this.count = 0;
    }
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
