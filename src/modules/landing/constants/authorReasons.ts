import type { MessagePath } from '@/types/intl';

interface IStepItem {
  id: string;
  title: MessagePath;
  text: MessagePath;
}

export const AUTHOR_REASONS = [
  {
    id: 'scratch',
    title: 'landing.author.reasons.scratch.title',
    text: 'landing.author.reasons.scratch.text'
  },
  {
    id: 'verify',
    title: 'landing.author.reasons.verify.title',
    text: 'landing.author.reasons.verify.text'
  },
  {
    id: 'cycle',
    title: 'landing.author.reasons.cycle.title',
    text: 'landing.author.reasons.cycle.text'
  }
] as const satisfies readonly IStepItem[];
