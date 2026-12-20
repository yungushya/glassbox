import { IntlText, useIntl } from '@/contexts/intl';

import { useGlassStore } from '@/modules/glass/store/glassStore';

import { Button, Typography } from '@/components/ui';

interface IGlassDockProps {
  groupIds: string[];
  blocksCount: number;
  isDesktop: boolean;
}

export const GlassDock = ({
  groupIds,
  blocksCount,
  isDesktop
}: IGlassDockProps) => {
  const { t } = useIntl();
  const phase = useGlassStore((state) => state.phase);
  const areNotesVisible = useGlassStore((state) => state.areNotesVisible);
  const collapsedIds = useGlassStore((state) => state.collapsedIds);
  const toggleNotes = useGlassStore((state) => state.toggleNotes);
  const collapseAll = useGlassStore((state) => state.collapseAll);
  const expandAll = useGlassStore((state) => state.expandAll);
  const isReady = phase === 'ready';
  const isAllCollapsed =
    groupIds.length > 0 && groupIds.every((id) => collapsedIds.includes(id));
  const canCollapse = isDesktop && isReady && areNotesVisible;

  const status = (() => {
    if (!areNotesVisible) return 'glass.dock.hidden';
    if (!isReady) return 'glass.dock.scanning';

    return 'glass.dock.ready';
  })();

  return (
    <div className='pointer-events-none fixed inset-x-0 bottom-4 flex justify-center px-4 rail:left-(--rail-width)'>
      <div
        role='group'
        data-glass-dock=''
        aria-label={t('glass.dock.label')}
        className='pointer-events-auto flex flex-wrap items-center justify-center gap-4'
      >
        <Button
          variant='primary'
          size='compact'
          data-magnet={undefined}
          onClick={toggleNotes}
        >
          <IntlText
            path={areNotesVisible ? 'glass.dock.hide' : 'glass.dock.show'}
          />
        </Button>

        {canCollapse && (
          <Button
            variant='primary'
            size='compact'
            data-magnet={undefined}
            onClick={() =>
              isAllCollapsed ? expandAll() : collapseAll(groupIds)
            }
          >
            <IntlText
              path={
                isAllCollapsed
                  ? 'glass.dock.expandAll'
                  : 'glass.dock.collapseAll'
              }
            />
          </Button>
        )}

        <Typography
          variant='caption'
          aria-live='polite'
          className='sr-only'
        >
          <IntlText
            path={status}
            values={{ count: blocksCount }}
          />
        </Typography>
      </div>
    </div>
  );
};
