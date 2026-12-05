import { useIntl } from '@/contexts/intl';

import { BLOCK_LABELS } from '@/modules/glass/constants/blocks';
import type { IAnnotation } from '@/modules/glass/types/glass.types';

export const useBlockTitle = (
  blockId: string,
  annotation: IAnnotation | undefined
): string => {
  const { t } = useIntl();

  if (annotation) return annotation.title;

  const path = BLOCK_LABELS[blockId];

  return path ? t(path) : blockId;
};
