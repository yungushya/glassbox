import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { SLAB_BODY } from '@/constants/poster';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { HOW_STEPS } from '@/modules/landing/constants/how';
import { HOW_STAIR_CLASSES } from '@/modules/landing/constants/poster';

import { FxHeading } from '@/components/decor';
import { PosterSlab } from '@/components/layout';
import { Typography } from '@/components/ui';

interface IHowSectionProps {
  id: string;
}

export const HowSection = ({ id }: IHowSectionProps) => (
  <PosterSlab
    id={id}
    surface='lime'
    heading={
      <div className='grid gap-6'>
        <FxHeading
          id={`${id}-title`}
          path='landing.how.title'
          effect='scramble'
          className='[font-weight:800]'
        />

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
