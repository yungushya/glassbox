import { IntlText } from '@/contexts/intl';

import { RouteLink, Typography } from '@/components/ui';

import { SECTION_IDS, SECTION_NAMES } from '@/screens/design/constants';

interface IRouteNavProps {
  activeId: string | null;
}

export const RouteNav = ({ activeId }: IRouteNavProps) => (
  <nav
    aria-labelledby='design-route-title'
    className='grid gap-3 pt-8'
    data-reveal-target
  >
    <Typography
      id='design-route-title'
      as='p'
      variant='h3'
    >
      <IntlText path='design.route.label' />
    </Typography>

    <ol className='m-0 flex list-none flex-wrap gap-2 p-0'>
      {SECTION_IDS.map((id, index) => (
        <li key={id}>
          <RouteLink
            href={`#${id}`}
            number={index + 1}
            aria-current={id === activeId ? 'true' : undefined}
          >
            <IntlText path={SECTION_NAMES[id]} />
          </RouteLink>
        </li>
      ))}
    </ol>

    <Typography variant='caption'>
      <IntlText path='design.route.hint' />
    </Typography>
  </nav>
);
