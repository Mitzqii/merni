// Gera dist/index.html: um único arquivo com tudo embutido (fácil de abrir e compartilhar).
// "node tools/build.mjs --dev" gera dist-dev/index.html: versão de teste (giros infinitos, Banani liberado, painel DEV).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const dev = process.argv.includes('--dev');
const out = dev ? 'dist-dev' : 'dist';
const res = await build({
  entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020',
  define: { __DEV__: dev ? 'true' : 'false' },
});
const js = res.outputFiles[0].text;
const css = readFileSync('style.css', 'utf8');
let html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="style.css">', `<style>${css}</style>`)
  .replace('<script type="module" src="src/main.js"></script>', () => `<script>${js}</script>`);
if (dev) html = html.replace('<title>MERNI (the game)</title>', '<title>MERNI (the game) DEV</title>');
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/index.html`, html);
console.log(`${out}/index.html — ${(html.length / 1024).toFixed(1)} KB`);
