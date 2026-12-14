import { defineConfig } from 'vitest/config';
export default defineConfig({
  base: '/games/frontier-legends/',
  test: { include: ['tests/**/*.unit.ts'], root: '.' },
  root: 'src',
  build: { outDir: '../dist', emptyOutDir: true },
});