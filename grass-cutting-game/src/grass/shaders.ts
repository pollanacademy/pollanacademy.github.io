import * as THREE from 'three';
import { NOISE_GLSL } from '../core/noise.ts';
import { CELL } from '../core/cutmask.ts';
import { AREAS } from '../core/layout.ts';
import { CLUMP_OFF, CLUMP_TILE, FRINGE_MAX } from './fields.ts';

export type Kind = 'BLADE' | 'TURF' | 'SEED' | 'FLOWER' | 'WEED' | 'SKIN';
export type Uniforms = Record<string, THREE.IUniform>;
const f = (n: number) => n.toFixed(4);

/** Fields and colours, used by plants (vertex) and the turf skin (vertex and fragment). */
const SITE = /* glsl */ `
uniform sampler2D uCut, uFringe;
uniform vec2 uMaskOrigin, uMaskSize, uFringeOrigin, uFringeSize;
uniform vec3 uSunDir;
const float AREA_H[5] = float[5](${AREAS.map(a => f(a.height)).join(',')}, 0.);
/** full = uncut height (m), r = part of it left, g = growth, lo = lowest r of the cells around */
struct Site { float full; float r; float g; vec2 dir; float fringe; float lo; };
${NOISE_GLSL}
vec2 maskUv(vec2 xz){ return (xz - uMaskOrigin) / uMaskSize; }

/** Mask lookup whose cut / uncut border is a crisp smooth line instead of a 12 cm ramp. */
Site siteAt(vec2 xz, int area){
  Site s = Site(0., 1., 0., vec2(0), texture2D(uFringe, (xz - uFringeOrigin) / uFringeSize).r * ${f(FRINGE_MAX)}, 1.);
  if (area > 3) return s;
  vec2 p = (xz - uMaskOrigin) / ${f(CELL)} - .5, q = floor(p), w = p - q;
  ivec2 i = ivec2(q), hi2 = textureSize(uCut, 0) - 1;
  vec4 a = texelFetch(uCut, clamp(i, ivec2(0), hi2), 0), b = texelFetch(uCut, clamp(i + ivec2(1,0), ivec2(0), hi2), 0),
       c = texelFetch(uCut, clamp(i + ivec2(0,1), ivec2(0), hi2), 0), d = texelFetch(uCut, clamp(i + ivec2(1,1), ivec2(0), hi2), 0);
  vec4 W = vec4((1.-w.x)*(1.-w.y), w.x*(1.-w.y), (1.-w.x)*w.y, w.x*w.y), R = vec4(a.r,b.r,c.r,d.r), G = vec4(a.g,b.g,c.g,d.g);
  float g = dot(W, G);
  if (g < .01) return s;
  float r = dot(W, R) / g;
  vec4 t = R / max(G, .004), ok = step(.02, G), lo4 = mix(vec4(1), t, ok), hi4 = t * ok;
  float lo = min(min(lo4.x, lo4.y), min(lo4.z, lo4.w)), hi = max(max(hi4.x, hi4.y), max(hi4.z, hi4.w));
  if (hi - lo > .12) r = mix(lo, hi, smoothstep(.36, .64, (r - lo) / (hi - lo)));
  s.lo = lo; s.r = min(r, 1.); s.g = g; s.full = AREA_H[area] * g;
  s.dir = (W.x*a.ba + W.y*b.ba + W.z*c.ba + W.w*d.ba) * 2. - 1.004;
  return s;
}

/** Sunlight reaching height y (above ground) through the surrounding grass. */
float sunThrough(vec2 xz, float y, float top, int area, float fringe){
  float el = max(uSunDir.y, .12), res = 0.;
  if (area > 3) return exp(-max(0., fringe * .8 - y) / el * 3.2);
  if (y >= top) return 1.;
  vec2 k = uSunDir.xz / el;
  float st = (top - y) / float(SUN_STEPS);
  for (int i = 0; i < SUN_STEPS; i++) {
    float yy = y + st * (float(i) + .5);
    float hq = texture2D(uCut, maskUv(xz + k * (yy - y))).r * AREA_H[area] * .86;
    res += smoothstep(-.6 * st, .6 * st + .03, hq - yy);
  }
  return exp(-res * st / el * 3.6);
}

const vec3 STRAW = vec3(.34, .255, .105);
vec3 areaTint(vec2 xz, int area){
  vec3 c = grassTint(xz);
  if (area == 1) c *= vec3(1.04, 1.05, .98);
  else if (area == 2) c = mix(c, vec3(.046, .092, .026), .45);
  else if (area == 3) {
    float n = gNoise(xz * .16 + 11.), m = gNoise(xz * .7 + 3.);
    c = mix(c, mix(vec3(.215, .175, .048), vec3(.30, .222, .072), m), .34 + .5 * smoothstep(.25, .8, n));
  }
  return c;
}
/** Fresh cut lawn: paler and more even than the long grass it came from. */
vec3 mownTint(vec2 xz, int area){
  vec3 c = areaTint(xz, area);
  return mix(c, vec3(.084, .154, .046), area == 3 ? .74 : .58) * 1.55;
}
/** Roller stripes: blades leaning away from you look lighter. toCam = horizontal direction to the camera. */
float stripe(vec2 dir, vec3 toCam){ return 1. - .19 * dot(dir, toCam.xz); }
`;

const PLANT_VERT = /* glsl */ `
attribute vec4 aTile, aSeed; // tile: x, z, area, density
#define aPart normal
uniform sampler2D uClump, uGround;
uniform vec2 uGroundOrigin, uGroundSize, uWind;
uniform vec3 uPlayer, uBlade;
uniform float uTime, uPx, uR0, uFall, uFar, uWide;
varying vec3 vCol; varying vec4 vLit; varying float vSide;
vec3 gPos, gNrm;
const float WIDTH[5] = float[5](.0092, .0098, .0135, .0112, .0100);
const float DRY[5] = float[5](.12, .16, .08, .42, .16);

vec2 hash22(vec2 p){ return vec2(gHash(p + 3.7), gHash(p + 91.3)); }

void plant(){
  int area = int(aTile.z + .5);
  vec2 th = hash22(aTile.xy);
  vec2 root = aTile.xy + fract(aSeed.xy + th);
  vec4 cl = texture2D(uClump, root / ${f(CLUMP_TILE)});
  #if defined(BLADE) || defined(SEED)
    root += (cl.xy - .5) * ${f(2 * CLUMP_OFF)} * .34;
  #endif
  float r1 = fract(aSeed.w + th.x * 7.13), r2 = fract(r1 * 57.31 + th.y), r3 = fract(r1 * 131.7 + aSeed.z * 17.), r4 = fract(r1 * 311.9 + aSeed.z * 41.);
  vec4 gd = texture2D(uGround, (root - uGroundOrigin) / uGroundSize);
  vec3 gN = normalize(gd.gab);
  vec3 toCam = cameraPosition - vec3(root.x, gd.x, root.y);
  float d = length(toCam);
  toCam /= d;
  // thin out with distance: each plant shrinks away as the wanted density passes its rank
  float want = min(1.25, pow(uR0 / max(d, .01), uFall)) * aTile.w;
  float keep = smoothstep(0., .2 * want, want - aSeed.z);
  float comp = pow(1. / min(1., want / aTile.w), .76) * uWide;
  gPos = vec3(root.x, gd.x - 2., root.y); gNrm = vec3(0, 1, 0);
  vCol = vec3(0); vLit = vec4(0); vSide = 0.;
  if (keep <= 0. || d > uFar) return;

  Site s = siteAt(root, area);
  // ragged rim: hides the 12 cm steps of the mask along paths and beds
  if (s.g < .05 + .13 * r4) { s.g = 0.; s.full = 0.; s.r = 1.; }
  float mown = s.g > .01 ? 1. - smoothstep(.17, .3, s.r) : 0.;
  float canopy = max(s.full * s.r, s.fringe);
  float farK = smoothstep(6., 30., d);
  float side = position.x, t = position.y;
  vec3 tint; float h, w, lean, dryTip = 0., spec = 1.;

  #ifdef TURF
    // short grass carries on a little way in under the uncut edge
    if (s.g > .01) mown = max(mown, 1. - smoothstep(.17, .3, s.lo));
    if (mown <= .02) return;
    keep *= mown * (1. - smoothstep(uFar * .6, uFar, d));
    h = mix(.040, .072, r1) * mix(.8, 1.15, cl.z);
    w = .0068 * mix(.8, 1.3, r2) * comp;
    lean = .15 + .7 * r3;
    tint = mownTint(root, area) * mix(mix(.70, 1.62, r4 * r4 * .6 + r4 * .4), 1.05, farK * .7) * mix(.9, 1.1, cl.w) * stripe(s.dir, toCam);
    tint = mix(tint, STRAW * .8, step(.94, r2) * .55);
  #else
    #ifdef BLADE
      float tall = max(s.full * mix(.5, 1.14, r1 * .65 + cl.z * .35) * smoothstep(.17, .3, s.r) * s.r, s.fringe * mix(.55, 1.25, r1));
    #else
      // seed heads, flowers and weeds fall as soon as the bar touches them
      float whole = smoothstep(.7, .9, s.r);
      float tall = max(s.full * whole, s.fringe);
    #endif
    if (tall < .012) return;
    h = tall;
  #endif
  keep *= 1. - .8 * smoothstep(uFar * .8, uFar, d) * step(.5, 1. - mown);

  float ang = cl.w * 6.283 + (r2 - .5) * 3.6;
  vec2 dirV = vec2(cos(ang), sin(ang));

  // ---- wind, feet and the cutting bar
  float ws = length(uWind);
  vec2 wd = uWind / max(ws, .001);
  float gust = smoothstep(.32, .82, gNoise(root * .11 - wd * uTime * .5) * .68 + gNoise(root * .34 - wd * uTime * 1.25 + 7.) * .32);
  float flex = smoothstep(.03, .5, h);
  vec2 bend = wd * ws * (.10 + .85 * gust) * flex;
  bend += vec2(sin(uTime * (2.6 + 2.2 * r2) + r1 * 40. + root.x * 1.7), cos(uTime * (3.1 + 1.9 * r3) + r2 * 40. + root.y * 1.7)) * ws * (.05 + .13 * gust) * flex;
  vec2 pd = root - uPlayer.xz; float pl = length(pd);
  float push = smoothstep(.85, .12, pl) * flex * step(-20., uPlayer.y); // y = -50 while nobody is there
  bend += pd / max(pl, .05) * push * .95;
  vec2 bd = root - uBlade.xy; float bl = length(bd);
  float shake = uBlade.z * smoothstep(1.35, .35, bl) * flex;
  bend += (bd / max(bl, .05) * .3 + vec2(sin(uTime * 71. + r1 * 60.), cos(uTime * 63. + r2 * 60.)) * .28) * shake;

  // ---- the stem or blade curve
  #if defined(BLADE)
    lean = .10 + .52 * r3 * r3 + .16 * cl.z;
    w = WIDTH[area] * mix(.65, 1.45, r2) * comp * mix(.75, 1., smoothstep(.05, .4, h));
  #elif defined(SEED)
    float amount = area == 0 ? .16 : area == 1 ? .30 : area == 2 ? .34 : area == 3 ? .95 : .26;
    amount *= .45 + 1.1 * smoothstep(.3, .7, gNoise(root * .45 + 60.));
    if (r4 > amount) return;
    h *= mix(1.02, 1.42, r1); lean = .06 + .26 * r3; w = .0032 * comp;
  #elif defined(FLOWER)
    float patchy = gNoise(root * .33 + 21.);
    float amount = (area == 0 ? .16 : area == 1 ? .85 : area == 2 ? .34 : area == 3 ? .30 : .22) * (.18 + 1.5 * smoothstep(.36, .74, patchy));
    if (r4 > amount) return;
    h *= mix(.72, 1.14, r1); lean = .05 + .3 * r3; w = .0030 * min(comp, 4.);
  #elif defined(WEED)
    lean = 0.; w = .004;
  #endif
  h *= keep;
  vec2 B = dirV * lean + bend;
  #ifdef TURF
    B = dirV * lean + s.dir * .35 + bend * .2;
  #endif
  float bm = length(B); B *= min(1., .92 / max(bm, .001)); bm = min(bm, .92);

  float px = d * uPx;
  vec3 flatCam = normalize(vec3(-toCam.z, 0, toCam.x) + 1e-5);
  vec3 sv = normalize(vec3(-dirV.y, 0, dirV.x) + vec3(r4 - .5, 0, r1 - .5) * .9);
  if (dot(sv, flatCam) < 0.) sv = -sv;
  // never edge-on, so blades do not flicker in and out of view
  sv = normalize(mix(sv, flatCam, mix(.3, .92, smoothstep(2., 24., d))));

  #define CURVE(T) vec3(B.x * (T)*(T), (T) - .48 * bm*bm * (T)*(T)*(T), B.y * (T)*(T))
  #define TANG(T) normalize(vec3(2. * B.x * (T), 1. - 1.44 * bm*bm * (T)*(T), 2. * B.y * (T)))
  vec3 off = CURVE(t) * h, tan3 = TANG(t);
  float trans = 1., aoY = t;

  #if defined(BLADE) || defined(TURF)
    #ifdef TURF
      const float PN = .95;
    #else
      const float PN = .62;
    #endif
    float prof = min(1., (1. - pow(t, 2.4)) * (.72 + .5 * t));
    float hw = max(w * .5, px * .42) * keep * prof;
    off += sv * side * hw;
    vec3 pn = cross(sv, tan3);
    if (dot(pn, toCam) < 0.) pn = -pn;
    gNrm = normalize(gN * mix(.95, 1.5, farK) + pn * PN + sv * side * .42);
    vSide = side;
  #endif

  #ifdef BLADE
    tint = areaTint(root, area);
    float vary = 1. - farK * .55;
    tint *= mix(1., mix(.62, 1.42, r1), vary) * mix(.86, 1.16, cl.z);
    tint = mix(tint, tint * vec3(1.26, 1.10, .82), r2 * .55 * vary);
    tint = mix(tint, tint * vec3(.72, .95, 1.25), step(.8, r3) * .6 * vary);
    float dry = step(1. - DRY[area], r4);
    tint = mix(tint, STRAW * mix(.6, 1.1, r1), dry * .62 * mix(1., .6, farK));
    dryTip = smoothstep(.62, 1., t) * (.15 + .5 * r3) * mix(.35, 1., smoothstep(.1, .4, DRY[area]));
    tint = mix(tint, STRAW * .85, dryTip * .7);
    tint = mix(tint * vec3(1., .95, .85), tint, smoothstep(0., .35, t));
    tint *= 1. + .16 * (gust - .35) * ws * t;
  #endif

  #ifdef SEED
    vec3 stemC = mix(areaTint(root, area) * 1.25, STRAW, area == 3 ? .8 : .35 + .4 * r2);
    vec3 headC = mix(mix(vec3(.150, .150, .055), vec3(.200, .135, .080), r3), vec3(.36, .265, .110), area == 3 ? .85 : r2 * .6);
    if (aPart.x < .5) {
      off += sv * side * max(w * .5 * (1. - .5 * t), px * .3) * keep;
      tint = stemC;
      gNrm = normalize(gN + cross(sv, tan3) * .3);
    } else {
      float al = position.x, headL = mix(.20, .30, r2) * (area == 3 ? 1.15 : .8), T0 = 1. - headL * (1. - al) + .0;
      vec3 base = CURVE(T0) * h, ax = TANG(T0);
      vec3 oa = normalize(cross(ax, vec3(.31, .2, .9))), ob = cross(ax, oa);
      vec3 outD = oa * cos(aPart.y) + ob * sin(aPart.y);
      float open = area == 3 ? mix(.45, 1.0, r3) : mix(.12, .85, r3 * r3);
      float L = mix(.040, .017, al) * (area == 3 ? .88 : 1.) * mix(.75, 1.25, r1) * smoothstep(.1, .5, h) * mix(1., 1.9, farK);
      vec3 sp = normalize(ax * (1.15 - open * .55) + outD * open * .8 - vec3(0, .25, 0) * open);
      vec3 wv = normalize(cross(sp, toCam) + 1e-4);
      off = base + (sp * position.y * L + wv * position.z * max(L * .115, px * .42)) * keep;
      tint = headC * mix(.8, 1.25, fract(aPart.y * 3.7 + r1));
      gNrm = normalize(gN * .8 + outD * .7);
      trans = 1.3; aoY = 1.;
    }
  #endif

  #ifdef FLOWER
    // which flower: mostly one kind per drift
    float kind = fract(gNoise(root * .21 + 77.) * 2.3 + r3 * .32 + float(area) * .19);
    vec3 pc, ec; float R, fat, cup, few = 0.;
    if (kind < .40) { pc = vec3(.74, .73, .69); ec = vec3(.62, .38, .03); R = .034; fat = .20; cup = -.05 + .3 * r1; }
    else if (kind < .66) { pc = vec3(.72, .50, .025); ec = vec3(.46, .30, .02); R = .022; fat = .55; cup = .65; few = 1.; }
    else if (kind < .80) { pc = vec3(.62, .050, .022); ec = vec3(.03, .025, .02); R = .042; fat = .78; cup = .6; few = 1.; }
    else if (kind < .92) { pc = vec3(.30, .10, .44); ec = vec3(.16, .04, .22); R = .027; fat = .17; cup = .75; }
    else { pc = vec3(.13, .20, .62); ec = vec3(.08, .06, .30); R = .026; fat = .24; cup = .35; }
    if (aPart.x < .5) {
      off += sv * side * max(w * .5, px * .28) * keep;
      tint = areaTint(root, area) * 1.15;
      gNrm = normalize(gN + cross(sv, tan3) * .3);
    } else {
      vec3 base = CURVE(1.) * h, ax = normalize(TANG(1.) + vec3(0, .8, 0) + toCam * .35 + vec3(r2 - .5, 0, r4 - .5) * .8);
      vec3 oa = normalize(cross(ax, vec3(.31, .2, .9))), ob = cross(ax, oa);
      R *= mix(.8, 1.2, r2) * smoothstep(.02, .2, h) * mix(1., 1.5, farK) * keep;
      if (aPart.x < 1.5) {
        float a = aPart.y + r1 * 6.28; vec3 rd = oa * cos(a) + ob * sin(a), td = ob * cos(a) - oa * sin(a);
        float drop = few * mod(position.z, 2.);
        float rr = position.x * R * (1. - drop) * (1. - .12 * fract(position.z * .37 + r3));
        off = base + rd * rr * cos(cup) + ax * rr * sin(cup) * position.x + td * position.y * fat * R * (1. - drop);
        tint = pc * mix(.72, 1.05, position.x) * mix(.9, 1.1, r4);
        gNrm = normalize(ax + gN * .4 - rd * sin(cup) * .5);
        trans = 1.5;
      } else {
        off = base + (oa * cos(position.z) + ob * sin(position.z)) * position.x * R * .30 + ax * (position.y * R * .22 + R * .05);
        tint = ec; gNrm = normalize(ax + (oa * cos(position.z) + ob * sin(position.z)) * position.x * .8);
      }
      aoY = 1.;
    }
  #endif

  #ifdef WEED
    bool clover = aPart.x > .5;
    float patchy = gNoise(root * (clover ? .5 : .3) + 130.);
    if (clover) {
      // clover also lives on, low, in the mown lawn
      h = (max(min(max(s.full * s.r, s.fringe) * .55, .16), .034 * step(.05, s.g))) * mix(.8, 1.2, r1) * keep;
      if (patchy < .60 + .1 * r2 || h < .01) return;
      vec3 base = vec3(dirV.x * h * .3, h, dirV.y * h * .3);
      if (aPart.x > 1.5) { off = base * t + sv * side * .0014; tint = areaTint(root, area); }
      else {
        float a = position.z * 2.094 + r1 * 6.28; vec3 rd = vec3(cos(a), .12, sin(a)), td = vec3(-sin(a), 0, cos(a));
        float L = mix(.014, .022, r2) * keep;
        off = base + rd * position.y * L + td * side * L * .52 + vec3(0, abs(side) * L * .18, 0);
        tint = mix(vec3(.050, .125, .030), vec3(.085, .165, .045), r3) * (1. + .35 * smoothstep(.4, .7, position.y));
      }
      gNrm = normalize(gN + vec3(r2 - .5, 0, r3 - .5) * .6);
      aoY = 1.;
    } else {
      if (patchy + r4 * .3 < .64) return;
      float a = position.z * .8976 + r1 * 6.28 + sin(position.z * 9.) * .25;
      vec3 rd = vec3(cos(a), 0, sin(a)), td = vec3(-sin(a), 0, cos(a));
      vSide = side * .55;
      float L = min(h * .8, .27) * mix(.7, 1.1, r2) * mix(.75, 1.15, fract(position.z * .37 + r1)), open = mix(.45, .85, r3);
      L *= smoothstep(.02, .1, h);
      float wl = L * mix(.14, .22, r2) * sin(3.1416 * pow(clamp(t * .93 + .05, 0., 1.), .8));
      off = rd * L * t * open + vec3(0, L * (t * 1.05 - open * .85 * t * t), 0) + vec3(bend.x, 0, bend.y) * t * t * L;
      off += td * side * wl + vec3(0, abs(side) * wl * .45, 0);
      tint = mix(vec3(.062, .118, .024), vec3(.100, .148, .032), r3) * mix(.8, 1.15, t) * (1. + .25 * (1. - abs(side))) ;
      tint = mix(tint, vec3(.20, .09, .035), step(.8, fract(position.z * .61 + r2)) * smoothstep(.4, 1., t) * .7);
      gNrm = normalize(gN * .8 + rd * (t - .3) * .8 - td * side * .5);
      aoY = t;
    }
    trans = .8;
  #endif

  gPos = vec3(root.x, gd.x - .008, root.y) + off;
  float y = max(off.y, 0.);
  float sun, ao;
  #ifdef TURF
    ao = mix(.42, 1., t); sun = sunThrough(root, .05, AREA_H[area] * .86, area, 0.) * mix(.5, 1.1, t);
    trans = .55;
  #else
    ao = mix(.20, 1., smoothstep(0., .92, y / max(canopy * .86, .03)));
    sun = sunThrough(root + off.xz * .5, y, AREA_H[min(area, 3)] * .86, area, canopy);
    // spread the light a little: single blades are never fully black
    sun = mix(.08, 1., sun);
  #endif
  vCol = max(mix(vec3(dot(tint, vec3(.25, .65, .1))), tint, 1.02), 0.);
  vLit = vec4(sun, ao, trans * mix(.45, 1., aoY), d);
}
`;

const SHADE_PARS = /* glsl */ `
varying vec3 vCol; varying vec4 vLit; varying float vSide;
uniform vec3 uSunColor;
`;
/** Runs after three's own lights: grass shadowing, then light shining through the blade. */
const SHADE = /* glsl */ `
#include <lights_fragment_end>
{
  vec3 sunLight = uSunColor;
  // one sun, or the two shadow cascades of one sun that src/env sets up
  #if NUM_DIR_LIGHTS == 1 || NUM_DIR_LIGHT_SHADOWS == 2
    sunLight = directLight.color;
  #endif
  reflectedLight.directDiffuse *= gLit.x; reflectedLight.directSpecular *= gLit.x * gLit.y * .55;
  reflectedLight.indirectDiffuse *= gLit.y;
  #ifdef STANDARD
    reflectedLight.indirectSpecular *= gLit.y * gLit.y * .5;
  #endif
  vec3 sunV = normalize((viewMatrix * vec4(uSunDir, 0.)).xyz);
  float through = max(dot(-geometryViewDir, sunV), 0.);
  through = .10 + .85 * through * through + 1.3 * pow(through, 8.);
  reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.08, 1.08, .62) * sunLight * (RECIPROCAL_PI * through * gLit.z * gLit.x);
}
`;

export function plantMaterial(kind: Kind, uniforms: Uniforms, cheap: boolean): THREE.Material {
  const m = cheap ? new THREE.MeshLambertMaterial() : new THREE.MeshStandardMaterial({ roughness: kind === 'FLOWER' || kind === 'SEED' ? 0.9 : 0.62, metalness: 0 });
  m.side = THREE.DoubleSide;
  m.defines = { ...m.defines, [kind]: 1, SUN_STEPS: cheap ? 2 : 4 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + SITE + PLANT_VERT)
      .replace('#include <beginnormal_vertex>', 'plant();\nvec3 objectNormal = gNrm;')
      .replace('#include <begin_vertex>', 'vec3 transformed = gPos;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunDir;\n' + SHADE_PARS)
      .replace('#include <color_fragment>', `diffuseColor.rgb = vCol;
        #if defined(BLADE) || defined(TURF) || defined(WEED)
          diffuseColor.rgb *= 1. + (.16 - .34 * smoothstep(.0, .35, abs(vSide)) + .30 * smoothstep(.5, 1., abs(vSide))) * (1. - smoothstep(2., 7., vLit.w));
        #endif
        vec4 gLit = vLit;`)
      // normals are bent toward the sky already; flipping them for back faces would black out half the field
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', SHADE);
  };
  m.customProgramCacheKey = () => 'grass' + kind + cheap;
  return m;
}

/** The turf under and between the blades, which rises to stand in for the canopy beyond grassDistance. */
export function skinMaterial(uniforms: Uniforms, cheap: boolean): THREE.Material {
  const m = cheap ? new THREE.MeshLambertMaterial() : new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
  m.defines = { ...m.defines, SKIN: 1, SUN_STEPS: cheap ? 3 : 6 };
  m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -2;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute float aArea; uniform float uDist;
varying vec4 vSkin; varying float vArea;
` + SITE)
      .replace('#include <begin_vertex>', `
        vec3 transformed = position;
        float dC = distance(cameraPosition, position);
        vec4 raw = texture2D(uCut, maskUv(position.xz));
        float cover = raw.r * AREA_H[int(aArea + .5)];
        float lift = max(0., cover - .08) * .72 * smoothstep(uDist * .6, uDist * .96, dC);
        transformed.y += .006 + dC * .0007 + lift;
        vSkin = vec4(position.x, position.z, lift, dC); vArea = aArea;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
${SHADE_PARS.replace('varying vec3 vCol; varying vec4 vLit; varying float vSide;', '')}
varying vec4 vSkin; varying float vArea; uniform sampler2D uTurf; uniform float uDist;
` + SITE)
      .replace('#include <color_fragment>', `
        int area = int(vArea + .5); vec2 xz = vSkin.xy;
        Site s = siteAt(xz, area);
        vec2 tA = texture2D(uTurf, xz * 1.35).rg, tB = texture2D(uTurf, vec2(xz.x * .8 - xz.y * .6, xz.x * .6 + xz.y * .8) * .37).rg;
        float cov = max(s.g * 2.2, s.fringe * 4.);
        if (cov < .10 + .42 * tA.r + .30 * gNoise(xz * 5.)) discard;
        float mown = s.g > .02 ? 1. - smoothstep(.17, .3, s.r) : 0.;
        float farK = smoothstep(uDist * .55, uDist * .95, vSkin.w), canopy = max(s.full * s.r, s.fringe);
        vec3 toCam = normalize(cameraPosition - vec3(xz.x, 0., xz.y));
        float lum = tA.r * .62 + tB.r * .38, hue = tA.g;
        vec3 mownC = mownTint(xz, area) * mix(.42, 1.6, lum) * stripe(s.dir, toCam) * mix(.60, .97, smoothstep(2.5, 11., vSkin.w));
        mownC = mix(mownC, mownC * vec3(1.18, 1.05, .82), hue * .45);
        vec3 longC = areaTint(xz, area) * mix(mix(.12, 1.7, tA.r * tA.r * 1.5), mix(.42, 1.5, tB.r * .7 + tA.r * .3), smoothstep(3., 12., vSkin.w));
        // tussocks and gaps, still visible where the fibre texture has averaged out
        float tus = gNoise(xz * 1.7) * .5 + gNoise(xz * 4.3 + 5.) * .5;
        longC *= mix(1., mix(.45, 1.55, smoothstep(.2, .8, tus)), farK);
        longC = mix(longC, STRAW * mix(.5, 1.1, tB.g), area == 3 ? .18 : .10);
        diffuseColor.rgb = mix(longC, mownC, mown);
        vec4 gLit;
        float yy = max(vSkin.z, .02);
        float sunIn = sunThrough(xz, yy, AREA_H[area] * .86, area, canopy);
        gLit.x = mix(mix(.10, 1., sunIn), sunIn, mown);
        gLit.x = mix(gLit.x, 1., farK * (1. - mown) * .75);
        gLit.y = mix(mix(.24, .80, farK), mix(.72, .95, smoothstep(4., 20., vSkin.w)), mown);
        gLit.z = mix(.75 * farK, .35, mown); gLit.w = vSkin.w;`)
      .replace('#include <lights_fragment_end>', SHADE);
  };
  m.customProgramCacheKey = () => 'grassSkin' + cheap;
  return m;
}
