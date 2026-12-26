import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { hash2 } from '../core/noise.ts';
import type { Quality } from '../core/types.ts';
import { uAir } from './air.ts';
import { ATMOSPHERE_GLSL } from './atmosphere.ts';

const CLOUD_BAKE = /* glsl */ `
precision highp float; precision highp sampler3D;
varying vec2 vUv;
uniform sampler3D uNoise; uniform int uSteps;
${ATMOSPHERE_GLSL}
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return texture(uNoise, (i + f + .5) / 32.).r; }
float fbm3(vec3 p){ float s = 0., a = .5; for(int i = 0; i < 5; i++){ s += a * n3(p); a *= .5; p = p * 2.13 + 7.31; } return s / .97; }
const float B = 950., T = 1950.;
/** Fair-weather cumulus: flat base, billowing top. Units are metres. */
float cumulus(vec3 p){
  float h = (p.y - B) / (T - B);
  if (h < 0. || h > 1.) return 0.;
  float cell = n3(vec3(p.xz * .00034, 3.)) * .60 + n3(vec3(p.xz * .0009, 9.)) * .40;
  float cover = smoothstep(.50, .84, cell);
  if (cover <= 0.) return 0.;
  // big billows, then ever finer erosion toward the rim
  float big = fbm3(p * vec3(.0017, .0022, .0017)), fine = fbm3(p * vec3(.0075, .0085, .0075) + big * 2.);
  float shape = cover * 1.32 - h * h * .85 - (1. - smoothstep(0., .10, h)) * .45 - (1. - big) * .80;
  return clamp((shape - fine * .30 + .10) * 2.1, 0., 1.);
}
float sunward(vec3 p){
  float s = 0., st = 55.;
  for (int i = 0; i < 6; i++){ p += ATM_SUN * st; s += cumulus(p) * st; st *= 1.55; }
  return s;
}
void main(){
  float az = vUv.x * 6.2831853, el = vUv.y * vUv.y * 1.5707963;
  vec3 d = vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el));
  float mu = dot(d, ATM_SUN), s = mu * .5 + .5;
  vec3 sunC = vec3(2.0, 1.70, 1.30), ambTop = vec3(.62, .78, 1.02), ambBot = vec3(.50, .57, .72);
  // the layer is slightly curved so clouds settle toward the horizon
  float up = max(d.y, .012) + .018;
  float t0 = B / up, t1 = min(T / up, t0 + 9000.), dt = (t1 - t0) / float(uSteps);
  float t = t0 + dt * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  vec3 col = vec3(0.); float tr = 1.;
  float phase = .72 + 1.7 * pow(s, 9.);
  for (int i = 0; i < uSteps && tr > .01; i++){
    vec3 p = vec3(d.x * t, up * t, d.z * t);
    float den = cumulus(p);
    if (den > .001){
      float od = sunward(p), h = (p.y - B) / (T - B);
      float light = (exp(-od * .011) + .42 * exp(-od * .0024)) * (1. - .45 * exp(-den * 9.));
      vec3 c = sunC * light * phase + mix(ambBot, ambTop, h) * .74;
      float a = 1. - exp(-den * dt * .0085);
      c = mix(atmBase(d, .3), c, exp(-t * .000048));
      col += tr * a * c; tr *= 1. - a;
    }
    t += dt;
  }
  float a = 1. - tr;
  // two sheets of thin high cloud behind the cumulus
  vec2 q = d.xz / (max(d.y, 0.) + .16);
  vec2 w = q + .55 * vec2(n3(vec3(q * .8, 1.)), n3(vec3(q * .8, 5.)));
  float ci = fbm3(vec3(w * vec2(.75, 2.6), 2.)) * smoothstep(.28, .75, n3(vec3(q * .55 + 4., 7.)));
  float mack = smoothstep(.45, .85, fbm3(vec3(w * 4.6, 11.))) * smoothstep(.45, .8, n3(vec3(q * .7 - 3., 17.)));
  float hi = clamp(smoothstep(.22, .8, ci) * .55 + mack * .30, 0., .7) * smoothstep(.02, .22, d.y);
  vec3 hc = mix(vec3(1.15, 1.14, 1.14), vec3(2.0, 1.70, 1.32), pow(s, 4.));
  col += tr * hi * hc; a = 1. - tr * (1. - hi);
  float hz = smoothstep(.0, .055, d.y);
  gl_FragColor = vec4(col, a) * hz;
}`;

const SKY_FRAG = /* glsl */ `
varying vec3 vDir;
uniform sampler2D uClouds; uniform float uDrift, uSunDisc, uGround;
${ATMOSPHERE_GLSL}
void main(){
  vec3 d = normalize(vDir);
  vec3 c = atmBase(vec3(d.x, max(d.y, .015), d.z), 1.);
  float el = asin(clamp(d.y, 0., 1.));
  vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + uDrift, sqrt(el / 1.5707963));
  vec4 cl = texture2D(uClouds, uv);
  float mu = dot(d, ATM_SUN);
  c += uSunDisc * uAir[11].y * vec3(1., .84, .6) * smoothstep(.99985, .99995, mu) * 60.;
  if (uAir[11].x > .001) { // stars that twinkle a little, and the moon with its halo
    vec3 g = d*95., i = floor(g); vec4 r = fract(sin(vec4(dot(i, vec3(127.1, 311.7, 74.7)), dot(i, vec3(269.5, 183.3, 246.1)), dot(i, vec3(113.5, 271.9, 124.6)), dot(i, vec3(17.3, 91.7, 53.1)))) * 43758.5453);
    float far = length(g - i - .25 - r.xyz*.5); c += uAir[11].x * smoothstep(.02, .30, d.y) * mix(vec3(.75, .85, 1.), vec3(1., .88, .70), r.y) * smoothstep(.13, .03, far) * step(.965, r.w) * (.25 + 1.1*r.x) * (.8 + .2*sin(uDrift*9e4*(.5 + r.z) + r.y*40.));
    float mo = dot(d, uAir[10]); c += uAir[11].x * (vec3(1.05, 1.0, .86) * smoothstep(.99955, .99966, mo) * 1.5 + vec3(.10, .13, .20) * (pow(max(mo, 0.), 60.) * .5 + pow(max(mo, 0.), 900.)));
  }
  c = c * (1. - cl.a) + cl.rgb * mix(uAir[8], uAir[9], (mu*.5 + .5)*(mu*.5 + .5));
  c *= mix(1.22, 1., uGround); // the visible sky a little brighter than the light it gives
  if (uGround > 0.) c = mix(c, vec3(.17, .19, .075), smoothstep(.02, -.06, d.y));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .005;
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Sky dome with raymarched clouds baked once, plus the environment light made from it. */
export class Sky {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private clouds?: THREE.WebGLRenderTarget;
  private env?: THREE.WebGLRenderTarget;
  private noise: THREE.Data3DTexture;

  constructor() {
    const n = 32, d = new Uint8Array(n * n * n);
    for (let i = 0; i < d.length; i++) d[i] = hash2(i, 91) * 255;
    this.noise = new THREE.Data3DTexture(d, n, n, n);
    this.noise.format = THREE.RedFormat;
    this.noise.minFilter = this.noise.magFilter = THREE.LinearFilter;
    this.noise.wrapS = this.noise.wrapT = this.noise.wrapR = THREE.RepeatWrapping;
    this.noise.unpackAlignment = 1;
    this.noise.needsUpdate = true;
    const mat = new THREE.ShaderMaterial({
      name: 'sky', side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uAir, uClouds: { value: null }, uDrift: { value: 0 }, uSunDisc: { value: 1 }, uGround: { value: 0 } },
      vertexShader: `varying vec3 vDir;
        void main(){ vDir = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,
      fragmentShader: SKY_FRAG,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1000; // after opaque things, so hidden sky costs nothing
    this.mesh.name = 'sky';
  }

  bake(r: THREE.WebGLRenderer, scene: THREE.Scene, q: Quality) {
    const w = q.textureSize >= 2048 ? 4096 : q.textureSize >= 1024 ? 3072 : 1536, h = Math.round(w / 5);
    if (this.clouds?.width !== w) {
      this.clouds?.dispose();
      const rt = this.clouds = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping });
      const quad = new FullScreenQuad(new THREE.ShaderMaterial({
        uniforms: { uAir, uNoise: { value: this.noise }, uSteps: { value: q.textureSize >= 1024 ? 40 : 24 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: CLOUD_BAKE,
      }));
      const old = r.getRenderTarget(), auto = r.autoClear;
      r.autoClear = false;
      // in strips, so no single draw is long enough to upset a slow GPU's watchdog
      rt.scissorTest = true;
      const strips = 8;
      for (let i = 0; i < strips; i++) {
        rt.scissor.set(0, Math.floor(h * i / strips), w, Math.ceil(h / strips));
        r.setRenderTarget(rt); quad.render(r);
      }
      r.setRenderTarget(old); r.autoClear = auto;
      (quad.material as THREE.Material).dispose(); quad.dispose();
      this.mesh.material.uniforms.uClouds.value = rt.texture;
    }
    if (!this.env) {
      const u = this.mesh.material.uniforms, pm = new THREE.PMREMGenerator(r), s = new THREE.Scene();
      u.uSunDisc.value = 0; u.uGround.value = 1; // the sun itself is the directional light
      const parent = this.mesh.parent;
      s.add(this.mesh);
      this.env = pm.fromScene(s, 0.02, 0.1, 10);
      parent?.add(this.mesh);
      u.uSunDisc.value = 1; u.uGround.value = 0;
      pm.dispose();
      scene.environment = this.env.texture;
    }
  }
  update(time: number) { this.mesh.material.uniforms.uDrift.value = time * 0.00004; }
}
