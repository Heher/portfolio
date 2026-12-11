import type { HandleErrorFunction } from 'react-router';

import { createReadableStreamFromReadable } from '@react-router/node';
import * as Sentry from '@sentry/react-router';
import { renderToPipeableStream } from 'react-dom/server';
import { isRouteErrorResponse, ServerRouter } from 'react-router';

export const streamTimeout = 5_000;

// React Router's default rendering, plus the trace meta tags that connect a
// page's browser and server traces in Sentry.
const handleRequest: ReturnType<typeof Sentry.createSentryHandleRequest> = Sentry.createSentryHandleRequest({
  ServerRouter,
  renderToPipeableStream,
  createReadableStreamFromReadable,
});

export default handleRequest;

const reportError = Sentry.createSentryHandleError({ logErrors: true });

// Sends errors thrown in loaders, actions and rendering to Sentry, and still
// logs them to the Fly logs. A 4xx response, such as a bot probing for
// /wp-includes/... ("No route matches URL"), is an expected outcome: skipped.
export const handleError: HandleErrorFunction = (error, args) => {
  if (isRouteErrorResponse(error) && error.status < 500) {
    return;
  }

  return reportError(error, args);
};

// Names each request's trace after its route and times loaders and actions.
export const instrumentations = [Sentry.createSentryServerInstrumentation()];
