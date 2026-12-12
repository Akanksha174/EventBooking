import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**'],
      exclude: ['src/server.ts', 'src/seed.ts', 'src/config.ts'], // start-up scripts
    },
  },
});
