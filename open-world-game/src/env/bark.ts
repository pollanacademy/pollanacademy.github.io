/** Tileable bark, drawn on the GPU: colour (rgb) + roughness-ish height (a), and a normal map. */
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { AIR_GLSL } from './air.ts';
import { AMB_GROUND, AMB_SKY, v3 } from './atmosphere.ts';
import type { Ctx } from '../core/types.ts';
import { SWAY_GLSL } from './foliage.ts';

export type BarkKind = 'oak' | 'smooth' | 'birch';

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv; uniform int uKind; uniform bool uNormal;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float pn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2(mod(i, per)), h2(mod(i+vec2(1,0), per)), f.x), mix(h2(mod(i+vec2(0,1), per)), h2(mod(i+vec2(1,1), per)), f.x), f.y); }
float pf(vec2 u, vec2 per){ float s = 0., a = .5; for(int i = 0; i < 5; i++){ s += a * pn(u * per + float(i) * 7., per); per *= 2.; a *= .5; } return s / .97; }
/** Plates between furrows: distance to the borders of stretched cells. */
float plates(vec2 u, vec2 per, float warp){
  u += warp * (vec2(pf(u, vec2(4., 4.)), pf(u + .37, vec2(4., 4.))) - .5);
  vec2 p = u * per, i = floor(p), f = fract(p); float a = 9., b = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(x, y), c = mod(i + g, per), o = vec2(h2(c), h2(c + 31.7));
    float d = length((g + o - f) * vec2(1., .8)); if (d < a){ b = a; a = d; } else b = min(b, d);
  }
  return b - a;
}
float height(vec2 u){
  if (uKind == 0){
    float a = plates(u, vec2(7., 3.), .20), b = plates(u + .5, vec2(13., 7.), .16);
    return smoothstep(0., .42, a) * .72 + smoothstep(0., .35, b) * .2 + pf(u, vec2(24., 10.)) * .28;
  }
  if (uKind == 1){
    float r = 1. - abs(pf(u + .05 * pf(u, vec2(3., 3.)), vec2(12., 3.)) * 2. - 1.);
    return .35 + .42 * smoothstep(.55, 1., 1. - r * r) + pf(u, vec2(20., 20.)) * .32 + smoothstep(.0, .3, plates(u, vec2(5., 4.), .24)) * .22;
  }
  float band = pf(u, vec2(3., 26.));
  float len = smoothstep(.60, .74, pn(u * vec2(7., 46.), vec2(7., 46.)) * .62 + band * .45);
  float scar = smoothstep(.70, .86, pf(u + 3.3, vec2(4., 3.)));
  return .7 + band * .16 - len * .35 - scar * .3 * pf(u, vec2(16., 16.));
}
vec3 colour(vec2 u, float h){
  float n = pf(u + 1.7, vec2(5., 5.)), m = pf(u + 8.1, vec2(18., 9.));
  if (uKind == 0){
    vec3 c = mix(vec3(.030, .023, .016), vec3(.165, .135, .098), smoothstep(.18, 1., h));
    c = mix(c, vec3(.20, .185, .15), smoothstep(.55, .8, m) * .5 * h);
    return mix(c, vec3(.075, .085, .035), smoothstep(.5, .75, n) * .45);
  }
  if (uKind == 1){
    vec3 c = mix(vec3(.040, .032, .024), vec3(.185, .155, .118), smoothstep(.25, 1., h));
    c = mix(c, vec3(.22, .215, .175), smoothstep(.55, .72, m) * .6);
    return mix(c, vec3(.085, .10, .045), smoothstep(.52, .8, n) * .4);
  }
  vec3 c = mix(vec3(.50, .46, .40), vec3(.66, .64, .59), n);
  c = mix(c, vec3(.52, .40, .29), smoothstep(.55, .8, m) * .35);
  float dark = smoothstep(.70, .42, h);
  return mix(c, vec3(.035, .030, .027), dark * .92);
}
void main(){
  float e = 1. / 512., h = height(vUv);
  if (uNormal){
    float dx = height(vUv + vec2(e, 0.)) - height(vUv - vec2(e, 0.)), dy = height(vUv + vec2(0., e)) - height(vUv - vec2(0., e));
    float k = uKind == 2 ? 3.5 : 9.;
    gl_FragColor = vec4(normalize(vec3(-dx * k, -dy * k, 1.)) * .5 + .5, 1.);
  } else gl_FragColor = vec4(colour(vUv, h), h);
}`;

export function makeBarkTextures(r: THREE.WebGLRenderer, size: number): { map: Record<BarkKind, THREE.Texture>; normal: Record<BarkKind, THREE.Texture>; dispose(): void } {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uKind: { value: 0 }, uNormal: { value: false } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FRAG,
  });
  const quad = new FullScreenQuad(mat), old = r.getRenderTarget(), all: THREE.WebGLRenderTarget[] = [];
  const draw = (kind: number, normal: boolean) => {
    const t = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4, colorSpace: normal ? THREE.NoColorSpace : THREE.SRGBColorSpace });
    mat.uniforms.uKind.value = kind; mat.uniforms.uNormal.value = normal;
    r.setRenderTarget(t); quad.render(r); all.push(t);
    return t.texture;
  };
  const map = { oak: draw(0, false), smooth: draw(1, false), birch: draw(2, false) };
  const normal = { oak: draw(0, true), smooth: draw(1, true), birch: draw(2, true) };
  r.setRenderTarget(old); mat.dispose(); quad.dispose();
  return { map, normal, dispose: () => all.forEach(t => t.dispose()) };
}

/** Bark with moss on the shaded, damp side and grime at the foot. Sways with the leaves. */
export function barkMaterial(ctx: Ctx, map: THREE.Texture, normal: THREE.Texture, moss: number): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ map, normalMap: normal, normalScale: new THREE.Vector2(1, 1) });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: ctx.uniforms.uTime, uWind: ctx.uniforms.uWind });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime; uniform vec2 uWind; varying vec3 vWp; varying float vUp;\n${SWAY_GLSL}`)
      .replace('#include <project_vertex>', `mat4 mm = modelMatrix;
        #ifdef USE_INSTANCING
          mm = modelMatrix * instanceMatrix;
        #endif
        vec4 wp = mm * vec4(transformed, 1.);
        vUp = wp.y - mm[3].y; vWp = wp.xyz; wp.xyz += treeSway(wp.xyz, mm[3].xyz);
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = wp;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vUp;' + AIR_GLSL)
      .replace('#include <map_fragment>', `vec4 bk = texture2D(map, vMapUv); diffuseColor.rgb *= bk.rgb;`)
      .replace('#include <lights_lambert_fragment>', `
        vec3 wn = (vec4(normal, 0.) * viewMatrix).xyz;
        float ms = smoothstep(.15, .95, dot(wn, normalize(vec3(.55, .35, -.75))) * .6 + bk.a * .4 + .25 * sin(vWp.y * 3.1 + vWp.x * 5.)) * exp(-vUp * .42);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.060, .085, .018), ms * ${moss.toFixed(2)});
        diffuseColor.rgb *= mix(.45, 1., smoothstep(-.02, .32, vUp));
        #include <lights_lambert_fragment>`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        irradiance += uAir[7]*mix(${v3(AMB_GROUND)}, ${v3(AMB_SKY)}, wn.y * .5 + .5) * .8;`);
  };
  m.customProgramCacheKey = () => 'bark' + moss;
  return m;
}
