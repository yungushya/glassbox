import { describe, expect, it } from 'vitest';

import { ORDER_TABLE_DEFAULT } from '@/modules/orders/constants/table';
import {
  parseOrderTableState,
  serializeOrderTableState
} from '@/modules/orders/lib/orderTableUrl';

describe('parseOrderTableState', () => {
  it('returns defaults for an empty string', () => {
    expect(parseOrderTableState('')).toEqual(ORDER_TABLE_DEFAULT);
  });

  it('reads every parameter', () => {
    expect(
      parseOrderTableState(
        '?q=%D0%BA%D0%B5%D0%B4%D1%80&status=done&topic=app&sort=budget&dir=asc&page=3'
      )
    ).toEqual({
      query: 'кедр',
      status: 'done',
      topic: 'app',
      sort: { key: 'budget', direction: 'asc' },
      page: 3
    });
  });

  it('drops unknown values instead of trusting them', () => {
    expect(
      parseOrderTableState('?status=x&topic=y&sort=z&dir=up&page=-4')
    ).toEqual(ORDER_TABLE_DEFAULT);
    expect(parseOrderTableState('?page=2.5').page).toBe(1);
    expect(parseOrderTableState('?page=abc').page).toBe(1);
  });
});

describe('serializeOrderTableState', () => {
  it('omits defaults', () => {
    expect(serializeOrderTableState(ORDER_TABLE_DEFAULT)).toBe('');
  });

  it('round-trips a full state', () => {
    const state = {
      query: 'кедр и маяк',
      status: 'progress',
      topic: 'site',
      sort: { key: 'due', direction: 'desc' },
      page: 2
    } as const;

    expect(parseOrderTableState(serializeOrderTableState(state))).toEqual(
      state
    );
  });

  it('writes the sort pair when only the direction differs', () => {
    expect(
      serializeOrderTableState({
        ...ORDER_TABLE_DEFAULT,
        sort: { key: 'id', direction: 'asc' }
      })
    ).toBe('?sort=id&dir=asc');
  });
});
