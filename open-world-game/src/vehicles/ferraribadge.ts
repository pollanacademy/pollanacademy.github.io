/** The Rondini's badges: blue shield, chrome swallow, the name, plates and instruments, drawn as paths into one picture. */
import { type Cell, plate } from './carbadge.ts';
import { lineOf, numberOf } from './plates.ts';
export const CELLS: Record<'shield' | 'horse' | 'nose' | 'name' | 'plate' | 'square' | 'screen', Cell> = { shield: [.01, .01, .25, .33], horse: [.27, .01, .52, .33], nose: [.01, .62, .19, .88], name: [.54, .03, .99, .14], plate: [.54, .17, .99, .28], square: [.01, .36, .37, .54], screen: [.39, .36, .99, .60] };
/** A swallow in flight seen from above, in a box 100 wide and 120 tall. */
export const SWALLOW = 'M50,34Q58,18 78,10Q92,5 98,2Q92,24 74,42Q66,50 60,56Q64,78 84,110Q62,98 52,78L50,72L48,78Q38,98 16,110Q36,78 40,56Q34,50 26,42Q8,24 2,2Q8,5 22,10Q42,18 50,34Z';
const SHIELD = 'M5,5Q50,12 95,5Q97,52 88,84Q78,110 50,126Q22,110 12,84Q3,52 5,5Z';

export function ferrariLettering(g: CanvasRenderingContext2D, size: number, pale = false) {
  const cell = (c: Cell, fn: (w: number, h: number) => void) => { g.save(); g.translate(c[0] * size, c[1] * size); fn((c[2] - c[0]) * size, (c[3] - c[1]) * size); g.restore(); };
  const chrome = (h: number) => { const q = g.createLinearGradient(0, 0, 0, h); for (const [t, c] of pale ? [[0, '#6d7379'], [.45, '#24272b'], [.6, '#8b9197'], [1, '#33373b']] as const : [[0, '#ffffff'], [.45, '#aeb5bb'], [.6, '#f6f8f9'], [1, '#b9c0c6']] as const) q.addColorStop(t, c); return q; };
  g.lineCap = 'butt'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  cell(CELLS.shield, (w, h) => {
    g.scale(w / 100, h / 130); const p = new Path2D(SHIELD); g.fillStyle = '#c9ced2'; g.fill(p); g.save(); g.translate(50, 64); g.scale(.945, .955); g.translate(-50, -64); g.fillStyle = '#17181a'; g.fill(p); g.restore();
    g.save(); g.translate(50, 64); g.scale(.91, .925); g.translate(-50, -64); g.fillStyle = '#1f6fb8'; g.fill(p); g.clip(p); for (const [i, c] of ['#f4f4f0', '#1f6fb8', '#f4f4f0'].entries()) { g.fillStyle = c; g.fillRect(0, 3 + i * 5.4, 100, 5.4); }
    g.fillStyle = '#f7f8f6'; g.save(); g.translate(20, 26); g.scale(.6, .62); g.fill(new Path2D(SWALLOW)); g.restore(); g.restore();
  });
  cell(CELLS.nose, (w, h) => { // the small upright badge on the bonnet
    g.scale(w / 100, h / 144); g.fillStyle = '#c9ced2'; g.beginPath(); g.roundRect(0, 0, 100, 144, 6); g.fill(); g.fillStyle = '#1f6fb8'; g.fillRect(4, 4, 92, 136); for (const [i, c] of ['#f4f4f0', '#1f6fb8', '#f4f4f0'].entries()) { g.fillStyle = c; g.fillRect(4, 4 + i * 5, 92, 5); }
    g.fillStyle = '#f7f8f6'; g.save(); g.translate(16, 24); g.scale(.68, .76); g.fill(new Path2D(SWALLOW)); g.restore(); g.font = '700 22px Georgia, "Times New Roman", serif'; g.translate(50, 128); g.scale(80 / g.measureText('Rondini').width, 1); g.fillText('Rondini', 0, 0);
  });
  cell(CELLS.horse, (w, h) => { g.scale(w / 100, h / 124); g.translate(0, 2); const p = new Path2D(SWALLOW); if (!pale) { g.save(); g.translate(1.4, 1.6); g.fillStyle = 'rgba(8,8,10,.75)'; g.fill(p); g.restore(); } g.fillStyle = chrome(120); g.fill(p); });
  cell(CELLS.name, (w, h) => {
    const word = (dx: number, dy: number, c: string | CanvasGradient) => { g.save(); g.translate(w / 2 + dx, h * .5 + dy); g.fillStyle = c; g.font = `italic 700 ${h * .92}px Georgia, "Times New Roman", serif`; g.scale((w * .9) / g.measureText('Rondini').width, 1); g.fillText('Rondini', 0, 0); g.restore(); };
    if (!pale) word(size * .001, size * .0015, 'rgba(8,8,10,.8)'); word(0, 0, chrome(h));
  });
  cell(CELLS.plate, (w, h) => plate(g, w, h, lineOf('ferrari')));
  cell(CELLS.square, (w, h) => { // the short plate, on two lines
    g.fillStyle = '#c4c7ca'; g.beginPath(); g.roundRect(0, 0, w, h, h * .06); g.fill(); g.fillStyle = '#f6f6f2'; g.beginPath(); g.roundRect(h * .02, h * .02, w - h * .04, h * .96, h * .05); g.fill(); g.strokeStyle = '#111214'; g.lineWidth = h * .018; g.beginPath(); g.roundRect(h * .045, h * .045, w - h * .09, h * .91, h * .04); g.stroke();
    g.fillStyle = '#101113'; g.font = `700 ${h * .40}px "Arial Narrow", Arial, sans-serif`; for (const [t, y, f] of [[numberOf('ferrari')[0], .29, .62], [numberOf('ferrari')[1], .725, .84]] as const) { g.save(); g.translate(w / 2, h * y); g.scale((w * f) / g.measureText(t).width, 1); g.fillText(t, 0, 0); g.restore(); }
  });
  cell(CELLS.screen, (w, h) => { // a yellow rev counter to 10 000 between two screens
    g.fillStyle = '#06080b'; g.fillRect(0, 0, w, h); const x = w / 2, y = h * .52, r = h * .46; g.fillStyle = '#f4c808'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#2a2c30'; g.lineWidth = r * .07; g.stroke();
    for (let i = 0; i <= 10; i++) { const a = 2.2 + (i / 10) * 4.4; g.strokeStyle = g.fillStyle = i > 7 ? '#c8161c' : '#121212'; g.lineWidth = r * .045; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .80, y + Math.sin(a) * r * .80); g.lineTo(x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93); g.stroke(); g.font = `700 ${r * .22}px Arial, sans-serif`; g.fillText(String(i), x + Math.cos(a) * r * .60, y + Math.sin(a) * r * .60); }
    g.fillStyle = '#121212'; g.fillRect(x - r * .17, y + r * .12, r * .34, r * .34); g.fillStyle = '#f04020'; g.font = `700 ${r * .30}px Arial, sans-serif`; g.fillText('N', x, y + r * .30); g.strokeStyle = '#c8161c'; g.lineWidth = r * .05; const a = 2.35; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); g.stroke();
    for (const s of [-1, 1]) { const c = x + s * w * .33; g.fillStyle = '#101820'; g.fillRect(c - w * .13, h * .14, w * .26, h * .72); g.fillStyle = '#dbe6ec'; g.font = `600 ${h * .13}px Arial, sans-serif`; g.fillText(s < 0 ? '31 °C' : '0 km/h', c, h * .32); g.fillStyle = s < 0 ? '#48b56a' : '#d2a01c'; for (let i = 0; i < 6; i++) g.fillRect(c - w * .10 + i * w * .034, h * .56, w * .022, h * .14); }
  });
}
