import { cva } from 'class-variance-authority';

import { IntlText, useIntl } from '@/contexts/intl';

import { useBlockTitle } from '@/modules/glass/hooks/useBlockTitle';
import { getDotLeft } from '@/modules/glass/lib/getDotLeft';
import { useGlassStore } from '@/modules/glass/store/glassStore';
import type {
  IOverlayBlock,
  TFrameStatus
} from '@/modules/glass/types/glass.types';

import { Typography } from '@/components/ui';

const dotVariants = cva(
  'grid size-7 shrink-0 place-items-center rounded-pill tabular-nums',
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
      data-glass-dot={block.id}
      aria-label={t('glass.note.dot', {
        number: block.number,
        total,
        title
      })}
      style={{
        top: block.rect.top,
        left: getDotLeft(block.rect, pageWidth, 0)
      }}
      className='pointer-events-auto absolute inline-flex min-h-11 -translate-x-full cursor-pointer items-center gap-2 rounded-pill frame-control border-border-strong bg-raised py-1 pr-4 pl-1.5 shadow-hard-echo motion-safe:animate-dim-in'
      onClick={() => openSheet(block.id)}
    >
      <Typography
        as='span'
        variant='caption'
        tone={block.status === 'none' ? 'text' : 'onStatus'}
        weight='bold'
        className={dotVariants({ status: block.status })}
      >
        {`${block.number} `}
      </Typography>

      <Typography
        as='span'
        variant='caption'
        tone='text'
        weight='bold'
      >
        <IntlText path='glass.note.dotLabel' />
      </Typography>
    </button>
  );
};
