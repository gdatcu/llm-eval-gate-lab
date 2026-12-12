import { defineConfig } from 'vitest/config';

// Core acceptance tests (warm-up + core). Run with: npm test
export default defineConfig({
  test: {
    include: ['tests/core/**/*.test.ts'],
    environment: 'node',
  },
});
