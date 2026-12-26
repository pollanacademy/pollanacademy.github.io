/** Water of the plain: canals beside the tracks and the sheet that stands on flooded and newly planted plots. All in one batch, one shape for a square. */
import * as THREE from 'three';
import { heightAt } from '../../core/ground.ts';
import { NOISE_GLSL } from '../../core/noise.ts';
import type { Ctx } from '../../core/types.ts';
import { C, CANAL_W, ROW, S, TRACK_W, hasTrack, plotsOf } from '../fields.ts';
import { amount } from '../grid.ts';
import { CANAL, canalAt } from '../height.ts';
import { roadAt } from '../plan.ts';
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
  for (let row = Math.floor((cv - r) / ROW) - 1; row <= Math.floor((cv + r) / ROW) + 1; row++) {
    const v0 = row * ROW, wide = hasTrack(row);
    if (wide) { // the canal, in steps along it
      const mid = v0 + TRACK_W + CANAL_W / 2, st = cell; for (let i = Math.floor((cu - r) / st); i <= (cu + r) / st; i++) {
        const [x, z] = W((i + 0.5) * st, mid); if (!sq.holds(x, z) || Math.max(canalAt(...W(i * st, mid)), canalAt(...W((i + 1) * st, mid))) < 0.3) continue;
        const e = [0, 1].map(j => { const [a, b] = W((i + j) * st, mid), y = heightAt(a, b) + CANAL * canalAt(a, b) - LOW; return [-1, 1].map(s => put(`c${i + j},${row},${s}`, (i + j) * st, mid + s * (CANAL_W / 2 + 0.25), y, green)); });
        idx.push(e[0][0], e[0][1], e[1][0], e[1][0], e[0][1], e[1][1]); if (++work % 12 === 0) yield;
      }
    }
    for (const p of plotsOf(row, cu - r, cu + r)) { // plots under water
      if (p.crop !== 'flooded' && p.crop !== 'young') continue; const nu = Math.max(1, Math.round(p.w / cell)), nv = Math.max(1, Math.round((ROW - 1) / cell)), at = (i: number, j: number) => { const key = `p${p.col},${row},${i.toFixed(2)},${j.toFixed(2)}`; if (seen.has(key)) return seen.get(key)!; work++; const [U, V] = p.at(i / nu, j / nv); return put(key, U, V, heightAt(...W(U, V)) + STAND, mud); };
      const mid = (i: number, j: number) => W(...p.at(i / nu, j / nv));
      // where a road, a path or a yard begins the sheet is split and cut along it: it lies higher than the ground and would cover the way
      const taken = (i: number, j: number, more: number) => { const [x, z] = mid(i, j); return claimed(x, z, more - 0.6) || !!roadAt(x, z, more + 1.2); }, sheet = (i: number, j: number, s: number) => {
        const r = s * cell * 0.71; if (taken(i + s / 2, j + s / 2, -r)) return; const c = [[i, j], [i, j + s], [i + s, j + s], [i + s, j]], near = taken(i + s / 2, j + s / 2, r), o: number[] = [];
        if (near && s > 0.6) { for (const [a, b] of c) sheet((a + i) / 2, (b + j) / 2, s / 2); return; } const off = c.map(([a, b]) => near && taken(a, b, 0));
        c.forEach((A, n) => {
          const m = (n + 1) % 4; if (!off[n]) o.push(at(A[0], A[1])); if (off[n] === off[m]) return; let lo = 0, hi = 1; const [F, T] = off[n] ? [c[m], A] : [A, c[m]], on = (t: number) => [F[0] + (T[0] - F[0]) * t, F[1] + (T[1] - F[1]) * t] as const; // from free to taken, so that both neighbours find the same point
          for (let q = 0; q < 5; q++) { const t = (lo + hi) / 2; if (taken(...on(t), 0)) hi = t; else lo = t; } o.push(at(...on(lo)));
        });
        for (let n = 2; n < o.length; n++) idx.push(o[0], o[n - 1], o[n]);
      };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [X, Z] = mid(i + 0.5, j + 0.5); if (!sq.holds(X, Z) || amount('farm', X, Z) < 0.55) continue; sheet(i, j, 1); if (work > 90) { work = 0; yield; } }
    }
  }
  if (!idx.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
