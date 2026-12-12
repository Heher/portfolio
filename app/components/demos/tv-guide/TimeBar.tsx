import { useAtomValue } from 'jotai';

import { currentTimeState } from '@/app/atoms/currentTimeAtom';

import { hourWidth } from './utils';

export default function TimeBar() {
  const currentTime = useAtomValue(currentTimeState);

  return (
    <div
      className="
        sticky top-8 z-4 h-2 bg-gray-300
        sm:top-14
      "
      style={{ width: `calc(${hourWidth * 24}px + var(--guide-offset))` }}
    >
      <div className="absolute top-0 h-2 bg-blue-700/50" style={{ width: `calc(var(--guide-offset) + ${currentTime.left}px)` }} />
    </div>
  );
}
