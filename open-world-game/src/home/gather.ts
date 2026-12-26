/** The light of a room as seen from its middle, as an environment map. */
import * as THREE from 'three';

/** Brighter than anything a room should be lit by: the sun mirrored in a pane or a polished floor runs past what these numbers can hold, and one such spot whites out everything. */
const MOST = 24;
export function gather(renderer: THREE.WebGLRenderer, scene: THREE.Scene, at: THREE.Vector3, N = 128): THREE.WebGLRenderTarget {
  const o = { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter } as const, raw = new THREE.WebGLCubeRenderTarget(N, o), clean = new THREE.WebGLCubeRenderTarget(N, o), eye = new THREE.CubeCamera(0.05, 60, raw), box = new THREE.CubeCamera(0.1, 10, clean);
  eye.position.copy(at); eye.updateMatrixWorld(true); const tone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; eye.update(renderer, scene);
  const g = new THREE.BoxGeometry(2, 2, 2), m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: raw.texture } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `uniform samplerCube t; varying vec3 d; float ok(float v){ return v > 0. ? min(v, ${MOST}.) : 0.; } void main(){ vec3 c = textureCube(t, d).rgb; gl_FragColor = vec4(ok(c.r), ok(c.g), ok(c.b), 1.); }`,
  }), room = new THREE.Scene(); room.add(new THREE.Mesh(g, m)); box.update(renderer, room);
  const p = new THREE.PMREMGenerator(renderer), out = p.fromCubemap(clean.texture); p.dispose(); renderer.toneMapping = tone; raw.dispose(); clean.dispose(); g.dispose(); m.dispose(); return out;
}
