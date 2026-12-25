import * as THREE from 'three';
import { TOUCH } from './device.ts';

/** Small deterministic noise helpers. The GLSL versions match the look, not the exact bits. */
export function hash2(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
export function fbm(x: number, y: number, oct = 4): number {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x, y); n += a; a *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; }
  return s / n;
}
/** Seeded generator returning 0..1. */
export function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const NOISE_GLSL = /* glsl */ `
float gHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(gHash(i), gHash(i+vec2(1,0)), f.x), mix(gHash(i+vec2(0,1)), gHash(i+vec2(1,1)), f.x), f.y); }
float gFbm(vec2 p){ return gNoise(p)*.5 + gNoise(p*2.03+17.1)*.25 + gNoise(p*4.12+9.7)*.125 + gNoise(p*8.3+3.1)*.0625; }
/** Shared grass colour in linear light, so ground, turf and blades agree. dry: 0 lush .. 1 straw. */
vec3 grassTint(vec2 xz){
  float a = gNoise(xz * .11), b = gNoise(xz * .55 + 40.);
  vec3 lush = vec3(.062, .125, .020), warm = vec3(.128, .168, .030), cool = vec3(.040, .098, .026);
  vec3 c = mix(lush, warm, smoothstep(.35, .85, a));
  return mix(c, cool, smoothstep(.55, .95, b) * .6);
}
`;

/** The same noise for materials that ask for it dozens of times a pixel. A phone reads it from a picture of the lattice, one look instead of four sums; around the middle of the map it is the very same noise.
 *  Put `NOISE_UNIFORMS` with the other uniforms of the material. */
export const NOISE_FAST = !TOUCH ? NOISE_GLSL : NOISE_GLSL.replace(/float gNoise\(vec2 p\)\{[\s\S]*?f\.y\); \}/, `uniform highp sampler2D uLattice;
float gNoise(vec2 p){ vec2 i = floor(p), f = p - i; return textureLod(uLattice, (i + f*f*(3.-2.*f) + .5)/256., 0.).r; }`);
export const NOISE_UNIFORMS: { uLattice?: { value: THREE.Texture } } = !TOUCH ? {} : { uLattice: { value: lattice() } };
function lattice() {
  const n = 256, d = new Uint16Array(n * n), fr = (v: number) => v - Math.floor(v);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { // gHash, for -128 to 127
    const x = i < 128 ? i : i - n, y = j < 128 ? j : j - n, a = fr(x * 0.1031), b = fr(y * 0.1031), c = a, k = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); d[j * n + i] = THREE.DataUtils.toHalfFloat(fr((a + k + b + k) * (c + k)));
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
