import type { HandleErrorFunction } from 'react-router';

import { createReadableStreamFromReadable } from '@react-router/node';
import * as Sentry from '@sentry/react-router';
import { renderToPipeableStream } from 'react-dom/server';
import { ServerRouter } from 'react-router';

export const streamTimeout = 5_000;

// React Router's default rendering, plus the trace meta tags that connect a
// page's browser and server traces in Sentry.
const handleRequest: ReturnType<typeof Sentry.createSentryHandleRequest> = Sentry.createSentryHandleRequest({
  ServerRouter,
  renderToPipeableStream,
  createReadableStreamFromReadable,
});

export default handleRequest;

// Sends errors thrown in loaders, actions and rendering to Sentry, and still
// logs them to the Fly logs.
export const handleError: HandleErrorFunction = Sentry.createSentryHandleError({
  logErrors: true,
});

// Names each request's trace after its route and times loaders and actions.
export const instrumentations = [Sentry.createSentryServerInstrumentation()];
