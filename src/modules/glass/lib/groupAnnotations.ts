import type { IAnnotation } from '@/modules/glass/types/glass.types';
import type {
  IAnnotationGroup,
  IGroupBlock
} from '@/modules/glass/types/group.types';

const NO_DATA_ID = 'no-data';

export function groupAnnotations(
  blocks: IGroupBlock[],
  annotations: Record<string, IAnnotation>
): IAnnotationGroup[] {
  const sorted = blocks
    .map((block, index) => ({ block, index }))
    .sort((a, b) => a.block.top - b.block.top || a.index - b.index);

  const byId = new Map<string, IAnnotationGroup>();
  const groups: IAnnotationGroup[] = [];

  for (const { block } of sorted) {
    const annotation = annotations[block.id] ?? null;
    const id = annotation ? `entry:${annotation.entryId}` : NO_DATA_ID;
    const existing = byId.get(id);

    if (existing) {
      existing.blockIds.push(block.id);
      continue;
    }

    const group: IAnnotationGroup = {
      id,
      number: groups.length + 1,
      annotation,
      blockIds: [block.id]
    };

    byId.set(id, group);
    groups.push(group);
  }

  return groups;
}

export function getGroupByBlockId<T extends IAnnotationGroup>(
  groups: T[],
  blockId: string
): T | undefined {
  return groups.find((group) => group.blockIds.includes(blockId));
}
