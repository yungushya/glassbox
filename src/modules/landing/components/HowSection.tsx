import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';

import { Section } from '@/components/layout';
import { Typography } from '@/components/ui';

import { HOW_STEPS } from '../constants/how';

const STEP_XRAY_IDS = {
  order: XRAY_IDS.howOrder,
  try: XRAY_IDS.howTry,
  glass: XRAY_IDS.howGlass
} as const;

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

    <ol className='m-0 grid list-none gap-6 p-0'>
      {HOW_STEPS.map((step, index) => (
        <XRayBlock
          as='li'
          id={STEP_XRAY_IDS[step.id]}
          key={step.id}
          data-reveal-target
          className='grid max-w-(--measure) gap-2 border-t border-border pt-6'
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
        </XRayBlock>
      ))}
    </ol>
  </Section>
);
