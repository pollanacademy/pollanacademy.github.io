import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';

/** Additive points of light: sparks that streak and fall, or motes that drift and twinkle. */
export class Glints {
  readonly mesh: THREE.Mesh;
  private at: THREE.InstancedBufferAttribute[]; private n: number; private next = 0; private uT = { value: 0 }; private until = 0;
  constructor(ctx: Ctx, n: number) {
    this.n = n;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = ['aA', 'aB', 'aC'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; });
    for (let i = 0; i < n; i++) this.at[0].setW(i, 1e9);
    g.instanceCount = n;
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: this.uT },
      vertexShader: /* glsl */`
        attribute vec4 aA, aB, aC; // start+birth, velocity+life, size, gravity, drag, kind (0 spark, 1 mote)
        uniform float uT; varying vec2 vQ; varying float vI; varying float vK;
        void main(){
          float t = uT - aA.w, u = t / aB.w; vQ = position.xy; vK = aC.w;
          if (t < 0. || u > 1.) { gl_Position = vec4(2., 2., 2., 1.); vI = 0.; return; }
          float e = exp(-aC.z * t); vec3 vt = vec3(0., -aC.y / aC.z, 0.);
          vec3 p = aA.xyz + vt * t + (aB.xyz - vt) * (1. - e) / aC.z, v = vt + (aB.xyz - vt) * e;
          if (aC.w > .5) p += vec3(sin(t * 1.7 + aA.x * 40.), 0., cos(t * 1.3 + aA.z * 40.)) * .07 * t;
          vec4 mv = viewMatrix * vec4(p, 1.); vec2 d = (viewMatrix * vec4(v, 0.)).xy; float l = length(d); d = l > 1e-4 ? d / l : vec2(0., 1.);
          float st = aC.w > .5 ? 1. : 1. + min(l * 4.5, 13.);
          mv.xy += (d * position.y * st + vec2(-d.y, d.x) * position.x) * aC.x;
          vI = smoothstep(0., .08, u) * (1. - u) * (aC.w > .5 ? .55 + .45 * sin(t * 9. + aA.x * 90.) : 1.);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        varying vec2 vQ; varying float vI; varying float vK;
        void main(){ float r = length(vQ); float a = exp(-r * r * 5.) * smoothstep(1., .6, r);
          vec3 c = mix(vec3(3.2, 1.7, .55), vec3(.62, .46, .19), vK);
          gl_FragColor = vec4(c * (mix(a, exp(-r * r * 3.2) * .55, vK) * smoothstep(1., .5, r) + 1.6 * exp(-r * r * 60.)) * vI, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false; ctx.scene.add(this.mesh);
  }
  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, grav: number, drag: number, kind: 0 | 1, delay = 0) {
    const i = this.next; this.next = (i + 1) % this.n; const [A, B, C] = this.at, t = this.uT.value + delay;
    A.setXYZW(i, x, y, z, t); B.setXYZW(i, vx, vy, vz, life); C.setXYZW(i, size, grav, drag, kind); this.until = Math.max(this.until, t + life);
    A.needsUpdate = B.needsUpdate = C.needsUpdate = true;
  }
  update(dt: number) { this.uT.value += dt; this.mesh.visible = this.uT.value < this.until; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

/** A handful of struck coins thrown up by a sale. */
export class Coins {
  readonly mesh: THREE.InstancedMesh;
  private t = 1e9; private seeds: number[][] = []; private o = new THREE.Vector3(); private floor = 0;
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private p = new THREE.Vector3(); private s = new THREE.Vector3();
  constructor(ctx: Ctx, n = 22) {
    const R = 0.028, pr: [number, number][] = [[0, 0.0022], [0.0185, 0.0022], [0.0195, 0.0031], [0.0215, 0.0038], [0.0255, 0.0038], [R - 0.001, 0.003], [R, 0.0018], [R, -0.0018], [R - 0.001, -0.003], [0.0255, -0.0038], [0.0215, -0.0038], [0.0195, -0.0031], [0.0185, -0.0022], [0, -0.0022]];
    const g = new THREE.LatheGeometry(pr.reverse().map(([x, y]) => new THREE.Vector2(x, y)), 28);
    this.mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xf0b843, metalness: 1, roughness: 0.24 }), n);
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.castShadow = true;
    for (let i = 0; i < n; i++) this.seeds.push([Math.random(), Math.random(), Math.random(), Math.random()]);
    ctx.scene.add(this.mesh);
  }
  throw(x: number, y: number, z: number, floor: number) { this.o.set(x, y, z); this.floor = floor; this.t = 0; }
  update(dt: number) {
    this.t += dt; const on = this.t < 2.2; this.mesh.visible = on; if (!on) return;
    this.seeds.forEach(([a, b, c, d], i) => {
      const t = Math.max(0, this.t - 0.25 - a * 0.55), an = b * 6.283, v = 0.35 + c * 0.75, up = 2 + d * 1.1;
      let y = this.o.y + up * t - 4.9 * t * t, land = (up + Math.sqrt(up * up + 19.6 * Math.max(0.01, this.o.y - this.floor))) / 9.8, tt = Math.min(t, land);
      if (t > land) { const k = t - land; y = this.floor + Math.max(0, 0.9 * k - 4.9 * k * k) + 0.004; tt = land + Math.min(k, 0.18) * 0.4; }
      const fade = t <= 0 ? 0 : 1 - THREE.MathUtils.smoothstep(this.t, 1.75, 2.15), flat = THREE.MathUtils.smoothstep(t, land, land + 0.2);
      this.q.setFromEuler(this.e.set((a * 6 + t * (7 + 9 * c)) * (1 - flat), b * 6, d * 5 * (1 - flat)));
      this.mesh.setMatrixAt(i, this.m.compose(this.p.set(this.o.x + Math.cos(an) * v * tt, y, this.o.z + Math.sin(an) * v * tt), this.q, this.s.setScalar(Math.max(1e-4, fade))));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
