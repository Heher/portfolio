import { startTransition, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';

import type { sentryOnError } from '~/utils/sentry.client';

// Its own chunk, fetched while the page hydrates rather than in the main bundle.
const sentry = import('~/utils/sentry.client').then((module) => {
  module.startSentry();
  return module;
});

// React Router calls this for errors in the browser. One that happens before
// Sentry has loaded is passed on once it has.
const onError: typeof sentryOnError = (...args) => {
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
