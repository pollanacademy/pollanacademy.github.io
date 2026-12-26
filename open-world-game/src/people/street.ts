/** Streetwear: T-shirts of labels made up for this game, with our own prints; the cut is that of the plain T-shirt. The ids are older than the names and stay, because saved games hold them. */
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
/** Three waves, one above the other. */
function waves(g: G, y: number, r: number, thick: number, fill: string) {
  g.lineCap = 'round'; g.strokeStyle = fill; g.lineWidth = thick; for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = -r; x <= r; x += 4) g.lineTo(160 + x, y + i * thick * 1.9 + Math.sin(x / r * 6.6 + i) * thick * .8); g.stroke(); } g.lineCap = 'butt';
}
const DRAW: Record<Street, (g: G) => void> = {
  champion(g) { word(g, 'SÓNG NAM', 160, 104, 66, 280, '#1f5f7a', '#ffffff', 12); waves(g, 156, 92, 9, '#ffffff'); waves(g, 156, 90, 5, '#e08a3c'); },
  supreme(g) { g.fillStyle = '#1f7a5a'; g.beginPath(); g.roundRect(34, 80, 252, 84, 42); g.fill(); word(g, 'MIỀN TÂY', 160, 125, 56, 214, '#fff1c4'); },
  offwhite(g) { word(g, 'GIÓ CHƯỚNG', 160, 108, 48, 250, '#ffffff', '#23262b', 7); g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(72 + i * 22, 152, 3 + (4 - Math.abs(i - 4)) * 1.5, 0, 7); g.fill(); } },
  levents(g) { word(g, 'HẺM 64', 160, 114, 78, 280, '#f5f2ea', '#20242a', 9); word(g, 'VĨNH LONG', 160, 168, 26, 200, '#f5f2ea', '#20242a', 6); },
  dirtycoins(g) { italic(g, 'Xu Lẻ', 160, 122, 104, 280, '#ffffff', .12, '#1d1f24', 14); },
};
/** The number of the football shirt, on the cell that is left; it is on the chest and the back alike. */
export const NUMBER = 8;
const number = (g: G) => { word(g, 'POLLAN', 160, 84, 40, 220, '#ffffff', '#1d2530', 7); word(g, '10', 160, 188, 170, 230, '#ffffff', '#1d2530', 14); };
/** Larger ones on the back, on the cells after those of the chest. */
const BACK: readonly [Street, (g: G) => void][] = [
  ['offwhite', g => { waves(g, 110, 118, 24, '#23262b'); waves(g, 110, 118, 17, '#ffffff'); }],
  ['dirtycoins', g => { g.lineWidth = 12; g.strokeStyle = '#1d1f24'; g.fillStyle = '#e7b43c'; g.beginPath(); g.arc(160, 150, 112, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1d1f24'; g.save(); g.translate(160, 150); g.rotate(Math.PI / 4); g.fillRect(-32, -32, 64, 64); g.restore(); italic(g, 'Xu Lẻ', 160, 288, 46, 240, '#ffffff', .12, '#1d1f24', 10); }],
];
/** The sheet with all drawings, made when somebody first wears one. */
export const PRINT: { value: THREE.Texture | null } = { value: null };
export function sheet(): void {
  if (PRINT.value || typeof document === 'undefined') return; const c = document.createElement('canvas'); c.width = CELL * COLS; c.height = CELL * ROWS; const g = c.getContext('2d')!, t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const draw = () => { g.clearRect(0, 0, c.width, c.height); [...STREET.map(s => DRAW[s]), ...BACK.map(b => b[1]), number].forEach((art, i) => { g.save(); g.translate(i % COLS * CELL, Math.floor(i / COLS) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); art(g); g.restore(); }); t.needsUpdate = true; };
  draw(); PRINT.value = t; void document.fonts?.load(FONT(40), 'Sóng Nam Hẻm').then(draw, () => {});
}
/** In the shader of the new people: `uStar` is 4 for the first drawing. Chest, and back where there is one, 26 cm wide. */
export const STREET_GLSL = `if (uStar > 3.5 && vZ == 2) { vec2 q = vec2(vP.z < 0. ? -vP.x : vP.x, vP.y - 1.235)/.26 + .5; float n = floor(uStar - 3.5), show = 1.; if (vP.z >= 0.) { if (n == ${NUMBER - 1}.) {} else ${BACK.map(([s], i) => `if (n == ${STREET.indexOf(s)}.) n = ${STREET.length + i}.; else `).join('')}show = 0.; } vec2 g = vec2((q.x + mod(n, ${COLS}.))/${COLS}., 1. - (floor(n/${COLS}.) + 1. - q.y)/${ROWS}.); vec4 k = texture2D(uPrint, g); float on = show*step(abs(q.x - .5), .49)*step(abs(q.y - .5), .49); c = mix(c, k.rgb*(l/.214), k.a*on*.96); }`;
