import { IntlText } from '@/contexts/intl';

import { Section } from '@/components/layout';
import { Typography } from '@/components/ui';

import { HOW_STEPS } from '../constants/how';

interface IHowSectionProps {
  id: string;
  isActive: boolean;
}

export const HowSection = ({ id, isActive }: IHowSectionProps) => (
  <Section
    id={id}
    mark={2}
    title='landing.how.title'
    isActive={isActive}
  >
    <Typography variant='lead'>
      <IntlText path='landing.how.lead' />
    </Typography>
    <ol className='m-0 grid list-none gap-8 p-0'>
      {HOW_STEPS.map((step, index) => (
        <li
          key={step.id}
          data-reveal-target
          className='grid max-w-(--measure) gap-2 border-accent border-l-(--line) pl-4'
        >
          <Typography variant='eyebrow'>
            <IntlText
              path='landing.how.step'
              values={{ number: index + 1 }}
            />
          </Typography>
          <Typography
            as='h3'
            variant='h3'
          >
            <IntlText path={step.title} />
          </Typography>
          <Typography variant='body'>
            <IntlText path={step.text} />
          </Typography>
        </li>
      ))}
    </ol>
  </Section>
);
