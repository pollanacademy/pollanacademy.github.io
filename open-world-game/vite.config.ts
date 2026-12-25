import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Normal build -> ../ben-nang (would be served by GitHub Pages at /ben-nang/; not live yet).
// SINGLE=1 build -> dist/index.html with everything inlined, for sharing one file.
const single = process.env.SINGLE === '1';
if (single) process.env.VITE_HOME = 'https://pollanacademy.github.io/';
const about = 'Bến Nắng, a relaxing third-person 3D open world game in Vietnamese and English. The player walks a sunny tropical seaside town with a plaza, lantern street, market, beach and pier, delivers parcels, goes fishing and finds hidden golden starfish to earn coins, then buys, paints and drives a Honda Vario 160 scooter or a Lamborghini Huracán from the showroom. A cosy life simulator.';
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
    outDir: single ? 'dist' : '../ben-nang',
    emptyOutDir: false,
    target: 'es2022',
    chunkSizeWarningLimit: 4000,
    assetsInlineLimit: single ? 1e9 : 4096,
  },
});
