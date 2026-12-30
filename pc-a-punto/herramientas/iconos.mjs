// Saca los PNG de la marca: iconos de la app y foto de perfil. Uso: node herramientas/iconos.mjs
import { createRequire } from 'node:module'; import { logo } from '../src/marca/marca.ts';
const { chromium } = createRequire(import.meta.url)('playwright'); const b = await chromium.launch(); const p = await b.newPage();
for (const [n, t] of [['icono-192', 192], ['icono-512', 512], ['perfil-1080', 1080]]) { await p.setViewportSize({ width: t, height: t }); await p.setContent(`<style>body{margin:0;height:100vh;display:grid;place-items:center;background:#0e5a47}</style>${logo(Math.round(t * 0.66), { chip: '#f1f5f3', punto: '#d9a21b' })}`); await p.screenshot({ path: new URL(`../publico/${n}.png`, import.meta.url).pathname }); }
await b.close();
