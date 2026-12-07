import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true, // resolve the `@/` alias from tsconfig.json
  },
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
  },
});
