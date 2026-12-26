/** Drawing helpers for the everyday cars' lettering. */
import { type Cell, plate } from './carbadge.ts';
/** Runs a drawing inside one cell of the picture, moved to its corner. */
export const painter = (g: CanvasRenderingContext2D, size: number) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; return (c: Cell, fn: (w: number, h: number) => void) => { g.save(); g.translate(c[0] * size, c[1] * size); fn((c[2] - c[0]) * size, (c[3] - c[1]) * size); g.restore(); }; };
/** Tomaru's oval with two hills in it. On the grille they stand on black, on the boot they are bare chrome with a dark edge. */
export function emblem(g: CanvasRenderingContext2D, w: number, h: number, black: boolean) {
  const k = Math.min(w / 106, h / 72); g.translate(w / 2, h / 2); g.scale(k, k);
  const ring = (x: number, y: number, a: number, b: number, a2: number, b2: number, y2 = y) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, 7); p.ellipse(x, y2, a2, b2, 0, 0, 7); return p; };
  const parts = [ring(0, 0, 50, 34, 44, 28.6), new Path2D('M-34,14L-12,-17L0,-1L10,-12L34,14L25,14L10,-3L0,9L-12,-7L-25,14Z')];
  if (black) { g.fillStyle = '#0b0c0e'; g.beginPath(); g.ellipse(0, 0, 51, 35, 0, 0, 7); g.fill(); }
  g.save(); g.translate(.7, 1.1); g.strokeStyle = g.fillStyle = black ? '#000' : 'rgba(40,44,50,.85)'; g.lineWidth = black ? 1 : 2; for (const p of parts) { g.fill(p, 'evenodd'); g.stroke(p); } g.restore();
  const q = g.createLinearGradient(0, -34, 0, 34); for (const [t, c] of [[0, '#ffffff'], [.3, '#d3d7db'], [.5, '#8b9197'], [.62, '#c2c7cb'], [1, '#f2f4f5']] as const) q.addColorStop(t, c); g.fillStyle = q; for (const p of parts) g.fill(p, 'evenodd');
}
export const longPlate = plate;
/** The short Vietnamese plate, two lines. */
export function shortPlate(g: CanvasRenderingContext2D, w: number, h: number, a: string, b: string) {
  g.fillStyle = '#c4c7ca'; g.beginPath(); g.roundRect(0, 0, w, h, h * .05); g.fill(); g.fillStyle = '#f6f6f2'; g.beginPath(); g.roundRect(h * .02, h * .02, w - h * .04, h * .96, h * .04); g.fill(); g.strokeStyle = '#111214'; g.lineWidth = h * .018; g.beginPath(); g.roundRect(h * .045, h * .045, w - h * .09, h * .91, h * .035); g.stroke();
  g.fillStyle = '#101113'; for (const [s, y, f] of [[a, .275, .52], [b, .715, .86]] as const) { g.save(); g.font = `700 ${h * .44}px "Arial Narrow", Arial, sans-serif`; const m = g.measureText(s).width; g.translate(w / 2, h * y); g.scale((w * f) / m, 1); g.fillText(s, 0, 0); g.restore(); }
}
/** Two round dials with a small display between them. */
export function dials(g: CanvasRenderingContext2D, w: number, h: number, revs: number, top: number, blue = '#7fc4ff') {
  g.fillStyle = '#07090c'; g.fillRect(0, 0, w, h); const r = h * .44;
  for (const [x, n, f, name] of [[w * .23, revs, 1, 'x1000'], [w * .77, top / 20, 20, 'km/h']] as [number, number, number, string][]) {
    const y = h * .53; g.strokeStyle = '#3b444d'; g.lineWidth = r * .05; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = '#eef2f5';
    for (let i = 0; i <= n; i++) { const a = 2.36 + (i / n) * 4.7; g.strokeStyle = f === 1 && i >= n - 1 ? '#e0262c' : '#eef2f5'; g.lineWidth = r * .045; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .80, y + Math.sin(a) * r * .80); g.lineTo(x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93); g.stroke(); if (f === 1 || i % 2 === 0) { g.font = `600 ${r * .19}px Arial, sans-serif`; g.fillText(String(i * f), x + Math.cos(a) * r * .60, y + Math.sin(a) * r * .60); } }
    g.strokeStyle = '#ff5a1f'; g.lineWidth = r * .05; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(2.5) * r * .8, y + Math.sin(2.5) * r * .8); g.stroke(); g.font = `600 ${r * .14}px Arial, sans-serif`; g.fillText(name, x, y + r * .40);
  }
  g.fillStyle = '#101820'; g.fillRect(w * .43, h * .2, w * .14, h * .62); g.fillStyle = blue; g.font = `600 ${h * .13}px Arial, sans-serif`; g.fillText('07:30', w * .5, h * .36); g.fillStyle = '#dfe8ee'; g.font = `600 ${h * .10}px Arial, sans-serif`; g.fillText('31°C', w * .5, h * .54); g.fillStyle = '#48b56a'; for (let i = 0; i < 5; i++) g.fillRect(w * .445 + i * w * .023, h * .68, w * .016, h * .07);
}
/** The touch screen: rows of plain coloured tiles and a clock. */
export function touch(g: CanvasRenderingContext2D, w: number, h: number) {
  const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#16324a'); q.addColorStop(1, '#0b1420'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, w * .11, h); g.fillStyle = '#e9eef2'; g.font = `600 ${h * .09}px Arial, sans-serif`; g.fillText('07:30', w * .055, h * .12);
  ['#3cb35a', '#e8edf0', '#3a86e0', '#e2542f', '#e0a52b', '#8b5bd0', '#2bb0b8', '#d9dde0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(w * (.18 + (i % 4) * .2), h * (.2 + Math.floor(i / 4) * .36), w * .125, h * .23, h * .05); g.fill(); });
}
/** A honeycomb grille seen from far off: `outline` right half in metres [x, y], filling the cell from side to side and top to bottom. */
export function honey(g: CanvasRenderingContext2D, w: number, h: number, outline: readonly (readonly [number, number])[], cw: number, ch: number) {
  const X = Math.max(...outline.map(p => p[0])), Y = outline.map(p => p[1]), y1 = Math.max(...Y), k = w / 2 / X, ky = h / (y1 - Math.min(...Y)), R = outline.filter(p => p[0] > 0); g.translate(w / 2, 0); g.scale(k, ky); g.beginPath(); for (const p of [...R, ...[...R].reverse().map(([x, y]) => [-x, y])]) g.lineTo(p[0], y1 - p[1]); g.closePath(); g.fillStyle = '#08090a'; g.fill(); g.clip(); g.lineWidth = ch * .17; g.strokeStyle = '#565b61'; g.beginPath();
  for (let j = -1; j < h / ky / ch / .75 + 1; j++) for (let i = -Math.ceil(X / cw) - 1; i <= X / cw + 1; i++) { const x = (i + (j & 1) / 2) * cw, y = j * ch * .75; g.moveTo(x - cw / 2, y + ch / 4); g.lineTo(x - cw / 2, y - ch / 4); g.lineTo(x, y - ch / 2); g.lineTo(x + cw / 2, y - ch / 4); } g.stroke();
}
