import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/__e2e_tests__/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['src/__e2e_tests__/setup.ts'],
  },
})
