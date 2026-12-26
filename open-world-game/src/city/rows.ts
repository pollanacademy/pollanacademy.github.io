/**
 * The row houses of Pollan City. A house is put together from a ground floor (what is sold there), the floors above it and a
 * board with a name, each from a small library, so a street does not repeat itself; `assign` sees to it that no trade and no
 * name comes back within a block. Shapes of the houses themselves: town/tube.ts.
 */
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import type { Building } from '../core/town.ts';
import { distantTube } from '../town/distant.ts';
import type { Out } from '../town/house.ts';
import { LEAN, tubes, unitOf, type Unit } from '../town/tube.ts';
import { L } from '../world/bake.ts';
import { Kit } from '../world/kit.ts';
import { FIRMS, WARES, type Firm } from './firms.ts';
import { door, inside } from './front.ts';
import type { Brush, Model, Spot } from './library.ts';

export interface House { x: number; y?: number; z: number; rot: number; w: number; seed: number; /** every step of detail comes at this part of its distance */ near?: number }
/** `firm` -1: a family lives on the ground floor too. */
export interface Row { firm: number; name: number; up: number; home: number; /** one or two floors, in the quarters round the city */ low?: boolean }
const W = 4, D = 12, H0 = 3.6, H1 = 3.2, CUT = 3.465, BACK = -D + .005, flat = { b: 0 }, WHITE = 0xf3f1ea, HOMES = 3;
const PAINT: [number, number][] = [[0xa8d2c2, WHITE], [0xecd48e, 0xf6eed8], [0x9cc3dc, WHITE], [0xf1efe6, 0x4f7f8f], [0xeeb39c, WHITE], [0xcfe0b0, WHITE], [0xd9d4c8, 0x8a5a44], [0xe3c3d0, WHITE], [0xf4e7bd, 0xb98a5a], [0xb9cfe6, 0xf6eed8], [0x8fb7a4, 0xf4efe2], [0xe0a884, 0xf6eed8], [0xf6f3ea, 0x3f4a50], [0xc9b8d6, WHITE]], FLOORS = [3, 4, 3, 5, 4, 3, 5, 4, 3, 5, 4, 3, 4, 5];
/** Upper parts and, on phones, how alike the ground floors are: shops of the same kind of room share one there. */
export const UPS = [6, 10, 14], floorsOf = (up: number) => FLOORS[up];
/** Low houses of the older quarters: floors, wall, trim. */
const LOWS: [number, number, number][] = [[2, 0xe9d9a6, WHITE], [1, 0xb7d3cf, 0xf6eed8], [2, 0xd8b7a0, WHITE], [2, 0x9fbfa8, 0xf4efe2], [1, 0xf0e6cf, 0x9a6a4a], [2, 0xb5c8dc, WHITE], [2, 0xe6c3a4, 0x7a5a48]], LOWN = [3, 5, 7];
const unit = (seed: number, o: Partial<Unit>): Unit => ({ ...unitOf(seed * 7 + 2, W), sign: undefined, straight: true, ...o });
const plot = (seed: number): Building => ({ id: '#straight', x: 0, z: 0, face: 's', w: W, d: D, floors: 3, style: 'arcade', trade: 'home', wall: 0, trim: 0, wood: 0, zone: 'green', seed });
function raise(b: Brush, u: Unit, seed: number) { if (b.lod === 2) { distantTube(b.k, u, D); return; } b.k.far = b.lod === 1; const f = new Kit(() => 0, b.k.detail, seed + 2); f.lean = true; f.far = b.k.far; tubes({ k: b.k, f, gl: b.gl, pl: b.pl, sg: b.sg } as Out, plot(seed), [u], rng(seed * 101 + 9)); b.k.join(f); b.k.far = false; } // two kits: tubes() moves both of them
/** The freezers of a mini market are made for wider houses: what would stand next door goes. */
const low = (y0: number, _y1: number, z1: number, x1: number) => y0 < CUT && z1 > BACK && x1 < 2.06, high = (y0: number, y1: number, z1: number) => y0 >= CUT || y1 > 3.7 || z1 <= BACK;

/** Corner posts from the pavement to the boards: they close the joint to the next house. */
function posts(b: Brush, color: number) { if (b.lod === 2) return; b.k.mat(L.stone, color, { weather: 3, vary: .02 }); for (const s of [-1, 1]) b.k.box(.22, 3.44, .4, s * (W / 2 - .112), 1.72, -.17, flat).box(.225, .5, .44, s * (W / 2 - .114), .25, -.17, flat); }
/** On phones firms with the same kind of room share it, and only what stands in it is their own. */
const roomId = (firm: number) => { const like = (f: Firm) => `${f.room === 'flowers' ? 'pottery' : f.room} ${f.glass}`; return FIRMS.findIndex(f => like(f) === like(FIRMS[firm])); };
const room = (n: number, f: Firm): Model['draw'] => b => raise(b, unit(n, { floors: 1, trade: f.room === 'flowers' && (b.lod || b.k.detail < .6) ? 'pottery' : f.room, glass: f.glass, up: '', roof: 'tank' }), n);
const ground = (n: number, f: Firm): Model['draw'] => b => { if (b.tier) room(n, f)(b); posts(b, [0xd8d2c4, 0xb9b0a0, 0xe6dfcf, 0x9a958c, 0xc9a98c][n % 5]); if (b.lod < 2) { inside(b, f, n); door(b, f, n); } };
/** Home below: a door of glass and steel, plants, a bench for the evening. */
const home = (n: number): Model['draw'] => b => { raise(b, unit(n + 60, { floors: 1, trade: 'home', glass: true, up: '', roof: 'tank' }), n + 60); posts(b, [0xe6dfcf, 0xb9b0a0, 0xd8c4a8][n]); if (b.lod < 2) door(b, { ...FIRMS[0], goods: 'pots' }, n + 40, false); };
const upper = (n: number): Model['draw'] => b => { const floors = FLOORS[n], u = unit(n + 11, { floors, wall: PAINT[n][0], trim: PAINT[n][1], roof: (['tank', 'tin', 'room'] as const)[n % 3] }); u.up = Array.from({ length: floors - 1 }, (_, i) => 'bblwbwl'[(n * 3 + i * 2) % 7]).join(''); raise(b, u, n + 11); };
const lower = (n: number): Model['draw'] => b => { const [floors, wall, trim] = LOWS[n], u = unit(n + 31, { floors, wall, trim, roof: n % 3 === 1 ? 'tank' : 'tin' }); u.up = floors > 1 ? 'lbw'[n % 3] : ''; raise(b, u, n + 31); };
/** The printed board across the front with its lamps, a little higher, lower or further out from house to house. */
const board = (f: Firm, i: number, n: number): Model['draw'] => ({ k, sg, lod }) => {
  const [up, out, h] = [[0, 0, .98], [.16, .1, .88], [-.04, .03, .94], [.1, 0, 1.04], [.2, .05, .9]][(n * 2 + i) % 5], y = H0 + .24 + up; k.push(0, 0, out + LEAN); if (lod < 2) k.mat(L.plain, 0xdfe2e0, { weather: 1, vary: 0 }).box(W - .06, h + .05, .16, 0, y, .27, flat); sg.face(k, W - .12, h, 0, y, .354, f.names[i], f.sub, f.own?.[i] ?? f.look);
  if (!lod) for (let j = -1; j < 2; j++) { const x = j * W * .32, t = y + h / 2; k.mat(L.metal, 0x3a3f42, { weather: 1 }).beam([x, t, .3], [x, t + .16, .72], .018, .018, flat); k.box(.16, .06, .1, x, t + .15, .74, flat); } k.pop();
};
const lowId = (tier: number, firm: number) => tier === 2 ? firm : FIRMS.findIndex(f => f.room === FIRMS[firm].room && f.goods === FIRMS[firm].goods && (f.id === 'gạo') === (FIRMS[firm].id === 'gạo') && (f.goods === 'cart' ? f.id === FIRMS[firm].id : WARES[f.id] === WARES[FIRMS[firm].id]));
export function models(tier: number): Record<string, Model> {
  const reach: Model['reach'] = [[23, 88], [28, 112], [30, 120]][tier] as [number, number], o: Record<string, Model> = {};
  FIRMS.forEach((f, n) => { if (!tier && roomId(n) === n) o[`room ${n}`] = { draw: room(n, f), reach, keep: low }; if (lowId(tier, n) === n) o[`low ${n}`] = { draw: ground(n, f), reach, keep: low }; for (const i of [0, 1] as const) o[`name ${n} ${i}`] = { draw: board(f, i, n), reach, boards: true }; });
  for (let n = 0; n < HOMES; n++) o[`home ${n}`] = { draw: home(n), reach, keep: low }; for (let n = 0; n < UPS[tier]; n++) o[`up ${n}`] = { draw: upper(n), reach, keep: high }; for (let n = 0; n < LOWN[tier]; n++) o[`short ${n}`] = { draw: lower(n), reach, keep: high }; return o;
}
/** Who lives where. `open`: houses with a painted side wall, which is three floors high. */
export function assign(...a: Parameters<typeof assigning>): Row[] { const g = assigning(...a); for (;;) { const r = g.next(); if (r.done) return r.value; } }
/** The same with pauses. */
export function* assigning(houses: readonly House[], tier: number, open: ReadonlySet<number>): Generator<void, Row[]> {
  const out: Row[] = [], cells = new Map<number, number[]>(), key = (i: number, j: number) => i * 1000 + j, S = 70; for (const [i, h] of houses.entries()) { if (i % 50 === 49) yield;
    const r = rng(h.seed * 13 + 5), ci = Math.floor(h.x / S), cj = Math.floor(h.z / S), near: [Row, number, boolean][] = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of cells.get(key(ci + a, cj + b)) ?? []) { const q = houses[j]; near.push([out[j], Math.hypot(q.x - h.x, q.z - h.z), Math.cos(q.rot - h.rot) > .9 && Math.abs((q.x - h.x) * Math.sin(h.rot) + (q.z - h.z) * Math.cos(h.rot)) < 6]); }
    const best = (n: number, cost: (v: number) => number) => { let m = 0, c = Infinity; for (let v = 0; v < n; v++) { const e = cost(v) + r(); if (e < c) { c = e; m = v; } } return m; }, close = (d: number, far: number) => d < far ? 1 + 3 * (1 - d / far) : 0;
    const up = best(UPS[tier], v => (open.has(i) && FLOORS[v] !== 3 ? 1e4 : 0) + near.reduce((a, [q, d]) => a + (q.up === v ? 9 * close(d, 26) : 0) + (FLOORS[q.up] === FLOORS[v] && d < 5 ? 2 : 0), 0)), row: Row = { firm: -1, name: 0, up, home: Math.floor(r() * HOMES) };
    if (r() < .8) { const look = (v: number) => near.reduce((a, [q, d, line]) => a + (q.firm === v ? 60 * close(d, line ? 66 : 24) + 5 * close(d, 66) : 0) + (q.firm >= 0 && line && d < 9 && FIRMS[q.firm].room === FIRMS[v].room ? 25 : 0), 0); row.firm = best(FIRMS.length, look); const f = row.firm; row.name = best(2, v => near.reduce((a, [q, d]) => a + (q.firm === f && q.name === v ? 9 * close(d, 95) : 0), 0)); if (near.some(([q, d, line]) => q.firm === f && (line && d < 60 || q.name === row.name && d < 45))) row.firm = -1; }
    out.push(row); const k = key(ci, cj), c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]);
  } return out;
}
/** The three pieces of a house as they stand in the library. */
export function pieces(h: House, r: Row, tier: number): Spot[] {
  const s = [h.w / W, 1, 1] as const, at = { x: h.x, y: h.y ?? 0, z: h.z, rot: h.rot, s, ...(h.near && { near: h.near }) }; return [{ ...at, id: r.firm < 0 ? `home ${r.home}` : `low ${lowId(tier, r.firm)}` }, ...(tier || r.firm < 0 ? [] : [{ ...at, id: `room ${roomId(r.firm)}` }]), { ...at, id: r.low ? `short ${r.up % LOWN[tier]}` : `up ${r.up % UPS[tier]}` }, ...(r.firm < 0 ? [] : [{ ...at, id: `name ${r.firm} ${r.name}` }])];
}
/** The house, and what stands left and right of its door. */
export function rowColliders(h: House, r: Row): Collider[] {
  const s = Math.sin(h.rot), c = Math.cos(h.rot), at = (x: number, z: number, hx: number, hz: number): Collider => ({ t: 'b', x: h.x + x * c + z * s, z: h.z - x * s + z * c, hx, hz, rot: h.rot }), q = h.w / W; return [at(0, -D / 2, h.w / 2, D / 2), ...(r.firm < 0 ? [] : [at(-1.12 * q, .2, .68 * q, .2)])];
}
