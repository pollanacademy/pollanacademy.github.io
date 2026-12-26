import { lineOf } from './plates.ts';
/** The Tifone's lettering: shield, script, model name and number plate, all drawn as paths into one picture. */
export type Cell = [number, number, number, number];
/** Where each piece sits in the picture, 0..1, y down. */
export const CELLS: Record<'shield' | 'script' | 'plate' | 'model' | 'screen', Cell> = { shield: [.01, .01, .29, .345], script: [.31, .01, .99, .21], plate: [.31, .23, .99, .39], model: [.01, .41, .49, .49], screen: [.51, .41, .99, .73] };
/** Two bolts of lightning side by side, in a box 100 wide and 120 tall. */
export const BOLTS = 'M40,18L18,66H36L26,104L62,54H42L56,18ZM74,22L62,48H76L64,84L94,44H78L88,22Z';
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
    g.fillStyle = gold(120); g.font = '800 10.5px Arial, sans-serif'; const s = 'FULMINI'; for (let i = 0; i < s.length; i++) { const a = (i - 3) / 5; g.save(); g.translate(50 + a * 34, 15.5 + a * a * 3.6); g.rotate(a * .16); g.scale(.86, 1); g.fillText(s[i], 0, 0); g.restore(); }
    g.translate(50, 66); g.scale(.86, .86); g.translate(-55, -61); g.fill(new Path2D(BOLTS));
  });
  cell(CELLS.script, (w, h) => {
    const go = (dx: number, dy: number, wd: number, c: string | CanvasGradient) => { g.save(); g.translate(w / 2 + dx, h * .52 + dy); g.font = `italic 700 ${h * .86}px Georgia, "Times New Roman", serif`; g.scale((w * .8) / g.measureText('Fulmini').width, 1); g.fillStyle = g.strokeStyle = c; g.fillText('Fulmini', 0, 0); if (wd > 3) { g.lineWidth = size * .003; g.strokeText('Fulmini', 0, 0); } g.restore(); };
    const q = g.createLinearGradient(0, -h * .4, 0, h * .4); for (const [t, c] of pale ? [[0, '#3a3d42'], [.5, '#0c0d0f'], [1, '#24262a']] as const : [[0, '#ffffff'], [.5, '#c9ced4'], [1, '#eef1f4']] as const) q.addColorStop(t, c); if (!pale) go(size * .0012, size * .002, 3.3, 'rgba(10,10,12,.9)'); go(0, 0, pale ? 2.9 : 2.1, q);
  });
  cell(CELLS.plate, (w, h) => plate(g, w, h, lineOf('huracan')));
  cell(CELLS.model, (w, h) => { g.font = `italic 700 ${h * .82}px Arial, sans-serif`; g.translate(w / 2, h * .52); g.transform((w * .94) / g.measureText('TF 610').width, 0, 0, 1, 0, 0); if (!pale) { g.fillStyle = 'rgba(8,8,10,.8)'; g.fillText('TF 610', 2, 2); } g.fillStyle = pale ? '#141518' : '#e4e7ea'; g.fillText('TF 610', 0, 0); });
  cell(CELLS.screen, (w, h) => { // the instruments: a big rev counter between two panels
    g.fillStyle = '#05080c'; g.fillRect(0, 0, w, h); const x = w / 2, y = h * .56, r = h * .40; g.lineWidth = r * .10; g.strokeStyle = '#25303a'; g.beginPath(); g.arc(x, y, r, 2.4, 7.0); g.stroke(); g.strokeStyle = '#d6252b'; g.beginPath(); g.arc(x, y, r, 6.5, 7.0); g.stroke(); g.strokeStyle = '#eef4f8';
    for (let i = 0; i <= 9; i++) { const a = 2.4 + (i / 9) * 4.6; g.lineWidth = r * .035; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86); g.lineTo(x + Math.cos(a) * r * 1.03, y + Math.sin(a) * r * 1.03); g.stroke(); g.fillStyle = '#dfe8ee'; g.font = `600 ${r * .19}px Arial, sans-serif`; g.fillText(String(i), x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68); }
    g.font = `700 ${r * .62}px Arial, sans-serif`; g.fillText('0', x, y); g.font = `500 ${r * .17}px Arial, sans-serif`; g.fillStyle = '#9fb0bb'; g.fillText('km/h', x, y + r * .42); g.fillStyle = '#f0a21c'; g.fillText('STRADA', x, y + r * .74);
    for (const s of [-1, 1]) { g.fillStyle = '#101820'; g.fillRect(x + s * w * .36 - w * .10, h * .22, w * .2, h * .6); g.fillStyle = '#cfe0ea'; g.font = `600 ${h * .085}px Arial, sans-serif`; g.fillText(s < 0 ? '31°C' : '07:30', x + s * w * .36, h * .34); g.fillStyle = '#48b56a'; for (let i = 0; i < 6; i++) g.fillRect(x + s * w * .36 - w * .08 + i * w * .027, h * .62, w * .018, h * .1); }
  });
}
