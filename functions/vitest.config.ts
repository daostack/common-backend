import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/__e2e_tests__/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    globalSetup: 'src/__e2e_tests__/setup.ts',
    testTimeout: 60000,
    singleThread: true,
    coverage: {
      provider: 'custom' as 'c8',
      // @ts-expect-error Forcing TS to treat as c8
      customProviderModule: 'src/__e2e_tests__/coverage',
      all: true,
      src: ['src'],
      reporter: ['html-spa'],
      exclude: [
        "coverage/**",
        "**/*.d.ts",
        "**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}",
        "**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}",
        "**/__tests__/**",
        "**/__e2e_tests__/**",
        "**/.mocharc.js",
        "**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*",
      ]
    }
  },
})
