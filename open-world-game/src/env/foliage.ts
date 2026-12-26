/**
 * One material for every leaf card: trees, bushes, hedges, flowers, apples and the far woods.
 * Geometry layout (see CardBuilder): `position` is the card's centre, `aOff` the corner offset, so a
 * card can shrink, grow or flutter in the vertex shader.
 */
import { CARD_CLEAR } from './clear.ts';
import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import { ISLAND } from '../core/config.ts';
import { NOISE_GLSL } from '../core/noise.ts';
import { AIR_GLSL } from './air.ts';
import { AMB_GROUND, AMB_SKY, v3 } from './atmosphere.ts';
import { tileUV, type Atlas } from './atlas.ts';

export const SWAY_GLSL = /* glsl */ `
/** Slow bend of a whole tree, the same for bark and leaves. o = foot of the tree. */
vec3 treeSway(vec3 p, vec3 o){
  float h = max(p.y - o.y, 0.), k = h * h * .0021 / (1. + h * .035), ph = o.x * .31 + o.z * .23;
  float a = .55 + .45 * sin(uTime * .9 + ph) + .22 * sin(uTime * 2.1 + ph * 1.7 + h * .3);
  vec2 side = vec2(-uWind.y, uWind.x) * .35 * sin(uTime * 1.3 + ph * 2. + h * .2);
  return vec3((uWind * a + side) * k, 0.).xzy;
}`;

const VERT_PARS = /* glsl */ `
attribute vec3 aOff; attribute vec4 aData;
uniform float uTime, uKeep, uLod; uniform vec2 uWind; uniform vec3 uEye, uPlayer;
${SWAY_GLSL}
${CARD_CLEAR}
/** World position of a card corner. aData: rank, phase, flutter, thinness (0 = solid thing, never resized). */
vec4 cardWorld(mat4 m, bool shadow){
  vec3 c = (m * vec4(position, 1.)).xyz, o = m[3].xyz;
  float d = distance(c, uEye), solid = step(aData.w, .01);
  float keep = clamp(uKeep * mix(1., .40, smoothstep(20., 62., d) * uLod), .02, 1.);
  float in0 = smoothstep(0., .10, keep * 1.1 - aData.x), size = mix(min(inversesqrt(keep), 2.1), 1., solid) * in0;
  if (!shadow) size *= mix(smoothstep(.28, .85, d), 1., solid)*clearOf(c, uPlayer, length(mat3(m)*aOff)*.7);
  vec3 off = mat3(m) * aOff * size;
  float w = length(uWind), ph = aData.y * 6.2832;
  float gust = .5 + .5 * sin(dot(c.xz, normalize(uWind + 1e-4)) * .45 - uTime * 1.7);
  float fl = aData.z * w * (.35 + gust);
  vec3 wob = vec3(sin(uTime * 3.1 + ph), .55 * sin(uTime * 3.9 + ph * 2.), sin(uTime * 2.7 + ph * 1.6));
  float hang = clamp(length(aOff), .0, 1.);
  return vec4(c + treeSway(c, o) + off + wob * fl * .075 * (.35 + hang), 1.);
}`;

const shared = { uKeep: { value: 1 }, uEye: { value: new THREE.Vector3() } };
export const foliageUniforms = shared;

export function foliageMaterial(ctx: Ctx, atlas: Atlas, o: { lod: number; a2c: boolean }): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ map: atlas.map, side: THREE.DoubleSide, alphaTest: 0.5, vertexColors: true }); m.defines = { ...m.defines, ONE_LOOK: 1 };
  m.alphaToCoverage = o.a2c;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, { uPlayer: ctx.uniforms.uPlayer, uTime: ctx.uniforms.uTime, uWind: ctx.uniforms.uWind, uNorm: { value: atlas.normal }, uLod: { value: o.lod } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying float vThin, vRed; varying vec3 vAt;\n${VERT_PARS}`)
      .replace('#include <project_vertex>', `
        #ifdef USE_INSTANCING
          vec4 wp = cardWorld(modelMatrix * instanceMatrix, false);
        #else
          vec4 wp = cardWorld(modelMatrix, false);
        #endif
        vThin = aData.w; vAt = wp.xyz; vRed = 0.;
        #ifdef USE_INSTANCING_COLOR
          if (instanceColor.r > 1.5) vRed = aData.w > .01 && fract(aData.y*7.3) < .16 + .56*smoothstep(.0, .8, normal.y) ? 1. : .4; // a tree in flower
        #endif
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = wp;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vThin, vRed; varying vec3 vAt; ${AIR_GLSL} uniform sampler2D uNorm; vec3 leafThin; float leafAo;\n${ISLAND.on ? NOISE_GLSL : ''}`)
      // keep coverage when minified: distant leaves must not dissolve
      .replace('#include <map_fragment>', `
        vec4 tx = texture2D(map, vMapUv);
        vec2 mdx = dFdx(vMapUv) * ${atlas.size.toFixed(1)}, mdy = dFdy(vMapUv) * ${atlas.size.toFixed(1)};
        float mip = max(0., .5 * log2(max(dot(mdx, mdx), dot(mdy, mdy))));
        tx.a = min(1., tx.a * (1. + mip * .13));${ISLAND.on ? `
        // trunks of the island's woods are seen from close by: furrows worked out here instead of a small picture pulled large
        if (vThin < .01 && floor(vMapUv*4.) == vec2(1., 0.)) { float ar = abs(fract(vMapUv.x*4.) - .5), b1 = abs(gNoise(vec2(ar*22., vAt.y*1.3 + vAt.x*.2)) - .5)*2., b2 = gNoise(vec2(ar*70., vAt.y*4.1)), sm = smoothstep(1.5, 5., mip);
          tx = vec4(textureLod(map, vec2(.375, .125), 5.).rgb*mix((.38 + .85*smoothstep(0., .5, b1))*(.72 + .56*b2), .92, sm), 1.); }` : ''}
        vec3 faceN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
        float edge = abs(dot(faceN, normalize(vViewPosition)));
        if (vThin > .01) tx.a *= smoothstep(.05, .30, edge);
        diffuseColor *= tx;`)
      .replace('#include <color_fragment>', `diffuseColor.rgb *= vColor.rgb * 2.; leafAo = vColor.a;
        if (vThin > .01) { float lg = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(vec3(lg), diffuseColor.rgb, .86) * vec3(.93, .88, .90); }
        if (vRed > .1) { diffuseColor.r *= .5; if (vRed > .9) { float lr = dot(diffuseColor.rgb, vec3(.35, .55, .1)); diffuseColor.rgb = mix(vec3(.30, .010, .006), vec3(.78, .075, .014), smoothstep(.02, .20, lr))*(.42 + 2.4*lr); } }`)
      .replace('#include <alphatest_fragment>', o.a2c
        ? 'diffuseColor.a = clamp((diffuseColor.a - alphaTest) / max(fwidth(diffuseColor.a), 1e-3) + .5, 0., 1.); if (diffuseColor.a < .02) discard;'
        : 'if (diffuseColor.a < alphaTest) discard;')
      // volume normals: never flipped for back faces, only roughened by the painted leaf tilt
      .replace('#include <normal_fragment_begin>', `
        vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;
        { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vMapUv), s1 = dFdy(vMapUv);
          vec3 tU = q0 * s1.y - q1 * s0.y, tV = -q0 * s1.x + q1 * s0.x;
          float il = inversesqrt(max(max(dot(tU, tU), dot(tV, tV)), 1e-20));
          vec3 nt = texture2D(uNorm, vMapUv).xyz; leafThin = vec3(nt.z);
          vec2 nm = nt.xy * 2. - 1.; float sgn = (dot(cross(tU, tV), normal) < 0.) ? -1. : 1.;
          normal = normalize(normal + (tU * nm.x + tV * nm.y) * il * .85 * sgn); }`)
      .replace('#include <normal_fragment_maps>', '')
      .replace('#include <lights_lambert_pars_fragment>', `
        varying vec3 vViewPosition;
        struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
        void RE_Direct_Leaf(const in IncidentLight l, const in vec3 gp, const in vec3 n, const in vec3 v, const in vec3 cn, const in LambertMaterial material, inout ReflectedLight r){
          float nl = dot(n, l.direction), thin = leafThin.x * vThin${ISLAND.on ? ctx.quality.id === 'low' ? ' * .3' : o.lod ? ' * .75' : ' * .32' : ''};
          float front = saturate(nl * .78 + .22), back = saturate(-nl * .5 + .5);
          float fwd = pow(saturate(dot(-v, l.direction)), 5.);
          vec3 sun = l.color * RECIPROCAL_PI * mix(.62, 1., leafAo);
          vec3 through = material.diffuseColor * vec3(1.50, 1.52, .50);
          r.directDiffuse += sun * (material.diffuseColor * front * (1. - .25 * thin) + through * thin * (back * .50 + fwd * 1.15));
          vec3 h = normalize(l.direction + v); float nh = saturate(dot(n, h));
          r.directDiffuse += sun * (pow(nh, 22.) * .16 * vThin * saturate(nl * 4.) * (.35 + .65 * pow(1. - saturate(dot(v, h)), 3.)));
        }
        void RE_IndirectDiffuse_Leaf(const in vec3 irr, const in vec3 gp, const in vec3 n, const in vec3 v, const in vec3 cn, const in LambertMaterial material, inout ReflectedLight r){
          vec3 wn = (vec4(n, 0.) * viewMatrix).xyz;
          vec3 e = irr + uAir[7]*mix(${v3(AMB_GROUND)}, ${v3(AMB_SKY)}, wn.y * .5 + .5);
          e += uAir[7]*vec3(.62, .56, .40)*saturate(.35 - wn.y)*(1. + vRed); // light that the bright ground sends up
          r.indirectDiffuse += e * mix(leafAo, 1., .35*saturate(-wn.y)) * RECIPROCAL_PI * material.diffuseColor * (1. + vec3(.24, .28, .06) * vThin);
        }
        #define RE_Direct RE_Direct_Leaf
        #define RE_IndirectDiffuse RE_IndirectDiffuse_Leaf`);
  };
  m.customProgramCacheKey = () => `leaf${o.a2c}${atlas.size}${ISLAND.on ? ctx.quality.id === 'low' : ''}`;
  return m;
}

export function foliageDepthMaterial(ctx: Ctx, atlas: Atlas, lod: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name: 'leaf-depth', side: THREE.DoubleSide,
    uniforms: { ...shared, uPlayer: ctx.uniforms.uPlayer, uTime: ctx.uniforms.uTime, uWind: ctx.uniforms.uWind, uLod: { value: lod }, uMap: { value: atlas.map } },
    vertexShader: `varying vec2 vUv2;\n${VERT_PARS}
      void main(){ vUv2 = uv;
        #ifdef USE_INSTANCING
          vec4 wp = cardWorld(modelMatrix * instanceMatrix, true);
        #else
          vec4 wp = cardWorld(modelMatrix, true);
        #endif
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: 'varying vec2 vUv2; uniform sampler2D uMap; void main(){ if (texture2D(uMap, vUv2).a < .42) discard; gl_FragColor = vec4(1.); }',
  });
}

export interface CardOpts {
  tile: number; w: number; h: number;
  /** Anchor along the card's height: 0 = grows from the foot, .5 = centred. */
  anchor?: number;
  bend?: number; flutter?: number; thin?: number; ao?: number;
  tint?: readonly [number, number, number]; rank: number; flip?: boolean;
  /** Part of a tile: u0, v0, size. */
  uv?: [number, number, number];
  /** From where to where along the tile's height, 0..1, for one leaf made of several cards. */
  vs?: [number, number];
}
type V = { x: number; y: number; z: number };

/** Collects cards, then writes them sorted by rank so a draw range is a lower level of detail. */
export class CardBuilder {
  private cards: { rank: number; c: V; off: number[]; n: number[]; uv: number[]; col: number[]; dat: number[]; idx: number[] }[] = [];
  get count() { return this.cards.length; }

  /** Card at `c`, `up` = direction its texture grows, `side` = its width axis, `n` = shading normal. */
  card(c: V, up: V, side: V, n: V, o: CardOpts, phase: number) {
    const [u0, v0, us] = o.uv ?? tileUV(o.tile), a = o.anchor ?? 0, bd = (o.bend ?? 0.12) * o.w;
    const fx = side.y * up.z - side.z * up.y, fy = side.z * up.x - side.x * up.z, fz = side.x * up.y - side.y * up.x;
    const off: number[] = [], uv: number[] = [], nn: number[] = [], col: number[] = [], dat: number[] = [];
    const t = o.tint ?? [1, 1, 1];
    for (let k = 0; k < 4; k++) {
      const sx = k & 1 ? 0.5 : -0.5, sy = (k >> 1) - a, b = (k === 0 || k === 3) ? bd : -bd;
      off.push(side.x * sx * o.w + up.x * sy * o.h + fx * b, side.y * sx * o.w + up.y * sy * o.h + fy * b, side.z * sx * o.w + up.z * sy * o.h + fz * b);
      uv.push(u0 + us * ((k & 1) !== (o.flip ? 1 : 0) ? 1 : 0), v0 + us * (o.vs ? o.vs[k >> 1] : k >> 1));
      nn.push(n.x, n.y, n.z); col.push(t[0] / 2, t[1] / 2, t[2] / 2, o.ao ?? 1); dat.push(o.rank, phase, o.flutter ?? 0.6, o.thin ?? 1);
    }
    this.cards.push({ rank: o.rank, c, off, n: nn, uv, col, dat, idx: [0, 1, 2, 2, 1, 3] });
  }

  /** Small ball (apple) or any solid lump that uses the atlas but never resizes. */
  ball(c: V, r: number, tile: number, rank: number, phase: number, tint: readonly [number, number, number], ao = 1) {
    const [u0, v0, us] = tileUV(tile), S = 7, R = 5, off: number[] = [], n: number[] = [], uv: number[] = [], col: number[] = [], dat: number[] = [], idx: number[] = [];
    for (let j = 0; j <= R; j++) for (let i = 0; i <= S; i++) {
      const th = j / R * Math.PI, ph = i / S * Math.PI * 2 + phase * 6.28, sr = Math.sin(th), y = Math.cos(th);
      const dimple = 1 - 0.22 * Math.max(0, y) ** 6 - 0.10 * Math.max(0, -y) ** 8;
      const x = sr * Math.cos(ph), z = sr * Math.sin(ph);
      off.push(x * r, y * r * dimple * 0.94, z * r); n.push(x, y, z);
      uv.push(u0 + us * i / S, v0 + us * (1 - j / R)); col.push(tint[0] / 2, tint[1] / 2, tint[2] / 2, ao); dat.push(rank, phase, 0.25, 0);
      if (i < S && j < R) { const k = j * (S + 1) + i; idx.push(k, k + 1, k + S + 1, k + S + 1, k + 1, k + S + 2); }
    }
    this.cards.push({ rank, c, off, n, uv, col, dat, idx });
  }

  /** Domed cap facing `n`, for flower heads that must look round from every side. */
  dome(c: V, n: V, r: number, tile: number, rank: number, phase: number, tint: readonly [number, number, number], ao = 1, flutter = 0.5) {
    const [u0, v0, us] = tileUV(tile), S = 4, off: number[] = [], nn: number[] = [], uv: number[] = [], col: number[] = [], dat: number[] = [], idx: number[] = [];
    const hl = Math.hypot(n.x, n.z) || 1, ax = { x: n.z / hl, y: 0, z: -n.x / hl }, ay = { x: n.y * ax.z - n.z * ax.y, y: n.z * ax.x - n.x * ax.z, z: n.x * ax.y - n.y * ax.x };
    for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) {
      const a = i / S * 2 - 1, b = j / S * 2 - 1, d = Math.min(1.35, Math.hypot(a, b)), up = Math.cos(d * 1.25) * 0.95, l = Math.hypot(a, b, 0.55);
      const p = (q: 'x' | 'y' | 'z') => ax[q] * a * r * 1.18 + ay[q] * b * r * 1.18 + n[q] * up * r;
      const m = (q: 'x' | 'y' | 'z') => (ax[q] * a + ay[q] * b + n[q] * 0.55) / l;
      off.push(p('x'), p('y'), p('z')); nn.push(m('x'), m('y'), m('z'));
      uv.push(u0 + us * i / S, v0 + us * j / S); col.push(tint[0] / 2, tint[1] / 2, tint[2] / 2, ao); dat.push(rank, phase, flutter, 0.35);
      if (i < S && j < S) { const k = j * (S + 1) + i; idx.push(k, k + 1, k + S + 1, k + S + 1, k + 1, k + S + 2); }
    }
    this.cards.push({ rank, c, off, n: nn, uv, col, dat, idx });
  }

  /** Tapered stick between two points, for the far trees whose trunk shares this material. */
  stick(a: V, b: V, r0: number, r1: number, tint: readonly [number, number, number], S = 5) {
    const [u0, v0, us] = tileUV(13), dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1;
    const px = dy / l, py = -dx / l, pl = Math.hypot(px, py) || 1, ax = { x: px / pl, y: py / pl, z: 0 };
    const bx = { x: (dy * ax.z - dz * ax.y) / l, y: (dz * ax.x - dx * ax.z) / l, z: (dx * ax.y - dy * ax.x) / l };
    const off: number[] = [], n: number[] = [], uv: number[] = [], col: number[] = [], dat: number[] = [], idx: number[] = [];
    for (let j = 0; j < 2; j++) for (let i = 0; i <= S; i++) {
      const t = i / S * Math.PI * 2, r = j ? r1 : r0, cx = Math.cos(t), sx = Math.sin(t);
      const nx = ax.x * cx + bx.x * sx, ny = ax.y * cx + bx.y * sx, nz = ax.z * cx + bx.z * sx;
      off.push(nx * r + j * dx, ny * r + j * dy, nz * r + j * dz); n.push(nx, ny, nz);
      uv.push(u0 + us * i / S, v0 + us * j); col.push(tint[0] / 2, tint[1] / 2, tint[2] / 2, 0.8); dat.push(0, 0, 0, 0);
      if (i < S && !j) idx.push(i, i + 1, i + S + 1, i + S + 1, i + 1, i + S + 2);
    }
    this.cards.push({ rank: -1, c: a, off, n, uv, col, dat, idx });
  }

  build(): THREE.BufferGeometry {
    this.cards.sort((a, b) => a.rank - b.rank);
    let nv = 0, ni = 0;
    for (const c of this.cards) { nv += c.off.length / 3; ni += c.idx.length; }
    const pos = new Float32Array(nv * 3), off = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), uv = new Uint16Array(nv * 2), col = new Uint8Array(nv * 4), dat = new Uint8Array(nv * 4);
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v = 0, q = 0, R = 0;
    const cut = new Array<number>(21).fill(ni); // index count holding every card of rank <= i / 20
    for (let i = 0; i <= 20; i++) { let n = 0; for (const c of this.cards) { if (c.rank > i / 20) break; n += c.idx.length; } cut[i] = n; }
    for (const c of this.cards) {
      for (const i of c.idx) idx[q++] = v + i;
      for (let k = 0; k < c.off.length / 3; k++, v++) {
        pos[v * 3] = c.c.x; pos[v * 3 + 1] = c.c.y; pos[v * 3 + 2] = c.c.z;
        for (let e = 0; e < 3; e++) { off[v * 3 + e] = c.off[k * 3 + e]; nor[v * 4 + e] = Math.max(-127, Math.min(127, Math.round(c.n[k * 3 + e] * 127))); }
        R = Math.max(R, Math.hypot(c.off[k * 3], c.off[k * 3 + 1], c.off[k * 3 + 2]));
        for (let e = 0; e < 2; e++) uv[v * 2 + e] = Math.round(c.uv[k * 2 + e] * 65535);
        for (let e = 0; e < 4; e++) { col[v * 4 + e] = Math.max(0, Math.min(255, Math.round(c.col[k * 4 + e] * 255))); dat[v * 4 + e] = Math.max(0, Math.min(255, Math.round(c.dat[k * 4 + e] * 255))); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aOff', new THREE.BufferAttribute(off, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    g.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
    g.setAttribute('aData', new THREE.BufferAttribute(dat, 4, true));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); g.boundingSphere!.radius += R * 1.3 + 0.2;
    g.computeBoundingBox(); g.boundingBox!.expandByScalar(R);
    g.userData.cut = cut;
    this.cards = [];
    return g;
  }
}

/** Index count for a kept fraction of cards, matching the shader's own cut. */
export function drawCount(g: THREE.BufferGeometry, keep: number): number {
  const cut = g.userData.cut as number[];
  return cut[Math.min(20, Math.ceil(keep * 1.1 * 20))];
}
