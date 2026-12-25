/** What stands on the pavements of Pollan City: traffic lights with their countdown, bus stops, street name plates and road signs. */
import * as THREE from 'three';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import type { Look, Signs } from '../town/signs.ts';
import { flat, plate } from './towers.ts';

// ---- traffic lights: everybody asks `signal`, the lamps ask the same sum in their shader
/** Seconds of green, yellow and of all red before the other street may go. */
export const PHASE = { green: 24, yellow: 3, clear: 2 }, HALF = PHASE.green + PHASE.yellow + PHASE.clear, CYCLE = HALF * 2;
export type Lamp = 'red' | 'yellow' | 'green';
/** What a light shows at time `t`. `axis` 0 for one street of a crossing, 1 for the other; `shift` sets crossings apart (0..1). */
export function signal(t: number, axis: 0 | 1, shift = 0): { lamp: Lamp; left: number } {
  const p = (((t + (axis + shift) * HALF) % CYCLE) + CYCLE) % CYCLE; return p < PHASE.green ? { lamp: 'green', left: PHASE.green - p } : p < PHASE.green + PHASE.yellow ? { lamp: 'yellow', left: PHASE.green + PHASE.yellow - p } : { lamp: 'red', left: CYCLE - p };
}
export interface Post { x: number; y?: number; z: number; /** the way its lamps look: (sin rot, cos rot) */ rot: number; axis: 0 | 1; shift?: number; /** reach of the arm over the road */ arm?: number }
const STEEL = 0xb9bcb8, BLACK = 0x1d2022, HEAD = .34;
/** Where the lamps hang on a post, in its own frame: x, y, z, kind (0 red, 1 yellow, 2 green, 3 countdown, 4 people). */
const heads = (arm: number): [number, number, number][] => [[-arm, 5.75, .02], [-arm * .52, 5.75, .02], [0, 2.75, .34]];
function lampsOf(arm: number): [number, number, number, number, number][] { return heads(arm).flatMap(([x, y, z], i) => { const f = z + .172; const l: [number, number, number, number, number][] = [[x, y + HEAD, f, 0, .28], [x, y, f, 1, .28], [x, y - HEAD, f, 2, .28]]; if (i !== 1) l.push([x - (i ? 0 : .62), y + (i ? HEAD * 2.35 : 0), f, 3, .46]); if (i === 2) l.push([x, y - HEAD * 2.3, f, 4, .34]); return l; }); }
/** Galvanised post with an arm over the lanes, three heads with visors and a countdown box. */
export function trafficPost(k: Kit, arm = 5.2, fine = true) {
  const o = { metal: .5, rough: .9, weather: 1, vary: .02 }; k.mat(L.stone, 0x9f9a8e, { weather: 4 }).box(.62, .14, .62, 0, .07, 0, { b: .02 }); k.mat(L.metal, STEEL, o).cyl([0, .12, 0], [0, 6.5, 0], .115, .075, 14); if (fine) { k.cyl([0, .12, 0], [0, .16, 0], .22, .22, 14); for (let i = 0; i < 4; i++) k.cyl([Math.cos(i * 1.571 + .785) * .17, .15, Math.sin(i * 1.571 + .785) * .17], [Math.cos(i * 1.571 + .785) * .17, .22, Math.sin(i * 1.571 + .785) * .17], .018, .018, 6); k.box(.13, .3, .03, 0, .95, .1, { b: .006 }); }
  k.tube([[0, 6.15, 0], [-arm * .2, 6.42, 0], [-arm * .55, 6.55, 0], [-arm - .3, 6.58, 0]], t => .07 - .03 * t, 10, true);
  // bands of paint low down, where bikes brush past
  if (fine) for (let i = 0; i < 6; i++) k.mat(L.plain, i % 2 ? 0xf0ede2 : 0xc6362a, { weather: 3, vary: 0 }).cyl([0, .35 + i * .22, 0], [0, .57 + i * .22, 0], .119 - i * .0012, .118 - i * .0012, 14, false);
  heads(arm).forEach(([x, y, z], i) => {
    k.mat(L.plain, BLACK, { rough: .9, weather: 0, vary: .01 }).box(HEAD + .06, HEAD * 3 + .06, .22, x, y, z + .05, { b: .03 }); if (i < 2) { k.mat(L.metal, STEEL, o).box(.05, .32, .05, x, y + .68, z, flat); if (fine) k.mat(L.plain, 0xe8e4d6, { weather: 1 }).box(HEAD + .34, HEAD * 3 + .34, .015, x, y, z - .07, flat).mat(L.plain, BLACK, { weather: 0 }).box(HEAD + .26, HEAD * 3 + .26, .018, x, y, z - .066, flat); } else for (const e of [-.4, .4]) k.mat(L.metal, STEEL, o).box(.05, .05, .3, x, y + e, z - .17, flat);
    if (fine) for (const e of [1, 0, -1]) { k.mat(L.plain, BLACK, { weather: 0 }); k.sheet(8, 1, (u, v) => { const a = Math.PI * (u * 1.24 - .12); return [x + Math.cos(a) * .155, y + e * HEAD + Math.sin(a) * .155, z + .16 + v * .2]; }, { two: true }); }
    if (i !== 1) k.mat(L.plain, BLACK, { weather: 0, vary: .01 }).box(.54, .54, .2, x - (i ? 0 : .62), y + (i ? HEAD * 2.35 : 0), z + .06, { b: .02 }); if (i === 2) k.box(.42, .42, .2, x, y - HEAD * 2.3, z + .06, { b: .02 });
  });
}
/** All lamps of all posts in one draw call; the shader keeps time. */
export class Lamps {
  readonly mesh: THREE.InstancedMesh; private room: number;
  /** Shows `posts`; `set` may change them later, but not to more lamps. */
  constructor(time: { value: number }, posts: readonly Post[]) {
    const room = this.room = Math.max(1, posts.reduce((n, p) => n + lampsOf(p.arm ?? 5.2).length, 0)), g = new THREE.PlaneGeometry(1, 1); g.setAttribute('aLamp', new THREE.InstancedBufferAttribute(new Float32Array(room * 3), 3));
    const m = new THREE.ShaderMaterial({ uniforms: { uTime: time }, fog: false, vertexShader: /* glsl */ `attribute vec3 aLamp; varying vec2 vP; flat varying vec3 vL; void main(){ vP = uv*2. - 1.; vL = aLamp; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position, 1.); }`, fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vP; flat varying vec3 vL;
      float box(vec2 p, vec2 c, vec2 h){ vec2 d = abs(p - c) - h; return max(d.x, d.y); }
      float seven(vec2 p, int n){ int m = n == 0 ? 63 : n == 1 ? 6 : n == 2 ? 91 : n == 3 ? 79 : n == 4 ? 102 : n == 5 ? 109 : n == 6 ? 125 : n == 7 ? 7 : n == 8 ? 127 : 111; float d = 9.; vec2 h = vec2(.17, .055), v = vec2(.055, .26);
        if ((m & 1) != 0) d = min(d, box(p, vec2(0., .64), h)); if ((m & 2) != 0) d = min(d, box(p, vec2(.24, .33), v)); if ((m & 4) != 0) d = min(d, box(p, vec2(.24, -.33), v)); if ((m & 8) != 0) d = min(d, box(p, vec2(0., -.64), h)); if ((m & 16) != 0) d = min(d, box(p, vec2(-.24, -.33), v)); if ((m & 32) != 0) d = min(d, box(p, vec2(-.24, .33), v)); if ((m & 64) != 0) d = min(d, box(p, vec2(0.), h)); return d; }
      void main(){
        float t = mod(uTime + vL.y*${HALF.toFixed(1)}, ${CYCLE.toFixed(1)}), G = ${PHASE.green.toFixed(1)}, Y = G + ${PHASE.yellow.toFixed(1)}; int on = t < G ? 2 : t < Y ? 1 : 0; float left = on == 2 ? G - t : on == 1 ? Y - t : ${CYCLE.toFixed(1)} - t; vec3 C = on == 2 ? vec3(.05, 1.6, .75) : on == 1 ? vec3(2.0, 1.05, .08) : vec3(2.1, .10, .05), c = vec3(.012); float w = fwidth(vP.x) + .01; int k = int(vL.x + .5);
        if (k < 3) { float r = length(vP); if (r > 1.) discard; vec3 tint = k == 0 ? vec3(.10, .012, .010) : k == 1 ? vec3(.10, .055, .008) : vec3(.008, .075, .040); vec2 e = fract(vP*7.) - .5; float led = smoothstep(.46, .22, length(e)); led = mix(led, .55, smoothstep(.12, .5, w*7.)); c = tint*(.6 + .4*led); if (k == on) c = C*(.35 + .9*led)*(1. - .35*r*r); }
        else if (k == 3) { int n = int(ceil(left)); float d = seven((vP - vec2(.40, 0.))*1.1, n % 10); if (n > 9) d = min(d, seven((vP + vec2(.40, 0.))*1.1, n/10)); c = mix(c, C, smoothstep(w, -w, d)); }
        else { bool go = on == 0 && left > 4.; float d = length(vP - vec2(.02, .62)) - .17; d = min(d, box(vP, vec2(0., .12), vec2(.17, .32))); if (go) { vec2 q = vP + vec2(.0, .5); d = min(d, box(vec2(q.x - q.y*.45, q.y), vec2(-.02, 0.), vec2(.085, .36))); d = min(d, box(vec2(q.x + q.y*.45, q.y), vec2(.02, 0.), vec2(.085, .36))); } else d = min(d, min(box(vP, vec2(-.10, -.52), vec2(.075, .36)), box(vP, vec2(.10, -.52), vec2(.075, .36)))); c = mix(c, go ? vec3(.05, 1.6, .75) : vec3(2.1, .10, .05), smoothstep(w, -w, d)); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.mesh = new THREE.InstancedMesh(g, m, room); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.name = 'traffic lamps'; this.set(posts);
  }
  set(posts: readonly Post[]) {
    const M = new THREE.Matrix4(), P = new THREE.Matrix4(), a = this.mesh.geometry.attributes.aLamp as THREE.InstancedBufferAttribute; let n = 0;
    for (const p of posts) { P.makeRotationY(p.rot).setPosition(p.x, p.y ?? 0, p.z); for (const [x, y, z, kind, s] of lampsOf(p.arm ?? 5.2)) { if (n >= this.room) throw new Error('too many traffic lamps'); M.makeScale(s, s, s).setPosition(x, y, z).premultiply(P); this.mesh.setMatrixAt(n, M); a.setXYZ(n++, kind, p.axis + (p.shift ?? 0), 0); } }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = a.needsUpdate = true;
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); this.mesh.removeFromParent(); }
}

// ---- signs and the bus stop
const BLUE: Look = { bg: '#1a4fa0', ink: '#ffffff', sub: '#ffffff', line: '#ffffff' };
const pole = (k: Kit, h: number, r = .038) => { k.mat(L.stone, 0x9f9a8e, { weather: 4 }).cyl([0, 0, 0], [0, .05, 0], .16, .15, 12); k.mat(L.metal, STEEL, { metal: .6, rough: .8, weather: 2, vary: .02 }).cyl([0, .04, 0], [0, h, 0], r, r, 10); };
/** Name plate of a street, read along x from both sides; it sticks out from its pole at 0. */
export function namePlates(k: Kit, sg: Signs, name: string) {
  k.mat(L.metal, 0x1a4fa0, { metal: .2, rough: .7, weather: 1, vary: 0 }).box(1.36, .36, .03, .74, 0, 0, { b: .008 }); k.mat(L.metal, STEEL, { metal: .6 }); for (const e of [-.1, .1]) k.box(.1, .03, .1, 0, e, 0, flat); for (const s of [1, -1]) { k.push(.74, 0, s * .017, s > 0 ? 0 : Math.PI); sg.face(k, 1.32, .32, 0, 0, 0, name.toUpperCase(), '', BLUE); k.pop(); }
}
export type RoadSign = 'speed' | 'no entry' | 'parking' | 'one way' | 'crossing';
/** Round and square road signs on a post, looking along +z. */
export function roadSign(k: Kit, sg: Signs, kind: RoadSign) {
  pole(k, kind === 'one way' ? 2.55 : 2.9); const y = 2.55, disc = (r: number, c: number, z: number) => k.mat(L.plain, c, { weather: 1, vary: 0 }).cyl([0, y, z - .008], [0, y, z], r, r, 32), tri = (R: number, c: number, z: number) => { k.mat(L.plain, c, { weather: 1, vary: 0 }); const p = [0, 1, 2].map(i => k.v(Math.cos(Math.PI / 2 + i * 2.0944) * R, y - .05 + Math.sin(Math.PI / 2 + i * 2.0944) * R, z, 0, 0, 1, 0, 0)); k.tri(p[0], p[1], p[2]); }; k.mat(L.metal, 0x9a9d9a, { metal: .5, weather: 2 });
  if (kind === 'speed') { k.cyl([0, y, .02], [0, y, .05], .35, .35, 32); disc(.345, 0xd0281e, .056); disc(.265, 0xf6f4ec, .061); sg.face(k, .34, .3, 0, y, .064, '50', '', { bg: '#f6f4ec', ink: '#15171a' }); }
  else if (kind === 'no entry') { k.cyl([0, y, .02], [0, y, .05], .35, .35, 32); disc(.345, 0xd0281e, .056); k.mat(L.plain, 0xf6f4ec, { weather: 1, vary: 0 }); plate(k, -.24, .24, y - .055, y + .055, .06); }
  else if (kind === 'parking') { k.box(.6, .6, .03, 0, y, .035, { b: .02 }); sg.face(k, .58, .58, 0, y, .052, 'P', 'Bãi giữ xe', { bg: '#1a4fa0', ink: '#ffffff' }); }
  else if (kind === 'one way') { k.box(.95, .34, .03, 0, 2.3, .035, { b: .01 }); k.mat(L.plain, 0x1a4fa0, { weather: 1, vary: 0 }); plate(k, -.46, .46, 2.14, 2.46, .052); k.mat(L.plain, 0xf6f4ec, { weather: 0, vary: 0 }); plate(k, -.34, .14, 2.27, 2.33, .055); const p = [[.12, 2.19], [.36, 2.3], [.12, 2.41]].map(q => k.v(q[0], q[1], .055, 0, 0, 1, 0, 0)); k.tri(p[0], p[1], p[2]); }
  else { k.box(.62, .62, .03, 0, y, .035, { b: .02 }); k.mat(L.plain, 0x1a4fa0, { weather: 1, vary: 0 }); plate(k, -.3, .3, y - .3, y + .3, .052); tri(.3, 0xf6f4ec, .055); // a person walking
    k.mat(L.plain, 0x15171a, { weather: 0, vary: 0 }).cyl([.01, y + .075, .056], [.01, y + .075, .059], .026, .026, 14); for (const [a, b, c, d, w] of [[0, .045, -.005, -.06, .045], [-.005, -.05, -.055, -.155, .026], [.0, -.05, .06, -.155, .026], [0, .03, -.06, -.03, .018], [0, .03, .058, -.02, .018]]) { const l = Math.hypot(c - a, d - b), nx = -(d - b) / l * w / 2, ny = (c - a) / l * w / 2, q = [[a + nx, b + ny], [a - nx, b - ny], [c - nx, d - ny], [c + nx, d + ny]].map(e => k.v(e[0], y + e[1], .058, 0, 0, 1, 0, 0)); k.quad(q[0], q[3], q[2], q[1]); k.quad(q[0], q[1], q[2], q[3]); } }
}
/** Bus stop: steel shelter with a glass back, bench, route board and the blue plate at the kerb. Opens towards +z; 5 m wide, 1.6 m deep. */
export function busStop(k: Kit, gl: Kit, sg: Signs, name: string, lines: string, fine = true) {
  const st = { metal: .5, rough: .9, weather: 2, vary: .02 }, W = 5; k.mat(L.metal, 0x3d4a4f, st); for (const x of [-W / 2 + .3, 0, W / 2 - .3]) { k.box(.1, 2.55, .1, x, 1.275, -.62, { b: .012 }); k.beam([x, 2.5, -.62], [x, 2.66, .78], .08, .09, { b: .01 }); if (fine) k.box(.2, .02, .2, x, .01, -.62, flat); }
  k.push(0, 2.68, .06, 0, -.114); k.mat(L.metal, 0x2f7d6a, { metal: .3, weather: 3, vary: 0 }).box(W + .3, .06, 1.75, 0, 0, 0, { b: .02 }); k.mat(L.metal, 0xf2efe6, st).box(W + .3, .2, .05, 0, -.02, .88, { b: .01 }); if (fine) for (let i = 0; i <= 10; i++) k.mat(L.metal, 0x276a5a, { metal: .3, weather: 3 }).box(.04, .03, 1.7, -W / 2 - .1 + i * .52, .04, 0, flat); k.pop();
  sg.face(k, W - .2, .19, 0, 2.77, .985, `TRẠM XE BUÝT · ${name}`, '', { bg: '#f2efe6', ink: '#1c5a4b' });
  for (const s of [-1, 1]) { const x0 = s < 0 ? -W / 2 + .36 : .06, x1 = s < 0 ? -.06 : W / 2 - .36; k.mat(L.metal, 0x3d4a4f, st).box(x1 - x0, .05, .05, (x0 + x1) / 2, .42, -.62, flat).box(x1 - x0, .05, .05, (x0 + x1) / 2, 2.2, -.62, flat); for (const e of [1, -1]) { const a = gl.v(x0, .45, -.62, 0, 0, e, 0, 0), b = gl.v(x1, .45, -.62, 0, 0, e, 1, 0), c = gl.v(x1, 2.18, -.62, 0, 0, e, 1, 1), d = gl.v(x0, 2.18, -.62, 0, 0, e, 0, 1); if (e > 0) gl.quad(a, b, c, d); else gl.quad(a, d, c, b); } }
  // bench of steel slats
  k.mat(L.metal, 0xc4c7c4, { metal: .7, rough: .8, weather: 1, vary: .01 }); for (let i = 0; i < (fine ? 6 : 1); i++) k.box(3.2, .03, fine ? .05 : .4, -.4, .46, fine ? -.4 + i * .072 : -.22, { b: .008 }); k.mat(L.metal, 0x3d4a4f, st); for (const x of [-1.8, -.4, 1]) { k.box(.05, .44, .05, x, .22, -.22, flat).box(.05, .04, .44, x, .43, -.22, flat); }
  k.mat(L.metal, 0x3d4a4f, st).box(1, 1.5, .08, 1.75, 1.35, -.52, { b: .015 }); sg.face(k, .92, 1.42, 1.75, 1.35, -.475, `Sơ đồ tuyến\n${lines.split(' · ').map(l => 'Tuyến ' + l).join('\n')}`, '', { bg: '#f7f5ec', ink: '#1c3f6b', chalk: true });
  // screen with the minutes to the next bus, a socket for phones below it
  k.mat(L.metal, 0x16191b, { metal: .3, rough: .6, weather: 0, vary: 0 }).box(1.5, .4, .1, -1.2, 2.3, -.2, { b: .015 }); if (fine) for (const e of [-1.7, -.7]) k.box(.03, .3, .03, e, 2.6, -.2, flat); sg.face(k, 1.42, .34, -1.2, 2.3, -.147, lines.split(' · ').slice(0, 2).map((l, i) => `${l}  ${3 + i * 5} phút`).join('   '), '', { bg: '#0b0d0e', ink: '#ffb52e' }); if (fine) k.mat(L.plain, 0xf0f2f1, { weather: 0 }).box(.16, .1, .03, .06, .9, -.56, { b: .008 });
  // plate at the kerb
  k.push(W / 2 + .75, 0, 1.1); pole(k, 2.9); k.mat(L.metal, 0x1a4fa0, { metal: .2, weather: 1, vary: 0 }).box(.52, .82, .035, 0, 2.45, .03, { b: .012 }); sg.face(k, .5, .8, 0, 2.45, .05, 'XE BUÝT', lines, BLUE); k.pop();
}
