/** The people of the library, see NOTICE.md: loads bodies, heads and their pictures once, for everybody. */
import * as THREE from 'three';
import { CHIN, EYE, HEAD_F, J, shapeOf, type Shape } from '../rig.ts';
import type { Look } from '../types.ts';
import { assemble, read, type People } from './data.ts';

type Files = readonly [colour: string, small: string, folds: string];
const PICS: Record<string, Files> = {
  'tee-m': [new URL('./tee-m.webp', import.meta.url).href, new URL('./tee-m-s.webp', import.meta.url).href, new URL('./tee-m-n.webp', import.meta.url).href],
  'polo-m': [new URL('./polo-m.webp', import.meta.url).href, new URL('./polo-m-s.webp', import.meta.url).href, new URL('./polo-m-n.webp', import.meta.url).href],
  'h-nam': [new URL('./h-nam.webp', import.meta.url).href, new URL('./h-nam-s.webp', import.meta.url).href, new URL('./h-nam-n.webp', import.meta.url).href],
  'tee-f': [new URL('./tee-f.webp', import.meta.url).href, new URL('./tee-f-s.webp', import.meta.url).href, new URL('./tee-f-n.webp', import.meta.url).href],
  'h-linh': [new URL('./h-linh.webp', import.meta.url).href, new URL('./h-linh-s.webp', import.meta.url).href, new URL('./h-linh-n.webp', import.meta.url).href],
};
const FOLK = new URL('./folk.bin', import.meta.url).href;
export interface Outfit { fig: 'm' | 'f'; body: string; head: string }
export class Kit {
  private data: People; private pics = new Map<string, THREE.Texture>(); private made = new Map<string, THREE.BufferGeometry>(); private shapes = new Map<string, Shape>(); readonly folds: boolean;
  private constructor(d: People, folds: boolean) { this.data = d; this.folds = folds; }
  /** `small`: half pictures and no folds, for phones. */
  static async load(small: boolean, parts: readonly string[] = Object.keys(PICS)): Promise<Kit> {
    const k = new Kit(read(await (await fetch(FOLK)).arrayBuffer()), !small), L = new THREE.TextureLoader(), get = async (key: string, url: string, colour: boolean) => { const t = await L.loadAsync(url); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; k.pics.set(key, t); };
    await Promise.all(parts.flatMap(n => [get(n, PICS[n][small ? 1 : 0], true), ...(small ? [] : [get(n + '-n', PICS[n][2], false)])])); return k;
  }
  /** what of the library a look is made of */
  outfit(l: Look): Outfit { return l.build === 'a' ? { fig: 'm', body: l.bottom === 'shorts' ? 'polo-m' : 'tee-m', head: 'h-nam' } : { fig: 'f', body: 'tee-f', head: 'h-linh' }; }
  pic(n: string) { return this.pics.get(n)!; }
  fold(n: string) { return this.pics.get(n + '-n') ?? null; }
  geo(o: Outfit, part: 'body' | 'head', level: number) { const n = o[part], key = o.fig + n + level; let g = this.made.get(key); if (!g) this.made.set(key, g = assemble(this.data, o.fig, [n], level)); return g; }
  /** hats and glasses were made for the old head: from there to the place of the new eyes */
  lift(o: Outfit): [number, number] { const r = this.data.figures[o.fig].rest, e = J.eyeR * 3; return [r[e + 1] - CHIN - EYE[1], -(r[e + 2] - HEAD_F - EYE[2])]; }
  shape(o: Outfit): Shape { let s = this.shapes.get(o.fig); if (!s) { const b = o.fig === 'm' ? 'a' : 'b'; this.shapes.set(o.fig, s = { ...shapeOf(b), rest: this.data.figures[o.fig].rest, slim: true, id: 'r' + o.fig, hang: o.fig === 'm' ? [0.09, -0.035, 0.17, 0.6, 0.20] : [0.09, -0.04, 0.14, 0.6, 0.18] }); } return s; }
}
