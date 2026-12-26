/** What the hall is made of. The light on every surface is known beforehand (light.ts); only what mirrors is worked out while drawing. */
import * as THREE from 'three';
import { ROOM, TABLE } from './plan.ts';

/** Kinds of surface, kept in the layer slot of the kit. */
export const M = { plain: 0, wood: 1, stone: 2, metal: 3, concrete: 4, cloth: 5, lamp: 6, tile: 7 } as const;
/** Brightest light on a surface that fits into the mesh; it is stored as a square root. */
export const FULL = 8;
export interface Shared { uProbe: { value: THREE.Texture | null }; uHas: { value: number }; uAt: { value: THREE.Vector3 }; /** what stands on show, and the player: x, z, turn, strength */ uCar: { value: THREE.Vector4[] }; /** half width, half length, how round */ uSize: { value: THREE.Vector4[] } }
export const shared = (): Shared => ({ uProbe: { value: null }, uHas: { value: 0 }, uAt: { value: new THREE.Vector3(0, 1, 0) }, uCar: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uSize: { value: [0, 1, 2].map(() => new THREE.Vector4(0.8, 2.1, 0.3, 0)) } });
const box = (v: number[]) => `vec3(${v.map(n => n.toFixed(2)).join()})`;
/** Straight on to the wall of the room and back to where the probe stood: a mirror image sits where it belongs instead of far away. */
export const INTO_ROOM = /* glsl */ `
vec3 intoRoom(vec3 p, vec3 d, vec3 at){ vec3 a = (${box([ROOM.x0, 0, ROOM.z0])} - p)/d, b = (${box([ROOM.x1, ROOM.h, ROOM.z1])} - p)/d, c = max(a, b); return p + d*max(.01, min(min(c.x, c.y), c.z)) - at; }`;
const NOISE = /* glsl */ `
float h1(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); }
float fb(vec2 p){ return ns(p)*.5 + ns(p*2.03 + 7.1)*.28 + ns(p*4.1 + 3.7)*.15 + ns(p*8.3)*.07; }`;
/** Each include must begin a line of its own, or three leaves it as it is. */
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function solidMaterial(u: Shared, fine: boolean): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...u, uOrigin: { value: new THREE.Vector3() }, uDay: { value: 1 } }, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 aCol, aSurf; attribute vec3 aLit; varying vec4 vCol; varying vec3 vSurf, vP, vN, vL; varying vec2 vT; flat varying int vKind;
      void main(){ vCol = vec4(aCol.rgb*aCol.rgb, aCol.a); vSurf = aSurf.yzw/255.; vKind = int(mod(aSurf.x + .5, 32.)); vL = aLit*aLit*${FULL.toFixed(1)}; vP = position; vN = normal; vT = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `${fine ? '#define FINE' : ''}
      uniform samplerCube uProbe; uniform float uHas, uDay; uniform vec3 uAt, uOrigin; varying vec4 vCol; varying vec3 vSurf, vP, vN, vL; varying vec2 vT; flat varying int vKind;
      ${INTO_ROOM}${NOISE}
      void main(){
        vec3 V = normalize(cameraPosition - uOrigin - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N;
        vec3 alb = vCol.rgb; float rough = clamp(vSurf.y*2., .04, 1.), metal = vSurf.x, shine = 1.;
        if (vKind == ${M.wood}) { vec2 q = vec2(vT.x*1.3, vT.y*22.); float g = fb(q + ns(vT*vec2(1.1, 5.))*3.), p = ns(vec2(vT.x*9., vT.y*190.)); alb *= .62 + .58*g; alb *= .86 + .22*p; rough *= .85 + .3*p; }
        else if (vKind == ${M.stone}) { // large slabs with thin joints
          vec2 s = abs(N.x) > .5 ? vP.zy : vP.xy, c = vec2(1.6, 2.6), q = s/c, f = abs(fract(q) - .5), w = fwidth(s)*.8 + .0012; float id = h1(floor(q)), j = 1. - min(smoothstep(.0, w.x*1.6, (.5 - f.x)*c.x), smoothstep(.0, w.y*1.6, (.5 - f.y)*c.y));
          float v = fb(s*vec2(1.3, 2.1) + id*31.), vein = 1. - smoothstep(.0, .02, abs(fb(s*vec2(.9, .6) + id*17. + v*.7) - .5)); alb *= .93 + .14*v + .05*id; alb += vein*.004; alb *= 1. - .78*j; shine = 1. - j; rough *= .9 + .25*v; }
        else if (vKind == ${M.metal}) { float b = ns(vec2(vT.x*3., vT.y*420.)); alb *= .9 + .2*b; rough = clamp(rough + (b - .5)*.16, .05, 1.); }
        else if (vKind == ${M.concrete}) { float a = fb(vP.xz*1.7 + vP.y*vec2(1.3, 2.1)); alb *= .74 + .5*a; rough *= .85 + .3*a; }
        else if (vKind == ${M.cloth}) { vec2 q = vT*260.; alb *= .82 + .3*(sin(q.x)*sin(q.y)*.5 + .5)*(1. - smoothstep(1., 6., length(cameraPosition - uOrigin - vP))) + .1*fb(vT*7.); }
        float ao = vCol.a; vec3 col = alb*(1. - metal)*vL*ao;
        if (vKind == ${M.lamp}) col = vCol.rgb*vSurf.z*24.;
        else if (uHas > .5) {
          vec3 R = reflect(-V, N), D = normalize(intoRoom(vP, R, uAt)); float nv = max(dot(N, V), 0.); vec3 f0 = mix(vec3(.04), alb, metal), F = f0 + (max(vec3(1. - rough), f0) - f0)*pow(1. - nv, 5.);
          float open = clamp(dot(vL, vec3(.45))*1.6 + .12, 0., 1.);
          col += textureLod(uProbe, D, (1. - (1. - rough)*(1. - rough))*5.).rgb*F*mix(ao*ao, 1., .2)*open*shine;
        }
        if (vP.x > 4. && vP.z < ${(ROOM.z0 - 0.3).toFixed(2)}) col *= uDay;
        gl_FragColor = vec4(col, 1.); ${END} }`,
  });
  return m;
}

/** Polished slabs. The turntable is cut out of the same stone: a thin joint, and brushed rings that catch the light. */
export function floorMaterial(u: Shared, lightmap: THREE.Texture, mirror: { value: THREE.Texture | null }, view: { value: THREE.Matrix4 }): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, uOrigin: { value: new THREE.Vector3() }, uLight: { value: lightmap }, uMirror: mirror, uView: view, uSharp: { value: mirror.value ? 1 : 0 } },
    vertexShader: /* glsl */ `varying vec3 vP; varying vec4 vM; uniform mat4 uView; void main(){ vP = position; vM = uView*modelMatrix*vec4(position, 1.); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `uniform samplerCube uProbe; uniform sampler2D uLight, uMirror; uniform float uHas, uSharp; uniform vec3 uAt, uOrigin; uniform vec4 uCar[3], uSize[3]; varying vec3 vP; varying vec4 vM;
      ${INTO_ROOM}${NOISE}
      void main(){
        vec3 V = normalize(cameraPosition - uOrigin - vP); vec2 p = vP.xz; float away = length(cameraPosition - uOrigin - vP), r = length(p);
        vec2 s = p; float in0 = step(r, ${TABLE.r.toFixed(2)}), w = fwidth(r)*.9;
        if (in0 > .5) { float a = uCar[0].z - 2.47; s = mat2(cos(a), sin(a), -sin(a), cos(a))*p; } // it turns with the vehicle
        vec2 c = vec2(2.4, 1.2), q = s/c + vec2(.5, .5); q.x += .5*mod(floor(q.y), 2.); vec2 f = abs(fract(q) - .5), e = (.5 - f)*c, aa = fwidth(s) + .0006; float id = h1(floor(q));
        float j = 1. - min(smoothstep(.0008, .0016 + aa.x, e.x), smoothstep(.0008, .0016 + aa.y, e.y)); j *= clamp(.0032/(max(aa.x, aa.y)) + .25, 0., 1.);
        float v = fb(s*vec2(1.1, 1.7) + id*23.), vein = 1. - smoothstep(.0, .012, abs(fb(s*vec2(.55, .8) + id*11. + v*.9) - .5));
        vec3 alb = vec3(.017, .017, .018)*(.90 + .2*v + .10*(id - .5)) + vec3(.010)*vein*.22;
        float gap = 1. - smoothstep(.004, .006 + w, abs(r - ${TABLE.r.toFixed(2)})); alb = mix(alb, vec3(.004), max(j*.75, gap));
        float steel = 1. - smoothstep(.010, .012 + w, abs(r - ${(TABLE.r - 0.03).toFixed(2)})); alb = mix(alb, vec3(.32, .29, .25), steel);
        vec3 light = texture2D(uLight, vec2((p.x - ${ROOM.x0.toFixed(2)})/${(ROOM.x1 - ROOM.x0).toFixed(2)}, (p.y - ${ROOM.z0.toFixed(2)})/${(ROOM.z1 - ROOM.z0).toFixed(2)})).rgb;
        // the soft shadow under what stands on show
        float shade = 1.; for (int i = 0; i < 3; i++) { vec4 at = uCar[i], sz = uSize[i]; if (at.w <= 0.) continue; vec2 d = p - at.xy; float cs = cos(at.z), sn = sin(at.z), k = min(sz.x, .8)*.42; d = vec2(cs*d.x - sn*d.y, sn*d.x + cs*d.y); vec2 o = abs(d) - sz.xy + sz.z; float g = length(max(o, 0.)) + min(max(o.x, o.y), 0.) - sz.z;
          shade *= clamp(1. - at.w*(.58*(1. - smoothstep(-k, k*.5, g)) + .36*exp(-max(g + k*.3, 0.)*.9/k)), .02, 1.); }
        light *= shade;
        float n1 = ns(p*2.3), n2 = ns(p*5.7 + 4.); vec3 N = normalize(vec3((n1 - .5)*.004, 1., (n2 - .5)*.004)), R = reflect(-V, N); float nv = max(V.y, 0.), F = .045 + .955*pow(1. - nv, 5.); F *= 1. - .85*max(j, gap);
        vec3 far = textureLod(uProbe, normalize(intoRoom(vec3(vP.x, 0., vP.z), R, uAt)), .55).rgb, img = far;
        if (uSharp > .5) { // what really stands there, softer the further it is above the floor
          vec2 m = vM.xy/vM.w; m += (vec2(n1, n2) - .5)*.0016; float lod = .5; vec3 sum = vec3(0.); float all = 0.;
          for (int i = 0; i < 7; i++) { float t = float(i)/6.; vec2 k = vec2((fract(float(i)*.618) - .5)*.0035, t*t*.030); float wt = 1. - .75*t; sum += textureLod(uMirror, m - vec2(-k.x, k.y - .002), lod + t*2.2).rgb*wt; all += wt; }
          img = sum/all;
        }
        img *= mix(.3, 1., smoothstep(.06, .8, shade)); // little gets in under a car
        vec3 col = alb*light + img*(F*.88 + .10)*uHas; col = mix(col, vec3(.30, .28, .24)*img, steel*.7);
        gl_FragColor = vec4(col, 1.); ${END} }`,
  });
}

/** Clear glass: nearly nothing straight on, a mirror along it. */
export function paneMaterial(u: Shared): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, uOrigin: { value: new THREE.Vector3() } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vP, vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: /* glsl */ `uniform samplerCube uProbe; uniform float uHas; uniform vec3 uAt, uOrigin; varying vec3 vP, vN; ${INTO_ROOM}
      void main(){ vec3 V = normalize(cameraPosition - uOrigin - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; float F = .055 + .945*pow(1. - max(dot(N, V), 0.), 5.); vec3 c = textureLod(uProbe, normalize(intoRoom(vP, reflect(-V, N), uAt)), .4).rgb*uHas;
        float a = clamp(F + .05, 0., 1.); gl_FragColor = vec4((c*F + vec3(.004, .007, .006))/a, a); ${END} }`,
  });
}
/** A flat picture that shines by itself: the street outside, letters, the glow behind them. `mode` 0 the picture's own colours, 1 its red channel as a mask for `tint`. */
export function glowMaterial(map: THREE.Texture | null, tint: THREE.ColorRepresentation, gain: number, mode: 0 | 1, add = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uTint: { value: new THREE.Color(tint) }, uGain: { value: gain } }, transparent: mode === 1, depthWrite: mode === 0, blending: add ? THREE.CustomBlending : THREE.NormalBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide, alphaTest: mode && !add ? 0.3 : 0,
    vertexShader: 'varying vec2 vT; void main(){ vT = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: mode ? `uniform sampler2D uMap; uniform vec3 uTint; uniform float uGain; varying vec2 vT; void main(){ float a = texture2D(uMap, vT).r; gl_FragColor = vec4(uTint*uGain${add ? '*a' : ''}, a); ${END} }`
      : `uniform sampler2D uMap; uniform vec3 uTint; uniform float uGain; varying vec2 vT; void main(){ gl_FragColor = vec4(texture2D(uMap, vT).rgb*uTint*uGain, 1.); ${END} }`,
  });
}
