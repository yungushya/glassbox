import type { ReactNode } from 'react';

import { MAIN_ID } from '@/constants/navigation';

import { Container } from './Container';

interface IRouteMainProps {
  children: ReactNode;
}

export const RouteMain = ({ children }: IRouteMainProps) => (
  <Container
    as='main'
    id={MAIN_ID}
    className='flex flex-1 flex-col'
    innerClassName='relative flex-1 pr-(--glass-reserve) pb-16 pl-(--indent) before:absolute before:inset-y-0 before:left-[calc(var(--line-x)-var(--line)/2)] before:w-(--line) before:rounded-pill before:bg-accent before:content-[""]'
  >
    {children}
  </Container>
);
