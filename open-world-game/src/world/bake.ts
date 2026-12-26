/**
 * All surface textures, drawn once on the GPU into two texture arrays.
 *   albedo: rgb = colour (sRGB), a = tint mask for building layers, height for ground layers
 *   normal: rg = tangent normal, b = roughness, a = cavity (0 deep .. 1 proud)
 * One array for everything means one material, so static geometry merges freely.
 */
import * as THREE from 'three';

export const L = {
  wood: 0, paint: 1, brick: 2, plaster: 3, rubble: 4, stone: 5, tile: 6, metal: 7, bark: 8, clip: 9, plain: 10, leafy: 11,
  gravel: 12, dirt: 13, turf: 14, thatch: 15,
  asphalt: 16, flags: 17, setts: 18, sand: 19, deco: 20, louvre: 21,
  granite: 22, relief: 23, concrete: 24,
} as const;
export const LAYERS = 25;
/** Metres covered by one repeat, [u, v]. */
export const TILE: [number, number][] = [
  [2, 0.5], [2, 0.5], [2.025, 1.8], [3, 3], [1.75, 1.75], [1.5, 1.5], [0.7, 0.7], [1, 1], [1.2, 0.8], [0.8, 0.8], [0.6, 0.6], [1.2, 1.2],
  [1.5, 1.5], [2.2, 2.2], [1.1, 1.1], [1.6, 1.6],
  [2.6, 2.6], [2.4, 2.4], [1.32, 1.32], [2.4, 2.4], [0.8, 0.8], [0.6, 0.5],
  [2.4, 2.4], [1.6, 1.6], [3.2, 3.2],
];

const HEAD = /* glsl */ `
precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
uniform float uMode; uniform vec2 uTile; uniform float uTexel;
float hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hs2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vn(vec2 p, vec2 n){ vec2 i = floor(p), f = p - i; f = f*f*f*(f*(f*6.-15.)+10.);
  vec2 a = mod(i, n), b = mod(i + 1., n);
  return mix(mix(hs(a), hs(vec2(b.x,a.y)), f.x), mix(hs(vec2(a.x,b.y)), hs(b), f.x), f.y); }
float fb(vec2 p, vec2 n){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a*vn(p, n); p = p*2. + n*3.; n *= 2.; a *= .5; } return s/.96875; }
float fb3(vec2 p, vec2 n){ float s = 0., a = .5; for (int i = 0; i < 3; i++){ s += a*vn(p, n); p = p*2. + n*3.; n *= 2.; a *= .5; } return s/.875; }
/* cellular noise: x = f1, y = f2, zw = cell id; d = offset to the cell point */
vec4 vor(vec2 p, vec2 n, float jit, out vec2 d){
  vec2 i = floor(p), f = p - i; float a = 9., b = 9.; vec2 id = vec2(0.); d = vec2(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(x, y), c = mod(i + g, n), r = g + .5 + (hs2(c + 7.) - .5)*jit - f; float q = dot(r, r);
    if (q < a){ b = a; a = q; id = c; d = r; } else if (q < b) b = q; }
  return vec4(sqrt(a), sqrt(b), id); }
float edge(vec2 p, vec2 n, float jit, out vec2 id){
  vec2 i = floor(p), f = p - i, mr = vec2(0.), mg = vec2(0.); float a = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(x, y), r = g + .5 + (hs2(mod(i + g, n) + 7.) - .5)*jit - f; float q = dot(r, r);
    if (q < a){ a = q; mr = r; mg = g; } }
  id = mod(i + mg, n); a = 9.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){
    vec2 g = mg + vec2(x, y), r = g + .5 + (hs2(mod(i + g, n) + 7.) - .5)*jit - f;
    if (dot(mr - r, mr - r) > 1e-5) a = min(a, dot(.5*(mr + r), normalize(r - mr))); }
  return a; }
/* a blade lying in each cell: x = top height, y = id, z = along */
vec3 blades(vec2 p, vec2 n, float len, float wid, float seed, float spread){
  vec2 i = floor(p), f = p - i; vec3 r = vec3(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 g = vec2(x, y), c = mod(i + g, n) + seed, q = f - g - hs2(c);
    float a = (hs(c + 3.7) - .5)*spread, k = hs(c + 9.1); vec2 t = vec2(cos(a), sin(a));
    float u = dot(q, t), v = dot(q, vec2(-t.y, t.x)) + u*u*(k - .5)*.8; float w = wid*(1. - pow(abs(u)/len, 2.));
    if (abs(u) < len && abs(v) < w){ float z = .3 + .7*hs(c + 5.3) - .25*abs(v)/w; if (z > r.x) r = vec3(z, k, u/len); } }
  return r; }
void surf(vec2 uv, out vec3 c, out float a, out float h, out float r, out float k){
  a = 1.; h = 0.; r = .8; k = 1.; c = vec3(.5);
`;
const TAIL = /* glsl */ `
}
void main(){
  vec3 c; float a, h, r, k; surf(vUv, c, a, h, r, k);
  if (uMode < .5){ o = vec4(clamp(c, 0., 1.), clamp(a, 0., 1.)); return; }
  vec3 cc; float aa, hx, hy, rr, kk; float e = uTexel;
  surf(vUv + vec2(e, 0.), cc, aa, hx, rr, kk); surf(vUv + vec2(0., e), cc, aa, hy, rr, kk);
  vec3 n = normalize(vec3((h - hx)/(e*uTile.x), (h - hy)/(e*uTile.y), 1.));
  o = vec4(n.xy*.5 + .5, clamp(r, 0., 1.), clamp(k, 0., 1.));
}`;

/** Heights are in metres, so slopes come out right for each tile size. */
const SURF: string[] = [
  /* wood: weathered plank, grain along u */ `
  float w = fb3(uv*vec2(3.,5.), vec2(3.,5.)); vec2 d; vec4 q = vor(uv*vec2(3.,2.), vec2(3.,2.), .8, d);
  float kd = length(d*vec2(.66,.25)); float kn = step(.62, hs(q.zw + 2.))*exp(-kd*kd/.0009);
  float g = uv.y*22. + w*6. + kn*2.5; float ring = pow(.5 + .5*sin(6.28318*g), .7);
  float fi = vn(uv*vec2(16.,260.), vec2(16.,260.)), f2 = vn(uv*vec2(60.,420.) , vec2(60.,420.));
  float cr = smoothstep(.05, .0, abs(vn(uv*vec2(3.,26.), vec2(3.,26.)) - .5))*smoothstep(.5, .7, vn(uv*vec2(6.,9.) + 3., vec2(6.,9.)));
  h = ring*.0007 + fi*.0006 + f2*.0003 - cr*.003 + kn*.0008;
  c = mix(vec3(.40,.29,.185), vec3(.72,.585,.42), ring*.4 + fi*.4 + f2*.2);
  float gr = smoothstep(.3, .75, fb(uv*vec2(4.,6.) + 5., vec2(4.,6.)));
  c = mix(c, vec3(.60,.56,.50)*(.66 + .5*fi), .25 + gr*.6); c *= mix(1., .35, kn)*mix(1., .3, cr);
  c *= .82 + .36*vn(uv*vec2(2.,7.), vec2(2.,7.)); r = .78 + .15*fi; k = 1. - cr*.8 - .25*(1. - fi);`,
  /* paint: brushed gloss with chips down to bare wood (a = 0 in the chips) */ `
  float fi = vn(uv*vec2(10.,180.), vec2(10.,180.)), g = fb(uv*vec2(8.,18.), vec2(8.,18.)), w = fb3(uv*vec2(3.,3.) + 9., vec2(3.));
  float ch = smoothstep(.715, .735, g + .12*(w - .5) + .08*(fi - .5));
  float rim = smoothstep(.69, .715, g + .12*(w - .5) + .08*(fi - .5))*(1. - ch);
  h = mix(.0011 + fi*.00022, fi*.0005, ch);
  c = mix(vec3(.86)*(.93 + .07*fi)*mix(1., .86, w*w), mix(vec3(.36,.30,.23), vec3(.58,.52,.44), fi), ch); c *= 1. - .12*rim;
  a = 1. - ch; r = mix(.46 + .16*w, .88, ch); k = 1. - .35*ch;`,
  /* brick: Flemish bond, 24 courses by 6 pairs */ `
  float row = floor(uv.y*24.), fy = fract(uv.y*24.); float x = uv.x*6. + mod(row, 2.)*.5, pr = floor(x), fx = fract(x);
  float hd = step(.667, fx); float bx = hd > .5 ? (fx - .667)/.333 : fx/.667, bw = hd > .5 ? .1125 : .225;
  vec2 id = vec2(mod(pr, 6.)*2. + hd, row); vec2 rnd = hs2(id + 3.);
  float wob = (fb3(uv*vec2(40.,36.), vec2(40.,36.)) - .5)*.010;
  float ex = min(bx, 1. - bx)*bw, ey = min(fy, 1. - fy)*.075; float e = min(ex, ey) - .0052 + wob - (rnd.y*.0012);
  float cor = length(max(vec2(.009) - vec2(ex, ey), 0.)); e -= cor*.35;
  float m = smoothstep(-.0004, .0026, e); float n = fb(uv*vec2(50.,46.), vec2(50.,46.)), pit = smoothstep(.70, .76, vn(uv*vec2(230.,210.), vec2(230.,210.)));
  vec3 b = mix(vec3(.34,.115,.052), vec3(.47,.20,.092), rnd.x); b = mix(b, vec3(.19,.075,.052), step(.80, rnd.y)); b = mix(b, vec3(.50,.29,.155), step(rnd.y, .10));
  b *= .72 + .56*n; b = mix(b, vec3(.52,.44,.35), smoothstep(.62, .80, fb(uv*vec2(9.,8.), vec2(9.,8.)))*.35*n);
  vec3 mo = mix(vec3(.40,.35,.27), vec3(.56,.50,.40), n);
  c = mix(mo, b*(1. - .45*pit), m); h = m*(.0045 + rnd.x*.0014 + n*.0012 - pit*.0010) + (1. - m)*n*.0016;
  r = mix(.96, .84, m); k = mix(.45, 1., m); a = 1.;`,
  /* plaster: limewash over trowelled render */ `
  float t = fb(uv*vec2(5.,5.), vec2(5.)), s = fb(uv*vec2(26.,26.), vec2(26.)), f = vn(uv*vec2(420.), vec2(420.));
  vec2 id; vec2 wv = uv*vec2(4.,3.) + .35*vec2(fb3(uv*6., vec2(6.)), fb3(uv*6. + 3., vec2(6.))); float ed = edge(wv, vec2(4.,3.), .9, id);
  float cr = smoothstep(.007, .0, ed)*smoothstep(.52, .62, fb3(uv*3. + 1.7, vec2(3.)));
  h = t*.012 + s*.0034 + f*.0004 - cr*.0025; float bl = smoothstep(.45, .75, fb(uv*3. + 8., vec2(3.)));
  c = vec3(.80,.78,.73)*(.88 + .16*s)*(.90 + .16*t); c = mix(c, c*vec3(.84,.79,.68), bl*.6); c *= 1. - .5*cr;
  r = .93; k = 1. - cr*.6;`,
  /* rubble: coursed field stone in lime mortar */ `
  vec2 wv = uv*vec2(7.,13.) + vec2(.40,.34)*(vec2(fb3(uv*5., vec2(5.)), fb3(uv*5. + 2.3, vec2(5.))) - .5)*2.; vec2 id; float ed = edge(wv, vec2(7.,13.), .72, id);
  float n = fb(uv*vec2(22.,22.), vec2(22.)), f = fb3(uv*90., vec2(90.)); vec2 rd = hs2(id + 1.);
  float e = ed - .05 - .05*n; float m = smoothstep(.0, .05, e), dome = smoothstep(.0, .30, e);
  vec3 s = mix(vec3(.43,.345,.225), vec3(.31,.295,.255), smoothstep(.3, .7, rd.x)); s = mix(s, vec3(.32,.215,.13), step(.82, rd.y)); s = mix(s, vec3(.55,.49,.38), step(rd.y, .16));
  s *= .62 + .5*n + .28*f; float li = smoothstep(.63, .70, fb(uv*vec2(12.) + 4., vec2(12.))); s = mix(s, vec3(.50,.49,.38), li*.5);
  c = mix(vec3(.27,.235,.175)*(.7 + .5*f), s, m); h = m*(.010 + dome*.020 + rd.x*.010 + n*.010 + f*.002) + (1. - m)*f*.004;
  r = .9; k = mix(.30, 1., smoothstep(-.02, .14, e));`,
  /* stone: sawn or tooled limestone */ `
  float n = fb(uv*vec2(9.), vec2(9.)), f = fb3(uv*70., vec2(70.)); float p = smoothstep(.70, .80, vn(uv*110., vec2(110.)))*smoothstep(.4, .6, vn(uv*14., vec2(14.)));
  h = n*.005 + f*.0016 - p*.0025; c = mix(vec3(.46,.42,.34), vec3(.63,.585,.48), n*.7 + f*.3);
  float li = smoothstep(.60, .66, fb(uv*vec2(8.) + 7., vec2(8.)))*smoothstep(.35, .6, f); c = mix(c, mix(vec3(.36,.35,.29), vec3(.60,.52,.27), hs(floor(uv*8.))), li*.55);
  c *= 1. - .22*p; r = .88; k = 1. - p*.3;`,
  /* tile: fired clay, tinted per tile */ `
  float n = fb(uv*vec2(5.), vec2(5.)), f = fb3(uv*48., vec2(48.)); float sp = smoothstep(.72, .80, vn(uv*90., vec2(90.)));
  h = n*.003 + f*.0012 - sp*.0007; c = vec3(.80,.78,.76)*(.62 + .34*n + .28*f); c = mix(c, vec3(.32,.28,.25), sp*.5);
  float li = smoothstep(.66, .72, fb(uv*vec2(7.) + 4., vec2(7.)) + .10*(f - .5));
  c = mix(c, vec3(.44,.42,.33)*(.7 + .6*f), li*.38); a = 1. - li*.3; r = .82 + .1*f; k = 1. - .3*sp;`,
  /* metal: painted or galvanised steel, rust where a = 0 */ `
  float n = fb(uv*vec2(6.), vec2(6.)), f = fb3(uv*60., vec2(60.)); float sc = smoothstep(.93, .97, vn(uv*vec2(5.,190.), vec2(5.,190.))) + smoothstep(.95, .98, vn(uv*vec2(160.,7.), vec2(160.,7.)));
  float ru = smoothstep(.645, .70, n + .16*(f - .5)); vec3 rc = mix(vec3(.16,.062,.026), vec3(.36,.155,.052), f);
  c = mix(vec3(.80)*(.86 + .18*fb3(uv*18., vec2(18.))), rc, ru); c = mix(c, vec3(.62), min(sc, 1.)*.25*(1. - ru)); a = 1. - ru;
  h = ru*f*.0016 - min(sc, 1.)*.0002 + n*.0006; r = mix(.42 + .22*f, .95, ru); k = 1. - .3*ru;`,
  /* bark: ridges along u */ `
  vec2 wv = uv*vec2(5.,16.) + vec2(0., 2.2*(fb3(uv*vec2(4.,4.), vec2(4.)) - .5)); vec2 id; float ed = edge(wv, vec2(5.,16.), .95, id);
  float n = fb(uv*vec2(20.,40.), vec2(20.,40.)); float m = smoothstep(.02, .22, ed); h = m*.012 + n*.005; c = mix(vec3(.075,.055,.04), mix(vec3(.24,.185,.13), vec3(.34,.31,.26), hs(id)), m)*(.6 + .7*n);
  r = .95; k = .25 + .75*m;`,
  /* clip: heap of fresh clippings */ `
  vec3 A = blades(uv*18., vec2(18.), .9, .075, 0., 6.3), B = blades(uv*24. + .5, vec2(24.), .9, .08, 31., 6.3), C = blades(uv*30., vec2(30.), .9, .10, 77., 6.3);
  float z = 0., id = .5; if (C.x > .0){ z = C.x*.5; id = C.y; } if (B.x*.8 > z){ z = B.x*.8; id = B.y; } if (A.x > z){ z = A.x; id = A.y; }
  c = mix(vec3(.10,.185,.030), vec3(.25,.36,.075), id); c = mix(c, vec3(.42,.38,.16), step(.88, id)); c *= .22 + .9*z; h = z*.012; r = .82; k = .3 + .7*z;`,
  /* plain: cloth, rubber, wax */ `
  float n = fb(uv*vec2(8.), vec2(8.)), f = vn(uv*140., vec2(140.)); h = f*.0003 + n*.0008; c = vec3(.86)*(.90 + .12*n + .05*f); r = .8 + .15*n;`,
  /* leafy: clipped hedge seen from outside */ `
  float z = 0., id = 0.; for (int j = 0; j < 3; j++){ float s = 13. + 4.*float(j); vec2 d; vec4 q = vor(uv*s + float(j)*.37, vec2(s), .95, d);
    float an = 6.283*hs(q.zw + 5.); vec2 t = vec2(cos(an), sin(an)), e = vec2(dot(d, t), dot(d, vec2(-t.y, t.x))*1.9); float l = 1. - length(e)*2.0; float zz = (1. - .28*float(j))*(.45 + .55*hs(q.zw + 1.));
    if (l > 0. && zz > z){ z = zz*(.75 + .25*l); id = hs(q.zw + 8.); } }
  c = mix(vec3(.045,.085,.018), vec3(.14,.205,.045), id)*(.15 + .95*z)*1.4; h = z*.018; r = .72; k = .15 + .85*z;`,
  /* gravel: rounded river stones over grit */ `
  vec2 wv = uv + .006*vec2(fb3(uv*20., vec2(20.)), fb3(uv*20. + 4., vec2(20.))); vec2 d1, d2; vec4 A = vor(wv*46., vec2(46.), .85, d1), B = vor(wv*84., vec2(84.), .9, d2);
  float ra = .30 + .20*hs(A.zw + 2.); vec2 ax = normalize(hs2(A.zw + 6.) - .5); vec2 e1 = vec2(dot(d1, ax)*.86, dot(d1, vec2(-ax.y, ax.x))*1.22); float ea = 1. - dot(e1, e1)/(ra*ra); ea = step(.22, hs(A.zw + 12.))*ea;
  float rb = .42; float eb = 1. - A.x*0. - dot(d2, d2)/(rb*rb); float ha = ea > 0. ? .35 + .65*sqrt(ea) : 0., hb = eb > 0. ? .42*sqrt(eb)*(.6 + .5*hs(B.zw)) : 0.;
  float g = fb3(uv*170., vec2(170.)); float isA = step(hb, ha); float z = max(max(ha, hb), g*.12); vec2 id = mix(B.zw + 91., A.zw, isA); vec2 rd = hs2(id + 1.); float w = hs(id + 21.);
  vec3 s = mix(vec3(.43,.355,.255), vec3(.33,.295,.245), smoothstep(.25, .75, rd.x)); s = mix(s, vec3(.54,.48,.38), step(.90, rd.y)); s = mix(s, vec3(.33,.205,.135), step(rd.y, .13)); s = mix(s, vec3(.16,.155,.15), step(.92, w));
  s *= .80 + .4*g + .12*w; float st = step(.12, z); c = mix(vec3(.20,.165,.115)*(.6 + .8*g), s*(.40 + .68*smoothstep(.1, .8, z)), st);
  a = z; h = z*.0095 + g*.0008; r = mix(.96, .80, st); k = smoothstep(.0, .55, z);`,
  /* dirt: trodden earth with grit and roots */ `
  float n = fb(uv*vec2(6.), vec2(6.)), m = fb(uv*vec2(24.) + 3., vec2(24.)), f = fb3(uv*120., vec2(120.)); vec2 d; vec4 q = vor(uv*30., vec2(30.), .9, d);
  float sr = .10 + .22*hs(q.zw); float s = step(.72, hs(q.zw + 3.))*smoothstep(sr, sr*.55, q.x); vec3 bl = blades(uv*15., vec2(15.), .8, .035, 11., 6.3);
  float bi = step(.62, bl.x)*step(.55, bl.y)*(1. - s);
  c = mix(vec3(.155,.105,.062), vec3(.30,.22,.14), n*.55 + m*.45)*(.62 + .72*f); c = mix(c, mix(vec3(.36,.32,.26), vec3(.24,.21,.18), hs(q.zw + 9.)), s); c = mix(c, vec3(.42,.34,.19), bi*.75);
  h = n*.012 + m*.010 + f*.0022 + s*.006 + bi*.002; a = .35*n + .4*m + .1*f + s*.3; r = .95 - .1*s; k = .55 + .45*m;`,
  /* turf: close-mown sward from above, near white so the shader can tint it */ `
  vec3 A = blades(uv*34., vec2(34.), .85, .10, 0., 3.2), B = blades(uv*46. + .5, vec2(46.), .85, .12, 31., 6.3), C = blades(uv*60., vec2(60.), .9, .15, 77., 6.3);
  float z = C.x*.45, id = C.y; if (B.x*.75 > z){ z = B.x*.75; id = B.y; } if (A.x > z){ z = A.x; id = A.y; }
  float n = fb(uv*vec2(7.), vec2(7.)); float dry = step(.87, id); vec3 g = mix(vec3(.62,.70,.50), vec3(.98,.98,.80), id); c = mix(g, vec3(1.,.86,.52), dry)*(.20 + .85*z)*(.75 + .5*n);
  a = z*.7 + n*.3; h = z*.007 + n*.004; r = .85; k = .25 + .75*z;`,
  /* thatch: long, combed-over grass with straw below */ `
  float an = 2.4*(fb3(uv*2., vec2(2.)) - .5); vec3 A = blades(uv*vec2(9.,20.), vec2(9.,20.), .95, .13, 0., 1.5), B = blades(uv*vec2(13.,26.) + .5, vec2(13.,26.), .95, .14, 31., 2.2), C = blades(uv*vec2(26.), vec2(26.), .95, .10, 77., 6.3);
  float z = C.x*.4, id = .8 + .2*C.y; if (B.x*.72 > z){ z = B.x*.72; id = B.y*.9; } if (A.x > z){ z = A.x; id = A.y*.8; }
  float n = fb(uv*vec2(5.) + an*0., vec2(5.)); vec3 g = mix(vec3(.55,.66,.42), vec3(.95,.98,.72), id*1.2); c = mix(g, vec3(1.,.82,.50), smoothstep(.72, .85, id))*(.13 + .95*z)*(.70 + .6*n);
  a = z*.65 + n*.35; h = z*.014 + n*.010; r = .88; k = .2 + .8*z;`,
  /* asphalt: worn, with pale stone showing */ `
  vec2 d; vec4 q = vor(uv*190., vec2(190.), .9, d); float n = fb(uv*vec2(4.), vec2(4.)), m = fb(uv*vec2(13.) + 3., vec2(13.)), f = vn(uv*vec2(420.), vec2(420.));
  float id = hs(q.zw + 3.), st = smoothstep(.46, .22, q.x)*step(.30, id); vec2 ci; float ed = edge(uv*vec2(3.) + .5*vec2(fb3(uv*6., vec2(6.)), fb3(uv*6. + 3., vec2(6.))), vec2(3.), .95, ci); float cr = smoothstep(.009, .0, ed)*smoothstep(.50, .60, m);
  c = mix(vec3(.060,.060,.064), mix(vec3(.085,.083,.082), vec3(.175,.165,.15), id*id), st*.7)*(.72 + .55*n)*(.86 + .28*f); c *= 1. - .6*cr;
  h = st*.0022 + n*.004 - cr*.006; r = .90 - .12*smoothstep(.55, .75, n); k = (.55 + .45*st)*(1. - .5*cr); a = 1.;`,
  /* flags: sawn granite paving in running bond, neutral so it takes a tint */ `
  float row = floor(uv.y*6.), fy = fract(uv.y*6.), x = uv.x*4. + mod(row, 2.)*.5, co = floor(x), fx = fract(x); vec2 id = vec2(mod(co, 4.), row), rd = hs2(id + 5.);
  float ex = min(fx, 1. - fx)*.6, ey = min(fy, 1. - fy)*.4; float wob = (fb3(uv*vec2(30.), vec2(30.)) - .5)*.006; float e = min(ex, ey) - .005 + wob; float m = smoothstep(.0, .006, e);
  float n = fb(uv*vec2(10.) + rd*3., vec2(10.)), f = vn(uv*vec2(300.), vec2(300.)), g = vn(uv*vec2(150.) + 7., vec2(150.));
  vec3 s = mix(vec3(.50,.47,.42), vec3(.66,.62,.55), rd.x)*(.80 + .24*n + .14*(f - .5)); s = mix(s, s*vec3(.80,.77,.74), step(.80, rd.y)); s *= 1. - .30*smoothstep(.80, .90, g);
  s *= 1. - .22*smoothstep(.52, .75, fb(uv*vec2(5.) + 9., vec2(5.)));
  c = mix(vec3(.165,.145,.115)*(.7 + .6*f), s, m); a = m; h = m*(.006 + rd.x*.0016 + n*.0014) + (1. - m)*f*.001 + (rd.y - .5)*.006*(fx - .5)*m; r = mix(.96, .74 + .12*n, m); k = mix(.42, 1., m);`,
  /* setts: hand-cut granite cubes */ `
  vec2 p = uv*vec2(12.) + .22*vec2(fb3(uv*4., vec2(4.)) - .5, fb3(uv*4. + 2., vec2(4.)) - .5); p.x += mod(floor(p.y), 2.)*.5; vec2 id = mod(floor(p), vec2(12.)), q = fract(p) - .5, rd = hs2(id + 2.);
  float n = fb3(uv*vec2(60.), vec2(60.)); vec2 b = abs(q) - vec2(.40 - .05*rd.x, .40 - .04*rd.y); float d0 = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .05; d0 += (n - .5)*.05; float m = smoothstep(.02, -.03, d0), dome = smoothstep(.0, -.34, d0);
  vec3 s = mix(vec3(.42,.39,.35), vec3(.60,.55,.48), rd.x); s = mix(s, vec3(.36,.30,.26), step(.82, rd.y)); s *= .72 + .34*n + .16*dome; c = mix(vec3(.13,.115,.090)*(.7 + .6*n), s, m); a = m;
  h = m*(.006 + .007*dome + rd.y*.004 + n*.002) + (1. - m)*n*.002; r = mix(.97, .70 + .15*n, m); k = mix(.30, 1., m);`,
  /* sand: dry, blown into faint ripples, with shell grit */ `
  float w = fb3(uv*vec2(3.), vec2(3.)), rp = .5 + .5*sin(6.28318*(uv.y*11. + 1.6*w + .6*sin(6.28318*uv.x*2.))); float n = fb(uv*vec2(7.) + 2., vec2(7.)), f = vn(uv*vec2(460.), vec2(460.)), g = vn(uv*vec2(230.) + 5., vec2(230.));
  vec2 d; vec4 q = vor(uv*38., vec2(38.), .9, d); float sh = step(.955, hs(q.zw))*smoothstep(.16, .08, q.x);
  c = mix(vec3(.55,.42,.265), vec3(.73,.60,.41), n*.55 + rp*.25 + f*.2)*(.86 + .22*g); c = mix(c, vec3(.82,.76,.66), sh); c = mix(c, vec3(.20,.15,.10), step(.985, vn(uv*vec2(170.), vec2(170.)))*.5);
  a = .4*n + .4*rp; h = rp*.0055*(.4 + n) + n*.018 + f*.0007 + sh*.004; r = .94; k = .72 + .28*rp;`,
  /* deco: patterned cement tiles; the motif takes the tint, the ground stays cream */ `
  vec2 t = uv*4., id = floor(t), p = (fract(t) - .5)*2.; vec2 rd = hs2(mod(id, vec2(4.)) + 4.); float n = fb(uv*vec2(12.), vec2(12.)), f = vn(uv*vec2(260.), vec2(260.));
  float an = atan(p.y, p.x), l = length(p); vec2 q = abs(p); float petal = smoothstep(.03, -.03, l - (.34 + .24*cos(an*4.)*.9 + .10*cos(an*8.))); float ringA = smoothstep(.05, .02, abs(l - .72)); float cor = length(q - 1.);
  float arc = smoothstep(.02, -.02, cor - .42)*smoothstep(-.02, .02, cor - .30) + smoothstep(.02, -.02, cor - .18); float eye = smoothstep(.02, -.02, l - .12); float mo = clamp(petal + ringA + arc, 0., 1.)*(1. - eye);
  float ed = max(q.x, q.y); float m = smoothstep(.985, .955, ed); c = mix(vec3(.74,.68,.56), vec3(.84), mo)*(.84 + .2*n)*(.95 + .1*f)*(.94 + .1*rd.x); a = mo*m; c = mix(vec3(.30,.26,.21), c, m);
  h = m*.0022 + n*.0005; r = mix(.95, .46 + .2*n, m); k = mix(.6, 1., m);`,
  /* louvre: painted slats, ten to half a metre */ `
  float y = uv.y*10., fy = fract(y), n = vn(uv*vec2(6.,60.), vec2(6.,60.)), w = fb(uv*vec2(4.), vec2(4.)); float lip = smoothstep(.0, .10, fy), gap = smoothstep(.80, .95, fy);
  h = (1. - fy)*.013*lip - gap*.006; c = vec3(.86)*(.88 + .10*n)*(.92 + .12*w); c *= mix(1., .16, gap)*mix(.70, 1., lip)*(1. - .22*fy); a = 1.; r = .55 + .2*w; k = mix(1., .22, gap);`,
  /* granite: big flamed slabs of a new square, pale, speckled, thin joints; takes a tint */ `
  float row = floor(uv.y*4.), fy = fract(uv.y*4.), x = uv.x*2. + mod(row, 2.)*.5, co = floor(x), fx = fract(x); vec2 id = vec2(mod(co, 2.), row), rd = hs2(id + 11.);
  float e = min(min(fx, 1. - fx)*1.2, min(fy, 1. - fy)*.6) - .003, m = smoothstep(.0, .005, e); float n = fb(uv*vec2(6.) + rd*5., vec2(6.)), g = vn(uv*vec2(190.), vec2(190.)), g2 = vn(uv*vec2(130.) + 3., vec2(130.));
  vec3 s = vec3(.70,.695,.68)*(.86 + .09*rd.x + .12*n); s *= 1. - .30*smoothstep(.66, .84, g); s = mix(s, vec3(.82,.81,.79), smoothstep(.68, .86, g2)*.55);
  c = mix(vec3(.31,.30,.28), s, m); a = m; h = m*(.0030 + rd.y*.0008 + n*.0008 + g*.0003); r = mix(.95, .60 + .12*n, m); k = mix(.62, 1., m);`,
  /* relief: cement tiles of every pavement, 40 by 40 cm, ribbed squares; three take the tint, the fourth stays grey */ `
  vec2 t = uv*4., id = floor(t), p = fract(t), rd = hs2(mod(id, vec2(4.)) + 8.), q = abs(p - .5); float m = smoothstep(.497, .484, max(q.x, q.y)); vec2 cl = floor(p*2.), w = fract(p*2.) - .5;
  float ln = mod(cl.x + cl.y, 2.) > .5 ? w.x : w.y, rim = smoothstep(.475, .43, max(abs(w.x), abs(w.y))), up = rim*smoothstep(.10, .24, abs(fract(ln*4.5) - .5)); float pale = step(mod(id.x, 2.) + mod(id.y, 2.), .5);
  float n = fb(uv*vec2(8.), vec2(8.)), f = vn(uv*vec2(230.), vec2(230.)); c = vec3(.80,.79,.77)*(.82 + .12*n + .10*rd.x + .05*f)*(.80 + .20*up)*mix(1., .93, pale); a = m*(1. - pale); c = mix(vec3(.30,.285,.26), c, m);
  h = m*(.0020 + up*.0026 + (rd.y - .5)*.0012) + n*.0004; r = .84; k = mix(.55, 1., m)*(.78 + .22*up);`,
  /* concrete: poured in bays of 1.6 m, clouds of the trowel, hair cracks, a little grit showing */ `
  vec2 t = uv*2., p = fract(t), id = floor(t), rd = hs2(id + 21.); float e = min(min(p.x, 1. - p.x), min(p.y, 1. - p.y))*1.6, m = smoothstep(.003, .010, e); float n = fb(uv*vec2(5.), vec2(5.)), b = fb(uv*vec2(14.) + 3., vec2(14.)), f = fb3(uv*vec2(120.), vec2(120.));
  vec2 ci; float ed = edge(uv*vec2(3.) + .5*vec2(fb3(uv*6., vec2(6.)), fb3(uv*6. + 3., vec2(6.))), vec2(3.), .95, ci), cr = smoothstep(.006, .0, ed)*smoothstep(.52, .62, b); vec2 d; vec4 q = vor(uv*90., vec2(90.), .9, d); float gr = step(.74, hs(q.zw + 3.))*smoothstep(.34, .20, q.x)*smoothstep(.48, .62, n);
  c = vec3(.63,.62,.595)*(.70 + .28*n + .16*b + .10*f)*(.95 + .08*rd.x); c = mix(c, mix(vec3(.42,.41,.39), vec3(.70,.68,.63), hs(q.zw)), gr*.55); c *= (1. - .5*cr)*mix(.52, 1., m);
  h = m*.003 + n*.003 + b*.0012 + f*.0005 - cr*.003; r = .90 - .10*b; k = mix(.55, 1., m)*(1. - .4*cr); a = 1.;`,
];

export class Bakery {
  readonly albedo: THREE.WebGLArrayRenderTarget;
  readonly normal: THREE.WebGLArrayRenderTarget;
  readonly size: number;
  private renderer: THREE.WebGLRenderer;
  constructor(renderer: THREE.WebGLRenderer, size: number) {
    this.renderer = renderer; this.size = size;
    const make = (cs: THREE.ColorSpace) => {
      const t = new THREE.WebGLArrayRenderTarget(size, size, LAYERS, {
        depthBuffer: false, colorSpace: cs, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
        wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
      });
      return t;
    };
    this.albedo = make(THREE.SRGBColorSpace);
    this.normal = make(THREE.NoColorSpace);
  }

  async bake(progress?: (p: number) => void) {
    const { renderer } = this, scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    quad.frustumCulled = false; scene.add(quad);
    const mats = SURF.map((s, i) => new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { uMode: { value: 0 }, uTile: { value: new THREE.Vector2(...TILE[i]) }, uTexel: { value: 1 / this.size } },
      vertexShader: 'in vec3 position; in vec2 uv; out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: HEAD + s + TAIL,
    }));
    // compile side by side where the driver allows it
    const warm = new THREE.Scene();
    for (const m of mats) { const q = new THREE.Mesh(quad.geometry, m); q.frustumCulled = false; warm.add(q); }
    await renderer.compileAsync(warm, cam);
    const prev = renderer.getRenderTarget();
    for (let i = 0; i < LAYERS; i++) {
      quad.material = mats[i] as unknown as THREE.MeshBasicMaterial;
      for (const [mode, rt] of [[0, this.albedo], [1, this.normal]] as const) {
        mats[i].uniforms.uMode.value = mode;
        rt.texture.mipmapsAutoUpdate = i === LAYERS - 1;
        const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
        renderer.setRenderTarget(rt, i); renderer.render(scene, cam);
        renderer.shadowMap.autoUpdate = auto;
      }
      renderer.setRenderTarget(prev);
      progress?.((i + 1) / LAYERS);
      if (i % 4 === 3) await new Promise(r => setTimeout(r));
    }
    quad.geometry.dispose(); mats.forEach(m => m.dispose());
  }
  dispose() { this.albedo.dispose(); this.normal.dispose(); }
}
