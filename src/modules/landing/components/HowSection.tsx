import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { HOW_STEPS } from '@/modules/landing/constants/how';

import { Section } from '@/components/layout';
import { Typography } from '@/components/ui';

interface IHowSectionProps {
  id: string;
  isActive: boolean;
}

export const HowSection = ({ id, isActive }: IHowSectionProps) => (
  <Section
    id={id}
    mark={3}
    title='landing.how.title'
    isActive={isActive}
  >
    <Typography variant='lead'>
      <IntlText path='landing.how.lead' />
    </Typography>

    <XRayBlock id={XRAY_IDS.howSteps}>
      <ol className='m-0 grid list-none gap-6 p-0'>
        {HOW_STEPS.map((step, index) => (
          <li
            key={step.id}
            data-reveal-target
            className='grid max-w-(--measure) gap-2 border-t border-border pt-6 first:border-t-0 first:pt-0'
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
    </XRayBlock>
  </Section>
);
