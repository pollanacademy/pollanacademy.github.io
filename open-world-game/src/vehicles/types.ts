import type { Kit } from '../world/kit.ts';
export type V3 = [number, number, number];

/** A model in pieces: each kit is one mesh. Metres. Origin on the ground between the wheels, nose toward -Z, +X is the rider's right. */
export interface Built {
  body: Kit; glass: Kit;
  /** Turns with the handlebar, or the steering wheel of a car. Axis points up the column. */
  steer?: { kit: Kit; at: V3; axis: V3 };
  /** Doors hinge at their front edge. Right-hand and left-hand. With `swing` a door first slides `out` sideways (metres), then turns by `turn` radians about `axis` (unit vector), instead of about the upright one. */
  doors?: { kit: Kit; glass: Kit; at: V3; sign: 1 | -1; swing?: { axis: V3; turn: number; out: number } }[];
  /** Side stand of a bike, drawn let down and measured from its hinge `at`. Turned by `fold` radians about `axis` it lies folded up. */
  stand?: { kit: Kit; at: V3; axis: V3; fold: number };
  /** Front wheel, rear wheel, axle along X, outer face toward +X. */
  wheel: Kit[];
  /** Front fork with springs: its lower legs, drawn like `steer`. They and the wheel slide up along the axis by up to `travel` metres. */
  fork?: { kit: Kit; travel: number };
  /** Bicycles: arms and chain ring drawn round their axle `at`, right arm forward, and one pedal used on both sides, `x` out and `arm` long. `gear` is turns of the rear wheel for one of the cranks. */
  crank?: { kit: Kit; pedal: Kit; at: V3; arm: number; x: number; gear: number };
  /** Badges and lettering: quads laid on the body (Net.patch with `uv`), one picture for all of them. `steer` true if they turn with the bar. */
  decals?: { kit: Kit; steer?: boolean; /** lies on this door, drawn like it, and opens with it */ door?: number; /** the picture differs from one paint to the next, not only between pale and dark ones */ each?: boolean; draw: (g: CanvasRenderingContext2D, size: number, /** body paint is pale, so the lettering must be dark */ pale: boolean, /** body paint */ body: number) => void }[];
}
/** Where a person sits, in vehicle space. Hands are given in the space of the steering part's parent (vehicle space, straight ahead) and turn with it. */
export interface Seat { hip: V3; hands: [V3, V3]; feet: [V3, V3]; /** forward lean of the back, radians; negative leans back */ lean: number; /** where one stands before getting on */ door: V3; }
export interface Build { make: (detail: number) => Built; wheels: V3[]; radius: [number, number]; /** turns of the bar per turn of the front wheels */ ratio: number; seat: Seat; /** what differs for somebody sitting behind the rider */ pillion?: Partial<Seat> }
export type VehicleId = 'bicycle' | 'phuonghoang' | 'coreline' | 'trek520' | 'brompton' | 'marlin' | 'haro' | 'tcr' | 'm133' | 'wavealpha110' | 'sirius' | 'janus' | 'vario160' | 'vision110' | 'exciter155' | 'sh160i' | 'airblade160' | 'winnerr' | 'grande' | 'vario125' | 'lead125' | 'vios' | 'ranger' | 'fortuner' | 'huracan' | 'gt3' | 'ferrari488' | 'jesko' | 'sclass';
