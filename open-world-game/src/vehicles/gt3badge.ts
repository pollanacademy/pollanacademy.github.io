/** The GT3's lettering: crest, PORSCHE, GT3, number plate and instruments, drawn as paths into one picture. */
import { type Cell, plate } from './carbadge.ts';
import { lineOf } from './plates.ts';
export const CELLS: Record<'crest' | 'name' | 'gt3' | 'plate' | 'screen', Cell> = { crest: [.01, .01, .27, .35], name: [.29, .02, .99, .066], gt3: [.29, .11, .63, .21], plate: [.29, .23, .99, .39], screen: [.01, .41, .99, .71] };
const SHIELD = 'M6,10Q28,4 50,11Q72,4 94,10Q97,50 92,76Q86,104 50,124Q14,104 8,76Q3,50 6,10Z', INNER = 'M30,46Q50,41 70,46Q72,68 67,80Q60,92 50,96Q40,92 33,80Q28,68 30,46Z';
/** A horse rearing up, in a box 60 wide and 70 tall. */
const HORSE = 'M14,66L18,56L16,46Q12,40 15,33Q18,27 25,25L31,14L28,10L34,3L39,2L42,6L49,11L47,15L40,14L39,21L47,23L52,17L55,19L50,28L42,28L37,33L45,36L43,43L40,42L41,39L34,37L29,42L31,50L27,59L30,66L25,66L22,58L25,49L21,48L23,56L19,66ZM14,38Q6,36 6,46Q6,54 10,58Q9,48 14,44Z';
/** An antler: a beam with three points, for one half of the shield. */
const ANTLER = 'M0,0Q14,-9 34,-6M8,-4L10,-13M18,-6.5L22,-15M28,-7L34,-14';
/** The wide letters of the name as strokes in a box 10 by 10. */
const WIDE: Record<string, string> = { P: 'M.8,10V.8H9.2V5.8H.8', O: 'M.8,.8H9.2V9.2H.8Z', R: 'M.8,10V.8H9.2V5.8H.8M5,5.8L9.4,10', S: 'M9.4,.8H.8V5H9.2V9.2H.6', C: 'M9.4,.8H.8V9.2H9.4', H: 'M.8,0V10M9.2,0V10M.8,5H9.2', E: 'M9.4,.8H.8V9.2H9.4M.8,5H9' };

export function gt3Lettering(g: CanvasRenderingContext2D, size: number) {
  const cell = (c: Cell, fn: (w: number, h: number) => void) => { g.save(); g.translate(c[0] * size, c[1] * size); fn((c[2] - c[0]) * size, (c[3] - c[1]) * size); g.restore(); };
  g.lineCap = 'butt'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  cell(CELLS.crest, (w, h) => {
    g.scale(w / 100, h / 130); const gold = g.createLinearGradient(0, 0, 0, 128); gold.addColorStop(0, '#f7dc8e'); gold.addColorStop(.5, '#dcb150'); gold.addColorStop(1, '#a87a22'); const p = new Path2D(SHIELD);
    g.fillStyle = '#3a2a0c'; g.fill(p); g.save(); g.translate(50, 64); g.scale(.965, .968); g.translate(-50, -64); g.fillStyle = gold; g.fill(p); g.clip(p);
    // red and black bars in two quarters, antlers in the other two
    for (const [x, y] of [[52, 27], [0, 79]]) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#141414' : '#b3161f'; g.fillRect(x, y + i * 8, 48, 7.4); }
    g.strokeStyle = '#141414'; g.lineWidth = 2.6; for (const [x, y, q] of [[9, 44, 1], [9, 60, 1], [9, 76, 1], [91, 96, -1], [88, 111, -1], [91, 82, -1]]) { g.save(); g.translate(x, y); g.scale(q, 1); g.stroke(new Path2D(ANTLER)); g.restore(); }
    g.strokeStyle = '#8a6418'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 26); g.lineTo(100, 26); g.moveTo(50, 26); g.lineTo(50, 130); g.moveTo(0, 78); g.lineTo(100, 78); g.stroke();
    const inner = new Path2D(INNER); g.fillStyle = gold; g.strokeStyle = '#4a360e'; g.lineWidth = 2; g.fill(inner); g.stroke(inner); g.fillStyle = '#141414'; g.save(); g.translate(33, 53); g.scale(.58, .58); g.fill(new Path2D(HORSE)); g.restore(); g.font = '700 5.4px Arial, sans-serif'; g.fillText('STUTTGART', 50, 49.5); g.restore();
    g.fillStyle = '#17120a'; g.font = '800 14px Arial, sans-serif'; g.translate(50, 18); g.scale(82 / g.measureText('PORSCHE').width, 1); g.fillText('PORSCHE', 0, 0);
  });
  cell(CELLS.name, (w, h) => { const s = 'PORSCHE', a = h * .72, step = w / s.length, wd = step * .74; g.strokeStyle = '#a3a9af'; g.lineWidth = 1.5; for (let i = 0; i < s.length; i++) { g.save(); g.translate(step * i + (step - wd) / 2, h * .14); g.scale(wd / 10, a / 10); g.stroke(new Path2D(WIDE[s[i]])); g.restore(); } });
  cell(CELLS.gt3, (w, h) => { g.font = `italic 800 ${h * 1.02}px Arial, sans-serif`; g.translate(w / 2, h * .53); g.scale((w * .9) / g.measureText('GT3').width, 1); g.fillStyle = '#0e0f11'; g.fillText('GT3', 0, 0); });
  cell(CELLS.plate, (w, h) => plate(g, w, h, lineOf('gt3')));
  cell(CELLS.screen, (w, h) => { // a rev counter to 10 000 between two screens
    g.fillStyle = '#06080b'; g.fillRect(0, 0, w, h); const dial = (x: number, r: number, n: number, name: string, hot: number) => {
      const y = h * .5; g.fillStyle = '#0c0f13'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#59626b'; g.lineWidth = r * .04; g.stroke(); g.strokeStyle = '#eef2f5'; g.fillStyle = '#eef2f5';
      for (let i = 0; i <= n; i++) { const a = 2.3 + (i / n) * 4.7; g.strokeStyle = i >= hot ? '#e0262c' : '#eef2f5'; g.lineWidth = r * .045; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .80, y + Math.sin(a) * r * .80); g.lineTo(x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93); g.stroke(); g.font = `600 ${r * .2}px Arial, sans-serif`; g.fillText(String(i), x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62); }
      g.strokeStyle = '#ff5a1f'; g.lineWidth = r * .05; const a = 2.42; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); g.stroke(); g.font = `600 ${r * .17}px Arial, sans-serif`; g.fillText(name, x, y + r * .34);
    };
    dial(w * .5, h * .46, 10, 'GT3', 9); dial(w * .285, h * .38, 6, 'bar', 9); dial(w * .715, h * .38, 6, '°C', 9); dial(w * .10, h * .32, 4, 'km/h', 9); dial(w * .90, h * .32, 4, '1/1', 9);
  });
}
