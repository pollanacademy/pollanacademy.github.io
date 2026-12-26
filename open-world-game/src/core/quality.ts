import type { Level, Quality } from './types.ts';

export const QUALITY: Record<Level, Quality> = {
  low: { id: 'low', pixelRatio: 1, grassDensity: 0.24, grassDistance: 22, shadowMap: 1024, ao: false, bloom: false, antialias: 'none', foliage: 0.45, particles: 0.4, textureSize: 512 },
  medium: { id: 'medium', rest: 3, pixelRatio: 1.25, grassDensity: 0.5, grassDistance: 38, shadowMap: 1536, ao: false, bloom: true, antialias: 'smaa', foliage: 0.7, particles: 0.7, textureSize: 1024 },
  phone: { id: 'medium', name: 'phone', pixelRatio: 2, grassDensity: 0.5, grassDistance: 38, shadowMap: 1536, ao: false, bloom: true, antialias: 'smaa', foliage: 0.85, particles: 0.7, textureSize: 1024, beat: 3 },
  high: { id: 'high', rest: 3, pixelRatio: 1.5, grassDensity: 0.8, grassDistance: 55, shadowMap: 2048, ao: true, bloom: true, antialias: 'smaa', foliage: 1, particles: 1, textureSize: 1024 },
  ultra: { id: 'ultra', rest: 3, pixelRatio: 2, grassDensity: 1, grassDistance: 75, shadowMap: 4096, ao: true, bloom: true, antialias: 'smaa', foliage: 1, particles: 1, textureSize: 2048 },
};

export const nameOf = (q: Quality): Level => q.name ?? q.id;

/** What a device may choose. A phone's browser closes the page when it takes the memory of a computer. */
export const choices = (touch: boolean): Level[] => (touch ? ['low', 'medium', 'phone'] : ['low', 'medium', 'high', 'ultra']);
/** The saved choice, made safe. `died`: the page was cut off in the middle of the game last time, so a phone gets one step less. */
export function safeQuality(q: Level | 'auto', touch: boolean, died: boolean): Level | 'auto' { return q === 'auto' || !choices(touch).includes(q) ? 'auto' : touch && died ? lower(q) : q; }
/** One step less of what a phone may have, `n` times. */
export function lower(q: Level, n = 1): Level { const c = choices(true); return c[Math.max(0, c.indexOf(q) - n)]; }
/** A level as this device gets it. A phone's screen has very small dots: too few pixels look blurred there, and what holds a good one up is the number of things drawn. */
export function levelFor(id: Level, touch: boolean, strong: boolean): Quality {
  const q = QUALITY[id]; if (!touch || id === 'phone') return q;
  return id === 'medium' ? { ...q, pixelRatio: 1.75, beat: 4, antialias: 'msaa' } : id === 'low' && strong ? { ...q, pixelRatio: 2 } : q;
}

/** First guess from the hardware. If frames are slow, a phone then draws fewer pixels and a computer takes a lower level. */
export function guessQuality(gl: WebGL2RenderingContext | WebGLRenderingContext): Level {
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  const touch = matchMedia('(pointer: coarse)').matches;
  if (/swiftshader|llvmpipe|software/i.test(gpu)) return 'low';
  if (touch) return /Apple GPU|Adreno \(TM\) [78]\d\d|Mali-G7[1-9]\d|Immortalis|Xclipse/i.test(gpu) ? 'phone' : 'low';
  return cardLevel(gpu);
}
/** Where a computer starts. The number at the end counts more than the series: a 3050 is half a 3070, and a laptop's card is weaker than its name. */
export function cardLevel(gpu: string): Level {
  const m = /RTX\s*(\d)0(\d)0/i.exec(gpu), laptop = /laptop|mobile|max-q/i.test(gpu);
  if (m) { const [series, size] = [+m[1], +m[2]]; return series >= 3 && size >= 7 && !laptop || series >= 4 && size >= 8 ? 'ultra' : size <= 5 ? 'medium' : 'high'; }
  if (/RX [679][89]\d\d|Apple M\d+ (Pro|Max|Ultra)/i.test(gpu)) return 'ultra';
  if (/RX [679]\d{3}|Apple M\d|Arc A7/i.test(gpu)) return 'high';
  return 'medium';
}
