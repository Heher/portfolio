import { lazy, Suspense, useEffect, useRef, useState } from 'react';

// three.js and the scene load in their own chunk, so the page can render and
// hydrate without waiting on them.
const AggroCragContainer = lazy(() =>
  import('./AggroCragContainer.client').then(module => ({ default: module.AggroCragContainer })),
);

// Starts loading the scene a little before it scrolls into view.
const LOAD_MARGIN = '300px';

/**
 * The Aggro Crag scene, loaded once it nears the viewport and paused while it's
 * off-screen. Fills its parent, which should reserve the space.
 */
export function LazyAggroCrag() {
  const ref = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const nearObserver = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setNearViewport(true);
        nearObserver.disconnect();
      }
    }, { rootMargin: LOAD_MARGIN });

    const visibleObserver = new IntersectionObserver(([entry]) => {
      setVisible(entry?.isIntersecting ?? false);
    });

    nearObserver.observe(element);
    visibleObserver.observe(element);

    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="size-full">
      {nearViewport && (
        <Suspense fallback={null}>
          <AggroCragContainer frameloop={visible ? 'always' : 'never'} />
        </Suspense>
      )}
    </div>
  );
}
