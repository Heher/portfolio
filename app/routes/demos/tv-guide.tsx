import type { ReactNode } from 'react';

import { Provider, useSetAtom } from 'jotai';
import { useHydrateAtoms } from 'jotai/utils';
import { useEffect } from 'react';
import { useLoaderData } from 'react-router';

import { currentTimeState } from '@/app/atoms/currentTimeAtom';
import { MainHeader, UIPageBody } from '@/app/components/demos/components';
import Header from '@/app/components/demos/Header';
import TVGuide from '@/app/components/demos/tv-guide/TVGuide';
import { getFakeScheduleData, getGuideTime } from '@/app/components/demos/tv-guide/utils';

export async function loader() {
  // const schedule = await getScheduleData();

  // const networks = formatScheduleData(schedule);

  const networks = getFakeScheduleData();

  // The guide renders on the server at this time, and hydrates with it too.
  return { networks, now: Date.now() };
}

export type LoaderData = typeof loader;

// function TVGuideHeader() {
//   return (
//     <MainHeaderContainer>
//       <MainHeader>
//         TV Guide
//       </MainHeader>
//       <Tip />
//     </MainHeaderContainer>
//   );
// }

/**
 * Seeds the clock with the loader's time, so the server and the first client
 * render show the same guide, then keeps it ticking with the browser's time.
 */
function GuideClock({ now, children }: { now: number; children: ReactNode }) {
  useHydrateAtoms([[currentTimeState, getGuideTime(now)]]);
  const setCurrentTime = useSetAtom(currentTimeState);

  useEffect(() => {
    function tick() {
      setCurrentTime(getGuideTime(Date.now()));
    }

    tick();
    const intervalId = setInterval(tick, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [setCurrentTime]);

  return children;
}

export default function TVGuidePage() {
  const { now } = useLoaderData<typeof loader>();

  return (
    <div className="flex h-dvh flex-col">
      <title>TV Guide | Demos | John Heher</title>
      <meta name="description" content="A simple TV guide component created by John Heher." />
      <meta property="og:title" content="TV Guide | Demos | John Heher" />
      <meta property="og:description" content="A simple TV guide component created by John Heher." />
      <Header
        heading={(
          <MainHeader url="/demos/tv-guide">
            TV Guide
          </MainHeader>
        )}
        subhead={(
          <div>
            <p>
              No need to wait for your favorite channel to roll around again on the TV Guide channel. Through the magic of computers, you can just scroll.
            </p>
            <div className="
              mt-7 flex flex-col gap-3 rounded-sm border border-name/20 bg-better-white/60 p-3 text-base
              sm:p-5 sm:text-lg
            "
            >
              <p>Please excuse the fake lorem ipsum shows. The only TV schedule API I could find was woefully inaccurate.</p>
              <p>Just imagine you're watching TV in Ancient Rome.</p>
            </div>
          </div>
        )}
        imgSrc="/demos/tv-guide.png"
        madeWith={['React', 'Tailwind', 'date-fns', 'shadcn', 'Faker']}
        headerBgColor="bg-compass-header"
      />
      <UIPageBody
        transitionPath="/demos/tv-guide"
        className="
          flex h-full min-h-dvh flex-1 flex-col bg-linear-to-b from-compass-top to-compass-bottom px-2.5 py-5
          sm:p-0
          sm:max-lg:px-5
        "
      >
        {/* A store per page render: Jotai's default store is shared by every
            request on the server. */}
        <Provider>
          <GuideClock now={now}>
            <TVGuide />
          </GuideClock>
        </Provider>
      </UIPageBody>
    </div>
  );
}
