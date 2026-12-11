import { describe, expect, it } from 'vitest';

import { formatMinutes, getFakeScheduleData, getGuideTime, hourWidth, minutesInDay } from './utils';

describe('formatMinutes', () => {
  it('formats minutes after midnight as HH:mm', () => {
    expect(formatMinutes(0)).toBe('00:00');
    expect(formatMinutes(75)).toBe('01:15');
    expect(formatMinutes(23 * 60 + 45)).toBe('23:45');
  });

  it('wraps past the next midnight', () => {
    expect(formatMinutes(minutesInDay + 30)).toBe('00:30');
  });
});

describe('getGuideTime', () => {
  it('uses New York time, whatever the server\'s time zone', () => {
    // 22:32 UTC in December is 17:32 in New York (EST, UTC-5).
    const { time, left } = getGuideTime(Date.UTC(2026, 11, 11, 22, 32, 5));

    expect(time).toBe('17:32:05');
    expect(left).toBeCloseTo((hourWidth / 60) * (17 * 60 + 32));
  });

  it('follows daylight saving time', () => {
    // 22:32 UTC in July is 18:32 in New York (EDT, UTC-4).
    expect(getGuideTime(Date.UTC(2026, 6, 11, 22, 32, 0)).time).toBe('18:32:00');
  });
});

describe('getFakeScheduleData', () => {
  it('fills each network\'s whole day with back-to-back shows', () => {
    for (const network of getFakeScheduleData()) {
      expect(network.shows[0]?.start).toBe(0);

      for (const [i, show] of network.shows.entries()) {
        const next = network.shows[i + 1];

        if (next) {
          expect(next.start).toBe(show.start + show.duration);
        }
        else {
          expect(show.start + show.duration).toBeGreaterThanOrEqual(minutesInDay);
        }
      }
    }
  });
});
