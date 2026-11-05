import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// Relative paths, so the build works under any GitHub Pages address.
export default defineConfig({
  base: './',
  plugins: [svelte()],
});
