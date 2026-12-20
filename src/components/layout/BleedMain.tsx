import type { ReactNode } from 'react';

import { MAIN_ID } from '@/constants/navigation';

interface IBleedMainProps {
  children: ReactNode;
}

export const BleedMain = ({ children }: IBleedMainProps) => (
  <main
    id={MAIN_ID}
    className='flex flex-1 flex-col'
  >
    <div className='relative flex-1'>{children}</div>
  </main>
);
