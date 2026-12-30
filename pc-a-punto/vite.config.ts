import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
/** Dos ediciones del mismo código. La gratuita no contiene el módulo de la completa: ni oculto ni desactivado. */
export default defineConfig(({ mode }) => {
  const completa = mode === 'completa';
  return {
    base: './', publicDir: false,
    resolve: { alias: { '#edicion': fileURLToPath(new URL(`./src/app/${completa ? 'completa' : 'gratis'}/index.tsx`, import.meta.url)) } },
    oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
    define: { __COMPLETA__: JSON.stringify(completa), __VENTA__: JSON.stringify(process.env.VENTA ?? '') },
    build: { outDir: `dist/.${completa ? 'completa' : 'gratis'}`, emptyOutDir: true, target: 'es2022', assetsInlineLimit: completa ? 1e8 : 0, cssCodeSplit: false, cssMinify: false, modulePreload: false, rolldownOptions: { output: { codeSplitting: false, ...(completa ? { format: 'iife' } : {}) } } },
  };
});
