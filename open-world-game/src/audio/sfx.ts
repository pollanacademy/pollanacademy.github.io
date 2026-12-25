import type { Sfx } from '../core/types.ts';
import type { Kit } from './kit.ts';

const R = Math.random;
function coin(k: Kit, t: number, a: number, to: AudioNode, p = 1) { // small struck disc: inharmonic partials
  const f = 2150 * p * (0.97 + 0.06 * R());
  k.ping(t, f, 0.34, a, to, undefined, 0.001); k.ping(t, f * 1.58, 0.24, a * 0.55, to, undefined, 0.001); k.ping(t, f * 2.42, 0.13, a * 0.28, to, undefined, 0.001); k.ping(t + 0.052, f * 1.335, 0.30, a * 0.5, to, undefined, 0.001);
}
const knock = (k: Kit, t: number, f: number, a: number, to: AudioNode) => { k.ping(t, f, 0.10, a, to, f * 0.82, 0.0015); k.ping(t, f * 2.7, 0.035, a * 0.4, to, undefined, 0.001); k.puff(t, 0.03, 1800, 900, 0.7, a * 0.7, to, 0.1); };

export function playSfx(k: Kit, s: Sfx, x: number) {
  const t = k.ac.currentTime + 0.012, o = k.gain(x, k.sfx), wet = k.gain(0.22 * x, k.verb), both = k.gain(1, o); both.connect(wet);
  let len = 3;
  switch (s) {
    case 'splash': k.puff(t, 0.34, 900, 2600, 0.5, 0.9, both, 0.12); k.puff(t + 0.05, 0.5, 420, 240, 0.7, 0.7, o, 0.2); for (let i = 0; i < 4; i++) k.ping(t + 0.07 + i * 0.06 + R() * 0.03, 520 + R() * 700, 0.07, 0.1, both, 900 + R() * 500); break;
    case 'bite': for (let i = 0; i < 3; i++) k.ping(t + i * 0.13, 420, 0.1, 0.4, o, 880); k.note('g', t, 79, 0.34, both); k.note('g', t + 0.13, 84, 0.34, both); break;
    case 'coin': coin(k, t, 0.21, both); break;
    case 'click': knock(k, t, 760, 0.16, o); break;
    case 'open': k.puff(t, 0.22, 700, 2600, 0.6, 0.55, o, 0.4); knock(k, t + 0.11, 520, 0.10, o); break;
    case 'close': k.puff(t, 0.18, 2300, 600, 0.6, 0.5, o, 0.25); knock(k, t + 0.10, 390, 0.13, o); break;
    case 'buy': knock(k, t, 330, 0.3, both); k.puff(t + 0.02, 0.09, 2600, 1500, 1, 0.4, o, 0.1); [62, 66, 69, 74].forEach((m, i) => k.note('g', t + 0.09 + i * 0.075, m, 0.36, both)); k.note('p', t + 0.40, 78, 0.24, both); k.note('p', t + 0.09, 50, 0.3, both); break;
    case 'denied': knock(k, t, 215, 0.4, o); knock(k, t + 0.13, 172, 0.42, o); k.note('g', t, 53, 0.16, o); k.note('g', t + 0.13, 50, 0.18, o); break;
    case 'full': k.puff(t, 0.2, 500, 260, 0.7, 0.9, o, 0.15); k.ping(t, 92, 0.16, 0.42, o, 66); k.note('p', t + 0.08, 69, 0.36, both); k.note('p', t + 0.27, 64, 0.34, both); break;
    case 'sell': { // grass slides out, coins trickle in, a warm chord to close
      len = 5; k.puff(t, 0.95, 2600, 900, 0.5, 0.95, o, 0.25); k.puff(t + 0.1, 0.8, 520, 300, 0.6, 0.7, o, 0.5);
      const n = 7 + Math.round(6 * Math.min(1.5, x)); const sc = [1, 1.122, 1.26, 1.498, 1.682, 2];
      for (let i = 0; i < n; i++) { const u = i / n; coin(k, t + 0.32 + 0.95 * u ** 0.85 + R() * 0.03, 0.055 + 0.04 * R(), both, 0.78 * sc[Math.min(5, Math.floor(u * 4 + R() * 2))]); }
      [50, 57, 62, 66, 69].forEach((m, i) => k.note('p', t + 1.12 + i * 0.035, m, 0.22, both)); k.note('p', t + 1.36, 74, 0.2, both); break; }
    case 'gate': { // latch, then hinges: stick-slip clicks ringing dry wood
      len = 4; knock(k, t, 1150, 0.13, both); knock(k, t + 0.07, 420, 0.3, both);
      const d = 1.35, N = 160, F = new Float32Array(N), A = new Float32Array(N); let w = 0;
      for (let i = 0; i < N; i++) { const u = i / (N - 1); w += (R() - 0.5) * 0.12; w *= 0.94; F[i] = (34 + 46 * Math.sin(Math.PI * u) ** 1.4 + 14 * Math.sin(u * 9)) * (1 + w); A[i] = Math.sin(Math.PI * u) ** 0.6 * (0.65 + 0.35 * Math.sin(u * 21 + 1)) * 0.5; } A[0] = A[N - 1] = 0;
      const body = k.gain(2.4, both); for (const [f, q, g] of [[410, 9, 0.8], [735, 13, 0.75], [1240, 14, 0.35], [2050, 10, 0.12]] as const) { const v = k.gain(g, body), b = k.filter('bandpass', f, q, v); k.curve(t + 0.16, d, F, A, b, 'sawtooth'); }
      knock(k, t + 1.55, 165, 0.24, both); knock(k, t + 1.63, 240, 0.16, both); break; }
    case 'clear': { // open the windows: a slow run up the scale, air, and a last high bell
      len = 9; [38, 50, 57].forEach((m, i) => k.note('p', t + i * 0.03, m, 0.32, both));
      [62, 66, 69, 71, 74, 78, 81, 86].forEach((m, i) => { k.note(i % 2 ? 'g' : 'p', t + 0.16 + i * 0.125 + (i > 5 ? 0.05 * (i - 5) : 0), m, 0.30 - i * 0.012, both); });
      [54, 62, 69, 76].forEach((m, i) => k.note('p', t + 1.62 + i * 0.05, m, 0.26, both)); k.puff(t + 0.1, 2.4, 900, 4200, 0.4, 0.30, o, 0.6);
      for (let i = 0; i < 7; i++) k.ping(t + 1.3 + i * 0.17 + R() * 0.08, 440 * 2 ** (([86, 90, 93, 95, 98, 93, 102][i] - 69) / 12), 1.1, 0.014, both, undefined, 0.02); break; }
  }
  if (!('startRendering' in k.ac)) setTimeout(() => { o.disconnect(); wet.disconnect(); both.disconnect(); }, len * 1000 + 1500);
}
