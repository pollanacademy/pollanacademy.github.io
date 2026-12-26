/** Leaves give way to the camera. Nothing green may hang round the lens or stand between it and the player's chest, and none of it by thinning into dots: what is near stays solid.
 *  What is lower than the chest hides nobody and stays as it is. */
const LINE = /* glsl */ `
/** How far above what may stay: 0 up to the belly, 1 from the chest. */
float inWay(vec3 w, vec3 feet){ return smoothstep(.85, 1.15, w.y - feet.y); }`;

/** For leaf cards: how large a card at w is still drawn, 0 gone, 1 whole. half: its half width. */
export const CARD_CLEAR = /* glsl */ `${LINE}
float clearOf(vec3 w, vec3 feet, float half_){
  if (feet.y < -20.) return 1.; // nobody is there: a set picture
  vec3 a = w - cameraPosition, ab = feet + vec3(0., 1.25, 0.) - cameraPosition; float l = length(ab), d = length(a) - half_;
  if (l < .9) return smoothstep(.1, .4, d); // through the player's own eyes
  float t = clamp(dot(a, ab)/(l*l), 0., 1.), r = mix(1.5, .8, t); // a cone, so the gap looks equally wide all the way
  return min(smoothstep(.2, .6, d), mix(1., smoothstep(r*.7, r, length(a - ab*t) - half_*.7), inWay(w, feet)));
}`;

/** For real leaves: the way a point gives way, in metres. All of them bow, down to the belly: pushed apart, the two ends of one leaf would stretch it right across the picture. */
export const PART_FN = /* glsl */ `${LINE}
vec3 partOf(vec3 w, vec3 feet){
  if (feet.y < -20.) return vec3(0.);
  vec3 a = w - cameraPosition, ab = feet + vec3(0., 1.25, 0.) - cameraPosition; float l = length(ab), low = .9*max(0., w.y - feet.y - .85);
  if (l < .9) return vec3(0., -low*smoothstep(.7, .4, length(a)), 0.);
  float t = dot(a, ab)/(l*l), R = mix(1.4, .8, clamp(t, 0., 1.));
  return vec3(0., -low*smoothstep(R, R*.6, length(a - ab*t))*smoothstep(1.05, .85, t)*smoothstep(-.4, -.1, t), 0.);
}`;
