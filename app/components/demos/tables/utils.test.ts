import { describe, expect, it } from 'vitest';

import { createTableData, statuses } from './utils';

describe('createTableData', () => {
  it('creates the number of rows asked for', () => {
    expect(createTableData(0)).toEqual([]);
    expect(createTableData(25)).toHaveLength(25);
  });

  it('fills every row with values the table can sort and display', () => {
    const now = Date.now();

    for (const row of createTableData(200)) {
      expect(row.id).toMatch(/^JH00\d{4}$/);
      expect(row.customer.trim()).not.toBe('');
      expect(statuses).toContain(row.status);
      expect(Number.isInteger(row.items)).toBe(true);
      expect(row.items).toBeGreaterThanOrEqual(1);
      expect(row.items).toBeLessThanOrEqual(5);

      // A price string, such as "123.45".
      expect(row.total).toMatch(/^\d+\.\d{2}$/);
      expect(Number(row.total)).toBeGreaterThanOrEqual(10);
      expect(Number(row.total)).toBeLessThanOrEqual(500);

      // An ISO timestamp within the last year.
      expect(new Date(row.date).toISOString()).toBe(row.date);
      expect(Date.parse(row.date)).toBeLessThanOrEqual(now);
      expect(Date.parse(row.date)).toBeGreaterThan(now - 366 * 24 * 60 * 60 * 1000);
    }
  });
});
