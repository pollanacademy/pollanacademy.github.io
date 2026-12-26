/** Puts sculpted pieces into one skinned geometry, and the one material that draws skin, eyes, hair and cloth. */
import * as THREE from 'three';
import { Bind, EYE, CHIN, HEAD_F, type Weigh } from './rig.ts';
import { grad, type Field, type Raw, type V3 } from './sculpt.ts';

/** What a place is made of. */
export const Z = { skin: 0, eye: 1, lash: 2, hair: 3, top: 4, rib: 5, bottom: 6, shoe: 7, sole: 8, lace: 9, shell: 10, black: 11, button: 12, strap: 13, white: 14, /** second colour of the top */ trim: 15, hat: 16, leaf: 17, bag: 18, frame: 19, lens: 20, screen: 21, scarf: 22, mask: 23 } as const;
export const ZONES = 24;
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
  /** Only the triangles with a corner where `f` holds. */
  keep(f: (x: number, y: number, z: number) => boolean): this { const I: number[] = []; for (let i = 0; i < this.idx.length; i += 3) if ([0, 1, 2].some(k => { const v = this.idx[i + k] * 3; return f(this.pos[v], this.pos[v + 1], this.pos[v + 2]); })) I.push(this.idx[i], this.idx[i + 1], this.idx[i + 2]); this.idx = I; return this; }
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

/** The order the shader knows them in. */
export const TOPS = ['tee', 'shirt', 'hoodie', 'polo', 'linen', 'jersey', 'aodai', 'baba', 'dobo', 'office', 'star', 'nguthan', 'sunjacket'] as const, BOTTOMS = ['jeans', 'shorts', 'skirt', 'chinos', 'wide', 'slacks', 'silk', 'bo'] as const;
export interface Tones { pal: { value: THREE.Color[] }; /** place in TOPS and in BOTTOMS; 1 feminine lips and lashes; print of the cloth */ kind: { value: THREE.Vector4 }; /** years 0..1, girth, child 0..1, beard: 1 stubble, 2 moustache */ body: { value: THREE.Vector4 }; /** jaw, cheeks, length, width of the nose; bridge, slant of the eyes, chin, brows; height, tilt and arch of the brows, size of the eyes; width of the mouth, lips, smile, breadth: each about -1..1 */ face: { value: THREE.Vector4[] }; /** the mouth: 0 shut, 1 wide open */ talk: { value: number } }
export function personMaterial(rich: boolean): THREE.MeshStandardMaterial & { tones: Tones } {
  const m = new THREE.MeshStandardMaterial() as THREE.MeshStandardMaterial & { tones: Tones }; m.shadowSide = THREE.DoubleSide; m.side = THREE.DoubleSide; m.envMapIntensity = 1;
  const tones: Tones = m.tones = { pal: { value: Array.from({ length: ZONES }, () => new THREE.Color(0xffffff)) }, kind: { value: new THREE.Vector4() }, body: { value: new THREE.Vector4() }, face: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, talk: { value: 0 } };
  if (rich) m.defines = { ...m.defines, RICH: 1 };
  m.onBeforeCompile = sh => {
    sh.uniforms.uPal = tones.pal; sh.uniforms.uKind = tones.kind; sh.uniforms.uBody = tones.body; sh.uniforms.uFace = tones.face; sh.uniforms.uTalk = tones.talk;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSurf; varying vec3 vRest; varying vec3 vS; varying vec2 vQ; flat varying int vZ;\n' + MORPH)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = person(transformed, int(aSurf.x + .5));')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRest = vec3(position.xy, -position.z); vS = aSurf.yzw/255.; vZ = int(aSurf.x + .5); vQ = uv;');
    let f = sh.fragmentShader; const swap = (a: string, b: string) => { if (!f.includes(a)) throw new Error('shader chunk missing: ' + a); f = f.replace(a, b); };
    swap('#include <common>', `#include <common>\nuniform vec3 uPal[${ZONES}]; uniform vec4 uKind; uniform vec4 uBody; uniform vec4 uFace[4]; uniform float uTalk; varying vec3 vRest; varying vec3 vS; varying vec2 vQ; flat varying int vZ;\n${GLSL}`);
    swap('#include <map_fragment>', 'float pR = .8, pSh = 1.; vec3 pE = vec3(0.); vec3 F = vRest - vec3(0., ' + CHIN.toFixed(4) + ', ' + HEAD_F.toFixed(4) + '); diffuseColor.rgb = paint(F, pR, pE); if (!gl_FrontFacing && (vZ == 6 || vZ == 4 && vQ.y < .9)) diffuseColor.rgb *= vZ == 4 && (TOP(6.) || TOP(7.) || TOP(11.)) ? .62 : .3;');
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
    swap('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vS.x; reflectedLight.indirectSpecular *= vS.x*(vZ == 0 ? .7 : 1.); reflectedLight.directDiffuse *= mix(.45, 1., vS.x); if (vZ == 3) reflectedLight.directSpecular *= .45;');
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'person' + (rich ? 1 : 0);
  return m;
}
const E = EYE.map(v => v.toFixed(4));
/** Another face, other years, another build: small shifts of the places at rest, before the joints move them. Eyes stay where their joints are. */
const MORPH = /* glsl */ `uniform vec4 uBody; uniform vec4 uFace[4]; uniform float uTalk;
float bl(float x, float w){ return exp(-x*x/(w*w)); }
vec3 person(vec3 p, int zone){
  vec3 q = vec3(p.xy, -p.z); float sx = q.x < 0. ? -1. : 1., ax = abs(q.x), old = uBody.x, g = uBody.y, kid = uBody.z;
  if (q.y > ${(CHIN - 0.07).toFixed(3)} && (zone == ${Z.skin} || zone == ${Z.lash} || zone == ${Z.mask})) {
    vec3 F = q - vec3(0., ${CHIN.toFixed(4)}, ${HEAD_F.toFixed(4)}); float fr = smoothstep(-.03, .03, F.z), on = smoothstep(-.055, -.005, F.y), low = smoothstep(.092, .045, F.y)*on, x = ax, y = F.y, z = F.z; vec4 A = uFace[0], B = uFace[1], C = uFace[2], D = uFace[3];
    x *= 1. + (.070*A.x + .05*old - .05*kid)*low*smoothstep(.0, .02, ax) + .034*D.w*on*smoothstep(.135, .095, F.y)*smoothstep(.02, .045, ax);
    float ch = bl(ax - .043, .020)*bl(F.y - .080, .024)*fr; x += (.0030*A.y + .0024*kid - .0024*old)*ch; z += (.0022*A.y + .0020*kid - .0018*old)*ch; // cheeks: round when young, flatter later
    float jo = bl(ax - .037, .014)*bl(F.y - .036, .014)*fr*old; x += .0020*jo; y -= .0022*jo; // soft jaw line
    y -= (.0052*A.z - .0040*kid + .0008*old)*clamp((.078 - F.y)/.078, 0., 1.)*on;
    float no = smoothstep(.066, .076, F.z)*bl(F.y - .080, .013)*bl(ax, .022); x *= 1. + (.05 + .22*A.w + .10*old + .04*kid)*no; y += (.0007 + .0018*B.w)*no; z += (.0022*B.x + .0012*old - .0022*kid)*bl(ax, .010)*bl(F.y - .100, .022)*smoothstep(.055, .07, F.z); y -= .0016*old*no;
    float ey = bl(ax - ${EYE[0].toFixed(4)}, .024)*bl(F.y - ${EYE[1].toFixed(4)}, .020)*fr; y += (.095*B.y - .055*old)*(ax - ${EYE[0].toFixed(4)})*ey;
    vec3 eb = vec3(ax - ${EYE[0].toFixed(4)}, F.y - ${EYE[1].toFixed(4)}, F.z - ${EYE[2].toFixed(4)}); float er = length(eb), ew = smoothstep(.026, .012, er)*fr; if (ew > 0.) { vec3 o = eb*vec3(1. + .06*C.w*ew, 1. + (.06 + .21*C.w)*ew, 1.); o *= er/length(o); x += o.x - eb.x; y += o.y - eb.y; z += o.z - eb.z; } // larger or smaller, the lids stay on the ball
    z += (.0028*B.z - .0016*kid)*bl(ax, .020)*bl(F.y - .017, .013)*fr;
    float mo = bl(F.y - .0470, .013)*bl(ax, .034)*fr; x *= 1. + .11*D.x*mo; y += (F.y - .0464)*.24*D.y*bl(F.y - .0464, .011)*bl(ax, .022)*fr; // mouth: wide or small, full or thin
    float co = bl(ax - .0250, .010)*bl(F.y - .0505, .013)*fr, gl = max(0., 1. + .75*D.z + .5*old); y += .0014*gl*co; x += .0011*gl*co; z -= .0006*gl*co; // its corners lie a little up: at ease, and used to smiling
    y -= .0078*uTalk*smoothstep(.0468, .0424, F.y)*smoothstep(-.012, .014, F.y)*bl(ax, .034)*fr; // the lower lip and chin go down in speech
    return vec3(sx*x, y + ${CHIN.toFixed(4)}, -(z + ${HEAD_F.toFixed(4)}));
  }
  if (q.y < 1.40 && g != 0.) {
    float tr = smoothstep(.27, .19, ax + max(0., q.y - 1.18)*.35)*smoothstep(1.40, 1.26, q.y)*smoothstep(.70, .86, q.y), be = bl(q.y - 1.045, .125);
    q.x *= 1. + g*(.045 + (g > 0. ? .105 : .055)*be)*tr; q.z += (q.z + .012)*g*(.05 + (g > 0. ? .13 : .06)*be)*tr + max(g, 0.)*.016*be*tr*smoothstep(-.02, .06, q.z);
    float le = smoothstep(.90, .74, q.y)*smoothstep(.10, .45, q.y)*smoothstep(.0, .05, ax)*step(ax, .30); q.x += sx*(ax - .083)*.075*g*le; q.z += q.z*.075*g*le;
  }
  return vec3(q.xy, -q.z);
}
`;
const GLSL = /* glsl */ `
#define TOP(k) (abs(uKind.x - k) < .5)
float hh(vec3 p){ p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float line(float d, float w){ float a = fwidth(d) + 1e-6; return (1. - smoothstep(w - a*.5, w + a, abs(d)))*min(1., 2.*w/a + .15); }
float stitch(float d, float along){ float a = fwidth(along)/.0032; return line(d, .0005)*mix(smoothstep(.12, .25, abs(fract(along/.0032) - .5)), .7, smoothstep(.25, .7, a)); }
float box(vec2 p, vec2 b, float r){ p = abs(p) - b + r; return length(max(p, 0.)) + min(max(p.x, p.y), 0.) - r; }
/** "10", one unit tall. */
float ten(vec2 p){ float o = abs(box(p - vec2(.2, 0.), vec2(.29, .5), .24) + .1) - .1, i = min(box(p + vec2(.36, 0.), vec2(.1, .5), .01), max(box(p + vec2(.47, -.36), vec2(.12, .14), .01), p.y - p.x*.7 - .83)); return min(o, i); }
float slub(vec3 P){ float a = n3(vec3(P.x*26., P.y*620., P.z*26.)), b = n3(vec3(P.x*640., P.y*22., P.z*640.)); return mix(.5*(a + b), .5, smoothstep(.0005, .0016, fwidth(P.y) + fwidth(P.x))); }
/** Embroidered blossoms on a bent twig; how much thread lies here. */
float blossom(vec2 p, float m){ vec2 q = p*22., i = floor(q), f = fract(q); float h = hh(vec3(i, 5.)), R = mix(.26, .42, hh(vec3(i, 9.))); vec2 d = f - .5 - (vec2(hh(vec3(i, 1.)), hh(vec3(i, 2.))) - .5)*(1. - 2.*R); float l = length(d), a = atan(d.y, d.x) + h*6., w = fwidth(q.x) + fwidth(q.y) + 1e-4;
  float e = R*(.58 + .42*sqrt(abs(cos(a*2.5)))), k = smoothstep(e + w, e - w, l)*(1. - .75*smoothstep(.05 + w, .05, abs(l - R*.22) - .015)); return k*step(h, m); }
/** Star with five points, tip up, as a distance. */
float star(vec2 p, float r){ float a = atan(p.x, p.y), s = 1.25664; a = abs(mod(a + s*.5, s) - s*.5); vec2 q = length(p)*vec2(sin(a), cos(a)), t = vec2(0., r), i = .382*r*vec2(.58779, .80902), e = normalize(i - t); return dot(q - t, vec2(-e.y, e.x)); }
/** Printed cloth: how much of the motif lies here (x) and of a second tone (y). Far away it blurs into its mean. */
/** Lays the cloth flat on front, back and sides, as it is cut: the pattern hangs straight and meets at the side seams. */
vec2 cut(vec3 p){ vec3 n = abs(cross(dFdx(p), dFdy(p))); return n.x > 1.25*max(n.z, n.y) ? vec2(p.z + .31, p.y) : n.y > 1.5*n.z ? p.xz : p.xy; }
vec2 print(vec2 p, float k){
  float sc = k < 1.5 ? 27. : k < 2.5 ? 46. : k < 3.5 ? 24. : 11.; vec2 o = vec2(0.); float mean = .2;
  if (k > 3.5 && k < 4.5) { float x = p.x*62., f = abs(fract(x) - .5), w = fwidth(x) + 1e-4, f2 = abs(fract(x + .5) - .5); o.x = max(smoothstep(.17 + w, .17 - w, f), .55*smoothstep(.035 + w, .035 - w, f2)); return mix(o, vec2(.36, 0.), smoothstep(.3, .9, w)); }
  vec2 q = p*sc; q.x += .5*mod(floor(q.y), 2.); vec2 i = floor(q), f = fract(q) - .5; float h = hh(vec3(i, 5.)), h2 = hh(vec3(i, 8.)), w = fwidth(p.x*sc) + fwidth(q.y) + 1e-4;
  if (k > 1.5 && k < 2.5) { o.x = smoothstep(.17 + w, .17 - w, length(f)); mean = .09; }
  else {
    vec2 d = f - (vec2(h, h2) - .5)*.26; float a = atan(d.y, d.x) + h*6.2832, l = length(d);
    if (k > 2.5 && k < 3.5) { float cs = cos(h*6.2832), sn = sin(h*6.2832); vec2 e = mat2(cs, -sn, sn, cs)*d; float b = abs(e.y) - .15*(1. - 9.*e.x*e.x); o.x = smoothstep(w, -w, b)*step(abs(e.x), .34)*(1. - .8*smoothstep(.02 + w, .02, abs(e.y))); o.y = smoothstep(.05 + w, .05, length(d - vec2(.30, .22)*(h2 > .5 ? 1. : -1.))); mean = .14; }
    else { float R = mix(.25, .36, h2), e = R*(.62 + .38*sqrt(abs(cos(a*2.5)))); o.x = smoothstep(e + w, e - w, l); o.y = smoothstep(R*.30 + w, R*.30 - w, l); if (k > 4.5) { o.x *= 1. - .35*smoothstep(.03, .0, abs(cos(a*2.5)))*step(R*.3, l); vec2 e2 = d - vec2(cos(h*6.2832), sin(h*6.2832))*(R + .10); float lf = length(e2*vec2(1., 1.6)); o.x = max(o.x, .45*smoothstep(.10 + w, .10 - w, lf)); } mean = k > 4.5 ? .30 : .19; }
  }
  return mix(o, vec2(mean, .02), smoothstep(.45, 1.3, w));
}
/** Small woven check of the scarf. */
float check(vec2 p){ vec2 q = p*74., w = fwidth(q) + 1e-4, a = smoothstep(w*.7, -w*.7, abs(fract(q) - .5) - .25); return mix(.5*(a.x + a.y), .5, smoothstep(.5, 1.2, max(w.x, w.y))); }
float fine(float d, float w){ return exp(-d*d/(w*w)); }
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
      float seam = .0464 + ax*ax*9. - .0008*exp(-ax*ax/.00001); c *= 1. - .54*smoothstep(.0011 + a*.6, .0, abs(F.y - seam))*smoothstep(.0240, .0170, ax)*step(.055, F.z);
      if (uTalk > .03) { float hw = .0170 - .0030*uTalk, hh = .0007 + .0013*uTalk, my = .0464 + ax*ax*5. - hh, in1 = 1. - length(vec2(ax/hw, (F.y - my)/hh)), ew = max(fwidth(in1), .05), mo = smoothstep(-ew, ew, in1)*smoothstep(.03, .12, uTalk)*step(.050, F.z); c = mix(c, mix(vec3(.055, .012, .012), vec3(.62, .57, .52), smoothstep(hh*.30, hh*.62, F.y - my)*smoothstep(.0125, .0095, ax)*smoothstep(.25, .6, uTalk)), mo); R = mix(R, .5, mo); }
      c = mix(c, c*vec3(.42, .25, .20), .85*smoothstep(1.4, .5, length(vec2((ax - .0060)/.0029, (F.y - .0716)/.0022)))*step(.066, F.z)); // nostrils
      // brows: hairs lean outward along the arch
      vec4 bw = uFace[2]; float bx = (ax - .0120)/.0370, by = .1350 + .0022*bw.x + (.0052 + .0024*bw.z)*sin(clamp(bx, 0., 1.)*2.25) - .0048*bx*bx + (.0010 + .0020*bw.y)*(.45 - bx) + .0024*uBody.x*smoothstep(.55, 0., bx), th = mix(.0040, .0033, uKind.z)*(1. + .42*uFace[1].w - .15*uBody.x)*smoothstep(-.06, .16, bx)*(1. - .72*smoothstep(.45, 1.04, bx)), bd = (F.y - by)/max(th, 1e-4);
      float hs = n3(vec3((F.x*(F.x > 0. ? 1. : -1.)*.75 - F.y*mix(1.5, .35, clamp(bx*1.6, 0., 1.)))*2100., ax*90., 3.)); hs = mix(hs, .5, smoothstep(.0002, .0009, fwidth(F.y)));
      float br = smoothstep(1.15, .35, abs(bd) + (hs - .5)*.9)*step(0., bx + .05)*step(bx, 1.1); c = mix(c, uPal[3]*mix(vec3(.75), vec3(.80, .72, .62), uBody.x) + c*.06, br*(.88 - .18*uBody.x)); R = mix(R, .7, br);
      float old = uBody.x; if (old > .01) { // lines where a face has laughed and looked into the sun
        float w = .0006 + fwidth(F.y)*.8, k = 0.; vec2 e = vec2(ax - ${E[0]}, F.y - ${E[1]});
        for (int i = 0; i < 3; i++) { float y0 = .1605 + float(i)*.0092 + .0016*sin(ax*70. + float(i)*1.7) - ax*ax*3.; k = max(k, .60*fine(F.y - y0, w*1.5)*smoothstep(.046, .020, ax)); }
        for (int i = 0; i < 3; i++) { float sl = .55 - .55*float(i), x0 = e.x - .0185; k = max(k, .70*fine(e.y - sl*x0 + .0005 + 14.*x0*x0*sl, w)*smoothstep(.0, .002, x0)*smoothstep(.016, .006, x0)); }
        k = max(k, .65*fine(e.y + .0118 - 11.*e.x*e.x, w*1.4)*smoothstep(.017, .008, abs(e.x))); // under the eye
        float ny = clamp((F.y - .046)/.032, 0., 1.), nx = .0345 - .0145*ny*ny; k = max(k, .85*fine(ax - nx, w*1.8)*smoothstep(.0, .25, ny)*smoothstep(1., .86, ny)); // from the nose to the mouth
        k = max(k, .25*fine(ax - .0285 - (.046 - F.y)*.18, w*1.5)*smoothstep(.028, .034, F.y)*smoothstep(.047, .042, F.y)); k = max(k, .13*fine(ax - .0045, w)*smoothstep(.128, .133, F.y)*smoothstep(.150, .142, F.y));
        c = mix(c, c*vec3(.62, .47, .42), k*old*.85); float sp = n3(P*vec3(150.)); c = mix(c, c*vec3(.70, .60, .54), old*.5*smoothstep(.80, .90, sp)*smoothstep(.02, .045, ax)); c *= 1. - .05*old; }
      if (uBody.w > .5) { float hr = n3(vec3(F.x*1500., F.y*420., 7.)), up = smoothstep(lipTop(F.x) + .0006, lipTop(F.x) + .0022, F.y)*smoothstep(.0700, .0665, F.y + ax*ax*11.)*smoothstep(.0285, .0200, ax)*step(.05, F.z);
        if (uBody.w > 1.5) c = mix(c, uPal[3]*vec3(1., .95, .87)*(.66 + .36*hr), up*smoothstep(.1, .6, hr + .3)*.82); else { float jw = smoothstep(.066, .040, F.y + max(0., ax - .035)*-.5)*smoothstep(-.012, .004, F.y)*(1. - smoothstep(lipLow(F.x) - .003, lipLow(F.x), F.y)*smoothstep(.028, .022, ax)); c = mix(c, uPal[3]*.7 + c*.25, .26*max(jw*smoothstep(-.02, .01, F.z), up)*(.6 + .7*hr)); } }
    }
    float hd = vS.z; if (hd > .003) { float s = n3(vec3(P.x*900., P.y*160., P.z*900.)); c = mix(c, uPal[3]*(.55 + .4*s), smoothstep(.25, .75, hd + (s - .5)*.25)); R = mix(R, .75, hd); }
  } else if (vZ == ${Z.eye}) {
    vec2 e = vec2(F.x - sign(F.x)*${E[0]}, F.y - ${E[1]}); float r = length(e), a = atan(e.y, e.x), w = max(fwidth(r), .0002); vec3 iris = uPal[1];
    float fib = n3(vec3(cos(a)*9., sin(a)*9., r*500.)), fi = n3(vec3(cos(a)*24., sin(a)*24., 2.));
    iris *= .55 + .75*fib + .35*fi; iris = mix(iris, iris*1.9 + vec3(.03, .015, .0), smoothstep(.0050, .0026, r)*.55); iris *= mix(1., .18, smoothstep(.0061, .0077, r)); iris = mix(iris, vec3(.004), smoothstep(.0031 + w, .0031 - w, r)); iris *= 1.25 - 60.*e.y;
    vec3 wht = mix(vec3(.66, .625, .595), vec3(.60, .40, .36), smoothstep(.008, .0145, abs(e.x))*.7);
    c = mix(wht, iris, smoothstep(.0076 + w, .0076 - w, r)); c *= mix(.52, 1., smoothstep(.0068, .0016, e.y))*mix(.75, 1., smoothstep(-.0062, -.003, e.y)); float far = smoothstep(.0008, .0030, w), glint = min(1., .0000014/(w*w)); c *= mix(1., mix(.62, 1., smoothstep(.0076, .0060, r)), far); R = mix(.07, .5, far);
    vec2 s = e - vec2(-.0023, .0028); E = vec3(.9, .92, .95)*glint*smoothstep(.00130 + w, .00095 - w*.3, length(s)) + vec3(.10, .11, .13)*smoothstep(.0011, .0003, length(e - vec2(.0021, -.0024)))*glint;
  } else if (vZ == ${Z.lash}) { c = uPal[3]*.35; R = .8; }
  else if (vZ == ${Z.hair}) {
    float s = n3(vec3(vQ.x*80., vQ.y*7., vS.z*40.)), t = n3(vec3(vQ.x*240., vQ.y*13., vS.z*60. + 9.)), k = mix(s, t, .45); k = mix(k, .5, smoothstep(.003, .016, fwidth(vQ.x)));
    c *= (.62 + .76*k)*mix(.62, 1.3, vS.y); R = .46 + .2*k;
    if (vS.z > .997) { float g = n3(P*vec3(900., 700., 900.)), e = smoothstep(.70, 1., vQ.y*2.5 + (g - .5)*.34); c = mix(uPal[3]*(.62 + .6*g), uPal[0]*.93, e*.92 + .10*(1. - e)); R = .8; } // clipped short: the skin shines through, and it thins out to the edge
  } else if (vZ == ${Z.top} || vZ == ${Z.rib}) {
    R = .88; c *= .94 + .12*n3(P*vec3(26., 14., 26.));
    if (vZ == ${Z.rib}) { float rb = TOP(7.) || TOP(8.) ? -1. : sin(vQ.x*mix(1900., 1400., TOP(2.) ? 1. : 0.)); c = mix(c, uPal[${Z.trim}], smoothstep(.42, .55, vS.y)); c *= 1. - .16*smoothstep(-.2, .9, rb)*(1. - smoothstep(.0008, .002, fwidth(vQ.x))); }
    else { float sm = vS.z*.1 - .05; c *= 1. - .25*line(P.z + .018, .0008)*step(.1, abs(P.x))*step(P.y, 1.28)*step(.95, vS.z); c *= 1. - .10*line(sm, .0008);
      if (vQ.y > 0. && vQ.y < .04) { c *= 1. - .14*line(vQ.y - .021, .0006) - .10*line(vQ.y - .0245, .0005); }
      if (uKind.w > .5 && (TOP(8.) || TOP(12.))) { float sl = step(.5, vS.z)*step(.10, abs(P.x))*step(vQ.y, .95); vec2 q = mix(cut(P), vec2(vQ.x, (abs(P.x) - .16)*.669 + (1.405 - P.y)*.743), sl); if (vQ.y > .98 && vS.z > .98 && P.y > 1.32) q = P.xy; vec2 k = print(q, uKind.w); c = mix(c, uPal[${Z.trim}], k.x*.9); c = mix(c, uPal[${Z.top}]*.8 + vec3(.10, .07, .01), k.y*.8); }
      if (TOP(7.)) { R = .56; c *= .92 + .15*n3(vec3(P.x*9., P.y*3.5, P.z*9.)); if (P.z > .02) { vec2 k = vec2(abs(abs(P.x) - .088) - .057, abs(P.y - .905) - .068); float b = max(k.x, k.y); c *= 1. - .34*line(b, .0008) - .2*line(P.y - .957, .0006)*step(b, 0.); } }
      if (TOP(8.) && P.z > .02) { vec2 k = vec2(abs(abs(P.x) - .086) - .050, abs(P.y - .925) - .055); float b = max(k.x, k.y); c *= 1. - .30*line(b, .0009) - .2*line(P.y - .968, .0007)*step(b, 0.); }
      if (TOP(10.)) { c *= .95 + .08*smoothstep(-.12, .12, sin(P.x*105.)); vec3 t = uPal[${Z.trim}]; float sl = step(.7, vS.z), a = fwidth(vQ.y) + 1e-5; c = mix(c, t, sl*step(vQ.y, .5)*smoothstep(a, -a, abs(vQ.y - .012) - .007)); if (P.z > 0.) { float d = star(P.xy - vec2(0., 1.232), .083), w = fwidth(P.y) + 1e-5; c = mix(c, t, smoothstep(w, -w, d)); } }
      if (TOP(11.)) { R = .58; vec2 o = vec2(P.x*(P.z > 0. ? 1. : -1.), P.y); if (vS.z > .6 && abs(P.x) > .17) o = vec2(vQ.x, (abs(P.x) - .16)*.669 + (1.405 - P.y)*.743); vec2 q = o*11.; q.x += .5*mod(floor(q.y), 2.); vec2 f = fract(q) - .5; float l = length(f), a = atan(f.y, f.x), w = fwidth(o.x*11.) + fwidth(q.y) + 1e-4; // woven roundels, tone on tone
        float m = max(smoothstep(.030 + w, .030 - w*.5, abs(l - .34)), smoothstep(.0, .25 + w, sin(l*46.)*sin(a*4. + l*9.))*step(l, .30)); m = mix(m, .3, smoothstep(.5, 1.2, w)); c = mix(c, c*1.55 + .012, m*.55);
        c *= 1. - .25*line(P.x, .0007)*step(P.z, 0.); if (P.z > 0.) { float y0 = P.x < .125 ? 1.405 - max(P.x, 0.)*.78 : -9.; c *= 1. - .45*line((P.y - y0)*.8, .0009)*step(.02, P.x) - .40*line(P.x - .138 + (P.y - 1.2)*.02, .0009)*step(P.y, 1.30)*step(.85, P.y); } }
      if (TOP(12.)) { R = .66; if (P.z > .02 && P.y < 1.42) { c *= 1. - .25*line(abs(P.x) - .0095, .0007); float t = step(.5, fract(P.y*260. + step(0., P.x)*.5)); c = mix(c, vec3(.42, .43, .45)*mix(t, .5, smoothstep(.25, .6, fwidth(P.y*260.))), smoothstep(.0032, .0026, abs(P.x))); vec2 k = vec2(abs(P.x) - .115 + (P.y - .99)*.35, abs(P.y - .99) - .062); c *= 1. - .35*line(k.x, .0010)*step(k.y, 0.); } }
      if ((TOP(1.) || TOP(4.) || TOP(7.) || TOP(8.) || TOP(9.)) && P.z > .02) c *= 1. - .22*line(abs(P.x) - .0155, .0006);
      if (TOP(3.) && P.z > .02 && P.y > 1.285) c *= 1. - .3*line(max(abs(P.x) - .0155, 1.289 - P.y), .0006);
      if ((TOP(1.) || TOP(9.)) && P.z > .02) { vec2 k = vec2(abs(P.x + .072) - .046, abs(P.y - 1.275) - .052); float b = max(k.x, k.y); c *= 1. - .3*line(b, .0007) - .16*line(b + .004, .0005) - .2*line(P.y - 1.309, .0005)*step(b, 0.); }
      if (TOP(2.) && P.z > .02) { float b = max(max(.955 - P.y, P.y - 1.115), abs(P.x) - .125 + max(0., P.y - 1.02)*.55); c *= 1. - .3*line(b, .0009) - .15*line(b + .005, .0006); }
      if (TOP(4.)) c *= .80 + .40*slub(P);
      if (TOP(5.)) { // stripes in the knit, bright sides and cuffs, a number
        c *= .93 + .10*smoothstep(-.12, .12, sin(P.x*105.)); vec3 t = uPal[${Z.trim}]; float a = fwidth(P.z) + 1e-5, sl = step(.7, vS.z); c = mix(c, t, (1. - sl)*smoothstep(a, -a, abs(P.z + .014) - .017)*step(.1, abs(P.x))*smoothstep(1.185, 1.172, P.y)); c = mix(c, t, sl*step(vQ.y, .5)*smoothstep(a, -a, abs(vQ.y - .030) - .0075));
        vec2 q = P.z > 0. ? vec2(-P.x - .062, P.y - 1.300)/.052 : vec2(P.x, P.y - 1.205)/.185; float n = ten(q), w = fwidth(q.y) + 1e-4; if (abs(q.x) < .6 && abs(q.y) < .6 && vS.z < .6) c = mix(c, t, smoothstep(w, -w, n)); }
      if (TOP(6.)) { R = .60; float sh = n3(vec3(P.x*8., P.y*3., P.z*8.)); c *= .93 + .14*sh; if (vS.z < .5) { float side = P.z > 0. ? 1. : -1., x = P.x*side; vec2 o = (floor(vec2(P.x + 3., P.y)*22.) + .5)/22. - vec2(3., 0.); o.x *= side; float low = smoothstep(.84, .40, o.y + o.x*1.1)*smoothstep(.168, .118, abs(o.x)), hi = smoothstep(.085, .02, length(vec2(o.x + .070, (o.y - 1.29)*.75)))*step(0., P.z); vec3 t = uPal[${Z.trim}];
        float m = max(low*.62, hi*.95), k = m > .08 ? blossom(vec2(P.x + 3., P.y), m) : 0., w1 = line(x + .030 - .040*sin(P.y*8.5) - (P.y - .5)*.05, .0011)*smoothstep(.93, .80, P.y + step(P.z, 0.)*.20), w2 = line(x - .020 - .034*sin(P.y*11. + 1.) + (P.y - .5)*.12, .0009)*smoothstep(.80, .66, P.y); k = max(k, .8*max(w1, w2)); c = mix(c, t*(.85 + .3*n3(P*900.)), k*.92); } }
      c *= 1. - .22*vS.y; }
  } else if (vZ == ${Z.bottom}) {
    R = .86; float se = P.z + .004;
    if (uKind.y < .5) { // denim: diagonal weave, worn where it rubs, orange thread
      float d = n3(vec3(vQ.x*220., vQ.y*220., 1.)), tw = sin((vQ.x + vQ.y)*2600.)*(1. - smoothstep(.0003, .0009, fwidth(vQ.x))); c *= .86 + .22*d + .10*tw; c *= .9 + .22*n3(vec3(P.x*60., P.y*9., P.z*60.));
      c = mix(c, c*1.75 + vec3(.030, .036, .042), vS.y*.75); if (P.z < -.04 && P.y > .8) { vec2 k = vec2(abs(abs(P.x) - .078) - .044, abs(P.y - .885) - .056 + .5*max(0., abs(abs(P.x) - .078) - .0)*step(P.y, .885)); float b = max(k.x, k.y); c *= 1. - .35*line(b, .0009); c = mix(c, vec3(.36, .17, .05), stitch(b + .0035, P.x + P.y)*.7); }
      float st = stitch(abs(se) - .0035, P.y); c *= 1. - .4*line(se, .0009); c = mix(c, vec3(.36, .17, .05), st*.22); c = mix(c, vec3(.36, .17, .05), stitch(vQ.y - .018, vQ.x)*step(.0, vQ.y)*.7);
    } else { c *= .95 + .1*n3(P*vec3(30., 16., 30.)); if (abs(uKind.y - 4.) < .5) { R = .74; c *= .82 + .36*slub(P); } if (abs(uKind.y - 6.) < .5) { R = .46; c *= .88 + .24*n3(vec3(P.x*10., P.y*3., P.z*10.)); } if (uKind.w > .5 && uKind.y > 6.5) { vec2 k = print(cut(P), uKind.w); c = mix(c, uPal[${Z.trim}], k.x*.9); c = mix(c, uPal[${Z.bottom}]*.8 + vec3(.10, .07, .01), k.y*.8); }
      if (abs(uKind.y - 5.) < .5) { float cx = P.y > .495 ? mix(.083, .088, (P.y - .495)/.41) : mix(.080, .083, (P.y - .1)/.395), d = abs(P.x) - cx - .004; c *= 1. + (P.y < .84 ? 1. : 0.)*(.16*exp(-pow((d - .003)/.004, 2.)) - .22*exp(-pow((d + .003)/.004, 2.))); }
      if (uKind.y > 2.5 && uKind.y < 3.5 || abs(uKind.y - 5.) < .5) c *= 1. - .3*line(abs(P.z - .058 + (P.y - .90)*.55) , .0007)*step(.845, P.y)*step(P.y, .97)*step(.1, abs(P.x)); c *= 1. - .3*line(se, .0008); c *= 1. - .22*line(vQ.y - .026, .0006); c *= 1. - .2*vS.y; }
  } else if (vZ == ${Z.shoe}) { R = .6; c *= .95 + .1*n3(P*70.); c *= 1. - .72*vS.y; if (vQ.x > 1.5) { vec2 q = vec2(vQ.x - 3., vQ.y)*105., r2 = vec2(1., 1.732), a = mod(q, r2) - r2*.5, b = mod(q - r2*.5, r2) - r2*.5, g = dot(a, a) < dot(b, b) ? a : b; g = abs(g); float e = max(dot(g, vec2(.5, .866)), g.x), w = fwidth(q.x) + fwidth(q.y) + 1e-4, on = step(.054, vQ.y)*step(vQ.y, .099)*(1. - vS.y); R = .42; c = mix(c, uPal[0]*.42, mix(smoothstep(.36 + w*.5, .36 - w*.5, e), .5, smoothstep(.6, 1.3, w))*on); }
    if (vQ.y > .02 && vQ.x > .95 && vQ.x < 1.5 && vQ.y < .9) { R = mix(.42, .9, vS.y); c *= .90 + .16*n3(P*24.); c *= 1. - .35*vS.y*step(0., sin(P.y*1500.))*(1. - smoothstep(.0006, .0015, fwidth(P.y))); } float sx = abs(vQ.x), z = vQ.y;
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
  else if (vZ == ${Z.hat}) { R = .9; c *= .92 + .10*n3(P*vec3(300.)) + .06*n3(P*40.); c *= 1. - .30*line(vS.z*.1 - .05, .0010); c *= 1. - .22*line(abs(fract(vQ.y*8.) - .5)*.1 - .004, .0007)*step(.001, vQ.y); }
  else if (vZ == ${Z.leaf}) { R = .62; float a = vQ.x*6.2832, s = n3(vec3(cos(a)*60., sin(a)*60., 1.)), k = n3(vec3(cos(a)*170., sin(a)*170., vQ.y*4.)); c *= .78 + .26*s + .16*k; float g = abs(fract(vQ.y*16. - .02) - .5)*2.; c *= 1. - .30*smoothstep(.72, .95, g)*(1. - smoothstep(.02, .08, fwidth(vQ.y))); c *= 1. - .35*vS.y; if (!gl_FrontFacing) c *= .75; }
  else if (vZ == ${Z.bag}) { R = .82; float w = sin((P.x + P.y)*1700.)*sin((P.x - P.y)*1700.)*(1. - smoothstep(.0004, .0010, fwidth(P.y))); c *= .92 + .07*w + .10*n3(P*30.); c *= 1. - .45*line(vS.z*.1 - .05, .0012); c *= 1. - .3*vS.y; }
  else if (vZ == ${Z.frame}) { R = .28; c = mix(c, c*2.2, smoothstep(.55, .75, n3(P*230.))*.35); }
  else if (vZ == ${Z.lens}) { R = .06; c = vec3(.012, .013, .015) + vec3(.05, .035, .02)*smoothstep(.10, .135, F.y); }
  else if (vZ == ${Z.screen}) { R = .2; c = vec3(.02); vec2 q = vQ; vec3 g = mix(vec3(.10, .32, .55), vec3(.95, .60, .32), q.y); float d = min(abs(fract(q.y*5.) - .5), .5); g = mix(g, vec3(.92), .75*step(.22, fract(q.y*5.))*step(.12, q.x)*step(q.x, mix(.55, .9, hh(vec3(floor(q.y*5.), 2., 3.))))*step(q.y, .8)); E = g*.75; }
  else if (vZ == ${Z.scarf}) { R = .86; if (vS.y > .5) { float k = check(vQ); c = mix(c, vec3(.80, .78, .73), k); } c *= .90 + .16*n3(P*vec3(60., 22., 60.)); c *= 1. - .3*vS.z; }
  else if (vZ == ${Z.mask}) { R = .84; c *= .94 + .10*n3(P*vec3(90.)); c *= 1. - .20*line(abs(fract(vQ.y*3.5) - .5)*.2 - .03, .003)*step(abs(vQ.x), .75) - .28*line(vS.z*.1 - .05, .0010); }
  return c;
}
/** Height in metres of the small relief. */
float bump(vec3 P, vec2 q){
  if (vZ == ${Z.top} || vZ == ${Z.bottom}) { float k = vZ == ${Z.top} ? (TOP(2.) ? 1.5 : TOP(6.) || TOP(11.) ? .45 : TOP(7.) ? .7 : 1.) : 1.; vec3 a = P*vec3(12., 8., 12.) + n3(P*7.)*1.2; return (abs(n3(a) - .5) + .4*abs(n3(a*2.3 + 7.) - .5))*.0030*k; }
  if (vZ == ${Z.hair}) return (n3(vec3(q.x*80., q.y*7., vS.z*40.)) + .4*n3(vec3(q.x*240., q.y*13., vS.z*60. + 9.)))*.00045*(1. - smoothstep(.004, .012, fwidth(q.x)));
  if (vZ == ${Z.rib} && !TOP(7.) && !TOP(8.)) return sin(q.x*mix(1900., 1400., TOP(2.) ? 1. : 0.))*.0002;
  if (vZ == ${Z.skin}) return n3(P*420.)*.00006;
  if (vZ == ${Z.scarf}) { vec3 a = P*vec3(34., 20., 34.); return abs(n3(a) - .5)*.0022; }
  return 0.;
}`;
