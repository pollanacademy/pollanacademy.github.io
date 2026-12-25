import { bend, bolt, Builder, cyl, K, lathe, loft, plate, rbox, spline, surf, tube, type V3 } from './build.ts';
import { TOOL_SHAPE } from '../core/config.ts';
import { decalGeometry } from './decals.ts';
import type { Grip, MachineParts } from './machine.ts';
import { bagGeometry, cap, fins, M, muffler, pullGrip, recoil, spring, wheel } from './parts.ts';

/** Commercial walk-behind: fabricated floating deck out front, V-twin over chunky drive wheels. Deck centre z = -reach. */
export function buildPro(): MachineParts {
  const Z = -TOOL_SHAPE.pro.reach, C = Z + 0.8 /* drive axle */, W0 = 1.9, hw = W0 / 2 + 0.02, hd = 0.385;
  const yel = surf(0xeb9c00, 0.34, 0, K.paint), blk = surf(0x1c1d1f, 0.4, 0, K.paint);
  const b = new Builder();
  // welded plate deck: skirt, lip, flat top
  b.add(loft([[hw + 0.002, hd + 0.002, 0.05, 0.038], [hw + 0.006, hd + 0.006, 0.053, 0.041], [hw + 0.006, hd + 0.006, 0.053, 0.058], [hw + 0.001, hd + 0.001, 0.05, 0.061], [hw, hd, 0.05, 0.064], [hw, hd, 0.05, 0.132], [hw - 0.003, hd - 0.003, 0.048, 0.138], [hw - 0.012, hd - 0.012, 0.04, 0.140]], 6, false), yel, { p: [0, 0, Z], k: 'own' });
  // reinforcing channels across the top, front one takes the knocks
  for (const [z, w, h] of [[Z - 0.29, 0.05, 0.026], [Z + 0.31, 0.044, 0.03]]) b.add(loft([[hw - 0.03, w / 2, 0.006, 0.139], [hw - 0.03, w / 2, 0.006, 0.139 + h - 0.004], [hw - 0.033, w / 2 - 0.004, 0.005, 0.139 + h]], 3, false), yel, { p: [0, 0, z], k: 'own' });
  // belt cover running to the outer spindles
  b.add(loft([[0.74, 0.115, 0.1, 0.139], [0.742, 0.117, 0.1, 0.143], [0.742, 0.117, 0.1, 0.178], [0.732, 0.107, 0.095, 0.189], [0.71, 0.088, 0.08, 0.192]], 9, false), blk, { p: [0, 0, Z - 0.02], k: 'own' });
  for (const s of [-1, 1]) {
    b.add(lathe([[0, 0], [0.088, 0], [0.088, 0.006], [0.07, 0.012], [0.034, 0.014], [0.03, 0.03], [0, 0.032]], 32, 0.003), M.dark, { p: [s * 0.62, 0.191, Z - 0.02], k: s });
    b.add(bolt(0.013), M.zinc, { p: [s * 0.62, 0.22, Z - 0.02], k: s });
    for (let i = 0; i < 5; i++) b.add(bolt(0.006), M.zinc, { p: [s * 0.62 + Math.cos(i * 1.257) * 0.076, 0.198, Z - 0.02 + Math.sin(i * 1.257) * 0.076], k: s });
    for (const x of [0.3, 0.44]) for (const z of [-0.085, 0.085]) cap(b, 0.0125, M.black, { p: [s * x, 0.19, Z - 0.02 + z] });
    // anti-scalp rollers and side bumpers
    b.add(tube([[s * (hw - 0.18), 0.075, Z - hd - 0.032], [s * (hw - 0.09), 0.075, Z - hd - 0.032]], 0.03, 18), M.black, { k: s });
    b.add(rbox(0.016, 0.07, 0.06, 0.008, 0.003), yel, { p: [s * (hw - 0.2), 0.05, Z - hd - 0.022], k: s });
    b.add(rbox(0.016, 0.07, 0.06, 0.008, 0.003), yel, { p: [s * (hw - 0.07), 0.05, Z - hd - 0.022], k: s });
    b.add(rbox(0.012, 0.03, 0.5, 0.005, 0.003), M.rubber, { p: [s * (hw + 0.007), 0.078, Z], k: s });
    for (let i = 0; i < 5; i++) b.add(bolt(0.006), M.zinc, { p: [s * (hw - 0.05), 0.139, Z - 0.22 + i * 0.105], k: s });
    // grab loops
    b.add(tube(bend([[s * (hw - 0.09), 0.138, Z - 0.1], [s * (hw - 0.09), 0.2, Z - 0.1], [s * (hw - 0.09), 0.2, Z + 0.1], [s * (hw - 0.09), 0.138, Z + 0.1]], 0.03), 0.008, 10), M.chrome, { k: s });
    // caster arm reaching over the deck, fork and pivot
    const ax = 0.5;
    b.add(tube(bend([[s * 0.26, 0.3, C - 0.25], [s * 0.36, 0.3, Z + 0.24], [s * ax, 0.265, Z - 0.12], [s * ax, 0.265, Z - 0.49]], 0.09), 0.021, 14, [1.15, 0.85]), yel, {});
    b.add(lathe([[0, 0], [0.028, 0], [0.028, 0.075], [0.018, 0.085], [0, 0.085]], 20, 0.003), yel, { p: [s * ax, 0.225, Z - 0.5] });
    b.add(bolt(0.012), M.zinc, { p: [s * ax, 0.31, Z - 0.5] });
    b.add(tube(bend([[s * ax - 0.04, 0.09, Z - 0.53], [s * ax - 0.04, 0.215, Z - 0.505], [s * ax + 0.04, 0.215, Z - 0.505], [s * ax + 0.04, 0.09, Z - 0.53]], 0.024), 0.0095, 10, [1.5, 0.7]), blk);
    b.add(tube([[s * ax - 0.05, 0.09, Z - 0.53], [s * ax + 0.05, 0.09, Z - 0.53]], 0.008, 10), M.zinc);
    // deck lift links with springs and chain eyes
    b.add(tube([[s * 0.31, 0.31, Z + 0.43], [s * 0.4, 0.16, Z + 0.33]], 0.0085, 10), M.zinc);
    b.add(spring(0.0145, 0.12, 9, 0.0028), M.steel, { p: [s * 0.33, 0.165, Z + 0.36] });
  }
  // chassis
  b.add(loft([[0.27, 0.23, 0.03, 0.17], [0.285, 0.245, 0.035, 0.18], [0.285, 0.245, 0.035, 0.31], [0.28, 0.24, 0.032, 0.318], [0.26, 0.22, 0.02, 0.32]], 5), yel, { p: [0, 0, C - 0.07] });
  b.add(plate([[-0.25, -0.2], [0.25, -0.2], [0.25, 0.2], [-0.25, 0.2]], 0.012, 0.03), blk, { p: [0, 0.319, C - 0.08] });
  for (const s of [-1, 1]) { // axle housings and mud guards
    b.add(cyl(0.05, 0.09, 24), M.dark, { p: [s * 0.27, 0.195, C], r: [0, 0, -s * Math.PI / 2] });
    for (let i = 0; i < 5; i++) b.add(bolt(0.0085), M.chrome, { p: [s * 0.476, 0.195 + Math.cos(i * 1.257) * 0.045, C + Math.sin(i * 1.257) * 0.045], r: [0, 0, -s * Math.PI / 2] });
    const g: V3[] = []; for (let i = 0; i <= 14; i++) { const a = -0.5 + i / 14 * 2.1; g.push([s * 0.4, 0.195 + Math.cos(a) * 0.222, C - Math.sin(a) * 0.222]); }
    b.add(tube(g, 0.08, 14, [0.06, 1]), blk);
  }
  // poly fuel tank on the left, battery box on the right
  b.group({ p: [-0.345, 0.43, C - 0.03] }, () => {
    b.add(loft([[0.05, 0.12, 0.035, 0], [0.062, 0.135, 0.045, 0.012], [0.064, 0.137, 0.046, 0.12], [0.056, 0.128, 0.04, 0.145], [0.036, 0.105, 0.03, 0.152]], 7), surf(0x222426, 0.55, 0, K.plastic));
    cap(b, 0.031, M.red, { p: [0, 0.15, 0.045] });
  });
  b.group({ p: [0.345, 0.43, C - 0.03] }, () => { b.add(rbox(0.1, 0.11, 0.2, 0.014, 0.006, 4), M.black); b.add(rbox(0.106, 0.026, 0.206, 0.016, 0.006, 4), M.black, { p: [0, 0.1, 0] }); b.add(tube(spline([[0, 0.12, -0.05], [-0.03, 0.16, -0.06], [-0.09, 0.12, -0.05]], 10), 0.006, 8), M.red); });
  // uprights and swept chrome handlebar
  const uz = (y: number) => C + 0.16 + (y - 0.4) * (-0.64 - C - 0.16) / 0.54; // z of the uprights at height y
  for (const s of [-1, 1]) {
    b.add(tube(bend([[s * 0.262, 0.2, C + 0.14], [s * 0.262, 0.4, C + 0.16], [s * 0.255, 0.94, -0.64]], 0.05), 0.0185, 16, [1.2, 0.85]), yel);
    b.add(rbox(0.05, 0.13, 0.03, 0.01, 0.004), blk, { p: [s * 0.262, 0.2, C + 0.16] });
    for (const y of [0.235, 0.29]) b.add(bolt(0.009), M.chrome, { p: [s * 0.262, y, C + 0.176], r: [Math.PI / 2, 0, 0] });
  }
  const gy = 1.015;
  b.add(tube(bend([[-0.385, gy - 0.012, -0.532], [-0.1, gy, -0.635], [0.1, gy, -0.635], [0.385, gy - 0.012, -0.532]], 0.07, 8), 0.0135, 18), M.chrome);
  b.add(tube([[-0.25, 0.9, uz(0.9)], [0.25, 0.9, uz(0.9)]], 0.0125, 14), M.chrome);
  for (const s of [-1, 1]) {
    b.add(tube(bend([[s * 0.25, 0.91, uz(0.91)], [s * 0.245, 0.975, -0.63], [s * 0.2, gy - 0.004, -0.602]], 0.03), 0.0125, 12), M.chrome);
    const at = (t: number): V3 => [s * (0.16 + 0.225 * t), gy - 0.0025 - 0.0095 * t, -0.6135 + 0.0815 * t];
    b.add(tube([at(0.03), at(0.06), at(0.96), at(1.0)], t => 0.0172 + 0.0006 * Math.cos(t * 80), 18), M.rubber);
    b.add(tube([at(0.99), at(1.03)], 0.0215, 18), M.rubber);
    // brake lever in front of the grip, with its cable
    b.add(tube(spline([[s * 0.135, gy - 0.006, -0.655], [s * 0.2, gy - 0.004, -0.672], [s * 0.3, gy - 0.012, -0.63], [s * 0.38, gy - 0.02, -0.585]], 20), t => 0.0058 + (t > 0.94 ? 0.0025 : 0), 10, [0.7, 1.4]), M.chrome);
    b.add(rbox(0.03, 0.03, 0.042, 0.008, 0.004), M.black, { p: [s * 0.135, gy - 0.017, -0.645], r: [0, -s * 0.3, 0] });
    b.add(tube(spline([[s * 0.14, gy - 0.01, -0.67], [s * 0.17, 0.95, -0.73], [s * 0.235, 0.77, uz(0.77)], [s * 0.232, 0.45, uz(0.45)], [s * 0.25, 0.3, C + 0.07]], 32), 0.0042, 8), M.cable);
  }
  // instrument pod tilted to the operator
  b.group({ p: [0, 0.945, -0.675], r: [0.62, 0, 0] }, () => {
    b.add(loft([[0.085, 0.07, 0.02, -0.03], [0.1, 0.085, 0.026, -0.018], [0.104, 0.089, 0.028, 0.03], [0.1, 0.085, 0.025, 0.037], [0.092, 0.077, 0.02, 0.039]], 6), M.black);
    b.add(lathe([[0, 0], [0.012, 0], [0.012, 0.008], [0.009, 0.01], [0, 0.01]], 18, 0.001), M.chrome, { p: [0.052, 0.039, -0.02] });
    b.add(rbox(0.004, 0.016, 0.013, 0.002, 0.0012), M.black, { p: [0.052, 0.047, -0.02], r: [0, 0.5, 0] });
    b.add(rbox(0.01, 0.034, 0.016, 0.004, 0.003), M.red, { p: [-0.02, 0.037, 0.022], r: [0.3, 0, -0.35] });
    b.add(lathe([[0, 0], [0.015, 0], [0.018, 0.012], [0.014, 0.018], [0, 0.019]], 20, 0.002), surf(0xb8200f, 0.35, 0, K.plastic), { p: [0.052, 0.039, 0.026] });
  });
  // hopper frame
  const bagAt: V3 = [0, 0.61, C + 0.17], bw = 0.47, bh = 0.38, bd = 0.27;
  b.add(tube(bend([[-bw / 2, bagAt[1] - 0.028, bagAt[2]], [bw / 2, bagAt[1] - 0.028, bagAt[2]], [bw / 2, bagAt[1] - 0.028, bagAt[2] + bd], [-bw / 2, bagAt[1] - 0.028, bagAt[2] + bd], [-bw / 2, bagAt[1] - 0.028, bagAt[2] - 0.001]], 0.05), 0.0085, 10), M.chrome);
  b.add(loft([[0.1, 0.05, 0.03, 0], [0.105, 0.055, 0.032, 0.01], [0.105, 0.055, 0.032, 0.05], [0.09, 0.045, 0.028, 0.06]], 5), M.black, { p: [0, bagAt[1] - 0.06, bagAt[2] - 0.025], r: [0.9, 0, 0] });
  b.add(tube(spline([[-0.12, 0.15, Z + 0.35], [-0.2, 0.3, Z + 0.4], [-0.21, 0.48, C - 0.23], [-0.17, 0.59, C - 0.04], [-0.08, 0.58, C + 0.13]], 120, true), t => 0.045 + 0.0045 * Math.sin(t * 185), 16), surf(0x242626, 0.6, 0, K.plastic));

  // V-twin
  const e = new Builder();
  e.add(lathe([[0, 0], [0.125, 0], [0.125, 0.014], [0.105, 0.022], [0.105, 0.09], [0, 0.09]], 36, 0.004), M.alloy);
  for (const s of [-1, 1]) e.group({ p: [s * 0.03, 0.095, -0.02], r: [0, s * 0.72, 0] }, () => {
    fins(e, 0.062, 0.05, 9, 0.0105, { p: [0, 0, -0.07], r: [-Math.PI / 2, 0, 0] });
    e.add(rbox(0.128, 0.026, 0.108, 0.022, 0.008, 5), M.chrome, { p: [0, 0, -0.163], r: [-Math.PI / 2, 0, 0] });
    for (const x of [-0.042, 0.042]) e.add(bolt(0.0065), M.zinc, { p: [x, 0, -0.189], r: [-Math.PI / 2, 0, 0] });
    e.add(tube(spline([[0.03, 0.04, -0.15], [0.03, 0.09, -0.15], [0, 0.13, -0.08]], 12), 0.0036, 8), M.cable);
    e.add(cyl(0.01, 0.035, 12), M.red, { p: [0.03, 0.03, -0.15] });
  });
  e.add(loft([[0.15, 0.135, 0.09, 0.115], [0.158, 0.143, 0.095, 0.12], [0.158, 0.143, 0.095, 0.135], [0.15, 0.135, 0.09, 0.141], [0.148, 0.133, 0.09, 0.205], [0.14, 0.126, 0.09, 0.226], [0.118, 0.105, 0.088, 0.238], [0.1, 0.095, 0.088, 0.241]], 10, false), blk);
  e.add(loft([[0.1512, 0.1362, 0.0906, 0.168], [0.1512, 0.1362, 0.0906, 0.186]], 10, false, false), yel);
  recoil(e, 0.084, blk, { p: [0, 0.24, 0.012] });
  // canister air filter across the front
  e.group({ p: [-0.115, 0.268, -0.105], r: [0, 0, -Math.PI / 2] }, () => {
    e.add(lathe([[0, 0], [0.046, 0], [0.048, 0.016], [0.044, 0.022], [0.044, 0.18], [0.048, 0.186], [0.048, 0.2], [0.03, 0.212], [0, 0.213]], 32, 0.003), M.black);
    for (const y of [0.05, 0.15]) e.add(lathe([[0.0455, 0], [0.0465, 0], [0.0465, 0.01], [0.0455, 0.01]], 28, 0.0005), M.chrome, { p: [0, y, 0] });
  });
  e.add(rbox(0.05, 0.05, 0.05, 0.012, 0.004), M.alloy, { p: [0, 0.2, -0.13] });
  // chrome silencer with two header pipes
  e.group({ p: [0, 0.03, 0.165] }, () => {
    e.add(tube([[-0.15, 0.03, 0], [-0.142, 0.03, 0], [0.142, 0.03, 0], [0.15, 0.03, 0]], 0.036, 24), M.chrome);
    e.add(tube(bend([[0.12, 0.03, 0.02], [0.19, 0.03, 0.02], [0.205, 0.06, 0.02]], 0.03), 0.013, 14), M.chrome);
  });
  for (const s of [-1, 1]) e.add(tube(spline([[s * 0.12, 0.08, -0.12], [s * 0.185, 0.06, -0.02], [s * 0.17, 0.05, 0.1], [s * 0.12, 0.06, 0.155]], 18), 0.0125, 12), surf(0x8b7a62, 0.4, 1, K.metal));
  e.add(tube([[0.06, 0.07, 0.1], [0.1, 0.12, 0.15]], 0.01, 12), M.black); cap(e, 0.016, surf(0xd9a520, 0.5, 0, K.plastic), { p: [0.102, 0.12, 0.152], r: [0.7, 0, -0.6] });
  pullGrip(e, { p: [0.09, 0.225, 0.1], r: [0.9, 0.6, 0] });

  const w = new Builder();
  wheel(w, 0.195, 0.12, { rim: surf(0xeb9c00, 0.36, 0, K.paint), hubR: 0.1, blocks: 18, chunky: true });
  const dir = (s: number): V3 => [s * 0.225, -0.0095, 0.0815];
  const grips: [Grip, Grip] = [{ p: [-0.27, gy - 0.007, -0.574], bar: dir(-1), wrist: [-0.1, 0.16, 1] }, { p: [0.27, gy - 0.007, -0.574], bar: dir(1), wrist: [0.1, 0.16, 1] }];
  return {
    body: b.build(), engine: e.build(), engineAt: [0, 0.331, C - 0.07], wheel: w.build(),
    wheels: [-1, 1].flatMap(s => [{ x: s * 0.4, y: 0.195, z: C, r: 0.195, k: 0 }, { x: s * 0.5, y: 0.09, z: Z - 0.53, r: 0.09, k: 0, s: 0.09 / 0.195 }]),
    decals: decalGeometry([
      { id: 'hazardWide', p: [0.62, 0.1525, Z - 0.3155], r: [0, Math.PI, 0], w: 0.3, k: 0.9 },
      { id: 'warn', p: [0.77, 0.1405, Z - 0.16], r: [-Math.PI / 2, 0, 0], w: 0.12, k: 1 },
      { id: 'hazard', p: [-0.77, 0.1405, Z - 0.17], r: [-Math.PI / 2, 0, 0], w: 0.15, k: -1 },
      { id: 'brandPro', p: [0.4, 0.1925, Z - 0.02], r: [-Math.PI / 2, 0, 0], w: 0.26, k: 0.4 },
      { id: 'brandPro', p: [-0.38, 0.1925, Z - 0.02], r: [-Math.PI / 2, 0, 0], w: 0.26, k: -0.4 },
      { id: 'panel', p: [0, 0.9772, -0.6516], r: [0.62 - Math.PI / 2, 0, 0], w: 0.15 },
    ]),
    engineDecals: decalGeometry([
      { id: 'brandPro', p: [0, 0.182, 0.1345], r: [0, 0, 0], w: 0.16, h: 0.034 }, { id: 'model', p: [0.1505, 0.17, 0], r: [0, Math.PI / 2, 0], w: 0.08 },
    ]),
    bag: { empty: bagGeometry(bw, bh, bd, 0), full: bagGeometry(bw, bh, bd, 1), at: bagAt },
    baseWidth: W0, exhaust: [0.21, 0.43, C + 0.12], grips, shake: 0.0009, wear: 0.62,
  };
}
