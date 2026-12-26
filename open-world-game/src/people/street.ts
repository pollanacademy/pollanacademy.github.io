/** Streetwear: T-shirts of known labels. The marks belong to those labels and are drawn here in a simple way; the cut is that of the plain T-shirt. */
import * as THREE from 'three';
import type { Street } from './types.ts';

export const STREET: readonly Street[] = ['champion', 'supreme', 'offwhite', 'levents', 'dirtycoins'];
/** Which drawing, from 1; 0 for clothes without one. */
export const artOf = (top: string): number => STREET.indexOf(top as Street) + 1;
/** Drawings on the sheet: four in a row, two rows. */
const CELL = 320, COLS = 4, ROWS = 2;
const FONT = (px: number) => `800 ${px}px 'Bricolage Grotesque', 'Be Vietnam Pro', system-ui, sans-serif`;
type G = CanvasRenderingContext2D;

function word(g: G, s: string, x: number, y: number, px: number, wide: number, fill: string, edge?: string, line = 8) {
  g.font = FONT(px); const w = g.measureText(s).width, k = Math.min(1, wide / w); g.save(); g.translate(x, y); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (edge) { g.strokeStyle = edge; g.lineWidth = line; g.strokeText(s, 0, 0); } g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
}
const italic = (g: G, s: string, x: number, y: number, px: number, wide: number, fill: string, lean: number, edge?: string, line = 8) => { g.save(); g.translate(x, y); g.transform(1, 0, -lean, 1, 0, 0); word(g, s, 0, 0, px, wide, fill, edge, line); g.restore(); };
/** Two arrows crossed: four heads pointing out of the corners. */
function arrows(g: G, r: number, thick: number, fill: string) {
  g.save(); g.translate(160, 160); g.fillStyle = fill; for (let i = 0; i < 4; i++) { g.save(); g.rotate(Math.PI / 4 + i * Math.PI / 2); g.fillRect(-thick / 2, -r + 6, thick, r - 20); g.beginPath(); g.moveTo(0, -r); g.lineTo(-thick * 1.75, -r + thick * 1.75); g.lineTo(-thick * 1.05, -r + thick * 2.45); g.lineTo(0, -r + thick * 1.4); g.lineTo(thick * 1.05, -r + thick * 2.45); g.lineTo(thick * 1.75, -r + thick * 1.75); g.fill(); g.restore(); } g.restore();
}
const DRAW: Record<Street, (g: G) => void> = {
  champion(g) {
    italic(g, 'Champion', 164, 118, 82, 284, '#1f3a8a', .2, '#ffffff', 12);
    g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = '#c8202f'; g.beginPath(); g.moveTo(52, 172); g.quadraticCurveTo(160, 190, 272, 164); g.stroke();
  },
  supreme(g) { g.fillStyle = '#d9202b'; g.fillRect(28, 84, 264, 78); italic(g, 'Supreme', 160, 125, 66, 240, '#ffffff', .2); },
  offwhite(g) { word(g, 'OFF-WHITE™', 160, 104, 46, 230, '#ffffff', '#23262b', 7); g.save(); g.beginPath(); g.rect(70, 138, 180, 26); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(70, 138, 180, 26); g.strokeStyle = '#23262b'; g.lineWidth = 11; for (let x = 40; x < 280; x += 24) { g.beginPath(); g.moveTo(x, 170); g.lineTo(x + 38, 132); g.stroke(); } g.restore(); },
  levents(g) { word(g, 'LEVENTS®', 160, 116, 74, 288, '#f5f2ea', '#20242a', 9); word(g, 'SAIGON', 160, 168, 24, 200, '#f5f2ea', '#20242a', 6); },
  dirtycoins(g) { italic(g, 'DirtyCoins', 160, 122, 70, 288, '#ffffff', .12, '#1d1f24', 14); },
};
/** Larger ones on the back, on the cells after those of the chest. */
const BACK: readonly [Street, (g: G) => void][] = [
  ['offwhite', g => { arrows(g, 142, 26, '#23262b'); arrows(g, 138, 20, '#ffffff'); }],
  ['dirtycoins', g => { g.lineWidth = 12; g.strokeStyle = '#1d1f24'; g.fillStyle = '#e7b43c'; g.beginPath(); g.arc(160, 150, 112, 0, 7); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(160, 150, 94, 0, 7); g.stroke(); word(g, 'DC', 160, 156, 124, 156, '#1d1f24'); italic(g, 'DirtyCoins', 160, 288, 42, 240, '#ffffff', .12, '#1d1f24', 10); }],
];
/** The sheet with all drawings, made when somebody first wears one. */
export const PRINT: { value: THREE.Texture | null } = { value: null };
export function sheet(): void {
  if (PRINT.value || typeof document === 'undefined') return; const c = document.createElement('canvas'); c.width = CELL * COLS; c.height = CELL * ROWS; const g = c.getContext('2d')!, t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const draw = () => { g.clearRect(0, 0, c.width, c.height); [...STREET.map(s => DRAW[s]), ...BACK.map(b => b[1])].forEach((art, i) => { g.save(); g.translate(i % COLS * CELL, Math.floor(i / COLS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); art(g); g.restore(); }); t.needsUpdate = true; };
  draw(); PRINT.value = t; void document.fonts?.load(FONT(40), 'Champion').then(draw, () => {});
}
/** In the shader of the new people: `uStar` is 4 for the first drawing. Chest, and back where there is one, 26 cm wide. */
export const STREET_GLSL = `if (uStar > 3.5 && vZ == 2) { vec2 q = vec2(vP.z < 0. ? -vP.x : vP.x, vP.y - 1.235)/.26 + .5; float n = floor(uStar - 3.5), show = 1.; if (vP.z >= 0.) { ${BACK.map(([s], i) => `if (n == ${STREET.indexOf(s)}.) n = ${STREET.length + i}.; else `).join('')}show = 0.; } vec2 g = vec2((q.x + mod(n, ${COLS}.))/${COLS}., 1. - (floor(n/${COLS}.) + 1. - q.y)/${ROWS}.); vec4 k = texture2D(uPrint, g); float on = show*step(abs(q.x - .5), .49)*step(abs(q.y - .5), .49); c = mix(c, k.rgb*(l/.214), k.a*on*.96); }`;
