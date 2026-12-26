/** The round map of the display. It turns with the player and is drawn from squares of a source, so the same map works for a small town and for a whole island. */
import { clear, type Turn } from '../core/route.ts';

export interface Box { x0: number; z0: number; x1: number; z1: number }
/** What the map is drawn from. Today the town (townmap.ts); any other plan of the world can take its place. */
export interface MapSource {
  /** Colour where nothing is drawn yet. */
  readonly ground: string;
  /** Draws everything that touches `box`. The context is set up so that one unit is one metre, x to the right and z down; what falls outside the box is cut off. */
  paint(g: CanvasRenderingContext2D, box: Box): void;
}
export interface Mark { x: number; z: number; kind: 'goal' | 'job' | 'mine' | 'friend' | 'police' | 'search'; /** metres, of the ring where they search */ r?: number; /** a friend's */ colour?: string }
export interface Eye { x: number; z: number; /** where the camera looks */ yaw: number }

/** The one accent colour, as in look.css. */
/** The colour of each seat in a room of friends; the same as --rm-1 to --rm-6 in src/room/panel.css. */
export const SEAT = ['#fff', '#ff8fa3', '#7fd4ff', '#b6e36a', '#ffb45c', '#cfa7ff', '#5fe0c0'];
const ACCENT = '#f0bf4c';
/** Metres along one square, and dots per metre. */
const SIDE = 64, DOTS = 4, KEEP = 30;

/** Metres in the world to pixels from the middle of the map: up is where the camera looks. */
export function project(dx: number, dz: number, yaw: number, scale: number): [number, number] { const s = Math.sin(yaw), c = Math.cos(yaw); return [(dx * c - dz * s) * scale, (dx * s + dz * c) * scale]; }
/** Too far away for the window: held at its rim, still in the right direction. */
export function rim(x: number, y: number, r: number): [number, number, boolean] { const d = Math.hypot(x, y); return d <= r ? [x, y, false] : [(x / d) * r, (y / d) * r, true]; }
/** What of the way still lies ahead: from its nearest point to the player onward. */
export function ahead(way: readonly Turn[], x: number, z: number): Turn[] {
  let at = 0, best = 1e9, px = x, pz = z;
  for (let i = 0; i + 1 < way.length; i++) { const a = way[i], b = way[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = l ? Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / l)) : 0, qx = a.x + dx * t, qz = a.z + dz * t, d = Math.hypot(qx - x, qz - z); if (d < best) { best = d; at = i; px = qx; pz = qz; } }
  const walks = way.slice(0, at + 1).some(p => p.foot), first: Turn = walks ? { x: px, z: pz, foot: true } : { x: px, z: pz };
  return [first, ...way.slice(at + 1)];
}
/** The same, joined to the player: it leaves the arrow at a slant and meets the way a little further on, unless a house or the fountain lies between. */
export function hence(way: readonly Turn[], x: number, z: number): Turn[] {
  const l = ahead(way, x, z), off = Math.hypot(l[0].x - x, l[0].z - z), me: Turn = l[0].foot ? { x, z, foot: true } : { x, z }; if (off < 0.2) return l;
  let go = off * 1.6, i = 0; while (i + 1 < l.length - 1 && Math.hypot(l[i + 1].x - l[i].x, l[i + 1].z - l[i].z) < go) { go -= Math.hypot(l[i + 1].x - l[i].x, l[i + 1].z - l[i].z); i++; }
  const a = l[i], b = l[i + 1]; if (!b) return [me, ...l]; const k = Math.min(1, go / (Math.hypot(b.x - a.x, b.z - a.z) || 1)), m: Turn = { ...a, x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
  return clear(x, z, m.x, m.z) ? [me, m, ...l.slice(i + 1)] : [me, ...l];
}
/** The squares a round window needs, nearest first, as [column, row]. */
export function squares(x: number, z: number, reach: number): [number, number][] {
  const out: [number, number, number][] = [], lo = (v: number) => Math.floor((v - reach) / SIDE), hi = (v: number) => Math.floor((v + reach) / SIDE);
  for (let i = lo(x); i <= hi(x); i++) for (let k = lo(z); k <= hi(z); k++) { const nx = Math.max(i * SIDE, Math.min(x, (i + 1) * SIDE)), nz = Math.max(k * SIDE, Math.min(z, (k + 1) * SIDE)), d = Math.hypot(nx - x, nz - z); if (d < reach) out.push([i, k, d]); }
  return out.sort((a, b) => a[2] - b[2]).map(([i, k]) => [i, k]);
}

export class RoundMap {
  readonly canvas = document.createElement('canvas');
  private g = this.canvas.getContext('2d')!;
  private kept = new Map<string, HTMLCanvasElement>();
  private source: MapSource;
  constructor(source: MapSource) { this.source = source; this.canvas.setAttribute('aria-hidden', 'true'); }
  /** Another plan of the world. */
  use(source: MapSource): void { this.source = source; this.kept.clear(); }

  private square(i: number, k: number, may: boolean): HTMLCanvasElement | null {
    const key = `${i},${k}`; let c = this.kept.get(key);
    if (c) { this.kept.delete(key); this.kept.set(key, c); return c; } // the last one used is last
    if (!may) return null;
    c = document.createElement('canvas'); c.width = c.height = SIDE * DOTS; const g = c.getContext('2d')!, x0 = i * SIDE, z0 = k * SIDE;
    g.fillStyle = this.source.ground; g.fillRect(0, 0, c.width, c.height); g.setTransform(DOTS, 0, 0, DOTS, -x0 * DOTS, -z0 * DOTS); this.source.paint(g, { x0, z0, x1: x0 + SIDE, z1: z0 + SIDE });
    this.kept.set(key, c); for (const old of this.kept.keys()) { if (this.kept.size <= KEEP) break; this.kept.delete(old); }
    return c;
  }

  /** The way to the goal along the streets: solid, and dotted where one walks the rest. The thin dark edge comes first. */
  private way(all: readonly Turn[], u: number, scale: number): void {
    const { g } = this, k = all.findIndex(p => p.foot), parts: [readonly Turn[], boolean][] = k < 0 ? [[all, false]] : [[all.slice(0, k + 1), false], [all.slice(k), true]]; g.lineJoin = g.lineCap = 'round';
    for (const [c, w] of [['rgb(12 18 16 / .8)', 6.8], [ACCENT, 4.2]] as const) for (const [line, dots] of parts) {
      if (line.length < 2) continue; g.beginPath(); g.moveTo(line[0].x, line[0].z);
      for (let i = 1; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], p = line[i - 1], r = Math.min(2.5, Math.hypot(a.x - p.x, a.z - p.z) / 2, Math.hypot(b.x - a.x, b.z - a.z) / 2); g.arcTo(a.x, a.z, b.x, b.z, r); }
      const e = line[line.length - 1]; g.lineTo(e.x, e.z); g.setLineDash(dots ? [0.01, (7.5 * u) / scale] : []); g.strokeStyle = c; g.lineWidth = (w * u) / scale; g.stroke();
    }
    g.setLineDash([]);
  }

  /** `size` in dots, `reach` in metres from the middle to the rim. True once every square it needs is there; it makes one new one a call, three when it starts. */
  draw(size: number, p: Eye, reach: number, marks: readonly Mark[], way: readonly Turn[] | null = null): boolean {
    const { g, canvas } = this, R = size / 2, scale = R / reach, u = size / 190; if (canvas.width !== size) canvas.width = canvas.height = size;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = this.source.ground; g.fillRect(0, 0, size, size);
    g.translate(R, R); g.rotate(p.yaw); g.scale(scale, scale); g.translate(-p.x, -p.z);
    let left = this.kept.size ? 1 : 3, all = true;
    // a hair wider than they are, or the turned squares show their seams
    for (const [i, k] of squares(p.x, p.z, reach)) { const had = this.kept.has(`${i},${k}`), c = this.square(i, k, left > 0); if (!had && c) left--; if (c) g.drawImage(c, i * SIDE - 0.06, k * SIDE - 0.06, SIDE + 0.12, SIDE + 0.12); else all = false; }
    if (way && way.length > 1) this.way(hence(way, p.x, p.z), u, scale);
    g.setTransform(1, 0, 0, 1, R, R); g.strokeStyle = 'rgb(12 18 16 / .85)';
    for (const m of [...marks].reverse()) { // the goal is the first one and lies on top
      const [mx, my] = project(m.x - p.x, m.z - p.z, p.yaw, scale), [x, y] = rim(mx, my, R - size * 0.055); g.beginPath();
      if (m.kind === 'goal') { g.arc(x, y, 6 * u, 0, 7); g.lineWidth = 3.4 * u; g.stroke(); g.fillStyle = ACCENT; g.fill(); }
      else if (m.kind === 'mine') { g.arc(x, y, 3.6 * u, 0, 7); g.lineWidth = 4.6 * u; g.stroke(); g.save(); g.lineWidth = 2 * u; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
      else if (m.kind === 'search') { g.save(); g.beginPath(); g.arc(mx, my, m.r! * scale, 0, 7); g.fillStyle = 'rgb(70 130 255 / .16)'; g.fill(); g.lineWidth = 1.6 * u; g.strokeStyle = 'rgb(120 170 255 / .8)'; g.stroke(); g.restore(); }
      else if (m.kind === 'police') { g.arc(x, y, 4.8 * u, 0, 7); g.lineWidth = 3 * u; g.stroke(); g.fillStyle = m.colour!; g.fill(); }
      else if (m.kind === 'friend') { g.arc(x, y, 4.6 * u, 0, 7); g.lineWidth = 3 * u; g.stroke(); g.fillStyle = m.colour!; g.fill(); }
      else { g.arc(x, y, 3 * u, 0, 7); g.lineWidth = 2.4 * u; g.stroke(); g.fillStyle = '#fff'; g.fill(); }
    }
    return all;
  }
}
