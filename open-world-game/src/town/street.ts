/** What the streets on the island share: places measured along a road, pavements with their kerbs, a frame for plants. */
import { along, type Road } from '../island/plan.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import type { Place } from './school.ts';

export type Side = 1 | -1;
/** A place beside a road looking at it: `out` metres from its middle line. */
export const beside = (r: Road, s: number, side: Side, out: number) => { const p = along(r, s, side * out); return { x: p.x, y: p.y, z: p.z, rot: Math.atan2(side * p.dz, -side * p.dx) }; };
export const at = (p: Place, x: number, z: number) => { const c = Math.cos(p.rot), s = Math.sin(p.rot); return { x: p.x + x * c + z * s, z: p.z - x * s + z * c }; };

/** Pavements from `edge` to `line` metres beside road `r`, `up` above it. */
export function paving(k: Kit, r: Road, edge: number, line: number, up: number) {
  const strip = (s0: number, s1: number, a: number, b: number, y: number) => { const n = Math.max(1, Math.round((s1 - s0) / 3)), st = k.n; for (let i = 0; i <= n; i++) for (const e of [Math.min(a, b), Math.max(a, b)]) { const p = along(r, s0 + ((s1 - s0) * i) / n, e); k.v(p.x, p.y + y, p.z, 0, 1, 0, p.x, p.z); } for (let i = 0; i < n; i++) { const q = st + i * 2; k.quad(q, q + 1, q + 3, q + 2); } };
  const kerb = (s0: number, s1: number, side: Side) => { for (let s = s0; s < s1 - 0.1; s += 4) { const p = along(r, s, side * (edge + 0.08)), q = along(r, Math.min(s1, s + 4), side * (edge + 0.08)); k.mat(L.stone, 0xcfcac0, { weather: 4 }).beam([p.x, p.y - 0.02, p.z], [q.x, q.y - 0.02, q.z], 0.18, 0.16, { b: 0.015 }); } };
  /** The pavement does not stop with a cut: its corner is rounded, with the kerb going round it. */
  const round = (s: number, dir: number, side: Side) => { const R0 = line + 0.4 - edge, n = k.detail > 0.6 ? 10 : 6, P = (a: number, q: number) => { const o = along(r, s + dir * Math.sin(a) * q, side * (edge + R0 - Math.cos(a) * q)); return [o.x, o.y + up, o.z] as V3; }, c = k.v(...P(0, 0), 0, 1, 0, ...([P(0, 0)[0], P(0, 0)[2]] as [number, number])), flip = dir * side < 0; let was = -1; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2, p = P(a, R0), v = k.v(...p, 0, 1, 0, p[0], p[2]); if (was >= 0) { if (flip) k.tri(c, was, v); else k.tri(c, v, was); } was = v; } k.mat(L.stone, 0xcfcac0, { weather: 4 }); for (let i = 0; i < n; i++) { const p = P((i / n) * Math.PI / 2, R0 + 0.02), q = P(((i + 1) / n) * Math.PI / 2, R0 + 0.02); p[1] -= 0.07; q[1] -= 0.07; k.beam(p, q, 0.18, 0.16, { b: 0 }); } };
  return { strip, kerb, round };
}
/** Plants are written in world space: this one turns what is written in a place's frame. */
export function turned(l: Plants, p: Place, to: Plants): Plants {
  const c = Math.cos(p.rot), s = Math.sin(p.rot), P = (v: V3): V3 => [p.x + v[0] * c + v[2] * s, (p.y ?? 0) + v[1], p.z - v[0] * s + v[2] * c], D = (v: V3): V3 => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  l.leaf = (a, d, up, ...o) => to.leaf(P(a), D(d), D(up), ...o); l.flower = (a, d, ...o) => to.flower(P(a), D(d), ...o); return l;
}
