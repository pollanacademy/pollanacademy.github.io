/** Keeps the picture smooth on a phone: fewer pixels when frames are late, more again when there is room. Works on frame times alone, so it can be tried without a screen. */
export interface Pace {
  /** 1 is every pixel of the level, never less than `least`. */ scale: number;
  /** True while a few frames go by with nothing drawn, to see how fast the screen itself is. */ resting: boolean;
}
const PACE = '1'; // another one when the game has become lighter or heavier
const SPAN = 1.2, QUIET = 5, MAX_WAIT = 160;

export class Pacer implements Pace {
  scale = 1; resting = false;
  /** Seconds from one picture to the next that this screen allows: a phone saving its battery shows 30 a second, however little is drawn. */
  beat = 1 / 60;
  /** Late for a while with nothing left to give up. */ stuck = 0;
  least: number;
  private list: number[] = []; private sum = 0; private slow = 0; private calm = 0; private wait = 20; private since = 1e9; private skip = 1; private asked = 1e9; private rest: number[] = [];
  constructor(least = 0.75) { this.least = least; }

  /** After a menu, a pause or a new size: the next moment says nothing. */
  settle(s = 1) { this.skip = Math.max(this.skip, s); this.list.length = 0; this.sum = 0; }
  /** A new level starts at its full size. */
  reset() { this.scale = 1; this.slow = this.calm = this.stuck = 0; this.wait = 20; this.since = 1e9; this.settle(2); }
  /** Where the last visit ended, on the same level and version of the game: the first seconds need not be slow again. Below full size it climbs by itself when there is room. */
  from(note: string | null, level: string) { const [v, q, s] = (note ?? '').split('|'), n = Number(s); if (v === PACE && q === level && n > 0) this.scale = Math.min(1, Math.max(this.least, n)); return this.scale; }
  note(level: string) { return `${PACE}|${level}|${this.scale.toFixed(3)}`; }
  /** What was measured while nothing was drawn. */
  screen(times: number[]) { const t = [...times].sort((a, b) => a - b)[times.length >> 1]; if (t > 0) this.beat = t > 0.026 && t < 0.045 ? 1 / 30 : 1 / 60; }

  /** `dt`: seconds since the last frame. True when `scale` has changed. */
  frame(dt: number): boolean {
    this.asked += dt; this.since += dt;
    if (this.resting) { this.rest.push(dt); if (this.rest.length < QUIET) return false; this.resting = false; this.screen(this.rest.slice(2)); this.rest = []; this.settle(0.5); return false; }
    if (dt > 0.25) { this.settle(0.5); return false; } // the page was away, or something was being built
    if (this.skip > 0) { this.skip -= dt; return false; }
    this.list.push(dt); this.sum += dt; if (this.sum < SPAN) return false;
    // the middle half: one long frame is a hitch, not a slow phone
    const l = this.list.sort((a, b) => a - b), a = l.length >> 2, b = Math.max(a + 1, l.length - a); let t = 0; for (let i = a; i < b; i++) t += l[i]; t /= b - a; const late = t / this.beat; this.list = []; this.sum = 0;
    if (late < 0.62) this.beat = 1 / 60; // the battery is no longer being saved
    if (late <= 1.15) { this.slow = this.stuck = 0; this.calm += SPAN; if (this.scale < 1 && this.calm >= this.wait) return this.to(this.scale * 1.1, true); return false; }
    this.calm = 0; if (++this.slow < 2) return false; this.slow = 0;
    // steady at just under 30 a second: is that the phone, or the screen?
    if (this.beat < 0.02 && t > 0.029 && t < 0.037 && this.asked > 45) { this.asked = 0; this.resting = true; return false; }
    if (this.since < 12) this.wait = Math.min(MAX_WAIT, this.wait * 2); // it was the last step up that did it
    if (this.scale <= this.least + 1e-3) { this.stuck += SPAN * 2; return false; }
    return this.to(this.scale * Math.max(0.8, Math.min(0.92, Math.sqrt(1 / late))), false);
  }
  private to(s: number, up: boolean) { s = Math.max(this.least, s > 0.96 ? 1 : s); if (s === this.scale) return false; this.scale = s; this.since = up ? 0 : 1e9; this.calm = 0; this.settle(0.6); return true; }
}

/** A screen of 144 or 240 pictures a second needs no more than 60 to 90 to look smooth, and each picture costs the same work again. Every second, third or fourth beat of the screen then gets one, always evenly. */
export class Beats {
  /** One picture for so many beats of the screen. */ every = 1;
  /** Seconds from one beat to the next. */ beat = 1 / 60;
  private last = 0; private drawn = -1e9; private list: number[] = [];
  /** `now` in ms, once for each beat. True when this one gets a picture. */
  due(now: number): boolean {
    const d = (now - this.last) / 1000; this.last = now; if (d > 0.001 && d < 0.1) this.list.push(d);
    // late pictures only make the time longer, so the quick ones tell how fast the screen is
    if (this.list.length >= 90) { this.beat = this.list.sort((a, b) => a - b)[18]; this.list = []; this.every = Math.max(1, Math.floor(1 / this.beat / 60 + 0.1)); }
    if (this.every > 1 && now - this.drawn < (this.every - 0.5) * this.beat * 1000) return false; this.drawn = now; return true;
  }
}
