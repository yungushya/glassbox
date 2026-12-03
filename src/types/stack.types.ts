import type { MessagePath } from '@/types/intl';

export interface IStackItem {
  id: string;
  group: string;
  name: string;
  pkg: string | null;
  covers: readonly string[];
  where: MessagePath;
  why: MessagePath;
}
