/** Living grass for the green, the roadside verges and the tree pits: broad tropical blades and small flowers, drawn as instanced square metres. High quality only. */
import * as THREE from 'three';
import { BUILDINGS, ITEMS, KERB, TOWN_TREES } from '../core/town.ts';
import { heightAt } from '../core/ground.ts';
import { fbm, NOISE_GLSL, vnoise } from '../core/noise.ts';
import type { Ctx } from '../core/types.ts';
import { bladePatch, flowerPatch } from '../grass/patches.ts';
import { PITS } from './pits.ts';

const X0 = -74, Z0 = -148, W = 148, D = 93, STEP = 0.125, HMAX = 0.6, YMAX = 0.5, FAR = 46;
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const green = BUILDINGS.filter(b => b.zone === 'green');

/** Grass height in metres, surface height, how thick it stands and how many flowers, at one point. */
function site(x: number, z: number, o: number[]) {
  o[0] = o[1] = o[2] = o[3] = 0; const ax = Math.abs(x);
  if (z > -66.42 && z < -56.2) {
    if (ax < 5.18) return;
    let wall = 9; for (const b of green) { const dx = Math.abs(x - b.x), hw = b.w / 2; if (dx < hw + 0.12 && z > b.z - 0.12) return; if (dx < 2.15 && z > b.z - 2.25) return; if (dx < 1.02 && z < b.z) return; wall = Math.min(wall, Math.hypot(Math.max(0, dx - hw), Math.max(0, b.z - z)), dx > 1 ? Math.hypot(dx - 1.02, 0) + 0.15 : 9); }
    const a = vnoise(x * 0.9 + 5, z * 0.9), rough = ss(0.5, 0.72, fbm(x * 0.17 + 31, z * 0.21, 2)), back = ss(-59.2, -57.4, z), edge = Math.min(ax - 5.18, z + 66.42 + 0.02);
    let h = 0.10 + 0.075 * a + 0.17 * rough + 0.30 * back * (0.6 + 0.6 * a) + 0.10 * ss(0.35, 0.05, wall) + 0.09 * ss(0.3, 0.04, edge), dens = 1;
    for (const t of TOWN_TREES) if (t.z > -70) { const d = Math.hypot(x - t.x, z - t.z); if (d < t.trunk * 0.9) return; h += 0.16 * ss(t.trunk + 0.5, t.trunk + 0.1, d); dens *= 1 - 0.45 * ss(3.4, 0.8, d) * (d > t.trunk + 0.5 ? 1 : 0); }
    for (const i of ITEMS) if (i.zone === 'green' && i.kind === 'bench') { const d = Math.hypot(x - i.x, z - i.z + 0.55); dens *= 0.12 + 0.88 * ss(0.35, 1.15, d + 0.3 * (a - 0.5)); h *= 0.5 + 0.5 * ss(0.3, 1.2, d); }
    o[0] = h; o[1] = Math.max(0, heightAt(x, z)); o[2] = dens; o[3] = 0.34 + 0.75 * rough + 0.75 * back; return;
  }
  // verge between Palm Road and the kerb of the town block
  if (z > -75.86 && z < -75.24 && ax > 3.3 && ax < 61.8) { const a = vnoise(x * 0.8, 3), g = ss(0.3, 0.5, vnoise(x * 0.35 + 9, 1)); o[0] = (0.12 + 0.15 * a) * (0.55 + 0.45 * g) * ss(3.3, 3.7, ax); o[1] = 0.012; o[2] = 0.5 + 0.5 * g; o[3] = 0.9 * g; return; }
  if (ax > 71.14 && ax < 73.8 && z < -56 && z > -135) { const a = vnoise(x * 0.9, z * 0.6); o[0] = 0.12 + 0.12 * a + 0.24 * ss(72.2, 73.2, ax) * (0.5 + a); o[1] = Math.max(0, heightAt(x, z)); o[2] = 1; o[3] = 0.55; return; }
  for (const p of PITS) { const d = Math.max(Math.abs(x - p.x), Math.abs(z - p.z)); if (d < p.r) { const q = Math.hypot(x - p.x, z - p.z); if (q < 0.2) return; o[0] = 0.10 + 0.12 * vnoise(x * 3, z * 3); o[1] = KERB + 0.01; o[2] = 0.75; o[3] = 0.7; return; } }
}

const VERT = /* glsl */ `
attribute vec4 aTile, aSeed;
uniform sampler2D uSite; uniform vec3 uPlayer; uniform vec2 uWind; uniform float uTime, uPx, uR0, uFall, uFar; uniform vec3 uSunDir;
varying vec3 vCol; varying vec4 vLit; varying float vSide; vec3 gPos, gNrm;
${NOISE_GLSL}
void plant(){
  vec2 th = vec2(gHash(aTile.xy + 3.7), gHash(aTile.xy + 91.3)), root = aTile.xy + fract(aSeed.xy + th);
  gPos = vec3(root.x, -4., root.y); gNrm = vec3(0., 1., 0.); vCol = vec3(0.); vLit = vec4(0.); vSide = 0.;
  float r1 = fract(aSeed.w + th.x*7.13), r2 = fract(r1*57.31 + th.y), r3 = fract(r1*131.7 + aSeed.z*17.), r4 = fract(r1*311.9 + aSeed.z*41.);
  vec2 cell = floor(root*3.6), cp = (cell + .5 + .7*(vec2(gHash(cell), gHash(cell + 40.)) - .5))/3.6; float ca = gHash(cell + 7.), cb = gHash(cell + 19.);
  #ifndef FLOWER
    root += (cp - root)*.30;
  #endif
  vec4 s = texture2D(uSite, (root - vec2(${X0}., ${Z0}.))/vec2(${W}., ${D}.)); float full = s.r*${HMAX}, gy = s.g*${YMAX};
  if (full < .02 || r4 > s.b) return;
  vec3 toCam = cameraPosition - vec3(root.x, gy, root.y); float d = length(toCam); toCam /= d; if (d > uFar) return;
  float want = min(1.25, pow(uR0/max(d, .01), uFall)), keep = smoothstep(0., .2*want, want - aSeed.z)*(1. - smoothstep(uFar*.72, uFar, d)), comp = pow(1./min(1., want), .74), farK = smoothstep(6., 30., d);
  if (keep <= 0.) return;
  float ang = ca*6.283 + (r2 - .5)*3.4; vec2 dirV = vec2(cos(ang), sin(ang)); float side = position.x, t = position.y, h = full*mix(.55, 1.2, r1*.6 + cb*.4), lean = .16 + .62*r3*r3 + .22*cb, trans = 1.;
  float ws = length(uWind); vec2 wd = uWind/max(ws, .001); float gust = smoothstep(.32, .82, gNoise(root*.11 - wd*uTime*.5)*.68 + gNoise(root*.34 - wd*uTime*1.25 + 7.)*.32), flex = smoothstep(.03, .5, h);
  vec2 bend = wd*ws*(.10 + .85*gust)*flex + vec2(sin(uTime*(2.6 + 2.2*r2) + r1*40. + root.x*1.7), cos(uTime*(3.1 + 1.9*r3) + r2*40. + root.y*1.7))*ws*(.05 + .13*gust)*flex;
  vec2 pd = root - uPlayer.xz; float pl = length(pd); bend += pd/max(pl, .05)*smoothstep(.7, .1, pl)*flex*.9;
  float w = .0125*mix(.6, 1.4, r2)*comp, px = d*uPx;
  #ifdef FLOWER
    if (r2 > s.a*(.25 + 1.5*smoothstep(.36, .74, gNoise(root*.45 + 21.)))) return;
    h = max(h*1.25, .11)*mix(.85, 1.3, r1); lean = .05 + .3*r3; w = .0034*min(comp, 3.);
  #endif
  h *= keep; vec2 B = dirV*lean + bend; float bm = length(B); B *= min(1., .92/max(bm, .001)); bm = min(bm, .92);
  vec3 flatCam = normalize(vec3(-toCam.z, 0., toCam.x) + 1e-5), sv = normalize(vec3(-dirV.y, 0., dirV.x) + vec3(r4 - .5, 0., r1 - .5)*.9); if (dot(sv, flatCam) < 0.) sv = -sv;
  sv = normalize(mix(sv, flatCam, mix(.3, .92, smoothstep(2., 24., d))));
  #define CURVE(T) vec3(B.x*(T)*(T), (T) - .48*bm*bm*(T)*(T)*(T), B.y*(T)*(T))
  vec3 off = CURVE(t)*h, tan3 = normalize(vec3(2.*B.x*t, 1. - 1.44*bm*bm*t*t, 2.*B.y*t)), base = grassTint(root)*vec3(1.05, 1.16, .94), tint = base; float ao = t;
  #ifdef FLOWER
  if (normal.x > .5) {
    float kind = fract(gNoise(root*.27 + 77.)*2.3 + r3*.35); vec3 pc = kind < .36 ? vec3(.74, .73, .69) : kind < .62 ? vec3(.74, .50, .03) : kind < .84 ? vec3(.66, .10, .30) : vec3(.34, .14, .52), ec = kind < .36 ? vec3(.62, .38, .03) : vec3(.42, .26, .03);
    float R = (kind < .36 ? .024 : .019)*mix(.8, 1.25, r2)*mix(1., 1.7, farK)*keep, cup = kind < .36 ? .1 : .5; vec3 tip = CURVE(1.)*h, ax = normalize(vec3(B.x, 1.3, B.y) + toCam*.35 + vec3(r2 - .5, 0., r4 - .5)*.8), oa = normalize(cross(ax, vec3(.31, .2, .9))), ob = cross(ax, oa);
    if (normal.x < 1.5) { float a = normal.y + r1*6.28; vec3 rd = oa*cos(a) + ob*sin(a), td = ob*cos(a) - oa*sin(a); off = tip + rd*position.x*R*cos(cup) + ax*position.x*position.x*R*sin(cup) + td*position.y*R*.26; tint = pc*mix(.72, 1.05, position.x); gNrm = normalize(ax + vec3(0., .4, 0.) - rd*sin(cup)*.5); }
    else { off = tip + (oa*cos(position.z) + ob*sin(position.z))*position.x*R*.3 + ax*(position.y*R*.22 + R*.05); tint = ec; gNrm = ax; }
    trans = 1.4; ao = 1.;
  } else {
  #endif
    float prof = min(1., (1. - pow(t, 2.4))*(.72 + .5*t)); off += sv*side*max(w*.5, px*.42)*keep*prof; vec3 pn = cross(sv, tan3); if (dot(pn, toCam) < 0.) pn = -pn; gNrm = normalize(vec3(0., mix(.95, 1.5, farK), 0.) + pn*.66 + sv*side*.42); vSide = side;
    float vary = 1. - farK*.5; tint *= mix(1., mix(.60, 1.45, r1), vary)*mix(.84, 1.18, cb); tint = mix(tint, tint*vec3(1.26, 1.10, .82), r2*.55*vary); tint = mix(tint, vec3(.34, .255, .105)*mix(.6, 1.1, r1), step(.90, r4/max(s.b, .01))*.6); tint = mix(tint, vec3(.30, .235, .095), smoothstep(.66, 1., t)*r3*.45);
  #ifdef FLOWER
  }
  #endif
  gPos = vec3(root.x, gy - .008, root.y) + off; float y = max(off.y, 0.); ao = mix(.20, 1., smoothstep(0., .92, y/max(full*.86, .03)));
  vCol = tint; vLit = vec4(mix(.10, 1., exp(-max(0., full*.8 - y)/max(uSunDir.y, .12)*3.4)), ao, trans*mix(.45, 1., t), d);
}`;

interface Level { frac: number; mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.Material>; tiles: THREE.InstancedBufferAttribute; n: number }
interface Layer { levels: Level[]; near: number; r0: number; fall: number; far: number; flower: boolean }

export class Lawn {
  readonly group = new THREE.Group();
  private x: number[] = []; private z: number[] = []; private y: number[] = []; private f: boolean[] = [];
  private layers: Layer[] = []; private px = { value: 0.002 }; private tex: THREE.DataTexture; private ctx: Ctx;
  private pv = new THREE.Matrix4(); private fr = new THREE.Frustum();
  constructor(ctx: Ctx) {
    this.ctx = ctx; this.group.name = 'town-lawn';
    const w = W / STEP, h = D / STEP, data = new Uint8Array(w * h * 4), o = [0, 0, 0, 0], tall = new Float32Array(W * D), fl = new Float32Array(W * D), ty = new Float32Array(W * D);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = X0 + (i + 0.5) * STEP, z = Z0 + (j + 0.5) * STEP; if (z < -76 && Math.abs(x) < 71 && !PITS.some(p => Math.abs(p.x - x) < 1 && Math.abs(p.z - z) < 1)) continue;
      site(x, z, o); if (o[0] < 0.02) continue; const k = (j * w + i) * 4, t = Math.floor(j * STEP) * W + Math.floor(i * STEP);
      data[k] = Math.min(255, (o[0] / HMAX) * 255); data[k + 1] = Math.min(255, (o[1] / YMAX) * 255); data[k + 2] = o[2] * 255; data[k + 3] = Math.min(255, o[3] * 255); tall[t] = Math.max(tall[t], o[0]); fl[t] = Math.max(fl[t], o[3]); ty[t] = o[1];
    }
    for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { const t = j * W + i; if (tall[t] > 0) { this.x.push(X0 + i); this.z.push(Z0 + j); this.y.push(ty[t] + 0.15); this.f.push(fl[t] > 0.2); } }
    this.tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true;
    const B = 1500, F = 11, r0 = 5.2;
    this.layer(false, 3.2, r0, 1.5, FAR, [[1, bladePatch(B, 1, 3)], [0.66, bladePatch(B, 0.66, 2)], [0.4, bladePatch(B, 0.4, 2)], [0.22, bladePatch(B, 0.22, 1)], [0.12, bladePatch(B, 0.12, 1)], [0.06, bladePatch(B, 0.06, 1)]]);
    this.layer(true, 6, 11, 1.1, FAR * 0.85, [[1, flowerPatch(F, 1, 9, 2, true)], [1, flowerPatch(F, 1, 5, 1, false)], [0.5, flowerPatch(F, 0.5, 4, 1, false)]]);
  }
  private layer(flower: boolean, near: number, r0: number, fall: number, far: number, geos: [number, THREE.InstancedBufferGeometry][]) {
    const u = this.ctx.uniforms, m = new THREE.MeshStandardMaterial({ roughness: flower ? 0.9 : 0.6, side: THREE.DoubleSide }); m.defines = { ...m.defines, ONE_LOOK: 1 }; if (flower) m.defines.FLOWER = 1;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uSite: { value: this.tex }, uPlayer: u.uPlayer, uWind: u.uWind, uTime: u.uTime, uSunDir: u.uSunDir, uPx: this.px, uR0: { value: r0 }, uFall: { value: fall }, uFar: { value: far } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <beginnormal_vertex>', 'plant();\nvec3 objectNormal = gNrm;').replace('#include <begin_vertex>', 'vec3 transformed = gPos;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunDir; varying vec3 vCol; varying vec4 vLit; varying float vSide;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vCol*(1. + (.14 - .32*smoothstep(.0, .35, abs(vSide)) + .30*smoothstep(.5, 1., abs(vSide)))*(1. - smoothstep(2., 7., vLit.w)));')
        .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          reflectedLight.directDiffuse *= vLit.x; reflectedLight.directSpecular *= vLit.x*vLit.y*.55; reflectedLight.indirectDiffuse *= vLit.y; reflectedLight.indirectSpecular *= vLit.y*vLit.y*.5;
          { float th = max(dot(-geometryViewDir, normalize((viewMatrix*vec4(uSunDir, 0.)).xyz)), 0.); th = .10 + .85*th*th + 1.3*pow(th, 8.);
            #if NUM_DIR_LIGHTS == 1 || NUM_DIR_LIGHT_SHADOWS == 2
              reflectedLight.directDiffuse += diffuseColor.rgb*vec3(1.08, 1.08, .62)*directLight.color*(RECIPROCAL_PI*th*vLit.z*vLit.x);
            #endif
          }`);
    };
    m.customProgramCacheKey = () => 'town-lawn' + flower;
    this.layers.push({ near, r0, fall, far, flower, levels: geos.map(([frac, geo]) => {
      const tiles = new THREE.InstancedBufferAttribute(new Float32Array(this.x.length * 4), 4); tiles.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aTile', tiles);
      const mesh = new THREE.Mesh(geo, m); mesh.name = 'lawn'; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; this.group.add(mesh); return { frac, mesh, tiles, n: 0 };
    }) });
  }
  update() {
    const cam = this.ctx.camera, e = cam.position, P = this.fr.planes; cam.updateMatrixWorld();
    this.fr.setFromProjectionMatrix(this.pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.px.value = (2 * Math.tan((cam.fov * Math.PI) / 360)) / this.ctx.renderer.domElement.height;
    for (const l of this.layers) for (const v of l.levels) v.n = 0;
    for (let i = 0; i < this.x.length; i++) {
      const x = this.x[i] + 0.5, y = this.y[i], z = this.z[i] + 0.5, d = Math.max(0.3, Math.hypot(x - e.x, y - e.y, z - e.z) - 0.75); if (d > FAR) continue;
      let out = false; for (let p = 0; p < 4 && !out; p++) { const q = P[p]; out = q.normal.x * x + q.normal.y * y + q.normal.z * z + q.constant < -0.95; } if (out) continue;
      for (const l of this.layers) { if (d > l.far || (l.flower && !this.f[i])) continue; let k = 0; if (d > l.near) { const want = Math.min(1, Math.pow(l.r0 / d, l.fall)); for (let c = l.levels.length - 1; c > 0; c--) if (l.levels[c].frac >= want) { k = c; break; } }
        const v = l.levels[k], a = v.tiles.array as Float32Array, o = v.n++ * 4; a[o] = x - 0.5; a[o + 1] = z - 0.5; }
    }
    for (const l of this.layers) for (const v of l.levels) { v.mesh.visible = v.n > 0; v.mesh.geometry.instanceCount = v.n; if (v.n) { v.tiles.clearUpdateRanges(); v.tiles.addUpdateRange(0, v.n * 4); v.tiles.needsUpdate = true; } }
  }
  dispose() { this.tex.dispose(); for (const l of this.layers) { (l.levels[0].mesh.material as THREE.Material).dispose(); for (const v of l.levels) v.mesh.geometry.dispose(); } this.group.removeFromParent(); }
}
