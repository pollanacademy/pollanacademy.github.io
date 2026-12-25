/** Bird phrases drawn as pitch and loudness curves. Each singer keeps its own motifs, as real birds do. */
import { rng } from '../core/noise.ts';
import type { Kit } from './kit.ts';

type Note = { t: number; d: number; f0: number; f1: number; a: number; bow?: number; trem?: number; trill?: [hz: number, semis: number] };
export type Species = 'blackbird' | 'tit' | 'robin' | 'finch' | 'dove' | 'sparrow' | 'warbler';

function phrase(sp: Species, R: () => number, v: () => number): Note[] {
  const n: Note[] = []; let t = 0;
  const add = (d: number, f0: number, f1: number, a: number, gap: number, x: Partial<Note> = {}) => { n.push({ t, d, f0, f1, a, ...x }); t += d + gap; };
  switch (sp) {
    case 'blackbird': { // slow fluted phrase, then a scratchy little tail
      const k = 4 + (R() * 3 | 0), base = 1750 + R() * 350, steps = [0, 2, 4, 5, 7, 9, 12];
      for (let i = 0; i < k; i++) { const f = base * 2 ** (steps[R() * 7 | 0] / 12); add(0.10 + R() * 0.24, f * (0.94 + 0.1 * R()), f * (0.95 + 0.12 * R()), 0.75 + 0.25 * R(), 0.03 + R() * 0.07, { bow: (R() - 0.4) * 0.09 }); }
      for (let i = 0; i < 4 + R() * 5; i++) { const f = 3600 + R() * 2200; add(0.025 + R() * 0.03, f, f * (0.75 + R() * 0.5), 0.16, 0.012); }
      break; }
    case 'tit': { const hi = 4300 + R() * 700, lo = hi * (0.72 + 0.06 * R()), k = 4 + (v() * 4 | 0); for (let i = 0; i < k; i++) { add(0.085, hi * 1.02, hi, 0.8, 0.045); add(0.13, lo * 1.01, lo, 0.95, 0.075); } break; }
    case 'robin': for (let i = 0; i < 9 + R() * 8; i++) { const f = 2600 * 2 ** (R() * 1.25), long = R() < 0.25; add(long ? 0.14 + 0.12 * R() : 0.035 + 0.05 * R(), f, f * (long ? 0.93 + 0.14 * R() : 0.7 + 0.6 * R()), 0.45 + 0.4 * R(), 0.015 + 0.05 * R() * R(), long ? { trill: [22 + 10 * R(), 0.8] } : {}); } break;
    case 'finch': { let f = 4700 + 300 * R(), d = 0.075; for (let i = 0; i < 12; i++) { add(d, f * 1.12, f * 0.86, 0.5 + 0.03 * i, d * 0.42); f *= 0.955; d *= 0.955; } add(0.09, 2700, 3500, 0.9, 0.02); add(0.13, 4100, 2600, 1, 0.01); break; }
    case 'dove': { const f = 505 + 40 * R(); for (let i = 0; i < 2 + (v() * 2 | 0); i++) { add(0.24, f * 0.97, f, 0.6, 0.09, { bow: 0.03 }); add(0.56, f * 1.06, f * 1.05, 1, 0.12, { bow: 0.04 }); add(0.3, f * 0.98, f * 0.95, 0.6, 0.5, { bow: 0.02 }); } break; }
    case 'sparrow': for (let i = 0; i < 2 + v() * 4; i++) { const f = 3300 + R() * 900; add(0.05 + 0.03 * R(), f * 0.85, f * 1.12, 0.7, 0.14 + 0.22 * v(), { bow: 0.12 }); } break;
    case 'warbler': { const a = 3900 + 300 * R(), b = a * 1.17; for (let i = 0; i < 7 + v() * 6; i++) { const f = R() < 0.5 ? a : b; add(0.09, f * 1.14, f, 0.75, 0.13, { bow: -0.03 }); } break; }
  }
  return n;
}

function render(kit: Kit, t: number, notes: Note[], to: AudioNode, amp: number, soft: boolean) {
  const last = notes[notes.length - 1], dur = last.t + last.d + 0.03, rate = 420, N = Math.ceil(dur * rate), F = new Float32Array(N), A = new Float32Array(N);
  let k = 0;
  for (let i = 0; i < N; i++) {
    const x = i / rate; while (k < notes.length - 1 && x > notes[k].t + notes[k].d + 0.004) k++;
    const q = notes[k], u = Math.min(1, Math.max(0, (x - q.t) / q.d)), inside = x >= q.t && x <= q.t + q.d;
    let f = q.f0 * (q.f1 / q.f0) ** u * (1 + (q.bow ?? 0) * Math.sin(Math.PI * u));
    if (q.trill) f *= 2 ** (Math.sin(x * q.trill[0] * 6.2832) * q.trill[1] / 12);
    F[i] = f; const e = soft ? Math.sin(Math.PI * u) ** 0.8 : Math.sin(Math.PI * u ** 0.62) ** 0.75;
    A[i] = inside ? amp * q.a * e : 0;
  }
  A[0] = A[N - 1] = 0;
  kit.curve(t, dur, F, A, to);
  if (soft) kit.curve(t, dur, F.map(f => f * 2), A.map(a => a * 0.12), to);
  return dur;
}

interface Singer { sp: Species; pan: number; dist: number; motifs: number[]; next: number; bout: number; amp: number }
const CAST: [Species, number][] = [['blackbird', 0.036], ['robin', 0.021], ['tit', 0.019], ['finch', 0.017], ['dove', 0.024], ['sparrow', 0.017], ['warbler', 0.015], ['blackbird', 0.03]];

export class Birds {
  private kit: Kit; private singers: Singer[];
  constructor(kit: Kit) {
    this.kit = kit;
    this.singers = CAST.map(([sp, amp], i) => ({ sp, amp, pan: ((i * 0.618 + 0.2) % 1 - 0.5) * 1.7, dist: 0.25 + ((i * 0.381) % 1) * 0.65, motifs: [0, 1, 2].map(() => Math.random() * 1e6 | 0), next: 1 + i * 2.6 + Math.random() * 6, bout: 2 + (Math.random() * 3 | 0) }));
  }
  update(now: number, wind: number) {
    let singing = 0; for (const s of this.singers) if (s.next < now + 0.1) singing++;
    for (const s of this.singers) {
      if (s.next > now + 0.1) continue;
      const near = 1 - s.dist, k = this.kit, pan = k.pan(s.pan, k.amb), lp = k.filter('lowpass', 2600 + 7000 * near, 0.4, pan), notes = phrase(s.sp, rng(s.motifs[Math.random() * 3 | 0]), Math.random);
      const send = k.gain(0.5 + 0.9 * s.dist, k.verb); lp.connect(send);
      const d = render(k, Math.max(now, s.next) + 0.02, notes, lp, s.amp * (0.45 + 0.75 * near), s.sp === 'dove');
      const free = (d + 3) * 1000; if (!('startRendering' in k.ac)) setTimeout(() => { pan.disconnect(); send.disconnect(); lp.disconnect(); }, free);
      if (--s.bout > 0) s.next = now + d + (s.sp === 'tit' || s.sp === 'warbler' ? 1.6 : 2.6) + Math.random() * 3.5; // a bout of songs, then a long listen
      else { s.bout = (s.sp === 'dove' ? 1 : 2) + (Math.random() * 4 | 0); s.next = now + d + 14 + Math.random() * 34 + (s.sp === 'dove' ? 30 : 0) + singing * 3 + wind * 6; if (Math.random() < 0.4) { s.pan = Math.random() * 1.7 - 0.85; s.dist = 0.2 + Math.random() * 0.75; } }
    }
  }
}
