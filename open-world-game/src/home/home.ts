/** Homes that can be bought, and the furniture in them. Pure rules, no graphics. */
import type { Collider } from '../core/collide.ts';
import { playerLevel } from '../core/levels.ts';
import type { TownSave } from '../core/jobs.ts';
import { ARCADE, BUILDINGS, INDOORS } from '../core/town.ts';

/**
 * Rooms are measured from the middle of their south wall, on the floor: x to the east, z to the south, so the room lies at z -d..0.
 * On a wall, `a` runs to the right as seen from inside the room, 0 in the middle.
 */
export type Wall = 's' | 'n' | 'w' | 'e';
export interface Opening { wall: Wall; a: number; y: number; w: number; h: number; /** `open` and `louvre` are windows by their shutters, `front` is the way in, `inner` leads to a room nobody sees, `vent` is a wall of pierced bricks */ kind: 'open' | 'louvre' | 'front' | 'inner' | 'vent' }
export interface Rect { x: number; z: number; w: number; d: number; yaw: number }
export interface Look { wall: number; dado: number; line: number; tile: number; border: number; wood: number; paint: number }
export interface Home {
  id: string; vi: string; en: string; price: number; /** player's level it takes */ need: number; building: string;
  w: number; d: number; h: number; /** height of the floor above the pavement outside */ floor: number;
  openings: Opening[]; /** built in, cannot be moved: the sink */ fixed: (Rect & { h: number; /** free stretch of the top, along it, 0 in the middle */ top?: [number, number] })[]; look: Look; /** the house number and street by the door, once somebody lives there */ plate: [string, string];
}
/** The four walls as a place to stand things against: where the middle is, and which way something on it faces. */
export const WALLS = (h: { w: number; d: number }): Record<Wall, { x: number; z: number; yaw: number; len: number }> => ({
  s: { x: 0, z: 0, yaw: 0, len: h.w }, n: { x: 0, z: -h.d, yaw: Math.PI, len: h.w }, w: { x: -h.w / 2, z: -h.d / 2, yaw: -Math.PI / 2, len: h.d }, e: { x: h.w / 2, z: -h.d / 2, yaw: Math.PI / 2, len: h.d },
});
/** A point `out` metres from the wall. */
export function onWall(h: Home, wall: Wall, a: number, out = 0) { const q = WALLS(h)[wall], c = Math.cos(q.yaw), s = Math.sin(q.yaw); return { x: q.x - c * a - s * out, z: q.z + s * a - c * out, yaw: q.yaw }; }

/**
 * To add a home: a row here, naming a building of the town. Everything else follows: its street door, its room, what is seen from its windows, its walls and its save.
 * This is a game for months (see vehicles/garage.ts): at an hour a day the first home takes about a month, furnishing it well a few weeks more, and the one by the sea another three months.
 */
export const HOMES: readonly Home[] = [
  {
    id: 'lantern', vi: 'Căn hộ Phố Đèn Lồng', en: 'Lantern Street flat', price: 180000, need: 10, building: 'homeW1', w: 5.4, d: 6.8, h: 3.15, floor: 3.6,
    openings: [
      { wall: 's', a: 1.32, y: 0.5, w: 1.2, h: 2.0, kind: 'open' }, { wall: 's', a: -1.32, y: 0.5, w: 1.2, h: 2.0, kind: 'louvre' },
      { wall: 'n', a: 1.75, y: 0, w: 0.95, h: 2.15, kind: 'front' }, { wall: 'e', a: -1.95, y: 0, w: 0.8, h: 2.05, kind: 'inner' }, { wall: 'n', a: -1.95, y: 1.62, w: 1.2, h: 0.6, kind: 'vent' },
    ],
    fixed: [{ x: -1.95, z: -6.51, w: 1.5, d: 0.58, yaw: Math.PI, h: 0.88, top: [0.07, 0.72] }],
    look: { wall: 0xfdf6e6, dado: 0x9cc4b6, line: 0x3f7a62, tile: 0x4a8078, border: 0xb48f74, wood: 0xb98863, paint: 0x4a7f62 }, plate: ['5', 'Phố Đèn Lồng'],
  },
  {
    // the top floor on the promenade: one comes in facing the bay, and the evening sun falls in from the west
    id: 'seaview', vi: 'Nhà hướng biển', en: 'Sea view house', price: 720000, need: 60, building: 'homeF1', w: 6.8, d: 8, h: 3.3, floor: 7.05,
    openings: [
      { wall: 'n', a: -2.25, y: 0.42, w: 1.24, h: 2.12, kind: 'open' }, { wall: 'n', a: 0, y: 0.42, w: 1.24, h: 2.12, kind: 'open' }, { wall: 'n', a: 2.25, y: 0.42, w: 1.24, h: 2.12, kind: 'open' },
      { wall: 'w', a: 1.9, y: 0.5, w: 1.2, h: 2.04, kind: 'open' }, { wall: 'w', a: -0.75, y: 0.5, w: 1.2, h: 2.04, kind: 'louvre' },
      { wall: 's', a: -2.5, y: 0, w: 1, h: 2.2, kind: 'front' }, { wall: 'e', a: 0.7, y: 0, w: 0.85, h: 2.1, kind: 'inner' }, { wall: 's', a: 1.95, y: 1.66, w: 1.8, h: 0.6, kind: 'vent' },
    ],
    fixed: [{ x: -1.95, z: -0.29, w: 2.2, d: 0.58, yaw: 0, h: 0.88, top: [0.02, 1.07] }],
    look: { wall: 0xfcf7ea, dado: 0xa7c9d1, line: 0x2f6b7a, tile: 0x3f6f88, border: 0xb99a7e, wood: 0xb58a62, paint: 0x2f6b66 }, plate: ['12', 'Đường Biển'],
  },
];
export const homeOf = (id: string): Home | undefined => HOMES.find(h => h.id === id);
export const frontOf = (h: Home) => h.openings.find(o => o.kind === 'front')!;
/** Middle of the room's south wall in the world. */
export const roomAt = (h: Home) => ({ x: INDOORS + 100 + HOMES.indexOf(h) * 40, z: 100 });
/** Where to stand in the street to go in, and how the player stands there after coming out. Under an arcade that is at the back of the covered walk, turned a little to look past its pillar. */
export function streetDoor(h: Home) { const b = BUILDINGS.find(q => q.id === h.building)!, s = b.face === 's' ? 1 : -1; return { x: b.x, z: b.z + s * (b.style === 'arcade' ? 0.75 - ARCADE : 0.75), r: 1.15, yaw: (s > 0 ? Math.PI : 0) - (b.style === 'arcade' ? 0.55 : 0) }; }
/** Just inside the door, looking into the room. In the room's own measure. */
export function entry(h: Home) { const f = frontOf(h), p = onWall(h, f.wall, f.a, 0.75); return { ...p, r: 1.05 }; }

/** Shelves of the furniture list, in this order. */
export const KINDS = ['living', 'kitchen', 'decor'] as const;
export type Kind = (typeof KINDS)[number];
/** `on`: the floor, flat on it (others may stand on top), a wall with its middle at height `y`, or the kitchen counter. `round`: people walk round it. `legs`: things with `tuck` go some way under it. */
export interface Piece { id: string; vi: string; en: string; price: number; kind: Kind; w: number; d: number; h: number; on: 'floor' | 'rug' | 'wall' | 'counter'; y?: number; round?: boolean; legs?: boolean; tuck?: boolean }
const p = (id: string, vi: string, en: string, kind: Kind, price: number, w: number, d: number, h: number, o: Partial<Piece> = {}): Piece => ({ id, vi, en, kind, price, w, d, h, on: 'floor', ...o });
/** Prices as in a real shop here, in units of 500 ₫: a rice cooker 600.000, a bed 5 million, a piano 70. */
export const PIECES: readonly Piece[] = [
  p('bed', 'Giường trải chiếu', 'Sedge-mat bed', 'living', 10000, 1.66, 2.08, 1.02),
  p('nightstand', 'Tủ đầu giường', 'Bedside table', 'living', 1800, 0.46, 0.4, 0.54),
  p('wardrobe', 'Tủ quần áo', 'Wardrobe', 'living', 12000, 1.24, 0.58, 2.02),
  p('sofa', 'Ghế dài gỗ có nệm', 'Wooden sofa', 'living', 24000, 1.88, 0.9, 0.86),
  p('coffee', 'Bàn trà', 'Tea table', 'living', 3200, 0.92, 0.52, 0.4),
  p('shelf', 'Kệ sách', 'Bookshelf', 'living', 4400, 0.92, 0.32, 1.82),
  p('tv', 'Tivi và kệ', 'TV and stand', 'living', 28000, 1.46, 0.42, 1.12),
  p('table', 'Bàn ăn', 'Dining table', 'kitchen', 6400, 1.24, 0.76, 0.75, { legs: true }),
  p('chair', 'Ghế gỗ', 'Wooden chair', 'kitchen', 1200, 0.44, 0.48, 0.88, { tuck: true }),
  p('stove', 'Bếp gas', 'Gas stove', 'kitchen', 9000, 0.92, 0.58, 0.96),
  p('cooker', 'Nồi cơm điện', 'Rice cooker', 'kitchen', 1200, 0.36, 0.34, 0.24, { on: 'counter' }),
  p('fridge', 'Tủ lạnh', 'Fridge', 'kitchen', 22000, 0.62, 0.66, 1.74),
  p('rug', 'Thảm dệt', 'Woven rug', 'decor', 2400, 2.0, 1.4, 0.02, { on: 'rug' }),
  p('lamp', 'Đèn cây', 'Floor lamp', 'decor', 1500, 0.42, 0.42, 1.56, { round: true }),
  p('fan', 'Quạt đứng', 'Standing fan', 'decor', 1600, 0.46, 0.46, 1.22, { round: true }),
  p('monstera', 'Trầu bà lá xẻ', 'Monstera', 'decor', 900, 0.68, 0.68, 0.95, { round: true }),
  p('snake', 'Lưỡi hổ', 'Snake plant', 'decor', 360, 0.34, 0.34, 0.86, { round: true }),
  p('clock', 'Đồng hồ quả lắc', 'Grandfather clock', 'decor', 56000, 0.52, 0.32, 2.08),
  p('piano', 'Đàn piano', 'Upright piano', 'living', 140000, 1.48, 0.62, 1.22),
  p('pearl', 'Tủ khảm xà cừ', 'Pearl-inlay cabinet', 'living', 190000, 1.5, 0.44, 0.98),
  p('poster', 'Tranh giấy hoa sen', 'Lotus print', 'decor', 300, 0.5, 0.045, 0.7, { on: 'wall', y: 1.62 }),
  p('altar', 'Bàn thờ treo tường', 'Family altar shelf', 'decor', 4800, 0.88, 0.4, 0.66, { on: 'wall', y: 1.86 }),
  p('lacquer', 'Tranh sơn mài', 'Lacquer painting', 'decor', 7000, 1.2, 0.05, 0.62, { on: 'wall', y: 1.72 }),
];
export const pieceOf = (id: string): Piece | undefined => PIECES.find(q => q.id === id);

/** Something put down in a home. `yaw` as everywhere: 0 looks north. Ids and homes this version does not know, from a newer save, stay in the list untouched. */
export interface Placed { id: string; x: number; z: number; yaw: number; home: string }
/** `store` counts what is owned but not standing anywhere. */
export interface HomeState { owned: string[]; store: Record<string, number>; pieces: Placed[] }
export interface Resident { money: number; home: HomeState; town: TownSave }
export type Deal = 'ok' | 'level' | 'money' | 'owned' | 'missing' | 'full';
/** Why a piece cannot stand there: through a wall, in front of a door, into something else, or over a window. */
export type Fit = 'ok' | 'out' | 'door' | 'taken';
/** Steps of the grid and of a turn. */
export const GRID = 0.05, TURN = Math.PI / 4;
/** Pieces one home may hold, so that a phone can still draw it. */
export const ROOM_MAX = 60;

export const newHomes = (): HomeState => ({ owned: [], store: {}, pieces: [] });
export const lives = (s: HomeState, id: string) => s.owned.includes(id);
export function canBuyHome(s: Resident, id: string): Deal { const h = homeOf(id); return !h ? 'missing' : lives(s.home, id) ? 'owned' : playerLevel(s.town) < h.need ? 'level' : s.money < h.price ? 'money' : 'ok'; }
export function buyHome(s: Resident, id: string): Deal { const r = canBuyHome(s, id); if (r === 'ok') { s.money -= homeOf(id)!.price; s.home.owned.push(id); } return r; }
export const stored = (s: HomeState, id: string) => (Object.hasOwn(s.store, id) ? s.store[id] : 0);
export const furnishing = (s: HomeState, home: string) => s.pieces.filter(q => q.home === home);
/** Everything of a kind the player has, in store and standing. */
export const countOf = (s: HomeState, id: string) => stored(s, id) + s.pieces.filter(q => q.id === id).length;
export function canBuyPiece(s: Omit<Resident, 'town'>, id: string): Deal { const q = pieceOf(id); return !q ? 'missing' : countOf(s.home, id) >= 99 ? 'full' : s.money < q.price ? 'money' : 'ok'; }
/** A new piece goes to the store first. */
export function buyPiece(s: Omit<Resident, 'town'>, id: string): Deal { const r = canBuyPiece(s, id); if (r === 'ok') { s.money -= pieceOf(id)!.price; s.home.store[id] = stored(s.home, id) + 1; } return r; }

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), snap = (v: number, g: number) => Math.round(v / g) * g, tidy = (v: number) => Math.round(v * 1e4) / 1e4;
const corners = (r: Rect): [number, number][] => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw); return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([u, v]) => [r.x + ((u * r.w) / 2) * c + ((v * r.d) / 2) * s, r.z - ((u * r.w) / 2) * s + ((v * r.d) / 2) * c]); };
/** Two turned rectangles share ground. Touching is fine. */
export function clash(a: Rect, b: Rect, slack = 0.012): boolean {
  const A = corners(a), B = corners(b);
  for (const t of [a.yaw, a.yaw + Math.PI / 2, b.yaw, b.yaw + Math.PI / 2]) { const x = Math.cos(t), z = -Math.sin(t), P = A.map(q => q[0] * x + q[1] * z), Q = B.map(q => q[0] * x + q[1] * z); if (Math.max(...P) < Math.min(...Q) + slack || Math.max(...Q) < Math.min(...P) + slack) return false; }
  return true;
}
type Spot = { x: number; z: number; yaw: number };
const rect = (q: Piece, s: Spot, less = 0): Rect => ({ x: s.x, z: s.z, yaw: s.yaw, w: q.w - less, d: q.d - less });
/** The height a model is put at: its foot, or the middle of what hangs. */
export const restAt = (h: Home, q: Piece) => (q.on === 'wall' ? q.y! : q.on === 'counter' ? (h.fixed.find(f => f.top)?.h ?? 0) : 0);
/** From which height to which: this is what lets a chair stand on a rug and a picture hang over a sofa. */
const span = (q: Piece, h: Home): [number, number] => (q.on === 'counter' ? [restAt(h, q), restAt(h, q) + q.h] : q.on === 'rug' ? [0, 0.02] : q.on === 'wall' ? [q.y! - q.h / 2, q.y! + q.h / 2] : [0.02, q.h]);
/** Ground in front of a door that has to stay free. */
export const doorways = (h: Home): Rect[] => h.openings.filter(o => o.kind === 'front' || o.kind === 'inner').map(o => { const far = o.kind === 'front' ? 1.1 : 0.65, q = onWall(h, o.wall, o.a, far / 2); return { x: q.x, z: q.z, yaw: q.yaw, w: o.w + (o.kind === 'front' ? 0.1 : 0), d: far }; });
/** The grid point nearest to where somebody points, with the edges kept inside the room. Things for the wall slide along the nearest wall and face the room. */
export function settle(h: Home, id: string, at: Spot): Spot {
  const q = pieceOf(id)!;
  if (q.on === 'wall') {
    const W = WALLS(h), near = (Object.keys(W) as Wall[]).map(k => { const c = Math.cos(W[k].yaw), s = Math.sin(W[k].yaw), dx = at.x - W[k].x, dz = at.z - W[k].z; return { k, off: -dx * s - dz * c, a: -dx * c + dz * s }; }).sort((a, b) => a.off - b.off)[0];
    const e = W[near.k].len / 2 - q.w / 2, a = Math.min(e, Math.max(-e, snap(near.a, GRID))), r = onWall(h, near.k, a, q.d / 2); return { x: tidy(r.x), z: tidy(r.z), yaw: r.yaw };
  }
  if (q.on === 'counter') { const f = h.fixed.find(f => f.top); if (!f) return { ...at }; const c = -Math.cos(f.yaw), s = -Math.sin(f.yaw), dx = at.x - f.x, dz = at.z - f.z, a = Math.min(f.top![1] - q.w / 2, Math.max(f.top![0] + q.w / 2, snap(dx * c - dz * s, GRID))); return { x: tidy(f.x + a * c), z: tidy(f.z - a * s), yaw: f.yaw }; }
  const yaw = wrap(snap(at.yaw, TURN)), C = corners(rect(q, { x: 0, z: 0, yaw })), ex = Math.max(...C.map(c => c[0])), ez = Math.max(...C.map(c => c[1])), keep = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
  return { x: tidy(keep(snap(at.x, GRID), ex - h.w / 2, h.w / 2 - ex)), z: tidy(keep(snap(at.z, GRID), ez - h.d, -ez)), yaw };
}
/** May this piece stand there? `but` is the one being moved. */
export function fits(s: HomeState, h: Home, id: string, at: Spot, but?: Placed): Fit {
  const q = pieceOf(id); if (!q) return 'out'; const me = rect(q, at), [lo, hi] = span(q, h), e = 0.02;
  if (corners(me).some(([x, z]) => Math.abs(x) > h.w / 2 + e || z > e || z < -h.d - e)) return 'out';
  if (q.on === 'wall') {
    for (const o of h.openings) { const c = onWall(h, o.wall, o.a, 0.02); if (o.y - 0.06 < hi && o.y + o.h + (o.kind === 'open' || o.kind === 'louvre' ? 0.36 : 0.12) > lo && clash(me, { x: c.x, z: c.z, yaw: c.yaw, w: o.w + 0.24, d: 0.05 }, 0)) return 'taken'; }
  } else if (q.on === 'counter') { if (!h.fixed.some(f => f.top)) return 'out'; } else if (q.on === 'floor' && doorways(h).some(r => clash(me, r))) return 'door';
  if (q.on !== 'counter') for (const f of h.fixed) if (lo < f.h && hi > 0.02 && clash(me, f)) return 'taken';
  for (const t of furnishing(s, h.id)) {
    const r = t === but ? undefined : pieceOf(t.id); if (!r) continue; const [a, b] = span(r, h); if (lo >= b || hi <= a) continue;
    const under = (q.tuck && r.legs) || (r.tuck && q.legs) ? 0.5 : 0;
    if (clash(rect(q, at, q.legs ? under : 0), rect(r, t, r.legs ? under : 0))) return 'taken';
  }
  return 'ok';
}
/** Take a piece out of the store and put it down. */
export function place(s: HomeState, home: string, id: string, at: Spot): Fit | Deal {
  const h = homeOf(home); if (!h || !lives(s, home) || stored(s, id) < 1) return 'missing'; if (furnishing(s, home).length >= ROOM_MAX) return 'full';
  const to = settle(h, id, at), r = fits(s, h, id, to); if (r !== 'ok') return r;
  take(s, id); s.pieces.push({ id, ...to, home }); return 'ok';
}
export function move(s: HomeState, t: Placed, at: Spot): Fit | Deal {
  const h = homeOf(t.home); if (!h || !s.pieces.includes(t) || !pieceOf(t.id)) return 'missing';
  const to = settle(h, t.id, at), r = fits(s, h, t.id, to, t); if (r === 'ok') Object.assign(t, to); return r;
}
/** Back to the store. It stays the player's. */
export function takeBack(s: HomeState, t: Placed): boolean { const i = s.pieces.indexOf(t); if (i < 0) return false; s.pieces.splice(i, 1); s.store[t.id] = stored(s, t.id) + 1; return true; }
function take(s: HomeState, id: string) { const n = stored(s, id) - 1; if (n > 0) s.store[id] = n; else delete s.store[id]; }
/** A free spot for something new, as near as possible to where the player looks. */
export function freeSpot(s: HomeState, h: Home, id: string, at: Spot): Spot | null {
  let best: Spot | null = null, far = 1e9;
  for (const yaw of [at.yaw, at.yaw + Math.PI / 2]) for (let x = -h.w / 2; x <= h.w / 2; x += 0.2) for (let z = -h.d; z <= 0; z += 0.2) { const d = Math.hypot(x - at.x, z - at.z) + (yaw === at.yaw ? 0 : 0.8); if (d >= far) continue; const q = settle(h, id, { x, z, yaw }); if (fits(s, h, id, q) === 'ok') { best = q; far = d; } }
  return best;
}

/** Where one can sit on a piece: how far to its right, how far forward, turned by how much, the height of the seat, and how far ahead of that one stands before. */
interface Seating { u: number; v: number; turn: number; h: number; ahead: number }
const SEATS: Record<string, readonly Seating[]> = {
  sofa: [-0.582, 0, 0.582].map(u => ({ u, v: 0.115, turn: 0, h: 0.42, ahead: 0.665 })),
  chair: [{ u: 0, v: 0.02, turn: 0, h: 0.495, ahead: 0.56 }],
  bed: [-1, 1].map(s => ({ u: s * 0.53, v: 0.05, turn: (-s * Math.PI) / 2, h: 0.515, ahead: 0.64 })),
};
/** A seat in the world, and the spots beside it one could come from, the best first. */
export interface Perch { x: number; z: number; yaw: number; h: number; from: { x: number; z: number }[] }
export function perches(s: HomeState, h: Home): Perch[] {
  const o = roomAt(h); return furnishing(s, h.id).flatMap(t => (SEATS[t.id] ?? []).map(q => {
    const go = (yaw: number, x: number, z: number, u: number, v: number) => ({ x: x + u * Math.cos(yaw) - v * Math.sin(yaw), z: z - u * Math.sin(yaw) - v * Math.cos(yaw) }), at = go(t.yaw, o.x + t.x, o.z + t.z, q.u, q.v), yaw = wrap(t.yaw + q.turn);
    return { ...at, yaw, h: q.h, from: [go(yaw, at.x, at.z, 0, q.ahead), ...(t.id === 'chair' ? [go(yaw, at.x, at.z, 0.56, 0), go(yaw, at.x, at.z, -0.56, 0)] : [])] };
  }));
}
/** Pieces that stand between two points of the room, for a picture that wants the second one in full. Rugs do no harm. */
export function between(s: HomeState, h: Home, a: { x: number; z: number }, b: { x: number; z: number }): Placed[] {
  const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), len = l - 0.3, way: Rect = { x: a.x + (dx / l) * (len / 2), z: a.z + (dz / l) * (len / 2), yaw: Math.atan2(dx, dz), w: 0.95, d: len };
  return furnishing(s, h.id).filter(t => { const q = pieceOf(t.id); return !!q && q.on === 'floor' && clash(way, rect(q, t)); });
}

/** What people walk into, in the world: pieces that stand on the floor. `tall` ones also stop the view. */
export function solids(s: HomeState, h: Home): { all: Collider[]; tall: Collider[] } {
  const o = roomAt(h), all: Collider[] = [], tall: Collider[] = [];
  for (const t of furnishing(s, h.id)) { const q = pieceOf(t.id); if (!q || q.on !== 'floor') continue; const x = o.x + t.x, z = o.z + t.z, c: Collider = q.round ? { t: 'c', x, z, r: q.w * 0.42 } : { t: 'b', x, z, hx: q.w / 2, hz: q.d / 2, rot: t.yaw }; all.push(c); if (!q.round && q.h > 1.3) tall.push(c); }
  return { all, tall };
}
/** Walls and built-in parts of every home, in the world. Walls are thick so that nothing gets through them. */
export function homeColliders(): Collider[] {
  return HOMES.flatMap(h => { const o = roomAt(h), T = 0.5; return [
    ...(Object.values(WALLS(h)).map((q): Collider => ({ t: 'b', x: o.x + q.x + Math.sin(q.yaw) * T, z: o.z + q.z + Math.cos(q.yaw) * T, hx: q.len / 2 + 2 * T, hz: T, rot: q.yaw }))),
    ...h.fixed.map((f): Collider => ({ t: 'b', x: o.x + f.x, z: o.z + f.z, hx: f.w / 2, hz: f.d / 2, rot: f.yaw })),
  ]; });
}

const KEEP = 400, idLike = (v: unknown): v is string => typeof v === 'string' && /^[a-z][\w-]{0,39}$/i.test(v), fine = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e3;
/**
 * Read saved homes defensively, field by field. Homes and furniture this version does not know stay as they were saved.
 * What cannot stand where the save puts it goes to the store, so nobody loses what they paid for.
 */
export function parseHomes(v: unknown): HomeState {
  const s = newHomes(); if (!v || typeof v !== 'object') return s;
  const { owned, store, pieces } = v as { owned?: unknown; store?: unknown; pieces?: unknown };
  if (Array.isArray(owned)) for (const id of owned) if (idLike(id) && !lives(s, id) && s.owned.length < 50) s.owned.push(id);
  if (store && typeof store === 'object' && !Array.isArray(store)) for (const [id, n] of Object.entries(store).slice(0, KEEP)) if (idLike(id) && fine(n) && n >= 1) s.store[id] = Math.min(99, Math.floor(n));
  if (Array.isArray(pieces)) for (const t of pieces.slice(0, KEEP) as (Partial<Placed> | null)[]) {
    if (!t || !idLike(t.id) || !idLike(t.home)) continue;
    const h = homeOf(t.home), spot = fine(t.x) && fine(t.z) && fine(t.yaw) ? { x: t.x, z: t.z, yaw: t.yaw } : null;
    if (spot && (!h || !pieceOf(t.id))) s.pieces.push({ id: t.id, ...spot, home: t.home });
    else if (!spot || !lives(s, t.home) || furnishing(s, t.home).length >= ROOM_MAX || fits(s, h!, t.id, spot) !== 'ok') s.store[t.id] = Math.min(99, stored(s, t.id) + 1);
    else s.pieces.push({ id: t.id, ...spot, home: t.home });
  }
  return s;
}
