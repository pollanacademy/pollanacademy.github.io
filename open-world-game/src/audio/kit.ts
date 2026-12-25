import type { Pcm } from './dsp.ts';

/** Thin helpers over one AudioContext (live or offline) plus the mixer buses. */
export class Kit {
  readonly ac: BaseAudioContext;
  readonly master: GainNode; readonly music: GainNode; readonly sfx: GainNode; readonly amb: GainNode; readonly machine: GainNode; readonly verb: GainNode;
  private bufs = new Map<string, AudioBuffer>();
  constructor(ac: BaseAudioContext) {
    this.ac = ac;
    const g = (v: number, to: AudioNode) => { const n = ac.createGain(); n.gain.value = v; n.connect(to); return n; };
    // glue compressor, then a fast limiter; the last gain leaves headroom for its overshoot
    const out = g(0.84, ac.destination), lim = ac.createDynamicsCompressor(), glue = ac.createDynamicsCompressor(), hp = ac.createBiquadFilter();
    lim.threshold.value = -7; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.09;
    glue.threshold.value = -22; glue.knee.value = 14; glue.ratio.value = 2.2; glue.attack.value = 0.018; glue.release.value = 0.28;
    hp.type = 'highpass'; hp.frequency.value = 32; hp.Q.value = 0.6;
    lim.connect(out); glue.connect(lim); hp.connect(glue);
    this.master = g(1, hp);
    this.music = g(0.5, this.master); this.sfx = g(0.8, this.master); this.amb = g(0.85, this.master); this.machine = g(0.62, this.master);
    this.verb = g(1, this.master); // replaced input once the impulse response exists
  }
  setRoom(p: Pcm) {
    // unlike a buffer source, a convolver only accepts the context's own sample rate
    const sr = this.ac.sampleRate, q = p.sr / sr, n = Math.floor((p.ch[0].length - 1) / q);
    const ch = p.ch.map(a => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * q, j = x | 0; o[i] = a[j] + (a[j + 1] - a[j]) * (x - j); } return o; });
    const c = this.ac.createConvolver(); c.normalize = true; c.buffer = this.buffer('room', { sr, ch }); const o = this.ac.createGain(); o.gain.value = 0.9; this.verb.disconnect(); this.verb.connect(c); c.connect(o); o.connect(this.master);
  }
  buffer(key: string, p: Pcm): AudioBuffer {
    let b = this.bufs.get(key);
    if (!b) { b = this.ac.createBuffer(p.ch.length, p.ch[0].length, p.sr); p.ch.forEach((c, i) => b!.copyToChannel(c as Float32Array<ArrayBuffer>, i)); this.bufs.set(key, b); }
    return b;
  }
  has(key: string) { return this.bufs.has(key); }
  get(key: string) { return this.bufs.get(key); }
  gain(v: number, to: AudioNode): GainNode { const n = this.ac.createGain(); n.gain.value = v; n.connect(to); return n; }
  filter(type: BiquadFilterType, f: number, q: number, to: AudioNode): BiquadFilterNode { const n = this.ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; }
  pan(p: number, to: AudioNode): AudioNode { if (!this.ac.createStereoPanner) return this.gain(1, to); const n = this.ac.createStereoPanner(); n.pan.value = p; n.connect(to); return n; }
  loop(b: AudioBuffer, to: AudioNode, rate = 1): AudioBufferSourceNode { const s = this.ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(0, Math.random() * b.duration); return s; }
  shot(b: AudioBuffer | undefined, t: number, to: AudioNode, gain = 1, rate = 1, dur?: number) {
    if (!b) return; const g = this.gain(gain, to), s = this.ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(g); s.start(t); if (dur) { g.gain.setValueAtTime(gain, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.08); s.stop(t + dur + 0.1); }
    s.onended = () => g.disconnect();
  }
  /** Decaying sine with a soft attack. */
  ping(t: number, f: number, dec: number, amp: number, to: AudioNode, f1 = f, att = 0.003) {
    const o = this.ac.createOscillator(), g = this.gain(0, to); o.frequency.setValueAtTime(f, t); if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + dec);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + att); g.gain.setTargetAtTime(0, t + att, dec / 4); o.connect(g); o.start(t); o.stop(t + att + dec * 2); o.onended = () => g.disconnect();
  }
  /** Filtered noise swell. */
  puff(t: number, dur: number, f0: number, f1: number, q: number, amp: number, to: AudioNode, peak = 0.3, type: BiquadFilterType = 'bandpass') {
    const n = this.get('pink'); if (!n) return; const g = this.gain(0, to), f = this.filter(type, f0, q, g), s = this.ac.createBufferSource(); s.buffer = n; s.loop = true;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + dur * peak); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); s.start(t, Math.random() * 3); s.stop(t + dur + 0.02); s.onended = () => g.disconnect();
  }
  /** Follow drawn pitch and loudness curves with one oscillator (bird phrases, bees). */
  curve(t: number, dur: number, freq: Float32Array, amp: Float32Array, to: AudioNode, type: OscillatorType = 'sine') {
    const o = this.ac.createOscillator(), g = this.gain(0, to); o.type = type;
    o.frequency.setValueCurveAtTime(freq as Float32Array<ArrayBuffer>, t, dur); g.gain.setValueCurveAtTime(amp as Float32Array<ArrayBuffer>, t, dur); o.connect(g); o.start(t); o.stop(t + dur + 0.02); o.onended = () => g.disconnect();
  }
  /** Nearest sampled piano ('p') or guitar ('g') note, repitched. */
  note(kind: 'p' | 'g', t: number, midi: number, gain: number, to: AudioNode) {
    let best: AudioBuffer | undefined, bm = 0;
    for (const [k, b] of this.bufs) if (k[0] === kind && /^.\d+$/.test(k)) { const m = Number(k.slice(1)); if (!best || Math.abs(m - midi) < Math.abs(bm - midi)) { best = b; bm = m; } }
    if (best) this.shot(best, t, to, gain, 2 ** ((midi - bm) / 12)); else this.ping(t, 440 * 2 ** ((midi - 69) / 12), 1.4, gain * 0.5, to, undefined, 0.008);
  }
}
