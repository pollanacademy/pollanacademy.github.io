/**
 * The colours of the air over a day: sky, haze, what light the sky gives, sun and moon, how far the picture is opened.
 * All shaders read one short list of numbers (uAir), so the hour can change without a new shader or a new object.
 */
import * as THREE from 'three';

/** Lights in windows, lamps and signs: 0 by day to 1 after dark. Shared by everything that glows. */
export const uNight = { value: 0 };
/** Rows of uAir, three numbers each. */
export const ROW = { sun: 0, hor0: 1, hor1: 2, mid0: 3, mid1: 4, zen: 5, glow: 6, tint: 7, cloud0: 8, cloud1: 9, moon: 10, stars: 11 } as const;
export const uAir = { value: new Float32Array(36) };
export const AIR_GLSL = '\n#ifndef POLLAN_AIR\n#define POLLAN_AIR\nuniform vec3 uAir[12];\n#endif\n';

/** Toward the sun of the late afternoon, 31 degrees up in the south-west. Rooms are lit for it, and the clouds. */
export const SUN_DIR = new THREE.Vector3(-0.80, 0.66, 0.60).normalize();
{ // set the elevation exactly, keep the azimuth
  const el = THREE.MathUtils.degToRad(31), h = Math.hypot(SUN_DIR.x, SUN_DIR.z);
  SUN_DIR.set(SUN_DIR.x / h * Math.cos(el), Math.sin(el), SUN_DIR.z / h * Math.cos(el));
}
export const SUN_COLOR = new THREE.Color(1.0, 0.86, 0.63);
export const SUN_INTENSITY = 8.6;

type C = readonly [number, number, number];
/** hor/mid: sky at the horizon and above it, away from the sun (0) and toward it (1); tint: what the light of the sky is multiplied with; light: sun or moon; open: exposure; night: lamps; stars */
interface Look { hor0: C; hor1: C; mid0: C; mid1: C; zen: C; glow: C; tint: C; cloud0: C; cloud1: C; light: C; open: number; night: number; stars: number }
const AFTERNOON: Look = {
  hor0: [.60, .79, 1.02], hor1: [1.25, 1.03, .74], mid0: [.205, .435, .97], mid1: [.42, .60, .90], zen: [.070, .205, .66], glow: [1, .74, .42], tint: [1, 1, 1], cloud0: [1, 1, 1], cloud1: [1, 1, 1],
  light: [SUN_COLOR.r * SUN_INTENSITY, SUN_COLOR.g * SUN_INTENSITY, SUN_COLOR.b * SUN_INTENSITY], open: 1, night: 0, stars: 0,
};
const NOON: Look = { ...AFTERNOON, hor0: [.62, .82, 1.04], hor1: [.92, .97, 1.0], mid1: [.33, .54, .94], glow: [.75, .68, .55], light: [8.8, 8.1, 6.7], open: .97 };
const GOLD: Look = {
  hor0: [.80, .70, .72], hor1: [1.95, 1.08, .44], mid0: [.24, .38, .74], mid1: [.86, .62, .54], zen: [.075, .17, .50], glow: [1.5, .75, .28], tint: [.95, .83, .78], cloud0: [.95, .80, .78], cloud1: [1.2, .82, .56],
  light: [8.6, 5.2, 2.3], open: 1.04, night: 0, stars: 0,
};
const DUSK: Look = {
  hor0: [.66, .42, .54], hor1: [2.0, .74, .30], mid0: [.23, .25, .53], mid1: [.98, .43, .46], zen: [.07, .11, .34], glow: [1.6, .55, .22], tint: [.66, .53, .60], cloud0: [.66, .44, .54], cloud1: [1.35, .56, .42],
  light: [4.4, 1.9, .85], open: 1.18, night: .5, stars: 0,
};
const BLUE: Look = {
  hor0: [.20, .20, .38], hor1: [.80, .33, .34], mid0: [.08, .12, .32], mid1: [.25, .17, .37], zen: [.024, .048, .18], glow: [.45, .18, .18], tint: [.27, .28, .45], cloud0: [.17, .17, .30], cloud1: [.42, .22, .30],
  light: [.004, .004, .004], open: 1.5, night: 1, stars: .4,
};
const NIGHT: Look = {
  hor0: [.070, .105, .215], hor1: [.070, .105, .215], mid0: [.028, .052, .145], mid1: [.028, .052, .145], zen: [.010, .022, .080], glow: [0, 0, 0], tint: [.18, .225, .375], cloud0: [.042, .060, .115], cloud1: [.042, .060, .115],
  light: [.55, .74, 1.2], open: 1.75, night: 1, stars: 1,
};
const DAWN: Look = { ...DUSK, hor0: [.60, .50, .64], hor1: [1.7, .86, .50], mid0: [.21, .29, .60], mid1: [.80, .50, .56], zen: [.065, .12, .38], glow: [1.4, .70, .38], tint: [.66, .60, .68], cloud0: [.62, .50, .60], cloud1: [1.25, .70, .56], light: [3.8, 2.2, 1.25], night: .35 };
const EARLY: Look = { ...GOLD, hor0: [.70, .74, .84], hor1: [1.55, 1.10, .66], mid0: [.22, .41, .86], mid1: [.62, .62, .70], glow: [1.2, .78, .42], tint: [.96, .92, .90], cloud0: [.97, .90, .90], cloud1: [1.12, .92, .76], light: [8.2, 6.2, 3.9], open: 1.03 };
const DARK_AGAIN = { ...NIGHT, light: [.004, .004, .004] as C };
const FIRST: Look = { ...BLUE, hor1: [.62, .36, .38], cloud1: [.34, .24, .32] };

/** Toward which of these the day goes, and when it is there. */
const DAYS: readonly (readonly [number, Look])[] = [[0, NIGHT], [4, NIGHT], [4.45, DARK_AGAIN], [5.1, FIRST], [5.9, DAWN], [6.9, EARLY], [9, NOON], [13.8, NOON], [15.6, AFTERNOON], [17, GOLD], [18, DUSK], [18.8, BLUE], [19.6, DARK_AGAIN], [20.2, NIGHT], [24, NIGHT]];
const NAMES = ['hor0', 'hor1', 'mid0', 'mid1', 'zen', 'glow', 'tint', 'cloud0', 'cloud1', 'light'] as const, N = 33;
const flat = (l: Look) => new Float32Array([...NAMES.flatMap(n => l[n]), l.open, l.night, l.stars]);
const KEYS = DAYS.map(([h, l]) => ({ h, v: flat(l) })), PLAIN = flat(AFTERNOON), now = new Float32Array(N);

const RISE = 5.75, SET = 18.25, DEEP = 19.6, UP = 4.45, LOW = Math.sin(0.15), E = 0.91;
/** What the lights need; the colours of sky and haze go to uAir. */
export const air = {
  /** where the light comes from: the sun, after dark the moon */ dir: new THREE.Vector3().copy(SUN_DIR),
  light: new THREE.Color(), power: SUN_INTENSITY, open: 1,
};
function hand(v: Float32Array) {
  const a = uAir.value; a.set(v.subarray(0, 27), 3); a[33] = v[32]; a[34] = 1 - v[31]; a[35] = 0;
  const p = air.power = Math.max(v[27], v[28], v[29]); air.light.setRGB(v[27] / p, v[28] / p, v[29] / p); air.open = v[30]; uNight.value = v[31];
}
const put = (row: number, x: number, y: number, z: number) => { const a = uAir.value, l = Math.hypot(x, y, z); a[row * 3] = x / l; a[row * 3 + 1] = y / l; a[row * 3 + 2] = z / l; };

/** The late afternoon that rooms, pictures and measurements are made in. */
export function setPlain() { hand(PLAIN); air.dir.copy(SUN_DIR); put(ROW.sun, SUN_DIR.x, SUN_DIR.y, SUN_DIR.z); put(ROW.moon, 0, -1, 0); }
/** The air at this hour, 0 to 24. Makes no objects. */
export function setAir(hour: number) {
  const h = ((hour % 24) + 24) % 24; let i = 1; while (i < KEYS.length - 1 && KEYS[i].h < h) i++;
  const a = KEYS[i - 1], b = KEYS[i], u = (h - a.h) / (b.h - a.h), k = u * u * (3 - 2 * u); for (let j = 0; j < N; j++) now[j] = a.v[j] + (b.v[j] - a.v[j]) * k;
  hand(now);
  // up in the east, high in the south at noon, down in the west over the sea
  const s = ((h - RISE) / (SET - RISE)) * Math.PI, sx = Math.cos(s), sy = Math.sin(s) * Math.sin(E), sz = Math.sin(s) * Math.cos(E) + 0.12;
  const n = (((h - DEEP + 24) % 24) / (24 - DEEP + UP)), m = (0.22 + 0.56 * Math.min(1, n)) * Math.PI, mx = Math.cos(m), my = Math.sin(m) * 0.74, mz = Math.sin(m) * 0.58, night = h >= DEEP || h < UP;
  put(ROW.sun, sx, sy, sz); if (night) { put(ROW.moon, mx, my, mz); air.dir.set(mx, my, mz).normalize(); return; }
  put(ROW.moon, 0, -1, 0); air.dir.set(sx, sy, sz).normalize(); // near the horizon the light keeps a little height, or every shadow would be endless
  if (air.dir.y < LOW) { const f = Math.sqrt(1 - LOW * LOW) / Math.hypot(sx, sz); air.dir.set(sx * f, LOW, sz * f); }
}
/** Something drawn aside, such as a picture for the shop, in plain daylight whatever the hour. */
export function plainly<T>(f: () => T): T { const was = Float32Array.from(uAir.value), n = uNight.value; const d = air.dir.clone(), l = air.light.clone(), { power, open } = air; setPlain(); try { return f(); } finally { uAir.value.set(was); uNight.value = n; air.dir.copy(d); air.light.copy(l); air.power = power; air.open = open; } }
setPlain();
