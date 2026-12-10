import { defineConfig } from 'vitest/config'

// The checks that decide whether an exercise is done. Run them with
// `npm run survey`, `npm run next` or `npm run check 1.2`.
export default defineConfig({
  test: {
    include: ['checks/**/*.test.ts'],
    // Each check file runs in its own process, so one exercise cannot
    // leave anything behind for the next.
    pool: 'forks',
    // Vitest keeps every module it transforms in node_modules/.vitest-cache.
    // Many checks work on a fresh copy of an exercise, and a copy's modules
    // would be kept and never read again, so the cache would only grow.
    fsModuleCache: false,
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
})
