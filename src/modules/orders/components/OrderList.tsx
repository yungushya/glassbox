import { IntlText } from '@/contexts/intl';

import { ButtonLink, Typography } from '@/components/ui';

import { ORDER_ITEMS } from '../constants/list';

export const OrderList = () => (
  <ul className='m-0 grid list-none gap-0 p-0'>
    {ORDER_ITEMS.map((item, index) => (
      <li
        key={item.id}
        data-reveal-target
        className='grid max-w-(--measure) gap-2 border-t border-border py-6'
      >
        <Typography variant='eyebrow'>{index + 1}</Typography>

        <Typography
          as='h3'
          variant='h3'
        >
          <IntlText path={item.title} />
        </Typography>

        <Typography variant='body'>
          <IntlText path={item.text} />
        </Typography>

        {item.href ? (
          <div className='pt-2'>
            <ButtonLink href={item.href}>
              <IntlText path='orders.open' />
            </ButtonLink>
          </div>
        ) : (
          <Typography
            variant='label'
            tone='muted'
          >
            <IntlText path='orders.soon' />
          </Typography>
        )}
      </li>
    ))}
  </ul>
);
