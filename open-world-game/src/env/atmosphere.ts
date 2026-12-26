/**
 * One atmosphere, its colours set by the hour (air.ts), shared by the sky dome, the fog and the environment light.
 * It also patches three's shader chunks (fog, sun cascades, tone mapping) so every material in the
 * scene, whoever made it, gets the same air, the same sun shadows and the same film response.
 * Must be imported before the first material compiles.
 */
import * as THREE from 'three';
import { ISLAND } from '../core/config.ts';
import { TOUCH } from '../core/device.ts';
import { AIR_GLSL, uAir } from './air.ts';

export { SUN_COLOR, SUN_DIR, SUN_INTENSITY } from './air.ts';
export const FOG_DENSITY = 0.0036;
/** Haze over the island: one over the metres after which about two thirds of a thing is lost in the air, for each quality. Kept in the red of scene.fog.color. */
export const HAZE = { low: 1 / 1700, medium: 1 / 2300, high: 1 / 2900, ultra: 1 / 3400 };
/** Mean irradiance from the sky dome and from the ground, for foliage that skips the PMREM lookup. */
export const AMB_SKY = new THREE.Color(1.05, 1.28, 1.66);
export const AMB_GROUND = new THREE.Color(0.40, 0.44, 0.20);

const f = (n: number) => { const s = n.toFixed(5); return s.includes('.') ? s : s + '.0'; };
export const v3 = (v: { x: number; y: number; z: number } | THREE.Color) =>
  v instanceof THREE.Color ? `vec3(${f(v.r)},${f(v.g)},${f(v.b)})` : `vec3(${f(v.x)},${f(v.y)},${f(v.z)})`;

export const ATMOSPHERE_GLSL = /* glsl */ `${AIR_GLSL}
#define ATM_SUN uAir[0]
/** Clear-sky radiance. mie scales the forward-scattering glow around the sun. */
vec3 atmBase(vec3 d, float mie){
  float s = dot(d, ATM_SUN) * .5 + .5, h = max(d.y, 0.);
  vec3 hor = mix(uAir[1], uAir[2], s * s * s);
  vec3 mid = mix(uAir[3], uAir[4], s * s);
  vec3 c = mix(hor, mid, 1. - exp(-h * 7.));
  c = mix(c, uAir[5], 1. - exp(-h * h * 3.2));
  float s8 = s * s; s8 *= s8; s8 *= s8;
  c += uAir[6] * mie * (.42 * s8 * s8 + 1.5 * pow(s, 160.));
  return c;
}`;

const C = THREE.ShaderChunk as unknown as Record<string, string>;
let patched = false;
export function patchChunks() {
  if (patched) return;
  patched = true;

  // The list of numbers goes to every material by reference: copies of a uniform keep pointing at it.
  const lists = [THREE.UniformsLib.fog, ...Object.values(THREE.ShaderLib).map(l => l.uniforms)] as Record<string, unknown>[]; for (const l of lists) l.uAir = uAir;
  // the light of the sky was worked out once, for the afternoon: at other hours it is coloured
  C.envmap_physical_pars_fragment = AIR_GLSL + C.envmap_physical_pars_fragment.replaceAll('envMapColor.rgb * envMapIntensity', 'envMapColor.rgb * uAir[7] * envMapIntensity');

  // Fog takes the colour of the sky behind it, so distance melts into the horizon in every direction.
  C.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth; varying vec3 vFogView;
#endif`;
  C.fog_vertex = `#ifdef USE_FOG
  vFogDepth = -mvPosition.z; vFogView = mvPosition.xyz;
#endif`;
  C.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogView;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear; uniform float fogFar;
  #endif
  ${ATMOSPHERE_GLSL}
#endif`;
  // three fogs after tone mapping, so on the direct-to-screen path the air has to be mapped as well
  C.fog_fragment = `#ifdef USE_FOG
{
  float fogDist = length(vFogView);
  #ifdef FOG_EXP2
    ${ISLAND.on ? `// near the player the air of the town, further out a long clear view that ends in blue
    float fogX = fogDensity * fogDensity * fogDist * fogDist; float fogFactor = 1. - exp(-fogX * .30 / (.30 + fogX) - pow(fogDist * fogColor.r, 1.25));` : 'float fogFactor = 1. - exp(-fogDensity * fogDensity * fogDist * fogDist);'}
  #else
    float fogFactor = smoothstep(fogNear, fogFar, fogDist);
  #endif
  ${TOUCH ? 'fogFactor = (fogFactor - .003)/.997; if (fogFactor > 0.) { // close by, air that nobody sees is not worked out' : '{'}
  vec3 fogDir = (vec4(vFogView, 0.) * viewMatrix).xyz / max(fogDist, 1e-4);
  vec3 fogAir = atmBase(normalize(vec3(fogDir.x, max(fogDir.y, .015), fogDir.z)), .45);
  if (fogColor.g > .5) { vec3 blue = vec3(.025, .30, .42)*(dot(fogAir, vec3(.3, .5, .2))*1.15 + .012); fogAir = blue*(1. + .55*fogDir.y); } // below the surface: see src/water
  #ifdef TONE_MAPPING
    fogAir = linearToOutputTexel(vec4(toneMapping(fogAir), 1.)).rgb;
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogAir, fogFactor); }
}
#endif`;

  // Two directional lights with shadows = two cascades of ONE sun: light 0 is lit, light 1 only lends its map.
  const src = C.lights_fragment_begin;
  const start = src.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )');
  const end = src.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  if (start < 0 || end < 0) console.warn('env: light chunk changed, shadow cascades are off');
  else {
    const plain = src.slice(start, end);
    C.lights_fragment_begin = src.slice(0, start) + `
#if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS == 2 ) && defined( RE_Direct )
{
  getDirectionalLightInfo( directionalLights[ 0 ], directLight );
  if ( receiveShadow ) {
    vec2 cEdge = abs( vDirectionalShadowCoord[ 0 ].xy - .5 );
    float cFar = smoothstep( .42, .485, max( cEdge.x, cEdge.y ) );
    float cSh = 1.;
    ${TOUCH ? '#ifdef FACING // what looks away from the sun is dark anyway\n    if ( dot( geometryNormal, directLight.direction ) <= 0. ) cFar = -1.;\n    #endif' : ''}
    if ( cFar < 1.${TOUCH ? ' && cFar > -1.' : ''} ) cSh = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, 1., directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
    // its dots are a hand wide: a second, wider ring of taps takes the steps out of the edge
    if ( cFar > 0. ) cSh = mix( cSh, ${TOUCH ? 'getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1., directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius * 1.7, vDirectionalShadowCoord[ 1 ] )' : '.5 * ( getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1., directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ) + getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1., directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius * 2.3, vDirectionalShadowCoord[ 1 ] ) )'}, cFar );
    directLight.color *= cSh;
  }
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#else
` + plain + `
#endif
` + src.slice(end);
  }

  // the flatter the light falls on a wall, the further its own shadow dots reach along it: with the sun low over the street whole walls were covered in specks.
  // The third row of the shadow's matrix looks along the light. Straight on, less is needed than before.
  const PUSH = 'shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias'; if (!C.shadowmap_vertex.includes(PUSH)) console.warn('env: shadow chunk changed, low light shows specks');
  C.shadowmap_vertex = C.shadowmap_vertex.replace(PUSH, `${PUSH} * slantOf( shadowWorldNormal, vec3( directionalShadowMatrix[ i ][ 0 ].z, directionalShadowMatrix[ i ][ 1 ].z, directionalShadowMatrix[ i ][ 2 ].z ) )`);
  C.shadowmap_pars_vertex += `\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\nfloat slantOf( vec3 n, vec3 d ) { float c = dot( n, d ); return .8 + 2.2 * clamp( 1. - c * c / max( dot( n, n ) * dot( d, d ), 1e-12 ), 0., 1. ); }\n#endif`;
  // a fixed tap pattern: the stock per-pixel rotation shows as dots without temporal antialiasing
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', 'float phi = .7;');
  // a phone's dots are too fine to tell four looks from five, and leaves are too busy to tell one
  if (TOUCH) C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample[\s\S]*?\* 0\.2;/, `
    #ifdef ONE_LOOK
      shadow = texture( shadowMap, shadowCoord.xyz );
    #else
      vec2 sA = vec2( .67, .28 ) * radius, sB = vec2( -.28, .67 ) * radius;
      shadow = ( texture( shadowMap, vec3( shadowCoord.xy + sA, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy - sA, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + sB, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy - sB, shadowCoord.z ) ) ) * .25;
    #endif`);

  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(
    'vec3 CustomToneMapping( vec3 color ) { return color; }', FILM_GLSL + '\nvec3 CustomToneMapping( vec3 color ) { return filmGrade( color * toneMappingExposure ); }');
}

/** AgX with a mild punchy look and a warm grade. Linear sRGB in and out. */
export const FILM_GLSL = /* glsl */ `
vec3 filmGrade(vec3 c){
  const mat3 inset = mat3(.856627153315983, .137318972929847, .11189821299995,
    .0951212405381588, .761241990602591, .0767994186031903, .0482516061458583, .101439036467562, .811302368396859);
  const mat3 outset = mat3(1.1271005818144368, -.1413297634984383, -.14132976349843826,
    -.11060664309660323, 1.157823702216272, -.11060664309660294, -.016493938717834573, -.016493938717834257, 1.2519364065950405);
  const mat3 to2020 = mat3(.6274, .0691, .0164, .3293, .9195, .0880, .0433, .0113, .8956);
  const mat3 from2020 = mat3(1.6605, -.1246, -.0182, -.5876, 1.1329, -.1006, -.0728, -.0083, 1.1187);
  c.r = max(0., c.r - .11 * max(0., c.g - max(c.r, c.b))); // greens lean away from olive
  c = inset * (to2020 * c);
  c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = c * c, x4 = x2 * x2;
  c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
  // look: a little contrast and saturation, warm highlights, slightly cool shade
  c = pow(max(c, 0.), vec3(1.42, 1.43, 1.48)) * vec3(1.15, 1.125, 1.07);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = l + (c - l) * 1.17;
  c = outset * c;
  c = from2020 * pow(max(c, 0.), vec3(2.2));
  return clamp(c, 0., 1.);
}`;
