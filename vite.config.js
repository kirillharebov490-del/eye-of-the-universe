import { defineConfig } from 'vite';

export default defineConfig({
  base: '/eye-of-the-universe/',
  build: {
    target: 'es2022',
    sourcemap: true
  }
});