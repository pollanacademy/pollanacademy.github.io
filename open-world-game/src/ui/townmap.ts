/** The town as the round map sees it: streets, water, squares, houses and trees, taken from the layout. */
import { BLOCK, BUILDINGS, FOUNTAIN, LANE, LANE_HALF, MARKET, PIER, PLAZA, PROM, ROADS, SHOWROOM, STAIRS, STAIR_RUN, STAIR_W, TOWN, TOWN_TREES, shoreZ } from '../core/town.ts';
import type { MapSource } from './hudmap.ts';

/** The colours of every map: quiet land, light streets. */
export const C = { land: '#414d46', sand: '#a0977a', sea: '#2b4c5a', shallow: '#3b6272', pave: '#4c5952', plaza: '#65736a', road: '#c0c8c2', kerb: '#2b342f', house: '#7b8880', wall: '#a7b2ab', stall: '#8e927b', park: '#40594a', tree: '#52705b', wood: '#a89b77' };

export const TOWN_MAP: MapSource = {
  ground: C.land,
  // small enough to draw whole every time: the edge of the square cuts off the rest
  paint(g, b) {
    const r = (x0: number, z0: number, x1: number, z1: number, c: string) => { g.fillStyle = c; g.fillRect(x0, z0, x1 - x0, z1 - z0); };
    const water = (c: string, out: number) => { if (b.z0 > -110) return; g.fillStyle = c; g.beginPath(); g.moveTo(b.x0 - 2, b.z0 - 2); for (let x = b.x0 - 2; x <= b.x1 + 2; x += 2) g.lineTo(x, Math.max(b.z0 - 2, shoreZ(x) - out)); g.lineTo(b.x1 + 2, b.z0 - 2); g.fill(); };
    if (b.z0 < PROM.z0) r(b.x0, b.z0, b.x1, Math.min(b.z1, PROM.z0), C.sand);
    water(C.shallow, 0); water(C.sea, 35);
    r(TOWN.x0, -69, TOWN.x1, -56.6, C.park); r(BLOCK.x0, BLOCK.z0, BLOCK.x1, BLOCK.z1, C.pave); r(PROM.x0, PROM.z0, PROM.x1, PROM.z1, C.pave); r(-57, -118, -24.5, -105, C.park); r(24, -118, 42, -106, C.park);
    r(PLAZA.x0, PLAZA.z0, PLAZA.x1, PLAZA.z1, C.plaza);
    // the dark kerbs of all streets first, so that crossings stay open
    for (const w of [0.9, 0]) for (const q of ROADS) { const e = q.half + w, c = w ? C.kerb : C.road; q.axis === 'x' ? r(q.a, q.c - e, q.b, q.c + e, c) : r(q.c - e, q.a, q.c + e, q.b, c); }
    g.strokeStyle = C.plaza; g.lineWidth = LANE_HALF * 2.4; g.lineJoin = 'round'; g.beginPath(); LANE.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    for (const s of STAIRS) r(s - STAIR_W / 2, PROM.z0 - STAIR_RUN, s + STAIR_W / 2, PROM.z0, C.plaza);
    r(PIER.x - PIER.w / 2, PIER.z1, PIER.x + PIER.w / 2, PIER.z0, C.wood); r(PIER.x - PIER.head.w / 2, PIER.head.z1, PIER.x + PIER.head.w / 2, PIER.head.z0, C.wood);
    g.fillStyle = C.tree; for (const t of TOWN_TREES) { g.beginPath(); g.arc(t.x, t.z, t.height * 0.3, 0, 7); g.fill(); }
    const house = (x: number, z: number, w: number, d: number) => { r(x, z, x + w, z + d, C.wall); r(x + 0.35, z + 0.35, x + w - 0.35, z + d - 0.35, C.house); };
    for (const q of BUILDINGS) house(q.x - q.w / 2, q.face === 's' ? q.z - q.d : q.z, q.w, q.d);
    house(SHOWROOM.x - SHOWROOM.d, SHOWROOM.z - SHOWROOM.w / 2, SHOWROOM.d, SHOWROOM.w);
    r(MARKET.x0, MARKET.z0, MARKET.x1, MARKET.z1, C.stall);
    g.fillStyle = C.shallow; g.beginPath(); g.arc(FOUNTAIN.x, FOUNTAIN.z, FOUNTAIN.r, 0, 7); g.fill();
  },
};
