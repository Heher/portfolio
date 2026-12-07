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
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  { rel: 'stylesheet', href: globalStyles },
  { rel: 'stylesheet', href: stylesheet },
  // { href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond&family=Figtree:ital,wght@0,300..900;1,300..900&family=Fraunces:opsz,wght@9..144,600&display=swap', rel: 'stylesheet' },
  { href: 'https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,300..900;1,300..900&family=Zilla+Slab:wght@400;500;600;700&display=swap', rel: 'stylesheet' },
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
