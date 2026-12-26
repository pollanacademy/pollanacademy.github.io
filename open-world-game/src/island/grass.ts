import * as THREE from 'three';
import { heightAt } from '../core/ground.ts';
import { streamGap } from './height.ts';
import { NOISE_GLSL, rng, vnoise } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import type { Ctx, QualityId } from '../core/types.ts';
import { SWAY_GLSL } from '../env/foliage.ts';
import { plotAt, ROW, TRACK_W } from './fields.ts';
import { amount } from './grid.ts';
import { atCorner, roadAt, settledAt } from './plan.ts';
import { HOLE } from './soil.ts';
import { claimed } from './squares.ts';

/** Side of a patch, how far patches reach, tufts per square metre, blades of a tuft. */
const PATCH = 8, CHUNK = 32, SET: Record<QualityId, { reach: number; dense: number; blades: number }> = { low: { reach: 15, dense: 1.1, blades: 4 }, medium: { reach: 26, dense: 2.2, blades: 6 }, high: { reach: 38, dense: 4.0, blades: 8 }, ultra: { reach: 50, dense: 5.0, blades: 9 } };
/** Kinds of tuft; the shader colours them. */
const MEADOW = 0, DRY = 1, FLOWER = 2, RICE = 3, RIPE = 4, YOUNG = 5, GREENS = 6, REED = 7;

/** Grass, flowers and crops round the player. All tufts there are stand in one list without gaps, in pieces of CHUNK; when a patch goes, the last pieces move into its place. */
export class Grass {
  readonly mesh: THREE.Mesh; private set: (typeof SET)[QualityId]; private per: number; private have = new Map<string, number[]>(); private owner: number[][] = []; private used = 0; private room: number; private newAt: Float32Array; private newLook: Uint8Array; private at: THREE.InstancedBufferAttribute; private look: THREE.InstancedBufferAttribute; private geo: THREE.InstancedBufferGeometry; private eye = { value: new THREE.Vector3() }; private todo: { i: number; j: number; d: number }[] = []; private last = { i: 1e9, j: 1e9 };
  constructor(ctx: Ctx) {
    const s = this.set = SET[ctx.quality.id], R = rng(9), n = Math.ceil(s.reach / PATCH) + 1; this.per = Math.round(PATCH * PATCH * s.dense); let slots = 0; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * PATCH < s.reach + PATCH * 1.6) slots++; slots += 6; const pieces = Math.ceil(this.per / CHUNK); this.room = slots * pieces; this.newAt = new Float32Array(pieces * CHUNK * 4); this.newLook = new Uint8Array(pieces * CHUNK * 4);
    // a tuft: blades that lean out from the middle, three triangles each
    const pos: number[] = [], bend: number[] = [], idx: number[] = [];
    for (let b = 0; b < s.blades; b++) {
      const a = b * 2.4 + R() * 0.6, r = 0.05 + 0.16 * R(), h = 0.6 + 0.4 * R(), lean = 0.25 + 0.5 * R(), w = 0.012 + 0.008 * R(), cx = Math.cos(a) * r, cz = Math.sin(a) * r, q = pos.length / 3, sx = -Math.sin(a + 0.5), sz = Math.cos(a + 0.5);
      for (const [t, k] of [[0, -1], [0, 1], [0.55, -0.8], [0.55, 0.8], [1, 0]]) { const o = lean * t * t * 0.42; pos.push(cx + Math.cos(a) * o + sx * w * k, h * t * (1 - 0.18 * t), cz + Math.sin(a) * o + sz * w * k); bend.push(t, b / s.blades, R()); }
      idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4);
    }
    const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aBend', new THREE.Float32BufferAttribute(bend, 3)); g.setIndex(idx);
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(this.room * CHUNK * 4), 4); this.look = new THREE.InstancedBufferAttribute(new Uint8Array(this.room * CHUNK * 4), 4); this.at.setUsage(THREE.DynamicDrawUsage); this.look.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iAt', this.at); g.setAttribute('iLook', this.look); g.instanceCount = 0;
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uTime: ctx.uniforms.uTime, uWind: ctx.uniforms.uWind, uEyeG: this.eye, uPush: ctx.uniforms.uPlayer, uReach: { value: s.reach } });
      const rep = (t: string, a: string, b: string) => { if (!t.includes(a)) throw new Error('grass shader: ' + a); return t.replace(a, b); };
      sh.vertexShader = rep(rep(rep(sh.vertexShader, '#include <common>', `#include <common>
        attribute vec4 iAt, iLook; attribute vec3 aBend; uniform float uTime, uReach; uniform vec2 uWind; uniform vec3 uEyeG, uPush; varying vec3 vCol; varying float vUp; ${NOISE_GLSL} ${SWAY_GLSL}`), '#include <beginnormal_vertex>', `
        float kind = floor(iLook.x + .5), a = iLook.y*.02464, ca = cos(a), sa = sin(a); vec3 objectNormal = normalize(vec3((iLook.zw/127.5 - 1.).x + (aBend.z - .5)*.5, 1., (iLook.zw/127.5 - 1.).y + (aBend.y - .5)*.5));`), '#include <begin_vertex>', `
        float away = distance(iAt.xyz, uEyeG), H = iAt.w*smoothstep(uReach, uReach*.72, away), crop = step(2.5, kind)*step(kind, 5.5); vec3 q = position; q.xz *= mix(1., 1.35, crop); q = vec3(q.x*ca - q.z*sa, q.y, q.x*sa + q.z*ca);
        float wide = 1. + away*.045; vec2 axis = q.xz; vec3 transformed = iAt.xyz + vec3(axis.x*max(H, .3)*1.1, q.y*H, axis.y*max(H, .3)*1.1)*step(.02, H); vec3 rightV = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]) + 1e-4); transformed += rightV*(mod(float(gl_VertexID), 5.) < 3.5 ? (mod(float(gl_VertexID), 2.) - .5) : 0.)*.012*(wide - 1.)*2.;
        float gust = .5 + .5*sin(dot(iAt.xz, normalize(uWind + 1e-4))*.45 - uTime*1.7), t2 = aBend.x*aBend.x; transformed.xz += (uWind*(.35 + gust*.8)*.32 + .02*vec2(sin(uTime*3.1 + a*9.), sin(uTime*2.7 + a*5.)))*t2*H;
        vec2 off = transformed.xz - uPush.xz; float near = length(off); if (abs(iAt.y - uPush.y) < 1.) { float k = smoothstep(.75, .15, near); transformed.xz += off/max(near, .05)*k*.28*aBend.x; transformed.y -= k*.6*q.y*H; }
        vec2 P = iAt.xz; float m0 = gNoise(P*.0043 + 3.), m1 = gNoise(P*.019 + 8.); vec3 tint = mix(grassTint(P*.3), grassTint(P*.045 + 9.), .5)*mix(vec3(.80, .92, .84), vec3(1.07, 1.10, .86), smoothstep(.25, .8, m0*.6 + m1*.4));
        vCol = tint*1.25; if (kind > .5 && kind < 1.5) vCol = mix(tint, vec3(.36, .30, .12), .65); if (kind > 1.5 && kind < 2.5) vCol = aBend.y < .34 && aBend.x > .9 ? (iLook.y < 90. ? vec3(.86, .78, .70) : iLook.y < 170. ? vec3(.88, .56, .07) : vec3(.62, .20, .42)) : tint*1.2;
        if (kind > 2.5 && kind < 3.5) vCol = vec3(.092, .235, .032); if (kind > 3.5 && kind < 4.5) vCol = mix(vec3(.23, .24, .045), vec3(.46, .38, .080), aBend.x); if (kind > 4.5 && kind < 5.5) vCol = vec3(.150, .290, .050); if (kind > 5.5 && kind < 6.5) vCol = vec3(.085, .185, .048); if (kind > 6.5) vCol = mix(vec3(.10, .17, .04), vec3(.30, .27, .12), aBend.x*aBend.x);
        vCol *= (.82 + .36*aBend.z)*mix(.48, 1.12, aBend.x); vUp = aBend.x;`);
      sh.fragmentShader = rep(rep(sh.fragmentShader, '#include <common>', '#include <common>\nvarying vec3 vCol; varying float vUp;'), '#include <color_fragment>', 'diffuseColor.rgb = vCol;');
      sh.fragmentShader = rep(sh.fragmentShader, '#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'island-grass'; this.mesh = new THREE.Mesh(g, m); this.mesh.name = 'island grass'; this.mesh.frustumCulled = this.mesh.matrixAutoUpdate = false; this.mesh.receiveShadow = ctx.quality.id !== 'low';
  }
  /** Puts one piece at `to`: from the new patch, or the last one of the list. */
  private put(to: number, a: Float32Array, b: Uint8Array, from: number) {
    const o = to * CHUNK * 4, f = from * CHUNK * 4, e = f + CHUNK * 4; (this.at.array as Float32Array).set(a.subarray(f, e), o); (this.look.array as Uint8Array).set(b.subarray(f, e), o);
    for (const t of [this.at, this.look]) { t.addUpdateRange(o, CHUNK * 4); t.needsUpdate = true; }
  }
  private lose(list: number[]) {
    for (const c of [...list].sort((a, b) => b - a)) { const last = --this.used; if (c === last) continue; const o = this.owner[last]; this.put(c, this.at.array as Float32Array, this.look.array as Uint8Array, last); o[o.indexOf(last)] = c; this.owner[c] = o; }
  }
  private fill(i: number, j: number): number[] {
    const A = this.newAt, B = this.newLook, list: number[] = []; let n = 0; const R = rng((i + 9000) * 7919 + (j + 9000) * 1013), side = Math.ceil(Math.sqrt(this.per));
    const x0 = i * PATCH, z0 = j * PATCH, h = [0, 1, 2].map(b => [0, 1, 2].map(a => heightAt(x0 + a * PATCH / 2, z0 + b * PATCH / 2)));
    for (let k = 0; k < this.per; k++) {
      let x = x0 + ((k % side) + R()) / side * PATCH, z = z0 + (Math.floor(k / side) + R()) / side * PATCH; const r1 = R(), r2 = R(), r3 = R(), r4 = R(); if (x > HOLE.x0 && x < HOLE.x1 && z > HOLE.z0 && z < HOLE.z1) continue;
      const farm = amount('farm', x, z) > 0.5; let kind = MEADOW, H = 0.16 + 0.26 * r1 * r1 + 0.1 * vnoise(x * 0.3, z * 0.3), p;
      if (farm) { p = plotAt(x, z); if (p.track) { const v = -x * Math.sin(0.32) + z * Math.cos(0.32); if (r1 < 0.6 || Math.abs(v - Math.floor(v / ROW) * ROW - TRACK_W / 2) < 0.92 + r2 * 0.15) continue; } if (p.canal > 0.5) continue; if (p.edge > 0.25 && p.crop !== 'grove') { const flooded = p.crop === 'flooded'; if (flooded && r3 < 0.35) continue; kind = flooded ? YOUNG : p.crop === 'rice' ? RICE : p.crop === 'ripe' ? RIPE : p.crop === 'young' ? YOUNG : GREENS; const v = -x * Math.sin(0.32) + z * Math.cos(0.32), row = (Math.floor(v / 0.57) + 0.5 + (r4 - 0.5) * 0.13) * 0.57 - v, u = x * Math.cos(0.32) + z * Math.sin(0.32), on = (Math.floor(u / 0.24) + 0.5 + (r2 - 0.5) * 0.3) * 0.24 - u; x += Math.cos(0.32) * on - Math.sin(0.32) * row; z += Math.sin(0.32) * on + Math.cos(0.32) * row; H = flooded ? 0.2 + 0.1 * r2 : kind === GREENS ? 0.32 + 0.12 * r2 : kind === YOUNG ? 0.44 + 0.12 * r2 : 0.72 + 0.16 * r2; } }
      const sand = amount('sand', x, z), red = amount('red', x, z), rock = amount('rock', x, z), wood = amount('forest', x, z);
      if (kind < RICE) {
        if (sand + red > 0.35 && r3 < 0.82 + 0.4 * (sand + red)) continue; if (rock > 0.4 || amount('tea', x, z) > 0.4) continue; if (wood > 0.45) { if (r3 < 0.30) continue; H *= 1.2; }
        const bare = vnoise(x * 0.23, z * 0.23), rise = vnoise(x * 0.019 + 8, z * 0.019); if (bare > 0.72 && r3 < 0.7) continue; if (sand + red > 0.35 || rise > 0.66 && r4 < 0.6) kind = DRY; else if (wood < 0.4 && vnoise(x * 0.06 + 40, z * 0.06) > 0.56 && r4 < 0.16) kind = FLOWER; else if (amount('wet', x, z) > 0.4 && r4 < 0.5) { kind = REED; H = 0.6 + 0.6 * r2; } if (amount('fresh', x, z) > 0.45 && r4 < 0.62 && vnoise(x * 0.12 + 9, z * 0.12) > 0.36) { kind = REED; H = 0.7 + 0.75 * r2; }
      }
      const beside = roadAt(x, z, 1.7); if (beside) { if (kind >= RICE && kind !== REED || roadAt(x, z, 0.35) || settledAt(x, z, 4) || !!roadAt(x, z, 1) && r3 < 0.5) continue; H *= 0.75; } if (atCorner(x, z)) continue; if (claimed(x, z)) continue; const wet = streamGap(x, z); if (wet < 0.7) { if (wet < -0.5 || r4 > 0.5) continue; kind = REED; H = 0.5 + 0.5 * r2; }
      const u = (x - x0) / PATCH * 2, v = (z - z0) / PATCH * 2, a = Math.min(1, Math.max(0, Math.floor(u))), b = Math.min(1, Math.max(0, Math.floor(v))), fu = u - a, fv = v - b, rough = h[b][a] + h[b][a + 1] + h[b + 1][a] + h[b + 1][a + 1], y = (h[b][a] * (1 - fu) + h[b][a + 1] * fu) * (1 - fv) + (h[b + 1][a] * (1 - fu) + h[b + 1][a + 1] * fu) * fv;
      if (rough / 4 < SEA_Y + 0.7 && kind < RICE && kind !== REED) continue; if (y < SEA_Y + (kind === REED ? -0.3 : 0.1)) continue; const dx = (h[b][a + 1] - h[b][a]) / 4, dz = (h[b + 1][a] - h[b][a]) / 4; if (Math.hypot(dx, dz) > 0.6) continue;
      const w = n++ * 4; A[w] = x; A[w + 1] = (Math.abs(dx) + Math.abs(dz) > 0.12 || beside ? heightAt(x, z) : y) - 0.02; A[w + 2] = z; A[w + 3] = H; B[w] = kind; B[w + 1] = r2 * 255; B[w + 2] = 127.5 - Math.max(-1, Math.min(1, dx)) * 127; B[w + 3] = 127.5 - Math.max(-1, Math.min(1, dz)) * 127;
    }
    const m = Math.ceil(n / CHUNK); A.fill(0, n * 4, m * CHUNK * 4); for (let k = 0; k < m && this.used < this.room; k++) { this.put(this.used, A, B, k); list.push(this.used); this.owner[this.used++] = list; } return list;
  }
  update(eye: THREE.Vector3, ms: number): boolean {
    this.eye.value.copy(eye); const i = Math.floor(eye.x / PATCH), j = Math.floor(eye.z / PATCH), n = Math.ceil(this.set.reach / PATCH) + 1, R = this.set.reach + PATCH * 0.6, high = eye.y - Math.max(SEA_Y, heightAt(eye.x, eye.z)) > this.set.reach; this.mesh.visible = !high; if (high) return true;
    if (i !== this.last.i || j !== this.last.j) {
      this.last = { i, j }; const d = (a: number, b: number) => Math.hypot((a + 0.5) * PATCH - eye.x, (b + 0.5) * PATCH - eye.z); this.todo.length = 0;
      for (const [k, s] of this.have) { const [a, b] = k.split(',').map(Number); if (d(a, b) > R + PATCH) { this.have.delete(k); this.lose(s); } }
      for (let a = i - n; a <= i + n; a++) for (let b = j - n; b <= j + n; b++) if (d(a, b) < R && !this.have.has(`${a},${b}`)) this.todo.push({ i: a, j: b, d: d(a, b) }); this.todo.sort((a, b) => b.d - a.d);
    }
    const end = performance.now() + ms; while (this.todo.length) { const t = this.todo.pop()!; this.have.set(`${t.i},${t.j}`, this.fill(t.i, t.j)); if (performance.now() > end) break; }
    this.geo.instanceCount = this.used * CHUNK; this.mesh.visible = this.used > 0; return !this.todo.length;
  }
  dispose() { this.geo.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.removeFromParent(); }
}
