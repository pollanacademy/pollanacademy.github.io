/** The whole island as a map, the town included. Drawn from src/island/plan.ts; reads well from a few hundred metres up to the whole island in one picture. */
import { QUARTERS } from '../quarters/all.ts';
import { CIRCUIT, DISTRICTS, HALF, RAILWAY, READY, WILD, RIVERS, ROADS, SHORES, SITES, ISLES, type District, type Level } from '../island/plan.ts';
import type { Box, MapSource } from './hudmap.ts';
import { C, TOWN_MAP } from './townmap.ts';

const SEA = C.sea, SHALLOW = C.shallow, STREET = '#98a39c';
/** The part the town's own plan draws. */
const TOWN: Box = { x0: -76, z0: -208, x1: 76, z1: -56.6 };

interface Lines { land: Path2D; main: Path2D; minor: Path2D; rivers: [Path2D, number][]; rail: Path2D; circuit: Path2D; stacks: Path2D }
let lines: Lines | null = null;
/** The long lines are made once and used for every picture. */
function made(): Lines {
  if (lines) return lines;
  const land = new Path2D(), stacks = new Path2D(), run = (p: Path2D, n: number, x: (i: number) => number, z: (i: number) => number) => { for (let i = 0; i < n; i++) i ? p.lineTo(x(i), z(i)) : p.moveTo(x(i), z(i)); return p; };
  for (const s of SHORES) { run(land, s.length / 2, i => s[i * 2], i => s[i * 2 + 1]); land.closePath(); }
  for (const s of ISLES) { stacks.moveTo(s.x + s.r * 0.86, s.z); stacks.arc(s.x, s.z, s.r * 0.86, 0, 7); }
  const roads = (kind: string) => { const p = new Path2D(); for (const r of ROADS) if (r.kind === kind) run(p, r.n, i => r.x[i], i => r.z[i]); return p; };
  const circuit = run(new Path2D(), CIRCUIT.length, i => CIRCUIT[i][0], i => CIRCUIT[i][1]); circuit.closePath();
  return lines = { land, stacks, main: roads('main'), minor: roads('minor'), circuit, rail: run(new Path2D(), RAILWAY.length, i => RAILWAY[i][0], i => RAILWAY[i][1]), rivers: RIVERS.map(r => [run(new Path2D(), r.n, i => r.x[i], i => r.z[i]), r.half.reduce((a, b) => a + b, 0) / r.n]) };
}
const meets = (l: Level, b: Box) => { const r = Math.hypot(l.hx, l.hz); return l.x + r > b.x0 && l.x - r < b.x1 && l.z + r > b.z0 && l.z - r < b.z1; };

export const ISLAND_MAP: MapSource = {
  ground: SEA,
  paint(g, b) {
    // metres one dot covers: thin things never get thinner than a dot or so
    const m = g.getTransform(), dot = 1 / Math.hypot(m.a, m.b), L = made(), wide = (w: number, dots: number) => Math.max(w, dots * dot);
    const line = (p: Path2D, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
    g.save(); g.beginPath(); g.rect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); g.clip(); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = SEA; g.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0);
    line(L.land, SHALLOW, wide(70, 5)); g.fillStyle = C.park; g.fill(L.stacks);
    g.save(); g.clip(L.land, 'evenodd'); g.fillStyle = C.land; g.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); line(L.land, C.sand, wide(28, 2)); g.restore();
    for (const [p, half] of L.rivers) line(p, SHALLOW, wide(half * 2, 1.2));
    for (const s of SITES) if (READY.has(s.id) && meets(s, b)) block(g, s, C.park);
    for (const d of DISTRICTS) if (READY.has(d.id) && meets(d, b)) district(g, d, dot);
    if (READY.has('railway') && dot < 6) { g.setLineDash([wide(3, 2), wide(3, 2)]); line(L.rail, C.kerb, wide(1.6, 0.8)); g.setLineDash([]); }
    if (READY.has('circuit')) line(L.circuit, C.kerb, wide(14, 2)); if (READY.has('circuit')) line(L.circuit, STREET, wide(11.5, 1.2));
    line(L.minor, C.kerb, wide(HALF.minor * 2 + 1.8, 2.4)); line(L.main, C.kerb, wide(HALF.main * 2 + 2.4, 3.8));
    line(L.minor, C.road, wide(HALF.minor * 2, 1.1)); line(L.main, C.road, wide(HALF.main * 2, 2.2));
    if (b.x1 > TOWN.x0 && b.x0 < TOWN.x1 && b.z1 > TOWN.z0 && b.z0 < TOWN.z1) {
      g.beginPath(); g.rect(TOWN.x0, TOWN.z0, TOWN.x1 - TOWN.x0, TOWN.z1 - TOWN.z0); g.clip();
      TOWN_MAP.paint(g, { x0: Math.max(b.x0, TOWN.x0), z0: Math.max(b.z0, TOWN.z0), x1: Math.min(b.x1, TOWN.x1), z1: Math.min(b.z1, TOWN.z1) });
    }
    g.restore();
  },
};

/** A turned piece of level ground. */
function block(g: CanvasRenderingContext2D, l: Level, c: string, inside?: () => void): void {
  g.save(); g.translate(l.x, l.z); g.rotate((l.angle * Math.PI) / 180); g.fillStyle = c; g.beginPath(); g.rect(-l.hx, -l.hz, l.hx * 2, l.hz * 2); g.fill(); if (inside) { g.clip(); inside(); } g.restore();
}
/** Streets of a quarter. Until houses stand there its blocks are plain ground. */
function district(g: CanvasRenderingContext2D, d: District, dot: number): void {
  const q = QUARTERS.find(q => q.g.l.id === d.id); if (q) { // the streets as they are
    const own = q.g; g.save(); g.translate(d.x, d.z); g.rotate((d.angle * Math.PI) / 180);
    g.fillStyle = C.pave; for (const p of own.parts) if ('u0' in p) g.fillRect(p.u0, p.v0, p.u1 - p.u0, p.v1 - p.v0); g.fillStyle = '#a9c98b'; for (const [u0, v0, u1, v1] of own.holes) g.fillRect(u0, v0, u1 - u0, v1 - v0);
    g.fillStyle = STREET; for (const w of own.ways) { const h = Math.max(w.half, 0.5 * dot); if (w.axis === 'u') g.fillRect(w.a - h, w.at - h, w.b - w.a + 2 * h, 2 * h); else g.fillRect(w.at - h, w.a - h, 2 * h, w.b - w.a + 2 * h); } g.restore(); return;
  }
  block(g, d, C.pave, () => {
    const [w, h] = d.block; if (WILD.has(d.id) || Math.min(w, h) < dot * 5) return; // too small to see
    for (const [c, e] of [[C.kerb, 1.8], [STREET, 0]] as const) {
      if (e && dot > 1.5) continue; g.fillStyle = c; const s = Math.max(d.street + e, 0.8 * dot);
      for (let i = Math.ceil(-d.hx / w); i * w <= d.hx; i++) g.fillRect(i * w - s / 2, -d.hz, s, d.hz * 2); for (let k = Math.ceil(-d.hz / h); k * h <= d.hz; k++) g.fillRect(-d.hx, k * h - s / 2, d.hx * 2, s);
    }
  });
}
