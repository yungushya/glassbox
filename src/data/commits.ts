import { toCommits } from '@/modules/timeline/lib/toCommits';
import type { ICommit } from '@/modules/timeline/types/timeline.types';

import raw from './commits.json';

export const COMMITS: readonly ICommit[] = toCommits(raw);
