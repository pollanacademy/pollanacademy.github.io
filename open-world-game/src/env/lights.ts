/**
 * Lamps after dark without a single extra lamp for the renderer: a soft glow round every lamp head, and the pool of light
 * under it, which brightens what is already drawn on the ground. Two draw calls for everything, none by day.
 * Whoever puts up lamps tells it once with `lampsAt`; what drives gets a beam each frame through `beams`.
 */
import * as THREE from 'three';
import { floorAt } from '../core/ground.ts';
import { ITEMS } from '../core/town.ts';
import { uNight } from './air.ts';

export interface Place { x: number; y?: number; z: number; /** the way its front looks: (sin, cos) */ rot: number }
/** One kind of lamp: the heads in its own frame, how wide its pool is and where, and its colour. */
interface Kind { heads: readonly (readonly [x: number, y: number, z: number, size: number])[]; pool: number; out: number; c: readonly [number, number, number] }
const WARM = [1, .66, .32] as const, WHITE = [1, .84, .60] as const;
const KINDS = {
  lantern: { heads: [[-.44, 2.92, 0, .62], [.44, 2.92, 0, .62]], pool: 6.2, out: 0, c: WARM },
  pole: { heads: [[0, 7.08, 1.3, 1.1]], pool: 9.5, out: 1.6, c: WARM },
  street: { heads: [[0, 9.4, 2.35, 1.5], [0, 5.55, -1.15, .8]], pool: 12, out: 1.8, c: WHITE },
  coast: { heads: [[0, 4.7, 1.15, .9]], pool: 7.5, out: 1.1, c: WHITE },
  road: { heads: [[0, 8.8, 1.76, 1.3]], pool: 11, out: 1.8, c: WHITE },
} satisfies Record<string, Kind>;
interface Lamp { x: number; y: number; z: number; rot: number; k: Kind; /** fall of the ground */ sx: number; sz: number; d: number }
const places = new Map<string, { kind: keyof typeof KINDS; list: readonly Place[] }>(); let changed = true;
/** All lamps of one place, by its name; said again they are replaced. */
export function lampsAt(name: string, kind: keyof typeof KINDS, list: readonly Place[]) { places.set(name, { kind, list }); changed = true; }
{ const l = ITEMS.filter(i => i.kind === 'lamp'), pole = (i: typeof l[number]) => i.zone === 'east' && i.z === -94.3; lampsAt('town', 'lantern', l.filter(i => !pole(i))); lampsAt('east', 'pole', l.filter(pole)); }

const HALOS = 220, POOLS = 150, AWAY = 260;
const quads = (n: number, attrs: string[]) => {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = attrs.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); g.instanceCount = 0; return { g, at };
};
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, name: string, order: number) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = o.matrixAutoUpdate = o.visible = false; o.renderOrder = order; return o; };

export class NightLights {
  readonly group = new THREE.Group();
  /** Asked once a frame after dark for everything that drives with its lamps on. */ beams: ((add: (x: number, y: number, z: number, yaw: number, wide: boolean) => void) => void) | null = null;
  private halo = quads(HALOS, ['aAt', 'aCol']); private pool = quads(POOLS, ['aAt', 'aCol', 'aLie']); private halos: THREE.Mesh; private pools: THREE.Mesh;
  private all: Lamp[] = []; private near: Lamp[] = []; private at = new THREE.Vector3(1e9, 0, 0); private still = { h: 0, p: 0 }; private h = 0; private p = 0;
  constructor() {
    this.group.name = 'night-lights'; this.group.matrixAutoUpdate = false;
    this.halos = mesh(this.halo.g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uNight },
      vertexShader: /* glsl */`attribute vec4 aAt, aCol; uniform float uNight; varying vec2 vQ; varying vec3 vC;
        void main(){ vQ = position.xy; vec4 mv = viewMatrix*vec4(aAt.xyz, 1.); float d = length(mv.xyz); mv.xyz *= 1. - min(.45, d*.2)/max(d, .1); // a little toward the eye, in front of its own glass
          mv.xy += position.xy*aAt.w*(1. + d*.012); vC = aCol.rgb*aCol.a*uNight*smoothstep(${AWAY}., ${(AWAY * .7).toFixed(1)}, d)*smoothstep(.3, 1.6, d); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: /* glsl */`varying vec2 vQ; varying vec3 vC; void main(){ float r = dot(vQ, vQ); if (r > 1.) discard; float e = 1. - r; vec3 c = vC*(e*e*e*.34 + 1.5*exp(-r*42.));
        #ifdef TONE_MAPPING
          c = c/(1. + c);
        #endif
        gl_FragColor = vec4(c, 1.); }`,
    }), 'lamp glow', 1012);
    // what lies under the light is multiplied, so stones stay stones
    this.pools = mesh(this.pool.g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, fog: false, uniforms: { uNight }, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12,
      vertexShader: /* glsl */`attribute vec4 aAt, aCol, aLie; uniform float uNight; varying vec2 vQ; varying vec3 vC; flat varying float vK;
        void main(){ vK = aLie.w; vQ = vK > .5 ? vec2(position.x, position.y*.5 + .5) : position.xy; // aLie: fall of the ground in x and z, turn, 0 pool or 1 beam
          vec2 o = vK > .5 ? vec2(-sin(aLie.z), -cos(aLie.z))*vQ.y*aAt.w + vec2(cos(aLie.z), -sin(aLie.z))*vQ.x*aAt.w*.42 : vQ*aAt.w;
          vec3 p = vec3(aAt.x + o.x, aAt.y + o.x*aLie.x + o.y*aLie.y, aAt.z + o.y); vec4 mv = viewMatrix*vec4(p, 1.); vC = aCol.rgb*aCol.a*uNight*smoothstep(${AWAY}., ${(AWAY * .7).toFixed(1)}, -mv.z); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: /* glsl */`varying vec2 vQ; varying vec3 vC; flat varying float vK; void main(){ float k;
        if (vK > .5) { float w = .16 + .74*vQ.y; k = exp(-vQ.x*vQ.x/(w*w)*3.)*smoothstep(0., .10, vQ.y)*(1. - vQ.y)*(1. - vQ.y)*1.5*smoothstep(1., .8, abs(vQ.x)); }
        else { float r = dot(vQ, vQ); if (r > 1.) discard; k = (1. - r)*(1. - r); }
        vec3 c = vC*k;
        #ifdef TONE_MAPPING
          c *= .30;
        #endif
        gl_FragColor = vec4(c, 1.); }`,
    }), 'lamp pools', 1);
    this.group.add(this.halos, this.pools);
  }
  private lay() {
    this.all.length = 0; changed = false; this.at.x = 1e9;
    for (const { kind, list } of places.values()) for (const p of list) { const y = p.y ?? floorAt(p.x, p.z); this.all.push({ x: p.x, y, z: p.z, rot: p.rot, k: KINDS[kind], sx: NaN, sz: 0, d: 0 }); }
  }
  private add = (x: number, y: number, z: number, s: number, c: readonly number[], a: number) => { const n = this.h; if (n >= HALOS) return; this.halo.at[0].setXYZW(n, x, y, z, s); this.halo.at[1].setXYZW(n, c[0], c[1], c[2], a); this.h++; };
  private lie(x: number, y: number, z: number, r: number, c: readonly number[], a: number, sx: number, sz: number, yaw: number, beam: number) {
    const n = this.p; if (n >= POOLS) return; const q = this.pool.at; q[0].setXYZW(n, x, y, z, r); q[1].setXYZW(n, c[0], c[1], c[2], a); q[2].setXYZW(n, sx, sz, yaw, beam); this.p++;
  }
  /** The nearest lamps; only when the eye has gone some way. */
  private pick(eye: THREE.Vector3) {
    this.at.copy(eye); const l = this.near; l.length = 0; for (const q of this.all) { q.d = Math.hypot(q.x - eye.x, q.z - eye.z); if (q.d < AWAY) l.push(q); } l.sort((a, b) => a.d - b.d); this.h = this.p = 0;
    for (const q of l) {
      const s = Math.sin(q.rot), c = Math.cos(q.rot), k: Kind = q.k; if (this.h + k.heads.length > HALOS - 60 || this.p >= POOLS - 30) break;
      const px = q.x + s * k.out, pz = q.z + c * k.out; if (q.sx !== q.sx) { const e = 4, f = (a: number) => Math.max(-.25, Math.min(.25, a)); q.sx = f((floorAt(px + e, pz) - floorAt(px - e, pz)) / (2 * e)); q.sz = f((floorAt(px, pz + e) - floorAt(px, pz - e)) / (2 * e)); }
      for (const [x, y, z, size] of k.heads) this.add(q.x + x * c + z * s, q.y + y, q.z + z * c - x * s, size, k.c, 1.5); this.lie(px, q.y + .05, pz, k.pool, k.c, 5.5, q.sx, q.sz, 0, 0);
    }
    this.still.h = this.h; this.still.p = this.p; this.up = true;
  }
  private up = false;
  private drive = (x: number, y: number, z: number, yaw: number, wide: boolean) => {
    const s = -Math.sin(yaw), c = -Math.cos(yaw), front = wide ? 2.2 : .75, w = wide ? .66 : 0, h = wide ? .72 : .92, back = wide ? 2.2 : .95;
    this.lie(x + s * front, y + .07, z + c * front, wide ? 17 : 12, WHITE, wide ? 9 : 7, 0, 0, yaw, 1);
    for (const q of wide ? [-1, 1] as const : [0] as const) { this.add(x + s * front - c * w * q, y + h, z + c * front + s * w * q, .5, WHITE, 1.3); this.add(x - s * back - c * w * q, y + h, z - c * back + s * w * q, .34, RED, 1); }
  };
  update(eye: THREE.Vector3, out: boolean) {
    const on = out && uNight.value > .02; this.halos.visible = this.pools.visible = on; if (!on) return;
    if (changed) this.lay(); if (Math.hypot(eye.x - this.at.x, eye.z - this.at.z) > 12) this.pick(eye);
    this.h = this.still.h; this.p = this.still.p; this.beams?.(this.drive);
    const moved = this.h > this.still.h || this.p > this.still.p; this.halo.g.instanceCount = this.h; this.pool.g.instanceCount = this.p;
    if (moved || this.up) { for (const a of this.halo.at) a.needsUpdate = true; for (const a of this.pool.at) a.needsUpdate = true; this.up = false; }
  }
}
const RED = [1, .06, .03] as const;
