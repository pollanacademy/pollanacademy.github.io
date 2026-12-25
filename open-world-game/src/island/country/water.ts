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
export const waterMaterial = (ctx: Ctx): THREE.MeshStandardMaterial => {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.07, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = ctx.uniforms.uTime; const rep = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('field water: ' + a); return s.replace(a, b); };
    sh.vertexShader = rep(rep(sh.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vP;'), '#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xz;');
    sh.fragmentShader = rep(rep(rep(sh.fragmentShader, '#include <common>', `#include <common>\nvarying vec2 vP; uniform float uTime;\n${NOISE_GLSL}\nfloat rip(vec2 p){ return gNoise(p*2.1 + vec2(uTime*.22, uTime*.13)) + .45*gNoise(p*5.3 - vec2(uTime*.3, -uTime*.21)); }`),
      '#include <normal_fragment_maps>', `{ float dist = length(vViewPosition), e = .06 + dist*.004, a = .013*smoothstep(130., 10., dist)*(.35 + gNoise(vP*.08 + uTime*.05)), h = rip(vP); normal = normalize((viewMatrix*vec4(normalize(vec3((h - rip(vP + vec2(e, 0.)))/e*a, 1., (h - rip(vP + vec2(0., e)))/e*a)), 0.)).xyz); }`),
      '#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= .8 + .4*gNoise(vP*.45);');
  };
  m.customProgramCacheKey = () => 'field-water'; return m;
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
