import { IntlText } from '@/contexts/intl';

import { STACK_AREAS } from '@/data/stack';

import { Typography } from '@/components/ui';

export const StackAreas = () => (
  <>
    <Typography
      as='h2'
      variant='h3'
      className='sr-only'
    >
      <IntlText path='stack.areas.title' />
    </Typography>

    <ul className='m-0 grid list-none gap-8 p-0 md:grid-cols-2'>
      {STACK_AREAS.map((area) => (
        <li
          key={area}
          data-reveal-target
          data-stack-area={area}
          className='grid content-start gap-3 border-t border-border-strong pt-4'
        >
          <Typography
            as='h3'
            variant='h3'
          >
            <IntlText path={`stack.areas.items.${area}.title`} />
          </Typography>

          <dl className='m-0 grid gap-3'>
            <div className='grid gap-1'>
              <Typography
                as='dt'
                variant='eyebrow'
              >
                <IntlText path='stack.areas.whatLabel' />
              </Typography>

              <Typography
                as='dd'
                variant='body'
              >
                <IntlText path={`stack.areas.items.${area}.what`} />
              </Typography>
            </div>

            <div className='grid gap-1'>
              <Typography
                as='dt'
                variant='eyebrow'
              >
                <IntlText path='stack.areas.whyLabel' />
              </Typography>

              <Typography
                as='dd'
                variant='body'
              >
                <IntlText path={`stack.areas.items.${area}.why`} />
              </Typography>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  </>
);
