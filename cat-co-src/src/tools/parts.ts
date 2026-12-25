/** Machine parts shared by the three tools. All sizes are metres. */
import * as THREE from 'three';
import { bend, bolt, cyl, lathe, lattice, loft, nub, rbox, spline, surf, tube, Builder, detail, K, type Ring, type V3 } from './build.ts';

export const M = {
  steel: surf(0x9a9892, 0.42, 1, K.metal), alloy: surf(0x8d8c88, 0.56, 1, K.metal), dark: surf(0x3a3a3b, 0.55, 0.9, K.metal),
  zinc: surf(0xb5b2a8, 0.36, 1, K.metal), chrome: surf(0xe2e4e6, 0.12, 1, K.chrome),
  black: surf(0x1d1e1f, 0.52, 0, K.plastic), grey: surf(0x4a4c4c, 0.6, 0, K.plastic), blackPaint: surf(0x1b1c1d, 0.42, 0, K.paint),
  rubber: surf(0x1f1f1e, 0.88, 0, K.rubber), foam: surf(0x232221, 0.95, 0, K.rubber), cable: surf(0x141414, 0.5, 0, K.plastic),
  red: surf(0xb3271c, 0.45, 0, K.plastic), cream: surf(0xe0d6bb, 0.5, 0, K.plastic),
  skin: surf(0xffffff, 0.82, 0, K.knit), sleeve: surf(0x8d3a2c, 0.93, 0, K.cloth),
};

/** Pneumatic or moulded wheel with tread blocks, axle along X, centred on the origin. */
export function wheel(b: Builder, r: number, w: number, o: { rim: ReturnType<typeof surf>; hubR?: number; blocks?: number; chunky?: boolean; spokes?: number }) {
  const h = w / 2, hr = o.hubR ?? r * 0.62, X: V3 = [0, 0, Math.PI / 2];
  const prof: [number, number][] = [[hr, -h * 0.72], [hr + (r - hr) * 0.35, -h * 0.98], [r * 0.93, -h * 0.94], [r * 0.985, -h * 0.7], [r, 0], [r * 0.985, h * 0.7], [r * 0.93, h * 0.94], [hr + (r - hr) * 0.35, h * 0.98], [hr, h * 0.72], [hr, -h * 0.72]];
  b.add(lathe(prof, 40, 0.004, 1), M.rubber, { r: X });
  const n = o.blocks ?? 30, th = r * 0.045 + 0.002;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    b.group({ r: [a, 0, 0] }, () => {
      if (o.chunky) { // angled turf lugs
        for (const s of [-1, 1]) b.add(nub(h * 0.86, th * 2.2, r * 0.1, 0.004), M.rubber, { p: [s * h * 0.46, r - th * 0.9, s * r * 0.045], r: [0, s * 0.5, 0] });
      } else if (detail() < 0.6) b.add(nub(w * 0.9, th * 1.6, r * 0.1, 0.0018), M.rubber, { p: [0, r - th * 0.85, 0] });
      else for (const s of [-1, 0, 1]) b.add(nub(w * 0.27, th * 1.6, r * 0.115, 0.0018), M.rubber, { p: [s * w * 0.32, r - th * 0.8 - Math.abs(s) * 0.0012, (s === 0 ? 0.5 : 0) * r * 0.2] });
    });
  }
  // rim dish, hub and spokes on both faces
  for (const s of [-1, 1]) b.group({ r: [0, 0, -s * Math.PI / 2] }, () => {
    b.add(lathe([[0, h * 0.45], [hr * 0.36, h * 0.45], [hr * 0.44, h * 0.18], [hr * 0.8, h * 0.18], [hr * 0.9, h * 0.72], [hr * 1.03, h * 0.8], [hr * 1.03, 0]], 32, 0.003, 1), o.rim);
    const k = o.spokes ?? 5;
    for (let i = 0; i < k; i++) b.add(rbox(hr * 0.16, h * 0.34, hr * 0.62, 0.004, 0.003, 1), o.rim, { p: [Math.sin(i / k * 6.2832) * hr * 0.56, h * 0.14, Math.cos(i / k * 6.2832) * hr * 0.56], r: [0, i / k * 6.2832, 0] });
    b.add(lathe([[0, 0], [hr * 0.24, 0], [hr * 0.22, h * 0.34], [hr * 0.1, h * 0.42], [0, h * 0.42]], 20, 0.002), M.black, { p: [0, h * 0.44, 0] });
  });
}

/** Stack of cooling fins, up along Y. */
export function fins(b: Builder, hw: number, hd: number, n: number, pitch: number, o: { p?: V3; r?: V3 }) {
  b.group(o, () => {
    b.add(rbox(hw * 1.5, n * pitch, hd * 1.5, 0.012, 0.003, 2), M.alloy);
    for (let i = 0; i < n; i++) b.add(rbox(hw * 2, pitch * 0.42, hd * 2, 0.012, 0.0008, 3), M.alloy, { p: [0, i * pitch, 0] });
  });
}

/** Round recoil starter: vented cover, centre cap, rope and T-handle. Faces +Y. */
export function recoil(b: Builder, r: number, body: ReturnType<typeof surf>, o: { p?: V3; r?: V3 }, rope?: V3[]) {
  b.group(o, () => {
    b.add(lathe([[0, 0.006], [r * 0.93, 0.006], [r, -0.004], [r * 1.01, -0.02]], 40, 0.004), M.blackPaint);
    const n = detail() < 0.6 ? 16 : 26;
    for (let i = 0; i < n; i++) b.add(nub(0.0052, 0.007, r * 0.44, 0.0015), body, { p: [Math.sin(i / n * 6.2832) * r * 0.66, 0.005, Math.cos(i / n * 6.2832) * r * 0.66], r: [0, i / n * 6.2832 + 0.35, 0] });
    b.add(lathe([[r * 0.86, 0.004], [r * 0.86, 0.013], [r * 1.0, 0.012], [r * 1.05, 0.002], [r * 1.05, -0.02]], 40, 0.004), body);
    b.add(lathe([[0, 0.004], [r * 0.46, 0.004], [r * 0.46, 0.014], [r * 0.36, 0.019], [0, 0.019]], 32, 0.003), body);
    for (let i = 0; i < 3; i++) b.add(bolt(0.0052), M.zinc, { p: [Math.sin(i * 2.094 + 0.5) * r * 0.95, 0.012, Math.cos(i * 2.094 + 0.5) * r * 0.95] });
  });
  if (rope) {
    b.add(tube(spline(rope, 12), 0.0024, 6), surf(0xc9bfa2, 0.9, 0, K.cloth));
  }
}
export function pullGrip(b: Builder, o: { p?: V3; r?: V3 }) {
  b.group(o, () => {
    b.add(tube([[-0.034, 0, 0], [-0.02, 0.001, 0], [0, 0.002, 0], [0.02, 0.001, 0], [0.034, 0, 0]], t => 0.0085 + 0.0018 * Math.cos((t - 0.5) * 9), 12, [1, 1.25]), M.black);
    b.add(cyl(0.006, 0.018, 10), M.black, { p: [0, -0.018, 0] });
  });
}

/** Silencer with a pressed heat shield. Long axis X, sits on Y = 0. */
export function muffler(b: Builder, w: number, h: number, d: number, o: { p?: V3; r?: V3 }) {
  b.group(o, () => {
    b.add(rbox(w, h, d, d * 0.42, 0.008, 6), surf(0x55504a, 0.72, 0.8, K.metal));
    b.add(tube(bend([[w * 0.28, h * 0.5, d * 0.3], [w * 0.28, h * 0.5, d * 0.75], [w * 0.5, h * 0.5, d * 0.95]], 0.02), 0.011, 12), surf(0x3f3935, 0.8, 0.8, K.metal));
    b.group({ p: [0, h * 0.06, d * 0.5 + 0.006] }, () => {
      b.add(rbox(w * 0.86, h * 0.9, 0.004, 0.002, 0.0012, 2), M.zinc);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) b.add(rbox(w * 0.075, h * 0.17, 0.003, 0.0014, 0.0008, 1), surf(0x0c0b0a, 0.95, 0, K.rubber), { p: [(i - 2.5) * w * 0.135, h * (0.12 + j * 0.26), 0.0035] });
    });
    for (const s of [-1, 1]) b.add(bolt(0.005), M.steel, { p: [s * w * 0.38, h * 0.5, d * 0.5 + 0.008], r: [Math.PI / 2, 0, 0] });
  });
}

/** Filler cap with grip ridges. */
export function cap(b: Builder, r: number, s: ReturnType<typeof surf>, o: { p?: V3; r?: V3 }) {
  b.group(o, () => {
    b.add(lathe([[0, 0], [r, 0], [r, r * 0.55], [r * 0.86, r * 0.7], [r * 0.4, r * 0.7], [r * 0.3, r * 0.6], [0, r * 0.6]], 28, 0.0015), s);
    if (detail() >= 0.6) for (let i = 0; i < 16; i++) b.add(nub(r * 0.14, r * 0.5, r * 0.12, 0.0008), s, { p: [Math.sin(i / 16 * 6.2832) * r, r * 0.03, Math.cos(i / 16 * 6.2832) * r], r: [0, i / 16 * 6.2832, 0] });
  });
}

/** Coil spring along Y. */
export function spring(r: number, h: number, turns: number, wire: number) {
  const p: V3[] = [];
  for (let i = 0; i <= turns * 10; i++) { const a = i / 10 * 6.2832; p.push([Math.cos(a) * r, i / (turns * 10) * h, Math.sin(a) * r]); }
  return tube(p, wire, 6);
}

/** Vertical shaft single-cylinder four-stroke, mounting face at Y = 0. About 0.27 m tall. */
export function engine(b: Builder, cover: ReturnType<typeof surf>, accent: ReturnType<typeof surf>) {
  b.add(lathe([[0, 0], [0.105, 0], [0.105, 0.012], [0.088, 0.02], [0.088, 0.075], [0, 0.075]], 32, 0.004), M.alloy);
  for (let i = 0; i < 6; i++) b.add(bolt(0.006), M.zinc, { p: [Math.sin(i * 1.047) * 0.097, 0.012, Math.cos(i * 1.047) * 0.097] });
  b.add(rbox(0.155, 0.06, 0.16, 0.03, 0.006), M.alloy, { p: [0, 0.045, 0.01] });
  fins(b, 0.066, 0.056, 9, 0.0092, { p: [0.0, 0.112, -0.075], r: [-Math.PI / 2, 0, 0] });
  b.add(rbox(0.12, 0.022, 0.098, 0.016, 0.005), M.alloy, { p: [0, 0.112, -0.158], r: [-Math.PI / 2, 0, 0] });
  for (const [x, y] of [[-0.046, 0.076], [0.046, 0.076], [-0.046, 0.148], [0.046, 0.148]]) b.add(bolt(0.006), M.zinc, { p: [x, y, -0.18], r: [-Math.PI / 2, 0, 0] });
  // plug, boot and lead
  b.add(lathe([[0, 0], [0.008, 0], [0.008, 0.02], [0.0055, 0.022], [0.0055, 0.04], [0, 0.04]], 12, 0.001), M.cream, { p: [0, 0.112, -0.18], r: [-Math.PI / 2, 0, 0] });
  b.add(tube(bend([[0, 0.112, -0.196], [0, 0.112, -0.226], [0.012, 0.14, -0.226]], 0.012), t => t < 0.7 ? 0.0105 : 0.008, 12), M.black);
  b.add(tube(spline([[0.012, 0.138, -0.226], [0.03, 0.18, -0.216], [0.05, 0.205, -0.16], [0.055, 0.2, -0.1]], 14), 0.0034, 8), M.cable);
  // blower housing: a pressed cover drawn over the flywheel
  const sh: Ring[] = [[0.112, 0.118, 0.07, 0.098, 0, 0.006], [0.121, 0.127, 0.076, 0.1, 0, 0.006], [0.121, 0.127, 0.076, 0.112, 0, 0.006], [0.115, 0.121, 0.074, 0.117, 0, 0.006], [0.114, 0.12, 0.074, 0.178, 0, 0.005], [0.11, 0.116, 0.074, 0.196, 0, 0.004], [0.098, 0.103, 0.076, 0.209, 0, 0.003], [0.082, 0.086, 0.076, 0.214, 0, 0]];
  b.add(loft(sh, 8, false), cover);
  b.add(loft([[0.1215, 0.1275, 0.0765, 0.138, 0, 0.006], [0.1175, 0.1235, 0.075, 0.1382, 0, 0.0055], [0.1175, 0.1235, 0.075, 0.1525, 0, 0.0055], [0.114, 0.12, 0.074, 0.153, 0, 0.0055]], 8, false, false), accent);
  recoil(b, 0.074, M.black, { p: [0, 0.213, 0] });
  // tank with a seam, cap and shut-off
  b.group({ p: [0.142, 0.092, 0.012] }, () => {
    b.add(loft([[0.028, 0.068, 0.02, 0], [0.036, 0.078, 0.026, 0.008], [0.038, 0.08, 0.028, 0.042], [0.041, 0.083, 0.03, 0.044], [0.041, 0.083, 0.03, 0.049], [0.038, 0.08, 0.028, 0.051], [0.037, 0.079, 0.028, 0.092], [0.029, 0.07, 0.024, 0.104], [0.018, 0.058, 0.016, 0.107]], 6), cover);
    cap(b, 0.0225, M.black, { p: [0, 0.105, 0.028] });
  });
  // air cleaner
  b.group({ p: [-0.15, 0.085, -0.03] }, () => {
    b.add(rbox(0.066, 0.105, 0.112, 0.018, 0.008, 5), M.black);
    for (let i = 0; i < 6; i++) b.add(rbox(0.003, 0.06, 0.007, 0.001, 0.0008, 1), M.grey, { p: [-0.0335, 0.022, -0.036 + i * 0.0145] });
    b.add(lathe([[0, 0], [0.011, 0], [0.012, 0.012], [0, 0.014]], 14, 0.002), M.grey, { p: [0, 0.104, 0] });
  });
  b.add(rbox(0.05, 0.044, 0.05, 0.01, 0.004), M.alloy, { p: [-0.112, 0.082, 0.05] });
  b.add(tube(spline([[-0.112, 0.1, 0.075], [-0.112, 0.08, 0.12], [0.02, 0.07, 0.15], [0.12, 0.085, 0.09]], 18), 0.004, 8), M.cable);
  muffler(b, 0.13, 0.07, 0.056, { p: [0.105, 0.03, -0.128], r: [0, Math.PI - 0.5, 0] });
  // oil filler
  b.add(tube([[-0.07, 0.05, 0.075], [-0.1, 0.1, 0.12], [-0.105, 0.118, 0.13]], 0.011, 12), M.black);
  cap(b, 0.0155, surf(0xd9a520, 0.5, 0, K.plastic), { p: [-0.107, 0.118, 0.132], r: [0.5, 0, 0.3] });
}

/** Grass bag. fill 0 = hanging in soft folds, 1 = stuffed tight. Origin at the front top edge centre, growing to +Z. */
export function bagGeometry(w: number, h: number, d: number, fill: number): THREE.BufferGeometry {
  const rows: V3[][] = [], N = detail() < 0.6 ? 14 : 20, C = detail() < 0.6 ? 32 : 48, e = 0.36, pw = (v: number) => Math.sign(v) * Math.abs(v) ** e;
  const depth = h * (0.72 + 0.32 * fill), slack = 1 - fill;
  for (let i = 0; i <= N; i++) {
    const ang = i / N * Math.PI, zz = (1 - Math.cos(ang)) / 2, end = i === 0 || i === N ? 0 : Math.sin(ang) ** 0.3, mid = Math.sin(Math.PI * zz) ** 0.7;
    rows.push(Array.from({ length: C }, (_, j): V3 => {
      const a = (j + 0.5) / C * Math.PI * 2, X = pw(Math.cos(a)), Y = pw(Math.sin(a));
      const low = Math.max(0, -Y), side = 1 - Math.abs(Y) ** 3, wall = Math.min(1, Math.max(0, 0.6 - Y * 0.8));
      const fold = (Math.sin(zz * 15 + X * 2.2 + Math.sin(Y * 3) * 1.1) + 0.6 * Math.sin(X * 6 + zz * 8 + 1)) * slack * 0.0085 * wall;
      const x = X * w / 2 * (1 + side * mid * (0.12 * fill - 0.09 * slack) - low * 0.06 * slack) + Math.sign(X) * fold * side;
      const y = -depth / 2 + Y * depth / 2 - low * (0.012 * slack * Math.sin(zz * 7 + X * 3) + 0.03 * fill * mid * (1 - X * X)) + Math.max(0, Y) * 0.03 * fill * mid * (1 - X * X) + fold * low;
      const push = (zz - 0.5) * (0.05 * fill - 0.02 * slack) * (1 - Y * Y * 0.6);
      return [x * end, -depth / 2 + (y + depth / 2) * end, zz * d + push + fold * (1 - side) * 0.5];
    }));
  }
  const b = new Builder();
  b.add(lattice(rows, true, { uv: (i, j) => [j / C, i / N] }), surf(0x6f6a54, 0.92, 0, K.bag));
  return b.build();
}

export const strap = (path: V3[], w: number) => tube(path, w / 2, 8, [0.14, 1]);
