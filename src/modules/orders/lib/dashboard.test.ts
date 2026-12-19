import { describe, expect, it } from 'vitest';

import { DASHBOARD_DAYS } from '@/data/dashboard';

import { DASHBOARD_PERIODS } from '@/modules/orders/constants/dashboard';
import {
  formatShortDate,
  getBuckets,
  getDashboardView,
  getDelta,
  getPeriodDays,
  getTotals
} from '@/modules/orders/lib/dashboard';

const sum = (values: readonly number[]) =>
  values.reduce((total, value) => total + value, 0);

describe('dashboard data', () => {
  it('keeps channel and topic splits equal to day totals', () => {
    for (const day of DASHBOARD_DAYS) {
      expect(sum(Object.values(day.channels))).toBe(day.visits);
      expect(sum(Object.values(day.topics))).toBe(day.orders);
    }
  });

  it('has consecutive unique dates and positive values', () => {
    const dates = DASHBOARD_DAYS.map((day) => day.date);

    expect(new Set(dates).size).toBe(dates.length);
    expect([...dates].sort()).toEqual(dates);
    expect(
      DASHBOARD_DAYS.every((day) => day.visits > 0 && day.orders > 0)
    ).toBe(true);
  });
});

describe('getPeriodDays', () => {
  it('takes the last days and the period before them', () => {
    const last = getPeriodDays(DASHBOARD_DAYS, 7);
    const before = getPeriodDays(DASHBOARD_DAYS, 7, 1);

    expect(last).toHaveLength(7);
    expect(before).toHaveLength(7);
    expect(last.at(-1)).toBe(DASHBOARD_DAYS.at(-1));
    expect(before.at(-1)).toBe(DASHBOARD_DAYS.at(-8));
  });

  it('returns nothing when there is not enough history', () => {
    expect(getPeriodDays(DASHBOARD_DAYS.slice(0, 10), 30)).toEqual([]);
  });
});

describe('getTotals', () => {
  it('sums values and derives conversion and average check', () => {
    const days = DASHBOARD_DAYS.slice(0, 3);
    const totals = getTotals(days);

    expect(totals.visits).toBe(sum(days.map((day) => day.visits)));
    expect(totals.orders).toBe(sum(days.map((day) => day.orders)));
    expect(totals.conversion).toBeCloseTo(totals.orders / totals.visits);
    expect(totals.averageCheck).toBe(
      Math.round(totals.revenue / totals.orders)
    );
  });

  it('returns zeros for an empty range', () => {
    expect(getTotals([])).toEqual({
      visits: 0,
      orders: 0,
      revenue: 0,
      conversion: 0,
      averageCheck: 0
    });
  });
});

describe('getDelta', () => {
  it('returns a relative change', () => {
    expect(getDelta(110, 100)).toBeCloseTo(0.1);
    expect(getDelta(50, 100)).toBeCloseTo(-0.5);
  });

  it('returns null without a previous value', () => {
    expect(getDelta(10, 0)).toBeNull();
  });
});

describe('getBuckets', () => {
  it('groups days and keeps the visits sum', () => {
    const days = getPeriodDays(DASHBOARD_DAYS, 30);
    const buckets = getBuckets(days, 5);

    expect(buckets).toHaveLength(6);
    expect(buckets[0]?.start).toBe(days[0]?.date);
    expect(buckets[5]?.end).toBe(days[29]?.date);
    expect(sum(buckets.map((bucket) => bucket.visits))).toBe(
      sum(days.map((day) => day.visits))
    );
  });
});

describe('getDashboardView', () => {
  it('gives equal totals for cards and every chart on each period', () => {
    for (const period of DASHBOARD_PERIODS) {
      const view = getDashboardView(DASHBOARD_DAYS, period);

      expect(sum(view.buckets.map((bucket) => bucket.visits))).toBe(
        view.totals.visits
      );
      expect(sum(view.channels.map((item) => item.value))).toBe(
        view.totals.visits
      );
      expect(sum(view.topics.map((item) => item.value))).toBe(
        view.totals.orders
      );
      expect(sum(view.channels.map((item) => item.share))).toBeCloseTo(1);
    }
  });

  it('changes numbers when the period changes', () => {
    const short = getDashboardView(DASHBOARD_DAYS, 7);
    const long = getDashboardView(DASHBOARD_DAYS, 90);

    expect(long.totals.visits).toBeGreaterThan(short.totals.visits);
    expect(long.buckets.length).not.toBe(short.buckets.length);
  });
});

describe('formatShortDate', () => {
  it('prints day and month', () => {
    expect(formatShortDate('2026-11-05')).toBe('05.11');
    expect(formatShortDate('2026-11-05', 'en')).toBe('5 Nov');
  });
});
