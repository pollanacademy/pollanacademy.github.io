/** Sparse generative music: felt piano with a nylon guitar now and then, long silences. The phone plays two more pieces made the same way, and any of the three without the silences. */
import type { Kit } from './kit.ts';

interface Chord { bass: number[]; home: number[] }
interface Piece { scale: number[]; root: number; /** seconds */ beat: number; /** how often the guitar has the left hand, and which one sings */ guitar: number; tune: 'p' | 'g'; /** how often there is a tune */ sing: number; chords: Chord[]; order: number[][] }
const PIECES = {
  bay: { // D E F# A B
    scale: [0, 2, 4, 7, 9], root: 62, beat: 60 / 54, guitar: 0.32, tune: 'p', sing: 0.84,
    // bass root and fifth-ish companion, plus melody degrees that sound restful over it
    chords: [
      { bass: [38, 45, 54], home: [0, 2, 3] }, { bass: [43, 50, 59], home: [4, 1, 3] }, { bass: [35, 47, 54], home: [4, 2, 0] },
      { bass: [40, 47, 55], home: [1, 4, 3] }, { bass: [38, 50, 57], home: [0, 3, 2] }, { bass: [45, 52, 57], home: [3, 1, 4] },
    ],
    order: [[0, 1, 2, 1], [0, 2, 1, 5], [4, 3, 1, 0], [2, 1, 0, 5], [0, 5, 1, 4]],
  },
  lantern: { // D F G A C: hoi Nam
    scale: [0, 3, 5, 7, 10], root: 62, beat: 60 / 80, guitar: 1, tune: 'g', sing: 0.92,
    chords: [{ bass: [38, 45, 53], home: [0, 1, 3] }, { bass: [43, 50, 55], home: [2, 0, 4] }, { bass: [45, 52, 57], home: [3, 4, 0] }, { bass: [41, 48, 57], home: [1, 3, 4] }, { bass: [36, 48, 55], home: [4, 2, 1] }],
    order: [[0, 1, 0, 2], [0, 3, 4, 0], [1, 4, 3, 0], [0, 2, 1, 0]],
  },
  night: { // G A B D E
    scale: [0, 2, 4, 7, 9], root: 55, beat: 60 / 40, guitar: 0, tune: 'p', sing: 0.62,
    chords: [{ bass: [31, 43, 50], home: [0, 2, 3] }, { bass: [36, 43, 52], home: [4, 1, 0] }, { bass: [40, 47, 55], home: [4, 2, 3] }, { bass: [38, 45, 54], home: [3, 1, 2] }],
    order: [[0, 1, 2, 1], [0, 2, 1, 3], [2, 1, 0, 0]],
  },
} satisfies Record<string, Piece>;
export type Station = keyof typeof PIECES;
export const STATIONS = Object.keys(PIECES) as Station[];

export class Music {
  private kit: Kit; private next = 3.5; private piece: Piece = PIECES.bay; private radio = false; private off = false; private line = this.piece.order[0]; private i = 0; private motif = [2, 3, 5]; private rhythm = [0, 1.5, 2.5]; private rests = 0;
  private bus: BiquadFilterNode; private send: GainNode;
  constructor(kit: Kit) { this.kit = kit; this.bus = kit.filter('lowpass', 3000, 0.3, kit.music); this.send = kit.gain(0.55, kit.verb); kit.music.connect(this.send); this.next += kit.ac.currentTime; }
  /** `radio`: chosen on the phone, so it plays on without the long silences. */
  tune(id: Station | null, radio: boolean) {
    this.off = !id; this.radio = radio; if (!id || this.piece === PIECES[id]) return;
    this.piece = PIECES[id]; this.line = this.piece.order[0]; this.i = 0; this.next = this.kit.ac.currentTime + 0.6;
  }
  update(now: number) {
    if (this.off || now < this.next - 0.2) return;
    const k = this.kit, t0 = Math.max(now + 0.05, this.next), Q = this.piece, beat = Q.beat, c = Q.chords[this.line[this.i]], R = Math.random, guitar = R() < Q.guitar, five = Q.scale, deg = (d: number) => Q.root + 12 * Math.floor(d / 5) + five[((d % 5) + 5) % 5];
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
    if (R() < Q.sing) this.motif.forEach((d, j) => {
      const last = j === this.motif.length - 1; if (last) { const oct = Math.floor(d / 5) * 5; d = c.home.reduce((a, h) => Math.abs(h + oct - d) < Math.abs(a - d) ? h + oct : a, 99); }
      k.note(Q.tune, t0 + this.rhythm[j] * beat + hum(), deg(d), (last ? 0.20 : 0.25) * (Q.tune === 'g' ? 0.8 : 1) * (0.8 + 0.3 * R()), M);
      if (last && R() < 0.25) k.note(Q.tune, t0 + (this.rhythm[j] + 0.03) * beat, deg(d) + 12, 0.07, M);
    });
    const offline = 'startRendering' in k.ac; if (!offline) setTimeout(() => { L.disconnect(); M.disconnect(); G.disconnect(); }, 14000);
    this.next = t0 + beat * (R() < 0.3 ? 6 : 5);
    if (++this.i >= this.line.length) { this.i = 0; this.line = Q.order[R() * Q.order.length | 0]; this.next += this.radio ? beat * 2 : ++this.rests % 3 === 0 ? 22 + 24 * R() : 4 + 7 * R(); }
  }
}
