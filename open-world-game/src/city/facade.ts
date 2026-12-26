/**
 * Walls full of windows. One quad carries a whole front: the shader draws panes, frames, curtains, a room behind each
 * pane, the city mirrored in the glass and, at night, who is at home. `uv` counts windows across and floors up.
 */
import * as THREE from 'three';
import { NOISE_GLSL } from '../core/noise.ts';
import type { Kit } from '../world/kit.ts';

/** Kinds of wall. Each has its own window, `CELL` metres wide and one floor high. */
export const F = { curtain: 0, strip: 1, flat: 2, loggia: 3, shop: 4, old: 5, hotel: 6, blank: 7, lattice: 8, lobby: 9, plain: 10 } as const;
export const CELL: [number, number][] = [[1.5, 3.9], [1.5, 3.7], [3.3, 3.2], [3.4, 3.2], [3.2, 4.2], [3.4, 3.3], [3.8, 3.3], [3.3, 3.2], [2.4, 2.4], [2.8, 8], [3.3, 3.2]];
/** Lights on in the windows, 0 by day to 1 at night; shared by every building. */
export const uNight = { value: 0 };
export type P2 = [number, number];
export interface Skin { kind: number; color: number; /** 0..7: tint of the glass, colour of shutters or frames */ v?: number; /** soot and rain 0..1 */ age?: number; /** floor the first row counts as */ from?: number; /** size of a window if not the usual one */ cell?: P2; ao?: number }
export const paint = (k: Kit, s: Skin, w: number, h: number) => k.mat(s.kind, s.color, { weather: s.v ?? 0, metal: s.age ?? .3, rough: w / 5, glow: h / 10, vary: 0 });

/** One upright wall from `a` to `b`, [x, z]: seen from outside, `a` is on the left. */
export function skin(k: Kit, a: P2, b: P2, y0: number, y1: number, s: Skin) {
  const c = s.cell ?? CELL[s.kind], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = Math.max(1, Math.round(L / c[0])), ny = Math.max(1, Math.round((y1 - y0) / c[1])), v0 = s.from ?? 0, n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], u0 = Math.floor(Math.abs(a[0] * 7.3 + a[1] * 3.1 + y0 * 1.7) % 60) * 4;
  paint(k, s, L / nx, (y1 - y0) / ny); const q: [P2, number, number, number][] = [[a, y0, 0, 0], [b, y0, 1, 0], [b, y1, 1, 1], [a, y1, 0, 1]], i = q.map(([p, y, u, v]) => k.v(p[0], y, p[1], n[0], 0, n[1], u0 + u * nx, v0 + v * ny, v ? 1 : s.ao ?? .82)); k.quad(i[0], i[1], i[2], i[3]);
}
/** The same round an outline: windows run on through the bends. */
export function wrap(k: Kit, pts: P2[], y0: number, y1: number, s: Skin, closed = true) {
  const c = s.cell ?? CELL[s.kind], m = pts.length, at = (i: number) => closed ? pts[(i + m) % m] : pts[Math.max(0, Math.min(m - 1, i))], len = [0]; for (let i = 1; i <= (closed ? m : m - 1); i++) len.push(len[i - 1] + Math.hypot(at(i)[0] - at(i - 1)[0], at(i)[1] - at(i - 1)[1]));
  const L = len[len.length - 1], nx = Math.max(1, Math.round(L / c[0])), ny = Math.max(1, Math.round((y1 - y0) / c[1])), v0 = s.from ?? 0, ao = s.ao ?? .82; paint(k, s, L / nx, (y1 - y0) / ny);
  const dir = (i: number): P2 => { const p = at(i), q = at(i + 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  for (let i = 0; i + 1 < len.length; i++) { const e = dir(i), f = (j: number): P2 => { const g = dir(j); return e[0] * g[0] + e[1] * g[1] > .8 ? [e[0] + g[0], e[1] + g[1]] : e; }, na = f(i - 1), nb = f(i + 1), p = at(i), q = at(i + 1), ua = len[i] / L * nx, ub = len[i + 1] / L * nx; k.quad(k.v(p[0], y0, p[1], na[0], 0, na[1], ua, v0, ao), k.v(q[0], y0, q[1], nb[0], 0, nb[1], ub, v0, ao), k.v(q[0], y1, q[1], nb[0], 0, nb[1], ub, v0 + ny), k.v(p[0], y1, p[1], na[0], 0, na[1], ua, v0 + ny)); }
}
/** Four walls of a block whose front stands at z and is centred on x; it goes back to z - d. */
export function block(k: Kit, w: number, d: number, x: number, z: number, y0: number, y1: number, front: Skin, side = front, back = side) {
  const a: P2 = [x - w / 2, z], b: P2 = [x + w / 2, z], c: P2 = [x + w / 2, z - d], e: P2 = [x - w / 2, z - d]; skin(k, a, b, y0, y1, front); skin(k, b, c, y0, y1, side); skin(k, c, e, y0, y1, back); skin(k, e, a, y0, y1, side);
}
/** Rectangle with round corners, left end of the front first, for `wrap` and `slab`. */
export function rounded(w: number, d: number, x: number, z: number, r: number, seg = 5): P2[] {
  const o: P2[] = [], c: [number, number, number][] = [[x - w / 2 + r, z - r, .75], [x + w / 2 - r, z - r, .25], [x + w / 2 - r, z - d + r, -.25], [x - w / 2 + r, z - d + r, -.75]];
  for (const [cx, cz, m] of c) for (let i = 0; i <= seg; i++) { const a = (m + (.5 - i / seg) / 2) * Math.PI; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o;
}
/** Flat plate with an outline: a roof, a floor edge, a canopy. Outline as for `wrap`. */
export function slab(k: Kit, pts: P2[], y0: number, y1: number, under = true) {
  const m = pts.length, T = (y: number, s: number) => { const i = pts.map(p => k.v(p[0], y, p[1], 0, s, 0, p[0], p[1])); for (let j = 1; j + 1 < m; j++) if (s > 0) k.tri(i[0], i[j], i[j + 1]); else k.tri(i[0], i[j + 1], i[j]); }; T(y1, 1); if (under) T(y0, -1);
  let al = 0; for (let i = 0; i < m; i++) { const p = pts[i], q = pts[(i + 1) % m], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-6) continue; const nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l; k.quad(k.v(p[0], y0, p[1], nx, 0, nz, al, y0), k.v(q[0], y0, q[1], nx, 0, nz, al + l, y0), k.v(q[0], y1, q[1], nx, 0, nz, al + l, y1), k.v(p[0], y1, p[1], nx, 0, nz, al, y1)); al += l; }
}

const patch = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('shader chunk missing: ' + a); return s.replace(a, b); };
const GLSL = /* glsl */ `
float fCov(float a, float b, float x, float w){ return smoothstep(a - w, a + w, x)*(1. - smoothstep(b - w, b + w, x)); }
float fBox(vec4 r, vec2 p, vec2 w){ return fCov(r.x, r.z, p.x, w.x)*fCov(r.y, r.w, p.y, w.y); }
float fH(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
/** What one sees in a room of size s (metres) through its open side at p; d goes in. */
vec3 fRoom(vec2 p, vec3 s, vec3 d, float id, float lit, vec3 lamp){
  vec3 a = 1./max(abs(d), vec3(1e-3)); float tx = (d.x > 0. ? s.x - p.x : p.x)*a.x, ty = (d.y > 0. ? s.y - p.y : p.y)*a.y, tz = s.z*a.z, t = min(tx, min(ty, tz)); vec3 h = vec3(p, 0.) + d*t, wall = mix(vec3(.74, .69, .60), mix(vec3(.60, .72, .70), vec3(.80, .74, .68), fract(id*7.3)), fract(id*3.7)), c;
  if (t == tz) { float b = floor(h.x*1.1 + id*9.), top = .55 + 1.5*step(.62, fH(vec2(b, id*31.))); c = h.y < top ? mix(vec3(.17, .12, .08), vec3(.30, .33, .36), fH(vec2(b, 4. + id)))*1.1 : wall; vec2 q = abs(vec2(fract(h.x*.36 + id) - .5, h.y - 1.75)) - vec2(.16, .28); if (max(q.x, q.y) < 0. && h.y > top) c = mix(vec3(.25, .40, .45), vec3(.65, .32, .18), fH(vec2(floor(h.x*.36 + id), 8.))); }
  else if (t == ty) c = d.y > 0. ? vec3(.80) + lit*2.2*step(abs(h.x/s.x - .5), .22)*step(abs(fract(h.z*.42) - .5), .16) : mix(vec3(.34, .24, .15), vec3(.42, .42, .40), step(.5, fract(id*5.1)));
  else c = wall*.80;
  return c*(vec3(.30, .32, .33)*exp(-h.z*.42) + vec3(.035) + lamp*lit*(.55 + .45*exp(-h.z*.15)));
}`;

const SHOP = /* glsl */ `
/** Packets, bottles and book backs in the colours of real print; \`cool\` shifts them to white and blue. */
vec3 fGoods(float r, float cool){ vec3 c = r < .16 ? vec3(.52, .13, .08) : r < .30 ? vec3(.66, .44, .12) : r < .42 ? vec3(.15, .30, .16) : r < .56 ? vec3(.13, .22, .38) : r < .72 ? vec3(.62, .60, .55) : r < .84 ? vec3(.34, .20, .11) : r < .93 ? vec3(.72, .70, .66) : vec3(.12, .12, .13); return mix(c, r < .5 ? vec3(.70, .74, .76) : vec3(.22, .42, .50), cool*.62)*(.75 + .5*fract(r*37.)); }
/** A shop behind its window. kind: 0 drinks, 1 food, 2 chemist, 3 mini market, 4 books, 5 phones, 6 hairdresser. */
vec3 fShop(vec2 p, vec3 s, vec3 d, float id, vec3 lamp, int kind){
  vec3 a = 1./max(abs(d), vec3(1e-3)); float tx = (d.x > 0. ? s.x - p.x : p.x)*a.x, ty = (d.y > 0. ? s.y - p.y : p.y)*a.y, tz = s.z*a.z, tc = 2.6*a.z; vec3 q = vec3(p, 0.) + d*tc, c;
  vec3 wall = kind == 0 ? vec3(.30, .19, .11) : kind == 1 ? vec3(.66, .58, .40) : kind == 4 ? vec3(.56, .52, .44) : kind == 6 ? vec3(.20, .19, .20) : vec3(.68, .69, .67); wall *= .85 + .3*fract(id*5.7); bool racks = kind >= 2 && kind <= 4;
  float c0 = kind == 0 || kind == 1 ? .18 : .55; if (q.x > s.x*c0 && q.x < s.x*.93 && q.y < 1.06 && q.y > 0. && tc < tx && tc < ty){ bool top = q.y > 1.0; c = kind == 0 ? vec3(.34, .20, .10)*(.7 + .3*step(.14, fract(q.x*5.))) : kind == 1 ? vec3(.46, .48, .48)*(.75 + .4*q.y) : kind == 5 || kind == 2 ? (q.y > .55 ? mix(vec3(.50, .56, .58), fGoods(fH(floor(vec2(q.x*9., 3.))), 1.), step(.35, fract(q.x*9.))*step(q.y, .8)) : vec3(.60)) : vec3(.38, .36, .33); if (top) c = vec3(.70, .68, .63); return c*lamp*.62; }
  float t = min(tx, min(ty, tz)); vec3 h = vec3(p, 0.) + d*t;
  if (t == ty && d.y < 0.) { vec2 g = fract(h.xz*1.65); c = mix(vec3(.50, .48, .44), vec3(.56, .54, .49), step(.5, fH(floor(h.xz*1.65)))); c *= .84 + .16*step(.03, min(g.x, g.y)); return c*lamp*(.28 + .26*exp(-abs(h.z - 2.)*.4)); }
  if (t == ty) { float l = kind == 0 ? step(length(fract(h.xz*.8) - .5), .10) : step(abs(fract(h.x*.5) - .5), .07)*step(abs(fract(h.z*.36) - .5), .36); return (kind == 0 ? vec3(.16, .11, .07) : vec3(.58))*lamp*.5 + lamp*l*2.4; }
  vec2 w = t == tz ? h.xy : vec2(h.z + 20., h.y); float light = .50 + .28*smoothstep(3.4, 2.2, h.y);
  if (racks && w.y < 2.2 && (t == tz || kind != 2)) {
    if (kind == 3 && t != tz && h.x < s.x*.5) { vec2 e = vec2(fract(h.z/.75), w.y); float r = fH(floor(vec2(h.z*11., w.y/.36))); c = mix(fGoods(r, .35)*1.1, vec3(.10, .11, .12), max(step(e.x, .06), step(.95, fract(w.y/.36)))); return (c + vec3(.10, .13, .15))*vec3(.86, .97, 1.08)*.85; } // drinks behind glass doors
    float high = kind == 4 ? .34 : .42, row = floor(w.y/high), f = fract(w.y/high), wide = kind == 4 ? .035 : .075, n = floor(w.x/(wide*(1. + fH(vec2(row, id*50.))))), r = fH(vec2(floor(n/3.), row + id*70.)), up = (kind == 4 ? .62 : .42) + .3*fH(vec2(floor(n/3.), row + 3.)); c = mix(wall*.22, fGoods(r, kind == 2 ? 1. : 0.)*(.9 + .2*fH(vec2(n, row))), step(f, up)*step(.09, f)); c = mix(c, kind == 4 ? vec3(.30, .19, .10) : vec3(.62), step(f, .08)); return c*(.60 + .45*f)*lamp*.78; }
  c = wall; if (kind == 1 && w.y < 1.5) { vec2 g = fract(w*vec2(4., 6.6)); c = vec3(.70, .72, .70)*(.86 + .14*step(.05, min(g.x, g.y))); }
  if (kind == 0 && t == tz) c *= .72 + .28*step(.10, fract(w.x*7.));
  { vec2 b = vec2(fract(w.x/1.3) - .5, w.y - (kind == 6 ? 1.6 : 2.25)); float in2 = max(abs(b.x) - .40, abs(b.y) - (kind == 6 ? .55 : .34)); // menus with their lines and small pictures, posters, mirrors
    if (in2 < 0. && t == tz) { if (kind == 6) return in2 > -.03 ? lamp*1.5 : vec3(.30, .33, .35)*lamp*.8; float li = step(.45, fract(b.y*13.))*step(b.x, .12 + .1*fH(floor(vec2(w.x/1.3, b.y*13.)))); vec3 paper = kind == 5 ? vec3(.12, .24, .42) : vec3(.05, .055, .05); c = mix(paper, vec3(.62, .58, .48), li*.8); if (b.x > .2) c = mix(fGoods(fH(floor(vec2(w.x/1.3, b.y*6.)) + id), .1), paper, step(.8, fract(b.y*6.))); return c*lamp*1.0; } }
  return c*lamp*light;
}`;

export function facadeMaterial(tier: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: .8 }), busy = `(fKind == ${F.shop} || fKind == ${F.lobby})`, work = `(fKind == ${F.curtain} || fKind == ${F.strip})`;
  m.onBeforeCompile = sh => {
    sh.uniforms.uNight = uNight;
    sh.vertexShader = patch(sh.vertexShader, '#include <common>', `#include <common>
      attribute vec4 aCol, aSurf; varying vec4 fCol; varying vec3 fWp, fN; varying vec2 fUv, fSize; flat varying int fKind; flat varying float fVar, fAge, fHome;`);
    sh.vertexShader = patch(sh.vertexShader, '#include <project_vertex>', `#include <project_vertex>
      { mat4 M = modelMatrix;
        #ifdef USE_BATCHING
          M = modelMatrix*batchingMatrix;
        #endif
        fWp = (M*vec4(transformed, 1.)).xyz; fN = mat3(M)*objectNormal; fHome = fract(dot(M[3].xz, vec2(.1371, .0713)) + .37); }
      fCol = vec4(aCol.rgb*aCol.rgb, aCol.a); fUv = uv; fKind = int(mod(aSurf.x + .5, 32.)); fVar = floor((aSurf.x + .5)/32.); fAge = aSurf.y/255.; fSize = aSurf.zw/25.5;`);
    let f = patch(sh.fragmentShader, '#include <common>', `#include <common>
      uniform float uNight; varying vec4 fCol; varying vec3 fWp, fN; varying vec2 fUv, fSize; flat varying int fKind; flat varying float fVar, fAge, fHome;
      ${NOISE_GLSL} ${GLSL} ${tier ? SHOP : ''}`);
    f = patch(f, '#include <map_fragment>', `
      vec3 wB = vec3(0., 1., 0.), wN = normalize(fN), wT = normalize(cross(wB, wN)), wV = normalize(fWp - cameraPosition);
      vec2 cell = floor(fUv), q = fUv - cell, px = max(fwidth(fUv)*.75, vec2(1e-4)), sz = fSize; float blur = saturate(max(px.x, px.y)*3. - .35), home = fHome;
      float h1 = fH(cell + home*91.), h2 = fH(cell.yx*1.7 + 40. + home*17.), h3 = fH(cell + 77.);
      vec3 base = fCol.rgb, tint = vec3(.10), frame = vec3(.62), inner = vec3(0.), veilC = vec3(.70, .66, .58), lamp = mix(vec3(1.0, .74, .42), vec3(.80, .92, 1.0), step(.68, h2)); float glass = 0., bar = 0., rough = .82, clear = .8, depth = 4.5, span = 1., lit = 0., veil = 0., metal = 0., dirt = 1.; vec4 W = vec4(0.);
      if (fKind == ${F.curtain}) {
        float sp = .25; glass = 1.; W = vec4(0., sp, 1., 1.); bar = 1. - fCov(.022, .978, q.x, px.x); bar = max(bar, max(fCov(-.01, .012, q.y, px.y), fCov(sp - .008, sp + .008, q.y, px.y))); frame = fCol.rgb;
        tint = fVar < .5 ? vec3(.20, .29, .36) : fVar < 1.5 ? vec3(.19, .31, .30) : fVar < 2.5 ? vec3(.30, .27, .23) : fVar < 3.5 ? vec3(.36, .40, .43) : vec3(.12, .17, .23); clear = .42*smoothstep(sp - px.y, sp + px.y, q.y); span = 4.; depth = 7.; lit = step(.42, fH(vec2(floor(cell.x/4.), cell.y) + home*31.)); lamp = vec3(.92, .95, 1.); veil = step(.62, h1)*step(1. - .7*h2, q.y); veilC = vec3(.55); dirt = .15;
      } else if (fKind == ${F.strip}) {
        W = vec4(.0, .30, 1., .86); glass = fCov(W.y, W.w, q.y, px.y); bar = max(1. - fCov(.025, .975, q.x, px.x), fCov(.70, .715, q.y, px.y)); frame = vec3(.12); tint = vec3(.16, .21, .24); clear = .5; span = 3.; depth = 6.; lit = step(.5, fH(vec2(floor(cell.x/3.), cell.y) + home*31.)); lamp = vec3(.92, .95, 1.); veil = step(.5, h1)*step(1. - .5*h2, q.y);
      } else if (fKind == ${F.flat}) {
        W = vec4(.20, .28, .80, .80); glass = fBox(W, q, px); vec2 g = (q - W.xy)/(W.zw - W.xy); bar = 1. - fBox(vec4(.03, .04, .97, .96), g, px*2.); bar = max(bar, max(fCov(.485, .515, g.x, px.x*2.), fCov(.73, .755, g.y, px.y*2.))); frame = fVar < 3.5 ? vec3(.78) : vec3(.10, .11, .12); tint = vec3(.09, .12, .13); lit = step(.36, h1); veil = step(.40, h2)*(1. - fCov(.5 - .5*h3, .5 + .2*h3, g.x, px.x)); veilC = mix(vec3(.72, .66, .54), mix(vec3(.55, .62, .66), vec3(.70, .50, .42), h3), .6*step(.5, h1)); depth = 3.8;
      } else if (fKind == ${F.loggia}) {
        W = vec4(.10, .015, .66, .76); glass = fBox(W, q, px); vec2 g = (q - W.xy)/(W.zw - W.xy); bar = 1. - fBox(vec4(.03, .02, .97, .97), g, px*2.); bar = max(bar, fCov(.48, .52, g.x, px.x*2.)); frame = fVar < 3.5 ? vec3(.75) : vec3(.10, .11, .12); tint = vec3(.07, .09, .10); lit = step(.34, h1); veil = step(.35, h2)*(1. - step(.4*h3 + .3, abs(g.x - .3))); veilC = mix(vec3(.72, .66, .54), vec3(.52, .60, .62), h3); depth = 4.2;
        float w2 = fBox(vec4(.74, .36, .93, .76), q, px); glass = max(glass, w2); bar = max(bar*(1. - w2), w2*(1. - fBox(vec4(.76, .375, .91, .745), q, px)));
      } else if (fKind == ${F.shop}) {
        W = vec4(.0, .035, 1., .80); glass = fCov(W.y, W.w, q.y, px.y); bar = max(1. - fCov(.015, .985, q.x, px.x), fCov(.60, .612, q.y, px.y)); bar = max(bar, fCov(.49, .51, q.x, px.x)*step(q.y, .6)); frame = vec3(.11, .115, .12); tint = vec3(.055, .065, .07); clear = .95; depth = 7.; span = 2.; lit = 1.; lamp = mix(vec3(1., .82, .58), vec3(.92, .96, 1.), fVar < 1.5 || fVar > 5.5 ? 0. : 1.); dirt = .3;
      } else if (fKind == ${F.old}) {
        W = vec4(.31, .30, .69, .74); glass = fBox(W, q, px); vec2 g = (q - W.xy)/(W.zw - W.xy); bar = max(1. - fBox(vec4(.04, .03, .96, .97), g, px*3.), fCov(.48, .52, g.x, px.x*3.)); vec3 sh = fVar < .5 ? vec3(.055, .16, .125) : fVar < 1.5 ? vec3(.10, .22, .30) : fVar < 2.5 ? vec3(.24, .12, .06) : vec3(.42, .40, .34); frame = sh; tint = vec3(.05, .06, .06); lit = step(.4, h1); veil = step(.5, h2); veilC = mix(vec3(.62, .52, .38), vec3(.35, .45, .42), h3); depth = 3.4; clear = .75;
        float s2 = max(fBox(vec4(.12, .295, .305, .745), q, px), fBox(vec4(.695, .295, .88, .745), q, px)), lv = mix(.55 + .45*smoothstep(.15, .85, fract(q.y*sz.y*18.)), .8, saturate(px.y*sz.y*22.)); base = mix(base, sh*lv*(.8 + .4*h3), s2); base *= 1. - .45*fCov(.225, .775, q.x, px.x)*fCov(.268, .292, q.y, px.y);
        float br = fCov(.36, .64, q.x, px.x)*fCov(.82, .92, q.y, px.y); base *= 1. - .75*br*step(.35, fract(q.x*sz.x*7.))*step(.3, fract(q.y*sz.y*7.));
      } else if (fKind == ${F.hotel}) {
        W = vec4(.07, .05, .93, .86); glass = fBox(W, q, px); vec2 g = (q - W.xy)/(W.zw - W.xy); bar = 1. - fBox(vec4(.012, .015, .988, .985), g, px); bar = max(bar, max(fCov(.33, .342, g.x, px.x), fCov(.22, .232, g.y, px.y))); frame = vec3(.13, .12, .11); tint = vec3(.13, .15, .15); clear = .7; lit = step(.45, h1); lamp = vec3(1., .76, .46); veil = step(.30 - .25*step(.6, h2), abs(g.x - .5)); veilC = vec3(.70, .62, .50); depth = 5.;
      } else if (fKind == ${F.blank}) {
        base *= 1. - .28*max(fCov(-.01, .006, q.y, px.y), fCov(.994, 1.01, q.y, px.y)); W = vec4(.40, .56, .58, .74); glass = fBox(W, q, px)*step(.55, fH(vec2(cell.x, 5.))); bar = 1. - fBox(vec4(.42, .58, .56, .72), q, px); frame = vec3(.7); tint = vec3(.07, .09, .09); lit = step(.6, h1); clear = .3; depth = 2.;
      } else if (fKind == ${F.lattice}) {
        vec2 d = vec2(q.x + q.y, q.x - q.y), l = abs(fract(d) - .5), w = px*1.6; float ln = smoothstep(.42 - w.x, .42 + w.x, max(l.x, l.y)); base = mix(base*vec3(.40, .42, .45), base, mix(ln, .32, blur)); rough = .42; metal = .35; dirt = .3; inner = vec3(1., .72, .40)*uNight*.35*(1. - ln);
      } else if (fKind == ${F.lobby}) {
        glass = 1.; W = vec4(0., 0., 1., 1.); bar = max(1. - fCov(.018, .982, q.x, px.x), max(fCov(.33, .336, q.y, px.y), fCov(.66, .666, q.y, px.y))); frame = fCol.rgb; tint = vec3(.07, .085, .09); clear = .95; span = 3.; depth = 11.; lit = 1.; lamp = vec3(1., .84, .62); dirt = .1;
      }
      // paint differs from house to house, though the shapes repeat
      if (fKind != ${F.curtain} && !(fKind == ${F.shop} || fKind == ${F.lobby}) && fKind != ${F.lattice}) { float n = floor(fract(home*7.31)*7.); base *= n < 1. ? vec3(1.) : n < 2. ? vec3(.80, .93, 1.03) : n < 3. ? vec3(1.03, .88, .78) : n < 4. ? vec3(.86, .98, .84) : n < 5. ? vec3(1.04, .95, .70) : n < 6. ? vec3(.74, .78, .84) : vec3(1.02, .86, .88); }
      bar *= glass; float pane = glass*(1. - bar), shade = 1.;
      // walls: rain down from sills and floors, soot, faded paint
      { vec2 a = vec2(dot(fWp, wT), fWp.y); float st = smoothstep(.48, .86, gNoise(vec2(a.x*3.1, a.y*.22))*.6 + gNoise(vec2(a.x*9., a.y*.5 + 7.))*.4), big = gFbm(a*.16 + 5.), fine = gNoise(a*6.); base = mix(base, base*vec3(.50, .48, .43), dirt*fAge*(.75*st + .45*smoothstep(.45, .8, big))); base = mix(base, vec3(dot(base, vec3(.33)))*1.25 + .02, dirt*fAge*.35*big); base *= .95 + .10*fine; base *= 1. - dirt*.22*fCov(W.y - .16, W.y, q.y, .02)*fCov(W.x, W.z, q.x, .02)*step(.001, W.z); }
      base = mix(base, frame, bar);
      // every pane leans a little its own way, so the mirror breaks at the joints
      vec3 gN = normalize(wN + wT*((h1 - .5)*.016 + (q.x - .5)*.008) + wB*((h2 - .5)*.016 + (q.y - .5)*.006)), wR = reflect(wV, gN);
      if (pane > .001) {
        vec3 d = vec3(dot(wV, wT), wV.y, max(.02, -dot(wV, wN))); vec2 rp = vec2((mod(cell.x, span) + q.x)*sz.x, q.y*sz.y); lit *= max(uNight, ${busy} ? .55 : ${work} ? .16 : 0.);
        vec3 rm = ${tier ? 'mix(fRoom(rp, vec3(sz.x*span, sz.y, depth), d, fH(vec2(floor(cell.x/span), cell.y) + home*13.), lit, lamp), vec3(.075, .075, .07) + lamp*lit*.45, blur)' : 'vec3(.075, .075, .07) + lamp*lit*.45'};
        ${tier ? '' : `if (fKind == ${F.lobby}) { vec2 g = d.xy/d.z, e = rp + g*6.; vec3 c = vec3(.21, .20, .17); // phones: a hall six metres deep with lamps, a desk and pictures, no rays
          if (e.y > sz.y) { float t = (sz.y - rp.y)/g.y; c = vec3(.24, .24, .22) + .75*step(.62, fract((rp.x + g.x*t)*.42))*step(.55, fract(t*.6)); } else if (e.y < 0.) c = vec3(.15, .145, .135); else { float w = fract(e.x*.17); c = mix(c, fCol.rgb*.45, step(abs(e.y - 2.1), .42)*step(abs(w - .55), .13)); c = mix(c, vec3(.13, .075, .04), step(e.y, 1.08)*step(.3, w)*step(w, .8)); }
          rm = mix(c, rm*.8, blur); }`}
        ${tier ? `if (fKind == ${F.shop}) rm = mix(fShop(rp, vec3(sz.x*span, sz.y*.92, depth), d, fH(vec2(fVar, 2.) + home*13.), lamp, int(fVar + .5)), lamp*.30, blur);` : ''}
        vec3 cur = veilC*(.81 + .19*sin(q.x*sz.x*38.)*(1. - blur))*(vec3(.24, .25, .26) + lamp*lit*.75); rm = mix(rm, cur, saturate(veil)*.94);
        // walls stand proud of the glass and shade its upper edge
        shade = ${work} || ${busy} ? 1. : .55 + .45*saturate((W.w - q.y)*sz.y/.30); inner = mix(inner, rm*clear*shade, pane); base = mix(base, tint, pane); metal = mix(metal, 1., pane); rough = mix(rough, .035 + .05*h3*step(.5, dirt), pane);
      }
      diffuseColor.rgb = base;`);
    f = patch(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = rough;');
    f = patch(f, '#include <metalnessmap_fragment>', 'float metalnessFactor = metal;');
    f = patch(f, '#include <normal_fragment_maps>', 'normal = normalize((viewMatrix*vec4(mix(wN, gN, pane), 0.)).xyz);');
    f = patch(f, '#include <emissivemap_fragment>', 'totalEmissiveRadiance += inner;');
    // the other side of the street, standing in every pane below the sky
    f = patch(f, '#include <aomap_fragment>', `
      if (pane > .001) { float az = atan(wR.x, wR.z)*4.2 + fWp.x*.010 + fWp.z*.013, i = floor(az), i2 = floor(az*2.7 + 5.), t1 = .10 + .34*fH(vec2(i, 3.)), t2 = .04 + .20*fH(vec2(i2, 9.)), y = wR.y + fWp.y*.0018, a = smoothstep(.006, -.006, y - t1), b = smoothstep(.006, -.006, y - t2), win = .72 + .28*step(.4, fract(y*55.))*step(.3, fract(az*9.));
        vec3 c1 = mix(vec3(.30, .33, .36), vec3(.46, .42, .36), fH(vec2(i, 21.))), c2 = mix(vec3(.24, .22, .20), vec3(.42, .37, .28), fH(vec2(i2, 12.))), c = mix(c1*win, c2*(.75 + .25*win), b); c = mix(c, vec3(.17, .165, .16), smoothstep(.02, -.10, y)); c *= mix(1., .06, uNight); c += uNight*vec3(1., .75, .45)*.30*step(.6, fH(floor(vec2(az*9., y*55.))))*step(y, max(t1, t2));
        reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, c*mix(tint, vec3(1.), pow(1. - saturate(dot(-wV, gN)), 5.)), max(a, b)*pane); reflectedLight.indirectSpecular *= mix(1., shade, pane); }
      reflectedLight.indirectDiffuse *= fCol.a;`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `city-facade-${tier ? 1 : 0}`;
  return m;
}
