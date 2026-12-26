/** The Reinhardt's lettering: names on the boot, the small emblem over the grille, plates and screens, drawn as paths into one picture. */
import type { Cell } from './carbadge.ts';
import { longPlate, painter, shortPlate } from './everydaybadge.ts';
import { lineOf, numberOf } from './plates.ts';
export const CELLS: Record<'name' | 'drive' | 'ring' | 'cap' | 'long' | 'short' | 'dials' | 'tablet', Cell> = { name: [.01, .01, .45, .11], drive: [.47, .01, .87, .09], ring: [.01, .13, .15, .27], cap: [.17, .13, .31, .27], long: [.01, .29, .73, .44], short: [.01, .46, .39, .65], dials: [.41, .46, .99, .72], tablet: [.01, .67, .27, .99] };

/** A compass star of four points in a circle of radius 1, y up: long points, narrow waist. */
export const STAR = (waist = .2): [number, number][] => Array.from({ length: 8 }, (_, i): [number, number] => { const a = Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? waist : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
const star = (g: CanvasRenderingContext2D, r: number, fill: string | CanvasGradient) => { g.beginPath(); for (const [x, y] of STAR()) g.lineTo(x * r, -y * r); g.closePath(); g.fillStyle = fill; g.fill(); };
export function sclassLettering(g: CanvasRenderingContext2D, size: number) {
  const cell = painter(g, size), chrome = (a: number, b: number) => { const q = g.createLinearGradient(0, a, 0, b); for (const [t, c] of [[0, '#fbfcfd'], [.45, '#c3c8cd'], [.62, '#8b9198'], [1, '#e6e9eb']] as const) q.addColorStop(t, c); return q; };
  // wide, light capitals with a dark edge, as cast in chrome
  const word = (w: number, h: number, parts: [string, number, number, number][]) => { g.textAlign = 'left'; g.textBaseline = 'alphabetic'; for (const pass of [0, 1]) for (const [t, x, tall, wide] of parts) { g.save(); g.translate(x * w, h * .82); g.font = `700 ${h * tall}px Arial, Helvetica, sans-serif`; g.scale((w * wide) / g.measureText(t).width, 1); if (pass) { g.fillStyle = chrome(-h * .62, 0); g.fillText(t, 0, 0); } else { g.lineWidth = h * .07; g.strokeStyle = 'rgba(30,33,37,.8)'; g.strokeText(t, h * .012, h * .02); } g.restore(); } };
  cell(CELLS.name, (w, h) => word(w, h, [['R', .04, .88, .17], ['450', .29, .88, .67]])); cell(CELLS.drive, (w, h) => word(w, h, [['4', .03, .92, .15], ['TRAC', .20, .70, .77]]));
  const emblem = (w: number, black: boolean) => { const r = w * .48; g.translate(w / 2, w / 2); g.fillStyle = chrome(-r, r); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = black ? '#0d0f12' : '#12233c'; g.beginPath(); g.arc(0, 0, r * .92, 0, 7); g.fill(); g.strokeStyle = '#c9ced3'; g.lineWidth = r * .07; g.beginPath(); g.arc(0, 0, r * .66, 0, 7); g.stroke(); star(g, r * .66, chrome(-r, r)); if (!black) { g.strokeStyle = 'rgba(214,219,224,.75)'; g.lineWidth = r * .1; g.setLineDash([r * .07, r * .09]); g.beginPath(); g.arc(0, 0, r * .80, 0, 7); g.stroke(); g.setLineDash([]); } };
  cell(CELLS.ring, w => emblem(w, false)); cell(CELLS.cap, w => emblem(w, true));
  cell(CELLS.long, (w, h) => longPlate(g, w, h, lineOf('sclass'))); cell(CELLS.short, (w, h) => shortPlate(g, w, h, ...numberOf('sclass')));
  // driver's screen: speed on the left, revs on the right, the road between them
  cell(CELLS.dials, (w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#05080d'); q.addColorStop(1, '#10233a'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (const [x, t, u] of [[.2, '0', 'km/h'], [.8, 'P', 'x1000']] as const) { g.save(); g.translate(w * x, h * .52); const r = h * .36; g.strokeStyle = '#2c4460'; g.lineWidth = r * .08; g.beginPath(); g.arc(0, 0, r, 2.4, 7.0); g.stroke(); g.strokeStyle = '#7fb7ff'; g.lineWidth = r * .11; g.beginPath(); g.arc(0, 0, r, 2.4, 3.1); g.stroke(); g.fillStyle = '#eaf2fb'; g.font = `600 ${r * .72}px Arial, sans-serif`; g.fillText(t, 0, 0); g.font = `500 ${r * .22}px Arial, sans-serif`; g.fillStyle = '#9fb4c9'; g.fillText(u, 0, r * .55); g.restore(); }
    g.fillStyle = '#1a3350'; g.beginPath(); g.moveTo(w * .36, h * .92); g.lineTo(w * .47, h * .42); g.lineTo(w * .53, h * .42); g.lineTo(w * .64, h * .92); g.fill(); g.strokeStyle = '#8fd0ff'; g.lineWidth = h * .015; g.beginPath(); g.moveTo(w * .36, h * .92); g.lineTo(w * .47, h * .42); g.moveTo(w * .64, h * .92); g.lineTo(w * .53, h * .42); g.stroke(); g.fillStyle = '#dfe9f3'; g.font = `600 ${h * .10}px Arial, sans-serif`; g.fillText('07:30', w * .5, h * .16);
  });
  cell(CELLS.tablet, (w, h) => {
    const q = g.createLinearGradient(0, 0, w * .4, h); q.addColorStop(0, '#0a1220'); q.addColorStop(.55, '#17406b'); q.addColorStop(1, '#0a1524'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#eef4fa'; g.font = `600 ${w * .09}px Arial, sans-serif`; g.fillText('07:30', w * .5, h * .06);
    g.strokeStyle = 'rgba(150,200,255,.55)'; g.lineWidth = w * .008; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, h * (.30 + i * .05)); g.bezierCurveTo(w * .3, h * (.18 + i * .06), w * .6, h * (.46 + i * .03), w, h * (.24 + i * .06)); g.stroke(); }
    ['#e8eef4', '#4aa3ff', '#e0a52b', '#59c27a', '#d95b4a', '#8b7be0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(w * (.10 + (i % 3) * .29), h * (.62 + Math.floor(i / 3) * .13), w * .2, h * .085, w * .03); g.fill(); }); g.fillStyle = '#cfdbe6'; g.font = `500 ${w * .07}px Arial, sans-serif`; g.fillText('22°', w * .15, h * .94); g.fillText('22°', w * .85, h * .94);
  });
}
