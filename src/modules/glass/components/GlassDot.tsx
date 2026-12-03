import { cva } from 'class-variance-authority';

import { useIntl } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import { DOT_SIZE_PX } from '../constants/layout';
import { useBlockTitle } from '../hooks/useBlockTitle';
import { getDotLeft } from '../lib/getDotLeft';
import { useGlassStore } from '../store/glassStore';
import type { IOverlayBlock, TFrameStatus } from '../types/glass.types';

const dotVariants = cva(
  'grid size-7 place-items-center rounded-pill tabular-nums',
  {
    variants: {
      status: {
        none: 'border border-border-strong bg-surface',
        accepted: 'bg-accepted',
        fixed: 'bg-fixed',
        rewritten: 'bg-rewritten'
      } satisfies Record<TFrameStatus, string>
    }
  }
);

interface IGlassDotProps {
  block: IOverlayBlock;
  total: number;
  pageWidth: number;
}

export const GlassDot = ({ block, total, pageWidth }: IGlassDotProps) => {
  const { t } = useIntl();
  const title = useBlockTitle(block.id, undefined);
  const openSheet = useGlassStore((state) => state.openSheet);

  return (
    <button
      type='button'
      aria-label={t('glass.note.dot', {
        number: block.number,
        total,
        title
      })}
      style={{
        top: block.rect.top,
        left: getDotLeft(block.rect, pageWidth, DOT_SIZE_PX)
      }}
      className='pointer-events-auto absolute grid size-11 cursor-pointer place-items-center'
      onClick={() => openSheet(block.id)}
    >
      <Typography
        as='span'
        variant='caption'
        tone={block.status === 'none' ? 'text' : 'onStatus'}
        weight='bold'
        className={dotVariants({ status: block.status })}
      >
        {block.number}
      </Typography>
    </button>
  );
};
