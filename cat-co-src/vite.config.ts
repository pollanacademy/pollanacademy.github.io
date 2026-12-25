import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Normal build -> ../cat-co (served by GitHub Pages at /cat-co/).
// SINGLE=1 build -> dist/index.html with everything inlined, for sharing one file.
const single = process.env.SINGLE === '1';
if (single) process.env.VITE_HOME = 'https://pollanacademy.github.io/';
const about = 'A relaxing first-person 3D game in Vietnamese and English. The player mows overgrown gardens around a cottage, sells the grass, upgrades a trimmer and mowers, and opens new areas, then walks down the lane to Bến Nắng, a sunny tropical seaside town with a plaza, a lantern street, a market, a beach and a pier to explore. A cosy open world simulator.';
const standalone = {
  name: 'standalone-head',
  transformIndexHtml: (html: string) => html
    .replace(/\s*<link rel="icon"[^>]*>/, '')
    .replace('</title>', `</title>\n  <meta name="claude:search" content="${about}">`),
};
export default defineConfig({
  base: './',
  plugins: single ? [standalone, viteSingleFile()] : [],
  build: {
    outDir: single ? 'dist' : '../cat-co',
    emptyOutDir: false,
    target: 'es2022',
    chunkSizeWarningLimit: 4000,
    assetsInlineLimit: single ? 1e9 : 4096,
  },
});
