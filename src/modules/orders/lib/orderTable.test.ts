import { describe, expect, it } from 'vitest';

import { getOrderRows, ORDER_ROWS } from '@/data/orders';

import { ORDER_TABLE_DEFAULT } from '@/modules/orders/constants/table';
import {
  filterRows,
  getOrderTableView,
  hasActiveFilters,
  matchesQuery,
  normalizeQuery,
  paginateRows,
  sortRows
} from '@/modules/orders/lib/orderTable';
import type { IOrderRow } from '@/modules/orders/types/orderTable.types';

const row = (patch: Partial<IOrderRow>): IOrderRow => ({
  id: 1,
  client: 'Студия «Ёлка»',
  topic: 'site',
  status: 'new',
  due: '2026-12-10',
  budget: 100,
  ...patch
});

const SAMPLE = [
  row({ id: 3, client: 'Бюро «Зенит»', status: 'done', budget: 300 }),
  row({ id: 1, client: 'Артель «Ольха»', status: 'new', budget: 100 }),
  row({
    id: 2,
    client: 'Студия «Берег»',
    status: 'progress',
    topic: 'app',
    budget: 100
  })
];

describe('normalizeQuery', () => {
  it('lowercases, folds ё, drops №, collapses spaces', () => {
    expect(normalizeQuery('  Ёлка   №12 ')).toBe('елка 12');
  });
});

describe('matchesQuery', () => {
  it('matches everything for an empty query', () => {
    expect(matchesQuery(row({}), '   ')).toBe(true);
  });

  it('matches by client regardless of case and ё', () => {
    expect(matchesQuery(row({}), 'елка')).toBe(true);
    expect(matchesQuery(row({}), 'СТУДИЯ')).toBe(true);
  });

  it('matches by number with or without the № sign', () => {
    expect(matchesQuery(row({ id: 1042 }), '1042')).toBe(true);
    expect(matchesQuery(row({ id: 1042 }), '№1042')).toBe(true);
    expect(matchesQuery(row({ id: 1042 }), '9999')).toBe(false);
  });

  it('requires every word to match', () => {
    expect(matchesQuery(row({}), 'студия елка')).toBe(true);
    expect(matchesQuery(row({}), 'студия бюро')).toBe(false);
  });
});

describe('filterRows', () => {
  it('filters by status and topic together with the query', () => {
    const base = { query: '', status: 'all', topic: 'all' } as const;

    expect(filterRows(SAMPLE, { ...base, status: 'done' })).toHaveLength(1);
    expect(filterRows(SAMPLE, { ...base, topic: 'app' })).toHaveLength(1);
    expect(
      filterRows(SAMPLE, { query: 'берег', status: 'progress', topic: 'site' })
    ).toHaveLength(0);
    expect(filterRows(SAMPLE, base)).toHaveLength(3);
  });
});

describe('sortRows', () => {
  it('sorts numbers both ways', () => {
    const asc = sortRows(SAMPLE, { key: 'id', direction: 'asc' });
    const desc = sortRows(SAMPLE, { key: 'id', direction: 'desc' });

    expect(asc.map((item) => item.id)).toEqual([1, 2, 3]);
    expect(desc.map((item) => item.id)).toEqual([3, 2, 1]);
  });

  it('sorts clients with the Latin alphabet in english', () => {
    const rows = [
      row({ id: 1, client: 'Zenith Bureau' }),
      row({ id: 2, client: 'Alder Guild' }),
      row({ id: 3, client: 'Moon Garden Studio' })
    ];

    expect(
      sortRows(rows, { key: 'client', direction: 'asc' }, 'en').map(
        (item) => item.id
      )
    ).toEqual([2, 3, 1]);
  });

  it('sorts clients with the Russian alphabet', () => {
    const sorted = sortRows(SAMPLE, { key: 'client', direction: 'asc' });

    expect(sorted.map((item) => item.id)).toEqual([1, 3, 2]);
  });

  it('sorts statuses by workflow order', () => {
    const sorted = sortRows(SAMPLE, { key: 'status', direction: 'asc' });

    expect(sorted.map((item) => item.status)).toEqual([
      'new',
      'progress',
      'done'
    ]);
  });

  it('breaks ties by number in both directions and does not mutate', () => {
    const before = SAMPLE.map((item) => item.id);
    const asc = sortRows(SAMPLE, { key: 'budget', direction: 'asc' });
    const desc = sortRows(SAMPLE, { key: 'budget', direction: 'desc' });

    expect(asc.map((item) => item.id)).toEqual([1, 2, 3]);
    expect(desc.map((item) => item.id)).toEqual([3, 1, 2]);
    expect(SAMPLE.map((item) => item.id)).toEqual(before);
  });

  it('sorts topics by localized label and breaks ties by number', () => {
    const labels = {
      site: 'Яблоко',
      app: 'Арбуз',
      redesign: 'Берёза',
      other: 'Яблоня'
    } as const;
    const rows = [
      row({ id: 1, topic: 'site' }),
      row({ id: 2, topic: 'app' }),
      row({ id: 3, topic: 'redesign' }),
      row({ id: 4, topic: 'app' })
    ];
    const label = (topic: keyof typeof labels) => labels[topic];

    expect(
      sortRows(rows, { key: 'topic', direction: 'asc' }, 'ru', label).map(
        (item) => item.id
      )
    ).toEqual([2, 4, 3, 1]);
    expect(
      sortRows(rows, { key: 'topic', direction: 'desc' }, 'ru', label).map(
        (item) => item.id
      )
    ).toEqual([1, 3, 2, 4]);
  });

  it('sorts by due date', () => {
    const sorted = sortRows(
      [row({ id: 1, due: '2026-12-20' }), row({ id: 2, due: '2026-12-02' })],
      { key: 'due', direction: 'asc' }
    );

    expect(sorted.map((item) => item.id)).toEqual([2, 1]);
  });
});

describe('paginateRows', () => {
  it('slices pages and reports the page count', () => {
    const page = paginateRows(ORDER_ROWS, 2, 10);

    expect(page.rows).toHaveLength(10);
    expect(page.page).toBe(2);
    expect(page.pageCount).toBe(Math.ceil(ORDER_ROWS.length / 10));
  });

  it('clamps an out-of-range or invalid page', () => {
    expect(paginateRows(ORDER_ROWS, 999, 10).page).toBe(
      Math.ceil(ORDER_ROWS.length / 10)
    );
    expect(paginateRows(ORDER_ROWS, 0, 10).page).toBe(1);
    expect(paginateRows(ORDER_ROWS, Number.NaN, 10).page).toBe(1);
  });

  it('keeps one empty page for no rows', () => {
    expect(paginateRows([], 3, 10)).toEqual({
      rows: [],
      page: 1,
      pageCount: 1
    });
  });
});

describe('getOrderTableView', () => {
  it('applies filter, sort and page in order', () => {
    const view = getOrderTableView(
      SAMPLE,
      {
        ...ORDER_TABLE_DEFAULT,
        status: 'all',
        sort: { key: 'id', direction: 'asc' }
      },
      2
    );

    expect(view.total).toBe(3);
    expect(view.pageCount).toBe(2);
    expect(view.rows.map((item) => item.id)).toEqual([1, 2]);
  });

  it('reports zero rows when nothing matches', () => {
    const view = getOrderTableView(
      SAMPLE,
      { ...ORDER_TABLE_DEFAULT, query: 'нет такого' },
      10
    );

    expect(view.total).toBe(0);
    expect(view.rows).toEqual([]);
  });
});

describe('hasActiveFilters', () => {
  it('is false for the default state and true for any filter', () => {
    expect(hasActiveFilters(ORDER_TABLE_DEFAULT)).toBe(false);
    expect(hasActiveFilters({ ...ORDER_TABLE_DEFAULT, query: ' ' })).toBe(
      false
    );
    expect(hasActiveFilters({ ...ORDER_TABLE_DEFAULT, query: 'a' })).toBe(true);
    expect(hasActiveFilters({ ...ORDER_TABLE_DEFAULT, status: 'done' })).toBe(
      true
    );
    expect(hasActiveFilters({ ...ORDER_TABLE_DEFAULT, topic: 'app' })).toBe(
      true
    );
  });
});

describe('order data', () => {
  it('has unique numbers and valid dates', () => {
    const ids = new Set(ORDER_ROWS.map((item) => item.id));

    expect(ids.size).toBe(ORDER_ROWS.length);
    expect(
      ORDER_ROWS.every((item) => !Number.isNaN(Date.parse(item.due)))
    ).toBe(true);
  });
});

describe('english client names', () => {
  it('has a latin name for every order', () => {
    const names = ORDER_ROWS.map((item) => item.client);
    const english = getOrderRows('en').map((item) => item.client);

    expect(english).toHaveLength(names.length);
    expect(english.every((name) => !/[А-Яа-яЁё]/.test(name))).toBe(true);
    expect(new Set(english).size).toBe(names.length);
  });

  it('keeps ids and russian names unchanged for ru', () => {
    expect(getOrderRows('ru')).toBe(ORDER_ROWS);
  });
});
