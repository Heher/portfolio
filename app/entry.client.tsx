import { startTransition, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { isRouteErrorResponse } from 'react-router';
import { HydratedRouter } from 'react-router/dom';

import type { sentryOnError } from '~/utils/sentry.client';

// Uncaught errors from before Sentry loads, reported once it has.
const earlyErrors: unknown[] = [];

function recordEarlyError(event: ErrorEvent | PromiseRejectionEvent) {
  earlyErrors.push(event instanceof ErrorEvent ? event.error ?? event.message : event.reason);
}

window.addEventListener('error', recordEarlyError);
window.addEventListener('unhandledrejection', recordEarlyError);

// Sentry (~58 KB gzipped) is its own chunk, fetched once the page has loaded
// and the browser is idle so it doesn't compete with the page itself.
function whenIdle() {
  return new Promise<void>((resolve) => {
    const onLoad = () => {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => resolve(), { timeout: 5000 });
      }
      else {
        setTimeout(resolve, 1000);
      }
    };

    if (document.readyState === 'complete') {
      onLoad();
    }
    else {
      window.addEventListener('load', onLoad, { once: true });
    }
  });
}

const sentry = whenIdle()
  .then(() => import('~/utils/sentry.client'))
  .then((module) => {
    module.startSentry();

    window.removeEventListener('error', recordEarlyError);
    window.removeEventListener('unhandledrejection', recordEarlyError);
    earlyErrors.splice(0).forEach(error => module.captureException(error));

    return module;
  });

// React Router replaces a server error's message with this before it reaches
// the browser. Those were already reported by handleError in entry.server.
const SANITIZED_SERVER_ERROR = 'Unexpected Server Error';

// React Router calls this for errors in the browser. One that happens before
// Sentry has loaded is passed on once it has.
const onError: typeof sentryOnError = (...args) => {
  const [error] = args;

  // A 4xx response, such as a link to a page that doesn't exist, isn't a bug.
  if (isRouteErrorResponse(error) && error.status < 500) {
    return;
  }

  if (error instanceof Error && error.message === SANITIZED_SERVER_ERROR) {
    return;
  }

  void sentry.then(module => module.sentryOnError(...args));
};

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter onError={onError} />
    </StrictMode>,
  );
});
