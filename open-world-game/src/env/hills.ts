import * as THREE from 'three';
import { cleared, seaCut, shoreZ, townWeight } from '../core/town.ts';
import { heightAt } from '../core/ground.ts';
import { fbm, NOISE_GLSL, rng } from '../core/noise.ts';
import { T } from './atlas.ts';
import { CardBuilder } from './foliage.ts';

const CX = 0, CZ = 18, R0 = 105, R1 = 560;
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Country beyond the woods. Starts just under the real ground so the two overlap without a seam. */
export function hillHeight(x: number, z: number): number {
  const r = Math.hypot(x - CX, z - CZ), a = Math.atan2(z - CZ, x - CX);
  const base = heightAt(x, z), roll = fbm(x * 0.0065 + 20, z * 0.0065 + 7, 4);
  const ridge = ss(170, 330, r) * 16 * fbm(a * 2.2 + 30, 2.5, 3) + ss(300, 540, r) * 58 * (0.25 + fbm(Math.cos(a) * 2.4 + 9, Math.sin(a) * 2.4 + 4, 4));
  const wild = base - 0.5 * (1 - ss(125, 170, r)) + ss(130, 300, r) * (roll - 0.42) * 22 + ridge;
  if (z > -28) return wild;
  const t = townWeight(x, z), low = base - 1.6; // stays under the town and its beach
  const h = seaCut(x, z, wild);
  return shoreZ(x) - z > 0 ? Math.min(h, low) : h * (1 - t) + low * t;
}

export function makeHills(leafMat: THREE.Material): THREE.Group {
  const g = new THREE.Group(), A = 144, B = 34;
  const pos = new Float32Array((A + 1) * (B + 1) * 3), idx: number[] = [];
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
    const a = i / A * Math.PI * 2, r = R0 + (R1 - R0) * (j / B) ** 1.5, k = (j * (A + 1) + i) * 3;
    const x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r;
    pos[k] = x; pos[k + 1] = hillHeight(x, z) - (j === B ? 60 : 0); pos[k + 2] = z;
    if (i < A && j < B) { const p = j * (A + 1) + i; idx.push(p, p + 1, p + A + 1, p + A + 1, p + 1, p + A + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${NOISE_GLSL}`)
      .replace('#include <map_fragment>', `
        // patchwork: meadows, a few ripe fields, woods on the steeper and higher ground
        vec2 q = vW.xz + 18. * vec2(gNoise(vW.xz * .02), gNoise(vW.zx * .02 + 9.));
        float field = gHash(floor(q / vec2(74., 58.))), wood = smoothstep(.47, .56, gFbm(vW.xz * .011 + 3.) + clamp(vW.y * .0035, 0., .14));
        vec3 c = mix(grassTint(vW.xz * .3), vec3(.24, .20, .075), step(.80, field) * .8); c *= .9 + .25 * field;
        c = mix(c, vec3(.030, .050, .016) * (.7 + .9 * gNoise(vW.xz * .17)), wood);
        diffuseColor.rgb = c;`);
  };
  const m = new THREE.Mesh(geo, mat); m.name = 'hills'; m.frustumCulled = false; m.matrixAutoUpdate = false;
  g.add(m);

  // clumps of distant trees that roughen the ridges
  const b = new CardBuilder(), R = rng(8);
  for (let i = 0; i < 950; i++) {
    const a = R() * 6.283, r = 128 + 300 * R() ** 1.2, x = CX + Math.cos(a) * r, z = CZ + Math.sin(a) * r;
    if (fbm(x * 0.014 + 3, z * 0.014, 2) < 0.46) continue;
    if (z < -28 && (cleared(x, z, 6) || shoreZ(x) - z > -30)) { R(); R(); R(); R(); continue; }
    const s = 9 + R() * 8, y = hillHeight(x, z) + s * 0.32, v = 0.62 + R() * 0.3;
    // facing the property is enough: nobody ever sees their backs
    const nx = -Math.cos(a), nz = -Math.sin(a);
    b.card({ x, y, z }, { x: 0, y: 1, z: 0 }, { x: -nz, y: 0, z: nx }, { x: nx * 0.5, y: 0.8, z: nz * 0.5 }, { tile: T.tree, w: s * (1.2 + R() * 0.5), h: s, anchor: 0.5, bend: 0.05, flutter: 0, thin: 0.02, ao: 0.9, rank: 0, flip: R() < 0.5, tint: [v, v, v] }, 0);
  }
  const t = new THREE.Mesh(b.build(), leafMat); t.name = 'far-trees'; t.frustumCulled = false; t.matrixAutoUpdate = false;
  g.add(t);
  return g;
}
