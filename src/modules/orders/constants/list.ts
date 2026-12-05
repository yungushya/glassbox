import type { TMessagePath } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

interface IOrderItem {
  id: string;
  href: string;
  title: TMessagePath;
  text: TMessagePath;
}

export const ORDER_ITEMS = [
  {
    id: 'form',
    href: ROUTES.orderForm,
    title: 'orders.items.form.title',
    text: 'orders.items.form.text'
  },
  {
    id: 'table',
    href: ROUTES.orderTable,
    title: 'orders.items.table.title',
    text: 'orders.items.table.text'
  },
  {
    id: 'dashboard',
    href: ROUTES.orderDashboard,
    title: 'orders.items.dashboard.title',
    text: 'orders.items.dashboard.text'
  }
] as const satisfies readonly IOrderItem[];

export const ORDER_BRIEF_POINTS = [
  'orders.form.brief.done.errors',
  'orders.form.brief.done.keyboard',
  'orders.form.brief.done.states',
  'orders.form.brief.done.privacy'
] as const satisfies readonly TMessagePath[];

export const ORDER_TABLE_BRIEF_POINTS = [
  'orders.table.brief.done.search',
  'orders.table.brief.done.sort',
  'orders.table.brief.done.url',
  'orders.table.brief.done.narrow'
] as const satisfies readonly TMessagePath[];
