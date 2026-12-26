/** What tells anybody that this is a ward of a southern town: the ward office with its flag, loudspeakers, house numbers, the name of the hẻm. */
import { BUILDINGS, ITEMS, KERB, bays, type Building, type Zone } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import type { Plants } from '../world/plants.ts';
import { pavement } from './fronts.ts';
import { cloth } from './power.ts';
import { UBND } from './shade.ts';
import type { Look, Signs } from './signs.ts';
import { TUBES } from './tube.ts';

type Set = Record<Zone, { k: Kit; f: Kit; pl: Plants }>;
const flat = { b: 0 }, PI = Math.PI, clean = { weather: 0, vary: 0 } as const, STATE: Look = { bg: '#c1201c', ink: '#ffe04a', sub: '#ffe04a', line: '#ffe04a' }, BLUE: Look = { bg: '#1d4f9a', ink: '#ffffff', line: '#ffffff' };

/** Loudspeakers of the ward, back to back on a pole. */
function speakers(k: Kit, x: number, y: number, z: number, ry: number) {
  const n = k.detail > 0.6 ? 16 : 10; k.push(x, y, z, ry); k.mat(L.metal, 0x8a908d, { metal: 0.4, weather: 2 }).box(0.9, 0.05, 0.05, 0, 0, 0.14, flat).box(0.07, 0.3, 0.06, 0, -0.05, 0.12, flat);
  for (const s of [-1, 1]) { k.push(s * 0.36, 0.04, 0.16, s * 0.62, PI / 2 + 0.1); k.mat(L.plain, 0xb4bbbd, { weather: 1, vary: 0.02 }).lathe([[0.001, -0.16], [0.085, -0.15], [0.085, -0.02], [0.045, 0.02], [0.06, 0.12], [0.1, 0.23], [0.17, 0.33], [0.25, 0.39], [0.262, 0.4], [0.25, 0.405]], n); k.mat(L.plain, 0x7f8789, clean).lathe([[0.25, 0.405], [0.16, 0.32], [0.08, 0.2], [0.07, 0.19]], n); k.mat(L.plain, 0x9aa2a4, clean).lathe([[0.075, 0.18], [0.062, 0.32], [0.03, 0.36], [0.001, 0.365]], 8); k.pop(); }
  k.pop();
}
/** Gate, flag and loudspeakers of the ward office. */
function office({ k, f }: { k: Kit; f: Kit }, sg: Signs) {
  const b = BUILDINGS.find(q => q.id === UBND.id)!, name = 'UBND PHƯỜNG POLLAN', of = 'TRỤ SỞ ỦY BAN NHÂN DÂN', yellow = () => k.mat(L.plaster, 0xf0bd45, { weather: 4, vary: 0 }), white = () => k.mat(L.plaster, 0xf7f2e4, { weather: 4, vary: 0.01 }), H = UBND.half;
  k.push(b.x, 0.02, UBND.gate, PI); f.push(b.x, 0.02, UBND.gate, PI); for (const s of [-1, 1]) { white().box(0.56, 0.3, 0.56, s * H, 0.15, 0, { b: 0.02 }); yellow().box(0.44, 2.75, 0.44, s * H, 1.5, 0, { b: 0.012 }); white().box(0.6, 0.1, 0.6, s * H, 2.9, 0, { b: 0.02 }); }
  yellow().box(H * 2 + 1, 0.8, 0.3, 0, 3.32, 0, { b: 0.015 }); white().box(H * 2 + 1.2, 0.1, 0.46, 0, 3.76, 0, { b: 0.02 }); for (const s of [0, 1]) { k.push(0, 0, 0, s * PI); sg.face(k, H * 2 + 0.4, 0.7, 0, 3.32, 0.156, name, of, STATE); k.pop(); }
  // both leaves of the gate stand open towards the house
  k.mat(L.metal, 0x2f5f8a, { metal: 0.3, weather: 1 }); for (const s of [-1, 1]) { k.push(s * (H - 0.24), 0, -0.1, s * 1.45); for (let i = 0; i <= 10; i++) k.box(0.022, 1.7 + 0.16 * Math.sin((i / 10) * PI), 0.022, -s * (0.05 + i * 0.145), 0.98, 0, flat); for (const y of [0.2, 1.0, 1.72]) k.box(1.5, 0.05, 0.035, -s * 0.78, y, 0, flat); k.pop(); }
  speakers(f, 0, 3.95, -0.1, 0); f.pop(); k.pop();
  // the pole on its steps, and the flag in the wind from the sea
  const [x, z] = UBND.pole; k.push(x, 0, z, PI); f.push(x, 0, z, PI); white().box(1.3, 0.16, 1.3, 0, 0.08, 0, { b: 0.015 }).box(0.8, 0.18, 0.8, 0, 0.24, 0, { b: 0.015 }); f.mat(L.metal, 0xe4e7e6, { metal: 0.7, rough: 0.35, weather: 0 }).cyl([0, 0.3, 0], [0, 8.2, 0], 0.05, 0.03, 9, false); f.mat(L.metal, 0xe9b53a, { metal: 0.5, weather: 0 }).rock(0.07, 0.07, 0.07, 0, 8.25, 0, { det: 1, rough: 0, sq: 0 });
  cloth(f, (u, v) => [0.04 + u * 1.74, 8.06 - v * 1.2 - u * u * 0.16, 0.13 * Math.sin(u * 7.5 + v * 1.4) * u], 1.74, 1.2, [0, 0, 1], 12); f.pop(); k.pop();
  k.push(b.x, 0.02, b.z, PI); sg.face(k, 3.2, 0.33, 0, 3.3, 1.965, name, of, STATE); k.pop();
}
export function viet(Z: Set, sg: Signs, tier: number) {
  office(Z.green, sg); ITEMS.filter(i => i.kind === 'lamp' && i.zone === 'east' && i.z === -94.3).forEach((p, i) => { if (i % 2 === 0) speakers(Z.east.f, p.x, KERB + 4.9, p.z, i ? 0 : -0.5); });
  // blue enamel numbers on the pillars of the shophouses
  let n = 0; for (const b of BUILDINGS) { const U = TUBES[b.id]; if (!U || b.id.startsWith('home')) continue; const { k } = Z[b.zone], P = bays(b); k.push(b.x, KERB, b.z, b.face === 's' ? 0 : PI); U.forEach((_, i) => { const p = P[i === 0 ? 0 : i === U.length - 1 ? P.length - 1 : P.length >> 1], x = Math.max(-b.w / 2 + 0.22, Math.min(b.w / 2 - 0.22, p)); k.mat(L.plain, 0xf2f0e8, clean).box(0.33, 0.2, 0.016, x, 2.12, -0.014, flat); sg.face(k, 0.31, 0.18, x, 2.12, -0.004, `${(b.zone === 'front' ? 3 : 12) + n * 2}`, '', BLUE); n++; }); k.pop(); }
  // Hẻm 48 runs from the square to the sea
  for (const [k, x, z, ry] of [[Z.plaza.k, 4.63, -107.6, 0], [Z.front.k, 8.53, -126.8, PI]] as const) { k.push(x, KERB, z, ry); k.mat(L.plain, 0xf2f0e8, clean).box(0.4, 0.22, 0.016, 0, 2.5, -0.014, flat); sg.face(k, 0.38, 0.2, 0, 2.5, -0.004, 'HẺM 48', '', BLUE); k.pop(); }
  // cơm tấm and tạp hóa set out their things on every device; the rest comes with fronts()
  if (tier < 2) for (const id of ['grill', 'bikes']) { const b = BUILDINGS.find(q => q.id === id)!, u = TUBES[id][1], { f, pl } = Z[b.zone]; f.push(b.x + (u.x0 + u.x1) / 2, KERB, b.z - 2.1); pavement(f, pl, u, u.x1 - u.x0 - 0.3, rng(77)); f.pop(); }
}
