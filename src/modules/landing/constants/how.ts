import type { TMessagePath } from '@/types/intl';

interface IStepItem {
  id: string;
  title: TMessagePath;
  text: TMessagePath;
}

export const HOW_STEPS = [
  {
    id: 'order',
    title: 'landing.how.steps.order.title',
    text: 'landing.how.steps.order.text'
  },
  {
    id: 'try',
    title: 'landing.how.steps.try.title',
    text: 'landing.how.steps.try.text'
  },
  {
    id: 'glass',
    title: 'landing.how.steps.glass.title',
    text: 'landing.how.steps.glass.text'
  }
] as const satisfies readonly IStepItem[];

export const HOW_GLASS_ITEMS = [
  {
    id: 'enable',
    title: 'landing.how.glass.items.enable.title',
    text: 'landing.how.glass.items.enable.text'
  },
  {
    id: 'scan',
    title: 'landing.how.glass.items.scan.title',
    text: 'landing.how.glass.items.scan.text'
  },
  {
    id: 'note',
    title: 'landing.how.glass.items.note.title',
    text: 'landing.how.glass.items.note.text'
  },
  {
    id: 'use',
    title: 'landing.how.glass.items.use.title',
    text: 'landing.how.glass.items.use.text'
  },
  {
    id: 'off',
    title: 'landing.how.glass.items.off.title',
    text: 'landing.how.glass.items.off.text'
  }
] as const satisfies readonly IStepItem[];
