/** What is written on the vehicles of the traffic police: one picture for all three, and the plates. The badge is made up. */
import type { Cell } from '../../vehicles/carbadge.ts';
import { dials, painter } from '../../vehicles/everydaybadge.ts';

export const ART = { wide: [0, 0, 1, .058], number: [0, .062, .42, .112], traffic: [.44, .062, .70, .112], police: [.72, .062, .96, .112], sub: [0, .115, .5, .155], csgt: [.0, .165, .40, .285], white: [.42, .165, .82, .285], blue: [.05, .325, .95, .335], stripe: [.02, .305, .98, .355], badge: [.005, .40, .245, .64], long: [.27, .40, .99, .55], short: [.27, .57, .65, .76], dial: [.67, .57, .99, .76], slow: [.01, .78, .33, .99], shield: [.35, .77, .55, .995], rust: [.58, .78, .98, .98] } satisfies Record<string, Cell>;
export const BLUE = '#0c3390';
const FONT = '"Be Vietnam Pro", "Arial", sans-serif';
/** A line of letters that fills the width it is given. */
function line(g: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, size: number, color: string, weight = 800) { g.save(); g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.translate(x, y); g.scale(w / g.measureText(s).width, 1); g.fillText(s, 0, 0); g.restore(); }
/** Letters set wide apart, across the whole width. */
function spaced(g: CanvasRenderingContext2D, s: string, w: number, y: number, size: number, color: string) { g.save(); g.font = `800 ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const L = [...s], W = L.map(c => g.measureText(c).width), gap = (w - W.reduce((a, b) => a + b, 0)) / (L.length - 1); let x = 0; L.forEach((c, i) => { g.fillText(c, x, y); x += W[i] + gap; }); g.restore(); }
/** Our own shield of the traffic police: blue with a white road, a lamp with three lights above it and the four letters across. */
export function shield(g: CanvasRenderingContext2D, w: number, h: number) {
  g.save(); g.translate(w / 2, h / 2); const k = Math.min(w / 100, h / 120); g.scale(k, k); const edge = (e: number) => { const X = 45 - e, T = -54 + e, B = 57 - e * 1.3; g.beginPath(); g.moveTo(0, T); g.quadraticCurveTo(X * .5, T + 9, X, T + 3); g.bezierCurveTo(X * 1.06, B * .30, X * .72, B * .66, 0, B); g.bezierCurveTo(-X * .72, B * .66, -X * 1.06, B * .30, -X, T + 3); g.quadraticCurveTo(-X * .5, T + 9, 0, T); g.closePath(); };
  for (const [e, c] of [[0, '#d9b44a'], [3, '#c2202a'], [7.5, '#f4f5f2'], [9.5, BLUE]] as const) { edge(e); g.fillStyle = c; g.fill(); } g.save(); edge(9.5); g.clip(); g.fillStyle = '#f4f5f2'; g.beginPath(); g.moveTo(-23, 60); g.lineTo(-4, 14); g.lineTo(4, 14); g.lineTo(23, 60); g.fill(); g.fillStyle = BLUE; for (const [y, b, t] of [[42, 3, 9], [28, 2.2, 7], [18, 1.4, 4]]) g.fillRect(-b / 2, y - t / 2, b, t); g.fillStyle = '#c2202a'; g.fillRect(-60, -9, 120, 23); g.restore();
  g.fillStyle = '#15181c'; g.beginPath(); g.roundRect(-6.5, -42, 13, 31, 4); g.fill(); for (const [y, c] of [[-36, '#ff4136'], [-26.5, '#ffc72e'], [-17, '#35d06a']] as const) { g.fillStyle = c; g.beginPath(); g.arc(0, y, 3.8, 0, 7); g.fill(); } line(g, 'CSGT', 0, 9.8, 62, 21, '#ffffff'); g.restore();
}
/** Blue disc with a white road running to the horizon under a small lamp with three lights. */
export function badge(g: CanvasRenderingContext2D, w: number, h: number) {
  const r = Math.min(w, h) / 2; g.save(); g.translate(w / 2, h / 2); g.scale(r / 50, r / 50); const disc = (q: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill(); };
  disc(49, '#d9b44a'); disc(46, BLUE); disc(33, '#f4f5f2'); disc(31, '#2f6fd0'); g.save(); g.beginPath(); g.arc(0, 0, 31, 0, 7); g.clip(); g.fillStyle = '#f4f5f2'; g.beginPath(); g.moveTo(-19, 33); g.lineTo(-3, -2); g.lineTo(3, -2); g.lineTo(19, 33); g.fill(); g.fillStyle = BLUE; for (const [y, b, t] of [[27, 2.4, 9], [13, 1.7, 7], [3, 1, 4]]) g.fillRect(-b / 2, y - t / 2, b, t); g.restore();
  g.fillStyle = '#15181c'; g.beginPath(); g.roundRect(-5, -27, 10, 24, 3); g.fill(); for (const [y, c] of [[-22.5, '#ff4136'], [-15, '#ffc72e'], [-7.5, '#35d06a']] as const) { g.fillStyle = c; g.beginPath(); g.arc(0, y, 2.7, 0, 7); g.fill(); }
  for (let i = 0; i < 4; i++) { const a = (-51 + i * 34) * Math.PI / 180; g.save(); g.rotate(a); g.font = `800 13px ${FONT}`; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CSGT'[i], 0, -39.5); g.restore(); } g.restore();
}
/** Blue plates with white signs, as vehicles of the state have them. */
export function longBlue(g: CanvasRenderingContext2D, w: number, h: number, s: string) { frame(g, w, h, h * .06); line(g, s, w / 2, h * .80, w * .86, h * .82, '#f7f8f8', 700); }
export function shortBlue(g: CanvasRenderingContext2D, w: number, h: number, a: string, b: string) { frame(g, w, h, h * .04); line(g, a, w / 2, h * .44, w * .52, h * .43, '#f7f8f8', 700); line(g, b, w / 2, h * .885, w * .84, h * .43, '#f7f8f8', 700); }
function frame(g: CanvasRenderingContext2D, w: number, h: number, r: number) { g.fillStyle = '#c4c7ca'; g.beginPath(); g.roundRect(0, 0, w, h, r); g.fill(); g.fillStyle = '#1348a8'; g.beginPath(); g.roundRect(h * .02, h * .02, w - h * .04, h * .96, r); g.fill(); g.strokeStyle = '#f3f5f6'; g.lineWidth = h * .02; g.beginPath(); g.roundRect(h * .05, h * .05, w - h * .1, h * .9, r * .8); g.stroke(); }

function picture(g: CanvasRenderingContext2D, size: number, plate: [string, string]) {
  const cell = painter(g, size);
  cell(ART.wide, (w, h) => spaced(g, 'CẢNH SÁT GIAO THÔNG', w, h * .84, h * .84, '#ffffff')); cell(ART.number, (w, h) => line(g, plate.join(' '), w / 2, h * .90, w * .96, h * 1.10, BLUE)); cell(ART.traffic, (w, h) => line(g, 'TRAFFIC', w / 2, h * .92, w * .97, h * 1.16, BLUE)); cell(ART.police, (w, h) => line(g, 'POLICE', w / 2, h * .92, w * .97, h * 1.16, BLUE));
  cell(ART.shield, (w, h) => shield(g, w, h)); cell(ART.rust, (w, h) => { for (let i = 0; i < 26; i++) { const x = ((i * .381 + .04) % 1) * w, l = h * (.18 + .75 * ((i * .617) % 1) ** 2), b = w * (.006 + .012 * ((i * .23) % 1)), q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(116,56,20,.95)'); q.addColorStop(.35, 'rgba(146,78,34,.60)'); q.addColorStop(1, 'rgba(160,96,50,0)'); g.fillStyle = q; g.fillRect(x - b / 2, 0, b, l); } g.fillStyle = 'rgba(112,58,26,.55)'; g.fillRect(0, 0, w, h * .035); });
  cell(ART.sub, (w, h) => line(g, 'TRAFFIC POLICE', w / 2, h * .88, w * .97, h * .98, BLUE, 700));
  cell(ART.csgt, (w, h) => line(g, 'CSGT', w / 2, h * .93, w * .97, h * 1.16, BLUE)); cell(ART.white, (w, h) => line(g, 'CSGT', w / 2, h * .93, w * .97, h * 1.16, '#ffffff'));
  g.fillStyle = BLUE; g.fillRect(0, size * .295, size, size * .07); cell(ART.stripe, (w, h) => { g.fillStyle = '#eef3fb'; g.fillRect(-w, h * .10, w * 3, h * .07); g.fillRect(-w, h * .83, w * 3, h * .07); });
  cell(ART.badge, (w, h) => badge(g, w, h)); cell(ART.long, (w, h) => longBlue(g, w, h, plate.join(' '))); cell(ART.short, (w, h) => shortBlue(g, w, h, ...plate)); cell(ART.dial, (w, h) => dials(g, w, h, 10, 180));
  cell(ART.slow, (w, h) => { g.fillStyle = '#f5c21b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#17181a'; g.lineWidth = w * .02; g.strokeRect(w * .04, h * .04, w * .92, h * .92); line(g, 'CSGT', w / 2, h * .34, w * .62, h * .28, '#17181a'); line(g, 'ĐI CHẬM', w / 2, h * .62, w * .82, h * .22, '#c21d1d'); line(g, 'SLOW DOWN', w / 2, h * .82, w * .74, h * .13, '#17181a', 700); });
}
export const PLATES = { bike: ['64-A1', '11362'], car: ['64-A2', '11307'], truck: ['64-A3', '11315'] } satisfies Record<string, [string, string]>;
type Draw = (g: CanvasRenderingContext2D, size: number) => void;
export const drawBike: Draw = (g, s) => picture(g, s, PLATES.bike as [string, string]), drawCar: Draw = (g, s) => picture(g, s, PLATES.car as [string, string]), drawTruck: Draw = (g, s) => picture(g, s, PLATES.truck as [string, string]);
