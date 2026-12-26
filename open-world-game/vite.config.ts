import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Normal build -> ../pollan-world (served by GitHub Pages at /pollan-world/; the old address /ben-nang/ sends people there).
// SINGLE=1 build -> dist/index.html with everything inlined, for sharing one file.
const single = process.env.SINGLE === '1';
if (single) process.env.VITE_HOME = 'https://pollanacademy.github.io/';
const about = 'Pollan World, a relaxing third-person 3D open world game in Vietnamese and English. The player walks Bến Nắng, a sunny tropical seaside town with a plaza, lantern street, market, beach and pier, delivers parcels, goes fishing and finds hidden golden starfish to earn coins, drives a motorbike taxi, then buys, paints and drives real-world motorbikes, a family car and supercars from the showroom, furnishes a home, picks outfits and fills a collection book. A cosy long-term life simulator.';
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
    outDir: single ? 'dist' : '../pollan-world',
    emptyOutDir: false,
    target: 'es2022',
    chunkSizeWarningLimit: 4000,
    assetsInlineLimit: single ? 1e9 : 4096,
  },
});
