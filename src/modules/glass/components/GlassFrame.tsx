import { cva } from 'class-variance-authority';
import { Check, Info, Pencil, RefreshCw } from 'lucide-react';

import { cn } from '@/lib/cn';

import type {
  IOverlayBlock,
  TFrameStatus
} from '@/modules/glass/types/glass.types';

import { BlockFrame } from '@/components/ui';

const FRAME_ICONS = {
  none: Info,
  accepted: Check,
  fixed: Pencil,
  rewritten: RefreshCw
} as const;

const chipVariants = cva(
  'absolute top-0 left-2 grid size-7 -translate-y-1/2 place-items-center rounded-pill border-2 border-on-status',
  {
    variants: {
      status: {
        none: 'border-border-strong bg-surface text-text',
        accepted: 'bg-accepted text-on-status',
        fixed: 'bg-fixed text-on-status',
        rewritten: 'bg-rewritten text-on-status'
      } satisfies Record<TFrameStatus, string>
    }
  }
);

interface IGlassFrameProps {
  block: IOverlayBlock;
}

export const GlassFrame = ({ block }: IGlassFrameProps) => {
  const Icon = FRAME_ICONS[block.status];

  return (
    <div
      aria-hidden='true'
      data-glass-content={block.id}
      style={{
        top: block.rect.top,
        left: block.rect.left,
        width: block.rect.width,
        height: block.rect.height
      }}
      className='pointer-events-none absolute motion-safe:animate-dim-in'
    >
      <BlockFrame
        data-glass-frame={block.id}
        status={block.status}
        className={cn(
          'absolute -inset-(--glass-frame-inset) rounded-(--glass-frame-radius) motion-reduce:outline-4 motion-reduce:outline-offset-0 motion-reduce:outline-accent-fill'
        )}
      >
        <span className={chipVariants({ status: block.status })}>
          <Icon
            aria-hidden='true'
            className='size-4'
          />
        </span>
      </BlockFrame>
    </div>
  );
};
