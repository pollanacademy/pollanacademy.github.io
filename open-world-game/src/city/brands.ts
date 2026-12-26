/**
 * Shops everybody knows from the streets of Saigon: KFC, Jollibee, Circle K, 7-Eleven, Highlands and others, each a building of its own with its colours, signs and room.
 * The marks belong to those companies; they are drawn here in code. A shop stands on the ground of a shop block: the front is z = 0 and looks along +z, 21 m wide, 15.6 m deep.
 */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { L } from '../world/bake.ts';
import { Kit } from '../world/kit.ts';

type Own = 'kfc' | 'jollibee' | 'circlek' | 'seven';
const MORE = ['highlands', 'tgdd', 'mcd', 'phuclong', 'bhx', 'gs25', 'lotteria', 'starbucks', 'dmx', 'winmart', 'house', 'pizzahut', 'family', 'longchau'] as const;
type Chain = (typeof MORE)[number]; export type Brand = Own | Chain;
export const BRANDS: readonly Brand[] = ['circlek', 'kfc', 'seven', 'jollibee', ...MORE, 'circlek', 'highlands', 'seven', 'kfc', 'phuclong', 'jollibee'];
interface Front { /** wall, field behind the name, stripes on it: colour, height, thickness */ wall: number; sign: number; tall?: number; lines?: [number, number, number][]; wood?: boolean; dark?: boolean; room: 'food' | 'cafe' | 'store' | 'gadget'; seat?: number }
const FRONT: Record<Chain, Front> = {
  highlands: { wall: 0x7c1f1c, sign: 0xb22830, wood: true, dark: true, room: 'cafe', seat: 0x8a4a2a }, tgdd: { wall: 0xffd400, sign: 0xffd400, tall: 1.2, lines: [[0x111111, .1, .16]], room: 'gadget' }, mcd: { wall: 0x3b3a38, sign: 0xda291c, tall: .4, lines: [[0xffc72c, .1, .18]], wood: true, dark: true, room: 'food', seat: 0xffc72c }, phuclong: { wall: 0x0c5a34, sign: 0x0c713d, wood: true, dark: true, room: 'cafe', seat: 0x2f6a44 },
  bhx: { wall: 0x0a8f43, sign: 0x008848, tall: .5, lines: [[0xffe500, .1, .22]], room: 'store' }, gs25: { wall: 0xf6f7f8, sign: 0xffffff, lines: [[0x0072ce, .1, .24], [0x00a7e1, 1.55, .2]], room: 'store' }, lotteria: { wall: 0xf3f0ea, sign: 0xe2001a, tall: .3, lines: [[0xffffff, .16, .1]], room: 'food', seat: 0xe2001a }, starbucks: { wall: 0x2a2f2c, sign: 0x1c3b30, wood: true, dark: true, room: 'cafe', seat: 0x3d5a4a },
  dmx: { wall: 0x1c7fd0, sign: 0x288ad6, tall: 1.2, lines: [[0xfff02a, .1, .16]], room: 'gadget' }, winmart: { wall: 0xf6f5f2, sign: 0xe1251b, room: 'store' }, house: { wall: 0xf1ece2, sign: 0xf58220, wood: true, dark: true, room: 'cafe', seat: 0xd8772a }, pizzahut: { wall: 0xefe7da, sign: 0xd6001c, wood: true, room: 'food', seat: 0x7a1a1c }, family: { wall: 0xf6f7f8, sign: 0xffffff, lines: [[0x0091d5, .1, .3], [0x00a040, 1.32, .42]], room: 'store' }, longchau: { wall: 0xf4f7fc, sign: 0x1250dc, tall: .3, lines: [[0xffd43a, .1, .14]], room: 'store' },
};
const W = 21, D = 15.6, flat = { b: 0 };

// ---------- the sheet of signs, 8 by 17 fields of 128 ----------
type G = CanvasRenderingContext2D; type Rect = readonly [number, number, number, number]; const ROWS = 17;
const CELLS = { colonel: [0, 0, 2, 2], kfc: [2, 0, 4, 2], seven: [6, 0, 2, 2], jolly: [0, 2, 4, 2], circlek: [4, 2, 4, 1], kay: [4, 3, 1, 1], bee: [5, 3, 1, 1], open: [6, 3, 2, 1], menu: [0, 4, 4, 1], menuJ: [0, 5, 4, 1], fridge: [4, 4, 2, 2], poster: [6, 4, 1, 2], posterK: [7, 4, 1, 2], clock: [0, 16, 1, 1], star: [1, 16, 1, 1], market: [0, 15, 4, 1], post: [2, 16, 2, 1], opera: [4, 16, 2, 1], palace: [6, 16, 2, 1], bitexco: [6, 14, 2, 1], l81: [4, 15, 4, 1] } as const satisfies Record<string, Rect>;
type Base = keyof typeof CELLS; export type Cell = Base | Chain | `${Chain}.`;
/** Name boards of the chains, two in a row, and under them the round or square mark of each. */
const cellOf = (c: Cell): Rect => { if (c in CELLS) return CELLS[c as Base]; const i = MORE.indexOf(c.replace('.', '') as Chain); return c.endsWith('.') ? [i % 8, 13 + (i >> 3), 1, 1] : [i % 2 * 4, 6 + (i >> 1), 4, 1]; };
const F = (px: number, s = "'Bricolage Grotesque', 'Arial Black', Arial, sans-serif", w = 800) => `${w} ${px}px ${s}`, HEAVY = "'Arial Black', 'Bricolage Grotesque', Arial, sans-serif";
const say = (g: G, s: string, x: number, y: number, px: number, c: string, o: { font?: string; w?: number; wide?: number; lean?: number; edge?: string; line?: number; sx?: number } = {}) => {
  g.save(); g.font = F(px, o.font, o.w); const k = Math.min(1, (o.wide ?? 1e9) / g.measureText(s).width); g.translate(x, y); g.transform((o.sx ?? 1) * k, 0, -(o.lean ?? 0), k, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = o.line ?? 8; g.strokeText(s, 0, 0); } g.fillStyle = c; g.fillText(s, 0, 0); g.restore();
};
const oval = (g: G, x: number, y: number, a: number, b: number, c: string, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); };
const shape = (g: G, c: string, ...p: number[]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const RED = '#e4002b', JRED = '#e01f26', KRED = '#e3202b', KORANGE = '#f58220', GREEN = '#00714a', SORANGE = '#f4811f', SRED = '#e4222c';
/** The man with the bow tie on his striped bucket, in a field of 256. */
function colonel(g: G) {
  shape(g, '#ffffff', 22, 14, 234, 14, 206, 242, 50, 242); g.save(); g.beginPath(); for (const [x, y] of [[22, 14], [234, 14], [206, 242], [50, 242]]) g.lineTo(x, y); g.clip(); for (const s of [-1, 1]) for (const e of [104, 72]) shape(g, RED, 128 + s * e, 10, 128 + s * (e - 17), 10, 128 + s * (e - 17) * .74, 246, 128 + s * e * .74, 246); g.restore();
  oval(g, 128, 98, 52, 60, '#ffffff'); oval(g, 128, 104, 40, 48, '#f3c9a5'); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 70, 48, 30, 0, Math.PI, 0); g.quadraticCurveTo(150, 60, 128, 62); g.quadraticCurveTo(100, 62, 80, 74); g.fill();
  g.strokeStyle = '#1b1b1d'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(128 + s * 19 - 14, 84, 28, 20, 7); g.stroke(); oval(g, 128 + s * 19, 95, 4, 4, '#1b1b1d'); } g.beginPath(); g.moveTo(121, 92); g.lineTo(135, 92); g.stroke();
  oval(g, 128, 122, 22, 7, '#ffffff'); g.lineWidth = 4; g.beginPath(); g.arc(128, 122, 17, .5, 2.64); g.stroke(); shape(g, '#ffffff', 116, 143, 140, 143, 128, 170);
  shape(g, '#1b1b1d', 128, 172, 98, 158, 98, 188); shape(g, '#1b1b1d', 128, 172, 158, 158, 158, 188); oval(g, 128, 173, 7, 8, '#1b1b1d'); shape(g, '#1b1b1d', 122, 178, 134, 178, 140, 206, 116, 206); say(g, 'KFC', 128, 222, 44, '#1b1b1d', { font: HEAVY, lean: .16, wide: 112 });
}
/** Head of the bee in a round field, about 100 wide at s = 1. */
function bee(g: G, x: number, y: number, s: number) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#1d1a1a'; g.lineWidth = 4; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * 14, -34); g.quadraticCurveTo(e * 24, -58, e * 36, -54); g.stroke(); oval(g, e * 38, -54, 6, 6, '#1d1a1a'); }
  oval(g, 0, 4, 45, 42, '#1d1a1a'); oval(g, 0, 6, 41, 37, '#f7a823'); oval(g, -21, 14, 17, 16, '#ffd08a'); oval(g, 21, 14, 17, 16, '#ffd08a'); for (const e of [-1, 1]) { oval(g, e * 14, -6, 12, 16, '#ffffff'); oval(g, e * 11, -3, 6, 9, '#1d1a1a'); oval(g, e * 9, -6, 2, 3, '#ffffff'); } oval(g, 0, 10, 7, 5, '#e01f26');
  g.fillStyle = '#7c1015'; g.beginPath(); g.arc(0, 15, 23, .12, 3.02); g.closePath(); g.fill(); oval(g, 0, 32, 10, 5, '#e9606a'); oval(g, -14, -42, 13, 12, '#ffffff'); oval(g, 14, -42, 13, 12, '#ffffff'); oval(g, 0, -48, 15, 14, '#ffffff'); g.fillStyle = '#ffffff'; g.fillRect(-20, -42, 40, 12); g.fillStyle = JRED; g.fillRect(-20, -33, 40, 5); g.restore();
}
function seven(g: G) {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); shape(g, GREEN, 26, 20, 230, 20, 200, 240, 56, 240); shape(g, '#ffffff', 38, 31, 218, 31, 190, 229, 66, 229);
  shape(g, SORANGE, 60, 44, 198, 44, 198, 84, 60, 84); shape(g, SRED, 150, 84, 198, 84, 150, 140, 136, 218, 88, 218, 98, 142); shape(g, '#ffffff', 34, 112, 222, 112, 215, 164, 41, 164); say(g, 'ELEVEn', 128, 139, 46, GREEN, { font: HEAVY, wide: 166 });
}
const arches = (g: G, x: number, y: number, s: number, c: string) => { g.strokeStyle = c; g.lineWidth = 17 * s; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(x + e * 52 * s - e * 0, y + 48 * s); g.bezierCurveTo(x + e * 50 * s, y - 72 * s, x + e * 8 * s, y - 72 * s, x, y + 38 * s); g.stroke(); } };
const ring = (g: G, x: number, y: number, r: number, a: string, b: string) => { oval(g, x, y, r, r, a); oval(g, x, y, r * .9, r * .9, b); };
/** The lady with the crown and long hair in the green ring. */
function lady(g: G) { ring(g, 64, 64, 61, '#ffffff', '#00704a'); oval(g, 64, 64, 53, 53, '#00704a'); oval(g, 64, 72, 25, 33, '#ffffff'); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(64 + e * (18 + i * 3), 44 + i * 3); g.bezierCurveTo(64 + e * (34 + i * 7), 60, 64 + e * (24 + i * 8), 84, 64 + e * (32 + i * 7), 104 - i * 7); g.stroke(); } shape(g, '#ffffff', 44, 42, 40, 24, 54, 33, 64, 16, 74, 33, 88, 24, 84, 42); g.fillStyle = '#00704a'; for (const e of [-1, 1]) g.fillRect(64 + e * 10 - 5, 64, 10, 3); g.fillRect(62, 68, 4, 13); g.fillRect(56, 88, 16, 3); }
const roofHat = (g: G, x: number, y: number, s: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 50 * s, y + 14 * s); g.quadraticCurveTo(x - 22 * s, y + 6 * s, x - 17 * s, y - 16 * s); g.quadraticCurveTo(x, y - 26 * s, x + 17 * s, y - 16 * s); g.quadraticCurveTo(x + 22 * s, y + 6 * s, x + 50 * s, y + 14 * s); g.quadraticCurveTo(x, y + 26 * s, x - 50 * s, y + 14 * s); g.fill(); };
const fill = (g: G, c: string) => { g.fillStyle = c; g.fillRect(0, 0, 512, 128); }, ROUND = "'Bricolage Grotesque', 'Trebuchet MS', sans-serif", SERIF = "Georgia, 'Times New Roman', serif", BODY = "'Be Vietnam Pro', Arial, sans-serif";
const phone = (g: G, x: number, y: number, c: string) => { oval(g, x, y - 26, 13, 13, c); g.strokeStyle = c; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y + 34); g.moveTo(x, y + 2); g.lineTo(x - 24, y - 18); g.moveTo(x, y + 2); g.lineTo(x + 24, y - 18); g.stroke(); g.lineCap = 'butt'; };
const CHAIN: Record<Chain, [(g: G) => void, (g: G) => void]> = {
  highlands: [g => { fill(g, '#b22830'); say(g, 'HIGHLANDS', 256, 50, 66, '#ffffff', { font: SERIF, w: 700, wide: 450 }); say(g, 'C O F F E E', 256, 100, 30, '#f4dcc0', { font: SERIF, w: 700, wide: 260 }); }, g => { ring(g, 64, 64, 62, '#ffffff', '#b22830'); shape(g, '#ffffff', 16, 84, 44, 46, 58, 62, 76, 34, 112, 84); say(g, 'HIGHLANDS', 64, 99, 17, '#ffffff', { font: SERIF, wide: 74 }); }],
  tgdd: [g => { fill(g, '#ffd400'); phone(g, 48, 62, '#111111'); say(g, 'thegioididong', 296, 60, 72, '#111111', { font: ROUND, wide: 404 }); say(g, '.com', 458, 108, 26, '#111111', { font: ROUND }); }, g => { fill(g, '#ffd400'); phone(g, 64, 62, '#111111'); }],
  mcd: [g => { fill(g, '#da291c'); arches(g, 70, 66, .8, '#ffc72c'); say(g, "McDonald's", 314, 68, 76, '#ffffff', { font: ROUND, wide: 356 }); }, g => { fill(g, '#da291c'); arches(g, 64, 66, 1, '#ffc72c'); }],
  phuclong: [g => { fill(g, '#0c713d'); say(g, 'Phúc Long', 256, 52, 78, '#ffffff', { font: SERIF, w: 700, wide: 420 }); say(g, 'COFFEE & TEA', 256, 106, 26, '#ffffff', { font: BODY, w: 600, wide: 300 }); }, g => { ring(g, 64, 64, 62, '#ffffff', '#0c713d'); for (const e of [-.55, 0, .55]) { g.save(); g.translate(64, 84); g.rotate(e); oval(g, 0, -30, 11, 30, '#ffffff'); g.restore(); } say(g, 'PHÚC LONG', 64, 98, 15, '#ffffff', { wide: 72 }); }],
  bhx: [g => { fill(g, '#008848'); say(g, 'Bách hóa XANH', 256, 68, 76, '#ffffff', { font: ROUND, wide: 480 }); }, g => { fill(g, '#008848'); ring(g, 64, 64, 52, '#ffe500', '#008848'); say(g, 'BHX', 64, 68, 44, '#ffe500', { font: ROUND, wide: 84 }); }],
  gs25: [g => { fill(g, '#ffffff'); say(g, 'GS', 190, 68, 116, '#0072ce', { font: HEAVY, wide: 170 }); say(g, '25', 344, 68, 116, '#00a7e1', { font: HEAVY, wide: 150 }); }, g => { fill(g, '#0072ce'); say(g, 'GS25', 64, 68, 52, '#ffffff', { font: HEAVY, wide: 112 }); }],
  lotteria: [g => { fill(g, '#e2001a'); say(g, 'LOTTERIA', 256, 68, 92, '#ffffff', { font: HEAVY, wide: 440, lean: .08 }); }, g => { ring(g, 64, 64, 62, '#e2001a', '#ffffff'); say(g, 'L', 64, 68, 92, '#e2001a', { font: HEAVY, lean: .12 }); }],
  starbucks: [g => { fill(g, '#1c3b30'); say(g, 'STARBUCKS', 256, 68, 76, '#ffffff', { font: BODY, w: 800, wide: 460 }); }, lady],
  dmx: [g => { fill(g, '#288ad6'); say(g, 'Điện máy', 172, 68, 72, '#ffffff', { font: ROUND, wide: 270 }); say(g, 'XANH', 400, 68, 78, '#fff02a', { font: HEAVY, wide: 170 }); }, g => { fill(g, '#288ad6'); phone(g, 64, 62, '#fff02a'); }],
  winmart: [g => { fill(g, '#e1251b'); say(g, 'WinMart', 226, 68, 92, '#ffffff', { font: ROUND, wide: 350 }); say(g, '+', 440, 60, 110, '#ffd400', { font: HEAVY }); }, g => { fill(g, '#e1251b'); say(g, 'W', 54, 68, 84, '#ffffff', { font: HEAVY, wide: 80 }); say(g, '+', 106, 44, 50, '#ffd400', { font: HEAVY }); }],
  house: [g => { fill(g, '#f58220'); say(g, 'THE COFFEE HOUSE', 256, 68, 58, '#ffffff', { font: BODY, w: 800, wide: 470 }); }, g => { ring(g, 64, 64, 62, '#ffffff', '#f58220'); shape(g, '#ffffff', 64, 26, 100, 56, 28, 56); g.fillStyle = '#ffffff'; g.fillRect(36, 60, 56, 34); g.fillStyle = '#f58220'; g.fillRect(55, 72, 18, 22); }],
  pizzahut: [g => { fill(g, '#d6001c'); roofHat(g, 86, 60, 1.25, '#ffffff'); say(g, 'Pizza Hut', 326, 68, 84, '#ffffff', { font: ROUND, wide: 320, lean: .1 }); }, g => { ring(g, 64, 64, 62, '#d6001c', '#d6001c'); roofHat(g, 64, 42, .95, '#ffffff'); say(g, 'Pizza Hut', 64, 86, 34, '#ffffff', { font: ROUND, wide: 104, lean: .1 }); }],
  family: [g => { fill(g, '#ffffff'); say(g, 'FamilyMart', 256, 68, 88, '#0067b1', { font: ROUND, wide: 460 }); }, g => { g.fillStyle = '#00a040'; g.fillRect(0, 0, 128, 44); g.fillStyle = '#ffffff'; g.fillRect(0, 44, 128, 42); g.fillStyle = '#0091d5'; g.fillRect(0, 86, 128, 42); say(g, 'FamilyMart', 64, 66, 26, '#0067b1', { font: ROUND, wide: 118 }); }],
  longchau: [g => { fill(g, '#1250dc'); say(g, 'NHÀ THUỐC', 256, 30, 32, '#ffd43a', { font: BODY, w: 800 }); say(g, 'LONG CHÂU', 256, 82, 74, '#ffffff', { font: HEAVY, wide: 450 }); }, g => { fill(g, '#1250dc'); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(50, 18, 28, 92, 8); g.roundRect(18, 50, 92, 28, 8); g.fill(); }],
};
const DRAW: Record<Base, (g: G, w: number, h: number) => void> = {
  clock(g) { g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, 128, 128); ring(g, 64, 64, 60, '#2a2622', '#fbf8ee'); for (let i = 0; i < 12; i++) { g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 6); g.fillStyle = '#2a2622'; g.fillRect(-2.5, -51, 5, i % 3 ? 8 : 14); g.restore(); } g.strokeStyle = '#2a2622'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(46, 40); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(84, 24); g.stroke(); },
  star(g) { g.fillStyle = '#da251d'; g.fillRect(0, 0, 128, 128); shape(g, '#ffff00', ...Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 23 : 60; return [64 + Math.sin(a) * r, 66 - Math.cos(a) * r]; }).flat()); },
  market(g) { fill(g, '#f4efe2'); say(g, 'CHỢ BẾN THÀNH', 256, 68, 66, '#b3211f', { font: BODY, w: 800, wide: 480 }); }, post(g) { g.fillStyle = '#f6efd8'; g.fillRect(0, 0, 256, 128); say(g, 'BƯU ĐIỆN', 128, 44, 44, '#7a2a1a', { font: BODY, w: 800, wide: 236 }); say(g, 'TRUNG TÂM SÀI GÒN', 128, 90, 28, '#7a2a1a', { font: BODY, w: 700, wide: 236 }); },
  opera(g) { g.fillStyle = '#f3eee0'; g.fillRect(0, 0, 256, 128); say(g, 'NHÀ HÁT', 128, 44, 44, '#8a6a2a', { font: BODY, w: 800, wide: 230 }); say(g, 'THÀNH PHỐ', 128, 92, 36, '#8a6a2a', { font: BODY, w: 800, wide: 230 }); }, palace(g) { g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 256, 128); say(g, 'DINH ĐỘC LẬP', 128, 66, 46, '#a3241c', { font: BODY, w: 800, wide: 240 }); },
  bitexco(g) { g.fillStyle = '#1b3a4a'; g.fillRect(0, 0, 256, 128); say(g, 'BITEXCO', 128, 48, 50, '#ffffff', { font: BODY, w: 800, wide: 230 }); say(g, 'FINANCIAL TOWER', 128, 96, 24, '#bfe0ee', { font: BODY, w: 600, wide: 230 }); }, l81(g) { fill(g, '#1c2226'); say(g, 'LANDMARK 81', 256, 68, 72, '#f3e3b8', { font: BODY, w: 700, wide: 470 }); },
  colonel(g, w, h) { g.fillStyle = RED; g.fillRect(0, 0, w, h); colonel(g); },
  kfc(g, w, h) { g.fillStyle = RED; g.fillRect(0, 0, w, h); say(g, 'KFC', 256, 134, 210, '#ffffff', { font: HEAVY, lean: .17, wide: 440, sx: 1.05 }); },
  seven,
  jolly(g, w, h) { g.fillStyle = JRED; g.fillRect(0, 0, w, h); bee(g, 256, 74, 1.12); say(g, 'Jollibee', 256, 184, 118, '#ffffff', { font: "'Bricolage Grotesque', 'Trebuchet MS', sans-serif", lean: .12, wide: 440, edge: '#a80f17', line: 12 }); },
  circlek(g, w, h) { g.fillStyle = KRED; g.fillRect(0, 0, w, h); g.fillStyle = KORANGE; g.fillRect(0, h - 20, w, 20); kay(g, 74, 55, 46); say(g, 'CIRCLE K', 316, 57, 74, '#ffffff', { font: HEAVY, wide: 350 }); },
  kay(g, w, h) { g.fillStyle = KRED; g.fillRect(0, 0, w, h); kay(g, 64, 64, 54); },
  bee(g, w, h) { g.fillStyle = JRED; g.fillRect(0, 0, w, h); bee(g, 64, 72, 1.05); },
  open(g, w, h) { g.fillStyle = '#17191c'; g.fillRect(0, 0, w, h); say(g, 'MỞ CỬA', 128, 38, 40, '#ffe14a', { wide: 220 }); say(g, '24 GIỜ', 128, 88, 56, '#ff5a48', { wide: 220 }); },
  menu(g, w, h) { board(g, w, h, '#17191c', RED, ['Gà rán', 'Burger', 'Cơm gà', 'Khoai tây'], ['41.000', '59.000', '49.000', '25.000']); },
  menuJ(g, w, h) { board(g, w, h, '#fff4dc', JRED, ['Gà giòn', 'Mì Ý', 'Cơm gà', 'Bánh xoài'], ['40.000', '40.000', '48.000', '15.000']); },
  fridge(g, w, h) { g.fillStyle = '#dfeef4'; g.fillRect(0, 0, w, h); const C = ['#d8232a', '#2f8a3c', '#f2b01e', '#1f5fae', '#f47c20', '#7ac0df', '#8a4fa0', '#f3f0e6']; for (let j = 0; j < 5; j++) { g.fillStyle = '#9fb2ba'; g.fillRect(0, j * 51 + 47, w, 4); for (let i = 0; i < 16; i++) { g.fillStyle = C[(i >> 1) * 3 + j * 5 & 7]; g.beginPath(); g.roundRect(i * 16 + 2, j * 51 + 13, 12, 34, 3); g.fill(); g.fillRect(i * 16 + 5, j * 51 + 6, 6, 9); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(i * 16 + 2, j * 51 + 24, 12, 9); } } g.strokeStyle = '#3a4248'; g.lineWidth = 8; for (let i = 0; i < 3; i++) g.strokeRect(i * 85.3, 0, 85.3, h); },
  poster(g, w, h) { g.fillStyle = '#ffd23d'; g.fillRect(0, 0, w, h); say(g, 'MỚI', 64, 38, 40, RED, { wide: 110 }); for (const [x, y, r] of [[50, 130, .5], [78, 118, -.4], [66, 156, .1]]) { oval(g, x, y, 26, 18, '#a85a1c', r); oval(g, x - 4, y - 4, 19, 11, '#d98a34', r); } say(g, '35.000đ', 64, 222, 26, '#1b1b1d', { wide: 112 }); },
  posterK(g, w, h) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = KORANGE; g.fillRect(0, 0, w, 62); say(g, 'TRÀ ĐÁ', 64, 32, 28, '#ffffff', { wide: 112 }); shape(g, '#d9efe4', 38, 92, 90, 92, 82, 190, 46, 190); shape(g, '#b86a24', 41, 116, 87, 116, 81, 188, 47, 188); g.fillStyle = '#e3202b'; g.fillRect(70, 72, 6, 60); say(g, '10.000đ', 64, 224, 26, KRED, { wide: 112 }); },
};
function kay(g: G, x: number, y: number, r: number) { oval(g, x, y, r, r, '#ffffff'); oval(g, x, y, r * .86, r * .86, KRED); oval(g, x, y, r * .72, r * .72, '#ffffff'); say(g, 'K', x + r * .02, y + r * .06, r * 1.25, KRED, { font: HEAVY }); }
function board(g: G, w: number, h: number, bg: string, c: string, a: string[], b: string[]) { g.fillStyle = bg; g.fillRect(0, 0, w, h); a.forEach((s, i) => { const x = i * 128; g.fillStyle = c; g.fillRect(x + 5, 6, 118, 26); say(g, s, x + 64, 20, 19, '#ffffff', { wide: 108 }); oval(g, x + 64, 72, 40, 24, '#ffffff'); for (const [u, v] of [[-14, 4], [12, 2], [0, -8]]) oval(g, x + 64 + u, 70 + v, 16, 11, ['#c8762a', '#e0a040', '#b8632a', '#f0c848'][i]); say(g, b[i], x + 64, 112, 20, bg === '#17191c' ? '#ffe14a' : c, { wide: 108 }); }); }
export function sheet(size: number): THREE.CanvasTexture {
  const c = document.createElement('canvas'), k = size / 1024; c.width = size; c.height = size * ROWS / 8; const g = c.getContext('2d')!, t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const draw = () => { for (const n of [...Object.keys(CELLS), ...MORE, ...MORE.map(c => `${c}.`)] as Cell[]) { const [x, y, w, h] = cellOf(n), c = n.replace('.', '') as Chain; g.save(); g.scale(k, k); g.translate(x * 128, y * 128); g.beginPath(); g.rect(0, 0, w * 128, h * 128); g.clip(); g.lineCap = 'butt'; if (n in CELLS) DRAW[n as Base](g, w * 128, h * 128); else { g.fillStyle = `#${FRONT[c].sign.toString(16).padStart(6, '0')}`; g.fillRect(0, 0, w * 128, h * 128); CHAIN[c][n.endsWith('.') ? 1 : 0](g); } g.restore(); } t.needsUpdate = true; };
  draw(); void document.fonts?.load(F(40), 'Jollibee KFC').then(draw, () => {}); return t;
}

// ---------- the buildings ----------
export class Faces {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; idx: number[] = []; private k: Kit; constructor(k: Kit) { this.k = k; }
  /** A sign in the frame of the kit, middle at x, y, looking along +z. */
  put(c: Cell, w: number, h: number, x: number, y: number, z: number) {
    const [a, b, p, q] = cellOf(c), e = .02, n = new THREE.Vector3(0, 0, 1).transformDirection(this.k.m), v = new THREE.Vector3(), i = this.pos.length / 3;
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set(x + (s - .5) * w, y + (t - .5) * h, z).applyMatrix4(this.k.m); this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.uv.push((a + e + s * (p - 2 * e)) / 8, 1 - (b + q - e - t * (q - 2 * e)) / ROWS); } this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); return g; }
}
export interface Shop { body: THREE.BufferGeometry; signs: THREE.BufferGeometry; glass: THREE.BufferGeometry }
const chain = (b: Brand): b is Chain => b in FRONT;
const TONE: Record<Own, { wall: number; trim: number; floor: number; in: number }> = { kfc: { wall: 0xf4f1ea, trim: 0xe4002b, floor: 0xb9a48a, in: 0xf7ead6 }, jollibee: { wall: 0xfff3da, trim: 0xe01f26, floor: 0xd9c39a, in: 0xffe3a0 }, circlek: { wall: 0xf2f1ec, trim: 0xe3202b, floor: 0xdcdcd6, in: 0xfaf8f2 }, seven: { wall: 0xf6f5f0, trim: 0x00714a, floor: 0xdedfd8, in: 0xfbfaf5 } };
/** `fine`: 1 near and good computers, less for phones. */
export function build(b: Brand, fine = 1): Shop {
  const k = new Kit(() => 0, fine, 11), gl = new Kit(() => 0, fine, 12), S = new Faces(k), Q = chain(b) ? FRONT[b] : undefined, T = chain(b) ? { wall: Q!.wall, trim: Q!.sign, floor: Q!.wood ? 0xa9825a : 0xdedfd8, in: Q!.dark ? 0xc9a980 : 0xfaf8f2 } : TONE[b], store = Q ? Q.room === 'store' || Q.room === 'gadget' : b === 'circlek' || b === 'seven', plain = (c: number, glow = 0) => k.mat(L.plain, c, { weather: glow ? 0 : 1, vary: 0, glow }), metal = (c = 0x3a3d40) => k.mat(L.metal, c, { metal: .5, rough: .7, weather: 0 });
  const zf = -1.6, top = Q ? 5.6 + (Q.tall ?? 0) : store ? 5.4 : 6.6, sill = .25, head = 3.5;
  // floor, walls, roof
  k.mat(L.stone, 0xb9b4a8, { weather: 2 }).box(W, .16, D, 0, .08, -D / 2, flat); plain(T.floor).box(W - .6, .02, D + zf - .4, 0, .17, (zf - D) / 2, flat);
  plain(T.wall); for (const s of [-1, 1]) k.box(.35, top, D + zf, s * (W / 2 - .175), top / 2, (zf - D) / 2, flat); k.box(W, top, .35, 0, top / 2, -D + .175, flat); k.box(W, .3, D + zf, 0, top - .15, (zf - D) / 2, flat).box(W + .1, .5, .3, 0, top + .1, -D + .1, flat); for (const s of [-1, 1]) k.box(.3, .5, D + zf, s * (W / 2 - .1), top + .1, (zf - D) / 2, flat);
  plain(T.in).box(W - .8, head + .3, .06, 0, (head + .3) / 2 + .1, -D + 3.2, flat); for (const s of [-1, 1]) k.box(.05, head + .3, D + zf - 3.2, s * (W / 2 - .38), (head + .3) / 2 + .1, (zf - D + 3.2) / 2, flat);
  plain(0xf4f3ee).box(W - .6, .08, D + zf - 3, 0, head + .36, (zf - D + 3) / 2, flat); for (let i = 0; i < 5; i++) for (const z of [-4, -7.4, -10.6]) plain(0xfff8e6, 1).box(2.2, .03, .34, -8 + i * 4, head + .3, z, flat);
  // glass front: posts, rail, doors in the middle
  metal(b === 'kfc' ? 0x2a2b2d : 0xc9cccb); for (let i = 0; i <= 8; i++) { const x = -W / 2 + .5 + i * (W - 1) / 8; k.box(.1, head, .14, x, head / 2 + .1, zf, flat); } k.box(W - .8, .12, .14, 0, head + .06, zf, flat).box(W - .8, .12, .14, 0, sill, zf, flat); for (const s of [-1, 1]) k.box(.07, 2.5, .1, s * 1.22, 1.35, zf + .04, flat).box(.05, .7, .08, s * .16, 1.25, zf + .1, flat); k.box(2.5, .1, .16, 0, 2.62, zf + .02, flat);
  gl.box(W - 1, head - sill, .03, 0, (head + sill) / 2, zf, flat);
  // front above the glass
  const y0 = head + .12, hh = top - y0;
  if (chain(b)) {
    const F = FRONT[b], m = y0 + hh / 2 + .2, out = zf + .25, dark = F.dark ? 0x2b2320 : F.wall; plain(T.trim).box(W, hh + .4, .7, 0, m, out, flat); for (const [c, y, h] of F.lines ?? []) plain(c).box(W + .04, h, .74, 0, y0 + y, out + .01, flat);
    const h = Math.min(2.1, 1.5 + (F.tall ?? 0) * .5), w = h * 4; S.put(b, w, h, 0, m + (F.lines ? .1 : 0), out + .37); for (const s of [-1, 1]) S.put(`${b}.`, 1.45, 1.45, s * 8.6, m + (F.lines ? .12 : 0), out + .38);
    if (F.wood) { k.mat(L.wood, 0x9a6a40, { weather: 1 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(.16, y0, .2, s * (W / 2 - .25 - i * .3), y0 / 2, zf + .12, flat); k.box(W, .22, 1.5, 0, y0 + .06, zf + .75, flat); plain(0xfff1cf, .8).box(W - .4, .03, 1.2, 0, y0 - .07, zf + .7, flat); } else plain(0xffffff, .7).box(W - .6, .05, .6, 0, y0 - .04, zf + .3, flat);
    if (F.room === 'food' || F.room === 'cafe') for (const x of [-6.4, 6.4]) { plain(T.trim).lathe([[.001, .5], [.4, .36], [1.15, 0], [1.13, -.03], [.001, .42]], fine < .6 ? 8 : 12, x, 2.3, .6); metal(0xd9d6cc).cyl([x, .1, .6], [x, 2.7, .6], .03, .03, 6, false); plain(0xf3ead8).cyl([x, .8, .6], [x, .84, .6], .42, .42, fine < .6 ? 8 : 16); for (const s of [-1, 1]) { plain(F.seat ?? dark).box(.42, .05, .42, x + s * .75, .52, .6, flat).box(.05, .45, .42, x + s * .95, .76, .6, flat); metal(0x55585b).box(.05, .4, .05, x + s * .75, .3, .6, flat); } }
    const x = W / 2 - 1.2; metal(F.dark ? 0x2a2b2d : 0xd5d6d2).box(.2, 6.6, .2, x, 3.3, .2, flat); plain(T.trim).box(1.9, 1.9, .34, x, 6.8, .2, { b: .05 }); for (const s of [0, Math.PI]) { k.push(x, 6.8, .2, s); S.put(`${b}.`, 1.75, 1.75, 0, 0, .18); k.pop(); }
  } else if (b === 'kfc') {
    plain(0xf6f3ec).box(W, hh + .9, .5, 0, y0 + (hh + .9) / 2, zf + .1, flat); plain(T.trim); for (let i = 0; i < 17; i++) { const x = -2.2 + i * .78; if (x > W / 2 - .3) break; k.box(.36, hh + .9, .06, x, y0 + (hh + .9) / 2, zf + .38, flat); }
    k.box(9.4, 2.5, .6, 4.2, y0 + hh / 2 + .3, zf + .55, { b: .04 }); S.put('kfc', 5, 2.4, 4.2, y0 + hh / 2 + .3, zf + .87); k.box(W, .3, 2.2, 0, y0 + .1, zf + 1, flat); plain(0xfff1cf, .8).box(W - .4, .04, 1.9, 0, y0 - .07, zf + 1, flat);
    plain(T.trim).box(4.8, 9.8, 1.5, -W / 2 + 3, 4.9, zf + .35, { b: .04 }); S.put('colonel', 4.2, 4.2, -W / 2 + 3, 7.4, zf + 1.12); S.put('poster', 1.5, 3, -W / 2 + 3, 2.4, zf + 1.12); k.push(-W / 2 + .6, 7.4, zf + .35, -Math.PI / 2); S.put('colonel', 1.4, 1.4, 0, 0, .02); k.pop();
  } else if (b === 'jollibee') {
    plain(T.trim).box(W, hh + .5, .6, 0, y0 + (hh + .5) / 2, zf + .15, flat); plain(0xffc72c).box(W + .06, .34, .7, 0, y0 + .17, zf + .2, flat).box(W + .06, .22, .7, 0, top + .55, zf + .2, flat); k.push(0, y0 + 2.1, zf + .1, 0, Math.PI / 2); plain(0xffc72c).lathe([[4.05, .3], [4.3, .3], [4.3, .78], [4.05, .78]], 48, 0, 0, 0, 1, .56); plain(T.trim).lathe([[.001, .3], [4.08, .3], [4.08, .74], [.001, .74]], 48, 0, 0, 0, 1, .56); k.pop();
    S.put('jolly', 6, 3, 0, y0 + 2.1, zf + .86); for (const s of [-1, 1]) S.put('bee', 1.7, 1.7, s * 7.6, y0 + 1.7, zf + .47); awning(k, plain); statue(k, fine, 3.4, zf + 1.5);
  } else if (b === 'circlek') {
    plain(T.trim).box(W, 1.5, .7, 0, y0 + .75, zf + .25, flat); plain(0xf58220).box(W + .04, .26, .74, 0, y0 + .13, zf + .26, flat); S.put('circlek', 6, 1.5, 0, y0 + .76, zf + .62); plain(0xf2f1ec).box(W, .5, .5, 0, y0 + 1.7, zf + .15, flat);
    plain(0xffffff, .7).box(W - .6, .05, .6, 0, y0 - .04, zf + .3, flat); metal(0xd5d6d2).box(.2, 6.4, .2, W / 2 - 1.4, 3.2, .2, flat); plain(T.trim).box(1.9, 1.9, .34, W / 2 - 1.4, 6.6, .2, { b: .05 }); for (const s of [0, Math.PI]) { k.push(W / 2 - 1.4, 6.6, .2, s); S.put('kay', 1.7, 1.7, 0, 0, .18); k.pop(); } S.put('open', 1.8, .9, -7.8, 2.7, zf + .06);
  } else {
    plain(0xffffff).box(W, 1.7, .7, 0, y0 + .85, zf + .25, flat); for (const [c, y, h] of [[0xf4811f, 1.12, .3], [0x00714a, .74, .3], [0xe4222c, .36, .3]] as const) plain(c).box(W + .04, h, .74, 0, y0 + y, zf + .26, flat); plain(0xffffff).box(2.9, 1.9, .5, 0, y0 + .85, zf + .5, { b: .04 }); S.put('seven', 1.8, 1.8, 0, y0 + .85, zf + .76); for (const s of [-1, 1]) { plain(0xffffff).box(1.7, 1.7, .5, s * 8, y0 + .85, zf + .45, flat); S.put('seven', 1.6, 1.6, s * 8, y0 + .85, zf + .71); }
    plain(0xffffff, .7).box(W - .6, .05, .6, 0, y0 - .04, zf + .3, flat); metal(0xe4e4e0).box(.24, 6.6, .24, -W / 2 + 1.4, 3.3, .2, flat); plain(0xffffff).box(2, 2, .34, -W / 2 + 1.4, 6.8, .2, { b: .05 }); for (const s of [0, Math.PI]) { k.push(-W / 2 + 1.4, 6.8, .2, s); S.put('seven', 1.9, 1.9, 0, 0, .18); k.pop(); } S.put('open', 1.8, .9, 7.8, 2.7, zf + .06);
  }
  room(k, S, b, store, zf, plain, metal, fine);
  if (!Q || Q.room === 'store') for (const s of [-1, 1]) S.put(store ? 'posterK' : 'poster', 1, 2, s * 4.9, 1.6, zf + .05);
  return { body: k.build(), signs: S.build(), glass: gl.build() };
}
type Paint = (c: number, glow?: number) => Kit;
function awning(k: Kit, plain: Paint) { for (let i = 0; i < 20; i++) { plain(i % 2 ? 0xffffff : 0xe01f26); k.push(-W / 2 + .55 + i * 1.047, 3.42, -1.2, 0, .5); k.box(1.047, .05, 1.3, 0, 0, .6, flat); k.pop(); } }
/** The bee at the door: red jacket, white hat, one hand up. */
function statue(k: Kit, fine: number, x: number, z: number) {
  const n = fine < .6 ? 10 : 20, p = (c: number) => k.mat(L.plain, c, { weather: 0, vary: 0, rough: .5 }), ball = (c: number, X: number, Y: number, Z: number, r: number, sy = 1) => p(c).lathe(Array.from({ length: 9 }, (_, i): [number, number] => { const a = -Math.PI / 2 + i * Math.PI / 8; return [Math.max(.001, Math.cos(a) * r), Math.sin(a) * r * sy]; }), n, X, Y, Z);
  k.push(x, .16, z); p(0xffc72c).lathe([[.001, 0], [.6, 0], [.6, .2], [.001, .2]], n); for (const s of [-1, 1]) { ball(0x1d1a1a, s * .17, .29, .06, .17, .6); p(0xf7a823).cyl([s * .16, .3, 0], [s * .14, .62, 0], .09, .1, 8); }
  ball(0xe01f26, 0, .95, 0, .36, 1.2); for (const y of [.7]) p(0x1d1a1a).lathe([[.3, y], [.33, y + .05], [.31, y + .1]], n); p(0xffffff).box(.12, .34, .06, 0, 1.0, .33, flat); p(0xffc72c).box(.2, .09, .06, 0, 1.2, .3, flat);
  p(0xe01f26).cyl([.3, 1.12, 0], [.58, 1.45, .08], .1, .085, 8).cyl([-.3, 1.1, 0], [-.52, .82, .14], .1, .085, 8); ball(0xffffff, .62, 1.52, .09, .12); ball(0xffffff, -.55, .76, .16, .12); ball(0xf7a823, 0, 1.68, 0, .4, .94); for (const s of [-1, 1]) { ball(0xffffff, s * .14, 1.76, .3, .12, 1.3); ball(0x1d1a1a, s * .12, 1.76, .4, .055, 1.4); ball(0xffd08a, s * .2, 1.56, .25, .15); p(0x1d1a1a).cyl([s * .14, 2, 0], [s * .3, 2.3, .02], .018, .018, 5); ball(0x1d1a1a, s * .31, 2.32, .02, .05); }
  k.push(0, 1.55, .36, 0, -.2); p(0x7c1015).lathe([[.001, -.05], [.14, -.03], [.15, .02], [.001, .02]], n, 0, 0, 0, 1, .4); k.pop(); p(0xe01f26).lathe([[.25, 2], [.26, 2.08], [.24, 2.1]], n); p(0xffffff).lathe([[.24, 2.08], [.25, 2.24], [.33, 2.34], [.3, 2.46], [.001, 2.5]], n); k.pop();
}
/** What is seen through the glass: a counter with its boards, and tables, or shelves and fridges. */
function room(k: Kit, S: Faces, b: Brand, store: boolean, zf: number, plain: Paint, metal: (c?: number) => Kit, fine: number) {
  const back = -D + 3.24, Q = chain(b) ? FRONT[b] : undefined, c = Q ? Q.sign : TONE[b as Own].trim;
  if (Q?.room === 'gadget') {
    for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) { plain(0x15181b).box(2.6, 1.5, .08, x, 2.35, back + .08, flat); plain([0x2f6fb0, 0xd9483b, 0x3f9a6a, 0xe0a62a, 0x7a4d9f][(x + 7.2) / 3.6 | 0], .5).box(2.45, 1.36, .02, x, 2.35, back + .13, flat); if (b === 'dmx') plain(0xe4e6e8).box(.8, 1.75, .7, x - .9, 1.05, back + .5, flat).box(.75, .9, .65, x + .3, .62, back + .5, flat); }
    for (const x of [-7, -3.4, 3.4, 7]) for (const z of [-4, -7]) { plain(0xffffff).box(2.6, .85, .8, x, .6, z, flat); plain(c).box(2.62, .16, .82, x, .95, z, flat); for (let i = 0; i < 6; i++) plain(0x15181b).box(.16, .02, .32, x - 1 + i * .4, 1.045, z, flat); }
  } else if (store) {
    for (let i = 0; i < 4; i++) S.put('fridge', 2.4, 2.6, -8 + i * 2.45, 1.6, back + .03);
    plain(0xffffff).box(5.4, 1.05, .8, 6.2, .7, -5.4, flat); plain(c).box(5.42, .3, .82, 6.2, .9, -5.4, flat); plain(0x2a2d30).box(.4, .34, .3, 5.2, 1.4, -5.4, flat); if (chain(b)) S.put(b, 4.6, 1.15, 6.2, 2.75, back + .04); else S.put('menu', 5, 1.25, 6.2, 2.75, back + .04);
    const C = [0xd8232a, 0xf2b01e, 0x2f8a3c, 0x1f5fae, 0xf47c20, 0x8a4fa0, 0xf3f0e6]; for (let r = 0; r < 3; r++) { const z = -4.6 - r * 2.3; plain(0xe9e9e4).box(9, 1.5, .1, -4.6, .92, z, flat); for (let j = 0; j < 4; j++) { for (const s of [-1, 1]) { plain(0xe9e9e4).box(9, .03, .36, -4.6, .3 + j * .38, z + s * .22, flat); const n = fine < .6 ? 9 : 24; for (let i = 0; i < n; i++) plain(C[(i * 3 + j * 5 + r) % 7]).box(9 / n * .82, .2 + (i * 7 + j) % 3 * .04, .24, -9.1 + (i + .5) * 9 / n, .43 + j * .38, z + s * .22, flat); } } }
  } else {
    plain(c).box(12, 1.1, .9, 0, .72, back + 2.2, flat); plain(0xffffff).box(12.1, .06, 1, 0, 1.3, back + 2.2, flat); for (const x of [-4.2, 0, 4.2]) { plain(0x2a2d30).box(.42, .34, .28, x, 1.5, back + 2.2, flat); S.put(chain(b) ? x ? 'menu' : b : b === 'kfc' ? 'menu' : 'menuJ', 4, 1, x, 2.85, back + .06); } if (b === 'kfc') { plain(c); for (let i = 0; i < 6; i++) k.box(.4, 3.4, .03, 7.2 + i * .55, 1.9, back + .05, flat); }
    for (const x of [-8.2, -5, 5, 8.2]) for (const z of [-3.6, -6.4]) { plain(0xf3ead8).box(1.3, .05, .75, x, .92, z, { b: .01 }); metal(0x55585b).cyl([x, .17, z], [x, .9, z], .05, .05, 6, false); for (const s of [-1, 1]) { plain(Q?.seat ? Q.seat : b === 'kfc' ? 0xc9202f : s > 0 ? 0xffc72c : 0xe01f26).box(.46, .06, .5, x + s * .98, .62, z, flat).box(.06, .55, .5, x + s * 1.2, .9, z, flat); metal(0x55585b).box(.06, .44, .06, x + s * .98, .39, z, flat); } }
    if (zf) plain(0xffffff, .5).lathe([[.18, 0], [.26, -.2], [.24, -.2], [.16, 0]], 12, -5, 3.1, -5).cyl([-5, 3.09, -5], [-5, 3.83, -5], .02, .02, 4, false);
  }
}
/** Solid parts in the frame of the shop: the walls, the glass, posts at the front. */
export function solids(b: Brand): [number, number, number, number][] { return [[0, (-D - 1.6) / 2, W / 2, (D - 1.6) / 2], ...(b === 'kfc' ? [[-W / 2 + 3, -1.25, 2.4, .8]] : b === 'jollibee' ? [[3.4, -.1, .6, .6]] : b === 'circlek' ? [[W / 2 - 1.4, .2, .14, .14]] : chain(b) ? [[W / 2 - 1.2, .2, .14, .14], ...(['food', 'cafe'].includes(FRONT[b].room) ? [[-6.4, .6, 1, .4], [6.4, .6, 1, .4]] : [])] : [[-W / 2 + 1.4, .2, .14, .14]]) as [number, number, number, number][]]; }
export const place = (o: { x: number; z: number; rot: number }, b: Brand): Collider[] => { const s = Math.sin(o.rot), c = Math.cos(o.rot); return solids(b).map(([x, z, hx, hz]) => ({ t: 'b', x: o.x + x * c + z * s, z: o.z - x * s + z * c, hx, hz, rot: o.rot })); };
