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
