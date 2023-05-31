import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/__e2e_tests__/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    globalSetup: 'src/__e2e_tests__/setup.ts',
    setupFiles: ['src/settings.ts'],
    testTimeout: 180000,
    hookTimeout: 180000,
    singleThread: true,
    coverage: {
      provider: 'custom' as 'c8',
      // @ts-expect-error Forcing TS to treat as c8
      customProviderModule: 'src/__e2e_tests__/coverage',
      all: true,
      src: ['src'],
      reporter: ['html-spa', 'json'],
      exclude: [
        "coverage/**",
        "coverage/**",
        "src/migrations/**",
        "**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}",
        "**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}",
        "**/__tests__/**",
        "**/__e2e_tests__/**",
        "**/.mocharc.js",
        "**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*",
        "**/*.d.ts"
      ]
    }
  },
})
