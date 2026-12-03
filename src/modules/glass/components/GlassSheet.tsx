import { useIntl } from '@/contexts/intl';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle
} from '@/components/ui';

import { useBlockTitle } from '../hooks/useBlockTitle';
import { useGlassStore } from '../store/glassStore';
import type { IOverlayBlock } from '../types/glass.types';
import { AnnotationBody } from './AnnotationBody';

interface IGlassSheetContentProps {
  block: IOverlayBlock;
  total: number;
}

const GlassSheetContent = ({ block, total }: IGlassSheetContentProps) => {
  const { t } = useIntl();
  const title = useBlockTitle(block.id, block.annotation);

  return (
    <SheetContent>
      <div className='grid gap-4'>
        <div className='flex items-start justify-between gap-4'>
          <div className='grid gap-1'>
            <SheetTitle>{title}</SheetTitle>

            <SheetDescription>
              {t('glass.note.sheetPosition', { number: block.number, total })}
            </SheetDescription>
          </div>

          <SheetClose label={t('glass.note.close')} />
        </div>

        <AnnotationBody annotation={block.annotation} />
      </div>
    </SheetContent>
  );
};

interface IGlassSheetProps {
  blocks: IOverlayBlock[];
  isDesktop: boolean;
}

export const GlassSheet = ({ blocks, isDesktop }: IGlassSheetProps) => {
  const sheetId = useGlassStore((state) => state.sheetId);
  const closeSheet = useGlassStore((state) => state.closeSheet);
  const block = blocks.find((item) => item.id === sheetId);

  return (
    <Sheet
      open={!!block && !isDesktop}
      onOpenChange={(isOpen) => {
        if (!isOpen) closeSheet();
      }}
    >
      {block && (
        <GlassSheetContent
          block={block}
          total={blocks.length}
        />
      )}
    </Sheet>
  );
};
