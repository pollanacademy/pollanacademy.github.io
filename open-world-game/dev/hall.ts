// The showroom hall by itself, one vehicle on show: ?q=high&id=fortuner&paint=0&cam={"eye":[..],"to":[..],"fov":30,"turn":0}
import '@fontsource/be-vietnam-pro/600.css';
import * as THREE from 'three';
import { stage } from '../src/core/devstage.ts';
import { Post } from '../src/env/post.ts';
import { patchChunks } from '../src/env/atmosphere.ts';
import { Hall } from '../src/showroom/index.ts';
import { EXHIBIT, HALL } from '../src/showroom/floor.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { sizeOf, VEHICLES } from '../src/vehicles/garage.ts';
import type { VehicleId } from '../src/vehicles/types.ts';
patchChunks(); const Q = new URLSearchParams(location.search), { ctx } = stage({ ground: false, light: false }), { scene, camera, renderer: r } = ctx, q = ctx.quality, T: Record<string, number> = {}; let t = performance.now(); const lap = (n: string) => { T[n] = Math.round(performance.now() - t); t = performance.now(); };
r.toneMapping = THREE.CustomToneMapping; scene.background = new THREE.Color(0);
const id = Q.get('id') as VehicleId, k = sizeOf(id), at = { x: EXHIBIT[k].x - HALL.x, z: EXHIBIT[k].z - HALL.z, yaw: EXHIBIT[k].yaw }, o = { eye: [-2.2, 1.3, 7.6], to: [1.5, 1.4, -1], fov: 42, turn: 0, exposure: 1.12, ...JSON.parse(Q.get('cam') || '{}') };
const b = BUILD[id]!, m = new Model(shape(b.make(q.id === 'low' ? 0.45 : 1)), b.wheels, b.radius, q.id !== 'low'), c = VEHICLES[id].paints[+(Q.get('paint') ?? 0)]; m.paint(c.body, c.accent); m.lamps({ head: 1, brake: 0 }); lap('car');
const box = new THREE.Box3().setFromObject(m.root), mid = (box.min.z + box.max.z) / 2; for (const x of m.root.children) x.position.z -= mid;
const hall = new Hall(ctx, null as never); await hall.build(); lap('hall'); scene.add(hall.group);
m.root.position.set(HALL.x + at.x, 0, HALL.z + at.z); m.root.rotation.y = at.yaw + o.turn; if (k === 'small') { m.stand(1); m.tilt.rotation.z = 0.13; m.pose(0.35, 0, b.ratio); } scene.add(m.root); hall.under(0, at.x, at.z, at.yaw + o.turn, k === 'large' ? (box.max.x - box.min.x) / 2 - 0.12 : 0.12, (box.max.z - box.min.z) / 2 - 0.1, k === 'large' ? 1 : 0.6);
{ const c = document.createElement('canvas'); c.width = 1024; c.height = 430; const g = c.getContext('2d')!, a = (y0: number, y1: number, ...k: string[]) => { const l = g.createLinearGradient(0, y0, 0, y1); k.forEach((q, i) => l.addColorStop(i / (k.length - 1), q)); g.fillStyle = l; g.fillRect(0, y0, 1024, y1 - y0); }; a(0, 200, '#a9cdf2', '#e4eef6'); a(300, 430, '#b9b2a6', '#8f897e'); for (let i = 0; i < 9; i++) { const x = i * 118 - 10, h = 120 + ((i * 53) % 70); g.fillStyle = ['#e3b968', '#d9cbb0', '#9cc0ae', '#d69a72'][i % 4]; g.fillRect(x, 300 - h, 112, h); g.fillStyle = '#5b6a62'; for (let j = 0; j < 6; j++) g.fillRect(x + 12 + (j % 3) * 32, 312 - h + ((j / 3) | 0) * 52, 18, 30); g.fillStyle = '#3f5a34'; g.beginPath(); g.arc(x + 60, 262, 26, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; hall.gain = 3.2; hall.outside(t); } // a street to stand in for the town
hall.light(scene, [m.root]); lap('probe');
if (Q.get('see')) { const f = (hall as unknown as { mats: THREE.ShaderMaterial[] }).mats[2]; f.fragmentShader = f.fragmentShader.replace('gl_FragColor = vec4(col, 1.)', `gl_FragColor = vec4(${Q.get('see')}, 1.)`); f.needsUpdate = true; }
const post = new Post(r, q); r.setPixelRatio(1); r.setSize(innerWidth * devicePixelRatio, innerHeight * devicePixelRatio, false); post.setup(q, innerWidth * devicePixelRatio, innerHeight * devicePixelRatio); camera.fov = o.fov; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); camera.position.set(HALL.x + o.eye[0], o.eye[1], HALL.z + o.eye[2]); camera.lookAt(HALL.x + o.to[0], o.to[1], HALL.z + o.to[2]); camera.updateMatrixWorld(true); post.exposure = o.exposure;
post.render(scene, camera, 0.016); r.getContext().finish(); lap('first'); let tri = 0; hall.group.traverse(x => { const g = (x as THREE.Mesh).geometry; if (g?.index) tri += g.index.count / 3; });
Object.assign(window, { __shot: (v?: { eye: number[]; to: number[]; fov: number }) => { if (v) { camera.fov = v.fov; camera.updateProjectionMatrix(); camera.position.set(HALL.x + v.eye[0], v.eye[1], HALL.z + v.eye[2]); camera.lookAt(HALL.x + v.to[0], v.to[1], HALL.z + v.to[2]); camera.updateMatrixWorld(true); } post.render(scene, camera, 0.016); return r.domElement.toDataURL('image/png'); }, __done: { ...T, calls: r.info.render.calls, tris: r.info.render.triangles, hallTris: Math.round(tri), hallVerts: 0 } });
