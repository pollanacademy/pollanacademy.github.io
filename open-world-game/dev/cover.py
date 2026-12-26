"""python3 dev/cover.py <folder with the renders of dev/cover.mjs>: cuts the layers out and writes src/ui/loading/*.webp"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], os.path.join(os.path.dirname(__file__), '../src/ui/loading')
load = lambda n: np.asarray(Image.open(f'{src}/{n}.png').convert('RGB')).astype(np.float32) / 255

def cut(name, sky, wall_at):
    """How solid each pixel is: a see-through pixel changes with the wall behind it, a solid one does not."""
    b, g, full = load(name + '-black'), load(name + '-grey'), load(name)
    a = 1 - np.clip((g - b).mean(2) / np.maximum(wall_at, 1e-3), 0, 1)
    a = np.clip((a - 0.03) / 0.94, 0, 1)[..., None]
    col = np.where(a > 0.02, np.clip((full - (1 - a) * sky) / np.maximum(a, 0.02), 0, 1), full)
    return np.concatenate([col, a], 2)

def wall(name, h, w):
    """Brightness of the bare grey wall with the picture's own vignette, read from where nothing stands in front."""
    d = (load(name + '-grey') - load(name + '-black')).mean(2)
    y, x = np.mgrid[0:h, 0:w]; u, v = x / w - .5, y / h - .5
    top = d > d.max() * .8; A = np.stack([np.ones(top.sum()), u[top] ** 2, v[top] ** 2, u[top] ** 4, v[top] ** 4, (u * v)[top] ** 2], 1)
    k, *_ = np.linalg.lstsq(A, d[top], rcond=None)
    return k[0] + k[1] * u ** 2 + k[2] * v ** 2 + k[3] * u ** 4 + k[4] * v ** 4 + k[5] * (u * v) ** 2

to = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
t = cut('town', load('sky'), wall('town', *load('town').shape[:2])); h, w = t.shape[:2]
hz = next(y for y in range(h // 3, h) if t[y, :, 3].min() > .9 or y > h * .66); t[hz:, :, 3] = 1; t[hz:, :, :3] = load('town')[hz:]
print('horizon at', hz / h); to(t).save(f'{out}/town.webp', quality=76, alpha_quality=85, method=6)
s = load('sky-wide')[:int(h * .72)]; to(s).save(f'{out}/sky.webp', quality=93, method=6)
f = cut('frond', load('frond-sky'), wall('frond', *load('frond').shape[:2])); ys, xs = np.where(f[..., 3] > .1); f = f[:ys.max() + 12, max(0, xs.min() - 12):]
# a touch out of focus, as the nearest thing to the lens would be
p = f.copy(); p[..., :3] *= p[..., 3:]
bl = lambda c: np.asarray(to(c).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
p = np.stack([bl(p[..., i]) for i in range(4)], 2); p[..., :3] /= np.maximum(p[..., 3:], 1e-3)
im = to(p); im.save(f'{out}/frond.webp', quality=78, alpha_quality=80, method=6); print('frond', im.size)
