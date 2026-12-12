import { defineConfig } from 'vitest/config';

// Optional stretch tests. Run with: npm run test:stretch
export default defineConfig({
  test: {
    include: ['tests/stretch/**/*.test.ts'],
    environment: 'node',
  },
});
