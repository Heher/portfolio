import { useAtomValue } from 'jotai';
import { useEffect, useRef } from 'react';
import { useLoaderData } from 'react-router';

import type { LoaderData } from '@/app/routes/demos/tv-guide';

import { currentTimeState } from '@/app/atoms/currentTimeAtom';

import CurrentTime from './CurrentTime';
import CurrentTimeLine from './CurrentTimeLine';
import CurrentTimeMarker from './CurrentTimeMarker';
import HourLines from './HourLines';
import Hours from './Hours';
import NetworkTitle from './NetworkTitle';
import Show from './Show';
import TimeBar from './TimeBar';
import { getGuideTime, hourWidth } from './utils';

function TVGuideInner() {
  const { networks } = useLoaderData<LoaderData>();
  const currentTime = useAtomValue(currentTimeState);

  if (!currentTime?.time) {
    return null;
  }

  return (
    <>
      <CurrentTime />
      <Hours />
      <TimeBar />
      <div className="relative w-full">
        <HourLines />
        <CurrentTimeMarker />
        <CurrentTimeLine />
        <div className="flex w-full flex-col gap-2" style={{ width: `calc(${hourWidth * 24}px + var(--guide-offset))` }}>
          {networks.map(network => (
            <div key={network.id} className="group flex">
              <div className="sticky left-0 z-3">
                <NetworkTitle network={network} />
              </div>
              <div
                key={network.id}
                className="
                  relative h-25 w-full
                  sm:h-37.5
                "
              >
                {network.shows.map((show) => {
                  return (
                    <Show key={show.start} show={show} />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// Scrolls the guide so the current time is centered, given the time's
// position past the network column. Runs in the browser only.
function scrollToTime(container: HTMLElement, left: number) {
  const offset = Number.parseFloat(getComputedStyle(container).getPropertyValue('--guide-offset')) || 0;
  container.scrollLeft = offset + left - (container.clientWidth / 2);
}

export default function TVGuide() {
  const { now } = useLoaderData<LoaderData>();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const currentTime = useAtomValue(currentTimeState);
  const scrolledRef = useRef(false);

  // The inline script below scrolls the server-rendered guide before it's
  // shown. This covers client-side navigation, where React's scripts don't run,
  // and leaves the guide alone once it's been scrolled.
  useEffect(() => {
    const container = containerRef.current;

    if (!scrolledRef.current && container) {
      if (container.scrollLeft === 0) {
        scrollToTime(container, currentTime.left);
      }

      scrolledRef.current = true;
    }
  }, [currentTime.left]);

  // scrollToTime, inlined so it runs as the HTML parses, before the guide is
  // shown. Built from the loader's time, so it's the same on the server and
  // in hydration.
  const scrollScript = `(function (c) { var o = parseFloat(getComputedStyle(c).getPropertyValue('--guide-offset')) || 0; c.scrollLeft = o + ${getGuideTime(now).left} - c.clientWidth / 2; })(document.currentScript.previousElementSibling);`;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center">
      <div className="relative min-h-0">
        <div className="
          absolute top-0 left-0 z-5 h-8 w-34 rounded-tl-md bg-linear-to-r from-gray-800 from-70%
          sm:h-14 sm:w-46
        "
        />
        <div className="absolute top-0 right-0 z-5 w-7 bg-linear-to-l from-gray-800/50" />
        <div
          ref={containerRef}
          className="
            max-h-[calc(100dvh-40px)] overflow-scroll overscroll-x-none rounded-sm bg-gray-800 [--guide-offset:100px]
            sm:max-h-200 sm:[--guide-offset:150px]
          "
        >
          <TVGuideInner />
        </div>
        {/* eslint-disable-next-line react/dom-no-dangerously-set-innerhtml -- a fixed script built from a number */}
        <script dangerouslySetInnerHTML={{ __html: scrollScript }} />
      </div>
    </div>
  );
}
