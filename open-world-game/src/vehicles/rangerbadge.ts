/** The Walker's lettering: Dawson's green oval, the names, plates and instruments, drawn as paths into one picture. */
import type { Cell } from './carbadge.ts';
import { dials, honey, longPlate, painter, shortPlate } from './everydaybadge.ts';
import { GRILLE } from './rangerbody.ts';
import { lineOf, numberOf } from './plates.ts';
export const CELLS: Record<'oval' | 'ranger' | 'wild' | 'long' | 'short' | 'screen' | 'touch' | 'comb', Cell> = { comb: [.01, .65, .39, .772], oval: [.01, .01, .39, .165], wild: [.41, .02, .99, .075], ranger: [.01, .18, .99, .235], long: [.01, .25, .73, .40], short: [.01, .42, .39, .61], screen: [.41, .42, .99, .63], touch: [.41, .65, .67, .99] };
/** Letters of straight strokes in a box 10 wide and 10 tall, y down. */
const L: Record<string, string> = { R: 'M1,10V1H8L9.2,2.2V5L8,6.2H1M5.6,6.2L9.4,10', A: 'M.6,10V3L2.6,1H7.4L9.4,3V10M.6,6.6H9.4', N: 'M1,10V1L9,10V1', G: 'M9.3,2.6L7.8,1H2.4L.8,2.6V8.4L2.4,10H9.2V5.8H5.4', E: 'M9.3,1H1V10H9.3M1,5.5H8.4', W: 'M.4,1L2.6,10L5,3.4L7.4,10L9.6,1', I: 'M5,1V10', L: 'M1,1V10H9', D: 'M1,1H7L9,3V8L7,10H1Z', T: 'M.4,1H9.6M5,1V10', K: 'M1,1V10M9,1L1.6,6M4.2,4.4L9.4,10' };
export function word(g: CanvasRenderingContext2D, s: string, w: number, h: number, draw: (p: Path2D) => void) { const n = s.length, cw = w / (n * 1.32 - .32); for (let i = 0; i < n; i++) { g.save(); g.translate(i * cw * 1.32, h * .06); g.scale(cw / 10, h * .88 / 11); draw(new Path2D(L[s[i]])); g.restore(); } }
export function dawsonOval(g: CanvasRenderingContext2D, w: number, h: number) {
  const e = (k: number, c: string | CanvasGradient) => { g.fillStyle = c; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 * .985 - (1 - k) * h / 2, h / 2 * .97 * k, 0, 0, 7); g.fill(); }, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fbfcfd'); q.addColorStop(.5, '#b9bfc5'); q.addColorStop(1, '#eef0f2');
  e(1, '#20252b'); e(.965, q); e(.885, '#143d2a'); e(.835, q); e(.80, '#1c5a3c'); g.fillStyle = '#f4f6f8'; g.font = `800 ${h * .42}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(w / 2, h * .53); g.scale((w * .66) / g.measureText('DAWSON').width, 1); g.fillText('DAWSON', 0, 0); g.restore();
}
export function rangerLettering(g: CanvasRenderingContext2D, size: number, pale: boolean) {
  const cell = painter(g, size); cell(CELLS.oval, (w, h) => dawsonOval(g, w, h));
  // pressed into the metal: dark along the top edge, light along the bottom one
  cell(CELLS.ranger, (w, h) => { g.translate(w * .005, 0); g.lineJoin = 'miter'; const s = (dy: number, c: string, lw: number) => { g.save(); g.translate(0, dy); word(g, 'WALKER', w * .99, h, p => { g.strokeStyle = c; g.lineWidth = lw; g.stroke(p); }); g.restore(); }; s(h * .035, pale ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.38)', 1.9); s(-h * .02, 'rgba(0,0,0,.62)', 1.9); s(.0, pale ? 'rgba(92,96,102,.95)' : 'rgba(12,12,14,.55)', 1.5); });
  cell(CELLS.wild, (w, h) => { g.translate(w * .01, h * .08); g.scale(.98, .84); g.lineJoin = 'miter'; word(g, 'WIDELAND', w, h, p => { g.strokeStyle = '#17181b'; g.lineWidth = 2.5; g.stroke(p); g.strokeStyle = '#d6dadd'; g.lineWidth = 1.5; g.stroke(p); }); });
  cell(CELLS.long, (w, h) => longPlate(g, w, h, lineOf('ranger'))); cell(CELLS.short, (w, h) => shortPlate(g, w, h, ...numberOf('ranger'))); cell(CELLS.screen, (w, h) => dials(g, w, h, 6, 240, '#ff9a3c'));
  cell(CELLS.comb, (w, h) => honey(g, w, h, GRILLE, .165, .092));
  cell(CELLS.touch, (w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0e2348'); q.addColorStop(1, '#070c18'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#eef3f8'; g.font = `600 ${h * .035}px Arial, sans-serif`; g.fillText('07:30', w * .5, h * .035); g.fillStyle = '#1c3b30'; g.fillRect(w * .05, h * .08, w * .9, h * .40); g.strokeStyle = '#7fd0a4'; g.lineWidth = w * .012; g.beginPath(); g.moveTo(w * .1, h * .44); g.quadraticCurveTo(w * .4, h * .30, w * .45, h * .10); g.moveTo(w * .08, h * .20); g.lineTo(w * .92, h * .36); g.stroke(); g.strokeStyle = '#3f8cff'; g.lineWidth = w * .022; g.beginPath(); g.moveTo(w * .3, h * .46); g.quadraticCurveTo(w * .45, h * .30, w * .80, h * .33); g.stroke();
    ['#3cb35a', '#e2542f', '#3a86e0', '#e0a52b'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(w * (.07 + i * .225), h * .52, w * .185, h * .13, w * .03); g.fill(); }); g.fillStyle = '#141c2a'; g.fillRect(w * .05, h * .69, w * .9, h * .13); g.fillStyle = '#eef3f8'; g.font = `600 ${h * .05}px Arial, sans-serif`; g.fillText('22°', w * .18, h * .92); g.fillText('22°', w * .82, h * .92);
  });
}
