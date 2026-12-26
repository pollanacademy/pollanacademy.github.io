import { lineOf } from './plates.ts';
/** The Huracán's lettering: shield, script, model name and number plate, all drawn as paths into one picture. */
export type Cell = [number, number, number, number];
/** Where each piece sits in the picture, 0..1, y down. */
export const CELLS: Record<'shield' | 'script' | 'plate' | 'model' | 'screen', Cell> = { shield: [.01, .01, .29, .345], script: [.31, .01, .99, .21], plate: [.31, .23, .99, .39], model: [.01, .41, .49, .49], screen: [.51, .41, .99, .73] };
/** Handwritten strokes, lower-case letters ten units tall, and how far each moves the pen. */
const PEN: [string, number][] = [
  ['M10,-19C13,-25 17,-21 12,-14C8,-8 5,-2 2,-1C-1,0 0,-4 4,-2.5C8,-1 12,1 16,-3', 14], ['M8,-9C2,-11 -1,-1 3,0C6,0 8,-5 8.5,-9C8,-4 8,0 11,-2', 10],
  ['M0,-2C1,-6 2,-9 3,-9C4,-9 3,-3 2.5,0C3.5,-6 6,-9.5 7.3,-9C8.4,-8 7,-3 7,0C8,-6 10.5,-9.5 12,-9C13.4,-8 11,0 13.5,0C14.5,0 15,-1 16,-2', 15], ['M0,-2C4,-8 7,-18 5,-19C3,-19 2,-6 2.5,-2C3,1 8,0 8,-5C8,-8 6,-8 5.5,-6C6,-4 9,-5 11,-7', 10],
  ['M4,-9C0,-9 -1,0 3,0C7,0 8,-9 4,-9C5,-6 8,-6 10,-7', 9], ['M0,-7C2,-7 2,-10 3,-10C3.5,-8 5,-8.5 6,-8.5C5,-5 4,0 6,0C8,0 8.5,-1 9,-2', 8.5], ['M8,-9C2,-11 -1,-1 3,0C6,0 8,-5 8.5,-9C8,-2 7,8 3,8C-1,8 2,2 11,-2', 10],
  ['M0,-2C4,-8 7,-18 5,-19C3,-19 2.5,-6 2,0C3,-5 6,-9.5 7.5,-9C9,-8 6.5,0 9,0C10,0 11,-1 11.5,-2', 11], ['M0,-2C2,-5 2.5,-8 3,-9C2.5,-5 1.5,0 4,0C5.5,0 6,-1 6.5,-2M4.2,-13L4.4,-13.4', 6], ['M0,-2C1,-6 2,-9 3,-9C4,-9 3,-3 2.5,0C3.5,-6 6,-9.5 7.5,-9C9,-8 6.5,0 9,0C10,0 11,-1 11.5,-2', 11], ['M0,-2C2,-5 2.5,-8 3,-9C2.5,-5 1.5,0 4,0C5.5,0 6,-.5 7,-1M4.2,-13L4.4,-13.4', 6]];
/** Bull seen from the side, head down, in a box 100 wide and 120 tall. */
export const BULL = 'M20,66C22,59 26,53 31,50C30,45 27,43 23,43C29,39 36,42 39,48C45,39 54,37 62,42C70,44 76,43 80,47C86,44 88,38 83,33C92,37 93,48 85,52C84,59 82,63 86,69L90,82L84,83C80,74 76,71 72,67C70,73 73,79 68,89L62,88C65,78 62,71 60,65C54,70 49,70 44,68C42,75 36,79 31,83L26,79C32,74 34,70 35,66C31,68 27,71 23,70Z';
const SHIELD = 'M7,11Q50,-3 93,11L90,68Q82,99 50,117Q18,99 10,68Z';

/** A Vietnamese plate, one line, black on white. */
export function plate(g: CanvasRenderingContext2D, w: number, h: number, s: string) {
  g.fillStyle = '#c4c7ca'; g.beginPath(); g.roundRect(0, 0, w, h, h * .09); g.fill(); g.fillStyle = '#f6f6f2'; g.beginPath(); g.roundRect(h * .03, h * .03, w - h * .06, h * .94, h * .07); g.fill(); g.strokeStyle = '#111214'; g.lineWidth = h * .03; g.beginPath(); g.roundRect(h * .07, h * .07, w - h * .14, h * .86, h * .06); g.stroke();
  g.fillStyle = '#101113'; g.font = `700 ${h * .74}px "Arial Narrow", Arial, sans-serif`; const m = g.measureText(s).width; g.translate(w / 2, h * .53); g.scale((w * .88) / m, 1); g.fillText(s, 0, 0);
}
export function lettering(g: CanvasRenderingContext2D, size: number, pale = false) {
  const cell = (c: Cell, fn: (w: number, h: number) => void) => { g.save(); g.translate(c[0] * size, c[1] * size); fn((c[2] - c[0]) * size, (c[3] - c[1]) * size); g.restore(); };
  const gold = (h: number) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff0b4'); q.addColorStop(.45, '#e0b245'); q.addColorStop(1, '#b07c1c'); return q; };
  g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  cell(CELLS.shield, (w, h) => {
    g.scale(w / 100, h / 120); const p = new Path2D(SHIELD); g.fillStyle = gold(120); g.fill(p); g.save(); g.translate(50, 58); g.scale(.89, .905); g.translate(-50, -58); g.fillStyle = '#0a0a0b'; g.fill(p); g.restore();
    g.fillStyle = gold(120); g.font = '800 10.5px Arial, sans-serif'; const s = 'LAMBORGHINI'; for (let i = 0; i < s.length; i++) { const a = (i - 5) / 5; g.save(); g.translate(50 + a * 34, 15.5 + a * a * 3.6); g.rotate(a * .16); g.scale(.86, 1); g.fillText(s[i], 0, 0); g.restore(); }
    g.translate(50, 66); g.scale(.86, .86); g.translate(-55, -61); g.fill(new Path2D(BULL));
  });
  cell(CELLS.script, (w, h) => {
    const len = PEN.reduce((n, p) => n + p[1], 0) + 4, k = Math.min(w / (len + 10), h / 31); const go = (dx: number, dy: number, wd: number, c: string | CanvasGradient) => { g.save(); g.translate((w - len * k) / 2 + dx, h * .69 + dy); g.transform(k, 0, -.22 * k, k, 0, 0); g.strokeStyle = c; g.lineWidth = wd; for (const [d, adv] of PEN) { g.stroke(new Path2D(d)); g.translate(adv, 0); } g.restore(); };
    const q = g.createLinearGradient(0, -20, 0, 8); for (const [t, c] of pale ? [[0, '#3a3d42'], [.5, '#0c0d0f'], [1, '#24262a']] as const : [[0, '#ffffff'], [.5, '#c9ced4'], [1, '#eef1f4']] as const) q.addColorStop(t, c); if (!pale) go(size * .0012, size * .002, 3.3, 'rgba(10,10,12,.9)'); go(0, 0, pale ? 2.9 : 2.1, q);
  });
  cell(CELLS.plate, (w, h) => plate(g, w, h, lineOf('huracan')));
  cell(CELLS.model, (w, h) => { g.font = `italic 700 ${h * .82}px Arial, sans-serif`; g.translate(w / 2, h * .52); g.transform((w * .94) / g.measureText('LP 610-4').width, 0, 0, 1, 0, 0); if (!pale) { g.fillStyle = 'rgba(8,8,10,.8)'; g.fillText('LP 610-4', 2, 2); } g.fillStyle = pale ? '#141518' : '#e4e7ea'; g.fillText('LP 610-4', 0, 0); });
  cell(CELLS.screen, (w, h) => { // the instruments: a big rev counter between two panels
    g.fillStyle = '#05080c'; g.fillRect(0, 0, w, h); const x = w / 2, y = h * .56, r = h * .40; g.lineWidth = r * .10; g.strokeStyle = '#25303a'; g.beginPath(); g.arc(x, y, r, 2.4, 7.0); g.stroke(); g.strokeStyle = '#d6252b'; g.beginPath(); g.arc(x, y, r, 6.5, 7.0); g.stroke(); g.strokeStyle = '#eef4f8';
    for (let i = 0; i <= 9; i++) { const a = 2.4 + (i / 9) * 4.6; g.lineWidth = r * .035; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86); g.lineTo(x + Math.cos(a) * r * 1.03, y + Math.sin(a) * r * 1.03); g.stroke(); g.fillStyle = '#dfe8ee'; g.font = `600 ${r * .19}px Arial, sans-serif`; g.fillText(String(i), x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68); }
    g.font = `700 ${r * .62}px Arial, sans-serif`; g.fillText('0', x, y); g.font = `500 ${r * .17}px Arial, sans-serif`; g.fillStyle = '#9fb0bb'; g.fillText('km/h', x, y + r * .42); g.fillStyle = '#f0a21c'; g.fillText('STRADA', x, y + r * .74);
    for (const s of [-1, 1]) { g.fillStyle = '#101820'; g.fillRect(x + s * w * .36 - w * .10, h * .22, w * .2, h * .6); g.fillStyle = '#cfe0ea'; g.font = `600 ${h * .085}px Arial, sans-serif`; g.fillText(s < 0 ? '31°C' : '07:30', x + s * w * .36, h * .34); g.fillStyle = '#48b56a'; for (let i = 0; i < 6; i++) g.fillRect(x + s * w * .36 - w * .08 + i * w * .027, h * .62, w * .018, h * .1); }
  });
}
