/** The city's own bus, 8.4 m, electric. Metres, nose to -z, origin on the ground between the axles. */
import { Kit, type V3 } from '../world/kit.ts';
import { on, RUBBER, STEEL, Z } from '../vehicles/paint.ts';
import type { Build, Built } from '../vehicles/types.ts';

const FRONT = -2.15, BACK = 2.15, R = 0.44, W = 1.12, A = -4.05, B = 3.95;
/** For the traffic: circles along the body, [z, radius], ends and axle distance. */
export const BUS = { half: 1.2, nose: 4.1, tail: 4.0, base: BACK - FRONT, body: [[-2.95, 1.2], [-1.05, 1.2], [0.85, 1.2], [2.8, 1.2]] as [number, number][] };
function tyre(k: Kit, fine: boolean) { const n = fine ? 24 : 12; k.push(0, 0, 0, 0, 0, -Math.PI / 2); RUBBER(k).lathe([[0.27, -0.13], [R - 0.03, -0.14], [R, -0.1], [R, 0.1], [R - 0.03, 0.14], [0.27, 0.13]], n); STEEL(k, 0.35).lathe([[0.001, 0.06], [0.1, 0.09], [0.12, 0.05], [0.24, 0.05], [0.28, 0.13]], n); k.pop(); }
function make(detail: number): Built {
  const fine = detail > 0.35, K = (s: number) => new Kit(() => 0, detail, s), k = K(1), g = K(2), PAINT = () => on(k, Z.paint, 0xffffff, 0.32, 0.1), TRIM = () => on(k, Z.accent, 0xffffff, 0.35), PL = (c: number, r = 0.5) => on(k, Z.plain, c, r), flat = { b: 0 };
  // floor and skirt, leaving room for the wheels; then roof, posts and the band under the windows
  const parts: [number, number][] = [[A + 0.04, FRONT - 0.56], [FRONT + 0.56, BACK - 0.56], [BACK + 0.56, B - 0.04]]; for (const s of [-1, 1]) { for (const [a, b] of parts) { PAINT().box(0.05, 0.62, b - a, s * W, 0.6, (a + b) / 2, { b: 0.01 }); TRIM().box(0.056, 0.13, b - a, s * W, 0.36, (a + b) / 2, flat); }
    PAINT().box(0.05, 0.24, B - A - 0.1, s * W, 1.02, (A + B) / 2, { b: 0.008 }); PL(0x1a1c1e, 0.7).box(0.3, 0.62, 1.1, s * (W - 0.17), 0.62, FRONT, flat).box(0.3, 0.62, 1.1, s * (W - 0.17), 0.62, BACK, flat); PAINT().box(0.06, 0.4, B - A - 0.1, s * (W - 0.005), 2.5, (A + B) / 2, { b: 0.02 });
    PL(0x17191b, 0.3); for (const z of [-3.05, -1.75, -0.45, 0.85, 2.15, 3.3]) if (!(s > 0 && z === -3.05)) k.box(0.05, 1.2, 0.09, s * W, 1.74, z, flat); }
  PL(0x55585a, 0.8).box(2 * W, 0.08, B - A - 0.1, 0, 0.32, (A + B) / 2, flat); PAINT().box(2 * W - 0.02, 0.14, B - A - 0.04, 0, 2.74, (A + B) / 2, { b: 0.05 }); PL(0xe9ebea).box(1.5, 0.2, 2.2, 0, 2.9, 1.2, { b: 0.04 }); TRIM().box(1.4, 0.14, 1.5, 0, 2.87, -1.7, { b: 0.03 });
  // front: low mask, screen with the line over the windscreen; rear
  PAINT().box(2 * W, 0.72, 0.09, 0, 0.72, A, { b: 0.035 }); PL(0x121416, 0.2).box(2 * W - 0.1, 0.3, 0.06, 0, 2.52, A + 0.03, { b: 0.01 }); PAINT().box(2 * W, 0.16, 0.1, 0, 2.7, A + 0.02, { b: 0.03 }); TRIM().box(2 * W - 0.02, 0.16, 0.1, 0, 0.38, A - 0.005, { b: 0.02 }); PAINT().box(2 * W, 1.05, 0.08, 0, 0.85, B, { b: 0.03 }).box(2 * W, 0.42, 0.08, 0, 2.5, B, { b: 0.03 }); TRIM().box(2 * W - 0.02, 0.16, 0.09, 0, 0.38, B, { b: 0.02 });
  for (const s of [-1, 1]) { on(k, Z.head, 0xffffff, 0.2).box(0.36, 0.13, 0.03, s * 0.86, 0.74, A - 0.045, { b: 0.012 }); on(k, Z.tail, 0xffffff, 0.25).box(0.14, 0.42, 0.03, s * 0.98, 1.05, B + 0.04, { b: 0.01 }); on(k, Z.turn, 0xffffff, 0.25).box(0.1, 0.13, 0.03, s * 1.04, 0.74, A - 0.04, flat); PL(0x17191b).box(0.09, 0.36, 0.2, s * 1.28, 2.1, A - 0.12, { b: 0.02 }); k.cyl([s * 1.1, 2.45, A + 0.05], [s * 1.28, 2.3, A - 0.12], 0.016, 0.016, 6); }
  // the number of the line in dots of light, and doors on the right-hand side
  on(k, Z.plain, 0xffb53a, 0.4); const dot = (x: number, y: number) => k.box(0.034, 0.034, 0.008, x, y, A - 0.004, flat); if (fine) for (const [i, d] of ['11110110110110110', '01001001001001010'].entries()) for (let n = 0; n < 15; n++) if (d[n] === '1') dot(-0.5 + i * 0.34 + (n % 3) * 0.05, 2.62 - Math.floor(n / 3) * 0.05); if (fine) for (let i = 0; i < 9; i++) k.box(0.05, 0.05 + 0.03 * (i % 3), 0.008, 0.12 + i * 0.075, 2.52, A - 0.004, flat);
  for (const z of [-3.12, 0.1]) { PL(0x22262a, 0.35).box(0.05, 2.0, 1.02, W + 0.012, 1.36, z, { b: 0.01 }); on(k, Z.plain, 0xdfe6e6, 0.2).box(0.02, 1.7, 0.03, W + 0.04, 1.4, z, flat); }
  // seats and people as dark shapes behind the glass
  if (fine) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const z = -1.5 + i * 1.05; if (s > 0 && i === 1) continue; PL(0x2f7f78, 0.8).box(0.8, 0.5, 0.08, s * 0.62, 1.12, z, { b: 0.02 }).box(0.8, 0.08, 0.4, s * 0.62, 0.86, z - 0.2, flat); } STEEL(k, 0.3); if (fine) for (const s of [-1, 1]) k.cyl([s * 0.36, 2.3, -2.6], [s * 0.36, 2.3, 3.2], 0.016, 0.016, 6);
  const pane = (p: V3[], n: V3) => { const v = p.map((q, i) => g.v(q[0], q[1], q[2], n[0], n[1], n[2], i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0)); g.quad(v[0], v[1], v[2], v[3]); }; g.mat(Z.plain, 0x1e2a2c, { weather: 0, vary: 0, rough: 0.08 });
  for (const s of [-1, 1]) { const x = s * (W + 0.012), a = s > 0 ? 3.86 : -3.9, b = s > 0 ? -2.55 : 3.86; pane([[x, 1.14, a], [x, 1.14, b], [x, 2.32, b], [x, 2.32, a]], [s, 0, 0]); }
  pane([[W - 0.05, 1.08, A - 0.01], [-W + 0.05, 1.08, A - 0.01], [-W + 0.05, 2.38, A + 0.07], [W - 0.05, 2.38, A + 0.07]], [0, 0, -1]); pane([[-W + 0.08, 1.4, B + 0.03], [W - 0.08, 1.4, B + 0.03], [W - 0.08, 2.28, B + 0.03], [-W + 0.08, 2.28, B + 0.03]], [0, 0, 1]);
  const front = K(3), rear = K(4); tyre(front, fine); tyre(rear, fine); return { body: k, glass: g, wheel: [front, rear] };
}
export const BUS_BUILD: Build = { make, wheels: [[0.94, R, FRONT], [-0.94, R, FRONT], [0.94, R, BACK], [-0.94, R, BACK]], radius: [R, R], ratio: 4, seat: { hip: [-0.62, 0.98, -2.95], hands: [[-0.44, 1.3, -3.42], [-0.8, 1.3, -3.42]], feet: [[-0.5, 0.52, -3.55], [-0.72, 0.52, -3.55]], lean: 0.02, door: [1.6, 0, -3.1] } };
/** Paint of the bus: the city's teal and white. */ export const BUS_PAINT = { body: 0xf1f2ec, accent: 0x0f9a8d };
