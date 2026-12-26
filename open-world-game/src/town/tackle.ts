/** The tackle stall by the pier: a counter under a striped roof, rods in a rack, bait boxes and a net. */
import { KERB, TACKLE } from '../core/town.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { awning } from './house.ts';
import type { Signs } from './signs.ts';

export function tackle(k: Kit, sg: Signs) {
  k.push(TACKLE.x, KERB, TACKLE.z, TACKLE.rot); const flat = { b: 0.008 };
  k.mat(L.wood, 0x9cc3c9, { weather: 1 }); for (let i = 0; i < 12; i++) k.box(0.178, 0.86, 0.03, -0.99 + i * 0.18, 0.47, 0.34, { b: 0.006 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.03, 0.86, 0.17, s * 1.07, 0.47, 0.24 - i * 0.18, { b: 0.006 });
  k.mat(L.wood, 0x7a5236, { weather: 1 }).box(2.34, 0.06, 0.62, 0, 0.93, 0.16, { b: 0.015 });
  k.mat(L.plain, 0x35566f, { weather: 1 }); for (const x of [-1.06, 1.06]) for (const z of [0.36, -0.5]) k.box(0.075, z > 0 ? 2.25 : 2.6, 0.075, x, z > 0 ? 1.125 : 1.3, z, flat); for (const z of [0.36, -0.5]) k.box(2.2, 0.08, 0.06, 0, z > 0 ? 2.22 : 2.56, z, flat);
  awning(k, 2.5, 0, 2.66, -0.62, 1.3, 0.46, 0x2f7fa6); sg.face(k, 1.62, 0.36, 0, 1.82, 0.448, 'ĐỒ CÂU', 'Fishing tackle', { bg: '#35566f', ink: '#fff6df', sub: '#f3cf78', line: '#e4d3ac' });
  k.mat(L.wood, 0x5a2c1e, { weather: 1 }).box(1.72, 0.44, 0.05, 0, 1.82, 0.42, { b: 0.012 }).box(1.9, 0.07, 0.05, 0, 1.25, -0.5, flat);
  // bamboo rods against the rail at the back
  for (let i = 0; i < 7; i++) { const x = -0.8 + i * 0.26; k.mat(L.wood, [0xc9a25a, 0xb98a45, 0xd6b76e][i % 3], { weather: 0 }).beam([x, 0.05, -0.34], [x + 0.05, 2.35, -0.46], 0.026, 0.026, { b: 0 }); k.mat(L.plain, 0x5a2c1e, { weather: 0 }).beam([x, 0.2, -0.345], [x + 0.008, 0.55, -0.365], 0.036, 0.036, { b: 0 }); }
  // bait boxes, floats in a tray
  for (const [x, z, a, c] of [[-0.78, 0.14, 0.15, 0x3f8f5a], [-0.5, 0.2, -0.2, 0xe0b23f], [-0.64, 0.13, 0, 0xc9503a]] as const) { k.push(x, c === 0xc9503a ? 1.12 : 1.02, z, a); k.mat(L.plain, c, { weather: 0 }).box(0.24, 0.1, 0.18, 0, 0, 0, flat); k.mat(L.plain, 0xf4efe0, { weather: 0 }).box(0.25, 0.022, 0.19, 0, 0.056, 0, flat); k.pop(); }
  k.mat(L.plain, 0xf0e8d4, { weather: 0 }).box(0.62, 0.05, 0.36, 0.55, 0.985, 0.16, flat); for (let i = 0; i < 8; i++) k.mat(L.plain, i % 2 ? 0xd9402f : 0xf4f0e6, { weather: 0 }).rock(0.036, 0.036, 0.036, 0.34 + (i % 4) * 0.14, 1.04, 0.08 + (i >> 2) * 0.16, { det: 1, rough: 0, sq: 0 });
  k.pop();
}
