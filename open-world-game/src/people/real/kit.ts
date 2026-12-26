/** The people of the library, see NOTICE.md: loads bodies, heads and their pictures once, for everybody. */
import * as THREE from 'three';
import { CHIN, EYE, HEAD_F, J, shapeOf, type Shape } from '../rig.ts';
import type { Look } from '../types.ts';
import { assemble, read, type People } from './data.ts';
import { yoke } from './wear.ts';

type Files = readonly [colour: string, small: string, folds: string];
const PICS: Record<string, Files> = {
  'tee-m': [new URL('./tee-m.webp', import.meta.url).href, new URL('./tee-m-s.webp', import.meta.url).href, new URL('./tee-m-n.webp', import.meta.url).href],
  'polo-m': [new URL('./polo-m.webp', import.meta.url).href, new URL('./polo-m-s.webp', import.meta.url).href, new URL('./polo-m-n.webp', import.meta.url).href],
  'h-nam': [new URL('./h-nam.webp', import.meta.url).href, new URL('./h-nam-s.webp', import.meta.url).href, new URL('./h-nam-n.webp', import.meta.url).href],
  'tee-f': [new URL('./tee-f.webp', import.meta.url).href, new URL('./tee-f-s.webp', import.meta.url).href, new URL('./tee-f-n.webp', import.meta.url).href],
  'h-linh': [new URL('./h-linh.webp', import.meta.url).href, new URL('./h-linh-s.webp', import.meta.url).href, new URL('./h-linh-n.webp', import.meta.url).href],
  'shirt-m': [new URL('./shirt-m.webp', import.meta.url).href, new URL('./shirt-m-s.webp', import.meta.url).href, new URL('./shirt-m-n.webp', import.meta.url).href],
  'dobo-f': [new URL('./dobo-f.webp', import.meta.url).href, new URL('./dobo-f-s.webp', import.meta.url).href, new URL('./dobo-f-n.webp', import.meta.url).href],
  'kid': [new URL('./kid.webp', import.meta.url).href, new URL('./kid-s.webp', import.meta.url).href, new URL('./kid-n.webp', import.meta.url).href],
  'h-minh': [new URL('./h-minh.webp', import.meta.url).href, new URL('./h-minh-s.webp', import.meta.url).href, new URL('./h-minh-n.webp', import.meta.url).href],
  'h-old': [new URL('./h-old.webp', import.meta.url).href, new URL('./h-old-s.webp', import.meta.url).href, new URL('./h-old-n.webp', import.meta.url).href],
  'h-hoa': [new URL('./h-hoa.webp', import.meta.url).href, new URL('./h-hoa-s.webp', import.meta.url).href, new URL('./h-hoa-n.webp', import.meta.url).href],
  'h-my': [new URL('./h-my.webp', import.meta.url).href, new URL('./h-my-s.webp', import.meta.url).href, new URL('./h-my-n.webp', import.meta.url).href],
  'h-boy': [new URL('./h-boy.webp', import.meta.url).href, new URL('./h-boy-s.webp', import.meta.url).href, new URL('./h-boy-n.webp', import.meta.url).href],
  'csgt-m': [new URL('./csgt-m.webp', import.meta.url).href, new URL('./csgt-m-s.webp', import.meta.url).href, new URL('./csgt-m-n.webp', import.meta.url).href],
  'h-bao': [new URL('./h-bao.webp', import.meta.url).href, new URL('./h-bao-s.webp', import.meta.url).href, new URL('./h-bao-n.webp', import.meta.url).href],
  'h-girl': [new URL('./h-girl.webp', import.meta.url).href, new URL('./h-girl-s.webp', import.meta.url).href, new URL('./h-girl-n.webp', import.meta.url).href],
};
/** The player's parts come first; the town's follow once the game runs. */
const FIRST = ['tee-m', 'polo-m', 'h-nam', 'tee-f', 'h-linh'], FOLK = new URL('./folk.bin', import.meta.url).href, TOWN = new URL('./town.bin', import.meta.url).href;
/** The traffic police, with everything they carry. */ const LAW = ['csgt-m', 'h-bao'], COP = new URL('./cop.bin', import.meta.url).href, GEAR = [new URL('./gear.webp', import.meta.url).href, new URL('./gear-s.webp', import.meta.url).href] as const, FACES = ['h-bao', 'h-nam', 'h-minh', 'h-bao', 'h-nam', 'h-minh'];
export type Hat = 'cap' | 'helmet'; export type Held = 'baton' | 'radar' | 'pad' | null;
export interface Outfit { fig: 'm' | 'f' | 'c'; body: string; head: string }
const HANG: Record<Outfit['fig'], Shape['hang']> = { m: [0.09, -0.035, 0.17, 0.6, 0.20], f: [0.09, -0.04, 0.14, 0.6, 0.18], c: [0.05, -0.02, 0.14, 0.5, 0.18] }, GATHERED: Partial<Record<Look['hair'], 1>> = { bun: 1, curly: 1 }, TIED: Partial<Record<Look['hair'], 1>> = { ponytail: 1, braid: 1 }, SHIRTS: Partial<Record<Look['top'], 1>> = { shirt: 1, linen: 1, office: 1, baba: 1, dobo: 1 }, LOOSE: Partial<Record<Look['top'], 1>> = { dobo: 1, baba: 1 };
export class Kit {
  private files: People[] = []; private pics = new Map<string, THREE.Texture>(); private made = new Map<string, THREE.BufferGeometry>(); private shapes = new Map<string, Shape>(); readonly folds: boolean;
  private constructor(folds: boolean) { this.folds = folds; }
  private async get(file: string, parts: readonly string[]) {
    const r = await fetch(file); if (!r.ok) throw new Error('people: ' + r.status); const L = new THREE.TextureLoader(), one = async (key: string, url: string, colour: boolean) => { const t = await L.loadAsync(url); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.pics.set(key, t); };
    const d = read(await r.arrayBuffer()); await Promise.all(parts.flatMap(n => [one(n, PICS[n][this.folds ? 0 : 1], true), ...(this.folds ? [one(n + '-n', PICS[n][2], false)] : [])])); this.files.push(d);
  }
  /** `small`: half pictures and no folds, for phones. */
  static async load(small: boolean): Promise<Kit> { const k = new Kit(!small); await k.get(FOLK, FIRST); return k; }
  /** The clothes and faces of the town. */
  town = () => this.rest ??= this.get(TOWN, Object.keys(PICS).filter(n => !FIRST.includes(n) && !LAW.includes(n))).then(() => { this.all = true; }); private all = false; private rest: Promise<void> | null = null;
  get complete() { return this.all; }
  /** The officers' uniform, head and gear, once. */
  police = () => this.law ??= (async () => { await this.get(COP, LAW); const t = await new THREE.TextureLoader().loadAsync(GEAR[this.folds ? 0 : 1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.badge = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.52, metalness: 0.04, side: THREE.DoubleSide }); })(); private law: Promise<void> | null = null; badge: THREE.Material | null = null;
  /** What officer `n` wears and carries, as one mesh. */
  gear(n: number, level: number, on: Hat, held: Held) {
    const key = ['gear', n % 6, level, on, held].join(); let g = this.made.get(key); if (g) return g; this.made.set(key, g = assemble(this.files, 'm', [['g-kit', level], ['g-' + on, 0], ...(held ? [['g-' + held, 0] as const] : [])]));
    const u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const x = u.getX(i) * 1024, y = (1 - u.getY(i)) * 1024; if (x < 338 && y > 469 && y < 607) u.setXY(i, (x + (n % 3) * 341) / 1024, 1 - (y + (Math.floor(n / 3) % 2) * 140) / 1024); } return g;
  }
  /** Can this one be dressed with what is here? */
  fits(l: Look) { return this.complete || l.age !== 'child'; }
  /** what of the library a look is made of */
  outfit(l: Look): Outfit {
    const n = l.face ?? 0, all = this.complete; if (l.duty !== undefined && this.badge) { const h = FACES[l.duty % FACES.length]; return { fig: 'm', body: 'csgt-m', head: all || h !== 'h-minh' ? h : 'h-bao' }; } if (l.age === 'child') return { fig: 'c', body: 'kid', head: l.build === 'a' ? 'h-boy' : 'h-girl' };
    if (l.build === 'a') return { fig: 'm', body: l.bottom === 'shorts' ? 'polo-m' : all && SHIRTS[l.top] ? 'shirt-m' : 'tee-m', head: !all ? 'h-nam' : l.age === 'old' ? 'h-old' : l.hair === 'curtain' || l.hair === 'curly' || n % 2 ? 'h-minh' : 'h-nam' };
    return { fig: 'f', body: all && LOOSE[l.top] ? 'dobo-f' : 'tee-f', head: !all ? 'h-linh' : l.age === 'old' || GATHERED[l.hair] ? 'h-hoa' : TIED[l.hair] || n && n % 3 === 0 ? 'h-my' : 'h-linh' };
  }
  pic(n: string) { return this.pics.get(n)!; }
  fold(n: string) { return this.pics.get(n + '-n') ?? null; }
  /** The body carries the plain figure that throws the shadow behind its own triangles: `userData.main` and `userData.shadow` are the spans. */
  geo(o: Outfit, part: 'body' | 'head', level: number) {
    const key = o.fig + o[part] + (part === 'body' ? o.head : '') + level; let g = this.made.get(key); if (g) return g; if (part === 'head') { this.made.set(key, g = assemble(this.files, o.fig, [[o.head, level]])); return g; }
    const far = Math.min(2, level + 1), count = (n: string, l: number) => { const p = this.files.find(f => f.figures[o.fig]?.parts[n])!.figures[o.fig].parts[n]; return p[Math.min(l, p.length - 1)].t * 3; }; let main = count(o.body, level); const shadow = count(o.body, far) + count(o.head, far);
    g = assemble(this.files, o.fig, [[o.body, level], [o.body, far], [o.head, far]]); if (o.body === 'tee-f') ({ g, main } = yoke(g, main)); g.setDrawRange(0, main); g.userData = { main, shadow }; this.made.set(key, g); return g;
  }
  private bones(o: Outfit) { return this.files.find(f => f.figures[o.fig])!.figures[o.fig].rest; }
  /** hats and glasses were made for the old head: from there to the place of the new eyes, and how much larger */
  lift(o: Outfit): [number, number, number] { const r = this.bones(o), e = J.eyeR * 3; return [r[e + 1] - CHIN - EYE[1], -(r[e + 2] - HEAD_F - EYE[2]), o.fig === 'c' ? 1.16 : 1]; }
  shape(o: Outfit): Shape { let s = this.shapes.get(o.fig); if (!s) this.shapes.set(o.fig, s = { ...shapeOf(o.fig === 'f' ? 'b' : 'a'), rest: this.bones(o), slim: true, id: 'r' + o.fig, hang: HANG[o.fig] }); return s; }
}
