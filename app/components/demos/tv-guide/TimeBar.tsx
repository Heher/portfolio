import { useAtomValue } from 'jotai';

import { currentTimeState } from '@/app/atoms/currentTimeAtom';
import { SM_UP, useMediaQuery } from '@/app/hooks/useMediaQuery';

import { hourWidth } from './utils';

export default function TimeBar() {
  const currentTime = useAtomValue(currentTimeState);
  const smUp = useMediaQuery(SM_UP);
  const width = (hourWidth * 24) + (smUp ? 150 : 100);

  return (
    <div
      className="
        sticky top-8 z-4 h-2 bg-gray-300
        sm:top-14
      "
      style={{ width }}
    >
      <div className="absolute top-0 h-2 bg-blue-700/50" style={{ width: currentTime.left }} />
    </div>
  );
}
