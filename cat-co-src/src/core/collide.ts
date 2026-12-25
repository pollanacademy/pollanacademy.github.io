import { AREAS, TREES, YARD, pondDist, type AreaId, type Rect } from './layout.ts';

export type Collider = { t: 'c'; x: number; z: number; r: number } | { t: 'b'; x: number; z: number; hx: number; hz: number; rot: number };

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
    for (const [a, b] of parts) {
      const m = (a + b) / 2, h = (b - a) / 2;
      out.push(s.axis === 'x' ? { t: 'b', x: m, z: s.c, hx: h, hz: POST, rot: 0 } : { t: 'b', x: s.c, z: m, hx: POST, hz: h, rot: 0 });
    }
  }
  return out;
}

export class Collision {
  private solid: Collider[];
  private gates = new Map<AreaId, Collider>();
  constructor(extra: Collider[]) {
    this.solid = [...fenceBoxes(), ...TREES.map((t): Collider => ({ t: 'c', x: t.x, z: t.z, r: t.trunk * 1.15 })), ...extra];
    for (const a of AREAS) if (a.gate) {
      const g = a.gate, h = g.width / 2;
      this.gates.set(a.id, { t: 'b', x: g.x, z: g.z, hx: g.axis === 'x' ? h : POST, hz: g.axis === 'x' ? POST : h, rot: 0 });
    }
  }
  openGate(id: AreaId) { this.gates.delete(id); }

  /** Push a circle of radius r out of everything it overlaps. Moves p in place. */
  resolve(p: { x: number; z: number }, r: number) {
    for (let pass = 0; pass < 3; pass++) {
      let hit = false;
      for (const c of this.solid) if (push(c, p, r)) hit = true;
      for (const c of this.gates.values()) if (push(c, p, r)) hit = true;
      if (pondDist(p.x, p.z) < 1.06) {
        const e = 0.05, d = pondDist(p.x, p.z);
        const gx = pondDist(p.x + e, p.z) - d, gz = pondDist(p.x, p.z + e) - d, l = Math.hypot(gx, gz) || 1;
        const step = Math.min(0.3, ((1.06 - d) * e) / l);
        p.x += (gx / l) * step; p.z += (gz / l) * step; hit = true;
      }
      if (!hit) break;
    }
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
