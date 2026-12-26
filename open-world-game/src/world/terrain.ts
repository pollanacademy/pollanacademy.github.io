import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import { heightAt } from '../core/ground.ts';
import { SEA_Y } from '../core/town.ts';
import { TOUCH } from '../core/device.ts';
import { Strip } from '../town/bands.ts';
import { COTTAGE, PATHS, POND, WATER_Y, YARD, pondDist } from '../core/layout.ts';
import { NOISE_FAST, NOISE_GLSL, NOISE_UNIFORMS } from '../core/noise.ts';
import { L, LAYERS } from './bake.ts';
import type { Shared } from './materials.ts';

const PLAY = { x0: -50, z0: -24, x1: 46, z1: 60 };
/** How far the ground mesh runs past the play area; the environment's hills take over from there. */
const REACH = 135;

/** Cell edges: `step` inside the gardens, growing to `far` beyond them, never wider than `mid` until `keep`. */
function axis(a: number, b: number, step: number, reach: number, lowEnd = -reach + a, keepLo = 0, keepHi = 0, mid0 = 2.4): number[] {
  const n = Math.round((b - a) / step), mid = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), lo: number[] = [], hi: number[] = [];
  let v = a, s = step;
  while (v > lowEnd) { s = Math.min(v > keepLo ? mid0 : 9, s * 1.16); v -= s; lo.unshift(v); }
  v = b; s = step;
  while (v < b + reach) { s = Math.min(v < keepHi ? mid0 : 9, s * 1.16); v += s; hi.push(v); }
  return [...lo, ...mid, ...hi];
}

export class Terrain {
  private grid!: Float32Array; private gw = 0; private gh = 0; private step: number;
  private low: boolean;
  constructor(low: boolean) { this.low = low; this.step = low ? 1 : 0.5; }

  /** Fast bilinear height inside the play area, exact outside. */
  sample = (x: number, z: number): number => {
    const fx = (x - PLAY.x0) * 2, fz = (z - PLAY.z0) * 2, i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= this.gw - 1 || j >= this.gh - 1) return heightAt(x, z);
    const u = fx - i, v = fz - j, g = this.grid, k = j * this.gw + i;
    return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + this.gw] * (1 - u) + g[k + this.gw + 1] * u) * v;
  };

  prepare() {
    this.gw = (PLAY.x1 - PLAY.x0) * 2 + 1; this.gh = (PLAY.z1 - PLAY.z0) * 2 + 1; this.grid = new Float32Array(this.gw * this.gh);
    for (let j = 0; j < this.gh; j++) for (let i = 0; i < this.gw; i++) this.grid[j * this.gw + i] = heightAt(PLAY.x0 + i / 2, PLAY.z0 + j / 2);
  }

  /** Squares that share one set of vertices, so most of the land can be left out of a picture. */
  build(ctx: Ctx, s: Shared, only?: { x0: number; z0: number; x1: number; z1: number }): THREE.Group {
    const m0 = this.low ? 3 : 1.6, even = (a: number, b: number) => { const n = Math.ceil((b - a) / m0); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
    const X = only ? even(only.x0, only.x1) : axis(PLAY.x0, PLAY.x1, this.step, REACH, PLAY.x0 - REACH, -90, 90, m0), Z = only ? even(only.z0, only.z1) : axis(PLAY.z0, PLAY.z1, this.step, REACH, -300, -196, 0, m0), w = X.length, h = Z.length;
    const pos = new Float32Array(w * h * 3), nor = new Float32Array(w * h * 3), pond = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, x = X[i], z = Z[j];
      pos[k * 3] = x; pos[k * 3 + 1] = this.sample(x, z); pos[k * 3 + 2] = z;
      pond[k] = Math.abs(x - POND.x) < 14 && Math.abs(z - POND.z) < 12 ? Math.min(4, pondDist(x, z)) : 4;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = Math.max(0, i - 1), b = Math.min(w - 1, i + 1), c = Math.max(0, j - 1), d = Math.min(h - 1, j + 1), k = j * w + i;
      const dx = (pos[(j * w + b) * 3 + 1] - pos[(j * w + a) * 3 + 1]) / (X[b] - X[a]), dz = (pos[(d * w + i) * 3 + 1] - pos[(c * w + i) * 3 + 1]) / (Z[d] - Z[c]), l = Math.hypot(dx, 1, dz);
      nor[k * 3] = -dx / l; nor[k * 3 + 1] = 1 / l; nor[k * 3 + 2] = -dz / l;
    }
    const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 3), aPond: new THREE.BufferAttribute(pond, 1) }, mat = this.material(ctx, s), out = new THREE.Group(); out.name = 'land';
    const cuts = (A: number[]) => { const o = [0]; A.forEach((v, i) => { if (i === A.length - 1 || v - A[o[o.length - 1]] > (this.low ? 130 : 64)) o.push(i); }); return o; }, CX = cuts(X), CZ = cuts(Z);
    const piece = (i0: number, i1: number, j0: number, j1: number, st: number, name: string) => {
      const I = [], J = []; for (let i = i0; i < i1; i += st) I.push(i); I.push(i1); for (let j = j0; j < j1; j += st) J.push(j); J.push(j1);
      const idx = new Uint32Array((I.length - 1) * (J.length - 1) * 6), box = new THREE.Box3(), v = new THREE.Vector3(); let q = 0;
      for (const j of J) for (const i of I) box.expandByPoint(v.fromArray(pos, (j * w + i) * 3));
      for (let j = 0; j + 1 < J.length; j++) for (let i = 0; i + 1 < I.length; i++) { const a = J[j] * w + I[i], b = J[j] * w + I[i + 1], c = J[j + 1] * w + I[i], d = J[j + 1] * w + I[i + 1]; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
      const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k as keyof typeof at]); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'terrain'; m.matrixAutoUpdate = false; m.userData.lod = name; out.add(m);
    };
    for (let j = 0; j + 1 < CZ.length; j++) { const garden = Z[CZ[j + 1]] > -24; for (let i = 0; i + 1 < CX.length; i++) { piece(CX[i], CX[i + 1], CZ[j], CZ[j + 1], 1, garden ? 'fine' : ''); if (garden) piece(CX[i], CX[i + 1], CZ[j], CZ[j + 1], 4, 'coarse'); } }
    if (TOUCH || ctx.quality.beat) { const l = [...out.children] as THREE.Mesh[]; out.clear(); const strip = new Strip(l, 'terrain'); strip.userData.tiles = l; out.add(strip); }
    return out;
  }

  private material(ctx: Ctx, s: Shared) {
    const m = new THREE.MeshStandardMaterial({ roughness: 1 });
    const f1 = (n: number) => n.toFixed(4);
    let path = 'float pathD(vec2 p){ float b = 1e3; vec2 a, v; float t;\n';
    for (const P of PATHS) for (let i = 0; i + 1 < P.pts.length; i++) {
      const [ax, az] = P.pts[i], [bx, bz] = P.pts[i + 1];
      path += `a = vec2(${f1(ax)},${f1(az)}); v = vec2(${f1(bx - ax)},${f1(bz - az)}); t = clamp(dot(p - a, v)/dot(v, v), 0., 1.); b = min(b, length(p - a - v*t) - ${f1(P.half)});\n`;
    }
    path += 'return b; }';
    const low = this.low;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, s, ctx.mask.uniforms, NOISE_UNIFORMS);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPond; varying float vPond; varying vec3 vWp; varying vec3 vWn;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPond = aPond; vWp = position; vWn = normal;');
      let f = sh.fragmentShader;
      f = f.replace('#include <common>', `#include <common>
        uniform highp sampler2DArray uAlb, uNrm; uniform vec2 uTile[${LAYERS}]; uniform float uGrassFar;
        uniform sampler2D uCutMask; uniform vec2 uMaskOrigin, uMaskSize;
        varying float vPond; varying vec3 vWp; varying vec3 vWn;
        ${NOISE_FAST} ${path}
        float rectD(vec2 p, vec4 r){ vec2 c = (r.xy + r.zw)*.5, q = abs(p - c) - (r.zw - r.xy)*.5; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
        // two offset copies picked by slow noise, so no repeat shows
        void layer(int L, vec2 p, vec2 dx, vec2 dy, out vec4 a, out vec4 n){
          vec2 uv = p*uTile[L]; dx *= uTile[L]; dy *= uTile[L];
          float k = gNoise(uv*.55 + float(L)*7.)*7., i = floor(k), q = k - i; vec2 oa = fract(sin(vec2(3., 7.)*(i + 1.))*43.7), ob = fract(sin(vec2(3., 7.)*(i + 2.))*43.7);
          vec4 a0 = textureGrad(uAlb, vec3(uv + oa, float(L)), dx, dy), a1 = textureGrad(uAlb, vec3(uv + ob, float(L)), dx, dy);
          q = smoothstep(.25, .75, q + .25*(a1.a - a0.a)); a = mix(a0, a1, q);
          ${low || TOUCH ? 'n = textureGrad(uNrm, vec3(uv + (q < .5 ? oa : ob), float(L)), dx, dy);' : 'n = mix(textureGrad(uNrm, vec3(uv + oa, float(L)), dx, dy), textureGrad(uNrm, vec3(uv + ob, float(L)), dx, dy), q);'} }`);
      f = f.replace('#include <map_fragment>', `
        vec2 P = vWp.xz, dPx = dFdx(P), dPy = dFdy(P); float dist = length(vViewPosition);
        float n0 = gNoise(P*.23), n1 = gNoise(P*1.1 + 5.), n2 = gNoise(P*4.3 + 9.), n3 = gNoise(P*13. + 2.); float nz = n1*.5 + n2*.32 + n3*.18;
        vec2 mUv = (P - uMaskOrigin)/uMaskSize; vec2 ms = texture2D(uCutMask, mUv).rg*step(0., mUv.x)*step(mUv.x, 1.)*step(0., mUv.y)*step(mUv.y, 1.);
        float outD = length(max(max(vec2(-52., -26.) - P, P - vec2(48., 62.)), 0.));
        float grow = smoothstep(.01, .22, ms.g), tall = max(smoothstep(.13, .45, ms.r), smoothstep(.78, .96, ms.r/max(ms.g, .02))); // short because uncut edge, not because mown
        float inProp = step(-46.2, P.x)*step(P.x, 42.2)*step(-10.2, P.y)*step(P.y, 56.2);
        inProp *= 1. - (P.y > 20. ? step(28.2, abs(P.x)) : 0.);
        float home = smoothstep(.3, -.3, rectD(P, vec4(-12.2, -20.4, 12.2, -9.8)) + (n1 - .5)*.8);
        float yd = smoothstep(.10, -.10, rectD(P, vec4(${f1(YARD.x0 + 0.12)}, ${f1(YARD.z0 + 0.02)}, ${f1(YARD.x1 - 0.12)}, ${f1(YARD.z1 - 0.1)})) + (nz - .5)*.30);
        float pd = pathD(P); float wPath = smoothstep(.30, -.10, pd + (nz - .5)*.38)*step(P.y, 10.2);
        // the path runs out over the gravel as a dusty track
        float bare = inProp*(1. - grow)*(1. - yd);
        float wS = P.y < -118. ? smoothstep(-.18, -.62, vWp.y + (nz - .5)*.5) : 0., green = smoothstep(.8, -.8, rectD(P, vec4(-74., -141., 74., -56.)) + (n1 - .5)*1.6)*(1. - wS);
        float mud = smoothstep(1.34, 1.08, vPond + (nz - .5)*.16);
        float wG = yd, wD = max(max(wPath, mud), bare*(.45 + .5*n2))*(1. - yd*.9);
        float rest = max(0., 1. - wG - wD);
        float cutw = grow*(1. - tall); float lawn = max(max(cutw, home*(1. - wD)), green*(1. - wD)); rest *= 1. - wS; wD *= 1. - wS;
        float wT = rest*lawn, wM = rest*(1. - lawn);
        // worn edges: weeds and grit creep over the yard rim
        wM += yd*smoothstep(.62, .80, n1*.5 + n2*.3 + .42*smoothstep(-1.6, -.1, rectD(P, vec4(-12., 9.6, 12., 20.))))*.9;
        wD += yd*smoothstep(.60, .85, n0*.6 + n1*.4)*.40;
        vec4 aG = vec4(0.), nG = vec4(.5,.5,.9,1.), aD = aG, nD = nG, aT = aG, nT = nG, aM = aG, nM = nG;
        if (wG > .004) layer(${L.gravel}, P, dPx, dPy, aG, nG);
        if (wD > .004) layer(${L.dirt}, P, dPx, dPy, aD, nD);
        if (wT > .004) layer(${L.turf}, P, dPx, dPy, aT, nT);
        if (wM > .004) layer(${L.thatch}, P, dPx, dPy, aM, nM);
        vec4 W = vec4(wG, wD, wT, wM); vec4 H = vec4(aG.a*1.1, aD.a, aT.a, aM.a*.9);
        vec4 q4 = W + H*.55*step(.004, W); float top = max(max(q4.x, q4.y), max(q4.z, q4.w)) - .28; W = max(q4 - top, 0.)*step(.004, W); W /= max(1e-4, W.x + W.y + W.z + W.w);
        vec3 tint = grassTint(P);
        // near the player the blades cover the thatch; far off the ground itself must read as grass
        float far = smoothstep(uGrassFar*.55, uGrassFar, dist); float under = inProp*tall*(1. - far);
        float ragged = .72 + .56*(n0*.35 + n1*.4 + n2*.25);
        vec3 cM = aM.rgb*tint*mix(2.7*ragged, 1.0, under); cM = mix(cM, aD.rgb*.0 + vec3(.052, .040, .022)*(.4 + 1.2*aM.a), under*.42);
        cM = mix(cM, aM.rgb*vec3(.30, .25, .11), (1. - inProp)*(1. - home)*smoothstep(.45, .85, n0*.55 + n1*.45)*.55);
        vec3 cT = aT.rgb*mix(tint, vec3(.125, .175, .040), .35)*3.1*(.86 + .28*n1);
        vec3 cD = aD.rgb*(.78 + .4*n1); cD *= mix(vec3(1.), vec3(.40, .37, .31), mud);
        vec3 cG = aG.rgb*mix(vec3(1.02, 1., .97), vec3(1.05, .97, .86), n0)*(.80 + .36*n0)*mix(1., .74, smoothstep(.45, .8, n1*.7 + n0*.3));
        ${TOUCH ? 'if (outD > 6.) ' : ''}cM = mix(cM, grassTint(P*.3)*(.55 + .85*aM.r)*(.85 + .3*n1), smoothstep(6., 40., outD));
        diffuseColor.rgb = cG*W.x + cD*W.y + cT*W.z + cM*W.w;
        vec4 aS = vec4(0.), nS = vec4(.5,.5,.9,1.); float damp = 0.;
        if (wS > .004) { layer(${L.sand}, P, dPx, dPy, aS, nS); damp = smoothstep(${f1(SEA_Y + 0.42)}, ${f1(SEA_Y + 0.10)}, vWp.y + (n0 - .5)*.22); vec3 cS = aS.rgb*(.84 + .26*n0)*(.92 + .14*n1);
          ${low ? '' : `// ripples only lie here and there; the rest is trodden smooth, with footprints
          float sm = smoothstep(.34, .60, gNoise(P*vec2(.16, .22) + 4.)*.7 + n1*.3); cS = mix(cS, vec3(.60, .47, .305)*(.80 + .30*n0 + .16*(n2 - .5) + .14*(n3 - .5)), .82*sm); nS.xy = mix(nS.xy, vec2(.5) + (vec2(n2, n3) - .5)*.10, .82*sm);
          vec2 tr = vec2(P.x*.45 + sin(P.y*.23)*1.3, P.y*.45 + sin(P.x*.31)*1.5); for (int k = 0; k < 2; k++) { vec2 fp = (k == 0 ? P : P.yx + 3.7)*vec2(1.45, 2.7), fi = floor(fp), fq = fract(fp) - .5 - (vec2(gHash(fi), gHash(fi + 8.)) - .5)*.35; float an = (gHash(fi + 21.) - .5)*1.6; fq = mat2(cos(an), -sin(an), sin(an), cos(an))*(fq/vec2(1.45, 2.7)); float tread = step(.62, gHash(fi + 55.))*smoothstep(.45, .62, gNoise(tr + float(k)*9.)); float e = length(fq/vec2(.135, .058)); float dent = tread*smoothstep(1.25, .7, e), rim = tread*smoothstep(.35, .0, abs(e - 1.2)); cS *= 1. - .26*dent + .10*rim; nS.xy += dent*fq*vec2(2.2, 3.6); }`} cS = mix(cS, cS*vec3(.46, .42, .38), damp); diffuseColor.rgb = mix(diffuseColor.rgb, cS, wS); }
        float hd = rectD(P, vec4(${f1(COTTAGE.x - COTTAGE.w / 2)}, ${f1(COTTAGE.z - COTTAGE.d / 2)}, ${f1(COTTAGE.x + COTTAGE.w / 2)}, ${f1(COTTAGE.z + COTTAGE.d / 2)}));
        float gAo = mix(.35, 1., smoothstep(-.1, .9, hd))*mix(1., .55, under);
        vec4 nn = mix(nG*W.x + nD*W.y + nT*W.z + nM*W.w, mix(nS, vec4(.5, .5, .30, 1.), damp*.85), wS);
        float wet = mud*smoothstep(1.30, 1.02, vPond);`);
      f = f.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(nn.b, .28, wet*.8);');
      f = f.replace('#include <normal_fragment_maps>', `
        { vec2 t = (nn.xy*2. - 1.)*mix(1., .35, smoothstep(12., 60., dist)); ${TOUCH ? 'if (W.w > .01) ' : ''}t += (vec2(gNoise(P*2.1 + .4) - gNoise(P*2.1 - .4), gNoise(P*2.1 + vec2(-.4,.4)) - gNoise(P*2.1 + vec2(.4,-.4))))*.35*W.w;
          normal = normalize((viewMatrix*vec4(normalize(vWn + vec3(t.x, 0., t.y)), 0.)).xyz); }`);
      f = f.replace('#include <aomap_fragment>', `
        float gc = mix(.5, 1., nn.a)*gAo; reflectedLight.indirectDiffuse *= gc; reflectedLight.indirectSpecular *= gc*mix(.5, 1., W.x + wet); reflectedLight.directDiffuse *= mix(.62, 1., nn.a); reflectedLight.directSpecular *= mix(.35, 1., min(1., W.x + wet + damp*wS));`);
      sh.fragmentShader = f;
    };
    m.customProgramCacheKey = () => `world-ground-${low}`;
    return m;
  }
}

/** The pond surface: ripples, sky mirror, bank reflection, tint by depth. */
export function buildWater(ctx: Ctx, ground: (x: number, z: number) => number): THREE.Mesh {
  const seg = 84, R = [0, 0.2, 0.4, 0.55, 0.7, 0.82, 0.9, 0.95, 1, 1.05, 1.1, 1.15], pos: number[] = [], dep: number[] = [], idx: number[] = [];
  for (const p of R) for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2, k = p * (1 + 0.07 * Math.sin(a * 3 + 1) + 0.045 * Math.sin(a * 5 + 2.2)), x = POND.x + Math.cos(a) * POND.rx * k, z = POND.z + Math.sin(a) * POND.rz * k;
    pos.push(x, WATER_Y, z); dep.push(p > 1.14 ? -0.05 : WATER_Y - ground(x, z)); // the land drops away again to the north, so the film ends here
  }
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDepth', new THREE.Float32BufferAttribute(dep, 1));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.07, transparent: true, depthWrite: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: ctx.uniforms.uTime, uWind: ctx.uniforms.uWind });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDepth; varying float vDepth; varying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDepth = aDepth; vWp = position;');
    let f = sh.fragmentShader;
    f = f.replace('#include <common>', `#include <common>\nvarying float vDepth; varying vec3 vWp; uniform float uTime; uniform vec2 uWind;\n${NOISE_GLSL}
      float wv(vec2 p, float t){ return gNoise(p*1.3 + uWind*t*.5)*.55 + gNoise(p.yx*3.1 - vec2(t*.32, t*.21))*.26 + gNoise(p*7.3 + vec2(t*.5, -t*.4))*.10; }
      float ring(vec2 p, float t){ float c = floor(t/7.), a = fract(t/7.)*7.; vec2 o = vec2(${POND.x.toFixed(1)}, ${POND.z.toFixed(1)}) + (vec2(gHash(vec2(c, 3.)), gHash(vec2(c, 8.))) - .5)*vec2(9., 6.5); float d = length(p - o) - a*.55; return sin(d*16.)*exp(-d*d*9.)*exp(-a*.75)*.10; }`);
    f = f.replace('#include <map_fragment>', `
      float dpt = max(vDepth, 0.) ; float murk = 1. - exp(-dpt*4.2);
      vec3 body = mix(vec3(.150, .135, .062), vec3(.018, .036, .020), murk); diffuseColor.rgb = body;`);
    f = f.replace('#include <normal_fragment_maps>', `
      { vec2 p = vWp.xz; float t = uTime, e = .05; float h = wv(p, t) + ring(p, t) + ring(p + 1.3, t + 3.1), hx = wv(p + vec2(e, 0.), t) + ring(p + vec2(e, 0.), t) + ring(p + 1.3 + vec2(e, 0.), t + 3.1), hz = wv(p + vec2(0., e), t) + ring(p + vec2(0., e), t) + ring(p + 1.3 + vec2(0., e), t + 3.1);
        float calm = .055*smoothstep(0., .25, vDepth + .08); normal = normalize((viewMatrix*vec4(normalize(vec3((h - hx)/e*calm, 1., (h - hz)/e*calm)), 0.)).xyz); }`);
    f = f.replace('#include <aomap_fragment>', `
      vec3 V = normalize(vViewPosition); vec3 R = (vec4(reflect(-V, normal), 0.)*viewMatrix).xyz; float nv = saturate(dot(normal, V)); float fr = .02 + .98*pow(1. - nv, 5.);
      // the far bank and its trees, mirrored
      float az = atan(R.z, R.x); float line = .16 + .16*gNoise(vec2(az*7., 3.)) + .10*gNoise(vec2(az*23., 9.)); float bank = smoothstep(line + .05, line - .05, R.y);
      vec3 bankC = mix(vec3(.060, .078, .026), vec3(.022, .034, .012), gNoise(vec2(az*40., R.y*30.)));
      #ifdef USE_ENVMAP
        reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, bankC*fr*1.6, bank*.85);
      #else
        reflectedLight.indirectSpecular = mix(mix(vec3(.70, .76, .78), vec3(.24, .42, .72), saturate(R.y*1.5)), bankC*1.6, bank*.85)*fr;
      #endif`);
    f = f.replace('#include <opaque_fragment>', `
      { float cover = mix(.30, .97, murk); float a = mix(cover, 1., fr)*smoothstep(-.004, .035, vDepth); diffuseColor.a = a; }
      #include <opaque_fragment>`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'world-water';
  const mesh = new THREE.Mesh(g, m); mesh.name = 'pond'; mesh.receiveShadow = true; mesh.renderOrder = 1; mesh.matrixAutoUpdate = false;
  return mesh;
}
