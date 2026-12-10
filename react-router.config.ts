import type { Config } from '@react-router/dev/config';

import { sentryOnBuildEnd } from '@sentry/react-router/vite';

const config: Config = {
  ssr: true,

  // Uploads the build's source maps to Sentry, then deletes the .map files so
  // they aren't served. Runs only when vite.config.ts added the Sentry plugin,
  // which it does only for deploys.
  buildEnd: async ({ viteConfig, reactRouterConfig, buildManifest }) => {
    if ('sentryConfig' in viteConfig) {
      await sentryOnBuildEnd({ viteConfig, reactRouterConfig, buildManifest });
    }
  },
};

export default config;
