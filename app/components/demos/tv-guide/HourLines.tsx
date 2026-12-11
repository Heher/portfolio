import { useMemo } from 'react';

import { SM_UP, useMediaQuery } from '@/app/hooks/useMediaQuery';

import { hourWidth } from './utils';

function createLines(smUp: boolean) {
  const lines = [];

  for (let i = 0; i < 48; i++) {
    lines.push(
      <div
        key={i}
        className="absolute top-0 h-full w-px bg-gray-300/40"
        style={{ left: `${((hourWidth / 2) * i) + (smUp ? 150 : 100)}px` }}
      >
      </div>,
    );
  }

  return lines;
}

export default function HourLines() {
  const smUp = useMediaQuery(SM_UP);

  const lines = useMemo(() => {
    return createLines(smUp);
  }, [smUp]);

  return (
    <div className="size-full">
      {lines}
    </div>
  );
}
