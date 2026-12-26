/** The light of a room as seen from its middle, as an environment map. */
import * as THREE from 'three';

/** Brighter than anything a room should be lit by: the sun mirrored in a pane or a polished floor runs past what these numbers can hold, and one such spot whites out everything. */
const MOST = 24;
/** Null where a phone cannot draw such a map, or draws it black: the room is then lit another way. */
export function gather(renderer: THREE.WebGLRenderer, scene: THREE.Scene, at: THREE.Vector3, N = 128): THREE.WebGLRenderTarget | null {
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) return null;
  const o = { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter } as const, raw = new THREE.WebGLCubeRenderTarget(N, o), clean = new THREE.WebGLCubeRenderTarget(N, o), eye = new THREE.CubeCamera(0.05, 60, raw), box = new THREE.CubeCamera(0.1, 10, clean);
  eye.position.copy(at); eye.updateMatrixWorld(true); const tone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; eye.update(renderer, scene);
  const g = new THREE.BoxGeometry(2, 2, 2), m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: raw.texture } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `uniform samplerCube t; varying vec3 d; float ok(float v){ return v > 0. ? min(v, ${MOST}.) : 0.; } void main(){ vec3 c = textureCube(t, d).rgb; gl_FragColor = vec4(ok(c.r), ok(c.g), ok(c.b), 1.); }`,
  }), room = new THREE.Scene(); room.add(new THREE.Mesh(g, m)); box.update(renderer, room); const lit = bright(renderer, clean, N);
  const p = new THREE.PMREMGenerator(renderer), out = lit ? p.fromCubemap(clean.texture) : null; p.dispose(); renderer.toneMapping = tone; raw.dispose(); clean.dispose(); g.dispose(); m.dispose(); return out;
}
/** Is there light in the middle of the six sides? */
function bright(r: THREE.WebGLRenderer, t: THREE.WebGLCubeRenderTarget, N: number): boolean {
  const d = new Uint16Array(64); let sum = 0; for (let f = 0; f < 6; f++) { r.readRenderTargetPixels(t, N / 2 - 2, N / 2 - 2, 4, 4, d, f); for (let i = 1; i < 64; i += 4) sum += THREE.DataUtils.fromHalfFloat(d[i]); } return sum / 96 > 0.01;
}
