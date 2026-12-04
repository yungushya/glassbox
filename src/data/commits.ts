import { type ICommit, toCommits } from '@/modules/workflow';

import raw from './commits.json';

export const COMMITS: readonly ICommit[] = toCommits(raw);
