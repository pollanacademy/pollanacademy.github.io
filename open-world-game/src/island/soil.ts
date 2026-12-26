import * as THREE from 'three';
import { SEA_Y } from '../core/town.ts';
import { NOISE_GLSL } from '../core/noise.ts';
import { L, LAYERS } from '../world/bake.ts';
import type { Shared } from '../world/materials.ts';
import { GRID } from './data.ts';
import { CANAL_W, FIELD_GLSL, ROW, TRACK_W } from './fields.ts';
import { controls, layer, type Layer } from './grid.ts';

/** The town keeps its own ground inside this box; the island's is cut out there. */
export const HOLE = { x0: -80, z0: -216, x1: 80, z1: -56 };
const f1 = (n: number) => n.toFixed(4);

/** What kind of ground lies where, for the graphics card: four kinds in each picture, one pixel for 8 m. */
const SETS: Layer[][] = [['forest', 'farm', 'snow', 'sand'], ['rock', 'wet', 'red', 'tea'], ['pines', 'larch', 'terr', 'fresh']];
export interface Maps { uKind: { value: THREE.Texture[] }; uSlope: { value: THREE.Texture } }
export function makeMaps(): Maps {
  const w = GRID.w, h = GRID.h, tex = (d: Uint8Array) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
  const kinds = SETS.map(s => { const d = new Uint8Array(w * h * 4); s.forEach((n, c) => { const l = layer(n); for (let i = 0; i < l.length; i++) d[i * 4 + c] = l[i] * 17; }); return tex(d); });
  // slope of the land at 8 m, so that ridges stay sharp where the mesh is already coarse; alpha: light lost in hollows
  const c = controls(), H = new Float32Array(w * h), d = new Uint8Array(w * h * 4);
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; H[k] = (c[k] * 16 + (c[k - 1] + c[k + 1] + c[k - w] + c[k + w]) * 4 + c[k - w - 1] + c[k - w + 1] + c[k + w - 1] + c[k + w + 1]) / 36; }
  for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) {
    const k = j * w + i, dx = (H[k + 1] - H[k - 1]) / 16, dz = (H[k + w] - H[k - w]) / 16, l = Math.hypot(dx, 1, dz); let o = 0;
    for (let q = 1, m = 8; q < 5; q *= 4, m *= 4) { // eight neighbours near and eight far
      const a = Math.max(1, i - q), b = Math.min(w - 2, i + q), u = Math.max(1, j - q) * w, v = Math.min(h - 2, j + q) * w, s = H[j * w + a] + H[j * w + b] + H[u + i] + H[v + i] + H[u + a] + H[u + b] + H[v + a] + H[v + b]; o += Math.max(-0.2, Math.min(1, (s / 8 - H[k]) / m * 1.6));
    }
    d[k * 4] = 127.5 - dx / l * 127.5; d[k * 4 + 1] = 127.5 - dz / l * 127.5; d[k * 4 + 2] = 255 / l; d[k * 4 + 3] = 255 * Math.min(1, Math.max(0.25, 0.92 - o * 0.9));
  }
  return { uKind: { value: kinds }, uSlope: { value: tex(d) } };
}

export const layerGLSL = (low: boolean) => `
  // two offset copies picked by slow noise, so no repeat shows; far away the mean colour is enough
      void layer(int L, vec2 p, vec2 dx, vec2 dy, float far, out vec4 a, out vec4 n){
        if (far >= 1.) { a = textureLod(uAlb, vec3(.5, .5, float(L)), 12.); n = vec4(.5, .5, .9, .8); return; }
        vec2 uv = p*uTile[L]; dx *= uTile[L]; dy *= uTile[L];
        float k = gNoise(uv*.55 + float(L)*7.)*7., i = floor(k), q = k - i; vec2 oa = fract(sin(vec2(3., 7.)*(i + 1.))*43.7), ob = fract(sin(vec2(3., 7.)*(i + 2.))*43.7);
        vec4 a0 = textureGrad(uAlb, vec3(uv + oa, float(L)), dx, dy), a1 = textureGrad(uAlb, vec3(uv + ob, float(L)), dx, dy);
        q = smoothstep(.25, .75, q + .25*(a1.a - a0.a)); a = mix(a0, a1, q);
        ${low ? 'n = textureGrad(uNrm, vec3(uv + (q < .5 ? oa : ob), float(L)), dx, dy);' : 'n = mix(textureGrad(uNrm, vec3(uv + oa, float(L)), dx, dy), textureGrad(uNrm, vec3(uv + ob, float(L)), dx, dy), q);'} }`;

/** Grassland and the floor of the woods, the same for the land and for the edges of its roads. */
export const groundGLSL = (low: boolean) => `
      vec2 kindUv(vec2 P, float n0, float n1){ return ((P + (vec2(gNoise(P*.11 + 31.), gNoise(P*.11 + 77.)) - .5)*9. + (vec2(n0, n1) - .5)*3. - vec2(${f1(GRID.x)}, ${f1(GRID.z)}))/${f1(GRID.step)} + .5)/vec2(${f1(GRID.w)}, ${f1(GRID.h)}); }
      vec3 landTint(vec2 P, float m1){ return mix(grassTint(P*.3), grassTint(P*.045 + 9.), .5)*mix(vec3(.80, .92, .84), vec3(1.07, 1.10, .86), smoothstep(.25, .8, gNoise(P*.0043 + 3.)*.6 + m1*.4)); }
      vec3 meadow(vec2 P, vec2 dx, vec2 dy, float far, float n0, float n1, float n2, float m1, vec3 tint, float wood, out vec4 aM, out vec4 nM, out vec4 aD, out vec4 nD, out vec4 nn){
        layer(${L.dirt}, P, dx, dy, far, aD, nD); float g; ${low ? `layer(${L.turf}, P*.8, dx*.8, dy*.8, far, aM, nM); g = .60 + .78*aM.r; nn = nM;` : `layer(${L.thatch}, P, dx, dy, far, aM, nM);
        { vec4 aG, nG; layer(${L.turf}, P*.8, dx*.8, dy*.8, far, aG, nG); float t = smoothstep(.24, .54, n0*.55 + n1*.45); g = mix(.62 + .72*aM.r, .60 + .78*aG.r, t); nn = mix(nM, nG, t); }`}
        // green after rain, straw on dry rises, clover in patches, worn earth here and there
        vec3 c = tint*g*(.80 + .40*n1); c = mix(c, tint*g*vec3(.62, .86, .80), smoothstep(.55, .75, gNoise(P*.41 + 13.)*.7 + n2*.3)*.6); float dry = smoothstep(.60, .86, m1*.6 + n0*.4); c = mix(c, vec3(.205, .185, .062)*(.6 + .8*aM.r), dry*.24);
        float bare = smoothstep(.68, .84, n0*.5 + n1*.3 + m1*.25)*.5; c = mix(c, aD.rgb*(.75 + .4*n1), bare); nn = mix(nn, nD, bare);
        // under trees: old leaves, earth, moss and low green
        vec3 cF = mix(aD.rgb*vec3(.62, .57, .46), aM.rgb*vec3(.46, .38, .17), smoothstep(.2, .8, n1*.6 + n2*.4)); cF = mix(cF, tint*(.42 + .55*aM.r), smoothstep(.18, .74, n0*.45 + n2*.25 + gNoise(P*11.)*.30)*.92);
        float lf = smoothstep(.50, .72, gNoise(P*19. + 3.)*.55 + gNoise(P*41.)*.25 + gNoise(P*2.1)*.30)*(1. - far); cF = mix(cF*1.25, mix(vec3(.215, .125, .055), vec3(.205, .175, .065), gNoise(P*27. + 8.))*(.7 + .6*n2), lf*.5);
        return mix(c, cF, wood); }`;

/** All tiles of the land are one drawing: the same net of `cells` x `cells`, placed by aTile (x, z, size, layer) and lifted by the picture of its heights (red and green) and slopes (blue and alpha); aSpan is its lowest point and how far it rises from there. */
export interface Tiles { cells: number; uTiles: { value: THREE.DataArrayTexture } }
/** One material for all land: meadow, forest floor, fields, sand, red dunes, mud, rock and snow. `hole` cuts out the town. */
export function soilMaterial(s: Shared, maps: Maps, low: boolean, hole: boolean, tiles: Tiles): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, s, maps, { uTiles: tiles.uTiles });
    const rep = (t: string, a: string, b: string) => { if (!t.includes(a)) throw new Error('soil shader: ' + a); return t.replace(a, b); };
    sh.vertexShader = rep(rep(rep(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec4 aTile; attribute vec2 aSpan; uniform highp sampler2DArray uTiles; varying vec3 vWp, vWn;'),
      '#include <beginnormal_vertex>', `vec4 rise = floor(texelFetch(uTiles, ivec3(ivec2(position.xy + .5), int(aTile.w + .5)), 0)*255. + .5); float cell = aTile.z/${f1(tiles.cells)};
      vec2 lean = (rise.ba - 128.)/127.; vec3 objectNormal = normalize(vec3(lean.x, sqrt(max(.01, 1. - dot(lean, lean))), lean.y));`),
      '#include <begin_vertex>', `vec3 transformed = vec3(aTile.x + position.x*cell, aSpan.x + aSpan.y*(rise.r*256. + rise.g)/65535. - position.z*(cell*.9 + .4), aTile.y + position.y*cell); vWp = transformed; vWn = objectNormal;`);
    let f = sh.fragmentShader;
    f = rep(f, '#include <common>', `#include <common>
      uniform highp sampler2DArray uAlb, uNrm; uniform vec2 uTile[${LAYERS}]; uniform sampler2D uKind[3], uSlope;
      varying vec3 vWp, vWn;
      ${NOISE_GLSL} ${FIELD_GLSL}
      ${layerGLSL(low)} ${groundGLSL(low)}`);
    f = rep(f, '#include <map_fragment>', `
      vec2 P = vWp.xz; ${hole ? `if (P.x > ${f1(HOLE.x0)} && P.x < ${f1(HOLE.x1)} && P.y > ${f1(HOLE.z0)} && P.y < ${f1(HOLE.z1)}) discard;` : ''}
      vec2 dPx = dFdx(P), dPy = dFdy(P); float dist = length(vViewPosition), far = smoothstep(${low ? '30., 70.' : '70., 150.'}, dist);
      float m1 = gNoise(P*.019 + 8.), n0 = gNoise(P*.23), n1 = gNoise(P*1.1 + 5.), n2 = far < 1. ? gNoise(P*4.3 + 9.) : .5, nz = n1*.6 + n2*.4;
      vec2 kUv = kindUv(P, n0, n1);
      vec4 kA = texture2D(uKind[0], kUv), kB = texture2D(uKind[1], kUv), kC = texture2D(uKind[2], kUv), sl = texture2D(uSlope, (P - vec2(${f1(GRID.x)}, ${f1(GRID.z)}))/${f1(GRID.step)}/vec2(${f1(GRID.w)}, ${f1(GRID.h)}) + .5/vec2(${f1(GRID.w)}, ${f1(GRID.h)}));
      vec3 gN = normalize(vWn), sN = normalize(vec3(sl.x*2. - 1., max(sl.z, .05), sl.y*2. - 1.)); gN = normalize(mix(gN, sN, smoothstep(90., 320., dist)*.85));
      float y = vWp.y - ${f1(SEA_Y)}, steep = 1. - gN.y;
      // where each kind begins and ends, frayed by noise
      float wRock = smoothstep(.20, .34, steep + (n0 - .5)*.10 + (n1 - .5)*.05 + kB.r*.10 - .02)*smoothstep(1.5, 4., y);
      // the high ground: pale limestone where it is steep, forest wherever roots can hold
      float pale = smoothstep(.30, .60, kA.b + (n0 - .5)*.35 + smoothstep(60., 130., y)*.5); wRock = max(wRock, pale*smoothstep(.17, .27, steep + (n0 - .5)*.10 + (n1 - .5)*.05));
      float wSand = max(smoothstep(.40, .62, kA.a + (n0 - .5)*.3), smoothstep(1.25, .75, y + (nz - .5)*.35)*(1. - kC.a)); float wRed = smoothstep(.40, .62, kB.b + (n0 - .5)*.3 + (n1 - .5)*.12);
      float wMud = max(smoothstep(.36, .66, kB.g + (n0 - .5)*.5), kC.a*smoothstep(.75, .30, y + (nz - .5)*.4)); wSand = max(wSand*(1. - wMud), wRed);
      float wFarm = smoothstep(.48, .54, kA.g)*(1. - wMud)*step(.35, y), wTea = smoothstep(.40, .56, kB.a), wTerr = smoothstep(.40, .56, kC.b), wood = max(smoothstep(.34, .60, kA.r + (n0 - .5)*.35), max(pale, smoothstep(38., 70., y))*(1. - smoothstep(.20, .32, steep)));
      float wild = 1. - max(wRock, max(wSand, max(wMud, wFarm)));
      vec4 aM, nM, aD, nD, nn, aS = vec4(.3), nS = vec4(.5, .5, .9, 1.); vec3 tint = landTint(P, m1), c = meadow(P, dPx, dPy, far, n0, n1, n2, m1, tint, wood, aM, nM, aD, nD, nn);
      // the woods from afar: only crowns
      vec3 crown = mix(vec3(.030, .056, .015), vec3(.058, .088, .020), gNoise(P*.12))*(.72 + .55*gNoise(P*.31 + 4.)); crown = mix(crown, vec3(.018, .040, .020)*(.8 + .5*n0), smoothstep(.3, .6, kC.r)); crown = mix(crown, vec3(.105, .110, .018)*(.6 + .8*gNoise(P*.2)), smoothstep(.3, .6, kC.g)*.8);
      c = mix(c, crown, smoothstep(180., 420., dist)*wood);
      // tea in rows along the slope
      if (wTea > .01) { float r = abs(fract((y*1.9 + dot(P, vec2(.17, .05)))) - .5)*2.; vec3 cT = mix(aD.rgb*.8, vec3(.045, .112, .020)*(.75 + .5*n1), smoothstep(.75, .45, r)); c = mix(c, mix(cT, vec3(.052, .105, .024), smoothstep(90., 260., dist)), wTea); }
      // rice and vegetables in long plots
      float shine = 0.;
      if (wFarm > .01) {
        vec4 q = plotAt(P); float blur = clamp(length(vec2(length(dPx), length(dPy)))*.7, .06, 3.), in0 = smoothstep(-blur, blur, q.x + (n1 - .5)*.5*(1. - far)), v = dot(P, vec2(${f1(-Math.sin(0.32))}, ${f1(Math.cos(0.32))})), k = q.y, near = 1. - smoothstep(9., 30., dist); in0 *= step(k, .96); // in a grove the grass goes on under the trees
        // every clump of rice stands by itself, a hand's breadth off its row, with water or shade between
        vec2 cl = vec2(q.w/.24, v/.285), ci = floor(cl), cf = (fract(cl) - .5 - (vec2(gHash(ci), gHash(ci + 17.)) - .5)*.62)*vec2(.24, .285); float flood = step(.80, k)*step(k, .92), young0 = step(k, .30), size = flood > .5 ? .055 : young0 > .5 ? .085 : .17;
        float clump = smoothstep(size*1.5, 0., length(cf) + (n2 - .5)*.07), cover = mix(flood > .5 ? .22 : young0 > .5 ? .62 : .97, flood + young0 > .5 ? .05 + (.12 + .25*young0)*n1 : clump, near);
        vec3 rice = vec3(.072, .196, .024), young = vec3(.108, .245, .044), ripe = vec3(.300, .262, .050), pool = vec3(.062, .076, .048), greens = vec3(.064, .152, .038);
        float bed = mix(.55, smoothstep(.25, .7, .5 + .5*sin(v*6.283/1.2 + (n0 - .5)*3.) + (n1 - .5)*.5), near); vec3 cR = k < .30 ? mix(pool, young, cover) : k < .62 ? mix(rice*.35, rice, cover) : k < .80 ? mix(ripe*vec3(.42, .45, .5), ripe, cover) : k < .92 ? mix(pool, young, cover) : mix(aD.rgb*.75, greens, bed);
        cR *= (.80 + .22*n0 + .22*n1)*(.88 + .26*fract(k*37.)); cR *= 1. - .35*smoothstep(.9, .1, q.x); // darker at the foot of the bank
        vec4 laneN = vec4(.5, .5, .95, 1.); float laneK = 0.; vec3 cB = mix(aD.rgb*.95, tint*1.25, smoothstep(.16, .42, n1 + (n0 - .5)*.5)); cB = mix(cB, aD.rgb*vec3(1.02, .95, .82), step(.5, q.z)*step(q.z, 1.5)*smoothstep(.62, .4, abs(n1 - .5) + .3));
        // a lane of poured concrete, 2 m wide, down the middle of the track: joints every 3 m, earth and moss creeping in from the edges
        if (q.z > .5 && q.z < 1.5) { float la = abs(v - floor(v/${f1(ROW)})*${f1(ROW)} - ${f1(TRACK_W / 2)}), lane = smoothstep(blur, -blur, la - 1. + ((n1 - .5)*.16 + (n2 - .5)*.10)*(1. - far)), jo = abs(fract(q.w/3.) - .5)*3., slab = gHash(vec2(floor(q.w/3.), 5.));
          vec4 aC, nC; layer(${L.plaster}, P*.8, dPx*.8, dPy*.8, far, aC, nC); vec3 cC = vec3(.40, .37, .31)*(.80 + .20*slab)*(.72 + .34*n0 + .30*(aC.r*.6 + n2*.4)); cC *= 1. - .16*smoothstep(.34, .16, abs(la - .45));
          float jl = smoothstep(.022 + blur*.5, .0, abs(jo - 1.5) + (n2 - .5)*.012)*(1. - far), lx = v - floor(v/${f1(ROW)})*${f1(ROW)} - ${f1(TRACK_W / 2)}, split = step(.72, slab)*smoothstep(.022, .004, abs(lx*(slab - .86)*4. + (fract(q.w/3.) - .5)*1.1 + (n1 - .5)*1.1 + (n2 - .5)*.22))*near; cC *= 1. - max(.62*jl, .42*split); cC = mix(cC, vec3(.115, .130, .045)*(.7 + .6*n1), smoothstep(.72, 1.04, la + (n1 - .5)*.45)*.8); cC = mix(cC, aD.rgb*.95, smoothstep(.56, .74, n0*.5 + n1*.5)*.6);
          laneN = mix(vec4(.5, .5, .95, 1.), nC, .55); laneN.b = .95; laneN.a = 1. - .5*max(jl, split); laneK = lane*(1. - in0);
          cB = mix(cB, cC, lane); }
        if (q.z > 1.5) { float cm = abs(v - floor(v/${f1(ROW)})*${f1(ROW)} - ${f1(TRACK_W + CANAL_W / 2)}); cB = mix(tint*(.92 + .3*n2), vec3(.085, .070, .042)*(.7 + .5*n1), smoothstep(${f1(CANAL_W / 2)} - .3, ${f1(CANAL_W / 2)} - .9, cm + (n1 - .5)*.5)); } // grass down to the water
        c = mix(c, mix(cB, cR, in0), wFarm); shine = max(flood, young0*.75)*(1. - cover)*in0*wFarm; nn = mix(nn, mix(nD, vec4(.5, .5, .10, 1.), max(flood, young0)*(1. - cover)), in0*wFarm); nn = mix(nn, laneN, laneK*wFarm); }
      if (wTerr > .01) { float lv = y/1.4, st = floor(lv), e = lv - st; vec3 cR = mix(vec3(.105, .200, .030), vec3(.335, .245, .050), smoothstep(.45, .7, gHash(vec2(st, floor(m1*3.))))); c = mix(c, mix(cR*(.8 + .4*n1), aD.rgb*.55, smoothstep(.80, .92, e)*(1. - .6*far)), wTerr*(1. - wood)); }
      if (wMud > .01) { vec3 cW = mix(vec3(.105, .082, .050), aD.rgb*.55, .5)*(.7 + .5*n1); cW = mix(cW, tint*vec3(.75, .85, .6), smoothstep(.42, .66, n0*.6 + n1*.4)*smoothstep(.25, .6, y)); c = mix(c, cW, wMud); nn = mix(nn, mix(nD, vec4(.5, .5, .74, 1.), .45), wMud); }
      float damp = 0.;
      if (wSand > .01) { layer(${L.sand}, P, dPx, dPy, far, aS, nS); damp = smoothstep(.42, .10, y + (n0 - .5)*.22); vec3 cS = aS.rgb*(.84 + .26*n0)*(.92 + .14*n1);
        float sm = smoothstep(.34, .60, gNoise(P*vec2(.16, .22) + 4.)*.7 + n1*.3); cS = mix(cS, vec3(.60, .47, .305)*(.80 + .30*n0 + .16*(n2 - .5)), .82*sm); nS.xy = mix(nS.xy, vec2(.5), .75*sm);
        cS = mix(cS, vec3(.44, .150, .055)*(.70 + .5*aS.r + .25*n0), wRed); float tuft = smoothstep(1.3, 2.6, y + (n0 - .5)*2.)*smoothstep(.52, .70, n1*.6 + n0*.4)*(1. - wRed*.7); cS = mix(cS, tint*1.15, tuft*.75); cS = mix(cS, cS*vec3(.46, .42, .38), damp); c = mix(c, cS, wSand); nn = mix(nn, mix(nS, vec4(.5, .5, .30, 1.), damp*.85), wSand); }
      if (wRock > .01) { // layers of stone, seen from the side that faces out
        vec2 R = abs(gN.x) > abs(gN.z) ? vWp.zy : vWp.xy; vec4 aR, nR; vec2 dRx = dFdx(R), dRy = dFdy(R); layer(${L.dirt}, R*.55, dRx*.55, dRy*.55, far, aR, nR);
        float bed = gNoise(vec2(vWp.y*.55 + gNoise(P*.05)*5., dot(P, vec2(.03)))), crack = smoothstep(.035, .0, abs(gNoise(R*vec2(.35, .16) + 40.) - .5)); vec3 cK = mix(vec3(.225, .200, .165), vec3(.330, .305, .265), bed)*(.62 + .75*aR.a)*(.80 + .4*gNoise(R*.6)); cK = mix(cK, cK*vec3(1.42, 1.44, 1.44) + .05, pale*.85); cK *= 1. - .15*crack; cK = mix(cK, vec3(.070, .092, .030), smoothstep(.55, .75, n0*.5 + gNoise(P*.6)*.5)*smoothstep(.55, .30, steep)*smoothstep(130., 60., y));
        c = mix(c, cK, wRock); nn = mix(nn, vec4(nR.xy, .9, nR.a), wRock); }
      diffuseColor.rgb = c; float wetness = max(shine, damp*wSand);`);
    f = rep(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = mix(nn.b, .20, shine*.9);');
    f = rep(f, '#include <normal_fragment_maps>', `
      { vec2 t = (nn.xy*2. - 1.)*mix(1., .3, smoothstep(12., 60., dist))*(1. - far); t += (vec2(gNoise(P*2.1 + .4) - gNoise(P*2.1 - .4), gNoise(P*2.1 + vec2(-.4, .4)) - gNoise(P*2.1 + vec2(.4, -.4))))*.35*wild*(1. - far);
        t += wRock*(vec2(gNoise(P*.45 + .7) - gNoise(P*.45 - .7), gNoise(P.yx*.45 + 9.7) - gNoise(P.yx*.45 + 8.3)))*.55; float crowns = wood*smoothstep(180., 420., dist)*(1. - smoothstep(900., 1800., dist)); t += crowns*vec2(gNoise(P*.16 + .5) - gNoise(P*.16 - .5), gNoise(P*.16 + vec2(-.5, .5)) - gNoise(P*.16 + vec2(.5, -.5)))*1.1;
        normal = normalize((viewMatrix*vec4(normalize(gN + vec3(t.x, 0., t.y)*(1. - .9*shine)), 0.)).xyz); }`);
    f = rep(f, '#include <aomap_fragment>', `
      float gc = mix(.5, 1., nn.a)*mix(1., sl.a, .8)*mix(1., ${low ? '1.2' : '1.75'}, wood*(1. - smoothstep(160., 380., dist))); reflectedLight.indirectDiffuse *= gc; reflectedLight.indirectSpecular *= gc*mix(.5, 1., wetness); reflectedLight.directDiffuse *= mix(.62, 1., nn.a)*mix(1., sl.a, .35); reflectedLight.directSpecular *= mix(.35, 1., wetness);`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `island-soil-${low}-${hole}`;
  return m;
}
