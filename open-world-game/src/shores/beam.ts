/** The light of the lighthouse: two arms and a glow in one mesh. The vertex shader turns the arms with the clock every other shader has; by day nothing of it is drawn. */
import * as THREE from 'three';
import type { Ctx } from '../core/types.ts';
import { uNight } from '../env/air.ts';

const LONG = 210, TURN = Math.PI * 2 / 12; /** seconds for once round: 12 */
export function beamMesh(ctx: Ctx, x: number, y: number, z: number): THREE.Mesh {
  // aArm: along the arm 0..1, to its side -1..1, which: 1 and -1 the arms, each twice (flat and upright), 0 the glow
  const p: number[] = [], e: number[] = [], idx: number[] = []; for (const [w, up] of [[1, 0], [1, 1], [-1, 0], [-1, 1], [0, 0]]) { const n = p.length / 3; for (const [a, b] of [[0, -1], [1, -1], [1, 1], [0, 1]]) { p.push(a, b, up); e.push(w); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aArm', new THREE.Float32BufferAttribute(e, 1)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), LONG);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide, uniforms: { uNight, uTime: ctx.uniforms.uTime },
    vertexShader: /* glsl */`attribute float aArm; uniform float uTime, uNight; varying vec2 vQ; varying float vK, vG;
      void main(){ float a = uTime*${TURN.toFixed(5)}; vec3 dir = vec3(cos(a), -.012, sin(a))*aArm, side = position.z > .5 ? vec3(0., 1., 0.) : vec3(-sin(a), 0., cos(a)); vG = 1. - abs(aArm); vec4 mv;
        if (vG > .5) { vQ = vec2(position.x*2. - 1., position.y); mv = viewMatrix*modelMatrix*vec4(0., 0., 0., 1.); float d = length(mv.xyz); vec3 eye = normalize((inverse(viewMatrix)*vec4(0., 0., 0., 1.)).xyz - modelMatrix[3].xyz); vK = 1. + 2.5*pow(abs(dot(normalize(eye.xz), vec2(cos(a), sin(a)))), 60.); mv.xyz *= 1. - 2.2/max(d, 3.); mv.xy += vQ*(3.4 + d*.03); }
        else { vQ = position.xy; mv = viewMatrix*modelMatrix*vec4(dir*(1.2 + position.x*${LONG}.) + side*position.y*(.45 + position.x*7.5), 1.); vec3 n = normalize(cross(dir, side)), w = normalize(cameraPosition - modelMatrix[3].xyz - dir*position.x*${LONG}.); vK = smoothstep(.02, .5, abs(dot(n, w))); }
        gl_Position = uNight > .01 ? projectionMatrix*mv : vec4(2., 2., 2., 1.); }`,
    fragmentShader: /* glsl */`uniform float uNight; varying vec2 vQ; varying float vK, vG; void main(){ vec3 c;
      if (vG > .5) { float r = dot(vQ, vQ); if (r > 1.) discard; float q = 1. - r; c = vec3(1., .80, .46)*(q*q*q*.30 + .9*exp(-r*46.))*vK; }
      else { float s = 1. - vQ.y*vQ.y, l = 1. - vQ.x; c = vec3(1., .86, .56)*s*s*l*l*.34*vK*smoothstep(0., .01, vQ.x); }
      gl_FragColor = vec4(c*uNight, 1.); }`,
  })); m.name = 'lighthouse beam'; m.position.set(x, y, z); m.renderOrder = 1013; m.updateMatrixWorld(); return m;
}
