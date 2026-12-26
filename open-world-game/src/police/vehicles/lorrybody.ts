/** The cab of the police lorry: rounded, over the engine, with a big raked windscreen. Drawn from photographs. +x half; x, y, z in metres. */
import type { V3 } from '../../world/kit.ts';
import { lerp } from '../../vehicles/body.ts';
import { arch } from '../../vehicles/rangerbody.ts';
import { Cage, type P2, type Skin } from '../../vehicles/skin.ts';

export const FZ = -1.40, RZ = 1.40, R = .385, BACK = -.76, ARCH = [[-1.40, .385, .515, .565], [1.4, .4, .1, .1]] as const;
/** Heights up the cab; how far forward its middle and its front corner stand there; how far out the corner and the door. */
const Y = [.62, .80, .98, 1.16, 1.34, 1.56, 1.80, 2.04], ZC = [-2.420, -2.452, -2.462, -2.448, -2.400, -2.285, -2.145, -1.965], ZE = [-2.120, -2.150, -2.160, -2.145, -2.100, -1.995, -1.860, -1.700], XE = [.828, .840, .844, .842, .832, .806, .776, .742], XS = [.858, .872, .876, .873, .862, .838, .808, .768];
const T = [0, .10, .26, .44, .62, .80, .93, 1], OUT = [0, .44, .72, .90, 1], BOW = [0, .045, .17, .45, 1], EDGE = [2.04, 2.078, 2.096, 2.100, 2.100, 2.096, 2.080, 2.03], MID = [2.085, 2.142, 2.172, 2.182, 2.184, 2.180, 2.165, 2.11], CROWN = [0, .05, .20, .52, 1];
const m = Y.length, n = T.length, zb = (r: number) => lerp(BACK, BACK - .045, BOW[r]), bx = (i: number) => XS[i] - .018;
const STRIP = OUT.map((o, r): V3[] => [...Y.map((y, i): V3 => [o * XE[i], i === m - 1 ? lerp(MID[0], EDGE[0], CROWN[r]) : y, lerp(ZC[i], ZE[i], BOW[r])]),
  ...T.slice(1, -1).map((t, j): V3 => [o * lerp(XE[m - 1], XS[m - 1], Math.min(1, t * 3)), lerp(MID[j + 1], EDGE[j + 1], CROWN[r]), lerp(lerp(ZC[m - 1], ZE[m - 1], BOW[r]), zb(r), t)]),
  ...Y.map((_, q): V3 => { const i = m - 1 - q; return [o * bx(i), i === m - 1 ? lerp(MID[n - 1], EDGE[n - 1], CROWN[r]) : Y[i], zb(r)]; })]);
const SIDE = Y.map((_, q): V3[] => { const i = m - 1 - q; return T.map((t, j): V3 => j === 0 ? STRIP[4][i] : j === n - 1 ? STRIP[4][2 * m + n - 3 - i] : i === m - 1 ? STRIP[4][m - 1 + j] : [lerp(XE[i], XS[i], Math.min(1, t * 3.2)), Y[i], lerp(ZE[i], zb(4), t)]); });

const flare = (p: V3): V3 => { const [cz, cy, , r] = ARCH[0], d = Math.hypot(p[2] - cz, Math.max(0, p[1] - cy)) - r, e = Math.min(1, Math.max(0, .5 - d / .05)); return [p[0] + .014 * e * e * (3 - 2 * e), p[1], p[2]]; };
export const cabSkin = (detail: number): Skin => new Cage().grid(STRIP, (_, c) => (c < m - 1 ? 'nose' : c < m + n - 2 ? 'roof' : 'back'), { col: { [m + n - 2]: () => .6 } }).grid(SIDE, () => 'side').skin(detail < .6 ? 1 : 2, (p, t) => (t === 'side' ? flare(p) : p));

/** Outlines. side = [z, y], front = [x, y]. */
export const DOOR: P2[] = [[-2.000, 1.30], [-2.040, 1.16], [-2.045, .98], [-2.030, .80], [-1.985, .66], [-1.945, .66], [-1.915, .76], [-1.830, .885], [-1.72, .965], [-1.58, 1.010], [-1.44, 1.022], [-1.24, 1.000], [-1.08, .930], [-.965, .820], [-.925, .80], [-.875, .84], [-.862, .95], [-.862, 1.80], [-.880, 1.930], [-.930, 1.990], [-1.02, 2.012], [-1.50, 2.018], [-1.600, 2.000], [-1.665, 1.945], [-1.76, 1.78]];
/** The black rubber round the door window; its lower edge climbs toward the back. */
export const DLO: P2[] = [[-1.955, 1.300], [-1.935, 1.262], [-1.88, 1.252], [-1.50, 1.312], [-1.02, 1.388], [-.945, 1.415], [-.925, 1.47], [-.925, 1.78], [-.942, 1.880], [-.985, 1.930], [-1.06, 1.945], [-1.48, 1.950], [-1.575, 1.932], [-1.635, 1.880], [-1.74, 1.70], [-1.86, 1.475]];
export const DOORGLASS: P2[] = [[-1.915, 1.312], [-1.88, 1.290], [-1.50, 1.350], [-1.03, 1.424], [-.973, 1.445], [-.960, 1.48], [-.960, 1.77], [-.975, 1.860], [-1.01, 1.900], [-1.07, 1.912], [-1.47, 1.916], [-1.545, 1.902], [-1.60, 1.858], [-1.71, 1.675], [-1.825, 1.465]];
export const FRIT: P2[] = [[-.02, 1.318], [.40, 1.324], [.62, 1.340], [.715, 1.370], [.752, 1.425], [.745, 1.56], [.722, 1.78], [.700, 1.93], [.672, 1.995], [.600, 2.030], [.40, 2.052], [-.02, 2.062]], SCREEN: P2[] = [[-.02, 1.372], [.40, 1.376], [.60, 1.388], [.678, 1.412], [.705, 1.455], [.697, 1.57], [.676, 1.78], [.655, 1.905], [.632, 1.950], [.575, 1.978], [.40, 1.996], [-.02, 2.006]];
const LAMP: P2[] = [[.455, .955], [.62, .972], [.90, .990], [.90, .735], [.70, .722], [.490, .722]], LAMPSIDE: P2[] = [[-2.225, .990], [-2.10, .985], [-1.985, .965], [-1.975, .94], [-1.985, .760], [-2.00, .742], [-2.225, .735]];
const MASK: P2[] = [[-.02, 1.060], [.34, 1.050], [.50, 1.012], [.90, 1.020], [.90, .66], [-.02, .66]], MASKSIDE: P2[] = [[-2.225, 1.020], [-2.08, 1.010], [-1.955, .985], [-1.950, .72], [-1.96, .66], [-2.225, .66]];

export function carve(s: Skin, low: boolean): Skin {
  s.coarse = low ? .014 : .003; const F: P2 = [-2.6, -1.6], k = low ? 10 : 30, front = ['nose', 'side', 'roof'], split = -2.13;
  s.cut('lip', 'side', arch(0, true, k, ARCH), 'side').cut('hole', 'side', arch(0, false, k, ARCH), ['lip', 'side']);
  s.cut('mask', 'front', MASK, front, [-2.6, split]).cut('mask', 'side', MASKSIDE, front, [split, -1.9]).cut('lamp', 'front', LAMP, ['mask'], [-2.6, split]).cut('lamp', 'side', LAMPSIDE, ['mask', 'side', 'lip'], [split, -1.9]);
  s.cut('blink', 'side', [[-2.12, .975], [-2.02, .960], [-2.02, .765], [-2.12, .755]], 'lamp', [split, -1.9]);
  for (const [y0, y1, x] of [[.935, .975, .40], [.870, .912, .415], [.805, .847, .43], [.735, .782, .44]] as const) s.cut('slot', 'front', [[-.02, y1], [x, y1], [x + .012, (y0 + y1) / 2], [x, y0], [-.02, y0]], 'mask', F);
  s.cut('door', 'side', DOOR, ['side', 'lip', 'roof']).cut('dlo', 'side', DLO, 'door').cut('doorglass', 'side', DOORGLASS, 'dlo').cut('cup', 'side', [[-1.075, 1.215], [-1.055, 1.245], [-.955, 1.258], [-.930, 1.24], [-.930, 1.175], [-.955, 1.155], [-1.05, 1.150], [-1.075, 1.172]], 'door');
  s.cut('frit', 'front', FRIT, ['nose', 'roof'], F).cut('screen', 'front', SCREEN, 'frit', F); s.cut('rear', 'front', [[-.02, 1.42], [.46, 1.42], [.50, 1.46], [.48, 1.84], [.44, 1.88], [-.02, 1.88]], 'back', [-1.2, 0]);
  return s;
}
export function gaps(s: Skin, low = false): Skin {
  const body = ['nose', 'side', 'roof', 'lip', 'door', 'mask'], g = (view: 'side' | 'front' | 'top', p: P2[], z: P2, w = .006, loop = false, of: string[] = body) => s.groove('gap', view, p, w, of, z, loop); g('side', DOOR, [-2.1, -.8], .007, true); if (low) return s.merge().weld();
  g('front', [[-.02, 1.150], [.50, 1.146], [.90, 1.138]], [-2.6, -2.13]); g('side', [[-2.13, 1.138], [-2.05, 1.134]], [-2.13, -1.9]); g('front', [[-.02, 2.090], [.60, 2.060], [.70, 2.030]], [-2.1, -1.6], .005); return s.merge().weld();
}
