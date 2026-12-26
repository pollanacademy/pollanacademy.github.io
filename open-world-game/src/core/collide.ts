import { ISLAND } from './config.ts';
import { ashore } from '../island/shore.ts';
import { INDOORS, ITEMS, KERB, LANE_GAP, SEA_Y } from './town.ts';
import { AREAS, TREES, YARD, pondDist, type AreaId, type Rect } from './layout.ts';

/** `top`: height of something one can look over, like a railing. Without it, nobody sees past. */
export type Collider = ({ t: 'c'; x: number; z: number; r: number } | { t: 'b'; x: number; z: number; hx: number; hz: number; rot: number }) & { top?: number; /** where feet stand on it, measured once somebody climbs it: from there up it is ground and no wall */ up?: number; /** not to be climbed */ no?: boolean };
/** True where (x, z) is over it, `more` metres past its sides included. */
export function inside(c: Collider, x: number, z: number, more = 0): boolean { const dx = x - c.x, dz = z - c.z; if (c.t === 'c') return Math.hypot(dx, dz) < c.r + more; const co = Math.cos(c.rot), si = Math.sin(c.rot); return Math.abs(dx * co - dz * si) < c.hx + more && Math.abs(dx * si + dz * co) < c.hz + more; }
/** Standing this much lower than its top one still walks up onto it, m. */
const STEP = 0.55;

const POST = 0.1; // half thickness of a fence

/** Fence runs for every area, with a gap cut at each gate. */
function fenceBoxes(): Collider[] {
  type Seg = { axis: 'x' | 'z'; c: number; a: number; b: number };
  const segs: Seg[] = [];
  const seen = new Set<string>();
  const add = (s: Seg) => { const k = `${s.axis}${s.c}:${s.a}:${s.b}`; if (!seen.has(k)) { seen.add(k); segs.push(s); } };
  const edges = (r: Rect, skip: string) => {
    if (!skip.includes('n')) add({ axis: 'x', c: r.z0, a: r.x0, b: r.x1 });
    if (!skip.includes('s')) add({ axis: 'x', c: r.z1, a: r.x0, b: r.x1 });
    if (!skip.includes('w')) add({ axis: 'z', c: r.x0, a: r.z0, b: r.z1 });
    if (!skip.includes('e')) add({ axis: 'z', c: r.x1, a: r.z0, b: r.z1 });
  };
  for (const a of AREAS) edges(a.rect, a.id === 'garden' ? 's' : '');
  edges(YARD, 'n');
  const out: Collider[] = [];
  for (const s of segs) {
    let parts: [number, number][] = [[s.a, s.b]];
    for (const { gate: g } of AREAS) {
      if (!g || g.axis !== s.axis || Math.abs((g.axis === 'x' ? g.z : g.x) - s.c) > 0.01) continue;
      const mid = g.axis === 'x' ? g.x : g.z, lo = mid - g.width / 2, hi = mid + g.width / 2;
      parts = parts.flatMap(([a, b]): [number, number][] => (hi <= a || lo >= b ? [[a, b]] : [[a, lo], [hi, b]])).filter(([a, b]) => b - a > 0.01);
    }
    // the way out to town
    if (s.axis === 'x' && s.c === LANE_GAP.z && s.a <= LANE_GAP.x && s.b >= LANE_GAP.x) parts = parts.flatMap(([a, b]): [number, number][] => (b < LANE_GAP.x || a > LANE_GAP.x ? [[a, b]] : [[a, LANE_GAP.x - LANE_GAP.w / 2], [LANE_GAP.x + LANE_GAP.w / 2, b]]));
    for (const [a, b] of parts) {
      const m = (a + b) / 2, h = (b - a) / 2;
      out.push(s.axis === 'x' ? { t: 'b', x: m, z: s.c, hx: h, hz: POST, rot: 0 } : { t: 'b', x: s.c, z: m, hx: POST, hz: h, rot: 0 });
    }
  }
  return out;
}

/** Things overhead that one walks under but a view must not enter: parasols and the like. Between `y0` and `y1`. */
export interface Hood { x: number; z: number; r: number; y0: number; y1: number }
export const HOODS: Hood[] = ITEMS.filter(i => i.kind === 'umbrella' || i.kind === 'cart').map(i => { const y = i.z < -143.6 ? SEA_Y + 0.4 : KERB; return i.kind === 'cart' ? { x: i.x, z: i.z, r: 1.15, y0: y + 0.9, y1: y + 2.75 } : { x: i.x, z: i.z, r: 1.55, y0: y + 1.75, y1: y + 2.95 }; });

const cell = (i: number, j: number) => (i + 2048) * 4096 + j + 2048, NONE: Collider[] = [];

export class Collision {
  /** Solid things filed by 4 m squares, so a whole town costs no more per step than one garden. */
  private near = new Map<number, Collider[]>();
  private gates = new Map<AreaId, Collider>();
  /** Things that come and go: parked vehicles. Few, so they are simply all tried. */
  readonly loose: Collider[] = [];
  /** Of those, the ones a view cannot pass: wardrobes in a home. */
  tall: Collider[] = [];
  constructor(extra: Collider[]) {
    this.wild = ISLAND.on;
    this.add(this.wild ? extra : [...fenceBoxes(), ...TREES.map((t): Collider => ({ t: 'c', x: t.x, z: t.z, r: t.trunk * 1.15 })), ...extra]);
    for (const a of AREAS) if (a.gate && !this.wild) {
      const g = a.gate, h = g.width / 2;
      this.gates.set(a.id, { t: 'b', x: g.x, z: g.z, hx: g.axis === 'x' ? h : POST, hz: g.axis === 'x' ? POST : h, rot: 0 });
    }
  }
  /** The gardens are gone and the island lies there: its water is what stops people. */
  private wild: boolean;
  private each(list: readonly Collider[], f: (k: number, c: Collider) => void) {
    for (const c of list) {
      const e = 1.05, co = c.t === 'b' ? Math.abs(Math.cos(c.rot)) : 0, si = c.t === 'b' ? Math.abs(Math.sin(c.rot)) : 0;
      const ex = (c.t === 'c' ? c.r : c.hx * co + c.hz * si) + e, ez = (c.t === 'c' ? c.r : c.hx * si + c.hz * co) + e;
      for (let j = Math.floor((c.z - ez) / 4); j <= Math.floor((c.z + ez) / 4); j++) for (let i = Math.floor((c.x - ex) / 4); i <= Math.floor((c.x + ex) / 4); i++) f(cell(i, j), c);
    }
  }
  /** Solid things that come with a piece of the island, and go again with it. */
  add(list: readonly Collider[]) { this.each(list, (k, c) => { const l = this.near.get(k); if (l) l.push(c); else this.near.set(k, [c]); }); }
  remove(list: readonly Collider[]) { this.each(list, (k, c) => { const l = this.near.get(k), i = l ? l.indexOf(c) : -1; if (i < 0) return; if (l!.length === 1) this.near.delete(k); else l!.splice(i, 1); }); }
  /** True where a view from (x, z), at height y, would be inside something as big as a house or a wall. Posts, pots and benches do not count. */
  blocks(x: number, z: number, r: number, y = 0): boolean {
    for (const c of this.near.get(cell(Math.floor(x / 4), Math.floor(z / 4))) ?? NONE) {
      if (c.top !== undefined && y > c.top || c.up !== undefined && y > c.up + 0.15) continue;
      if (c.t === 'c' ? c.r < 1.6 : Math.max(c.hx, c.hz) < 1.5) continue;
      this.probe.x = x; this.probe.z = z; if (push(c, this.probe, r)) return true;
    }
    if (z < -76 && z > -156 && Math.abs(x) < 74) for (const o of HOODS) if (y > o.y0 && y < o.y1 && Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
    for (const c of this.tall) { this.probe.x = x; this.probe.z = z; if (push(c, this.probe, r)) return true; }
    return false;
  }
  private probe = { x: 0, z: 0 };
  openGate(id: AreaId) { this.gates.delete(id); }

  /** Everything solid close to a place. */
  around(x: number, z: number): Collider[] { return [...this.near.get(cell(Math.floor(x / 4), Math.floor(z / 4))) ?? NONE, ...this.loose.filter(c => inside(c, x, z, 1.7))]; }
  /** The thing one would walk into at a place. */
  at(x: number, z: number, ok: (c: Collider) => boolean): Collider | null { for (const g of this.gates.values()) if (inside(g, x, z)) return null; return this.around(x, z).find(c => inside(c, x, z) && ok(c)) ?? null; }
  /** Push a circle of radius r out of everything it overlaps. Moves p in place. `feet`: how high it stands, for things climbed onto. `deep`: for swimmers, over how deep water they go. */
  resolve(p: { x: number; z: number }, r: number, feet = -1e9, deep?: number) {
    for (let pass = 0; pass < 3; pass++) {
      let hit = false;
      for (const c of this.near.get(cell(Math.floor(p.x / 4), Math.floor(p.z / 4))) ?? NONE) if (!(c.up !== undefined && feet > c.up - STEP) && push(c, p, r)) hit = true;
      for (const c of this.gates.values()) if (push(c, p, r)) hit = true;
      for (const c of this.loose) if (!(c.up !== undefined && feet > c.up - STEP) && push(c, p, r)) hit = true;
      if (this.wild) { if (p.x < INDOORS && ashore(p, deep)) hit = true; }
      else if (pondDist(p.x, p.z) < 1.06) {
        const e = 0.05, d = pondDist(p.x, p.z);
        const gx = pondDist(p.x + e, p.z) - d, gz = pondDist(p.x, p.z + e) - d, l = Math.hypot(gx, gz) || 1;
        const step = Math.min(0.3, ((1.06 - d) * e) / l);
        p.x += (gx / l) * step; p.z += (gz / l) * step; hit = true;
      }
      if (!hit) break;
    }
  }
  /** How far one gets from p walking `far` metres towards `a`. */
  private reach(p: { x: number; z: number }, r: number, a: number, far: number): number { const q = { x: p.x, z: p.z }; for (let d = 0; d < far; d += 0.1) { q.x += Math.sin(a) * 0.1; q.z += Math.cos(a) * 0.1; this.resolve(q, r); } return Math.hypot(q.x - p.x, q.z - p.z); }
  /** True where someone can walk off in no direction at all. */
  stuck(p: { x: number; z: number }, r: number): boolean { for (let i = 0; i < 16; i++) if (this.reach(p, r, i * Math.PI / 8, 0.8) > 0.4) return false; return true; }
  /** Boxed in from all sides, by a vehicle put down there or things too close together: step to the nearest place one can walk from. */
  free(p: { x: number; z: number }, r: number): boolean {
    if (!this.stuck(p, r)) return false;
    for (let d = 0.4; d < 6; d += 0.3) for (let i = 0, n = Math.ceil(d * 8); i < n; i++) { const a = i / n * Math.PI * 2, q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d }, x = q.x, z = q.z; this.resolve(q, r); if (Math.hypot(q.x - x, q.z - z) < 0.01 && !this.stuck(q, r)) { p.x = q.x; p.z = q.z; return true; } }
    return false;
  }
}

function push(c: Collider, p: { x: number; z: number }, r: number): boolean {
  if (c.t === 'c') {
    const dx = p.x - c.x, dz = p.z - c.z, m = c.r + r, d2 = dx * dx + dz * dz;
    if (d2 >= m * m) return false;
    const d = Math.sqrt(d2) || 1e-4;
    p.x = c.x + (dx / d) * m; p.z = c.z + (dz / d) * m;
    return true;
  }
  // three.js Y rotation: local x axis = (cos, -sin) in xz
  const co = Math.cos(c.rot), si = Math.sin(c.rot), dx = p.x - c.x, dz = p.z - c.z;
  const lx = dx * co - dz * si, lz = dx * si + dz * co;
  const qx = Math.max(-c.hx, Math.min(c.hx, lx)), qz = Math.max(-c.hz, Math.min(c.hz, lz));
  let nx = lx - qx, nz = lz - qz;
  const d2 = nx * nx + nz * nz;
  if (d2 >= r * r) return false;
  let ox: number, oz: number;
  if (d2 > 1e-9) { const d = Math.sqrt(d2); ox = qx + (nx / d) * r; oz = qz + (nz / d) * r; }
  else { // centre is inside: leave by the nearest side
    const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz);
    nx = Math.sign(lx) || 1; nz = Math.sign(lz) || 1;
    if (px < pz) { ox = nx * (c.hx + r); oz = lz; } else { ox = lx; oz = nz * (c.hz + r); }
  }
  p.x = c.x + ox * co + oz * si; p.z = c.z - ox * si + oz * co;
  return true;
}
