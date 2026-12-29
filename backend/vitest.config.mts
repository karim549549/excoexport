import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Nest reads the types of constructor parameters, which only SWC writes out.
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    include: ['test/**/*.spec.ts', 'lint/**/*.spec.mjs'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
