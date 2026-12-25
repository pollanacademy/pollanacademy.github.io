import type * as THREE from 'three';

/** Phones and tablets. */
export const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** How much smaller things look than on a phone held upright, 1 to 2: a phone on its side shows the same height with half the dots, so every step with distance can come that much sooner. Always 1 on computers. */
export const lens = { k: 1 };
export function setLens(h: number, fov: number) { lens.k = TOUCH ? Math.min(2, Math.max(1, (600 * Math.tan((fov * Math.PI) / 360)) / (h / 2))) : 1; }

/** Phones close a page that holds too much. Once the graphics chip has a picture or a mesh, the page's own copy goes; after a lost context the page starts afresh anyway. */
export function lighten(t: THREE.Texture) {
  if (!TOUCH) return;
  const was = t.onUpdate; t.onUpdate = x => { was?.(x); t.onUpdate = null; const c = t.image as HTMLCanvasElement & { data?: unknown }; if (typeof c.getContext === 'function') c.width = c.height = 1; else if (c.data) c.data = null; };
}
const drop = function (this: THREE.BufferAttribute) { const a = this.array; this.array = new (a.constructor as { new(n: number): THREE.TypedArray })(0); };
/** The same for every mesh below `o`: only for what stands still and is never measured again. */
export function lightenAll(o: THREE.Object3D) {
  if (!TOUCH) return;
  o.traverse(q => {
    const g = (q as THREE.Mesh).geometry; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingSphere) g.computeBoundingSphere();
    for (const a of [g.index, ...Object.values(g.attributes)]) if (a && !('isInterleavedBufferAttribute' in a) && a.usage === 35044 && a.version === 0) (a as THREE.BufferAttribute).onUpload(drop);
  });
}
