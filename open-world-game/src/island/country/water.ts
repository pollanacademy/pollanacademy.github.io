/** Water of the plain: canals beside the tracks and the sheet that stands on flooded and newly planted plots. All in one batch, one shape for a square. */
import * as THREE from 'three';
import { heightAt } from '../../core/ground.ts';
import { NOISE_GLSL } from '../../core/noise.ts';
import type { Ctx } from '../../core/types.ts';
import { BANK, C, CANAL_W, ROW, S, TRACK, TRACK_W, plotAt } from '../fields.ts';
import { amount } from '../grid.ts';
import { CANAL, canalAt } from '../height.ts';
import { claimed, type Square } from '../squares.ts';

/** Metres of the water in a canal below its banks. */
export const LOW = 0.14;
/** How deep the water stands in a plot. */
const STAND = 0.05;
/** Seedlings in rows, painted on the water at four heights so that they stand up; far away what is left of them: green that closes as one looks along the field. */
const RICE = /* glsl */ `
float rice(vec2 p, vec2 to, float high, out float tip){
  float dist = length(to), slope = min(dist/max(high, .2), 40.); vec2 dir = to/max(dist, .01), k = vec2(1./.24, 1./.285), q = vec2(dot(p, vec2(${C.toFixed(6)}, ${S.toFixed(6)})), dot(p, vec2(${(-S).toFixed(6)}, ${C.toFixed(6)})))*k, d = vec2(dot(dir, vec2(${C.toFixed(6)}, ${S.toFixed(6)})), dot(dir, vec2(${(-S).toFixed(6)}, ${C.toFixed(6)})))*k;
  vec2 w = fwidth(q); float fine = smoothstep(.8, .3, max(w.x, w.y)), rows = smoothstep(.8, .3, w.y), grow = .75 + .5*gNoise(p*.21), mean = 1. - exp(-.15*slope*grow), c = mean*mix(1., .62 + .76*(.5 + .5*cos(6.2832*(q.y - .5 - d.y*.1*slope))), rows); tip = .6;
  if (fine > .01) { float s = 0., h = 0.; for (int i = 0; i < 4; i++) { float t = float(i)*.075; vec2 a = q - d*t*min(slope, 12.), n = floor(a), f = (a - n - .5 - (vec2(gHash(n), gHash(n + 17.)) - .5)*vec2(.5, .22))/k; float r = (.062 - .05*t/.3)*grow, m = smoothstep(r, r*.45, length(f)); if (m > s) { s = m; h = t/.225; } } c = mix(c, s, fine); tip = mix(tip, h, fine); }
  return clamp(c, 0., 1.); }`;
export const waterMaterial = (ctx: Ctx): THREE.MeshStandardMaterial => {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.07, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = ctx.uniforms.uTime; const rep = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('field water: ' + a); return s.replace(a, b); };
    sh.vertexShader = rep(rep(sh.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vP; varying float vH;'), '#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xz; vH = position.y;');
    sh.fragmentShader = rep(rep(rep(rep(sh.fragmentShader, '#include <common>', `#include <common>\nvarying vec2 vP; varying float vH; uniform float uTime; float gRice = 0.;\n${NOISE_GLSL}\n${RICE}\nfloat rip(vec2 p){ return gNoise(p*2.1 + vec2(uTime*.22, uTime*.13)) + .45*gNoise(p*5.3 - vec2(uTime*.3, -uTime*.21)); }`),
      '#include <normal_fragment_maps>', `{ float dist = length(vViewPosition), e = .06 + dist*.004, a = .013*smoothstep(130., 10., dist)*(.35 + gNoise(vP*.08 + uTime*.05)), h = rip(vP); normal = normalize((viewMatrix*vec4(normalize(vec3((h - rip(vP + vec2(e, 0.)))/e*a, 1., (h - rip(vP + vec2(0., e)))/e*a)), 0.)).xyz); }`),
      '#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb *= .8 + .4*gNoise(vP*.45);
      { float t; float plot = step(vColor.g, vColor.r), c = rice(vP, vP - cameraPosition.xz, cameraPosition.y - vH, t)*plot, n = gNoise(vP*.31 + 4.); gRice = c; diffuseColor.rgb = mix(diffuseColor.rgb*(1. - .35*plot*c), vec3(.112, .222, .034)*(.62 + .55*t)*(.8 + .4*n), c); }`),
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .9, gRice);');
  };
  m.customProgramCacheKey = () => 'field-water-rice'; return m;
};
/** The water of one square, or null. Yields now and then: asking for heights takes time. */
export function* waterOf(sq: Square, cell: number): Generator<void, THREE.BufferGeometry | null> {
  const pos: number[] = [], col: number[] = [], idx: number[] = [], W = (u: number, v: number): [number, number] => [u * C - v * S, u * S + v * C], seen = new Map<string, number>(); let work = 0;
  const put = (key: string, u: number, v: number, y: number, c: readonly number[]) => { let i = seen.get(key); if (i === undefined) { const [x, z] = W(u, v); i = pos.length / 3; pos.push(x, y, z); col.push(c[0], c[1], c[2]); seen.set(key, i); } return i; };
  const cu = sq.x * C + sq.z * S, cv = -sq.x * S + sq.z * C, r = 46, mud = [0.105, 0.088, 0.055], green = [0.060, 0.078, 0.042];
  for (let row = Math.floor((cv - r) / ROW); row <= Math.floor((cv + r) / ROW); row++) {
    const v0 = row * ROW, wide = ((row % TRACK) + TRACK) % TRACK === 0;
    if (wide) { // the canal, in steps along it
      const mid = v0 + TRACK_W + CANAL_W / 2, st = cell; for (let i = Math.floor((cu - r) / st); i <= (cu + r) / st; i++) {
        const [x, z] = W((i + 0.5) * st, mid); if (!sq.holds(x, z) || Math.max(canalAt(...W(i * st, mid)), canalAt(...W((i + 1) * st, mid))) < 0.3) continue;
        const e = [0, 1].map(j => { const [a, b] = W((i + j) * st, mid), y = heightAt(a, b) + CANAL * canalAt(a, b) - LOW; return [-1, 1].map(s => put(`c${i + j},${row},${s}`, (i + j) * st, mid + s * (CANAL_W / 2 + 0.25), y, green)); });
        idx.push(e[0][0], e[0][1], e[1][0], e[1][0], e[0][1], e[1][1]); if (++work % 12 === 0) yield;
      }
    }
    const lo = v0 + (wide ? TRACK_W + CANAL_W : 0) + BANK, hi = v0 + ROW - BANK, nv = Math.max(1, Math.round((hi - lo) / cell)); // plots under water
    for (let u = cu - r; u < cu + r;) {
      const [x, z] = W(u, (lo + hi) / 2), p = plotAt(x, z); if (p.edge < 0) { u += 0.4; continue; } let a = u, b = u; const same = (q: number) => { const t = plotAt(...W(q, (lo + hi) / 2)); return t.edge > 0 && t.col === p.col; }; while (same(a - 0.5)) a -= 0.5; while (same(b + 0.5)) b += 0.5; u = b + 1;
      if (p.crop !== 'flooded' && p.crop !== 'young') continue; const nu = Math.max(1, Math.round((b - a) / cell)), P = (i: number, j: number): [number, number] => [a + (b - a) * i / nu, lo + (hi - lo) * j / nv], at = (i: number, j: number) => { const [U, V] = P(i, j), key = `p${p.col},${row},${i},${j}`; if (seen.has(key)) return seen.get(key)!; work++; return put(key, U, V, heightAt(...W(U, V)) + STAND, mud); };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [U, V] = P(i + 0.5, j + 0.5), [X, Z] = W(U, V); if (!sq.holds(X, Z) || amount('farm', X, Z) < 0.55 || plotAt(X, Z).edge < 0 || claimed(X, Z, -1.2)) continue; const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]; idx.push(q[0], q[1], q[2], q[2], q[1], q[3]); if (work > 90) { work = 0; yield; } }
    }
  }
  if (!idx.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
