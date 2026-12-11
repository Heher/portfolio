import { useSyncExternalStore } from 'react';

/**
 * Whether a CSS media query matches, read synchronously on the client so
 * components don't wait on a measured size. Returns false during server
 * rendering.
 */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

// Tailwind's `sm` breakpoint.
export const SM_UP = '(min-width: 640px)';
