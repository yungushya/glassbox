import { IntlText } from '@/contexts/intl';

import { ORDER_ITEMS } from '@/modules/orders/constants/list';

import { ButtonLink, Typography } from '@/components/ui';

export const OrderList = () => (
  <ul className='m-0 grid list-none gap-0 p-0'>
    {ORDER_ITEMS.map((item, index) => (
      <li
        key={item.id}
        data-reveal-target
        className='grid grid-cols-[clamp(4.5rem,16vw,11rem)_1fr] items-start gap-x-[clamp(1rem,3vw,3rem)] border-t-(length:--border-width-control) border-text py-[clamp(1.5rem,3vw,2.5rem)]'
      >
        <Typography
          as='span'
          variant='numeral'
          aria-hidden='true'
          className='text-text'
        >
          {index + 1}
        </Typography>

        <div className='grid max-w-(--measure) justify-items-start gap-3'>
          <Typography
            as='h2'
            variant='h3'
          >
            <IntlText path={item.title} />
          </Typography>

          <Typography variant='body'>
            <IntlText path={item.text} />
          </Typography>

          <ButtonLink href={item.href}>
            <IntlText path='orders.open' />
          </ButtonLink>
        </div>
      </li>
    ))}
  </ul>
);
