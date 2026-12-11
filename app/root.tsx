import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';

import { TooltipProvider } from '@/components/ui/tooltip';
import globalStyles from '~/styles/global.css?url';
import stylesheet from '~/styles/tailwind.css?url';

import type { Route } from './+types/root';

export const links: Route.LinksFunction = () => [
  // The body font. Preloaded so it arrives with the CSS: swapping it in late
  // reflows text, and on onboarding wrapped the tags under the header and
  // pushed the page down. Preloading Zilla Slab too measured no better.
  { rel: 'preload', href: interLatin, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
  { rel: 'stylesheet', href: globalStyles },
  { rel: 'stylesheet', href: stylesheet },
];

function App() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-full bg-header-top">
        <TooltipProvider>
          <Outlet />
        </TooltipProvider>
        <ScrollRestoration
          getKey={(location) => {
            return location.pathname;
          }}
        />
        <Scripts />
      </body>
    </html>
  );
}

export default App;
