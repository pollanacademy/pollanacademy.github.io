/** Leaves give way to the camera: 0 gone, 1 whole. In third person nothing green may hang round the lens or stand between it and the player's chest. */
export const CLEAR_VERT = /* glsl */ `
float clearOf(vec3 w, vec3 feet){
  if (feet.y < -20.) return 1.; // nobody is there: a set picture
  vec3 a = w - cameraPosition, ab = feet + vec3(0., 1.25, 0.) - cameraPosition; float l = length(ab), d = length(a);
  if (l < .9) return smoothstep(.22, .5, d); // through the player's own eyes
  return min(smoothstep(.95, 1.6, d), smoothstep(.5, 1., length(a - ab*clamp(dot(a, ab)/(l*l), 0., .95))));
}`;
export const CLEAR_FRAG = /* glsl */ `if (vClear < .995 && vClear <= fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) + .004) discard;`;
