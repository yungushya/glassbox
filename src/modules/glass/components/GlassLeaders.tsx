import {
  ATTACH_OFFSET_PX,
  LEADER_DOT_RADIUS_PX,
  LEADER_GAP_PX
} from '@/modules/glass/constants/layout';
import { getLeaderPath } from '@/modules/glass/lib/getLeaderPath';
import type { ILayoutResult } from '@/modules/glass/types/glass.types';
import type { IOverlayGroup } from '@/modules/glass/types/group.types';

interface IGlassLeadersProps {
  groups: IOverlayGroup[];
  passedIds: string[];
  placements: Record<string, ILayoutResult>;
  cardLeft: number;
  height: number;
}

export const GlassLeaders = ({
  groups,
  passedIds,
  placements,
  cardLeft,
  height
}: IGlassLeadersProps) => (
  <svg
    aria-hidden='true'
    width={cardLeft + LEADER_GAP_PX}
    height={height}
    className='pointer-events-none absolute top-0 left-0 overflow-visible'
  >
    {groups.map((group) => {
      const placement = placements[group.id];

      if (!placement) return null;

      return (
        <g key={group.id}>
          {group.blocks
            .filter((block) => passedIds.includes(block.id))
            .map((block) => {
              const path = getLeaderPath({
                rect: block.rect,
                cardLeft,
                cardAnchorY: placement.cardAnchorY,
                gap: LEADER_GAP_PX,
                attachOffset: ATTACH_OFFSET_PX
              });

              return (
                <g
                  key={block.id}
                  className='motion-safe:animate-dim-in'
                >
                  <path
                    d={`M ${path.startX} ${path.startY} H ${path.bendX} V ${path.endY} H ${path.endX}`}
                    fill='none'
                    className='stroke-accent stroke-1'
                  />

                  <circle
                    cx={path.startX}
                    cy={path.startY}
                    r={LEADER_DOT_RADIUS_PX}
                    className='fill-accent'
                  />
                </g>
              );
            })}
        </g>
      );
    })}
  </svg>
);
