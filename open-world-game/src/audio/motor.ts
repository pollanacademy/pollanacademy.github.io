/** Raw material for the vehicles: engine loops at a few speeds, grit under tyres, tyre squeal, exhaust pops. Pure arrays. */
import { rng } from '../core/noise.ts';
import { grain, norm, onePole, reso, TAU, type Pcm } from './dsp.ts';

export type MotorId = 'single110' | 'underbone110' | 'single125' | 'vario160' | 'sport155' | 'huracan' | 'flatsix' | 'flatplane' | 'flatplaneBig' | 'four' | 'diesel' | 'six' | 'ratchet';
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
const every = (deg: number, pipes = 1): [number, number][] => Array.from({ length: 720 / deg }, (_, i) => [i * deg, i % pipes]);
/**
 * Known: cylinders, firing order, speed of most power (so the limiter lies above it), 1400 at idle for the 155, 8500 as the redline of the big flat-plane eight, 9000 for the flat six.
 * Assumed: the other idle speeds and limiters, within what such engines usually have. Pipe tones are estimates; nobody measured them.
 */
export const MOTORS: Record<MotorId, MotorSpec> = {
  // 110 cc scooter: smaller, lighter, a little higher than the 160
  single110: {
    idle: 1700, limit: 8500, bands: [1700, 3400, 6500], sec: 2, sr: 24000, fire: every(720), width: 10, ms: 0.24,
    pipes: [[[118, 1.5, 0.65], [226, 1.8, 0.9], [415, 2.0, 0.9], [770, 2.0, 0.85], [1330, 1.8, 0.55], [2150, 1.8, 0.17]]], intake: [[320, 1.6, 0.8], [640, 1.8, 0.7], [1150, 2, 0.35]],
    jitter: [0.010, 0.003], vary: [0.15, 0.05], tick: 0.08, breath: 0.06, rush: 0.55, soft: [3000, 3100],
  },
  // 110 cc underbone: air cooled, so the valve gear and fins are heard, and a chain
  underbone110: {
    idle: 1400, limit: 8500, bands: [1400, 2900, 5900], sec: 2.1, sr: 24000, fire: every(720), width: 9, ms: 0.22,
    pipes: [[[104, 1.6, 0.8], [252, 2.1, 1], [468, 2.2, 0.9], [905, 2.1, 0.75], [1520, 1.9, 0.5], [2400, 1.8, 0.16]]], intake: [[290, 1.7, 0.8], [700, 2, 0.7], [1500, 2.2, 0.5]],
    jitter: [0.014, 0.004], vary: [0.20, 0.06], tick: 0.18, breath: 0.07, rush: 0.4, soft: [3200, 3500],
  },
  single125: {
    idle: 1700, limit: 9200, bands: [1700, 3500, 7000], sec: 2, sr: 24000, fire: every(720), width: 11, ms: 0.26,
    pipes: [[[104, 1.5, 0.7], [200, 1.8, 0.9], [365, 2.0, 0.9], [680, 2.0, 0.85], [1190, 1.8, 0.58], [2000, 1.8, 0.18]]], intake: [[290, 1.6, 0.8], [580, 1.8, 0.7], [1060, 2, 0.35]],
    jitter: [0.009, 0.003], vary: [0.14, 0.05], tick: 0.07, breath: 0.065, rush: 0.5, soft: [3000, 3200],
  },
  // 155 cc four valve with six gears: hard and bright at the top
  sport155: {
    idle: 1400, limit: 11500, bands: [1400, 2900, 5600, 9600], sec: 2.1, sr: 32000, fire: every(720), width: 9, ms: 0.16,
    pipes: [[[90, 1.6, 0.9], [205, 1.9, 1], [430, 2.1, 1], [820, 2.0, 0.95], [1450, 1.8, 0.7], [2500, 1.7, 0.3]]], intake: [[250, 1.8, 0.9], [540, 2, 0.9], [1120, 2, 0.5]],
    jitter: [0.012, 0.003], vary: [0.18, 0.05], tick: 0.12, breath: 0.09, rush: 0.32, soft: [3400, 4600],
  },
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
  // 4.0 flat six: seven bearings, even 120 degrees, each bank its own three
  flatsix: {
    idle: 850, limit: 9000, bands: [850, 1850, 3800, 7000], sec: 1.7, sr: 32000, fire: every(120, 2), width: 8, ms: 0.15,
    pipes: [[[88, 1.6, 0.85], [176, 1.9, 1], [345, 2.1, 0.95], [690, 1.8, 0.9], [1290, 1.8, 0.62], [2300, 1.8, 0.3]], [[95, 1.6, 0.85], [190, 1.9, 0.95], [372, 2.1, 0.9], [745, 1.8, 0.85], [1400, 1.8, 0.58], [2500, 1.8, 0.27]]],
    intake: [[230, 2, 0.8], [470, 2.4, 1], [930, 2.2, 0.7], [1700, 2, 0.25]], jitter: [0.030, 0.006], vary: [0.24, 0.07], tick: 0.09, breath: 0.13, rush: 0.4, soft: [4000, 5200],
  },
  // flat-plane eights: even 90 degrees, bank after bank. Turbines in the pipes take the edge off
  flatplane: {
    idle: 850, limit: 8000, bands: [850, 1800, 3600, 6300], sec: 1.7, sr: 32000, fire: every(90, 2), width: 11, ms: 0.18,
    pipes: [[[80, 1.6, 0.95], [168, 1.9, 1], [325, 2.0, 0.9], [610, 1.8, 0.8], [1120, 1.8, 0.5], [2000, 1.8, 0.2]], [[90, 1.6, 0.8], [185, 1.9, 0.85], [360, 2.0, 0.75], [680, 1.8, 0.66], [1260, 1.8, 0.42], [2250, 1.8, 0.16]]],
    intake: [[210, 1.8, 0.8], [430, 2.1, 0.9], [880, 2, 0.5]], jitter: [0.030, 0.008], vary: [0.22, 0.09], tick: 0.05, breath: 0.15, rush: 0.5, soft: [3600, 4500],
  },
  flatplaneBig: {
    idle: 950, limit: 8500, bands: [950, 2000, 4000, 7000], sec: 1.7, sr: 32000, fire: every(90, 2), width: 9, ms: 0.16,
    pipes: [[[70, 1.6, 1], [142, 1.9, 1], [280, 2.0, 0.95], [540, 1.7, 0.9], [980, 1.7, 0.62], [1800, 1.7, 0.3]], [[80, 1.6, 0.78], [160, 1.9, 0.8], [318, 2.0, 0.75], [615, 1.7, 0.7], [1130, 1.7, 0.48], [2050, 1.7, 0.22]]],
    intake: [[180, 1.8, 0.8], [370, 2.1, 1], [780, 2, 0.6]], jitter: [0.034, 0.010], vary: [0.28, 0.11], tick: 0.05, breath: 0.19, rush: 0.55, soft: [4000, 5000],
  },
  // 1.5 petrol four in a family car
  four: {
    idle: 700, limit: 6300, bands: [700, 1500, 3400], sec: 1.9, sr: 24000, fire: every(180), width: 15, ms: 0.35,
    pipes: [[[72, 1.5, 0.8], [150, 1.8, 0.9], [300, 2.0, 0.8], [580, 1.9, 0.55], [1050, 1.8, 0.32], [1800, 1.8, 0.12]]], intake: [[190, 1.7, 0.8], [400, 1.9, 0.8], [820, 2, 0.4]],
    jitter: [0.018, 0.006], vary: [0.16, 0.06], tick: 0.10, breath: 0.08, rush: 0.6, soft: [2700, 3000],
  },
  // diesel four: hard knock from every cylinder
  diesel: {
    idle: 750, limit: 4500, bands: [750, 1600, 3200], sec: 1.9, sr: 24000, fire: every(180), width: 8, ms: 0.24,
    pipes: [[[66, 1.6, 0.9], [138, 1.9, 1], [270, 2.1, 0.85], [540, 2, 0.6], [1150, 2, 0.5], [2050, 2, 0.24]]], intake: [[210, 1.8, 0.6], [900, 2.2, 0.7], [1700, 2.5, 0.8]],
    jitter: [0.024, 0.010], vary: [0.30, 0.16], tick: 0.55, breath: 0.10, rush: 0.6, soft: [3000, 3000],
  },
  // 3.0 six in line behind a lot of felt
  six: {
    idle: 600, limit: 6200, bands: [600, 1400, 3300], sec: 1.9, sr: 24000, fire: every(120), width: 17, ms: 0.4,
    pipes: [[[70, 1.4, 0.9], [140, 1.7, 0.9], [280, 1.9, 0.75], [540, 1.8, 0.5], [980, 1.8, 0.22]]], intake: [[180, 1.6, 0.8], [380, 1.8, 0.8], [760, 1.9, 0.35]],
    jitter: [0.012, 0.005], vary: [0.10, 0.05], tick: 0.03, breath: 0.06, rush: 0.5, soft: [2300, 2500],
  },
  // a bicycle: one click of the freewheel where an engine has a firing. Speed of the "crank" follows the road
  ratchet: { idle: 1000, limit: 9000, bands: [1500, 3200, 6600], sec: 2.4, sr: 24000, fire: [], width: 0, ms: 0, pipes: [], intake: [], jitter: [0, 0], vary: [0, 0], tick: 0, breath: 0, rush: 0, soft: [0, 0] },
};
/** Samples worked on between two pauses, so one slice stays short on a phone. */
const SLICE = 9000;

/** Seamless loop at one crank speed. Left channel: exhaust. Right: intake, valve gear and belt. Slow turning gets more of the high rings, or a phone would play nothing. Yields between slices. */
export function* motorLoop(m: MotorSpec, band: number, seed: number): Generator<void, Pcm> {
  const rpm = m.bands[band], sr = m.sr, count = Math.round(m.sec * rpm / 120), n = Math.round(count * sr * 120 / rpm), cyc = n / count, deg = cyc / 720;
  if (!m.fire.length) return ratchet(n, count, sr, seed);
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

/** Left: pawls clicking in the hub while it coasts. Right: a chain running over its teeth. */
function ratchet(n: number, count: number, sr: number, seed: number): Pcm {
  const R = rng(seed), hub = new Float32Array(n), chain = new Float32Array(n), cyc = n / count;
  for (let c = 0; c < count; c++) { const at = c * cyc + R() * 0.02 * cyc | 0, a = (c % 3 ? 0.8 : 1) * (0.85 + 0.3 * R()); grain(hub, at, sr, 2300, 4, 0.0016, 1.5 * a, R); grain(hub, at, sr, 980, 3, 0.0022, 0.7 * a, R); grain(chain, at, sr, 820 + 500 * R(), 1.4, 0.004, 0.6 + 0.6 * R(), R); if (R() < 0.3) grain(chain, at + 0.4 * cyc | 0, sr, 1900, 2, 0.002, 0.5, R); }
  return { sr, ch: [...norm([hub], 0.12), ...norm([chain], 0.12)] };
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
