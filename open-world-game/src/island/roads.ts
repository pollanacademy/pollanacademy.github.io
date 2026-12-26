import * as THREE from 'three';
import { heightAt } from '../core/ground.ts';
import { NOISE_GLSL } from '../core/noise.ts';
import { L, LAYERS } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import type { Shared } from '../world/materials.ts';
import { GRID } from './data.ts';
import { DECK_KERB, DECK_SIDE } from './deck.ts';
import { ROADS, VERGE, along, eachRoad, onBridge, settledAt, type Road } from './plan.ts';
import { groundGLSL, layerGLSL, type Maps } from './soil.ts';
import { toMouth } from './squares.ts';

/** Roads are cut into pieces by squares of this size, so that only what is in view is drawn. */
const CHUNK = 2048, FLARE = 6, SKIRT = 1.7;

/** How far this point is from the asphalt of the nearest other road; negative on it. */
function toOther(me: Road, x: number, z: number): number { let g = 99; eachRoad(x, z, (r, i, t, d) => { if (r !== me) g = Math.min(g, d - r.half[i] - (r.half[i + 1] - r.half[i]) * t); }); return g; }

interface Row { s: number; x: number; y: number; z: number; dx: number; dz: number; half: number; gap: number; left: number; right: number; bridge: boolean; town: number }
/** Cross sections of a road, closer together where roads meet. A road that ends on another stops at the edge of its asphalt. */
function rows(r: Road): Row[] {
  const o: Row[] = [], cut = [0, 1].map(e => { const j = r.joins.find(q => q.end === e); return !!j && j.s > 9 && j.s < ROADS[j.to].length - 9; });
  for (let s = 0; ;) {
    const p = along(r, Math.min(s, r.length)), gap = toOther(r, p.x, p.z), nearEnd = s < 40 ? 0 : s > r.length - 40 ? 1 : -1;
    if (!(gap < -0.6 && nearEnd >= 0 && cut[nearEnd])) {
      const f = nearEnd >= 0 && cut[nearEnd] && gap < FLARE ? FLARE - Math.sqrt(Math.max(0, FLARE * FLARE - (FLARE - Math.max(0, gap)) ** 2)) : 0, h = p.half + f, side = (q: number) => toMouth(p.x - p.dz * q, p.z + p.dx * q, h) < 0 || toOther(r, p.x - p.dz * q, p.z + p.dx * q) < (f > 0 ? -0.2 : 3) ? 1 : 0;
      o.push({ s: Math.min(s, r.length), x: p.x, y: p.y, z: p.z, dx: p.dx, dz: p.dz, half: h, gap: Math.min(gap, 30), left: side(-h), right: side(h), bridge: onBridge(r, s), town: settledAt(p.x, p.z, 4) ? 1 : 0 });
    }
    if (s >= r.length) break; s = Math.min(r.length, s + (gap < 22 || toMouth(p.x, p.z, 24) < 12 ? 2 : 5));
  }
  return o;
}

export function roadMaterial(s: Shared, maps: Maps, low: boolean): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, s, maps);
    const rep = (t: string, a: string, b: string) => { if (!t.includes(a)) throw new Error('road shader: ' + a); return t.replace(a, b); };
    sh.vertexShader = rep(rep(sh.vertexShader, '#include <common>', `#include <common>
      attribute vec4 aRoad, aMark; varying vec4 vRoad, vMark; varying vec3 vWp;`), '#include <project_vertex>', `#include <project_vertex>
      vRoad = aRoad; vMark = aMark; vWp = position;
      // far off the land is only roughly there: the road comes a little nearer to the eye on the same line of sight, so it is never swallowed
      { vec4 q = mvPosition; q.xyz *= 1. - .0004 - .022*clamp((length(q.xyz) - 40.)/900., 0., 1.); gl_Position = projectionMatrix*q; }`);
    let f = sh.fragmentShader;
    f = rep(f, '#include <common>', `#include <common>
      uniform highp sampler2DArray uAlb, uNrm; uniform vec2 uTile[${LAYERS}]; uniform sampler2D uKind[3], uSlope;
      varying vec4 vRoad, vMark; varying vec3 vWp; ${NOISE_GLSL} ${layerGLSL(low)} ${groundGLSL(low)}
      float band(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x)*(1. - smoothstep(b - w, b + w, x)); }
      float dash(float x, float on, float all, float w){ float q = mod(x, all); return band(q, 0., on, w)*(1. - smoothstep(.35, 1., w*2./all)) + on/all*smoothstep(.35, 1., w*2./all); }`);
    f = rep(f, '#include <map_fragment>', `
      vec2 P = vWp.xz, dPx = dFdx(P), dPy = dFdy(P); float dist = length(vViewPosition), far = smoothstep(${low ? '30., 70.' : '70., 150.'}, dist);
      float stops = max(vMark.w, 0.), side = vRoad.x, along = vRoad.y, h = vRoad.z, gap = vRoad.w, e = abs(side) - h, wx = max(fwidth(side)*.75, .012), wy = max(fwidth(along)*.75, .012);
      float n0 = gNoise(P*.23), n1 = gNoise(P*1.1 + 5.), n2 = far < 1. ? gNoise(P*4.3 + 9.) : .5, m1 = gNoise(P*.019 + 8.);
      vec4 a, nn; float vg = 0., vWood = 1.; layer(${L.asphalt}, P, dPx, dPy, far, a, nn); vec3 c = a.rgb*(.86 + .26*n0); float wide = smoothstep(5., 5.8, h);
      // where wheels run it is darker and smoother; here and there it was mended
      float lane = mix(abs(abs(side) - 1.6), min(abs(abs(side) - 1.75), abs(abs(side) - 5.2)), wide), track = smoothstep(.55, .1, abs(lane - .72))*step(gap, 90.); c *= 1. - .16*track*(.6 + .6*n1);
      float mend = smoothstep(.70, .73, gNoise(vec2(along*.09, floor(side/3.5 + 40.)*7.)) + .02*n2); c *= 1. - .10*mend; float seam = abs(gNoise(P*.37 + 60. + .5*vec2(n1, n2)) - .5), crack = smoothstep(.007 + .25*wx, .0, seam)*smoothstep(.62, .76, gNoise(P*.07 + 21.)); c *= 1. - .16*crack*(1. - far);
      c = mix(c, vec3(.20, .175, .125), smoothstep(-.55, .1, e + (n1 - .5)*.5)*.55*(1. - step(.5, side < 0. ? vMark.x : vMark.y))); // sand blown to the edge
      // painted lines: yellow in the middle, white for lanes and edges, none where roads meet
      float meet = smoothstep(1.2, 2.2, gap), worn = smoothstep(.78, .55, n1*.45 + n2*.55), as = abs(side), y2 = band(as, .10, .22, wx)*meet, y1 = band(side, -.07, .07, wx)*max(dash(along, 2., 4.2, wy), max(step(gap, 29.), step(vMark.w, -.4)))*meet; // unbroken before junctions and in sharp bends
      float open = 1. - step(.5, side < 0. ? vMark.x : vMark.y), w2 = band(as, 3.55, 3.69, wx)*dash(along, 3., 9., wy)*meet, we = band(as, h - mix(.30, .42, wide), h - mix(.18, .29, wide), wx)*open*meet*max(wide, 1. - step(.5, vMark.z)), stop = band(gap, 1.4, 1.75, wx + wy)*step(.15, side)*step(side, h)*stops*step(as, 3.4 + wide*4.);
      vec3 white = vec3(.70, .69, .64), yellow = vec3(.72, .46, .07); c = mix(c, yellow, y2*wide*max(worn, .55)*.92); c = mix(c, white, max(max(y1*(1. - wide)*max(worn, .55), w2*wide*worn), max(we, stop)*worn)*.92);
      // gờ giảm tốc: low yellow strips across the lane before one gives way
      c = mix(c, yellow*1.05, band(mod(gap, .55), .06, .28, wx + wy)*step(8.2, gap)*step(gap, 11.5)*stops*step(.12, side)*step(side, h - .35)*worn*.95);
      // beside the asphalt: gravel, then the grass, sand or snow of the land; in a town a kerb and flagstones
      if (e > -.05 && (side < 0. ? vMark.x : vMark.y) < .5) {
        vec4 aM, nM, aD, nD, aF, nF, nG; vec2 kUv = kindUv(P, n0, n1); vec4 kA = texture2D(uKind[0], kUv), kB = texture2D(uKind[1], kUv);
        float wd = smoothstep(.34, .60, kA.r + (n0 - .5)*.35); vec3 g = meadow(P, dPx, dPy, far, n0, n1, n2, m1, landTint(P, m1), wd, aM, nM, aD, nD, nG); vWood = mix(1., ${low ? '1.2' : '1.75'}, wd);
        float sd = smoothstep(.40, .62, kA.a + (n0 - .5)*.3); if (sd > .01) { layer(${L.sand}, P, dPx, dPy, far, aF, nF); vec3 cS = aF.rgb*(.84 + .26*n0)*(.92 + .14*n1), tf = landTint(P, m1)*1.15; cS = mix(cS, vec3(.60, .47, .305)*(.80 + .30*n0 + .16*(n2 - .5)), .6*smoothstep(.34, .60, gNoise(P*vec2(.16, .22) + 4.)*.7 + n1*.3)); cS = mix(cS, tf, smoothstep(.52, .70, n1*.6 + n0*.4)*.75); g = mix(g, cS, sd); nG = mix(nG, nF, sd); } g = mix(g, vec3(.44, .15, .055)*(.8 + .3*n0), smoothstep(.40, .62, kB.b));
        g = mix(g, aD.rgb*vec3(.80, .74, .62)*(.7 + .5*n1), smoothstep(.45, .55, kA.g)*smoothstep(.85, 1.35, e + (n1 - .5)*.7)*.9); // the dyke of the paddies
        vec3 b = mix(aD.rgb*vec3(1.15, 1.1, 1.0)*(.8 + .4*n2), g, smoothstep(.15, .85, e + (n1 - .5)*1.1 + (n2 - .5)*.6 - .25)); vec4 nb = mix(nD, nG, smoothstep(.15, .85, e + (n1 - .5)*1.1 - .25)); vg = 1.;
        if (vMark.z > .02) { float vw = ${VERGE.toFixed(1)}*sqrt(min(1., vMark.z*1.15)); layer(${L.flags}, P, dPx, dPy, far, aF, nF); vec3 k = aF.rgb*vec3(.94, .89, .82); vec3 kerb = vec3(.46, .44, .40); if (gap < 16. && gap > .3) kerb = mix(kerb, mix(vec3(.62, .60, .55), vec3(.52, .055, .035), step(.5, fract(along*.5))), .85*worn); k = mix(kerb*(.8 + .3*n1), k, smoothstep(.20, .24, e)); // red and white where one must not stop
           b = mix(k, g, smoothstep(vw - .25, vw + .15, e + (n1 - .5)*.3)); if (e < vw) nb = nF; }
        float t = smoothstep(-.03, .03, e); c = mix(c, b, t); nn = mix(nn, nb, t); }
      diffuseColor.rgb = c;`);
    f = rep(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(nn.b, .55, 1.);');
    // the verge is lit exactly like the land it runs into, so that no line shows between them
    f = rep(f, '#include <normal_fragment_maps>', `{ vec2 t = (nn.xy*2. - 1.)*(1. - far), tv = t*mix(1., .3, smoothstep(12., 60., dist)); tv += vec2(gNoise(P*2.1 + .4) - gNoise(P*2.1 - .4), gNoise(P*2.1 + vec2(-.4, .4)) - gNoise(P*2.1 + vec2(.4, -.4)))*.35*(1. - far);
        t *= mix(.8, .2, smoothstep(12., 60., dist)); vec3 gW = normalize(cross(dFdx(vWp), dFdy(vWp))); gW = gW.y < 0. ? -gW : gW; if (gW.y < .7 || e > 1.5) gW = vec3(0., 1., 0.);
        normal = normalize((viewMatrix*vec4(normalize(gW + mix(vec3(t.x, 0., t.y), vec3(tv.x, 0., tv.y), vg)), 0.)).xyz); }`);
    f = rep(f, '#include <aomap_fragment>', `float sla = texture2D(uSlope, (P - vec2(${GRID.x.toFixed(1)}, ${GRID.z.toFixed(1)}))/${GRID.step.toFixed(1)}/vec2(${GRID.w.toFixed(1)}, ${GRID.h.toFixed(1)}) + .5/vec2(${GRID.w.toFixed(1)}, ${GRID.h.toFixed(1)})).a, gc = mix(.5, 1., nn.a)*mix(1., sla, .8)*vWood;
      reflectedLight.indirectDiffuse *= mix(mix(.55, 1., nn.a), gc, vg); reflectedLight.indirectSpecular *= mix(.5, gc*.5, vg); reflectedLight.directSpecular *= mix(.6, .35, vg); reflectedLight.directDiffuse *= mix(1., mix(.62, 1., nn.a)*mix(1., sla, .35), vg);`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `island-road-${low}`;
  return m;
}

class Strip {
  pos: number[] = []; nor: number[] = []; road: number[] = []; mark: number[] = []; idx: number[] = [];
  row(q: Row, lift: number, stop: number) {
    const h = q.half, out = q.bridge ? [h, h, h] : [h, h + VERGE, h + VERGE + SKIRT], ys = q.bridge ? [0, 0, 0] : [0, -0.015, -0.75], at = this.pos.length / 3;
    for (const [side, dy] of [[-out[2], ys[2]], [-out[1], ys[1]], [-out[0], ys[0]], [out[0], 0], [out[1], ys[1]], [out[2], ys[2]]]) {
      this.pos.push(q.x - q.dz * side, q.y + dy + lift, q.z + q.dx * side); this.nor.push(0, 1, 0); this.road.push(side, q.s, h, q.gap); this.mark.push(q.left, q.right, q.town, stop);
    }
    return at;
  }
  join(a: number, b: number) { for (let k = 0; k < 5; k++) this.idx.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k); }
  build(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(), f = (n: string, v: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); f('position', this.pos, 3); f('normal', this.nor, 3); f('aRoad', this.road, 4); f('aMark', this.mark, 4); g.setIndex(this.idx); g.computeBoundingSphere(); return g; }
}

/** A bridge: slab, raised walks, railings, piers, and arches over the long ones of the highways. */
function bridge(r: Road, a: number, b: number, detail: number): THREE.BufferGeometry {
  const k = new Kit(() => -60, detail, 11), L0 = b - a, n = Math.max(2, Math.round(L0 / 5)), P = Array.from({ length: n + 1 }, (_, i) => along(r, a + (L0 * i) / n)), at = (p: (typeof P)[0], side: number, y: number): V3 => [p.x - p.dz * side, p.y + y, p.z + p.dx * side], open = (p: (typeof P)[0], side: number) => toOther(r, ...([0, 2].map(q => at(p, side, 0)[q]) as [number, number])) < 0.6;
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[i + 1], w = p.half + DECK_SIDE;
    k.mat(L.stone, 0xcfc6b4, { weather: 4, vary: 0.02 }).beam(at(p, 0, -0.4), at(q, 0, -0.4), w * 2 + 0.1, 0.72, { b: 0.02 });
    for (const s of [-1, 1]) {
      const c = s * (p.half + DECK_SIDE / 2), e = s * (w - 0.04); if (open(p, e) || open(q, e)) continue;
      k.mat(L.stone, 0xe4dccb, { weather: 3, vary: 0.02 }).beam(at(p, c, DECK_KERB - 0.15), at(q, c, DECK_KERB - 0.15), DECK_SIDE, 0.3, { b: 0.02 });
      k.mat(L.paint, 0x2f7f7c, { weather: 2, vary: 0.02 }); k.beam(at(p, e, 1.12), at(q, e, 1.12), 0.11, 0.09, { b: 0.015 }); for (const y of [0.36, 0.62, 0.88]) k.beam(at(p, e, y), at(q, e, y), 0.045, 0.045, { b: 0 });
      k.mat(L.stone, 0xefe8d8, { weather: 3, vary: 0.03 }); for (const t of [0, 0.5]) { const x = at(p, e, 0.66), z = at(q, e, 0.66); k.box(0.17, 1.06, 0.17, x[0] + (z[0] - x[0]) * t, x[1] + (z[1] - x[1]) * t, x[2] + (z[2] - x[2]) * t, { r: [0, -Math.atan2(p.dz, p.dx), 0], b: 0.015 }); }
    }
  }
  const m = Math.max(1, Math.round(L0 / 22)); k.mat(L.stone, 0xb9b1a0, { weather: 6, vary: 0.03 });
  for (let i = 1; i < m; i++) { const p = along(r, a + (L0 * i) / m), foot = heightAt(p.x, p.z) - 0.8, top = p.y - 0.76, turn = -Math.atan2(p.dz, p.dx); if (top - foot < 1) continue; k.box(1.1, 0.7, (p.half + DECK_SIDE) * 1.8, p.x, top - 0.3, p.z, { r: [0, turn, 0], b: 0.03 }); for (const s of [-0.55, 0.55]) { const c = at(p, s * p.half * 1.1, 0); k.box(0.9, top - foot - 0.5, 1.3, c[0], (top - 0.5 + foot) / 2, c[2], { r: [0, turn, 0], b: 0.04 }); } }
  if (r.kind === 'main' && L0 > 40) for (const s of [-1, 1]) { // white arches
    const H = Math.min(9.5, L0 * 0.13), q = Math.max(10, Math.round(L0 / 5)), A = Array.from({ length: q + 1 }, (_, i) => { const p = along(r, a + (L0 * i) / q), t = i / q; return { d: at(p, s * (p.half + DECK_SIDE + 0.35), -0.1), u: at(p, s * (p.half + DECK_SIDE + 0.35), -0.3 + H * 4 * t * (1 - t)) }; });
    for (let i = 0; i < q; i++) { k.mat(L.paint, 0xf1ece0, { weather: 2, vary: 0.01 }).beam(A[i].u, A[i + 1].u, 0.5, 0.7, { b: 0.04 }); if (i && A[i].u[1] - A[i].d[1] > 1.4) k.beam(A[i].d, A[i].u, 0.09, 0.09, { b: 0 }); }
  }
  return k.build();
}

const sharp = (r: Road, s: number) => { const a = along(r, Math.max(0, s - 12)), b = along(r, Math.min(r.length, s + 12)); return Math.abs(Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz)) > 24 / 60; };
/** All roads of the island as they are drawn. What wheels and feet stand on is in height.ts and deck.ts. */
export class Roads {
  readonly group = new THREE.Group(); private parts: { mesh: THREE.Mesh; far: number }[] = []; private mat: THREE.Material;
  constructor(shared: Shared, maps: Maps, built: THREE.Material, tier: number) {
    this.group.name = 'roads'; this.mat = roadMaterial(shared, maps, tier === 0); const strips = new Map<string, Strip>();
    ROADS.forEach((r, k) => {
      const R = rows(r), lift = 0.004 + (ROADS.length - k) * 0.0012; let now: Strip | undefined, last = -1, name = '';
      for (let i = 0; i < R.length; i++) {
        const q = R[i], key = `${Math.floor(q.x / CHUNK)},${Math.floor(q.z / CHUNK)}`, stop = r.joins.some(j => (j.end ? r.length - q.s : q.s) < 30 && j.s > 9) ? 1 : sharp(r, q.s) ? -1 : 0; let s = strips.get(key); if (!s) strips.set(key, s = new Strip());
        if (now && name !== key) now.join(last, now.row(q, lift, stop)); // the first row of the next piece closes this one
        const cur = s.row(q, lift, stop); if (now === s) s.join(last, cur);
        now = s; name = key; last = cur;
      }
      for (const b of r.bridges) { const g = new THREE.Mesh(bridge(r, Math.max(0, b[0] - 2), Math.min(r.length, b[1] + 2), tier ? 1 : 0.5), built); g.name = 'bridge'; g.castShadow = tier > 0; this.put(g, [600, 1100, 1800][tier]); }
    });
    for (const s of strips.values()) { const g = new THREE.Mesh(s.build(), this.mat); g.name = 'road'; this.put(g, 1e9); }
  }
  private put(m: THREE.Mesh, far: number) { m.receiveShadow = true; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.geometry.computeBoundingSphere(); this.group.add(m); this.parts.push({ mesh: m, far }); }
  update(eye: THREE.Vector3) { for (const p of this.parts) { const b = p.mesh.geometry.boundingSphere!; p.mesh.visible = b.center.distanceTo(eye) - b.radius < p.far; } }
  dispose() { for (const p of this.parts) p.mesh.geometry.dispose(); this.mat.dispose(); }
}
