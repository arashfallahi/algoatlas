import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Reuse a small number of jsdom workers across the Angular and QuickJS suites.
    maxWorkers: 2,
    // The first routed test can also load several lazy bundles on a busy machine.
    testTimeout: 10_000,
    expect: { requireAssertions: true },
  },
});
