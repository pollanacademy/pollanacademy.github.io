import { bend, bolt, Builder, cyl, K, lathe, loft, plate, rbox, spline, surf, tube, type V3 } from './build.ts';
import { TOOL_SHAPE } from '../core/config.ts';
import { decalGeometry } from './decals.ts';
import type { Grip, MachineParts } from './machine.ts';
import { bagGeometry, cap, engine, M, pullGrip, wheel } from './parts.ts';

/** Well-used push mower. Deck centre at z = -reach. */
export function buildMower(): MachineParts {
  const Z = -TOOL_SHAPE.mower.reach, W0 = 1.15, hw = W0 / 2 + 0.018, hd = 0.31;
  const red = surf(0x9e2b1e, 0.4, 0, K.paint), cream = surf(0xd9cba6, 0.42, 0, K.paint), tubeS = surf(0x25272a, 0.44, 0.1, K.paint);
  const b = new Builder();
  // pressed deck with rolled lip, shoulder and raised crown
  b.add(loft([[hw + 0.004, hd + 0.004, 0.12, 0.040], [hw + 0.011, hd + 0.011, 0.127, 0.044], [hw + 0.011, hd + 0.011, 0.127, 0.050], [hw + 0.003, hd + 0.003, 0.119, 0.055], [hw, hd, 0.116, 0.062], [hw - 0.003, hd - 0.003, 0.113, 0.122], [hw - 0.009, hd - 0.009, 0.107, 0.140], [hw - 0.022, hd - 0.022, 0.098, 0.153], [hw - 0.042, hd - 0.04, 0.088, 0.159], [hw - 0.07, hd - 0.066, 0.07, 0.161], [hw - 0.078, hd - 0.074, 0.066, 0.165], [hw - 0.086, hd - 0.082, 0.062, 0.176], [hw - 0.096, hd - 0.092, 0.056, 0.181], [hw - 0.12, hd - 0.115, 0.045, 0.182]], 8, false), red, { p: [0, 0, Z], k: 'own' });
  // pressed ribs on the shoulders, they slide out with the deck
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) b.add(rbox(0.014, 0.008, 0.3, 0.006, 0.003, 3), red, { p: [s * (0.27 + i * 0.05), 0.178, Z], k: s * (0.3 + i * 0.15) });
    // spindle housings and belt guard
    b.add(lathe([[0, 0], [0.074, 0], [0.074, 0.012], [0.052, 0.02], [0.05, 0.044], [0.03, 0.05], [0, 0.05]], 28, 0.004), M.dark, { p: [s * 0.36, 0.181, Z + 0.03], k: s * 0.62 });
    for (let i = 0; i < 4; i++) b.add(bolt(0.0058), M.zinc, { p: [s * 0.36 + Math.cos(i * 1.571 + 0.78) * 0.062, 0.192, Z + 0.03 + Math.sin(i * 1.571 + 0.78) * 0.062], k: s * 0.62 });
    b.add(bolt(0.011), M.zinc, { p: [s * 0.36, 0.229, Z + 0.03], k: s * 0.62 });
    // wheel brackets with height quadrant
    for (const [z, y] of [[Z - 0.23, 0.095], [Z + 0.25, 0.115]]) {
      b.add(rbox(0.014, 0.11, 0.1, 0.02, 0.003, 4), M.dark, { p: [s * (hw + 0.006), y - 0.045, z], k: s });
      b.add(cyl(0.011, 0.075, 14), M.zinc, { p: [s * (hw - 0.01), y, z], r: [0, 0, -s * Math.PI / 2], k: s });
      b.add(bolt(0.009), M.zinc, { p: [s * (hw + 0.074), y, z], r: [0, 0, -s * Math.PI / 2], k: s });
    }
    b.add(tube(bend([[s * (hw + 0.012), 0.13, Z + 0.25], [s * (hw + 0.012), 0.21, Z + 0.28], [s * (hw + 0.03), 0.245, Z + 0.295]], 0.02), t => t > 0.75 ? 0.0095 : 0.005, 10, [1, 0.6]), M.dark, { k: s });
    for (let i = 0; i < 4; i++) b.add(bolt(0.0052), M.zinc, { p: [s * (hw - 0.055), 0.16, Z - 0.17 + i * 0.113], k: s });
  }
  // front bumper rail
  b.add(tube(bend([[-hw + 0.1, 0.1, Z - hd + 0.004], [-hw + 0.1, 0.1, Z - hd - 0.03], [hw - 0.1, 0.1, Z - hd - 0.03], [hw - 0.1, 0.1, Z - hd + 0.004]], 0.028), 0.0085, 12), M.steel, { k: 0 });
  // chute into the bag
  b.add(loft([[0.17, 0.05, 0.02, 0.165, 0, 0], [0.17, 0.056, 0.024, 0.24, 0, 0.035], [0.176, 0.064, 0.026, 0.32, 0, 0.14], [0.18, 0.066, 0.026, 0.38, 0, 0.27]], 4), M.black, { p: [0, 0, Z + 0.275] });
  b.add(plate([[-0.2, -0.03], [0.2, -0.03], [0.21, 0.03], [-0.21, 0.03]], 0.012, 0.01), M.dark, { p: [0, 0.172, Z + 0.25] });
  // handle: lower and upper tubes, folding knobs, crossbar
  const hx = 0.262, top: V3 = [hx, 1.0, -0.575], hb = Z + 0.225;
  /** z of the handle tubes at height y, and their lean. */
  const hz = (y: number) => hb + (y - 0.235) * (top[2] - hb) / (top[1] - 0.235), lean = Math.atan2(top[2] - hb, top[1] - 0.235);
  const path = (s: number): V3[] => [[s * hx, 0.165, hb - 0.03], [s * hx, 0.235, hb], [s * hx, 0.88, hz(0.88)]];
  for (const s of [-1, 1]) {
    b.add(tube(bend(path(s), 0.05), 0.0128, 14), tubeS);
    b.add(rbox(0.012, 0.1, 0.075, 0.02, 0.003, 4), M.dark, { p: [s * (hx + 0.016), 0.17, hb - 0.025] });
    for (const q of [0.04, 0.078]) b.add(bolt(0.0075), M.zinc, { p: [s * (hx + 0.022), 0.165 + q, hb - 0.022 + q * 0.4], r: [0, 0, -s * Math.PI / 2] });
    // fold joint
    b.add(tube([[s * hx, 0.54, hz(0.54)], [s * hx, 0.64, hz(0.64)]], 0.0166, 14), M.black);
    b.group({ p: [s * (hx + 0.014), 0.59, hz(0.59)], r: [0, 0, -s * Math.PI / 2] }, () => cap(b, 0.021, M.black, {}));
    b.add(cyl(0.006, 0.05, 10), M.zinc, { p: [s * (hx + 0.014), 0.59, hz(0.59)], r: [0, 0, s * Math.PI / 2] });
  }
  b.add(tube(bend([[-hx, 0.875, hz(0.875)], [-hx, top[1], top[2]], [hx, top[1], top[2]], [hx, 0.875, hz(0.875)]], 0.055, 7), 0.0128, 14), tubeS);
  b.add(tube([[-hx, 0.7, hz(0.7)], [hx, 0.7, hz(0.7)]], 0.0095, 12), tubeS);
  // foam grips with a worn seam
  for (const s of [-1, 1]) b.add(tube([[s * 0.062, top[1], top[2]], [s * 0.1, top[1], top[2]], [s * 0.2, top[1], top[2]], [s * 0.206, top[1], top[2]]], t => 0.0172 + 0.0006 * Math.sin(t * 60), 16), M.foam);
  // safety bail lying against the grip
  b.add(tube(bend([[-hx + 0.012, 0.94, hz(0.94)], [-hx + 0.03, 1.018, -0.62], [hx - 0.03, 1.018, -0.62], [hx - 0.012, 0.94, hz(0.94)]], 0.03), 0.0052, 10), surf(0xb02a1c, 0.4, 0, K.paint));
  // throttle box and cables down to the engine
  b.group({ p: [hx - 0.004, 0.84, hz(0.84)], r: [lean, 0, 0] }, () => {
    b.add(rbox(0.05, 0.1, 0.044, 0.012, 0.005, 5), M.black, { p: [-0.002, -0.05, 0.012] });
    b.add(rbox(0.007, 0.032, 0.014, 0.003, 0.002, 2), M.red, { p: [-0.012, 0.0, 0.03], r: [0.8, 0, 0] });
  });
  b.add(tube(spline([[hx - 0.01, 0.8, hz(0.8)], [hx - 0.03, 0.65, hz(0.65)], [hx - 0.02, 0.44, hz(0.44)], [hx - 0.06, 0.36, Z + 0.29], [0.14, 0.33, Z + 0.12]], 30), 0.0036, 8), M.cable);
  b.add(tube(spline([[-hx + 0.02, 0.93, hz(0.93)], [-hx + 0.012, 0.75, hz(0.75)], [-hx + 0.03, 0.5, hz(0.5)], [-0.2, 0.36, Z + 0.28], [-0.12, 0.3, Z + 0.11]], 30), 0.0036, 8), M.cable);
  for (const y of [0.76, 0.42]) for (const s of [-1, 1]) b.add(tube([[s * hx, y - 0.005, hz(y - 0.005)], [s * hx, y + 0.005, hz(y + 0.005)]], 0.0155, 12), M.black);
  // rope guide and pull handle parked on the right tube
  b.add(tube(spline([0.655, 0.66, 0.674, 0.671].map((y, i): V3 => [hx - (i % 3 ? 0.035 : 0.004), y, hz(y)]), 12), 0.0035, 8), M.zinc);
  pullGrip(b, { p: [hx - 0.022, 0.685, hz(0.685)], r: [lean, 0, 0] });
  b.add(tube(spline([[hx - 0.022, 0.67, hz(0.67)], [hx - 0.045, 0.52, hz(0.52)], [0.12, 0.42, Z + 0.13]], 14), 0.0024, 6), surf(0xc9bfa2, 0.9, 0, K.cloth));

  // rigid bag lid with carry handle
  const bagAt: V3 = [0, 0.47, Z + 0.54], bw = 0.44, bh = 0.33, bd = 0.46;
  b.add(loft([[bw / 2 - 0.004, bd / 2 - 0.004, 0.05, 0], [bw / 2 + 0.006, bd / 2 + 0.006, 0.055, 0.004], [bw / 2 + 0.006, bd / 2 + 0.006, 0.055, 0.018], [bw / 2 - 0.006, bd / 2 - 0.006, 0.05, 0.027], [bw / 2 - 0.03, bd / 2 - 0.03, 0.04, 0.03], [bw / 2 - 0.036, bd / 2 - 0.036, 0.036, 0.026], [bw / 2 - 0.05, bd / 2 - 0.05, 0.03, 0.026]], 6), M.black, { p: [0, bagAt[1] - 0.013, bagAt[2] + bd / 2] });
  for (let i = 0; i < 7; i++) b.add(rbox(0.25, 0.006, 0.012, 0.004, 0.002, 2), M.grey, { p: [0, bagAt[1] + 0.012, bagAt[2] + 0.075 + i * 0.024] });
  b.add(tube(bend([[-0.075, bagAt[1] + 0.01, bagAt[2] + 0.31], [-0.07, bagAt[1] + 0.047, bagAt[2] + 0.315], [0.07, bagAt[1] + 0.047, bagAt[2] + 0.315], [0.075, bagAt[1] + 0.01, bagAt[2] + 0.31]], 0.022), 0.0095, 12, [0.8, 1.2]), M.black);

  const grips: [Grip, Grip] = [
    { p: [-0.142, top[1], top[2]], bar: [-1, 0, 0], wrist: [-0.02, 0.18, 1] },
    { p: [0.142, top[1], top[2]], bar: [1, 0, 0], wrist: [0.02, 0.18, 1] },
  ];
  const e = new Builder();
  engine(e, cream, red);
  const w = new Builder();
  wheel(w, 0.115, 0.048, { rim: surf(0xcfc4a4, 0.5, 0, K.paint), blocks: 34 });
  const wx = hw + 0.046;
  return {
    body: b.build(), engine: e.build(), engineAt: [0, 0.18, Z + 0.01],
    wheel: w.build(),
    wheels: [-1, 1].flatMap(s => [{ x: s * wx, y: 0.095, z: Z - 0.23, r: 0.095, k: s, s: 0.095 / 0.115 }, { x: s * wx, y: 0.115, z: Z + 0.25, r: 0.115, k: s }]),
    decals: decalGeometry([
      { id: 'warn', p: [0.44, 0.1835, Z - 0.1], r: [-Math.PI / 2, 0, 0], w: 0.1, k: 0.8 },
      { id: 'hazard', p: [-0.44, 0.1835, Z - 0.13], r: [-Math.PI / 2, 0, 0], w: 0.12, k: -0.8 },
      { id: 'spec', p: [-0.15, bagAt[1] + 0.017, bagAt[2] + 0.325], r: [-Math.PI / 2, 0, 0], w: 0.09 },
      { id: 'choke', p: [hx - 0.006, 0.84 + 0.0506 * Math.cos(lean) - 0.012 * Math.sin(lean), hz(0.84) + 0.0506 * Math.sin(lean) + 0.012 * Math.cos(lean)], r: [lean - Math.PI / 2, 0, 0], w: 0.04 },
    ]),
    engineDecals: decalGeometry([
      { id: 'brandMow', p: [0, 0.158, 0.1262], r: [0, 0, 0], w: 0.15, h: 0.034 },
      { id: 'model', p: [0.1801, 0.12, 0.008], r: [0, Math.PI / 2, 0], w: 0.09 },
      { id: 'oil', p: [0.142, 0.2002, -0.034], r: [-Math.PI / 2, 0, 0], w: 0.036 },
      { id: 'hot', p: [-0.142, 0.1912, -0.052], r: [-Math.PI / 2, 0, 0.1], w: 0.036 },
    ]),
    bag: { empty: bagGeometry(bw, bh, bd, 0), full: bagGeometry(bw, bh, bd, 1), at: bagAt },
    baseWidth: W0, exhaust: [0.2, 0.24, Z - 0.17], grips, shake: 0.0011, wear: 1,
  };
}
