import { startTransition, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { isRouteErrorResponse } from 'react-router';
import { HydratedRouter } from 'react-router/dom';

import type { sentryOnError } from '~/utils/sentry.client';

// Its own chunk, fetched while the page hydrates rather than in the main bundle.
const sentry = import('~/utils/sentry.client').then((module) => {
  module.startSentry();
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
