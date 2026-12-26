/** Mask and snorkel on a face. The origin lies between the eyes, -z ahead. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const paint = (g: THREE.BufferGeometry, hex: number) => { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!g.index) return g; const f = g.toNonIndexed(); g.dispose(); return f; };
function outline(w: number, h: number, nose: number) { // two eyes and the pocket for the nose below them
  const s = new THREE.Shape(), r = h * 0.48; s.moveTo(-w + r, h); s.lineTo(w - r, h); s.quadraticCurveTo(w, h, w, h - r); s.quadraticCurveTo(w, -h, w * 0.62, -h); s.quadraticCurveTo(w * 0.36, -h, w * 0.30, -h - nose); s.lineTo(-w * 0.30, -h - nose); s.quadraticCurveTo(-w * 0.36, -h, -w * 0.62, -h); s.quadraticCurveTo(-w, -h, -w, h - r); s.quadraticCurveTo(-w, h, -w + r, h); return s;
}
/** Wraps flat things round the front of the face. */
const bend = (g: THREE.BufferGeometry) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 5.2 * p.getX(i) ** 2); return g; };
let made: { solid: THREE.BufferGeometry; glass: THREE.BufferGeometry; a: THREE.Material; b: THREE.Material } | null = null;
function parts() {
  if (made) return made; const O = { bevelEnabled: false, curveSegments: 6 }, ring = outline(0.079, 0.036, 0.022), hole = outline(0.069, 0.027, 0.014); ring.holes.push(hole);
  const frame = bend(new THREE.ExtrudeGeometry(ring, { ...O, depth: 0.012 })); frame.translate(0, -0.004, -0.050); const skirt = bend(new THREE.ExtrudeGeometry(ring, { ...O, depth: 0.030 })); skirt.scale(0.95, 0.95, 1); skirt.translate(0, -0.004, -0.038);
  const strap = new THREE.TorusGeometry(0.093, 0.0075, 5, 26, Math.PI * 1.16); strap.scale(1, 1.22, 1.9); strap.rotateX(Math.PI / 2); strap.rotateY(-Math.PI * 0.08); strap.translate(0, 0.006, 0.074); // behind the ears and round the back
  const C = (p: number[][]) => new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(q[0], q[1], q[2]))), low = [[-0.006, -0.078, -0.046], [-0.050, -0.080, -0.044], [-0.088, -0.056, -0.012], [-0.101, 0.02, 0.018], [-0.105, 0.10, 0.044]], tube = new THREE.TubeGeometry(C(low), 16, 0.0098, 7), top = new THREE.TubeGeometry(C([[-0.105, 0.10, 0.044], [-0.107, 0.19, 0.070], [-0.106, 0.265, 0.098]]), 6, 0.0104, 7), tip = new THREE.TubeGeometry(C([[-0.106, 0.258, 0.095], [-0.105, 0.30, 0.114]]), 2, 0.0132, 7), piece = new THREE.SphereGeometry(0.017, 8, 6); piece.scale(1.15, 0.72, 0.8); piece.translate(0, -0.078, -0.036);
  const solid = mergeGeometries([paint(frame, 0xf2b21c), paint(skirt, 0x14323c), paint(strap, 0x14262c), paint(tube, 0x1d6f8f), paint(top, 0x1d6f8f), paint(tip, 0xf26a1c), paint(piece, 0x14323c)])!; const glass = bend(new THREE.ShapeGeometry(outline(0.070, 0.028, 0.015), 5)); glass.translate(0, -0.004, -0.046);
  return (made = { solid, glass, a: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }), b: new THREE.MeshStandardMaterial({ color: 0x9fd6e2, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide }) });
}
export function snorkel(): THREE.Group { const p = parts(), g = new THREE.Group(), a = new THREE.Mesh(p.solid, p.a); a.castShadow = true; g.add(a, new THREE.Mesh(p.glass, p.b)); g.name = 'snorkel'; return g; }
