/**
 * Penguin Mountain: limestone cliffs with forest on every ledge that together look like a sitting penguin. The shape is in ./peak.ts.
 * Seen from everywhere it is one mesh; a finer one takes its place when the player comes near. Trees on it are planted with the woods.
 */
import * as THREE from 'three';
import { AIR_GLSL } from '../env/air.ts';
import type { Collider } from '../core/collide.ts';
import { heightAt } from '../core/ground.ts';
import { rng } from '../core/noise.ts';
import type { Ctx, QualityId } from '../core/types.ts';
import { L, LAYERS } from '../world/bake.ts';
import type { Shared } from '../world/materials.ts';
import { EYES, PEAK, POOL, breast, fallAt, growRock, n3, peakAt, toLocal, toWorld, treeShare, type Rock } from './peak.ts';
import { SQUARE } from './plan.ts';
import { claim, register } from './squares.ts';
import { EXTRA } from './woods.ts';

const f1 = (n: number) => { const s = n.toFixed(4); return s; };
/** Cells of the mesh in metres (far, near), how far the near one is used, and how much of the air lies before the mountain: a landmark stays clearer than the hills. */
const LEVEL: Record<QualityId, { far: number; near: number; fine: number; at: number; air: number; puffs: number }> = {
  low: { far: 12, near: 7, fine: 0.3, at: 520, air: 0.45, puffs: 8 }, medium: { far: 9, near: 4.6, fine: 0.7, at: 620, air: 0.5, puffs: 14 }, high: { far: 7, near: 3.2, fine: 1, at: 800, air: 0.55, puffs: 20 }, ultra: { far: 6, near: 3, fine: 1, at: 900, air: 0.6, puffs: 24 },
};

/** Four different noises in one small block of texture that repeats every 32 cells. */
function noiseBlock(): THREE.Data3DTexture {
  const n = 32, d = new Uint8Array(n * n * n * 4), R = rng(71); for (let i = 0; i < d.length; i++) d[i] = R() * 256;
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const NOISE = /* glsl */ `uniform highp sampler3D uRock;
  vec4 rk(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*(3. - 2.*f); return texture(uRock, (i + f + .5)/32.); }`;

function rockMaterial(s: Shared, block: THREE.Data3DTexture, q: QualityId): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 }), low = q === 'low';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, s, { uRock: { value: block } });
    const put = (t: string, a: string, b: string) => { if (!t.includes(a)) throw new Error('rock shader: ' + a); return t.replace(a, b); };
    sh.vertexShader = put(put(put(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec2 aLit; varying vec2 vLit; varying vec3 vWp, vWn;'), '#include <begin_vertex>', '#include <begin_vertex>\nvWp = position; vWn = normal; vLit = aLit;'), '#include <fog_vertex>', `#include <fog_vertex>\n#ifdef USE_FOG\nvFogView *= mix(1., ${f1(LEVEL[q].air)}, smoothstep(150., 800., length(vFogView)));\n#endif`);
    let f = put(sh.fragmentShader, '#include <common>', `#include <common>${AIR_GLSL}
      uniform highp sampler2DArray uAlb, uNrm; uniform vec2 uTile[${LAYERS}]; varying vec2 vLit; varying vec3 vWp, vWn; ${NOISE}`);
    f = put(f, '#include <map_fragment>', `
      vec3 d0 = vWp - vec3(${f1(PEAK.x)}, ${f1(PEAK.y)}, ${f1(PEAK.z)}), P = vec3(d0.x*${f1(PEAK.fz)} - d0.z*${f1(PEAK.fx)}, d0.y, d0.x*${f1(PEAK.fx)} + d0.z*${f1(PEAK.fz)}), N = normalize(vWn);
      float dist = length(vViewPosition), near = 1. - smoothstep(60., 220., dist), as = abs(P.x), y = P.y;
      vec4 a = rk(P/30.), b = rk(P/vec3(8., 13., 8.)), c = rk(P/vec3(3.2, 38., 3.2)), e = rk(P/vec3(62., 10.5, 62.)), g = rk(P/vec3(68., 3.3, 68.) + a.x), h = rk(P/5.);
      float w = (a.x - .5)*46. + (b.x - .5)*22.;
      // where the stone is pale: a fresh wall in front, a scar round each cave
      float k0 = length(vec2((as + w*.55)/(66. + 20.*smoothstep(150., 50., y + w*.6)), (y + w*.6 - 92.)/100.)), pale = smoothstep(1.03, .95, k0)*smoothstep(0., 20., P.z + w*.5);
      vec2 q0 = vec2(as - ${f1(EYES[1][0])}, y - ${f1(EYES[1][1])}); float front = smoothstep(22., 34., P.z), scar = length(vec2(q0.x + 1., q0.y + 2.)/(q0.y > 0. ? vec2(18.5, 15.) : vec2(20.5, 22.))) + w*.026;
      pale = max(max(pale, smoothstep(1.12, .9, scar)*front), smoothstep(92., 106., P.z + w*.4)*smoothstep(58., 40., y + w*.4)*.85); float scar0 = smoothstep(1.12, .9, scar)*front; float cave = smoothstep(1.2, .8, length(q0*vec2(1., q0.y > 0. ? 1.25 : .9))/8.)*front;
      float bt = clamp((P.z - 40.)/62., 0., 1.), by = 226. - 13.*bt*bt, beak = smoothstep(47., 57., P.z + w*.1)*smoothstep(20.5, 16., length(vec2(P.x/1.9, y - by))), feet = smoothstep(100., 112., P.z + w*.5)*smoothstep(44., 30., y + w*.5)*.12;
      // beds of stone, streaks where water runs, rust
      float bed = e.x*.45 + g.x*.55, k = (.50 + .88*bed)*(.82 + .36*c.x)*(.86 + .28*b.y), up = N.y + (b.z - .5)*.40 + (h.z - .5)*.22, steep = smoothstep(.78, .42, N.y);
      vec4 v = rk(P/vec3(9., 95., 9.) + 3.); vec3 dark = mix(vec3(.092, .090, .082), vec3(.185, .176, .152), b.y)*k*mix(1.75, 1., smoothstep(180., 650., dist)), white = mix(vec3(.56, .53, .47), vec3(.72, .695, .64), bed)*(.50 + .50*k), rust = vec3(.46, .30, .15)*k;
      white = mix(white, rust, smoothstep(.56, .82, c.y*.6 + b.y*.4)*.65); white = mix(white, vec3(.150, .148, .140), smoothstep(.50, .74, c.z*.68 + b.w*.32)*.55*(1. - scar0)); white = mix(white, vec3(.20, .20, .19), smoothstep(.52, .70, v.x)*.6*(1. - scar0));
      vec3 col = mix(dark, white, pale); col = mix(col, mix(vec3(.40, .225, .075), vec3(.56, .345, .12), bed)*k, max(beak, feet));
      // height of the stone in metres: ribs and gullies worn by rain, broken beds, chips. Light and dirt both follow from it
      float wv = a.y*2.6 + e.y*3. + b.w*.8, tb = y/9.5 + wv*1.5, qb = fract(tb), wide = clamp(dist*.0011, 0., .5), ln = (smoothstep(.15 + wide, 0., qb) + smoothstep(.95 - wide, 1., qb))*smoothstep(.48, .70, b.w*.6 + h.w*.4)*(1. - .6*wide); vec4 jv = rk(P/vec3(7., 40., 7.) + 11.);
      float jt = smoothstep(.05 + wide*.1, 0., abs(jv.x - .5))*smoothstep(.40, .62, b.x); col *= (1. - .30*min(ln, 1.)*steep)*(1. - .12*jt*steep);
      float px = max(length(dFdx(vWp)), length(dFdy(vWp))), w1 = 1. - smoothstep(.5, 1.7, px), w3 = 1. - smoothstep(.6, 1.9, px), w4 = 1. - smoothstep(.2, .7, px); vec4 h3 = rk(P/vec3(1.9, 2.6, 1.9) + 5.); float r1 = abs(c.x*2. - 1.), r2 = abs(b.z*2. - 1.), r3 = abs(h.y*2. - 1.), r4 = abs(h3.x*2. - 1.), Hm = r1*1.9*steep*w1 + r2*2.4*(1. - smoothstep(1.4, 5., px)) + r3*1.5*w3 + r4*.75*w4 - (min(ln, 1.)*.55 + jt*.2)*steep*w3, rough = .92;
      float cav = smoothstep(.55, .06, r1*.35*steep + r2*.35 + r3*.3 + r4*.12); col *= 1. - .42*cav;
      vec3 tn = vec3(0.); if (near > 0.) { // close by: the stone itself
        vec4 h2 = rk(P/1.3 + 7.); col *= mix(1., .80 + .40*h2.x, near); Hm += (abs(h2.y*2. - 1.)*.30 + h2.z*.12)*near*(1. - smoothstep(.08, .3, px)); vec3 an = abs(N); vec2 R = an.x > an.z ? vWp.zy : vWp.xy, X = dFdx(R), Y = dFdy(R); if (an.y > .75) { R = vWp.xz; X = dFdx(R); Y = dFdy(R); }
        vec2 u = R*uTile[${L.dirt}]*.55; X *= uTile[${L.dirt}]*.55; Y *= uTile[${L.dirt}]*.55; vec4 tA = textureGrad(uAlb, vec3(u, ${L.dirt}.), X, Y)${low ? '' : `, tN = textureGrad(uNrm, vec3(u, ${L.dirt}.), X, Y)`}; col *= mix(1., .60 + .75*tA.a, near);${low ? '' : ' tn = vec3((tN.x*2. - 1.)*(an.x > an.z ? 0. : 1.), tN.y*2. - 1., (tN.x*2. - 1.)*(an.x > an.z ? 1. : 0.))*.6*near;'} }
      // the bed of the waterfall is wet and black with algae
      float fx = P.x - (80. + 9.*sin(y/27.) + .05*(120. - y)) + w*.12, wet = exp(-fx*fx/150.)*smoothstep(174., 160., y)*smoothstep(0., 10., P.z); col = mix(col, col*.34 + vec3(.004, .006, .003), wet*.9); rough = mix(rough, .38, wet);
      // moss and bushes wherever rain stays; from afar they are the forest
      float veil = smoothstep(${low ? '260., 520.' : '900., 1900.'}, dist), gr = smoothstep(.20 - .14*veil, .54 - .16*veil, up)*(1. - .8*pale*(1. - smoothstep(.45, .72, up)))*(1. - .55*beak)*(1. - .75*feet)*(1. - cave); gr *= mix(1., smoothstep(.36, .60, h.w*.45 + b.z*.35 + h3.x*.2), near*.8);
      vec3 moss = mix(vec3(.034, .056, .014), vec3(.082, .112, .026), h.x*.6 + b.x*.4)*(.7 + .6*b.y)*mix(1.55, 1., smoothstep(180., 650., dist))*mix(1., .55 + .9*h3.z, near); moss = mix(moss, vec3(.026, .050, .016)*(.6 + .9*h.y), veil); col = mix(col, moss, gr); col = mix(col, vec3(.011, .011, .013), cave); Hm += gr*(h.w*1.6*w3 + h3.y*.9*w4);
      diffuseColor.rgb = col;`);
    f = put(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = rough;');
    f = put(f, '#include <normal_fragment_maps>', `{ vec3 n0 = normalize((viewMatrix*vec4(normalize(N + tn), 0.)).xyz), sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), rx = cross(sy, n0), ry = cross(n0, sx); float det = dot(sx, rx); vec3 gd = sign(det)*(dFdx(Hm)*rx + dFdy(Hm)*ry); float gl = length(gd)/max(abs(det), 1e-6); gd *= min(1., 1.15/max(gl, 1e-4)); normal = normalize(abs(det)*n0 - gd*mix(1., .7, smoothstep(300., 1500., dist))); }`);
    f = put(f, '#include <aomap_fragment>', `
      float dk = max(vLit.x, .95*scar0*(1. - cave))*(1. - .12*jt*steep)*(1. - .3*min(ln, 1.)*steep); dk = mix(dk, 1., .38*(1. - smoothstep(180., 650., dist))*(1. - cave)); reflectedLight.indirectDiffuse *= dk; reflectedLight.indirectSpecular *= dk*mix(.25, 1., wet); reflectedLight.directDiffuse *= vLit.y*mix(.65, 1., vLit.x); reflectedLight.directSpecular *= vLit.y*mix(.3, 1., wet);
      // light thrown back by the bright land in front
      reflectedLight.indirectDiffuse += uAir[7]*diffuseColor.rgb*(vec3(.20, .19, .14)*vLit.x + vec3(.34)*scar0 + vec3(.14)*pale);`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `mountain-${q}`; return m;
}

/** Waterfall, pool and mist in one draw. aWhat: 0 pool, 1 falling water (last number 1: the thin veil round it), 2 mist, 3 spray that rises where water lands (position is the middle of the puff, uv its corners). */
function waterMaterial(ctx: Ctx, block: THREE.Data3DTexture, q: QualityId): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
  m.onBeforeCompile = sh => {
    sh.uniforms.uRock = { value: block }; sh.uniforms.uTime = ctx.uniforms.uTime;
    const put = (t: string, a: string, b: string) => { if (!t.includes(a)) throw new Error('fall shader: ' + a); return t.replace(a, b); };
    sh.vertexShader = put(put(put(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec4 aWhat; varying vec4 vWhat; varying vec3 vWp; varying vec2 vQ; uniform float uTime;'), '#include <begin_vertex>', `vec3 transformed = position; vWhat = aWhat; vQ = uv;
      if (aWhat.x > 1.5) { vec3 v = normalize(cameraPosition - position), r = normalize(vec3(v.z, 0., -v.x)), t = cross(v, r); float big = 1.; if (aWhat.x > 2.5) { float p = fract(uTime*.11 + aWhat.w*7.3); big = .55 + .75*p; transformed.y += p*aWhat.z*.9; vWhat.y = sin(3.1416*p); }
        transformed += (r*uv.x*aWhat.y + t*uv.y*aWhat.z)*big + vec3(sin(uTime*.05 + aWhat.w*9.), 0., cos(uTime*.04 + aWhat.w*7.))*min(4., aWhat.y*.14); }
      vWp = transformed;`), '#include <fog_vertex>', `#include <fog_vertex>\n#ifdef USE_FOG\nvFogView *= ${f1(LEVEL[q].air)};\n#endif`);
    sh.fragmentShader = put(put(sh.fragmentShader, '#include <common>', `#include <common>\nvarying vec4 vWhat; varying vec3 vWp; varying vec2 vQ; uniform float uTime; ${AIR_GLSL} ${NOISE}`), '#include <map_fragment>', `
      vec3 V = normalize(cameraPosition - vWp); float D = distance(cameraPosition, vWp);
      if (vWhat.x < .5) { // pool: green and clear, broken by rings where the water comes down
        float r = length(vQ), foam = smoothstep(.55, .12, r + (rk(vec3(vWp.xz*.35, uTime*.5)).x - .5)*.5); vec4 n = rk(vec3(vWp.xz*.6 + uTime*.12, uTime*.35)), n2 = rk(vec3(vWp.zx*1.7 - uTime*.2, uTime*.6)); vec3 N = normalize(vec3((n.x + n2.x - 1.)*.12, 1., (n.y + n2.y - 1.)*.12)); float fr = .03 + .97*pow(1. - max(dot(N, V), 0.), 5.);
        vec3 R = reflect(-V, N); vec3 sky = mix(vec3(.62, .84, 1.05), vec3(.18, .38, .85), clamp(R.y, 0., 1.)); diffuseColor = vec4(mix(mix(vec3(.030, .135, .110), sky, fr), vec3(1.5, 1.7, 1.75), foam*(.35 + .65*n.z)), mix(.80, 1., max(fr, foam)));
      } else if (vWhat.x < 1.5) { // veils that fall and break up
        float run = vWhat.y, sp = uTime*13.; vec4 n = rk(vec3(vQ.x*3.2, (run + sp)*.055, 1.5)), n2 = rk(vec3(vQ.x*9., (run + sp*1.15)*.16, 7.5)), n3 = rk(vec3(vQ.x*2., run*.05, uTime*.1)); float s = n.x*.5 + n2.x*.5, edge = 1. - abs(vQ.x), al = smoothstep(.02, .85, edge + (s - .5)*1.1*(1. - .5*edge))*smoothstep(.20, .62, s + .22*n3.x + .10*edge);
        if (vWhat.w > .5) al = edge*edge*smoothstep(.25, .75, n.x*.6 + n3.x*.4)*.42;
        diffuseColor = vec4(mix(vec3(.46, .66, .82), vec3(1.55, 1.72, 1.80), smoothstep(.34, .68, s)), al*vWhat.z);
      } else if (vWhat.x > 2.5) { float r = length(vQ); vec4 n = rk(vec3(vQ*.55 + vWhat.w*13., uTime*.06)), n2 = rk(vec3(vQ*1.6 - vWhat.w*5., uTime*.1)); diffuseColor = vec4(vec3(1.25, 1.40, 1.50), smoothstep(1., .05, r + (n.x - .5)*.7)*(.35 + .65*n2.x)*vWhat.y*.72*smoothstep(3., 14., D));
      } else { float r = length(vQ); vec4 n = rk(vec3(vWp.xy*.035 + vWhat.w*17., vWp.z*.035 + uTime*.05)), n2 = rk(vec3(vWp.zy*.09 - uTime*.03, vWhat.w*31.)); vec4 n4 = rk(vec3(vWp.x*.02 + uTime*.01, vWp.y*.09, vWp.z*.02)); float al = smoothstep(.95, .1, r + (n.x - .5)*.9)*smoothstep(.34, .80, n.y*.35 + n2.x*.25 + n4.x*.4); diffuseColor = vec4(vec3(1.10, 1.26, 1.42), al*vWhat.y*.0125*smoothstep(12., 90., D)); }
      diffuseColor.rgb *= uAir[7];`);
  };
  m.customProgramCacheKey = () => `mountain-water-${q}`; return m;
}

/** How far out the rock stands at a height, on the line of the waterfall. */
function wallAt(s: number, y: number): number { let f = 172; for (let i = 0; i < 70; i++) { const d = peakAt(s, y, f, 0); if (d < 0.4) break; f -= Math.max(0.35, d * 0.55); } return f; }
function waterMesh(ctx: Ctx, block: THREE.Data3DTexture, q: QualityId): THREE.Mesh {
  const pos: number[] = [], uv: number[] = [], what: number[] = [], idx: number[] = [], add = (s: number, y: number, f: number, u: number, v: number, w: number[]) => { const [x, z] = toWorld(s, f); pos.push(x, y + PEAK.y, z); uv.push(u, v); what.push(...w); return pos.length / 3 - 1; };
  const wy = POOL.y - PEAK.y, c = add(POOL.s, wy, POOL.f, 0, 0, [0, 0, 0, 0]), n = 28, es = POOL.s, fb = POOL.f - POOL.r * 0.8, low = (s: number, f: number) => { const [x, z] = toWorld(s, f); return heightAt(x, z) - PEAK.y; }; // rings start where the brook runs in
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, s = POOL.s + Math.cos(a) * POOL.r * 1.45, f = POOL.f + Math.sin(a) * POOL.r * 1.45; add(s, wy, f, (s - es) / 24, (f - fb) / 24, [0, 0, 0, 0]); if (i) idx.push(c, c + i, c + i + 1); } uv[0] = (POOL.s - es) / 24; uv[1] = (POOL.f - fb) / 24;
  // the fall: it leaves the rock at every ledge and flies on; a wide thin veil and two sheets, the second a little in front
  const lands: [number, number, number][] = []; let foot: [number, number, number] = [es, wy, fb];
  for (const sheet of [-1, 0, 1]) {
    let f = wallAt(fallAt(166), 166), v = 0, last = -1; const step = 3;
    for (let y = 166; y >= wy - 1; y -= step) { if (y < low(fallAt(y), f) - 3) break;
      const s = fallAt(y), g = wallAt(s, y); v = Math.min(v + 0.10 * step, 1.7); if (g > f - 0.4) { if (!sheet && v > 0.8) lands.push([s, y, f]); f = g; v = 0.25; } else f = Math.max(g, f - Math.max(0, 0.9 - v) * step * 0.4);
      if (!sheet && y > low(s, f)) foot = [s, y, f]; const w = (3.0 + 3.6 * (166 - y) / 170 + 1.6 * (n3(1, y / 9, 3 + sheet) - 0.5)) * [1.75, 1.12, 0.62][sheet + 1], t = Math.min(1, (166 - y) / 10), row: number[] = [];
      for (let k = -2; k <= 2; k++) row.push(add(s + k / 2 * w + (sheet > 0 ? 1.2 : 0), y, f + 0.9 + sheet * 0.8 - Math.abs(k) * 0.35, k / 2, 0, [1, 166 - y, t * (sheet > 0 ? 0.75 : 1), sheet < 0 ? 1 : 0]));
      if (last >= 0) for (let k = 0; k < 4; k++) idx.push(last + k, row[k], last + k + 1, last + k + 1, row[k], row[k + 1]); last = row[0];
    }
  }
  // from where it lands a brook jumps down between the ferns to the pool
  { const m = 26, [s0, , f0] = foot; let last = -1, run = 170, was = 0; for (let i = 0; i <= m; i++) {
    const t = i / m, s = s0 + (es - s0) * t + 2.2 * Math.sin(t * 9) * Math.sin(t * Math.PI), f = f0 - 3 + (fb + 3 - f0 + 3) * t, w = 2.6 + 1.1 * n3(t * 9, 4, 2) + 1.2 * t * t + 3.4 * Math.exp(-t * 9), y = low(s, f), row: number[] = []; run += Math.hypot((fb - f0) / m, y - was) * 1.6; was = y;
    for (let k = -2; k <= 2; k++) row.push(add(s + k / 2 * w, Math.max(wy + 0.06, low(s + k / 2 * w, f) + 0.34 - Math.abs(k) * 0.08), f, k / 2, 0, [1, run, 0.95, 0])); if (last >= 0) for (let k = 0; k < 4; k++) idx.push(last + k, row[k], last + k + 1, last + k + 1, row[k], row[k + 1]); last = row[0];
  } }
  const [ls, ly, lf] = foot, R = rng(9), puff = (s: number, y: number, f: number, w: number, h: number, kind = 2) => { const k = R(), a = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => add(s, y, f, u, v, [kind, w, h, k])); idx.push(a[0], a[1], a[2], a[2], a[1], a[3]); }, N = LEVEL[q].puffs;
  for (let i = 0; i < 4; i++) puff(ls + (R() - 0.5) * 14, ly + 5 + i * 6, lf + 4 + R() * 8, 13 + R() * 9, 9 + R() * 6);
  for (let i = 0; i < N * 0.6; i++) puff(ls + (R() - 0.5) * 11, ly - 1 + R() * 3, lf + 1 + R() * 6, 7 + R() * 6, 4 + R() * 4, 3); for (let i = 0; i < 2; i++) puff(es + (i - 0.5) * 3, wy + 0.8, fb + 2, 3.4, 1.8, 3); for (const [s, y, f] of lands.slice(0, 4)) puff(s, y, f + 2, 4.5, 3.2, 3);
  for (let i = 0; i < N; i++) { // thin clouds that hang on the shoulders and between the trees at the foot
    const up = i % 3 !== 0, a = R() * Math.PI * 2, y = up ? 118 + R() * 40 : 28 + R() * 34, cs = Math.sin(a), cf = Math.cos(a); let d = 190; while (d > 20 && peakAt(cs * d, y, cf * d, 0) > 9) d -= 4; if (cf > (up ? -0.25 : 0.2)) continue; puff(cs * d, y, cf * d, 34 + R() * 34, 9 + R() * 9);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aWhat', new THREE.Float32BufferAttribute(what, 4)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(PEAK.x, PEAK.y + 110, PEAK.z), 260);
  const o = new THREE.Mesh(g, waterMaterial(ctx, block, q)); o.name = 'mountain water'; o.renderOrder = 2; o.matrixAutoUpdate = false; return o;
}

function rockGeometry(r: Rock): THREE.BufferGeometry {
  const pos = new Float32Array(r.n * 3), nor = new Int8Array(r.n * 4), lit = new Uint8Array(r.n * 2);
  for (let i = 0; i < r.n; i++) { const [x, z] = toWorld(r.pos[i * 3], r.pos[i * 3 + 2]), a = r.nor[i * 3], c = r.nor[i * 3 + 2]; pos[i * 3] = x; pos[i * 3 + 1] = r.pos[i * 3 + 1] + PEAK.y; pos[i * 3 + 2] = z; nor[i * 4] = (a * PEAK.fz + c * PEAK.fx) * 127; nor[i * 4 + 1] = r.nor[i * 3 + 1] * 127; nor[i * 4 + 2] = (c * PEAK.fz - a * PEAK.fx) * 127; lit[i * 2] = r.ao[i] * 255; lit[i * 2 + 1] = r.sun[i] * 255; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('aLit', new THREE.BufferAttribute(lit, 2, true)); g.setIndex(r.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(r.index), 1) : new THREE.BufferAttribute(new Uint16Array(r.index), 1)); g.computeBoundingSphere(); return g;
}

// no trees where the water lands and runs to the pool, only low green along it
{ const [x, z] = toWorld(POOL.s, 72); claim({ x, z, hx: 13, hz: 31, angle: -36.87 }); claim({ x: -1355, z: -360, hx: 9, hz: 66, angle: -29.4 }); } // and none between the look-out and the fall
EXTRA.push((i, j, put) => {
  if (Math.hypot(i * 64 + 32 - PEAK.x, j * 64 + 32 - PEAK.z) > 210) return; const R = rng(i * 41 + j * 977 + 8);
  for (let n = 0; n < 420; n++) { const x = (i + R()) * 64, z = (j + R()) * 64, a = R(), k = R(), [s, f] = toLocal(x, z), e = Math.abs(s - POOL.s); if (e < 5.4 || e > 13 || f < 41 || Math.hypot(s - POOL.s, f - POOL.f) < POOL.r + 2.5) continue; const y = heightAt(x, z); if (peakAt(s, y - PEAK.y, f, 0) < 1) continue; put(x, z, y - 0.05, 0.5 + a * 0.45, k < 0.62 ? 'fern' : k < 0.95 ? 'shrub' : 'bloom'); }
});
/** Trees on the ledges: straight down through the rock at many points, each stands where it first meets stone. Worked out bit by bit after the start, so that no frame waits for it. */
type Tree = Parameters<Parameters<(typeof EXTRA)[number]>[2]>; const grove = new Map<string, Tree[]>();
EXTRA.push((i, j, put) => { if (Math.hypot(i * 64 + 32 - PEAK.x, j * 64 + 32 - PEAK.z) > 210) return; let l = grove.get(i + ',' + j); if (!l) { const g = plant(i, j); let r = g.next(); while (!r.done) r = g.next(); l = r.value; } for (const t of l) put(...t); });
function* plant(i: number, j: number): Generator<void, Tree[]> {
  const x0 = i * 64, z0 = j * 64, l: Tree[] = [], put = (...t: Tree) => { l.push(t); }, R = rng(i * 311 + j * 7703 + 5);
  for (let k = 0; k < 300; k++) {
    if (k % 20 === 19) yield; const x = x0 + R() * 64, z = z0 + R() * 64, u = R(), v = R(), size = 0.62 + R() * 0.45, [s, f] = toLocal(x, z); const g0 = heightAt(x, z) - PEAK.y; let y = 306, d = 0; for (let n = 0; n < 60 && y > g0; n++) { d = peakAt(s, y, f, 0); if (d < 0.5) break; y -= Math.max(0.9, d * 0.85); }
    if (y < g0 + 1 || d >= 0.5 || u > treeShare(s, y, f, 1)) continue; const e = 2.2, a = peakAt(s + e, y, f, 0) - peakAt(s - e, y, f, 0), b = peakAt(s, y + e, f, 0) - peakAt(s, y - e, f, 0), c = peakAt(s, y, f + e, 0) - peakAt(s, y, f - e, 0), up = b / (Math.hypot(a, b, c) || 1);
    if (u > treeShare(s, y, f, up) * Math.min(1, 0.45 / Math.max(0.1, up))) continue; let low = y - 0.4; while (low > y - 4 && peakAt(s, low, f, 1) > -0.5) low -= 0.6; if (low <= y - 4) continue; const h = low + PEAK.y, bare = breast(s, y, f) > 0.5;
    if (up < 0.42 || bare) put(x, z, h, size * 1.3, v < 0.8 ? 'shrub' : 'fern'); else put(x, z, h, size * (y > 230 ? 0.8 : 0.95), v < 0.30 ? 'oak' : v < 0.55 ? 'lime' : v < 0.75 ? 'birch' : v < 0.95 ? (y > 110 ? 'pine' : 'lime') : 'shrub');
  }
  grove.set(i + ',' + j, l); return l;
}

let block: THREE.Data3DTexture | undefined, stone: THREE.MeshStandardMaterial | undefined, far: THREE.Mesh | undefined, near: THREE.Mesh | undefined, water: THREE.Mesh | undefined, job: Generator<void, Rock> | undefined, root: THREE.Object3D | undefined, trees: Generator<void> | undefined, level = LEVEL.high;
const done = (g: Generator<void, Rock>, ms: number): Rock | undefined => { const end = performance.now() + ms; for (;;) { const r = g.next(); if (r.done) return r.value; if (performance.now() > end) return; } };
const mesh = (r: Rock, name: string) => { const o = new THREE.Mesh(rockGeometry(r), stone); o.name = name; o.receiveShadow = true; o.matrixAutoUpdate = false; root!.add(o); return o; };
register({
  id: 'mountain', radius: 70, always: true,
  async start(host) {
    level = LEVEL[host.quality]; root = host.root; block = noiseBlock(); stone = rockMaterial(host.shared, block, host.quality); const g = growRock(level.far, 0); let r: Rock | undefined; while (!(r = done(g, 12))) await new Promise(q => setTimeout(q)); if (!root) return;
    far = mesh(r, 'mountain far'); water = waterMesh(host.ctx, block, host.quality); root.add(water);
    trees = (function* () { for (let i = Math.floor((PEAK.x - 210) / 64); i * 64 < PEAK.x + 210; i++) for (let j = Math.floor((PEAK.z - 210) / 64); j * 64 < PEAK.z + 210; j++) if (Math.hypot(i * 64 + 32 - PEAK.x, j * 64 + 32 - PEAK.z) <= 210 && !grove.has(i + ',' + j)) yield* plant(i, j); })();
  },
  update(eye) {
    if (!far) return; if (trees?.next().done) trees = undefined; const d = Math.hypot(eye.x - PEAK.x, eye.z - PEAK.z);
    if (!near && d < level.at + 350) { job ??= growRock(level.near, level.fine); const r = done(job, 2.5); if (r) { near = mesh(r, 'mountain near'); job = undefined; } }
    const close = !!near && d < level.at; far.visible = !close; if (near) near.visible = close;
  },
  stop() { for (const o of [far, near, water]) if (o) { o.removeFromParent(); o.geometry.dispose(); } (water?.material as THREE.Material | undefined)?.dispose(); stone?.dispose(); block?.dispose(); far = near = water = stone = block = job = root = trees = undefined; },
  /** Nobody walks into the rock: posts along its foot. */
  *make(sq) {
    if (Math.hypot(sq.x - PEAK.x, sq.z - PEAK.z) > 230) return null; const o: Collider[] = [], t = 4, n = SQUARE / t + 2, S = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) { const x = sq.x0 + (i - 0.5) * t, z = sq.z0 + (j - 0.5) * t, [s, f] = toLocal(x, z); S[j * n + i] = peakAt(s, heightAt(x, z) + 1.2 - PEAK.y, f, 0) < 0 ? 1 : 0; } yield; }
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; if (S[k] && !(S[k - 1] && S[k + 1] && S[k - n] && S[k + n])) o.push({ t: 'c', x: sq.x0 + (i - 0.5) * t, z: sq.z0 + (j - 0.5) * t, r: 2.9 }); }
    return o.length ? { colliders: o } : null;
  },
});
