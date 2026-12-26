/** The Vios' lettering: Toyota's three ovals, the names on the boot, plates and instruments, drawn as paths into one picture. */
import type { Cell } from './carbadge.ts';
import { dials, emblem, longPlate, painter, shortPlate, touch } from './everydaybadge.ts';
import { lineOf, numberOf } from './plates.ts';
export const CELLS: Record<'front' | 'emblem' | 'name' | 'grade' | 'long' | 'short' | 'screen' | 'touch' | 'small', Cell> = { front: [.01, .01, .25, .18], emblem: [.27, .01, .51, .18], name: [.53, .01, .99, .11], grade: [.53, .12, .62, .20], small: [.64, .12, .72, .175], long: [.01, .21, .73, .36], short: [.01, .38, .39, .57], screen: [.41, .38, .99, .58], touch: [.41, .60, .81, .84] };

/** V I O S in wide leaning strokes, each letter in a box 10 by 10. */
const NAME = 'M.6,.9L4.4,9.1L10.4,.9M14.2,.4V9.6M18.6,5Q18.6,.9 22,.9H26.2Q29.6,.9 29.6,5Q29.6,9.1 26.2,9.1H22Q18.6,9.1 18.6,5ZM43.4,.95H36.2Q33.6,.95 33.6,3Q33.6,4.9 36,5H40.6Q43.4,5.1 43.4,7Q43.4,9.05 40.6,9.05H33';
export function viosLettering(g: CanvasRenderingContext2D, size: number) {
  const cell = painter(g, size), chrome = (h: number) => { const q = g.createLinearGradient(0, 0, 0, h); for (const [t, c] of [[0, '#f4f6f8'], [.45, '#aab0b6'], [.6, '#6f757b'], [1, '#d5d9dc']] as const) q.addColorStop(t, c); return q; };
  cell(CELLS.front, (w, h) => emblem(g, w, h, true)); cell(CELLS.emblem, (w, h) => emblem(g, w, h, false)); cell(CELLS.small, (w, h) => emblem(g, w, h, false));
  cell(CELLS.name, (w, h) => { const k = Math.min(w / 50, h / 13); g.translate(w / 2 + 2 * k, h / 2); g.transform(k, 0, -.26 * k, k, 0, 0); g.translate(-22, -5); const p = new Path2D(NAME); g.lineJoin = 'miter'; g.strokeStyle = '#4c5157'; g.lineWidth = 2.35; g.stroke(p); g.strokeStyle = chrome(10); g.lineWidth = 1.7; g.stroke(p); });
  cell(CELLS.grade, (w, h) => { const k = h / 13; g.translate(w / 2, h / 2); g.transform(k, 0, -.26 * k, k, 0, 0); g.translate(-5, -5); const p = new Path2D('M10.4,1H3.4Q.8,1 .8,5Q.8,9 3.4,9H9.6V5.2H5.6'); g.strokeStyle = '#4c5157'; g.lineWidth = 2.4; g.stroke(p); g.strokeStyle = chrome(10); g.lineWidth = 1.7; g.stroke(p); });
  cell(CELLS.long, (w, h) => longPlate(g, w, h, lineOf('vios'))); cell(CELLS.short, (w, h) => shortPlate(g, w, h, ...numberOf('vios')));
  cell(CELLS.screen, (w, h) => dials(g, w, h, 8, 220)); cell(CELLS.touch, (w, h) => touch(g, w, h));
}
