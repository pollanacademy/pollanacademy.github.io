import { PART_FN } from '../env/clear.ts';
import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import { NOISE_FAST, NOISE_UNIFORMS } from '../core/noise.ts';
import { INDOORS } from '../core/town.ts';
import { uNight } from '../env/air.ts';
import { L, LAYERS, TILE, type Bakery } from './bake.ts';

export interface Shared {
  uAlb: { value: THREE.Texture | null };
  uNrm: { value: THREE.Texture | null };
  uTile: { value: THREE.Vector2[] };
  uGrassFar: { value: number };
  /** 1 = streets and walls of the town show their age (medium and high) */
  uWear: { value: number };
}
export function makeShared(): Shared {
  return { uAlb: { value: null }, uNrm: { value: null }, uTile: { value: TILE.map(t => new THREE.Vector2(1 / t[0], 1 / t[1])) }, uGrassFar: { value: 40 }, uWear: { value: 0 } };
}
export function bindBakery(s: Shared, b: Bakery) { s.uAlb.value = b.albedo.texture; s.uNrm.value = b.normal.texture; }

/** three's tangent frame from screen derivatives, usable without a normalMap. */
export const FRAME_GLSL = /* glsl */ `
mat3 wFrame(vec3 eye, vec3 N, vec2 uv){
  vec3 q0 = dFdx(eye), q1 = dFdy(eye); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 a = cross(q1, N), b = cross(N, q0); vec3 T = a*s0.x + b*s1.x, B = a*s0.y + b*s1.y;
  float d = max(dot(T,T), dot(B,B)); float k = d == 0. ? 0. : inversesqrt(d); return mat3(T*k, B*k, N); }
`;

/** What years of sea air, feet and wheels do to the town: laid over the repeating textures in world space. */
const WEAR_GLSL = /* glsl */ `
void townGround(int la, vec2 p, float cav, inout vec3 alb, inout float wet){
  float a = gFbm(p*.23)*1.067, b = gFbm(p*.9 + 20.)*1.067, c = gNoise(p*3.7 + 5.), ax = abs(p.x); vec3 dust = vec3(.36, .285, .185);
  if (la == ${L.asphalt}) {
    float rd = min(min(abs(p.y + 72.), abs(p.y + 133.)), abs(ax - 66.)); if (p.y > -68.8) rd = ax*1.14;
    alb = mix(alb, vec3(dot(alb, vec3(.3, .6, .1))), .6)*mix(1.22, 1.95, a)*mix(.90, 1.14, b); // bleached by the sun
    float lane = abs(rd - 1.6); alb *= 1. + .20*smoothstep(.42, .08, abs(lane - .76))*(.5 + b); alb *= 1. - .26*smoothstep(.46, .0, lane)*smoothstep(.3, .7, b);
    vec2 g = vec2(9.3, 5.7), i = floor(p/g), q = p - (i + .5)*g; float h = gHash(i + 3.), h2 = gHash(i + 47.), h3 = gHash(i + 91.);
    if (h > .52) { q -= (vec2(h2, h3) - .5)*vec2(4., 2.4); vec2 e = abs(q) - vec2(.6 + 2.*h3, .45 + 1.1*h2); float d = max(e.x, e.y) + (c - .5)*.06; float ins = smoothstep(.02, -.02, d); alb = mix(alb, vec3(dot(alb, vec3(.33)))*mix(.52, .74, h2)*(.9 + .2*c), ins*.85); alb *= 1. - .62*smoothstep(.05, .015, abs(d)); }
    float k1 = abs(gNoise(p*.42 + 9.) - .5), k2 = abs(gNoise(p*1.1 + 33.) - .5); alb *= 1. - .55*smoothstep(.013, .005, k1)*smoothstep(.45, .6, a) - .4*smoothstep(.02, .006, k2)*smoothstep(.52, .66, b);
    float gut = smoothstep(2.35, 3.15, rd); alb = mix(alb, dust*(.55 + .5*c), gut*.30*smoothstep(.25, .75, b + .25*gut));
    float oil = smoothstep(.76, .86, gNoise(p*1.9 + 71.))*smoothstep(1.1, .3, lane); alb *= 1. - .5*oil;
    wet = smoothstep(.80, .85, gNoise(p*.47 + 60.)*.62 + gNoise(p*1.05 + 8.)*.32 + .07*gut + .05*c);
  } else {
    bool gran = la == ${L.granite}, tile = la == ${L.relief}, conc = la == ${L.concrete}; float use = gran ? .42 : tile ? .62 : 1., stall = smoothstep(23., 26., p.x)*smoothstep(-95.6, -94.8, p.y)*smoothstep(-79., -80.5, p.y); // the market is hosed down
    alb *= mix(1. - .20*use, 1. + .16*use, a)*mix(1. - .11*use, 1. + .10*use, b); alb = mix(alb, alb*mix(vec3(1.05, .99, .92), vec3(.93, .99, 1.04), gNoise(p*.4 + 3.)), .75);
    float stain = smoothstep(.54, .74, gFbm(p*.55 + 43.)*1.067); alb *= 1. - .24*use*stain;
    float joint = smoothstep(.86, .42, cav), mo = smoothstep(.44, .72, b*.55 + a*.45 + .10*(c - .5));
    if (gran || tile || conc) alb *= 1. - .25*joint*mo; else { alb = mix(alb, mix(vec3(.050, .078, .018), vec3(.10, .115, .032), c), joint*mo*.7); alb = mix(alb, vec3(.085, .10, .035)*(.7 + .6*c), .26*smoothstep(.62, .80, b)*smoothstep(.42, .62, gNoise(p*9.))); }
    vec2 i = floor(p*1.3), q = fract(p*1.3) - .5 - (vec2(gHash(i), gHash(i + 9.)) - .5)*.8; float s = gHash(i + 31.); alb *= 1. - .34*use*step(.76, s)*smoothstep(.030, .018, length(q)*(.8 + .5*c));
    alb = mix(alb, dust*1.35, .22*smoothstep(-128., -141., p.y)*smoothstep(.42, .7, b));
    wet = max(max((conc ? .7 : .45)*smoothstep(.67, .72, gFbm(p*.5 + 90.)*1.067 + .05*joint), stall*.85*smoothstep(.40, .58, gFbm(p*vec2(.45, .8) + 17.)*1.067 + .06*joint)), .8*smoothstep(4.6, 3.0, length(p + vec2(0., 91.5)) + 2.2*(gNoise(p*1.3) - .3)));
  }
  alb *= 1. - .48*smoothstep(.0, .5, wet);
}
void townWall(vec3 p, vec3 n, float vh, inout vec3 alb){
  vec2 q = vec2(dot(p.xz, vec2(-n.z, n.x)), p.y); float a = gFbm(q*.38 + 11.)*1.067, b = gFbm(q*1.5 + 31.)*1.067, c = gNoise(q*8.), id = gNoise(p.xz*.13 + 5.);
  float l = dot(alb, vec3(.3, .6, .1)); vec3 pale = mix(alb, vec3(l), .22)*1.22 + .025; alb = mix(alb*mix(vec3(1.), vec3(.95, .86, .80), smoothstep(.5, .8, b)*.6), pale, smoothstep(.30, .74, a)*.72);
  // rain runs down from sills, ledges and eaves
  float st = smoothstep(.50, .84, gNoise(vec2(q.x*4.6, q.y*.42 + 3.))*.62 + gNoise(vec2(q.x*13., q.y*.6))*.38); alb = mix(alb, alb*vec3(.60, .58, .54), st*(.28 + .42*smoothstep(.35, .7, a)));
  // lime and brick where the plaster has come away
  float pe = b*.62 + gNoise(q*4.1 + 9.)*.16 + .20*smoothstep(1.9, .1, vh) + .16*(id - .5); float m = smoothstep(.655, .672, pe), m2 = smoothstep(.735, .75, pe); vec3 lime = vec3(.50, .44, .34)*(.78 + .4*c); vec2 br = vec2(q.x*4.4 + .5*mod(floor(q.y*13.), 2.), q.y*13.), bf = fract(br); float mort = max(step(bf.x, .07), step(bf.y, .16));
  vec3 brick = mix(vec3(.34, .115, .055)*(.65 + .7*gHash(floor(br))), vec3(.42, .36, .28), mort); alb = mix(alb, mix(lime, brick, m2), m); alb *= 1. - .40*smoothstep(.62, .655, pe)*(1. - m);
  alb = mix(alb, alb*vec3(.50, .52, .40) + vec3(.004, .010, .002), .75*smoothstep(1.1, .0, vh + (b - .5)*1.3));
}
/** The blank side of a tube house: flat render in the lifts it was put on in, streaked by rain from the edge of the roof, damp at the foot. q along the wall and up, top = height of that edge. */
void cement(vec2 q, float h, float top, float id, float brick, inout vec3 alb){
  float broad = gNoise(q*vec2(.31, .22) + id*37.), wob = gNoise(vec2(q.x*.8, h*.5) + 5.), lift = (h - 3.6)/1.6 + .05*wob, at = fract(lift), d = max(0., top - h);
  alb *= mix(vec3(.93, .95, .98), vec3(1.06, 1.03, .98), id)*(.93 + .14*broad)*(.965 + .07*gHash(vec2(floor(lift), floor(id*91.))));
  float seam = smoothstep(.035, .0, min(at, 1. - at)); alb *= 1. - seam*(.05 + .09*wob);
  float slab = smoothstep(.15, .13, abs(mod(h - 3.6 + 1.6, 3.2) - 1.6)); alb = mix(alb, vec3(.40, .385, .35)*(.9 + .2*broad), brick*slab*.9);
  float run = gNoise(vec2(q.x*1.9 + id*19., h*.07)), fine = gNoise(vec2(q.x*8.5, h*.16 + id*7.)), len = .8 + 6.*run*run; float st = smoothstep(.34, .78, run*.55 + fine*.45)*smoothstep(len, 0., d); alb *= mix(vec3(1.), vec3(.50, .49, .47), st*.8);
  alb *= 1. - .16*smoothstep(.62, .82, fine*.7 + .3*gNoise(vec2(q.x*3., h*.3 + 9.)));
  float damp = smoothstep(1.5, .1, h + (gNoise(vec2(q.x*1.4, id*50.)) - .5)*1.5 + (gNoise(q*5.) - .5)*.3); alb = mix(alb, alb*vec3(.55, .54, .47), damp*.8);
}`;

const patch = (src: string, find: string, to: string) => {
  if (!src.includes(find)) throw new Error(`shader chunk missing: ${find}`);
  return src.replace(find, to);
};

/** Everything solid: one material over the texture arrays, driven by per-vertex attributes. */
export function builtMaterial(s: Shared): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ shadowSide: THREE.DoubleSide }); m.defines = { ...m.defines, FACING: 1 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, s, NOISE_UNIFORMS, { uNight });
    sh.vertexShader = patch(sh.vertexShader, '#include <common>', `#include <common>
      attribute vec4 aCol; attribute vec4 aSurf; attribute float aH;
      varying vec4 vCol; varying vec3 vSurf; varying float vH; varying vec2 vBuv; varying vec3 vWp; varying vec3 vWn;
      flat varying int vLayer; flat varying float vWeather, vId;`);
    sh.vertexShader = patch(sh.vertexShader, '#include <project_vertex>', `#include <project_vertex>
      vCol = vec4(aCol.rgb*aCol.rgb, aCol.a); vSurf = aSurf.yzw/255.; vLayer = int(mod(aSurf.x + .5, 32.)); vWeather = floor((aSurf.x + .5)/32.)/7.;
      vH = aH; vBuv = uv; vId = .5; vec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;
      #ifdef USE_BATCHING
        wq = batchingMatrix*wq; wn = mat3(batchingMatrix)*wn; vId = fract(sin(dot(floor(batchingMatrix[3].xz*2.), vec2(12.99, 78.23)))*437.58);
      #endif
      vWp = (modelMatrix*wq).xyz; vWn = mat3(modelMatrix)*wn;`);
    let f = sh.fragmentShader;
    f = patch(f, '#include <common>', `#include <common>
      uniform highp sampler2DArray uAlb, uNrm; uniform vec2 uTile[${LAYERS}];
      varying vec4 vCol; varying vec3 vSurf; varying float vH; varying vec2 vBuv; varying vec3 vWp; varying vec3 vWn;
      flat varying int vLayer; flat varying float vWeather, vId; uniform float uWear, uNight;
      ${NOISE_FAST} ${FRAME_GLSL} ${WEAR_GLSL}`);
    f = patch(f, '#include <map_fragment>', `
      vec3 bUv = vec3(vBuv*uTile[vLayer], float(vLayer));
      vec4 tA = texture(uAlb, bUv), tN = texture(uNrm, bUv);
      vec3 alb = tA.rgb*mix(vec3(1.), vCol.rgb, tA.a);
      float n1 = gNoise(vWp.xz*1.7 + vWp.y*vec2(1.1, 1.9)), n2 = gNoise(vWp.zx*7.3 + vWp.y*vec2(5.7, 6.9) + 11.);
      float up = normalize(vWn).y, wea = vWeather;
      float wet = 0.; bool wall = (vLayer == ${L.plaster} || vLayer == ${L.brick}) && abs(up) < .35, blank = wall && wea > .9 && vSurf.z > .01;
      if (wall) { vec3 wn = normalize(vWn); vec2 q = vec2(dot(vWp.xz, vec2(-wn.z, wn.x)), vWp.y); // straight along and up: the slanted grid of the general case shows as veins on a big wall
        if (blank) { cement(q, vH, vSurf.z*25.5, vId, vLayer == ${L.brick} ? 1. : 0., alb); wea = .3; } n1 = gNoise(q*vec2(1.7, 1.5) + 3.); n2 = gNoise(q*vec2(7.3, 6.1) + 11.); }
      if (blank) {} else if (uWear > .5 && vWp.z < -56.) {
        if (up > .9 && vWp.y < .3 && vWp.y > -.1 && (vLayer == ${L.asphalt} || vLayer == ${L.flags} || vLayer == ${L.setts} || vLayer == ${L.deco} || vLayer >= ${L.granite})) townGround(vLayer, vWp.xz, tN.a, alb, wet);
        else if (vLayer == ${L.paint} && up > .9 && vWp.y < .05) { // flakes: turned and bent so the noise grid never shows, down to grain finer than the stones
          mat2 tw = mat2(.82, .57, -.57, .82); vec2 q = tw*vWp.xz; q += (vec2(gNoise(q*11.), gNoise(q*11. + 7.)) - .5)*.13; float near = smoothstep(16., 4., length(vViewPosition));
          float pf = gNoise(q*4.3)*.40 + gNoise(tw*q*11.)*.26 + gNoise(tw*tw*q*29.)*.20 + mix(.5, gNoise(tw*q*83.), near)*.14 + .16*(gNoise(vWp.xz*.7) - .5);
          alb = mix(alb*.86, vec3(.10, .095, .085), smoothstep(.60, .67, pf)*.80); }
        else if (vLayer == ${L.plaster} && abs(up) < .35 && vWeather > .5) townWall(vWp, normalize(vWn), vH, alb);
      }
      // splash dirt near the ground, then moss on ledges and in damp hollows
      float gr = smoothstep(.62, .0, vH + (n1 - .5)*.35 + (n2 - .5)*.12)*wea;
      alb = mix(alb, alb*vec3(.44, .40, .30) + vec3(.010, .009, .004), gr*.72);
      alb *= 1. - wea*.30*smoothstep(.45, .85, n1*.65 + n2*.35);
      float mo = smoothstep(.62, .92, n1*.55 + n2*.30 + .26*max(up, 0.) + .34*smoothstep(.40, .0, vH) - .20*tN.a)*smoothstep(.45, 1., wea);
      alb = mix(alb, vec3(.070, .092, .020)*(.55 + .9*n2), mo*.72);
      diffuseColor.rgb = alb;`);
    f = patch(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = mix(clamp(tN.b*vSurf.y*2., .05, 1.), .95, mo); roughnessFactor = mix(roughnessFactor, .06, wet*wet);');
    f = patch(f, '#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.x*tA.a*(1. - mo);');
    f = patch(f, '#include <normal_fragment_maps>', `
      { mat3 fr = wFrame(-vViewPosition, normal, vBuv); vec3 tn = vec3(tN.xy*2. - 1., 0.); tn.z = sqrt(max(.05, 1. - dot(tn.xy, tn.xy)));
        normal = normalize(mix(fr*tn, normal, wet*.92)); }`);
    f = patch(f, '#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb*vec3(1., .56, .22)*(blank ? 0. : vSurf.z*vSurf.z*9.*(1. + uNight*2.4*smoothstep(.16, .5, vSurf.z)));\n' + `
      // after dark somebody is at home behind some of the windows: the box behind the panes and its curtains, which glow a little by day
      if (uNight > 0. && vLayer == ${L.plain} && vSurf.z > .02 && vSurf.z < .13 && vWp.x < ${INDOORS}.) { float home = smoothstep(.28, .42, gNoise(vWp.xz*.23 + floor(vWp.y/3.4)*vec2(3.7, 5.1))); totalEmissiveRadiance += (vec3(.21) + diffuseColor.rgb*.60)*mix(vec3(1., .56, .22), vec3(1., .78, .50), gNoise(vWp.zx*.31 + 4.))*home*uNight; }`);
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
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.62 }); m.defines = { ...m.defines, ONE_LOOK: 1 };
  const u = ctx.uniforms;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: u.uTime, uWind: u.uWind, uSunDir: u.uSunDir, uSunColor: u.uSunColor, uPlayer: u.uPlayer });
    sh.vertexShader = patch(sh.vertexShader, '#include <common>', `#include <common>
      attribute vec4 aCol; attribute float aSway; varying vec4 vCol; vec3 aside; uniform vec3 uPlayer; uniform float uTime; uniform vec2 uWind;
      ${PART_FN}`);
    sh.vertexShader = patch(sh.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>
      vCol = vec4(aCol.rgb*aCol.rgb, aCol.a);
      { vec3 wp = position;
        #ifdef USE_INSTANCING
          wp = (instanceMatrix*vec4(position, 1.)).xyz;
        #endif
        #ifdef USE_BATCHING
          wp = (batchingMatrix*vec4(position, 1.)).xyz;
        #endif
        wp = (modelMatrix*vec4(wp, 1.)).xyz; aside = partOf(wp, uPlayer); float ph = dot(wp.xz, vec2(.35, .27));
        float g = .55 + .45*sin(uTime*.7 + ph*1.3); float q = sin(uTime*2.3 + ph*4.) + .5*sin(uTime*5.1 + wp.x*7. + wp.z*5.);
        vec2 mv = uWind*(g*.55 + q*.22)*aSway; transformed.xz += mv; transformed.y -= dot(mv, mv)*.6; }`);
    sh.vertexShader = patch(sh.vertexShader, '#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz += mat3(viewMatrix)*aside; gl_Position = projectionMatrix*mvPosition;');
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
    Object.assign(sh.uniforms, NOISE_UNIFORMS, { uNight });
    sh.vertexShader = patch(sh.vertexShader, '#include <common>', '#include <common>\nvarying vec3 vWp;');
    sh.vertexShader = patch(sh.vertexShader, '#include <project_vertex>', '#include <project_vertex>\nvec4 wq = vec4(transformed, 1.);\n#ifdef USE_BATCHING\nwq = batchingMatrix*wq;\n#endif\nvWp = (modelMatrix*wq).xyz;');
    let f = patch(sh.fragmentShader, '#include <common>', `#include <common>\nvarying vec3 vWp; uniform float uNight;\n${NOISE_FAST}`);
    // old glass: each pane leans a little differently and ripples
    f = patch(f, '#include <normal_fragment_maps>', `
      { vec2 q = vWp.xy + vWp.zz; vec3 wob = vec3(gNoise(q*5.) - .5, gNoise(q*5. + 9.) - .5, 0.)*.05; normal = normalize(normal + wob); }`);
    f = patch(f, '#include <opaque_fragment>', `
      { vec3 V = normalize(vViewPosition); float nv = saturate(dot(normal, V)); float fr = .05 + .95*pow(1. - nv, 5.);
        vec3 R = (vec4(reflect(-V, normal), 0.)*viewMatrix).xyz;
        #ifndef USE_ENVMAP
          outgoingLight += mix(vec3(.10, .13, .08), mix(vec3(.62, .70, .74), vec3(.25, .42, .70), saturate(R.y*1.6)), smoothstep(-.02, .10, R.y + .05*gNoise(vWp.xy*3.)))*fr;
        #endif
        // after dark somebody is at home behind some of them
        float home = uNight*smoothstep(.28, .42, gNoise(vWp.xz*.23 + floor(vWp.y/3.4)*vec2(3.7, 5.1))); outgoingLight += mix(vec3(1., .56, .22), vec3(1., .78, .50), gNoise(vWp.zx*.31 + 4.))*home*.12;
        diffuseColor.a = saturate(.20 + fr); outgoingLight /= max(diffuseColor.a, .2); }
      #include <opaque_fragment>`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'world-glass';
  return m;
}
