import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import { NOISE_GLSL } from '../core/noise.ts';
import { LAYERS, TILE, type Bakery } from './bake.ts';

export interface Shared {
  uAlb: { value: THREE.Texture | null };
  uNrm: { value: THREE.Texture | null };
  uTile: { value: THREE.Vector2[] };
  uGrassFar: { value: number };
}
export function makeShared(): Shared {
  return { uAlb: { value: null }, uNrm: { value: null }, uTile: { value: TILE.map(t => new THREE.Vector2(1 / t[0], 1 / t[1])) }, uGrassFar: { value: 40 } };
}
export function bindBakery(s: Shared, b: Bakery) { s.uAlb.value = b.albedo.texture; s.uNrm.value = b.normal.texture; }

/** three's tangent frame from screen derivatives, usable without a normalMap. */
export const FRAME_GLSL = /* glsl */ `
mat3 wFrame(vec3 eye, vec3 N, vec2 uv){
  vec3 q0 = dFdx(eye), q1 = dFdy(eye); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 a = cross(q1, N), b = cross(N, q0); vec3 T = a*s0.x + b*s1.x, B = a*s0.y + b*s1.y;
  float d = max(dot(T,T), dot(B,B)); float k = d == 0. ? 0. : inversesqrt(d); return mat3(T*k, B*k, N); }
`;

const patch = (src: string, find: string, to: string) => {
  if (!src.includes(find)) throw new Error(`shader chunk missing: ${find}`);
  return src.replace(find, to);
};

/** Everything solid: one material over the texture arrays, driven by per-vertex attributes. */
export function builtMaterial(s: Shared): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ shadowSide: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, s);
    sh.vertexShader = patch(sh.vertexShader, '#include <common>', `#include <common>
      attribute vec4 aCol; attribute vec4 aSurf; attribute float aH;
      varying vec4 vCol; varying vec3 vSurf; varying float vH; varying vec2 vBuv; varying vec3 vWp; varying vec3 vWn;
      flat varying int vLayer; flat varying float vWeather;`);
    sh.vertexShader = patch(sh.vertexShader, '#include <project_vertex>', `#include <project_vertex>
      vCol = vec4(aCol.rgb*aCol.rgb, aCol.a); vSurf = aSurf.yzw/255.; vLayer = int(mod(aSurf.x + .5, 32.)); vWeather = floor((aSurf.x + .5)/32.)/7.;
      vH = aH; vBuv = uv; vWp = (modelMatrix*vec4(transformed, 1.)).xyz; vWn = mat3(modelMatrix)*objectNormal;`);
    let f = sh.fragmentShader;
    f = patch(f, '#include <common>', `#include <common>
      uniform highp sampler2DArray uAlb, uNrm; uniform vec2 uTile[${LAYERS}];
      varying vec4 vCol; varying vec3 vSurf; varying float vH; varying vec2 vBuv; varying vec3 vWp; varying vec3 vWn;
      flat varying int vLayer; flat varying float vWeather;
      ${NOISE_GLSL} ${FRAME_GLSL}`);
    f = patch(f, '#include <map_fragment>', `
      vec3 bUv = vec3(vBuv*uTile[vLayer], float(vLayer));
      vec4 tA = texture(uAlb, bUv), tN = texture(uNrm, bUv);
      vec3 alb = tA.rgb*mix(vec3(1.), vCol.rgb, tA.a);
      float n1 = gNoise(vWp.xz*1.7 + vWp.y*vec2(1.1, 1.9)), n2 = gNoise(vWp.zx*7.3 + vWp.y*vec2(5.7, 6.9) + 11.);
      float up = normalize(vWn).y;
      // splash dirt near the ground, then moss on ledges and in damp hollows
      float gr = smoothstep(.62, .0, vH + (n1 - .5)*.35 + (n2 - .5)*.12)*vWeather;
      alb = mix(alb, alb*vec3(.44, .40, .30) + vec3(.010, .009, .004), gr*.72);
      alb *= 1. - vWeather*.30*smoothstep(.45, .85, n1*.65 + n2*.35);
      float mo = smoothstep(.62, .92, n1*.55 + n2*.30 + .26*max(up, 0.) + .34*smoothstep(.40, .0, vH) - .20*tN.a)*smoothstep(.45, 1., vWeather);
      alb = mix(alb, vec3(.070, .092, .020)*(.55 + .9*n2), mo*.72);
      diffuseColor.rgb = alb;`);
    f = patch(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = mix(clamp(tN.b*vSurf.y*2., .05, 1.), .95, mo);');
    f = patch(f, '#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.x*tA.a*(1. - mo);');
    f = patch(f, '#include <normal_fragment_maps>', `
      { mat3 fr = wFrame(-vViewPosition, normal, vBuv); vec3 tn = vec3(tN.xy*2. - 1., 0.); tn.z = sqrt(max(.05, 1. - dot(tn.xy, tn.xy)));
        normal = normalize(fr*tn); }`);
    f = patch(f, '#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb*vec3(1., .56, .22)*(vSurf.z*vSurf.z*9.);');
    f = patch(f, '#include <aomap_fragment>', `
      float bao = vCol.a*mix(.45, 1., tN.a);
      reflectedLight.indirectDiffuse *= bao; reflectedLight.indirectSpecular *= bao*bao; reflectedLight.directDiffuse *= mix(.72, 1., tN.a);`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'world-built';
  return m;
}

/** Leaves and petals as real geometry: vertex colours, wind and light coming through. */
export function plantMaterial(ctx: Ctx): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.62 });
  const u = ctx.uniforms;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: u.uTime, uWind: u.uWind, uSunDir: u.uSunDir, uSunColor: u.uSunColor, uPlayer: u.uPlayer });
    sh.vertexShader = patch(sh.vertexShader, '#include <common>', `#include <common>
      attribute vec4 aCol; attribute float aSway; varying vec4 vCol; uniform float uTime; uniform vec2 uWind;`);
    sh.vertexShader = patch(sh.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>
      vCol = vec4(aCol.rgb*aCol.rgb, aCol.a);
      { vec3 wp = position;
        #ifdef USE_INSTANCING
          wp = (instanceMatrix*vec4(position, 1.)).xyz;
        #endif
        wp = (modelMatrix*vec4(wp, 1.)).xyz; float ph = dot(wp.xz, vec2(.35, .27));
        float g = .55 + .45*sin(uTime*.7 + ph*1.3); float q = sin(uTime*2.3 + ph*4.) + .5*sin(uTime*5.1 + wp.x*7. + wp.z*5.);
        vec2 mv = uWind*(g*.55 + q*.22)*aSway; transformed.xz += mv; transformed.y -= dot(mv, mv)*.6; }`);
    let f = sh.fragmentShader;
    f = patch(f, '#include <common>', '#include <common>\nvarying vec4 vCol; uniform vec3 uSunDir, uSunColor;');
    f = patch(f, '#include <map_fragment>', 'diffuseColor.rgb = vCol.rgb;');
    f = patch(f, '#include <emissivemap_fragment>', `
      { vec3 sv = normalize((viewMatrix*vec4(uSunDir, 0.)).xyz); float bk = max(0., -dot(normal, sv)); float fw = pow(max(0., dot(normalize(vViewPosition), -sv)), 3.);
        totalEmissiveRadiance += vCol.rgb*vec3(1.1, 1.15, .6)*uSunColor*(bk*(.10 + .22*fw))*vCol.a; }`);
    f = patch(f, '#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vCol.a; reflectedLight.indirectSpecular *= vCol.a*.6; reflectedLight.directSpecular *= .5;');
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'world-plant';
  return m;
}

/** Window panes: a clear sheet that mirrors the sky at grazing angles. */
export function glassMaterial(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0x0c1412, roughness: 0.06, transparent: true, depthWrite: false });
  m.onBeforeCompile = sh => {
    sh.vertexShader = patch(sh.vertexShader, '#include <common>', '#include <common>\nvarying vec3 vWp;');
    sh.vertexShader = patch(sh.vertexShader, '#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix*vec4(transformed, 1.)).xyz;');
    let f = patch(sh.fragmentShader, '#include <common>', `#include <common>\nvarying vec3 vWp;\n${NOISE_GLSL}`);
    // old glass: each pane leans a little differently and ripples
    f = patch(f, '#include <normal_fragment_maps>', `
      { vec2 q = vWp.xy + vWp.zz; vec3 wob = vec3(gNoise(q*5.) - .5, gNoise(q*5. + 9.) - .5, 0.)*.05; normal = normalize(normal + wob); }`);
    f = patch(f, '#include <opaque_fragment>', `
      { vec3 V = normalize(vViewPosition); float nv = saturate(dot(normal, V)); float fr = .05 + .95*pow(1. - nv, 5.);
        vec3 R = (vec4(reflect(-V, normal), 0.)*viewMatrix).xyz;
        #ifndef USE_ENVMAP
          outgoingLight += mix(vec3(.10, .13, .08), mix(vec3(.62, .70, .74), vec3(.25, .42, .70), saturate(R.y*1.6)), smoothstep(-.02, .10, R.y + .05*gNoise(vWp.xy*3.)))*fr;
        #endif
        diffuseColor.a = saturate(.20 + fr); outgoingLight /= max(diffuseColor.a, .2); }
      #include <opaque_fragment>`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'world-glass';
  return m;
}
