// Loaded by entry.client.tsx once the page has loaded and the browser is idle,
// as its own chunk, so Sentry (~58 KB gzipped) doesn't slow the page down.
import { captureException, init, reactRouterTracingIntegration, sentryOnError } from '@sentry/react-router';

// Same names as VITE_DEPLOY_ENV on the server, so Sentry can filter by them.
function getDeployEnv() {
  const { hostname } = window.location;

  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'dev';
  }

  if (hostname === 'jh-portfolio-beta.fly.dev') {
    return 'beta';
  }

  return 'prod';
}

// Called by entry.client.tsx: package.json's "sideEffects": false would drop a
// top-level init() from a module that is only imported dynamically.
export function startSentry() {
  const environment = getDeployEnv();

  init({
    // Set at build time from fly*.toml's [build.args]. Unset, the SDK stays off.
    dsn: import.meta.env.VITE_SENTRY_DSN as string | undefined,
    environment,

    // Off: no visitor IPs, and no request bodies, which would include the
    // addresses typed into the email demo.
    dataCollection: {
      userInfo: false,
      httpBodies: [],
    },

    // Microsoft's Outlook/Defender Safe Links scanner opens emailed links in a
    // headless browser, and its own script rejects with this string. Not ours.
    ignoreErrors: [/Object Not Found Matching Id:\d+, MethodName:\w+, ParamCount:\d+/],

    // Finds the router after hydration, so loading late still traces navigations.
    integrations: [reactRouterTracingIntegration()],
    tracesSampleRate: environment === 'prod' ? 0.1 : 1.0,
  });
}

export { captureException, sentryOnError };
