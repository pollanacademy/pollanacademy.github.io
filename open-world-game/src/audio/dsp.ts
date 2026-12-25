/** Offline synthesis of the raw material: engine loops, grain textures, notes, room. Pure arrays, no AudioContext needed. */
import type { Surface } from '../core/types.ts';
import { rng } from '../core/noise.ts';

export interface Pcm { sr: number; ch: Float32Array[] }
export const TAU = Math.PI * 2;

/** Two-pole resonator, returns a step function. */
export function reso(sr: number, f: number, q: number) {
  const w = TAU * Math.min(f, sr * 0.45) / sr, r = Math.exp(-w / (2 * q)), a1 = 2 * r * Math.cos(w), a2 = -r * r, g = (1 - r) * Math.sqrt(1 - 2 * r * Math.cos(2 * w) + r * r);
  let y1 = 0, y2 = 0;
  return (x: number) => { const y = g * x + a1 * y1 + a2 * y2; y2 = y1; y1 = y; return y; };
}
export const onePole = (sr: number, f: number) => { const k = 1 - Math.exp(-TAU * f / sr); let y = 0; return (x: number) => (y += k * (x - y)); };
export function norm(ch: Float32Array[], rms: number, peak = 0.98): Float32Array[] {
  let s = 0, p = 0, n = 0;
  for (const c of ch) for (let i = 0; i < c.length; i++) { s += c[i] * c[i]; p = Math.max(p, Math.abs(c[i])); n++; }
  const g = Math.min(rms / Math.sqrt(s / n || 1), peak / (p || 1));
  for (const c of ch) for (let i = 0; i < c.length; i++) c[i] *= g;
  return ch;
}

export interface EngineSpec {
  /** Firings per second at playback rate 1, and firings in the loop. */
  fire: number; count: number;
  /** Spacing pattern within one cycle, e.g. a V-twin's uneven beat. Sums to its length. */
  beat: number[];
  /** Exhaust pulse length in ms and body resonances [hz, q, gain]. */
  pulse: number; body: [number, number, number][];
  /** Valve and gear chatter per firing, and breath noise. */
  tick: number; breath: number;
}
export const ENGINES: Record<'trimmer' | 'mower' | 'pro', EngineSpec> = {
  trimmer: { fire: 104, count: 208, beat: [1], pulse: 0.95, body: [[210, 1.4, 1], [430, 1.8, 0.8], [840, 2.2, 0.5], [1500, 2.4, 0.2], [2500, 2.5, 0.07]], tick: 0.05, breath: 0.10 },
  mower: { fire: 27, count: 56, beat: [1], pulse: 3.2, body: [[112, 1.3, 1], [215, 1.8, 1], [390, 2.2, 0.7], [720, 2.4, 0.34], [1350, 2.5, 0.11]], tick: 0.10, breath: 0.16 },
  pro: { fire: 44, count: 88, beat: [0.82, 1.18], pulse: 3.6, body: [[84, 1.4, 1.1], [158, 1.8, 1], [285, 2.2, 0.72], [540, 2.4, 0.32], [1050, 2.5, 0.10]], tick: 0.07, breath: 0.15 },
};
/** Seamless loop of an engine turning over. hard = under load: sharper pulses and more body. */
export function engineLoop(s: EngineSpec, hard: boolean, seed: number): Pcm {
  const sr = 24000, T = sr / s.fire, n = Math.round(T * s.count), ex = new Float32Array(n), R = rng(seed), a = s.pulse * (hard ? 0.62 : 1.15) * sr / 1000;
  let at = 0;
  for (let k = 0; k < s.count; k++) {
    const t0 = at + (R() - 0.5) * T * (hard ? 0.018 : 0.035), amp = (hard ? 1 : 0.8) * (1 + (R() - 0.5) * (hard ? 0.22 : 0.42)); at += T * s.beat[k % s.beat.length];
    const L = Math.min(n, Math.ceil(a * 9)), nz = onePole(sr, hard ? 2600 : 1400);
    for (let i = 0; i < L; i++) { // blow-down pulse followed by a weak rarefaction, with turbulent breath
      const t = i / a, p = t * Math.exp(1 - t) - 0.32 * (t / 3.2) * Math.exp(1 - t / 3.2);
      ex[(Math.round(t0) + i + n) % n] += amp * (p + nz(R() * 2 - 1) * s.breath * 5 * Math.exp(-t * 0.45));
    }
    const tk = Math.round(t0 + T * (0.48 + 0.06 * R())); // valve closing
    for (let i = 0; i < 70; i++) ex[(tk + i + n) % n] += (R() * 2 - 1) * s.tick * Math.exp(-i / 14);
  }
  const f = s.body.map(([hz, q, g]) => ({ r: reso(sr, hz, q), g: g * (hard ? 1 + Math.log2(hz / 80) * 0.10 : 1 - Math.log2(hz / 60) * 0.09) })), out = new Float32Array(n), lp = onePole(sr, hard ? 5200 : 2800), dc = onePole(sr, 55), dc2 = onePole(sr, 55);
  let prev = 0;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { // second pass starts from settled filters, so the seam is silent
    const d = (ex[i] - 0.985 * prev) * 6; prev = ex[i]; // sound leaves a pipe as the change in flow, so the lows stay lean
    let y = d * 0.10; for (const b of f) y += b.r(d) * b.g;
    y = lp(y); y -= dc(y); out[i] = y - dc2(y);
  }
  if (hard) { let p = 0; for (const v of out) p = Math.max(p, Math.abs(v)); for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] / p * 1.9); }
  return { sr, ch: norm([out], 0.2) };
}

/** Add one short filtered noise grain. */
export function grain(buf: Float32Array, at: number, sr: number, f: number, q: number, dec: number, amp: number, R: () => number) {
  const r = reso(sr, f, q), n = Math.ceil(dec * 6 * sr), N = buf.length, att = Math.max(4, dec * 0.12 * sr);
  for (let i = 0; i < n; i++) buf[(at + i) % N] += r(R() * 2 - 1) * amp * Math.min(1, i / att) * Math.exp(-i / (dec * sr));
}
/** Stems being torn and sliced: thousands of tiny soft snaps over a low rush. */
export function shredLoop(seed = 5): Pcm {
  const sr = 32000, n = sr * 3, R = rng(seed), ch = [0, 1].map(() => {
    const b = new Float32Array(n);
    for (let k = 0; k < 640; k++) { const big = R() < 0.10; grain(b, R() * n | 0, sr, 700 * 2 ** (R() * 2.35), big ? 2.4 : 1.3, big ? 0.010 + 0.014 * R() : 0.003 + 0.007 * R(), (big ? 2.4 : 1) * (0.3 + R() ** 2.5 * 1.8), R); }
    const lo = reso(sr, 420, 0.8), hi = reso(sr, 1900, 0.6); let env = 0.5, tgt = 0.5;
    const rush = new Float32Array(n);
    for (let i = 0; i < n + 4000; i++) { if (i % 900 === 0) tgt = 0.35 + 0.65 * R(); env += (tgt - env) * 0.0016; const w = R() * 2 - 1, v = (lo(w) * 1.6 + hi(w) * 0.55) * env; if (i < n) rush[i] = v; else { const x = (i - n) / 4000; rush[i - n] = rush[i - n] * x + v * (1 - x); } }
    for (let i = 0; i < n; i++) b[i] += rush[i] * 0.55;
    return b;
  });
  for (const b of norm(ch, 0.12)) for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * 2.4) / 2.4; // round off the hardest snaps
  return { sr, ch };
}
/** Pink-ish stereo noise that loops without a seam. */
export function pinkLoop(sec: number, seed: number): Pcm {
  const sr = 24000, n = sr * sec, X = 6000, R = rng(seed);
  return { sr, ch: norm([0, 1].map(() => {
    const b = new Float32Array(n); let a = 0, c = 0, d = 0;
    for (let i = 0; i < n + X; i++) { const w = R() * 2 - 1; a = 0.997 * a + 0.029 * w; c = 0.963 * c + 0.096 * w; d = 0.75 * d + 0.24 * w; const v = a + c + d + w * 0.06; if (i < n) b[i] = v; else { const x = (i - n) / X; b[i - n] = b[i - n] * Math.sqrt(x) + v * Math.sqrt(1 - x); } }
    return b;
  }), 0.16) };
}
/** Small water: bubbles that chirp upward, and lapping. */
export function waterLoop(seed = 9): Pcm {
  const sr = 24000, n = sr * 6, R = rng(seed);
  return { sr, ch: norm([0, 1].map(() => {
    const b = new Float32Array(n);
    for (let k = 0; k < 150; k++) {
      const at = R() * n | 0, f = 320 * 2 ** (R() * 2.1), d = 0.012 + 0.035 * R(), amp = 0.15 + R() ** 3, rise = 1 + 0.5 * R(), L = d * 6 * sr | 0; let ph = 0;
      for (let i = 0; i < L; i++) { const t = i / sr; ph += TAU * f * (1 + (rise - 1) * t / d * 0.3) / sr; b[(at + i) % n] += Math.sin(ph) * amp * Math.min(1, i / 60) * Math.exp(-t / d); }
    }
    const l = reso(sr, 520, 0.7);
    for (let i = 0; i < n; i++) b[i] += l(R() * 2 - 1) * 0.55 * (0.5 + 0.5 * Math.sin(i / n * TAU * 5) * Math.sin(i / n * TAU * 3 + 1)) ** 2;
    return b;
  }), 0.08) };
}
/** Small waves on sand: three swells of different length, each a rush up the beach and a hiss back. */
export function wavesLoop(seed = 17): Pcm {
  const sr = 24000, n = sr * 19, R = rng(seed), at = [[0, 5.6, 1], [6.3, 5.0, 0.72], [12.2, 6.1, 0.9]];
  return { sr, ch: norm([0, 1].map(side => {
    const b = new Float32Array(n), lo = reso(sr, 240, 0.5), mid = reso(sr, 760, 0.45), hi = reso(sr, 3600, 0.4);
    for (let i = 0; i < n; i++) {
      const t = i / sr; let body = 0.10, wash = 0.05;
      for (const [s, len, a] of at) { let u = t - s - side * 0.22; if (u < -1) u += 19; if (u > 0 && u < len) { const q = u / len; body += a * Math.sin(Math.PI * Math.min(1, q * 1.7)) ** 2; wash += a * (1 - Math.exp(-Math.max(0, q - 0.12) * 14)) * Math.exp(-Math.max(0, q - 0.22) * 4.2) * Math.min(1, (1 - q) * 6); } }
      const w = R() * 2 - 1; b[i] = lo(w) * body * 1.5 + mid(w) * (body * 0.9 + wash * 0.6) + hi(w) * wash * 1.5;
    }
    for (let i = 0; i < 2400; i++) { const k = i / 2400; b[i] *= k; b[n - 1 - i] *= k; }
    return b;
  }), 0.08) };
}
/** One footfall: heel then toe. */
export function step(surface: Surface, seed: number): Pcm {
  const sr = 32000, n = sr * 0.34 | 0, b = new Float32Array(n), R = rng(seed * 31 + surface.length * 7);
  const thud = (at: number, f: number, d: number, a: number) => { let ph = 0; for (let i = 0; i < d * 6 * sr && at + i < n; i++) { const t = i / sr; ph += TAU * f * (1 + 0.8 * Math.exp(-t * 60)) / sr; b[at + i] += Math.sin(ph) * a * Math.min(1, i / 90) * Math.exp(-t / d); } };
  const g = (t0: number, t1: number, k: number, f0: number, f1: number, dec: number, a: number) => { for (let i = 0; i < k; i++) { const at = (t0 + (t1 - t0) * R()) * sr | 0; if (at < n - dec * 7 * sr) grain(b, at, sr, f0 * (f1 / f0) ** R(), 1.2, dec * (0.5 + R()), a * (0.25 + R() ** 2), R); } };
  if (surface === 'gravel') { thud(0, 88, 0.022, 0.55); g(0, 0.05, 26, 900, 5200, 0.0042, 3.4); g(0.075, 0.18, 34, 1100, 6200, 0.0036, 2.6); }
  else if (surface === 'mown') { thud(0, 74, 0.030, 0.8); g(0, 0.07, 16, 420, 2200, 0.010, 0.9); g(0.08, 0.16, 14, 700, 3200, 0.008, 0.6); }
  else if (surface === 'stone') { thud(0, 150, 0.010, 0.8); g(0, 0.012, 9, 1300, 3600, 0.0030, 2.0); thud(0.085, 190, 0.007, 0.3); g(0.08, 0.105, 7, 1700, 4400, 0.0026, 1.1); }
  else if (surface === 'wood') { thud(0, 128, 0.030, 1.0); thud(0.004, 310, 0.014, 0.35); g(0, 0.01, 6, 700, 2000, 0.0045, 1.0); thud(0.095, 165, 0.020, 0.4); }
  else if (surface === 'sand') { thud(0, 62, 0.026, 0.45); g(0, 0.13, 60, 1500, 5200, 0.0060, 0.55); g(0.08, 0.22, 54, 1900, 6200, 0.0050, 0.42); }
  else { thud(0, 70, 0.028, 0.5); g(0, 0.12, 34, 700, 3800, 0.012, 1.1); g(0.09, 0.24, 40, 1100, 5200, 0.010, 0.9); }
  for (let i = 0; i < 700; i++) b[n - 1 - i] *= i / 700;
  return { sr, ch: norm([b], 0.09, 0.8) };
}

/** Upright piano through felt: few partials, slow beating between strings, a soft hammer. */
export function feltNote(midi: number): Pcm {
  const sr = 24000, f0 = 440 * 2 ** ((midi - 69) / 12), dur = Math.min(5, 2.6 + 2.4 * (200 / f0) ** 0.5), n = dur * sr | 0, b = new Float32Array(n), R = rng(midi);
  for (let k = 1; k <= 14; k++) {
    const f = f0 * k * Math.sqrt(1 + 0.00035 * k * k); if (f > 5200) break;
    const amp = Math.abs(Math.sin(Math.PI * k / 7.3)) / k ** 1.15 * Math.exp(-f / 1500), T = 1.5 * (240 / f0) ** 0.55 / (1 + 0.42 * (k - 1));
    for (const dt of [-0.22, 0.26]) { // recursive sine, cheap enough for the main thread
      const w = TAU * (f + dt * Math.sqrt(k)) / sr, c = 2 * Math.cos(w), ph = R() * 0.6; let s1 = Math.sin(ph - w), s2 = Math.sin(ph - 2 * w), e = amp * 0.5, e2 = amp * 0.14; const d = Math.exp(-1 / (T * sr)), d2 = Math.exp(-1 / (T * 3.4 * sr));
      for (let i = 0; i < n; i++) { const s = c * s1 - s2; s2 = s1; s1 = s; b[i] += s * (e + e2); e *= d; e2 *= d2; }
    }
  }
  const h = onePole(sr, 420), h2 = onePole(sr, 420);
  for (let i = 0; i < 0.09 * sr; i++) b[i] += h2(h(R() * 2 - 1)) * 0.5 * Math.exp(-i / (0.014 * sr));
  const at = 0.006 * sr, rel = 0.35 * sr;
  for (let i = 0; i < n; i++) b[i] *= (i < at ? 0.5 - 0.5 * Math.cos(Math.PI * i / at) : 1) * Math.min(1, (n - i) / rel);
  return { sr, ch: norm([b], 1, 0.7) };
}
/** Nylon string, plucked softly near the neck. */
export function pluckNote(midi: number): Pcm {
  const sr = 24000, f0 = 440 * 2 ** ((midi - 69) / 12), n = 2.8 * sr | 0, b = new Float32Array(n), P = sr / f0 - 0.5, N = Math.floor(P), fr = P - N, R = rng(midi + 200), d = new Float32Array(N + 1), l = onePole(sr, 1500), l2 = onePole(sr, 2200);
  for (let i = 0; i < 60; i++) l(R() * 2 - 1);
  for (let i = 0; i <= N; i++) d[i] = l2(l(R() * 2 - 1));
  const pk = Math.max(2, N * 0.28 | 0), e = d.slice(); for (let i = 0; i <= N; i++) d[i] = e[i] - 0.85 * e[(i + N + 1 - pk) % (N + 1)];
  const loss = Math.exp(-6.9 / (f0 * (2.6 * (180 / f0) ** 0.4))); let p = 0, y1 = 0, x1 = 0, ap = 0;
  const c = (1 - fr) / (1 + fr);
  for (let i = 0; i < n; i++) { const x = d[p], y = (x + y1) * 0.5 * loss; y1 = x; ap = c * (y - ap) + x1; x1 = y; b[i] = x; d[p] = ap; p = (p + 1) % N; }
  const dc = onePole(sr, 40); for (let i = 0; i < n; i++) b[i] = (b[i] - dc(b[i])) * Math.min(1, i / 50) * Math.min(1, (n - i) / 6000);
  return { sr, ch: norm([b], 1, 0.6) };
}
/** Open air with a tree line and a house: short diffuse early part, dark tail. */
export function room(): Pcm {
  const sr = 24000, n = sr * 2.1 | 0, R = rng(77);
  return { sr, ch: norm([0, 1].map(() => { const b = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = 0.55 * Math.exp(-t * 2.2) + 0.05; y += k * ((R() * 2 - 1) - y); b[i] = y * (1 - Math.exp(-t * 90)) * Math.exp(-t * 3.1); } return b; }), 1, 0.35) };
}
