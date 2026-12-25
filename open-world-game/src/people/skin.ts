/** Puts sculpted pieces into one skinned geometry, and the one material that draws skin, eyes, hair and cloth. */
import * as THREE from 'three';
import { Bind, EYE, CHIN, HEAD_F, type Weigh } from './rig.ts';
import { grad, type Field, type Raw, type V3 } from './sculpt.ts';

/** What a place is made of. */
export const Z = { skin: 0, eye: 1, lash: 2, hair: 3, top: 4, rib: 5, bottom: 6, shoe: 7, sole: 8, lace: 9, shell: 10, black: 11, button: 12, strap: 13, white: 14 } as const;
export interface Paint { /** 0..1 light that gets in */ ao: number; /** zone-dependent: redness, wear */ tint: number; /** zone-dependent: hair on the scalp, distance to a seam */ more: number; u: number; v: number }
type Brush = (x: number, y: number, z: number, nx: number, ny: number, nz: number, p: Paint, i: number) => void;
export interface Piece { zone: number; weigh: Weigh; /** gives smooth normals */ field?: Field; eps?: number; brush?: Brush; /** build the left one from the right one */ flip?: boolean; /** both sides */ twin?: boolean }

export class Pack {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; s: number[] = []; j: number[] = []; w: number[] = []; idx: number[] = [];
  add(m: Raw & { nor?: number[]; uv?: number[] }, o: Piece): this {
    if (o.twin) { this.add(m, { ...o, twin: false }); return this.add(m, { ...o, twin: false, flip: true }); }
    const base = this.pos.length / 3, n = m.pos.length / 3, g = [0, 0, 0], b = new Bind(), p: Paint = { ao: 1, tint: 0, more: 0, u: 0, v: 0 }, f = o.flip ? -1 : 1, N = m.nor ?? (o.field ? null : facets(m));
    for (let i = 0; i < n; i++) {
      const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2];
      if (N) { g[0] = N[i * 3]; g[1] = N[i * 3 + 1]; g[2] = N[i * 3 + 2]; } else grad(o.field!, x, y, z, o.eps ?? 0.0012, g);
      p.ao = 1; p.tint = 0; p.more = 0; p.u = m.uv ? m.uv[i * 2] : 0; p.v = m.uv ? m.uv[i * 2 + 1] : 0; o.brush?.(x, y, z, g[0], g[1], g[2], p, i);
      this.pos.push(x * f, y, z); this.nor.push(g[0] * f, g[1], g[2]); this.uv.push(p.u, p.v);
      this.s.push(o.zone, byte(p.ao), byte(p.tint), byte(p.more)); o.weigh(x * f, y, z, b.clear()); b.pack(this.j, this.w);
    }
    for (let i = 0; i < m.idx.length; i += 3) this.idx.push(base + m.idx[i], base + m.idx[i + 1], base + m.idx[i + 2]);
    return this;
  }
  /** Turns the space around (z back) and makes every triangle face the way its normals do. */
  static join(list: Pack[]): THREE.BufferGeometry {
    const n = list.reduce((s, p) => s + p.pos.length / 3, 0), ni = list.reduce((s, p) => s + p.idx.length, 0), P = new Float32Array(n * 3), N = new Int8Array(n * 4), U = new Float32Array(n * 2), A = new Uint8Array(n * 4), SJ = new Uint8Array(n * 4), SW = new Uint8Array(n * 4), I = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v = 0, k = 0;
    for (const p of list) {
      for (let i = 0; i < p.pos.length / 3; i++) for (let c = 0; c < 3; c++) { const s = c === 2 ? -1 : 1; P[(v + i) * 3 + c] = p.pos[i * 3 + c] * s; N[(v + i) * 4 + c] = Math.round(p.nor[i * 3 + c] * s * 127); }
      U.set(p.uv, v * 2); A.set(p.s, v * 4); SJ.set(p.j, v * 4); SW.set(p.w, v * 4);
      for (let i = 0; i < p.idx.length; i += 3) {
        const a = p.idx[i], b = p.idx[i + 1], c = p.idx[i + 2], q = p.pos, m = p.nor, ux = q[b * 3] - q[a * 3], uy = q[b * 3 + 1] - q[a * 3 + 1], uz = q[b * 3 + 2] - q[a * 3 + 2], wx = q[c * 3] - q[a * 3], wy = q[c * 3 + 1] - q[a * 3 + 1], wz = q[c * 3 + 2] - q[a * 3 + 2];
        const s = (uy * wz - uz * wy) * (m[a * 3] + m[b * 3] + m[c * 3]) + (uz * wx - ux * wz) * (m[a * 3 + 1] + m[b * 3 + 1] + m[c * 3 + 1]) + (ux * wy - uy * wx) * (m[a * 3 + 2] + m[b * 3 + 2] + m[c * 3 + 2]);
        I[k++] = v + a; I[k++] = v + (s > 0 ? c : b); I[k++] = v + (s > 0 ? b : c);
      }
      v += p.pos.length / 3;
    }
    const g = new THREE.BufferGeometry(), set = (name: string, a: THREE.TypedArray, size: number, norm = false) => g.setAttribute(name, new THREE.BufferAttribute(a, size, norm));
    set('position', P, 3); set('normal', N, 4, true); set('uv', U, 2); set('aSurf', A, 4); set('skinIndex', SJ, 4); set('skinWeight', SW, 4, true); g.setIndex(new THREE.BufferAttribute(I, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.7); return g;
  }
}
const byte = (x: number) => Math.max(0, Math.min(255, Math.round(x * 255)));
function facets(m: Raw) {
  const n = new Array<number>(m.pos.length).fill(0), p = m.pos;
  for (let i = 0; i < m.idx.length; i += 3) {
    const a = m.idx[i] * 3, b = m.idx[i + 1] * 3, c = m.idx[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const q of [a, b, c]) { n[q] += x; n[q + 1] += y; n[q + 2] += z; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
/** A sheet of rows by columns. A closed one repeats its first column so that u can run round, and its normals look away from its axis; an open one looks away from `from`. */
export function sheet(rows: number, cols: number, closed: boolean, at: (i: number, j: number, uv: number[]) => V3, from?: V3): Raw & { nor: number[]; uv: number[] } {
  const M = closed ? cols + 1 : cols, pos: number[] = [], uv: number[] = [], idx: number[] = [], q = [0, 0];
  for (let i = 0; i < rows; i++) for (let j = 0; j < M; j++) { const p = at(i, j, q); pos.push(p[0], p[1], p[2]); uv.push(q[0], q[1]); }
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + 1, c = a + M, d = c + 1; idx.push(a, b, c, b, d, c); }
  const nor = facets({ pos, idx });
  if (closed) for (let i = 0; i < rows; i++) { const a = i * M * 3, b = (i * M + cols) * 3, s = [0, 1, 2].map(k => nor[a + k] + nor[b + k]), l = Math.hypot(...s) || 1; for (let k = 0; k < 3; k++) nor[a + k] = nor[b + k] = s[k] / l; }
  if (closed || from) {
    let s = 0; for (let i = 0; i < rows; i++) { const c: V3 = from ?? [0, 0, 0]; if (!from) for (let j = 0; j < cols; j++) for (let k = 0; k < 3; k++) c[k] += pos[(i * M + j) * 3 + k] / cols; for (let j = 0; j < M; j++) for (let k = 0; k < 3; k++) s += nor[(i * M + j) * 3 + k] * (pos[(i * M + j) * 3 + k] - c[k]); }
    if (s < 0) for (let i = 0; i < nor.length; i++) nor[i] = -nor[i];
  }
  return { pos, idx, nor, uv };
}
/** A round cord along points; radius may change. Flat ones have `w` times the width along `up`. */
export function cord(line: V3[], r: (t: number) => number, sides: number, up: V3 = [0, 0, 1], w = 1): Raw & { nor: number[]; uv: number[] } {
  const n = line.length; let len = 0;
  return sheet(n, sides, true, (i, j, uv) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], p = line[i], d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = unit(cross(up, d)), t = cross(d, s), an = -j / sides * Math.PI * 2, c = Math.cos(an) * r(i / (n - 1)), e = Math.sin(an) * r(i / (n - 1)) * w;
    if (j === 0 && i) len += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1], p[2] - line[i - 1][2]); uv[0] = j / sides; uv[1] = len;
    return [p[0] + s[0] * c + t[0] * e, p[1] + s[1] * c + t[1] * e, p[2] + s[2] * c + t[2] * e];
  });
}
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export interface Tones { pal: { value: THREE.Color[] }; /** 0 tee, 1 shirt, 2 hoodie; 0 jeans, 1 shorts, 2 skirt; 1 feminine lips and lashes */ kind: { value: THREE.Vector3 } }
export function personMaterial(rich: boolean): THREE.MeshStandardMaterial & { tones: Tones } {
  const m = new THREE.MeshStandardMaterial() as THREE.MeshStandardMaterial & { tones: Tones }; m.shadowSide = THREE.DoubleSide; m.side = THREE.DoubleSide; m.envMapIntensity = 1;
  const tones: Tones = m.tones = { pal: { value: Array.from({ length: 15 }, () => new THREE.Color(0xffffff)) }, kind: { value: new THREE.Vector3() } };
  if (rich) m.defines = { ...m.defines, RICH: 1 };
  m.onBeforeCompile = sh => {
    sh.uniforms.uPal = tones.pal; sh.uniforms.uKind = tones.kind;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSurf; varying vec3 vRest; varying vec3 vS; varying vec2 vQ; flat varying int vZ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRest = vec3(position.xy, -position.z); vS = aSurf.yzw/255.; vZ = int(aSurf.x + .5); vQ = uv;');
    let f = sh.fragmentShader; const swap = (a: string, b: string) => { if (!f.includes(a)) throw new Error('shader chunk missing: ' + a); f = f.replace(a, b); };
    swap('#include <common>', `#include <common>\nuniform vec3 uPal[15]; uniform vec3 uKind; varying vec3 vRest; varying vec3 vS; varying vec2 vQ; flat varying int vZ;\n${GLSL}`);
    swap('#include <map_fragment>', 'float pR = .8, pSh = 1.; vec3 pE = vec3(0.); vec3 F = vRest - vec3(0., ' + CHIN.toFixed(4) + ', ' + HEAD_F.toFixed(4) + '); diffuseColor.rgb = paint(F, pR, pE); if (!gl_FrontFacing && (vZ == 6 || vZ == 4 && vQ.y < .9)) diffuseColor.rgb *= .3;');
    swap('#include <roughnessmap_fragment>', 'float roughnessFactor = pR;');
    swap('#include <normal_fragment_maps>', `#ifdef RICH
      { vec3 px = dFdx(vRest), py = dFdy(vRest); vec2 qx = dFdx(vQ), qy = dFdy(vQ); float h0 = bump(vRest, vQ);
        vec2 dH = vec2(bump(vRest + px, vQ + qx) - h0, bump(vRest + py, vQ + qy) - h0); vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
        vec3 g = sign(det)*(dH.x*r1 + dH.y*r2); normal = normalize(abs(det)*normal + clamp(length(g), 0., abs(det)*.9)*g/max(length(g), 1e-12)); }
    #endif`);
    // light goes a little way round skin and comes back red
    swap('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      if (vZ == ${Z.skin}) { float nl = dot(normal, directLight.direction), s = saturate(nl); reflectedLight.directDiffuse += directLight.color*diffuseColor.rgb*RECIPROCAL_PI*vec3(.30, .075, .035)*smoothstep(-.05, .3, nl)*(1. - smoothstep(.2, .75, nl)); }
      #endif`);
    swap('#include <emissivemap_fragment>', 'totalEmissiveRadiance += pE;');
    swap('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vS.x; reflectedLight.indirectSpecular *= vS.x*(vZ == 0 ? .7 : 1.); reflectedLight.directDiffuse *= mix(.45, 1., vS.x);');
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'person' + (rich ? 1 : 0);
  return m;
}
const E = EYE.map(v => v.toFixed(4));
const GLSL = /* glsl */ `
float hh(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float line(float d, float w){ float a = fwidth(d) + 1e-6; return (1. - smoothstep(w - a*.5, w + a, abs(d)))*min(1., 2.*w/a + .15); }
float stitch(float d, float along){ float a = fwidth(along)/.0032; return line(d, .0005)*mix(smoothstep(.12, .25, abs(fract(along/.0032) - .5)), .7, smoothstep(.25, .7, a)); }
float lipTop(float x){ x = abs(x); return .0550 - x*x*7. - .0022*exp(-x*x/.000012) + .0006*exp(-pow(x - .006, 2.)/.00001); }
float lipLow(float x){ x = abs(x); return .0366 + x*x*27.; }
vec3 paint(vec3 F, inout float R, inout vec3 E){
  vec3 c = uPal[vZ], P = vRest; float ax = abs(F.x);
  if (vZ == ${Z.skin}) {
    R = .52; float face = step(.03, F.z)*step(0., F.y);
    c *= 1. + (n3(P*vec3(38.)) - .5)*.07; c = mix(c, c*vec3(1.10, .74, .66), vS.y);
    if (face > 0.) {
      c = mix(c, c*vec3(1.10, .78, .74), .55*exp(-(pow(ax - .042, 2.) + pow(F.y - .085, 2.))/.00035)); // cheeks
      c = mix(c, c*vec3(1.07, .82, .78), .5*exp(-(F.x*F.x + pow(F.y - .078, 2.))/.0002)*smoothstep(.075, .09, F.z)); // nose
      float a = max(fwidth(F.y), .0002)*1.2, lip = smoothstep(-a, a, lipTop(F.x) - F.y)*smoothstep(-a, a, F.y - lipLow(F.x))*smoothstep(.0252, .0222, ax)*step(.055, F.z);
      vec3 lc = c*mix(vec3(.93, .60, .56), vec3(.98, .50, .50), uKind.z); lc *= 1. - .10*smoothstep(.0, .008, F.y - .0465);
      c = mix(c, lc, lip*mix(.8, .95, uKind.z)); R = mix(R, .38, lip);
      float seam = .0464 + ax*ax*9. - .0008*exp(-ax*ax/.00001); c *= 1. - .62*smoothstep(.0011 + a*.6, .0, abs(F.y - seam))*smoothstep(.0256, .019, ax)*step(.055, F.z);
      c = mix(c, c*vec3(.42, .25, .20), .85*smoothstep(1.4, .5, length(vec2((ax - .0060)/.0029, (F.y - .0716)/.0022)))*step(.066, F.z)); // nostrils
      // brows: hairs lean outward along the arch
      float bx = (ax - .0115)/.0375, by = .1335 + .0062*sin(clamp(bx, 0., 1.)*2.25) - .0052*bx*bx, th = mix(.0044, .0038, uKind.z)*smoothstep(-.06, .16, bx)*(1. - .72*smoothstep(.45, 1.04, bx)), bd = (F.y - by)/max(th, 1e-4);
      float hs = n3(vec3((F.x*(F.x > 0. ? 1. : -1.)*.75 - F.y*mix(1.5, .35, clamp(bx*1.6, 0., 1.)))*2100., ax*90., 3.)); hs = mix(hs, .5, smoothstep(.0002, .0009, fwidth(F.y)));
      float br = smoothstep(1.15, .35, abs(bd) + (hs - .5)*.9)*step(0., bx + .05)*step(bx, 1.1); c = mix(c, uPal[3]*.75 + c*.06, br*.88); R = mix(R, .7, br);
    }
    float hd = vS.z; if (hd > .003) { float s = n3(vec3(P.x*900., P.y*160., P.z*900.)); c = mix(c, uPal[3]*(.55 + .4*s), smoothstep(.25, .75, hd + (s - .5)*.25)); R = mix(R, .75, hd); }
  } else if (vZ == ${Z.eye}) {
    vec2 e = vec2(F.x - sign(F.x)*${E[0]}, F.y - ${E[1]}); float r = length(e), a = atan(e.y, e.x), w = max(fwidth(r), .0002); vec3 iris = uPal[1];
    float fib = n3(vec3(cos(a)*9., sin(a)*9., r*500.)), fi = n3(vec3(cos(a)*24., sin(a)*24., 2.));
    iris *= .55 + .75*fib + .35*fi; iris = mix(iris, iris*1.9 + vec3(.03, .015, .0), smoothstep(.0050, .0026, r)*.55); iris *= mix(1., .18, smoothstep(.0061, .0077, r)); iris = mix(iris, vec3(.004), smoothstep(.0031 + w, .0031 - w, r)); iris *= 1.25 - 60.*e.y;
    vec3 wht = mix(vec3(.66, .625, .595), vec3(.60, .40, .36), smoothstep(.008, .0145, abs(e.x))*.7);
    c = mix(wht, iris, smoothstep(.0076 + w, .0076 - w, r)); c *= mix(.52, 1., smoothstep(.0068, .0016, e.y))*mix(.75, 1., smoothstep(-.0062, -.003, e.y)); R = .07;
    vec2 s = e - vec2(-.0023, .0028); E = vec3(.9, .92, .95)*smoothstep(.00130 + w, .00095 - w*.3, length(s)) + vec3(.10, .11, .13)*smoothstep(.0011, .0003, length(e - vec2(.0021, -.0024)));
  } else if (vZ == ${Z.lash}) { c = uPal[3]*.35; R = .8; }
  else if (vZ == ${Z.hair}) {
    float s = n3(vec3(vQ.x*80., vQ.y*7., vS.z*40.)), t = n3(vec3(vQ.x*240., vQ.y*13., vS.z*60. + 9.)), k = mix(s, t, .45); k = mix(k, .5, smoothstep(.003, .016, fwidth(vQ.x)));
    c *= (.62 + .76*k)*mix(.62, 1.3, vS.y); R = .46 + .2*k;
  } else if (vZ == ${Z.top} || vZ == ${Z.rib}) {
    R = .88; c *= .94 + .12*n3(P*vec3(26., 14., 26.));
    if (vZ == ${Z.rib}) { float rb = sin(vQ.x*mix(1900., 1400., step(1.5, uKind.x))); c *= 1. - .16*smoothstep(-.2, .9, rb)*(1. - smoothstep(.0008, .002, fwidth(vQ.x))); }
    else { float sm = vS.z*.1 - .05; c *= 1. - .25*line(P.z + .018, .0008)*step(.1, abs(P.x))*step(P.y, 1.28)*step(.95, vS.z); c *= 1. - .28*line(sm, .0009); c *= 1. - .10*exp(-abs(sm)*160.);
      if (vQ.y > 0. && vQ.y < .04) { c *= 1. - .14*line(vQ.y - .021, .0006) - .10*line(vQ.y - .0245, .0005); }
      if (uKind.x > .5 && uKind.x < 1.5 && P.z > .02) { vec2 k = vec2(abs(P.x + .072) - .046, abs(P.y - 1.275) - .052); float b = max(k.x, k.y); c *= 1. - .3*line(b, .0007) - .16*line(b + .004, .0005) - .2*line(P.y - 1.309, .0005)*step(b, 0.); c *= 1. - .22*line(abs(P.x) - .0155, .0006); }
      if (uKind.x > 1.5 && P.z > .02) { float b = max(max(.955 - P.y, P.y - 1.115), abs(P.x) - .125 + max(0., P.y - 1.02)*.55); c *= 1. - .3*line(b, .0009) - .15*line(b + .005, .0006); }
      c *= 1. - .22*vS.y; }
  } else if (vZ == ${Z.bottom}) {
    R = .86; float se = P.z + .004;
    if (uKind.y < .5) { // denim: diagonal weave, worn where it rubs, orange thread
      float d = n3(vec3(vQ.x*220., vQ.y*220., 1.)), tw = sin((vQ.x + vQ.y)*2600.)*(1. - smoothstep(.0003, .0009, fwidth(vQ.x))); c *= .86 + .22*d + .10*tw; c *= .9 + .22*n3(vec3(P.x*60., P.y*9., P.z*60.));
      c = mix(c, c*1.75 + vec3(.030, .036, .042), vS.y*.75); if (P.z < -.04 && P.y > .8) { vec2 k = vec2(abs(abs(P.x) - .078) - .044, abs(P.y - .885) - .056 + .5*max(0., abs(abs(P.x) - .078) - .0)*step(P.y, .885)); float b = max(k.x, k.y); c *= 1. - .35*line(b, .0009); c = mix(c, vec3(.36, .17, .05), stitch(b + .0035, P.x + P.y)*.7); }
      float st = stitch(abs(se) - .0035, P.y); c *= 1. - .4*line(se, .0009); c = mix(c, vec3(.36, .17, .05), st*.22); c = mix(c, vec3(.36, .17, .05), stitch(vQ.y - .018, vQ.x)*step(.0, vQ.y)*.7);
    } else { c *= .95 + .1*n3(P*vec3(30., 16., 30.)); c *= 1. - .3*line(se, .0008); c *= 1. - .22*line(vQ.y - .026, .0006); c *= 1. - .2*vS.y; }
  } else if (vZ == ${Z.shoe}) { R = .6; c *= .95 + .1*n3(P*70.); float sx = abs(vQ.x), z = vQ.y;
    if (vQ.x < .9) { // panels of the upper: toe cap, eyelet stay, heel, a stripe on the side
      float t = z - .118 + sx*sx*9., h = -z - .050, e = sx - .024 - .1*max(0., z), k = (P.y - .062) + z*.75 - .012; vec3 dk = mix(c*.42, uPal[${Z.bottom}]*.5 + .02, .35);
      c = mix(c, c*.86, smoothstep(0., .001, t)); c = mix(c, dk, smoothstep(0., .001, h)); c = mix(c, dk, smoothstep(.0065, .0055, abs(k))*step(.026, sx)*step(-.03, z)*step(z, .06));
      c *= 1. - .35*line(t, .0006) - .3*line(h, .0006) - .25*line(e, .0006)*step(-.005, z)*step(z, .1); c = mix(c, c*.72, max(stitch(t - .003, vQ.x), stitch(h - .003, P.y))*.8);
    } }
  else if (vZ == ${Z.sole}) { R = .7; c *= mix(1., .55, vS.y); c *= .97 + .06*n3(P*90.); }
  else if (vZ == ${Z.lace}) R = .85;
  else if (vZ == ${Z.shell}) { R = .16; c *= 1. - .85*line(vS.z*.1 - .05, .0012); }
  else if (vZ == ${Z.black} || vZ == ${Z.strap}) R = vZ == ${Z.black} ? .75 : .6;
  else if (vZ == ${Z.button}) R = .3;
  return c;
}
/** Height in metres of the small relief. */
float bump(vec3 P, vec2 q){
  if (vZ == ${Z.top} || vZ == ${Z.bottom}) { float k = vZ == ${Z.top} && uKind.x > 1.5 ? 1.5 : 1.; vec3 a = P*vec3(12., 8., 12.) + n3(P*7.)*1.2; return (abs(n3(a) - .5) + .4*abs(n3(a*2.3 + 7.) - .5))*.0030*k; }
  if (vZ == ${Z.hair}) return (n3(vec3(q.x*80., q.y*7., vS.z*40.)) + .4*n3(vec3(q.x*240., q.y*13., vS.z*60. + 9.)))*.00045*(1. - smoothstep(.004, .012, fwidth(q.x)));
  if (vZ == ${Z.rib}) return sin(q.x*mix(1900., 1400., step(1.5, uKind.x)))*.0002;
  if (vZ == ${Z.skin}) return n3(P*420.)*.00006;
  return 0.;
}`;
