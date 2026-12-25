// Cats and dogs on a plain floor. __show({ w, h, cols, cells: [{ coat, act, phase, speed, view, fov, detail, tall }] })
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { bones, Herd, poseOf, type Act } from '../src/life/beast.ts';
import { HOMES } from '../src/life/pets.ts';

const { ctx } = stage({ ground: false }), { scene, renderer, camera: c } = ctx; scene.background = new THREE.Color(0xa9bccb);
const pm = new THREE.PMREMGenerator(renderer), room = new THREE.Scene(); room.add(new THREE.Mesh(new THREE.SphereGeometry(5, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ float y = normalize(p).y; gl_FragColor = vec4(mix(vec3(.32,.27,.2), vec3(.62,.78,1.), smoothstep(-.1,.3,y)), 1.); }' }))); scene.environment = pm.fromScene(room).texture;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xa89a86, roughness: 0.95 })); floor.receiveShadow = true; scene.add(floor);
scene.traverse(o => { const l = o as THREE.DirectionalLight; if (l.isDirectionalLight) { Object.assign(l.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5 }); l.shadow.camera.updateProjectionMatrix(); l.shadow.bias = -0.0002; l.shadow.normalBias = 0.004; } });
const herds = new Map<number, Herd>();
interface Cell { coat: number; act: Act; phase?: number; speed?: number; view: number[]; fov?: number; detail?: number; look?: number; time?: number }
const show = (o: { w: number; h: number; cols: number; cells: Cell[] }) => {
  const rows = Math.ceil(o.cells.length / o.cols), cw = o.w / o.cols, ch = o.h / rows; renderer.setPixelRatio(1); renderer.setSize(o.w, o.h); renderer.setScissorTest(true);
  o.cells.forEach((q, i) => {
    const d = q.detail ?? 1; let h = herds.get(d); if (!h) herds.set(d, h = new Herd(HOMES, d)); for (const [k, x] of herds) { x.mesh.visible = k === d; scene.add(x.mesh); } for (const m of h.mats) m.makeScale(0, 0, 0);
    bones(HOMES[q.coat].kind, poseOf(HOMES[q.coat].kind, q.act), { phase: q.phase ?? 0, speed: q.speed ?? 0, time: q.time ?? 0, look: q.look ?? 0, bend: 0, wag: 0, blink: 0 }, new THREE.Matrix4(), h.mats, q.coat * 24);
    const v = q.view; c.position.set(v[0], v[1], v[2]); c.lookAt(v[3], v[4], v[5]); c.fov = q.fov ?? 30; c.near = 0.01; c.aspect = cw / ch; c.updateProjectionMatrix(); const x = (i % o.cols) * cw, y = o.h - ch * (Math.floor(i / o.cols) + 1); renderer.setViewport(x, y, cw, ch); renderer.setScissor(x, y, cw, ch); renderer.render(scene, c);
  });
  return renderer.domElement.toDataURL('image/png');
};
Object.assign(window, { __show: show });
