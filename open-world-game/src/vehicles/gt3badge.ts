/** The Falkner 9R's lettering: crest, name, model, number plate and instruments, drawn as paths into one picture. */
import { type Cell, plate } from './carbadge.ts';
import { lineOf } from './plates.ts';
export const CELLS: Record<'crest' | 'name' | 'gt3' | 'plate' | 'screen', Cell> = { crest: [.01, .01, .27, .35], name: [.29, .02, .99, .066], gt3: [.29, .11, .63, .21], plate: [.29, .23, .99, .39], screen: [.01, .41, .99, .71] };
const SHIELD = 'M6,10Q28,4 50,11Q72,4 94,10Q97,50 92,76Q86,104 50,124Q14,104 8,76Q3,50 6,10Z';
/** A falcon with raised wings, in a box 100 wide and 90 tall. */
const FALCON = 'M50,20L58,28L56,40Q74,34 82,18L98,4Q100,34 82,52L88,54Q76,66 60,64L62,86L50,78L38,86L40,64Q24,66 12,54L18,52Q0,34 2,4L18,18Q26,34 44,40L42,28Z';
/** The wide letters of the name as strokes in a box 10 by 10. */
const WIDE: Record<string, string> = { F: 'M9.4,.8H.8V10M.8,5H9', A: 'M.4,10L5,.8L9.6,10M2.4,6.6H7.6', L: 'M.8,0V9.2H9.4', K: 'M.8,0V10M9.2,0L1.4,5.6M4,4L9.4,10', N: 'M.8,10V.8L9.2,9.2V0', R: 'M.8,10V.8H9.2V5.8H.8M5,5.8L9.4,10', E: 'M9.4,.8H.8V9.2H9.4M.8,5H9' };

export function gt3Lettering(g: CanvasRenderingContext2D, size: number) {
  const cell = (c: Cell, fn: (w: number, h: number) => void) => { g.save(); g.translate(c[0] * size, c[1] * size); fn((c[2] - c[0]) * size, (c[3] - c[1]) * size); g.restore(); };
  g.lineCap = 'butt'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  cell(CELLS.crest, (w, h) => {
    g.scale(w / 100, h / 130); const gold = g.createLinearGradient(0, 0, 0, 128); gold.addColorStop(0, '#f7dc8e'); gold.addColorStop(.5, '#dcb150'); gold.addColorStop(1, '#a87a22'); const p = new Path2D(SHIELD);
    g.fillStyle = '#3a2a0c'; g.fill(p); g.save(); g.translate(50, 64); g.scale(.965, .968); g.translate(-50, -64); g.fillStyle = gold; g.fill(p); g.clip(p);
    g.fillStyle = '#20415f'; g.fillRect(0, 27, 100, 110); g.fillStyle = '#e9edf0'; g.save(); g.translate(17, 38); g.scale(.66, .7); g.fill(new Path2D(FALCON)); g.restore(); g.restore();
    g.fillStyle = '#17120a'; g.font = '800 14px Arial, sans-serif'; g.translate(50, 18); g.scale(82 / g.measureText('FALKNER').width, 1); g.fillText('FALKNER', 0, 0);
  });
  cell(CELLS.name, (w, h) => { const s = 'FALKNER', a = h * .72, step = w / s.length, wd = step * .74; g.strokeStyle = '#a3a9af'; g.lineWidth = 1.5; for (let i = 0; i < s.length; i++) { g.save(); g.translate(step * i + (step - wd) / 2, h * .14); g.scale(wd / 10, a / 10); g.stroke(new Path2D(WIDE[s[i]])); g.restore(); } });
  cell(CELLS.gt3, (w, h) => { g.font = `italic 800 ${h * 1.02}px Arial, sans-serif`; g.translate(w / 2, h * .53); g.scale(1.1, 1); g.fillStyle = '#0e0f11'; g.fillText('9R', 0, 0); });
  cell(CELLS.plate, (w, h) => plate(g, w, h, lineOf('gt3')));
  cell(CELLS.screen, (w, h) => { // a rev counter to 10 000 between two screens
    g.fillStyle = '#06080b'; g.fillRect(0, 0, w, h); const dial = (x: number, r: number, n: number, name: string, hot: number) => {
      const y = h * .5; g.fillStyle = '#0c0f13'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#59626b'; g.lineWidth = r * .04; g.stroke(); g.strokeStyle = '#eef2f5'; g.fillStyle = '#eef2f5';
      for (let i = 0; i <= n; i++) { const a = 2.3 + (i / n) * 4.7; g.strokeStyle = i >= hot ? '#e0262c' : '#eef2f5'; g.lineWidth = r * .045; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .80, y + Math.sin(a) * r * .80); g.lineTo(x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93); g.stroke(); g.font = `600 ${r * .2}px Arial, sans-serif`; g.fillText(String(i), x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62); }
      g.strokeStyle = '#ff5a1f'; g.lineWidth = r * .05; const a = 2.42; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); g.stroke(); g.font = `600 ${r * .17}px Arial, sans-serif`; g.fillText(name, x, y + r * .34);
    };
    dial(w * .5, h * .46, 10, '9R', 9); dial(w * .285, h * .38, 6, 'bar', 9); dial(w * .715, h * .38, 6, '°C', 9); dial(w * .10, h * .32, 4, 'km/h', 9); dial(w * .90, h * .32, 4, '1/1', 9);
  });
}
