/** The bay: shallow turquoise over sand, foam on the shore, limestone islands in the haze. */
import * as THREE from 'three';
import { FOUNTAIN, KERB, SEA_Y } from '../core/town.ts';
import { ISLAND } from '../core/config.ts';
import { heightAt } from '../core/ground.ts';
import { isles } from '../island/isles.ts';
import { NOISE_GLSL } from '../core/noise.ts';
import type { Ctx } from '../core/types.ts';

import { fbm, rng } from '../core/noise.ts';

function line(a: number, fine: number, b: number, step: number, k: number): number[] {
  const o = [a]; let v = a, s = step; const dir = Math.sign(b - a);
  while ((b - v) * dir > 0) { if ((v - fine) * dir > 0) s *= k; v += s * dir; o.push(v); }
  return o;
}
export function buildSea(ctx: Ctx, low: boolean): THREE.Mesh {
  const st = low ? 3 : 1.6, right = line(0, 90, 620, low ? 5 : 3, 1.18), X = [...right.slice(1).reverse().map(v => -v), ...right], Z = line(-158, -196, -860, st, 1.16);
  const w = X.length, h = Z.length, pos = new Float32Array(w * h * 3), dep = new Float32Array(w * h), idx: number[] = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; pos[k * 3] = X[i]; pos[k * 3 + 1] = SEA_Y; pos[k * 3 + 2] = Z[j]; dep[k] = Z[j] < -330 ? 9 : SEA_Y - heightAt(X[i], Z[j]); }
  for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) {
    const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if (Math.max(dep[a], dep[b], dep[c], dep[d]) < -0.5) continue;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aDepth', new THREE.BufferAttribute(dep, 1));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(pos, (_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, seaMaterial(ctx)); mesh.name = 'sea'; mesh.receiveShadow = !low; mesh.renderOrder = 1; mesh.matrixAutoUpdate = false;
  return mesh;
}
/** Water by depth below its surface (`aDepth`). `wide`: for the whole island, with lakes and rivers (`aFresh`), waves that calm down with distance and nothing showing through deep water. */
export function seaMaterial(ctx: Ctx, wide = false): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.09, transparent: true, depthWrite: false });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: ctx.uniforms.uTime });
    const rep = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('sea shader: ' + a); return s.replace(a, b); };
    sh.vertexShader = rep(sh.vertexShader, '#include <common>', '#include <common>\nattribute float aDepth; varying float vDepth, vLift; varying vec3 vWp; uniform float uTime;');
    // a slow swell that lifts the waterline up the sand and draws it back
    sh.vertexShader = rep(sh.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>
      float lift = .055*sin(uTime*.62 + position.x*.045) + .03*sin(uTime*.93 + position.x*.11 + 1.7); lift *= exp(-max(aDepth, 0.)*.35);
      float far = smoothstep(2., 6., aDepth); lift += far*(.10*sin(position.z*.21 + uTime*.8 + position.x*.05) + .07*sin(position.x*.17 - uTime*.6));
      transformed.y += lift; vDepth = aDepth + lift; vLift = lift; vWp = transformed;`);
    let f = sh.fragmentShader;
    f = rep(f, '#include <common>', `#include <common>\nvarying float vDepth; varying float vLift; varying vec3 vWp; uniform float uTime;\n${NOISE_GLSL}
      float wv(vec2 p, float t){ return gNoise(p*vec2(.35, .8) + vec2(t*.10, t*.42))*1.0 + gNoise(p*vec2(1.1, 1.9) + vec2(-t*.35, t*.55))*.42 + gNoise(p*3.7 + vec2(t*.6, -t*.5))*.16; }`);
    f = rep(f, '#include <map_fragment>', `
      vec2 P = vWp.xz; float dist = length(vViewPosition), dw = vDepth;
      // off the town the depth is known exactly (townGround in core/town.ts): no corners of the mesh in the waterline
      { float o = -166. + 2.2*sin(P.x*.055 + .6) + 1.1*sin(P.x*.13) - P.y, k = smoothstep(94., 78., abs(P.x))*smoothstep(-260., -215., P.y)*step(P.y, -120.); if (k > 0.) dw = mix(dw, (o > 0. ? .052*o + .0016*o*o : .047*o) + vLift, k); }
      float dp = max(dw, 0.);
      // light on the sand under shallow water
      float ca = pow(1. - abs(gNoise(P*1.5 + uTime*.35) - gNoise(P*1.5 - uTime*.3 + 7.)), 9.)*smoothstep(1.6, .1, dp)*smoothstep(60., 15., dist);
      vec3 shal = vec3(.060, .43, .42), mid = vec3(.012, .245, .300), deep = vec3(.006, .080, .165);
      float patchy = gNoise(P*.035 + 4.)*.6 + gNoise(P*.09)*.4;
      vec3 body = mix(shal, mid, smoothstep(.25, 2.4, dp + patchy*.9 - .4)); body = mix(body, deep, smoothstep(2.4, 8.5, dp + patchy*2. - 1.));
      body += ca*vec3(.16, .20, .13);
      body = mix(body, vec3(.004, .070, .190), .75*smoothstep(160., 700., dist));
      // foam: a thin lip where the water ends and one or two soft lines rolling in behind it; off is metres out
      float off = (sqrt(.0027 + .0064*dp) - .052)*312.5, lace = gNoise(P*2.3 + vec2(0., uTime*.2))*.6 + gNoise(P*6.7 - uTime*.18)*.4, bend = gNoise(P*.05 + uTime*.02)*.9;
      float roll = fract(off*.105 + uTime*.075 + bend), crest = smoothstep(.0, .035, roll)*smoothstep(.20, .035, roll)*smoothstep(15., 9., off)*smoothstep(.4, 2.2, off)*smoothstep(.30, .62, gNoise(P*.09 + floor(off*.105 + uTime*.075 + bend)*7.));
      float foam = smoothstep(.075, .0, dp - .035*lace)*smoothstep(-.01, .02, dw)*.62 + crest*smoothstep(.20, .62, lace + crest*.35)*.72; foam = clamp(foam, 0., 1.);
      diffuseColor.rgb = mix(body, vec3(.86, .88, .86), foam);`);
    f = rep(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.10 + .16*smoothstep(40., 260., dist), .9, foam);');
    f = rep(f, '#include <normal_fragment_maps>', `
      { float t = uTime, e = .12 + dist*.0025, amp = .20*smoothstep(0., .8, dp + .06)*mix(1., .28, smoothstep(20., 260., dist)); float h = wv(P, t), hx = wv(P + vec2(e, 0.), t), hz = wv(P + vec2(0., e), t);
        normal = normalize((viewMatrix*vec4(normalize(vec3((h - hx)/e*amp, 1., (h - hz)/e*amp)), 0.)).xyz); }`);
    f = rep(f, '#include <opaque_fragment>', `
      { float nv = saturate(dot(normal, normalize(vViewPosition))), fr = .02 + .98*pow(1. - nv, 5.); float murk = 1. - exp(-dp*.95);
        diffuseColor.a = max(mix(mix(.12, .97, murk), 1., fr), foam*.95)*smoothstep(-.012, .03, dw); outgoingLight *= mix(vec3(1.), vec3(.58, .80, 1.), smoothstep(120., 520., dist)); }
      #include <opaque_fragment>`);
    if (wide) {
      sh.vertexShader = rep(sh.vertexShader, 'attribute float aDepth;', 'attribute float aDepth, aFresh, aLess; varying float vFresh, vLess;');
      sh.vertexShader = rep(sh.vertexShader, 'transformed.y += lift;', 'vFresh = aFresh; vLess = aLess; lift *= (1. - aFresh)*(1. - smoothstep(35., 110., distance(cameraPosition, position))); transformed.y += lift;');
      f = rep(f, 'varying float vDepth;', 'varying float vDepth, vFresh, vLess;');
      f = rep(f, 'float patchy =', `if (vFresh > .5 && dw < -.012) discard; // lakes and rivers: green over mud, no surf
      shal = mix(shal, vec3(.125, .175, .085), vFresh); mid = mix(mid, vec3(.040, .110, .072), vFresh); deep = mix(deep, vec3(.016, .062, .056), vFresh);
      ca *= 1. - .75*vFresh;
      float patchy =`);
      f = rep(f, 'foam = clamp(foam, 0., 1.);', 'foam = clamp(foam, 0., 1.)*(1. - vFresh)*(1. - smoothstep(350., 900., dist)); body *= .86 + .28*gNoise(P*.006 + uTime*.004);');
      f = rep(f, 'float t = uTime, e = .12 + dist*.0025, amp = .20*', 'float t = uTime*mix(1., .45, vFresh), e = .12 + dist*.0025, amp = mix(.20, .085, vFresh)*');
      f = rep(f, 'foam*.95)*smoothstep(-.012, .03, dw);', 'max(foam*.95, smoothstep(3., 5.5, dp)))*smoothstep(-.012, .03, dw)*(1. - vLess);');
    }
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => wide ? 'island-sea' : 'town-sea';
  return m;
}

/** Water in the fountain: the basin, the two bowls, and what spills over their rims. */
export function fountainWater(ctx: Ctx, tier: number): THREE.Mesh {
  const pos: number[] = [], fall: number[] = [], idx: number[] = [], sg = [20, 32, 48][tier];
  const ring = (r0: number, y0: number, r1: number, y1: number, f0: number, f1: number) => { const s = pos.length / 3; for (let i = 0; i <= sg; i++) { const a = (i / sg) * 6.28319, c = Math.sin(a), q = Math.cos(a); pos.push(c * r0, y0, q * r0, c * r1, y1, q * r1); fall.push(f0, f1); if (i < sg) { const k = s + i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } };
  ring(0.3, 0.47, 2.64, 0.47, 0, 0); ring(0.08, 1.62, 1.24, 1.62, 0, 0); ring(0.08, 2.43, 0.64, 2.43, 0, 0);
  const spill = (r: number, y: number, r2: number, y2: number) => { const n = 7, p = (t: number): [number, number] => [r + (r2 - r) * Math.sqrt(t), y + (y2 - y) * t * (0.35 + 0.65 * t)]; for (let i = 0; i < n; i++) { const a = p(i / n), b = p((i + 1) / n); ring(b[0], b[1], a[0], a[1], 0.02 + (i + 1) / n, 0.02 + i / n); } };
  spill(1.33, 1.69, 1.62, 0.47); spill(0.7, 2.48, 0.92, 1.62);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aFall', new THREE.Float32BufferAttribute(fall, 1)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.08, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: ctx.uniforms.uTime });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFall; varying float vFall; varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFall = aFall; vL = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vFall; varying vec3 vL; uniform float uTime;\n${NOISE_GLSL}
      float rip(vec2 p){ float r = length(p), t = uTime; return .5*sin(r*21. - t*7.)*exp(-abs(r - 1.62)*1.7) + gNoise(p*4.5 + t*.7)*.9 + gNoise(p*10. - t*1.1)*.45; }`)
      .replace('#include <map_fragment>', `float an = atan(vL.x, vL.z), wfoam = 0.; float strand = gNoise(vec2(an*13., vFall*2.2 - uTime*3.4))*.6 + gNoise(vec2(an*41., vFall*5. - uTime*5.6))*.4;
      if (vFall > 0.) diffuseColor = vec4(vec3(.62, .72, .72), smoothstep(.50, .78, strand)*.62*smoothstep(1.03, .8, vFall));
      else { float r = length(vL.xz); wfoam = vL.y < 1. ? smoothstep(.20, .0, abs(r - 1.62 + .10*(gNoise(vL.xz*6. + uTime) - .5)))*smoothstep(.40, .86, gNoise(vL.xz*mat2(.8, .6, -.6, .8)*23. + uTime*2.)*.55 + gNoise(vL.zx*49. - uTime*3.)*.45) : 0.; diffuseColor = vec4(mix(mix(vec3(.030, .115, .105), vec3(.085, .185, .150), gNoise(vL.xz*1.3)), vec3(.75), wfoam*.6), mix(.90, 1., wfoam)); }`)
      .replace('#include <normal_fragment_maps>', `if (vFall <= 0.) { vec2 p = vL.xz; float e = .02, h = rip(p); normal = normalize((viewMatrix*vec4(normalize(vec3((h - rip(p + vec2(e, 0.)))*1.1, 1., (h - rip(p + vec2(0., e)))*1.1)), 0.)).xyz); }`);
  };
  m.customProgramCacheKey = () => 'town-fountain';
  const mesh = new THREE.Mesh(g, m); mesh.name = 'fountain'; mesh.position.set(FOUNTAIN.x, KERB, FOUNTAIN.z); mesh.updateMatrix(); mesh.matrixAutoUpdate = false; mesh.receiveShadow = tier > 0; mesh.renderOrder = 1; return mesh;
}

/** Limestone stacks hung with jungle, far enough out to be half lost in the air. */
export function islands(tier: number): THREE.Mesh[] {
  if (ISLAND.on) return isles(tier); // low and green, as in the south; the stacks only stand in the small town of before
  const R = rng(19), pos: number[] = [], col: number[] = [], sets: number[][] = [[], [], [], []], nu = [36, 64, 96][tier], nv = [15, 27, 40][tier]; let idx: number[] = [];
  // x, z, radius, height
  const at: [number, number, number, number][] = [[-60, -345, 26, 46], [-96, -366, 34, 64], [-132, -350, 24, 34], [10, -470, 44, 62], [78, -392, 28, 56], [106, -404, 26, 38], [168, -372, 36, 50], [-205, -420, 50, 78], [-34, -500, 34, 38], [250, -440, 48, 70], [46, -330, 8, 17], [57, -336, 6, 9], [128, -520, 60, 54]];
  const seed: number[] = at.map(() => R() * 60);
  at.forEach(([x, z, r, h], n) => {
    idx = sets[x < -80 ? 0 : x < 30 ? 1 : x < 130 ? 2 : 3]; const s = seed[n], start = pos.length / 3, P: THREE.Vector3[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = (i / nu) * 6.28319 - 1.5708, t = j / nv, c = Math.cos(a), q = Math.sin(a), y = Math.pow(t, 0.92);
      const towers = 0.80 + 0.42 * fbm(c * 1.3 + s, q * 1.3 + s * 2, 3) + 0.16 * fbm(c * 5 + s, q * 5 + y * 1.6, 3), crown = Math.pow(Math.max(0, 1 - Math.pow(y, 3.2)), 0.55), foot = 1 - 0.16 * Math.exp(-Math.pow((y - 0.035) / 0.025, 2)) + 0.10 * (1 - y);
      const top = 0.72 + 0.5 * fbm(c * crown * 1.7 + s * 3, q * crown * 1.7 + s, 3), rr = r * 0.66 * towers * crown * foot;
      P.push(new THREE.Vector3(x + c * rr, SEA_Y - 1.2 + h * y * (1 + (top - 1) * y), z + q * rr * 0.86));
    }
    const nor = (i: number, j: number) => { const w = nu + 1, l = P[j * w + (i - 1 + nu) % nu], e = P[j * w + (i + 1) % nu], d = P[Math.max(0, j - 1) * w + i], u = P[Math.min(nv, j + 1) * w + i]; return e.clone().sub(l).cross(u.clone().sub(d)).normalize().negate(); };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = P[j * (nu + 1) + i], m = nor(i % nu, j), a = i % nu, ny = Math.abs(m.y), hy = (p.y - SEA_Y) / h, wild = fbm(p.x * 0.10 + s, p.y * 0.13 + p.z * 0.07, 3);
      const green = Math.min(1, Math.max(0, (ny * 1.5 + wild * 1.5 + hy * 0.34 - 1.12) * 5)) * (hy > 0.09 ? 1 : 0), bump = green * r * 0.085 * (0.4 + 1.5 * fbm(a * 0.75 + s, p.y * 0.42, 2)), out = new THREE.Vector3(p.x - x, 0, p.z - z).normalize();
      const streak = 0.72 + 0.42 * fbm(a * (110 / nu) * 0.55 + s, p.y * 0.035, 3) - 0.22 * (hy < 0.03 ? 1 : 0), leaf = 0.55 + 0.9 * fbm(a * 0.9 + s * 2, p.y * 0.5, 2);
      pos.push(p.x + out.x * bump, p.y + bump * 0.8, p.z + out.z * bump);
      const layer = 0.80 + 0.34 * fbm(p.y * 0.55 + s, a * 0.05, 2), wet = 0.42 + 0.58 * Math.min(1, Math.max(0, (hy - 0.02) * 14)), sk = Math.pow(streak, 1.9) * layer * wet, rock = [0.40 * sk, 0.355 * sk, 0.285 * sk], tree = [0.085 * leaf, 0.155 * leaf, 0.040 * leaf]; for (let c = 0; c < 3; c++) col.push(rock[c] + (tree[c] - rock[c]) * green);
      if (i < nu && j < nv) { const b = start + j * (nu + 1) + i; idx.push(b, b + nu + 1, b + 1, b + 1, b + nu + 1, b + nu + 2); }
    }
  });
  const g = new THREE.BufferGeometry(), mat = new THREE.MeshLambertMaterial({ vertexColors: true }); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(sets.flat()); g.computeVertexNormals();
  return sets.map(q => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(q); const b = new THREE.Box3(), v = new THREE.Vector3(); for (const i of q) b.expandByPoint(v.fromBufferAttribute(g.attributes.position as THREE.BufferAttribute, i)); o.boundingBox = b; o.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(o, mat); m.name = 'islands'; m.matrixAutoUpdate = false; return m; });
}
