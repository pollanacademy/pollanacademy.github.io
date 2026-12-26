/** The Ferrari's badges: yellow shield, chrome horse, the long-F name, plates and instruments, drawn as paths into one picture. */
import { type Cell, plate } from './carbadge.ts';
import { lineOf, numberOf } from './plates.ts';
export const CELLS: Record<'shield' | 'horse' | 'nose' | 'name' | 'plate' | 'square' | 'screen', Cell> = { shield: [.01, .01, .25, .33], horse: [.27, .01, .52, .33], nose: [.01, .62, .19, .88], name: [.54, .03, .99, .14], plate: [.54, .17, .99, .28], square: [.01, .36, .37, .54], screen: [.39, .36, .99, .60] };
/** The horse rearing up to the left, in a box 100 wide and 120 tall. */
export const HORSE = 'M35,3L38,10Q50,14 55,28Q59,41 68,47Q78,53 80,64Q85,56 82,44Q78,28 87,17Q93,9 99,13Q91,20 91,33Q96,52 89,67Q86,75 80,78Q78,88 73,93L80,104L73,115L75,120H63L67,113L70,105L61,97Q54,91 52,82Q47,88 41,93L44,106L36,112L36,117L28,117L30,109L36,104L32,92Q38,84 41,76Q37,72 36,68L26,72L17,84L8,85L8,80L14,79L22,66L36,60L36,56L24,52L11,59L2,53L4,48L11,52L23,44L37,46Q38,38 34,32L27,31Q22,37 16,36L11,31Q14,22 22,16Q27,9 32,10Z';
const SHIELD = 'M5,5Q50,12 95,5Q97,52 88,84Q78,110 50,126Q22,110 12,84Q3,52 5,5Z';

export function ferrariLettering(g: CanvasRenderingContext2D, size: number, pale = false) {
  const cell = (c: Cell, fn: (w: number, h: number) => void) => { g.save(); g.translate(c[0] * size, c[1] * size); fn((c[2] - c[0]) * size, (c[3] - c[1]) * size); g.restore(); };
  const chrome = (h: number) => { const q = g.createLinearGradient(0, 0, 0, h); for (const [t, c] of pale ? [[0, '#6d7379'], [.45, '#24272b'], [.6, '#8b9197'], [1, '#33373b']] as const : [[0, '#ffffff'], [.45, '#aeb5bb'], [.6, '#f6f8f9'], [1, '#b9c0c6']] as const) q.addColorStop(t, c); return q; };
  g.lineCap = 'butt'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  cell(CELLS.shield, (w, h) => {
    g.scale(w / 100, h / 130); const p = new Path2D(SHIELD); g.fillStyle = '#c9ced2'; g.fill(p); g.save(); g.translate(50, 64); g.scale(.945, .955); g.translate(-50, -64); g.fillStyle = '#17181a'; g.fill(p); g.restore();
    g.save(); g.translate(50, 64); g.scale(.91, .925); g.translate(-50, -64); g.fillStyle = '#f7d000'; g.fill(p); g.clip(p); for (const [i, c] of ['#0a8f3c', '#f4f4f0', '#d2141c'].entries()) { g.fillStyle = c; g.fillRect(0, 3 + i * 5.4, 100, 5.4); }
    g.fillStyle = '#121212'; g.save(); g.translate(22, 25); g.scale(.56, .62); g.fill(new Path2D(HORSE)); g.restore(); g.font = '700 21px Georgia, "Times New Roman", serif'; g.fillText('S', 28, 96); g.fillText('F', 72, 96); g.restore();
  });
  cell(CELLS.nose, (w, h) => { // the small upright badge on the bonnet
    g.scale(w / 100, h / 144); g.fillStyle = '#c9ced2'; g.beginPath(); g.roundRect(0, 0, 100, 144, 6); g.fill(); g.fillStyle = '#f7d000'; g.fillRect(4, 4, 92, 136); for (const [i, c] of ['#0a8f3c', '#f4f4f0', '#d2141c'].entries()) { g.fillStyle = c; g.fillRect(4, 4 + i * 5, 92, 5); }
    g.fillStyle = '#121212'; g.save(); g.translate(16, 24); g.scale(.68, .76); g.fill(new Path2D(HORSE)); g.restore(); g.font = '700 22px Georgia, "Times New Roman", serif'; g.translate(50, 128); g.scale(80 / g.measureText('Ferrari').width, 1); g.fillText('Ferrari', 0, 0);
  });
  cell(CELLS.horse, (w, h) => { g.scale(w / 100, h / 124); g.translate(0, 2); const p = new Path2D(HORSE); if (!pale) { g.save(); g.translate(1.4, 1.6); g.fillStyle = 'rgba(8,8,10,.75)'; g.fill(p); g.restore(); } g.fillStyle = chrome(120); g.fill(p); });
  cell(CELLS.name, (w, h) => { // the F's top bar runs over the whole word
    const word = (dx: number, dy: number, c: string | CanvasGradient) => { g.save(); g.translate(dx, dy); g.fillStyle = c; g.fillRect(w * .02, h * .10, w * .96, h * .12); g.fillRect(w * .055, h * .10, w * .036, h * .82); g.fillRect(w * .02, h * .85, w * .105, h * .08); g.fillRect(w * .08, h * .46, w * .075, h * .09); g.fillRect(w * .140, h * .38, w * .020, h * .25); g.fillRect(w * .02, h * .10, w * .018, h * .24);
      g.textBaseline = 'alphabetic'; g.font = `700 ${h * .82}px Georgia, "Times New Roman", serif`; g.translate(w * .575, h * .93); g.scale((w * .80) / g.measureText('errari').width, 1); g.fillText('errari', 0, 0); g.restore(); };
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
