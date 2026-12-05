import type { TMessagePath } from '@/types/intl';

interface IStepItem {
  id: string;
  title: TMessagePath;
  text: TMessagePath;
}

export const GLASS_INTRO_ITEMS = [
  {
    id: 'enable',
    title: 'landing.glass.items.enable.title',
    text: 'landing.glass.items.enable.text'
  },
  {
    id: 'scan',
    title: 'landing.glass.items.scan.title',
    text: 'landing.glass.items.scan.text'
  },
  {
    id: 'note',
    title: 'landing.glass.items.note.title',
    text: 'landing.glass.items.note.text'
  },
  {
    id: 'use',
    title: 'landing.glass.items.use.title',
    text: 'landing.glass.items.use.text'
  },
  {
    id: 'off',
    title: 'landing.glass.items.off.title',
    text: 'landing.glass.items.off.text'
  }
] as const satisfies readonly IStepItem[];
