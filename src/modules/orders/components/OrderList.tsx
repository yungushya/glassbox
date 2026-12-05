import { IntlText } from '@/contexts/intl';

import { ORDER_ITEMS } from '@/modules/orders/constants/list';

import { ButtonLink, Typography } from '@/components/ui';

export const OrderList = () => (
  <ul className='m-0 grid list-none gap-0 p-0'>
    {ORDER_ITEMS.map((item, index) => (
      <li
        key={item.id}
        data-reveal-target
        className='grid max-w-(--measure) gap-2 border-t border-border py-6 first:border-t-0 first:pt-0'
      >
        <Typography variant='eyebrow'>{index + 1}</Typography>

        <Typography
          as='h2'
          variant='h3'
        >
          <IntlText path={item.title} />
        </Typography>

        <Typography variant='body'>
          <IntlText path={item.text} />
        </Typography>

        <div className='pt-2'>
          <ButtonLink href={item.href}>
            <IntlText path='orders.open' />
          </ButtonLink>
        </div>
      </li>
    ))}
  </ul>
);
