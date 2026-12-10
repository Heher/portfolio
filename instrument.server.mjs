/* eslint-disable node/no-process-env */
// Loaded before the app with `node --import ./instrument.server.mjs`, so Sentry
// can instrument the server before anything else is imported.
import * as Sentry from '@sentry/react-router';

// dev, beta or prod: fly.toml and fly-beta.toml set it. Unset only locally.
const environment = process.env.VITE_DEPLOY_ENV || 'dev';

Sentry.init({
  // Unset (as in a local build without .env), the SDK stays off.
  dsn: process.env.VITE_SENTRY_DSN,
  environment,

  // Off: no visitor IPs, and no request bodies, which would include the
  // addresses typed into the email demo.
  dataCollection: {
    userInfo: false,
    httpBodies: [],
  },

  tracesSampleRate: environment === 'prod' ? 0.1 : 1.0,
});
