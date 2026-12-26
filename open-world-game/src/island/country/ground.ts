/** Ground laid over the land where its mesh is too coarse: the raised yards and the banks of the canals. Grass and earth in the colours of the meadows round them. */
import * as THREE from 'three';
import { heightAt } from '../../core/ground.ts';
import { NOISE_FAST, NOISE_UNIFORMS, vnoise } from '../../core/noise.ts';
import { L, LAYERS } from '../../world/bake.ts';
import type { Shared } from '../../world/materials.ts';
import { C, CANAL_W, ROW, S, TRACK, TRACK_W } from '../fields.ts';
import { CANAL, canalAt } from '../height.ts';
import type { Square } from '../squares.ts';
import { ORCHARD, bedAt, orchardY } from './hamlet.ts';
import { SKIRT, YARD, spot, type Farm } from './place.ts';

/** Vertex colour: red earth instead of grass, green light. */
export function groundMaterial(s: Shared): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.93, vertexColors: true });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uAlb: s.uAlb, uTile: s.uTile }, NOISE_UNIFORMS); const rep = (a: string, f: string, t: string) => { if (!a.includes(f)) throw new Error('country ground: ' + f); return a.replace(f, t); };
    sh.vertexShader = rep(rep(sh.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vP;'), '#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xz;');
    sh.fragmentShader = rep(rep(sh.fragmentShader, '#include <common>', `#include <common>\nvarying vec2 vP; uniform highp sampler2DArray uAlb; uniform vec2 uTile[${LAYERS}];\n${NOISE_FAST}`), '#include <color_fragment>', `
      { vec2 P = vP; float n0 = gNoise(P*.23 + 5.), n1 = gNoise(P*1.3), n2 = gNoise(P*5.1 + 3.); vec4 aG = texture(uAlb, vec3(P*.8*uTile[${L.turf}], ${L.turf}.)), aD = texture(uAlb, vec3(P*uTile[${L.dirt}], ${L.dirt}.));
        vec3 tint = mix(grassTint(P*.3), grassTint(P*.045 + 9.), .5), c = tint*(.60 + .78*aG.r)*(.80 + .40*n1); c = mix(c, tint*(.6 + .78*aG.r)*vec3(.62, .86, .80), smoothstep(.55, .75, n0*.7 + n2*.3)*.6);
        vec3 e = mix(aD.rgb, vec3(.27, .21, .14)*(.6 + .8*aD.a), .45)*(.85 + .3*n0); float w = smoothstep(.38, .62, vColor.r + (n1 - .5)*.45 + (n2 - .5)*.35); diffuseColor.rgb = mix(c, e, w)*vColor.g; }`);
  };
  m.customProgramCacheKey = () => 'country-ground'; return m;
}
class Mesh {
  pos: number[] = []; nor: number[] = []; col: number[] = []; idx: number[] = [];
  v(x: number, y: number, z: number, n: readonly number[], earth: number, light = 1) { this.pos.push(x, y, z); this.nor.push(n[0], n[1], n[2]); this.col.push(earth, light, 0); return this.pos.length / 3 - 1; }
  quad(a: number, b: number, c: number, d: number) { this.idx.push(a, b, c, a, c, d); }
  build() { const g = new THREE.BufferGeometry(); for (const [n, l] of [['position', this.pos], ['normal', this.nor], ['color', this.col]] as const) g.setAttribute(n, new THREE.Float32BufferAttribute(l, 3)); g.setIndex(this.idx); return g; }
}
/** The yard of a farm: level where people live, a rounded bank all round. `tier` 0 for phones. */
function yard(m: Mesh, f: Farm, tier: number) {
  const hw = YARD.w / 2, X: number[] = [], Z: number[] = [], out = SKIRT.map(q => q[0]).slice(1), nx = tier ? 14 : 8, nz = tier ? 18 : 10, tube = f.kind === 'tube' || f.kind === 'shop', n0 = out.length;
  X.push(...out.map(q => -hw - q).reverse(), ...Array.from({ length: nx + 1 }, (_, i) => -hw + (2 * hw * i) / nx), ...out.map(q => hw + q)); Z.push(...out.map(q => 1.5 + q), ...Array.from({ length: nz + 1 }, (_, i) => 1.5 - ((YARD.d + 1.5) * i) / nz), ...out.map(q => -YARD.d - q)); Z.splice(0, n0, ...out.map(q => 1.5 + q).reverse());
  const drop = (q: number) => { if (q <= 0) return 0.03; let i = 0; while (i + 2 < SKIRT.length && q > SKIRT[i + 1][0]) i++; const [a, b] = SKIRT[i], [c, d] = SKIRT[i + 1]; return Math.max(-2.4, b + ((d - b) * (q - a)) / (c - a)); }, ids: number[] = [];
  const near = (x: number, z: number, cx: number, cz: number, hx: number, hz: number) => Math.hypot(Math.max(0, Math.abs(x - cx) - hx), Math.max(0, Math.abs(z - cz) - hz));
  for (const z of Z) for (const x of X) {
    const ox = Math.max(0, Math.abs(x) - hw), oz = Math.max(0, z - 1.5, -YARD.d - z), q = Math.hypot(ox, oz), y = drop(q), g = (drop(q - 0.15) - drop(q + 0.15)) / 0.3, l = Math.hypot(1, g), ux = q ? (Math.sign(x) * ox) / q : 0, uz = q ? (z > 0 ? oz : -oz) / q : 0, [wx, wz] = spot(f, x, z), [nX, nZ] = [ux * Math.cos(f.rot) + uz * Math.sin(f.rot), -ux * Math.sin(f.rot) + uz * Math.cos(f.rot)];
    const d = Math.min(near(x, z, 0.6, -7.4, 4.6, 4.1), near(x, z, 2.6, -1, 1.3, 2.4), tube ? near(x, z, 0, -18, 2.5, 6) : near(x, z, -1.8, -16.5, 7.2, 5)), earth = Math.max(0, 0.95 - d * 0.55) * (q > 0 ? 0.5 : 1) + (q > 1.2 ? 0.35 : 0); ids.push(m.v(wx, f.y + y, wz, [(nX * g) / l, 1 / l, (nZ * g) / l], earth, q > 2 ? 0.8 : 1));
  }
  const w = X.length; for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < w; i++) { const a = ids[j * w + i], b = ids[j * w + i + 1], c = ids[(j + 1) * w + i + 1], d = ids[(j + 1) * w + i]; m.quad(a, b, c, d); }
}
/** The raised beds of the orchard: earth under the trees and where the banks fall to the water. */
function* orchard(m: Mesh, tier: number): Generator<void> {
  const { w, d, beds, half, top, rot } = ORCHARD, U: number[] = [], V: number[] = [2.6, 1.9, 1.2, 0.2, -2.2, -4.6, -5.2, -5.5, -5.9, -6.3], y0 = orchardY(), s = Math.sin(rot), c = Math.cos(rot); U.push(-w / 2 - 1.6, -w / 2 - 0.8); for (const b of beds) U.push(b - half - 0.95, b - half - 0.5, b - half - 0.2, b - half, b - half * 0.5, b, b + half * 0.5, b + half, b + half + 0.2, b + half + 0.5, b + half + 0.95); U.push(w / 2 + 0.8, w / 2 + 1.6);
  const us = [...new Set(U.map(q => +Math.max(-w / 2 - 1.6, Math.min(w / 2 + 1.6, q)).toFixed(2)))].sort((a, b) => a - b), step = tier ? 1.8 : 3.6; for (let v = -8; v > -d + 3.2; v -= step) V.push(v); V.push(-d + 2.6, -d + 2.1, -d + 1.6, -d + 0.8, -d, -d - 0.8, -d - 1.6);
  const ids: number[] = []; for (const v of V) { for (const u of us) { const y = bedAt(u, v), a = bedAt(u - 0.15, v) - bedAt(u + 0.15, v), b = bedAt(u, v - 0.15) - bedAt(u, v + 0.15), l = Math.hypot(a, b, 0.3), [x, z] = spot(ORCHARD, u, v), r = (vnoise(x * 0.9, z * 0.9) - 0.5) * 0.07; ids.push(m.v(x, y0 + y + r, z, [(a * c + b * s) / l, 0.3 / l, (-a * s + b * c) / l], y < top - 0.1 ? 0.85 : Math.abs(u - 2.6) < 1.6 && v > -4.6 ? 0.8 : 0.32, y < 0 ? 0.6 : 1)); } yield; }
  const n = us.length; for (let j = 0; j + 1 < V.length; j++) for (let i = 0; i + 1 < n; i++) m.quad(ids[j * n + i], ids[j * n + i + 1], ids[(j + 1) * n + i + 1], ids[(j + 1) * n + i]);
}
/** Metres from the edge of a canal towards its middle, height, earth. */
const SHORE = [[-0.55, 0.035, 0], [0.05, 0, 0.1], [0.45, -0.16, 0.55], [0.85, -0.42, 1], [1.05, -0.62, 1]] as const;
function* banks(m: Mesh, sq: Square, step: number): Generator<void> {
  const W = (u: number, v: number): [number, number] => [u * C - v * S, u * S + v * C], cu = sq.x * C + sq.z * S, cv = -sq.x * S + sq.z * C, r = 46; let work = 0;
  for (let row = Math.ceil((cv - r) / ROW / TRACK) * TRACK; row <= (cv + r) / ROW; row += TRACK) for (const side of [-1, 1]) {
    const mid = row * ROW + TRACK_W + CANAL_W / 2, edge = mid + side * CANAL_W / 2, at = (i: number) => {
      const u = i * step, d = canalAt(...W(u, mid)), w = (vnoise(u * 0.55, row + side) - 0.5) * 0.5; return { d, id: SHORE.map(([q, y, e], j) => { const v = edge - side * (q + (q > 0 ? w : 0)), [x, z] = W(u, v), p = SHORE[Math.max(0, j - 1)], n = SHORE[Math.min(SHORE.length - 1, j + 1)], t = (p[1] - n[1]) / (n[0] - p[0]), l = Math.hypot(1, t); return m.v(x, heightAt(x, z) + CANAL * canalAt(x, z) + (y > 0 ? y : y * d + 0.03), z, [(side * t * S) / l, 1 / l, (-side * t * C) / l], e, j > 2 ? 0.7 : 1); }) }; };
    let last: ReturnType<typeof at> | undefined;
    for (let i = Math.floor((cu - r) / step); i <= (cu + r) / step; i++) {
      const [x, z] = W((i + 0.5) * step, mid); if (!sq.holds(x, z) || Math.max(canalAt(...W(i * step, mid)), canalAt(...W((i + 1) * step, mid))) < 0.1) { last = undefined; continue; } const a: ReturnType<typeof at> = last ?? at(i), b = last = at(i + 1);
      for (let j = 0; j + 1 < SHORE.length; j++) { const p = [a.id[j], b.id[j], b.id[j + 1], a.id[j + 1]]; if (side < 0) p.reverse(); m.quad(p[0], p[1], p[2], p[3]); } if (++work % 8 === 0) yield;
    }
  }
}
/** The ground of the orchard, a piece of its own. */
export function* orchardGround(tier: number): Generator<void, THREE.BufferGeometry> { const m = new Mesh(); yield* orchard(m, tier); return m.build(); }
/** All laid ground of one square; `farms`: those whose yard belongs to it. */
export function* groundOf(sq: Square, farms: readonly Farm[]): Generator<void, THREE.BufferGeometry | null> { const m = new Mesh(); for (const f of farms) { yard(m, f, sq.tier); yield; } yield* banks(m, sq, sq.tier ? 1.5 : 3); return m.idx.length ? m.build() : null; }
