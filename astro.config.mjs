import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://codexgamerz.github.io',
  output: 'static',
  outDir: './docs',
  build: {
    assets: '_astro',
    inlineStylesheets: 'auto',
  },
  integrations: [svelte()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'vendor-three';
            return undefined;
          },
        },
      },
    },
  },
});
