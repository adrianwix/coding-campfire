import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Every functional suite starts a mongod through mongodb-memory-server; starting them in parallel
    // makes them fight over the binary's lock file, so run the test files one after another.
    fileParallelism: false,
    include: ['src/projects/**/*.test.ts', 'src/projects/**/tests/**/*.ts', 'src/backend/**/*.test.ts', 'src/site/**/*.test.ts'],
    // mongodb-memory-server starts a real mongod; the first start can download the binary.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
