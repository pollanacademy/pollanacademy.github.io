/** One material for skin, eyes, hair, cloth and shoes: plain clean colours with a soft, slightly painted variation, lit like the rest of the town. */
import * as THREE from 'three';
import { NOISE_FAST, NOISE_UNIFORMS } from '../../core/noise.ts';

export const ZONE = { skin: 0, eye: 1, mouth: 2, teeth: 3, hair: 4, top: 5, rib: 6, bottom: 7, shoe: 8, sole: 9, lace: 10, button: 11 } as const, ZONES = 12;
export interface Tones2 { pal: { value: THREE.Color[] }; /** closed lids, open mouth, smile, jeans */ face: { value: THREE.Vector4 }; /** middle of the right eye at rest; colour of the lips, 0 to 1 */ eye: { value: THREE.Vector4 }; /** brow: height, thickness, tilt, strength */ brow: { value: THREE.Vector4 } }
export function material2(rich: boolean): THREE.MeshStandardMaterial & { tones: Tones2 } {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }) as THREE.MeshStandardMaterial & { tones: Tones2 };
  const t: Tones2 = m.tones = { pal: { value: Array.from({ length: ZONES }, () => new THREE.Color(1, 1, 1)) }, face: { value: new THREE.Vector4() }, eye: { value: new THREE.Vector4(0.031, 1.61, 0.12, 0.5) }, brow: { value: new THREE.Vector4(0.0186, 0.0050, 0.44, 0.82) } };
  if (rich) m.defines = { ...m.defines, RICH: 1 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, NOISE_UNIFORMS); sh.uniforms.uPal = t.pal; sh.uniforms.uFace = t.face; sh.uniforms.uEye = t.eye; sh.uniforms.uBrow = t.brow;
    const sw = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error('shader chunk missing: ' + a); return s.replace(a, b); };
    let v = sh.vertexShader; v = sw(v, '#include <common>', '#include <common>\nattribute vec4 aSurf; attribute vec4 aBlink, aOpen, aSmile; uniform vec4 uFace; varying vec3 vRest; varying vec3 vS, vT; varying vec2 vQ; flat varying int vZ;');
    v = sw(v, '#include <begin_vertex>', '#include <begin_vertex>\nint zone = int(aSurf.x + .5); if (zone != 4) transformed += .024*(aBlink.xyz*uFace.x + aOpen.xyz*uFace.y + aSmile.xyz*uFace.z);');
    sh.vertexShader = sw(v, '#include <project_vertex>', '#include <project_vertex>\nvRest = vec3(position.xy, -position.z); vS = aSurf.yzw/255.; vZ = int(aSurf.x + .5); vQ = uv; vT = zone == 4 ? (modelViewMatrix*skinMatrix*vec4(aBlink.xyz, 0.)).xyz : vec3(0.);');
    let f = sh.fragmentShader; f = sw(f, '#include <common>', `#include <common>\nuniform vec3 uPal[${ZONES}]; uniform vec4 uFace, uEye, uBrow; varying vec3 vRest; varying vec3 vS, vT; varying vec2 vQ; flat varying int vZ;\n${NOISE_FAST}\n${PAINT}`);
    f = sw(f, '#include <map_fragment>', 'float pR = .8; vec3 pE = vec3(0.); diffuseColor.rgb = paint(pR, pE);');
    f = sw(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = pR;');
    f = sw(f, '#include <normal_fragment_maps>', `vec3 hairT = vec3(0.);
      if (vZ == 4) { hairT = normalize(vT + 1e-6); vec3 sd = normalize(cross(normal, hairT)); float s1 = gNoise(vec2(vQ.x*11., vQ.y*1.5)) - .5, s2 = gNoise(vec2(vQ.x*31., vQ.y*2.)) - .5; normal = normalize(normal - hairT*dot(normal, hairT)*.6 + sd*(s1*.40 + s2*.16)); }`);
    f = sw(f, '#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      if (vZ == 0) { float nl = dot(normal, directLight.direction), s = saturate(nl); reflectedLight.directDiffuse += directLight.color*diffuseColor.rgb*RECIPROCAL_PI*vec3(.095, .042, .022)*smoothstep(-.10, .25, nl)*(1. - smoothstep(.2, .8, nl)); }
      if (vZ == 4) { vec3 H = normalize(directLight.direction + normalize(vViewPosition)); float th = dot(hairT, H); float st = pow(max(0., 1. - th*th), 16.); reflectedLight.directSpecular *= .25; reflectedLight.directDiffuse += directLight.color*(diffuseColor.rgb*.9 + .012)*st*smoothstep(-.1, .4, dot(normal, directLight.direction))*(.55 + .5*gNoise(vec2(vQ.x*7., 3.)))*.62; }
      #endif`);
    f = sw(f, '#include <emissivemap_fragment>', 'totalEmissiveRadiance += pE;');
    f = sw(f, '#include <aomap_fragment>', 'float ao = vS.x; if (vZ == 4) ao = mix(ao, 1., .15)*mix(.55, 1., smoothstep(.0, .35, vQ.y)); vec3 bleed = vZ == 0 ? pow(vec3(ao), vec3(.86, 1., 1.04)) : vec3(ao); reflectedLight.indirectDiffuse *= bleed; reflectedLight.indirectSpecular *= ao*(vZ == 0 || vZ == 4 ? .6 : 1.); reflectedLight.directDiffuse *= mix(.62, 1., ao);');
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'person2' + (rich ? 1 : 0); return m;
}
const PAINT = /* glsl */ `
vec3 paint(inout float r, inout vec3 glow){
  vec3 c = uPal[vZ], p = vRest; float big = gNoise(vec2(p.x + p.z*.6, p.y)*9. + 3.)*.6 + gNoise(vec2(p.x - p.z, p.y + p.z)*23.)*.4;
  if (vZ == 0) {
    vec3 F = vec3(abs(p.x) - uEye.x, p.y - uEye.y, p.z - uEye.z); r = .56; vec3 base = c;
    float head = smoothstep(-.17, -.12, F.y)*step(abs(p.x), .12);
    c *= mix(vec3(1.05, 1.02, .97), vec3(.94, .955, .98), big);
    // warm cheeks, nose and ears; a cooler, darker eye socket and jaw
    float ch = exp(-dot(F.xy - vec2(.012, -.036), F.xy - vec2(.012, -.036))/.00042)*smoothstep(-.05, -.01, F.z), no = exp(-(p.x*p.x + (F.y + .040)*(F.y + .040))/.00022)*smoothstep(-.02, .01, F.z), ear = smoothstep(.034, .046, F.x)*smoothstep(-.05, -.03, F.y)*smoothstep(.03, .01, F.y);
    c = mix(c, base*vec3(1.10, .77, .71), head*(ch*.72 + no*.50 + ear*.40));
    float so = exp(-dot(F.xy*vec2(1., 1.25), F.xy*vec2(1., 1.25))/.00030)*smoothstep(-.03, .0, F.z); c *= 1. - head*so*vec3(.16, .20, .20);
    c = mix(c, base*vec3(.93, .46, .45), vS.y*uEye.w); r = mix(r, .50, vS.y);
    // brows: strokes that follow the bone, dense inside, thin at the end
    float bx = clamp((F.x + .0155)/.041, 0., 1.), by = F.y - uBrow.x - uBrow.z*(.0165*bx - .021*bx*bx*bx) , th = uBrow.y*(.72 + .62*bx - 1.15*bx*bx*bx), st = gNoise(vec2(F.x*900. + by*520., by*260.)); float br = smoothstep(th, th*.35, abs(by) + th*.38*(st - .5))*smoothstep(-.0185, -.0115, F.x)*smoothstep(.0275, .0205, F.x)*smoothstep(-.03, -.01, F.z)*head;
    c = mix(c, uPal[4]*.9 + base*.06, br*uBrow.w); r = mix(r, .8, br);
    c = mix(c, uPal[4]*.25, vS.z*.96);
    // the scalp shows the colour of the hair, and gives way strand by strand at the line
    float sc = vQ.x + (gNoise(vec2(p.x*330., p.y*90. + p.z*200.)) - .5)*.30; float hs = smoothstep(.50, .74, sc)*smoothstep(.30, .55, vQ.x); c = mix(c, uPal[4]*.55, hs); r = mix(r, .72, hs);
  } else if (vZ == 1) {
    vec2 q = vQ; float d = length(q), a = atan(q.y, q.x); r = .10; vec3 ir = c; float in_ = smoothstep(.50, .45, d);
    vec3 w = vec3(.82, .79, .74)*mix(1., .80, smoothstep(.45, .95, abs(q.x))); w = mix(w, w*vec3(1., .80, .74), smoothstep(.55, .95, abs(q.x))*.6);
    ir *= .75 + .8*gNoise(vec2(a*5., d*3.)); ir = mix(ir*1.5, ir*.30, smoothstep(.28, .49, d)); ir = mix(ir, vec3(.004), smoothstep(.215, .185, d));
    c = mix(w, ir, in_); c *= mix(1., .42, smoothstep(.05, .50, q.y)); // the lid throws a shadow
    glow = vec3(.80, .78, .72)*.80*smoothstep(.125, .085, length(q - vec2(-.15, .17)));
  } else if (vZ == 3) { r = .35; c = vec3(.62, .58, .50)*smoothstep(.02, .25, uFace.y); }
  else if (vZ == 4) {
    float s = gNoise(vec2(vQ.x*9., vQ.y*.8)), s2 = gNoise(vec2(vQ.x*27., vQ.y*1.6 + 7.)), nt = gNoise(vec2(vQ.x*8., 5.)), e = abs(fract(vQ.x*.5)*4. - 1.); // 0 in the middle of a clump, 1 at its edge
    float tip = smoothstep(.62, 1., vQ.y); if (e*.40 + nt*.55*tip + tip*tip*.42 > .86) discard;
    c *= (.80 + .34*s)*(.90 + .18*s2)*(.84 + .32*vS.y); c = mix(c, c*vec3(1.5, 1.18, .95), tip*.35); r = .52;
  } else if (vZ == 5 || vZ == 6 || vZ == 7) {
    r = .88; c *= mix(vec3(1.06, 1.04, 1.), vec3(.92, .935, .97), big);
    if (vZ == 7 && uFace.w > .5) { // denim: worn pale on thigh and knee, dark at the seams
      float leg = abs(p.x) - .088, wear = smoothstep(.055, .0, abs(leg))*smoothstep(-.01, .06, p.z)*(smoothstep(.88, .74, p.y)*smoothstep(.40, .56, p.y)); c = mix(c, c*1.75 + .012, wear*(.42 + .3*big)); float tw = gNoise(vec2(p.x + p.y*.6, p.y)*vec2(900., 260.)); c *= .88 + .24*tw; float seam = smoothstep(.0045, .001, abs(p.z + .008))*step(.03, leg)*step(p.y, .9); c *= 1. - .30*seam; }
    float hemA = vS.y; if (vZ != 6) { float s = smoothstep(.035, .012, abs(hemA - .60)); c *= 1. - .07*s; c *= 1. - .05*smoothstep(.58, .64, hemA); }
    if (vZ == 6) c *= .97 + .05*step(.5, fract(vQ.x*60.))*0.;
  } else if (vZ == 8) { r = .62; float heel = smoothstep(.09, .07, vQ.x), toe = smoothstep(.80, .83, vQ.x - (vQ.y - .4)*.12), wave = smoothstep(.02, .0, abs(vQ.y - .42 - .16*sin(vQ.x*5.2 - 1.)) - .055)*smoothstep(.28, .34, vQ.x)*smoothstep(.66, .60, vQ.x); c = mix(c, uPal[11], max(heel*.9, wave)*.9); c *= 1. - .10*toe; c *= .93 + .12*big; }
  else if (vZ == 9) { r = .75; c *= .90 + .14*big; c *= 1. - .35*smoothstep(.12, .0, vQ.y); c *= 1. - .22*smoothstep(.06, .0, abs(vQ.y - .55)); }
  else { r = .6; }
  if (!gl_FrontFacing && vZ > 4) c *= .55;
  return c;
}`;
