/**
 * Light inside a room, worked out once per corner of the mesh: daylight from the windows goes into the shade channel, lamps and sunshine
 * thrown back by the floor into the warm channel. The sun itself falls in for real, with shadows.
 */
import * as THREE from 'three';
import { SUN_DIR } from '../env/atmosphere.ts';
import type { V3 } from '../world/kit.ts';
import { LAMP, onWall, type Home } from './home.ts';

interface Pane { p: V3[]; n: V3; area: number }
interface Glow { p: V3; n: V3 | null; k: number; r: number }
export interface Light {
  /** 0..1 daylight at a point; with a normal also by which way it faces */
  day(x: number, y: number, z: number, n?: V3): number;
  /** the same for lamps and thrown back sunshine */
  warm(x: number, y: number, z: number, n?: V3): number;
}
/** Where lamps hang, in the room's own measure. */
export const PENDANT = (h: Home): V3 => [LAMP(h).x, h.lux ? 3.1 : 2.2, LAMP(h).z];

export function roomLight(h: Home): Light {
  const panes: Pane[] = [], glows: Glow[] = [{ p: PENDANT(h), n: null, k: 0.05, r: 1.5 }, ...(h.lamps ?? []).map(([x, y, z, k, r]) => ({ p: [x, y, z] as V3, n: null, k, r }))];
  for (const o of h.openings) {
    const k = { open: 1, glass: 0.62, louvre: 0.42, vent: 0.2, front: 0, inner: 0 }[o.kind]; if (!k) continue;
    const q = onWall(h, o.wall, 0), n: V3 = [-Math.sin(q.yaw), 0, -Math.cos(q.yaw)], p: V3[] = [];
    for (const u of [-0.25, 0.25]) for (const v of [0.17, 0.5, 0.83]) { const s = onWall(h, o.wall, o.a + u * o.w); p.push([s.x, o.y + v * o.h, s.z]); }
    panes.push({ p, n, area: (o.w * o.h * k) / p.length });
    const into = -(n[0] * SUN_DIR.x + n[2] * SUN_DIR.z); // the patch of sun this window throws on the floor glows back up
    if (into > 0.1 && k > 0.3) { const c = onWall(h, o.wall, o.a), y = o.y + o.h / 2, t = y / SUN_DIR.y, x = c.x - SUN_DIR.x * t, z = c.z - SUN_DIR.z * t, f = Math.min(1, ...[[x, c.x, h.w / 2], [z, c.z, 0]].map(([v, from, hi]) => (hi && Math.abs(v) > hi ? (hi - Math.abs(from) + 1e-3) / (Math.abs(v - from) + 1e-3) : 1))); glows.push({ p: [c.x - SUN_DIR.x * t * f, y - SUN_DIR.y * t * f + 0.05, c.z - SUN_DIR.z * t * f], n: f < 1 ? null : [0, 1, 0], k: 0.05 * k * into, r: 1.1 }); }
  }
  return {
    day(x, y, z, n) {
      let e = 0; for (const w of panes) for (const [px, py, pz] of w.p) {
        const dx = px - x, dy = py - y, dz = pz - z, r2 = dx * dx + dy * dy + dz * dz + 0.02, r = Math.sqrt(r2), out = -(dx * w.n[0] + dy * w.n[1] + dz * w.n[2]) / r; if (out <= 0) continue;
        e += (w.area * out * (n ? Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / r) * 0.85 + 0.15 : 0.55)) / (r2 + w.area);
      }
      return Math.min(1, 0.36 + 0.92 * Math.sqrt(e));
    },
    warm(x, y, z, n) {
      let g = 0; for (const s of glows) { const dx = s.p[0] - x, dy = s.p[1] - y, dz = s.p[2] - z, r = Math.hypot(dx, dy, dz) + 1e-3; let k = s.k / (1 + (r / s.r) ** 2); if (n) k *= 0.35 + 0.65 * Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / r); if (s.n) k *= Math.max(0.1, -(dx * s.n[0] + dy * s.n[1] + dz * s.n[2]) / r); g += k; }
      return Math.sqrt(g);
    },
  };
}
export const at = (m: THREE.Matrix4, x: number, y: number, z: number): V3 => { const e = m.elements; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
