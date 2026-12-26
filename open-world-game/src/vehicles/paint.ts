/** One material for a whole vehicle: which part gets the owner's colour, and which lamps are lit, is stored per vertex. */
import * as THREE from 'three';
import type { Kit } from '../world/kit.ts';

/** Kinds of surface, kept in the layer slot of the kit. */
export const Z = { paint: 0, accent: 1, plain: 2, head: 3, tail: 4, turn: 5, chrome: 6, mesh: 7, reverse: 8 } as const;
type Zone = (typeof Z)[keyof typeof Z];
/** Choose what the next pieces are made of. */
export function on(k: Kit, zone: Zone, color = 0xffffff, rough = 0.5, metal = 0) { k.mat(zone, color, { weather: 0, vary: 0, rough, metal }); return k; }
export const RUBBER = (k: Kit) => on(k, Z.plain, 0x1b1b1c, 0.92);
export const BLACK = (k: Kit, rough = 0.55) => on(k, Z.plain, 0x17181a, rough);
export const GLOSS = (k: Kit) => on(k, Z.plain, 0x0b0c0e, 0.12);
export const MESH = (k: Kit) => on(k, Z.mesh, 0x3a3c40, 0.55);
export const STEEL = (k: Kit, rough = 0.32, c = 0xb9bcc0) => on(k, Z.chrome, c, rough, 0.95);

export interface Look { paint: { value: THREE.Color }; accent: { value: THREE.Color }; /** headlights, tail lights (0.35 on, 1 braking), indicators */ lamps: { value: THREE.Vector3 }; /** left indicator, right indicator, reversing lamp */ signal: { value: THREE.Vector3 } }
export type VehicleMaterial = THREE.MeshStandardMaterial & { look: Look };

/** The room the vehicles stand in: its mirror images are moved to where the walls and lamps really are. All zero in the open. `lo` and `hi` are its corners, `at` where its picture was taken, all in the world. */
export const INSIDE = { lo: { value: new THREE.Vector3() }, hi: { value: new THREE.Vector3() }, at: { value: new THREE.Vector4() } };
const ROOMY = THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec3 getIBLRadiance(', `uniform vec3 uLo, uHi; uniform vec4 uRoomAt;
  vec3 inRoom(vec3 d) { if (uRoomAt.w < .5) return d; vec3 p = cameraPosition + (vec4(-vViewPosition, 0.)*viewMatrix).xyz, a = (uLo - p)/d, b = (uHi - p)/d, c = max(a, b); return p + d*max(.01, min(min(c.x, c.y), c.z)) - uRoomAt.xyz; }
  vec3 getIBLRadiance(`).replace('envMapRotation * reflectVec', 'envMapRotation * inRoom(reflectVec)');
if (!ROOMY.includes('* inRoom(')) throw new Error('shader chunk changed: envmap_physical_pars_fragment');
/** Panes would show lamps and windows as hard white patches: indoors they mirror more softly, and the brightest parts are held back. */
const CALM = ROOMY.replace('roughnessToMip( roughness ) )', 'roughnessToMip( uRoomAt.w > .5 ? max(roughness, .24) : roughness ) )').replace('return envMapColor.rgb * envMapIntensity;', 'if (uRoomAt.w > .5) envMapColor.rgb *= .8/(1. + .9*max(envMapColor.r, max(envMapColor.g, envMapColor.b))); return envMapColor.rgb * envMapIntensity;');
if (CALM.split('uRoomAt.w > .5').length !== 3) throw new Error('shader chunk changed: envmap_physical_pars_fragment');
/** Let a material mirror the room it stands in. */
const roomy = (sh: { uniforms: Record<string, THREE.IUniform>; fragmentShader: string }, glass = false) => { sh.uniforms.uLo = INSIDE.lo; sh.uniforms.uHi = INSIDE.hi; sh.uniforms.uRoomAt = INSIDE.at; sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_physical_pars_fragment>', glass ? CALM : ROOMY); };

export function vehicleMaterial(rich: boolean): VehicleMaterial {
  const m = (rich ? new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.05 }) : new THREE.MeshStandardMaterial()) as unknown as VehicleMaterial;
  m.shadowSide = THREE.DoubleSide; m.side = THREE.DoubleSide; m.envMapIntensity = 1.25;
  const look: Look = m.look = { paint: { value: new THREE.Color(0xf0a21c) }, accent: { value: new THREE.Color(0x2a2c30) }, lamps: { value: new THREE.Vector3(1, 0.35, 0) }, signal: { value: new THREE.Vector3() } };
  m.onBeforeCompile = sh => {
    sh.uniforms.uPaint = look.paint; sh.uniforms.uAccent = look.accent; sh.uniforms.uLamps = look.lamps; sh.uniforms.uSignal = look.signal;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aCol; attribute vec4 aSurf; varying vec4 vCol; varying vec3 vSurf; varying vec3 vObj; flat varying int vZone;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vObj = position;
      vCol = vec4(aCol.rgb*aCol.rgb, aCol.a); vSurf = aSurf.yzw/255.; vZone = int(mod(aSurf.x + .5, 32.));`);
    let f = sh.fragmentShader;
    const swap = (a: string, b: string) => { if (!f.includes(a)) throw new Error('shader chunk missing: ' + a); f = f.replace(a, b); };
    swap('#include <common>', `#include <common>
      uniform vec3 uPaint, uAccent, uLamps, uSignal; varying vec4 vCol; varying vec3 vSurf; varying vec3 vObj; flat varying int vZone;`);
    swap('#include <map_fragment>', `diffuseColor.rgb = vCol.rgb*(vZone == 0 ? uPaint : vZone == 1 ? uAccent : vec3(1.));
      if (vZone == 7) { // honeycomb grille: ribs in front of a dark hole
        vec2 h = vObj.xy/.021, r = vec2(1., 1.7320508), a = mod(h, r) - r*.5, b = mod(h - r*.5, r) - r*.5, g = abs(dot(a, a) < dot(b, b) ? a : b);
        float d = max(dot(g, normalize(r)), g.x), w = fwidth(h.x)*1.2; float rib = mix(smoothstep(.40 - w, .40 + w, d), .35, smoothstep(.3, .9, w));
        diffuseColor.rgb = mix(vec3(.002), vCol.rgb, rib); }
      bool lining = vZone == 0 && !gl_FrontFacing; if (lining) diffuseColor.rgb = vec3(.012); // the inside of a panel is trimmed in black
      if (vZone == 0 && !lining) diffuseColor.rgb *= mix(.42, 1., pow(saturate(dot(normalize(vNormal), normalize(vViewPosition))), .55)); // colour deepens where one looks along the lacquer`);
    swap('#include <roughnessmap_fragment>', 'float roughnessFactor = lining ? .95 : clamp(vSurf.y*2., .04, 1.);');
    swap('#include <metalnessmap_fragment>', 'float metalnessFactor = lining ? 0. : vSurf.x;');
    if (rich) {
      swap('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= (vZone == 0 && !lining || vZone == 1) ? 1. - .8*smoothstep(.6, .66, roughnessFactor) : 0.; material.clearcoatF0 = vec3(.06);');
      // the lacquer mirrors a clear horizon: bright sky, a dark line of town, then the road
      swap('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      #ifdef USE_ENVMAP
      if (uRoomAt.w < .5) { vec3 r = inverseTransformDirection(reflect(-geometryViewDir, geometryClearcoatNormal), viewMatrix); float up = r.y + .012*sin(atan(r.z, r.x)*9.) + .008*sin(atan(r.z, r.x)*23.);
        clearcoatRadiance *= mix(.30, 1.25, smoothstep(.015, .055, up)) * mix(1., .55, smoothstep(.09, .02, abs(up + .01))); }
      #endif`);
    }
    swap('#include <emissivemap_fragment>', `
      if (vZone == 3) totalEmissiveRadiance += vec3(1., .95, .88)*(.06 + uLamps.x*2.6);
      if (vZone == 4) totalEmissiveRadiance += vec3(1., .03, .02)*(.03 + uLamps.y*2.2);
      if (vZone == 5) totalEmissiveRadiance += vec3(1., .36, .02)*(.04 + max(uLamps.z, vObj.x < 0. ? uSignal.x : uSignal.y)*2.6);
      if (vZone == 8) totalEmissiveRadiance += vec3(1., .97, .92)*uSignal.z*2.4;`);
    swap('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vCol.a; reflectedLight.indirectSpecular *= mix(.35, 1., vCol.a);');
    sh.fragmentShader = f; roomy(sh);
  };
  m.customProgramCacheKey = () => 'vehicle' + (rich ? 1 : 0);
  return m;
}
/** Tinted glass: dark, clear enough to see who is driving, bright at grazing angles. */
export function tintedGlass(rich: boolean): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0x0a0f12, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.62, depthWrite: false, envMapIntensity: 1.5, side: rich ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = sh => { roomy(sh, true); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '{ float g = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 4.); diffuseColor.a = mix(diffuseColor.a, 1., g); }\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'vehicle-glass';
  return m;
}
/** Badges and lettering: a picture laid on the paint, pulled toward the eye in depth so it never flickers. */
export function decalMaterial(map: THREE.Texture): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.02, depthWrite: false, roughness: 0.32, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
}
