import * as THREE from 'three';
import type { V3 } from './build.ts';

export interface WheelDef { x: number; y: number; z: number; r: number; /** outward shift per metre of widening per side */ k: number; s?: number }
export interface Grip { p: V3; /** along the bar, toward the outside */ bar: V3; /** from the bar toward the forearm */ wrist: V3 }
/** Geometry of one machine. Origin on the ground between the player's feet, -Z forward. */
export interface MachineParts {
  body: THREE.BufferGeometry;
  engine: THREE.BufferGeometry;
  engineAt: V3; engineRot?: V3;
  wheel?: THREE.BufferGeometry; wheels: WheelDef[];
  decals: THREE.BufferGeometry; engineDecals: THREE.BufferGeometry;
  bag: { empty: THREE.BufferGeometry; full: THREE.BufferGeometry; at: V3; rot?: V3 };
  baseWidth: number;
  exhaust: V3;
  grips: [left: Grip, right: Grip];
  /** Trimmer only: spinning head. */
  head?: { geo: THREE.BufferGeometry; lines: THREE.BufferGeometry; at: V3; tilt: number };
  /** Vibration at full load, metres. */
  shake: number;
  wear: number;
}

/** Placement of a glove (see hands.ts) on a grip. side -1 left, 1 right. */
export function gripMatrix(g: Grip, side: number): THREE.Matrix4 {
  const X = new THREE.Vector3(...g.bar).normalize().multiplyScalar(side); // hand +X, before mirroring, runs toward +X of the world
  const Z = new THREE.Vector3(...g.wrist); Z.addScaledVector(X, -Z.dot(X)).normalize();
  const Y = new THREE.Vector3().crossVectors(Z, X);
  const m = new THREE.Matrix4().makeBasis(X, Y, Z);
  if (side < 0) m.multiply(new THREE.Matrix4().makeScale(-1, 1, 1));
  m.setPosition(...g.p);
  return m;
}
