import type { TalkSound } from '../core/types.ts';
import type { Kit } from './kit.ts';
import { LINES, type Pack } from './lines.ts';

const FILES: Record<Pack, string> = { street: new URL('./talk/street.mp3', import.meta.url).href, work: new URL('./talk/work.mp3', import.meta.url).href, tales: new URL('./talk/tales.mp3', import.meta.url).href };
/** Metres within which a voice is at its full, and where it is gone. The loudspeaker of the market carries further. */
export const FULL = 3, GONE = 18, CARRIES = 2.6;
/** How loud a voice is at `d` metres, 0 to 1. */
export function loudAt(d: number, far = false): number { const x = d / (far ? CARRIES : 1); if (x <= FULL) return 1; if (x >= GONE) return 0; const u = (x - FULL) / (GONE - FULL); return (FULL / x) ** 1.05 * (1 - u * u); }
const BED = 0.05;
/** Lines whose sound, muddled together, is the chatter of people further off. */
const CHAT = LINES.filter(l => l.pack === 'street' && (l.when === 'alone' || l.when === 'phone') && l.who !== 'be' && l.who !== 'bo');
/** Loudness of a recording in steps of `STEP` seconds, 0 to 1: how far the mouth opens. */
export const STEP = 0.04;
export function shapeOf(a: Float32Array, sr: number): Float32Array {
  const w = Math.max(1, Math.round(sr * STEP)), o = new Float32Array(Math.ceil(a.length / w)); let top = 1e-4;
  for (let i = 0; i < o.length; i++) { let s = 0, n = 0; for (let j = i * w; j < Math.min(a.length, (i + 1) * w); j += 4) { s += a[j] * a[j]; n++; } o[i] = Math.sqrt(s / Math.max(1, n)); top = Math.max(top, o[i]); }
  for (let i = 0; i < o.length; i++) o[i] = Math.min(1, Math.max(0, o[i] / top - 0.06) * 1.35); return o;
}
const bytes = async (url: string): Promise<ArrayBuffer> => {
  if (url.startsWith('data:')) { const s = atob(url.slice(url.indexOf(',') + 1)), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; } // all in one file, where some hosts allow no fetch
  const r = await fetch(url); if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer();
};
interface Said { line: number; since: number; out: boolean; shape?: Float32Array; src?: AudioBufferSourceNode; gain: GainNode; lp: BiquadFilterNode; pan: AudioNode; room: GainNode; echo: GainNode }

/** Plays the recorded voices from where people stand. Who says what and when is in life/talk.ts. */
export class Talk {
  private packs = new Map<Pack, ArrayBuffer>(); private on = new Map<number, Said>(); private kit?: Kit; private bus?: GainNode; private asked = new Set<Pack>(); private thrifty = false; private vol = 0.8;
  /** What is left of the music while somebody near by speaks. */ duck = 1;
  private walls?: GainNode; /** to the room, as loud as the voices are set */ private wet?: GainNode; private bed?: GainNode; private bedOn = false;
  attach(k: Kit) {
    this.kit = k; this.on.clear(); this.bus = k.gain(this.loud(), k.master); this.wet = k.gain(this.loud() * 0.75, k.verb); this.bed = undefined; this.bedOn = false; this.walls = k.ac.createGain();
    for (const [t, g, p] of [[0.095, 0.2, -0.6], [0.17, 0.11, 0.7]] as const) { const d = k.ac.createDelay(0.3); d.delayTime.value = t; this.walls.connect(d); d.connect(k.filter('lowpass', 1700, 0.5, k.gain(g, k.pan(p, this.bus)))); } // house fronts on both sides of the street
  }
  /** Twenty seconds of many people talking at once, too far to make out. Made from the lines themselves, at half the rate. */
  private async chatter(k: Kit) {
    if (this.bedOn) return; this.bedOn = true; const pack = this.packs.get('street')!, sr = 24000, n = sr * 20, o = new Float32Array(n); let at = 0;
    try { for (const l of CHAT) { const b = await (k.ac.decodeAudioData(pack.slice(l.at, l.at + l.size)) as Promise<AudioBuffer>), a = b.getChannelData(0), q = b.sampleRate / sr, m = Math.floor(a.length / q) - 1; for (let i = 0; i < m; i++) { const x = i * q, j = x | 0; o[(at + i) % n] += (a[j] + (a[j + 1] - a[j]) * (x - j)) * 0.5; } at += Math.floor(n * 0.382); } } catch { return; }
    if (this.kit !== k) return; const b = k.ac.createBuffer(1, n, sr); b.copyToChannel(o, 0); this.bed = k.gain(0, this.bus!); const lp = k.filter('lowpass', 750, 0.4, this.bed); this.bed.connect(k.gain(0.4, this.wet!)); k.loop(b, k.filter('highpass', 180, 0.5, lp));
  }
  private loud() { return this.vol ** 1.6 * 1.9; }
  volume(v: number) { this.vol = v; for (const [n, m] of [[this.bus, 1], [this.wet, 0.75]] as const) n?.gain.setTargetAtTime(this.loud() * m, this.kit!.ac.currentTime, 0.05); }
  /** One pack after the other. `thrifty`, where data may cost money: only a pack somebody is about to speak from. */
  async load(thrifty = false) { this.thrifty = thrifty; if (!thrifty) for (const p of Object.keys(FILES) as Pack[]) await this.fetch(p); }
  /** What does not come is tried once more, and then those people stay silent. */
  private async fetch(p: Pack) { if (this.asked.has(p)) return; this.asked.add(p); for (const wait of [0, 20000]) { if (wait) await new Promise(r => setTimeout(r, wait)); try { this.packs.set(p, await bytes(FILES[p])); return; } catch { /* once more */ } } }
  /** Can it be said now? Asking is what fetches it where data is dear. With the voices off it is only written, and nothing is fetched. */
  ready(line: number) { const p = LINES[line].pack; if (this.packs.has(p) || this.mute) return true; if (this.thrifty) void this.fetch(p); return false; }
  /** No voice is to be heard: the slider, or all sound, is at nought. */ mute = false;
  /** 0 to 1 while it is heard, -1 before that. */
  level(line: number): number { const s = this.on.get(line), k = this.kit; if (!s?.shape || !k) return -1; const i = Math.floor((k.ac.currentTime - s.since) / STEP); return i < 0 ? 0 : s.shape[i] ?? 0; }

  /** `crowd`, 0 to 1: how many people stand about further off. */
  input(list: readonly TalkSound[], crowd = 0) {
    const k = this.kit; if (!k || !this.bus) return; const now = k.ac.currentTime; let near = 0;
    for (const t of list) {
      const s = this.on.get(t.line) ?? (this.mute ? undefined : this.begin(t.line)); if (!s) continue; const g = loudAt(t.d, LINES[t.line].who === 'loa') * (t.inside ? 0.4 : 1), side = Math.hypot(t.dx, t.dz), first = !s.src;
      const set = (p: AudioParam, v: number) => { if (first) p.value = v; else p.setTargetAtTime(v, now, 0.06); };
      set(s.gain.gain, g); set(s.lp.frequency, t.inside ? 480 : (2200 + 12500 * Math.exp(-Math.max(0, t.d - FULL) / 8)) * (t.dz < 0 && t.d > 1 ? 0.8 : 1)); set(s.echo.gain, t.inside ? 0 : t.d < 0.5 ? 0.35 : 0.6 + 0.04 * Math.min(12, t.d)); set(s.room.gain, t.d < 0.5 ? 0.03 : 0.07 + 0.012 * Math.min(12, t.d));
      if ('pan' in s.pan) set((s.pan as StereoPannerNode).pan, t.d < 0.5 || t.inside ? 0 : (t.dx / Math.max(side, 1)) * 0.75); if (s.shape) near = Math.max(near, g);
    }
    for (const s of this.on.values()) if (!list.some(t => t.line === s.line)) this.end(s);
    if (crowd > 0 && !this.mute && this.packs.has('street')) void this.chatter(k); this.bed?.gain.setTargetAtTime(this.mute ? 0 : BED * crowd * (near > 0.2 ? 0.45 : 1), now, 0.8);
    this.duck = near > 0.2 ? 0.55 : near > 0.07 ? 0.8 : 1;
  }
  private begin(line: number): Said | undefined {
    const k = this.kit!, l = LINES[line], pack = this.packs.get(l.pack); if (!pack) return;
    const pan = k.pan(0, this.bus!), gain = k.gain(0, pan), echo = k.gain(0, this.walls!), lp = k.filter('lowpass', 14000, 0.4, gain), room = k.gain(0.1, this.wet!), s: Said = { line, since: 0, out: false, gain, lp, pan, room, echo }; gain.connect(echo); gain.connect(room); this.on.set(line, s);
    void new Promise<AudioBuffer>((ok, no) => { const p = k.ac.decodeAudioData(pack.slice(l.at, l.at + l.size), ok, no) as Promise<AudioBuffer> | undefined; p?.then(ok, no); }).then(b => {
      if (s.out || this.kit !== k) return; s.src = k.ac.createBufferSource(); s.src.buffer = b; s.src.connect(lp); s.since = k.ac.currentTime + 0.02; s.shape = shapeOf(b.getChannelData(0), b.sampleRate); s.src.onended = () => this.drop(s, false); s.src.start(s.since);
    }).catch(() => this.drop(s, false)); return s;
  }
  /** Off the desk. A line that is over stays in the list until it is no longer asked for, so it does not begin again. */
  private drop(s: Said, gone = true) { s.pan.disconnect(); s.gain.disconnect(); s.echo.disconnect(); s.room.disconnect(); s.lp.disconnect(); if (gone && this.on.get(s.line) === s) this.on.delete(s.line); }
  private end(s: Said) { s.out = true; this.on.delete(s.line); if (!s.src) return this.drop(s); const now = this.kit!.ac.currentTime; s.gain.gain.cancelScheduledValues(now); s.gain.gain.setTargetAtTime(0, now, 0.05); try { s.src.stop(now + 0.3); } catch { this.drop(s); } }
}
