import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import type { Quality } from '../core/types.ts';
import { TOUCH } from '../core/device.ts';
import { FILM_GLSL } from './atmosphere.ts';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const quadMat = (uniforms: Record<string, THREE.IUniform>, fragmentShader: string) =>
  new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });

const DEPTH = /* glsl */ `
uniform sampler2D tDepth; uniform vec2 uNF; uniform vec4 uProj; // xy = tan half fov
float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
vec3 vpos(vec2 uv, float z){ return vec3((uv * 2. - 1.) * uProj.xy * z, -z); }`;

/** Half-size linear depth: the middle value of four, so single grass blades do not flicker in and out. */
const DOWN_DEPTH = /* glsl */ `
varying vec2 vUv; uniform vec2 uTexel; ${DEPTH}
void main(){
  float a = lin(texture2D(tDepth, vUv + uTexel * vec2(-.5, -.5)).r), b = lin(texture2D(tDepth, vUv + uTexel * vec2(.5, -.5)).r);
  float c = lin(texture2D(tDepth, vUv + uTexel * vec2(-.5, .5)).r), d = lin(texture2D(tDepth, vUv + uTexel * vec2(.5, .5)).r);
  float lo = min(min(a, b), min(c, d)), hi = max(max(a, b), max(c, d)), mid = (a + b + c + d - lo - hi) * .5;
  gl_FragColor = vec4(mid, 0., 0., 1.);
}`;

/** Horizon-based occlusion in view space, wide radius, low frequency on purpose. */
const AO = /* glsl */ `
varying vec2 vUv; uniform sampler2D tZ; uniform vec2 uTexel; uniform vec4 uProj; uniform float uSize;
vec3 P(vec2 uv){ float z = texture2D(tZ, uv).r; return vec3((uv * 2. - 1.) * uProj.xy * z, -z); }
void main(){
  vec3 p = P(vUv); float z = -p.z;
  if (z > 70.) { gl_FragColor = vec4(1., z, 0., 1.); return; }
  vec3 l = P(vUv - vec2(uTexel.x, 0.)), r = P(vUv + vec2(uTexel.x, 0.)), d = P(vUv - vec2(0., uTexel.y)), u = P(vUv + vec2(0., uTexel.y));
  vec3 dx = abs(l.z - p.z) < abs(r.z - p.z) ? p - l : r - p, dy = abs(d.z - p.z) < abs(u.z - p.z) ? p - d : u - p;
  vec3 n = normalize(cross(dx, dy));
  float R = clamp(z * .12, .22, 1.1), rad = min(R / (z * uProj.y * 2.), .11);
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float occ = 0.;
  const int DIRS = 5, STEPS = 4;
  for (int i = 0; i < DIRS; i++){
    float a = (float(i) + ign) * 1.2566371; vec2 dir = vec2(cos(a) * uProj.y / uProj.x, sin(a));
    float best = 0.;
    for (int j = 0; j < STEPS; j++){
      float t = (float(j) + .35 + .65 * fract(ign * 7.31 + float(i) * .37)) / float(STEPS);
      vec3 v = P(vUv + dir * rad * t * t) - p; float len = length(v);
      float h = max(0., dot(v, n) / (len + 1e-4) - .12) * smoothstep(R, R * .35, len);
      best = max(best, h);
    }
    occ += best;
  }
  occ = 1. - occ / float(DIRS) * 1.05;
  gl_FragColor = vec4(mix(clamp(occ, 0., 1.), 1., smoothstep(45., 70., z)), z, 0., 1.);
}`;

const AO_BLUR = /* glsl */ `
varying vec2 vUv; uniform sampler2D tAo; uniform vec2 uDir;
void main(){
  vec2 c = texture2D(tAo, vUv).rg; float s = c.r * .2, w = .2;
  for (int i = 1; i <= 4; i++) for (int k = -1; k <= 1; k += 2){
    vec2 q = texture2D(tAo, vUv + uDir * float(i * k)).rg;
    float g = .19 * exp(-float(i * i) * .09) * exp(-abs(q.g - c.g) / (c.g * .035 + .03)); s += q.r * g; w += g;
  }
  gl_FragColor = vec4(s / w, c.g, 0., 1.);
}`;

const BLOOM_DOWN = /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst;
vec3 S(vec2 o){ vec3 c = min(texture2D(tSrc, vUv + o * uTexel).rgb, vec3(24.)); 
  if (uFirst > .5){ float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.1, 3.2, l) / (1. + l * .06); } return c; }
void main(){
  vec3 c = S(vec2(0.)) * .125 + (S(vec2(-1., -1.)) + S(vec2(1., -1.)) + S(vec2(-1., 1.)) + S(vec2(1., 1.))) * .125
    + (S(vec2(-2., 0.)) + S(vec2(2., 0.)) + S(vec2(0., -2.)) + S(vec2(0., 2.))) * .0625 + (S(vec2(-2., -2.)) + S(vec2(2., -2.)) + S(vec2(-2., 2.)) + S(vec2(2., 2.))) * .03125;
  gl_FragColor = vec4(c, 1.);
}`;
const BLOOM_UP = /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc, tAdd; uniform vec2 uTexel;
void main(){
  vec3 c = texture2D(tSrc, vUv).rgb * 4.;
  c += (texture2D(tSrc, vUv + uTexel * vec2(1., 0.)).rgb + texture2D(tSrc, vUv - uTexel * vec2(1., 0.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0., 1.)).rgb + texture2D(tSrc, vUv - uTexel * vec2(0., 1.)).rgb) * 2.;
  c += texture2D(tSrc, vUv + uTexel).rgb + texture2D(tSrc, vUv - uTexel).rgb + texture2D(tSrc, vUv + uTexel * vec2(1., -1.)).rgb + texture2D(tSrc, vUv + uTexel * vec2(-1., 1.)).rgb;
  gl_FragColor = vec4(c / 16. * .85 + texture2D(tAdd, vUv).rgb, 1.);
}`;

const FINAL = /* glsl */ `
varying vec2 vUv; uniform sampler2D tScene, tAo, tBloom; uniform vec2 uAoTexel; uniform float uExposure, uBloom, uUseAo, uAspect; ${DEPTH}
${FILM_GLSL}
float aoAt(vec2 uv){
  // joint upsample: only neighbours at the same depth count
  float z = lin(texture2D(tDepth, uv).r), s = 0., w = 0.;
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++){
    vec2 q = texture2D(tAo, uv + (vec2(x, y) - .5) * uAoTexel).rg; float g = 1. / (.02 + abs(q.g - z) / (z * .05 + .02)); s += q.r * g; w += g;
  }
  return s / w;
}
void main(){
  vec3 c = max(texture2D(tScene, vUv).rgb, 0.);
  if (uUseAo > .5){
    float a = aoAt(vUv), l = dot(c, vec3(.2126, .7152, .0722));
    a = mix(a, 1., smoothstep(.15, 1.1, l) * .65); // sunlit surfaces keep their light
    c *= mix(vec3(1.), mix(vec3(.10, .085, .075), vec3(1.), a), .85);
  }
  if (uBloom > 0.) c += texture2D(tBloom, vUv).rgb * uBloom;
  vec2 q = (vUv - .5) * vec2(mix(1., uAspect, .5), 1.); c *= 1. - .34 * smoothstep(.18, 1.05, dot(q, q) * 1.9);
  c = filmGrade(c * uExposure);
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.0031308), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  gl_FragColor = vec4(c, 1.);
}`;

/** For a phone, where every change of target costs a trip through memory: edges, glow and film in one go, straight to the screen. Edges are found in the light itself, pressed into 0 to 1, so the film is worked out once. */
const LEAN = /* glsl */ `
varying vec2 vUv; uniform sampler2D tScene, tBloom; uniform vec2 uTexel; uniform float uExposure, uBloom, uAspect;
${FILM_GLSL}
vec3 S(vec2 o){ vec3 c = clamp(texture2D(tScene, vUv + o * uTexel).rgb * uExposure, 0., 400.); return c / (1. + max(c.r, max(c.g, c.b))); }
float L(vec3 c){ return sqrt(dot(c, vec3(.3, .6, .1))); }
void main(){
  vec3 c = S(vec2(0.)); float m = L(c), nw = L(S(vec2(-.5, .5))), ne = L(S(vec2(.5, .5))), sw = L(S(vec2(-.5, -.5))), se = L(S(vec2(.5, -.5)));
  float lo = min(m, min(min(nw, ne), min(sw, se))), hi = max(m, max(max(nw, ne), max(sw, se)));
  if (hi - lo > max(.035, hi * .09)) { // walk along the edge, a few dots at most
    vec2 d = vec2(sw + se - nw - ne, nw + sw - ne - se); d = clamp(d / (min(abs(d.x), abs(d.y)) + max((nw + ne + sw + se) * .03125, .0078)), -6., 6.);
    vec3 a = .5 * (S(d * -.16667) + S(d * .16667)), b = a * .5 + .25 * (S(d * -.5) + S(d * .5)); float l = L(b); c = l < lo || l > hi ? a : b;
  }
  c /= max(1. - max(c.r, max(c.g, c.b)), .0025);
  if (uBloom > 0.) c += texture2D(tBloom, vUv).rgb * (uBloom * uExposure);
  vec2 q = (vUv - .5) * vec2(mix(1., uAspect, .5), 1.); c *= 1. - .34 * smoothstep(.18, 1.05, dot(q, q) * 1.9);
  c = filmGrade(c);
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.0031308), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  gl_FragColor = vec4(c, 1.);
}`;

const LEVELS = 5;

/** 32 bits a colour or 64: nobody can tell them apart once the film is laid over it, and half as much goes through memory. (One sample a dot would be quicker still, but wires and curtains break up.) */
export interface Way { small: boolean }
export const WAYS: readonly Way[] = [{ small: true }, { small: false }];
const SMALL = { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type } as const;

/** The frame after the scene is drawn: occlusion, bloom, film response, antialiasing. */
export class Post {
  exposure = 1;
  private r: THREE.WebGLRenderer;
  private quad = new FullScreenQuad();
  private scene?: THREE.WebGLRenderTarget;
  private rts: THREE.WebGLRenderTarget[] = [];
  private z?: THREE.WebGLRenderTarget; private aoA?: THREE.WebGLRenderTarget; private aoB?: THREE.WebGLRenderTarget;
  private down: THREE.WebGLRenderTarget[] = []; private up: THREE.WebGLRenderTarget[] = [];
  private ldr?: THREE.WebGLRenderTarget; private smaa?: SMAAPass;
  private q: Quality;
  private nf = { value: new THREE.Vector2() }; private proj = { value: new THREE.Vector4() };
  private mDepth = quadMat({ tDepth: { value: null }, uTexel: { value: new THREE.Vector2() }, uNF: this.nf, uProj: this.proj }, DOWN_DEPTH);
  private mAo = quadMat({ tZ: { value: null }, uTexel: { value: new THREE.Vector2() }, uProj: this.proj, uSize: { value: 1 } }, AO);
  private mBlur = quadMat({ tAo: { value: null }, uDir: { value: new THREE.Vector2() } }, AO_BLUR);
  private mDown = quadMat({ tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uFirst: { value: 0 } }, BLOOM_DOWN);
  private mUp = quadMat({ tSrc: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() } }, BLOOM_UP);
  private mFinal = quadMat({
    tScene: { value: null }, tAo: { value: null }, tBloom: { value: null }, tDepth: { value: null }, uNF: this.nf, uProj: this.proj, uAoTexel: { value: new THREE.Vector2() },
    uExposure: { value: 1 }, uBloom: { value: 0 }, uUseAo: { value: 0 }, uAspect: { value: 1 },
  }, FINAL);

  private mLean = quadMat({ tScene: { value: null }, tBloom: { value: null }, uTexel: { value: new THREE.Vector2() }, uExposure: { value: 1 }, uBloom: { value: 0 }, uAspect: { value: 1 } }, LEAN);
  /** How a phone keeps the picture until it is shown; `tune.ts` finds out which way is the quickest on this one. */
  way: Way = WAYS[0];

  constructor(r: THREE.WebGLRenderer, q: Quality) { this.r = r; this.q = q; if (TOUCH) this.forget(); }
  /** Several samples a dot are only needed until they are one, and the depth not even that long. Said in time, the chip never writes them to memory. */
  private forget() {
    const gl = this.r.getContext() as WebGL2RenderingContext, blit = gl.blitFramebuffer.bind(gl);
    gl.blitFramebuffer = (...a) => {
      const own = this.busy && a[8] === gl.COLOR_BUFFER_BIT; if (own) { gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]); gl.invalidateFramebuffer(gl.DRAW_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]); } // nor is what was there before fetched
      blit(...a); if (own) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);
    };
  }
  /** Can this chip draw into 32 bit colour, with two samples? */
  private get fits() { const gl = this.r.getContext() as WebGL2RenderingContext, n = this.r.extensions.has('EXT_color_buffer_float') && (gl.getInternalformatParameter(gl.RENDERBUFFER, gl.R11F_G11F_B10F, gl.SAMPLES) as Int32Array | null); return !!n && [...n].some(k => k >= 2); }
  /** How many ways there are to choose from here. */
  get ways() { return this.fits ? WAYS.length : 1; }
  private busy = false; private made?: Way;
  /** The lean path: one step from the light to the screen. */
  private get lean() { return !!this.q.beat && !this.q.ao; }
  /** A phone that started on a better level: its canvas does not smooth edges, so on low a target of its own does. */
  private get bare() { return TOUCH && this.r.getContextAttributes()?.antialias !== true; }
  /** Are leaf edges resolved by several samples? */
  get smooth() { return this.direct ? this.r.getContextAttributes()?.antialias === true : this.q.antialias !== 'none' || this.bare; }
  /** Low draws straight to the canvas. */
  get direct() { return (this.q.id === 'low' && !this.bare) || (!this.q.ao && !this.q.bloom && this.q.antialias === 'none'); }

  /** Where the scene itself is drawn; null is the canvas. */
  get target() { return this.direct ? null : this.scene ?? null; }

  private rt(w: number, h: number, o: THREE.RenderTargetOptions = {}) {
    const t = new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.rts.push(t); return t;
  }
  private free() {
    this.rts.forEach(t => { t.depthTexture?.dispose(); t.dispose(); }); this.rts = []; this.down = []; this.up = [];
    this.smaa?.dispose(); this.smaa = this.scene = this.ldr = this.z = this.aoA = this.aoB = undefined;
  }

  /** (Re)allocate everything for a drawing-buffer size and quality. */
  setup(q: Quality, w: number, h: number) {
    if (this.scene && q === this.q && this.made === this.way && this.scene.width === w && this.scene.height === h) return;
    this.free(); this.q = q; this.made = this.way;
    if (this.direct) return;
    if (this.lean) {
      const small = this.fits ? SMALL : {};
      this.scene = this.rt(w, h, { depthBuffer: true, samples: 2, ...(this.way.small ? small : {}) });
      if (q.bloom) for (let i = 1; i < LEVELS; i++) { const s = 2 ** (i + 1); this.down.push(this.rt(w / s, h / s, small)); if (i < LEVELS - 1) this.up.push(this.rt(w / s, h / s, small)); }
      return;
    }
    // MSAA is what keeps thin grass calm; SMAA then cleans what the leaf masks leave behind
    const samples = q.antialias === 'none' ? (this.bare ? 2 : 0) : q.id === 'medium' ? 2 : 4;
    const small = this.fits ? SMALL : {}; this.scene = this.rt(w, h, { depthBuffer: true, samples, ...small });
    if (q.ao) {
      this.scene.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
      const o = { format: THREE.RGFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter } as const;
      this.z = this.rt(w / 2, h / 2, { ...o, format: THREE.RedFormat, type: THREE.HalfFloatType });
      this.aoA = this.rt(w / 2, h / 2, o); this.aoB = this.rt(w / 2, h / 2, o);
    }
    if (q.bloom) for (let i = 0; i < LEVELS; i++) {
      const s = 2 ** (i + 1); this.down.push(this.rt(w / s, h / s, small)); if (i < LEVELS - 1) this.up.push(this.rt(w / s, h / s, small));
    }
    if (q.antialias === 'smaa') { this.ldr = this.rt(w, h, { type: THREE.UnsignedByteType }); this.smaa = new SMAAPass(); this.smaa.setSize(w, h); this.smaa.renderToScreen = this.smaa.clear = true; }
  }

  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { this.quad.material = m; this.r.setRenderTarget(to); if (this.lean) this.r.clear(true, false, false); this.quad.render(this.r); } // a tile that starts empty need not be fetched from memory

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, dt: number) {
    const r = this.r;
    r.toneMappingExposure = this.exposure;
    if (this.direct || !this.scene) { r.setRenderTarget(null); r.render(scene, cam); return; }
    const src = this.scene, u = this.mFinal.uniforms, w = src.width, h = src.height;
    this.busy = TOUCH && !this.q.ao; r.setRenderTarget(src); r.render(scene, cam); this.busy = false;
    const calls = { ...r.info.render }, auto = r.autoClear; r.autoClear = false;
    this.nf.value.set(cam.near, cam.far);
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) / cam.zoom; this.proj.value.set(t * cam.aspect, t, 0, 0);

    u.uUseAo.value = 0;
    if (this.z && this.aoA && this.aoB) {
      this.mDepth.uniforms.tDepth.value = u.tDepth.value = src.depthTexture; this.mDepth.uniforms.uTexel.value.set(1 / w, 1 / h); this.pass(this.mDepth, this.z);
      const tx = 1 / this.z.width, ty = 1 / this.z.height;
      this.mAo.uniforms.tZ.value = this.z.texture; this.mAo.uniforms.uTexel.value.set(tx, ty); this.pass(this.mAo, this.aoA);
      this.mBlur.uniforms.tAo.value = this.aoA.texture; this.mBlur.uniforms.uDir.value.set(tx, 0); this.pass(this.mBlur, this.aoB);
      this.mBlur.uniforms.tAo.value = this.aoB.texture; this.mBlur.uniforms.uDir.value.set(0, ty); this.pass(this.mBlur, this.aoA);
      u.tAo.value = this.aoA.texture; u.uAoTexel.value.set(tx, ty); u.uUseAo.value = 1;
    }
    u.uBloom.value = 0;
    if (this.down.length) {
      let from: THREE.WebGLRenderTarget = src;
      this.down.forEach((d, i) => { this.mDown.uniforms.tSrc.value = from.texture; const k = this.lean && !i ? 2 : 1; this.mDown.uniforms.uTexel.value.set(k / from.width, k / from.height); this.mDown.uniforms.uFirst.value = i ? 0 : 1; this.pass(this.mDown, d); from = d; });
      for (let i = this.up.length - 1; i >= 0; i--) { this.mUp.uniforms.tSrc.value = from.texture; this.mUp.uniforms.tAdd.value = this.down[i].texture; this.mUp.uniforms.uTexel.value.set(1 / from.width, 1 / from.height); this.pass(this.mUp, this.up[i]); from = this.up[i]; }
      u.tBloom.value = from.texture; u.uBloom.value = 0.055;
    }
    if (this.lean) {
      const v = this.mLean.uniforms; v.tScene.value = src.texture; v.tBloom.value = u.tBloom.value; v.uTexel.value.set(1 / w, 1 / h); v.uBloom.value = u.uBloom.value * 1.15; v.uExposure.value = this.exposure; v.uAspect.value = cam.aspect; this.pass(this.mLean, null);
    } else {
    u.tScene.value = src.texture; u.uExposure.value = this.exposure; u.uAspect.value = cam.aspect;
    this.pass(this.mFinal, this.ldr ?? null);
    if (this.smaa && this.ldr) this.smaa.render(r, this.ldr, this.ldr, dt, false);
    }
    r.setRenderTarget(null); r.autoClear = auto;
    Object.assign(r.info.render, { calls: calls.calls, triangles: calls.triangles }); // so callers see the scene's cost, not the last quad's
  }
  dispose() { this.free(); this.quad.dispose(); for (const m of [this.mDepth, this.mAo, this.mBlur, this.mDown, this.mUp, this.mFinal, this.mLean]) m.dispose(); }
}
