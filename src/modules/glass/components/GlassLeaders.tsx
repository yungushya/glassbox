import { LEADER_DOT_RADIUS_PX, LEADER_GAP_PX } from '../constants/layout';
import type { ILayoutResult, IOverlayBlock } from '../types/glass.types';

interface IGlassLeadersProps {
  blocks: IOverlayBlock[];
  placements: Record<string, ILayoutResult>;
  width: number;
  height: number;
}

export const GlassLeaders = ({
  blocks,
  placements,
  width,
  height
}: IGlassLeadersProps) => (
  <svg
    aria-hidden='true'
    width={width}
    height={height}
    className='pointer-events-none absolute top-0 left-0 overflow-visible'
  >
    {blocks.map((block) => {
      const placement = placements[block.id];

      if (!placement) return null;

      const startX = block.rect.left + block.rect.width;
      const bendX = width + LEADER_GAP_PX / 2;
      const endX = width + LEADER_GAP_PX;

      return (
        <g key={block.id}>
          <path
            d={`M ${startX} ${placement.blockAnchorY} H ${bendX} V ${placement.cardAnchorY} H ${endX}`}
            fill='none'
            className='stroke-accent stroke-1'
          />

          <circle
            cx={startX}
            cy={placement.blockAnchorY}
            r={LEADER_DOT_RADIUS_PX}
            className='fill-accent'
          />
        </g>
      );
    })}
  </svg>
);
