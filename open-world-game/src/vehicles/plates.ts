/** Number plates. One pattern for everything on the road: 64, a letter, a digit, and five digits: 64-K5 12345. Every model has its own number, always the same one. */
import * as THREE from 'three';
import type { Kit, V3 } from '../world/kit.ts';
import { mix3 } from './body.ts';
import { on, Z } from './paint.ts';
import { add, GLYPH, low, sub, unit } from './parts.ts';

/** No I, J, O, Q or W: they are not used on plates. A belongs to the police. */
export const LETTERS = 'BCDEFGHKLMNPRSTUVXYZ';
export const PATTERN = /^64-[A-Z][0-9] [0-9]{5}$/;
/** The number of one model: ['64-K5', '12345']. */
export function numberOf(id: string): [string, string] {
  let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const next = (n: number) => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0; return h % n; };
  return [`64-${LETTERS[next(LETTERS.length)]}${1 + next(9)}`, String(next(100000)).padStart(5, '0')];
}
/** The same on one line, for the long plate of a car. */
export const lineOf = (id: string) => numberOf(id).join(' ');

/** A number somebody drew at the machine, '64-K5 12345', or null if it is not one. */
export const readPlate = (v: unknown): string | null => (typeof v === 'string' && PATTERN.test(v) && LETTERS.includes(v[3]) ? v : null);
/** A fresh number. It is drawn the moment a vehicle is bought, so that closing the game in the middle of the spin neither loses it nor gives another try. */
export function drawPlate(taken: readonly string[], rnd: () => number = Math.random): string {
  for (;;) { const s = `64-${LETTERS[Math.floor(rnd() * LETTERS.length)]}${Math.floor(rnd() * 10)} ${String(Math.floor(rnd() * 100000)).padStart(5, '0')}`; if (!taken.includes(s)) return s; }
}

/** Where a model carries its plates: middle, width, height, on one line or two. Noted while the model is made, for the player's own number to go over it. */
export interface PlateSpot { m: THREE.Matrix4; w: number; h: number; long: boolean }
const SPOTS = new WeakMap<Kit, PlateSpot[]>();
export const spotsOf = (k: Kit): readonly PlateSpot[] => SPOTS.get(k) ?? [];
function note(k: Kit, s: PlateSpot) { const all = SPOTS.get(k); if (all) all.push(s); else SPOTS.set(k, [s]); }
/** The plate of a car, standing at `at`, facing along z (`dir`), its upper edge leaning by `n`. */
export function carSpot(k: Kit, at: V3, w: number, h: number, dir: 1 | -1, lean: number) {
  const n = unit([0, lean, dir]), x: V3 = [dir, 0, 0], y: V3 = [0, n[2] * dir, -n[1] * dir];
  note(k, { m: new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...n)).setPosition(...add(at, n, .002)), w, h, long: w / h > 3 });
}
/** The player's own number, drawn in a picture. */
export function platePicture(text: string, long: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas'), W = c.width = long ? 1024 : 512, H = c.height = long ? 232 : 376, g = c.getContext('2d')!, [top, five] = text.split(' ');
  g.fillStyle = '#c4c7ca'; g.fillRect(0, 0, W, H); g.fillStyle = '#f5f5f0'; g.beginPath(); g.roundRect(5, 5, W - 10, H - 10, 16); g.fill(); g.strokeStyle = '#111214'; g.lineWidth = 6; g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 13); g.stroke();
  g.strokeStyle = '#0d0e10'; g.lineCap = 'round'; g.lineJoin = 'round';
  const row = (s: string, x0: number, wide: number, y: number, tall: number, pen: number) => {
    const part = (q: string) => (q === '-' ? .55 : q === ' ' ? .3 : q === '1' ? .72 : 1), gap = .3, all = [...s].reduce((q, d) => q + part(d), 0) + gap * (s.length - 1), u = Math.min(wide / all, tall * .62); let x = x0 + (wide - all * u) / 2; g.lineWidth = pen;
    for (const d of s) { const cw = u * part(d); if (d !== ' ') { g.beginPath(); for (const l of d === '-' ? [[[0, .5], [1, .5]]] : DIGITS[d] ?? GLYPH[d]) l.forEach(([a, b], i) => { const X = x + pen / 2 + a * (cw - pen), Y = y + pen / 2 + b * (tall - pen); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke(); } x += cw + gap * u; }
  };
  if (long) row(`${top} ${five}`, 46, W - 92, 46, H - 92, 21); else { row(top, 66, W - 132, 46, 130, 20); row(five, 36, W - 72, 204, 138, 21); }
  return c;
}

/** Can this be written on a plate? */
export const written = (c: string): boolean => c === '-' || c === ' ' || !!(DIGITS[c] ?? GLYPH[c]);
const DIGITS: Record<string, number[][][]> = {
  Z: [[[0, 0], [1, 0], [0, 1], [1, 1]]],
  0: [[[.16, 0], [.84, 0], [1, .18], [1, .82], [.84, 1], [.16, 1], [0, .82], [0, .18], [.16, 0]]], 1: [[[.12, .18], [.56, 0], [.56, 1]]], 2: [[[0, .18], [.16, 0], [.84, 0], [1, .16], [1, .38], [0, 1], [1, 1]]],
  3: [[[0, .14], [.16, 0], [.84, 0], [1, .16], [1, .36], [.84, .49], [.34, .49]], [[.84, .49], [1, .64], [1, .84], [.84, 1], [.16, 1], [0, .86]]], 4: [[[.74, 1], [.74, 0], [0, .7], [1, .7]]], 5: [[[1, 0], [.06, 0], [0, .45], [.84, .42], [1, .58], [1, .84], [.84, 1], [.12, 1], [0, .88]]],
  6: [[[.95, .06], [.8, 0], [.18, 0], [0, .18], [0, .82], [.16, 1], [.84, 1], [1, .84], [1, .6], [.84, .44], [0, .5]]], 7: [[[0, 0], [1, 0], [.36, 1]]],
  8: [[[.18, .48], [0, .34], [0, .15], [.16, 0], [.84, 0], [1, .15], [1, .34], [.82, .48], [.18, .48], [0, .63], [0, .85], [.16, 1], [.84, 1], [1, .85], [1, .63], [.82, .48]]], 9: [[[.05, .94], [.2, 1], [.82, 1], [1, .82], [1, .18], [.84, 0], [.16, 0], [0, .16], [0, .4], [.16, .56], [1, .5]]],
};
/** The two-line plate of a motorbike: `a` and `b` are its upper and lower edge in the middle line, seen from behind, `off` how far it stands out from there. Letters are flat strokes, so it needs no picture and no draw call of its own. */
export function numberPlate(k: Kit, a: V3, b: V3, id: string, off = .006, w = .19) {
  const n = unit([0, b[2] - a[2], a[1] - b[1]]), y = unit(sub(a, b)), h = Math.min(.14, Math.hypot(a[1] - b[1], a[2] - b[2])), s = h / .14, [top, five] = numberOf(id);
  k.pushM(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...y), new THREE.Vector3(...n)).setPosition(...add(mix3(a, b, .5), n, off))); note(k, { m: k.m.clone(), w, h, long: false });
  const face = (x0: number, y0: number, x1: number, y1: number, z: number) => k.quad(k.v(x0, y0, z, 0, 0, 1, 0, 0), k.v(x1, y0, z, 0, 0, 1, 0, 0), k.v(x1, y1, z, 0, 0, 1, 0, 0), k.v(x0, y1, z, 0, 0, 1, 0, 0)), W = w / 2, H = h / 2;
  on(k, Z.plain, 0xb9bdc0, .4).box(w, h, .002, 0, 0, -.0011); on(k, Z.plain, 0xf1f1ec, .55); face(-W + .002, -H + .002, W - .002, H - .002, .0006);
  on(k, Z.plain, 0x0d0e10, .7);
  if (!low(k)) for (const [x0, y0, x1, y1] of [[-W + .005, H - .0062, W - .005, H - .005], [-W + .005, -H + .005, W - .005, -H + .0062], [-W + .005, -H + .005, -W + .0062, H - .005], [W - .0062, -H + .005, W - .005, H - .005]]) face(x0, y0, x1, y1, .0011);
  const row = (text: string, wide: number, y0: number, tall: number) => {
    const part = (c: string) => (c === '-' ? .55 : c === '1' ? .72 : 1), gap = .3, all = [...text].reduce((q, c) => q + part(c), 0) + gap * (text.length - 1), u = Math.min(wide / all, tall * .62), e = .0039 * s; let x = -all * u / 2;
    for (const c of text) {
      const cw = u * part(c), P = (p: number[]) => [x + e + p[0] * (cw - 2 * e), y0 + tall / 2 - e - p[1] * (tall - 2 * e)];
      for (const line of c === '-' ? [[[0, .5], [1, .5]]] : DIGITS[c] ?? GLYPH[c]) for (let i = 1; i < line.length; i++) {
        const p = P(line[i - 1]), q = P(line[i]), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / l * e, dy = (q[1] - p[1]) / l * e, V = (r: number[], f: number, g: number) => k.v(r[0] + dx * f - dy * g, r[1] + dy * f + dx * g, .0014, 0, 0, 1, 0, 0);
        k.quad(V(p, -1, -1), V(q, 1, -1), V(q, 1, 1), V(p, -1, 1));
      }
      x += cw + u * gap;
    }
  };
  row(top, w * .72, .031 * s, .048 * s); row(five, w * .86, -.030 * s, .054 * s);
  k.pop();
}
