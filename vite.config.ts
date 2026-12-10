/* eslint-disable node/no-process-env */
import { reactRouter } from '@react-router/dev/vite';
import { sentryReactRouter } from '@sentry/react-router/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig(config => ({
  environments: {
    ssr: {
      build: {
        rollupOptions: {
          input: './server/app.ts',
          // external: ['pg', 'drizzle-orm/node-postgres'],
        },
      },
    },
  },
  plugins: [
    tailwindcss(),
    reactRouter(),
    // Uploads source maps. Only deploys pass a token: without it the plugin
    // would still upload, using whatever Sentry login the machine has.
    ...(process.env.SENTRY_AUTH_TOKEN
      ? [sentryReactRouter({
          org: 'heher',
          project: 'portfolio',
          // A Docker build secret on deploys; see the Dockerfile.
          authToken: process.env.SENTRY_AUTH_TOKEN,
          telemetry: false,
        }, config)]
      : []),
  ],
  resolve: {
    tsconfigPaths: true,
  },
}));
