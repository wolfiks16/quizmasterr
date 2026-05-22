import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    environment: 'node',
    globals: false,
    // Shared code is pure and synchronous — no setup files needed for the
    // current suite. If renderer / host store tests get added later, switch
    // their files to environment: 'jsdom' via an in-file `// @vitest-environment` line.
    reporters: ['default']
  }
})
