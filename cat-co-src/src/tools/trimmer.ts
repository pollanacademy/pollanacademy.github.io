import { bend, bolt, Builder, cyl, K, lathe, lattice, rbox, spline, surf, tube, type V3 } from './build.ts';
import { TOOL_SHAPE } from '../core/config.ts';
import { decalGeometry } from './decals.ts';
import type { Grip, MachineParts } from './machine.ts';
import { bagGeometry, cap, fins, M, muffler, pullGrip, recoil, strap } from './parts.ts';

/** Petrol brushcutter with bike handles and a catcher bag slung under the shaft. Head at z = -reach. */
export function buildTrimmer(): MachineParts {
  const Z = -TOOL_SHAPE.trimmer.reach, teal = surf(0x1d5a62, 0.38, 0, K.plastic), cream = surf(0xd8cdaf, 0.45, 0, K.plastic);
  const A: V3 = [0.2, 0.965, 0.1], H: V3 = [0, 0.112, Z + 0.035];
  const at = (t: number, up = 0, side = 0): V3 => [A[0] + (H[0] - A[0]) * t + side, A[1] + (H[1] - A[1]) * t + up, A[2] + (H[2] - A[2]) * t];
  const dx = H[0] - A[0], dy = H[1] - A[1], dz = H[2] - A[2], L = Math.hypot(dx, dy, dz);
  // group rotation that turns local -Z onto the shaft direction
  const yaw = Math.atan2(-dx, -dz), pitch = Math.asin(dy / L);
  const b = new Builder();
  const shaft = (z0: number, z1: number, r: number | ((t: number) => number), s: ReturnType<typeof surf>, seg = 18) => b.add(tube([at(z0), at(z0 + (z1 - z0) * 0.02), at(z0 + (z1 - z0) * 0.98), at(z1)], r, seg), s);
  shaft(0.04, 0.985, 0.0132, surf(0xa7a8a6, 0.34, 1, K.metal));
  shaft(0.08, 0.215, 0.0185, M.foam);
  const on = (t: number, fn: () => void, up = 0) => b.group({ p: at(t, up) }, () => b.group({ r: [0, yaw, 0] }, () => b.group({ r: [pitch, 0, 0] }, fn)));
  // coupling, clamps
  on(0.6, () => { b.add(lathe([[0, 0], [0.019, 0], [0.021, 0.01], [0.021, 0.05], [0.019, 0.06], [0, 0.06]], 20, 0.002), M.black, { p: [0, 0, 0.03], r: [-Math.PI / 2, 0, 0] }); b.add(rbox(0.018, 0.022, 0.03, 0.005, 0.003), M.black, { p: [0, 0.014, 0] }); cap(b, 0.0125, M.black, { p: [0.018, 0.02, 0], r: [0, 0, -Math.PI / 2] }); });
  // bike handle: clamp casting, bent bar, grips
  const ht = 0.31, hc = at(ht);
  on(ht, () => {
    b.add(rbox(0.056, 0.046, 0.062, 0.012, 0.005, 5), M.alloy, { p: [0, -0.02, 0] });
    b.add(rbox(0.05, 0.02, 0.056, 0.01, 0.004, 4), M.alloy, { p: [0, 0.027, 0] });
    for (const x of [-0.018, 0.018]) for (const z of [-0.02, 0.02]) b.add(bolt(0.0052), M.zinc, { p: [x, 0.047, z] });
  });
  const cx = hc[0] - 0.02, cy = hc[1] + 0.036, cz = hc[2] + 0.004;
  const bar: V3[] = [
    [cx - 0.295, 1.062, -0.548], [cx - 0.265, 1.066, -0.562], [cx - 0.155, 1.045, -0.645], [cx - 0.105, cy + 0.09, -0.59], [cx - 0.05, cy, cz],
    [cx + 0.05, cy, cz], [cx + 0.105, cy + 0.09, -0.59], [cx + 0.155, 1.045, -0.645], [cx + 0.265, 1.066, -0.562], [cx + 0.295, 1.062, -0.548]];
  b.add(tube(bend(bar, 0.045, 6), 0.0112, 14), surf(0x222426, 0.45, 0.1, K.paint));
  const gp = (s: number, t: number): V3 => { const a = bar[s < 0 ? 1 : 8], c = bar[s < 0 ? 2 : 7]; return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; };
  for (const s of [-1, 1]) {
    b.add(tube([gp(s, -0.2), gp(s, -0.17), gp(s, 0.72), gp(s, 0.76)], t => 0.0168 + 0.0007 * Math.cos(t * 75), 16), M.rubber);
    b.add(tube([gp(s, -0.24), gp(s, -0.2)], 0.0205, 16), M.rubber);
  }
  // throttle pod inside the right grip, trigger under the fingers
  { const p = gp(1, 0.93); b.add(rbox(0.04, 0.05, 0.044, 0.014, 0.006, 5), M.black, { p: [p[0], p[1] - 0.026, p[2]], r: [0, 0.55, 0.1] }); b.add(rbox(0.013, 0.006, 0.011, 0.003, 0.002), M.red, { p: [p[0], p[1] + 0.024, p[2] + 0.004], r: [0, 0.55, 0.1] });
    b.add(tube(spline([[p[0], p[1] - 0.02, p[2] - 0.01], [p[0] - 0.03, p[1] - 0.14, p[2] - 0.03], at(0.24, 0.05, 0.02), at(0.15, 0.03, 0.012), at(0.05, 0.05, 0.02)], 30), 0.0038, 8), M.cable); }
  for (const t of [0.15, 0.245, 0.52, 0.76]) shaft(t, t + 0.012, 0.0165, M.black, 14);
  // carry strap from the hanger, up toward the shoulder
  on(0.13, () => { b.add(rbox(0.03, 0.03, 0.02, 0.006, 0.003), M.zinc, { p: [0, 0.01, 0] }); b.add(tube(spline([[-0.012, 0.035, 0], [-0.012, 0.056, 0], [0.012, 0.056, 0], [0.012, 0.035, 0]], 12), 0.0036, 8), M.zinc); });
  { const q = at(0.13), h: V3 = [q[0], q[1] + 0.045, q[2] - 0.03]; b.add(strap(spline([h, [h[0] + 0.02, h[1] + 0.12, h[2] + 0.03], [0.19, 1.2, 0.04], [0.12, 1.42, 0.12]], 18), 0.042), surf(0x2a2b2c, 0.9, 0, K.bag)); }

  // gear head and guard
  const [gx, , gz] = H;
  b.group({ p: [gx, 0.118, gz], r: [0, yaw, 0] }, () => {
    b.add(lathe([[0, 0], [0.024, 0], [0.026, 0.012], [0.026, 0.05], [0.018, 0.062], [0, 0.064]], 24, 0.004), M.alloy, { p: [0, -0.02, -0.035] });
    b.add(tube([[0, 0.012, -0.03], [0, 0.018, -0.01], [0, 0.046, 0.05], [0, 0.058, 0.075]], t => 0.023 - 0.004 * t, 18), M.alloy);
    for (const x of [-1, 1]) for (const z of [0.02, 0.05]) b.add(bolt(0.0045), M.zinc, { p: [x * 0.02, 0.032 + z * 0.4, z], r: [0, 0, -x * Math.PI / 2] });
  });
  // moulded debris guard: a dished fan behind the line, with a skirt and a cutter blade
  const fan = (r0: number, r1: number, y0: number, y1: number, th: number, drop: number) => {
    const rows: V3[][] = [], N = 30, a0 = 0.32, a1 = Math.PI - 0.32;
    for (let i = 0; i <= N; i++) {
      const a = a0 + (a1 - a0) * i / N, ca = Math.cos(a), sa = Math.sin(a), e = Math.min(1, Math.min(i, N - i) / 3);
      const p = (r: number, y: number): V3 => [ca * r, y, sa * r];
      const R = r1 - 0.02 * (1 - e);
      rows.push([p(r0, y0), p((r0 + R) / 2, (y0 + y1) / 2 + 0.012), p(R - 0.008, y1 + 0.003), p(R, y1 - 0.006), p(R + 0.002, y1 - drop), p(R - 0.003, y1 - drop), p(R - 0.006, y1 - 0.012), p((r0 + R) / 2, (y0 + y1) / 2 + 0.012 - th), p(r0, y0 - th)]);
    }
    return lattice(rows, true);
  };
  b.add(fan(0.03, 0.27, 0.128, 0.104, 0.005, 0.045), M.black, { p: [0, 0, Z], r: [0, yaw, 0] });
  for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) b.add(rbox(0.006, 0.009, 0.19, 0.002, 0.002, 2), M.black, { p: [Math.sin(a + yaw) * 0.15, 0.121, Z + Math.cos(a + yaw) * 0.15], r: [0.1, a + yaw, 0] });
  b.add(rbox(0.05, 0.026, 0.0024, 0.001, 0.0008, 1), M.steel, { p: [0.232, 0.05, Z + 0.12], r: [0, -0.9, 0] });

  // corrugated hose from the guard to the catcher bag
  const hose: V3[] = [[-0.05, 0.13, Z + 0.18], [-0.055, 0.2, Z + 0.27], [-0.03, 0.29, Z + 0.45], [0.0, 0.37, Z + 0.75], [0.0, 0.43, Z + 1.03]];
  const hp = spline(hose, 170, true);
  b.add(tube(hp, t => 0.0235 + 0.0028 * Math.sin(t * 260), 12), surf(0x2b2d2d, 0.62, 0, K.plastic));
  b.add(tube([hp[0], hp[4]], 0.029, 18), M.black); b.add(tube([hp[164], hp[170]], 0.031, 18), M.black);
  const bagAt: V3 = [0.02, 0.53, Z + 1.0], bw = 0.24, bh = 0.34, bd = 0.27;
  b.add(tube(bend([[bagAt[0] - bw / 2, 0.508, bagAt[2] + 0.005], [bagAt[0] + bw / 2, 0.508, bagAt[2] + 0.005], [bagAt[0] + bw / 2, 0.508, bagAt[2] + 0.005 + bd], [bagAt[0] - bw / 2, 0.508, bagAt[2] + 0.005 + bd], [bagAt[0] - bw / 2, 0.508, bagAt[2]]], 0.04), 0.006, 10), M.zinc);
  for (const [t, z] of [[0.375, bagAt[2] + 0.23], [0.475, bagAt[2] + 0.05]]) { const p = at(t); b.add(strap(spline([[p[0] - 0.017, p[1], p[2]], [p[0] - 0.05, 0.56, z], [bagAt[0] - bw / 2 + 0.03, 0.512, z]], 8), 0.02), surf(0x6f5a36, 0.92, 0, K.bag)); b.add(strap(spline([[p[0] + 0.017, p[1], p[2]], [p[0] + 0.03, 0.56, z], [bagAt[0] + bw / 2 - 0.01, 0.512, z]], 8), 0.02), surf(0x6f5a36, 0.92, 0, K.bag)); }

  // engine, built upright then laid along the shaft: local -Z points down the shaft
  const e = new Builder();
  e.add(lathe([[0, -0.03], [0.034, -0.03], [0.05, 0.004], [0.06, 0.012], [0.06, 0.03], [0, 0.03]], 28, 0.004), M.black, { r: [Math.PI / 2, 0, 0], p: [0, 0, -0.02] });
  e.add(rbox(0.118, 0.12, 0.085, 0.03, 0.008, 6), teal, { p: [0, -0.052, 0.045] });
  fins(e, 0.043, 0.036, 8, 0.0082, { p: [0, 0.062, 0.045] });
  e.add(rbox(0.09, 0.075, 0.09, 0.022, 0.012, 6), teal, { p: [0, 0.095, 0.052] });
  for (let i = 0; i < 5; i++) e.add(rbox(0.054, 0.0045, 0.008, 0.002, 0.0015, 2), M.black, { p: [0, 0.169, 0.028 + i * 0.013] });
  e.add(tube(spline([[0, 0.16, 0.08], [0, 0.178, 0.1], [0.02, 0.16, 0.115]], 10), 0.0075, 10), M.black);
  recoil(e, 0.052, teal, { p: [0, 0.006, 0.097], r: [Math.PI / 2, 0, 0] });
  pullGrip(e, { p: [0.03, 0.05, 0.115], r: [0.4, 0, 0.6] });
  e.add(rbox(0.045, 0.07, 0.06, 0.014, 0.008, 5), cream, { p: [-0.08, 0.01, 0.045] });
  for (let i = 0; i < 4; i++) e.add(rbox(0.002, 0.036, 0.005, 0.001, 0.0007, 1), M.grey, { p: [-0.103, 0.027, 0.027 + i * 0.012] });
  muffler(e, 0.075, 0.07, 0.044, { p: [0.08, 0.015, 0.045], r: [0, Math.PI / 2, 0] });
  e.add([rbox(0.13, 0.062, 0.1, 0.03, 0.014, 6)], surf(0xd9d2be, 0.4, 0, K.plastic), { p: [0, -0.125, 0.045] });
  cap(e, 0.017, M.black, { p: [-0.055, -0.09, 0.075], r: [0, 0, 0.7] });
  e.add(tube(spline([[-0.03, -0.075, 0.085], [-0.07, -0.05, 0.1], [-0.075, 0.0, 0.08]], 12), 0.0032, 8), surf(0x8a7a3c, 0.4, 0, K.plastic));

  // line head
  const h = new Builder();
  h.add(lathe([[0, -0.034], [0.018, -0.034], [0.034, -0.026], [0.052, -0.014], [0.054, 0.004], [0.05, 0.012], [0.03, 0.018], [0, 0.018]], 32, 0.004), M.black);
  h.add(lathe([[0, 0], [0.02, 0], [0.02, 0.012], [0, 0.012]], 18, 0.002), M.zinc, { p: [0, 0.017, 0] });
  for (let i = 0; i < 12; i++) h.add(rbox(0.007, 0.012, 0.006, 0.002, 0.0015, 1), M.black, { p: [Math.sin(i * 0.5236) * 0.0525, -0.012, Math.cos(i * 0.5236) * 0.0525], r: [0, i * 0.5236, 0] });
  for (const s of [0, Math.PI]) h.add(cyl(0.006, 0.006, 12), M.zinc, { p: [Math.sin(s) * 0.05, -0.004, Math.cos(s) * 0.05], r: [Math.PI / 2, 0, s] });
  // trimmer line, unit length along X; scaled to the cutting width
  const l = new Builder(), nyl = surf(0xd07a22, 0.35, 0, K.plastic);
  for (const s of [-1, 1]) l.add(tube(spline([[s * 0.11, 0, 0], [s * 0.5, -0.004, s * 0.015], [s, -0.012, s * 0.06]], 8), 0.0034, 6, [1, 0.45]), nyl);

  const w: [V3, V3] = [[-0.16, -0.08, 1], [0.16, -0.08, 1]];
  const dir = (s: number): V3 => { const a = gp(s, 0), c = gp(s, 1); return [a[0] - c[0], a[1] - c[1], a[2] - c[2]]; };
  const grips: [Grip, Grip] = [{ p: gp(-1, 0.3), bar: dir(-1), wrist: w[0] }, { p: gp(1, 0.3), bar: dir(1), wrist: w[1] }];
  return {
    body: b.build(), engine: e.build(), engineAt: at(0.02), engineRot: [pitch, yaw, 0], wheels: [],
    decals: decalGeometry([
      { id: 'warn', p: [0.02 - 0.1, 0.1245, Z + 0.15], r: [-Math.PI / 2 + 0.1, 0, 0.5], w: 0.07 },
      { id: 'hazard', p: [0.075, 0.1265, Z + 0.16], r: [-Math.PI / 2 + 0.1, 0, -0.6], w: 0.07 },
    ]),
    engineDecals: decalGeometry([{ id: 'brandTrim', p: [0, 0.128, 0.0975], r: [0, 0, 0], w: 0.07 }]),
    bag: { empty: bagGeometry(bw, bh, bd, 0), full: bagGeometry(bw, bh, bd, 1), at: bagAt },
    baseWidth: 0.75, exhaust: [0.325, 0.95, 0.06], grips,
    head: { geo: h.build(), lines: l.build(), at: [0, 0.092, Z], tilt: 0.05 },
    shake: 0.0009, wear: 0.75,
  };
}
