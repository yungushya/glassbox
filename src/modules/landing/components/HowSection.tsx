import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { PosterSlab } from '@/modules/landing/components/PosterSlab';
import { HOW_STEPS } from '@/modules/landing/constants/how';
import {
  HOW_STAIR_CLASSES,
  SLAB_BODY
} from '@/modules/landing/constants/poster';

import { Typography } from '@/components/ui';

interface IHowSectionProps {
  id: string;
  isActive: boolean;
}

export const HowSection = ({ id, isActive }: IHowSectionProps) => (
  <PosterSlab
    id={id}
    mark={3}
    surface='lime'
    isActive={isActive}
    heading={
      <div className='grid gap-6'>
        <Typography
          id={`${id}-title`}
          as='h2'
          variant='h2'
          className='[font-weight:800]'
        >
          <IntlText path='landing.how.title' />
        </Typography>

        <Typography
          variant='lead'
          className='max-w-[34rem]'
        >
          <IntlText path='landing.how.lead' />
        </Typography>
      </div>
    }
  >
    <XRayBlock
      id={XRAY_IDS.howSteps}
      as='div'
      className={SLAB_BODY}
    >
      <ol className='m-0 grid list-none p-0'>
        {HOW_STEPS.map((step, index) => (
          <li
            key={step.id}
            data-reveal-target
            className={cn(
              'grid grid-cols-[clamp(5rem,18vw,12rem)_1fr] items-start gap-x-[clamp(1rem,3vw,3rem)] border-t-(length:--border-width-control) border-text py-[clamp(1.5rem,3vw,2.5rem)]',
              HOW_STAIR_CLASSES[index]
            )}
          >
            <Typography
              as='span'
              variant='numeral'
              aria-hidden='true'
            >
              {index + 1}
            </Typography>

            <div className='grid max-w-(--measure) gap-2'>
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
            </div>
          </li>
        ))}
      </ol>
    </XRayBlock>
  </PosterSlab>
);
