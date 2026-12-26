/** Skin, hair and cloth from small pictures: the cloth is kept as light and shade and gets its colour here, skin and hair are tinted from one middle tone. */
import * as THREE from 'three';
import { NOISE_FAST, NOISE_UNIFORMS } from '../../core/noise.ts';

export interface Dye { /** skin, hair, top, bottom, shoes: linear factors on the picture */ dye: { value: THREE.Color[] }; /** closed lids, open mouth, smile; with something on the head: height of the eyes, below which hair hangs freely, else 0 */ face: { value: THREE.Vector4 }; /** how far out the sleeves reach in the rest pose, m; 0 short */ sleeve: { value: number }; /** a yellow star on the chest */ star: { value: number } }
/** middle tones the pictures were painted to */ const SKIN = new THREE.Color(203 / 255, 156 / 255, 122 / 255).convertSRGBToLinear(), HAIR = new THREE.Color(0x2a211c), HALF = 0.2140;
const mixIn = (c: THREE.Color, want: number, by: THREE.Color) => { c.set(want); c.r /= by.r; c.g /= by.g; c.b /= by.b; };
export function dress(d: Dye, skin: number, hair: number, top: number, bottom: number, shoe: number) { const v = d.dye.value; mixIn(v[0], skin, SKIN); mixIn(v[1], hair, HAIR); v[2].set(top).multiplyScalar(1 / HALF); v[3].set(bottom).multiplyScalar(1 / HALF); v[4].set(shoe).multiplyScalar(1 / HALF); }
/** `head`: with hair cards, eyes and a moving face. `rich`: folds from a second picture. */
export function paint(d: Dye, map: THREE.Texture, normal: THREE.Texture | null, head: boolean): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ map, normalMap: normal, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, alphaTest: head ? 0.42 : 0 }); if (normal) m.normalScale.set(head ? 0.7 : 0.95, head ? 0.7 : 0.95); if (head) m.defines = { ...m.defines, HEAD: 1 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, NOISE_UNIFORMS); sh.uniforms.uDye = d.dye; sh.uniforms.uFace = d.face; sh.uniforms.uSleeve = d.sleeve; sh.uniforms.uStar = d.star; const sw = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('shader chunk missing: ' + a); return s.replace(a, b); };
    let v = sw(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec4 aSurf; attribute vec4 aBlink, aOpen, aSmile; uniform vec4 uFace; uniform float uSleeve; flat varying int vZ; varying vec3 vP;');
    sh.vertexShader = sw(v, '#include <begin_vertex>', '#include <begin_vertex>\nvZ = int(aSurf.x + .5); vP = position;\n#ifndef HEAD\nif (vZ == 1) transformed += normal*.008*smoothstep(uSleeve + .012, uSleeve - .004, abs(position.x));\n#endif\n#ifdef HEAD\ntransformed += .024*(aBlink.xyz*uFace.x + aOpen.xyz*uFace.y + aSmile.xyz*uFace.z);\nif (uFace.w > 0.) { float t = smoothstep(.0, .035, position.y - uFace.w - .012); transformed.xz = mix(transformed.xz, vec2(0., .0) + (transformed.xz - vec2(0., .0))*.90, t); transformed.y -= .30*max(0., position.y - uFace.w - .075); }\n#endif');
    let f = sw(sh.fragmentShader, '#include <common>', `#include <common>\nuniform vec3 uDye[5]; uniform vec4 uFace; uniform float uSleeve, uStar; flat varying int vZ; varying vec3 vP;\n${NOISE_FAST}`);
    f = sw(f, '#include <map_fragment>', `#include <map_fragment>
      if (vZ > 8 && uFace.w > 0. && vP.y > uFace.w + .02) discard;
      if (vZ > 9) { float a0 = dot(texture2D(map, vMapUv).rgb, vec3(.3, .59, .11)), a1 = dot(texture2D(map, vMapUv, 4.).rgb, vec3(.3, .59, .11)); if (a0 < a1*(vZ == 10 ? 1.02 : 1.35) + .0008) discard; }
      float pR = .86, pS = 0.; { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)), big = gNoise(vec2(vP.x + vP.z*.6, vP.y)*9. + 3.);
      if (vZ == 0) { pS = smoothstep(.025, .11, l); c *= mix(uDye[1], uDye[0], pS); pR = mix(.60, .54, pS); }
      else if (vZ == 1 && abs(vP.x) < uSleeve) { c = uDye[2]*.214*(.55 + 1.1*l)*mix(.95, 1.05, big)*(1. - .35*smoothstep(uSleeve - .012, uSleeve, abs(vP.x))); }
      else if (vZ == 1) { c *= uDye[0]; pS = 1.; pR = .58; }
      else if (vZ == 2 || vZ == 3) { c *= uDye[vZ]*mix(.95, 1.05, big);
        if (uStar > 0. && vZ == 2 && vP.z > 0.) { vec2 q = vP.xy - vec2(0., 1.255); float a = mod(atan(q.x, q.y) + .6283, 1.2566) - .6283, r = length(q), e = r*(cos(abs(a)) + sin(abs(a))*3.078) - .064; c = mix(c, vec3(.93, .62, .03)*(l/.214), smoothstep(.0015, -.0015, e)); } }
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
