import * as THREE from 'three';

/** Engine vibration, applied to vertices flagged with aEng. Only one machine is ever in hand, so it is shared. */
export const uShake = { value: new THREE.Vector3() };

/**
 * One PBR material for everything the player holds. Colour, roughness, metalness, surface kind and baked AO
 * come from vertex attributes; scratches, grain, weave, dirt and grass stains are procedural in object space.
 */
export function toolMaterial(wear: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1 });
  const uWear = { value: wear };
  m.customProgramCacheKey = () => 'tool';
  m.onBeforeCompile = s => {
    s.uniforms.uWear = uWear; s.uniforms.uShake = uShake;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aSurf; attribute float aLow, aEng; uniform vec3 uShake;
flat varying float vKind; varying float vLow; varying vec4 vSurf; varying vec3 vOP; varying vec3 vON; varying vec2 vTuv;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
transformed += uShake * aEng;
vSurf = aSurf; vKind = aSurf.z; vLow = aLow; vOP = position; vON = normal; vTuv = uv;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uWear;
flat varying float vKind; varying float vLow; varying vec4 vSurf; varying vec3 vOP; varying vec3 vON; varying vec2 vTuv;
float tH(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float tN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); i += 200.;
  return mix(mix(mix(tH(i), tH(i+vec3(1,0,0)), f.x), mix(tH(i+vec3(0,1,0)), tH(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(tH(i+vec3(0,0,1)), tH(i+vec3(1,0,1)), f.x), mix(tH(i+vec3(0,1,1)), tH(i+vec3(1,1,1)), f.x), f.y), f.z); }
float gRough, gMetal, gBump, gAo;
vec3 bumpN(vec3 N, vec3 P, float h){
  vec3 dx = dFdx(P), dy = dFdy(P); float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dy, N), r2 = cross(N, dx); float d = dot(dx, r1);
  vec3 g = sign(d) * (hx * r1 + hy * r2);
  return normalize(abs(d) * N - g);
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float px = max(length(fwidth(vOP)), 1e-6);
  int kind = int(vKind + .5);
  float curv = length(fwidth(vON)) / px;
  float edge = smoothstep(70., 260., curv) * smoothstep(.006, .0015, px);
  float n1 = tN(vOP * 9.), n2 = tN(vOP * 41.), n3 = tN(vOP * 170.);
  float fine = smoothstep(.006, .0012, px);
  float low = vLow;
  float cav = 1. - vSurf.w;
  vec3 c = diffuseColor.rgb;
  gRough = vSurf.x; gMetal = vSurf.y; gBump = 0.; gAo = vSurf.w;
  vec3 dirt = vec3(.105, .078, .045), sap = mix(vec3(.050, .078, .016), vec3(.105, .098, .035), n1);
  float dirtA = 0., sapA = 0.;
  if (kind == 0) { // paint: faded, chipped on the edges, light scratches
    c *= .84 + .3 * n1 * n2 + .12 * n1;
    c = mix(c, vec3(dot(c, vec3(.33))) * 1.15, .10 * n1);
    float chip = smoothstep(.665, .72, n2 * .42 + n3 * .34 + edge * .34 + low * .05 + uWear * .06);
    float scr = smoothstep(.93, 1., tN(vec3(vOP.x * 26. + n1 * 3., vOP.y * 300., vOP.z * 210.))) * fine * uWear;
    chip = max(chip * uWear, scr * .5);
    float rust = smoothstep(.45, .8, n1 * .6 + n3 * .45);
    c = mix(c, mix(vec3(.30, .29, .28), vec3(.20, .085, .035), rust), chip);
    gRough = mix(gRough + .22 * n2 * uWear + .06, mix(.45, .85, rust), chip); gMetal = mix(gMetal, .85 * (1. - rust), chip);
    gBump = - chip * .0004 + n3 * .00003;
    dirtA = .7; sapA = 1.;
  } else if (kind == 1) { // cast or rolled metal
    c *= .72 + .42 * n1 + .16 * (n3 - .5);
    gRough = clamp(gRough + .28 * (n2 - .4) + .1 * n1, .12, 1.);
    float rust = smoothstep(.70, .95, n1 * .55 + n2 * .35 + cav * .35 + low * .1) * uWear * .8;
    c = mix(c, vec3(.17, .075, .035) * (.7 + .6 * n3), rust); gMetal *= 1. - rust; gRough = mix(gRough, .9, rust);
    gBump = (n3 * .00012 + n2 * .0001) * fine;
    dirtA = .7; sapA = .7;
  } else if (kind == 2) { // moulded plastic with a fine grain
    float grain = tN(vOP * 620.);
    c *= .9 + .2 * n1; c += edge * .018 * uWear;
    gRough = clamp(gRough + .12 * (n2 - .5), .2, 1.);
    gBump = grain * .00009 * smoothstep(.0012, .0004, px);
    dirtA = .8; sapA = .6;
  } else if (kind == 3) { // rubber and foam
    float pore = tN(vOP * 420.);
    c *= .8 + .45 * n2; c += .012 * n1;
    gBump = pore * .00025 * smoothstep(.0018, .0005, px);
    dirtA = 1.1; sapA = .8;
  } else if (kind == 4) { // leather work glove, uv = across the knuckles, along the hand
    float f = smoothstep(.0022, .0006, px), u = vTuv.x, v = vTuv.y;
    float peb = tN(vOP * 560.), wr = smoothstep(.55, .85, tN(vOP * vec3(150., 170., 420.)));
    float back = smoothstep(.048, .054, v) * smoothstep(.090, .084, v);
    // three raised seams down the back, two rows of stitches at the cuff
    float du = min(min(abs(u + .0212), abs(u)), abs(u - .0206));
    float seam = smoothstep(.0021, .0007, du) * back;
    float hem = smoothstep(.0011, .0004, min(abs(v - .1055), abs(v - .1335)));
    float dash = step(.38, fract(v * 210.)), dashU = step(.38, fract(u * 160.));
    float thread = (smoothstep(.0008, .0003, abs(du - .0002)) * back * dash + hem * dashU) * f;
    // folds in the leather over each finger joint
    float j1 = exp(-pow((v + .0185) / .0055, 2.)), j2 = exp(-pow((v + .069) / .005, 2.)), j0 = exp(-pow((v - .036) / .005, 2.));
    float fold = (sin(v * 2300. + n2 * 5.) * .5 + .5) * max(max(j1, j2), j0 * .7);
    c *= .70 + .46 * n1 + .16 * n2;
    c = mix(c, c * 1.35 + vec3(.02, .013, .006), smoothstep(.52, .8, n2) * .45);     // rubbed pale
    c *= 1. - .16 * wr * fine - .30 * fold * f - .38 * smoothstep(.0034, .0016, du) * back * (1. - seam);
    c = mix(c, vec3(.46, .37, .23), clamp(thread, 0., 1.) * .75);
    gRough = .66 + .18 * peb - .10 * n2;
    gBump = (peb * .00010 - wr * .00022) * fine + seam * .0007 - fold * .0005 * f + thread * .0003;
    dirtA = .55; sapA = .45;
    float cf = smoothstep(.1020, .1030, v); // elastic knit cuff
    float rib = sin(u * 1500.) * .5 + .5; c *= mix(1., .72 + .55 * rib, cf * f); gBump += rib * .0006 * cf * f; gRough = mix(gRough, .95, cf);
  } else if (kind == 5) { // washed denim sleeve, uv in metres; the segment with the cuff has uv.y below 1
    vec2 u = vTuv; float f = smoothstep(.0013, .0004, px), g = smoothstep(.0035, .001, px);
    float tw = sin((u.x * 1.0 + u.y * .62) * 3600.) * .5 + .5, slub = tN(vec3(u.x * 900., u.y * 260., 3.));
    c *= .80 + .26 * n1 + .22 * n2;
    c = mix(c, c * 1.28 + vec3(.022, .026, .032), smoothstep(.45, .8, n2 * .75 + n1 * .25) * .28); // faded high spots
    c *= mix(1., .78 + .36 * tw, f) * mix(1., .93 + .14 * slub, g);
    float seam = abs(u.x - .118), st = 0., groove = smoothstep(.0014, .0004, seam);
    st = smoothstep(.0008, .0003, abs(seam - .0042)) * step(.35, fract(u.y * 260.));
    if (u.y < .9) { st = max(st, smoothstep(.0009, .0003, min(abs(u.y - .005), abs(u.y - .0335))) * step(.35, fract(u.x * 260.))); }
    c *= 1. - .45 * groove * g; c = mix(c, vec3(.40, .27, .12), st * g * .8);
    gBump = tw * .00012 * f + slub * .00012 * g + n2 * .0004 - groove * .0008 + st * .0003;
    dirtA = .22; sapA = .10;
  } else if (kind == 6) { // canvas grass bag, uv 0..1 round and along: bound corners, stitching
    vec2 u = vTuv * vec2(1500., 520.); float f = smoothstep(.0028, .0008, px);
    float wv = (sin(u.x) * sin(u.y)) * .5 + .5;
    float corner = abs(fract(vTuv.x * 4.) - .5);
    float bind = 1. - smoothstep(.030, .036, corner);
    float endb = smoothstep(.150, .146, min(vTuv.y, 1. - vTuv.y)) * smoothstep(.118, .122, min(vTuv.y, 1. - vTuv.y));
    float wallv = step(.12, min(vTuv.y, 1. - vTuv.y)); bind *= wallv;
    float b0 = max(bind, endb);
    float st = (smoothstep(.004, .002, abs(corner - .024)) + (1. - step(.001, bind)) * smoothstep(.0035, .0015, abs(corner - .046))) * step(.35, fract(vTuv.y * 46.)) * wallv;
    c *= (.82 + .30 * n1) * mix(1., .70 + .46 * wv, f);
    c = mix(c, vec3(.028, .029, .030) * (.8 + .5 * wv), b0); c = mix(c, vec3(.42, .38, .27), clamp(st, 0., 1.) * f * .8);
    gBump = wv * .0005 * f + b0 * .0012 + n1 * .0016;
    dirtA = .5; sapA = .95;
  } else if (kind == 7) { // latex-dipped palm, crinkled
    float cr = abs(tN(vOP * 330.) - .5) * 2.;
    c *= .75 + .4 * n2; gRough = clamp(gRough + .2 * (n1 - .5) + .1 * cr, .2, 1.);
    gBump = cr * .00045 * fine; dirtA = .7; sapA = .8;
  } else { // chrome
    gRough = .10 + .22 * smoothstep(.45, .8, n1) * n2 + .12 * smoothstep(.62, .8, n3) * fine; c *= .9 + .1 * n2;
    dirtA = .45; sapA = .35;
  }
  // cut grass sticks low on the machine and in the corners, dust settles on top
  float d1 = smoothstep(.42, .95, cav * .85 + n2 * .34 + low * .3 + n1 * .12) * dirtA * uWear;
  float s1 = smoothstep(.66, .98, low * .50 + n1 * .30 + n2 * .28 + n3 * .10 + cav * .16) * sapA * uWear;
  c = mix(c, dirt * (.6 + .8 * n3), min(d1, .85));
  c = mix(c, sap * (.55 + .9 * n3), min(s1, .8));
  float cover = clamp(max(d1, s1), 0., 1.);
  gMetal *= 1. - cover; gRough = mix(gRough, .92, cover * .85);
  gBump += s1 * n3 * .0006 * fine;
  diffuseColor.rgb = c;
}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRough, .06, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(gMetal, 0., 1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
normal = bumpN(normal, -vViewPosition, gBump);`)
      .replace('#include <aomap_fragment>', `
reflectedLight.indirectDiffuse *= gAo; reflectedLight.indirectSpecular *= mix(gAo * gAo, 1., .12);
reflectedLight.directDiffuse *= mix(1., gAo, .35); reflectedLight.directSpecular *= mix(1., gAo, .5);`);
  };
  return m;
}
