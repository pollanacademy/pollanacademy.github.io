/** A soft two-tone siren and the whistle, made of plain tones. They come out of the channel of the other sounds, so its volume holds for them too. */
export class Siren {
  private at: () => { ac: BaseAudioContext; out: AudioNode } | null; private on?: { a: OscillatorNode; b: OscillatorNode; g: GainNode; ac: BaseAudioContext }; private rest = 0;
  constructor(at: () => { ac: BaseAudioContext; out: AudioNode } | null) { this.at = at; }
  /** `near` 0 to 1. Call every frame. */
  play(near: number, dt: number) {
    if (near <= 0 && !this.on) return; const k = this.at(); if (!k) return;
    if (!this.on) { const { ac } = k, g = ac.createGain(), lp = ac.createBiquadFilter(), a = ac.createOscillator(), b = ac.createOscillator(), h = ac.createGain(); g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 1500; a.type = 'triangle'; b.type = 'sine'; h.gain.value = 0.35; a.connect(lp); b.connect(h).connect(lp); lp.connect(g).connect(k.out); const t = ac.currentTime; for (let i = 0; i < 900; i++) { const f = i % 2 ? 590 : 740; a.frequency.setTargetAtTime(f, t + i * 0.62, 0.05); b.frequency.setTargetAtTime(f * 1.5, t + i * 0.62, 0.05); } a.start(); b.start(); this.on = { a, b, g, ac }; }
    const s = this.on; s.g.gain.setTargetAtTime(0.11 * near, s.ac.currentTime, 0.12); this.rest = near > 0 ? 0 : this.rest + dt; if (this.rest > 1) this.stop();
  }
  stop() { const s = this.on; if (!s) return; this.on = undefined; this.rest = 0; try { s.a.stop(); s.b.stop(); } catch { /* never started */ } s.g.disconnect(); }
  /** One long blow: a high tone that trembles like the pea in a whistle. */
  whistle(loud = 1) { const k = this.at(); if (!k) return; const { ac, out } = k, t = ac.currentTime + 0.01, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13 * loud, t + 0.03); g.gain.setValueAtTime(0.13 * loud, t + 0.75); g.gain.linearRampToValueAtTime(0, t + 0.85); g.connect(out); for (const f of [2350, 2820]) { const o = ac.createOscillator(), l = ac.createOscillator(), d = ac.createGain(); o.frequency.value = f; l.frequency.value = 34; d.gain.value = 95; l.connect(d).connect(o.frequency); o.connect(g); o.start(t); l.start(t); o.stop(t + 0.9); l.stop(t + 0.9); } }
}
