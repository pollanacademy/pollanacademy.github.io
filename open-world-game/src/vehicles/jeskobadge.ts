/** The Storm's badges: the slanted name, the maker's name, the shield with a snow crystal and the screens, drawn as paths into one picture. */
import { type Cell, plate } from './carbadge.ts';
import { lineOf } from './plates.ts';
export const CELLS: Record<'name' | 'word' | 'shield' | 'plate' | 'screen' | 'dial', Cell> = { name: [.01, .01, .49, .15], word: [.51, .01, .99, .11], shield: [.01, .18, .20, .42], plate: [.22, .18, .99, .40], screen: [.01, .45, .33, .97], dial: [.36, .45, .86, .82] };
/** S T O R M in straight strokes with round elbows, 100 tall, before slanting. */
const NAME = 'M52,6H20Q2,6 2,22V34Q2,49 18,50H34Q52,51 52,66V78Q52,94 34,94H0M66,6H122M94,6V98M152,6H168Q188,6 188,26V74Q188,94 168,94H152Q132,94 132,74V26Q132,6 152,6ZM206,98V6H240Q258,6 258,24V38Q258,56 240,56H208M234,56L260,98M276,98V6L304,60L332,6V98';
const SHIELD = 'M50,3Q72,10 95,9Q97,44 86,74Q76,102 50,125Q24,102 14,74Q3,44 5,9Q28,10 50,3Z';

export function jeskoLettering(g: CanvasRenderingContext2D, size: number, pale = false) {
  const cell = (c: Cell, fn: (w: number, h: number) => void) => { g.save(); g.translate(c[0] * size, c[1] * size); fn((c[2] - c[0]) * size, (c[3] - c[1]) * size); g.restore(); };
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineCap = 'butt';
  const name = (w: number, h: number, c: string, lw = 13) => { g.save(); g.scale(w / 384, h / 110); g.transform(1, 0, -.27, 1, 42, 5); g.strokeStyle = c; g.lineWidth = lw; g.stroke(new Path2D(NAME)); g.restore(); };
  /** the maker's heavy letters with a bar under them */
  const word = (w: number, h: number, c: string) => { g.save(); g.fillStyle = c; g.transform(1, 0, -.10, 1, h * .08, 0); g.font = `900 ${h * .78}px "Arial Black", Impact, Arial, sans-serif`; g.save(); g.translate(w / 2, h * .70); g.scale((w * .94) / g.measureText('Nordvik').width, 1); g.fillText('Nordvik', 0, 0); g.restore(); g.fillRect(w * .03, h * .76, w * .60, h * .07); g.fillRect(w * .74, h * .90, w * .22, h * .05); g.restore(); };
  cell(CELLS.name, (w, h) => { if (!pale) { g.save(); g.translate(size * .0015, size * .002); name(w, h, 'rgba(8,8,10,.7)'); g.restore(); } name(w, h, pale ? '#3d4247' : '#eef1f3'); });
  cell(CELLS.word, (w, h) => word(w, h, '#e6e9eb'));
  cell(CELLS.shield, (w, h) => { // plain metal with the crystal engraved
    g.scale(w / 100, h / 128); const p = new Path2D(SHIELD), q = g.createLinearGradient(0, 0, 100, 128); q.addColorStop(0, '#fbfcfd'); q.addColorStop(.5, '#b7bdc2'); q.addColorStop(1, '#eceff1'); g.fillStyle = q; g.fill(p); g.save(); g.clip(p);
    g.strokeStyle = '#4b5055'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.save(); g.translate(50, 60); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -38); g.moveTo(-10, -32); g.lineTo(0, -22); g.lineTo(10, -32); g.stroke(); g.restore(); } g.restore(); g.strokeStyle = '#1f2225'; g.lineWidth = 7; g.stroke(p); g.strokeStyle = '#e4e8ea'; g.lineWidth = 3; g.stroke(p);
  });
  cell(CELLS.plate, (w, h) => plate(g, w, h, lineOf('jesko')));
  cell(CELLS.screen, (w, h) => { // tall middle screen: the name, three dials, a plan of the car, buttons
    g.fillStyle = '#05070a'; g.fillRect(0, 0, w, h); g.save(); g.translate(w * .2, h * .03); word(w * .6, h * .08, '#c9ced2'); g.restore(); g.strokeStyle = '#dfe6ea'; g.fillStyle = '#dfe6ea'; g.lineWidth = w * .012;
    for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) { const x = w * (.19 + q * .31), y = h * (.24 + r * .17); g.beginPath(); g.arc(x, y, w * .105, 2.4, 6.4); g.stroke(); g.font = `600 ${w * .07}px Arial, sans-serif`; g.fillText(['404', '210', '114', '9', '0', '82'][r * 3 + q], x, y + w * .025); }
    g.strokeStyle = '#8f999f'; g.beginPath(); g.ellipse(w / 2, h * .66, w * .34, h * .085, 0, 0, 7); g.stroke(); g.fillStyle = '#d9dee1'; g.beginPath(); g.ellipse(w / 2, h * .65, w * .19, h * .035, 0, 0, 7); g.fill(); for (let i = 0; i < 7; i++) { g.fillStyle = i === 3 ? '#e8590c' : '#79848b'; g.fillRect(w * (.08 + i * .125), h * .87, w * .075, h * .05); }
  });
  cell(CELLS.dial, (w, h) => { // on the steering wheel: round scale, name, speed
    g.fillStyle = '#04060a'; g.fillRect(0, 0, w, h); const x = w / 2, y = h * .53, r = h * .43; for (let i = 0; i <= 42; i++) { const a = 2.2 + (i / 42) * 4.4; g.strokeStyle = i > 35 ? '#e0301e' : '#7fd13b'; g.lineWidth = r * .03; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .88, y + Math.sin(a) * r * .88); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
    g.save(); g.translate(x - r * .52, y - r * .55); name(r * 1.04, r * .32, '#eef1f3', 10); g.restore(); g.fillStyle = '#eef1f3'; g.font = `700 ${r * .42}px Arial, sans-serif`; g.fillText('000', x, y + r * .30); g.font = `600 ${r * .17}px Arial, sans-serif`; g.fillText('km/h', x, y + r * .56); g.font = `700 ${r * .24}px Arial, sans-serif`; g.fillText('N', x, y - r * .66);
    for (const s of [-1, 1]) { g.fillStyle = '#48b56a'; for (let i = 0; i < 6; i++) g.fillRect(x + s * w * .40 - w * .04, h * (.24 + i * .09), w * .08, h * .05); }
  });
}
