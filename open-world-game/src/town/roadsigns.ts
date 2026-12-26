/** Vietnamese road signs (after QCVN 41:2024). All faces are painted once into one shared picture, so every sign in the world costs next to nothing. */
import * as THREE from 'three';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';

type G = CanvasRenderingContext2D;
type Shape = 'disc' | 'tri' | 'yield' | 'square' | 'tall' | 'wide' | 'town' | 'oct';
interface Face { shape: Shape; vi: string; en: string; paint(g: G): void }
const RED = '#d5291f', BLUE = '#1b74b8', YEL = '#ffd21f', INK = '#141414', WHITE = '#fbfbf7', FONT = '"Be Vietnam Pro", sans-serif';

// ---- the pen: every face is painted on a sheet of 100 by 100, y down
const poly = (g: G, c: string, ...p: number[]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill(); };
const line = (g: G, c: string, w: number, ...p: number[]) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.stroke(); };
const dot = (g: G, c: string, x: number, y: number, r: number) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const rect = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const word = (g: G, c: string, t: string, x: number, y: number, s: number, w = 96, weight = 700) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; do { g.font = `${weight} ${s}px ${FONT}`; s *= .96; } while (g.measureText(t).width > w); g.fillText(t, x, y); };
/** Arrow along the line given, its head at the last point. */
const arrow = (g: G, c: string, w: number, ...p: number[]) => { const n = p.length, x = p[n - 2], y = p[n - 1], a = Math.atan2(y - p[n - 3], x - p[n - 4]), h = w * 1.75, q = [...p]; q[n - 2] -= Math.cos(a) * h * .8; q[n - 1] -= Math.sin(a) * h * .8; g.lineCap = 'butt'; g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); for (let i = 0; i < n; i += 2) g[i ? 'lineTo' : 'moveTo'](q[i], q[i + 1]); g.stroke(); poly(g, c, x, y, x - Math.cos(a - .55) * h * 1.35, y - Math.sin(a - .55) * h * 1.35, x - Math.cos(a + .55) * h * 1.35, y - Math.sin(a + .55) * h * 1.35); };
/** Somebody walking, `s` times 40 high, standing at x, y; d 1 looks right. */
const walker = (g: G, c: string, x: number, y: number, s: number, d = 1) => { g.save(); g.translate(x, y); g.scale(s * d, s); dot(g, c, 1, -36, 4.4); poly(g, c, -4, -30, 5, -30, 4, -15, -4, -15); line(g, c, 4.6, -1, -16, 5, -9, 6, 0); line(g, c, 4.6, -1, -16, -3, -8, -9, -1); line(g, c, 3, 3, -28, 9, -21, 12, -23); line(g, c, 3, -3, -28, -9, -20, -9, -15); g.restore(); };
const bus = (g: G, c: string, hole: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); rect(g, c, -26, -26, 52, 23, 4); for (let i = 0; i < 4; i++) rect(g, hole, -22 + i * 11.5, -22, 9.5, 8.5, 1); dot(g, c, -14, -2, 5.6); dot(g, c, 14, -2, 5.6); dot(g, hole, -14, -2, 2.2); dot(g, hole, 14, -2, 2.2); g.restore(); };
const car = (g: G, c: string, hole: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); poly(g, c, -24, -4, -24, -13, -13, -15, -7, -24, 10, -24, 17, -15, 24, -12, 24, -4); poly(g, hole, -9, -15, -5, -21, 1, -21, 1, -15); poly(g, hole, 4, -15, 4, -21, 9, -21, 13, -15); dot(g, c, -13, -3, 5.4); dot(g, c, 14, -3, 5.4); dot(g, hole, -13, -3, 2); dot(g, hole, 14, -3, 2); g.restore(); };
const truck = (g: G, c: string, hole: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); rect(g, c, -26, -26, 32, 21, 1); poly(g, c, 8, -5, 8, -21, 17, -21, 24, -13, 24, -5); poly(g, hole, 11, -13, 11, -18, 16, -18, 20, -13); for (const w of [-17, 15]) { dot(g, c, w, -3, 5.4); dot(g, hole, w, -3, 2); } g.restore(); };
const motoSign = (g: G, c: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = 3; for (const w of [-15, 15]) { g.beginPath(); g.arc(w, -8, 7, 0, 7); g.stroke(); } poly(g, c, -17, -18, -1, -19, 3, -9, -5, -5, -12, -9); line(g, c, 3.4, 15, -8, 9, -25, 5, -26); line(g, c, 3.4, 2, -9, 11, -17); g.restore(); };
const cycleSign = (g: G, c: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = 2.6; for (const w of [-14, 14]) { g.beginPath(); g.arc(w, -9, 8.4, 0, 7); g.stroke(); } line(g, c, 2.6, -14, -9, -6, -22, 9, -22, 0, -9, -14, -9); line(g, c, 2.6, 14, -9, 8, -26, 12, -28); line(g, c, 2.6, 0, -9, -7, -25); line(g, c, 3.4, -11, -26, -3, -26); g.restore(); };
const buffalo = (g: G, c: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); poly(g, c, -24, -22, -10, -25, 8, -24, 14, -27, 22, -24, 28, -15, 25, -12, 17, -15, 12, -10, -20, -9); for (const w of [-21, -14, 5, 10]) rect(g, c, w, -12, 4, 12); line(g, c, 2.4, 16, -26, 9, -31, 3, -30); line(g, c, 2.4, 20, -25, 22, -32, 18, -36); line(g, c, 2, -24, -20, -28, -10); g.restore(); };

/** A car from the front. */
const carFront = (g: G, c: string, hole: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); poly(g, c, -14, -34, 14, -34, 20, -20, -20, -20); poly(g, hole, -11.5, -31, 11.5, -31, 15.5, -21, -15.5, -21); rect(g, c, -23, -21, 46, 15, 3); for (const e of [-1, 1]) { rect(g, c, e * 17 - 4.5, -9, 9, 9, 1.5); dot(g, hole, e * 16, -14.5, 3); rect(g, c, e * 23.5 - 2.5, -26, 5, 4, 1); } rect(g, hole, -9, -16.5, 18, 1.8); rect(g, hole, -9, -13, 18, 1.8); g.restore(); };
/** Somebody on a motorbike, going right. */
const rider = (g: G, c: string, hole: string, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); for (const w of [-17, 17]) { dot(g, c, w, -8, 8.6); dot(g, hole, w, -8, 4.6); dot(g, c, w, -8, 1.8); } poly(g, c, -24, -20, -6, -20, 2, -23, 11, -22, 15, -15, 6, -6, -7, -5, -13, -13); line(g, c, 3, 17, -8, 9, -26, 5, -27); dot(g, c, -1, -41, 5); poly(g, c, -12, -18, -8, -35, 1, -36, 3, -31, -2, -18); line(g, c, 3.4, 0, -32, 5, -26, 9, -27); line(g, c, 4.4, -8, -19, 3, -17, -1, -7); g.restore(); };
/** Blue sign with a white field and, under it, what it is called. Three wide, four high. */
const service = (vi: string, en: string, cap: string[], pic: (g: G) => void): Face => ({ shape: 'tall', vi, en, paint: g => { g.scale(100 / 75, 1); rect(g, WHITE, 0, 0, 75, 100); rect(g, BLUE, 1.6, 1.6, 71.8, 96.8, 3); rect(g, WHITE, 8, 7, 59, 62, 1); pic(g); cap.forEach((t, i) => word(g, WHITE, t, 37.5, cap.length > 1 ? 79 + i * 12 : 83.5, cap.length > 1 ? 11.5 : 16, 66, 700)); } });
/** Roofs over a town and its name, 120 by 100 cm. */
const town = (name: string, end: boolean): Face => ({ shape: 'town', vi: end ? 'Hết khu đông dân cư' : 'Bắt đầu khu đông dân cư', en: end ? 'Built-up area ends' : 'Built-up area begins', paint: g => { g.scale(100 / 120, 1); rect(g, WHITE, 0, 0, 120, 100); rect(g, BLUE, 2, 2, 116, 96, 4);
  for (const [x, y, w] of [[14, 40, 11], [26, 28, 10], [37, 36, 9], [47, 16, 11], [59, 30, 9], [69, 12, 9], [79, 26, 12], [92, 38, 14]]) poly(g, WHITE, x, 56, x, y, x + w / 2, y - (w === 11 || w === 9 ? 6 : 0), x + w, y, x + w, 56); rect(g, WHITE, 11, 52, 98, 5); if (end) line(g, RED, 6, 12, 60, 108, 9); word(g, WHITE, name, 60, 79, 31, 108, 800); } });
const forbid = (vi: string, en: string, pic: (g: G) => void, o: { bg?: string; bar?: boolean; ring?: number } = {}): Face => ({ shape: 'disc', vi, en, paint: g => { rect(g, RED, 0, 0, 100, 100); dot(g, o.bg ?? WHITE, 50, 50, 50 - (o.ring ?? 14.3)); pic(g); if (o.bar) line(g, RED, 7.4, 21, 21, 79, 79); } });
const warn = (vi: string, en: string, pic: (g: G) => void): Face => ({ shape: 'tri', vi, en, paint: g => { rect(g, RED, 0, 0, 100, 100); g.save(); g.translate(50, TRI); g.scale(.77, .77); g.translate(-50, -TRI); poly(g, YEL, 50, -3, 100, 89.6, 0, 89.6); g.restore(); pic(g); } });
const order = (vi: string, en: string, pic: (g: G) => void): Face => ({ shape: 'disc', vi, en, paint: g => { rect(g, WHITE, 0, 0, 100, 100); dot(g, BLUE, 50, 50, 47.4); pic(g); } });
const info = (vi: string, en: string, pic: (g: G) => void, shape: Shape = 'square'): Face => ({ shape, vi, en, paint: g => { rect(g, WHITE, 0, 0, 100, 100); rect(g, BLUE, 2.6, 2.6, 94.8, 94.8, 4); pic(g); } });
/** Middle of the triangle on the sheet. */
const TRI = 58.7;
const speed = (n: number) => forbid(`Tốc độ tối đa ${n} km/h`, `Speed limit ${n} km/h`, g => word(g, INK, String(n), 50, 53, 50, 66, 800));

/** Places whose name stands on the signs where the built-up area begins and ends. */
export const TOWNS = { tt: 'TT. POLLAN', tp: 'TP. POLLAN', old: 'CHỢ CŨ', north: 'KHU BẮC', west: 'KHU TÂY' } as const;
export const FACES = {
  'P.102': { shape: 'disc', vi: 'Cấm đi ngược chiều', en: 'No entry', paint: g => { rect(g, WHITE, 0, 0, 100, 100); dot(g, RED, 50, 50, 48); rect(g, WHITE, 16, 41, 68, 18); } },
  'P.103a': forbid('Cấm xe hơi', 'No cars', g => carFront(g, INK, WHITE, 50, 69, 1.05), { bar: true }),
  'P.104': forbid('Cấm xe máy', 'No motorbikes', g => rider(g, INK, WHITE, 50, 71, 1), { bar: true }),
  'P.106a': forbid('Cấm xe tải', 'No trucks', g => { g.translate(100, 0); g.scale(-1, 1); truck(g, INK, WHITE, 50, 64, 1.08); g.translate(100, 0); g.scale(-1, 1); }, { bar: true }),
  'P.123a': forbid('Cấm rẽ trái', 'No left turn', g => arrow(g, INK, 9, 63, 76, 63, 44, 26, 44), { bar: true }),
  'P.123b': forbid('Cấm rẽ phải', 'No right turn', g => arrow(g, INK, 9, 37, 76, 37, 44, 74, 44), { bar: true }),
  'P.124a': forbid('Cấm quay đầu xe', 'No U-turn', g => { g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(65, 77); g.lineTo(65, 42); g.arc(50, 42, 15, 0, Math.PI, true); g.lineTo(35, 56); g.stroke(); poly(g, INK, 35, 75, 23, 55, 47, 55); }, { bar: true }),
  'P.127-30': speed(30), 'P.127-40': speed(40), 'P.127-50': speed(50), 'P.127-60': speed(60), 'P.127-80': speed(80),
  'P.130': forbid('Cấm dừng xe và đỗ xe', 'No stopping or parking', g => { line(g, RED, 7.4, 21, 21, 79, 79); line(g, RED, 7.4, 79, 21, 21, 79); }, { bg: BLUE }),
  'P.131a': forbid('Cấm đỗ xe', 'No parking', () => undefined, { bg: BLUE, bar: true }),
  'W.201a': warn('Chỗ ngoặt nguy hiểm bên trái', 'Bend to the left', g => arrow(g, INK, 7.5, 57, 79, 57, 63, 43, 42)),
  'W.201b': warn('Chỗ ngoặt nguy hiểm bên phải', 'Bend to the right', g => arrow(g, INK, 7.5, 43, 79, 43, 63, 57, 42)),
  'W.202a': warn('Nhiều chỗ ngoặt liên tiếp', 'Several bends', g => arrow(g, INK, 7, 54, 80, 54, 71, 44, 63, 55, 53, 49, 37)),
  'W.206': warn('Giao nhau chạy theo vòng xuyến', 'Roundabout ahead', g => { for (let i = 0; i < 3; i++) { const a = i * 2.0944 - 1.2; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(50, 62, 14, a, a + 1.35); g.stroke(); const e = a + 1.75, x = 50 + Math.cos(e) * 14, y = 62 + Math.sin(e) * 14, b = e - .25 + Math.PI / 2; poly(g, INK, x + Math.cos(b) * 5, y + Math.sin(b) * 5, x - Math.cos(b) * 5 + Math.cos(e) * 7, y - Math.sin(b) * 5 + Math.sin(e) * 7, x - Math.cos(b) * 5 - Math.cos(e) * 7, y - Math.sin(b) * 5 - Math.sin(e) * 7); } }),
  'W.207a': warn('Giao nhau với đường không ưu tiên', 'Junction with a minor road', g => { arrow(g, INK, 11, 50, 81, 50, 34); rect(g, INK, 31, 59, 38, 5); }),
  'W.208': { shape: 'yield', vi: 'Giao nhau với đường ưu tiên', en: 'Give way', paint: g => { rect(g, RED, 0, 0, 100, 100); poly(g, WHITE, 18, 24, 82, 24, 50, 83); } },
  'W.209': warn('Giao nhau có tín hiệu đèn', 'Traffic lights ahead', g => { rect(g, INK, 39, 35, 22, 46, 5); dot(g, '#e5261f', 50, 43.5, 5.6); dot(g, '#ffd21f', 50, 58, 5.6); dot(g, '#1fa653', 50, 72.5, 5.6); }),
  'W.210': warn('Giao nhau với đường sắt có rào chắn', 'Railway with a barrier', g => { for (let i = 0; i < 5; i++) rect(g, INK, 27.5 + i * 10, 53, 5, 27); rect(g, INK, 25, 58, 50, 4.5); rect(g, INK, 25, 70, 50, 4.5); }),
  'W.219': warn('Dốc xuống nguy hiểm', 'Steep slope down', g => { poly(g, INK, 25, 80, 25, 62, 74, 80); word(g, INK, '10%', 57, 58, 15, 30, 800); }),
  'W.221b': warn('Đường có gồ giảm tốc', 'Speed hump', g => { g.fillStyle = INK; g.beginPath(); g.moveTo(24, 78); g.lineTo(34, 78); g.quadraticCurveTo(50, 50, 66, 78); g.lineTo(76, 78); g.lineTo(76, 82); g.lineTo(24, 82); g.fill(); }),
  'W.224': warn('Đường người đi bộ cắt ngang', 'Pedestrian crossing ahead', g => { walker(g, INK, 50, 74, .95, -1); for (let i = 0; i < 5; i++) rect(g, INK, 26 + i * 10.4, 77, 6.4, 5); }),
  'W.225': warn('Trẻ em', 'Children', g => { walker(g, INK, 41, 82, 1.0, -1); walker(g, INK, 61, 82, .82, -1); line(g, INK, 3, 49, 58, 54, 60); }),
  'W.227': warn('Công trường', 'Road works', g => { dot(g, INK, 46, 44, 4.6); line(g, INK, 7.5, 45, 53, 38, 65); line(g, INK, 5, 39, 66, 45, 73, 42, 81); line(g, INK, 5, 37, 66, 31, 81); line(g, INK, 3.2, 45, 54, 55, 62, 60, 60); line(g, INK, 2.8, 49, 52, 67, 77); poly(g, INK, 59, 82, 68, 69, 79, 82); }),
  'W.230': warn('Gia súc', 'Cattle', g => buffalo(g, INK, 49, 81, .92)),
  'W.233': warn('Nguy hiểm khác', 'Danger', g => { poly(g, INK, 44, 32, 56, 32, 53.5, 64, 46.5, 64); dot(g, INK, 50, 74, 5.2); }),
  'W.245a': warn('Đi chậm', 'Slow down', g => { word(g, INK, 'ĐI', 50, 49, 20, 40, 800); word(g, INK, 'CHẬM', 50, 71, 21, 56, 800); }),
  'P.122': { shape: 'oct', vi: 'Dừng lại', en: 'Stop', paint: g => { rect(g, WHITE, 0, 0, 100, 100); g.save(); g.translate(50, 50); g.scale(.94, .94); poly(g, RED, ...Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [Math.cos(a) * 54.1, Math.sin(a) * 54.1]; }).flat()); g.restore(); word(g, WHITE, 'STOP', 50, 52, 36, 80, 800); } },
  'R.301a': order('Hướng đi thẳng phải theo', 'Straight ahead only', g => arrow(g, WHITE, 14, 50, 84, 50, 15)),
  'R.302a': order('Hướng phải đi vòng chướng ngại vật', 'Keep right', g => arrow(g, WHITE, 13, 27, 27, 75, 75)),
  'R.303': order('Nơi giao nhau chạy theo vòng xuyến', 'Roundabout', g => { for (let i = 0; i < 3; i++) { const a = i * 2.0944 - 1.3; g.strokeStyle = WHITE; g.lineWidth = 8.5; g.beginPath(); g.arc(50, 50, 26, a, a + 1.3); g.stroke(); const e = a + 1.32; poly(g, WHITE, 50 + Math.cos(e) * 37, 50 + Math.sin(e) * 37, 50 + Math.cos(e) * 14, 50 + Math.sin(e) * 14, 50 + Math.cos(e + .62) * 27, 50 + Math.sin(e + .62) * 27); } }),
  'R.304': order('Đường dành cho xe thô sơ', 'Cycles', g => cycleSign(g, WHITE, 50, 67, 1.45)),
  'R.305': order('Đường dành cho người đi bộ', 'Footpath', g => walker(g, WHITE, 50, 82, 1.6)),
  ...Object.fromEntries(Object.entries(TOWNS).flatMap(([k, n]) => [[`R.420 ${k}`, town(n, false)], [`R.421 ${k}`, town(n, true)]])),
  'I.407a': info('Đường một chiều', 'One-way street', g => arrow(g, WHITE, 15, 50, 88, 50, 12)),
  'I.408': info('Nơi đỗ xe', 'Parking', g => { word(g, WHITE, 'P', 50, 40, 68, 90, 800); word(g, WHITE, 'NƠI ĐỖ XE', 50, 83, 18, 88, 700); }),
  'I.409': info('Chỗ quay xe', 'U-turn allowed', g => { g.strokeStyle = WHITE; g.lineWidth = 11; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(74, 68); g.lineTo(74, 20); g.lineTo(34, 20); g.lineTo(34, 42); g.stroke(); poly(g, WHITE, 34, 66, 18, 40, 50, 40); word(g, WHITE, 'CHỖ QUAY XE', 50, 83, 16, 88, 700); }),
  'I.423b': info('Đường người đi bộ sang ngang', 'Pedestrian crossing', g => { poly(g, WHITE, 50, 9, 93, 86, 7, 86); walker(g, INK, 51, 78, 1.12, -1); for (let i = 0; i < 5; i++) rect(g, INK, 24 + i * 11.4, 79, 7, 4.5); }),
  'I.425': info('Bệnh viện', 'Hospital', g => { rect(g, '#e5261f', 69.5, 9, 8, 26); rect(g, '#e5261f', 60.5, 18, 26, 8); poly(g, WHITE, 14, 40, 32, 34, 34, 46, 16, 54); poly(g, WHITE, 15, 53, 36, 44, 88, 56, 88, 68, 62, 80, 15, 64); line(g, BLUE, 2, 17, 57, 61, 70, 87, 58); line(g, BLUE, 2, 61, 70, 61, 79); poly(g, BLUE, 20, 52, 33, 47, 43, 49.5, 29, 55); for (const [x, y] of [[17, 62], [62, 78], [85, 66]]) line(g, WHITE, 4, x, y, x, y + 14); }),
  'I.428': service('Trạm xăng dầu', 'Petrol station', ['TRẠM', 'XĂNG DẦU'], g => { rect(g, INK, 22, 17, 26, 46, 3); rect(g, '#f3e9b4', 24.5, 26, 21, 34, 1); rect(g, WHITE, 26, 20, 18, 9, 1); rect(g, INK, 18, 60, 34, 5); line(g, INK, 3.4, 47, 38, 54, 38, 54, 54, 60, 54, 60, 28, 54, 20); word(g, RED, 'XĂNG', 35, 43, 7.5, 18, 800); }),
  'I.434a': service('Bến xe buýt', 'Bus stop', ['BẾN XE BUÝT'], g => bus(g, INK, WHITE, 37.5, 54, 1.02)),
  'I.443': info('Chợ', 'Market', g => { poly(g, '#ffe11a', 50, 13, 80, 62, 20, 62); word(g, WHITE, 'CHỢ', 50, 82, 24, 88, 800); }),
  'I.436': service('Trạm cảnh sát giao thông', 'Traffic police post', ['TRẠM CẢNH SÁT', 'GIAO THÔNG'], g => word(g, INK, 'CSGT', 37.5, 39, 27, 55, 800)),
  'I.431': service('Cửa hàng ăn uống', 'Food and drinks', ['CỬA HÀNG', 'ĂN UỐNG'], g => { g.fillStyle = INK; g.beginPath(); g.moveTo(17, 42); g.lineTo(51, 42); g.quadraticCurveTo(49, 60, 34, 60); g.quadraticCurveTo(19, 60, 17, 42); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); g.arc(52, 48, 5.5, -1.6, 1.7); g.stroke(); rect(g, INK, 14, 61.5, 41, 3.2, 1); for (const x of [26, 34, 42]) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, 37); g.bezierCurveTo(x - 6, 31, x + 6, 26, x, 19); g.stroke(); } }),
} satisfies Record<string, Face> as Record<string, Face>;
/** Plates that name what a sign is for hang under it. */
export const PLATES = { school: ['TRƯỜNG HỌC'], market: ['CHỢ'], slow: ['ĐI CHẬM'], cameras: ['CAMERA', 'GIÁM SÁT'], len200: ['200 m'], humps: ['GỒ GIẢM TỐC'], bikes: ['XE MÁY'], blind: ['ĐOẠN ĐƯỜNG', 'HAY SẠT LỞ'], beach: ['BIỂN'], buffalo: ['TRÂU BÒ', 'QUA ĐƯỜNG'], thanks: ['CẢM ƠN BẠN', 'LÁI XE AN TOÀN'], km: [''] } as const;
export type Plate = Exclude<keyof typeof PLATES, 'km'>;
export type Code = keyof typeof FACES & string;

const NAMES = Object.keys(FACES), SLATES = Object.keys(PLATES).filter(p => p !== 'km') as Plate[], COLS = 8, ROWS = Math.ceil((NAMES.length + SLATES.length / 3 + 1) / COLS);
type Box = [number, number, number, number];
/** Where a face lies in the picture: u, v of its upper left corner and its size, in cells. */
const cell = (i: number): Box => [i % COLS, Math.floor(i / COLS), 1, 1], faceBox = (c: string) => cell(NAMES.indexOf(c)), slateBox = (p: Plate): Box => { const i = SLATES.indexOf(p), b = cell(NAMES.length + Math.floor(i / 3)); return [b[0], b[1] + (i % 3) / 3, 1, 1 / 3]; };

/** The one picture. `px` is the size of one sign in it. */
export async function paintSigns(px: number, aniso = 4): Promise<THREE.CanvasTexture> {
  await document.fonts.load(`700 40px ${FONT}`, 'Trường Chậm 50').catch(() => {}); const c = document.createElement('canvas'); c.width = COLS * px; c.height = ROWS * px; const g = c.getContext('2d')!;
  const at = (b: Box, f: () => void) => { g.save(); g.beginPath(); g.rect(b[0] * px, b[1] * px, b[2] * px, b[3] * px); g.clip(); g.translate(b[0] * px, b[1] * px); g.scale(px / 100, px / 100); f(); g.restore(); };
  for (const n of NAMES) at(faceBox(n), () => FACES[n].paint(g));
  for (const p of SLATES) at(slateBox(p), () => { const t = PLATES[p]; rect(g, INK, 0, 0, 100, 33.4); rect(g, WHITE, 1.6, 1.6, 96.8, 30.2, 2); if (t.length === 1) word(g, INK, t[0], 50, 17.5, 23, 93, 800); else t.forEach((s, i) => word(g, INK, s!, 50, 9.9 + i * 14.6, 14.2, 94, 800)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

/** Corners of a shape around 0, y up, `r` being half its height; and where each lies on the sheet. */
function outline(s: Shape, r: number, n = 24): { p: [number, number][]; uv: (x: number, y: number) => [number, number] } {
  const box = (w: number, h: number): [number, number][] => { const c = Math.min(w, h) * .1, o: [number, number][] = []; for (const [x, y, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (const t of [0, .5, 1]) { const b = (a + t) * Math.PI / 2; o.push([x * (w - c) + Math.cos(b) * c, y * (h - c) + Math.sin(b) * c]); } return o; };
  if (s === 'disc' || s === 'oct') { const m = s === 'oct' ? 8 : n, k = s === 'oct' ? 1.0824 : 1; return { p: Array.from({ length: m }, (_, i) => { const a = (i + (s === 'oct' ? .5 : 0)) / m * Math.PI * 2; return [Math.cos(a) * r * k, Math.sin(a) * r * k]; }), uv: (x, y) => [.5 + x / r / 2, .5 - y / r / 2] }; }
  if (s === 'tri' || s === 'yield') { // equal sides with round corners, one unit of the sheet is 1.15 r / 50
    const u = s === 'tri' ? 1 : -1, k = r * 1.16 / 50, o: [number, number][] = [], c = 3.4; for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * 2.0944, x = Math.cos(a) * 51, y = Math.sin(a) * 51; for (const t of [-1, 0, 1]) o.push([(x + Math.cos(a + t * 1.047) * c) * k * u, (y + Math.sin(a + t * 1.047) * c) * k * u]); } const m = u > 0 ? TRI : 100 - TRI;
    return { p: o, uv: (x, y) => [.5 + x / k / 110, (m - y / k * (100 / 110)) / 100] };
  }
  const w = s === 'wide' ? r * 1.5 : s === 'town' ? r * 1.2 : s === 'tall' ? r * .75 : r; return { p: box(w, r), uv: (x, y) => [.5 + x / w / 2, .5 - y / r / 2] };
}

export interface SignPlace { x: number; y: number; z: number; /** its front looks along (sin, cos) of this */ ry: number; code: string; /** second sign below the first */ below?: string; plate?: Plate; /** bigger on main roads */ big?: boolean }
/** Posts and steel go into `k`; the painted fronts into `f`. */
export class SignFaces {
  private pos: number[] = []; private nor: number[] = []; private uv: number[] = []; private idx: number[] = [];
  private put(k: Kit, pts: [number, number][], y: number, z: number, uv: (x: number, y: number) => [number, number], b: Box) {
    const v = new THREE.Vector3(), n = new THREE.Vector3(0, 0, 1).transformDirection(k.m), i0 = this.pos.length / 3, e = .004; for (const [x, q] of pts) { v.set(x, y + q, z).applyMatrix4(k.m); const [s, t] = uv(x, q), c = (a: number) => Math.min(1 - e, Math.max(e, a)); this.pos.push(v.x, v.y, v.z); this.nor.push(n.x, n.y, n.z); this.uv.push((b[0] + c(s) * b[2]) / COLS, 1 - (b[1] + c(t) * b[3]) / ROWS); }
    for (let i = 1; i + 1 < pts.length; i++) this.idx.push(i0, i0 + i, i0 + i + 1);
  }
  /** One post with its signs. `fine` false: for far away. */
  add(k: Kit, s: Omit<SignPlace, 'x' | 'y' | 'z' | 'ry'>, fine = true) {
    const R = s.big ? .55 : .42, heads = [s.code, ...(s.below ? [s.below] : [])]; let y = (s.big ? 2.1 : 2.0) + (s.plate ? .4 : 0) + heads.length * R * 2.12; const top = y;
    const tall = top - R * 1.06 + Math.max(...outline(FACES[s.code]?.shape ?? 'disc', R, 14).p.map(q => q[1])) + (FACES[s.code]?.shape === 'yield' ? -.03 : .02); if (fine) k.mat(L.stone, 0xa9a498, { weather: 4 }).cyl([0, -.1, -.06], [0, .06, -.06], .15, .14, 10); // post painted white and red in bands, as the rule asks
    const n = fine ? Math.round(tall / .3) : 1; for (let i = 0; i < n; i++) k.mat(L.plain, fine ? (i % 2 ? 0xc9302a : 0xf1efe8) : 0xd9a29c, { weather: 0, rough: .5, vary: 0 }).cyl([0, i * tall / n, -.06], [0, (i + 1) * tall / n, -.06], .04, .04, fine ? 9 : 4, i === n - 1);
    for (const c of heads) { const f = FACES[c]; if (!f) throw new Error('no such road sign: ' + c); y -= R * 1.06; const o = outline(f.shape, R, fine ? 40 : 14); this.back(k, o.p, y, fine); this.put(k, o.p, y, .004, o.uv, faceBox(c)); y -= R * 1.06; }
    if (s.plate) { const o = outline('wide', .17), w = .52, p = o.p.map(([x, q]): [number, number] => [x * w / (.17 * 1.5), q]); y -= .19; this.back(k, p, y, fine); this.put(k, p, y, .004, (x, q) => [.5 + x / w / 2, .5 - q / .34], slateBox(s.plate)); }
  }
  /** Grey steel back with a turned edge, and two bands holding it to the post. */
  private back(k: Kit, p: [number, number][], y: number, fine: boolean) {
    k.mat(L.metal, 0xb4b8ba, { metal: .55, rough: .5, weather: 0, vary: 0 }); const b = p.map(q => k.v(q[0], y + q[1], -.012, 0, 0, -1, q[0], q[1])); for (let i = 1; i + 1 < b.length; i++) k.tri(b[0], b[i + 1], b[i]); if (!fine) return;
    for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = (c[1] - a[1]) / l, ny = -(c[0] - a[0]) / l, q = [k.v(a[0], y + a[1], .004, nx, ny, 0, 0, 0), k.v(a[0], y + a[1], -.012, nx, ny, 0, 0, 0), k.v(c[0], y + c[1], -.012, nx, ny, 0, 0, 0), k.v(c[0], y + c[1], .004, nx, ny, 0, 0, 0)]; k.quad(q[0], q[1], q[2], q[3]); }
    const h = Math.max(...p.map(q => q[1])); for (const e of [-.45, .45]) k.box(.16, .035, .1, 0, y + e * h, -.058, { b: 0 });
  }
  get count() { return this.idx.length / 3; }
  build(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); return g; }
}
/** Reflecting sheet: bright by day, and it gives back the light of head lamps at dusk. */
export const signMaterial = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: .45, metalness: 0, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .1 });
