import { defineConfig } from 'vitest/config';

// Kept apart from vite.config.ts: the React Router and Sentry plugins there are
// for building the app and don't run under Vitest.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ['{app,lib,server,components,types}/**/*.test.{ts,tsx}'],
    // Tests run in Node. For a component test that needs a DOM, install
    // happy-dom and put `// @vitest-environment happy-dom` at the top of the file.
    environment: 'node',
    // Reset mocks between tests so one test's setup never leaks into the next.
    restoreMocks: true,
  },
});
