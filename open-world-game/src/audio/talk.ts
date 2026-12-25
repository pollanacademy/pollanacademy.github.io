import type { TalkSound } from '../core/types.ts';
import type { Kit } from './kit.ts';
import { LINES, type Pack } from './lines.ts';

const FILES: Record<Pack, string> = { street: new URL('./talk/street.mp3', import.meta.url).href, work: new URL('./talk/work.mp3', import.meta.url).href, tales: new URL('./talk/tales.mp3', import.meta.url).href };
/** Metres within which a voice is at its full, and where it is gone. The loudspeaker of the market carries further. */
export const FULL = 3, GONE = 18, CARRIES = 2.6;
/** How loud a voice is at `d` metres, 0 to 1. */
export function loudAt(d: number, far = false): number { const x = d / (far ? CARRIES : 1); if (x <= FULL) return 1; if (x >= GONE) return 0; const u = (x - FULL) / (GONE - FULL); return (FULL / x) ** 1.05 * (1 - u * u); }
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
interface Said { line: number; since: number; out: boolean; shape?: Float32Array; src?: AudioBufferSourceNode; gain: GainNode; lp: BiquadFilterNode; pan: AudioNode; room: GainNode }

/** Plays the recorded voices from where people stand. Who says what and when is in life/talk.ts. */
export class Talk {
  private packs = new Map<Pack, ArrayBuffer>(); private on = new Map<number, Said>(); private kit?: Kit; private bus?: GainNode; private asked = false; private vol = 0.8;
  /** What is left of the music while somebody near by speaks. */ duck = 1;
  attach(k: Kit) { this.kit = k; this.on.clear(); this.bus = k.gain(this.loud(), k.master); }
  private loud() { return this.vol ** 1.6 * 1.9; }
  volume(v: number) { this.vol = v; this.bus?.gain.setTargetAtTime(this.loud(), this.kit!.ac.currentTime, 0.05); }
  /** One pack after the other; what does not come is tried once more, and then those people stay silent. */
  async load(get = bytes) {
    if (this.asked) return; this.asked = true;
    for (const wait of [0, 20000]) for (const p of Object.keys(FILES) as Pack[]) { if (this.packs.has(p)) continue; if (wait) await new Promise(r => setTimeout(r, wait)); try { this.packs.set(p, await get(FILES[p])); } catch { /* next time */ } }
  }
  ready(line: number) { return this.packs.has(LINES[line].pack); }
  /** 0 to 1 while it is heard, -1 before that. */
  level(line: number): number { const s = this.on.get(line), k = this.kit; if (!s?.shape || !k) return -1; const i = Math.floor((k.ac.currentTime - s.since) / STEP); return i < 0 ? 0 : s.shape[i] ?? 0; }

  input(list: readonly TalkSound[]) {
    const k = this.kit; if (!k || !this.bus) return; const now = k.ac.currentTime; let near = 0;
    for (const t of list) {
      const s = this.on.get(t.line) ?? this.begin(t.line); if (!s) continue; const g = loudAt(t.d, LINES[t.line].who === 'loa') * (t.inside ? 0.4 : 1), side = Math.hypot(t.dx, t.dz), first = !s.src;
      const set = (p: AudioParam, v: number) => { if (first) p.value = v; else p.setTargetAtTime(v, now, 0.06); };
      set(s.gain.gain, g); set(s.lp.frequency, t.inside ? 480 : (2200 + 12500 * Math.exp(-Math.max(0, t.d - FULL) / 8)) * (t.dz < 0 && t.d > 1 ? 0.8 : 1)); set(s.room.gain, t.d < 0.5 ? 0.03 : 0.07 + 0.012 * Math.min(12, t.d));
      if ('pan' in s.pan) set((s.pan as StereoPannerNode).pan, t.d < 0.5 || t.inside ? 0 : (t.dx / Math.max(side, 1)) * 0.75); if (s.shape) near = Math.max(near, g);
    }
    for (const s of this.on.values()) if (!list.some(t => t.line === s.line)) this.end(s);
    this.duck = near > 0.2 ? 0.55 : near > 0.07 ? 0.8 : 1;
  }
  private begin(line: number): Said | undefined {
    const k = this.kit!, l = LINES[line], pack = this.packs.get(l.pack); if (!pack) return;
    const pan = k.pan(0, this.bus!), gain = k.gain(0, pan), lp = k.filter('lowpass', 14000, 0.4, gain), room = k.gain(0.1, k.verb), s: Said = { line, since: 0, out: false, gain, lp, pan, room }; gain.connect(room); this.on.set(line, s);
    void new Promise<AudioBuffer>((ok, no) => { const p = k.ac.decodeAudioData(pack.slice(l.at, l.at + l.size), ok, no) as Promise<AudioBuffer> | undefined; p?.then(ok, no); }).then(b => {
      if (s.out || this.kit !== k) return; s.src = k.ac.createBufferSource(); s.src.buffer = b; s.src.connect(lp); s.since = k.ac.currentTime + 0.02; s.shape = shapeOf(b.getChannelData(0), b.sampleRate); s.src.onended = () => this.drop(s, false); s.src.start(s.since);
    }).catch(() => this.drop(s, false)); return s;
  }
  /** Off the desk. A line that is over stays in the list until it is no longer asked for, so it does not begin again. */
  private drop(s: Said, gone = true) { s.pan.disconnect(); s.gain.disconnect(); s.lp.disconnect(); if (gone && this.on.get(s.line) === s) this.on.delete(s.line); }
  private end(s: Said) { s.out = true; this.on.delete(s.line); if (!s.src) return this.drop(s); const now = this.kit!.ac.currentTime; s.gain.gain.cancelScheduledValues(now); s.gain.gain.setTargetAtTime(0, now, 0.05); try { s.src.stop(now + 0.3); } catch { this.drop(s); } }
}
