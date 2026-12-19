import { useState } from 'react';

import { useIntl } from '@/contexts/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { AnnotationBody } from '@/modules/glass/components/AnnotationBody';
import { useGroupTitle } from '@/modules/glass/hooks/useGroupTitle';
import { getGroupByBlockId } from '@/modules/glass/lib/groupAnnotations';
import { useGlassStore } from '@/modules/glass/store/glassStore';
import type { IOverlayGroup } from '@/modules/glass/types/group.types';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle
} from '@/components/ui';

interface IGlassSheetContentProps {
  group: IOverlayGroup;
  total: number;
}

const GlassSheetContent = ({ group, total }: IGlassSheetContentProps) => {
  const { t } = useIntl();
  const title = useGroupTitle(group.annotation);

  return (
    <SheetContent>
      <div className='grid gap-4'>
        <div className='flex items-start justify-between gap-4'>
          <div className='grid gap-1'>
            <SheetTitle {...(group.annotation ? JOURNAL_ORIGINAL : {})}>
              {title}
            </SheetTitle>

            <SheetDescription>
              {t('glass.note.sheetPosition', { number: group.number, total })}
            </SheetDescription>
          </div>

          <SheetClose label={t('glass.note.close')} />
        </div>

        <AnnotationBody
          annotation={group.annotation}
          blockIds={group.blockIds}
        />
      </div>
    </SheetContent>
  );
};

interface IGlassSheetProps {
  groups: IOverlayGroup[];
  isDesktop: boolean;
}

export const GlassSheet = ({ groups, isDesktop }: IGlassSheetProps) => {
  const sheetId = useGlassStore((state) => state.sheetId);
  const closeSheet = useGlassStore((state) => state.closeSheet);
  const group = sheetId ? getGroupByBlockId(groups, sheetId) : undefined;
  const [lastGroup, setLastGroup] = useState(group);

  if (group && group.id !== lastGroup?.id) setLastGroup(group);

  const shown = group ?? lastGroup;

  return (
    <Sheet
      open={!!group && !isDesktop}
      onOpenChange={(isOpen) => {
        if (!isOpen) closeSheet();
      }}
    >
      {shown && (
        <GlassSheetContent
          group={shown}
          total={groups.length}
        />
      )}
    </Sheet>
  );
};
