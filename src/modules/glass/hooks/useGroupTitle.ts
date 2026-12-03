import { useIntl } from '@/contexts/intl';

import type { IAnnotation } from '../types/glass.types';

export const useGroupTitle = (annotation: IAnnotation | null): string => {
  const { t } = useIntl();

  return annotation ? annotation.title : t('glass.note.noData');
};
