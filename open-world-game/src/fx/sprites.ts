import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';

/** Fixed pool of soft lit puffs (smoke, dust, pollen haze). Motion is evaluated on the GPU; spawning writes one slot. */
export class SoftSprites {
  readonly mesh: THREE.Mesh;
  private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; private c: THREE.InstancedBufferAttribute; private d: THREE.InstancedBufferAttribute;
  private next = 0; private time = { value: 0 }; private lastDeath = 0;
  private n: number;
  constructor(ctx: Ctx, n: number, order = 5) {
    this.n = n;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (k: number) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); x.setUsage(THREE.DynamicDrawUsage); return x; };
    this.a = at(4); this.b = at(4); this.c = at(4); this.d = at(4);
    for (let i = 0; i < n; i++) this.a.setW(i, -1e4);
    g.setAttribute('aA', this.a); g.setAttribute('aB', this.b); g.setAttribute('aC', this.c); g.setAttribute('aD', this.d);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: true,
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uT: this.time, uSunDir: ctx.uniforms.uSunDir, uSunColor: ctx.uniforms.uSunColor, uWind: ctx.uniforms.uWind },
      vertexShader: /* glsl */`
        attribute vec4 aA, aB, aC, aD; // start+birth, velocity+life, colour+opacity, size0,size1,drag,rise
        uniform float uT; uniform vec2 uWind;
        varying vec2 vQ; varying vec4 vC; varying float vAge; varying vec3 vToEye;
        #include <fog_pars_vertex>
        void main(){
          float age = uT - aA.w, u = age / aB.w;
          vQ = position.xy; vAge = u; vC = aC;
          if (u < 0. || u > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
          vec3 p = aA.xyz + aB.xyz * (1. - exp(-aD.z * age)) / aD.z + vec3(uWind.x, 0., uWind.y) * age * age * .35 / (1. + age);
          p.y += aD.w * age;
          float s = mix(aD.x, aD.y, sqrt(u)), r = aA.w * 37. + age * .5;
          vec4 mvPosition = viewMatrix * vec4(p, 1.);
          vToEye = normalize(cameraPosition - p);
          mvPosition.xy += mat2(cos(r), sin(r), -sin(r), cos(r)) * position.xy * s;
          vC.a *= smoothstep(0., .12, u) * (1. - u) * (1. - u) * smoothstep(.12, .6, -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */`
        varying vec2 vQ; varying vec4 vC; varying float vAge; varying vec3 vToEye;
        uniform vec3 uSunColor, uSunDir;
        #include <common>
        #include <fog_pars_fragment>
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
        void main(){
          float r = length(vQ); if (r > 1.) discard;
          float c = n(vQ * 2.2 + vC.r * 90. + vAge) * .65 + n(vQ * 5.3 + 7.) * .35;
          float a = vC.a * smoothstep(1., .15, r + (c - .5) * .7);
          float fwd = pow(max(dot(-vToEye, uSunDir), 0.), 4.);
          gl_FragColor = vec4(vC.rgb * (uSunColor * (.26 + .9 * fwd) + vec3(.34, .40, .48)), a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    g.instanceCount = n;
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.mesh.visible = false;
    ctx.scene.add(this.mesh);
  }
  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, r: number, g: number, b: number, a: number, s0: number, s1: number, drag = 2, rise = 0) {
    const i = this.next; this.next = (i + 1) % this.n;
    this.a.setXYZW(i, x, y, z, this.time.value); this.b.setXYZW(i, vx, vy, vz, life); this.c.setXYZW(i, r, g, b, a); this.d.setXYZW(i, s0, s1, drag, rise);
    this.lastDeath = Math.max(this.lastDeath, this.time.value + life);
    for (const t of [this.a, this.b, this.c, this.d]) t.needsUpdate = true;
  }
  update(dt: number) { this.time.value += dt; this.mesh.visible = this.time.value < this.lastDeath; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
