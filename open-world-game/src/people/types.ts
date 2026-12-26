import type { Seat } from '../vehicles/types.ts';
/** T-shirts with a drawing, see street.ts */ export type Street = 'champion' | 'supreme' | 'offwhite' | 'levents' | 'dirtycoins';
/** Everything that has a cut of its own. */ export type Cut = Exclude<Look['top'], Street>;
/** What a person looks like. Every field can be saved and changed in the wardrobe. Colours are 0xrrggbb. What is optional counts as not worn; look.ts reads saved ones. */
export interface Look {
  build: 'a' | 'b'; skin: number;
  /** curtain: parted in the middle, short at the sides; ponytail: low at the nape; braid: down the back; crew: clipped short all over */
  hair: 'short' | 'bob' | 'long' | 'bun' | 'curly' | 'curtain' | 'ponytail' | 'braid' | 'crew'; hairColor: number;
  /** linen: band collar, sleeves rolled up; jersey: for football, with a number; baba: ao ba ba, collarless, buttoned in front, open at the sides, two low pockets; dobo: printed blouse of a house set (pyjamas on build a); office: shirt with short sleeves; star: red football shirt with a star; nguthan: ao dai for men, five buttons to the right; sunjacket: thin hooded jacket against the sun */
  top: 'tee' | 'shirt' | 'hoodie' | 'polo' | 'linen' | 'jersey' | 'aodai' | 'baba' | 'dobo' | 'office' | 'star' | 'nguthan' | 'sunjacket' | Street; topColor: number;
  /** second colour: of polo, jersey and ao dai, and of prints */ trim?: number;
  /** wide: loose linen trousers; slacks: with a pressed crease; silk: loose and dark, under an ao ba ba; bo: printed like the blouse of the house set */
  bottom: 'jeans' | 'shorts' | 'skirt' | 'chinos' | 'wide' | 'slacks' | 'silk' | 'bo'; bottomColor: number;
  /** flipflops: dep lao; honeycomb: dep to ong; bare: feet, for indoors, never saved */
  shoes: 'sneakers' | 'sandals' | 'boots' | 'flipflops' | 'honeycomb' | 'rainboots' | 'bare'; shoeColor: number;
  /** helmet: open half helmet, as worn between two rides; khandong: the wound turban that goes with nguthan */
  hat?: 'none' | 'nonla' | 'cap' | 'bucket' | 'helmet' | 'khandong'; hatColor?: number;
  /** khanran: checked scarf of the south; redscarf: of school children */ neck?: 'none' | 'khanran' | 'redscarf'; neckColor?: number;
  /** cloth mask against sun and dust */ mask?: 'none' | 'cloth'; maskColor?: number;
  age?: 'child' | 'teen' | 'adult' | 'mid' | 'old'; /** a whole number: another face for each, 0 the plain one */ face?: number; /** in the uniform of the traffic police: which officer, from 0 */ duty?: number; /** -1 slim to 1 full */ girth?: number; beard?: 'none' | 'stubble' | 'moustache';
  glasses?: 'none' | 'round' | 'square' | 'sun'; glassesColor?: number;
  bag?: 'none' | 'backpack'; bagColor?: number;
}
export type Emote = 'wave' | 'cheer' | 'dance' | 'think' | 'bow' | 'phone' | /** down on one knee to a cat or dog: not in the list of gestures, it comes with petting one */ 'pet' | /** slow morning exercise, for as long as it is set */ 'exercise' | /** on a bench or stool: a sip of tea */ 'sip' | /** on a bench or stool: moving a piece on a board */ 'move' | /** behind a stall: putting the goods in order, wiping the board, calling to whoever comes by */ 'sort' | 'wipe' | 'call' | /** what traffic officers do: stop, show the way, wave through, point, salute, write a ticket, hold the speed camera, speak into the radio on the shoulder */ Signal;
export type Signal = 'halt' | 'direct' | 'usher' | 'point' | 'salute' | 'write' | 'measure' | 'radio';
export interface Motion {
  /** Ground speed in m/s, forward positive, and sideways to the right. */ speed: number; side: number;
  /** Off the ground: vertical speed in m/s, else null. */ air: number | null;
  /** Sitting in or on something: how far (0 beside it, 1 seated), and what. The root is then placed at the vehicle's origin; for a bench on the ground under the seat, turned the way one looks (seat: `BENCH`; the bar is not used). */
  seat: { kind: 'bike' | 'car' | 'bench'; seat: Seat; t: number; /** turn of the bar in radians about its own axis */ steer: number; axisAt: [number, number, number]; axis: [number, number, number]; /** speed of the vehicle, m/s */ speed: number } | null;
  /** Climbing, with `air` 0: how far, 0 to 1, and where the edge is from the feet: above them and ahead of them, m. */ climb?: { kind: 'up' | 'over' | 'vault'; t: number; edge: number; ahead: number } | null;
  /** In deep water, the root `CHIN` below the surface: upright on the spot, a breaststroke on the way; 'under' with mask and snorkel. */ swim?: 'top' | 'under' | null; snorkel?: boolean;
  helmet: boolean;
  /** Carried: a box of 0.36 x 0.26 x 0.3 m in both arms, a fishing rod in the right hand, or a carrying pole on the right shoulder. Hang the meshes on `Human.parcelAt`, `Human.rodAt` and `Human.poleAt`. */
  hold: 'parcel' | 'rod' | 'pole' | null;
  /** Plays while it is set, standing or on a bench. Walking, jumping or carrying something ends it, and it stays ended until this is null or another one: see `Human.emote`. */
  emote?: Emote | null; /** 'pet': the head is that of a dog on its feet, 0.65 m up, and not a cat's or that of one lying down */ tall?: boolean;
}
