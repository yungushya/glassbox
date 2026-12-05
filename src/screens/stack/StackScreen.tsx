'use client';

import { IntlText } from '@/contexts/intl';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import { type IStackRow, StackAreas, StackTable } from '@/modules/stack';

import { RouteMain, Section } from '@/components/layout';
import { Typography } from '@/components/ui';

import { useOrdersScreen } from '@/screens/orders/hooks/useOrdersScreen';

const SECTION_IDS = ['stack-areas', 'stack-table'] as const;

interface IStackScreenProps {
  rows: readonly IStackRow[];
}

export const StackScreen = ({ rows }: IStackScreenProps) => {
  const { rootRef, activeId } = useOrdersScreen(SECTION_IDS);

  return (
    <div
      ref={rootRef}
      className='flex flex-1 flex-col'
    >
      <RouteMain>
        <XRayBlock id={XRAY_IDS.stackAreas}>
          <Section
            id='stack-areas'
            mark={1}
            title='stack.title'
            titleVariant='h1'
            isActive={activeId === 'stack-areas'}
            className='pt-16 md:pt-24'
          >
            <Typography variant='lead'>
              <IntlText path='stack.lead' />
            </Typography>

            <StackAreas />
          </Section>
        </XRayBlock>

        <XRayBlock id={XRAY_IDS.stackTable}>
          <Section
            id='stack-table'
            mark={2}
            title='stack.groupsTitle'
            isActive={activeId === 'stack-table'}
          >
            <Typography variant='lead'>
              <IntlText path='stack.tableLead' />
            </Typography>

            <StackTable rows={rows} />
          </Section>
        </XRayBlock>
      </RouteMain>
    </div>
  );
};
