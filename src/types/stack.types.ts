import type { TMessagePath } from '@/types/intl';

export interface IStackItem {
  id: string;
  group: string;
  name: string;
  pkg: string | null;
  covers: readonly string[];
  where: TMessagePath;
  why: TMessagePath;
}
