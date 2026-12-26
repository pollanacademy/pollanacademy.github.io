/** What the traffic police bring along: light bars and round lamps in two halves that flash in turn, cones, a barrier and a folding sign. */
import { Kit, type V3 } from '../../world/kit.ts';
import { geometry } from '../../vehicles/model.ts';
import { stick } from '../../vehicles/everyday.ts';
import { BLACK, on, STEEL, Z } from '../../vehicles/paint.ts';
import { pair } from '../../vehicles/parts.ts';
import type { BufferGeometry } from 'three';
import { ART } from './art.ts';

const WHITE = 0xf2f3ef;
export interface Bar { y: number; z: number; half: number; /** where the coloured lenses begin, beside the clear one in the middle */ mid: number; /** half the height and half the depth of the lenses */ h: number; d: number; /** how far the ends lie behind the middle */ vee: number }
const P = Math.PI, se = (n: number, e: number) => Math.sign(n) * Math.abs(n) ** e;
/** One rounded, fluted lens from x0 out to x1 on the side `s`; its outer end is a dome, `both` closes the inner one the same way. */
function lens(k: Kit, o: Bar, s: 1 | -1, x0: number, x1: number, fat = 1) {
  const low = k.detail < .6, w = x1 - x0, dome = o.d * .9; k.sheet(low ? 10 : 24, low ? 5 : 18, (u, v) => {
    const e = v < .6 ? (v / .6) * (1 - dome / w) : 1 - dome / w + Math.sin(((v - .6) / .4) * P / 2) * dome / w, x = x0 + e * w, q = Math.max(0, (x - (x1 - dome)) / dome), r = Math.sqrt(Math.max(0, 1 - q * q)) * fat, a = u * P * 2, f = 1, c = se(Math.cos(a), .75), t = se(Math.sin(a), .8);
    return [s * x, o.y + o.h + t * o.h * f * (t < 0 ? Math.max(r, .6) : .35 * r ** 2 + .65 * r), o.z + (x / o.half) * o.vee + c * o.d * r * f];
  }, { flip: s < 0 });
}
/** The black tray under the lenses, the clear lens between them, and the feet down to the roof. `roof(x)` is the height of the roof there. */
export function tray(k: Kit, o: Bar, roof: (x: number) => number) {
  const low = k.detail < .6, Z0 = (x: number) => o.z + (Math.abs(x) / o.half) * o.vee; for (const s of [-1, 1] as const) {
    BLACK(k, .5).beam([0, o.y - .008, Z0(0)], [s * (o.half - o.d * .5), o.y - .008, Z0(o.half - o.d * .5)], o.d * 1.7, .030, { b: low ? 0 : .008 }); const x = o.half * .72, r = roof(x); k.box(.06, o.y - r + .02, .15, s * x, (o.y + r) / 2 - .012, Z0(x), { b: low ? 0 : .010 }); if (!low) STEEL(k, .3, 0xb9bcc0).box(.030, .012, .17, s * x, r + .008, Z0(x), { b: .003 });
    if (!low) STEEL(k, .25, 0xc6cacd).box(.010, o.h * 2 + .010, o.d * 2 + .008, s * o.mid, o.y + o.h, Z0(o.mid), { b: .004 }); on(k, Z.plain, WHITE, .14); lens(k, { ...o, vee: o.vee * o.mid / o.half }, s, 0, o.mid + o.d * .8, .97);
  }
}
const pick = (g: BufferGeometry) => { for (const a of ['aCol', 'aSurf']) g.deleteAttribute(a); return g; };
/** The coloured lenses of a light bar, left and right half. */
export function barLamps(o: Bar, detail: number): [BufferGeometry, BufferGeometry] { const half = (s: 1 | -1) => { const k = new Kit(() => 0, detail, 3); on(k, Z.plain); lens(k, o, s, o.mid, o.half); return pick(geometry(k)); }; return [half(-1), half(1)]; }
/** A round lamp on a pole: red dome over a blue ring. */
export function pole(k: Kit, at: V3, h: number, r = .052) { const n = k.detail < .6 ? 10 : 18;
  STEEL(k, .2, 0xc6cacd).cyl(at, [at[0], at[1] + h, at[2]], .010, .010, 10); BLACK(k, .5).lathe([[.001, -.02], [.018, -.018], [r * .8, -.004], [r + .004, .002], [r + .004, .014], [.001, .015]], n, at[0], at[1] + h, at[2]).lathe([[r * .97, .058], [r + .002, .059], [r + .002, .064], [r * .97, .065]], n, at[0], at[1] + h, at[2]);
}
export function poleLamps(at: V3, h: number, detail: number, r = .052): [BufferGeometry, BufferGeometry] {
  const one = (p: [number, number][]) => { const k = new Kit(() => 0, detail, 3); on(k, Z.plain).lathe(p, detail < .6 ? 12 : 22, at[0], at[1] + h, at[2]); return pick(geometry(k)); };
  return [one([[r, .063], [r * .985, .092], [r * .86, .121], [r * .56, .139], [.001, .146]]), one([[r * .985, .014], [r, .022], [r, .052], [r * .985, .060]])];
}
/** Traffic cone, on the ground at the origin. */
export function cone(k: Kit) { const low = k.detail < .6, n = low ? 9 : 18; BLACK(k, .9).box(.34, .035, .34, 0, .018, 0, { b: low ? 0 : .010 }); on(k, Z.plain, 0xf0501a, .55).lathe([[.130, .034], [.124, .046], [.030, .69], [.022, .70], [.001, .70]], n); on(k, Z.plain, 0xf6f6f2, .3).lathe([[.0905, .29], [.0665, .455]], n).lathe([[.0535, .54], [.0405, .635]], n); }
/** Striped barrier, 1.5 m wide, standing at the origin and facing along z. Folded, its legs lie flat against the boards. */
export function barrier(k: Kit, folded = false) {
  const low = k.detail < .6, d = folded ? .035 : .26, W = 1.5, n = 6; for (const s of [-.6, .6]) { STEEL(k, .4, 0x9a9da1); for (const e of [-1, 1]) k.beam([s, 0, e * d], [s, .98, e * .012], .035, .022, { b: 0 }); if (!folded) k.beam([s, .3, d * .69], [s, .3, -d * .69], .018, .018, { b: 0 }); }
  for (const [y, h] of [[.84, .20], [.50, .16]]) for (let i = 0; i < n; i++) on(k, Z.plain, i % 2 ? 0xf4f4ee : 0xc91f1f, .32).box(W / n, h, .03, (i + .5 - n / 2) * (W / n), y, 0, { b: 0 }); if (!low) { on(k, Z.plain, 0xf2a81d, .3); for (const s of [-.6, .6]) k.cyl([s, .985, -.02], [s, .985, .02], .042, .042, 14); }
}
/** Yellow folding sign, .6 by .6, standing at the origin and facing -z; folded it is flat. Its face goes to `B`. */
export function sign(k: Kit, B: Kit, folded = false) {
  const d = folded ? .018 : .2; BLACK(k, .5); for (const s of [-.27, .27]) { k.beam([s, 0, -d], [s, .86, -.012], .026, .016, { b: 0 }); k.beam([s, 0, d], [s, .86, .012], .026, .016, { b: 0 }); }
  const y0 = .22, y1 = .84, z = (y: number) => -d + (d - .012) * (y / .86) - .014; on(k, Z.plain, 0xe0b01c, .4).sheet(1, 1, (u, v) => { const y = y0 + (y1 - y0) * v; return [.31 - u * .62, y, z(y)]; }, { two: true, thick: .008 });
  stick(B, ART.slow, 1, 1, (u, v) => { const y = y1 - (y1 - y0) * v; return { p: [.305 - u * .61, y, z(y) - .003], n: [0, 0, -1] }; });
}
/** Loudspeaker horn with its mouth toward -z. */
export function horn(k: Kit, x: number, y: number, z: number, r = .070) { k.push(x, y, z, 0, -Math.PI / 2); on(k, Z.plain, 0xb9bdc0, .4, .2).lathe([[.001, -.14], [.036, -.138], [.036, -.085], [.020, -.075], [.028, -.045], [r * .72, -.012], [r, .012], [r * 1.04, .016], [r * 1.03, .020], [r * .95, .014], [r * .62, -.014], [.022, -.05]], k.detail < .6 ? 10 : 20); on(k, Z.plain, 0x15171a, .5).lathe([[.0225, -.05], [.020, -.012], [.001, -.004]], k.detail < .6 ? 8 : 12); k.pop(); }
export { pair };
