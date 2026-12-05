import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import type { TMessagePath } from '@/types/intl';

import { Typography } from '@/components/ui';

interface IBulletListProps {
  items: readonly TMessagePath[];
  values?: Record<string, string | number>;
  className?: string;
}

export const BulletList = ({ items, values, className }: IBulletListProps) => (
  <ul
    className={cn(
      'm-0 grid max-w-(--measure) list-disc gap-3 pl-6 marker:text-accent-text',
      className
    )}
  >
    {items.map((item, index) => (
      <li
        key={`${index}-${item}`}
        data-reveal-target
      >
        <Typography
          as='span'
          variant='body'
        >
          <IntlText
            path={item}
            values={values}
          />
        </Typography>
      </li>
    ))}
  </ul>
);
