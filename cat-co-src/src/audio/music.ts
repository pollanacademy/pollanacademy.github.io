/** Sparse generative piece: felt piano with a nylon guitar now and then, D major pentatonic, long silences. */
import type { Kit } from './kit.ts';

const PENTA = [0, 2, 4, 7, 9]; // D E F# A B
const deg = (d: number) => 62 + 12 * Math.floor(d / 5) + PENTA[((d % 5) + 5) % 5];
/** Bass root and fifth-ish companion, plus melody degrees that sound restful over it. */
const CHORDS: { bass: number[]; home: number[] }[] = [
  { bass: [38, 45, 54], home: [0, 2, 3] }, { bass: [43, 50, 59], home: [4, 1, 3] }, { bass: [35, 47, 54], home: [4, 2, 0] },
  { bass: [40, 47, 55], home: [1, 4, 3] }, { bass: [38, 50, 57], home: [0, 3, 2] }, { bass: [45, 52, 57], home: [3, 1, 4] },
];
const ORDER = [[0, 1, 2, 1], [0, 2, 1, 5], [4, 3, 1, 0], [2, 1, 0, 5], [0, 5, 1, 4]];

export class Music {
  private kit: Kit; private next = 3.5; private line = ORDER[0]; private i = 0; private motif = [2, 3, 5]; private rhythm = [0, 1.5, 2.5]; private rests = 0;
  private bus: BiquadFilterNode; private send: GainNode;
  constructor(kit: Kit) { this.kit = kit; this.bus = kit.filter('lowpass', 3000, 0.3, kit.music); this.send = kit.gain(0.55, kit.verb); kit.music.connect(this.send); this.next += kit.ac.currentTime; }
  update(now: number) {
    if (now < this.next - 0.2) return;
    const k = this.kit, t0 = Math.max(now + 0.05, this.next), beat = 60 / 54, c = CHORDS[this.line[this.i]], R = Math.random, guitar = R() < 0.32;
    const hum = () => (R() - 0.3) * 0.035;
    const pn = (p: number) => k.pan(p, this.bus), L = pn(-0.22), M = pn(0.12), G = pn(0.32);
    // left hand: root, then one or two chord tones, never all at once
    k.note('p', t0, c.bass[0], 0.30 + 0.05 * R(), L);
    if (guitar) [0, 1, 2, 1].forEach((x, j) => { if (R() < 0.85) k.note('g', t0 + (0.5 + j * 0.75) * beat + hum(), c.bass[x] + (x ? 0 : 12), 0.13 + 0.04 * R(), G); });
    else { k.note('p', t0 + beat * 0.5 + hum(), c.bass[1], 0.17 + 0.04 * R(), L); if (R() < 0.6) k.note('p', t0 + beat * 1.5 + hum(), c.bass[2], 0.13 + 0.04 * R(), L); }
    // right hand: a remembered motif, bent toward the chord; sometimes nothing
    if (this.i === 0 || R() < 0.22) {
      const n = 2 + (R() * 3 | 0); let d = c.home[R() * 3 | 0] + (R() < 0.45 ? 5 : 0); this.motif = [d]; this.rhythm = [R() < 0.4 ? 0.5 : 1];
      for (let j = 1; j < n; j++) { d += [-2, -1, -1, 1, 1, 2][R() * 6 | 0]; d = Math.max(0, Math.min(9, d)); this.motif.push(d); this.rhythm.push(this.rhythm[j - 1] + [0.5, 1, 1, 1.5][R() * 4 | 0]); }
    }
    if (R() < 0.84) this.motif.forEach((d, j) => {
      const last = j === this.motif.length - 1; if (last) { const oct = Math.floor(d / 5) * 5; d = c.home.reduce((a, h) => Math.abs(h + oct - d) < Math.abs(a - d) ? h + oct : a, 99); }
      k.note('p', t0 + this.rhythm[j] * beat + hum(), deg(d), (last ? 0.20 : 0.25) * (0.8 + 0.3 * R()), M);
      if (last && R() < 0.25) k.note('p', t0 + (this.rhythm[j] + 0.03) * beat, deg(d) + 12, 0.07, M);
    });
    const offline = 'startRendering' in k.ac; if (!offline) setTimeout(() => { L.disconnect(); M.disconnect(); G.disconnect(); }, 14000);
    this.next = t0 + beat * (R() < 0.3 ? 6 : 5);
    if (++this.i >= this.line.length) { this.i = 0; this.line = ORDER[R() * ORDER.length | 0]; this.next += ++this.rests % 3 === 0 ? 22 + 24 * R() : 4 + 7 * R(); }
  }
}
