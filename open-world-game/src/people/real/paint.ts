/** Skin, hair and cloth from small pictures: the cloth is kept as light and shade and gets its colour here, skin and hair are tinted from one middle tone. */
import * as THREE from 'three';
import { NOISE_FAST, NOISE_UNIFORMS } from '../../core/noise.ts';
import { PRINT, STREET_GLSL } from '../street.ts';

export interface Dye { /** skin, hair, top, bottom, shoes: linear factors on the picture */ dye: { value: THREE.Color[] }; /** closed lids, open mouth, smile; with something on the head: height of the eyes, below which hair hangs freely, else 0 */ face: { value: THREE.Vector4 }; /** how far out the sleeves reach in the rest pose, m; 0 short */ sleeve: { value: number }; /** on the chest: 1 a yellow star, 2 a row of buttons, 3 the red scarf of school children in the second colour, from 4 a drawing (street.ts) */ star: { value: number }; /** trousers: cloth on bare legs down to this height; below the second one, as a negative number, no cloth; m in the rest pose */ legs: { value: THREE.Vector2 }; /** 1: other feet are worn, so these end at the ankle */ foot: { value: number }; /** girth -1..1, print of the cloth 1..5 on the top, on the bottom, spare */ cut: { value: THREE.Vector4 }; ink: { value: THREE.Color }; /** width of jaw and cheeks, length of nose and chin, -1..1 */ face2: { value: THREE.Vector4 } }
export const newDye = (): Dye => ({ dye: { value: Array.from({ length: 5 }, () => new THREE.Color()) }, face: { value: new THREE.Vector4() }, sleeve: { value: 0 }, star: { value: 0 }, legs: { value: new THREE.Vector2(9, 0) }, foot: { value: 0 }, cut: { value: new THREE.Vector4() }, ink: { value: new THREE.Color() }, face2: { value: new THREE.Vector4() } });
/** middle tones the pictures were painted to */ const SKIN = new THREE.Color(203 / 255, 156 / 255, 122 / 255).convertSRGBToLinear(), HAIR = new THREE.Color(0x2a211c), HALF = 0.2140;
const mixIn = (c: THREE.Color, want: number, by: THREE.Color) => { c.set(want); c.r /= by.r; c.g /= by.g; c.b /= by.b; };
export function dress(d: Dye, skin: number, hair: number, top: number, bottom: number, shoe: number) { const v = d.dye.value; mixIn(v[0], skin, SKIN); mixIn(v[1], hair, HAIR); v[2].set(top).multiplyScalar(1 / HALF); v[3].set(bottom).multiplyScalar(1 / HALF); v[4].set(shoe).multiplyScalar(1 / HALF); }
/** `head`: with hair cards, eyes and a moving face. `rich`: folds from a second picture. */
export function paint(d: Dye, map: THREE.Texture, normal: THREE.Texture | null, head: boolean, eye: { value: THREE.Vector2 }): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ map, normalMap: normal, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, alphaTest: head ? 0.42 : 0 }); if (normal) m.normalScale.set(head ? 0.7 : 0.95, head ? 0.7 : 0.95); if (head) m.defines = { ...m.defines, HEAD: 1 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, NOISE_UNIFORMS); sh.uniforms.uDye = d.dye; sh.uniforms.uFace = d.face; sh.uniforms.uSleeve = d.sleeve; sh.uniforms.uStar = d.star; sh.uniforms.uLegs = d.legs; sh.uniforms.uCut = d.cut; sh.uniforms.uFoot = d.foot; sh.uniforms.uInk = d.ink; sh.uniforms.uFace2 = d.face2; sh.uniforms.uEye = eye; sh.uniforms.uPrint = PRINT; const sw = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('shader chunk missing: ' + a); return s.replace(a, b); };
    let v = sw(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec4 aSurf; attribute vec4 aBlink, aOpen, aSmile; uniform vec4 uFace, uCut, uFace2; uniform vec2 uLegs, uEye; uniform float uSleeve; flat varying int vZ; varying vec3 vP;');
    sh.vertexShader = sw(v, '#include <begin_vertex>', '#include <begin_vertex>\nvZ = int(aSurf.x + .5); vP = position;\n#ifndef HEAD\nif (vZ == 1) transformed += normal*.008*smoothstep(uSleeve + .012, uSleeve - .004, abs(position.x));\nfloat ax = abs(position.x);\nif (vZ == 1 && ax < .26 && position.y < .8 && position.y > uLegs.x) transformed += normal*mix(.024, .036, smoothstep(.12, .42, position.y));\ntransformed += normal*uCut.x*(uCut.x > 0. ? .030 : .012)*smoothstep(.70, 1.0, position.y)*smoothstep(1.42, 1.22, position.y)*smoothstep(.24, .17, ax);\n#endif\n#ifdef HEAD\ntransformed += .024*(aBlink.xyz*uFace.x + aOpen.xyz*uFace.y + aSmile.xyz*uFace.z);\n{ float dy = position.y - uEye.x, dz = uEye.y - position.z, low = smoothstep(.0, -.075, dy)*smoothstep(-.17, -.10, dy), mid = exp(-pow((dy + .035)/.03, 2.)), nose = exp(-pow((dy + .032)/.022, 2.) - pow(position.x/.014, 2.))*smoothstep(-.02, .02, dz); transformed.x *= 1. + uFace2.x*.075*low + uFace2.y*.045*mid; transformed.z -= nose*uFace2.z*.0035; transformed.y -= uFace2.w*.006*low; }\nif (uFace.w > 0.) { float t = smoothstep(.0, .035, position.y - uFace.w - .012); transformed.xz = mix(transformed.xz, vec2(0., .0) + (transformed.xz - vec2(0., .0))*.90, t); transformed.y -= .30*max(0., position.y - uFace.w - .075); }\n#endif');
    let f = sw(sh.fragmentShader, '#include <common>', `#include <common>\nuniform vec3 uDye[5]; uniform vec4 uFace; uniform float uSleeve, uStar, uFoot; uniform vec2 uLegs; uniform vec4 uCut; uniform vec3 uInk; uniform sampler2D uPrint; flat varying int vZ; varying vec3 vP;\n${NOISE_FAST}
      /** printed cloth: 1 small blossoms, 2 dots, 3 leaves, 4 stripes, 5 large blossoms */
      float gPrint(vec2 u, float k) { if (k > 3.5 && k < 4.5) { float s = abs(fract(u.x*26.) - .5); return smoothstep(.40, .44, s); } float n = k > 4.5 ? 11. : k > 1.5 && k < 2.5 ? 30. : 19.; vec2 p = u*n; p.x += .5*mod(floor(p.y), 2.); vec2 c = floor(p), q = fract(p) - .5; float h = fract(sin(dot(c, vec2(12.99, 78.23)))*43758.5), a = atan(q.y, q.x) + h*6.28, r = length(q), w = fwidth(p.y)*.7 + .01; q += (h - .5)*.2; if (k > 1.5 && k < 2.5) return smoothstep(.17 + w, .17 - w, r); if (k > 2.5 && k < 3.5) { float t = h*6.28; vec2 l = vec2(q.x*cos(t) + q.y*sin(t), q.y*cos(t) - q.x*sin(t)); return smoothstep(.36 + w, .36 - w, length(l*vec2(1., 2.6))); } return smoothstep(w, -w, r - .26 - .11*cos(a*5.))*(.55 + .45*smoothstep(.08, .12, r)); }`);
    f = sw(f, '#include <map_fragment>', `#include <map_fragment>
      if (vZ > 8 && uFace.w > 0. && vP.y > uFace.w + .02) discard;
      if (vZ > 9) { float a0 = dot(texture2D(map, vMapUv).rgb, vec3(.3, .59, .11)), a1 = dot(texture2D(map, vMapUv, 4.).rgb, vec3(.3, .59, .11)); if (a0 < a1*(vZ == 10 ? 1.02 : 1.35) + .0008) discard; }
      float pR = .86, pS = 0.; { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)), big = gNoise(vec2(vP.x + vP.z*.6, vP.y)*9. + 3.);
      if (vZ == 0) { pS = smoothstep(.025, .11, l); c = mix(c*min(1., .02/max(l, .001))*uDye[1], c*uDye[0], pS); pR = mix(.60, .54, pS); }
      else if (vZ == 1 && abs(vP.x) < uSleeve) { c = uDye[2]*.214*(.55 + 1.1*l)*mix(.95, 1.05, big)*(1. - .35*smoothstep(uSleeve - .012, uSleeve, abs(vP.x))); }
      else if (vZ == 3 && vP.y < -uLegs.y) discard;
      else if (vZ == 1 && vP.y > uLegs.x && vP.y < .8 && abs(vP.x) < .26) { c = uDye[3]*.214*(.6 + .9*l); }
      else if (vZ == 1) { c *= uDye[0]; pS = 1.; pR = .58; }
      else if (vZ == 2 || vZ == 3) { float k = vZ == 2 ? uCut.y : uCut.z; vec3 q = uDye[vZ]; if (k > .5) q = mix(q, uInk, .85*gPrint(vMapUv, k)); c *= q*mix(.95, 1.05, big);
        ${STREET_GLSL}
        if (uStar > 2.5 && uStar < 3.5 && vZ == 2) { float ax = abs(vP.x), e, sh = 1.; if (vP.z < 0.) { vec2 a = vec2(ax, vP.y) - vec2(0., 1.375), d = vec2(.082, .125); float t = clamp(dot(a, d)/dot(d, d), 0., 1.); e = length(a - d*t) - mix(.013, .021, t); vec2 b = vec2(ax - .016 - (1.37 - vP.y)*.26, vP.y); float w = .009 + (1.37 - vP.y)*.13; e = min(e, max(abs(b.x) - w, max(vP.y - 1.375, 1.235 + ax*.35 - vP.y))); float k = length((vec2(vP.x, vP.y) - vec2(0., 1.372))*vec2(1., .85)) - .017; sh = mix(.72, 1., smoothstep(.0, .006, abs(k))); e = min(e, k); } else e = ax - (vP.y - 1.31)*.75; c = mix(c, uInk*(l/.214)*sh, smoothstep(.0015, -.0015, e)); }
        if (uStar > 1.5 && uStar < 2.5 && vZ == 2 && vP.z < 0. && vP.y < 1.40) { float x = vP.x - .004, y = fract((vP.y - .86)/.085) - .5; c *= 1. - .30*smoothstep(.0022, .0008, abs(x + .013)); c = mix(c, vec3(.45, .43, .38), smoothstep(.0062, .0048, length(vec2(x, y*.085)))*.8); }
        if (uStar > 0. && uStar < 1.5 && vZ == 2 && vP.z < 0.) { vec2 q = vP.xy - vec2(0., 1.255); float a = mod(atan(q.x, q.y) + .6283, 1.2566) - .6283, r = length(q), e = r*(cos(abs(a)) + sin(abs(a))*3.078) - .064; c = mix(c, vec3(.93, .62, .03)*(l/.214), smoothstep(.0015, -.0015, e)); } }
      else if (vZ == 4 && uFoot > 0.) { if (vP.y < .095) discard; c = uDye[0]*vec3(.597, .332, .195); pS = 1.; pR = .58; }
      else if (vZ == 4) { c *= uDye[4]; pR = .7; }
      else if (vZ == 6) { pR = .16; } else if (vZ == 7) { pR = .5; c *= .35 + .65*smoothstep(.02, .3, uFace.y); }
      else if (vZ > 8) { c *= uDye[1]; pR = .62; }
      diffuseColor.rgb = c; }`);
    f = sw(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = pR;');
    sh.fragmentShader = sw(f, '#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      if (pS > .01) { float nl = dot(normal, directLight.direction); reflectedLight.directDiffuse += pS*directLight.color*diffuseColor.rgb*RECIPROCAL_PI*vec3(.095, .042, .022)*smoothstep(-.10, .25, nl)*(1. - smoothstep(.2, .8, nl)); }
      #endif`);
  };
  m.customProgramCacheKey = () => 'real' + (head ? 1 : 0); return m;
}
