import { createRequestHandler } from '@react-router/express';
import express from 'express';
import { RouterContextProvider } from 'react-router';

export const app = express();

// Fly's proxy terminates TLS and forwards plain http with X-Forwarded-Proto: https.
// Trusting it makes the request URL https, which React Router's action CSRF check
// compares against the browser's Origin header (a mismatch is rejected with a 400).
app.set('trust proxy', true);

app.use(
  createRequestHandler({
    build: () => import('virtual:react-router/server-build'),
    getLoadContext: () => new RouterContextProvider(),
  }),
);
