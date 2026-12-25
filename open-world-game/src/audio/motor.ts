/** Raw material for the vehicles: engine loops at a few speeds, grit under tyres, tyre squeal, exhaust pops. Pure arrays. */
import { rng } from '../core/noise.ts';
import { grain, norm, onePole, reso, TAU, type Pcm } from './dsp.ts';

export type MotorId = 'vario160' | 'huracan';
type Body = [hz: number, q: number, gain: number][];
export interface MotorSpec {
  /** Crank speed at rpm 0 and 1. */
  idle: number; limit: number;
  /** Crank speeds the loops are made at. Between them the loops are repitched and blended, so the pipes keep their own ring. */
  bands: number[]; sec: number; sr: number;
  /** One working cycle: crank angle of each firing, and the pipe it leaves by. */
  fire: [deg: number, pipe: number][];
  /** Exhaust pulse: degrees of crank, plus ms that do not depend on speed. */
  width: number; ms: number;
  pipes: Body[]; intake: Body;
  /** Uneven timing and strength at idle and at the limiter, per firing. */
  jitter: [number, number]; vary: [number, number];
  /** Valve gear, breath in the exhaust, belt or chain rush (in the intake channel). */
  tick: number; breath: number; rush: number;
  /** Top of the exhaust tone, Hz, at idle and at the limiter. */
  soft: [number, number];
}
export const MOTORS: Record<MotorId, MotorSpec> = {
  // 157 cc single, long quiet muffler
  vario160: {
    idle: 1700, limit: 9000, bands: [1700, 3300, 5600, 8200], sec: 2.2, sr: 24000, fire: [[0, 0]], width: 11, ms: 0.28,
    pipes: [[[92, 1.5, 0.75], [178, 1.8, 0.9], [330, 2.0, 0.9], [610, 2.0, 0.85], [1080, 1.8, 0.6], [1850, 1.8, 0.2]]], intake: [[260, 1.6, 0.8], [520, 1.8, 0.7], [980, 2, 0.35]],
    jitter: [0.010, 0.003], vary: [0.16, 0.05], tick: 0.09, breath: 0.07, rush: 0.5, soft: [3200, 3300],
  },
  // 5.2 V10: 90 degrees between the banks on shared crank pins, so firings come 90 and 54 degrees apart, bank after bank
  huracan: {
    idle: 900, limit: 8500, bands: [900, 1900, 3700, 6600], sec: 1.7, sr: 32000, width: 7, ms: 0.17,
    fire: [[0, 0], [90, 1], [144, 0], [234, 1], [288, 0], [378, 1], [432, 0], [522, 1], [576, 0], [666, 1]],
    pipes: [[[74, 1.5, 0.95], [150, 1.8, 1], [292, 2.0, 0.85], [560, 1.7, 0.95], [1020, 1.8, 0.66], [1900, 1.8, 0.3]], [[80, 1.5, 0.95], [163, 1.8, 0.95], [318, 2.0, 0.8], [625, 1.7, 0.88], [1150, 1.8, 0.6], [2150, 1.8, 0.27]]],
    intake: [[190, 1.8, 0.8], [390, 2.2, 1], [820, 2, 0.55], [1500, 2, 0.2]],
    jitter: [0.030, 0.008], vary: [0.22, 0.09], tick: 0.05, breath: 0.13, rush: 0.32, soft: [4200, 5000],
  },
};
/** Samples worked on between two pauses, so one slice stays short on a phone. */
const SLICE = 9000;

/** Seamless loop at one crank speed. Left channel: exhaust. Right: intake, valve gear and belt. Slow turning gets more of the high rings, or a phone would play nothing. Yields between slices. */
export function* motorLoop(m: MotorSpec, band: number, seed: number): Generator<void, Pcm> {
  const rpm = m.bands[band], sr = m.sr, count = Math.round(m.sec * rpm / 120), n = Math.round(count * sr * 120 / rpm), cyc = n / count, deg = cyc / 720;
  const R = rng(seed), u = (rpm - m.idle) / (m.limit - m.idle), mix = (a: [number, number]) => a[0] + (a[1] - a[0]) * u, gap = cyc / m.fire.length;
  const a = (m.width / (6 * rpm) + m.ms / 1000) * sr, L = Math.min(n, Math.ceil(a * 10)), jit = mix(m.jitter), vary = mix(m.vary);
  const ex = m.pipes.map(() => new Float32Array(n)), air = new Float32Array(n), own = m.fire.map(() => 1 + (R() - 0.5) * 0.15); // no two cylinders quite alike
  let todo = 0;
  for (let c = 0; c < count; c++) for (let f = 0; f < m.fire.length; f++) {
    const [at, pipe] = m.fire[f], t0 = Math.round(c * cyc + at * deg + (R() - 0.5) * gap * jit * 2), amp = own[f] * (1 + (R() - 0.5) * vary), nz = onePole(sr, 1900), na = onePole(sr, 1100), e = ex[pipe], ta = t0 + Math.round(gap * 0.46);
    for (let i = 0; i < L; i++) { // blow-down, then a weak pull; the intake gulps half a beat later
      const t = i / a, p = t * Math.exp(1 - t) - 0.3 * (t / 3) * Math.exp(1 - t / 3), w = R() * 2 - 1, q = t / 1.7;
      e[(t0 + i + n) % n] += amp * (p + nz(w) * m.breath * 4 * Math.exp(-t * 0.4)); air[(ta + i + n) % n] -= amp * (q * Math.exp(1 - q) + na(w) * m.breath * 7 * Math.exp(-t * 0.3));
    }
    const tk = t0 + Math.round(gap * 0.7); for (let i = 0; i < 50; i++) air[(tk + i + n) % n] += (R() * 2 - 1) * m.tick * 3 * Math.exp(-i / 11);
    if ((todo += L) > SLICE) { todo = 0; yield; }
  }
  const ring = function* (src: Float32Array, body: Body, top: number, out: Float32Array): Generator<void, void> {
    const f = body.map(([hz, q, g]) => ({ r: reso(sr, hz, q), g: hz > 500 ? g * (2.3 - 1.3 * u) : g })), lp = onePole(sr, top), lp2 = onePole(sr, top * 1.4), dc = onePole(sr, 48), dc2 = onePole(sr, 48);
    const warm = Math.min(n, sr * 0.3 | 0); let prev = src[(n - warm - 1 + n) % n]; // run in on the end of the loop, so the seam is silent
    for (let j = -warm; j < n; j++) {
      const i = j < 0 ? j + n : j, d = src[i] - 0.97 * prev; prev = src[i];
      let y = d * 0.06; for (const b of f) y += b.r(d) * b.g;
      y = lp2(lp(y)); y -= dc(y); y -= dc2(y); if (j >= 0) out[i] += y;
      if ((j + warm) % SLICE === SLICE - 1) yield;
    }
  };
  const out = new Float32Array(n), inn = new Float32Array(n);
  for (let p = 0; p < ex.length; p++) yield* ring(ex[p], m.pipes[p], mix(m.soft), out);
  yield* ring(air, m.intake, 2600, inn); norm([inn], 0.2);
  // belt, chains and fan: a rush that breathes with the crank
  const rs = reso(sr, 1150, 0.7), X = 1200, head = new Float32Array(X); for (let i = -400; i < X; i++) { const v = rs(R() * 2 - 1); if (i >= 0) head[i] = v; }
  for (let i = X; i < n + X; i++) { let v = rs(R() * 2 - 1); if (i >= n) { const x = (i - n) / X; v = v * Math.sqrt(1 - x) + head[i - n] * Math.sqrt(x); } const j = i % n; inn[j] += v * m.rush * (0.7 + 0.3 * Math.sin(TAU * 2 * j / cyc)); }
  norm([out], 0.2); norm([inn], 0.2);
  return { sr, ch: [out, inn] };
}

/** Small stones and dust pressed by a rolling tyre. */
export function gritLoop(seed = 41): Pcm {
  const sr = 24000, n = sr * 2, R = rng(seed), ch = [0, 1].map(() => {
    const b = new Float32Array(n); for (let k = 0; k < 420; k++) { const big = R() < 0.12; grain(b, R() * n | 0, sr, (big ? 420 : 900) * 2 ** (R() * 1.9), 1.1, big ? 0.007 : 0.0028 + 0.003 * R(), (big ? 1.5 : 1) * (0.3 + R() ** 2 * 1.4), R); } return b;
  });
  for (const b of norm(ch, 0.12)) for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * 2.6) / 2.6;
  return { sr, ch };
}
/** Rubber sliding on stone: two unsteady tones, rough at the edges. */
export function squealLoop(seed = 43): Pcm {
  const sr = 24000, n = sr * 2, R = rng(seed), b = new Float32Array(n), rough = new Float32Array(n), lp = onePole(sr, 90), lp2 = onePole(sr, 90);
  for (let j = -4000; j < n; j++) { const v = lp2(lp(R() * 2 - 1)); if (j >= 0) rough[j] = v * Math.min(1, j / 500, (n - 1 - j) / 500); }
  for (const [hz, a, s] of [[815, 1, 1], [968, 0.75, 2]]) {
    const turns = hz * 2; for (let i = 0; i < n; i++) {
      const x = TAU * i / n, ph = turns * x + 5 * Math.sin(3 * x + s) + 2.4 * Math.sin(7 * x + 2 * s) + rough[i] * 26, am = 0.62 + 0.38 * Math.sin((5 + s) * x + s) * Math.sin(11 * x);
      b[i] += a * am * (Math.sin(ph) + 0.42 * Math.sin(2 * ph + 0.5) + 0.12 * Math.sin(3 * ph)) * (1 + rough[i] * 6);
    }
  }
  return { sr, ch: norm([b], 0.16) };
}
/** Unburnt fuel going off in a hot pipe. */
export function pop(seed: number): Pcm {
  const sr = 24000, n = sr * 0.13 | 0, R = rng(seed + 60), b = new Float32Array(n), rs = [[190, 2, 0.45], [430, 2, 0.8], [900, 1.8, 1], [1900, 1.5, 0.75]].map(([f, q, g]) => ({ r: reso(sr, f * (0.9 + 0.25 * R()), q), g })), d = 0.0022 + 0.002 * R();
  for (let i = 0; i < n; i++) { const t = i / sr, x = ((R() * 2 - 1) * 1.4 + 0.45) * Math.min(1, i / 12) * Math.exp(-t / d); let y = 0; for (const f of rs) y += f.r(x) * f.g; b[i] = y * Math.min(1, (n - i) / 500); }
  return { sr, ch: norm([b], 1, 0.8) };
}
