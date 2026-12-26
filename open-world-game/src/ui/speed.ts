import type * as THREE from 'three';

/** Only with `?speed` in the address: a plain box with how fast the game runs here, for a screenshot. Nothing leaves the page. */
export class Speed {
  static make(r: THREE.WebGLRenderer, about: () => string) { return new URLSearchParams(location.search).has('speed') ? new Speed(r, about) : null; }
  private box = document.createElement('pre'); private gaps: number[] = []; private work: number[] = []; private t = 0; private calls = 0; private tris = 0; private n = 0; private gpu: string; private r: THREE.WebGLRenderer; private about: () => string;
  constructor(r: THREE.WebGLRenderer, about: () => string) {
    this.r = r; this.about = about; const gl = r.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); this.gpu = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 60);
    r.info.autoReset = false; // count the shadow maps as well
    this.box.id = 'speed'; document.body.append(this.box);
  }
  /** Seconds since the last frame, and the milliseconds the game itself worked on this one. */
  frame(gap: number, work: number) {
    const i = this.r.info.render; this.calls += i.calls; this.tris += i.triangles; this.n++; this.r.info.reset();
    if (gap < 1) { this.gaps.push(gap); this.work.push(work); if (this.gaps.length > 600) { this.gaps.shift(); this.work.shift(); } }
    if ((this.t += gap) < 0.5) return; this.t = 0; if (!this.gaps.length) return;
    const up = (l: number[]) => [...l].sort((a, b) => a - b), g = up(this.gaps), w = up(this.work), bad = g.slice(-Math.max(1, Math.round(g.length / 100))), mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length, c = this.r.domElement;
    this.box.textContent = `${(1 / mean(g)).toFixed(0)} fps, worst 1%: ${(1 / mean(bad)).toFixed(0)} fps\nscript ${mean(w).toFixed(1)} ms, worst ${w[w.length - 1].toFixed(0)} ms\n${Math.round(this.calls / this.n)} calls, ${Math.round(this.tris / this.n / 1000)}k triangles\n${c.width} x ${c.height}, ratio ${this.r.getPixelRatio().toFixed(2)} of ${devicePixelRatio}\n${this.about()}\n${this.gpu}`;
    this.calls = this.tris = this.n = 0;
  }
}
