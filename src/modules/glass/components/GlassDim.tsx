import type { IBlockRect } from '@/modules/glass/types/glass.types';

const MASK_ID = 'glass-dim-mask';

interface IGlassDimProps {
  rects: IBlockRect[];
  inset: number;
  radius: number;
  width: number;
  height: number;
}

export const GlassDim = ({
  rects,
  inset,
  radius,
  width,
  height
}: IGlassDimProps) => (
  <svg
    aria-hidden='true'
    data-glass-dim=''
    width={width}
    height={height}
    className='pointer-events-none absolute top-0 left-0 max-w-full motion-safe:animate-dim-in'
    style={{ opacity: 'var(--glass-dim)' }}
  >
    <defs>
      <mask id={MASK_ID}>
        <rect
          width={width}
          height={height}
          fill='white'
        />

        {rects.map((rect) => (
          <rect
            key={rect.id}
            className='motion-safe:animate-dim-in'
            x={rect.left - inset}
            y={rect.top - inset}
            rx={radius}
            ry={radius}
            width={rect.width + inset * 2}
            height={rect.height + inset * 2}
            fill='black'
          />
        ))}
      </mask>
    </defs>

    <rect
      width={width}
      height={height}
      mask={`url(#${MASK_ID})`}
      className='fill-dim'
    />
  </svg>
);
