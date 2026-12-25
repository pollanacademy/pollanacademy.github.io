import type { Quality, QualityId } from './types.ts';

export const QUALITY: Record<QualityId, Quality> = {
  low: { id: 'low', pixelRatio: 1, grassDensity: 0.24, grassDistance: 22, shadowMap: 1024, ao: false, bloom: false, antialias: 'none', foliage: 0.45, particles: 0.4, textureSize: 512 },
  medium: { id: 'medium', pixelRatio: 1.25, grassDensity: 0.5, grassDistance: 38, shadowMap: 1536, ao: false, bloom: true, antialias: 'smaa', foliage: 0.7, particles: 0.7, textureSize: 1024 },
  high: { id: 'high', pixelRatio: 1.5, grassDensity: 0.8, grassDistance: 55, shadowMap: 2048, ao: true, bloom: true, antialias: 'smaa', foliage: 1, particles: 1, textureSize: 1024 },
  ultra: { id: 'ultra', pixelRatio: 2, grassDensity: 1, grassDistance: 75, shadowMap: 4096, ao: true, bloom: true, antialias: 'smaa', foliage: 1, particles: 1, textureSize: 2048 },
};

/** What a device may choose. A phone's browser closes the page when it takes the memory of a computer. */
export const choices = (touch: boolean): QualityId[] => (touch ? ['low', 'medium'] : ['low', 'medium', 'high', 'ultra']);
/** The saved choice, made safe. `died`: the page was cut off in the middle of the game last time. */
export function safeQuality(q: QualityId | 'auto', touch: boolean, died: boolean): QualityId | 'auto' { return touch && died ? 'low' : q === 'auto' || choices(touch).includes(q) ? q : 'auto'; }

/** First guess from the hardware. The game then lowers it if frames are slow. */
export function guessQuality(gl: WebGL2RenderingContext | WebGLRenderingContext): QualityId {
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  const touch = matchMedia('(pointer: coarse)').matches;
  if (/swiftshader|llvmpipe|software/i.test(gpu)) return 'low';
  if (touch) return /Apple GPU|Adreno \(TM\) [78]\d\d|Mali-G7[1-9]\d|Immortalis|Xclipse/i.test(gpu) ? 'medium' : 'low';
  if (/RTX [345]\d{3}|RX [679]\d{3}|Apple M\d+ (Pro|Max|Ultra)/i.test(gpu)) return 'ultra';
  if (/RTX|GTX 1[06]\d\d|RX 5|Apple M\d|Arc/i.test(gpu)) return 'high';
  return 'medium';
}
