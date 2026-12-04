import { type ICommit, toCommits } from '@/modules/timeline';

import raw from './commits.json';

export const COMMITS: readonly ICommit[] = toCommits(raw);
