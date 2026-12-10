import { defineConfig } from 'vitest/config'

// This exercise's own Vitest project: the tests in it are yours. Run them
// from the course folder with
//
//   npx vitest run --root exercises/ch25/e04-seal-always-green
//
// (leave out `run` to keep Vitest watching while you write).
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    cache: false,
  },
})
