/** The Fortuner's lettering: Toyota's ovals, the name in the tailgate bar, plates and instruments, drawn as paths into one picture. */
import type { Cell } from './carbadge.ts';
import { GRILLE } from './fortunerbody.ts';
import { dials, emblem, honey, longPlate, painter, shortPlate, touch } from './everydaybadge.ts';
import { lineOf, numberOf } from './plates.ts';
export const CELLS: Record<'front' | 'emblem' | 'comb' | 'name' | 'long' | 'short' | 'screen' | 'touch', Cell> = { front: [.01, .01, .25, .18], emblem: [.27, .01, .51, .18], comb: [.53, .01, .99, .160], name: [.01, .19, .99, .225], long: [.01, .24, .73, .39], short: [.01, .41, .39, .60], screen: [.41, .41, .99, .61], touch: [.41, .63, .81, .87] };
/** Wide strokes in a box 14 by 10, y down. */
const L: Record<string, string> = { F: 'M13.4,1H3.6Q1,1 1,3.4V10M1,5.5H12', O: 'M4,1H10Q13,1 13,4V6.2Q13,9.2 10,9.2H4Q1,9.2 1,6.2V4Q1,1 4,1Z', R: 'M1,10V1H10.4Q13,1 13,3.4Q13,5.8 10.4,5.8H4M8.2,5.8L13,10', T: 'M0,1H14M7,1V10', U: 'M1,0V6.2Q1,9.2 4,9.2H10Q13,9.2 13,6.2V0', N: 'M1,10V1.2L13,8.8V0', E: 'M13.4,1H1V9.2H13.4M1,5.1H12' };
export function fortunerLettering(g: CanvasRenderingContext2D, size: number) {
  const cell = painter(g, size); cell(CELLS.front, (w, h) => emblem(g, w, h, true)); cell(CELLS.emblem, (w, h) => emblem(g, w, h, false)); cell(CELLS.comb, (w, h) => honey(g, w, h, GRILLE, .098, .054));
  cell(CELLS.name, (w, h) => { const k = h / 12, step = (w - 14 * k * 1.25) / 7; g.lineJoin = 'miter'; for (const [i, c] of [...'FORTUNER'].entries()) { g.save(); g.translate(i * step, k); g.scale(k * 1.25, k); g.strokeStyle = '#1a1c1f'; g.lineWidth = 2; g.stroke(new Path2D(L[c])); g.restore(); } });
  cell(CELLS.long, (w, h) => longPlate(g, w, h, lineOf('fortuner'))); cell(CELLS.short, (w, h) => shortPlate(g, w, h, ...numberOf('fortuner'))); cell(CELLS.screen, (w, h) => dials(g, w, h, 6, 220)); cell(CELLS.touch, (w, h) => touch(g, w, h));
}
