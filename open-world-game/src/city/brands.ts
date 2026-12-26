/**
 * The big chains of the city, all made up for this game: fried chicken, burgers, coffee, corner shops, phones and medicine, each a building of its own with its colours, signs and room.
 * Names, marks and mascots are our own and drawn here in code. A shop stands on the ground of a shop block: the front is z = 0 and looks along +z, 21 m wide, 15.6 m deep.
 */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { L } from '../world/bake.ts';
import { Kit } from '../world/kit.ts';

type Own = 'ga' | 'ech' | 'trang' | 'tam';
const MORE = ['doigio', 'alo', 'boti', 'loctra', 'chonha', 'demsang', 'lua', 'trangkhuya', 'domdom', 'nhamart', 'hien', 'logach', 'canha', 'minhtam'] as const;
type Chain = (typeof MORE)[number]; export type Brand = Own | Chain;
export const BRANDS: readonly Brand[] = ['trang', 'ga', 'tam', 'ech', ...MORE, 'trang', 'doigio', 'tam', 'ga', 'loctra', 'ech'];
interface Front { /** wall, field behind the name, stripes on it: colour, height, thickness */ wall: number; sign: number; tall?: number; lines?: [number, number, number][]; wood?: boolean; dark?: boolean; room: 'food' | 'cafe' | 'store' | 'gadget'; seat?: number }
const FRONT: Record<Chain, Front> = {
  doigio: { wall: 0x1d3d52, sign: 0x24506b, wood: true, dark: true, room: 'cafe', seat: 0x8a5a34 }, alo: { wall: 0xff8f45, sign: 0xff8f45, tall: 1.2, lines: [[0x2b1a4a, .1, .16]], room: 'gadget' }, boti: { wall: 0x34363f, sign: 0x2b3f96, tall: .4, lines: [[0xffb84a, .1, .18]], wood: true, dark: true, room: 'food', seat: 0xffb84a }, loctra: { wall: 0x5a4216, sign: 0x7a5a1e, wood: true, dark: true, room: 'cafe', seat: 0x8a6a34 },
  chonha: { wall: 0xd4622a, sign: 0xd9672c, tall: .5, lines: [[0xfff1cf, .1, .22]], room: 'store' }, demsang: { wall: 0xf6f7f8, sign: 0xffffff, lines: [[0x5a3fa8, .1, .24], [0xf08ab4, 1.55, .2]], room: 'store' }, lua: { wall: 0xf3f0ea, sign: 0xc08a1c, tall: .3, lines: [[0xffffff, .16, .1]], room: 'food', seat: 0xc08a1c }, trangkhuya: { wall: 0x24253a, sign: 0x2b2d52, wood: true, dark: true, room: 'cafe', seat: 0x4a4c7a },
  domdom: { wall: 0x1b6f52, sign: 0x1f7a5a, tall: 1.2, lines: [[0xffe27a, .1, .16]], room: 'gadget' }, nhamart: { wall: 0xf6f5f2, sign: 0x0f8587, room: 'store' }, hien: { wall: 0xf1ece2, sign: 0x9a4a34, wood: true, dark: true, room: 'cafe', seat: 0x9a5a3a }, logach: { wall: 0xefe7da, sign: 0x7a3320, wood: true, room: 'food', seat: 0x5a2a1c }, canha: { wall: 0xf6f7f8, sign: 0xffffff, lines: [[0xf0705a, .1, .3], [0xffc24a, 1.32, .42]], room: 'store' }, minhtam: { wall: 0xf4f9f6, sign: 0x0f7f5f, tall: .3, lines: [[0xbfe8c8, .1, .14]], room: 'store' },
};
const W = 21, D = 15.6, flat = { b: 0 };

// ---------- the sheet of signs, 8 by 17 fields of 128 ----------
type G = CanvasRenderingContext2D; type Rect = readonly [number, number, number, number]; const ROWS = 17;
const CELLS = { rooster: [0, 0, 2, 2], ga: [2, 0, 4, 2], tam: [6, 0, 2, 2], ech: [0, 2, 4, 2], trang: [4, 2, 4, 1], badge: [4, 3, 1, 1], frog: [5, 3, 1, 1], open: [6, 3, 2, 1], menu: [0, 4, 4, 1], menuJ: [0, 5, 4, 1], fridge: [4, 4, 2, 2], poster: [6, 4, 1, 2], posterK: [7, 4, 1, 2], clock: [0, 16, 1, 1], star: [1, 16, 1, 1], market: [0, 15, 4, 1], post: [2, 16, 2, 1], opera: [4, 16, 2, 1], palace: [6, 16, 2, 1], lotus: [6, 14, 2, 1], bamboo: [4, 15, 4, 1] } as const satisfies Record<string, Rect>;
type Base = keyof typeof CELLS; export type Cell = Base | Chain | `${Chain}.`;
/** Name boards of the chains, two in a row, and under them the round or square mark of each. */
const cellOf = (c: Cell): Rect => { if (c in CELLS) return CELLS[c as Base]; const i = MORE.indexOf(c.replace('.', '') as Chain); return c.endsWith('.') ? [i % 8, 13 + (i >> 3), 1, 1] : [i % 2 * 4, 6 + (i >> 1), 4, 1]; };
const F = (px: number, s = "'Bricolage Grotesque', 'Arial Black', Arial, sans-serif", w = 800) => `${w} ${px}px ${s}`, HEAVY = "'Arial Black', 'Bricolage Grotesque', Arial, sans-serif";
const say = (g: G, s: string, x: number, y: number, px: number, c: string, o: { font?: string; w?: number; wide?: number; lean?: number; edge?: string; line?: number; sx?: number } = {}) => {
  g.save(); g.font = F(px, o.font, o.w); const k = Math.min(1, (o.wide ?? 1e9) / g.measureText(s).width); g.translate(x, y); g.transform((o.sx ?? 1) * k, 0, -(o.lean ?? 0), k, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = o.line ?? 8; g.strokeText(s, 0, 0); } g.fillStyle = c; g.fillText(s, 0, 0); g.restore();
};
const oval = (g: G, x: number, y: number, a: number, b: number, c: string, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); };
const shape = (g: G, c: string, ...p: number[]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const TEAL = '#0f7a74', LEAF = '#2c8f4a', NAVY = '#1f4f86';
/** The rooster under a cone hat, in a field of 256. */
function rooster(g: G) {
  oval(g, 128, 128, 118, 118, '#fff3d6'); oval(g, 128, 128, 108, 108, '#ffcf5a'); g.save(); g.beginPath(); g.arc(128, 128, 108, 0, 7); g.clip();
  oval(g, 128, 236, 74, 66, '#ffffff'); shape(g, '#ffffff', 84, 214, 92, 128, 164, 128, 172, 214); for (let i = 0; i < 5; i++) oval(g, 88 + i * 20, 206 + (i % 2) * 8, 13, 17, i % 2 ? '#f1dfc0' : '#fbeed6'); g.restore();
  oval(g, 128, 132, 46, 44, '#ffffff'); for (const e of [-1, 1]) { oval(g, 128 + e * 19, 126, 10, 13, '#22252a'); oval(g, 128 + e * 16, 121, 3.5, 4.5, '#ffffff'); oval(g, 128 + e * 34, 146, 8, 6, '#ffb9a0'); } oval(g, 120, 174, 10, 17, '#d9402f', .2); oval(g, 136, 174, 10, 17, '#d9402f', -.2); shape(g, '#f0932b', 108, 144, 148, 144, 128, 168); shape(g, '#c96f14', 112, 153, 144, 153, 128, 168);
  shape(g, '#8a5a1f', 128, 22, 222, 104, 34, 104); shape(g, '#e2b765', 128, 30, 208, 100, 48, 100); g.strokeStyle = '#b98634'; g.lineWidth = 3; for (const y of [54, 70, 86]) { g.beginPath(); g.moveTo(128 - (y - 30) * 1.12, y); g.lineTo(128 + (y - 30) * 1.12, y); g.stroke(); }
}
/** Head of the frog in a round field, about 100 wide at s = 1. */
function frog(g: G, x: number, y: number, s: number) {
  g.save(); g.translate(x, y); g.scale(s, s); for (const e of [-1, 1]) { oval(g, e * 24, -30, 19, 19, '#1c4a2a'); oval(g, e * 24, -30, 15.5, 15.5, '#8ed05a'); oval(g, e * 24, -31, 12, 12, '#ffffff'); oval(g, e * 21, -30, 6.5, 8, '#17261b'); oval(g, e * 19, -33, 2.4, 3, '#ffffff'); }
  oval(g, 0, 6, 50, 38, '#1c4a2a'); oval(g, 0, 6, 46, 34, '#8ed05a'); oval(g, 0, 20, 36, 18, '#dff2b0'); for (const e of [-1, 1]) { oval(g, e * 34, 8, 8, 6, '#f7a08a'); oval(g, e * 5, -6, 2, 2.6, '#1c4a2a'); }
  g.strokeStyle = '#1c4a2a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(0, -6, 27, .55, 2.59); g.stroke(); g.lineCap = 'butt'; g.restore();
}
const PURPLE = '#5b3fa0', GOLD = '#ffd24a';
/** The big eight of Tiệm Tám on a rounded plate. */
function eight(g: G) {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.fillStyle = PURPLE; g.beginPath(); g.roundRect(14, 14, 228, 228, 54); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 24; g.beginPath(); g.ellipse(128, 70, 30, 27, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(128, 136, 40, 35, 0, 0, 7); g.stroke(); say(g, 'TIỆM TÁM', 128, 212, 38, '#ffffff', { wide: 178 });
}
const ring = (g: G, x: number, y: number, r: number, a: string, b: string) => { oval(g, x, y, r, r, a); oval(g, x, y, r * .9, r * .9, b); };
const moon = (g: G, x: number, y: number, r: number, c: string, back: string) => { oval(g, x, y, r, r, c); oval(g, x + r * .42, y - r * .2, r * .84, r * .84, back); };
const cup = (g: G, x: number, y: number, s: number, c: string) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - 22 * s, y - 10 * s, 44 * s, 30 * s, [3 * s, 3 * s, 14 * s, 14 * s]); g.fill(); g.strokeStyle = c; g.lineWidth = 5 * s; g.beginPath(); g.arc(x + 24 * s, y + 2 * s, 8 * s, -1.5, 1.6); g.stroke(); g.fillRect(x - 30 * s, y + 23 * s, 60 * s, 5 * s); };
const hills = (g: G, x: number, y: number, s: number, a: string, b: string) => { for (const [dx, r, c] of [[-24, 30, b], [22, 36, a]] as const) { g.fillStyle = c; g.beginPath(); g.arc(x + dx * s, y + 26 * s, r * s, Math.PI, 0); g.fill(); } g.strokeStyle = a; g.lineWidth = 4 * s; for (const [dx, dy] of [[-30, -22], [0, -32]]) { g.beginPath(); g.moveTo(x + dx * s, y + dy * s); g.quadraticCurveTo(x + (dx + 14) * s, y + (dy - 9) * s, x + (dx + 28) * s, y + dy * s); g.stroke(); } };
const burger = (g: G, x: number, y: number, s: number) => { g.fillStyle = '#f0a945'; g.beginPath(); g.ellipse(x, y - 6 * s, 40 * s, 30 * s, 0, Math.PI, 0); g.fill(); g.fillStyle = '#7cc24a'; g.beginPath(); g.roundRect(x - 44 * s, y - 5 * s, 88 * s, 9 * s, 4 * s); g.fill(); g.fillStyle = '#6a3418'; g.beginPath(); g.roundRect(x - 40 * s, y + 5 * s, 80 * s, 12 * s, 5 * s); g.fill(); g.fillStyle = '#f0a945'; g.beginPath(); g.roundRect(x - 40 * s, y + 18 * s, 80 * s, 15 * s, [3 * s, 3 * s, 10 * s, 10 * s]); g.fill(); for (const [a, b] of [[-18, -20], [0, -27], [18, -20]]) oval(g, x + a * s, y + b * s, 3.4 * s, 2.2 * s, '#fff1cf'); };
const ear = (g: G, x: number, y: number, s: number, c: string) => { g.strokeStyle = c; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(x - 10 * s, y + 48 * s); g.quadraticCurveTo(x - 4 * s, y, x + 10 * s, y - 42 * s); g.stroke(); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) oval(g, x + (e * 11 + 9 - i * 3.2) * s, y + (-36 + i * 12) * s, 6 * s, 10 * s, c, e * .55); };
const oven = (g: G, x: number, y: number, s: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y + 6 * s, 44 * s, Math.PI, 0); g.lineTo(x + 44 * s, y + 38 * s); g.lineTo(x - 44 * s, y + 38 * s); g.fill(); g.fillStyle = '#2a1410'; g.beginPath(); g.arc(x, y + 14 * s, 26 * s, Math.PI, 0); g.lineTo(x + 26 * s, y + 38 * s); g.lineTo(x - 26 * s, y + 38 * s); g.fill(); g.fillStyle = '#ff9a2e'; g.beginPath(); g.moveTo(x - 16 * s, y + 38 * s); g.quadraticCurveTo(x - 18 * s, y + 14 * s, x, y - 6 * s); g.quadraticCurveTo(x + 18 * s, y + 14 * s, x + 16 * s, y + 38 * s); g.fill(); };
const home = (g: G, x: number, y: number, s: number, c: string, door: string) => { shape(g, c, x, y - 40 * s, x + 44 * s, y - 4 * s, x - 44 * s, y - 4 * s); g.fillStyle = c; g.fillRect(x - 32 * s, y - 6 * s, 64 * s, 42 * s); g.fillStyle = door; g.beginPath(); g.roundRect(x - 10 * s, y + 6 * s, 20 * s, 30 * s, [10 * s, 10 * s, 0, 0]); g.fill(); };
const firefly = (g: G, x: number, y: number, s: number) => { oval(g, x, y + 20 * s, 30 * s, 30 * s, 'rgba(255,226,122,.35)'); oval(g, x, y + 16 * s, 17 * s, 21 * s, '#ffe27a'); oval(g, x, y - 14 * s, 14 * s, 16 * s, '#17332a'); for (const e of [-1, 1]) { oval(g, x + e * 24 * s, y - 6 * s, 20 * s, 10 * s, '#e6fff0', e * .5); g.strokeStyle = '#17332a'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x + e * 5 * s, y - 27 * s); g.quadraticCurveTo(x + e * 8 * s, y - 42 * s, x + e * 18 * s, y - 42 * s); g.stroke(); oval(g, x + e * 6 * s, y - 18 * s, 3.4 * s, 4 * s, '#ffffff'); } };
const basket = (g: G, x: number, y: number, s: number, c: string) => { g.strokeStyle = c; g.lineWidth = 6 * s; g.beginPath(); g.arc(x, y, 28 * s, Math.PI, 0); g.stroke(); shape(g, c, x - 42 * s, y, x + 42 * s, y, x + 32 * s, y + 38 * s, x - 32 * s, y + 38 * s); oval(g, x - 12 * s, y - 6 * s, 11 * s, 11 * s, '#8fd05a'); oval(g, x + 12 * s, y - 5 * s, 10 * s, 10 * s, '#ffd24a'); };
const leaf = (g: G, x: number, y: number, s: number, c: string) => { for (const e of [-.6, 0, .6]) { g.save(); g.translate(x, y + 26 * s); g.rotate(e); oval(g, 0, -30 * s, 10 * s, 28 * s, c); g.restore(); } };
const fill = (g: G, c: string) => { g.fillStyle = c; g.fillRect(0, 0, 512, 128); }, ROUND = "'Bricolage Grotesque', 'Trebuchet MS', sans-serif", SERIF = "Georgia, 'Times New Roman', serif", BODY = "'Be Vietnam Pro', Arial, sans-serif";
const phone = (g: G, x: number, y: number, c: string) => { oval(g, x, y - 26, 13, 13, c); g.strokeStyle = c; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y + 34); g.moveTo(x, y + 2); g.lineTo(x - 24, y - 18); g.moveTo(x, y + 2); g.lineTo(x + 24, y - 18); g.stroke(); g.lineCap = 'butt'; };
const CHAIN: Record<Chain, [(g: G) => void, (g: G) => void]> = {
  doigio: [g => { fill(g, '#24506b'); hills(g, 72, 66, 1, '#f4e6c8', '#8fb8c4'); say(g, 'Đồi Gió', 304, 50, 78, '#ffffff', { font: SERIF, w: 700, wide: 340 }); say(g, 'CÀ PHÊ TRÊN ĐỒI', 304, 106, 26, '#f4e6c8', { font: BODY, w: 700, wide: 300 }); }, g => { ring(g, 64, 64, 62, '#f4e6c8', '#24506b'); hills(g, 64, 62, 1, '#f4e6c8', '#8fb8c4'); }],
  alo: [g => { fill(g, '#ff8f45'); phone(g, 48, 62, '#2b1a4a'); say(g, 'Alô Bốn Phương', 294, 66, 68, '#2b1a4a', { font: ROUND, wide: 400 }); }, g => { fill(g, '#ff8f45'); phone(g, 64, 62, '#2b1a4a'); }],
  boti: [g => { fill(g, '#2b3f96'); burger(g, 72, 64, 1.1); say(g, 'Bơ Gơ Tí', 318, 68, 84, '#ffe9b8', { font: ROUND, wide: 350 }); }, g => { fill(g, '#2b3f96'); burger(g, 64, 62, 1.15); }],
  loctra: [g => { fill(g, '#7a5a1e'); leaf(g, 66, 62, 1.1, '#cfe08a'); say(g, 'Lộc Trà', 310, 50, 78, '#fff3d0', { font: SERIF, w: 700, wide: 340 }); say(g, 'TRÀ VÀ CÀ PHÊ', 310, 106, 26, '#fff3d0', { font: BODY, w: 700, wide: 300 }); }, g => { ring(g, 64, 64, 62, '#fff3d0', '#7a5a1e'); leaf(g, 64, 66, 1.2, '#cfe08a'); }],
  chonha: [g => { fill(g, '#d9672c'); basket(g, 68, 56, 1, '#fff1cf'); say(g, 'Chợ Nhà Mình', 308, 68, 72, '#ffffff', { font: ROUND, wide: 370 }); }, g => { fill(g, '#d9672c'); basket(g, 64, 56, 1.15, '#fff1cf'); }],
  demsang: [g => { fill(g, '#ffffff'); moon(g, 66, 64, 42, '#f08ab4', '#ffffff'); say(g, 'Đêm Sáng', 306, 68, 88, '#5a3fa8', { font: ROUND, wide: 360 }); }, g => { fill(g, '#5a3fa8'); moon(g, 60, 64, 42, '#ffd9e8', '#5a3fa8'); say(g, '24', 84, 56, 34, '#ffffff'); }],
  lua: [g => { fill(g, '#c08a1c'); ear(g, 56, 62, 1, '#fff3c4'); say(g, 'Bơ Gơ Lúa', 300, 68, 86, '#ffffff', { font: ROUND, wide: 370 }); }, g => { ring(g, 64, 64, 62, '#c08a1c', '#fff6da'); ear(g, 62, 62, 1.05, '#a06f10'); }],
  trangkhuya: [g => { fill(g, '#2b2d52'); moon(g, 58, 62, 36, '#ffe7a8', '#2b2d52'); say(g, 'Trăng Khuya', 304, 64, 74, '#ffffff', { font: SERIF, w: 700, wide: 380 }); }, g => { ring(g, 64, 64, 62, '#ffe7a8', '#2b2d52'); moon(g, 58, 42, 22, '#ffe7a8', '#2b2d52'); cup(g, 62, 78, .95, '#ffffff'); }],
  domdom: [g => { fill(g, '#1f7a5a'); firefly(g, 60, 60, 1); say(g, 'Điện Máy Đom Đóm', 304, 68, 62, '#ffffff', { font: ROUND, wide: 380 }); }, g => { fill(g, '#1f7a5a'); firefly(g, 64, 60, 1.15); }],
  nhamart: [g => { fill(g, '#0f8587'); home(g, 74, 66, 1, '#ffffff', '#0f8587'); say(g, 'Nhà Mart', 314, 68, 90, '#ffffff', { font: ROUND, wide: 350 }); }, g => { fill(g, '#0f8587'); home(g, 64, 66, 1.15, '#ffffff', '#0f8587'); }],
  hien: [g => { fill(g, '#9a4a34'); say(g, 'Hiên Nhà', 256, 50, 80, '#fff0dc', { font: SERIF, w: 700, wide: 420 }); say(g, 'CÀ PHÊ SÂN SAU', 256, 106, 26, '#ffd9b4', { font: BODY, w: 700, wide: 320 }); }, g => { ring(g, 64, 64, 62, '#fff0dc', '#9a4a34'); cup(g, 62, 66, 1.35, '#fff0dc'); g.strokeStyle = '#ffd9b4'; g.lineWidth = 4; for (const x of [50, 64, 78]) { g.beginPath(); g.moveTo(x, 44); g.quadraticCurveTo(x - 7, 34, x, 26); g.stroke(); } }],
  logach: [g => { fill(g, '#7a3320'); oven(g, 74, 62, 1.1, '#e8a27a'); say(g, 'Pizza Lò Gạch', 320, 68, 70, '#fff0dc', { font: ROUND, wide: 340 }); }, g => { ring(g, 64, 64, 62, '#fff0dc', '#7a3320'); oven(g, 64, 58, 1, '#e8a27a'); }],
  canha: [g => { fill(g, '#ffffff'); say(g, 'Cả Nhà Mart', 256, 68, 84, '#d2503c', { font: ROUND, wide: 450 }); }, g => { fill(g, '#f0705a'); for (const [x, y, r] of [[40, 52, 15], [88, 52, 15], [64, 66, 11]]) { oval(g, x, y, r, r, '#ffffff'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y + r * 2.6, r * 1.35, Math.PI, 0); g.fill(); } }],
  minhtam: [g => { fill(g, '#0f7f5f'); say(g, 'NHÀ THUỐC', 256, 30, 32, '#d8f5c8', { font: BODY, w: 800 }); say(g, 'MINH TÂM', 256, 82, 74, '#ffffff', { font: ROUND, wide: 450 }); }, g => { fill(g, '#0f7f5f'); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(50, 18, 28, 92, 14); g.roundRect(18, 50, 92, 28, 14); g.fill(); oval(g, 64, 64, 7, 15, '#7cc24a', .6); }],
};
const DRAW: Record<Base, (g: G, w: number, h: number) => void> = {
  clock(g) { g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, 128, 128); ring(g, 64, 64, 60, '#2a2622', '#fbf8ee'); for (let i = 0; i < 12; i++) { g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 6); g.fillStyle = '#2a2622'; g.fillRect(-2.5, -51, 5, i % 3 ? 8 : 14); g.restore(); } g.strokeStyle = '#2a2622'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(46, 40); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(84, 24); g.stroke(); },
  star(g) { g.fillStyle = '#da251d'; g.fillRect(0, 0, 128, 128); shape(g, '#ffff00', ...Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 23 : 60; return [64 + Math.sin(a) * r, 66 - Math.cos(a) * r]; }).flat()); },
  market(g) { fill(g, '#f4efe2'); say(g, 'CHỢ BẾN THÀNH', 256, 68, 66, '#b3211f', { font: BODY, w: 800, wide: 480 }); }, post(g) { g.fillStyle = '#f6efd8'; g.fillRect(0, 0, 256, 128); say(g, 'BƯU ĐIỆN', 128, 44, 44, '#7a2a1a', { font: BODY, w: 800, wide: 236 }); say(g, 'TRUNG TÂM SÀI GÒN', 128, 90, 28, '#7a2a1a', { font: BODY, w: 700, wide: 236 }); },
  opera(g) { g.fillStyle = '#f3eee0'; g.fillRect(0, 0, 256, 128); say(g, 'NHÀ HÁT', 128, 44, 44, '#8a6a2a', { font: BODY, w: 800, wide: 230 }); say(g, 'THÀNH PHỐ', 128, 92, 36, '#8a6a2a', { font: BODY, w: 800, wide: 230 }); }, palace(g) { g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 256, 128); say(g, 'DINH ĐỘC LẬP', 128, 66, 46, '#a3241c', { font: BODY, w: 800, wide: 240 }); },
  lotus(g) { g.fillStyle = '#1b3a4a'; g.fillRect(0, 0, 256, 128); say(g, 'BÚP SEN', 128, 48, 50, '#ffffff', { font: BODY, w: 800, wide: 230 }); say(g, 'CAO ỐC VĂN PHÒNG', 128, 96, 24, '#bfe0ee', { font: BODY, w: 600, wide: 230 }); }, bamboo(g) { fill(g, '#1c2226'); say(g, 'THÁP BÓ TRE', 256, 68, 72, '#f3e3b8', { font: BODY, w: 700, wide: 470 }); },
  rooster(g, w, h) { g.fillStyle = TEAL; g.fillRect(0, 0, w, h); rooster(g); },
  ga(g, w, h) { g.fillStyle = TEAL; g.fillRect(0, 0, w, h); say(g, 'GÀ GIÒN', 256, 96, 124, '#ffffff', { font: ROUND, wide: 460 }); say(g, 'ÔNG BẢY', 256, 200, 84, GOLD, { font: ROUND, wide: 400 }); },
  tam: eight,
  ech(g, w, h) { g.fillStyle = LEAF; g.fillRect(0, 0, w, h); frog(g, 256, 74, 1.12); say(g, 'Ếch Cười', 256, 188, 108, '#ffffff', { font: ROUND, wide: 440, edge: '#1c4a2a', line: 12 }); },
  trang(g, w, h) { g.fillStyle = NAVY; g.fillRect(0, 0, w, h); g.fillStyle = GOLD; g.fillRect(0, h - 20, w, 20); badge(g, 74, 55, 46); say(g, 'TRĂNG 24', 316, 60, 74, '#ffffff', { font: ROUND, wide: 350 }); },
  badge(g, w, h) { g.fillStyle = NAVY; g.fillRect(0, 0, w, h); badge(g, 64, 64, 54); },
  frog(g, w, h) { g.fillStyle = LEAF; g.fillRect(0, 0, w, h); frog(g, 64, 70, 1.05); },
  open(g, w, h) { g.fillStyle = '#17191c'; g.fillRect(0, 0, w, h); say(g, 'MỞ CỬA', 128, 38, 40, '#ffe14a', { wide: 220 }); say(g, '24 GIỜ', 128, 88, 56, '#ff5a48', { wide: 220 }); },
  menu(g, w, h) { board(g, w, h, '#17191c', TEAL, ['Gà rán', 'Burger', 'Cơm gà', 'Khoai tây'], ['41.000', '59.000', '49.000', '25.000']); },
  menuJ(g, w, h) { board(g, w, h, '#fff4dc', LEAF, ['Gà viên', 'Mì xào', 'Cơm sườn', 'Bánh chuối'], ['40.000', '40.000', '48.000', '15.000']); },
  fridge(g, w, h) { g.fillStyle = '#dfeef4'; g.fillRect(0, 0, w, h); const C = ['#d8232a', '#2f8a3c', '#f2b01e', '#1f5fae', '#f47c20', '#7ac0df', '#8a4fa0', '#f3f0e6']; for (let j = 0; j < 5; j++) { g.fillStyle = '#9fb2ba'; g.fillRect(0, j * 51 + 47, w, 4); for (let i = 0; i < 16; i++) { g.fillStyle = C[(i >> 1) * 3 + j * 5 & 7]; g.beginPath(); g.roundRect(i * 16 + 2, j * 51 + 13, 12, 34, 3); g.fill(); g.fillRect(i * 16 + 5, j * 51 + 6, 6, 9); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(i * 16 + 2, j * 51 + 24, 12, 9); } } g.strokeStyle = '#3a4248'; g.lineWidth = 8; for (let i = 0; i < 3; i++) g.strokeRect(i * 85.3, 0, 85.3, h); },
  poster(g, w, h) { g.fillStyle = '#ffd23d'; g.fillRect(0, 0, w, h); say(g, 'MỚI', 64, 38, 40, TEAL, { wide: 110 }); for (const [x, y, r] of [[50, 130, .5], [78, 118, -.4], [66, 156, .1]]) { oval(g, x, y, 26, 18, '#a85a1c', r); oval(g, x - 4, y - 4, 19, 11, '#d98a34', r); } say(g, '35.000đ', 64, 222, 26, '#1b1b1d', { wide: 112 }); },
  posterK(g, w, h) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = NAVY; g.fillRect(0, 0, w, 62); say(g, 'TRÀ ĐÁ', 64, 32, 28, '#ffffff', { wide: 112 }); shape(g, '#d9efe4', 38, 92, 90, 92, 82, 190, 46, 190); shape(g, '#b86a24', 41, 116, 87, 116, 81, 188, 47, 188); g.fillStyle = '#e3202b'; g.fillRect(70, 72, 6, 60); say(g, '10.000đ', 64, 224, 26, NAVY, { wide: 112 }); },
};
function badge(g: G, x: number, y: number, r: number) { oval(g, x, y, r, r, GOLD); oval(g, x, y, r * .86, r * .86, NAVY); moon(g, x - r * .06, y, r * .58, GOLD, NAVY); }
function board(g: G, w: number, h: number, bg: string, c: string, a: string[], b: string[]) { g.fillStyle = bg; g.fillRect(0, 0, w, h); a.forEach((s, i) => { const x = i * 128; g.fillStyle = c; g.fillRect(x + 5, 6, 118, 26); say(g, s, x + 64, 20, 19, '#ffffff', { wide: 108 }); oval(g, x + 64, 72, 40, 24, '#ffffff'); for (const [u, v] of [[-14, 4], [12, 2], [0, -8]]) oval(g, x + 64 + u, 70 + v, 16, 11, ['#c8762a', '#e0a040', '#b8632a', '#f0c848'][i]); say(g, b[i], x + 64, 112, 20, bg === '#17191c' ? '#ffe14a' : c, { wide: 108 }); }); }
export function sheet(size: number): THREE.CanvasTexture {
  const c = document.createElement('canvas'), k = size / 1024; c.width = size; c.height = size * ROWS / 8; const g = c.getContext('2d')!, t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const draw = () => { for (const n of [...Object.keys(CELLS), ...MORE, ...MORE.map(c => `${c}.`)] as Cell[]) { const [x, y, w, h] = cellOf(n), c = n.replace('.', '') as Chain; g.save(); g.scale(k, k); g.translate(x * 128, y * 128); g.beginPath(); g.rect(0, 0, w * 128, h * 128); g.clip(); g.lineCap = 'butt'; if (n in CELLS) DRAW[n as Base](g, w * 128, h * 128); else { g.fillStyle = `#${FRONT[c].sign.toString(16).padStart(6, '0')}`; g.fillRect(0, 0, w * 128, h * 128); CHAIN[c][n.endsWith('.') ? 1 : 0](g); } g.restore(); } t.needsUpdate = true; };
  draw(); void document.fonts?.load(F(40), 'Ếch Cười Gà Giòn').then(draw, () => {}); return t;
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
const TONE: Record<Own, { wall: number; trim: number; floor: number; in: number }> = { ga: { wall: 0xf4f1ea, trim: 0x0f7a74, floor: 0xb9a48a, in: 0xf7ead6 }, ech: { wall: 0xfff3da, trim: 0x2c8f4a, floor: 0xd9c39a, in: 0xf3efb8 }, trang: { wall: 0xf2f1ec, trim: 0x1f4f86, floor: 0xdcdcd6, in: 0xfaf8f2 }, tam: { wall: 0xf6f5f0, trim: 0x5b3fa0, floor: 0xdedfd8, in: 0xfbfaf5 } };
/** `fine`: 1 near and good computers, less for phones. */
export function build(b: Brand, fine = 1): Shop {
  const k = new Kit(() => 0, fine, 11), gl = new Kit(() => 0, fine, 12), S = new Faces(k), Q = chain(b) ? FRONT[b] : undefined, T = chain(b) ? { wall: Q!.wall, trim: Q!.sign, floor: Q!.wood ? 0xa9825a : 0xdedfd8, in: Q!.dark ? 0xc9a980 : 0xfaf8f2 } : TONE[b], store = Q ? Q.room === 'store' || Q.room === 'gadget' : b === 'trang' || b === 'tam', plain = (c: number, glow = 0) => k.mat(L.plain, c, { weather: glow ? 0 : 1, vary: 0, glow }), metal = (c = 0x3a3d40) => k.mat(L.metal, c, { metal: .5, rough: .7, weather: 0 });
  const zf = -1.6, top = Q ? 5.6 + (Q.tall ?? 0) : store ? 5.4 : 6.6, sill = .25, head = 3.5;
  // floor, walls, roof
  k.mat(L.stone, 0xb9b4a8, { weather: 2 }).box(W, .16, D, 0, .08, -D / 2, flat); plain(T.floor).box(W - .6, .02, D + zf - .4, 0, .17, (zf - D) / 2, flat);
  plain(T.wall); for (const s of [-1, 1]) k.box(.35, top, D + zf, s * (W / 2 - .175), top / 2, (zf - D) / 2, flat); k.box(W, top, .35, 0, top / 2, -D + .175, flat); k.box(W, .3, D + zf, 0, top - .15, (zf - D) / 2, flat).box(W + .1, .5, .3, 0, top + .1, -D + .1, flat); for (const s of [-1, 1]) k.box(.3, .5, D + zf, s * (W / 2 - .1), top + .1, (zf - D) / 2, flat);
  plain(T.in).box(W - .8, head + .3, .06, 0, (head + .3) / 2 + .1, -D + 3.2, flat); for (const s of [-1, 1]) k.box(.05, head + .3, D + zf - 3.2, s * (W / 2 - .38), (head + .3) / 2 + .1, (zf - D + 3.2) / 2, flat);
  plain(0xf4f3ee).box(W - .6, .08, D + zf - 3, 0, head + .36, (zf - D + 3) / 2, flat); for (let i = 0; i < 5; i++) for (const z of [-4, -7.4, -10.6]) plain(0xfff8e6, 1).box(2.2, .03, .34, -8 + i * 4, head + .3, z, flat);
  // glass front: posts, rail, doors in the middle
  metal(b === 'ga' ? 0x2a2b2d : 0xc9cccb); for (let i = 0; i <= 8; i++) { const x = -W / 2 + .5 + i * (W - 1) / 8; k.box(.1, head, .14, x, head / 2 + .1, zf, flat); } k.box(W - .8, .12, .14, 0, head + .06, zf, flat).box(W - .8, .12, .14, 0, sill, zf, flat); for (const s of [-1, 1]) k.box(.07, 2.5, .1, s * 1.22, 1.35, zf + .04, flat).box(.05, .7, .08, s * .16, 1.25, zf + .1, flat); k.box(2.5, .1, .16, 0, 2.62, zf + .02, flat);
  gl.box(W - 1, head - sill, .03, 0, (head + sill) / 2, zf, flat);
  // front above the glass
  const y0 = head + .12, hh = top - y0;
  if (chain(b)) {
    const F = FRONT[b], m = y0 + hh / 2 + .2, out = zf + .25, dark = F.dark ? 0x2b2320 : F.wall; plain(T.trim).box(W, hh + .4, .7, 0, m, out, flat); for (const [c, y, h] of F.lines ?? []) plain(c).box(W + .04, h, .74, 0, y0 + y, out + .01, flat);
    const h = Math.min(2.1, 1.5 + (F.tall ?? 0) * .5), w = h * 4; S.put(b, w, h, 0, m + (F.lines ? .1 : 0), out + .37); for (const s of [-1, 1]) S.put(`${b}.`, 1.45, 1.45, s * 8.6, m + (F.lines ? .12 : 0), out + .38);
    if (F.wood) { k.mat(L.wood, 0x9a6a40, { weather: 1 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(.16, y0, .2, s * (W / 2 - .25 - i * .3), y0 / 2, zf + .12, flat); k.box(W, .22, 1.5, 0, y0 + .06, zf + .75, flat); plain(0xfff1cf, .8).box(W - .4, .03, 1.2, 0, y0 - .07, zf + .7, flat); } else plain(0xffffff, .7).box(W - .6, .05, .6, 0, y0 - .04, zf + .3, flat);
    if (F.room === 'food' || F.room === 'cafe') for (const x of [-6.4, 6.4]) { plain(T.trim).lathe([[.001, .5], [.4, .36], [1.15, 0], [1.13, -.03], [.001, .42]], fine < .6 ? 8 : 12, x, 2.3, .6); metal(0xd9d6cc).cyl([x, .1, .6], [x, 2.7, .6], .03, .03, 6, false); plain(0xf3ead8).cyl([x, .8, .6], [x, .84, .6], .42, .42, fine < .6 ? 8 : 16); for (const s of [-1, 1]) { plain(F.seat ?? dark).box(.42, .05, .42, x + s * .75, .52, .6, flat).box(.05, .45, .42, x + s * .95, .76, .6, flat); metal(0x55585b).box(.05, .4, .05, x + s * .75, .3, .6, flat); } }
    const x = W / 2 - 1.2; metal(F.dark ? 0x2a2b2d : 0xd5d6d2).box(.2, 6.6, .2, x, 3.3, .2, flat); plain(T.trim).box(1.9, 1.9, .34, x, 6.8, .2, { b: .05 }); for (const s of [0, Math.PI]) { k.push(x, 6.8, .2, s); S.put(`${b}.`, 1.75, 1.75, 0, 0, .18); k.pop(); }
  } else if (b === 'ga') {
    plain(0xf6f3ec).box(W, hh + .9, .5, 0, y0 + (hh + .9) / 2, zf + .1, flat); plain(T.trim); for (let i = 0; i < 17; i++) { const x = -2.2 + i * .78; if (x > W / 2 - .3) break; k.box(.36, hh + .9, .06, x, y0 + (hh + .9) / 2, zf + .38, flat); }
    k.box(9.4, 2.5, .6, 4.2, y0 + hh / 2 + .3, zf + .55, { b: .04 }); S.put('ga', 5, 2.4, 4.2, y0 + hh / 2 + .3, zf + .87); k.box(W, .3, 2.2, 0, y0 + .1, zf + 1, flat); plain(0xfff1cf, .8).box(W - .4, .04, 1.9, 0, y0 - .07, zf + 1, flat);
    plain(T.trim).box(4.8, 9.8, 1.5, -W / 2 + 3, 4.9, zf + .35, { b: .04 }); S.put('rooster', 4.2, 4.2, -W / 2 + 3, 7.4, zf + 1.12); S.put('poster', 1.5, 3, -W / 2 + 3, 2.4, zf + 1.12); k.push(-W / 2 + .6, 7.4, zf + .35, -Math.PI / 2); S.put('rooster', 1.4, 1.4, 0, 0, .02); k.pop();
  } else if (b === 'ech') {
    plain(T.trim).box(W, hh + .5, .6, 0, y0 + (hh + .5) / 2, zf + .15, flat); plain(0xffc72c).box(W + .06, .34, .7, 0, y0 + .17, zf + .2, flat).box(W + .06, .22, .7, 0, top + .55, zf + .2, flat); k.push(0, y0 + 2.1, zf + .1, 0, Math.PI / 2); plain(0xffc72c).lathe([[4.05, .3], [4.3, .3], [4.3, .78], [4.05, .78]], 48, 0, 0, 0, 1, .56); plain(T.trim).lathe([[.001, .3], [4.08, .3], [4.08, .74], [.001, .74]], 48, 0, 0, 0, 1, .56); k.pop();
    S.put('ech', 6, 3, 0, y0 + 2.1, zf + .86); for (const s of [-1, 1]) S.put('frog', 1.7, 1.7, s * 7.6, y0 + 1.7, zf + .47); awning(k, plain); statue(k, fine, 3.4, zf + 1.5);
  } else if (b === 'trang') {
    plain(T.trim).box(W, 1.5, .7, 0, y0 + .75, zf + .25, flat); plain(0xffd24a).box(W + .04, .26, .74, 0, y0 + .13, zf + .26, flat); S.put('trang', 6, 1.5, 0, y0 + .76, zf + .62); plain(0xf2f1ec).box(W, .5, .5, 0, y0 + 1.7, zf + .15, flat);
    plain(0xffffff, .7).box(W - .6, .05, .6, 0, y0 - .04, zf + .3, flat); metal(0xd5d6d2).box(.2, 6.4, .2, W / 2 - 1.4, 3.2, .2, flat); plain(T.trim).box(1.9, 1.9, .34, W / 2 - 1.4, 6.6, .2, { b: .05 }); for (const s of [0, Math.PI]) { k.push(W / 2 - 1.4, 6.6, .2, s); S.put('badge', 1.7, 1.7, 0, 0, .18); k.pop(); } S.put('open', 1.8, .9, -7.8, 2.7, zf + .06);
  } else {
    plain(0xffffff).box(W, 1.7, .7, 0, y0 + .85, zf + .25, flat); for (const [c, y, h] of [[0xffd24a, 1.12, .2], [0x5b3fa0, .6, .62]] as const) plain(c).box(W + .04, h, .74, 0, y0 + y, zf + .26, flat); plain(0xffffff).box(2.9, 1.9, .5, 0, y0 + .85, zf + .5, { b: .04 }); S.put('tam', 1.8, 1.8, 0, y0 + .85, zf + .76); for (const s of [-1, 1]) { plain(0xffffff).box(1.7, 1.7, .5, s * 8, y0 + .85, zf + .45, flat); S.put('tam', 1.6, 1.6, s * 8, y0 + .85, zf + .71); }
    plain(0xffffff, .7).box(W - .6, .05, .6, 0, y0 - .04, zf + .3, flat); metal(0xe4e4e0).box(.24, 6.6, .24, -W / 2 + 1.4, 3.3, .2, flat); plain(0xffffff).box(2, 2, .34, -W / 2 + 1.4, 6.8, .2, { b: .05 }); for (const s of [0, Math.PI]) { k.push(-W / 2 + 1.4, 6.8, .2, s); S.put('tam', 1.9, 1.9, 0, 0, .18); k.pop(); } S.put('open', 1.8, .9, 7.8, 2.7, zf + .06);
  }
  room(k, S, b, store, zf, plain, metal, fine);
  if (!Q || Q.room === 'store') for (const s of [-1, 1]) S.put(store ? 'posterK' : 'poster', 1, 2, s * 4.9, 1.6, zf + .05);
  return { body: k.build(), signs: S.build(), glass: gl.build() };
}
type Paint = (c: number, glow?: number) => Kit;
function awning(k: Kit, plain: Paint) { for (let i = 0; i < 20; i++) { plain(i % 2 ? 0xffffff : 0x2c8f4a); k.push(-W / 2 + .55 + i * 1.047, 3.42, -1.2, 0, .5); k.box(1.047, .05, 1.3, 0, 0, .6, flat); k.pop(); } }
/** The frog at the door: blue overalls, a straw hat, one hand up. */
function statue(k: Kit, fine: number, x: number, z: number) {
  const n = fine < .6 ? 10 : 20, p = (c: number) => k.mat(L.plain, c, { weather: 0, vary: 0, rough: .5 }), ball = (c: number, X: number, Y: number, Z: number, r: number, sy = 1) => p(c).lathe(Array.from({ length: 9 }, (_, i): [number, number] => { const a = -Math.PI / 2 + i * Math.PI / 8; return [Math.max(.001, Math.cos(a) * r), Math.sin(a) * r * sy]; }), n, X, Y, Z), GREEN = 0x79bf48, PALE = 0xdff2b0, BLUE = 0x2f62b5;
  k.push(x, .16, z); p(0xffd98a).lathe([[.001, 0], [.6, 0], [.6, .2], [.001, .2]], n); for (const s of [-1, 1]) { ball(GREEN, s * .19, .27, .09, .2, .4); p(BLUE).cyl([s * .16, .3, 0], [s * .15, .66, 0], .11, .13, 8); }
  ball(GREEN, 0, 1.05, 0, .35, 1.05); ball(PALE, 0, 1.14, .1, .27, .9); p(BLUE).lathe([[.001, .6], [.3, .64], [.375, .8], [.375, .98], [.001, 1]], n); p(BLUE).box(.36, .3, .06, 0, 1.12, .34, flat); for (const s of [-1, 1]) { k.beam([s * .15, 1.24, .35], [s * .2, 1.38, .12], .06, .04, flat); ball(0xffd24a, s * .14, 1.22, .38, .035); }
  p(GREEN).cyl([.28, 1.2, 0], [.58, 1.5, .08], .09, .075, 8).cyl([-.28, 1.16, 0], [-.52, .86, .14], .09, .075, 8); ball(GREEN, .62, 1.56, .09, .12); ball(GREEN, -.55, .8, .16, .12); ball(GREEN, 0, 1.62, .02, .43, .74); ball(PALE, 0, 1.52, .1, .36, .58); for (const s of [-1, 1]) { ball(GREEN, s * .22, 1.92, .12, .16); ball(0xffffff, s * .22, 1.93, .2, .115); ball(0x17261b, s * .21, 1.94, .295, .05, 1.2); ball(0xf7a08a, s * .3, 1.6, .28, .06); }
  k.push(0, 1.55, .42, 0, -.2); p(0x1c4a2a).box(.34, .025, .04, 0, 0, .01, flat); k.pop(); p(0xe2b765).lathe([[.47, 2.02], [.48, 2.04], [.24, 2.1], [.2, 2.26], [.001, 2.3]], n); p(0x2f62b5).lathe([[.245, 2.1], [.235, 2.16]], n); k.pop();
}
/** What is seen through the glass: a counter with its boards, and tables, or shelves and fridges. */
function room(k: Kit, S: Faces, b: Brand, store: boolean, zf: number, plain: Paint, metal: (c?: number) => Kit, fine: number) {
  const back = -D + 3.24, Q = chain(b) ? FRONT[b] : undefined, c = Q ? Q.sign : TONE[b as Own].trim;
  if (Q?.room === 'gadget') {
    for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) { plain(0x15181b).box(2.6, 1.5, .08, x, 2.35, back + .08, flat); plain([0x2f6fb0, 0xd9483b, 0x3f9a6a, 0xe0a62a, 0x7a4d9f][(x + 7.2) / 3.6 | 0], .5).box(2.45, 1.36, .02, x, 2.35, back + .13, flat); if (b === 'domdom') plain(0xe4e6e8).box(.8, 1.75, .7, x - .9, 1.05, back + .5, flat).box(.75, .9, .65, x + .3, .62, back + .5, flat); }
    for (const x of [-7, -3.4, 3.4, 7]) for (const z of [-4, -7]) { plain(0xffffff).box(2.6, .85, .8, x, .6, z, flat); plain(c).box(2.62, .16, .82, x, .95, z, flat); for (let i = 0; i < 6; i++) plain(0x15181b).box(.16, .02, .32, x - 1 + i * .4, 1.045, z, flat); }
  } else if (store) {
    for (let i = 0; i < 4; i++) S.put('fridge', 2.4, 2.6, -8 + i * 2.45, 1.6, back + .03);
    plain(0xffffff).box(5.4, 1.05, .8, 6.2, .7, -5.4, flat); plain(c).box(5.42, .3, .82, 6.2, .9, -5.4, flat); plain(0x2a2d30).box(.4, .34, .3, 5.2, 1.4, -5.4, flat); if (chain(b)) S.put(b, 4.6, 1.15, 6.2, 2.75, back + .04); else S.put('menu', 5, 1.25, 6.2, 2.75, back + .04);
    const C = [0xd8232a, 0xf2b01e, 0x2f8a3c, 0x1f5fae, 0xf47c20, 0x8a4fa0, 0xf3f0e6]; for (let r = 0; r < 3; r++) { const z = -4.6 - r * 2.3; plain(0xe9e9e4).box(9, 1.5, .1, -4.6, .92, z, flat); for (let j = 0; j < 4; j++) { for (const s of [-1, 1]) { plain(0xe9e9e4).box(9, .03, .36, -4.6, .3 + j * .38, z + s * .22, flat); const n = fine < .6 ? 9 : 24; for (let i = 0; i < n; i++) plain(C[(i * 3 + j * 5 + r) % 7]).box(9 / n * .82, .2 + (i * 7 + j) % 3 * .04, .24, -9.1 + (i + .5) * 9 / n, .43 + j * .38, z + s * .22, flat); } } }
  } else {
    plain(c).box(12, 1.1, .9, 0, .72, back + 2.2, flat); plain(0xffffff).box(12.1, .06, 1, 0, 1.3, back + 2.2, flat); for (const x of [-4.2, 0, 4.2]) { plain(0x2a2d30).box(.42, .34, .28, x, 1.5, back + 2.2, flat); S.put(chain(b) ? x ? 'menu' : b : b === 'ga' ? 'menu' : 'menuJ', 4, 1, x, 2.85, back + .06); } if (b === 'ga') { plain(c); for (let i = 0; i < 6; i++) k.box(.4, 3.4, .03, 7.2 + i * .55, 1.9, back + .05, flat); }
    for (const x of [-8.2, -5, 5, 8.2]) for (const z of [-3.6, -6.4]) { plain(0xf3ead8).box(1.3, .05, .75, x, .92, z, { b: .01 }); metal(0x55585b).cyl([x, .17, z], [x, .9, z], .05, .05, 6, false); for (const s of [-1, 1]) { plain(Q?.seat ? Q.seat : b === 'ga' ? 0xe0a52b : s > 0 ? 0xffd98a : 0x2c8f4a).box(.46, .06, .5, x + s * .98, .62, z, flat).box(.06, .55, .5, x + s * 1.2, .9, z, flat); metal(0x55585b).box(.06, .44, .06, x + s * .98, .39, z, flat); } }
    if (zf) plain(0xffffff, .5).lathe([[.18, 0], [.26, -.2], [.24, -.2], [.16, 0]], 12, -5, 3.1, -5).cyl([-5, 3.09, -5], [-5, 3.83, -5], .02, .02, 4, false);
  }
}
/** Solid parts in the frame of the shop: the walls, the glass, posts at the front. */
export function solids(b: Brand): [number, number, number, number][] { return [[0, (-D - 1.6) / 2, W / 2, (D - 1.6) / 2], ...(b === 'ga' ? [[-W / 2 + 3, -1.25, 2.4, .8]] : b === 'ech' ? [[3.4, -.1, .6, .6]] : b === 'trang' ? [[W / 2 - 1.4, .2, .14, .14]] : chain(b) ? [[W / 2 - 1.2, .2, .14, .14], ...(['food', 'cafe'].includes(FRONT[b].room) ? [[-6.4, .6, 1, .4], [6.4, .6, 1, .4]] : [])] : [[-W / 2 + 1.4, .2, .14, .14]]) as [number, number, number, number][]]; }
export const place = (o: { x: number; z: number; rot: number }, b: Brand): Collider[] => { const s = Math.sin(o.rot), c = Math.cos(o.rot); return solids(b).map(([x, z, hx, hz]) => ({ t: 'b', x: o.x + x * c + z * s, z: o.z - x * s + z * c, hx, hz, rot: o.rot })); };
